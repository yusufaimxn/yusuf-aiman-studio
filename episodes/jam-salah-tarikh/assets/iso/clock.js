// Clock / date world pieces for "Apa Jadi Kalau Jam dekat Semua Komputer Salah Tarikh?" (#16). Generic, no real brands.
// Builds on kit.js (std, box, person, sprite) and elec.js (city, ET textures).
import * as THREE from "../vendor/three.module.js";
import { std, box, canvasTex, rr, FONT, person, sprite, rng, TEX } from "./kit.js";
import { ET } from "./elec.js";

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const glowMat = (c, o = 1) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, toneMapped: false, depthWrite: false });
const cyl = (r, h, mat, seg = 16) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), mat); m.castShadow = true; m.receiveShadow = true; return m; };
const topSprite = (tex, s, parent) => { const m = sprite(tex, s, parent); m.material.depthTest = false; m.renderOrder = 12; m.visible = false; return m; };
const screen = (w, h, map, parent) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map, toneMapped: false })); if (parent) parent.add(m); return m; };
const C = { blue: "#0066DE", navy: "#0B1E3F", cyan: "#00C2FF", orange: "#FF8A00", light: "#F5F7FA", red: "#FF4D5E", green: "#22C55E" };
const center = (g) => { g.textAlign = "center"; g.textBaseline = "middle"; };

