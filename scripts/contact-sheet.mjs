#!/usr/bin/env node
/**
 * contact-sheet.mjs —— 把一条 mp4 抽成联系表，用来肉眼过片。
 *
 * 用法：
 *   node scripts/contact-sheet.mjs out.mp4 ./review
 *   node scripts/contact-sheet.mjs out.mp4 ./review 2          # 每 2 秒一帧
 *   node scripts/contact-sheet.mjs out.mp4 ./review 3 --cuts=1.6,3.2,8.0
 *
 * 产出：
 *   review/sheet.jpg        全片联系表（6 列）
 *   review/frames/*.jpg     单帧
 *   review/cuts/*.jpg       每个切点前后各一帧
 */
import { spawnSync } from "node:child_process";
import { mkdirSync, existsSync, readdirSync, rmSync } from "node:fs";
import { resolve, join } from "node:path";

const [, , input, outDirArg = "./review", intervalArg = "3"] = process.argv;
const cutsArg = (process.argv.find((a) => a.startsWith("--cuts=")) || "").split("=")[1] || "";

if (!input || !existsSync(input)) {
  console.error("用法: node contact-sheet.mjs <in.mp4> [outDir] [intervalSec] [--cuts=t1,t2]");
  process.exit(1);
}
const outDir = resolve(outDirArg);
const interval = Math.max(0.5, Number(intervalArg) || 3);

const ffmpeg = process.env.FFMPEG || "ffmpeg";
const ffprobe = process.env.FFPROBE || "ffprobe";

function run(bin, args, quiet = true) {
  const r = spawnSync(bin, args, { encoding: "utf8" });
  if (r.error) throw new Error(`跑不起来 ${bin}: ${r.error.message}`);
  if (!quiet && r.stderr) process.stderr.write(r.stderr);
  return r;
}

function duration(file) {
  const r = run(ffprobe, [
    "-v", "error",
    "-show_entries", "format=duration",
    "-of", "default=nw=1:nk=1",
    file,
  ]);
  return Number(String(r.stdout).trim());
}

// ── 准备目录 ──
mkdirSync(join(outDir, "frames"), { recursive: true });
mkdirSync(join(outDir, "cuts"), { recursive: true });
for (const d of ["frames", "cuts"]) {
  for (const f of readdirSync(join(outDir, d))) rmSync(join(outDir, d, f), { force: true });
}

const dur = duration(input);
console.log(`时长 ${dur.toFixed(2)}s，每 ${interval}s 抽一帧，约 ${Math.floor(dur / interval)} 帧`);

// ── 均匀抽帧 ──
let i = 0;
for (let t = interval / 2; t < dur; t += interval) {
  const name = `f${String(i).padStart(2, "0")}.jpg`;
  run(ffmpeg, [
    "-v", "error", "-ss", String(t), "-i", input,
    "-frames:v", "1", "-vf", "scale=480:-1", "-q:v", "3",
    "-y", join(outDir, "frames", name),
  ]);
  i++;
}
console.log(`抽出 ${i} 帧`);

// ── 拼联系表（6 列） ──
const cols = 6;
const rows = Math.max(1, Math.ceil(i / cols));
run(ffmpeg, [
  "-v", "error",
  "-framerate", "1",
  "-i", join(outDir, "frames", "f%02d.jpg"),
  "-vf", `tile=${cols}x${rows}:margin=6:padding=6:color=0x111111`,
  "-frames:v", "1", "-q:v", "3", "-y", join(outDir, "sheet.jpg"),
]);
console.log(`联系表: ${join(outDir, "sheet.jpg")}`);

// ── 切点前后各一帧 ──
if (cutsArg) {
  const cuts = cutsArg.split(",").map(Number).filter((n) => !Number.isNaN(n));
  const half = 1 / 30;
  let k = 0;
  for (const c of cuts) {
    for (const [tag, t] of [["before", c - half], ["after", c + half]]) {
      if (t < 0 || t > dur) continue;
      run(ffmpeg, [
        "-v", "error", "-ss", t.toFixed(3), "-i", input,
        "-frames:v", "1", "-vf", "scale=960:-1", "-q:v", "3",
        "-y", join(outDir, "cuts", `c${String(k).padStart(2, "0")}-${tag}-${t.toFixed(2)}s.jpg`),
      ]);
      k++;
    }
  }
  console.log(`切点帧 ${k} 张: ${join(outDir, "cuts")}`);
}

console.log("\n看什么：");
console.log("  · 有没有元素被裁 / 重叠");
console.log("  · 第一帧是不是黑的（最致命）");
console.log("  · 缩到手机大小还读得清吗");
