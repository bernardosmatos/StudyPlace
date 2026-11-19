"""Sintetiza a trilha épica + efeitos sonoros do filme a partir de src/cues.json.

Saída: public/trilha.wav (44.1 kHz, estéreo).
Tudo é gerado proceduralmente (sem samples externos).
"""
import json
import os

import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt

SR = 44100
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CUES = json.load(open(os.path.join(ROOT, "src", "cues.json"), encoding="utf-8"))
DUR = CUES["duration"]
N = int(DUR * SR) + SR
R = np.random.default_rng(7)


# ------------------------------------------------------------------ utilidades
def tt(d):
    return np.arange(int(d * SR)) / SR


def lp(x, f, order=2):
    return sosfilt(butter(order, min(f, SR / 2 - 100), "low", fs=SR, output="sos"), x)


def hp(x, f, order=2):
    return sosfilt(butter(order, f, "high", fs=SR, output="sos"), x)


def bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, min(hi, SR / 2 - 100)], "band", fs=SR, output="sos"), x)


def noise(d):
    return R.standard_normal(int(d * SR))


def expdec(d, tau):
    return np.exp(-tt(d) / tau)


def adsr(d, a=0.01, r=0.1):
    t = tt(d)
    e = np.minimum(1, t / max(a, 1e-4))
    e *= np.clip((d - t) / max(r, 1e-4), 0, 1)
    return e


def sweep(f0, f1, d, curve="exp"):
    t = tt(d)
    if curve == "exp":
        f = f0 * (f1 / f0) ** (t / d)
    else:
        f = f0 + (f1 - f0) * t / d
    return np.sin(2 * np.pi * np.cumsum(f) / SR)


def saw(freq, d, harm=10, detune=0.0):
    t = tt(d)
    out = np.zeros_like(t)
    for k in range(1, harm + 1):
        if freq * k > 12000:
            break
        out += np.sin(2 * np.pi * freq * k * (1 + detune) * t + k) / k
    return out


