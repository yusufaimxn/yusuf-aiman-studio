"""Sound design for sensor-buta, placed on word/scene times from timing.json.
SFX = (time, file, volume, duration|None). BEDS = (start, duration, file, volume).
hum/tick/powerdown/buzz/beep/shatter/sizzle/alarm/thud/whirr/ratchet/flatline are generated with FFmpeg (ours); the rest are Pixabay."""
import json
from pathlib import Path
EP = Path(__file__).resolve().parents[1]
T = json.load(open(EP / "timing.json"))
S = {s["id"]: s["start"] for s in T["scenes"]}
L = {l["n"]: l for l in T["lines"]}
def W(n, w):
    for x in L[n]["words"]:
        if x["text"].lower().startswith(w.lower()): return x["start"]
    raise KeyError((n, w))
LAST = lambda n: L[n]["words"][-1]["start"]

SFX = []
def add(t, f, v, d=None): SFX.append((round(max(0, t), 2), f, v, d))
def Wk(n, w, k):
    xs = [x["start"] for x in L[n]["words"] if x["text"].lower().startswith(w.lower())]
    return xs[k]
# steady pacing: one whoosh per place change only (same list as hud.html cuts)
cuts = [S["phone"], S["pintu"], S["parking"], S["dapur"], S["langit"], S["soalan"], S["deria"], S["akhir"]]
for i, t in enumerate(cuts): add(t - 0.12, "whoosh-short" if i % 2 else "whoosh", 0.14)
# tajuk: radar pings over the city, glitch on "Buta?"
add(0.0, "whoosh-cinematic", 0.26)
for t in (0.4, 1.6, 2.8): add(t, "ping", 0.1)
add(W(1, "Buta?") - 0.1, "glitch-1", 0.22, 0.45); add(W(1, "Buta?") + 0.1, "impact-bass-1", 0.35)
# bandar: morning ... every sensor dot goes blind
add(W(2, "pagi") - 0.2, "sparkle", 0.14); add(W(2, "tiba") + 0.2, "riser", 0.14, 1.0)
for i in range(6): add(W(2, "tiba") + 0.5 + i * 0.25, "click-soft", 0.14)
add(W(2, "detect"), "powerdown", 0.3); add(W(2, "detect") + 0.05, "error", 0.2)
# phone: three taps, nothing; the grid under the glass
for t in (W(3, "sentuh"), W(3, "takde"), W(3, "apa-apa") + 0.1): add(t + 0.05, "click", 0.22)
add(W(3, "jadi") - 0.1, "pop", 0.18); add(Wk(3, "skrin", 1) - 0.1, "sparkle", 0.2); add(W(3, "sensor") - 0.2, "error", 0.18)
# mall door: sensor dies, walk, bonk
add(S["pintu"] + 0.55, "powerdown", 0.18); add(W(4, "terbukak") - 0.05, "thud", 0.4); add(W(4, "terbukak") + 0.15, "pop", 0.16)
add(W(4, "sebab") - 0.05, "error", 0.14); add(W(4, "nampak") - 0.25, "pop", 0.18)
# parking: beeps ... silence ... dum!
t = S["parking"] + 0.3
while t < W(5, "sensor") + 0.2: add(t, "beep", 0.16); t += 0.5
add(W(5, "diam") - 0.05, "pop", 0.16); add(W(5, "sampailah"), "riser", 0.14, 1.1)
add(W(5, "dum"), "impact-bass-1", 0.5); add(W(5, "dum"), "thud", 0.45); add(W(5, "dum") + 0.05, "shatter", 0.12)
# kitchen: sizzling pot, the alarm stays silent, smoke fills
add(S["dapur"] + 0.1, "sizzle", 0.16, 2.5); add(W(6, "alarm") - 0.05, "beep", 0.14); add(W(6, "alarm") + 0.1, "powerdown", 0.16)
add(W(6, "senyap") - 0.05, "pop", 0.16); add(W(6, "walaupun") - 0.2, "whoosh", 0.1); add(W(6, "penuh"), "sizzle", 0.12, 1.2)
# sky: cabin hum, the altimeter spins
add(S["langit"] + 0.1, "underwater", 0.08, 3.5)
add(W(7, "tak") - 0.1, "alarm", 0.12, 1.2)
for i in range(6): add(W(7, "tak") + i * 0.22, "tick", 0.16)
add(W(7, "setinggi") - 0.15, "pop", 0.2)
# question
add(S["soalan"] + 0.15, "sparkle", 0.2); add(W(8, "apa?") - 0.9, "riser", 0.18, 1.0); add(W(8, "apa?") - 0.05, "pop", 0.24)
add(W(8, "semua") - 0.1, "chime", 0.12)
# senses: eye, ear, skin fold into the chip
add(W(9, "deria") - 0.1, "chime", 0.16)
for w in ("Mata", "telinga", "kulit"): add(W(9, w) - 0.1, "pop", 0.2)
add(W(9, "cip") - 0.05, "sparkle", 0.2)
# inputs fly in, electric pulses race to the chip
for w in ("cahaya", "sentuhan", "haba", "gerakan"): add(W(10, w) - 0.3, "whoosh-short", 0.12); add(W(10, w) + 0.25, "click-soft", 0.18)
add(W(10, "isyarat") - 0.15, "buzz", 0.16, 0.6)
for i in range(3): add(W(10, "isyarat") + 0.4 + i * 0.6, "ping", 0.12)
add(W(10, "faham") - 0.1, "chime", 0.2)
# no sensor: wires cut, the chip is lost
add(W(11, "sensor") - 0.1, "powerdown", 0.26); add(W(11, "sensor") + 0.05, "glitch-1", 0.18, 0.4)
for i in range(3): add(W(11, "sensor") + i * 0.25, "sizzle", 0.1, 0.4)
add(W(11, "otak") - 0.15, "pop", 0.2); add(W(11, "mata") - 0.15, "error", 0.18)
add(W(11, "tahu") - 0.1, "glitch-1", 0.14, 0.4)
# akhir: CTA
add(S["akhir"] + 0.3, "sparkle", 0.18)
for t in (S["akhir"] + 0.8, S["akhir"] + 2.0): add(t, "ping", 0.08)
add(W(12, "Kalau") - 0.1, "notification", 0.2); add(W(12, "Komen"), "pop", 0.2); add(L[12]["speech_end"] - 0.3, "click", 0.2)

TOTAL = T["total"]
BEDS = [(0.0, S["phone"], "hum", 0.07), (S["deria"], S["akhir"] - S["deria"], "hum", 0.05)]
