#!/usr/bin/env python3
"""Procedural, seamless machine-noise loops for the 29 miner tiles.
All synthesis is periodic over L seconds (built in the frequency domain),
so every loop wraps with no click. Output: tiles-final/<tile>.ogg (mono 44.1 kHz)."""
import numpy as np, json, subprocess, hashlib, os, sys
import soundfile as sf
SR, L = 44100, 8.0
N = int(SR * L); F = np.fft.rfftfreq(N, 1 / SR); DF = 1 / L
OUT = os.path.join(os.path.dirname(__file__), '..', 'tiles-final')

def spec_noise(rng, mag):
    ph = rng.uniform(0, 2 * np.pi, F.size)
    amp = mag * rng.rayleigh(1.0, F.size)
    X = amp * np.exp(1j * ph); X[0] = 0
    x = np.fft.irfft(X, N); return x / (np.sqrt(np.mean(x ** 2)) + 1e-12)

def band(f0, width):  # gaussian peak in log-ish linear domain
    return np.exp(-0.5 * ((F - f0) / width) ** 2)

def broadband(rng, fc, lo=60, hi=16000, slope=1.0):
    f = np.maximum(F, 1)
    m = 1 / (1 + (f / fc) ** (2 * slope)) * (1 - np.exp(-(f / lo) ** 2)) * np.exp(-(f / hi) ** 2)
    m *= f ** -0.35
    return spec_noise(rng, m)

def tones(rng, f0, harmonics, width, decay):
    m = np.zeros(F.size)
    for h in range(1, harmonics + 1):
        fh = f0 * h
        if fh > SR / 2 - 500: break
        m += band(fh, width * (1 + 0.3 * h)) * decay ** (h - 1)
    return spec_noise(rng, np.sqrt(m) + 1e-9)

def lfo(cycles, depth, phase=0.0):
    t = np.arange(N) / SR
    return 1 + depth * np.sin(2 * np.pi * (cycles / L) * t + phase)

def fan(rng, rpm, blades, n=1, spread=0.02, tone=0.35, fc=None, whoosh=1.0):
    """n fans of the same model; slight rpm spread gives natural beating."""
    out = np.zeros(N)
    for i in range(n):
        r = rpm * (1 + rng.uniform(-spread, spread))
        bpf = round(r / 60 * blades / DF) * DF
        fcc = fc or bpf * 3.2
        b = broadband(rng, fcc) * whoosh
        tn = tones(rng, bpf, 8, 0.6 + bpf * 0.002, 0.55) * tone
        shaft = tones(rng, round(r / 60 / DF) * DF, 3, 0.3, 0.4) * 0.12  # imbalance rumble
        am = lfo(rng.integers(1, 4), 0.04, rng.uniform(0, 6.28))
        out += (b + tn + shaft) * am
    return out / np.sqrt(n)

def whine(rng, f0, level, wobble=6):
    return tones(rng, round(f0 / DF) * DF, 2, wobble, 0.25) * level

def mains_hum(rng, level):  # Indonesia 50 Hz grid -> 100 Hz transformer hum
    return tones(rng, 100, 6, 0.25, 0.5) * level

def pump(rng, rpm, level, gurgle=0.3):
    hum = tones(rng, round(rpm / 60 / DF) * DF, 10, 0.25, 0.7)
    flow = broadband(rng, 900, lo=150, hi=6000) * 0.5
    # periodic bubble bursts
    t = np.arange(N) / SR; env = np.zeros(N)
    for c in rng.uniform(0, L, int(14 * gurgle) + 1):
        d = np.minimum(np.abs(t - c), L - np.abs(t - c))
        env += np.exp(-d / 0.03) * rng.uniform(0.3, 1)
    bub = spec_noise(rng, np.sqrt(band(rng.uniform(500, 900), 250))) * env * gurgle * 2
    return (hum + flow + bub) * level

def lowpass_room(x, fc=14000):
    X = np.fft.rfft(x); X *= np.exp(-(F / fc) ** 2); return np.fft.irfft(X, N)

# ---- model recipes ----
def R(seed): return np.random.default_rng(seed)

def tidebook(r):     # thin laptop: small blower, coil whine
    return fan(r, 4200, 33, tone=0.15, fc=3200) + whine(r, 9300, 0.05) + whine(r, 13100, 0.03)
def cpu(r, k):       # TideM1..4: stock 92mm -> tower 120mm -> dual tower -> AIO
    if k == 1: return fan(r, 2300, 7, tone=0.45) + mains_hum(r, 0.05) + fan(r, 1100, 7, tone=0.2) * 0.4
    if k == 2: return fan(r, 1500, 9, tone=0.3) + fan(r, 1000, 7, n=2, tone=0.2) * 0.5 + mains_hum(r, 0.04)
    if k == 3: return fan(r, 1600, 9, n=2, tone=0.3, spread=0.015) + fan(r, 1000, 7, n=2) * 0.5 + mains_hum(r, 0.04)
    return fan(r, 1700, 9, n=3, tone=0.25) + pump(r, 2700, 0.25, 0.15) + mains_hum(r, 0.04)
def pc(r, rtx):      # gaming PC under load: triple-fan GPU + case fans (+ coil whine on RTX)
    g = fan(r, 2600 if rtx else 2200, 11, n=3, tone=0.3) + fan(r, 1200, 7, n=3, tone=0.2) * 0.6 + mains_hum(r, 0.05)
    return g + (whine(r, 7600, 0.09) + whine(r, 11800, 0.04) if rtx else whine(r, 6100, 0.03))
