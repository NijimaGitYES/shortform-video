# Changelog

本文件记录所有值得注意的变更。
格式参考 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，版本号遵循 [语义化版本](https://semver.org/lang/zh-CN/)。

## [1.0.0] - 2026-12-02

首个可用版本。

### 新增

- **主手册** `skills/shortform-video/SKILL.md`：六道门工作流 + 五条判断准则
- **参考资料**
  - `references/quality-gates.md` —— 六道门的完整判据与验收表
  - `references/motion-language.md` —— 节奏、转场、色彩、声音、界面装置
  - `references/authoring.md` —— HTML/GSAP/Canvas 工程规约与 8 个实测的坑
  - `references/verification.md` —— 验收清单
- **完整使用说明** `docs/使用说明.md` —— 含 28 条报错的排查与修复
- **模板**
  - `templates/starter/` —— 可跑的最小工程（3 场 8 秒，已验证 lint 0 error、渲出 1.9 MB 成片）
  - `templates/storyboard.md` —— 分镜表，含「动效在解释什么」一列
  - `templates/release-copy.md` —— 发布文案模板
- **脚本**
  - `scripts/selfcheck.mjs` —— 静态自检，不依赖渲染器查 8 类静默错误
  - `scripts/contact-sheet.mjs` —— mp4 → 联系表 + 切点前后帧
  - `scripts/probe.mjs` —— 成片体检（流 / 时长 / 全片解码 / 首中末帧）
  - `scripts/hf.mjs` —— 绕过 npx 直连本地 HyperFrames
  - `scripts/setup-fonts.ps1` —— Windows 中文一键复制
  - `scripts/loopback-audio.py` —— 录系统声音分析参考片音效密度
- **完整案例** `examples/01-hallucination/` —— 72 秒 / 10 场 / 7 种可视化

### 实测数据

- 失败案例（第 0 帧黑屏 + 2.8 秒静止小字）：2 秒跳出 **46.89%**，平均播放 4.19s / 43s
- 三条高赞参考片的视觉变化间隔：**56 秒 / 5.4 秒 / 2.0 秒**
- 参考片音效密度：瞬态每 3 秒一次，**与镜头切点不对齐**
