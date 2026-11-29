"""Sound design for faceid-tak-kenal, placed on word/scene times from timing.json.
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
cuts = [S["bilik"], S["kedai"], S["ofis"], S["airport"], S["bandar"], S["soalan"], S["akhir"]]
for i, t in enumerate(cuts): add(t - 0.12, "whoosh-short" if i % 2 else "whoosh", 0.14)
# tajuk: scan sweep over the city, glitch + bass on "Sesiapa?"
add(0.0, "whoosh-cinematic", 0.26); add(0.2, "sparkle", 0.14)
for t in (0.8, 1.6, 2.3): add(t, "ping", 0.08)
add(W(1, "Kenal") - 0.05, "click-soft", 0.12)
add(W(1, "Sesiapa") - 0.1, "glitch-1", 0.22, 0.45); add(W(1, "Sesiapa") + 0.1, "impact-bass-1", 0.35)
# bilik: phone stands up, scans, refuses
add(W(2, "angkat") - 0.05, "whirr", 0.12, 0.6); add(W(2, "angkat") + 0.35, "notification", 0.14)
add(W(2, "angkat") + 0.5, "sparkle", 0.12)
add(W(2, "tak") - 0.05, "buzz", 0.22, 0.5); add(W(2, "tak") - 0.05, "error", 0.18)
# kunci3: closer, again, again ... locked; keypad; forgot
add(W(3, "Dekat") + 0.15, "sparkle", 0.1); add(W(3, "Cuba") - 0.05, "buzz", 0.2, 0.4)
add(W(3, "Cuba") + 0.35, "sparkle", 0.1); add(W(3, "Tetap") - 0.05, "buzz", 0.22, 0.4)
add(W(3, "terkunci") - 0.15, "thud", 0.3); add(W(3, "terkunci") - 0.1, "ratchet", 0.14, 0.5)
add(W(3, "passcode") - 0.1, "pop", 0.18); add(W(3, "lupa") - 0.15, "pop", 0.2)
# kedai: the app asks for a face ... fails
add(W(4, "bayar"), "beep", 0.12); add(W(4, "scan") - 0.35, "pop", 0.2); add(W(4, "scan") - 0.1, "sparkle", 0.12)
add(W(4, "Gagal") - 0.05, "error", 0.24); add(W(4, "Gagal") - 0.05, "buzz", 0.16, 0.4); add(W(4, "Gagal") + 0.3, "whoosh-short", 0.08)
# ofis: footsteps-ish, scan, red, bonk
add(W(5, "kenal") - 0.3, "sparkle", 0.12); add(W(5, "kali") - 0.05, "error", 0.22); add(W(5, "kali") - 0.05, "powerdown", 0.14)
add(W(5, "tertutup") - 0.05, "thud", 0.42); add(W(5, "tertutup") + 0.15, "pop", 0.16)
# airport: gates click red one by one, crowd hum
add(S["airport"] + 0.1, "underwater", 0.06, 5.5)
for i in range(5): add(W(6, "merah") - 0.5 + i * 0.14, "click", 0.16)
add(W(6, "merah"), "error", 0.18); add(W(6, "Barisan") - 0.1, "whoosh-short", 0.1)
for i in range(4): add(W(6, "Barisan") + 0.1 + i * 0.25, "click-soft", 0.1)
# bandar: strangers
add(S["bandar"] + 0.2, "riser", 0.12, 1.6)
for i in range(6): add(S["bandar"] + 0.3 + i * 0.18, "pop", 0.08)
add(W(7, "asing") - 0.15, "impact-bass-1", 0.36); add(W(7, "asing") - 0.1, "glitch-1", 0.16, 0.35)
# soalan: the phone in the dark, "?" and a camera flash on "gambar"
add(S["soalan"] + 0.2, "sparkle", 0.16); add(W(8, "kenal") - 0.6, "riser", 0.16, 0.6); add(W(8, "kenal") - 0.15, "pop", 0.22)
add(W(8, "gambar") - 0.1, "click", 0.24); add(W(8, "gambar") - 0.05, "chime", 0.1)
# titik: "Bukan." head appears, dots spray, the mesh reads in
add(W(9, "Bukan") - 0.1, "pop", 0.22); add(W(9, "sembur") - 0.1, "sizzle", 0.1, 1.6); add(W(9, "sembur"), "whirr", 0.12, 2.2)
for i in range(5): add(W(9, "sembur") + 0.2 + i * 0.5, "click-soft", 0.08)
add(W(9, "baca") - 0.1, "sparkle", 0.2); add(W(9, "3D") - 0.1, "chime", 0.16)
# kod: code streams into the chip, lock, compare
for i in range(8): add(W(10, "kod") - 0.1 + i * 0.22, "typing", 0.06, 0.18)
add(W(10, "disimpan") - 0.5, "pop", 0.2); add(W(10, "cip") + 0.1, "ping", 0.14)
add(W(10, "berkunci") - 0.15, "ratchet", 0.16, 0.5); add(W(10, "dibanding") + 0.4, "chime", 0.18); add(W(10, "pandang") - 0.1, "ping", 0.12)
# lama: mismatch, red chip, back to the keypad, six key presses, unlocked
add(W(11, "sepadan") - 0.05, "error", 0.24); add(W(11, "sepadan"), "glitch-1", 0.16, 0.4)
add(W(11, "canggih") - 0.1, "ratchet", 0.12, 0.4); add(W(11, "bergantung") - 0.3, "whoosh", 0.12)
for i in range(6): add(W(11, "lama") + 0.45 + i * 0.2, "key-press", 0.22)
add(W(11, "kepala") - 0.05, "chime", 0.24); add(W(11, "kepala") + 0.45, "sparkle", 0.16)
# akhir: CTA
add(S["akhir"] + 0.3, "sparkle", 0.18)
for t in (S["akhir"] + 0.8, S["akhir"] + 2.0): add(t, "ping", 0.08)
add(W(12, "Jujur") - 0.1, "notification", 0.2); add(W(12, "Komen"), "pop", 0.2); add(L[12]["speech_end"] - 0.3, "click", 0.2)

TOTAL = T["total"]
BEDS = [(0.0, 29.5, "hum", 0.05), (29.5, S["soalan"] - 29.5, "hum", 0.05), (S["soalan"], 26.0, "hum", 0.07)]
