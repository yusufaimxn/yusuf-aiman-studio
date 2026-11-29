// Text-world pieces for "Apa Jadi Kalau Komputer Tak Faham Huruf?" (generic, no real brands).
// Screens are canvas textures repainted only when their state key changes (pure function of time).
import * as THREE from "../vendor/three.module.js";
import { std, box, canvasTex, rr, FONT, person, sprite, rng, TEX } from "./kit.js";
import { ET } from "./elec.js";

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const cyl = (r, h, mat, seg = 16) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), mat); m.castShadow = true; m.receiveShadow = true; return m; };
const topSprite = (tex, s, parent) => { const m = sprite(tex, s, parent); m.material.depthTest = false; m.renderOrder = 10; return m; };
const glowMat = (c, o = 1) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, toneMapped: false, depthWrite: false });

// ---------------------------------------------------------------- fonts: repaint screens once Sora/Inter are loaded
let FONTS_OK = false;
export const fontsReady = (document.fonts ? Promise.all(["800 40px Sora", "700 40px Sora", "600 40px Inter", "800 40px Inter"].map((f) => document.fonts.load(f))) : Promise.resolve())
  .then(() => { FONTS_OK = true; }).catch(() => { FONTS_OK = true; });

export class Dyn {
  constructor(w, h) {
    this.c = document.createElement("canvas"); this.c.width = w; this.c.height = h; this.g = this.c.getContext("2d"); this.w = w; this.h = h;
    this.tex = new THREE.CanvasTexture(this.c); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 8; this.key = null;
  }
  paint(key, fn) {
    const k = key + (FONTS_OK ? "|F" : "|f");
    if (k === this.key) return; this.key = k;
    this.g.save(); this.g.clearRect(0, 0, this.w, this.h); fn(this.g, this.w, this.h); this.g.restore(); this.tex.needsUpdate = true;
  }
}

// ---------------------------------------------------------------- "broken text": letters drawn as the wrong symbols (deterministic)
const SYM = "¤§¿Ã©±¬¶ø¥£µ®ÆÐÞ¾½#%&@";
export const corrupt = (s, seed = 0) => s.split("").map((c, i) => (c === " " ? " " : SYM[(c.charCodeAt(0) * 7 + i * 13 + seed * 5) % SYM.length])).join("");
// a row of empty "tofu" boxes
function tofu(g, x, y, n, s, col = "#FF4D5E", lw = 6) {
  g.strokeStyle = col; g.lineWidth = lw;
  for (let i = 0; i < n; i++) { g.strokeRect(x + i * s * 1.25, y - s, s, s * 1.15); }
}
const txt = (g, s, x, y, px, col, wt = 700, align = "left", fam = "Sora") => { g.font = `${wt} ${px}px ${fam}, Inter, sans-serif`; g.fillStyle = col; g.textAlign = align; g.textBaseline = "alphabetic"; g.fillText(s, x, y); };

