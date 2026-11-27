"""Synthesize the music bed and sound effects for the narrated Tank 80-8 video (66 s).

Numpy only. Writes music.wav and sfx.wav (48 kHz stereo) next to this file.
Real-time cues (seconds): narration 0.8 / 14.2 / 29.4, scene 2 starts 46.0 (zoom to seal),
seal cracks 49.0, ignition 57.6, title card 61.6, end 66.0.
"""
import os
import wave
import numpy as np

SR = 48000
DUR = 66.0
N = int(SR * DUR)
t = np.arange(N) / SR
rng = np.random.default_rng(80_8)
OUT = os.path.dirname(os.path.abspath(__file__))

NARR = [(0.8, 13.53), (14.2, 28.75), (29.4, 45.82)]
SEAL, CRACK, IGN, TITLE = 46.0, 49.0, 57.6, 61.6


def fftfilt(x, lo=None, hi=None, order=2):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    H = np.ones_like(f)
    if hi:
        H *= 1 / np.sqrt(1 + (f / hi) ** (2 * order))
    if lo:
        H *= 1 / np.sqrt(1 + (lo / np.maximum(f, 1e-3)) ** (2 * order))
    return np.fft.irfft(X * H, n=len(x))


def env(points):
    ts, vs = zip(*points)
    return np.interp(t, ts, vs)


def smooth(a, b, fade):
    """1 inside [a, b] with cosine fades of length `fade` on both sides."""
    up = np.clip((t - (a - fade)) / fade, 0, 1)
    dn = np.clip(((b + fade) - t) / fade, 0, 1)
    return (0.5 - 0.5 * np.cos(np.pi * up)) * (0.5 - 0.5 * np.cos(np.pi * dn))


def decay(at, tau, attack=0.003):
    x = t - at
    return np.where(x < 0, 0.0, np.minimum(1, x / attack) * np.exp(-np.maximum(x, 0) / tau))


def noise():
    return rng.standard_normal(N)


def saw(freq, sl, nh=10):
    tt = t[sl]
    out = np.zeros(len(tt))
    for k in range(1, nh + 1):
        if freq * k > 9000:
            break
        out += np.sin(2 * np.pi * freq * k * tt + k * 0.7) / k
    return out


# ---------------------------------------------------------------- music
def music():
    L = np.zeros(N)
    R = np.zeros(N)
    # chords: (start, end, notes Hz)
    chords = [
        (0.0, 14.2, [110.0, 130.81, 164.81, 220.0]),     # Am
        (14.2, 29.4, [87.31, 130.81, 174.61, 220.0]),    # F
        (29.4, 46.0, [146.83, 174.61, 220.0, 261.63]),   # Dm
        (46.0, 57.6, [110.0, 116.54, 164.81, 233.08]),   # tense cluster
        (61.6, 66.0, [110.0, 164.81, 220.0, 261.63]),    # Am resolve
    ]
    for a, b, notes in chords:
        w = smooth(a, b, 1.2)
        i0, i1 = max(0, int((a - 1.3) * SR)), min(N, int((b + 1.3) * SR))
        sl = slice(i0, i1)
        for j, f in enumerate(notes):
            L[sl] += saw(f * 1.0016, sl) * w[sl] * 0.18
            R[sl] += saw(f * 0.9984, sl) * w[sl] * 0.18
    L = fftfilt(L, lo=60, hi=1100)
    R = fftfilt(R, lo=60, hi=1100)
    # slow breathing
    breath = 0.8 + 0.2 * np.sin(2 * np.pi * t / 7.0)
    L *= breath
    R *= breath
    # drone A1 under everything except the explosion gap
    drone = (np.sin(2 * np.pi * 55 * t) + 0.45 * np.sin(2 * np.pi * 110 * t)) * 0.22
    drone *= env([(0, 0), (3, 1), (57.4, 1.3), (57.6, 0.2), (59.5, 1.2), (64.5, 1), (66, 0)])
    L += drone
    R += np.roll(drone, 40)
    # scene 2 heartbeat thumps + rising tension tone
    ramp2 = env([(46, 0), (49, 0.6), (57.4, 1.0), (57.6, 0), (66, 0)])
    beat = np.zeros(N)
    bt = 46.4
    while bt < 57.6:
        beat += np.sin(2 * np.pi * 48 * (t - bt)) * decay(bt, 0.22)
        beat += 0.6 * np.sin(2 * np.pi * 48 * (t - bt - 0.28)) * decay(bt + 0.28, 0.18)
        bt += 0.85 - 0.25 * (bt - 46) / 11.6
    beat *= ramp2 * 0.55
    glide = 600 + 300 * np.clip((t - 46) / 11.6, 0, 1)
    phase = 2 * np.pi * np.cumsum(glide) / SR
    tension = (np.sin(phase) + 0.5 * np.sin(phase * 1.06)) * (0.6 + 0.4 * np.sin(2 * np.pi * 5.5 * t))
    tension *= ramp2 * 0.05
    L += beat + tension
    R += beat + tension
    # title boom (musical)
    boom = np.sin(2 * np.pi * 41 * (t - TITLE)) * decay(TITLE, 1.8, 0.01) * 0.9
    L += boom
    R += boom
    # duck under narration, fade in/out
    duck = np.ones(N)
    for a, b in NARR:
        duck -= 0.6 * smooth(a, b, 0.35)
    master = duck * env([(0, 0), (2.5, 1), (63.5, 1), (66, 0)])
    return L * master, R * master


# ---------------------------------------------------------------- sfx
def bands(x, centers):
    out = []
    for c in centers:
        out.append(fftfilt(x, lo=c / 1.5, hi=c * 1.5, order=2))
    return out