// ---------------------------------------------------------------- textures
// a floating date screen over a building: good = cyan clock, bad = red wrong date
export const dateTex = (txt, bad, sub) => canvasTex(512, 256, (g) => {
  g.fillStyle = bad ? "#3a0a12" : C.navy; rr(g, 6, 6, 500, 244, 34); g.fill();
  g.strokeStyle = bad ? C.red : C.cyan; g.lineWidth = 10; rr(g, 14, 14, 484, 228, 28); g.stroke();
  center(g); g.fillStyle = bad ? "#ffd2d7" : "#d9f6ff"; g.font = FONT(sub ? 92 : 104); g.fillText(txt, 256, sub ? 108 : 132);
  if (sub) { g.fillStyle = bad ? C.red : C.cyan; g.font = FONT(56, 700); g.fillText(sub, 256, 196); }
});
// wall/desk calendar page
const MONTHS = ["JAN", "FEB", "MAC", "APR", "MEI", "JUN", "JUL", "OGO", "SEP", "OKT", "NOV", "DIS"];
export const calTex = (day, mon, year, bad) => canvasTex(512, 512, (g) => {
  g.fillStyle = "#ffffff"; rr(g, 8, 8, 496, 496, 40); g.fill();
  g.fillStyle = bad ? C.red : C.blue; rr(g, 8, 8, 496, 140, 40); g.fill(); g.fillRect(8, 100, 496, 48);
  center(g); g.fillStyle = "#fff"; g.font = FONT(84); g.fillText(mon, 256, 84);
  g.fillStyle = bad ? "#b91c1c" : C.navy; g.font = FONT(230); g.fillText(String(day), 256, 318);
  g.fillStyle = bad ? C.red : "#475569"; g.font = FONT(64, 700); g.fillText(String(year), 256, 452);
  g.fillStyle = "#cbd5e1"; for (const x of [150, 362]) { g.beginPath(); g.arc(x, 20, 14, 0, 7); g.fill(); }
});
const R0 = rng(1616);
export const CAL_SPIN = Array.from({ length: 10 }, (_, i) => calTex(1 + Math.floor(R0() * 28), MONTHS[Math.floor(R0() * 12)], i % 2 ? 1970 : 2027, false));
export const CAL_BAD = calTex(1, "JAN", 1970, true);
export const CAL_OK = calTex(29, "NOV", 2026, false);
const tickTex = canvasTex(256, 256, (g) => { g.fillStyle = C.green; g.beginPath(); g.arc(128, 128, 118, 0, 7); g.fill(); g.strokeStyle = "#fff"; g.lineWidth = 28; g.lineCap = "round"; g.lineJoin = "round"; g.beginPath(); g.moveTo(76, 132); g.lineTo(112, 168); g.lineTo(184, 92); g.stroke(); });
const clockIc = (bg, ring = "#fff") => canvasTex(256, 256, (g) => {
  g.fillStyle = bg; g.beginPath(); g.arc(128, 128, 118, 0, 7); g.fill();
  g.strokeStyle = ring; g.lineWidth = 16; g.beginPath(); g.arc(128, 128, 80, 0, 7); g.stroke();
  g.lineCap = "round"; g.lineWidth = 16; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 72); g.moveTo(128, 128); g.lineTo(166, 146); g.stroke();
});
const atomTex = canvasTex(256, 256, (g) => {
  g.fillStyle = C.navy; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill();
  g.strokeStyle = C.cyan; g.lineWidth = 10; for (const a of [0, Math.PI / 3, -Math.PI / 3]) { g.save(); g.translate(128, 128); g.rotate(a); g.beginPath(); g.ellipse(0, 0, 92, 34, 0, 0, 7); g.stroke(); g.restore(); }
  g.fillStyle = C.orange; g.beginPath(); g.arc(128, 128, 20, 0, 7); g.fill();
});
// phone screens (512 x 1024)
const phoneBase = (g, top) => { g.fillStyle = top; rr(g, 0, 0, 512, 1024, 60); g.fill(); g.fillStyle = "rgba(0,0,0,0.35)"; rr(g, 196, 26, 120, 30, 15); g.fill(); };
const urlBar = (g, lock) => { g.fillStyle = "#e2e8f0"; rr(g, 30, 90, 452, 84, 42); g.fill(); g.fillStyle = lock; rr(g, 58, 112, 34, 30, 6); g.fill(); g.strokeStyle = lock; g.lineWidth = 7; g.beginPath(); g.arc(75, 112, 12, Math.PI, 0); g.stroke(); g.fillStyle = "#64748b"; rr(g, 112, 120, 250, 24, 12); g.fill(); };
export const SCR = {
  web: canvasTex(512, 1024, (g) => {
    phoneBase(g, "#ffffff"); urlBar(g, C.green);
    g.fillStyle = C.blue; rr(g, 30, 210, 452, 260, 26); g.fill();
    g.fillStyle = "#fff"; g.font = FONT(46); center(g); g.fillText("SELAMAT DATANG", 256, 340);
    g.fillStyle = "#cbd5e1"; for (let i = 0; i < 5; i++) { rr(g, 30, 510 + i * 70, i % 2 ? 300 : 452, 36, 18); g.fill(); }
    g.fillStyle = C.orange; rr(g, 30, 880, 452, 86, 43); g.fill();
  }),
  warn: canvasTex(512, 1024, (g) => {
    phoneBase(g, "#b91c1c"); urlBar(g, C.red);
    g.fillStyle = "#fff"; g.beginPath(); g.moveTo(256, 250); g.lineTo(380, 300); g.quadraticCurveTo(380, 470, 256, 540); g.quadraticCurveTo(132, 470, 132, 300); g.closePath(); g.fill();
    center(g); g.fillStyle = "#b91c1c"; g.font = FONT(180); g.fillText("!", 256, 400);
    g.fillStyle = "#fff"; g.font = FONT(60); g.fillText("SAMBUNGAN", 256, 640); g.fillText("TAK SELAMAT", 256, 712);
    g.font = FONT(36, 600); g.fillStyle = "#fecaca"; g.fillText("Jam peranti anda salah", 256, 800);
    g.fillStyle = "rgba(255,255,255,0.9)"; rr(g, 90, 870, 332, 86, 43); g.fill(); g.fillStyle = "#b91c1c"; g.font = FONT(40); g.fillText("KEMBALI", 256, 914);
  }),
  otp: canvasTex(512, 1024, (g) => {
    phoneBase(g, "#0B1E3F"); center(g);
    g.fillStyle = C.cyan; g.font = FONT(52); g.fillText("BANK", 256, 170);
    g.fillStyle = "#fff"; g.font = FONT(44, 700); g.fillText("Masukkan kod OTP", 256, 330);
    for (let i = 0; i < 6; i++) { g.fillStyle = "#1e3a8a"; rr(g, 40 + i * 74, 400, 62, 100, 14); g.fill(); g.fillStyle = "#fff"; g.font = FONT(64); g.fillText("482913"[i], 71 + i * 74, 452); }
    g.fillStyle = C.blue; rr(g, 60, 820, 392, 100, 50); g.fill(); g.fillStyle = "#fff"; g.font = FONT(44); g.fillText("LOG MASUK", 256, 872);
  }),
  otpBad: canvasTex(512, 1024, (g) => {
    phoneBase(g, "#0B1E3F"); center(g);
    g.fillStyle = C.cyan; g.font = FONT(52); g.fillText("BANK", 256, 170);
    g.fillStyle = "#fff"; g.font = FONT(44, 700); g.fillText("Masukkan kod OTP", 256, 330);
    for (let i = 0; i < 6; i++) { g.fillStyle = "#334155"; rr(g, 40 + i * 74, 400, 62, 100, 14); g.fill(); g.fillStyle = "#64748b"; g.font = FONT(64); g.fillText("482913"[i], 71 + i * 74, 452); }
    g.strokeStyle = C.red; g.lineWidth = 10; g.beginPath(); g.moveTo(30, 450); g.lineTo(482, 450); g.stroke();
    g.fillStyle = C.red; rr(g, 40, 560, 432, 150, 28); g.fill(); g.fillStyle = "#fff"; g.font = FONT(54); g.fillText("KOD EXPIRED", 256, 618); g.font = FONT(34, 600); g.fillText("Login ditolak", 256, 672);
    g.fillStyle = "#475569"; rr(g, 60, 820, 392, 100, 50); g.fill(); g.fillStyle = "#cbd5e1"; g.font = FONT(44); g.fillText("LOG MASUK", 256, 872);
  }),
  // card terminal (512 x 384)
  term0: canvasTex(512, 384, (g) => { g.fillStyle = "#0B1E3F"; g.fillRect(0, 0, 512, 384); center(g); g.fillStyle = C.cyan; g.font = FONT(58); g.fillText("MASUKKAN", 256, 150); g.fillText("KAD", 256, 230); }),
  term1: canvasTex(512, 384, (g) => { g.fillStyle = "#0B1E3F"; g.fillRect(0, 0, 512, 384); center(g); g.fillStyle = "#fff"; g.font = FONT(56); g.fillText("SEMAK...", 256, 192); }),
  term2: canvasTex(512, 384, (g) => { g.fillStyle = "#b91c1c"; g.fillRect(0, 0, 512, 384); center(g); g.fillStyle = "#fff"; g.font = FONT(84); g.fillText("DITOLAK", 256, 150); g.font = FONT(42, 700); g.fillText("Kad tamat tempoh", 256, 260); }),
  card: canvasTex(512, 320, (g) => { const gr = g.createLinearGradient(0, 0, 512, 320); gr.addColorStop(0, C.blue); gr.addColorStop(1, C.cyan); g.fillStyle = gr; rr(g, 0, 0, 512, 320, 30); g.fill(); g.fillStyle = "#facc15"; rr(g, 50, 110, 90, 70, 12); g.fill(); g.fillStyle = "#fff"; g.font = FONT(34, 600); g.fillText("•••• •••• •••• 2468", 50, 250); g.font = FONT(30, 700); g.fillText("SAH SAMPAI 08/28", 50, 60); }),
  // bedside alarm (256 x 128)
  alarmOn: canvasTex(256, 128, (g) => { g.fillStyle = "#04121c"; g.fillRect(0, 0, 256, 128); center(g); g.fillStyle = C.cyan; g.font = FONT(80); g.fillText("07:00", 128, 68); }),
  alarmBad: canvasTex(256, 128, (g) => { g.fillStyle = "#1c0408"; g.fillRect(0, 0, 256, 128); center(g); g.fillStyle = C.red; g.font = FONT(80); g.fillText("--:--", 128, 68); }),
  week: canvasTex(1024, 512, (g) => {
    g.fillStyle = "#fff"; rr(g, 0, 0, 1024, 512, 30); g.fill(); g.fillStyle = C.blue; rr(g, 0, 0, 1024, 90, 30); g.fill(); g.fillRect(0, 50, 1024, 40);
    center(g); g.fillStyle = "#fff"; g.font = FONT(48); g.fillText("KALENDAR", 512, 48);
    const D = ["IS", "SE", "RA", "KH", "JU", "SA", "AH"]; g.font = FONT(36, 700);
    D.forEach((d, i) => { g.fillStyle = "#475569"; g.fillText(d, 74 + i * 146, 130); g.strokeStyle = "#e2e8f0"; g.lineWidth = 4; g.strokeRect(8 + i * 146, 160, 132, 336); });
  }),
  cert: (ok) => canvasTex(512, 320, (g) => {
    g.fillStyle = "#fff"; rr(g, 6, 6, 500, 308, 30); g.fill(); g.strokeStyle = ok ? C.green : C.red; g.lineWidth = 12; rr(g, 14, 14, 484, 292, 24); g.stroke();
    g.fillStyle = ok ? C.green : C.red; g.beginPath(); g.arc(90, 110, 46, 0, 7); g.fill(); g.fillStyle = "#fff"; rr(g, 70, 102, 40, 34, 6); g.fill(); g.strokeStyle = "#fff"; g.lineWidth = 8; g.beginPath(); g.arc(90, 102, 13, Math.PI, 0); g.stroke();
    g.fillStyle = C.navy; g.font = FONT(50); g.fillText("SIJIL WEBSITE", 156, 128);
    g.fillStyle = ok ? "#166534" : "#b91c1c"; g.font = FONT(42, 700); g.fillText(ok ? "Masih sah" : "Belum sah?", 50, 240);
  }),
  otpCard: (ok) => canvasTex(512, 320, (g) => {
    g.fillStyle = "#fff"; rr(g, 6, 6, 500, 308, 30); g.fill(); g.strokeStyle = ok ? C.green : C.red; g.lineWidth = 12; rr(g, 14, 14, 484, 292, 24); g.stroke();
    g.fillStyle = C.navy; g.font = FONT(50); g.fillText("KOD OTP", 50, 110);
    g.fillStyle = ok ? C.blue : "#94a3b8"; g.font = FONT(70); g.fillText("482 913", 50, 200);
    g.fillStyle = ok ? "#166534" : "#b91c1c"; g.font = FONT(40, 700); g.fillText(ok ? "Masih baru" : "Dah expired", 50, 272);
  }),
};
export const CT_TEX = {
  tick: tickTex, x: ET.x, what: TEX.what, clock: clockIc(C.blue), clockBad: clockIc("#b91c1c"), atom: atomTex, glow: ET.glow, red: ET.red,
  good: dateTex("08:00", false, "HARI INI"),
  bad: [dateTex("01 JAN", true, "1970"), dateTex("14 JUN", true, "2027"), dateTex("03 MAC", true, "1970"), dateTex("29 OKT", true, "2027"), dateTex("??:??", true, "SALAH")],
  board: (rowsBad) => null,
};

