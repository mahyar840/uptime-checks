# موزیک بی‌کپی‌رایت ریلز: ساخت کامل با کد (کیک، کلپ، های‌هت، باس، پد) — هیچ فایل بیرونی لازم نیست
import sys, wave, numpy as np

SR = 44100

def env_exp(n, k):
    return np.exp(-np.linspace(0, k, n))

def kick(n=int(0.35 * SR)):
    t = np.arange(n) / SR
    f = 50 + 110 * np.exp(-t * 28)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(n, 9) * 1.0

def clap(n=int(0.22 * SR), rng=np.random.default_rng(3)):
    x = rng.standard_normal(n)
    # فیلتر ساده‌ی بالاگذر
    x = np.append(x[0], x[1:] - 0.85 * x[:-1])
    return x * env_exp(n, 14) * 0.35

def hat(n=int(0.06 * SR), rng=np.random.default_rng(5)):
    x = rng.standard_normal(n)
    x = np.append(x[0], x[1:] - 0.97 * x[:-1])
    return x * env_exp(n, 18) * 0.12

def tone(freq, dur, kind="saw", amp=0.2):
    n = int(dur * SR); t = np.arange(n) / SR
    if kind == "saw":
        y = 2 * ((t * freq) % 1) - 1
    else:
        y = np.sin(2 * np.pi * freq * t)
    a = np.minimum(1, t / 0.01) * np.exp(-t * (1.5 if kind == "pad" else 5))
    return y * a * amp

def pad(freqs, dur, amp=0.05):
    n = int(dur * SR); t = np.arange(n) / SR
    y = sum(np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 2.003 * t) for f in freqs)
    a = np.minimum(1, t / 0.4) * np.minimum(1, (dur - t) / 0.4)
    return y * a * amp

def lowpass(x, a=0.15):
    y = np.zeros_like(x); acc = 0.0
    for i in range(len(x)):
        acc += a * (x[i] - acc); y[i] = acc
    return y

def mtof(m):
    return 440.0 * 2 ** ((m - 69) / 12)

def build(seconds=15.0, bpm=112, seed=1):
    n = int(seconds * SR); out = np.zeros(n + SR)
    beat = 60 / bpm
    prog = [(57, [57, 60, 64]), (53, [53, 57, 60]), (48, [48, 52, 55]), (55, [55, 59, 62])]  # Am F C G
    def add(sig, at):
        i = int(at * SR); j = min(len(out), i + len(sig)); out[i:j] += sig[: j - i]
    b = 0
    while b * beat < seconds:
        t = b * beat
        bar, pos = divmod(b, 4)
        add(kick(), t)
        if pos in (1, 3): add(clap(), t)
        add(hat(), t + beat / 2)
        if b % 2 == 0: add(hat() * 0.6, t)
        root, chord = prog[bar % 4]
        bass = lowpass(tone(mtof(root - 12), beat * 0.9, "saw", 0.22), 0.08)
        add(bass, t); add(lowpass(tone(mtof(root - 12), beat * 0.4, "saw", 0.16), 0.08), t + beat / 2)
        if pos == 0: add(pad([mtof(x) for x in chord], beat * 4), t)
        # آرپژ ملایم
        for k, m in enumerate(chord):
            add(tone(mtof(m + 12), beat * 0.25, "sine", 0.05), t + k * beat / 4 + (beat / 4 if pos % 2 else 0))
        b += 1
    out = out[:n]
    fade = int(0.6 * SR)
    out[:int(0.05 * SR)] *= np.linspace(0, 1, int(0.05 * SR))
    out[-fade:] *= np.linspace(1, 0, fade)
    out /= max(1e-6, np.max(np.abs(out))) / 0.85
    return out

if __name__ == "__main__":
    path = sys.argv[1]; secs = float(sys.argv[2]) if len(sys.argv) > 2 else 15.0
    y = build(secs)
    st = np.stack([y, np.roll(y, 220)], axis=1)  # کمی پهنای استریو
    pcm = (st * 32767).astype(np.int16)
    with wave.open(path, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
    print("ok", path, secs)
