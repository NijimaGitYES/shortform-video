<p align="center">
  <img src="docs/images/preview.jpg" width="100%" alt="shortform-video 输出示例：一条 72 秒知识短片的六帧">
</p>

<h1 align="center">shortform-video</h1>

<p align="center"><b>把热点做成 60–90 秒知识短视频：六道门 + 五条判断准则 + 可跑模板</b></p>

<p align="center">
  <img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="License MIT">
  <img src="https://img.shields.io/badge/node-%E2%89%A522.18-brightgreen.svg" alt="Node ≥22.18">
  <img src="https://img.shields.io/badge/rendered%20with-HyperFrames-ff69b4.svg" alt="HyperFrames">
  <img src="https://img.shields.io/badge/lang-中文-red.svg" alt="中文">
</p>

<p align="center">
  <a href="docs/使用说明.md"><b>📖 使用说明</b></a> ·
  <a href="references/quality-gates.md">六道门</a> ·
  <a href="references/motion-language.md">动效语言</a> ·
  <a href="examples/01-hallucination/">完整案例</a>
</p>

---

**把一个热点做成 60–90 秒的知识类短视频 —— 选题、写稿、分镜、逐帧写代码、渲成 MP4、按清单验收。**

不是又一个「AI 生成视频」的壳子。这里的每一帧都是**算出来的**：可改、可重现、零素材成本，不烧积分。

给 AI Agent 用的技能包（DSH / Claude Code / Codex 等兼容 Skills 的宿主都能读），也可以当人写的手册。

> 📖 **第一次用请读 [docs/使用说明.md](docs/使用说明.md)** —— 完整工作流、每条命令的参数、20 个报错的排查方法。

---

## 它解决什么问题

做短视频最容易死在三件事上：

1. **前 2 秒没抓住人。** 一条实测数据：第 0 帧是黑的、前 2.8 秒只有一行静止小字 → 2 秒跳出率 **46.89%**，平均只看了 4.19 秒（片长 43 秒）。内容再好也没人看到。
2. **动效很酷，但没有信息。** 每一镜都很炫，看完记不住任何东西。
3. **同一个转场套全片。** 第 5 次出现的时候，观众已经麻了。

这个技能包把这三件事变成**可执行的硬指标**，而不是「凭感觉」。

---

## 五条核心判据

### 1. 留人靠信号密度，不靠速度

观众每隔一两秒问一次「还值得看吗」。你要在它划走之前给一个「值得」的信号。

> **每 1.5–2.5 秒必须有一次明显视觉变化。**

变化可以是切镜、推镜、粒子、光流、逐字浮现。**关键不是快，是密度。**

实测三条高赞片：

| 视频 | 时长 | 赞 | 视觉变化间隔 |
|---|---|---|---|
| 《信息论》 | 5:00 | 145.1 万 | **56 秒内只 1 次**（一张画面持续演化） |
| 《运气的形状》 | 2:10 | 62.0 万 | 约 5.4 秒 |
| 星系 + 纸条 | 0:57 | 51.5 万 | **约 2.0 秒** |

共同点不是「切得快」，是**没有一帧是静止的**。

### 2. 动效是说明，不是装饰

每个动效都要能回答：

> **把它换成别的，观众对这句话的理解会不会变差？**
> 不会变差 = 装饰，删掉。

「移动的是容器，还是内容？」——把整张图放进卡片飞进来，移动的是容器；让产品从铰链支点展开，移动的是内容。

### 3. 前 3 秒单独设计

> 第 0 帧必须有内容 · 前 3 秒切 3–4 次 · 字号 ≥100px · 主体占屏 ≥40% · 不许大面积纯黑

**前 3 秒是打仗，不是布展。** 克制的留白从第 3 秒之后才开始。

### 4. 转场要有理由，同一种全片只用一次

| 转场 | 什么时候成立 |
|---|---|
| 碎裂 | 外壳里包着别的东西 |
| 穿越 | 要「进入」另一个空间 |
| 融化 | 台词本身在讲融化/崩解 |
| 冲击波 | 有物理重压 |
| 汇聚成形状 | 首尾闭合 |

用了两次以上，它就不再是表达，变成了模板。

### 5. 声音九成是音乐，音效是标点

实测一条 62 万赞的片子：18 秒内包络**没有一处静音**（BGM 全程铺底），能量峰值每 3 秒一次且**与镜头切换不对齐** —— 那是音乐律动，不是音效。

> **全片音效 2–4 个，只在「结论落地」的时刻。**

---

## 六道门

```
① 选题 → ② 脚本 → ③ 分镜 → ④ 制作 → ⑤ 验收 → 交付
   5张卡     3个钩子   逐镜检查   逐镜自查   逐帧复核
   选1个     选1版     出样帧     开 snapshot 出报告
```

任何一道不过，停在那里返工，不往下走。

---

## 快速开始

**依赖**