def mtof(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def place(buf, x, t0, gain=1.0):
    i = int(t0 * SR)
    if i >= len(buf):
        return
    j = min(len(buf), i + len(x))
    if i < 0:
        x = x[-i:]
        i = 0
        j = min(len(buf), len(x))
    buf[i:j] += x[: j - i] * gain


def automation(points):
    ts = np.array([p[0] for p in points])
    gs = np.array([p[1] for p in points])
    t = np.arange(N) / SR
    return np.interp(t, ts, gs, left=gs[0], right=gs[-1])


# ------------------------------------------------------------------ efeitos
def fx_boom(d=3.0):
    return 0.9 * sweep(55, 28, d) * expdec(d, 0.9) + 0.6 * lp(noise(d), 180) * expdec(d, 0.5)


def fx_hit():
    d = 2.2
    body = 0.8 * sweep(90, 40, d) * expdec(d, 0.35)
    crack = 0.7 * bp(noise(d), 300, 6000) * expdec(d, 0.08)
    metal = sum(np.sin(2 * np.pi * f * tt(d)) * expdec(d, 0.6 / (i + 1)) for i, f in enumerate([220, 563, 1187, 1873])) * 0.12
    return body + crack + metal


def fx_glitch():
    d = 0.6
    out = np.zeros(int(d * SR))
    t = 0.0
    while t < d - 0.05:
        seg = R.uniform(0.02, 0.07)
        f = R.choice([110, 220, 880, 1760, 3520])
        x = np.sign(np.sin(2 * np.pi * f * tt(seg))) * 0.4
        place(out, x, t)
        t += seg + R.uniform(0, 0.03)
    return out + 0.3 * hp(noise(d), 3000) * (R.random(int(d * SR)) > 0.7)


def fx_whoosh(d=1.2):
    t = tt(d)
    env = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 2
    a = bp(noise(d), 300, 1200)
    b = bp(noise(d), 1500, 6000)
    k = t / d
    return (a * (1 - k) + b * k) * env * 0.9


def fx_thud():
    d = 1.2
    return 0.9 * sweep(85, 38, d) * expdec(d, 0.25) + 0.4 * lp(noise(d), 400) * expdec(d, 0.06)


def fx_clang():
    d = 2.5
    out = sum(np.sin(2 * np.pi * f * tt(d) + i) * expdec(d, 1.2 / (1 + i * 0.6)) for i, f in enumerate([523, 1347, 2210, 3120, 4010]))
    return 0.25 * out + 0.3 * hp(noise(d), 2000) * expdec(d, 0.03)


def fx_doomrise(d):
    t = tt(d)
    f = 70 * (4.5 ** (t / d))
    ph = 2 * np.pi * np.cumsum(f) / SR
    tone = sum(np.sin(ph * k * (1 + 0.004 * j)) / k for k in range(1, 7) for j in (-1, 1))
    trem = 0.7 + 0.3 * np.sin(2 * np.pi * (4 + 14 * t / d) * t)
    env = (t / d) ** 2
    zap = hp(noise(d), 2500) * (R.random(len(t)) > 0.985) * 1.5
    return lp(tone, 2500) * trem * env * 0.18 + lp(noise(d), 300 + 2000 * 0.5) * env * 0.3 + zap * env


def fx_explosion(d=4.0, big=1.0):
    t = tt(d)
    nz = noise(d)
    lo = lp(nz, 250)
    mid = lp(nz, 1800)
    hi = lp(nz, 6000)
    env_hi = expdec(d, 0.15)
    env_mid = expdec(d, 0.6)
    env_lo = expdec(d, 1.4 * big)
    sub = sweep(60, 25, d) * expdec(d, 1.2 * big)
    rumble = lp(nz, 90) * expdec(d, 2.0 * big) * 3
    return (hi * env_hi * 0.6 + mid * env_mid * 0.6 + lo * env_lo * 1.2 + sub * 1.0 + rumble) * 0.8


def bubble(f0, d=0.06):
    t = tt(d)
    f = f0 * (1 + 3.5 * t / d)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * expdec(d, d / 3)


def fx_glug(d):
    out = np.zeros(int(d * SR))
    # despejo contínuo
    t = tt(d)
    pour = bp(noise(d), 500, 2200) * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * t)) * np.clip(np.minimum(t / 0.2, (d - t) / 0.5), 0, 1)
    out += pour * 0.12
    # golfadas "GLUG"
    pos = 0.0
    while pos < d - 0.2:
        f0 = R.uniform(140, 260)
        dd = R.uniform(0.11, 0.18)
        place(out, bubble(f0, dd) * 0.9, pos)
        for _ in range(R.integers(2, 5)):
            place(out, bubble(R.uniform(500, 1400), R.uniform(0.03, 0.06)) * 0.35, pos + R.uniform(0, 0.15))
        pos += R.uniform(0.17, 0.28)
    return lp(out, 5000)


def fx_portal(d):
    t = tt(d)
    env = np.clip(t / (d * 0.6), 0, 1) ** 1.5 * np.clip((d - t) / 0.8, 0, 1)
    tone = np.zeros_like(t)
    for i, base in enumerate([220, 277.2, 329.6, 440, 554.4, 659.3]):
        vib = 1 + 0.01 * np.sin(2 * np.pi * (5 + i) * t)
        f = base * (1 + 0.6 * t / d) * vib
        tone += np.sin(2 * np.pi * np.cumsum(f) / SR) / (1 + i * 0.4)
    shimmer = hp(noise(d), 4000) * (0.5 + 0.5 * np.sin(2 * np.pi * 16 * t))
    return (tone * 0.15 + shimmer * 0.15 + lp(noise(d), 300) * 0.3) * env


