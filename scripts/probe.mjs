#!/usr/bin/env node
/**
 * probe.mjs —— 成片体检。交付前跑一遍。
 *
 * 用法：
 *   node scripts/probe.mjs out.mp4
 *   node scripts/probe.mjs out.mp4 --audio=none        # 这条片应该没有音轨
 *   node scripts/probe.mjs out.mp4 --audio=required    # 这条片必须有音轨
 *   node scripts/probe.mjs out.mp4 --expect-dur=62 --expect-size=1920x1080
 *
 * 退出码 0 = 全过；1 = 有阻断项。
 */
import { spawnSync } from "node:child_process";
import { existsSync, statSync } from "node:fs";

const args = process.argv.slice(2);
const input = args.find((a) => !a.startsWith("--"));
if (!input || !existsSync(input)) {
  console.error("用法: node probe.mjs <file.mp4> [--audio=none|required|optional] [--expect-dur=62] [--expect-size=1920x1080]");
  process.exit(1);
}
const opt = (name, dflt) => {
  const hit = args.find((a) => a.startsWith(`--${name}=`));
  return hit ? hit.split("=").slice(1).join("=") : dflt;
};

const audioPolicy = opt("audio", "optional");       // none | required | optional
const expectDur = opt("expect-dur", null);
const expectSize = opt("expect-size", null);

const ffmpeg = process.env.FFMPEG || "ffmpeg";
const ffprobe = process.env.FFPROBE || "ffprobe";

const results = [];
const add = (name, status, detail) => results.push({ name, status, detail });

function run(bin, a) {
  const r = spawnSync(bin, a, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  if (r.error) return { ok: false, err: r.error.message, out: "", errOut: "" };
  return { ok: r.status === 0, err: null, out: r.stdout || "", errOut: r.stderr || "" };
}

// ── 1. 文件存在 ──
const sizeBytes = statSync(input).size;
if (sizeBytes > 0) add("文件非空", "passed", `${(sizeBytes / 1048576).toFixed(1)} MB`);
else add("文件非空", "failed", "0 字节");

// ── 2. 容器与流 ──
const p = run(ffprobe, [
  "-v", "error", "-show_format", "-show_streams", "-of", "json", input,
]);
if (!p.ok) {
  add("ffprobe 可读", "failed", p.err || p.errOut.trim());
} else {
  const info = JSON.parse(p.out);
  const streams = info.streams || [];
  const v = streams.filter((s) => s.codec_type === "video");
  const a = streams.filter((s) => s.codec_type === "audio");

  add("ffprobe 可读", "passed", `容器 ${info.format?.format_name}`);

  if (v.length === 1) add("恰好一条视频流", "passed", `${v[0].codec_name} ${v[0].width}x${v[0].height}`);
  else add("恰好一条视频流", "failed", `实际 ${v.length} 条`);

  if (v[0]) {
    const pix = v[0].pix_fmt || "?";
    add("像素格式 yuv420p", pix === "yuv420p" ? "passed" : "failed", pix);

    if (expectSize) {
      const actual = `${v[0].width}x${v[0].height}`;
      add("分辨率符合预期", actual === expectSize ? "passed" : "failed", `实际 ${actual}，预期 ${expectSize}`);
    }
  }

  // 音轨策略
  if (audioPolicy === "none") {
    add("无音轨（按设计）", a.length === 0 ? "passed" : "failed",
      a.length === 0 ? "确认没有音轨" : `却有一条 ${a.map((x) => x.codec_name).join(",")}`);
  } else if (audioPolicy === "required") {
    const okA = a.length > 0 && a.every((x) => x.codec_name === "aac");
    add("有 AAC 音轨", okA ? "passed" : "failed",
      a.length ? `实际 ${a.map((x) => x.codec_name).join(",")}` : "没有音轨");
  } else {
    add("音轨策略 optional", "passed",
      a.length ? `有 ${a.map((x) => x.codec_name).join(",")}` : "无音轨");
  }

  // 时长
  const dur = Number(info.format?.duration || 0);
  if (expectDur) {
    const diff = Math.abs(dur - Number(expectDur));
    add("时长符合预期", diff <= 0.1 ? "passed" : "failed",
      `实际 ${dur.toFixed(2)}s，预期 ${expectDur}s，差 ${diff.toFixed(2)}s（容忍 0.1s）`);
  } else {
    add("时长可读", dur > 0 ? "passed" : "failed", `${dur.toFixed(2)}s`);
  }
}

// ── 3. 全片解码（有 error 就是失败） ──
const dec = run(ffmpeg, ["-v", "error", "-i", input, "-f", "null", "-"]);
const errs = (dec.errOut || "").trim();
if (dec.ok && !errs) add("全片解码零 error", "passed", "ffmpeg 无输出");
else add("全片解码零 error", "failed", errs.slice(0, 400) || dec.err || "解码失败");

// ── 4. 首/中/末帧可 seek 解码 ──
if (results.some((r) => r.name === "时长可读" && r.status === "passed") ||
    results.some((r) => r.name === "时长符合预期")) {
  const dur = Number(
    run(ffprobe, ["-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", input]).out.trim()
  );
  const marks = [0.05, dur / 2, Math.max(0, dur - 0.1)];
  let okCount = 0;
  for (const t of marks) {
    const r = run(ffmpeg, ["-v", "error", "-ss", t.toFixed(3), "-i", input, "-frames:v", "1", "-f", "null", "-"]);
    if (r.ok && !(r.errOut || "").trim()) okCount++;
  }
  add("首/中/末帧可解码", okCount === marks.length ? "passed" : "failed", `${okCount}/${marks.length}`);
}

// ── 输出 ──
const pad = Math.max(...results.map((r) => r.name.length));
console.log(`\n成片体检: ${input}\n`);
let blocking = 0;
for (const r of results) {
  const tag = r.status === "passed" ? "PASS" : r.status === "failed" ? "FAIL" : "N/A ";
  if (r.status === "failed") blocking++;
  console.log(`  [${tag}] ${r.name.padEnd(pad)}  ${r.detail}`);
}
console.log("");
if (blocking) {
  console.log(`✗ ${blocking} 项阻断，不许交付。`);
  process.exit(1);
} else {
  console.log("✓ 技术检查全过。但这只证明文件没坏，");
  console.log("  不证明「好看」「看得懂」「节奏对」—— 那些要自己看片。");
}
