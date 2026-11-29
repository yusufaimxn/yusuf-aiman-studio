"""Sound design for data-center-panas, placed on word/scene times from timing.json.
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
cuts = [S["phone"], S["kedai"], S["pejabat"], S["airport"], S["senyap"], S["soalan"], S["akhir"]]
for i, t in enumerate(cuts): add(t - 0.12, "whoosh-short" if i % 2 else "whoosh", 0.14)
# tajuk: hot campus, fans
add(0.0, "whoosh-cinematic", 0.24); add(0.2, "pop", 0.18); add(W(1, "Kepanasan"), "sizzle", 0.16, 1.2)
# panas: roofs turn red, heat everywhere
add(S["panas"] + 0.2, "whirr", 0.1, 3.0)
add(W(2, "panas"), "sizzle", 0.26, 1.6); add(W(2, "melampau"), "impact-bass-1", 0.36)
add(W(2, "serentak"), "sizzle", 0.18, 1.0)
# phone: taps, every app spins
for k in range(9): add(W(3, "app") - 0.15 + k * 0.11, "tick", 0.16)
add(W(3, "loading"), "error", 0.12); add(W(3, "Takde") - 0.1, "click-soft", 0.24); add(W(3, "keluar"), "buzz", 0.14, 0.4)
# kedai: beep scan, connecting, fail, cash
add(W(4, "bayar"), "beep", 0.18); add(W(4, "e-wallet"), "typing", 0.08, 0.7)
add(W(4, "Gagal") - 0.05, "error", 0.26); add(W(4, "Gagal"), "buzz", 0.2, 0.5)
for k in range(3): add(W(4, "cari") + k * 0.18, "ratchet" if k == 0 else "pop", 0.14)
add(W(4, "tunai") - 0.1, "ping", 0.16)
# pejabat: click on the file, spinner, cannot open; inbox refresh, empty
add(W(5, "file") - 0.05, "click", 0.26); add(W(5, "cloud") - 0.1, "pop", 0.14)
add(W(5, "buka") - 0.05, "error", 0.24); add(W(5, "buka"), "glitch-1", 0.16, 0.35)
add(W(5, "Email") - 0.1, "click-soft", 0.22); add(W(5, "masuk") - 0.1, "buzz", 0.14, 0.4)
# airport: check-in board flips to stuck, queue
add(S["airport"] + 0.3, "ring", 0.06)
for k in range(6): add(W(6, "tersangkut") - 0.3 + k * 0.14, "tick", 0.22)
add(W(6, "tersangkut"), "error", 0.2)
for k in range(4): add(W(6, "Barisan") - 0.6 + k * 0.4, "click-soft", 0.1)
add(W(6, "panjang") - 0.1, "pop", 0.14)
# senyap: notifications pop off one by one, then silence
add(S["senyap"] + 0.2, "notification", 0.14)
for k in range(5): add(W(7, "senyap") - 0.15 + k * 0.18, "pop", 0.1)
add(W(7, "senyap") + 0.2, "powerdown", 0.22)
add(W(7, "notifikasi") - 0.05, "pop", 0.16); add(W(7, "video") - 0.05, "pop", 0.16)
# soalan: push towards the red hall, the question
add(S["soalan"] + 0.2, "whirr", 0.12, 3.0); add(W(8, "macam") - 0.1, "pop", 0.22)
add(L[8]["speech_end"] - 1.1, "riser", 0.2, 1.1)
# server: cloud crossed, drops on the roof, roof lifts, push into the chip, heat
add(W(9, "cloud") - 0.2, "pop", 0.16); add(W(9, "langit"), "error", 0.16)
add(W(9, "Sebenarnya") - 0.1, "thud", 0.3); add(W(9, "Sebenarnya") + 0.3, "whoosh-cinematic", 0.2)
add(W(9, "cip") - 0.2, "ping", 0.18); add(W(9, "haba") - 0.3, "sizzle", 0.22, 1.2)
# sejuk: cooling runs, then loses; chip slows and shuts down
add(W(10, "aircond") - 0.3, "whirr", 0.16, 3.2); 
add(W(10, "kalah") - 0.1, "sizzle", 0.24, 1.4); add(W(10, "kalah"), "alarm", 0.08, 0.9)
add(W(10, "perlahankan") - 0.1, "beep", 0.16); add(W(10, "diri") - 0.1, "beep", 0.14)
add(W(10, "shut") - 0.05, "powerdown", 0.34); add(W(10, "shut"), "impact-bass-1", 0.36)
# berpeluh: pull out, lights back, scroll pulses, drops
add(S["berpeluh"] + 0.2, "whoosh-cinematic", 0.2); add(S["berpeluh"] + 0.9, "sparkle", 0.18)
for k in range(4): add(W(11, "scroll") - 0.3 + k * 0.2, "ping", 0.1)
add(W(11, "berpeluh") - 0.1, "chime", 0.22)
# akhir: CTA
add(S["akhir"] + 0.2, "notification", 0.16); add(W(12, "Komen"), "pop", 0.2); add(L[12]["speech_end"] - 0.3, "click", 0.2)

TOTAL = T["total"]
BEDS = [(0.0, S["phone"], "hum", 0.06), (S["soalan"], S["akhir"] - S["soalan"], "hum", 0.06)]
