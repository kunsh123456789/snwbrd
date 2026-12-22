"""Writes the game's music: an original tune with two old carols in it (Jingle Bells, 1857; Deck the Halls, traditional), as two
layers that run side by side: `calm` for the village and `ride`, which joins in on the slopes.
Needs fluidsynth, ffmpeg, numpy, mido and the FluidR3 GM sound font (Frank Wen, MIT licence).
Run: python tools/music.py [folder to keep the wav files in]"""
import subprocess, sys, tempfile, random
import numpy as np, mido
SF, OUT, SR = '/usr/share/sounds/sf2/FluidR3_GM.sf2', 'src/sound/music/', 44100
BPM, BARS, TPB, EDGE = 84, 40, 480, .15
SWING = .57                                                     # where the second eighth of a beat falls
R = random.Random(12)
V = {                                                           # bass note, and what the left and right hand hold over it
 'F9': (41, [57, 60, 64, 67]), 'F6': (41, [57, 60, 62, 67]), 'F/A': (45, [57, 60, 65]), 'F/C': (48, [57, 60, 65]), 'Am7': (45, [55, 60, 64]), 'Bb9': (46, [57, 60, 62, 65]), 'Bb6': (46, [58, 62, 65, 67]),
 'Bbm6': (46, [58, 61, 65, 67]), 'Csus': (48, [58, 62, 65, 67]), 'C13': (48, [58, 62, 64, 69]), 'C7': (48, [58, 60, 64]), 'Dm9': (50, [53, 57, 60, 64]), 'D7': (50, [54, 57, 60]), 'Gm9': (43, [58, 62, 65, 69]), 'G9': (43, [59, 65, 69]), 'A7': (45, [55, 61, 64]),
}
CHORDS = """F9|Am7|Bb9|Csus|Dm9|Am7|Bb9|Csus C7
F6|Dm9|F/A|D7|Bb6|F/A D7|G9|Csus C7
Bb9|Am7|Gm9|F9|Bb9|A7|Dm9|Csus C7
F6|Dm9|Gm9 C7|F6|F/A|Dm9|Bb6 F/C|C7 F6
F9|Am7|Bb9|Bbm6|F/A|D7|Gm9 C13|F6"""
N = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
TUNE = [                                                        # a bar between bars: note, beats
 "C5 1.5 A4 .5 C5 1 F5 1|E5 3 C5 1|D5 1.5 C5 .5 D5 1 F5 1|G5 3 - 1|F5 1.5 E5 .5 D5 1 A4 1|C5 3 - 1|D5 1 F5 1 A5 1 G5 1|D5 2 C5 2",
 "A4 1 A4 1 A4 2|A4 1 A4 1 A4 2|A4 1 C5 1 F4 1.5 G4 .5|A4 4|Bb4 1 Bb4 1 Bb4 1.5 Bb4 .5|Bb4 1 A4 1 A4 1 A4 1|A4 1 G4 1 G4 1 A4 1|G4 2 C5 2",
 "A5 3 F5 1|G5 3 E5 1|F5 3 D5 1|E5 3 C5 1|D5 1 F5 1 A5 1 C6 1|A5 2 G5 1 E5 1|F5 3 E5 1|D5 2 E5 2",
 "C5 1.5 Bb4 .5 A4 1 G4 1|F4 1 G4 1 A4 1 F4 1|G4 .5 A4 .5 Bb4 .5 G4 .5 A4 1.5 G4 .5|F4 1 E4 1 F4 2|C5 1.5 Bb4 .5 A4 1 G4 1|F4 1 G4 1 A4 1 F4 1|D5 .5 D5 .5 D5 .5 D5 .5 C5 1.5 Bb4 .5|A4 1 G4 1 F4 2",
 "C5 1.5 A4 .5 C5 1 F5 1|E5 3 C5 1|D5 1.5 F5 .5 A5 2|G5 1.5 F5 .5 Db5 2|C5 1 F5 1 A5 2|C6 1.5 A5 .5 F#5 2|Bb5 1 A5 1 G5 1 E5 1|F5 4"]
def pitch(n): return 12 * (int(n[-1]) + 1) + N[n[0]] + {'b': -1, '#': 1}.get(n[1], 0)
def melody():
    out = []
    for s, part in enumerate(TUNE):
        bars = part.split('|'); assert len(bars) == 8
        for b, bar in enumerate(bars):
            t, w = (s * 8 + b) * 4, bar.split(); 
            for n, d in zip(w[::2], w[1::2]):
                if n != '-': out.append((t, float(d), pitch(n), s))
                t += float(d)
            assert t == (s * 8 + b + 1) * 4, (s, b, t)
    return out
def harmony():
    out = []
    for b, c in enumerate(CHORDS.replace('\n', '|').split('|')):
        c = c.split(); out += [(b * 4 + i * 4 / len(c), 4 / len(c), x) for i, x in enumerate(c)]
    assert out[-1][0] + out[-1][1] == BARS * 4; return out
