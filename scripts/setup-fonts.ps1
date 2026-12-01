# 把中文字体复制进项目 —— Windows 版
#
# 用法（在项目根目录跑）：
#   powershell -ExecutionPolicy Bypass -File scripts/setup-fonts.ps1
#
# 不复制字体的话，HyperFrames 的 lint 会拒绝系统字体名，
# 而且渲染时可能退回默认字体，中文会变成方块或难看的黑体。

param([string]$Dest = "assets/fonts")

$targets = @(
  @{ src = "C:\Windows\Fonts\simsun.ttc";            name = "SimSun.ttc" },
  @{ src = "C:\Windows\Fonts\Deng.ttf";              name = "DengXian-Regular.ttf" },
  @{ src = "C:\Windows\Fonts\Dengb.ttf";             name = "DengXian-Bold.ttf" }
)

New-Item -ItemType Directory -Force -Path $Dest | Out-Null

$copied = 0
foreach ($t in $targets) {
  if (Test-Path $t.src) {
    Copy-Item $t.src (Join-Path $Dest $t.name) -Force
    Write-Host "  ✓ $($t.name)" -ForegroundColor Green
    $copied++
  } else {
    Write-Host "  - 跳过 $($t.name)（本机没有 $($t.src)）" -ForegroundColor DarkGray
  }
}

if ($copied -eq 0) {
  Write-Host ""
  Write-Host "没找到任何中文字体。请手动把 .ttf/.ttc 放进 $Dest，" -ForegroundColor Yellow
  Write-Host "并在 index.html 的 @font-face 里改成对应的文件名。" -ForegroundColor Yellow
  exit 1
}

Write-Host ""
Write-Host "完成，$copied 个字体已复制到 $Dest" -ForegroundColor Cyan
Write-Host "记得在 CSS 里这样声明（字体名可以自己起）：" -ForegroundColor DarkGray
Write-Host '  @font-face { font-family: "Song"; src: url("assets/fonts/SimSun.ttc") format("truetype"); font-weight: 700; font-display: block; }'
