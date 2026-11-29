// Data-centre pieces for "Apa Jadi Kalau Semua Data Center Kepanasan?" (generic, no real brands).
// Builders return groups + handles; iso.js animates them as pure functions of time.
import * as THREE from "../vendor/three.module.js";
import { std, box, canvasTex, rr, FONT, person, sprite, rng, TEX } from "./kit.js";
import { ET } from "./elec.js";
import { Dyn } from "./huruf.js";

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const cyl = (r, h, mat, seg = 16) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), mat); m.castShadow = true; m.receiveShadow = true; return m; };
const topSprite = (tex, s, parent) => { const m = sprite(tex, s, parent); m.material.depthTest = false; m.renderOrder = 10; return m; };
const glowMat = (c, o = 1) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, toneMapped: false, depthWrite: false });
const txt = (g, s, x, y, px, col, wt = 800, align = "left", fam = "Sora") => { g.font = `${wt} ${px}px ${fam}, Inter, sans-serif`; g.fillStyle = col; g.textAlign = align; g.textBaseline = "alphabetic"; g.fillText(s, x, y); };

// ---------------------------------------------------------------- textures
const radial = (c0, c1) => canvasTex(256, 256, (g) => { const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, c0); gr.addColorStop(0.45, c1); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); });
const hazeTex = canvasTex(256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, "rgba(255,150,60,0.55)"); gr.addColorStop(1, "rgba(255,120,40,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = "rgba(255,240,210,0.75)"; g.lineWidth = 9; g.lineCap = "round";
  for (const x of [84, 128, 172]) { g.beginPath(); for (let y = 200; y > 50; y -= 6) g.lineTo(x + Math.sin(y / 18) * 12, y); g.stroke(); }
});
const coldTex = radial("rgba(170,235,255,0.95)", "rgba(0,194,255,0.45)");
const hotTex = radial("rgba(255,190,120,0.95)", "rgba(255,77,40,0.45)");
const sunTex = canvasTex(256, 256, (g) => { const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, "rgba(255,255,235,1)"); gr.addColorStop(0.28, "rgba(255,230,140,1)"); gr.addColorStop(0.42, "rgba(255,170,60,0.55)"); gr.addColorStop(1, "rgba(255,140,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); });
const cloudTex = canvasTex(512, 320, (g) => {
  g.fillStyle = "rgba(11,30,63,0.18)"; for (const [x, y, r] of [[150, 200, 92], [260, 160, 120], [370, 205, 90], [260, 230, 100]]) { g.beginPath(); g.arc(x, y + 12, r, 0, 7); g.fill(); }
  g.fillStyle = "#ffffff"; for (const [x, y, r] of [[150, 190, 92], [260, 150, 120], [370, 195, 90], [260, 220, 100]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  g.fillStyle = "#dbeafe"; g.fillRect(80, 236, 360, 40); g.fillStyle = "#ffffff"; g.fillRect(70, 200, 380, 50);
});
const dropTex = canvasTex(128, 160, (g) => { g.fillStyle = "#7dd3fc"; g.beginPath(); g.moveTo(64, 10); g.quadraticCurveTo(116, 90, 104, 110); g.arc(64, 106, 40, 0.1, Math.PI - 0.1); g.quadraticCurveTo(12, 90, 64, 10); g.fill(); g.fillStyle = "rgba(255,255,255,0.8)"; g.beginPath(); g.ellipse(48, 100, 10, 18, -0.4, 0, 7); g.fill(); });
const billTex = canvasTex(256, 128, (g) => { g.fillStyle = "#16a34a"; rr(g, 6, 6, 244, 116, 14); g.fill(); g.strokeStyle = "#bbf7d0"; g.lineWidth = 6; rr(g, 18, 18, 220, 92, 10); g.stroke(); g.fillStyle = "#bbf7d0"; g.beginPath(); g.arc(128, 64, 26, 0, 7); g.fill(); g.fillStyle = "#16a34a"; g.font = FONT(36); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("RM", 128, 66); });
const icon = (kind, bg) => canvasTex(256, 256, (g) => {
  g.fillStyle = bg; rr(g, 10, 10, 236, 236, 52); g.fill(); g.fillStyle = "#fff"; g.strokeStyle = "#fff"; g.lineWidth = 18; g.lineCap = "round"; g.lineJoin = "round";
  if (kind === "play") { g.beginPath(); g.moveTo(98, 70); g.lineTo(186, 128); g.lineTo(98, 186); g.closePath(); g.fill(); }
  if (kind === "heart") { g.beginPath(); g.moveTo(128, 196); g.bezierCurveTo(40, 140, 50, 64, 100, 64); g.bezierCurveTo(118, 64, 128, 80, 128, 92); g.bezierCurveTo(128, 80, 138, 64, 156, 64); g.bezierCurveTo(206, 64, 216, 140, 128, 196); g.fill(); }
  if (kind === "bell") { g.beginPath(); g.moveTo(70, 176); g.lineTo(186, 176); g.lineTo(170, 150); g.lineTo(170, 110); g.quadraticCurveTo(168, 64, 128, 60); g.quadraticCurveTo(88, 64, 86, 110); g.lineTo(86, 150); g.closePath(); g.fill(); g.beginPath(); g.arc(128, 194, 16, 0, 7); g.fill(); }
  if (kind === "phone") { rr(g, 84, 40, 88, 176, 18); g.fill(); g.fillStyle = bg; rr(g, 96, 62, 64, 120, 6); g.fill(); }
});
const crossTex = ET.x;
export const DCT = { haze: hazeTex, cold: coldTex, hot: hotTex, sun: sunTex, cloud: cloudTex, drop: dropTex, bill: billTex,
  play: icon("play", "#E23B3B"), heart: icon("heart", "#FF4D8D"), bell: icon("bell", "#FF8A00"), msg: ET.ic.msg, phone: icon("phone", "#0066DE"), x: crossTex };

// ---------------------------------------------------------------- spinner + small canvas helpers
function spinner(g, cx, cy, r, step, col = "#0066DE", lw = 0) {
  for (let i = 0; i < 12; i++) {
    const a = ((i + step) / 12) * Math.PI * 2; g.strokeStyle = col; g.globalAlpha = 0.15 + 0.85 * (i / 11); g.lineWidth = lw || r * 0.28; g.lineCap = "round";
    g.beginPath(); g.moveTo(cx + Math.cos(a) * r * 0.55, cy + Math.sin(a) * r * 0.55); g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); g.stroke();
  }
  g.globalAlpha = 1;
}
function bigX(g, cx, cy, r) { g.fillStyle = "#FF4D5E"; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); g.strokeStyle = "#fff"; g.lineWidth = r * 0.24; g.lineCap = "round"; const k = r * 0.42; g.beginPath(); g.moveTo(cx - k, cy - k); g.lineTo(cx + k, cy + k); g.moveTo(cx + k, cy - k); g.lineTo(cx - k, cy + k); g.stroke(); }
const APPC = ["#22C55E", "#FF8A00", "#0EA5E9", "#8B5CF6", "#E23B3B", "#0066DE", "#F59E0B", "#14B8A6", "#EC4899"];

// phone (720x1480): p = {k: apps spinning, step, open: app opened full-screen with a big spinner}
export function paintPhoneApps(d, p) {
  d.paint(JSON.stringify(p), (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 1480); gr.addColorStop(0, "#0066DE"); gr.addColorStop(1, "#00C2FF"); g.fillStyle = gr; rr(g, 0, 0, 720, 1480, 70); g.fill();
    txt(g, "9:41", 60, 80, 40, "#fff", 700);
    for (let i = 0; i < 4; i++) g.fillRect(560 + i * 26, 64 - i * 10, 16, 14 + i * 10);
    txt(g, "9:41", 360, 300, 150, "#fff", 800, "center");
    for (let i = 0; i < 9; i++) {
      const x = 90 + (i % 3) * 200, y = 420 + Math.floor(i / 3) * 230;
      g.fillStyle = APPC[i]; rr(g, x, y, 140, 140, 36); g.fill();
      g.fillStyle = "rgba(255,255,255,0.9)"; g.beginPath(); g.arc(x + 70, y + 70, 30, 0, 7); g.fill();
      if (i < p.k) { g.fillStyle = "rgba(15,23,42,0.62)"; rr(g, x, y, 140, 140, 36); g.fill(); spinner(g, x + 70, y + 70, 46, p.step + i * 3, "#ffffff"); }
    }
    g.fillStyle = "rgba(255,255,255,0.3)"; rr(g, 50, 1280, 620, 130, 50); g.fill();
    if (p.open) {
      g.fillStyle = "#F5F7FA"; rr(g, 0, 0, 720, 1480, 70); g.fill();
      g.fillStyle = APPC[4]; rr(g, 0, 0, 720, 200, 70); g.fill(); g.fillRect(0, 130, 720, 70);
      g.fillStyle = "#e2e8f0"; for (let i = 0; i < 4; i++) { rr(g, 60, 280 + i * 120, 600, 80, 24); g.fill(); }
      spinner(g, 360, 900, 120, p.step, "#0066DE");
      txt(g, "Loading...", 360, 1110, 56, "#334155", 800, "center");
    }
  });
}
// payment terminal (512x384): p = {st: 0 scan, 1 connecting, 2 failed, step}
export function paintTerminal(d, p) {
  d.paint(JSON.stringify(p), (g) => {
    g.fillStyle = "#0B1E3F"; g.fillRect(0, 0, 512, 384);
    if (p.st === 0) {
      txt(g, "IMBAS UNTUK BAYAR", 256, 70, 36, "#00C2FF", 800, "center");
      g.fillStyle = "#fff"; rr(g, 166, 100, 180, 180, 14); g.fill(); const r = rng(9); g.fillStyle = "#0B1E3F";
      for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) if (r() > 0.5 || (i < 3 && j < 3) || (i > 5 && j < 3) || (i < 3 && j > 5)) g.fillRect(178 + i * 17.5, 112 + j * 17.5, 16, 16);
      txt(g, "E-WALLET", 256, 340, 40, "#fff", 800, "center");
    } else if (p.st === 1) { spinner(g, 256, 170, 90, p.step, "#00C2FF"); txt(g, "MENYAMBUNG...", 256, 330, 42, "#fff", 800, "center"); }
    else { g.fillStyle = "#3a1420"; g.fillRect(0, 0, 512, 384); bigX(g, 256, 160, 92); txt(g, "GAGAL", 256, 335, 72, "#FF4D5E", 800, "center"); }
  });
}
// office laptop (1024x640): p = {st: 0 files, 1 opening, 2 cannot open; mail: 0 hidden, 1 refreshing, 2 empty; step}
export function paintOffice(d, p) {
  d.paint(JSON.stringify(p), (g) => {
    const gr = g.createLinearGradient(0, 0, 1024, 640); gr.addColorStop(0, "#0B1E3F"); gr.addColorStop(1, "#0066DE"); g.fillStyle = gr; g.fillRect(0, 0, 1024, 640);
    g.fillStyle = "#F5F7FA"; rr(g, 30, 30, 964, 580, 24); g.fill();
    g.fillStyle = "#0066DE"; rr(g, 30, 30, 964, 80, 24); g.fill(); g.fillRect(30, 80, 964, 30);
    // cloud badge in the title bar
    g.fillStyle = "#fff"; for (const [x, y, r] of [[92, 74, 18], [114, 64, 22], [136, 76, 16]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } g.fillRect(76, 74, 76, 18);
    if (p.st === 2) { g.strokeStyle = "#FF4D5E"; g.lineWidth = 6; g.beginPath(); g.moveTo(98, 52); g.lineTo(118, 74); g.lineTo(106, 80); g.lineTo(126, 98); g.stroke(); }
    txt(g, "CLOUD DRIVE", 170, 88, 38, "#fff", 800);
    const files = [["Laporan", "#0066DE"], ["Bajet", "#22C55E"], ["Slaid", "#FF8A00"], ["Kontrak", "#8B5CF6"]];
    const left = p.mail ? 470 : 964;
    files.forEach(([n, c], i) => {
      const x = 70 + (i % 2) * (p.mail ? 190 : 230), y = 150 + Math.floor(i / 2) * 210;
      g.fillStyle = "#fff"; rr(g, x, y, p.mail ? 170 : 200, 180, 20); g.fill(); g.strokeStyle = "#e2e8f0"; g.lineWidth = 4; rr(g, x, y, p.mail ? 170 : 200, 180, 20); g.stroke();
      g.fillStyle = c; rr(g, x + 50, y + 26, 70, 90, 10); g.fill(); g.fillStyle = "rgba(255,255,255,0.8)"; for (let k = 0; k < 3; k++) g.fillRect(x + 62, y + 46 + k * 20, 46, 8);
      txt(g, n, x + (p.mail ? 85 : 100), y + 158, 28, "#1F2937", 700, "center", "Inter");
      if (i === 0 && p.st >= 1) { g.fillStyle = "rgba(15,23,42,0.55)"; rr(g, x, y, p.mail ? 170 : 200, 180, 20); g.fill(); if (p.st === 1) spinner(g, x + (p.mail ? 85 : 100), y + 80, 46, p.step, "#fff"); else bigX(g, x + (p.mail ? 85 : 100), y + 80, 50); }
    });
    if (p.st === 2 && !p.mail) { g.fillStyle = "#FF4D5E"; rr(g, 520, 250, 420, 120, 24); g.fill(); txt(g, "Tak boleh buka file", 730, 324, 36, "#fff", 800, "center", "Inter"); }
    if (p.mail) {
      g.fillStyle = "#fff"; rr(g, 500, 140, 460, 440, 20); g.fill(); g.strokeStyle = "#e2e8f0"; g.lineWidth = 4; rr(g, 500, 140, 460, 440, 20); g.stroke();
      txt(g, "INBOX", 530, 196, 36, "#0B1E3F", 800);
      if (p.mail === 1) spinner(g, 730, 380, 70, p.step, "#0066DE");
      else { g.strokeStyle = "#94a3b8"; g.lineWidth = 10; rr(g, 640, 300, 180, 120, 14); g.stroke(); g.beginPath(); g.moveTo(640, 305); g.lineTo(730, 370); g.lineTo(820, 305); g.stroke(); txt(g, "Tiada email masuk", 730, 490, 32, "#FF4D5E", 800, "center", "Inter"); }
    }
    void left;
  });
}
// check-in board (1600x900): p = {b: rows stuck, flip, fk}
const FLIGHTS = [["YA 101", "KUALA LUMPUR"], ["YA 214", "PULAU PINANG"], ["YA 330", "KOTA KINABALU"], ["YA 412", "KUCHING"], ["YA 525", "LANGKAWI"], ["YA 618", "JOHOR BAHRU"]];
export function paintCheckin(d, p) {
  d.paint(JSON.stringify(p), (g) => {
    g.fillStyle = "#0B1E3F"; g.fillRect(0, 0, 1600, 900);
    txt(g, "CHECK-IN", 60, 96, 66, "#FF8A00", 800);
    ["PENERBANGAN", "DESTINASI", "STATUS"].forEach((h, i) => txt(g, h, [60, 400, 1080][i], 158, 30, "#00C2FF", 700, "left", "Inter"));
    FLIGHTS.forEach((row, r) => {
      const y = 196 + r * 114; g.fillStyle = r % 2 ? "#12284f" : "#0f2246"; g.fillRect(40, y, 1520, 100);
      const bad = r < p.b, st = bad ? "TERSANGKUT" : "DIBUKA";
      const cells = [row[0], row[1], st], X = [60, 400, 1080];
      cells.forEach((c, i) => {
        const col = i === 2 ? (bad ? "#FF4D5E" : "#22C55E") : "#F5F7FA";
        if (r === p.flip && i === 2) { g.save(); g.translate(0, y + 50); g.scale(1, [0.15, 0.5, 0.85][p.fk] || 1); txt(g, c, X[i], 22, 54, col, 800, "left", "Inter"); g.restore(); }
        else txt(g, c, X[i], y + 70, 54, col, 800, "left", "Inter");
      });
    });
  });
}
// kiosk (256x320): p = {st: 0 spinning, 1 stuck, step}
export function paintKiosk(d, p) {
  d.paint(JSON.stringify(p), (g) => {
    g.fillStyle = p.st ? "#3a1420" : "#0B1E3F"; rr(g, 0, 0, 256, 320, 26); g.fill(); g.strokeStyle = "#00C2FF"; g.lineWidth = 8; rr(g, 4, 4, 248, 312, 24); g.stroke();
    if (p.st) bigX(g, 128, 140, 70); else spinner(g, 128, 140, 70, p.step, "#00C2FF");
    txt(g, p.st ? "ERROR" : "TUNGGU...", 128, 278, 34, p.st ? "#FF4D5E" : "#fff", 800, "center");
  });
}
// heat meter next to the hero chip (512x256): p = {heat: 0..8, speed: 0..3}
export function paintMeter(d, p) {
  d.paint(JSON.stringify(p), (g) => {
    g.fillStyle = "rgba(11,30,63,0.92)"; rr(g, 6, 6, 500, 244, 34); g.fill(); g.strokeStyle = "rgba(0,194,255,0.7)"; g.lineWidth = 6; rr(g, 6, 6, 500, 244, 34); g.stroke();
    // thermometer
    g.fillStyle = "#1f2937"; rr(g, 52, 34, 46, 150, 23); g.fill(); g.beginPath(); g.arc(75, 196, 34, 0, 7); g.fill();
    const k = p.heat / 8, col = k < 0.4 ? "#00C2FF" : k < 0.7 ? "#FF8A00" : "#FF4D5E";
    g.fillStyle = col; const hh = 20 + 120 * k; rr(g, 62, 180 - hh, 26, hh + 10, 13); g.fill(); g.beginPath(); g.arc(75, 196, 24, 0, 7); g.fill();
    // speed chevrons
    txt(g, "LAJU", 150, 92, 40, "#00C2FF", 800);
    for (let i = 0; i < 3; i++) {
      const on = i < p.speed; g.fillStyle = on ? "#22C55E" : "#334155";
      const x = 150 + i * 100; g.beginPath(); g.moveTo(x, 130); g.lineTo(x + 54, 130); g.lineTo(x + 88, 172); g.lineTo(x + 54, 214); g.lineTo(x, 214); g.lineTo(x + 34, 172); g.closePath(); g.fill();
    }
    if (p.speed === 0) { g.fillStyle = "rgba(58,20,32,0.85)"; rr(g, 140, 120, 340, 104, 20); g.fill(); txt(g, "SHUT DOWN", 310, 192, 46, "#FF4D5E", 800, "center"); }
  });
}

// ---------------------------------------------------------------- data-centre campus: the hero hall (cut-away), more halls, cooling towers, town ring
function fanUnit(parent, x, y, z, s = 1) {
  const u = new THREE.Group(); u.position.set(x, y, z); u.scale.setScalar(s); parent.add(u);
  const mats = [std("#94a3b8", { metalness: 0.3 }), std("#475569")];
  box(2.6, 0.9, 2.6, mats[0], 0, 0.45, 0, u);
  const ring = cyl(1.05, 0.2, mats[1], 24); ring.position.y = 1.0; u.add(ring);
  const blades = new THREE.Group(); blades.position.y = 1.15; u.add(blades);
  for (let k = 0; k < 4; k++) { const b = box(1.8, 0.06, 0.34, std("#e2e8f0"), 0, 0, 0, blades); b.rotation.y = (k * Math.PI) / 4; }
  return { u, blades, mats };
}
export function buildCampus(scene, at) {
  const g = new THREE.Group(); g.position.copy(at); scene.add(g);
  const ground = box(130, 1, 130, std("#9cc489"), 0, -0.5, 0, g); ground.castShadow = false;
  const asphalt = std("#3b4252"), lineM = std("#f5f7fa");
  box(130, 0.06, 3.4, asphalt, 0, 0.03, 13, g); box(3.4, 0.065, 130, asphalt, 17, 0.033, 0, g);
  for (let k = -62; k < 62; k += 3) { box(1.2, 0.08, 0.14, lineM, k, 0.07, 13, g); box(0.14, 0.085, 1.2, lineM, 17, 0.072, k, g); }
  box(30, 0.08, 22, std("#cbd5e1"), 0, 0.04, 0, g); // hall pad
  const heatMats = [], halls = [], hazes = [], drops = [], R = rng(1414);
  const roofMat = () => { const m = std("#e2e8f0", { emissive: new THREE.Color("#ff3b1f"), emissiveIntensity: 0 }); heatMats.push(m); return m; };
  const wallMat = std("#cbd5e1"), trimM = std("#0066DE");
  const addHaze = (x, y, z, s) => { for (let k = 0; k < 3; k++) { const h = sprite(hazeTex, s, g); h.position.set(x + (k - 1) * s * 0.5, y, z); h.visible = false; hazes.push({ h, x: x + (k - 1) * s * 0.5, y, z, s, ph: R() }); } };
  // ---- the hero hall at the origin: 24 x 16, 6 high. Back (-z) and left (-x) walls stay; front, right and roof lift away.
  const W = 24, D = 16, Hh = 6;
  const floor = box(W - 0.4, 0.2, D - 0.4, std("#13294f", { emissive: new THREE.Color("#0B1E3F"), emissiveIntensity: 0.3 }), 0, 0.1, 0, g);
  box(W, Hh, 0.4, wallMat, 0, Hh / 2, -D / 2, g); box(0.4, Hh, D, wallMat, -W / 2, Hh / 2, 0, g);
  const shell = new THREE.Group(); g.add(shell);
  const shellMats = [std("#cbd5e1", { transparent: true }), roofMat(), std("#0066DE", { transparent: true }), std("#94a3b8", { transparent: true, metalness: 0.3 })];
  shellMats[1].transparent = true;
  box(W, Hh, 0.4, shellMats[0], 0, Hh / 2, D / 2, shell); box(0.4, Hh, D, shellMats[0], W / 2, Hh / 2, 0, shell);
  box(W + 0.6, 0.5, D + 0.6, shellMats[1], 0, Hh + 0.25, 0, shell);
  box(W + 0.1, 0.5, 0.5, shellMats[2], 0, Hh - 0.6, D / 2 + 0.05, shell); box(0.5, 0.5, D + 0.1, shellMats[2], W / 2 + 0.05, Hh - 0.6, 0, shell);
  // louvres on the front wall
  for (let x = -10; x <= 10; x += 2.5) box(1.6, 2.2, 0.15, shellMats[3], x, 2.4, D / 2 + 0.25, shell);
  const fans = [];
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) fans.push(fanUnit(shell, -8.4 + i * 5.6, Hh + 0.5, -3.6 + j * 7.2));
  fans.forEach((f) => f.mats.forEach((m) => (m.transparent = true)));
  const label = new THREE.Mesh(new THREE.PlaneGeometry(9, 1.6), new THREE.MeshBasicMaterial({ map: canvasTex(768, 136, (c) => { c.fillStyle = "#0B1E3F"; rr(c, 4, 4, 760, 128, 24); c.fill(); c.fillStyle = "#fff"; c.font = FONT(80); c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("DATA CENTER", 384, 72); }), transparent: true, toneMapped: false }));
  label.position.set(0, 4.6, D / 2 + 0.36); shell.add(label);
  addHaze(0, Hh + 3, 0, 9); addHaze(-7, Hh + 3, 3, 7); addHaze(7, Hh + 3, -3, 7);
  for (let i = 0; i < 8; i++) { const s = sprite(dropTex, 0.9, shell); s.visible = false; drops.push({ s, x: -10 + i * 2.8 + R(), z: D / 2 + 0.5, y0: 4.6 + R() * 1.2, ph: R() * 3, wall: "f" }); }
  for (let i = 0; i < 5; i++) { const s = sprite(dropTex, 0.9, shell); s.visible = false; drops.push({ s, x: W / 2 + 0.5, z: -6 + i * 3 + R(), y0: 4.6 + R() * 1.2, ph: R() * 3, wall: "r" }); }
  // ---- interior: 3 rack rows, cold aisles, cooling units on the left wall, chilled-water pipes on the back wall
  const racks = [], leds = [], heat = [], ledMat = ["#22C55E", "#00C2FF", "#22C55E"].map((c) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false }));
  const ledOff = new THREE.MeshBasicMaterial({ color: "#1f2937", toneMapped: false });
  const ROWS = [-5, -0.6, 3.8];
  ROWS.forEach((z, row) => {
    for (let i = 0; i < 8; i++) {
      const x = -6.6 + i * 2.0;
      if (row === 2 && i === 5) continue; // hero rack slot
      box(1.8, 4.2, 1.4, std("#1f2937", { metalness: 0.3 }), x, 2.3, z, g); racks.push({ x, z });
      for (let k = 0; k < 5; k++) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.08, 0.04), ledMat[(i + k) % 3]); l.position.set(x - 0.3 + (k % 2) * 0.4, 0.9 + k * 0.7, z + 0.72); g.add(l); leds.push({ l, m: ledMat[(i + k) % 3], s: (i * 5 + k * 3 + row) % 7 }); }
      const hs = sprite(hotTex, 2.4, g); hs.position.set(x, 4.8, z); hs.visible = false; heat.push({ s: hs, x, z, ph: R() * 2 });
    }
  });
  // cold aisle floor tiles (in front of each row)
  const coldTiles = ROWS.map((z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(16, 1.6), glowMat("#00C2FF", 0.25)); m.rotation.x = -Math.PI / 2; m.position.set(0.4, 0.22, z + 1.5); g.add(m); return m; });
  const units = [], coldPx = [];
  for (let j = 0; j < 3; j++) {
    const z = -5.2 + j * 4.6, u = new THREE.Group(); u.position.set(-10.6, 0, z); g.add(u);
    box(1.6, 4.4, 2.6, std("#e5e7eb"), 0, 2.4, 0, u); box(0.1, 0.6, 2.2, std("#0066DE"), 0.82, 4.0, 0, u);
    const fan = new THREE.Group(); fan.position.set(0.85, 2.2, 0); u.add(fan); const hub = cyl(0.18, 0.1, std("#334155")); hub.rotation.z = Math.PI / 2; fan.add(hub);
    for (let k = 0; k < 4; k++) { const b = box(0.06, 1.6, 0.3, std("#94a3b8"), 0, 0, 0, fan); b.rotation.x = (k * Math.PI) / 4; }
    units.push({ u, fan });
  }
  for (let i = 0; i < 30; i++) { const s = sprite(coldTex, 1.3, g); s.visible = false; coldPx.push({ s, lane: ROWS[i % 3] + 1.5, ph: R(), y: 0.8 + R() * 1.6, sp: 4 + R() * 2 }); }
  const pipeM = std("#38bdf8", { metalness: 0.4, roughness: 0.4, emissive: new THREE.Color("#00C2FF"), emissiveIntensity: 0.2 });
  for (const y of [4.6, 5.3]) { const p = cyl(0.22, W - 1, pipeM, 12); p.rotation.z = Math.PI / 2; p.position.set(0, y, -D / 2 + 0.5); g.add(p); }
  const p2 = cyl(0.22, D - 1, pipeM, 12); p2.rotation.x = Math.PI / 2; p2.position.set(-W / 2 + 0.5, 5.0, 0); g.add(p2);
  const waterPx = []; for (let i = 0; i < 10; i++) { const s = sprite(coldTex, 0.8, g); s.visible = false; waterPx.push({ s, ph: i / 10 }); }
  // ---- hero rack with a tray pulled out: chip + heatsink + heat meter
  const HR = V(-6.6 + 5 * 2.0, 0, ROWS[2]);
  box(1.8, 4.2, 1.4, std("#1f2937", { metalness: 0.3 }), HR.x, 2.3, HR.z, g);
  const tray = new THREE.Group(); tray.position.set(HR.x, 2.4, HR.z + 1.2); g.add(tray);
  box(1.7, 0.14, 1.9, std("#94a3b8", { metalness: 0.5 }), 0, 0, 0, tray);
  box(1.5, 0.04, 1.7, std("#0f5132"), 0, 0.09, 0, tray);
  const chipM = new THREE.MeshStandardMaterial({ color: "#111827", emissive: new THREE.Color("#00C2FF"), emissiveIntensity: 0.6, roughness: 0.5 });
  const chip = box(0.62, 0.1, 0.62, chipM, 0, 0.16, 0.25, tray);
  const finM = std("#cbd5e1", { metalness: 0.6, roughness: 0.3, emissive: new THREE.Color("#ff3b1f"), emissiveIntensity: 0 });
  for (let k = 0; k < 6; k++) box(0.06, 0.32, 0.6, finM, -0.26 + k * 0.104, 0.37, 0.25, tray);
  for (let k = 0; k < 4; k++) box(0.5, 0.06, 0.14, std("#1e3a8a"), -0.45 + k * 0.3, 0.13, -0.55, tray);
  const chipGlow = sprite(ET.glow, 2.4, tray); chipGlow.position.set(0, 0.5, 0.25);
  const chipHeat = []; for (let i = 0; i < 6; i++) { const s = sprite(hotTex, 0.9, tray); s.visible = false; chipHeat.push({ s, ph: i / 6 }); }
  const meterD = new Dyn(512, 256), meter = topSprite(meterD.tex, 1, g); meter.scale.set(2.4, 1.2, 1); meter.position.set(HR.x + 0.1, 3.75, HR.z + 1.5);
  const CHIP = new THREE.Vector3(); scene.updateMatrixWorld(true); chip.getWorldPosition(CHIP);
  // ---- other halls + cooling towers (exterior only)
  const OTHER = [[-34, -6, 20, 12], [-8, -32, 22, 12], [22, -28, 16, 12], [-34, -32, 16, 10]];
  OTHER.forEach(([x, z, w, d], i) => {
    const h = 5;
    box(w, h, d, wallMat, x, h / 2, z, g); box(w + 0.5, 0.45, d + 0.5, roofMat(), x, h + 0.2, z, g); box(w + 0.05, 0.45, 0.4, trimM, x, h - 0.6, z + d / 2, g);
    for (let k = 0; k < Math.floor(w / 6); k++) fanUnit(g, x - w / 2 + 3 + k * 5.6, h + 0.4, z, 0.9);
    addHaze(x, h + 3, z, 8);
    halls.push({ x, z, w, d, h });
  });
  const towers = [];
  for (const [x, z] of [[24, -4], [24, -12]]) {
    const t = cyl(2.6, 5.4, std("#e5e7eb"), 20); t.position.set(x, 2.7, z); g.add(t);
    const lip = cyl(2.8, 0.4, std("#94a3b8"), 20); lip.position.set(x, 5.6, z); g.add(lip);
    const steam = []; for (let k = 0; k < 4; k++) { const s = sprite(radial("rgba(255,255,255,0.85)", "rgba(226,232,240,0.45)"), 4, g); s.position.set(x, 7, z); steam.push(s); }
    towers.push({ x, z, steam });
  }
  // ---- town ring around the campus: low near the camera (+x,+z), taller behind
  const town = [], lit = (h, w) => { const m = std(["#e2e8f0", "#cbd5e1", "#bfdbfe", "#fde68a", "#e5e7eb"][Math.floor(R() * 5)], { emissive: new THREE.Color("#ffd27a"), emissiveMap: TEX.windows.clone(), emissiveIntensity: 0 }); m.emissiveMap.needsUpdate = true; m.emissiveMap.repeat.set(Math.max(1, Math.round(w / 1.6)), Math.max(1, Math.round(h / 3))); return m; };
  const houses = [];
  for (let k = 0; k < 70; k++) {
    const a = R() * Math.PI * 2, r = 44 + R() * 18, x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (Math.abs(x - 17) < 3 || Math.abs(z - 13) < 3) continue;
    const front = x + z > 10, w = 3 + R() * 3, h = front ? 2.4 + R() * 1.6 : 5 + R() * 14, mat = lit(h, w);
    box(w, h, w, mat, x, h / 2, z, g); town.push({ mat, x, z, h }); if (front) houses.push({ x, z, h });
  }
  for (let k = 0; k < 18; k++) { const x = 26 + (k % 6) * 5, z = 24 + Math.floor(k / 6) * 5.5, h = 2.4, m = lit(h, 3); box(3, h, 3, m, x, h / 2, z, g); town.push({ mat: m, x, z, h }); houses.push({ x, z, h }); }
  // ---- scroll arcs: phones in the town -> the hall
  const arcs = [], AT = V(0, Hh + 1, 0);
  houses.slice(0, 14).forEach((hs, i) => {
    const a = V(hs.x, hs.h + 0.6, hs.z), mid = a.clone().lerp(AT, 0.5).add(V(0, 8 + a.distanceTo(AT) * 0.15, 0));
    const c = new THREE.QuadraticBezierCurve3(a, mid, AT);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(c, 40, 0.14, 6), glowMat("#00C2FF", 0)); g.add(tube);
    const pkt = sprite(ET.glow, 1.6, g); pkt.visible = false;
    const ph = topSprite(DCT.phone, 2.2, g); ph.position.copy(a).add(V(0, 1.6, 0)); ph.visible = false;
    arcs.push({ c, tube, pkt, ph, i });
  });
  // ---- big signs: hall glow (red/blue), sky cloud + cross, question mark, sun
  const redGlow = sprite(ET.red, 60, g); redGlow.position.set(0, 8, 0); redGlow.visible = false;
  const blueGlow = sprite(ET.glow, 46, g); blueGlow.position.set(0, 8, 0); blueGlow.visible = false;
  const cloud = topSprite(cloudTex, 1, g); cloud.scale.set(14, 8.75, 1); cloud.visible = false;
  const cloudX = topSprite(crossTex, 4, g); cloudX.visible = false;
  const what = topSprite(TEX.what, 6, g); what.position.set(0, 18, 0); what.visible = false;
  const sun = sprite(sunTex, 40, scene); sun.visible = false; sun.material.depthWrite = false; sun.renderOrder = -1;
  return { group: g, shell, shellMats, fans, heatMats, hazes, drops, racks, leds, ledMat, ledOff, heat, coldTiles, units, coldPx, waterPx, pipeM, tray, chip, chipM, finM, chipGlow, chipHeat, meterD, meter, CHIP, HR,
    halls, towers, town, arcs, redGlow, blueGlow, cloud, cloudX, what, sun, W, D, Hh };
}