// ---------------------------------------------------------------- city additions: calendar tower on the plaza + date screens over buildings
export function addCityClock(city) {
  const g = city.group;
  const tw = new THREE.Group(); g.add(tw);
  box(3.4, 0.6, 3.4, std("#94a3b8"), 0, 0.3, 0, tw);
  box(2.2, 9, 2.2, std("#e2e8f0"), 0, 4.8, 0, tw);
  box(4.6, 4.6, 4.6, std(C.navy), 0, 11.6, 0, tw);
  box(4.9, 0.4, 4.9, std(C.blue), 0, 14.1, 0, tw);
  // two visible faces (+z, +x) each carry a calendar page
  const pageM = new THREE.MeshBasicMaterial({ map: CAL_OK, toneMapped: false });
  const pz = new THREE.Mesh(new THREE.PlaneGeometry(4.1, 4.1), pageM); pz.position.set(0, 11.6, 2.32); tw.add(pz);
  const px = new THREE.Mesh(new THREE.PlaneGeometry(4.1, 4.1), pageM); px.position.set(2.32, 11.6, 0); px.rotation.y = Math.PI / 2; tw.add(px);
  const ring = sprite(ET.glow, 9, tw); ring.position.set(0, 11.6, 0); ring.material.opacity = 0;
  const towerWhat = topSprite(TEX.what, 1, g);
  // date screens over the taller buildings
  const tall = city.blds.filter((b) => b.h > 9 && Math.abs(b.x) < 34 && Math.abs(b.z) < 34).slice(0, 16);
  const screens = tall.map((b, i) => {
    const s = sprite(CT_TEX.good, 1, g); s.material.depthTest = false; s.renderOrder = 8; s.position.set(b.x, b.h + 2.4, b.z); s.visible = false;
    return { s, b, i, bad: CT_TEX.bad[i % CT_TEX.bad.length] };
  });
  return { tower: tw, pageM, pz, px, ring, towerWhat, screens, TOP: V(0, 11.6, 0) };
}

