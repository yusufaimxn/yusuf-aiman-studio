"""Build the LF01 HyperFrames project for a range of chapters.
usage: python tools/build.py [first_chapter] [last_chapter]     (0 = Hook ... 7 = Bab 7; default all)
Writes index.html, compositions/fx.html, compositions/captions.html. Times in the files are relative to the range start;
window.LF.offset holds the episode time of that start (the 3D world reads episode time)."""
import json, re, sys, html as H
from pathlib import Path
EP = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(EP / "tools"))
from scenes import S

TM = json.load(open(EP / "timing.json"))
CH = TM["chapters"]
a = int(sys.argv[1]) if len(sys.argv) > 1 else 0
b = int(sys.argv[2]) if len(sys.argv) > 2 else len(CH) - 1
T0, T1 = CH[a]["start"], CH[b]["end"]
DUR = round(T1 - T0, 3)
LINES = [l for l in TM["lines"] if a <= l["chapter"] <= b]
R = lambda x: round(x - T0, 3)
GN, RD, CY, OR = "#5cff8a", "#FF4D5E", "#00C2FF", "#FF8A00"
SFXD = json.load(open(EP / "tools/sfx_dur.json"))

def esc(s): return H.escape(str(s))
def word_t(l, w, default=None):
    """episode-relative (range) time of the first word starting with w in line l"""
    for x in l["words"]:
        if re.sub(r"[^\w$%+\-]", "", x["text"].lower()).startswith(w.lower()): return R(x["start"])
    return default if default is not None else R(l["speech_start"])
def frac_t(l, f): return R(l["speech_start"] + (l["speech_end"] - l["speech_start"]) * f)

# ------------------------------------------------------------------------------------------------ per-scene overlays
OV, JS, SFX = [], [], []
def sfx(t, f, v, d=None): SFX.append((round(max(0.0, t), 2), f, v, d))
SEEN = set()
def J(s):
    m = re.match(r'tl\.fromTo\("([^"]+)"', s)
    if m and m.group(1) not in SEEN and "immediateRender: false" in s and "#flash" not in s:
        SEEN.add(m.group(1)); s = s.replace("immediateRender: false", "immediateRender: true", 1)
    elif m: SEEN.add(m.group(1))
    JS.append(s)
def KIN(sel, t, style="rise", snd=True):
    """kinetic per-character reveal (runtime split)"""
    J(f'kin({json.dumps(sel)}, {t:.3f}, "{style}");')
    if snd:
        if style == "slam": sfx(t + 0.02, "whoosh-short", 0.2)
        elif style == "scramble": sfx(t, "typing", 0.16, 0.6)
        else: sfx(t - 0.05, "whoosh-short", 0.16)
def IMPACT(i, t, big=True):
    J(f'impact("#si{i}", {t:.3f}, {1 if big else 0});')
    sfx(t, "impact-bass-1", 0.5 if big else 0.32)
    if big: sfx(t + 0.02, "thud", 0.3)

def chip_style(c):
    u = c.upper()
    if re.match(r"^\d+ (NOV|OKT)", u): return "date"
    if u.startswith("-") or any(k in u for k in ("DIDAKWA", "DITOLAK", "LETAK", "TIADA", "BELUM", "NO SELL", "PERLU LESEN", "RECKLESS", "PERANG")): return "red"
    if u.startswith("+") or any(k in u for k in ("DILANTIK", "CEO INTERIM", "$5", "PENGERUSI")): return "green"
    if "?" in u or "DILAPOR" in u or "DIKAITKAN" in u: return "orange"
    return "plain"

def fmt_num_js():
    return """function fmtNum(v, dec, pre, suf){ const s = v.toLocaleString('en-US', {minimumFractionDigits: dec, maximumFractionDigits: dec}); return pre + s + suf; }"""

def watak(i, l, o, s0, s1):
    img = o["img"]; side = o.get("side", "R")
    hpx = 820
    pos = "right:150px" if side == "R" else "left:150px"
    name = ""
    if o.get("name"):
        nside = "right:640px" if side == "R" else "left:640px"
        name = f'<div class="namecard" id="nc{i}" style="{nside}"><div class="nm">{esc(o["name"])}</div><div class="rl">{esc(o.get("role") or "")}</div></div>'
    tag = ""
    if o.get("tag"):
        tside = "right:600px" if side == "R" else "left:600px"
        tag = f'<div class="stamp st-{o.get("tagc","red")}" id="tg{i}" style="{tside};top:{170 if not o.get("name") else 150}px">{esc(o["tag"])}</div>'
    quote = f'<div class="quote" id="qt{i}" style="{"right:620px" if side=="R" else "left:620px"}">{esc(o["quote"])}</div>' if o.get("quote") else ""
    extra = ""
    if o.get("shield"): extra = f'<div class="shield" id="sh{i}" style="{pos.replace("150px","40px")}"></div>'
    if o.get("red"): extra = f'<div class="redglow" style="{pos.replace("150px","20px")}"></div>'
    html_ = f'''<div class="shade"></div>{extra}<img class="who" id="im{i}" src="assets/images/{img}.png" style="{pos};height:{hpx}px;bottom:185px" alt="">{name}{tag}{quote}'''
    st = R(s0)
    if o.get("anim") == "walk":
        J(f'tl.fromTo("#im{i}", {{x: {420 if side=="R" else -420}, opacity: 0}}, {{x: 0, opacity: 1, duration: 1.1, ease: "power2.out", immediateRender: false}}, {word_t(l, "dia", st + 0.8) - 0.2});')
    elif o.get("anim") == "late":
        J(f'tl.fromTo("#im{i}", {{y: 60, opacity: 0}}, {{y: 0, opacity: 1, duration: 0.6, ease: "power3.out", immediateRender: false}}, {frac_t(l, 0.55)});')
    else:
        J(f'tl.fromTo("#im{i}", {{y: 50, opacity: 0, scale: 0.97}}, {{y: 0, opacity: 1, scale: 1, duration: 0.55, ease: "power3.out", immediateRender: false}}, {st + 0.12});')
    J(f'tl.to("#im{i}", {{scale: 1.012, duration: 1.6, ease: "sine.inOut", yoyo: true, repeat: {max(1, int((s1 - s0) / 1.6) - 1)}}}, {st + 0.7});')
    if name:
        J(f'tl.fromTo("#nc{i}", {{x: {-40 if side=="R" else 40}, opacity: 0}}, {{x: 0, opacity: 1, duration: 0.45, ease: "power3.out", immediateRender: false}}, {st + 0.45});'); KIN(f"#nc{i} .nm", st + 0.5, "scramble")
    if tag:
        tt = word_t(l, "didakwa", None) if "DIDAKWA" in o["tag"] else st + 0.9
        tt = min(tt, R(s1) - 1.2)
        J(f'tl.fromTo("#tg{i}", {{scale: 2.2, opacity: 0, rotation: -14}}, {{scale: 1, opacity: 1, rotation: -8, duration: 0.22, ease: "power4.in", immediateRender: false}}, {tt});'); IMPACT(i, tt + 0.2, False)
    if quote:
        J(f'tl.fromTo("#qt{i}", {{y: 20, opacity: 0}}, {{y: 0, opacity: 1, duration: 0.5, ease: "power3.out", immediateRender: false}}, {frac_t(l, 0.15)});')
    if o.get("shield"):
        J(f'tl.fromTo("#sh{i}", {{scale: 0.3, opacity: 0}}, {{scale: 1, opacity: 1, duration: 0.6, ease: "back.out(1.8)", immediateRender: false}}, {frac_t(l, 0.5)});'); sfx(frac_t(l, 0.5), "sparkle", 0.2)
    return html_

def words_html(text, hl=(), hlc=GN, cls="tw"):
    out = []
    for k, w in enumerate(text.split()):
        c = " hl" if w in hl else ""
        out.append(f'<span class="{cls}{c}" data-k="{k}" style="--hl:{hlc}">{esc(w)}</span>')
    return " ".join(out)

