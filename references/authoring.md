# 工程规约：HTML + CSS + GSAP + Canvas

**目标：写一个合成，渲出来的每一帧都和你设计的一模一样。**

做不到这一点的原因，99% 出在"不确定"上。这份文档就是消除不确定。

---

## 零、最小骨架

```html
<div id="root"
     data-composition-id="main"
     data-start="0" data-duration="62"
     data-width="1920" data-height="1080">
  ...
</div>
<script>
  const tl = gsap.timeline({ paused: true });
  // ... 所有动画
  window.__timelines["main"] = tl;   // 必须注册，否则报 missing_timeline_registry
  tl.seek(0);
</script>
```

- `data-composition-id` 和 `window.__timelines["main"]` 两处都要有
- 时间轴必须是 `paused: true`，渲染器自己 seek

---

## 一、确定性：这是第一原则

### 不要用 `requestAnimationFrame`

```js
// ❌ 错的：抽帧时静止，成片才动
function loop() { draw(); requestAnimationFrame(loop); }
loop();

// ✅ 对的：时间轴驱动，seek 到哪画哪
const clock = { t: 0 };
tl.to(clock, {
  t: TOTAL, duration: TOTAL, ease: "none",
  onUpdate: () => draw(clock.t)
}, 0);
draw(0);
```

渲染器是**按帧 seek** 的。rAF 驱动的东西在 `snapshot` 抽帧时是静止的，你看到的和成片完全不同。

### 粒子系统要用闭式解，不要逐帧累加

```js
// ❌ 错的：seek 到 30 秒和从头放到 30 秒，结果不同
particle.x += particle.vx * dt;

// ✅ 对的：任意时刻 t 都能直接算出来
const x = p.x0 + p.vx * t;
const y = p.y0 + p.vy * t + 0.5 * 900 * t * t;
```

**需要"循环"的效果（星空、隧道）也不能累加**，要先预计算一张表：

```js
// 预计算：1/60 秒一档
const STEPS = TOTAL * 60;
const ZOFF = new Float64Array(STEPS + 2);
let acc = 0;
for (let i = 0; i <= STEPS; i++) {
  const t = i / 60;
  let boost = 0;
  for (const c of CUTS) {           // 每次切镜给一个冲击
    const d = (t - c) / 0.30;
    boost += Math.exp(-d * d);      // 高斯脉冲
  }
  acc += (150 + 2600 * boost) / 60;
  ZOFF[i] = acc;
}

function zoffAt(t) {                 // 插值取
  const f = Math.max(0, Math.min(STEPS, t * 60));
  const i = Math.floor(f), fr = f - i;
  return ZOFF[i] + (ZOFF[Math.min(STEPS, i + 1)] - ZOFF[i]) * fr;
}
```

这样 seek 到任意一秒都对得上。

### 随机数要有种子

```js
let _s = 20261201;
const rnd = () => (_s = (_s * 1664525 + 1013904223) % 4294967296) / 4294967296;
```

用 `Math.random()` 的话，每次渲染粒子位置都不同，返工没法对比。

---

## 二、GSAP 只能动 transform 和 opacity

### 会被 lint 拦下来的属性

| 属性 | 为什么 |
|---|---|
| `fontSize` | 文字重排，字形位置会跳 |
| `letterSpacing` | 同上 |
| `left` / `top` / `width` / `height` | 布局属性，会吸附到整数像素 |
| 任何触发 reflow 的东西 | 同上 |

**替代方案：**

| 想达到的效果 | 正确做法 |
|---|---|
| 字变大 | `scale` |
| 字距拉开 | 拆成逐字元素，动每个字的 `x`；或干脆改用 `scale` |
| 元素从左到右移动 | `x` |
| 进度条生长 | `scaleX` + `transformOrigin: "left center"` |

### 例外

进度条的宽度用 `width` 动画在**静态对比图**里可以接受（不是连续运动），但会 lint 警告。稳妥做法是 `scaleX`。

---

## 三、字体

**系统字体不会被接受。** 必须把 `.ttf` 拷进项目，用 `@font-face` 声明。