// ---------------------------------------------------------------- big phone on a desk (website warning, then OTP)
export function buildPhone(scene, at) {
  const g = new THREE.Group(); g.position.copy(at); scene.add(g);
  box(80, 1, 60, std("#dbe4ef"), 0, -0.5, 0, g);
  box(16, 0.8, 9, std("#a16207"), 0, 0.4, 0, g); // desk
  const ph = new THREE.Group(); ph.position.set(0, 0.8, 0.4); g.add(ph);
  ph.rotation.y = 0.46;
  const body = box(4.6, 9.2, 0.45, std("#111827", { metalness: 0.3, roughness: 0.35 }), 0, 4.75, 0, ph); body.rotation.x = -0.12;
  const scr = screen(4.2, 8.4, SCR.web, body); scr.position.set(0, 0, 0.235);
  const stand = box(2.4, 0.3, 2.4, std("#334155"), 0, 0.15, -0.9, ph);
  // props on the desk
  const mug = cyl(0.55, 1.1, std(C.orange), 16); mug.position.set(-5.2, 1.35, 1.8); g.add(mug);
  box(3.6, 0.2, 2.4, std("#e5e7eb"), 5, 0.9, 1.6, g);
  const shield = topSprite(ET.x, 1, g), what = topSprite(TEX.what, 1, g);
  const otpX = topSprite(ET.x, 1, g), clock = topSprite(CT_TEX.clockBad, 1, g);
  return { group: g, ph, body, scr, shield, what, otpX, clock };
}