def slide(i, l, o, s0, s1):
    st, en = R(s0), R(s1); sub = o["typ"]; h = '<div class="bgfull"></div>'
    words = l["words"]; wt = [R(w["start"]) for w in words]
    if sub == "cross":
        h += '<div class="center row">' + "".join(f'<div class="xw" id="x{i}_{k}">{esc(w)}<div class="xline" id="xl{i}_{k}"></div></div>' for k, w in enumerate(o["words"])) + "</div>"
        for k, w in enumerate(o["words"]):
            t = word_t(l, w.lower(), frac_t(l, 0.2 + 0.5 * k))
            J(f'tl.fromTo("#x{i}_{k}", {{y: 40, opacity: 0}}, {{y: 0, opacity: 1, duration: 0.35, ease: "back.out(2)", immediateRender: false}}, {t - 0.45});'); KIN(f"#x{i}_{k}", t - 0.45, "rise", False)
            J(f'tl.fromTo("#xl{i}_{k}", {{scaleX: 0}}, {{scaleX: 1, duration: 0.25, ease: "power3.out", immediateRender: false}}, {t + 0.25});'); sfx(t + 0.25, "whoosh-short", 0.22); IMPACT(i, t + 0.45, False)
    elif sub == "cards":
        h += '<div class="center row cards">' + "".join(f'<div class="fcard" id="c{i}_{k}"><div class="ic">{esc(ic)}</div><div class="lb">{esc(tx)}</div></div>' for k, (ic, tx) in enumerate(o["items"])) + "</div>"
        keys = ["cinta", "rahsia", "perisik", "presiden"]
        for k in range(len(o["items"])):
            t = word_t(l, keys[k], frac_t(l, 0.15 + 0.22 * k)) - 0.15
            J(f'tl.fromTo("#c{i}_{k}", {{rotationY: 90, opacity: 0, y: 80}}, {{rotationY: 0, opacity: 1, y: 0, duration: 0.5, ease: "back.out(1.6)", immediateRender: false}}, {t});'); sfx(t, "whoosh-short", 0.2); sfx(t + 0.2, "pop", 0.28)
    elif sub == "title":
        h += f'<div class="center col"><div class="kick" id="k{i}">{esc(o["kicker"])}</div><div class="ttl" id="t{i}">{esc(o["title"])}</div><div class="ttl g" id="h{i}">{esc(o["hl"])}</div><div class="brand" id="b{i}">YUSUF AIMAN · Technology, Made Understandable.</div></div>'
        J(f'tl.fromTo("#k{i}", {{y: -30, opacity: 0}}, {{y: 0, opacity: 1, duration: 0.4, immediateRender: false}}, {st + 0.1});')
        J(f'tl.fromTo("#t{i}", {{scale: 1.25, opacity: 0}}, {{scale: 1, opacity: 1, duration: 0.5, ease: "power4.out", immediateRender: false}}, {st + 0.3});'); KIN(f"#t{i}", st + 0.3, "rise", False); KIN(f"#k{i}", st + 0.1, "scramble"); sfx(st + 0.3, "whoosh-cinematic", 0.24)
        J(f'tl.fromTo("#h{i}", {{y: 40, opacity: 0}}, {{y: 0, opacity: 1, duration: 0.45, ease: "back.out(1.8)", immediateRender: false}}, {word_t(l, "sebelas", st + 2) - 0.3});'); KIN(f"#h{i}", word_t(l, "sebelas", st + 2) - 0.3, "slam", False); IMPACT(i, word_t(l, "sebelas", st + 2) - 0.05)
        J(f'tl.fromTo("#b{i}", {{opacity: 0}}, {{opacity: 1, duration: 0.6, immediateRender: false}}, {st + 1.4});')
    elif sub == "race":
        win = o.get("winner")
        h += f'''<div class="race"><div class="lane"><div class="who">{esc(o["left"])}</div><div class="bar"><div class="fill fl" id="rl{i}"></div></div><div class="dot1"></div></div>
        <div class="lane"><div class="who g">{esc(o["right"])}</div><div class="bar"><div class="fill fr" id="rr{i}"></div></div><div class="dots">{"".join('<i></i>' for _ in range(40))}</div></div>
        {f'<div class="racetag" id="rt{i}">{esc(o["tag"])}</div>' if o.get("tag") else ""}</div>'''
        if win:
            J(f'tl.fromTo("#rr{i}", {{scaleX: 0.25}}, {{scaleX: 1, duration: {min(2.2, en - st - 1.4):.2f}, ease: "power2.in", immediateRender: false}}, {st + 0.2});')
            J(f'tl.fromTo("#rl{i}", {{scaleX: 0.05}}, {{scaleX: 0.18, duration: 2.2, ease: "none", immediateRender: false}}, {st + 0.2});')
            J(f'tl.fromTo("#rt{i}", {{y: 30, opacity: 0}}, {{y: 0, opacity: 1, duration: 0.4, ease: "back.out(2)", immediateRender: false}}, {word_t(l, "cara", st + 2)} - 0.2);'); sfx(st + 0.2 + min(2.2, en - st - 1.4), "chime", 0.2)
        else:
            J(f'tl.fromTo("#rl{i}", {{scaleX: 0}}, {{scaleX: 0.05, duration: {en-st:.2f}, ease: "none", immediateRender: false}}, {st});')
            J(f'tl.fromTo("#rr{i}", {{scaleX: 0}}, {{scaleX: 0.25, duration: {en-st:.2f}, ease: "none", immediateRender: false}}, {st});')
            sfx(word_t(l, "seribu", st + 1), "pop", 0.2)
    elif sub == "beats":
        h += '<div class="center row beats">' + "".join(f'<div class="beat" id="bt{i}_{k}"><div class="bw">{esc(o["who"][k])}</div><div class="bv">{esc(w)}</div></div>' for k, w in enumerate(o["words"])) + "</div>"
        keys = ["percaya", "sayang", "legenda"]
        for k in range(3):
            t = word_t(l, keys[k], frac_t(l, 0.1 + 0.3 * k)) - 0.2
            J(f'tl.fromTo("#bt{i}_{k}", {{y: 50, opacity: 0, scale: 0.8, rotationX: -70}}, {{y: 0, opacity: 1, scale: 1, rotationX: 0, duration: 0.45, ease: "back.out(2.2)", immediateRender: false}}, {t});'); sfx(t, "pop", 0.26); KIN(f"#bt{i}_{k} .bv", t + 0.1, "slam", False); IMPACT(i, t + 0.3, False)
    elif sub == "hier":
        rows = o["rows"]; hl = o.get("hl", 1)
        h += '<div class="center col hier">' + "".join(f'<div class="hrow{" on" if k == hl else ""}" id="hr{i}_{k}">{esc(r)}</div>' + (f'<div class="harrow" id="ha{i}_{k}">▼</div>' if k < len(rows) - 1 else "") for k, r in enumerate(rows)) + "</div>"
        for k in range(len(rows)):
            t = st + 0.2 + k * 0.35 if not o.get("fire") else st
            J(f'tl.fromTo("#hr{i}_{k}", {{x: -60, opacity: 0}}, {{x: 0, opacity: 1, duration: 0.35, ease: "power3.out", immediateRender: false}}, {t});'); KIN(f"#hr{i}_{k}", t, "rise", k == 0)
            if k < len(rows) - 1: J(f'tl.fromTo("#ha{i}_{k}", {{opacity: 0}}, {{opacity: 1, duration: 0.2, immediateRender: false}}, {t + 0.2});')
        if o.get("fire"):
            tf = word_t(l, "keluar", frac_t(l, 0.8))
            J(f'tl.to("#hr{i}_2", {{backgroundColor: "#FF4D5E", color: "#fff", x: 30, duration: 0.25}}, {tf - 0.1});')
            J(f'tl.to("#ha{i}_1", {{color: "#FF4D5E", scale: 1.4, duration: 0.25}}, {tf - 0.1});'); sfx(tf, "error", 0.2)
        else: sfx(word_t(l, "lembaga", st + 1.5), "ping", 0.18)
    elif sub == "neq":
        h += f'<div class="center row neq"><div class="nl" id="nl{i}">{esc(o["left"])}</div><div class="ne" id="ne{i}">≠</div><div class="nr" id="nr{i}">{esc(o["right"])}</div></div><div class="scalesm">⚖</div>'
        J(f'tl.fromTo("#nl{i}", {{x: -80, opacity: 0}}, {{x: 0, opacity: 1, duration: 0.4, ease: "power3.out", immediateRender: false}}, {word_t(l, "dakwaan", st + 0.6) - 0.2});'); KIN(f"#nl{i}", word_t(l, "dakwaan", st + 0.6) - 0.2, "wave")
        J(f'tl.fromTo("#ne{i}", {{scale: 0, opacity: 0}}, {{scale: 1, opacity: 1, duration: 0.35, ease: "back.out(2.5)", immediateRender: false}}, {word_t(l, "belum", st + 1.4) - 0.2});'); sfx(word_t(l, "belum", st + 1.4) - 0.2, "pop", 0.2)
        J(f'tl.fromTo("#nr{i}", {{x: 80, opacity: 0}}, {{x: 0, opacity: 1, duration: 0.4, ease: "power3.out", immediateRender: false}}, {word_t(l, "dibuktikan", st + 1.8) - 0.2});'); KIN(f"#nr{i}", word_t(l, "dibuktikan", st + 1.8) - 0.2, "slam", False); IMPACT(i, word_t(l, "dibuktikan", st + 1.8) + 0.1, False)
    elif sub == "def":
        h += f'''<div class="def"><div class="dicon" id="di{i}">{esc(o.get("icon",""))}</div><div class="dterm" id="dt{i}">{esc(o["term"])}</div>
        {f'<div class="dsince" id="ds{i}">{esc(o["since"])}</div>' if o.get("since") else ""}<div class="dbody" id="db{i}">{words_html(o["body"], cls="dw")}</div></div>'''
        J(f'tl.fromTo("#di{i}", {{scale: 0, rotation: -30}}, {{scale: 1, rotation: 0, duration: 0.45, ease: "back.out(2)", immediateRender: false}}, {st + 0.15});')
        J(f'tl.fromTo("#dt{i}", {{y: 40, opacity: 0}}, {{y: 0, opacity: 1, duration: 0.45, ease: "power3.out", immediateRender: false}}, {st + 0.3});'); KIN(f"#dt{i}", st + 0.3, "scramble")
        if o.get("since"): J(f'tl.fromTo("#ds{i}", {{opacity: 0, x: -30}}, {{opacity: 1, x: 0, duration: 0.4, immediateRender: false}}, {word_t(l, "2022", st + 0.8) - 0.1});');
        J(f'tl.fromTo("#db{i} .dw", {{opacity: 0.12}}, {{opacity: 1, duration: 0.2, stagger: {max(0.05, (R(l["speech_end"]) - st - 1.2) / max(1, len(o["body"].split()))):.3f}, immediateRender: false}}, {st + 0.9});')
    elif sub == "chain":
        h += '<div class="center row chain">' + "".join(f'<div class="ch" id="ch{i}_{k}">{esc(x)}</div>' + (f'<div class="eq" id="eq{i}_{k}">→</div>' if k < len(o["items"]) - 1 else "") for k, x in enumerate(o["items"])) + "</div>"
        for k, key in enumerate(["saham", "nilai", "duit"]):
            t = word_t(l, key, frac_t(l, 0.2 + 0.3 * k)) - 0.2
            J(f'tl.fromTo("#ch{i}_{k}", {{y: -40, opacity: 0, scale: 1.5}}, {{y: 0, opacity: 1, scale: 1, duration: 0.35, ease: "back.out(2)", immediateRender: false}}, {t});'); sfx(t, "pop", 0.26); KIN(f"#ch{i}_{k}", t, "wave", False)
            if k: J(f'tl.fromTo("#eq{i}_{k-1}", {{opacity: 0, x: -20}}, {{opacity: 1, x: 0, duration: 0.25, immediateRender: false}}, {t - 0.15});')
    elif sub == "big":
        h += f'<div class="center col"><div class="bigv" id="bv{i}" style="color:{o.get("color", RD)}">{esc(o["value"])}</div><div class="bigs" id="bs{i}">{esc(o["sub"])}</div>{f"<div class=src2>Sumber: {esc(o["note"])}</div>" if o.get("note") else ""}</div>'
        t = frac_t(l, 0.35) if "855" in o["value"] else st + 0.4
        J(f'tl.fromTo("#bv{i}", {{scale: 2.4, opacity: 0}}, {{scale: 1, opacity: 1, duration: 0.3, ease: "power4.in", immediateRender: false}}, {t});'); sfx(t - 0.9, "riser", 0.3, 1.0)
        KIN(f"#bv{i}", t - 0.05, "slam"); IMPACT(i, t + 0.3); J(f'tl.fromTo("#bs{i}", {{scaleX: 1.5, opacity: 0}}, {{scaleX: 1, opacity: 1, duration: 0.8, ease: "expo.out", immediateRender: false}}, {t + 0.5});')
        J(f'tl.fromTo("#bs{i}", {{y: 20, opacity: 0}}, {{y: 0, opacity: 1, duration: 0.4, immediateRender: false}}, {t + 0.5});')
        if "855" in o["value"]: J(f'tl.to("#bv{i}", {{opacity: 0.25, filter: "blur(6px)", y: 30, duration: 1.2, ease: "power2.in"}}, {R(l["speech_end"]) + 0.1});')
    elif sub == "type":
        h += f'<div class="typebox"><div class="tq">“</div><div class="ttext" id="tx{i}">{words_html(o["text"], o.get("hl", []), o.get("hlc", GN))}</div>{f"<div class=tsrc>{esc(o["src"])}</div>" if o.get("src") else ""}</div>'
        n = len(o["text"].split()); dur = max(0.6, R(l["speech_end"]) - R(l["speech_start"]) - 0.2)
        J(f'tl.fromTo("#tx{i} .tw", {{opacity: 0, y: 12}}, {{opacity: 1, y: 0, duration: 0.18, stagger: {dur / n:.3f}, immediateRender: false}}, {R(l["speech_start"])});')
        sfx(R(l["speech_start"]), "typing", 0.12, min(dur, 3.0))
        for w in o.get("hl", []):
            tt = word_t(l, re.sub(r"[^\w]", "", w.lower())[:6], R(l["speech_end"]) - 0.6)
            J(f'tl.fromTo("#tx{i} .tw.hl", {{"--sw": "0%"}}, {{"--sw": "100%", duration: 0.35, ease: "power2.out", immediateRender: false}}, {tt + 0.1});'); sfx(tt + 0.1, "ping", 0.16)
            break
    elif sub == "blank":
        h += f'<div class="typebox"><div class="ttext"><span class="tw">{esc(o["title"])}</span> <span class="cursor" id="cu{i}"></span></div><div class="emptyl"></div><div class="emptyl s"></div></div>'
        J(f'tl.to("#cu{i}", {{opacity: 0, duration: 0.01, repeat: {int((en-st)/0.5)}, yoyo: true, repeatDelay: 0.49}}, {st});'); sfx(word_t(l, "langsung", st + 1), "error", 0.16)
    elif sub == "stamp":
        fl = f'<div class="folder" id="fo{i}"><div class="ftab"></div><div class="fname">{esc(o["file"])}</div></div>' if o.get("file") else ""
        h += f'<div class="center col">{fl}<div class="bigstamp" id="sp{i}" style="--c:{o.get("color", RD)}">{esc(o["text"])}</div><div class="bigs" id="ss{i}">{esc(o.get("sub",""))}</div></div>'
        t = st + 0.55 if not o.get("file") else st + 0.9
        if o.get("file"): J(f'tl.fromTo("#fo{i}", {{y: 60, opacity: 0}}, {{y: 0, opacity: 1, duration: 0.45, ease: "power3.out", immediateRender: false}}, {st + 0.1});')
        J(f'tl.fromTo("#sp{i}", {{scale: 2.6, opacity: 0, rotation: -18}}, {{scale: 1, opacity: 1, rotation: -6, duration: 0.2, ease: "power4.in", immediateRender: false}}, {t});'); IMPACT(i, t + 0.19); KIN(f"#sp{i}", t, "slam", False)
        J(f'tl.fromTo("#ss{i}", {{opacity: 0}}, {{opacity: 1, duration: 0.4, immediateRender: false}}, {t + 0.5});')
        if o.get("shake"): J(f'tl.to("#sp{i}", {{x: 10, duration: 0.04, yoyo: true, repeat: 7}}, {t + 0.22});')
    elif sub == "ad":
        h += f'<div class="adboard" id="ad{i}"><div class="adk">{esc(o["title"])}</div><div class="adr">{esc(o["role"])}</div><div class="adc">{esc(o["company"])}</div><div class="adl">Mohon segera · dalam atau luar syarikat</div></div>'
        J(f'tl.fromTo("#ad{i}", {{y: -500, rotation: 6}}, {{y: 0, rotation: -2, duration: 0.7, ease: "bounce.out", immediateRender: false}}, {st + 0.2});'); sfx(st + 0.75, "thud", 0.3)
    elif sub == "seals":
        h += f'<div class="center row seals"><div class="seal" id="sl{i}">{esc(o["left"])}</div><div class="plus">+</div><div class="seal" id="sr{i}">{esc(o["right"])}</div></div><div class="bigs low" id="su{i}">{esc(o["sub"])}</div>'
        J(f'tl.fromTo("#sl{i}", {{x: -500, rotation: -90, opacity: 0}}, {{x: 0, rotation: 0, opacity: 1, duration: 0.6, ease: "power3.out", immediateRender: false}}, {st + 0.2});')
        J(f'tl.fromTo("#sr{i}", {{x: 500, rotation: 90, opacity: 0}}, {{x: 0, rotation: 0, opacity: 1, duration: 0.6, ease: "power3.out", immediateRender: false}}, {word_t(l, "perdagangan", st + 1.4) - 0.3});'); IMPACT(i, word_t(l, "perdagangan", st + 1.4) + 0.3); sfx(st + 0.2, "whoosh", 0.25)
        J(f'tl.fromTo("#su{i}", {{opacity: 0}}, {{opacity: 1, duration: 0.4, immediateRender: false}}, {word_t(l, "megaspeed", st + 3) - 0.2});')
    elif sub == "sig":
        h += f'<div class="sigpaper"><div class="lines">{"".join("<i></i>" for _ in range(9))}</div><div class="signame" id="sg{i}">{esc(o["name"])}</div><div class="sigline"></div></div>'
        t = word_t(l, "elon", frac_t(l, 0.5)) - 0.3
        J(f'tl.fromTo("#sg{i}", {{clipPath: "inset(0 100% 0 0)"}}, {{clipPath: "inset(0 0% 0 0)", duration: 0.7, ease: "power1.inOut", immediateRender: false}}, {t});'); sfx(t + 0.6, "ping", 0.2)
        J(f'tl.fromTo("#sg{i}", {{color: "#F5F7FA"}}, {{color: "#5cff8a", duration: 0.3, immediateRender: false}}, {t + 0.8});')
    elif sub == "cal":
        lit = o.get("lit", 1)
        h += '<div class="cal">' + "".join(f'<div class="day" id="d{i}_{k}"><b>{k+1}</b><span>HARI</span></div>' for k in range(11)) + "</div>"
        if lit == 1:
            J(f'tl.fromTo("#d{i}_0", {{backgroundColor: "#13294f"}}, {{backgroundColor: "#76B900", duration: 0.3, immediateRender: false}}, {st + 0.4});')
            for k in range(11): J(f'tl.fromTo("#d{i}_{k}", {{y: 30, opacity: 0}}, {{y: 0, opacity: 1, duration: 0.25, ease: "back.out(2)", immediateRender: false}}, {st + 0.1 + k * 0.08});')
            sfx(st + 0.4, "pop", 0.18)
        else:
            for k in range(11):
                t = st + 0.2 + k * min(0.22, (en - st - 1.2) / 11)
                J(f'tl.fromTo("#d{i}_{k}", {{backgroundColor: "#13294f"}}, {{backgroundColor: "{"#76B900" if not o.get("off") else "#13294f"}", duration: 0.15, immediateRender: false}}, {t});')
                if o.get("off"): J(f'tl.fromTo("#d{i}_{k}", {{opacity: 1}}, {{opacity: 0.25, duration: 0.15, immediateRender: false}}, {t});')
                sfx(t, "tick", 0.14)
            if not o.get("off"): J(f'tl.to("#d{i}_10", {{scale: 1.18, boxShadow: "0 0 60px #5cff8a", duration: 0.3, ease: "back.out(3)"}}, {st + 0.4 + 11 * min(0.22, (en - st - 1.2) / 11)});'); sfx(st + 0.5 + 11 * min(0.22, (en - st - 1.2) / 11), "chime", 0.2)
    elif sub == "vs":
        h += f'<div class="center row vs"><div class="vst" id="vl{i}" style="--c:{o["lc"]}">{esc(o["left"])}</div><div class="vsm">VS</div><div class="vst" id="vr{i}" style="--c:{o["rc"]}">{esc(o["right"])}</div></div>'
        J(f'tl.fromTo("#vl{i}", {{scale: 2, opacity: 0, rotation: -12}}, {{scale: 1, opacity: 1, rotation: -6, duration: 0.2, ease: "power4.in", immediateRender: false}}, {word_t(l, "tak", st + 1) - 0.1});'); IMPACT(i, word_t(l, "tak", st + 1) + 0.1, False); KIN(f"#vl{i}", word_t(l, "tak", st + 1) - 0.1, "slam", False)
        J(f'tl.fromTo("#vr{i}", {{scale: 2, opacity: 0, rotation: 12}}, {{scale: 1, opacity: 1, rotation: 5, duration: 0.2, ease: "power4.in", immediateRender: false}}, {word_t(l, "ya", frac_t(l, 0.75)) - 0.1});'); IMPACT(i, word_t(l, "ya", frac_t(l, 0.75)) + 0.1); KIN(f"#vr{i}", word_t(l, "ya", frac_t(l, 0.75)) - 0.1, "slam", False)
    elif sub == "swap":
        h += f'<div class="center col"><div class="nmbig">{esc(o["name"])}</div><div class="swap"><div class="sa" id="sa{i}">{esc(o["a"])}</div><div class="sb" id="sb{i}">{esc(o["b"])}</div></div></div>'
        t = word_t(l, "balik", frac_t(l, 0.7)) - 0.2
        J(f'tl.to("#sa{i}", {{rotationX: 90, opacity: 0, duration: 0.3, ease: "power2.in"}}, {t});')
        J(f'tl.fromTo("#sb{i}", {{rotationX: -90, opacity: 0}}, {{rotationX: 0, opacity: 1, duration: 0.35, ease: "back.out(2)", immediateRender: false}}, {t + 0.3});'); KIN(f"#sb{i}", t + 0.3, "slam", False); IMPACT(i, t + 0.5)
    elif sub == "debate":
        h += f'<div class="center row debate"><div class="dbx" id="dl{i}"><div class="dq">“</div>{esc(o["left"])}</div><div class="scl">⚖</div><div class="dbx r" id="dr{i}"><div class="dq">“</div>{esc(o["right"])}</div></div>'
        J(f'tl.fromTo("#dl{i}", {{x: -80, opacity: 0}}, {{x: 0, opacity: 1, duration: 0.45, ease: "power3.out", immediateRender: false}}, {st + 0.2});'); sfx(st + 0.2, "pop", 0.16)
        t2 = word_t(l, "perlu", frac_t(l, 0.55)) - 0.5
        J(f'tl.fromTo("#dr{i}", {{x: 80, opacity: 0}}, {{x: 0, opacity: 1, duration: 0.45, ease: "power3.out", immediateRender: false}}, {t2});'); sfx(t2, "pop", 0.16)
    elif sub == "search":
        h += f'<div class="search"><div class="sbar"><span class="mg">🔍</span><span class="q" id="q{i}">{esc(o["query"])}</span></div><div class="sres" id="sr{i}"><div class="r1">✔ Rekod waranti dijumpai</div><div class="r2">Pembuat: <b>Gigabyte</b> · Taiwan</div></div></div>'
        J(f'tl.fromTo("#q{i}", {{clipPath: "inset(0 100% 0 0)"}}, {{clipPath: "inset(0 0% 0 0)", duration: 1.0, ease: "steps(13)", immediateRender: false}}, {st + 0.5});'); sfx(st + 0.5, "typing", 0.14, 1.0)
        J(f'tl.fromTo("#sr{i}", {{y: 30, opacity: 0}}, {{y: 0, opacity: 1, duration: 0.4, ease: "power3.out", immediateRender: false}}, {frac_t(l, 0.62)});'); sfx(frac_t(l, 0.62), "ping", 0.2)
    elif sub == "twocol":
        h += f'<div class="center row twocol"><div class="tc ok" id="tl{i}"><h3>YANG KITA TAHU</h3>{"".join(f"<p>✔ {esc(x)}</p>" for x in o["left"])}</div><div class="tc q" id="tr{i}"><h3>BELUM TERJAWAB</h3>{"".join(f"<p>? {esc(x)}</p>" for x in o["right"])}</div></div>'
        J(f'tl.fromTo("#tl{i}", {{y: 50, opacity: 0}}, {{y: 0, opacity: 1, duration: 0.45, ease: "power3.out", immediateRender: false}}, {word_t(l, "tahu", st + 1) - 0.4});'); sfx(word_t(l, "tahu", st + 1) - 0.4, "pop", 0.16)
        J(f'tl.fromTo("#tr{i}", {{y: 50, opacity: 0}}, {{y: 0, opacity: 1, duration: 0.45, ease: "power3.out", immediateRender: false}}, {word_t(l, "siapa", frac_t(l, 0.6)) - 0.2});'); sfx(word_t(l, "siapa", frac_t(l, 0.6)) - 0.2, "pop", 0.16)
    elif sub == "labels":
        h += '<div class="center row">' + "".join(f'<div class="bigstamp sm" id="lb{i}_{k}" style="--c:{[OR, RD][k]}">{esc(x)}</div>' for k, x in enumerate(o["items"])) + "</div>"
        for k, key in enumerate(["dilapor", "didakwa"]):
            t = word_t(l, key, frac_t(l, 0.4 + 0.25 * k)) - 0.15
            J(f'tl.fromTo("#lb{i}_{k}", {{scale: 2, opacity: 0}}, {{scale: 1, opacity: 1, duration: 0.2, ease: "power4.in", immediateRender: false}}, {t});'); KIN(f"#lb{i}_{k}", t, "slam", False); IMPACT(i, t + 0.2, k == 1)
    elif sub == "timeline":
        pts = o["pts"]; upto = o.get("upto", 0)
        h += '<div class="tline"><div class="tbar"><div class="tprog" id="tp' + str(i) + '"></div></div>' + "".join(f'<div class="tp{" q" if p[0]=="?" else ""}" id="tp{i}_{k}" style="left:{8 + k * (84 / max(1, len(pts) - 1)):.1f}%"><div class="tdot"></div><div class="tdate">{esc(p[0])}</div><div class="tlab">{esc(p[1])}</div></div>' for k, p in enumerate(pts)) + "</div>"
        if upto == 0:
            for k in range(len(pts)): J(f'tl.fromTo("#tp{i}_{k}", {{y: 30, opacity: 0}}, {{y: 0, opacity: 1, duration: 0.3, ease: "back.out(2)", immediateRender: false}}, {st + 0.3 + k * 0.25});'); sfx(st + 0.3, "whoosh-short", 0.14)
        else:
            keys = ["laporan", "jensen", "letak", "kerajaan", "washington"]
            for k in range(len(pts)):
                t = word_t(l, keys[k], frac_t(l, k / len(pts))) - 0.15 if upto == 4 or (upto == 5 and k == 4) else st + 0.05
                J(f'tl.fromTo("#tp{i}_{k}", {{opacity: {0 if k == 4 else 0.35}}}, {{opacity: 1, duration: 0.25, immediateRender: false}}, {t});')
                J(f'tl.to("#tp{i}_{k} .tdot", {{scale: 1.5, backgroundColor: "{OR if k == 4 else GN}", duration: 0.25, ease: "back.out(3)"}}, {t});')
                if upto == 4 or k == 4: sfx(t, "pop", 0.16)
            J(f'tl.fromTo("#tp{i}", {{scaleX: {0 if upto == 4 else 0.75}}}, {{scaleX: {0.75 if upto == 4 else 1}, duration: {max(0.5, R(l["speech_end"]) - st - 0.6):.2f}, ease: "none", immediateRender: false}}, {st + 0.3});')
    elif sub == "icons":
        h += '<div class="center row beats">' + "".join(f'<div class="beat" id="ic{i}_{k}"><div class="bi">{esc(ic)}</div><div class="bv sm">{esc(tx)}</div></div>' for k, (ic, tx) in enumerate(o["items"])) + "</div>"
        for k, key in enumerate(["pelaburan", "kerja", "harga"]):
            t = word_t(l, key, frac_t(l, 0.2 + 0.25 * k)) - 0.2
            J(f'tl.fromTo("#ic{i}_{k}", {{y: 60, opacity: 0}}, {{y: 0, opacity: 1, duration: 0.4, ease: "back.out(2)", immediateRender: false}}, {t});'); sfx(t, "pop", 0.18)
    elif sub == "list3":
        items = o["items"]; fill = o["fill"]
        h += '<div class="list3"><div class="l3t">3 PENGAJARAN</div>' + "".join(f'<div class="l3" id="l3{i}_{k}"><div class="n{" on" if k < fill else ""}">{k+1}</div><div class="tx">{esc(items[k])}</div></div>' for k in range(3)) + "</div>"
        if fill == 0:
            for k in range(3): J(f'tl.fromTo("#l3{i}_{k}", {{x: -60, opacity: 0}}, {{x: 0, opacity: 1, duration: 0.35, ease: "power3.out", immediateRender: false}}, {st + 0.4 + k * 0.25});'); sfx(st + 0.4, "whoosh-short", 0.14)
        else:
            k = fill - 1
            J(f'tl.fromTo("#l3{i}_{k} .tx", {{x: 40, opacity: 0}}, {{x: 0, opacity: 1, duration: 0.45, ease: "power3.out", immediateRender: false}}, {st + 0.5});')
            J(f'tl.fromTo("#l3{i}_{k} .n", {{scale: 0.6}}, {{scale: 1, duration: 0.4, ease: "back.out(3)", immediateRender: false}}, {st + 0.3});'); sfx(st + 0.3, "pop", 0.2)
            for kk in range(3):
                if kk != k: h = h.replace(f'id="l3{i}_{kk}"', f'id="l3{i}_{kk}" style="opacity:0.45"')
    elif sub == "subscribe":
        h += '<div class="center col"><div class="subbtn" id="sb' + str(i) + '">SUBSCRIBE</div><div class="bell" id="bl' + str(i) + '">🔔</div><div class="bigs">Setiap <b>Sabtu malam</b> · cerita tech dunia dalam bahasa kita</div></div>'
        t = word_t(l, "subscribe", frac_t(l, 0.4))
        J(f'tl.fromTo("#sb{i}", {{scale: 0.6, opacity: 0}}, {{scale: 1, opacity: 1, duration: 0.4, ease: "back.out(2)", immediateRender: false}}, {st + 0.2});')
        J(f'tl.to("#sb{i}", {{scale: 0.92, backgroundColor: "#3a3f4b", duration: 0.12, yoyo: true, repeat: 1}}, {t});'); sfx(t, "click", 0.3)
        J(f'tl.to("#sb{i}", {{backgroundColor: "#3a3f4b", duration: 0.01}}, {t + 0.3});')
        J(f'tl.to("#bl{i}", {{rotation: 18, duration: 0.08, yoyo: true, repeat: 7, ease: "sine.inOut"}}, {t + 0.4});'); sfx(t + 0.4, "ring", 0.16, 0.8)
    elif sub == "next":
        h += f'<div class="center col"><div class="kick">{esc(o["title"])}</div><div class="nextcard" id="nx{i}"><div class="lock">🔓</div><div>{esc(o["text"])}</div></div><div class="bigs">Jumpa nanti 👋</div></div>'
        J(f'tl.fromTo("#nx{i}", {{y: 60, opacity: 0, rotationX: 40}}, {{y: 0, opacity: 1, rotationX: 0, duration: 0.6, ease: "power3.out", immediateRender: false}}, {st + 0.4});'); sfx(st + 0.4, "glitch-1", 0.18, 0.4)
    return h

