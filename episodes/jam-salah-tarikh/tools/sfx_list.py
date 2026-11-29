"""Sound design for jam-salah-tarikh (#16), placed on word/scene times from timing.json.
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
cuts = [S["website"], S["kaunter"], S["bilik"], S["airport"], S["soalan"], S["semak"], S["atom"], S["kecil"], S["akhir"]]
for i, t in enumerate(cuts): add(t - 0.12, "whoosh-short" if i % 2 else "whoosh", 0.14)
# tajuk: crane down onto the calendar tower, pages flip, land on a wrong date
add(0.0, "whoosh-cinematic", 0.26)
f0 = W(1, "Salah") - 1.3
for k in range(9): add(f0 + k * 0.14, "tick", 0.14)
add(W(1, "Salah") + 0.1, "impact-bass-1", 0.35); add(W(1, "Salah") + 0.12, "error", 0.14)
# lari: date screens pop in two waves, glitch
add(W(2, "lari") - 0.05, "glitch-1", 0.16, 0.4)
for k in range(4): add(W(2, "1970") - 0.15 + k * 0.1, "pop", 0.11)
for k in range(4): add(W(2, "depan") - 0.15 + k * 0.1, "pop", 0.11)
add(W(2, "depan") + 0.5, "error", 0.14)
# website: red warning, buzz
add(W(3, "amaran") - 0.05, "buzz", 0.18); add(W(3, "merah"), "error", 0.18); add(W(3, "Sambungan") - 0.05, "beep", 0.12)
# otp: digits, rejected
add(W(4, "login") - 0.1, "key-press", 0.2); add(W(4, "OTP") - 0.05, "typing", 0.1, 0.6)
add(W(4, "expired") - 0.05, "error", 0.2); add(W(4, "expired") + 0.25, "thud", 0.2)
# kaunter: card slides in, beep, declined
add(W(5, "kad") - 0.2, "whoosh-short", 0.12); add(W(5, "kad") + 0.4, "click", 0.22)
add(W(5, "kad") + 0.8, "beep", 0.12); add(W(5, "tolak") - 0.05, "error", 0.2); add(W(5, "tamat") - 0.1, "pop", 0.18)
# bilik: clock ticks, silence where the alarm should ring, meetings slide
for k in range(5): add(S["bilik"] + 0.15 + k * 0.5, "tick", 0.12)
add(W(6, "berbunyi"), "powerdown", 0.18); add(W(6, "meeting") - 0.1, "pop", 0.16)
for k in range(5): add(W(6, "lari") - 0.2 + k * 0.12, "whoosh-short", 0.07)
add(W(6, "lari") + 0.6, "error", 0.16)
# airport: split-flap clatter, alarm
for k in range(14): add(W(7, "papan") - 0.2 + k * 0.11, "click-soft", 0.12)
add(W(7, "kucar") - 0.1, "alarm", 0.1, 0.9); add(W(7, "kucar"), "pop", 0.16)
# soalan: riser, the question pops
add(W(8, "kenapa") - 0.05, "pop", 0.24); add(W(8, "huru") - 0.9, "riser", 0.16, 1.0)
# semak: chip lights up, crystal ticks, two checks pass, then the clock jumps and both fail
add(W(9, "masa") - 0.1, "sparkle", 0.16)
for k in range(6): add(W(9, "masa") + 0.3 + k * 0.5, "tick", 0.1)
add(W(9, "semak") - 0.05, "ping", 0.14)
add(W(9, "Sijil") - 0.1, "pop", 0.18); add(W(9, "Sijil") + 0.5, "chime", 0.16)
add(W(9, "kod") - 0.1, "pop", 0.18); add(W(9, "kod") + 0.5, "chime", 0.16)
add(W(9, "expired") - 0.05, "glitch-1", 0.18, 0.4); add(W(9, "expired") + 0.05, "error", 0.2)
# atom: zoom out, sync pulses, links snap, disagreement
add(S["atom"], "whoosh-cinematic", 0.22); add(W(10, "diselaraskan") - 0.1, "hum", 0.0, None)
for k in range(4): add(W(10, "diselaraskan") - 0.2 + k * 2.2, "ping", 0.12)
add(W(10, "atom") - 0.1, "sparkle", 0.18)
add(W(10, "lari") - 0.05, "shatter", 0.16); add(W(10, "lari") + 0.05, "error", 0.16)
for k in range(4): add(W(10, "setuju") - 0.1 + k * 0.12, "pop", 0.12)
# kecil: everything syncs again, dots light up
add(W(11, "Jadi") + 0.1, "sparkle", 0.2); add(W(11, "jam") - 0.15, "chime", 0.22); add(W(11, "perasan") - 0.1, "ping", 0.14)
# akhir: CTA
add(W(12, "Kalau") - 0.1, "notification", 0.2); add(W(12, "Komen"), "pop", 0.2); add(L[12]["speech_end"] - 0.3, "click", 0.2)
SFX = [x for x in SFX if x[2] > 0]

TOTAL = T["total"]
BEDS = [(0.0, S["website"], "hum", 0.05), (S["semak"], S["atom"] - S["semak"], "hum", 0.07), (S["atom"], S["kecil"] - S["atom"], "hum", 0.05)]
