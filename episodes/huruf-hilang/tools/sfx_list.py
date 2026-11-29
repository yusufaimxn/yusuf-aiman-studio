"""Sound design for huruf-hilang, placed on word/scene times from timing.json.
SFX = (time, file, volume, duration|None). BEDS = (start, duration, file, volume).
hum/tick/powerdown/buzz/beep/whirr etc. are generated with FFmpeg (ours); the rest are Pixabay (see CREDITS)."""
import json
from pathlib import Path
EP = Path(__file__).resolve().parents[1]
T = json.load(open(EP / "timing.json"))
S = {s["id"]: s["start"] for s in T["scenes"]}
L = {l["n"]: l for l in T["lines"]}
def W(n, w, k=0):
    xs = [x["start"] for x in L[n]["words"] if x["text"].lower().lstrip('"').startswith(w.lower())]
    return xs[k]

SFX = []
def add(t, f, v, d=None): SFX.append((round(max(0, t), 2), f, v, d))
# one whoosh per place change only (same list as hud.html cuts)
cuts = [S["airport"], S["hospital"], S["soalan"], S["bit"], S["akhir"]]
for i, t in enumerate(cuts): add(t - 0.12, "whoosh-short" if i % 2 else "whoosh", 0.14)
# tajuk
add(0.0, "whoosh-cinematic", 0.24); add(0.2, "pop", 0.18); add(W(1, "Huruf"), "ping", 0.16)
# taip: three key presses, then the letters turn into boxes
add(S["taip"] + 0.1, "whoosh-short", 0.1)
for k, dt in enumerate((-0.12, 0.12, 0.36)): add(W(2, "hai") + dt, "key-press", 0.32)
add(W(2, "kotak") - 0.1, "glitch-1", 0.24, 0.45); add(W(2, "kotak"), "error", 0.2)
# chat: bubbles arrive, then break
for k in range(4): add(S["chat"] + 0.25 + k * 0.32, "notification" if k == 0 else "pop", 0.16 if k == 0 else 0.12)
add(W(3, "simbol") - 0.25, "glitch-1", 0.24, 0.6); add(W(3, "simbol"), "buzz", 0.18, 0.4)
add(W(3, "baca"), "error", 0.16)
# search: typing, empty result
add(S["search"] + 0.3, "typing", 0.22, 1.2)
add(W(4, "kosong") - 0.3, "glitch-1", 0.2, 0.35); add(W(4, "kosong"), "impact-bass-1", 0.32); add(W(4, "kosong") + 0.05, "error", 0.18)
# login: password dots, rejected
add(S["login"] + 0.2, "typing", 0.2, 0.9)
add(W(5, "ditolak"), "buzz", 0.26, 0.5); add(W(5, "ditolak") + 0.02, "error", 0.2)
add(W(5, "lain") - 0.05, "glitch-1", 0.18, 0.35)
# airport: board flips row by row, confusion
add(S["airport"] + 0.3, "ring", 0.06)
for k in range(6): add(W(6, "simbol") - 0.35 + k * 0.16, "tick", 0.22)
add(W(6, "simbol"), "glitch-1", 0.18, 0.4)
add(W(6, "tahu") - 0.3, "pop", 0.14); add(W(6, "flight") - 0.1, "pop", 0.14)
# hospital: monitor beeps, record breaks, doctor stops
b = S["hospital"] + 0.3
while b < W(7, "berhenti") - 0.2: add(b, "beep", 0.1); b += 0.9
add(W(7, "ubat") - 0.05, "click-soft", 0.24)
add(W(7, "dibaca") - 0.35, "glitch-1", 0.22, 0.6); add(W(7, "dibaca"), "error", 0.18)
add(W(7, "berhenti") - 0.05, "impact-bass-1", 0.4); add(W(7, "berhenti") + 0.05, "alarm", 0.1, 0.8)
# soalan: zoom into the screen, the question
add(S["soalan"] + 0.2, "whirr", 0.12, 2.5); add(W(8, "macam") - 0.1, "pop", 0.22)
add(L[8]["speech_end"] - 1.1, "riser", 0.2, 1.1)
# bit: data highway, letters crossed, 0 and 1
add(S["bit"], "whoosh-cinematic", 0.24)
for k in range(3): add(W(9, "huruf") - 0.2 + k * 0.12, "pop", 0.12)
add(W(9, "huruf") + 0.35, "error", 0.18)
add(W(9, "kosong") - 0.05, "ping", 0.2); add(W(9, "satu") - 0.05, "ping", 0.22)
# kamus: cards light up, key A press, 65, the kamus disappears
add(W(10, "kamus") - 0.5, "sparkle", 0.2)
add(W(10, "huruf", 1) - 0.1, "click", 0.3); add(W(10, "huruf", 1) + 0.05, "pop", 0.16)
add(W(10, "enam") - 0.1, "chime", 0.2); add(W(10, "lima") + 0.1, "ping", 0.14)
add(W(10, "hilang") - 0.05, "powerdown", 0.32); add(W(10, "hilang"), "impact-bass-1", 0.36)
add(W(10, "tinggal") - 0.1, "pop", 0.2)
# samar: kamus back, numbers fly in, letters fly out
add(S["samar"] + 0.2, "sparkle", 0.2)
for k in range(3): add(S["samar"] + 0.6 + k * 0.4, "whoosh-short", 0.1); add(S["samar"] + 1.35 + k * 0.4, "ping", 0.14)
add(W(11, "menyamar") - 0.1, "chime", 0.22)
# akhir: CTA
add(S["akhir"] + 0.2, "notification", 0.16); add(W(12, "Komen"), "pop", 0.2); add(L[12]["speech_end"] - 0.3, "click", 0.2)

TOTAL = T["total"]
BEDS = [(0.0, S["airport"], "hum", 0.06), (S["bit"], S["akhir"] - S["bit"], "hum", 0.06)]
