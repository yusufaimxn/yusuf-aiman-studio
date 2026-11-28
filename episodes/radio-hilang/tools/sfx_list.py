"""Sound design for radio-hilang, placed on word/scene times from timing.json.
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
cuts = [S["phone"], S["rumah"], S["parking"], S["langit"], S["ambulans"], S["soalan"], S["antena"], S["kabel"], S["akhir"]]
for i, t in enumerate(cuts): add(t - 0.12, "whoosh-short" if i % 2 else "whoosh", 0.14)
# tajuk: city with waves
add(0.0, "whoosh-cinematic", 0.26); add(0.3, "ping", 0.14); add(1.5, "ping", 0.1)
# senyap: icons pop, waves die with static
for k in range(4): add(W(2, "wireless") - 0.1 + k * 0.18, "pop", 0.18)
add(W(2, "tiba") - 0.05, "static", 0.2, 1.4)
add(W(2, "senyap") - 0.9, "riser", 0.18, 1.0); add(W(2, "senyap"), "impact-bass-1", 0.5)
# phone: bars drop, nothing goes through
for k in range(4): add(W(3, "takde") + k * 0.22, "tick", 0.2)
add(W(3, "signal"), "glitch-1", 0.2, 0.4)
add(W(3, "call"), "error", 0.22); add(W(3, "mesej"), "error", 0.2); add(W(3, "data"), "error", 0.2)
# rumah: router hums, wifi breaks
add(S["rumah"] + 0.2, "whirr", 0.08, 2.0)
add(W(4, "tapi"), "static", 0.18, 1.2); add(W(4, "connect"), "buzz", 0.24, 0.5)
# parking: key presses, no answer
for w in ("tekan", "banyak", "kali"): add(W(5, w), "click", 0.3)
add(W(5, "langsung") - 0.25, "click", 0.26); add(W(5, "respon"), "error", 0.24)
# langit: voice bubbles, then static
add(S["langit"] + 0.3, "notification", 0.14); add(S["langit"] + 0.85, "pop", 0.14)
add(W(6, "tak"), "static", 0.24, 1.5); add(W(6, "menara"), "buzz", 0.22, 0.6)
# ambulans: siren, walkie-talkie fails
add(S["ambulans"] + 0.1, "siren", 0.12, 2.2); add(S["ambulans"] + 2.3, "siren", 0.09, 2.2)
add(W(7, "walkie") - 0.1, "static", 0.2, 1.2); add(W(7, "diam"), "impact-bass-1", 0.42)
# soalan: the question
add(W(8, "kenapa") - 0.9, "riser", 0.18, 1.0); add(W(8, "kenapa") - 0.05, "pop", 0.24)
# antena: the invisible light appears, a message rides it
add(W(9, "cahaya") - 0.1, "sparkle", 0.24); add(W(9, "mata") - 0.1, "pop", 0.16)
add(W(9, "terbang") - 0.1, "whoosh-short", 0.14); add(W(9, "bawa") - 0.1, "notification", 0.16); add(W(9, "lain"), "chime", 0.2)
# lorong: four lanes pop in, all the same wave
for w in ("Wi-Fi", "Bluetooth", "signal", "GPS"): add(W(10, w) - 0.1, "pop", 0.2)
add(W(10, "sama"), "sparkle", 0.2); add(W(10, "berbeza"), "ping", 0.14)
# kabel: data still flows under the sea; the last hop vanishes
add(S["kabel"] + 0.1, "underwater", 0.14, 2.0); add(W(11, "Kabel"), "chime", 0.18)
add(W(11, "lompatan") - 0.1, "whoosh-short", 0.12); add(W(11, "hilang"), "static", 0.2, 0.9); add(W(11, "hilang") + 0.05, "error", 0.18)
# akhir: waves return, CTA
add(S["akhir"] + 0.3, "sparkle", 0.18)
add(W(12, "Kalau") - 0.1, "notification", 0.2); add(W(12, "Komen"), "pop", 0.2); add(L[12]["speech_end"] - 0.3, "click", 0.2)

TOTAL = T["total"]
BEDS = [(0.0, S["phone"], "hum", 0.06), (S["antena"], S["kabel"] - S["antena"], "hum", 0.05)]