def fx_ice():
    d = 3.0
    out = 0.7 * fx_hit()[: int(d * SR)] if len(fx_hit()) >= int(d * SR) else np.pad(fx_hit(), (0, int(d * SR) - len(fx_hit())))
    for _ in range(26):
        f = R.uniform(2000, 7000)
        dd = R.uniform(0.3, 1.2)
        place(out, np.sin(2 * np.pi * f * tt(dd)) * expdec(dd, dd / 4) * 0.12, R.uniform(0, 1.2))
    out += hp(noise(d), 3000) * expdec(d, 0.05) * 0.5
    return out


def fx_fire():
    d = 2.5
    t = tt(d)
    env = np.clip(t / 0.15, 0, 1) * expdec(d, 0.9)
    roar = lp(noise(d), 900) * env * 1.0
    crackle = hp(noise(d), 2000) * (R.random(len(t)) > 0.993) * 2.5 * env
    return roar + crackle + fx_whoosh(d) * 0.4


def fx_roar():
    d = 2.2
    t = tt(d)
    f = 75 + 25 * np.sin(np.pi * t / d)
    growl = sum(np.sin(2 * np.pi * np.cumsum(f * k) / SR) / k for k in range(1, 12))
    am = 0.6 + 0.4 * np.sin(2 * np.pi * 28 * t)
    env = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 0.7
    breath = bp(noise(d), 250, 1400) * 0.8
    return lp(growl * am * 0.35 + breath, 2500) * env


def fx_laser():
    d = 1.4
    t = tt(d)
    f = 2400 * (0.08 ** (t / d)) * (1 + 0.15 * np.sin(2 * np.pi * 40 * t))
    z = np.sin(2 * np.pi * np.cumsum(f) / SR)
    hum = saw(110, d, 8) * 0.25
    return (z * 0.4 + hum) * expdec(d, 0.6)


def fx_crack():
    d = 0.6
    return hp(noise(d), 1800) * expdec(d, 0.03) * 0.9 + sweep(120, 50, d) * expdec(d, 0.08) * 0.6


def fx_heart(d):
    out = np.zeros(int(d * SR))
    p = 0.0
    while p < d - 0.3:
        for off, g in ((0, 1.0), (0.22, 0.7)):
            x = sweep(65, 40, 0.25) * expdec(0.25, 0.06)
            place(out, x * g, p + off)
        p += 0.95
    return lp(out, 200) * 2.0


def fx_clac():
    d = 0.8
    click = hp(noise(0.006), 2500) * 1.5
    ping = np.sin(2 * np.pi * 1850 * tt(0.15)) * expdec(0.15, 0.03) * 0.6
    ping2 = np.sin(2 * np.pi * 3400 * tt(0.1)) * expdec(0.1, 0.02) * 0.3
    hiss = hp(noise(0.5), 4000) * expdec(0.5, 0.12) * 0.25
    out = np.zeros(int(d * SR))
    place(out, click, 0)
    place(out, ping, 0.002)
    place(out, ping2, 0.002)
    place(out, hiss, 0.01)
    return out


def fx_riser(d):
    t = tt(d)
    k = t / d
    nz = noise(d)
    lo = bp(nz, 300, 900)
    hi = bp(nz, 2000, 9000)
    tone = np.zeros_like(t)
    for base in (110, 165, 220):
        f = base * (8 ** k)
        tone += np.sin(2 * np.pi * np.cumsum(f) / SR)
    env = k ** 2.2
    return ((lo * (1 - k) + hi * k) * 0.6 + tone * 0.12) * env


def fx_bottle():
    d = 2.6
    out = lp(noise(d), 300) * 0.15 * np.clip((d - tt(d)) / d, 0, 1)
    for p in (0.0, 0.45, 0.8, 1.1, 1.35, 1.55):
        f = R.uniform(2600, 3600)
        place(out, np.sin(2 * np.pi * f * tt(0.4)) * expdec(0.4, 0.07) * 0.35, p)
        place(out, np.sin(2 * np.pi * f * 1.51 * tt(0.3)) * expdec(0.3, 0.05) * 0.15, p)
    return out