- Node.js ≥ 22.18
- ffmpeg / ffprobe 在 PATH 上
- HyperFrames（渲染器）：`npx hyperframes` 或见 [hyperframes](https://github.com/hyperframes/hyperframes)

**跑一遍**

```bash
# 1. 把技能装进宿主的 skills 目录
#    DSH  →  C:\Users\<you>\.agents\skills\shortform-video\
#    其他宿主同理，只要认 SKILL.md

# 2. 起一个工程
cp -r templates/starter ./my-video
cd ./my-video
powershell -ExecutionPolicy Bypass -File ../scripts/setup-fonts.ps1   # Windows
# 其他平台：手动把 .ttf 放进 assets/fonts/

# 3. 写 index.html，边写边看
node ../scripts/selfcheck.mjs index.html   # 先查静默错误，不用等渲染器
npx hyperframes lint
npx hyperframes snapshot --at 1.5,4,8      # 出联系表，肉眼过

# 4. 渲 + 体检
npx hyperframes render --quality looks -o out.mp4
node ../scripts/probe.mjs out.mp4 --audio=none --expect-dur=8
node ../scripts/contact-sheet.mjs out.mp4 ./review 1
```

---

---

## 使用说明

### 二、装什么

#### 必需

| 组件 | 版本 | 检查命令 |
|---|---|---|
| Node.js | ≥ 22.18 | `node -v` |
| ffmpeg | 任意近版 | `ffmpeg -version` |
| ffprobe | 跟 ffmpeg 一起装 | `ffprobe -version` |
| HyperFrames | ≥ 0.9.80 | 见下 |

#### 装 HyperFrames

```bash
npm config set registry https://registry.npmmirror.com/   # 国内必做，否则会卡
npm i -g hyperframes@latest
```

装完验证：

```bash
node "$(npm root -g)/hyperframes/bin/hyperframes.mjs" --version
```

Windows PowerShell：

```powershell
node "$(npm root -g)\hyperframes\bin\hyperframes.mjs" --version
```

#### 装 ffmpeg（Windows）

```powershell
# 方式一：winget
winget install Gyan.FFmpeg

# 方式二：手动
# 去 https://www.gyan.dev/ffmpeg/builds/ 下 essentials 版，解压后把 bin 加进 PATH
```

验证：

```bash
ffmpeg -version
ffprobe -version
```

> **注意**：`ffmpeg` 和 `ffprobe` 必须**都在 PATH 上**。只装一个，渲染会在最后组装阶段失败。

#### 可选

| 组件 | 用途 | 装法 |
|---|---|---|
| HyperFrames 技能包 | 让 Agent 知道命令怎么用 | 放进宿主 skills 目录 |
| Python + soundcard + numpy | 分析参考片的声音 | `pip install soundcard numpy` |

---

### 三、五分钟跑通第一条

#### 1. 复制模板

```bash
cp -r templates/starter ./demo
cd demo
```

Windows：

```powershell
Copy-Item templates\starter .\demo -Recurse
cd demo
```

#### 2. 放中文字体

```powershell
# Windows
powershell -ExecutionPolicy Bypass -File ..\scripts\setup-fonts.ps1
```

其他平台：把任意中文字体（`.ttf` / `.ttc`）放进 `assets/fonts/`，
然后改 `index.html` 里的 `@font-face` 文件名。

> **没有这一步，lint 会报 `font_family_without_font_face`，而且渲染出来中文可能是方块。**

#### 3. 静态自检（秒级，先排雷）

```bash
node ../scripts/selfcheck.mjs index.html
```

期望输出：

```
✓ 静态检查全过。
```

不过就按它说的改，别急着渲染。

#### 4. 渲染

```bash
node "$(npm root -g)/hyperframes/bin/hyperframes.mjs" lint
node "$(npm root -g)/hyperframes/bin/hyperframes.mjs" render --quality looks -o out.mp4
```

Windows 建议先做个别名，省得每次敲长路径：

```powershell
$HF = Join-Path (npm root -g) "hyperframes\bin\hyperframes.mjs"
node $HF lint
node $HF render --quality looks -o out.mp4
```

或者用仓里的 `scripts/hf.mjs`：

```bash
node ../scripts/hf.mjs lint
node ../scripts/hf.mjs render --quality looks -o out.mp4
```

#### 5. 体检

```bash
node ../scripts/probe.mjs out.mp4 --audio=none --expect-dur=8
```

期望：

```
✓ 技术检查全过。
```

#### 6. 抽帧看

```bash
node ../scripts/contact-sheet.mjs out.mp4 ./review 1
```

打开 `review/sheet.jpg`，用眼睛看。

---

### 四、完整工作流：六道门

#### 门 0 · 选题

**做什么**：出 5 张选题卡，选 1 张。

**产出**：`选题卡.md`

**硬指标**：

- 至少 3 张来自不同领域
- 排除纯融资、纯人事、纯论文、纯产品公告
- 每张必须有反差点
- 5 张看完只有一个赢家

**过门标准**：主选那条的数字**全部核实过**，事实清单带链接。

详细判据见 `references/quality-gates.md` 门 0。

---

#### 门 1 · 脚本

**做什么**：3 个钩子 → 选 1 → 写全稿 → 删句测试。

**产出**：`脚本.md`（含 3 个钩子 + 全稿 + 删句记录）

**硬指标**：

| 项 | 要求 |
|---|---|
| 单句 | ≤22 字 |
| 全片字数 | 180–260 字 |
| 成语 | 0 |
| 空话词 | 0（赋能/颠覆/革命/生态/闭环） |
| 结尾 | 一句能被转述的断言 |

**过门标准**：定稿字数比初稿少 15% 以上（说明真删了）。

---

#### 门 2 · 分镜

**做什么**：把脚本切成 18–28 镜，每镜填七列。

**产出**：`分镜表.md`（用 `templates/storyboard.md`）

**七列**：

```
| # | 起 | 时长 | 画面主体 | 可视化类型 | 动效 | 这个动效在解释什么 |
```

**最后一列是核心。** 答不上来 = 删掉这一镜。

**硬指标**：

- 平均单镜 ≤3.5 秒
- 前 3 秒单独排一张小表（1 秒一切）
- 至少 6 种可视化
- 不允许连续两镜同一种布局

**过门标准**：每一镜的动效都能回答「它在解释什么」。

---

#### 门 3 · 制作

**做什么**：写 `index.html`。

**技术要点**（详见 `references/authoring.md`）：

1. 根元素要有 `data-composition-id` / `data-start` / `data-duration` / `data-width` / `data-height`
2. 时间轴必须 `paused: true`，并注册 `window.__timelines["main"] = tl`
3. 字体用 `@font-face`，文件放项目里
4. 只动 `transform` 和 `opacity`
5. Canvas 用 `tl.to(clock, { onUpdate })` 驱动，**不要用 rAF**
6. 粒子用闭式解或预计算表，**不要逐帧累加**

**边写边看**：

```bash
node ../scripts/selfcheck.mjs index.html     # 秒级，先排雷
node $HF lint                                 # 官方检查
node $HF snapshot --at 1.5,5,12,20            # 出联系表
```

**过门标准**：lint 0 error，snapshot 出来的每一帧都符合设计。

---

#### 门 4 · 验收

**做什么**：逐帧看、360px 宽再看、全片解码、静音测试。

**产出**：`质检报告.md` + 返工表

**必做三件事**：

1. **每场代表帧 + 首末帧 + 切点前后各一帧**都要看
2. 缩到 **360px 宽**再看一遍（手机尺寸）
3. `ffmpeg` 全片解码，**有任何 error 就算失败**

```bash
node ../scripts/probe.mjs out.mp4 --audio=none --expect-dur=72
node ../scripts/contact-sheet.mjs out.mp4 ./review 3 --cuts=3.2,8.0,15.6
```

**过门标准**：probe 全 PASS **且** 自己完整看完一遍。

---

#### 门 5 · 交付

**四个文件**：

| 文件 | 内容 |
|---|---|
| `out.mp4` | 成片 |
| `cover.png` | 信息量最大的一帧，可叠两行大字 |
| `一稿.md` | 选题卡 + 脚本 + 删句 + 分镜 + 质检 + 事实清单 |
| `发布文案.md` | 3 个标题 + 简介 + 标签 + 置顶评论 |

发布文案模板见 `templates/release-copy.md`。

---

### 五、命令与脚本参考

#### HyperFrames 命令

| 命令 | 作用 | 常用参数 |
|---|---|---|
| `lint` | 检查合成文件的语法和已知问题 | — |
| `check` | 更严格的一致性检查 | `--json` |
| `snapshot` | 在指定时刻抽帧，出一张联系表 | `--at 1,5,10` |
| `render` | 渲染成 MP4 | `--quality looks / draft`，`-o 文件名` |

`render` 的 `--quality`：

- `looks` → 质量优先，码率高（72 秒约 10–160 MB，看粒子密度）
- `draft` → 快速预览，画质低

> 粒子密集的片子 `looks` 可能到 150 MB 以上。交付时建议再压一遍：
> `ffmpeg -i out.mp4 -c:v libx264 -crf 26 -preset veryfast -an -y web.mp4`

---

#### `scripts/selfcheck.mjs`

不依赖渲染器，静态查 8 类会静默出错的问题。

```bash
node scripts/selfcheck.mjs index.html
```

查什么：

| 检查 | 为什么 |
|---|---|
| `data-composition-id` | 没有它渲染器找不到合成 |
| `data-duration` / `width` / `height` | 缺了会渲出 0 秒或错误尺寸 |
| `window.__timelines` 注册 | 没有会报 `missing_timeline_registry` |
| `paused: true` | 否则渲染器无法控制播放位置 |
| `@font-face` + `font-display: block` | 系统字体名会被拒绝；缺 block 首帧会用回退字体 |
| 有没有对布局属性做动画 | `fontSize` / `left` / `width` 会抖 |
| 有没有 `requestAnimationFrame` | 抽帧时静止，成片才动 |
| `<audio>` 有没有 `id` | 没有会被静默忽略，**成片没声音** |
| 伪元素 `z-index:-1` | 会被父背景盖住 |
| `Math.random()` | 每次渲染结果不同，没法返工对比 |

---

#### `scripts/contact-sheet.mjs`

把 mp4 抽帧拼成一张联系表。

```bash
node scripts/contact-sheet.mjs out.mp4 ./review 3
node scripts/contact-sheet.mjs out.mp4 ./review 3 --cuts=3.2,8.0,15.6
```

| 参数 | 含义 |
|---|---|
| 第 1 个 | 输入 mp4 |
| 第 2 个 | 输出目录 |
| 第 3 个 | 每隔几秒抽一帧（默认 3） |
| `--cuts=` | 额外的切点列表，会抽切点前后各一帧 |

产出：

```
review/sheet.jpg          联系表（6 列）
review/frames/*.jpg       单帧
review/cuts/*.jpg         切点前后帧
```

---

#### `scripts/probe.mjs`

成片体检。交付前必跑。

```bash
node scripts/probe.mjs out.mp4
node scripts/probe.mjs out.mp4 --audio=none --expect-dur=72 --expect-size=1920x1080
```

| 参数 | 含义 |
|---|---|
| `--audio=none` | 这条片**应该没有**音轨 |
| `--audio=required` | 这条片**必须有** AAC 音轨 |
| `--audio=optional` | 有没都行（默认） |
| `--expect-dur=72` | 期望时长，容忍 0.1 秒 |
| `--expect-size=1920x1080` | 期望分辨率 |

检查项：文件非空、ffprobe 可读、恰好一条视频流、yuv420p、分辨率、音轨策略、时长、**全片解码零 error**、首/中/末帧可 seek。

退出码 0 = 全过，1 = 有阻断项。

---

#### `scripts/hf.mjs`

绕过 npx 直连本地已装的 HyperFrames。**npm 不可达时用它救命。**

```bash
node scripts/hf.mjs --hf-which     # 看它选中哪一份
node scripts/hf.mjs lint
node scripts/hf.mjs render --quality looks -o out.mp4
```

查找顺序：全局 `node_modules` → npx 缓存 → npx。
只认 `package.json` 里 `name === "hyperframes"` 且 `dist/cli.js` 存在的，残包会跳过。

---

#### `scripts/setup-fonts.ps1`

Windows 一键把中文字体复制进项目。

```powershell
powershell -ExecutionPolicy Bypass -File scripts/setup-fonts.ps1
powershell -ExecutionPolicy Bypass -File scripts/setup-fonts.ps1 -Dest "assets/fonts"
```

复制：`simsun.ttc`（宋体）、`Deng.ttf` / `Dengb.ttf`（等线）。

---

#### `scripts/loopback-audio.py`

录系统正在播放的声音，分析参考片的音效密度。

```bash
pip install soundcard numpy
python scripts/loopback-audio.py 18
python scripts/loopback-audio.py 18 out.wav
```

**用法**：先让参考片在浏览器里真的在放，然后跑它。

输出：峰值 / RMS / 0.1 秒窗包络条 / 瞬态时间点 / 平均间隔。

**怎么看**：

- 包络最低值 > 0.005 → BGM 全程铺底
- 瞬态和镜头切点对不上 → 那是音乐律动，不是音效 → 音效应该更少

---

### 六、报错速查

#### A. 启动与运行

---

##### A1. 命令跑起来就卡住，几分钟没输出

**症状**：`lint` / `render` 没有报错，就是不返回。

**原因**：官方启动器内部跑 `npx hyperframes@>=0.9.80`，每次都去 npm 问版本。npm 不可达时**永久挂起，且不报错**。

**解决**（三步，按顺序试）：

```bash
# 1. 换国内镜像
npm config set registry https://registry.npmmirror.com/

# 2. 全局装一份完整的
npm i -g hyperframes@latest

# 3. 直接调全局那份，绕开 npx
node "$(npm root -g)/hyperframes/bin/hyperframes.mjs" lint
```

或者用 `scripts/hf.mjs`：

```bash
node scripts/hf.mjs lint
```

**验证**：`lint` 应该 1–2 秒出结果。

**如果还是卡**：检查 npx 缓存是不是残包（见 A3）。

---

##### A2. `Cannot find module '...dist/lint-XXXX.js'`

**报错原文**：

```
Cannot find module '...\node_modules\hyperframes\dist\lint-YM6TMJPK.js'
imported from ...\node_modules\hyperframes\dist\cli.js
```

**原因**：装的是一个**版本混杂的残包**。`package.json` 是一个版本，`dist` 里的文件是另一个版本，chunk 文件名对不上。

常见于：npx 装到一半中断、手动挪过目录、磁盘满。

**解决**：

```bash
# 清掉残包
rm -rf "$(npm root -g)/../_npx"

# 重装
npm config set registry https://registry.npmmirror.com/
npm i -g hyperframes@latest
```

**验证**：

```bash
node "$(npm root -g)/hyperframes/bin/hyperframes.mjs" --version
node "$(npm root -g)/hyperframes/bin/hyperframes.mjs" lint
```

---

##### A3. npx 缓存里 `hyperframes` 目录没有 `package.json`

**症状**：`ls node_modules/hyperframes/` 只有 `dist`，没有 `package.json`；同时存在 `.hyperframes-XXXX` 这种临时名目录。

**原因**：npx 安装中断，真包留在临时名下，正式名是个空壳。

**解决**：删整个 npx 缓存重来。

```bash
rm -rf "$(npm root -g)/../_npx"
npm i -g hyperframes@latest
```

**怎么确认是残包**：

```bash
ls "$(npm root -g)/../_npx"/*/node_modules/hyperframes/package.json
```

列不出来就是残包。

---

##### A4. `ffmpeg` 能跑，但渲染报找不到 ffprobe

**报错原文**（大致）：

```
ffprobe not found / spawn ffprobe ENOENT
```

**原因**：只装了 ffmpeg，没装 ffprobe，或者只有一个在 PATH 上。

**解决**：两个都要在 PATH 上。

```bash
ffmpeg -version
ffprobe -version
```

Windows 如果 ffprobe 单独下载的，把它复制到 ffmpeg 同目录。

---

##### A5. 首次渲染下载 Chrome 失败

**症状**：卡在 `Downloading chrome-headless-shell`，或者报网络错误。

**原因**：HyperFrames 首次会下约 36 MB 的 headless Chrome 到 `~/.cache/hyperframes`。

**解决**：

```bash
# 走代理
set HTTPS_PROXY=http://127.0.0.1:<你的代理端口>      # Windows CMD
$env:HTTPS_PROXY="http://127.0.0.1:<你的代理端口>"   # PowerShell
export HTTPS_PROXY=http://127.0.0.1:<你的代理端口>   # bash

node $HF render ...
```

下载过一次之后就不需要网络了。

---

#### B. 合成文件（HTML）

---

##### B1. `font_family_without_font_face`

**报错原文**：

```
✗ font_family_without_font_face: "Song" is used but no @font-face declares it
```

**原因**：直接用了系统字体名，没声明 `@font-face`。

**解决**：

1. 把 `.ttf` / `.ttc` 复制进 `assets/fonts/`
2. 在 CSS 顶部声明

```css
@font-face {
  font-family: "Song";
  src: url("assets/fonts/SimSun.ttc") format("truetype");
  font-weight: 700;
  font-display: block;
}
```

3. 用你声明的名字：`font-family: "Song", serif;`

**验证**：`node scripts/selfcheck.mjs index.html` 里的 `@font-face` 和 `font-display` 两项都 PASS。

---

##### B2. `gsap_non_transform_motion`

**报错原文**：

```
✗ gsap_non_transform_motion: GSAP tween on "#title" uses motion that snaps to
  integer device pixels: fontSize.
```

**原因**：动了 `fontSize` / `letterSpacing` / `left` / `top` / `width` / `height` 这类布局属性。它们会触发重排，位置吸附到整数像素，逐帧截图时抖动。

**解决**：

| 你想要的效果 | 换成 |
|---|---|
| 字变大 | `scale` |
| 字距拉开 | 拆成逐字元素动 `x`，或直接用 `scale` |
| 元素从左到右移动 | `x` |
| 进度条生长 | `scaleX` + `transform-origin: left center` |

**例**：

```js
// ❌
tl.fromTo("#bar", { width: 0 }, { width: "94%", duration: 1 });
// ✅ CSS 里 .bar { width: 100%; transform-origin: left center; transform: scaleX(0); }
tl.fromTo("#bar", { scaleX: 0 }, { scaleX: 0.94, duration: 1 });
```

---

##### B3. `missing_timeline_registry`

**报错原文**：

```
✗ missing_timeline_registry: composition "main" has no window.__timelines["main"]
```

**原因**：忘了注册时间轴。

**解决**：脚本最后加

```js
window.__timelines["main"] = tl;
tl.seek(0);
```

`"main"` 必须和根元素的 `data-composition-id` 一致。

---

##### B4. `host_missing_composition_id`

**报错原文**：

```
✗ host_missing_composition_id
```

**原因**：挂载子合成时，宿主元素只有 `id` 没有 `data-composition-id`（或反过来）。

**解决**：两个都要有。

```html
<div class="clip" id="m1" data-composition-id="m1"
     data-composition-src="compositions/x.html"
     data-start="0" data-duration="3" data-track-index="0"
     data-width="1920" data-height="1080"></div>
```

---

##### B5. 渲染出来没声音，但 HTML 里明明写了 `<audio>`

**症状**：`probe` 报 `无音轨（按设计）` 但你没想要静音；或者听起来完全没声。

**原因**：`<audio>` 没写 `id`。渲染器靠 `id` 发现媒体元素，没有就**静默忽略**，而 lint 只报一条不起眼的 error。

**解决**：

```html
<!-- ❌ -->
<audio class="clip" src="a.wav" data-start="0" data-duration="2" data-track-index="30"></audio>

<!-- ✅ -->
<audio class="clip" id="a01" src="a.wav" data-start="0" data-duration="2" data-track-index="30"></audio>
```

**验证**：`node scripts/selfcheck.mjs index.html` 的 audio 那一项 PASS；渲完 `probe --audio=required` 通过。

---

##### B6. 抽帧看到的是静止的，成片却在动

**原因**：用 `requestAnimationFrame` 驱动 canvas。渲染器按帧 seek，rAF 不跟着 seek 走。

**解决**：

```js
// ❌
function loop() { draw(); requestAnimationFrame(loop); }

// ✅
const clock = { t: 0 };
tl.to(clock, { t: TOTAL, duration: TOTAL, ease: "none",
               onUpdate: () => draw(clock.t) }, 0);
draw(0);
```

---

##### B7. seek 到 30 秒和从头放到 30 秒，画面不一样

**原因**：粒子位置是逐帧累加的（`p.x += v * dt`）。

**解决**：改成闭式解，或预计算一张表。

```js
// ❌
particle.x += particle.vx * dt;

// ✅ 闭式解
const x = p.x0 + p.vx * t;
const y = p.y0 + p.vy * t + 0.5 * 900 * t * t;

// ✅ 需要循环的（星空/隧道）预计算
const ZOFF = new Float64Array(TOTAL * 60 + 2);
let acc = 0;
for (let i = 0; i <= TOTAL * 60; i++) { acc += speed(i / 60) / 60; ZOFF[i] = acc; }
function zoffAt(t) { /* 线性插值 */ }
```

---

##### B8. `Math.random()` 导致每次渲染都不一样

**解决**：用固定种子的伪随机。

```js
let _s = 20261201;
const rnd = () => (_s = (_s * 1664525 + 1013904223) % 4294967296) / 4294967296;
```

---

##### B9. 中文标题断行难看，最后一行只有一两个字

**原因**：容器宽度按英文算的。

**解决**：宽度 ≈ 字号 × 12。

```
82px 字 → 约 1000px 宽
96px 字 → 约 1150px 宽
```

或者直接缩短文案。

---

##### B10. 高亮文字看不见（伪元素做高亮）

**原因**：`::after` 用了 `z-index: -1`，跑到父元素背景后面去了。

**解决**：改用背景渐变。

```css
/* ❌ */
.hl::after { position: absolute; z-index: -1; background: rgba(255,170,60,.55); }

/* ✅ */
.hl {
  background: linear-gradient(transparent 58%,
              rgba(255,170,60,.55) 58%,
              rgba(255,170,60,.55) 92%,
              transparent 92%);
}
```

---

##### B11. 绝对定位的元素盖住了后面的文字

**原因**：`position: absolute` 脱离了文档流，和后面的元素重叠。

**解决**：如果它本来应该在流里（封条、印章），改成 `position: relative`。

---

#### C. 渲染输出

---

##### C1. 渲出来全黑 / 全白

**排查顺序**：

1. **第 0 帧是不是黑的？** 打开 `snapshot --at 0.1` 看。如果是，说明元素入场动画从 `opacity: 0` 开始且时长太长。
   → 前 3 秒的部分，第 0 帧就要有内容。
2. **背景色没设？** `html, body` 要给 `background`。
3. **全部元素都在 `display: none` 的父级里？** 检查一下。
4. **z-index 打架？** 背景层盖住了内容层。

---

##### C2. 渲出来和 snapshot 看到的不一样

**原因**（按概率排序）：

1. 用了 rAF（见 B6）
2. 用了逐帧累加（见 B7）
3. 用了 `Math.random()`（见 B8）
4. 字体没加载完就截帧 → `font-display: block` 加上
5. 用了 CSS transition 而不是 GSAP → transition 不受时间轴控制，改成 GSAP

---

##### C3. 渲染很慢 / 卡在某帧

**原因**：

- 粒子太多（>2000）或连线是全量 O(n²)
- 每帧都在建大对象（`createRadialGradient` 每个粒子一次）

**解决**：

| 元素 | 安全量级 |
|---|---|
| 节点 + 全量连线 | 200 以内 |
| 网格连线（预计算邻接） | 720 节点 + 1400 边 |
| 纯粒子 | 2000 以内 |

柔光别每个粒子都建渐变，改成两三个同心圆叠加，或者用 `shadowBlur`。

---

##### C4. 成片文件特别大（150 MB+）

**原因**：粒子密集的画面压缩率低。

**解决**：渲完再压一遍。

```bash
# 交付用（画质几乎无损）
ffmpeg -i out.mp4 -c:v libx264 -crf 26 -preset veryfast -an -y web.mp4

# 检查
node scripts/probe.mjs web.mp4 --audio=none --expect-dur=72
```

实测：158 MB 的母版压到 CRF 26 是 21 MB，肉眼没有区别。

---

##### C5. 中文变成方块或奇怪的字体

**原因**：`@font-face` 指向的文件不存在，或者 `.ttc` 没被正确识别。

**解决**：

1. 确认 `assets/fonts/` 里真有那个文件
2. `.ttc` 用 `format("truetype")`
3. 加上 `font-display: block`

```css
@font-face {
  font-family: "Song";
  src: url("assets/fonts/SimSun.ttc") format("truetype");
  font-weight: 400;
  font-display: block;
}
```

---

##### C6. 音画不同步

**原因**：`data-start` 和画面动效的时间点差了一点。

**解决**：音效的 `data-start` 必须和画面动效的**起手秒数完全一致**。

```js
// 画面：1.40 秒砸下
tl.fromTo("#num", {...}, {...}, 1.40);
// 音效：data-start="1.40"
```

容忍度大约 0.1 秒，超过就不对味。

---

#### D. 脚本

---

##### D1. `probe.mjs` 报 `全片解码零 error` FAIL

**症状**：

```
[FAIL] 全片解码零 error   h264 ... [error messages]
```

**原因**：编码过程有问题，文件有损坏帧。

**排查**：

```bash
ffmpeg -v error -i out.mp4 -f null - 2>&1 | head -30
```

**解决**：

1. 重新渲染一次（偶发的编码失败）
2. 检查磁盘空间
3. 如果每次都失败，检查是不是某一段画面有异常（大图、超大 canvas）

---

##### D2. `contact-sheet.mjs` 报 `跑不起来 ffmpeg`

**原因**：ffmpeg 不在 PATH 上，或者用了别名。

**解决**：

```bash
# 指定路径
$env:FFMPEG="C:\path\to\ffmpeg.exe"      # PowerShell
export FFMPEG=/usr/local/bin/ffmpeg      # bash

node scripts/contact-sheet.mjs out.mp4 ./review
```

`probe.mjs` 同样支持 `FFMPEG` / `FFPROBE` 两个环境变量。

---

##### D3. `loopback-audio.py` 录出来全是静音

**原因**（最常见）：**默认播放设备是虚拟声卡**（FxSound / Voicemeeter / Steam Streaming），但你去录 Realtek 的「立体声混音」，那是另一张卡，当然没声。

**解决**：脚本已经按「默认扬声器同名」去找 loopback 了。如果还是静音：

1. 确认播放器真的在放、且没静音
2. 跑一下脚本，看开头的 `默认扬声器:` 和 `录制设备:` 是不是同一张卡
3. 不匹配的话，在 Windows 声音设置里把默认播放设备换成你实际用的那个

---

##### D4. `loopback-audio.py` 报 `没有找到 loopback 设备`

**原因**：系统没有可用的 loopback 设备。

**解决**：

- Windows：声音设置 → 录制 → 右键显示禁用的设备 → 启用「立体声混音」
- 或者装一个虚拟声卡（VB-Cable / Voicemeeter）

---

#### E. 其他环境问题

---

##### E1. `git clone` 报 `schannel: failed to receive handshake`

**原因**：Windows 的 schannel TLS 后端 + 代理/TUN 冲突。

**解决**：

```bash
# 换后端
git -c http.sslBackend=openssl clone <url>

# 或者走代理
git -c http.proxy=http://127.0.0.1:<你的代理端口> clone <url>
```

**还不行就用 PowerShell 抓**（走 .NET 的 HTTP 栈，通常不受影响）：

```powershell
Invoke-WebRequest "https://raw.githubusercontent.com/..." -OutFile file.md
```

---

##### E2. 路径里有中文或空格导致失败

**解决**：项目路径**全用英文 + 无空格**。

```
❌ D:\我的文档\视频 项目\
✅ D:\projects\video-01\
```

---

### 七、做出来不好看怎么办

这些不是报错，是"能渲但效果差"。按症状查。

---

#### 1. 看着很闷，想划走

**真正的原因**：有连续的"没有信号"段。

**怎么找**：把每一镜时长列出来，找**最长的那几镜**，问自己"这几秒里有变化吗？"

**改法**：在空档里加一个变化（不是加特效，是加信息）。

> 目标：**每 1.5–2.5 秒必须有一次明显视觉变化。**

---

#### 2. 画面很酷，但看完记不住任何东西

**原因**：动效是装饰，不是说明。

**怎么找**：逐镜问

> 把这个动效换成别的，观众对这句话的理解会不会变差？

答"不会"的，就是装饰。

**改法**：换成能表达那句话的**关系**。比如"它只猜下一个词" → 概率分支树，而不是一片飘过的粒子。

---

#### 3. 从头到尾一个风格，很平

**原因**：没有情绪曲线。

**改法**：

- 前 3 秒亮、满、快
- 3 秒后进入克制的黑金
- 全片按情绪分 3–4 幕，每幕换一次主色
- 每 20–30 秒给一次 1 秒的静止或慢推

---

#### 4. 音效听着吵

**原因**：密度太高。

**改法**：

- 全片 2–4 个，只在"结论落地"（数字停住、柱子长满、结论出来）
- **切镜头不要配**——好剪辑的切点不该被听见
- 音效少的时候单个音量可以大（0.85），多的时候每个都要压（0.45）

**判断标准**：静音看一遍，再用声音看一遍。**加了声音之后更累 = 加多了。**

---

#### 5. 每个转场都一个样

**原因**：一个转场套全片。

**改法**：给每个转场找理由，见 `references/motion-language.md` 的转场表。**同一个全片只用一次。**

---

#### 6. 字在手机上看不清

**改法**：

1. `contact-sheet.mjs` 抽帧后，把图缩到 **360px 宽**再看
2. 正文最小 42px，注释最小 23px（在 1920 宽下）
3. 深色底上的文字加 `text-shadow`

---

#### 7. 现在这版挺好，但不够"高级"

**能加分的三件事**：

1. **体积光**：`globalCompositeOperation = "lighter"`
2. **差速运动**：内圈快外圈慢（`w = k / r^0.55`）
3. **持续微动**：整片缓慢旋转（0.004 rad/s）+ 亮度呼吸（`sin`）

**会减分的**：

- 一次性的大爆炸（看第二遍就没了）
- 到处闪烁（累）

---

### 八、FAQ

**Q：一定要用 HyperFrames 吗？能换成 Remotion / Motion Canvas 吗？**

A：方法论（六道门、判据、验收清单）是引擎无关的。但本仓的模板、脚本、坑都针对 HyperFrames。换引擎要自己重写工程层。

**Q：必须会写代码吗？**

A：会用这个技能的 Agent 就不需要。但如果要自己改画面，得会 HTML/CSS/JS 基础。

**Q：一条片子要多久？**

A：熟手 2–3 小时（含返工）。渲染本身只要 1 分钟。

**Q：能做成竖屏吗？**

A：能。根元素改成 `data-width="1080" data-height="1920"`，所有尺寸按比例调。注意抖音竖屏流量更大。

**Q：能加配音吗？**

A：能。本地 TTS 或外部生成的 wav，用 `<audio>` 放进去。但要重新设计字幕——有配音时字幕是辅助，没配音时字幕承担全部叙事。

**Q：为什么脚本叫 `hf.mjs`？**

A：HyperFrames 的缩写。它是绕开 npx 的直连启动器，npm 不可达时的救命方案。

**Q：2 秒跳出率还是很高怎么办？**

A：

1. 先确认第 0 帧不是黑的、有 ≥100px 的大字
2. 确认前 3 秒切了 3–4 次
3. 确认主体占屏 ≥40%
4. 以上都做了还是高 → 可能是标题/封面问题，不是视频本身

---

## 目录

```
shortform-video/
├── skills/shortform-video/SKILL.md   主手册（宿主读这个）
├── references/
│   ├── quality-gates.md              六道门的完整判据与验收表
│   ├── motion-language.md            节奏、转场、色彩、声音、界面装置
│   ├── authoring.md                  HTML/GSAP/Canvas 工程规约与坑
│   └── verification.md               验收清单（逐帧/360px/解码）
├── templates/
│   ├── starter/                      可跑的最小工程（3 场 8 秒）
│   ├── storyboard.md                 分镜表模板，含「动效在解释什么」一列
│   └── release-copy.md               发布文案模板
├── scripts/
│   ├── selfcheck.mjs                 静态自检（不依赖渲染器，查 8 类静默错误）
│   ├── contact-sheet.mjs             mp4 → 联系表 + 切点前后帧
│   ├── probe.mjs                     成片体检（流/时长/全片解码）
│   ├── setup-fonts.ps1               Windows 字体复制
│   └── loopback-audio.py             录系统声音，分析参考片的音效密度
└── examples/
    └── 01-hallucination/             一条 72 秒完整案例
```

---

## 里面几个值钱的坑

都是实测踩出来的，不是查文档抄的：

| 坑 | 后果 | 正确做法 |
|---|---|---|
| `<audio>` 不写 `id` | **成片静音**，lint 只报一条不起眼的 error | 必须写 `id` |
| 系统字体名直接写 `font-family` | lint 拒绝；渲染退回默认字体 | 字体文件放进项目 + `@font-face` |
| GSAP 动 `fontSize` / `letterSpacing` / `left` | 文字抖动 / lint 拦 | 只动 `transform` 和 `opacity` |
| 用 `requestAnimationFrame` 驱动 canvas | **抽帧时静止，成片才动** | `tl.to(clock, { onUpdate })` |
| 逐帧累加粒子位置 | seek 到 30 秒和从头放 30 秒不一样 | 闭式解，或预计算位移表 |
| 伪元素 `z-index:-1` 做高亮 | 被父元素背景盖住，看不见 | 改用 `linear-gradient` 背景 |
| 中文标题容器按英文宽度算 | 断出「只有一个字」的末行 | 宽度 ≈ 字号 × 12 |
| 录 Realtek「立体声混音」想抓参考片声音 | 满幅静音（默认设备是虚拟声卡） | 按**默认扬声器同名**找 loopback |

---

## 实测数据（这份文档的来源）

| 观测 | 数值 |
|---|---|
| 失败案例：第 0 帧黑屏 + 2.8 秒静止小字 | 2 秒跳出 46.89%，平均播放 4.19s / 43s |
| 修正后：满屏大字 + 3 秒 3 句 | 目标 2 秒跳出 < 35% |
| 参考片平均单镜 | 2.0s（短视频）/ 5.4s（中视频）/ 56 秒不切（长视频） |
| 参考片音效密度 | 瞬态每 3 秒一次，与切点不对齐 → 音效极少 |

---

## 许可

MIT。用、改、商用都行。

---

## English summary

A skill package for producing 60–90s knowledge short-videos, end to end: topic selection → script → storyboard → **authoring every frame in HTML/CSS/GSAP/Canvas** → render to MP4 → verification.

It encodes **judgment**, not tool usage:

- Retention comes from *signal density* (a noticeable visual change every 1.5–2.5s), not from speed.
- Motion must *explain* something. If swapping it out doesn't hurt comprehension, it's decoration — delete it.
- The first 3 seconds need their own design: frame 0 must never be black.
- Each transition needs a reason, and no transition should appear twice in one film.
- Sound is 90% music; keep 2–4 SFX for moments where a conclusion lands.

Includes a runnable starter, a full 72s example, and scripts for contact sheets, delivery probing, and reference-audio analysis.

Rendered with [HyperFrames](https://github.com/hyperframes/hyperframes).


---