def graf(i, l, o, s0, s1):
    st, en = R(s0), R(s1); sub = o["typ"]; h = '<div class="bgfull grid"></div>'
    if sub == "line":
        down = o["trend"] == "down"; col = RD if down else GN
        pts = [(0, 120), (120, 140), (220, 100), (330, 170), (430, 150), (560, 260), (660, 230), (800, 380), (1000, 470)] if down else [(0, 440), (150, 420), (300, 450), (450, 400), (560, 410), (640, 380), (700, 160), (850, 120), (1000, 90)]
        d = "M" + " L".join(f"{x},{y}" for x, y in pts)
        h += f'''<div class="chart"><div class="clabel">{esc(o["label"])}</div>
        <svg viewBox="-20 0 1060 520" width="1300" height="640"><defs><linearGradient id="gf{i}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="{col}" stop-opacity="0.35"/><stop offset="1" stop-color="{col}" stop-opacity="0"/></linearGradient></defs>
        {''.join(f'<line x1="0" x2="1000" y1="{y}" y2="{y}" stroke="#1d3563" stroke-width="2"/>' for y in (100, 200, 300, 400, 500))}
        <path id="ga{i}" d="{d} L1000,520 L0,520 Z" fill="url(#gf{i})" opacity="0"/><path id="gp{i}" d="{d}" fill="none" stroke="{col}" stroke-width="12" stroke-linejoin="round" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>
        <circle id="gd{i}" cx="{pts[-1][0]}" cy="{pts[-1][1]}" r="16" fill="{col}" opacity="0"/></svg>
        <div class="cval" id="gv{i}" style="color:{col};{'top:420px' if down else 'top:60px'}">{esc(o["value"])}</div>{f'<div class="src2 abs">Sumber: {esc(o["note"])}</div>' if o.get("note") else ""}</div>'''
        dd = min(2.2, max(1.0, en - st - 1.5))
        J(f'tl.fromTo("#gp{i}", {{strokeDashoffset: 1}}, {{strokeDashoffset: 0, duration: {dd:.2f}, ease: "power2.inOut", immediateRender: false}}, {st + 0.25});'); sfx(st + 0.25, "whoosh", 0.14)
        J(f'tl.fromTo("#ga{i}", {{opacity: 0}}, {{opacity: 1, duration: 0.6, immediateRender: false}}, {st + 0.25 + dd * 0.6});')
        J(f'tl.fromTo("#gd{i}", {{opacity: 0, scale: 0}}, {{opacity: 1, scale: 1, duration: 0.3, ease: "back.out(3)", transformOrigin: "50% 50%", immediateRender: false}}, {st + 0.25 + dd});')
        J(f'tl.fromTo("#gv{i}", {{scale: 1.8, opacity: 0}}, {{scale: 1, opacity: 1, duration: 0.25, ease: "power4.in", immediateRender: false}}, {st + 0.3 + dd});'); sfx(st + 0.5 + dd, "chime", 0.3) if not down else None; IMPACT(i, st + 0.5 + dd, down); KIN(f"#gv{i}", st + 0.3 + dd, "slam", False)
        if down: sfx(st + 0.3 + dd * 0.5, "glitch-1", 0.14, 0.4)
    elif sub == "counter":
        to = o["to"]; dec = o.get("decimals", 0)
        h += f'<div class="center col"><div class="cnt" id="cn{i}">{esc(o["prefix"])}0{esc(o["suffix"])}</div><div class="bigs" id="cl{i}">{esc(o["label"])}</div>{f"<div class=src2>Sumber: {esc(o["note"])}</div>" if o.get("note") else ""}</div>'
        dd = min(2.0, max(0.8, en - st - 1.6))
        J(f'(function(){{ const o = {{v: 0}}; tl.to(o, {{v: {to}, duration: {dd:.2f}, ease: "power2.out", onUpdate: () => {{ document.getElementById("cn{i}").textContent = fmtNum(o.v, {dec}, {json.dumps(o["prefix"])}, {json.dumps(o["suffix"])}); }}}}, {st + 0.3}); }})();')
        J(f'tl.fromTo("#cn{i}", {{scale: 0.8, opacity: 0}}, {{scale: 1, opacity: 1, duration: 0.35, ease: "back.out(2)", immediateRender: false}}, {st + 0.2});')
        J(f'tl.to("#cn{i}", {{scale: 1.08, duration: 0.15, yoyo: true, repeat: 1}}, {st + 0.3 + dd});')
        J(f'tl.fromTo("#cl{i}", {{y: 20, opacity: 0}}, {{y: 0, opacity: 1, duration: 0.4, immediateRender: false}}, {st + 0.6});')
        for k in range(int(dd / 0.12)): sfx(st + 0.3 + k * 0.12, "tick", 0.08)
        sfx(st + 0.3 + dd, "chime", 0.3); IMPACT(i, st + 0.3 + dd, False)
    elif sub == "ticker":
        up = o["trend"] == "up"; col = GN if up else RD
        tiles = "".join(f'<div class="tk{" big" if k == 0 else ""}" id="tk{i}_{k}"><div class="sym">{"NVDA" if k == 0 else ""}</div><svg viewBox="0 0 100 40"><polyline points="{" ".join(f"{x*10},{20 + ((-1 if up else 1) * (x * 2.2) + ((x * 7 + k * 3) % 5) - 2):.0f}" for x in range(11))}" fill="none" stroke="{col}" stroke-width="3"/></svg><div class="pct" style="color:{col}">{"▲" if up else "▼"}</div></div>' for k in range(12))
        h += f'<div class="tickwall">{tiles}</div>'
        for k in range(12): J(f'tl.fromTo("#tk{i}_{k}", {{opacity: 0, y: 20}}, {{opacity: 1, y: 0, duration: 0.25, immediateRender: false}}, {st + 0.1 + (k % 6) * 0.06 + (k // 6) * 0.1});')
        sfx(st + 0.2, "tick", 0.12); sfx(st + 0.6, "tick", 0.12)
        if up: sfx(word_t(l, "meletup", st + 1), "impact-bass-1", 0.4)
        else: sfx(st + 0.9, "error", 0.14)
    elif sub == "history":
        bars = []
        for k in range(30):
            hgt = 20 + ((k * 37) % 23) * 2 if k != 24 else 330
            neg = k in (18, 19, 21, 22)
            bars.append(f'<div class="hb{" neg" if neg else ""}{" spike" if k == 24 else ""}" id="hb{i}_{k}" style="height:{hgt}px"></div>')
        h += f'<div class="hist"><div class="hl">Pergerakan harian saham (ilustrasi)</div><div class="hbars">{"".join(bars)}</div><div class="spikelab" id="sk{i}">23 NOV · +33%</div></div>'
        J(f'tl.fromTo("#hb{i}_0, " + Array.from({{length: 29}}, (_, k) => "#hb{i}_" + (k + 1)).join(", "), {{scaleY: 0}}, {{scaleY: 1, duration: 0.3, stagger: 0.03, transformOrigin: "50% 100%", immediateRender: false}}, {st + 0.2});')
        J(f'tl.fromTo("#sk{i}", {{y: 20, opacity: 0}}, {{y: 0, opacity: 1, duration: 0.35, ease: "back.out(2)", immediateRender: false}}, {st + 1.3});'); sfx(st + 1.3, "ping", 0.2)
    return h