// ---------------------------------------------------------------- shop counter with a card terminal
export function buildCounter(scene, at) {
  const g = new THREE.Group(); g.position.copy(at); scene.add(g);
  box(80, 1, 60, std("#e8e2d8"), 0, -0.5, 0, g);
  box(30, 10, 0.5, std("#fef3c7"), 0, 5, -6, g); // back wall
  for (let k = 0; k < 3; k++) { box(10, 0.25, 1.4, std("#a16207"), -6, 2.6 + k * 2.2, -5.2, g); for (let j = 0; j < 7; j++) box(0.8, 1.3, 0.8, std(["#E23B3B", "#22C55E", "#0066DE", "#FF8A00", "#F59E0B"][(j + k) % 5]), -10 + j * 1.3, 3.4 + k * 2.2, -5.2, g); }
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(8, 1.6), new THREE.MeshBasicMaterial({ map: TEX.kedai, transparent: true, toneMapped: false })); sign.position.set(5, 7.6, -5.7); g.add(sign);
  box(14, 2.6, 3.2, std("#0066DE"), 0, 1.3, 0, g); // counter
  box(14.4, 0.2, 3.6, std("#F5F7FA"), 0, 2.7, 0, g);
  const cashier = person(733, false); cashier.obj.position.set(-2.5, 0, -2.6); g.add(cashier.obj);
  const buyer = person(744, false); buyer.obj.position.set(3.6, 0, 3.2); buyer.obj.rotation.y = Math.PI; g.add(buyer.obj);
  // terminal
  const term = new THREE.Group(); term.position.set(1.2, 2.8, 0.4); term.rotation.y = 0.5; g.add(term);
  box(1.7, 0.35, 2.6, std("#1f2937"), 0, 0.18, 0, term);
  const head = box(1.7, 1.5, 0.35, std("#1f2937"), 0, 1.0, -0.9, term); head.rotation.x = -0.35;
  const tscr = screen(1.45, 1.1, SCR.term0, head); tscr.position.set(0, 0.05, 0.18);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) box(0.36, 0.06, 0.3, std("#94a3b8"), -0.45 + c * 0.45, 0.38, 0.1 + r * 0.42, term);
  const card = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.94), new THREE.MeshBasicMaterial({ map: SCR.card, transparent: true, toneMapped: false, side: THREE.DoubleSide })); term.add(card);
  const flash = sprite(ET.red, 3.5, term); flash.position.set(0, 1.1, -0.6); flash.visible = false;
  const bigX = topSprite(ET.x, 1, g), cal = topSprite(CAL_BAD, 1, g);
  return { group: g, term, tscr, card, flash, bigX, cal, cashier, buyer };
}

// ---------------------------------------------------------------- bedroom: silent alarm, meetings sliding to the wrong day
export function buildBedroom(scene, at) {
  const g = new THREE.Group(); g.position.copy(at); scene.add(g);
  box(80, 1, 60, std("#cbd5e1"), 0, -0.5, 0, g);
  box(16, 0.1, 14, std("#e0c9a6"), 0, 0.05, 0, g); // floor
  box(16, 9, 0.4, std("#dbeafe"), 0, 4.5, -7, g); // back wall
  box(0.4, 9, 14, std("#bfdbfe"), -8, 4.5, 0, g); // left wall
  // window with morning light on the left wall
  box(0.1, 3.2, 4, new THREE.MeshBasicMaterial({ color: "#fde68a", toneMapped: false }), -7.75, 5.4, 1.5, g);
  // bed
  box(5.4, 1.1, 8, std("#8b5e34"), -3.8, 0.55, -1.8, g);
  box(5.2, 0.6, 7.8, std("#f8fafc"), -3.8, 1.4, -1.8, g);
  box(5.2, 0.5, 5, std("#60a5fa"), -3.8, 1.75, -0.4, g); // blanket
  box(2.4, 0.5, 1.4, std("#fff"), -3.8, 1.9, -5, g); // pillow
  const sleeper = person(812, false); sleeper.obj.rotation.x = -Math.PI / 2; sleeper.obj.position.set(-3.8, 1.9, -5.4); g.add(sleeper.obj);
  // bedside table + alarm clock
  box(2.2, 2, 2, std("#a16207"), 0.4, 1, -5, g);
  const al = new THREE.Group(); al.position.set(0.4, 2, -5); al.rotation.y = 0.55; g.add(al);
  box(1.8, 1.1, 0.8, std("#334155"), 0, 0.55, 0, al);
  const alScr = screen(1.5, 0.75, SCR.alarmOn, al); alScr.position.set(0, 0.58, 0.41);
  const bells = [-0.6, 0.6].map((x) => { const b = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), std("#94a3b8", { metalness: 0.6 })); b.position.set(x, 1.15, 0); al.add(b); return b; });
  // wall calendar (week view) with meeting blocks
  const wk = new THREE.Mesh(new THREE.PlaneGeometry(8.6, 4.3), new THREE.MeshBasicMaterial({ map: SCR.week, toneMapped: false })); wk.position.set(3.4, 5.6, -6.78); g.add(wk);
  const cellX = (i) => 3.4 - 4.3 + (8 + i * 146 + 66) / 1024 * 8.6, cellY = (k) => 5.6 + 2.15 - (190 + k * 90) / 512 * 4.3;
  const meetM = (c) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false, transparent: true });
  const meets = [[1, 0, C.blue], [2, 1, C.orange], [3, 0, C.green], [4, 2, "#8B5CF6"], [5, 1, C.blue]].map(([d, k, col], j) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.62), meetM(col)); m.position.set(cellX(d), cellY(k), -6.74 + j * 0.002); g.add(m);
    return { m, d, k, col, to: [5, 6, 0, 1, 3][j] };
  });
  const zz = topSprite(ET.ic ? TEX.what : TEX.what, 1, g);
  const silentX = topSprite(ET.x, 1, g), bellIc = topSprite(CT_TEX.clockBad, 1, g);
  return { group: g, alScr, bells, meets, cellX, cellY, sleeper, silentX, bellIc, zz };
}

