# Style Bible: "Apa Jadi Kalau…?" (canonical = episode #08 elektronik-mati)

The owner approved #08 as the format for every future video in this series (2026-11-29).
The editable master is the Claude Doc "Style Bible: Apa Jadi Kalau…?" (https://claude.ai/artifact/3cJZAFtj7GasJ48qvFnsLM).
If the Doc and this file differ, the Doc wins. This file adds the build recipe.

## Story (12 lines, one message each)
01 spoken title (hook) · 02 "Bayangkan…" one big image · 03–07 escalating consequences, one place per line ·
08 big question / head fake · 09–10 the why, shown visually · 11 twist / conclusion · 12 CTA question + "Komen bawah!".
Casual Malay + English tech terms, "korang/kita", no stats, sources, history or side topics.

## Pacing (steady)
1 line = 1 scene = 1 place + 1 main action (timed to that line's key word) + 1 smooth camera move.
Cuts (flash + whoosh) only where the place changes. Same-place beats use one continuous camera move
(e.g. zoom city → chip, hold, pull back out). End in the opening world.

## Build recipe
1. `scripts/new-episode <slug>`, then copy the #08 structure: `tar -C episodes/elektronik-mati --exclude=renders --exclude=__pycache__ --exclude=.hyperframes -cf - . | tar -C episodes/<slug> -xf -`.
2. `script.txt` (12 lines) + `assets/audio/voice/supplied/01–12.mp3`; set `GAP` in `tools/timing.py`; run it → `timing.json`.
3. World kit: new `assets/iso/<topic>.js` modelled on `elec.js` (builders return groups + handles to animate).
4. `assets/iso/iso.js`: `tk` = key-word times via `WD(line, word)`; `SHOTS` = one entry per scene
   (`from/to {p,h}`, `dir`, `bg`, `night`, optional `follow`, `shake`, or `zoom` for continuous moves);
   `state*(t)` functions are pure functions of time.
5. `compositions/hud.html`: title card, one `.kw` chip per scene (red/orange/green/navy), `cuts` = place changes only, CTA text.
6. `compositions/cast.html`: `Y_POSES` on the last line ("korang" → pointing, "Komen" → waving); Yusuf visible only from `S.akhir`.
7. `tools/sfx_list.py`: one main SFX per action; same `cuts` list. `tools/build.py`: KEY/WARN caption words.
8. `python3 tools/build.py` → `scripts/hf check --json` → `scripts/hf snapshot` (look at frames, fix framing) →
   `scripts/hf render` → `tools/loudnorm.sh` → `tools/qc.py` + `tools/sync_check.py` (max offset 0 ms) → export
   mp4, cover (1.0 s), srt, report.md, caption.txt.

## Visual rules
Low-poly iso, orthographic camera, brand palette. Light = alive, dark = dead; red × = failure, orange "?" = question,
cyan glow dot = the small important thing. Keep the subject clear of occluders (low buildings toward the camera),
top band free for chips, bottom band for captions. No real logos or brands.