def studio(i, l, o, s0, s1):
    st = R(s0)
    h = f'<div class="bgfull studio"></div><img class="yus" id="ys{i}" src="assets/images/{o["img"]}.png" alt=""><div class="sq" id="sq{i}">{esc(o.get("text") or "")}</div><div class="brandbug">YUSUF AIMAN</div>'
    J(f'tl.fromTo("#ys{i}", {{y: 40, opacity: 0}}, {{y: 0, opacity: 1, duration: 0.5, ease: "power3.out", immediateRender: false}}, {st + 0.1});')
    J(f'tl.fromTo("#sq{i}", {{x: 60, opacity: 0}}, {{x: 0, opacity: 1, duration: 0.5, ease: "power3.out", immediateRender: false}}, {st + 0.35});'); KIN(f"#sq{i}", st + 0.35, "rise")
    return h

def misc(i, l, o, s0, s1):
    st = R(s0)
    if o["kind"] == "note":
        J(f'tl.fromTo("#nt{i}", {{x: -60, opacity: 0}}, {{x: 0, opacity: 1, duration: 0.45, ease: "power3.out", immediateRender: false}}, {st + 0.5});')
        return f'<div class="note" id="nt{i}">{esc(o["text"])}</div>'
    if o["kind"] == "sign":
        J(f'tl.fromTo("#sn{i}", {{y: -80, opacity: 0}}, {{y: 0, opacity: 1, duration: 0.5, ease: "back.out(1.6)", immediateRender: false}}, {st + 0.6});'); sfx(st + 0.6, "whoosh-short", 0.14)
        return f'<div class="signb" id="sn{i}">{esc(o["text"])}</div>'
    if o["kind"] == "phone":
        J(f'tl.fromTo("#ph{i}", {{y: 300}}, {{y: 0, duration: 0.5, ease: "back.out(1.4)", immediateRender: false}}, {st + 0.3});')
        J(f'tl.to("#ph{i}", {{rotation: 4, duration: 0.06, yoyo: true, repeat: 15}}, {st + 0.8});'); sfx(st + 0.8, "ring", 0.22, 1.6)
        return f'<div class="phone" id="ph{i}"><div class="ptop">Panggilan masuk</div><div class="pname">{esc(o["who"])}</div><div class="pbtn"><i></i><i class="g"></i></div></div>'
    return ""


