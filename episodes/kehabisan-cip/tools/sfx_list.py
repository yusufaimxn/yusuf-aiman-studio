"""Sound design for kehabisan-cip, placed on word/scene times from timing.json.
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
cuts = [S["kilang"], S["phone"], S["kereta"], S["kad"], S["rumah"], S["harga"], S["soalan"], S["pasir"], S["dunia"], S["akhir"]]
for i, t in enumerate(cuts): add(t - 0.12, "whoosh-short" if i % 2 else "whoosh", 0.14)
# tajuk: the big chip glitches and shatters
add(0.0, "whoosh-cinematic", 0.26); add(0.3, "sparkle", 0.14)
add(W(1, "Cip?") - 0.25, "glitch-1", 0.22, 0.4); add(W(1, "Cip?") + 0.25, "shatter", 0.3); add(W(1, "Cip?") + 0.25, "impact-bass-1", 0.4)
# kilang: conveyor hums, stops, stock empties
add(S["kilang"] + 0.1, "whirr", 0.14, 2.6)
add(W(2, "berhenti"), "powerdown", 0.3)
for i in range(6): add(W(2, "stok") - 0.2 + i * 0.33, "pop", 0.12)
add(W(2, "habis"), "impact-bass-1", 0.45); add(W(2, "habis") + 0.05, "error", 0.2)
# phone shop: shelves empty, sign drops, cracked phone
for i in range(5): add(W(3, "kosong") - 0.9 + i * 0.25, "pop", 0.13)
add(W(3, "takde") - 0.1, "thud", 0.35); add(W(3, "rosak") - 0.1, "shatter", 0.14); add(W(3, "ganti"), "error", 0.18)
# car yard: lights on (ready) ... sockets blink red, big chip with X
add(W(4, "siap") - 0.1, "chime", 0.16)
add(W(4, "cip") - 0.1, "alarm", 0.1, 1.0); add(W(4, "sampai"), "buzz", 0.24, 0.6)
# card machine: card slides out empty and jams
add(W(5, "baru") - 0.4, "whirr", 0.16, 1.3); add(W(5, "dibuat"), "buzz", 0.26, 0.5); add(W(5, "dibuat") + 0.05, "glitch-1", 0.16, 0.3)
add(W(5, "cip") - 0.1, "pop", 0.2); add(W(5, "cip") + 0.35, "error", 0.18)
# house: three appliances die, spanners
for w in ("Mesin", "aircond", "game"): add(W(6, w), "powerdown", 0.22); add(W(6, w) + 0.02, "sizzle", 0.14, 0.5)
for i in range(3): add(W(6, "baiki") - 0.1 + i * 0.12, "pop", 0.16)
# store: prices tick up, crowd rushes
for i in range(6): add(W(7, "naik") - 0.15 + i * 0.08, "tick", 0.16)
add(W(7, "orang") - 0.3, "whoosh", 0.12); add(W(7, "berebut"), "thud", 0.3)
# question
add(S["soalan"] + 0.15, "sparkle", 0.2); add(W(8, "kenapa") - 0.9, "riser", 0.18, 1.0); add(W(8, "kenapa") - 0.05, "pop", 0.24)
# sand -> silicon -> wafers
add(W(9, "pasir"), "splash", 0.1); add(W(9, "ditapis") - 0.2, "whoosh-short", 0.14); add(W(9, "silikon"), "sparkle", 0.22)
add(W(9, "dipotong") - 0.2, "whirr", 0.14, 1.8)
for i in range(6): add(W(9, "dipotong") + i * 0.28 + 0.3, "click-soft", 0.18)
add(W(9, "nipis"), "chime", 0.18)
# clean room: light carves the wafer
add(W(10, "cahaya") - 0.1, "ping", 0.18); add(W(10, "ukir") - 0.2, "typing", 0.08, 2.2); add(W(10, "bersih"), "sparkle", 0.2)
# world map: few factories, a new one takes years
for i in range(4): add(W(11, "beberapa") - 0.2 + i * 0.25, "ping", 0.14)
add(W(11, "bina") - 0.3, "ratchet", 0.16); add(W(11, "bertahun") - 0.1, "tick", 0.2); add(W(11, "bertahun") + 0.4, "tick", 0.2)
# akhir: CTA
add(S["akhir"] + 0.3, "sparkle", 0.18)
add(W(12, "Kalau") - 0.1, "notification", 0.2); add(W(12, "Komen"), "pop", 0.2); add(L[12]["speech_end"] - 0.3, "click", 0.2)

TOTAL = T["total"]
BEDS = [(0.0, S["kilang"], "hum", 0.07), (S["pasir"], S["akhir"] - S["pasir"], "hum", 0.05)]