// ---------------------------------------------------------------- laptop screen (1024x640)
const LAP = { w: 1024, h: 640 };
function lapFrame(g, title, accent = "#0066DE") {
  const gr = g.createLinearGradient(0, 0, 1024, 640); gr.addColorStop(0, "#0B1E3F"); gr.addColorStop(1, "#0066DE"); g.fillStyle = gr; g.fillRect(0, 0, 1024, 640);
  g.fillStyle = "#F5F7FA"; rr(g, 40, 34, 944, 572, 26); g.fill();
  g.fillStyle = accent; rr(g, 40, 34, 944, 74, 26); g.fill(); g.fillRect(40, 80, 944, 28);
  for (const [i, c] of ["#FF4D5E", "#FF8A00", "#22C55E"].entries()) { g.fillStyle = c; g.beginPath(); g.arc(80 + i * 34, 71, 11, 0, 7); g.fill(); }
  txt(g, title, 512, 86, 38, "#fff", 800, "center");
}
// p: {mode, typed (count of letters), boxes (bool), sent, ok, q (query chars), empty, dots, rejected, reveal, shake, cur}
export function paintLaptop(d, p) {
  const key = JSON.stringify(p);
  d.paint(key, (g) => {
    if (p.mode === "type" || p.mode === "ok") {
      lapFrame(g, "MESEJ");
      // contact row
      g.fillStyle = "#22C55E"; g.beginPath(); g.arc(110, 160, 30, 0, 7); g.fill(); txt(g, "K", 110, 173, 34, "#fff", 800, "center");
      txt(g, p.boxes ? corrupt("Kawan", 2) : "Kawan", 160, 174, 38, "#0B1E3F", 800);
      g.fillStyle = "#e2e8f0"; g.fillRect(70, 205, 884, 3);
      // incoming bubble
      g.fillStyle = "#e2e8f0"; rr(g, 80, 232, 360, 78, 30); g.fill(); txt(g, p.boxes ? corrupt("Dah sampai?", 1) : "Dah sampai?", 108, 284, 36, p.boxes ? "#FF4D5E" : "#1F2937", 700);
      // our bubble (after send)
      if (p.sent) {
        g.fillStyle = p.ok ? "#0066DE" : "#0B1E3F"; rr(g, 640, 340, 300, 96, 34); g.fill();
        if (p.ok) { txt(g, "hai", 740, 404, 54, "#fff", 800, "center"); g.strokeStyle = "#22C55E"; g.lineWidth = 9; g.lineCap = "round"; g.beginPath(); g.moveTo(856, 388); g.lineTo(874, 406); g.lineTo(906, 372); g.stroke(); }
        else tofu(g, 690, 410, 3, 52, "#FF4D5E", 7);
      }
      // input box
      g.fillStyle = "#fff"; g.strokeStyle = p.boxes ? "#FF4D5E" : "#0066DE"; g.lineWidth = 5; rr(g, 70, 482, 884, 92, 46); g.fill(); g.stroke();
      if (!p.sent) {
        if (p.boxes) tofu(g, 116, 552, p.typed, 50, "#FF4D5E", 7);
        else if (p.typed && p.mode === "ok") txt(g, "hai".slice(0, p.typed), 116, 548, 50, "#0B1E3F", 700);
        if (p.cur) { g.fillStyle = "#0066DE"; g.fillRect(118 + (p.boxes ? p.typed * 62 : p.typed * 30), 500, 5, 58); }
      }
      g.fillStyle = "#0066DE"; g.beginPath(); g.arc(908, 528, 32, 0, 7); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.moveTo(894, 512); g.lineTo(926, 528); g.lineTo(894, 544); g.closePath(); g.fill();
    } else if (p.mode === "search") {
      lapFrame(g, p.empty ? corrupt("CARI", 3) : "CARI", "#0B1E3F");
      const Q = "resepi nasi lemak";
      g.fillStyle = "#fff"; g.strokeStyle = p.empty ? "#FF4D5E" : "#0066DE"; g.lineWidth = 6; rr(g, 110, 150, 804, 100, 50); g.fill(); g.stroke();
      g.strokeStyle = "#0066DE"; g.lineWidth = 9; g.beginPath(); g.arc(172, 196, 22, 0, 7); g.stroke(); g.beginPath(); g.moveTo(188, 214); g.lineTo(206, 232); g.stroke();
      const q = Q.slice(0, p.q);
      txt(g, p.broken ? corrupt(q, 4) : q, 232, 218, 46, p.broken ? "#FF4D5E" : "#0B1E3F", 700);
      if (p.cur && !p.empty) { g.fillStyle = "#0066DE"; g.fillRect(236 + g.measureText(p.broken ? corrupt(q, 4) : q).width + 4, 168, 5, 62); }
      if (p.empty) {
        g.setLineDash([18, 14]); g.strokeStyle = "#94a3b8"; g.lineWidth = 5; rr(g, 110, 290, 804, 280, 26); g.stroke(); g.setLineDash([]);
        g.fillStyle = "#FF8A00"; g.beginPath(); g.arc(512, 430, 78, 0, 7); g.fill(); txt(g, "?", 512, 470, 120, "#fff", 800, "center");
      } else {
        for (let i = 0; i < 3; i++) { g.fillStyle = "#e2e8f0"; rr(g, 110, 290 + i * 94, 804, 74, 18); g.fill(); g.fillStyle = "#cbd5e1"; g.fillRect(140, 316 + i * 94, 380 + (i % 2) * 140, 22); }
      }
    } else if (p.mode === "login") {
      lapFrame(g, "LOG MASUK", "#0066DE");
      const sx = p.shake || 0;
      g.fillStyle = "#0066DE"; g.beginPath(); g.arc(512, 178, 50, 0, 7); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(512, 162, 20, 0, 7); g.fill(); g.beginPath(); g.ellipse(512, 210, 34, 22, 0, Math.PI, 0); g.fill();
      g.fillStyle = "#fff"; g.strokeStyle = "#cbd5e1"; g.lineWidth = 5; rr(g, 230, 252, 564, 86, 22); g.fill(); g.stroke();
      txt(g, "yusuf", 266, 310, 42, "#0B1E3F", 700);
      g.fillStyle = "#fff"; g.strokeStyle = p.rejected ? "#FF4D5E" : "#0066DE"; g.lineWidth = p.rejected ? 8 : 5; rr(g, 230 + sx, 362, 564, 86, 22); g.fill(); g.stroke();
      if (p.reveal) txt(g, corrupt("abc12345", 6).slice(0, p.dots), 266 + sx, 422, 46, "#FF4D5E", 800);
      else for (let i = 0; i < p.dots; i++) { g.fillStyle = "#0B1E3F"; g.beginPath(); g.arc(282 + sx + i * 44, 405, 13, 0, 7); g.fill(); }
      if (p.rejected) {
        g.fillStyle = "#FF4D5E"; g.beginPath(); g.arc(752 + sx, 405, 30, 0, 7); g.fill(); g.strokeStyle = "#fff"; g.lineWidth = 8; g.lineCap = "round";
        g.beginPath(); g.moveTo(740 + sx, 393); g.lineTo(764 + sx, 417); g.moveTo(764 + sx, 393); g.lineTo(740 + sx, 417); g.stroke();
      }
      g.fillStyle = p.rejected ? "#FF4D5E" : "#0066DE"; rr(g, 330, 478, 364, 84, 42); g.fill();
      txt(g, p.rejected ? "DITOLAK" : "MASUK", 512, 534, 40, "#fff", 800, "center");
    } else if (p.mode === "mess") {
      g.fillStyle = "#05080f"; g.fillRect(0, 0, 1024, 640);
      const R = rng(77 + (p.f || 0));
      for (let r = 0; r < 9; r++) for (let c = 0; c < 6; c++) {
        if (R() < 0.35) continue;
        const x = 40 + c * 162 + R() * 20, y = 70 + r * 66;
        if (R() < 0.45) tofu(g, x, y, 2 + Math.floor(R() * 2), 34, R() < 0.5 ? "#FF4D5E" : "#64748b", 4);
        else txt(g, corrupt("abcdef".slice(0, 3 + Math.floor(R() * 3)), Math.floor(R() * 9)), x, y, 40, R() < 0.5 ? "#FF4D5E" : "#94a3b8", 700);
      }
    }
  });
}