RUNTIME = r"""
    const GLY = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#%$&@";
    function splitChars(el) {
      if (!el) return [];
      if (el.dataset.split) return Array.from(el.querySelectorAll(".kc"));
      el.dataset.split = "1";
      const walk = (n) => { Array.from(n.childNodes).forEach((c) => {
        if (c.nodeType === 3) {
          const f = document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach((w) => {
            if (!w) return; if (/^\s+$/.test(w)) { f.appendChild(document.createTextNode(" ")); return; }
            const ws = document.createElement("span"); ws.className = "kwd";
            Array.from(w).forEach((ch) => { const s = document.createElement("span"); s.className = "kc"; s.textContent = ch; s.dataset.ch = ch; ws.appendChild(s); });
            f.appendChild(ws);
          });
          c.replaceWith(f);
        } else if (c.nodeType === 1 && !/xline|kc|kwd/.test(c.className)) walk(c);
      }); };
      walk(el); return Array.from(el.querySelectorAll(".kc"));
    }
    function kin(sel, t, style) {
      const el = document.querySelector(sel); const cs = splitChars(el); if (!cs.length) return; const n = cs.length;
      if (style === "slam") {
        tl.fromTo(cs, { opacity: 0, scale: 2.6, y: -50, rotation: (k) => (k % 2 ? 14 : -14) }, { opacity: 1, scale: 1, y: 0, rotation: 0, duration: 0.32, ease: "power4.out", stagger: Math.min(0.035, 0.5 / n), immediateRender: true }, t);
      } else if (style === "wave") {
        tl.fromTo(cs, { opacity: 0, y: 70, scale: 0.4 }, { opacity: 1, y: 0, scale: 1, duration: 0.45, ease: "back.out(2.4)", stagger: { each: Math.min(0.03, 0.45 / n), from: "center" }, immediateRender: true }, t);
      } else if (style === "scramble") {
        const p = { v: 0 }, d = Math.min(0.9, 0.25 + n * 0.035);
        tl.fromTo(p, { v: 0 }, { v: 1, duration: d, ease: "none", immediateRender: false, onUpdate: () => {
          const f = Math.floor(p.v * 60);
          cs.forEach((c, k) => { c.textContent = p.v >= (k + 1) / n || c.dataset.ch === " " ? c.dataset.ch : GLY[(k * 7 + f * 3) % GLY.length]; c.style.color = p.v >= (k + 1) / n ? "" : "#5cff8a"; });
        } }, t);
      } else {
        tl.fromTo(cs, { opacity: 0, yPercent: 90, rotationX: -80 }, { opacity: 1, yPercent: 0, rotationX: 0, duration: 0.5, ease: "back.out(1.8)", stagger: Math.min(0.028, 0.55 / n), immediateRender: true }, t);
      }
    }
    function impact(sceneSel, t, big) {
      const a = big ? 16 : 8;
      tl.to(sceneSel, { keyframes: { x: [a, -a * 0.8, a * 0.6, -a * 0.35, a * 0.15, 0], y: [-a * 0.6, a * 0.5, -a * 0.3, a * 0.15, 0, 0] }, duration: big ? 0.42 : 0.3, ease: "none" }, t);
      tl.fromTo(".shr", { scale: 0.1, opacity: big ? 0.9 : 0.6 }, { scale: big ? 3.2 : 2.2, opacity: 0, duration: big ? 0.7 : 0.5, ease: "expo.out", stagger: 0.08, immediateRender: false }, t);
      if (big) { tl.fromTo("#flash", { opacity: 0 }, { opacity: 0.28, duration: 0.03, immediateRender: false }, t); tl.to("#flash", { opacity: 0, duration: 0.25 }, t + 0.04); }
    }
    function bgmove(i, t, d) {
      tl.fromTo("#ob1_" + i, { x: -160, y: 40, scale: 0.9 }, { x: 220, y: -60, scale: 1.25, duration: d, ease: "sine.inOut", immediateRender: false }, t);
      tl.fromTo("#ob2_" + i, { x: 180, y: -30 }, { x: -200, y: 70, duration: d, ease: "sine.inOut", immediateRender: false }, t);
      tl.fromTo("#gd_" + i, { y: 0 }, { y: 80 * Math.min(1, d / 6), duration: d, ease: "none", immediateRender: false }, t);
      tl.fromTo("#sl_" + i, { yPercent: -110 }, { yPercent: 1250, duration: 1.6, ease: "power1.inOut", immediateRender: false }, t + 0.2);
      for (let k = 0; k < 14; k++) tl.fromTo("#pt" + i + "_" + k, { y: 0, opacity: 0 }, { y: -120 - (k % 5) * 40, opacity: 0.9, duration: d, ease: "none", immediateRender: false }, t);
    }
    function trans(kind, t) {
      if (kind === "bars") {
        tl.fromTo(".wb", { xPercent: -130 }, { xPercent: 130, duration: 0.72, ease: "power3.inOut", stagger: 0.07, immediateRender: false }, t - 0.36 - 0.14);
      } else if (kind === "iris") {
        tl.fromTo(".irc", { scale: 0 }, { scale: 1, duration: 0.3, ease: "power3.in", immediateRender: false }, t - 0.3);
        tl.to(".irc", { scale: 0, duration: 0.38, ease: "power3.out" }, t + 0.02);
      } else if (kind === "glitch") {
        tl.fromTo("#gl", { opacity: 0 }, { opacity: 1, duration: 0.02, immediateRender: false }, t - 0.14);
        for (let k = 0; k < 8; k++) tl.fromTo("#gs" + k, { x: (k % 2 ? 1 : -1) * (300 + k * 90), scaleY: 1 }, { x: (k % 2 ? -1 : 1) * (200 + k * 40), scaleY: 0.4, duration: 0.26, ease: "steps(5)", immediateRender: false }, t - 0.14);
        tl.to("#gl", { opacity: 0, duration: 0.02 }, t + 0.12);
        tl.fromTo("#flash", { opacity: 0 }, { opacity: 0.3, duration: 0.02, immediateRender: false }, t - 0.02); tl.to("#flash", { opacity: 0, duration: 0.18 }, t + 0.01);
      } else {
        tl.fromTo("#flash", { opacity: 0 }, { opacity: 0.45, duration: 0.06, immediateRender: false }, t - 0.06); tl.to("#flash", { opacity: 0, duration: 0.3 }, t);
      }
    }
"""

