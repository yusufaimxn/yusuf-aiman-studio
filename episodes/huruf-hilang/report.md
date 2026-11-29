# Production report: Apa Jadi Kalau Komputer Tak Faham Huruf?

Siri "Apa jadi kalau…?" · #11 (huruf) · Bahasa Melayu · render 2026-11-29

## Deliverables
| Fail | Spesifikasi |
|---|---|
| `huruf-hilang_9x16.mp4` | 1080×1920, 30 fps, H.264 + AAC 48 kHz, 69.8 s, −14.0 LUFS |
| `huruf-hilang_cover_9x16.png` | Cover 1080×1920 (frame 1.0 s: kad tajuk + meja laptop/phone) |
| `huruf-hilang.srt` | Sari kata |
| `caption.txt` | Caption posting (tajuk, caption, 3 tags) |

## Input
- Skrip: Claude Doc #11 versi terakhir yang diedit pengguna (baris 05, 06, 07, 10, 11 diubah). Suara: 12 MP3 dari pengguna, dipakai tanpa ubah (hanya kenyaringan dinormalkan).
- Gaya ikut Style Bible (#08): Yusuf suara latar, di skrin hanya masa CTA; tiada Aiman; satu ayat = satu scene; cut hanya bila tempat bertukar (airport, hospital, meja, dalam komputer, CTA).
- Kamera berterusan: meja (tajuk → laptop → phone → laptop carian → login), zoom masuk skrin laptop (soalan), lebuh raya 0/1 terus ke "kamus" (bit → kamus → nombor menyamar).
- Kit baru `assets/iso/huruf.js`: skrin dinamik (laptop mesej/carian/login, phone group chat, papan jadual airport, rekod pesakit) yang bertukar jadi simbol rosak dan kotak kosong; dewan airport; lebuh raya bit; rak kamus (A=65, B=66, C=67, H=72, a=97, h=104, i=105, z=122), kekunci A, 65 dan 01000001; "hai" = 104 97 105. Tiada logo atau jenama sebenar.

## Fakta (di belakang tabir)
- Komputer simpan teks sebagai nombor binari; setiap aksara ada kod (ASCII/Unicode). "A" = 65 = 01000001; "h" = 104, "a" = 97, "i" = 105.
- Teks yang dibaca guna jadual kod salah jadi tulisan rosak (mojibake); aksara yang font tak ada keluar sebagai kotak kosong.
- Password dan carian dibanding sebagai bait; kalau kod huruf berubah, padanan gagal.

## QC (dijalankan pada fail sebenar)
| # | Semakan | Keputusan | Bukti |
|---|---|---|---|
| 1 | `hyperframes check` | LULUS, 0 ralat | lint + runtime: 0 ralat (amaran sahaja: klip SFX bertindih, sengaja) |
| 2 | Codec / saiz / fps | LULUS | ffprobe: h264, 1080×1920, 30/1, yuv420p, AAC 48 kHz |
| 3 | Durasi | LULUS | video 69.8 s (2094 frame) vs 69.78 s dirancang |
| 4 | Sync suara | LULUS | korelasi silang 12 baris: offset maksimum 0 ms |
| 5 | Hitam / beku | LULUS | blackdetect & freezedetect: tiada |
| 6 | Kenyaringan | LULUS | −14.0 LUFS, true peak −1.2 dBTP |
| 7 | Aset hilang | LULUS | render tanpa ralat |
| 8 | Bacaan teks | LULUS | 5 pusingan snapshot + 14 frame render disemak |
| 9 | Framing watak | LULUS | Yusuf seorang, hanya di CTA; kepala tak terpotong |
| 10 | Konsistensi watak | LULUS | hanya pose rujukan pengguna dipakai |

## Had yang diketahui
- Durasi 69.8 s (lebih 1 minit) ikut panjang 12 MP3; audio tak dipercepat.
- Watak 2.5D tanpa lip-sync; orang kecil dalam dunia isometric ialah figura generik.
- Masa perkataan caption dianggar dari pengesanan senyap.
- "Simbol rosak" dilukis sebagai gaya mojibake (contoh visual), bukan hasil decode sebenar.
- Tiada muzik latar berlesen; hanya hum + SFX.