// ---------------------------------------------------------------- airport terminal: split-flap departure board in chaos
const FLIGHTS = [["YA 101", "KUL"], ["YA 205", "SIN"], ["YA 330", "BKK"], ["YA 412", "CGK"], ["YA 518", "MNL"], ["YA 624", "HKG"]];
const rowTex = (f, d, status, bad, time) => canvasTex(1024, 128, (g) => {
  g.fillStyle = "#0b1426"; g.fillRect(0, 0, 1024, 128); g.fillStyle = "#14213a"; g.fillRect(0, 120, 1024, 8);
  g.textBaseline = "middle"; g.font = FONT(58, 700);
  g.fillStyle = bad ? "#ffb4bd" : "#F5F7FA"; g.fillText(time, 24, 64); g.fillText(f, 230, 64); g.fillText(d, 500, 64);
  g.fillStyle = bad ? C.red : C.green; g.fillText(status, 690, 64);
});
export function buildAirport(scene, at) {
  const g = new THREE.Group(); g.position.copy(at); scene.add(g);
  box(90, 1, 60, std("#cbd5e1"), 0, -0.5, 0, g);
  box(30, 0.1, 18, std("#e2e8f0"), 0, 0.05, 0, g);
  for (let x = -14; x <= 14; x += 4) box(0.08, 0.12, 18, std("#cbd5e1"), x, 0.08, 0, g);
  box(30, 14, 0.4, std("#94a3b8"), 0, 7, -9, g); // back wall
  // glass wall on the left with a parked plane outside
  const glass = box(0.2, 10, 18, new THREE.MeshStandardMaterial({ color: "#7dd3fc", transparent: true, opacity: 0.35 }), -15, 5, 0, g); glass.castShadow = false;
  const plane = new THREE.Group(); plane.position.set(-24, 0, 0); g.add(plane);
  box(20, 2.6, 2.6, std("#F5F7FA"), 0, 3.4, 0, plane); box(5, 0.3, 16, std("#e2e8f0"), 1, 3.2, 0, plane); box(2.4, 3.6, 0.3, std(C.blue), -9, 5.6, 0, plane);
  // board
  const board = new THREE.Group(); board.position.set(2, 8.2, -8.7); board.scale.setScalar(0.66); g.add(board);
  box(17, 9.4, 0.5, std("#0f172a"), 0, 0, 0, board);
  const hdr = new THREE.Mesh(new THREE.PlaneGeometry(16, 1.3), new THREE.MeshBasicMaterial({ map: canvasTex(1024, 96, (gg) => { gg.fillStyle = C.blue; gg.fillRect(0, 0, 1024, 96); gg.fillStyle = "#fff"; gg.font = FONT(62); gg.textBaseline = "middle"; gg.fillText("BERLEPAS", 24, 50); }), toneMapped: false })); hdr.position.set(0, 3.9, 0.27); board.add(hdr);
  const times = ["08:10", "08:35", "09:00", "09:20", "09:45", "10:05"];
  const rows = FLIGHTS.map(([f, d], i) => {
    const ok = rowTex(f, d, "ON TIME", false, times[i]);
    const bads = [rowTex(f, d, "TANGGUH", true, "??:??"), rowTex(f, d, "BATAL", true, "--:--"), rowTex(f, d, "???", true, "1970"), rowTex(f, d, "TANGGUH", true, "2027")];
    const m = new THREE.Mesh(new THREE.PlaneGeometry(16, 1.15), new THREE.MeshBasicMaterial({ map: ok, toneMapped: false })); m.position.set(0, 2.6 - i * 1.25, 0.27); board.add(m);
    return { m, ok, bads, i };
  });
  const pax = []; const R = rng(55);
  for (let i = 0; i < 9; i++) { const p = person(1200 + i, i % 3 === 0); p.obj.position.set(-8 + (i % 5) * 3.6 + R(), 0, 1 + Math.floor(i / 5) * 3.6 + R()); p.obj.rotation.y = Math.PI + (R() - 0.5) * 0.6; g.add(p.obj); box(0.7, 1, 0.4, std(["#E23B3B", "#0066DE", "#FF8A00", "#22C55E"][i % 4]), 0.6, 0.5, 0.2, p.obj); pax.push(p); }
  const bangs = [0, 1, 2].map(() => topSprite(TEX.bang, 1, g));
  return { group: g, board, rows, pax, bangs };
}