// ---------------------------------------------------------------- phone group chat (720x1480)
const CHAT = [["Mak", "Dah makan ke belum?", "#FF8A00"], ["Ayah", "Balik pukul berapa?", "#0066DE"], ["Adik", "Jom keluar makan!", "#22C55E"], ["Kakak", "Gambar raya mana?", "#8B5CF6"]];
// p: {n visible bubbles, b broken bubbles, head broken}
export function paintPhone(d, p) {
  d.paint(JSON.stringify(p), (g) => {
    g.fillStyle = "#eef2f7"; rr(g, 0, 0, 720, 1480, 70); g.fill();
    g.fillStyle = "#0066DE"; rr(g, 0, 0, 720, 230, 70); g.fill(); g.fillRect(0, 150, 720, 80);
    txt(g, "9:41", 60, 76, 36, "#fff", 700);
    g.fillStyle = "#fff"; g.beginPath(); g.arc(110, 170, 40, 0, 7); g.fill(); txt(g, "F", 110, 186, 46, "#0066DE", 800, "center");
    txt(g, p.head ? corrupt("FAMILY", 1) : "FAMILY", 172, 168, 50, "#fff", 800);
    txt(g, p.head ? corrupt("4 ahli", 2) : "4 ahli", 174, 210, 30, "rgba(255,255,255,0.8)", 600, "left", "Inter");
    for (let i = 0; i < p.n; i++) {
      const [who, msg, col] = CHAT[i], y = 290 + i * 250, bad = i < p.b;
      g.fillStyle = col; g.beginPath(); g.arc(80, y + 50, 34, 0, 7); g.fill(); txt(g, who[0], 80, y + 64, 38, "#fff", 800, "center");
      g.fillStyle = "#fff"; rr(g, 132, y, 540, 190, 40); g.fill();
      txt(g, bad ? corrupt(who, i) : who, 168, y + 58, 34, col, 800);
      const m = bad ? corrupt(msg, i + 3) : msg;
      const words = m.split(" "); let line = "", ly = y + 118;
      for (const w of words) { const t = line ? line + " " + w : w; g.font = "700 44px Sora, Inter, sans-serif"; if (g.measureText(t).width > 470 && line) { txt(g, line, 168, ly, 44, bad ? "#FF4D5E" : "#1F2937", 700); line = w; ly += 54; } else line = t; }
      txt(g, line, 168, ly, 44, bad ? "#FF4D5E" : "#1F2937", 700);
    }
    g.fillStyle = "#fff"; rr(g, 40, 1340, 640, 100, 50); g.fill();
  });
}