// ---------------------------------------------------------------- shop counter with a payment terminal
export function buildShop(scene, at) {
  const g = new THREE.Group(); g.position.copy(at); scene.add(g);
  box(34, 0.6, 26, std("#f1f5f9"), 0, -0.3, 0, g);
  for (let x = -16; x < 17; x += 4) for (let z = -12; z < 13; z += 4) box(3.9, 0.02, 3.9, std((x + z) % 8 === 0 ? "#fef3c7" : "#fde68a"), x + 2, 0.01, z + 2, g);
  box(34, 9, 0.4, std("#fff7ed"), 0, 4.5, -10, g); box(0.4, 9, 26, std("#ffedd5"), -16.8, 4.5, 3, g);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(10, 2.1), new THREE.MeshBasicMaterial({ map: TEX.kedai, transparent: true, toneMapped: false })); sign.position.set(-2, 7.8, -9.75); g.add(sign);
  const R = rng(77), PC = ["#E23B3B", "#22C55E", "#0066DE", "#FF8A00", "#8B5CF6", "#F59E0B", "#0EA5E9"];
  for (let s = 0; s < 3; s++) { const y = 1.4 + s * 1.9; box(26, 0.2, 2.2, std("#a16207"), -2, y, -8.6, g); for (let x = -14; x < 11; x += 1.2) if (R() > 0.15) { const h = 0.8 + R() * 0.7; box(0.9, h, 1, std(PC[Math.floor(R() * PC.length)]), x, y + 0.1 + h / 2, -8.6, g); } }
  // counter + terminal
  box(9, 1.8, 2.6, std("#0066DE"), -1, 0.9, -1.5, g); box(9.4, 0.2, 3.0, std("#F5F7FA"), -1, 1.9, -1.5, g);
  const term = new THREE.Group(); term.position.set(1.6, 2.0, -1.0); term.rotation.y = 0.35; g.add(term);
  box(0.5, 0.8, 0.5, std("#334155"), 0, 0.4, 0, term);
  box(2.4, 1.8, 0.25, std("#1f2937"), 0, 1.6, 0, term).rotation.x = -0.25;
  const termD = new Dyn(512, 384);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(2.15, 1.6), new THREE.MeshBasicMaterial({ map: termD.tex, toneMapped: false })); scr.position.set(0, 1.62, 0.14); scr.rotation.x = -0.25; term.add(scr);
  const tglow = sprite(ET.glow, 5, term); tglow.position.set(0, 1.6, 0.5); tglow.material.opacity = 0.5;
  box(1.6, 0.9, 1.2, std("#e5e7eb"), -3.8, 2.45, -1.6, g); // register
  const cashier = person(81, false); cashier.obj.scale.setScalar(1.7); cashier.obj.position.set(-1.2, 0, -4.2); g.add(cashier.obj);
  const cust = person(82, false); cust.obj.scale.setScalar(1.7); cust.obj.position.set(4.2, 0, 2.4); cust.obj.rotation.y = Math.PI + 0.5; g.add(cust.obj);
  const phone = box(0.22, 0.4, 0.06, std("#111827", { emissive: new THREE.Color("#00C2FF"), emissiveIntensity: 0.9 }), -0.25, 1.95, 0.5, cust.obj);
  const x = topSprite(crossTex, 1.8, g); x.position.set(2.6, 5.2, -1.0); x.visible = false;
  const bills = [0, 1, 2].map((i) => { const s = topSprite(billTex, 1, g); s.scale.set(1.8, 0.9, 1); s.visible = false; return s; });
  const cashSign = topSprite(TEX.cash, 1, g); cashSign.scale.set(4.4, 2.2, 1); cashSign.position.set(-4.6, 6.0, -1.6); cashSign.visible = false;
  return { group: g, term, termD, cashier, cust, phone, x, bills, cashSign, TERM: V(at.x + 1.6, at.y + 3.6, at.z - 1.0) };
}

