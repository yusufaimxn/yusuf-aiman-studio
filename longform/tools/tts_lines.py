"""Generate one MP3 per script line with ElevenLabs.
usage: python tts_lines.py lines.json outdir [--model eleven_v4] [--voice b8rQEOInWxNtdAoKJco6]
Skips files that already exist. The proxy injects the real API key."""
import json, sys, os, time, urllib.request, argparse
ap = argparse.ArgumentParser()
ap.add_argument("lines"); ap.add_argument("out")
ap.add_argument("--model", default="eleven_v4"); ap.add_argument("--voice", default="b8rQEOInWxNtdAoKJco6")
a = ap.parse_args()
os.makedirs(a.out, exist_ok=True)
lines = json.load(open(a.lines))
for L in lines:
    path = os.path.join(a.out, L["id"] + ".mp3")
    if os.path.exists(path) and os.path.getsize(path) > 1000: continue
    text = L["line"].replace("⏸", "").strip()
    body = json.dumps({"text": text, "model_id": a.model,
        "voice_settings": {"stability": 0.5, "similarity_boost": 0.85, "style": 0, "use_speaker_boost": True, "speed": 1.0}}).encode()
    for attempt in range(5):
        try:
            req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{a.voice}?output_format=mp3_44100_128",
                data=body, headers={"xi-api-key": "dummy", "content-type": "application/json", "accept": "audio/mpeg"})
            data = urllib.request.urlopen(req, timeout=120).read()
            open(path, "wb").write(data); print(L["id"], len(text), "ok", flush=True); break
        except Exception as e:
            print(L["id"], "err", e, flush=True); time.sleep(3 * (attempt + 1))
    else:
        print(L["id"], "FAILED", flush=True)