// ---------------------------------------------------------------- airport departures board (1600x900)
const FLIGHTS = [["YA 101", "KUALA LUMPUR", "09:40", "A2"], ["YA 214", "PULAU PINANG", "10:05", "B1"], ["YA 330", "KOTA KINABALU", "10:30", "C4"], ["YA 412", "KUCHING", "11:15", "A6"], ["YA 525", "LANGKAWI", "11:50", "B3"], ["YA 618", "JOHOR BAHRU", "12:20", "C2"]];
// p: {b: rows broken, flip: row index flipping (or -1), fk: 0..3 flip phase}
export function paintBoard(d, p) {
  d.paint(JSON.stringify(p), (g) => {
    g.fillStyle = "#0B1E3F"; g.fillRect(0, 0, 1600, 900);
    txt(g, p.b >= 6 ? corrupt("BERLEPAS", 2) : "BERLEPAS", 60, 96, 66, p.b >= 6 ? "#FF4D5E" : "#FF8A00", 800);
    const H = ["PENERBANGAN", "DESTINASI", "MASA", "PINTU"], X = [60, 400, 1130, 1380];
    H.forEach((h, i) => txt(g, p.b >= 6 ? corrupt(h, i) : h, X[i], 158, 30, "#00C2FF", 700, "left", "Inter"));
    FLIGHTS.forEach((row, r) => {
      const y = 196 + r * 114; g.fillStyle = r % 2 ? "#12284f" : "#0f2246"; g.fillRect(40, y, 1520, 100);
      const bad = r < p.b, flipping = r === p.flip;
      row.forEach((cell, i) => {
        const s = bad ? corrupt(cell, r + i) : cell;
        if (flipping) { // split-flap: squash the row text vertically
          g.save(); g.translate(0, y + 50); g.scale(1, [0.15, 0.5, 0.85][p.fk] || 1); txt(g, s, X[i], 22, 54, "#fff", 800, "left", "Inter"); g.restore();
          g.fillStyle = "rgba(0,0,0,0.55)"; g.fillRect(X[i] - 8, y + 48, 300, 4);
        } else txt(g, s, X[i], y + 70, 54, bad ? "#FF4D5E" : "#F5F7FA", 800, "left", "Inter");
      });
    });
  });
}