def make_sfx():
    out = np.zeros(N)
    for c in CUES["sfx"]:
        typ, t0, g = c["type"], c["t"], c.get("gain", 1.0)
        dur = c.get("dur", 2.0)
        x = {
            "boom": lambda: fx_boom(),
            "hit": fx_hit,
            "glitch": fx_glitch,
            "whoosh": lambda: fx_whoosh(1.0),
            "thud": fx_thud,
            "clang": fx_clang,
            "doomrise": lambda: fx_doomrise(dur),
            "explosion": lambda: fx_explosion(4.0),
            "glug": lambda: fx_glug(dur),
            "portal": lambda: fx_portal(dur),
            "ice": fx_ice,
            "fire": fx_fire,
            "roar": fx_roar,
            "laser": fx_laser,
            "crack": fx_crack,
            "heart": lambda: fx_heart(dur),
            "clac": fx_clac,
            "riser": lambda: fx_riser(dur),
            "mega": lambda: fx_explosion(7.0, big=2.2) * 1.4,
            "bottle": fx_bottle,
        }[typ]()
        # whoosh termina no instante marcado
        if typ in ("whoosh",):
            t0 -= 0.6
        place(out, x, t0, g)
    # ambiente do campo de batalha (vento + estrondos)
    amb = lp(noise(DUR + 1), 400)[:N] * 0.12
    amb_auto = automation([(0, 0), (9, 0), (10, 1), (27.5, 1), (29, 1.4), (31, 0.2), (34, 0), (35.5, 0), (41, 0.3), (68, 0.3), (69, 0), (118, 0), (119, 0.6), (131, 0.3), (154, 0.3), (155.5, 1.2), (160, 0.4), (172, 0), (184, 0), (186, 0.6), (213, 0.6), (214, 0)])
    out += amb * amb_auto
    return out


# ------------------------------------------------------------------ música
BPM = 100
BEAT = 60 / BPM
BAR = BEAT * 4
M0 = 37.0  # início da música épica
M1 = 184.0
# Ré menor épico: i – VI – III – VII
CHORDS = [[50, 62, 65, 69], [46, 58, 62, 65], [53, 60, 65, 69], [48, 60, 64, 67]]
ROOTS = [38, 34, 41, 36]
MELODY = [
    [(74, 1.5), (69, 0.5), (74, 1), (77, 1)],
    [(77, 1.5), (74, 0.5), (70, 2)],
    [(72, 1.5), (69, 0.5), (72, 1), (77, 1)],
    [(76, 3), (72, 1)],
]


def bars():
    t = M0
    i = 0
    while t < M1:
        yield i, t
        t += BAR
        i += 1


def layer_pad():
    out = np.zeros(N)
    for i, t0 in bars():
        for m in CHORDS[i % 4]:
            d = BAR + 0.8
            x = (saw(mtof(m), d, 8, 0.003) + saw(mtof(m), d, 8, -0.003)) * adsr(d, 0.35, 0.8) * 0.12
            place(out, x, t0)
    return lp(out, 1800)


def layer_ostinato():
    out = np.zeros(N)
    pat = [0, 0, 12, 0, 0, 0, 10, 0]
    for i, t0 in bars():
        root = ROOTS[i % 4]
        for k in range(8):
            d = 0.26
            m = root + pat[k]
            x = (saw(mtof(m), d, 9) + 0.6 * saw(mtof(m + 12), d, 6)) * adsr(d, 0.005, 0.2) * (1.0 if k % 2 == 0 else 0.7)
            place(out, x * 0.22, t0 + k * BEAT / 2)
    return lp(out, 2600)


def taiko(g=1.0):
    d = 0.7
    return (sweep(78, 42, d) * expdec(d, 0.18) + lp(noise(d), 600) * expdec(d, 0.03) * 0.6) * g