prev_set = None; fx_html = []; cap_groups = []; TRN = [0]
def BGX(i): return f'<div class="gridl" id="gd_{i}"></div><div class="orb o1" id="ob1_{i}"></div><div class="orb o2" id="ob2_{i}"></div><div class="scanl" id="sl_{i}"></div>' + "".join(f'<i class="pt" id="pt{i}_{k}" style="left:{(k * 197) % 1880 + 20}px;top:{(k * 331) % 980 + 40}px;--s:{4 + (k * 7) % 6}px"></i>' for k in range(14))
for l in LINES:
    sp = S.get(l["id"], {}); i = l["id"]
    s0, s1 = l["scene_start"], l["scene_end"]
    th = sp.get("three"); l["three"] = th
    cur = th["set"] if th else ("ov:" + sp.get("ov", {}).get("kind", "") + str(i))
    inner = ""
    ov = sp.get("ov")
    if ov:
        k = ov["kind"]
        inner = watak(i, l, ov, s0, s1) if k == "watak" else slide(i, l, ov, s0, s1) if k == "slide" else graf(i, l, ov, s0, s1) if k == "graf" else studio(i, l, ov, s0, s1) if k == "studio" else misc(i, l, ov, s0, s1)
    chip = l["chip"] if l["chip"] not in ("—", "", "?") or (l["chip"] == "?" and not ov) else None
    if chip and sp.get("chip", True):
        cs = chip_style(chip)
        inner += f'<div class="kw kw-{cs}" id="kw{i}"><span>{"📅 " if cs == "date" else ""}{esc(chip)}</span></div>'
        tchip = R(s0) + 0.35
        for w in l["words"]:
            ww = re.sub(r"[^\w]", "", w["text"].lower()); cc = re.sub(r"[^\w]", "", chip.lower().split()[0]) if chip.split() else ""
            if cc and ww and (ww.startswith(cc[:4]) or cc.startswith(ww[:4]) and len(ww) >= 4): tchip = R(w["start"]) - 0.1; break
        J(f'tl.fromTo("#kw{i} span", {{y: -30, opacity: 0, scale: 0.85}}, {{y: 0, opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2.2)", immediateRender: false}}, {max(R(s0) + 0.05, tchip)});'); sfx(max(R(s0) + 0.05, tchip), "pop", 0.12)
    first_in_ch = l is LINES[0] or LINES[LINES.index(l) - 1]["chapter"] != l["chapter"]
    tc = R(s0)
    if cur != prev_set and not first_in_ch:
        was3d = prev_set is not None and not str(prev_set).startswith("ov:"); is3d = bool(th)
        TRN[0] += 1
        if was3d != is3d: kind = ["bars", "iris"][TRN[0] % 2]
        elif is3d: kind = ["glitch", "bars", "iris"][TRN[0] % 3]
        else: kind = ["zoom", "bars", "glitch", "zoom", "iris"][TRN[0] % 5]
        J(f'trans("{kind}", {tc:.3f});')
        if kind == "bars": sfx(tc - 0.42, "whoosh-cinematic", 0.42)
        elif kind == "iris": sfx(tc - 0.3, "whoosh", 0.38); sfx(tc + 0.05, "pop", 0.2)
        elif kind == "glitch": sfx(tc - 0.12, "glitch-1", 0.34, 0.45); sfx(tc - 0.1, "whoosh-short", 0.3)
        else: sfx(tc - 0.2, "whoosh-short", 0.36); sfx(tc, "thud", 0.16)
    elif first_in_ch and l is not LINES[0]:
        J(f'trans("bars", {tc:.3f});'); sfx(tc - 0.42, "whoosh-cinematic", 0.3)
    prev_set = cur
    if th:
        inner = f'<div class="v3"></div><div class="leak" id="lk{i}"></div><div class="lsweep" id="lw{i}"></div>' + inner
        J(f'tl.fromTo("#lk{i}", {{x: {-500 if int(i) % 2 else 500}, opacity: 0.0}}, {{x: {400 if int(i) % 2 else -400}, opacity: 0.55, duration: {round(s1 - s0, 3)}, ease: "sine.inOut", immediateRender: false}}, {tc});')
        J(f'tl.fromTo("#lw{i}", {{xPercent: -120}}, {{xPercent: 220, duration: 1.1, ease: "power2.inOut", immediateRender: false}}, {tc + 0.25});')
    if inner:
        sd = round(s1 - s0, 3)
        if 'class="bgfull' in inner:
            inner = inner.replace('<div class="bgfull grid"></div>', '<div class="bgfull grid"></div>' + BGX(i), 1).replace('<div class="bgfull"></div>', '<div class="bgfull"></div>' + BGX(i), 1).replace('<div class="bgfull studio"></div>', '<div class="bgfull studio"></div>' + BGX(i), 1)
            J(f'bgmove("{i}", {tc:.3f}, {sd});')
        J(f'tl.fromTo("#si{i}", {{scale: 1.1, opacity: 0.2}}, {{scale: 1, opacity: 1, duration: 0.55, ease: "expo.out", immediateRender: false}}, {tc});')
        fx_html.append(f'<div id="sc{i}" class="clip scene" data-start="{tc}" data-duration="{sd}" data-track-index="{1 + (int(i) % 2)}"><div class="sin" id="si{i}">{inner}</div></div>')
    # 3D-specific sounds
    if th:
        act = th.get("act")
        if act in ("doorClose",): sfx(R(s0) + th["a"].get("at", 0.6) + 0.4, "thud", 0.4)
        if act == "doorOpen": sfx(R(s0) + 0.5, "whoosh-cinematic", 0.2)
        if act in ("floorsOff", "allDark", "vanish"): sfx(R(s0) + 1.2, "powerdown", 0.25)
        if act == "relight": sfx(R(s0) + 0.6, "sparkle", 0.2)
        if act == "brain": sfx(R(s0) + 0.6, "sparkle", 0.22)
        if act == "points": sfx(R(s0) + 0.4, "whirr", 0.1, 2.0)
        if act == "phones": [sfx(R(s0) + 0.4 + k * 0.35, "notification", 0.12) for k in range(4)]
        if act == "email": sfx(R(s0) + 0.3, "whoosh-short", 0.14)
        if act == "paper": sfx(R(s0) + 0.8, "thud", 0.3)
        if act == "padlock": sfx(R(s0) + 1.2, "click", 0.35)
        if act == "handsUp": sfx(R(s0) + 1.0, "whoosh", 0.14)
        if act == "confetti": sfx(R(s0) + 0.2, "sparkle", 0.22)
        if act == "torch": sfx(R(s0) + 0.3, "click-soft", 0.3)
        if act == "fence": sfx(R(s0) + 0.5, "buzz", 0.18, 0.7)
        if act == "dominos": [sfx(R(s0) + 0.6 + k * 0.16, "tick", 0.12) for k in range(12)]
        if act == "beam": sfx(R(s0) + th["a"].get("at", 0.5), "riser", 0.16, 1.5)
        if act == "angry": sfx(R(s0) + 0.6, "error", 0.16)
        if act == "fdoorClose": sfx(R(s0) + 1.2, "thud", 0.35)
        if act == "stamp" or th["a"].get("stamp") is not None: sfx(R(s0) + (th["a"].get("stamp") or 0.6) + 0.18, "impact-bass-1", 0.3)
        if th["set"] == "map":
            for p in th["a"].get("pins", []): sfx(R(s0) + p[1], "pop", 0.16)
            for ar in th["a"].get("arcs", []): sfx(R(s0) + ar[3], "whoosh", 0.12)
            if "wall" in th["a"] or "fence" in th["a"]: sfx(R(s0) + 0.5, "buzz", 0.16, 0.8)
            if "pawn" in th["a"]: sfx(R(s0) + th["a"]["pawn"][1] + 0.55, "thud", 0.3)