def whoosh(a, b, up=True):
    centers = [250, 400, 650, 1000, 1600, 2500, 4000, 6000]
    sides = []
    for _ in range(2):
        bs = bands(noise(), centers)
        u = np.clip((t - a) / (b - a), 0, 1)
        pos = u if up else 1 - u
        idx = pos * (len(centers) - 1)
        out = np.zeros(N)
        for k, bx in enumerate(bs):
            out += bx * np.clip(1 - np.abs(idx - k), 0, 1)
        sides.append(out * np.sin(np.pi * u) ** 1.5 * ((t >= a) & (t <= b)))
    return sides


def sfx():
    L = np.zeros(N)
    R = np.zeros(N)

    # pump: motor hum + blade pass + broadband
    hum = (0.5 * np.sin(2 * np.pi * 60 * t) + 0.3 * np.sin(2 * np.pi * 120 * t)
           + 0.15 * np.sin(2 * np.pi * 180 * t) + 0.18 * np.sin(2 * np.pi * 295 * t))
    hum += fftfilt(noise(), lo=200, hi=1800) * 0.35
    rattle_amt = np.clip((t - 49.8) / 2.0, 0, 1)
    rattle = 1 + 0.6 * rattle_amt * np.sign(np.sin(2 * np.pi * 23 * t)) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.7 * t))
    pump_env = env([(0, 0), (2, 0.18), (14, 0.2), (17, 0.45), (28.5, 0.45), (32.5, 0.22),
                    (46, 0.22), (48.4, 0.6), (57.6, 0.65), (60, 0.0), (66, 0)])
    pump = hum * rattle * pump_env
    L += pump
    R += pump

    # seal crack: sharp transient + metallic ring
    crack = fftfilt(noise(), lo=1500) * decay(CRACK, 0.02, 0.0005) * 2.2
    crack += np.sin(2 * np.pi * 2350 * t) * decay(CRACK, 0.35) * 0.35
    crack += np.sin(2 * np.pi * 3720 * t) * decay(CRACK, 0.2) * 0.2
    L += crack
    R += crack * 0.9

    # pressurized spray hiss
    hiss_env = env([(0, 0), (CRACK, 0), (CRACK + 0.15, 0.25), (CRACK + 1.4, 0.55),
                    (IGN - 0.05, 0.6), (IGN + 0.4, 0), (66, 0)])
    flutter = 1 + 0.25 * np.sin(2 * np.pi * 9 * t) * np.sin(2 * np.pi * 0.37 * t)
    L += fftfilt(noise(), lo=2200, hi=11000) * hiss_env * flutter * 0.55
    R += fftfilt(noise(), lo=2200, hi=11000) * hiss_env * flutter * 0.55

    # camera whooshes: zoom in to seal, pull back after ignition
    wl, wr = whoosh(SEAL - 0.1, SEAL + 2.4, up=True)
    L += wl * 0.7
    R += wr * 0.7
    wl, wr = whoosh(56.2, 59.2, up=False)
    L += wl * 0.5
    R += wr * 0.5

    # ignition spark crackle
    spark = np.zeros(N)
    for _ in range(26):
        at = 57.25 + rng.random() * 0.38
        spark += decay(at, 0.004, 0.0003) * (rng.random() * 0.8 + 0.4)
    spark = fftfilt(spark * noise(), lo=2500) * 2.5
    L += spark
    R += spark

    # explosion
    sweep_f = 70 * np.exp(-np.maximum(t - IGN, 0) / 1.2) + 26
    sweep = np.sin(2 * np.pi * np.cumsum(sweep_f) / SR) * decay(IGN, 2.6, 0.01)
    body_l = fftfilt(noise(), hi=220, order=3) * decay(IGN, 1.8, 0.005)
    body_r = fftfilt(noise(), hi=220, order=3) * decay(IGN, 1.8, 0.005)
    snap = fftfilt(noise(), lo=800, hi=6000) * decay(IGN, 0.09, 0.001)
    L += sweep * 1.0 + body_l * 2.4 + snap * 0.9
    R += sweep * 1.0 + body_r * 2.4 + snap * 0.9

    # fire roar + crackles
    fire_env = env([(0, 0), (IGN, 0), (IGN + 0.6, 0.55), (IGN + 2.5, 0.75), (63.5, 0.7), (66, 0)])
    roar_l = fftfilt(noise(), lo=40, hi=500) * 1.6 + fftfilt(noise(), lo=900, hi=3000) * 0.25
    roar_r = fftfilt(noise(), lo=40, hi=500) * 1.6 + fftfilt(noise(), lo=900, hi=3000) * 0.25
    gust = 0.8 + 0.2 * np.sin(2 * np.pi * 0.6 * t) * np.sin(2 * np.pi * 0.23 * t + 1)
    crk = np.zeros(N)
    n_crk = int((DUR - IGN) * 22)
    for at in IGN + 0.3 + rng.random(n_crk) * (DUR - IGN - 0.3):
        crk += decay(at, 0.006, 0.0004) * (rng.random() ** 2)
    crk = fftfilt(crk * noise(), lo=1200, hi=9000) * 3.0
    L += (roar_l * gust + crk) * fire_env
    R += (roar_r * gust + np.roll(crk, 211)) * fire_env

    # title hit: low thud
    thud = fftfilt(noise(), hi=150, order=3) * decay(TITLE, 0.9, 0.005) * 1.6
    L += thud
    R += thud
    return L, R


def write(name, L, R, peak=0.89):
    m = max(np.abs(L).max(), np.abs(R).max())
    L, R = L / m * peak, R / m * peak
    data = (np.stack([L, R], axis=1) * 32767).astype(np.int16)
    with wave.open(os.path.join(OUT, name), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(data.tobytes())
    print("wrote", name)


if __name__ == "__main__":
    write("music.wav", *music())
    write("sfx.wav", *sfx())
