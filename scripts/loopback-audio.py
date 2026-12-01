#!/usr/bin/env python3
"""
loopback-audio.py —— 录下「系统正在播放的声音」，分析参考片的声音构成。

为什么需要它：
浏览器通常抓不到抖音/YouTube 的音轨（MSE blob、Web Audio 节点被占、MediaRecorder 起不来）。
但系统输出可以录。

依赖：
    pip install soundcard numpy

注意（实测踩过的坑）：
    如果默认播放设备是虚拟声卡（FxSound / Voicemeeter 等），
    录 Realtek 的「立体声混音」会得到满幅静音。
    必须按“默认扬声器同名”去找 loopback 设备——下面的代码就是这么做的。

用法：
    python loopback-audio.py 18          # 录 18 秒并分析
    python loopback-audio.py 18 out.wav  # 同时保存

看什么：
    · 包络有没有降到 0 —— 一直不为 0 说明 BGM 全程铺底
    · 瞬态出现在哪 —— 和镜头切点对不上，说明那是音乐律动，不是音效
"""
import sys
import time
import wave
import numpy as np

try:
    import soundcard as sc
except ImportError:
    print("缺依赖：pip install soundcard numpy")
    sys.exit(1)

DUR = float(sys.argv[1]) if len(sys.argv) > 1 else 18.0
OUT = sys.argv[2] if len(sys.argv) > 2 else None
SR = 48000

speaker = sc.default_speaker()
print(f"默认扬声器: {speaker.name}")

# 关键：找和默认扬声器同名的 loopback，而不是随便一个 loopback
target = None
for m in sc.all_microphones(include_loopback=True):
    if m.isloopback and m.name == speaker.name:
        target = m
        break
if target is None:
    for m in sc.all_microphones(include_loopback=True):
        if m.isloopback:
            target = m
            break
if target is None:
    print("没有找到 loopback 设备。Windows 上需要能录系统输出的设备。")
    sys.exit(1)

print(f"录制设备: {target.name}  (loopback={target.isloopback})")

chunks = []
with target.recorder(samplerate=SR, channels=2, blocksize=4800) as rec:
    t0 = time.time()
    while time.time() - t0 < DUR:
        chunks.append(rec.record(numframes=4800))

data = np.concatenate(chunks, axis=0)
mono = data.mean(axis=1)
peak = float(np.abs(mono).max())
rms = float(np.sqrt((mono ** 2).mean()))
print(f"录了 {len(mono) / SR:.2f}s | 峰值 {peak:.4f} | RMS {rms:.5f}")

if peak < 1e-4:
    print("\n几乎全是静音。可能原因：")
    print("  · 播放器没在放，或者被静音了")
    print("  · 默认播放设备是虚拟声卡，但你录的是另一张卡")
    sys.exit(2)

if OUT:
    pcm = (np.clip(mono, -1, 1) * 32767).astype("<i2")
    with wave.open(OUT, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    print(f"已保存: {OUT}")

# 0.1 秒窗的包络
win = int(SR * 0.1)
n = len(mono) // win
env = np.array([np.sqrt((mono[i * win:(i + 1) * win] ** 2).mean()) for i in range(n)])

print("\n包络（0.5 秒取最大值）:")
for i in range(0, n, 5):
    v = float(env[i:i + 5].max())
    print(f"{i * 0.1:6.1f}s {v:.3f} " + "#" * int(v * 90))

lo = float(env.min())
print(f"\n最低包络 {lo:.4f}  →  " + ("全程有底音（BGM 铺底）" if lo > 0.005 else "有静音段"))

# 瞬态
th = []
for i in range(5, n - 5):
    base = float(env[i - 5:i + 5].mean())
    if env[i] > base * 2.0 and env[i] > 0.02:
        if not th or i - th[-1] > 6:
            th.append(i)
times = [round(i * 0.1, 1) for i in th]
print(f"瞬态 {len(th)} 次: {times}")
if len(th) >= 2:
    gaps = [round(times[i] - times[i - 1], 1) for i in range(1, len(times))]
    print(f"平均间隔 {np.mean(gaps):.1f}s")
print("\n把瞬态时间和镜头切点对照：")
print("  对不上 → 那是音乐律动，不是音效 → 音效应该更少")
print("  对得上 → 它在用音效标记剪辑点 → 可以学，但别每个切点都配")