def held(t, d, c):
    """The chord's bass and the notes over it, without those a longer tune note would rub against."""
    low, up = V[c]; tune = [n for a, b, n, s in melody() if t <= a < t + d and b >= 1]
    return low, [m for m in up if not any((n - m) % 12 == 1 for n in tune)] or up
class Part:
    def __init__(self): self.ev = []; self.ch = {}
    def voice(self, name, program, volume, pan=64, room=60, drums=False): self.ch[name] = (9 if drums else [c for c in range(16) if c != 9][len(self.ch)], program, volume, pan, room)
    def note(self, who, t, d, n, v, loose=.012):
        f = t % 1; t = t - f + (f / .5 * SWING if f <= .5 else SWING + (f - .5) / .5 * (1 - SWING))
        t = max(0, t + R.gauss(0, loose)); self.ev.append((t, 1, self.ch[who][0], int(n), max(1, min(127, int(v + R.gauss(0, 3)))))); self.ev.append((t + d, 0, self.ch[who][0], int(n), 0))
    def render(self, keep, name):
        m = mido.MidiFile(ticks_per_beat=TPB); tr = mido.MidiTrack(); m.tracks.append(tr); tr.append(mido.MetaMessage('set_tempo', tempo=mido.bpm2tempo(BPM)))
        for c, p, vol, pan, room in self.ch.values():
            tr.append(mido.Message('program_change', channel=c, program=p))
            for k, x in ((7, vol), (10, pan), (91, room)): tr.append(mido.Message('control_change', channel=c, control=k, value=x))
        L = BARS * 4; last = 0                                  # twice through; the second time has the first one's echo in it, so it runs into itself
        for t, on, c, n, v in sorted([(t + k * L, on, c, n, v) for k in range(2) for t, on, c, n, v in self.ev]):
            tick = round(t * TPB); tr.append(mido.Message('note_on' if on else 'note_off', channel=c, note=n, velocity=v, time=tick - last)); last = tick
        m.save(f'{keep}/{name}.mid')
        subprocess.run(['fluidsynth', '-ni', '-q', '-g', '.6', '-r', str(SR), '-R', '1', '-C', '0', '-o', 'synth.reverb.room-size=0.72', '-o', 'synth.reverb.level=0.55', '-o', 'synth.reverb.damp=0.45', '-F', f'{keep}/{name}.wav', SF, f'{keep}/{name}.mid'], check=True, stdout=subprocess.DEVNULL)
        x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{keep}/{name}.wav', '-f', 'f32le', '-ac', '2', '-'], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2)
        a, l = round(L * 60 / BPM * SR), round(L * 60 / BPM * SR); return x[a:a + l]

