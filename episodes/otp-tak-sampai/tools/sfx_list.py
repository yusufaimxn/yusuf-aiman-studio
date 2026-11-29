"""Sound design for otp-tak-sampai (#15), placed on word/scene times from timing.json.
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
cuts = [S["bank"], S["online"], S["baru"], S["reset"], S["bandar"], S["kunci"], S["akhir"]]
for i, t in enumerate(cuts): add(t - 0.12, "whoosh-short" if i % 2 else "whoosh", 0.14)
# tajuk: crane down onto the plaza phone
add(0.0, "whoosh-cinematic", 0.26); add(0.2, "sparkle", 0.14); add(W(1, "OTP"), "ping", 0.18)
# senyap: tap "hantar kod", waiting ticks, then silence
add(W(2, "tekan"), "click", 0.24); add(W(2, "tekan") + 0.15, "pop", 0.14)
b = W(2, "tekan") + 0.5
while b < W(2, "senyap") - 0.2: add(b, "tick", 0.1); b += 0.45
add(W(2, "senyap"), "powerdown", 0.16)
# bank: code boxes shake red, balance locked
add(W(3, "Tersekat"), "error", 0.18); add(W(3, "tak") - 0.1, "click-soft", 0.3); add(W(3, "tak"), "impact-bass-1", 0.3)
# online: pay button, progress, fail, trolley rolls away
add(W(4, "dah") - 0.1, "click", 0.2); add(W(4, "bayaran") - 0.3, "riser", 0.1, 0.8)
add(W(4, "gagal"), "buzz", 0.2); add(W(4, "gagal") + 0.05, "error", 0.18); add(W(4, "Troli") - 0.1, "ratchet", 0.12)
# baru: two account icons hop over, bounce back crossed
add(W(5, "chat") - 0.1, "pop", 0.18); add(W(5, "email") - 0.1, "pop", 0.18)
add(W(5, "disahkan"), "thud", 0.2); add(W(5, "disahkan") + 0.2, "error", 0.18)
# reset: button pressed again and again, nothing comes
b = W(6, "reset") - 0.1
while b < W(6, "sampai"): add(b, "click", 0.18); b += 0.55
add(W(6, "pernah"), "error", 0.16)
# bandar: locks click shut across the city, bass on "terkunci"
for k in range(9): add(W(7, "bandar") - 0.1 + k * 0.17, "key-press", 0.12)
add(W(7, "terkunci") + 0.45, "impact-bass-1", 0.45)
# soalan: zoom, code box pops, "?" riser
add(S["soalan"], "whoosh-cinematic", 0.2); add(S["soalan"] + 0.3, "pop", 0.16); add(W(8, "macam") - 0.05, "pop", 0.22); add(W(8, "kita") - 0.9, "riser", 0.16, 1.0)
# kunci: key 1 shines, thief takes it, key 2 flies into the phone
add(W(9, "password") - 0.1, "sparkle", 0.16); add(W(9, "Sebenarnya") - 0.1, "whoosh-short", 0.12)
add(W(9, "dicuri"), "glitch-1", 0.16, 0.35); add(W(9, "dicuri") + 0.1, "error", 0.16)
add(W(9, "kunci") - 0.1, "chime", 0.2); add(W(9, "phone") - 0.1, "whoosh-short", 0.14); add(W(9, "phone") + 0.4, "ping", 0.2)
# sekali: pull-out, code travels, timer ticks, dies; second code stops, door slams
add(S["sekali"], "whoosh-cinematic", 0.2); add(W(10, "dibuat") - 0.1, "sparkle", 0.16); add(W(10, "hidup") - 0.25, "ping", 0.2)
b = W(10, "hidup")
while b < W(10, "mati"): add(b, "tick", 0.12); b += 0.4
add(W(10, "mati"), "powerdown", 0.18)
add(W(10, "Kalau") - 0.1, "whoosh-short", 0.12); add(W(10, "tak") + 0.1, "error", 0.18)
add(W(10, "tutup"), "thud", 0.32); add(W(10, "tutup") + 0.05, "impact-bass-1", 0.35); add(W(10, "pintu") - 0.1, "click", 0.2)
# scammer: rattle at the door, blocked, shield
add(W(11, "sebenarnya") + 0.05, "ratchet", 0.16); add(W(11, "sebenarnya") + 0.2, "error", 0.16)
add(W(11, "halang") - 0.1, "thud", 0.22); add(W(11, "halang"), "sparkle", 0.2); add(W(11, "halang") + 0.3, "chime", 0.2)
# akhir: city locks turn into ticks, CTA
add(S["akhir"] + 0.15, "chime", 0.16); add(W(12, "Korang") - 0.1, "notification", 0.2); add(W(12, "Komen"), "pop", 0.2); add(L[12]["speech_end"] - 0.3, "click", 0.2)

TOTAL = T["total"]
BEDS = [(0.0, S["bank"], "hum", 0.05), (S["bandar"], S["kunci"] - S["bandar"], "hum", 0.06),
        (S["kunci"], S["akhir"] - S["kunci"], "hum", 0.06)]
