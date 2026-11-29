"""Voice timeline for LF01 from assets/audio/voice/NNN.mp3 (one file per script line = one scene).
Word timing is estimated: words spread by character count across detected speech segments."""
import json, re, subprocess
from pathlib import Path
EP = Path(__file__).resolve().parents[1]
LINES = json.load(open(EP / "script.json"))
GAP, PAUSE, CHAPTER = 0.45, 1.35, 3.0   # seconds between lines; after a ⏸ line; chapter card

def probe(f):
    d = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(f)]))
    out = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(f), "-af", "silencedetect=noise=-38dB:d=0.12", "-f", "null", "-"], capture_output=True, text=True).stderr
    st = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", out)]
    en = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", out)]
    sil = list(zip(st, en + [d] * (len(st) - len(en))))
    lead = sil[0][1] if sil and sil[0][0] < 0.02 else 0.0
    sil = [s for s in sil if s[0] >= 0.02]
    end = sil[-1][0] if sil and sil[-1][1] >= d - 0.02 else d
    return d, lead, end, [s for s in sil if s[1] < d - 0.02]

out, t, prev_end, prev_ch, chapters = [], 0.6, None, None, []
for i, L in enumerate(LINES):
    d, lead, end, pauses = probe(EP / f"assets/audio/voice/{L['id']}.mp3")
    newch = L["chapter"] != prev_ch
    if prev_end is not None:
        t = prev_end + (CHAPTER if newch else PAUSE if "⏸" in LINES[i - 1]["line"] else GAP)
    if newch:
        chapters.append(dict(title=L["chapter"], start=0.0 if prev_end is None else round(prev_end + 0.5, 3), first=L["id"]))
    prev_ch = L["chapter"]
    start = round(t - lead, 3)
    segs, a = [], lead
    for ps, pe in pauses:
        if ps > a: segs.append((a, ps))
        a = pe
    segs.append((a, end))
    txt = L["line"].replace("⏸", "").strip()
    words = txt.split(); tc = sum(len(w) + 1 for w in words); tsp = sum(e - s for s, e in segs)
    def at(frac):
        x = frac * tsp
        for s, e in segs:
            if x <= e - s: return s + x
            x -= e - s
        return segs[-1][1]
    wt, c = [], 0
    for w in words:
        s0 = at(c / tc); c += len(w) + 1; wt.append(dict(text=w, start=round(start + s0, 3), end=round(start + at(c / tc), 3)))
    out.append(dict(id=L["id"], n=i + 1, chapter=len(chapters) - 1, text=txt, pause="⏸" in L["line"], fmt=L["format"], chip=L["chip"], visual=L["visual"],
                    file=f"assets/audio/voice/{L['id']}.mp3", start=start, file_dur=round(d, 3),
                    speech_start=round(start + lead, 3), speech_end=round(start + end, 3), words=wt))
    prev_end = start + end
TOTAL = round(prev_end + 2.5, 2)
# scene i runs from the cut before its speech to the cut before the next one
for k, l in enumerate(out):
    if k == 0: l["scene_start"] = 0.0
    elif out[k - 1]["chapter"] != l["chapter"]: l["scene_start"] = round(l["speech_start"] - 0.35, 3)
    else: l["scene_start"] = round(max(out[k - 1]["speech_end"] + 0.1, l["speech_start"] - 0.3), 3)
for k, l in enumerate(out):
    nxt = out[k + 1] if k + 1 < len(out) else None
    l["scene_end"] = (chapters[nxt["chapter"]]["start"] if nxt and nxt["chapter"] != l["chapter"] else nxt["scene_start"]) if nxt else TOTAL
    l["scene_end"] = round(l["scene_end"], 3)
for k, c in enumerate(chapters):
    c["end"] = chapters[k + 1]["start"] if k + 1 < len(chapters) else TOTAL
json.dump(dict(total=TOTAL, chapters=chapters, lines=out), open(EP / "timing.json", "w"), indent=1, ensure_ascii=False)
print("total", TOTAL, "=", round(TOTAL / 60, 2), "min")
for c in chapters: print(c)
