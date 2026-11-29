# Production report: Apa Jadi Kalau Semua Data Center Kepanasan?

Siri "Apa jadi kalau…?" · #14 (data center) · Bahasa Melayu · render 2026-11-29

## Deliverables
| Fail | Spesifikasi |
|---|---|
| `data-center-panas_9x16.mp4` | 1080×1920, 30 fps, H.264 + AAC 48 kHz, 75.2 s (2255 frame), −14.2 LUFS |
| `data-center-panas_cover_9x16.png` | Cover 1080×1920 (frame 1.0 s: kad tajuk + kampus data center panas) |
| `data-center-panas.srt` | Sari kata |
| `caption.txt` | Caption posting (tajuk, caption, 3 tags) |

## Input
- Skrip: Claude Doc #14 versi terakhir pengguna (baris 05: "file"). Suara: 12 MP3 dari pengguna, dipakai tanpa ubah (hanya kenyaringan dinormalkan).
- Gaya ikut Style Bible (#08): Yusuf suara latar, di skrin hanya masa CTA; tiada Aiman; satu ayat = satu scene; cut hanya bila tempat bertukar (phone, kedai, pejabat, airport, bandar, kampus malam, CTA).
- Kamera berterusan dalam kampus: kampus malam → zoom ke dewan → bumbung terangkat → rak → cip → tarik balik tunjuk penyejukan → cip shut down → tarik keluar ke kampus malam.
- Kit baru `assets/iso/dc.js`: kampus data center (dewan cut-away dengan bumbung/dinding yang terangkat, kipas bumbung, menara penyejuk, haba), dalam dewan (3 baris rak dengan LED, lorong sejuk, unit aircond dengan kipas, paip air sejuk, cip hero dengan heatsink dan meter suhu/laju), pekan sekeliling dengan lampu malam dan garis "scroll", kaunter kedai dengan terminal e-wallet, pejabat, kiosk airport. Skrin dinamik: phone (app spinner), terminal (imbas/menyambung/gagal), laptop (cloud drive/inbox), papan check-in. Guna semula: `elec.js` (bandar, meja phone), `huruf.js` (dewan airport, Dyn), `batt.js` (laptop). Tiada logo atau jenama sebenar.

## Fakta (di belakang tabir)
- Pemproses ada dua perlindungan haba: throttling (kurangkan kuasa) dan shutdown automatik untuk elak kerosakan kekal ([Intel](https://www.intel.com/content/www/us/en/support/articles/000029868.html)).
- Gelombang panas UK, 19 Julai 2022: beberapa sistem penyejuk Google gagal serentak; Google matikan sebahagian zon untuk elak kerosakan mesin; servis cloud terjejas ([DatacenterDynamics](https://www.datacenterdynamics.com/en/news/googles-london-data-center-outage-during-heatwave-caused-by-simultaneous-failure-of-multiple-redundant-cooling-systems)).
- Data center buang haba dengan udara sejuk, chiller dan sistem air ([Network World](https://www.networkworld.com/article/4196922/how-data-centers-cope-with-heat-waves.html)).
- Dalam dunia sebenar kerja dipindah ke data center lain; video andaikan SEMUA panas serentak.

## QC (dijalankan pada fail sebenar)
| # | Semakan | Keputusan | Bukti |
|---|---|---|---|
| 1 | `hyperframes check` | LULUS, 0 ralat | amaran sahaja: klip SFX bertindih (sengaja), slot SFX lebih panjang dari fail |
| 2 | Codec / saiz / fps | LULUS | ffprobe: h264, 1080×1920, 30/1, yuv420p, AAC 48 kHz |
| 3 | Durasi | LULUS | 75.2 s (2255 frame) vs 75.15 s dirancang |
| 4 | Sync suara | LULUS | korelasi silang 12 baris: offset maksimum 0 ms |
| 5 | Hitam / beku | LULUS | blackdetect & freezedetect: tiada |
| 6 | Kenyaringan | LULUS | −14.2 LUFS, true peak −1.3 dBTP |
| 7 | Aset hilang | LULUS | render tanpa ralat |
| 8 | Bacaan teks | LULUS | 3 pusingan snapshot (29 frame) + 14 frame render disemak |
| 9 | Framing watak | LULUS | Yusuf seorang, hanya di CTA; kepala tak terpotong |
| 10 | Konsistensi watak | LULUS | hanya pose rujukan pengguna dipakai |

## Had yang diketahui
- Durasi 75.2 s (lebih 1 minit) ikut panjang 12 MP3; audio tak dipercepat.
- Watak 2.5D tanpa lip-sync; orang kecil ialah figura generik.
- Masa perkataan caption dianggar dari pengesanan senyap.
- Meter suhu/laju dan "berpeluh" ialah visual simbolik, bukan bacaan sebenar.
- Tiada muzik latar berlesen; hanya hum + SFX.