def layer_taiko():
    out = np.zeros(N)
    hits = [(0, 1.0), (1.5, 0.6), (2, 0.9), (3, 0.7), (3.5, 0.6)]
    for i, t0 in bars():
        for b, g in hits:
            place(out, taiko(g), t0 + b * BEAT)
    # crescendo acelerando antes do "AVANTE"
    t = 141.0
    while t < 147.2:
        k = (t - 141) / 6.2
        place(out, taiko(0.4 + 0.6 * k), t)
        t += BEAT / (1 if k < 0.35 else 2 if k < 0.7 else 4)
    return out


def snare(g=1.0):
    d = 0.25
    return (bp(noise(d), 900, 6000) * expdec(d, 0.05) + np.sin(2 * np.pi * 190 * tt(d)) * expdec(d, 0.03) * 0.5) * g


def layer_snare():
    out = np.zeros(N)
    for i, t0 in bars():
        place(out, snare(0.8), t0 + BEAT)
        place(out, snare(0.8), t0 + 3 * BEAT)
        place(out, snare(0.35), t0 + 3.75 * BEAT)
    t = 141.0
    while t < 147.2:
        k = (t - 141) / 6.2
        place(out, snare(0.2 + 0.8 * k), t)
        t += BEAT / 4
    return out


def brass(m, d):
    t = tt(d)
    vib = 1 + 0.006 * np.sin(2 * np.pi * 5.2 * t) * np.clip(t / 0.4, 0, 1)
    ph = 2 * np.pi * np.cumsum(mtof(m) * vib) / SR
    x = sum(np.sin(ph * k) / (k ** 0.9) for k in range(1, 12))
    return lp(x, 2200) * adsr(d, 0.06, 0.15)


def layer_melody():
    out = np.zeros(N)
    for i, t0 in bars():
        pos = t0
        for m, b in MELODY[i % 4]:
            d = b * BEAT
            place(out, brass(m, d + 0.05) * 0.16, pos)
            place(out, brass(m - 12, d + 0.05) * 0.10, pos)
            pos += d
    return out


def choir_note(m, d):
    t = tt(d)
    out = np.zeros_like(t)
    f = mtof(m)
    for k in range(1, 16):
        fk = f * k
        w = np.exp(-((fk - 700) / 250) ** 2) + 0.7 * np.exp(-((fk - 1150) / 300) ** 2) + 0.3 / k
        vib = 1 + 0.008 * np.sin(2 * np.pi * 5.5 * t + k)
        out += w * np.sin(2 * np.pi * np.cumsum(fk * vib) / SR)
    return out * adsr(d, 0.5, 0.8)


def layer_choir():
    out = np.zeros(N)
    for i, t0 in bars():
        for m in CHORDS[i % 4][1:]:
            place(out, choir_note(m, BAR + 0.8) * 0.06, t0)
    # coral do portal
    for m in (62, 69, 74):
        place(out, choir_note(m, 6.0) * 0.06, 35.5)
    return out


def layer_drone():
    out = np.zeros(N)
    # tensão (cena 4)
    d = 147.3 - 118
    t = tt(d)
    x = (saw(mtof(26), d, 12) + saw(mtof(33), d, 10)) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.25 * t))
    place(out, lp(x, 300) * 0.35, 118)
    # pós-créditos: dimensão desconhecida
    d = DUR - 184
    t = tt(d)
    x = (saw(mtof(26), d, 12) + saw(mtof(27), d, 10) * 0.6) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.15 * t))
    hi = np.sin(2 * np.pi * mtof(75) * t) * 0.05 * (0.5 + 0.5 * np.sin(2 * np.pi * 0.3 * t))
    place(out, lp(x, 260) * 0.35 + hi, 184)
    # acorde sombrio do Jack
    for m in (38, 41, 44, 50):
        place(out, brass(m, 8.0) * expdec(8.0, 3.0) * 0.18, 203)
    # acorde final (logo) e silêncio pós-explosão
    for m in (50, 57, 62, 65, 69):
        place(out, brass(m, 5.0) * expdec(5.0, 2.0) * 0.14, 167.2)
    return out


