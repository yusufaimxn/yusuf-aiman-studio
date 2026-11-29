# Production report: Apa Jadi Kalau Kod OTP Tak Pernah Sampai? (#15)

- File: otp-tak-sampai.mp4, 1080x1920, 30 fps, H.264 + AAC 48 kHz, 74.4 s (2231 frames)
- Voice: 12 MP3s supplied by the user (Shahrul), used unchanged (only placed, mixed and loudness-normalised)
- Script: Doc https://claude.ai/artifact/BZiN6uYmwk87mySxsZ8Hqx (user-edited line 12 used)
- Code: episodes/otp-tak-sampai on branch claude/project-thread-30xsom; new iso kit assets/iso/otp.js (live phone/laptop/kiosk screens, trolley, digital house with two-lock door, server, telco tower, thief, OTP code + timer ring); city from elec.js; worlds() from #12

## QC (run on the final file)
| # | Check | Result |
|---|---|---|
| 1 | hyperframes check | ok, 0 errors (1 warning: WebGL extension not supported in headless) |
| 2 | Codec / size / fps | h264, 1080x1920, 30/1, yuv420p |
| 3 | Duration | 74.4 s = timeline 74.35 s |
| 4 | Voice sync | 12/12 lines at +0 ms (cross-correlation vs supplied MP3s) |
| 5 | Black / frozen frames | none (blackdetect 0.2 s, freezedetect 2 s) |
| 6 | Loudness | -14.0 LUFS, true peak -1.3 dBTP |
| 7 | Assets | all local (Three.js, GSAP, fonts, SFX); no placeholders |
| 8 | Text readability | 14 review frames + 30 snapshot frames checked (qc-frames.jpg); chips, screens and captions readable |
| 9 | Yusuf framing | CTA only, single character, head not cut |
| 10 | Character look | unchanged supplied Yusuf poses |

## Notes / limitations
- Caption word timing is estimated from pauses (no speech recognition), so single words can be a few hundred ms off; lines are exact.
- On-screen app UIs (bank, checkout, phones) are generic and made up; no real brands. The "RM 8,888.88" balance is deliberately blurred.
- SFX: Pixabay set from earlier episodes plus FFmpeg-generated hum/tick (ours). No music.
- Fact notes live in the Doc; no stats or sources on screen.
