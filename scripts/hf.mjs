#!/usr/bin/env node
/**
 * hf.mjs —— 离线直连 HyperFrames CLI
 *
 * 为什么需要它：
 *   官方启动器 scripts/plugin-cli.mjs 会跑 `npx hyperframes@>=0.9.80`，
 *   每次都去 npm 询问「最新的匹配版本」。一旦 npm 不可达（比如 Clash 的
 *   fake-ip 把 DNS 卡住），整个 CLI 就永久挂起 —— 连 lint 都跑不了。
 *
 * 这个脚本绕过 npx，按顺序找已经装好的 hyperframes：
 *   1. 全局 node_modules（npm i -g hyperframes，最稳）
 *   2. npx 缓存里的完整安装
 * 都没有才回退 npx。
 *
 * 用法：和官方 CLI 完全一样
 *   node hf.mjs lint
 *   node hf.mjs snapshot --at 1.5,5
 *   node hf.mjs render --quality looks -o out.mp4
 *   node hf.mjs --hf-which        # 只报它用的是哪一份
 */
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

function cmpVersion(a, b) {
  const p = (v) => String(v).split(/[-+]/)[0].split(".").map(Number);
  const [x, y] = [p(a), p(b)];
  for (let i = 0; i < 3; i++) {
    const d = (x[i] || 0) - (y[i] || 0);
    if (d) return d;
  }
  return 0;
}

function probe(dir, name) {
  const pkgPath = join(dir, name, "package.json");
  if (!existsSync(pkgPath)) return null;
  try {
    const j = JSON.parse(readFileSync(pkgPath, "utf8"));
    if (j.name !== "hyperframes") return null;
    const rel = typeof j.bin === "string" ? j.bin : j.bin?.hyperframes;
    if (!rel) return null;
    const bin = join(dir, name, rel);
    if (!existsSync(bin)) return null;
    // 完整性检查：dist 里必须有 cli.js，否则是个残包
    if (!existsSync(join(dir, name, "dist", "cli.js")) && !existsSync(bin.replace(/bin[\\/]hyperframes\.mjs$/, "dist/cli.js"))) {
      return null;
    }
    return { version: j.version, bin, dir: join(dir, name), source: "?" };
  } catch {
    return null;
  }
}

function globalRoots() {
  const roots = [];
  // npm 全局
  const r = spawnSync("npm", ["root", "-g"], { encoding: "utf8", shell: true });
  if (r.status === 0 && r.stdout.trim()) roots.push(r.stdout.trim());
  // 常见位置兜底
  if (process.env.APPDATA) roots.push(join(process.env.APPDATA, "npm", "node_modules"));
  if (process.execPath) {
    const nodeDir = join(process.execPath, "..", "node_modules");
    if (existsSync(nodeDir)) roots.push(nodeDir);
  }
  return [...new Set(roots)];
}

function npxRoots() {
  return [
    process.env.HF_NPX_CACHE,
    process.env.LOCALAPPDATA && join(process.env.LOCALAPPDATA, "npm-cache", "_npx"),
    process.env.APPDATA && join(process.env.APPDATA, "npm-cache", "_npx"),
  ].filter(Boolean);
}

function findInstalls() {
  const found = [];

  // 1) 全局
  for (const root of globalRoots()) {
    const hit = probe(root, "hyperframes");
    if (hit) found.push({ ...hit, source: "global" });
  }

  // 2) npx 缓存（名字可能是 hyperframes 或 .hyperframes-XXXX）
  for (const root of npxRoots()) {
    if (!existsSync(root)) continue;
    let entries;
    try { entries = readdirSync(root); } catch { continue; }
    for (const hash of entries) {
      const nm = join(root, hash, "node_modules");
      if (!existsSync(nm)) continue;
      let names;
      try { names = readdirSync(nm); } catch { continue; }
      for (const name of names) {
        if (name !== "hyperframes" && !name.startsWith(".hyperframes-")) continue;
        const hit = probe(nm, name);
        if (hit) found.push({ ...hit, source: "npx-cache" });
      }
    }
  }

  // 全局优先，其次版本高的
  return found
    .filter((v, i, a) => a.findIndex((x) => x.bin === v.bin) === i)
    .sort((a, b) => (a.source === b.source ? cmpVersion(b.version, a.version) : a.source === "global" ? -1 : 1));
}

const args = process.argv.slice(2);
const installs = findInstalls();

if (args.includes("--hf-which")) {
  console.log(JSON.stringify({
    chosen: installs[0]?.version ?? null,
    source: installs[0]?.source ?? null,
    bin: installs[0]?.bin ?? null,
    all: installs.map((i) => `${i.version} (${i.source})`),
  }, null, 2));
  process.exit(installs.length ? 0 : 1);
}

if (installs.length) {
  const best = installs[0];
  const r = spawnSync(process.execPath, [best.bin, ...args], {
    stdio: "inherit",
    env: { ...process.env, HF_OFFLINE_INSTALL: best.dir },
  });
  process.exit(r.status === null ? 1 : r.status);
}

console.error("[hf] 本地没有完整的 hyperframes 安装，回退 npx（需要网络）。");
console.error("[hf] 更稳的做法：npm i -g hyperframes@latest");
const r = spawnSync("npx", ["--yes", "hyperframes@>=0.9.80", ...args], { stdio: "inherit", shell: true });
process.exit(r.status === null ? 1 : r.status);