// ---------------------------------------------------------------- patient record monitor (1024x672)
const REC = [["NAMA", "Ahmad bin Ali"], ["UBAT", "Paracetamol 500 mg"], ["DOS", "2 kali sehari"], ["ALAHAN", "Penisilin"]];
export function paintRecord(d, p) {
  d.paint(JSON.stringify(p), (g) => {
    g.fillStyle = "#04121c"; g.fillRect(0, 0, 1024, 672);
    g.fillStyle = "#0066DE"; g.fillRect(0, 0, 1024, 96); txt(g, p.b >= 4 ? corrupt("REKOD PESAKIT", 5) : "REKOD PESAKIT", 40, 66, 48, "#fff", 800);
    REC.forEach(([k, v], i) => {
      const y = 150 + i * 128, bad = i < p.b, hot = i === 1;
      g.fillStyle = hot ? (bad ? "rgba(255,77,94,0.18)" : "rgba(255,138,0,0.16)") : "rgba(255,255,255,0.05)"; rr(g, 30, y, 964, 108, 16); g.fill();
      if (hot) { g.strokeStyle = bad ? "#FF4D5E" : "#FF8A00"; g.lineWidth = 5; rr(g, 30, y, 964, 108, 16); g.stroke(); }
      txt(g, bad ? corrupt(k, i) : k, 60, y + 70, 36, "#00C2FF", 700, "left", "Inter");
      txt(g, bad ? corrupt(v, i + 2) : v, 300, y + 72, 50, bad ? "#FF4D5E" : "#F5F7FA", 800, "left", "Inter");
    });
  });
}

// ---------------------------------------------------------------- sprites: glyphs and labels
const glyphTex = (s, col, px = 200, w = 256, h = 256, glow = true) => canvasTex(w, h, (g) => {
  g.fillStyle = col; g.font = FONT(px); g.textAlign = "center"; g.textBaseline = "middle"; if (glow) { g.shadowColor = col; g.shadowBlur = 24; } g.fillText(s, w / 2, h / 2 + px * 0.06);
});
const keycapTex = (s) => canvasTex(256, 256, (g) => { g.fillStyle = "#F5F7FA"; rr(g, 12, 12, 232, 232, 40); g.fill(); g.strokeStyle = "#cbd5e1"; g.lineWidth = 10; rr(g, 12, 12, 232, 232, 40); g.stroke(); g.fillStyle = "#0B1E3F"; g.font = FONT(150); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, 128, 140); });
const cardTex = (l, n, lit = true) => canvasTex(512, 200, (g) => {
  g.fillStyle = lit ? "#0B1E3F" : "#111827"; rr(g, 6, 6, 500, 188, 30); g.fill(); g.strokeStyle = lit ? "#00C2FF" : "#334155"; g.lineWidth = 8; rr(g, 6, 6, 500, 188, 30); g.stroke();
  g.font = FONT(110); g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = lit ? "#fff" : "#475569"; g.fillText(l, 120, 108);
  g.fillStyle = lit ? "#FF8A00" : "#475569"; g.fillText("=", 250, 104); g.fillStyle = lit ? "#00C2FF" : "#475569"; g.fillText(n, 386, 108);
});
const gridTex = canvasTex(256, 256, (g) => { g.fillStyle = "#06102a"; g.fillRect(0, 0, 256, 256); g.strokeStyle = "rgba(0,194,255,0.35)"; g.lineWidth = 3; g.strokeRect(0, 0, 256, 256); g.strokeStyle = "rgba(0,194,255,0.12)"; g.lineWidth = 2; g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 256); g.moveTo(0, 128); g.lineTo(256, 128); g.stroke(); });
gridTex.wrapS = gridTex.wrapT = THREE.RepeatWrapping;
const bigBox = canvasTex(256, 256, (g) => { tofu(g, 58, 200, 1, 140, "#FF4D5E", 18); });
export const HT = {
  b0: glyphTex("0", "#00C2FF"), b1: glyphTex("1", "#00C2FF"), w0: glyphTex("0", "#ffffff", 220), w1: glyphTex("1", "#ffffff", 220),
  A: glyphTex("A", "#ffffff", 210), B: glyphTex("B", "#ffffff", 210), C: glyphTex("C", "#ffffff", 210),
  n65: glyphTex("65", "#FF8A00", 190, 512, 256), bin: glyphTex("01000001", "#00C2FF", 120, 1024, 200),
  n104: glyphTex("104", "#FF8A00", 150, 512, 256), n97: glyphTex("97", "#FF8A00", 150, 512, 256), n105: glyphTex("105", "#FF8A00", 150, 512, 256),
  lh: glyphTex("h", "#ffffff", 220), la: glyphTex("a", "#ffffff", 220), li: glyphTex("i", "#ffffff", 220),
  kH: keycapTex("H"), kA: keycapTex("A"), kI: keycapTex("I"), box: bigBox,
  cards: [["A", "65"], ["B", "66"], ["C", "67"], ["H", "72"], ["a", "97"], ["h", "104"], ["i", "105"], ["z", "122"]].map(([l, n]) => ({ on: cardTex(l, n, true), off: cardTex(l, n, false) })),
  grid: gridTex,
};

