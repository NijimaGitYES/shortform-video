# 贡献指南

谢谢你看这个仓库。下面是最有用的几种参与方式。

## 报问题

提 issue 之前：

1. 先查 [docs/使用说明.md](../docs/使用说明.md) 的「六、报错速查」
2. 跑一遍 `node scripts/selfcheck.mjs <你的 index.html>`，看是不是已知的坑

提 issue 时请带上：

- 操作系统 + Node 版本 + `node "$(npm root -g)/hyperframes/bin/hyperframes.mjs" --version`
- 完整的报错原文（不要截断）
- 最小复现：一个能跑出问题的 `index.html`，或者至少出问题的那几行

## 提改进

**最有价值的贡献是「新的翻车经验」。**

这个仓库的核心不是功能，是判断和坑。如果你做片子时踩到了这里没写的坑，欢迎提 PR 补进 `references/authoring.md`，格式：

```markdown
### 现象

（一句话说清你看到了什么）

### 原因

（为什么会这样）

### 改法

（最小改动的正确做法）

### 验证

（怎么确认修好了）
```

只写现象不写原因的不收——因为那会变成玄学清单。

## 提代码

- 脚本保持**零依赖**（只用 Node 内置模块或 Python 标准库）
- 改动后请自测：`node --check scripts/<file>.mjs`
- 涉及模板的，跑一次 `node scripts/selfcheck.mjs templates/starter/index.html`

## 提交信息

用 Conventional Commits：

```
feat: 新增 xxx
fix: 修复 xxx
docs: 更新 xxx
```

## 不要提交

- API 密钥、token、密码
- 你本机的绝对路径（`C:\Users\你的名字\...`）
- 字体文件（`.ttf` / `.ttc`，有版权）
- 成片 `.mp4`、`.wav`
- `.env`

`.gitignore` 已经挡掉大部分了，提交前 `git diff --cached` 看一眼。

## 许可

提交即同意以 [MIT](../LICENSE) 许可发布。
