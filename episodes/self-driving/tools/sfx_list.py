"""Sound design for self-driving (#12), placed on word/scene times from timing.json.
SFX = (time, file, volume, duration|None). BEDS = (start, duration, file, volume).
hum/tick/powerdown/buzz/beep/shatter/sizzle/alarm/thud/whirr/ratchet/flatline/rain are generated with FFmpeg (ours); the rest are Pixabay."""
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

SFX = []
def add(t, f, v, d=None): SFX.append((round(max(0, t), 2), f, v, d))
# steady pacing: one whoosh per place change only (same list as hud.html cuts)
cuts = [S["kabin"], S["lebuh"], S["pejabat"], S["depoh"], S["hujan"], S["soalan"], S["akhir"]]
for i, t in enumerate(cuts): add(t - 0.12, "whoosh-short" if i % 2 else "whoosh", 0.14)
# tajuk: crane down onto a car with an empty driver seat
add(0.0, "whoosh-cinematic", 0.26); add(0.2, "sparkle", 0.16); add(W(1, "Self"), "ping", 0.18)
# sendiri: wheel icons pop over every car, crossed, then scan rings come on
for k in range(4): add(W(2, "orang") - 0.1 + k * 0.15, "pop", 0.11)
add(W(2, "stereng"), "error", 0.16); add(W(2, "stereng") + 0.1, "glitch-1", 0.1, 0.3)
add(W(2, "sendiri") - 0.9, "riser", 0.14, 1.0); add(W(2, "sendiri") - 0.1, "chime", 0.2)
# kabin: wheel and pedals fold away, seats turn, three icons
add(W(3, "stereng") - 0.1, "whirr", 0.16, 0.7); add(W(3, "stereng") + 0.15, "error", 0.14)
add(W(3, "pedal") - 0.1, "thud", 0.24); add(W(3, "Korang") - 0.1, "ratchet", 0.14)
for w in ("tidur", "makan", "kerja"): add(W(3, w) - 0.1, "pop", 0.18)
# lebuh: cut-in ghost crossed, hard brake crossed, calm flow
add(W(4, "potong") - 0.1, "whoosh-short", 0.14); add(W(4, "potong") + 0.35, "error", 0.16)
add(W(4, "brek") - 0.1, "beep", 0.14); add(W(4, "mengejut"), "error", 0.16)
add(W(4, "tenang") - 0.15, "chime", 0.2)
# pejabat: arrive, door, no parking, off to the next rider
add(W(5, "kerja") + 0.3, "click", 0.22); add(W(5, "parking") - 0.2, "pop", 0.18); add(W(5, "parking") + 0.15, "error", 0.16)
add(W(5, "terus") - 0.1, "whoosh-short", 0.14); add(W(5, "ambil") - 0.15, "ping", 0.18)
# depoh: driver caps, crossed, drivers vanish, big cross on "hilang"
for w in ("lorry", "teksi", "kereta", "e-hailing"): add(W(6, w) - 0.1, "pop", 0.15)
add(W(6, "takde"), "error", 0.16); add(W(6, "pemandu"), "powerdown", 0.2)
add(W(6, "hilang") - 0.05, "impact-bass-1", 0.45); add(W(6, "hilang"), "error", 0.18)
# hujan: rain bed, scan glitches, car pulls over, hazard ticks, blind
add(W(7, "lebat"), "glitch-1", 0.18, 0.45); add(W(7, "berhenti"), "thud", 0.2)
b = W(7, "berhenti") + 0.5
while b < S["soalan"] - 0.3: add(b, "tick", 0.16); b += 0.42
add(W(7, "nampak"), "error", 0.2)
# soalan: riser, the question pops
add(W(8, "macam") - 0.05, "pop", 0.24); add(W(8, "mata") - 0.9, "riser", 0.16, 1.0)
# mata: zoom in, robot crossed, sensors light up
add(S["mata"], "whoosh-cinematic", 0.22); add(W(9, "robot") - 0.1, "pop", 0.18)
add(W(9, "Sebenarnya"), "error", 0.2); add(W(9, "sendiri") - 0.1, "sparkle", 0.18); add(W(9, "mata") - 0.1, "chime", 0.22)
# scan: camera cone, radar pings, laser sweep, dots, prediction arrows
add(W(10, "Kamera") - 0.1, "click-soft", 0.3); add(W(10, "radar") - 0.1, "ping", 0.14); add(W(10, "laser") - 0.1, "whirr", 0.1, 1.6)
for k in range(5): add(W(10, "scan") + k * 0.22, "beep", 0.06)
add(W(10, "komputer") - 0.1, "typing", 0.08, 0.9); add(W(10, "teka") - 0.1, "ping", 0.18)
# pemandu: pull out, sleepy crossed, phone crossed, still learning
add(S["pemandu"], "whoosh-cinematic", 0.22)
add(W(11, "mengantuk") - 0.1, "pop", 0.18); add(W(11, "mengantuk") + 0.15, "error", 0.15)
add(W(11, "phone") - 0.1, "pop", 0.18); add(W(11, "phone") + 0.15, "error", 0.15)
add(W(11, "belajar") - 0.1, "sparkle", 0.2); add(W(11, "belajar") + 0.3, "chime", 0.18)
# akhir: CTA
add(W(12, "Kalau") - 0.1, "notification", 0.2); add(W(12, "Komen"), "pop", 0.2); add(L[12]["speech_end"] - 0.3, "click", 0.2)

TOTAL = T["total"]
BEDS = [(0.0, S["kabin"], "hum", 0.06), (S["lebuh"], S["pejabat"] - S["lebuh"], "hum", 0.05),
        (S["hujan"], S["soalan"] - S["hujan"] + 0.2, "rain", 0.16), (S["mata"], S["akhir"] - S["mata"], "hum", 0.06)]