// ---------------------------------------------------------------- desk extras: dynamic screens, keycaps over the keyboard
export function addDeskScreens(desk, lap) {
  const lapD = new Dyn(LAP.w, LAP.h), phD = new Dyn(720, 1480);
  lap.scrMat.map = lapD.tex; lap.scrMat.needsUpdate = true; lap.scrMat.transparent = false;
  desk.scrMat.map = phD.tex; desk.scrMat.needsUpdate = true;
  // the small person stands to the right of the phone, out of the laptop's way
  desk.man.obj.position.set(5.6, 1, 1.4); desk.man.obj.rotation.y = -0.7;
  const keys = [HT.kH, HT.kA, HT.kI].map((t, i) => { const s = topSprite(t, 0.8, lap.L); s.position.set(-1.0 + i * 1.0, 0.7, 0.6); s.visible = false; return s; });
  const q = topSprite(TEX.what, 2.2, desk.group); q.position.set(-5.7, 5.4, -0.2); q.visible = false;
  const tick = topSprite(ET.ic.msg, 1.6, desk.group); tick.visible = false;
  return { lapD, phD, keys, q };
}

// ---------------------------------------------------------------- airport departures hall
export function buildAirport(scene, at) {
  const g = new THREE.Group(); g.position.copy(at); scene.add(g);
  box(44, 0.6, 30, std("#e5e7eb"), 0, -0.3, 0, g);
  for (let x = -20; x < 22; x += 4) for (let z = -14; z < 15; z += 4) box(3.9, 0.02, 3.9, std((x + z) % 8 === 0 ? "#f1f5f9" : "#e2e8f0"), x + 2, 0.01, z + 2, g);
  box(44, 12, 0.5, std("#cfe3f0"), 0, 6, -12, g);
  // glass wall with a plane outside
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(40, 7), new THREE.MeshBasicMaterial({ color: "#9fd0f5", transparent: true, opacity: 0.55, toneMapped: false })); glass.position.set(0, 7.5, -11.7); g.add(glass);
  for (let x = -20; x <= 20; x += 5) box(0.3, 7, 0.3, std("#94a3b8"), x, 7.5, -11.6, g);
  const plane = new THREE.Group(); plane.position.set(-8, 7.2, -11.5); g.add(plane);
  const fus = new THREE.Mesh(new THREE.CapsuleGeometry(0.9, 9, 6, 12), std("#F5F7FA")); fus.rotation.z = Math.PI / 2; plane.add(fus);
  box(1.2, 0.2, 7, std("#0066DE"), 0, -0.2, 0, plane).rotation.y = 0; box(1.4, 2.2, 0.25, std("#0066DE"), 5, 1.2, 0, plane);
  // the departures board on two posts
  const B = new THREE.Group(); B.position.set(0, 0, -7.5); g.add(B);
  for (const x of [-5.5, 5.5]) box(0.5, 6, 0.5, std("#334155"), x, 3, 0, B);
  box(15, 8.6, 0.6, std("#1f2937"), 0, 9.2, 0, B);
  const bd = new Dyn(1600, 900);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(14.2, 8.0), new THREE.MeshBasicMaterial({ map: bd.tex, toneMapped: false })); scr.position.set(0, 9.2, 0.31); B.add(scr);
  const bglow = sprite(ET.glow, 22, B); bglow.position.set(0, 9.2, 1.5); bglow.material.opacity = 0.35;
  // check-in counters
  for (const x of [-12, -7, 7, 12]) { box(4, 1.4, 1.6, std("#0B1E3F"), x, 0.7, -3.5, g); box(4.2, 0.15, 1.8, std("#F5F7FA"), x, 1.48, -3.5, g); }
  // travellers with suitcases
  const R = rng(808), people = [];
  for (let i = 0; i < 12; i++) {
    const p = person(500 + i, false); p.obj.scale.setScalar(1.6); g.add(p.obj);
    const bag = box(0.6, 0.8, 0.35, std(["#FF8A00", "#22C55E", "#E23B3B", "#8B5CF6"][i % 4]), 0.6, 0.4, 0, p.obj);
    const x0 = -15 + (i % 6) * 6 + R() * 2, z0 = (i < 6 ? 0.5 : 5) + R() * 2, vx = (R() < 0.5 ? -1 : 1) * (0.9 + R() * 0.8);
    const q = topSprite(TEX.what, 1.6, g); q.visible = false;
    people.push({ p, bag, x0, z0, vx, ph: R() * 6, q, i });
  }
  return { group: g, bd, people, plane };
}