// ---------------------------------------------------------------- inside the computer: the clock chip (RTC) checks certificates and OTP codes
export function buildChip(scene, at) {
  const g = new THREE.Group(); g.position.copy(at); scene.add(g);
  const pcb = canvasTex(512, 512, (gg) => { gg.fillStyle = "#0f5132"; gg.fillRect(0, 0, 512, 512); const r = rng(9); gg.strokeStyle = "rgba(212,166,58,0.55)"; gg.lineWidth = 5; for (let i = 0; i < 60; i++) { gg.beginPath(); let x = r() * 512, y = r() * 512; gg.moveTo(x, y); x += (r() - 0.5) * 160; gg.lineTo(x, y); y += (r() - 0.5) * 200; gg.lineTo(x, y); gg.stroke(); } gg.fillStyle = "rgba(220,180,90,0.7)"; for (let i = 0; i < 90; i++) { gg.beginPath(); gg.arc(r() * 512, r() * 512, 5, 0, 7); gg.fill(); } });
  pcb.wrapS = pcb.wrapT = THREE.RepeatWrapping; pcb.repeat.set(4, 4);
  const board = new THREE.Mesh(new THREE.BoxGeometry(60, 0.6, 60), [std("#0f5132"), std("#0f5132"), new THREE.MeshStandardMaterial({ map: pcb, roughness: 0.7 }), std("#0f5132"), std("#0f5132"), std("#0f5132")]); board.position.y = -0.3; board.receiveShadow = true; g.add(board);
  // other parts on the board (CPU, RAM sticks, capacitors)
  box(5, 0.6, 5, std("#1f2937"), -8, 0.3, -6, g); box(4, 0.25, 4, std("#94a3b8", { metalness: 0.7 }), -8, 0.72, -6, g);
  for (let k = 0; k < 3; k++) box(0.6, 1.6, 9, std("#14532d"), 6 + k * 1.3, 0.8, -7, g);
  const R = rng(3); for (let k = 0; k < 10; k++) { const c = cyl(0.35, 1, std("#1e3a8a"), 12); c.position.set(-12 + R() * 24, 0.5, 4 + R() * 6); g.add(c); }
  // the clock chip + quartz crystal + coin battery
  const chipTop = canvasTex(256, 256, (gg) => { gg.fillStyle = "#111827"; gg.fillRect(0, 0, 256, 256); gg.strokeStyle = "#334155"; gg.lineWidth = 8; gg.strokeRect(14, 14, 228, 228); gg.fillStyle = "#e2e8f0"; gg.font = FONT(78); gg.textAlign = "center"; gg.textBaseline = "middle"; gg.fillText("JAM", 128, 136); gg.beginPath(); gg.arc(44, 44, 10, 0, 7); gg.fill(); });
  const chipMat = new THREE.MeshStandardMaterial({ map: chipTop, roughness: 0.5, emissive: new THREE.Color(C.cyan), emissiveIntensity: 0 });
  const chip = box(3, 0.6, 3, [std("#111827"), std("#111827"), chipMat, std("#111827"), std("#111827"), std("#111827")], 0, 0.3, 0, g);
  const pinM = std("#d4d4d8", { metalness: 0.8, roughness: 0.3 });
  for (let i = 0; i < 6; i++) { const o = -1.25 + i * 0.5; box(0.2, 0.1, 0.5, pinM, o, 0.05, 1.7, g); box(0.2, 0.1, 0.5, pinM, o, 0.05, -1.7, g); }
  const xtal = new THREE.Mesh(new THREE.CapsuleGeometry(0.4, 1.4, 4, 12), std("#e5e7eb", { metalness: 0.8, roughness: 0.25 })); xtal.rotation.z = Math.PI / 2; xtal.position.set(3.4, 0.45, 0.4); xtal.castShadow = true; g.add(xtal);
  const coin = cyl(1.6, 0.5, std("#cbd5e1", { metalness: 0.8, roughness: 0.3 }), 28); coin.position.set(-0.2, 0.25, 4.2); g.add(coin);
  const glow = sprite(ET.glow, 5, g); glow.position.set(0, 1.2, 0); glow.visible = false;
  // links from the chip to the two things it checks
  const linkM = glowMat(C.cyan, 0);
  const links = [V(-5, 0, 0), V(5, 0, -0.5)].map((d) => { const m = new THREE.Mesh(new THREE.BoxGeometry(1, 0.12, 0.2), linkM.clone()); m.position.set(d.x / 2, 0.66, d.z / 2); m.scale.x = Math.hypot(d.x, d.z); m.rotation.y = -Math.atan2(d.z, d.x); g.add(m); return m; });
  const time = topSprite(CT_TEX.good, 1, g), timeBad = topSprite(CT_TEX.bad[0], 1, g);
  const cert = topSprite(SCR.cert(true), 1, g), certBad = topSprite(SCR.cert(false), 1, g);
  const otp = topSprite(SCR.otpCard(true), 1, g), otpBad = topSprite(SCR.otpCard(false), 1, g);
  const ticks = [topSprite(tickTex, 1, g), topSprite(tickTex, 1, g)], xs = [topSprite(ET.x, 1, g), topSprite(ET.x, 1, g)];
  return { group: g, chip, chipMat, xtal, coin, glow, links, time, timeBad, cert, certBad, otp, otpBad, ticks, xs };
}

