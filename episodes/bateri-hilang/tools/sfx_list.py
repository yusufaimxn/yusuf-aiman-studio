"""Sound design for bateri-hilang, placed on word/scene times from timing.json.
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
cuts = [S["phone"], S["kereta"], S["rumah"], S["hospital"], S["soalan"], S["akhir"]]
for i, t in enumerate(cuts): add(t - 0.12, "whoosh-short" if i % 2 else "whoosh", 0.14)
# tajuk: city at dusk, the big battery appears
add(0.0, "whoosh-cinematic", 0.26); add(0.2, "sparkle", 0.18); add(W(1, "Bateri"), "ping", 0.16)
# lesap: small batteries pop in, all crumble at once, dead device icons
add(S["lesap"] + 0.3, "pop", 0.14); add(S["lesap"] + 1.2, "pop", 0.12); add(S["lesap"] + 2.1, "pop", 0.12)
add(W(2, "lesap") - 0.9, "riser", 0.2, 1.0)
add(W(2, "lesap"), "shatter", 0.3); add(W(2, "lesap") + 0.02, "impact-bass-1", 0.5); add(W(2, "lesap") + 0.05, "powerdown", 0.26)
for w in ("phone", "laptop", "kereta"): add(W(2, w) - 0.05, "error", 0.16)
# phone: battery low, screen dies, "full" ghost crossed
add(S["phone"] + 0.5, "click-soft", 0.3)
add(W(3, "gelap") - 0.45, "beep", 0.16); add(W(3, "gelap") - 0.05, "powerdown", 0.3); add(W(3, "gelap"), "glitch-1", 0.2, 0.4)
add(W(3, "penuh") - 0.15, "pop", 0.18); add(W(3, "penuh") + 0.15, "error", 0.18)
# laptop: plug icon, plug pulled, screen off
add(W(4, "dicucuk") - 0.1, "click", 0.22)
add(W(4, "Cabut") - 0.05, "pop", 0.26); add(W(4, "Cabut") + 0.3, "powerdown", 0.28); add(W(4, "mati") - 0.1, "thud", 0.3)
# kereta: frozen EV, key turn, click-click, nothing
add(W(5, "elektrik") - 0.1, "pop", 0.18); add(W(5, "kaku"), "error", 0.18)
add(W(5, "minyak") - 0.1, "whoosh-short", 0.12)
add(W(5, "start") - 0.15, "ratchet", 0.2); add(W(5, "start") + 0.1, "click", 0.22); add(W(5, "start") + 0.3, "click", 0.2); add(W(5, "start") + 0.35, "buzz", 0.2, 0.5)
add(W(5, "bateri") - 0.1, "pop", 0.18)
# rumah: remote press, clock stops, smoke detector chirp dies, silence
for k in range(int((W(6, "jam") - S["rumah"]) / 1.0) + 1): add(S["rumah"] + 0.1 + k * 1.0, "tick", 0.12)
add(W(6, "remote") - 0.1, "click-soft", 0.3); add(W(6, "remote") + 0.1, "error", 0.16)
add(W(6, "dinding") - 0.05, "pop", 0.16)
add(W(6, "pengesan") - 0.6, "beep", 0.1); add(W(6, "asap") - 0.05, "pop", 0.16)
add(W(6, "senyap"), "underwater", 0.1, 1.0)
# hospital: monitor beeps, grid off at night, emergency light fails, backup dead
b = S["hospital"] + 0.3
while b < W(7, "terputus") - 0.2: add(b, "beep", 0.12); b += 0.8
add(W(7, "terputus") - 0.05, "powerdown", 0.32); add(W(7, "terputus"), "impact-bass-1", 0.45)
add(W(7, "kecemasan") - 0.1, "sizzle", 0.16, 0.45); add(W(7, "kecemasan") + 0.35, "pop", 0.16)
add(W(7, "backup") - 0.1, "alarm", 0.12, 0.6); add(W(7, "hospital"), "error", 0.2)
# soalan: the battery rises, question
add(W(8, "apa") - 0.3, "whirr", 0.16, 1.0); add(W(8, "apa"), "pop", 0.24)
add(W(8, "bergantung") - 0.9, "riser", 0.16, 1.0)
# dalam: zoom into the battery, "electricity?" crossed out, chemicals glow
add(S["dalam"], "whoosh-cinematic", 0.24)
add(W(9, "elektrik") - 0.1, "sparkle", 0.18); add(W(9, "Sebenarnya"), "error", 0.2)
add(W(9, "bahan") - 0.1, "chime", 0.18); add(W(9, "kimia") - 0.1, "underwater", 0.1, 1.2)
# ion: ions move, electrons flow, the bulb lights
add(W(10, "ion") - 0.15, "sparkle", 0.2); add(W(10, "bergerak") - 0.1, "whirr", 0.1, 2.2)
add(W(10, "tolak") - 0.15, "ping", 0.16); add(W(10, "Tulah") - 0.1, "click", 0.24); add(W(10, "elektrik") - 0.05, "chime", 0.22)
# botol: pull out, city relights, batteries return
add(S["botol"], "whoosh-cinematic", 0.22); add(S["botol"] + 0.5, "sparkle", 0.2)
for k in range(5): add(W(11, "bergerak") - 0.2 + k * 0.2, "ping", 0.12)
add(W(11, "wayar"), "chime", 0.2)
# akhir: CTA
add(W(12, "Kalau") - 0.1, "notification", 0.2); add(W(12, "Komen"), "pop", 0.2); add(L[12]["speech_end"] - 0.3, "click", 0.2)

TOTAL = T["total"]
BEDS = [(0.0, S["phone"], "hum", 0.07), (S["dalam"], S["akhir"] - S["dalam"], "hum", 0.06)]