// ---------------------------------------------------------------- hospital extras on the #08 ward
export function addWardRecord(ward) {
  const g = ward.group;
  ward.torch.visible = false; ward.spot.visible = false;
  ward.mon.position.set(-5.6, 0, -5.4); ward.mon.rotation.y = 0.5;
  const rd = new Dyn(1024, 672); ward.scrMat.map = rd.tex; ward.scrMat.needsUpdate = true; ward.monGlow.material.opacity = 0.5;
  ward.doc.obj.position.set(7.4, 0, 0.4); ward.doc.obj.rotation.y = -2.2;
  const pill = topSprite(canvasTex(256, 256, (c) => { c.fillStyle = "#F5F7FA"; rr(c, 40, 40, 176, 176, 40); c.fill(); c.fillStyle = "#FF8A00"; rr(c, 70, 104, 116, 48, 24); c.fill(); c.fillStyle = "#fff"; c.fillRect(126, 104, 4, 48); }), 0.6, ward.doc.obj);
  pill.position.set(0.45, 1.3, 0.45); pill.visible = true; pill.material.depthTest = true;
  const stop = topSprite(TEX.bang, 1.5, g); stop.visible = false;
  const warn = sprite(ET.red, 9, g); warn.position.set(-2, 8.4, -7.4); warn.visible = false;
  return { rd, pill, stop, warn };
}