# chapter cards
cards = []
for k in range(a, b + 1):
    c = CH[k]
    if k == 0: continue
    num, title = c["title"].split(": ", 1)
    st = R(c["start"]); d = 2.9
    cards.append(f'<div id="cc{k}" class="clip chcard" data-start="{st}" data-duration="{d}" data-track-index="5"><div class="ccin"><div class="ccn" id="ccn{k}">{esc(num.upper())}</div><div class="cct" id="cct{k}">{esc(title)}</div><div class="ccl" id="ccl{k}"></div></div></div>')
    J(f'tl.fromTo("#ccn{k}", {{y: 30, opacity: 0}}, {{y: 0, opacity: 1, duration: 0.4, ease: "power3.out", immediateRender: false}}, {st + 0.15});')
    J(f'tl.fromTo("#cct{k}", {{y: 30, opacity: 0}}, {{y: 0, opacity: 1, duration: 0.45, ease: "power3.out", immediateRender: false}}, {st + 0.35});'); J(f'kin("#cct{k}", {st + 0.35}, "slam"); kin("#ccn{k}", {st + 0.15}, "scramble");'); sfx(st + 0.15, "typing", 0.16, 0.5)
    J(f'tl.fromTo("#ccl{k}", {{scaleX: 0}}, {{scaleX: 1, duration: 0.8, ease: "power3.inOut", immediateRender: false}}, {st + 0.3});')
    J(f'tl.to("#cc{k} .ccin", {{opacity: 0, scale: 1.05, duration: 0.3}}, {st + d - 0.32});')
    sfx(st + 0.1, "whoosh-cinematic", 0.22); sfx(st + 0.35, "impact-bass-1", 0.22)