```css
@font-face {
  font-family: "Song";
  src: url("assets/fonts/SimSun.ttc") format("truetype");
  font-weight: 700;
  font-display: block;   /* 必须，否则首帧可能是回退字体 */
}
```

Windows 可用的中文字体：

- `C:\Windows\Fonts\simsun.ttc`（宋体，.ttc 可用）
- `C:\Windows\Fonts\Deng.ttf` / `Dengb.ttf`（等线）

### 中文断行

**容器宽度按英文算的会断出难看的行。** 经验值：

```
容器宽度 ≈ 字号 × 12
```

82px 的字 → 约 1000px 宽。断成三行且最后一行只有两个字，就是宽度不够。

---

## 四、Canvas

### 加色混合是出"体积光"的关键

```js
ctx.globalCompositeOperation = "lighter";   // 光叠加
// ... 画发光的东西
ctx.globalCompositeOperation = "source-over";
```

不用这一行，一堆半透明圆点永远像"贴纸"，不像"在发光"。

### 柔光用径向渐变

```js
const halo = ctx.createRadialGradient(x, y, 0, x, y, r * 7);
halo.addColorStop(0, `rgba(255,170,215,${0.20 * a})`);
halo.addColorStop(0.45, `rgba(230,140,255,${0.07 * a})`);
halo.addColorStop(1, "rgba(200,110,255,0)");
```

比 `shadowBlur` 可控，也比它快。

### 三维投影

```js
const sc = FOCAL / (FOCAL + z);            // 透视
const sx = CX + x * sc * SCALE;
const sy = CY + y * sc * SCALE;
```

倾斜一个盘：

```js
const TILT = 0.42, CT = Math.cos(TILT), ST = Math.sin(TILT);
const y2 = h * CT - pz * ST;
const z2 = h * ST + pz * CT;
```

**差速旋转**（内圈快外圈慢）比整体匀速转"活"得多：

```js
const w = 30 / Math.pow(r, 0.55);
const ang = a0 + w * t;
```

### 性能

| 元素 | 安全量级 |
|---|---|
| 节点 + 全量连线（O(n²)） | 200 以内 |
| 网格连线（预计算邻接） | 720 节点 + 1400 边 |
| 纯粒子（无连线） | 2000 以内 |

超过就上空间分桶，或者预计算邻接表。

---

## 五、音频

### `<audio>` 必须有 `id`

```html
<!-- ❌ 会被静默忽略，成片没声音，lint 只报 1 条不起眼的 error -->
<audio class="clip" src="a.wav" data-start="0" data-duration="2" data-track-index="30"></audio>

<!-- ✅ -->
<audio class="clip" id="a01" src="a.wav" data-start="0" data-duration="2" data-track-index="30"></audio>
```

### 音量预衰减

不要指望渲染器给音量。用 ffmpeg 先削：

```bash
ffmpeg -i in.mp3 -af "volume=0.45" -ar 48000 -ac 2 out.wav
```

---

## 六、CSS 坑

### 伪元素做高亮会被父背景盖住

```css
/* ❌ z-index:-1 会跑到父元素背景后面，看不见 */
.hl::after { position: absolute; ...; z-index: -1; }

/* ✅ 用背景渐变 */
.hl {
  background: linear-gradient(transparent 58%,
              rgba(255,170,60,0.55) 58%,
              rgba(255,170,60,0.55) 92%,
              transparent 92%);
}
```

### 绝对定位会盖住后面的流内元素

封条、印章这类 `position: absolute` 的元素，会和后面的文字重叠。

改 `position: relative`，让它回到文档流。

### 复杂布局直接用 SVG

时间轴、坐标轴这类"刻度用 %、标签用 px"的位置很容易错乱。**用 SVG 写死坐标，一次做对。**

---

## 七、验收命令

```bash
CLI="node <path>/hyperframes/scripts/plugin-cli.mjs"

$CLI lint                                   # 0 error 才算过
$CLI snapshot --at 1.5,5,12,20              # 出联系表
$CLI render --quality looks -o out.mp4
ffprobe -v error -show_entries stream=codec_type -of csv=p=0 out.mp4
```
