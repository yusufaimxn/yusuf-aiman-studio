"""Sound design for elektronik-mati, placed on word/scene times from timing.json.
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
# steady pacing: one whoosh per place change only (same list as hud.html cuts)
cuts = [S["serentak"], S["phone"], S["kereta"], S["gelap"], S["air"], S["hospital"], S["soalan"], S["akhir"]]
for i, t in enumerate(cuts): add(t - 0.12, "whoosh-short" if i % 2 else "whoosh", 0.14)
# tajuk: lit city
add(0.0, "whoosh-cinematic", 0.26); add(0.25, "pop", 0.16)
# serentak: phone, kereta, komputer, mesin pop ... then everything dies
for w in ("phone", "kereta", "komputer", "mesin"): add(W(2, w) - 0.05, "pop", 0.22)
add(W(2, "mati") - 1.0, "riser", 0.2, 1.1)
add(W(2, "mati"), "impact-bass-1", 0.55); add(W(2, "mati") + 0.02, "powerdown", 0.32)
# phone: taps, screen dies, nothing works
add(S["phone"] + 0.5, "click-soft", 0.3); add(S["phone"] + 1.15, "click-soft", 0.3)
add(W(3, "gelap") - 0.05, "powerdown", 0.3); add(W(3, "gelap"), "glitch-1", 0.2, 0.4)
add(W(3, "call"), "error", 0.22); add(W(3, "mesej"), "error", 0.2); add(W(3, "dihubungi"), "pop", 0.18)
# kereta: cars brake and die, engine computer revealed
add(S["kereta"] + 0.1, "whirr", 0.12, 2.0)
add(W(4, "berhenti"), "powerdown", 0.3); add(W(4, "berhenti") + 0.25, "thud", 0.35)
add(W(4, "enjin") - 0.1, "whoosh-short", 0.12); add(W(4, "komputer"), "buzz", 0.26, 0.6)
# gelap: windows go, lamps click off one by one, lift sticks, all dark
add(W(5, "gelap") - 0.05, "powerdown", 0.28)
for i in range(6): add(W(5, "Lampu") + i * 0.32, "click", 0.14)
add(W(5, "lif"), "thud", 0.4); add(W(5, "lif") + 0.05, "ratchet", 0.16)
add(W(5, "padam"), "impact-bass-1", 0.5)
# air: water flowing, slows, drips, pump dead
add(S["air"] + 0.05, "underwater", 0.14, 1.8)
for i in range(3): add(W(6, "kering") - 0.5 + i * 0.45, "tick", 0.2)
add(W(6, "pam"), "buzz", 0.26, 0.6)
# hospital: monitor beeps, then the flat line
b = S["hospital"] + 0.3
while b < W(7, "tak") - 0.3: add(b, "beep", 0.14); b += 0.8
add(W(7, "tak"), "flatline", 0.22, 1.0); add(W(7, "tak") + 0.95, "powerdown", 0.22)
# soalan: one small light, the question
add(W(8, "kecil") - 0.1, "sparkle", 0.2)
add(W(8, "hentikan") - 0.9, "riser", 0.18, 1.0); add(W(8, "hentikan") - 0.05, "pop", 0.24)
# cip: zoom into the chip, it lights up, current flows
add(S["cip"], "whoosh-cinematic", 0.24)
add(W(9, "cip") - 0.15, "sparkle", 0.22); add(W(9, "otak") - 0.1, "ping", 0.2)
add(W(9, "kawal") - 0.1, "whirr", 0.1, 2.0); add(W(9, "mengalir"), "chime", 0.18)
# arahan: chip stops, current freezes, silence
add(W(10, "berhenti") - 0.05, "powerdown", 0.32); add(W(10, "berhenti"), "glitch-1", 0.22, 0.45)
add(W(10, "arahan") - 0.05, "error", 0.2); add(W(10, "diam"), "impact-bass-1", 0.45)
# nampak: pull out, the city lights back up with a chip in everything
add(S["nampak"], "whoosh-cinematic", 0.22); add(S["nampak"] + 0.6, "sparkle", 0.2)
for k in range(5): add(W(11, "cip-cip") - 0.2 + k * 0.2, "ping", 0.12)
add(W(11, "nampak"), "chime", 0.2)
# akhir: CTA
add(W(12, "Kalau") - 0.1, "notification", 0.2); add(W(12, "Komen"), "pop", 0.2); add(L[12]["speech_end"] - 0.3, "click", 0.2)

TOTAL = T["total"]
BEDS = [(0.0, S["phone"], "hum", 0.07), (S["cip"], S["akhir"] - S["cip"], "hum", 0.06)]