# chapter tag (top-left), persistent per chapter
tags = []
for k in range(a, b + 1):
    c = CH[k]; title = c["title"].replace(": ", " · ").upper()
    st = R(c["start"]) + (2.9 if k else 0.0); d = R(c["end"]) - st
    tags.append(f'<div id="tag{k}" class="clip ctag" data-start="{st}" data-duration="{round(d,3)}" data-track-index="6"><span>{esc(title)}</span></div>')

CSS = (EP / "tools/fx.css").read_text()
fx = f"""<template>
  <style>
{CSS}
  </style>
  <div id="root" data-composition-id="fx" data-width="1920" data-height="1080">
    {chr(10).join("    " + x for x in fx_html)}
    {chr(10).join("    " + x for x in tags)}
    {chr(10).join("    " + x for x in cards)}
    <div id="flash" class="ab"></div>
    <div id="wipe" class="ab"><div class="wb b0"></div><div class="wb b1"></div><div class="wb b2"></div></div>
    <div id="gl" class="ab">{"".join(f'<div class="gs" id="gs{k}" style="top:{k * 135}px;--c:{["#00C2FF", "#5cff8a", "#FF4D5E", "#0B1E3F", "#F5F7FA", "#0B1E3F", "#00C2FF", "#5cff8a"][k]}"></div>' for k in range(8))}</div>
    <div id="iris" class="ab"><div class="irc"></div></div>
    <div id="shock" class="ab"><div class="shr"></div><div class="shr s2"></div></div>
    <div class="bug ab">YUSUF AIMAN</div>
  </div>
  <script>
    const tl = gsap.timeline({{ paused: true }});
    gsap.set("#flash", {{ opacity: 0 }}); gsap.set(".wb", {{ xPercent: -130, skewX: -18 }}); gsap.set(".lsweep", {{ skewX: -20, xPercent: -120 }}); gsap.set(".sl0", {{}}); gsap.set("#gl", {{ opacity: 0 }}); gsap.set(".irc", {{ scale: 0 }}); gsap.set(".shr", {{ scale: 0, opacity: 0 }});
{RUNTIME}
    {fmt_num_js()}
    {chr(10).join("    " + x for x in JS)}
    window.__timelines["fx"] = tl;
  </script>
</template>
"""
(EP / "compositions/fx.html").write_text(fx)

# ------------------------------------------------------------------------------------------------ captions
KEYW = re.compile(r"^[\d$¥%+\-]|^(nvidia|jensen|huang|alice|megaspeed|trump|vance|kress|bloomberg|blackwell|shanghai|malaysia|singapura|taiwan|china|amerika|gigabyte|lembaga|cip|saham|petisyen|kongres|sebelas|didakwa|dakwaan)", re.I)
caps, cj = [], []
for l in LINES:
    ws = l["words"]; cur = []
    groups = []
    for k, w in enumerate(ws):
        cur.append(w)
        n = len(cur)
        if re.search(r"[.!?…]$", w["text"]) or (re.search(r",$", w["text"]) and n >= 3) or n >= 7:
            groups.append(cur); cur = []
    if cur:
        if groups and len(cur) <= 2: groups[-1] += cur
        else: groups.append(cur)
    for g in groups:
        st = R(g[0]["start"]) - 0.06; en = R(g[-1]["end"]) + 0.25
        caps.append([st, en, g])
for k, (st, en, g) in enumerate(caps):
    if k + 1 < len(caps): en = min(en, caps[k + 1][0])
    sp = " ".join(f'<span class="w{" key" if KEYW.search(re.sub(r"^[“‘(]", "", w["text"])) else ""}">{esc(w["text"].replace("⏸",""))}</span>' for w in g)
    cj.append(f'<div id="cap{k}" class="clip cap" data-start="{round(st,3)}" data-duration="{round(en-st,3)}" data-track-index="9"><div class="cap-in">{sp}</div></div>')
capfile = f"""<template>
  <style>
    #root {{ position: absolute; inset: 0; pointer-events: none; }}
    .cap {{ position: absolute; left: 260px; right: 260px; bottom: 54px; text-align: center; }}
    .cap-in {{ display: inline-block; padding: 8px 26px 12px; border-radius: 18px; background: rgba(6,18,38,0.82);
      font-family: "Sora"; font-weight: 700; font-size: 44px; line-height: 1.18; color: #fff; letter-spacing: -0.005em; box-shadow: 0 10px 30px rgba(0,0,0,0.35); }}
    .cap .key {{ color: #5cff8a; }}
  </style>
  <div id="root" data-composition-id="captions" data-width="1920" data-height="1080">
    {chr(10).join("    " + x for x in cj)}
  </div>
  <script>
    const tl = gsap.timeline({{ paused: true }});
    document.querySelectorAll(".cap").forEach((c) => {{
      const st = parseFloat(c.dataset.start), d = parseFloat(c.dataset.duration), inn = c.querySelector(".cap-in");
      tl.fromTo(inn, {{ opacity: 0, y: 10 }}, {{ opacity: 1, y: 0, duration: 0.12, ease: "power2.out", immediateRender: false }}, st);
    }});
    window.__timelines["captions"] = tl;
  </script>
</template>
"""
(EP / "compositions/captions.html").write_text(capfile)

# ------------------------------------------------------------------------------------------------ root
audio = []
for l in LINES:
    audio.append(f'<audio id="vo{l["id"]}" class="clip" src="{l["file"]}" data-start="{R(l["start"])}" data-duration="{l["file_dur"]}" data-track-index="20" data-volume="1"></audio>')
SFX.sort()
last = {}
for k, (t, f, v, d) in enumerate(SFX):
    if t >= DUR - 0.2: continue
    if f in last and t - last[f] < 0.09: continue
    last[f] = t
    md = SFXD.get(f, 2.5)
    dd = f' data-duration="{min(d or md, md, DUR - t):.2f}"'
    audio.append(f'<audio id="fx{k:03d}" class="clip" src="assets/audio/sfx/{f}.mp3" data-start="{t:.2f}"{dd} data-track-index="{21 + k % 3}" data-volume="{min(0.75, round(v * 1.45, 2))}"></audio>')
lf = dict(offset=T0, lines=[dict(id=l["id"], s0=l["scene_start"], s1=l["scene_end"], three=l.get("three")) for l in TM["lines"] if a <= l["chapter"] <= b])
for l in TM["lines"]:
    pass
index = f"""<!doctype html>
<html lang="ms">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1920, height=1080" />
    <script src="assets/vendor/gsap.min.js"></script>
    <link rel="stylesheet" href="assets/fonts.css" />
    <style>html, body {{ width: 1920px; height: 1080px; overflow: hidden; background: #0B1E3F; margin: 0; }}</style>
    <script>window.LF = {json.dumps(lf, ensure_ascii=False)};</script>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{DUR}" data-width="1920" data-height="1080" data-fps="30">
      <div id="iso-wrap" style="position:absolute;inset:0;z-index:2;opacity:0"><canvas id="iso-canvas" class="clip" data-start="0" data-duration="{DUR}" data-track-index="0" width="1920" height="1080" style="position:absolute;inset:0;width:1920px;height:1080px"></canvas></div>
      <div id="fx" data-composition-id="fx" data-composition-src="compositions/fx.html" data-start="0" data-duration="{DUR}" data-track-index="1" data-track-kind="graphics" data-width="1920" data-height="1080" style="z-index:5"></div>
      <div id="captions" data-composition-id="captions" data-composition-src="compositions/captions.html" data-start="0" data-duration="{DUR}" data-track-index="2" data-track-kind="captions" data-width="1920" data-height="1080" style="z-index:8"></div>
      {chr(10).join("      " + x for x in audio)}
    </div>
    <script>window.__timelines = window.__timelines || {{}}; window.__timelines["main"] = gsap.timeline({{ paused: true }});</script>
    <script type="module" src="assets/world/world.js"></script>
  </body>
</html>
"""
(EP / "index.html").write_text(index)
print("range", a, b, "start", T0, "dur", DUR, "scenes", len(LINES), "sfx", len(SFX), "caps", len(caps))
