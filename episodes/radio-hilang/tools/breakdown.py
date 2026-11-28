"""Write breakdown.json from timing.json (scene times follow the supplied voiceover)."""
import json
from pathlib import Path
EP = Path(__file__).resolve().parents[1]
T = json.load(open(EP / "timing.json"))
META = {
 "tajuk": ("hook", "Bandar senja, menara telco pancar riak gelombang ke semua rumah", "APA JADI KALAU / GELOMBANG RADIO HILANG?"),
 "senyap": ("setup", "Ikon wireless muncul; riak padam dari tengah bandar, ikon jadi kelabu", "SEMUA SENYAP"),
 "phone": ("example", "Phone besar: bar signal jatuh, call/mesej/data dipangkah", "TAKDE SIGNAL"),
 "rumah": ("example", "Router masih menyala, arc Wi-Fi pecah separuh jalan, phone tak connect", "WI-FI PUTUS"),
 "parking": ("example", "Kunci kereta ditekan berkali-kali, riak mati, kereta tak berkelip", "KUNCI TAK RESPON"),
 "langit": ("example", "Gelembung suara antara kapal terbang dan menara kawalan terhenti", "MENARA SENYAP"),
 "ambulans": ("example", "Ambulans + bomba, walkie-talkie cuba hantar, kemudian diam", "BANTUAN TERPUTUS"),
 "soalan": ("setup", "Bandar malam dari atas, tanda soal besar", "KENAPA TAK NAMPAK?"),
 "antena": ("explain", "Gelombang didedahkan antara dua antena; mata berpangkah; mesej menunggang gelombang", "CAHAYA HALIMUNAN"),
 "lorong": ("explain", "Empat lorong gelombang (Wi-Fi, audio wireless, signal phone, GPS) saiz berbeza", "SATU GELOMBANG"),
 "kabel": ("takeaway", "Kabel bawah laut masih alirkan data ke menara; lompatan terakhir ke phone hilang", "KABEL MASIH JALAN"),
 "akhir": ("outro", "Bandar menyala dengan riak semula; Yusuf CTA", "KOMEN"),
}
scenes = []
for s in T["scenes"]:
    p, vis, chip = META[s["id"]]
    scenes.append(dict(id=s["id"], purpose=p, start_s=s["start"], duration_s=s["duration"], visual=vis, chip=chip,
                       dialogue=[dict(speaker=l["speaker"].lower(), text=l["text"]) for l in T["lines"] if l["n"] in s["lines"]]))
json.dump(dict(slug="radio-hilang", total_duration_s=T["total"], scenes=scenes), open(EP / "breakdown.json", "w"), indent=1, ensure_ascii=False)
print("ok", len(scenes))