// ---------------------------------------------------------------- atomic clock tower above the clouds, keeping every computer in sync
export function buildAtom(scene, at) {
  const g = new THREE.Group(); g.position.copy(at); scene.add(g);
  const cloudM = std("#f8fafc"), R = rng(77);
  box(120, 1, 120, std("#bfdbfe"), 0, -0.5, 0, g);
  for (let i = 0; i < 40; i++) { const c = new THREE.Mesh(new THREE.SphereGeometry(1.5 + R() * 2.5, 10, 8), cloudM); const a = R() * 7, r = 4 + R() * 26; c.position.set(Math.cos(a) * r, 0.2, Math.sin(a) * r); c.scale.y = 0.45; c.receiveShadow = true; g.add(c); }
  // tower
  box(4, 1, 4, std("#334155"), 0, 0.5, 0, g);
  const shaft = cyl(1.1, 12, std("#e2e8f0"), 12); shaft.position.y = 6.5; g.add(shaft);
  const pod = new THREE.Mesh(new THREE.SphereGeometry(2.2, 18, 14), std(C.navy, { emissive: new THREE.Color(C.cyan), emissiveIntensity: 0.4 })); pod.position.y = 13.5; pod.castShadow = true; g.add(pod);
  const atom = sprite(atomTex, 5.2, g); atom.position.set(0, 13.5, 0); atom.material.depthTest = false; atom.renderOrder = 9;
  const halo = sprite(ET.glow, 10, g); halo.position.set(0, 13.5, 0);
  // pulse rings
  const pulses = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.RingGeometry(0.94, 1, 72), glowMat(C.cyan, 0)); m.rotation.x = -Math.PI / 2; m.position.y = 1.4; g.add(m); return m; });
  // computers in a ring
  const goodS = canvasTex(256, 160, (gg) => { gg.fillStyle = C.blue; gg.fillRect(0, 0, 256, 160); gg.fillStyle = "#fff"; gg.font = FONT(64); gg.textAlign = "center"; gg.textBaseline = "middle"; gg.fillText("08:00", 128, 84); });
  const badS = ["1970", "2027", "??:??", "1970"].map((s) => canvasTex(256, 160, (gg) => { gg.fillStyle = "#b91c1c"; gg.fillRect(0, 0, 256, 160); gg.fillStyle = "#fff"; gg.font = FONT(64); gg.textAlign = "center"; gg.textBaseline = "middle"; gg.fillText(s, 128, 84); }));
  const pcs = Array.from({ length: 8 }, (_, i) => {
    const a = (i / 8) * Math.PI * 2 + 0.3, r = 12, p = new THREE.Group(); p.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); g.add(p);
    box(2.6, 1.4, 2.6, std("#94a3b8"), 0, 0.7, 0, p); box(0.4, 1.2, 0.4, std("#334155"), 0, 2, 0, p);
    const mon = new THREE.Group(); mon.position.y = 3.6; mon.rotation.y = Math.PI / 4; p.add(mon);
    box(3.4, 2.2, 0.3, std("#111827"), 0, 0, 0, mon);
    const s = new THREE.Mesh(new THREE.PlaneGeometry(3.1, 1.9), new THREE.MeshBasicMaterial({ map: goodS, toneMapped: false })); s.position.z = 0.16; mon.add(s);
    const link = new THREE.Mesh(new THREE.BoxGeometry(1, 0.14, 0.14), glowMat(C.cyan, 0)); g.add(link);
    const from = V(0, 12, 0), to = V(p.position.x, 4.8, p.position.z), mid = from.clone().lerp(to, 0.5), d = to.clone().sub(from);
    link.position.copy(mid); link.scale.x = d.length(); link.quaternion.setFromUnitVectors(V(1, 0, 0), d.clone().normalize());
    const q = topSprite(TEX.what, 1, g); q.position.set(p.position.x, 7, p.position.z);
    return { p, s, link, i, good: goodS, bad: badS[i % 4], q };
  });
  return { group: g, atom, halo, pod, pulses, pcs };
}