// ---------------------------------------------------------------- inside the computer: bit highway leading into the "kamus"
export function buildBitWorld(scene, at) {
  const g = new THREE.Group(); g.position.copy(at); scene.add(g);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(160, 80), new THREE.MeshBasicMaterial({ map: HT.grid, toneMapped: false })); fl.rotation.x = -Math.PI / 2; HT.grid.repeat.set(40, 20); g.add(fl);
  const LANES = [-6, -3.6, -1.2, 1.2, 3.6, 6], X0 = -70, X1 = 14, R = rng(4242);
  const strips = LANES.map((z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(X1 - X0, 0.08, 0.5), glowMat("#00C2FF", 0.55)); m.position.set((X0 + X1) / 2, 0.05, z); g.add(m); return m; });
  const bits = [];
  LANES.forEach((z, li) => { for (let k = 0; k < 26; k++) { const one = R() < 0.5, s = sprite(one ? HT.b1 : HT.b0, 1.5, g); s.visible = false; bits.push({ s, z, x0: X0 + R() * (X1 - X0), y: 0.9 + R() * 0.6, sp: 5 + R() * 3, li }); } });
  // floating letters the computer "does not understand"
  const letters = [HT.A, HT.B, HT.C].map((t, i) => { const s = topSprite(t, 3.4, g); s.position.set(-26 + i * 4.2, 6.6, 0); s.visible = false; const x = topSprite(ET.x, 1.5, g); x.position.copy(s.position).add(V(1.3, -1.2, 0.3)); x.visible = false; return { s, x }; });
  const big0 = topSprite(HT.w0, 6, g), big1 = topSprite(HT.w1, 6, g); big0.position.set(-21, 6.2, 0); big1.position.set(-15, 6.2, 0); big0.visible = big1.visible = false;
  // the "kamus" (code table) at the end of the highway
  const KM = new THREE.Group(); KM.position.set(24, 0, 0); g.add(KM);
  const frameM = std("#1e293b", { emissive: new THREE.Color("#00C2FF"), emissiveIntensity: 0.5 });
  const rack = new THREE.Group(); rack.position.set(0, 6, -3); KM.add(rack);
  for (const x of [-5.4, 5.4]) box(0.4, 6, 0.4, std("#1e293b"), x, 3, -3, KM);
  for (const x of [-5.4, 5.4]) box(0.5, 11, 1.4, frameM, x, 5.5, 0, rack);
  for (const y of [0.3, 11]) box(11.3, 0.5, 1.4, frameM, 0, y, 0, rack);
  const cards = HT.cards.map((c, i) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 1.8), new THREE.MeshBasicMaterial({ map: c.on, transparent: true, toneMapped: false }));
    const col = i % 2, row = Math.floor(i / 2); m.position.set(col ? 2.5 : -2.5, 9.0 - row * 2.3, 0.75); rack.add(m);
    return { m, c, i, base: m.position.clone() };
  });
  const rackGlow = sprite(ET.glow, 26, rack); rackGlow.position.set(0, 5.5, -0.5); rackGlow.material.opacity = 0.35;
  // key "A" (left), the letter it means (above), the number it really is (right)
  const key = new THREE.Group(); key.position.set(-3.6, 0, 5); KM.add(key);
  const capMats = [std("#cbd5e1"), std("#cbd5e1"), new THREE.MeshStandardMaterial({ map: HT.kA, roughness: 0.6 }), std("#cbd5e1"), std("#cbd5e1"), std("#cbd5e1")];
  const cap = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.2, 3.6), capMats); cap.position.y = 0.9; cap.castShadow = true; key.add(cap);
  box(4.2, 0.4, 4.2, std("#334155"), 0, 0.2, 0, key);
  const letA = topSprite(HT.A, 4.2, KM); letA.position.set(-3.6, 4.4, 5); letA.visible = false;
  const n65 = topSprite(HT.n65, 1, KM); n65.position.set(3.6, 4.4, 5); n65.visible = false;
  const bin = topSprite(HT.bin, 1, KM); bin.position.set(3.6, 1.6, 5); bin.visible = false;
  const q = topSprite(TEX.what, 2.4, KM); q.position.set(-3.6, 4.6, 5); q.visible = false;
  // light beams key -> card A -> 65
  const beamM = glowMat("#00C2FF", 0.0);
  const beam = (a, b) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 1, 8), beamM); const mid = a.clone().lerp(b, 0.5); m.position.copy(mid); m.scale.set(1, a.distanceTo(b), 1); m.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); KM.add(m); return m; };
  const CA = V(-2.5, 15.0, -2.25);
  const beams = [beam(V(-3.6, 1.6, 5), CA), beam(CA, V(3.6, 5.6, 5))];
  // "hai": numbers fly in, letters fly out
  const fly = [[HT.n104, HT.lh], [HT.n97, HT.la], [HT.n105, HT.li]].map(([n, l], i) => { const sn = topSprite(n, 1, KM), sl = topSprite(l, 1, KM); sn.visible = sl.visible = false; return { sn, sl, i }; });
  return { group: g, KM, bits, strips, letters, big0, big1, rack, cards, rackGlow, frameM, cap, key, letA, n65, bin, q, beams, beamM, fly, X0, X1 };
}