def calm():
    p = Part(); p.voice('piano', 0, 92, 58, 70); p.voice('celesta', 8, 96, 74, 85); p.voice('box', 10, 84, 50, 95); p.voice('vibes', 11, 116, 72, 85); p.voice('strings', 48, 46, 64, 90); p.voice('bells', 14, 34, 64, 110); p.voice('glock', 9, 34, 84, 100)
    for t, d, c in harmony():
        (low, up), s = held(t, d, c), int(t // 32)
        p.note('piano', t, d * .97, low, 46)
        if s in (0, 2, 4) and d == 4:                            # a slow broken chord
            for i, n in enumerate((up + up[-2:0:-1])[:7]): p.note('piano', t + .5 + i * .5, 1.4, n, 36 + 5 * (i % 2 == 0))
        else:
            for k in range(int(d / 2)):
                for i, n in enumerate(up): p.note('piano', t + 2 * k + .02 * i, .9, n, 40)
                for i, n in enumerate(up[1:]): p.note('piano', t + 2 * k + 1 + .015 * i, .7, n, 32)
        for n in [low + 12] + up[:3]: p.note('strings', t, d * 1.02, n, 44, 0)
    for t, d, n, s in melody():
        soft = 62 + 8 * (t % 4 == 0)
        if s == 0: p.note('celesta', t, d, n, soft)
        if s == 1: p.note('box', t, d, n + 12, soft - 4); p.note('piano', t, d * .9, n, 48)
        if s == 2: p.note('vibes', t, d, n, soft + 12); p.note('strings', t, d, n - 12, 62, 0); p.note('celesta', t, d, n, 44)
        if s == 3: p.note('celesta', t, d, n + 12, soft); p.note('piano', t, d * .9, n, 50)
        if s == 4: p.note('piano', t, d, n, 66); p.note('celesta', t, d, n + 12 if n < 80 else n, 56)
        if s in (1, 3) and t % 8 == 0: p.note('glock', t, 1, n + 12, 52)
    for b, n in ((0, 65), (8, 65), (16, 65), (24, 65), (32, 65), (36, 57)): p.note('bells', b * 4, 4, n, 46)
    return p
def ride():
    p = Part(); p.voice('bass', 32, 104, 64, 20); p.voice('guitar', 24, 62, 44, 55); p.voice('pizz', 45, 58, 88, 70); p.voice('kit', 40, 84, 64, 35, True)
    H = harmony(); tune = melody()
    for i, (t, d, c) in enumerate(H):
        low, up = held(t, d, c); nxt = V[H[(i + 1) % len(H)][2]][0]; r = low if low < 48 else low - 12
        p.note('bass', t, 1.4, r, 76)
        if d == 4: p.note('bass', t + 1.5, .5, r, 58); p.note('bass', t + 2, 1, r + 7 if r + 7 < 52 else r - 5, 70); p.note('bass', t + 3, .9, nxt - 1 if nxt >= 40 and R.random() < .5 else nxt + 2 if nxt < 46 else nxt - 2, 62)
        else: p.note('bass', t + 1, .9, r + 7 if r + 7 < 52 else r - 5, 64)
        for k in range(int(d * 2)): p.note('guitar', t + k / 2, .6, (up + [up[0] + 12])[[0, 2, 1, 3, 2, 1, 3, 2][k % 8] % (len(up) + 1)] , 50 + 9 * (k % 2))
    for t, d, n, s in tune:
        if s in (1, 3) and t % 1 == 0: p.note('pizz', t, .4, n - 12, 56)
    for b in range(BARS):
        t = b * 4; fill = b % 8 == 7
        p.note('kit', t, .2, 36, 66, .006); p.note('kit', t + 2.5, .2, 36, 50, .006)
        for k in (1, 3): p.note('kit', t + k, .2, 38, 56, .006)
        for k in range(8): p.note('kit', t + k / 2, .2, 42, 44 if k % 2 == 0 else 30, .006)
        if fill:
            for k in (2.5, 3.5): p.note('kit', t + k, .2, 38, 44)
        if b % 8 == 0: p.note('kit', t, 2, 51, 40)
    return p
def sleigh(l, seed=3):
    """Sleigh bells: a handful of small bells shaken on every beat, harder on the second and fourth. The font has none good enough."""
    r = np.random.default_rng(seed); n = int(.34 * SR); beat = 60 / BPM * SR; x = np.zeros((l + n, 2)); tones = r.uniform(3600, 9200, 26)
    for k in range(BARS * 8):
        off = k % 2; t = int(((k // 2) + (SWING if off else 0)) * beat + r.normal(0, 120)); t = max(0, t); y = np.zeros(n); at = np.arange(n) / SR
        for f in tones:
            for _ in range(1 if off else 2):
                d = r.exponential(.014); e = np.where(at > d, np.exp(-(at - d) * r.uniform(16, 34)), 0); y += e * np.sin(2 * np.pi * f * r.uniform(.996, 1.004) * at + r.uniform(0, 6)) * r.uniform(.3, 1)
        g = (.35 if off else 1.0 if (k // 2) % 2 else .7); x[t:t + n, 0] += g * y * .8; x[t:t + n, 1] += g * y
    x[:n] += x[l:l + n]; return x[:l] / np.abs(x).max()

def wrong():
    """Notes that would rub: a tune note a semitone, or an octave and a semitone, above a note held under it."""
    H = harmony(); bad = []
    for t, d, n, s in melody():
        for a, b, c in H:
            if a <= t < a + b and d >= 1: bad += [(int(t // 4) + 1, t % 4, n, c, m) for m in held(a, b, c)[1] if (n - m) in (1, 13, 25) and (n - V[c][0]) % 12 != 0 or (n - m) == 1]
    return bad
def save(x, name, kb, ch):
    m = int(EDGE * SR); y = np.concatenate([x[-m:], x, x[:m]]); y = y if ch == 2 else y.mean(1, keepdims=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', str(ch), '-i', '-', '-c:a', 'libmp3lame', '-b:a', f'{kb}k', '-map_metadata', '-1', OUT + name + '.mp3'], input=y.astype(np.float32).tobytes(), check=True)
if __name__ == '__main__':
    keep = sys.argv[1] if len(sys.argv) > 1 else tempfile.mkdtemp(); print('rubs:', wrong())
    from concurrent.futures import ThreadPoolExecutor
    parts = [calm(), ride()]
    with ThreadPoolExecutor(2) as ex: a, b = ex.map(lambda q: q[0].render(keep, q[1]), zip(parts, ('calm', 'ride')))
    def soften(x, hz):                                          # roll the top off, going round the loop
        f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(np.fft.rfft(x, axis=0) * (1 / np.sqrt(1 + (f / hz) ** 4))[:, None], len(x), axis=0)
    a = soften(a, 7500); b = soften(b, 9000); b = b / np.sqrt((b ** 2).mean()); b = b + .28 * sleigh(len(b)) / np.sqrt((sleigh(len(b)) ** 2).mean())
    for x, name, db, kb, ch in ((a, 'calm', -21, 96, 2), (b, 'ride', -23, 72, 1)):
        x = x * 10 ** (db / 20) / np.sqrt((x ** 2).mean()); x = np.tanh(x * 1.1) / 1.1; save(x, name, kb, ch)
        q = np.array([20 * np.log10(np.sqrt((s ** 2).mean())) for s in np.array_split(x, 10)]); print(name, f'{len(x)/SR:.3f}s peak {np.abs(x).max():.2f} seam {np.abs(x[0]-x[-1]).max():.3f}', 'level through it', q.round(0))
    print('loop:', BARS * 4 * 60 / BPM)