def gpurig(r, k):    # open-frame 6-8 GPUs, ATX/server PSU, box fans
    nf = {1: 12, 2: 18, 3: 24}[k]; rpm = {1: 2800, 2: 2500, 3: 3000}[k]
    s = fan(r, rpm, 11, n=nf, tone=0.25, spread=0.05) + fan(r, 9000, 7, tone=0.3) * 0.35  # PSU 40mm
    s += mains_hum(r, 0.06) + whine(r, 8200 + 900 * k, 0.03 * k)
    return s
def tidecore(r, n):  # 1U-style CPU server node(s): 40mm high-rpm fans
    return fan(r, 13500, 7, n=4 * n, tone=0.35, spread=0.03) + fan(r, 6500, 9, n=n, tone=0.2) * 0.4 + mains_hum(r, 0.05)
def hashbrick(r, gen, dual, hydro, pro):
    units = 2 if dual else 1
    rpm = {1: 5600, 2: 5600, 3: 5900, 4: 6200, 5: 6400}[gen] * (1.04 if pro else 1.0)
    s = np.zeros(N)
    for u in range(units):
        if hydro:   # hydro: plate exchanger + pump, only small PSU fans
            s += pump(r, 3000 + 150 * u, 0.9, 0.5) + fan(r, 7000, 7, n=2, tone=0.3) * 0.5
        else:       # two 140mm 6000rpm fans per unit, shrill tone + roar
            s += fan(r, rpm, 9, n=2, tone=0.5, spread=0.01, fc=1800, whoosh=1.3)
        s += whine(r, 14800 + 400 * gen + (600 if pro else 0), 0.03) + mains_hum(r, 0.08)
    return s / np.sqrt(units)

MODELS = [  # tile file, display, recipe, target RMS dBFS (louder tier = louder loop)
 ('c0-tidebook', 'Tidebook', lambda: tidebook(R(0)), -32),
 *[(f'c{k+1}-tidem{k}', f'TideM{k}', (lambda k=k: cpu(R(10 + k), k)), [-31, -30, -29, -28][k - 1]) for k in range(1, 5)],
 ('c18-tiderx', 'TideRX', lambda: pc(R(20), False), -27), ('c19-tidertx', 'TideRTX', lambda: pc(R(21), True), -26),
 ('c15-gt-rig', 'GT Rig', lambda: gpurig(R(30), 1), -24), ('c16-rx-rig', 'RX Rig', lambda: gpurig(R(31), 2), -23),
 ('c17-rtx-rig', 'RTX Rig', lambda: gpurig(R(32), 3), -22),
 ('c20-tidecore', 'TideCore', lambda: tidecore(R(40), 1), -25),
 *[(f'c{19+n}-tidecore-x{n}', f'TideCore x{n}', (lambda n=n: tidecore(R(40 + n), n)), -25 + 1.5 * np.log2(n)) for n in range(2, 6)],
]
HB = [(1, 0, 0), (2, 1, 0), (3, 0, 0), (4, 0, 0), (4, 1, 0), (5, 0, 1), (5, 1, 1)]
DOGE_ID = [7, 12, 8, 10, 13, 11, 14]
for i, (g, d, h) in enumerate(HB):
    nm = f'H{g}' + (' Hydro' if h else '') + (' Dual' if d else '')
    slug = nm.lower().replace(' ', '-')
    base = -19 + (0.6 if g >= 4 else 0) + (1.5 if d else 0) - (2.5 if h else 0)
    MODELS.append((f'c{DOGE_ID[i]}-hashbrick-{slug}', f'HashBrick {nm}', (lambda g=g, d=d, h=h, i=i: hashbrick(R(50 + i), g, d, h, False)), base))
    MODELS.append((f'c{25+i}-hashbrick-{slug}-pro', f'HashBrick {nm} PRO', (lambda g=g, d=d, h=h, i=i: hashbrick(R(60 + i), g, d, h, True)), base + 0.5))

def main():
    man = []
    for tile, name, fn, db in MODELS:
        assert os.path.exists(os.path.join(OUT, tile + '.png')), tile
        x = lowpass_room(fn()); x -= x.mean()
        x *= 10 ** (db / 20) / np.sqrt(np.mean(x ** 2))
        pk = np.max(np.abs(x))
        if pk > 0.89: x *= 0.89 / pk
        wav = f'/tmp/snd_{tile}.wav'; ogg = os.path.join(OUT, tile + '.ogg')
        sf.write(wav, x.astype(np.float32), SR, subtype='PCM_16')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', wav, '-c:a', 'libvorbis', '-q:a', '4', ogg], check=True)
        h = hashlib.sha256(open(ogg, 'rb').read()).hexdigest()[:8]
        man.append(dict(file=tile + '.ogg', name=name, rms_dbfs=round(20 * np.log10(np.sqrt(np.mean(x**2))), 1),
                        peak_dbfs=round(20 * np.log10(np.max(np.abs(x))), 1), seconds=L, sha8=h, bytes=os.path.getsize(ogg)))
        print(man[-1])
    json.dump(dict(loop_seconds=L, sample_rate=SR, channels=1, note='Seamless loops, procedural (no samples). Loudness rises with tier; P7 bus can scale by rpm.', tiles=man),
              open(os.path.join(OUT, 'sounds.json'), 'w'), indent=1)
    print(len(man), 'files')
main()