def make_music():
    pad = layer_pad() * automation([(0, 0), (37, 0), (39, 0.6), (41, 0.7), (118, 0.7), (119, 0.12), (126.5, 0.08), (131, 0.1), (134.5, 0.3), (147, 0.8), (154, 0.8), (154.05, 0), (158, 0), (160, 0.5), (167, 0.5), (167.2, 0.8), (172, 0.7), (183, 0.7), (184, 0)])
    ost = layer_ostinato() * automation([(0, 0), (47.4, 0), (47.6, 0.7), (118, 0.7), (118.5, 0.3), (126.4, 0.25), (126.6, 0), (134.5, 0), (147, 0.9), (154, 0.9), (154.05, 0), (172, 0), (172.1, 0.7), (183, 0.7), (184, 0)])
    tai = layer_taiko() * automation([(0, 0), (41, 0), (41.1, 0.5), (47.5, 0.9), (118, 0.9), (118.5, 0.4), (126.4, 0.4), (126.6, 0), (136, 0), (141, 0.6), (147.3, 1), (154, 1), (154.05, 0), (172, 0), (172.1, 0.8), (183, 0.8), (184, 0)])
    sn = layer_snare() * automation([(0, 0), (68, 0), (68.1, 0.5), (118, 0.5), (118.1, 0), (140.9, 0), (141, 0.8), (147.3, 0.9), (154, 0.6), (154.05, 0), (172, 0), (172.1, 0.5), (183, 0.5), (184, 0)])
    mel = layer_melody() * automation([(0, 0), (61.4, 0), (61.6, 0.6), (118, 0.6), (118.3, 0), (147.2, 0), (147.4, 0.85), (154, 0.85), (154.05, 0), (158, 0), (159, 0.35), (167, 0.35), (167.2, 0), (172, 0), (172.1, 0.6), (183, 0.6), (184, 0)])
    cho = layer_choir() * automation([(0, 0), (35.5, 1), (41, 1), (41.1, 0), (147.2, 0), (147.4, 1), (154, 1), (154.05, 0), (167, 0), (167.3, 0.8), (172, 0.2), (172.1, 0)])
    drn = layer_drone()
    return pad + ost + tai * 0.9 + sn * 0.5 + mel + cho + drn


def reverb(x, seconds=2.4, seed=1):
    rr = np.random.default_rng(seed)
    n = int(seconds * SR)
    ir = rr.standard_normal(n) * np.exp(-np.arange(n) / SR / (seconds / 6))
    ir = lp(ir, 5000)
    ir /= np.sqrt(np.sum(ir**2))
    return fftconvolve(x, ir)[: len(x)]


def main():
    print("música…")
    music = make_music()
    print("efeitos…")
    sfx = make_sfx()
    print("mixagem…")
    mL = music + 0.35 * reverb(music, 2.6, 1)
    mR = music + 0.35 * reverb(music, 2.6, 2)
    sL = sfx + 0.18 * reverb(sfx, 1.8, 3)
    sR = sfx + 0.18 * reverb(sfx, 1.8, 4)
    L = 0.55 * mL + 0.8 * sL
    Rr = 0.55 * mR + 0.8 * sR
    st = np.stack([L, Rr], axis=1)[: int(DUR * SR)]
    st = hp(st.T, 25).T
    peak = np.max(np.abs(st))
    st = np.tanh(st / peak * 1.6) / np.tanh(1.6) * 0.92
    fade = int(1.0 * SR)
    st[-fade:] *= np.linspace(1, 0, fade)[:, None]
    out = os.path.join(ROOT, "public", "trilha.wav")
    pcm = (st * 32767).astype("<i2")
    import wave

    with wave.open(out, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    print("OK ->", out)


if __name__ == "__main__":
    main()