// ---------------------------------------------------------------- office extras on a phone desk + laptop
export function dressOffice(desk) {
  const g = desk.group;
  g.children[0].material = std("#e7e5e4");
  box(40, 10, 0.4, std("#f5f5f4"), 0, 5, -8, g);
  const pot = cyl(0.8, 1.2, std("#b45309"), 14); pot.position.set(7.6, 1.6, -2.6); g.add(pot);
  const leaves = new THREE.Mesh(new THREE.IcosahedronGeometry(1.4, 0), std("#22C55E")); leaves.position.set(7.6, 3.2, -2.6); leaves.castShadow = true; g.add(leaves);
  box(3, 5, 2.4, std("#94a3b8", { metalness: 0.3 }), 11, 2.5, -5.6, g);
  const cloudIc = topSprite(cloudTex, 1, g); cloudIc.scale.set(4.2, 2.6, 1); cloudIc.visible = false;
  const x = topSprite(crossTex, 1.6, g); x.visible = false;
  return { cloudIc, x };
}

// ---------------------------------------------------------------- airport extras: kiosk screens + a queue
export function dressAirport(air) {
  const g = air.group, kiosks = [];
  for (const kx of [-12, -7]) {
    box(0.3, 3.2, 0.3, std("#334155"), kx, 3.0, -4.1, g);
    const d = new Dyn(256, 320), s = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 2.5), new THREE.MeshBasicMaterial({ map: d.tex, toneMapped: false })); s.position.set(kx, 5.6, -4.0); g.add(s);
    kiosks.push({ d, s, x: kx });
  }
  const agent = person(91, false); agent.obj.scale.setScalar(1.6); agent.obj.position.set(-7, 0, -5.4); g.add(agent.obj);
  return { kiosks, agent };
}
