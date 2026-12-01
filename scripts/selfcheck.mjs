#!/usr/bin/env node
/**
 * selfcheck.mjs —— 不依赖渲染器，静态检查一个合成有没有踩已知的坑。
 *
 * 用法：
 *   node scripts/selfcheck.mjs templates/starter/index.html
 *   node scripts/selfcheck.mjs examples/01-hallucination/index.html
 *
 * 它检查的是「会静默出错」的东西 —— 这些错误 lint 只报一条不起眼的 warning，
 * 或者干脆不报，但成片一定是废的。
 *
 * 退出码 0 = 全过；1 = 有阻断项。
 */
import { readFileSync, existsSync } from "node:fs";

const file = process.argv[2];
if (!file || !existsSync(file)) {
  console.error("用法: node scripts/selfcheck.mjs <index.html>");
  process.exit(1);
}
const raw = readFileSync(file, "utf8");
// 剥掉注释再扫，避免把注释里的示例代码当成真代码
const src = raw
  .replace(/<!--[\s\S]*?-->/g, "")
  .replace(/\/\*[\s\S]*?\*\//g, "")
  .replace(/(^|[^:])\/\/[^\n]*/g, "$1");

const results = [];
const add = (name, ok, detail) => results.push({ name, ok, detail });

// ── 1. 合成契约 ──
add(
  "有 data-composition-id",
  /data-composition-id\s*=/.test(src),
  "根元素必须有 data-composition-id，否则渲染器找不到合成"
);
add(
  "有 data-duration 和 data-width/height",
  /data-duration\s*=/.test(src) && /data-width\s*=/.test(src) && /data-height\s*=/.test(src),
  "缺了会渲染出 0 秒或错误尺寸"
);
add(
  "注册了 window.__timelines",
  /__timelines\s*\[\s*["'][^"']+["']\s*\]\s*=/.test(src),
  "没有注册会报 missing_timeline_registry"
);
add(
  "时间轴是 paused: true",
  /paused:\s*true/.test(src),
  "不 paused 的话渲染器无法控制播放位置"
);

// ── 2. 字体 ──
add(
  "声明了 @font-face",
  /@font-face/.test(src),
  "系统字体名会被 lint 拒绝；必须 @font-face + 字体文件放进项目"
);
if (/@font-face/.test(src)) {
  add(
    "@font-face 有 font-display: block",
    /font-display\s*:\s*block/.test(src),
    "缺了首帧可能用回退字体"
  );
}

// ── 3. GSAP 禁止动画的布局属性 ──
const banned = ["fontSize", "letterSpacing", "fontWeight", "lineHeight", "left", "top", "width", "height"];
const tweenProps = [];
// 粗略抓 to/fromTo/from 的第一个对象里出现的属性名
for (const m of src.matchAll(/\b(?:to|fromTo|from)\s*\(\s*["'][^"']+["']\s*,\s*\{([^}]*)\}/g)) {
  for (const prop of banned) {
    if (new RegExp(`\\b${prop}\\s*:`).test(m[1])) tweenProps.push(prop);
  }
}
const uniqBanned = [...new Set(tweenProps)];
add(
  "没有对布局属性做动画",
  uniqBanned.length === 0,
  uniqBanned.length
    ? `发现：${uniqBanned.join(", ")} —— 改成 transform / opacity（scale、x/y、scaleX）`
    : "只动 transform 和 opacity"
);

// ── 4. requestAnimationFrame ──
add(
  "没用 requestAnimationFrame 驱动画面",
  !/requestAnimationFrame\s*\(/.test(src),
  "rAF 驱动的东西在抽帧时是静止的、成片才动 —— 改成 tl.to(clock, { onUpdate })"
);

// ── 5. 音频必须有 id ──
const audios = [...src.matchAll(/<audio\b[^>]*>/g)].map((m) => m[0]);
if (audios.length) {
  const missing = audios.filter((a) => !/\bid\s*=/.test(a));
  add(
    `audio 标签都有 id（共 ${audios.length} 个）`,
    missing.length === 0,
    missing.length ? `${missing.length} 个没有 id —— 会被静默忽略，成片没声音` : "全部有 id"
  );
} else {
  add("无音轨（按设计）", true, "这条片没有 <audio>");
}

// ── 6. 伪元素 z-index: -1 做高亮 ──
add(
  "没有用 z-index:-1 做伪元素高亮",
  !/::?(?:before|after)\s*\{[^}]*z-index\s*:\s*-1/.test(src),
  "会跑到父元素背景后面，看不见 —— 改用 linear-gradient 背景"
);

// ── 7. 随机数是否有种子 ──
const hasMathRandom = /Math\.random\s*\(/.test(src);
add(
  "随机数有种子（或无随机）",
  !hasMathRandom,
  hasMathRandom ? "Math.random() 会让每次渲染的粒子位置都不同，返工没法对比" : "OK"
);

// ── 8. 中文标题宽度提示（启发式） ──
const bigFont = [...src.matchAll(/font-size\s*:\s*(\d{2,3})px/g)].map((m) => Number(m[1]));
const maxFont = bigFont.length ? Math.max(...bigFont) : 0;
if (maxFont >= 80) {
  const widths = [...src.matchAll(/width\s*:\s*(\d{3,4})px/g)].map((m) => Number(m[1]));
  const maxWidth = widths.length ? Math.max(...widths) : 0;
  const suggest = maxFont * 12;
  add(
    "大标题容器宽度够（启发式）",
    maxWidth === 0 || maxWidth >= suggest * 0.8,
    maxWidth === 0
      ? "没找到显式 width，可能撑满父级，注意断行"
      : `最大字号 ${maxFont}px → 建议宽度 ≥ ${suggest}px，实际最大 ${maxWidth}px`
  );
}

// ── 输出 ──
const pad = Math.max(...results.map((r) => r.name.length));
console.log(`\n静态自检: ${file}\n`);
let fail = 0;
for (const r of results) {
  if (!r.ok) fail++;
  console.log(`  [${r.ok ? "PASS" : "FAIL"}] ${r.name.padEnd(pad)}  ${r.ok ? "" : r.detail}`);
  if (r.ok && r.detail && r.detail !== "OK") console.log(`         ${r.detail}`);
}
console.log("");
if (fail) {
  console.log(`✗ ${fail} 项不过。这些是会静默出错的东西，先修再渲。`);
  process.exit(1);
} else {
  console.log("✓ 静态检查全过。但这只证明没踩已知的坑，");
  console.log("  不证明好看 —— 还是要抽帧看，并且跑 ffmpeg 解码。");
}

