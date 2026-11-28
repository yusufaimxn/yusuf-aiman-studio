// Electronics-world pieces for "Apa Jadi Kalau Semua Elektronik Dunia Berhenti Berfungsi?" (generic, no real brands).
import * as THREE from "../vendor/three.module.js";
import { std, box, canvasTex, rr, FONT, person, sprite, rng, TEX } from "./kit.js";

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const glowMat = (c, o = 1) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, toneMapped: false });
const plane = (w, h, map, o = {}) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map, transparent: true, toneMapped: false, side: THREE.DoubleSide, ...o }));
const cyl = (r, h, mat, seg = 16) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), mat); m.castShadow = true; m.receiveShadow = true; return m; };

// ---------------------------------------------------------------- textures
const radial = (c0, c1) => canvasTex(256, 256, (g) => { const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, c0); gr.addColorStop(0.4, c1); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); });
const icon = (kind, bg) => canvasTex(256, 256, (g) => {
  g.fillStyle = bg; rr(g, 10, 10, 236, 236, 52); g.fill(); g.fillStyle = "#fff"; g.strokeStyle = "#fff"; g.lineWidth = 16; g.lineCap = "round"; g.lineJoin = "round";
  if (kind === "phone") { rr(g, 84, 40, 88, 176, 18); g.fill(); g.fillStyle = bg; rr(g, 96, 62, 64, 120, 6); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(128, 198, 8, 0, 7); g.fill(); }
  if (kind === "car") { rr(g, 36, 118, 184, 62, 18); g.fill(); g.beginPath(); g.moveTo(70, 122); g.lineTo(96, 76); g.lineTo(166, 76); g.lineTo(190, 122); g.fill(); g.fillStyle = bg; for (const x of [80, 176]) { g.beginPath(); g.arc(x, 184, 22, 0, 7); g.fill(); } g.fillStyle = "#fff"; for (const x of [80, 176]) { g.beginPath(); g.arc(x, 184, 13, 0, 7); g.fill(); } }
  if (kind === "pc") { rr(g, 44, 52, 168, 112, 12); g.fill(); g.fillStyle = bg; rr(g, 58, 66, 140, 84, 6); g.fill(); g.fillStyle = "#fff"; g.fillRect(28, 176, 200, 22); }
  if (kind === "gear") { g.beginPath(); for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, r = i % 2 ? 66 : 92; g.lineTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); } g.closePath(); g.fill(); g.fillStyle = bg; g.beginPath(); g.arc(128, 128, 30, 0, 7); g.fill(); }
  if (kind === "call") { g.beginPath(); g.moveTo(76, 70); g.quadraticCurveTo(70, 150, 150, 190); g.lineTo(186, 168); g.lineTo(160, 136); g.lineTo(140, 150); g.quadraticCurveTo(110, 130, 104, 106); g.lineTo(118, 88); g.lineTo(96, 58); g.closePath(); g.fill(); }
  if (kind === "msg") { rr(g, 46, 60, 164, 116, 30); g.fill(); g.beginPath(); g.moveTo(82, 170); g.lineTo(70, 214); g.lineTo(126, 172); g.fill(); g.fillStyle = bg; for (const x of [90, 128, 166]) { g.beginPath(); g.arc(x, 118, 12, 0, 7); g.fill(); } }
  if (kind === "contact") { g.beginPath(); g.arc(128, 96, 40, 0, 7); g.fill(); g.beginPath(); g.ellipse(128, 196, 74, 50, 0, Math.PI, 0); g.fill(); }
});
const greyIcon = (k) => icon(k, "#6b7280");
const homeTex = canvasTex(360, 740, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 740); gr.addColorStop(0, "#0066DE"); gr.addColorStop(1, "#00C2FF"); g.fillStyle = gr; rr(g, 0, 0, 360, 740, 36); g.fill();
  g.fillStyle = "#fff"; g.font = FONT(30, 700); g.fillText("9:41", 26, 44);
  for (let i = 0; i < 4; i++) g.fillRect(250 + i * 18, 40 - i * 7, 12, 8 + i * 7);
  g.font = FONT(96, 800); g.textAlign = "center"; g.fillText("9:41", 180, 200);
  const C = ["#22C55E", "#FF8A00", "#F5F7FA", "#8B5CF6", "#E23B3B", "#0B1E3F", "#F59E0B", "#22C55E", "#0EA5E9"];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { g.fillStyle = C[r * 3 + c]; rr(g, 46 + c * 100, 300 + r * 110, 72, 72, 18); g.fill(); }
  g.fillStyle = "rgba(255,255,255,0.35)"; rr(g, 30, 620, 300, 90, 30); g.fill();
});
const offTex = canvasTex(360, 740, (g) => {
  g.fillStyle = "#05080f"; rr(g, 0, 0, 360, 740, 36); g.fill();
  const gr = g.createLinearGradient(0, 0, 360, 740); gr.addColorStop(0, "rgba(255,255,255,0.10)"); gr.addColorStop(0.45, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 360, 740);
});
const ecg = (flat) => { const t = canvasTex(512, 256, (g) => {
  g.fillStyle = "#04121c"; g.fillRect(0, 0, 512, 256); g.strokeStyle = "rgba(0,194,255,0.15)"; g.lineWidth = 2; for (let x = 0; x < 512; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); }
  g.strokeStyle = flat ? "#FF4D5E" : "#22C55E"; g.lineWidth = 8; g.lineJoin = "round"; g.beginPath(); g.moveTo(0, 150);
  if (flat) g.lineTo(512, 150); else for (let k = 0; k < 2; k++) { const o = k * 256; g.lineTo(o + 90, 150); g.lineTo(o + 110, 130); g.lineTo(o + 125, 150); g.lineTo(o + 140, 40); g.lineTo(o + 158, 210); g.lineTo(o + 172, 150); g.lineTo(o + 256, 150); }
  g.stroke();
}); t.wrapS = THREE.RepeatWrapping; return t; };
const blackTex = canvasTex(64, 64, (g) => { g.fillStyle = "#020509"; g.fillRect(0, 0, 64, 64); });
const chipTopTex = canvasTex(256, 256, (g) => { g.fillStyle = "#111827"; g.fillRect(0, 0, 256, 256); g.strokeStyle = "#334155"; g.lineWidth = 8; g.strokeRect(14, 14, 228, 228); g.fillStyle = "#cbd5e1"; g.font = FONT(84); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("CIP", 128, 136); g.beginPath(); g.arc(44, 44, 10, 0, 7); g.fill(); });
const pcbTex = canvasTex(256, 512, (g) => { g.fillStyle = "#0f5132"; g.fillRect(0, 0, 256, 512); g.strokeStyle = "rgba(180,220,160,0.18)"; g.lineWidth = 3; const r = rng(4); for (let i = 0; i < 40; i++) { g.beginPath(); let x = r() * 256, y = r() * 512; g.moveTo(x, y); x += (r() - 0.5) * 80; g.lineTo(x, y); y += (r() - 0.5) * 120; g.lineTo(x, y); g.stroke(); } g.fillStyle = "rgba(220,180,90,0.5)"; for (let i = 0; i < 60; i++) { g.beginPath(); g.arc(r() * 256, r() * 512, 3, 0, 7); g.fill(); } });
const lcdTex = (on) => canvasTex(256, 160, (g) => { if (!on) { g.fillStyle = "#0b0f17"; g.fillRect(0, 0, 256, 160); return; } const gr = g.createLinearGradient(0, 0, 256, 160); gr.addColorStop(0, "#0066DE"); gr.addColorStop(1, "#00C2FF"); g.fillStyle = gr; g.fillRect(0, 0, 256, 160); g.fillStyle = "#fff"; g.font = FONT(54); g.textAlign = "center"; g.fillText("9:41", 128, 98); });
const xTex = canvasTex(256, 256, (g) => { g.fillStyle = "#FF4D5E"; g.beginPath(); g.arc(128, 128, 118, 0, 7); g.fill(); g.strokeStyle = "#fff"; g.lineWidth = 28; g.lineCap = "round"; g.beginPath(); g.moveTo(84, 84); g.lineTo(172, 172); g.moveTo(172, 84); g.lineTo(84, 172); g.stroke(); });
const ringTex = canvasTex(256, 256, (g) => { g.strokeStyle = "rgba(0,194,255,0.95)"; g.lineWidth = 14; g.beginPath(); g.arc(128, 128, 110, 0, 7); g.stroke(); });
const dropTex = canvasTex(128, 128, (g) => { g.fillStyle = "#38bdf8"; g.beginPath(); g.moveTo(64, 10); g.quadraticCurveTo(110, 70, 100, 88); g.arc(64, 84, 36, 0.1, Math.PI - 0.1); g.quadraticCurveTo(18, 70, 64, 10); g.fill(); });
export const ET = {
  glow: radial("rgba(0,194,255,0.95)", "rgba(0,194,255,0.35)"), warm: radial("rgba(255,214,140,0.95)", "rgba(255,190,90,0.35)"), red: radial("rgba(255,110,90,0.95)", "rgba(255,77,94,0.35)"),
  x: xTex, ring: ringTex, drop: dropTex, what: TEX.what, home: homeTex, off: offTex, ecg: ecg(false), flat: ecg(true), black: blackTex, lcdOn: lcdTex(true), lcdOff: lcdTex(false),
  ic: { phone: icon("phone", "#0066DE"), car: icon("car", "#FF8A00"), pc: icon("pc", "#8B5CF6"), gear: icon("gear", "#22C55E"), call: icon("call", "#22C55E"), msg: icon("msg", "#0EA5E9"), contact: icon("contact", "#FF8A00") },
  icg: { phone: greyIcon("phone"), car: greyIcon("car"), pc: greyIcon("pc"), gear: greyIcon("gear") },
};
const glowSprite = (tex, s, parent, top = false) => { const m = sprite(tex, s, parent); if (top) { m.material.depthTest = false; m.renderOrder = 10; } return m; };

// ---------------------------------------------------------------- car (scale 1 = road scene, ~3.4 long)
const CAR_COL = ["#0066DE", "#E23B3B", "#F5F7FA", "#FF8A00", "#22C55E", "#334155", "#F59E0B"];
export function car(seed, cut = false) {
  const g = new THREE.Group(), r = rng(seed * 7 + 3);
  const bodyMat = std(CAR_COL[(seed * 3 + Math.floor(r() * 7)) % CAR_COL.length], { transparent: cut, opacity: 1 });
  const body = box(3.4, 0.8, 1.6, bodyMat, 0, 0.75, 0, g);
  const cabMat = std("#1e293b", { transparent: cut, opacity: 1 }); const cab = box(1.8, 0.7, 1.45, cabMat, -0.3, 1.5, 0, g);
  const wheel = std("#111827");
  for (const [x, z] of [[1.1, 0.8], [-1.1, 0.8], [1.1, -0.8], [-1.1, -0.8]]) { const w = cyl(0.38, 0.3, wheel, 14); w.rotation.x = Math.PI / 2; w.position.set(x, 0.38, z); g.add(w); }
  const head = std("#fff7d6", { emissive: new THREE.Color("#fff2b0"), emissiveIntensity: 1.2 });
  const tail = std("#7f1d1d", { emissive: new THREE.Color("#FF4D5E"), emissiveIntensity: 0.8 });
  for (const z of [0.5, -0.5]) { box(0.08, 0.2, 0.35, head, 1.72, 0.85, z, g); box(0.08, 0.2, 0.35, tail, -1.72, 0.85, z, g); }
  const beam = sprite(ET.warm, 2.2, g); beam.position.set(2.3, 0.8, 0);
  const out = { group: g, body, bodyMat, cabMat, head, tail, beam };
  if (cut) {
    out.engine = box(0.9, 0.45, 1.0, std("#64748b", { metalness: 0.4, roughness: 0.5 }), 0.95, 0.75, 0, g);
    out.ecuMat = std("#0B1E3F", { emissive: new THREE.Color("#00C2FF"), emissiveIntensity: 0.8 });
    out.ecu = box(0.45, 0.18, 0.4, out.ecuMat, 0.95, 1.08, 0.35, g);
    out.ecuGlow = glowSprite(ET.glow, 1.4, g); out.ecuGlow.position.set(0.95, 1.2, 0.35);
    out.ecuX = glowSprite(ET.x, 0.9, g, true); out.ecuX.position.set(0.95, 1.9, 0.35);
  }
  return out;
}

// ---------------------------------------------------------------- the city (power wave from the centre, phone board in the plaza)
export function buildCity(scene, at) {
  const g = new THREE.Group(); g.position.copy(at); scene.add(g);
  const ground = box(110, 1, 110, std("#8fbf7a"), 0, -0.5, 0, g); ground.castShadow = false;
  const asphalt = std("#3b4252"), walk = std("#cbd5e1"), lineM = std("#f5f7fa");
  const ROADS = [-24, -8, 8, 24];
  for (const c of ROADS) { box(110, 0.06, 3.2, asphalt, 0, 0.03, c, g); box(3.2, 0.065, 110, asphalt, c, 0.033, 0, g); }
  for (const c of ROADS) for (let k = -52; k < 52; k += 3) { box(1.2, 0.08, 0.14, lineM, k, 0.07, c, g); box(0.14, 0.085, 1.2, lineM, c, 0.072, k, g); }
  box(12.4, 0.1, 12.4, walk, 0, 0.05, 0, g); // plaza
  const R = rng(808), blds = [], houses = [], lamps = [], dots = [];
  const lit = (h, w) => { const m = std(["#e2e8f0", "#cbd5e1", "#bfdbfe", "#fde68a", "#e5e7eb"][Math.floor(R() * 5)], { emissive: new THREE.Color("#ffd27a"), emissiveMap: TEX.windows.clone(), emissiveIntensity: 0.9 }); m.emissiveMap.needsUpdate = true; m.emissiveMap.repeat.set(Math.max(1, Math.round(w / 1.6)), Math.max(1, Math.round(h / 3))); return m; };
  const add = (x, z, w, d, h) => { const mat = lit(h, w); const b = box(w, h, d, mat, x, h / 2, z, g); box(w + 0.3, 0.3, d + 0.3, std("#94a3b8"), x, h + 0.15, z, g); blds.push({ b, mat, x, z, h, d: Math.hypot(x, z), r: R() }); };
  const house = (x, z) => {
    const hg = new THREE.Group(); hg.position.set(x, 0, z); g.add(hg);
    const mat = std(["#fef3c7", "#e0f2fe", "#fce7f3", "#dcfce7"][Math.floor(R() * 4)], { emissive: new THREE.Color("#ffd27a"), emissiveMap: TEX.windows.clone(), emissiveIntensity: 0.9 }); mat.emissiveMap.needsUpdate = true; mat.emissiveMap.repeat.set(1, 1);
    box(3, 2.2, 3, mat, 0, 1.1, 0, hg);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(2.4, 1.4, 4), std("#b45309")); roof.rotation.y = Math.PI / 4; roof.position.y = 2.9; roof.castShadow = true; hg.add(roof);
    houses.push({ g: hg, mat, x, z, d: Math.hypot(x, z), r: R() });
  };
  // blocks between roads; the diagonal towards the camera (+x,+z) stays low so the plaza is never hidden
  const CEN = [-40, -16, 0, 16, 40];
  for (const bx of CEN) for (const bz of CEN) {
    if (bx === 0 && bz === 0) continue;
    const low = bx >= 0 && bz >= 0 && bx + bz <= 32, outer = Math.abs(bx) === 40 || Math.abs(bz) === 40;
    if (low || (outer && (bx > 0 || bz > 0) && R() < 0.7)) { for (const [dx, dz] of [[-3.5, -3.5], [3.5, -3.5], [-3.5, 3.5], [3.5, 3.5]]) if (R() < 0.85) house(bx + dx, bz + dz); continue; }
    if (bx === 0 && bz === -16) continue; // lift tower block
    const n = 1 + Math.floor(R() * 3);
    for (let i = 0; i < n; i++) { const w = 4 + R() * 3, d = 4 + R() * 3, h = 6 + R() * (outer ? 10 : 18); add(bx + (n > 1 ? (i - (n - 1) / 2) * 6 : 0), bz + (R() - 0.5) * 3, w, d, h); }
  }
  // lift tower: glass shaft on its +z face with a lift car
  const LT = { x: 0, z: -16, h: 30 };
  add(LT.x, LT.z - 1, 7, 6, LT.h);
  const shaft = box(1.8, LT.h, 0.9, new THREE.MeshStandardMaterial({ color: "#7dd3fc", transparent: true, opacity: 0.35, roughness: 0.2 }), LT.x, LT.h / 2, LT.z + 2.5, g); shaft.castShadow = false;
  const liftMat = std("#f8fafc", { emissive: new THREE.Color("#fff2b0"), emissiveIntensity: 1 });
  const lift = box(1.4, 1.8, 0.7, liftMat, LT.x, 3, LT.z + 2.5, g);
  // street lamps along the two middle roads
  const poleM = std("#475569");
  for (const c of [-8, 8]) for (let k = -46; k <= 46; k += 7) for (const [x, z] of [[k, c + 2.1], [c + 2.1, k + 3.5]]) {
    if (Math.abs(x) < 7 && Math.abs(z) < 7) continue;
    const p = cyl(0.09, 3.2, poleM, 6); p.position.set(x, 1.6, z); g.add(p);
    const hm = std("#fef3c7", { emissive: new THREE.Color("#ffd27a"), emissiveIntensity: 1.4 }); const hd = box(0.5, 0.2, 0.5, hm, x, 3.25, z, g);
    const gl = sprite(ET.warm, 3, g); gl.position.set(x, 3.1, z);
    lamps.push({ hm, gl, x, z, d: Math.hypot(x, z), k: lamps.length });
  }
  // cars on the two middle roads (looping)
  const cars = [];
  for (let i = 0; i < 16; i++) {
    const c = car(100 + i); c.group.scale.setScalar(0.55); g.add(c.group);
    const alongX = i % 2 === 0, lane = (i % 4 < 2 ? 8 : -8) + (i % 3 === 0 ? 0.7 : -0.7);
    cars.push({ ...c, alongX, lane, s0: R() * 100, v: 3 + R() * 2, dir: R() < 0.5 ? 1 : -1 });
  }
  // the phone on the plaza table: opened, circuit board showing
  const T0 = V(0, 0, 0);
  const table = box(3.2, 0.9, 2.4, std("#a16207"), 0, 0.45, 0, g);
  const ph = new THREE.Group(); ph.position.set(0, 0.92, 0); ph.rotation.y = 0.0; g.add(ph);
  box(1.06, 0.08, 2.06, std("#1f2937", { metalness: 0.3, roughness: 0.4 }), 0, 0.04, 0, ph);
  const pcb = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.03, 1.92), [std("#0f5132"), std("#0f5132"), new THREE.MeshStandardMaterial({ map: pcbTex, roughness: 0.7 }), std("#0f5132"), std("#0f5132"), std("#0f5132")]); pcb.position.y = 0.095; pcb.receiveShadow = true; ph.add(pcb);
  const Y = 0.12;
  const chipMat = new THREE.MeshStandardMaterial({ map: chipTopTex, roughness: 0.5, emissive: new THREE.Color("#00C2FF"), emissiveIntensity: 0 });
  const chip = box(0.3, 0.05, 0.3, [std("#111827"), std("#111827"), chipMat, std("#111827"), std("#111827"), std("#111827")].length ? chipMat : chipMat, 0, Y + 0.02, 0.05, ph);
  chip.material = [std("#111827"), std("#111827"), chipMat, std("#111827"), std("#111827"), std("#111827")];
  const pinM = std("#d4d4d8", { metalness: 0.8, roughness: 0.3 });
  for (let i = 0; i < 6; i++) { const o = -0.125 + i * 0.05; box(0.02, 0.012, 0.05, pinM, o, Y, 0.05 + 0.17, ph); box(0.02, 0.012, 0.05, pinM, o, Y, 0.05 - 0.17, ph); box(0.05, 0.012, 0.02, pinM, 0.17, Y, 0.05 + o, ph); box(0.05, 0.012, 0.02, pinM, -0.17, Y, 0.05 + o, ph); }
  const battery = box(0.7, 0.07, 0.62, std("#e5e7eb", { metalness: 0.5, roughness: 0.35 }), 0, Y + 0.02, 0.58, ph);
  const battTop = plane(0.6, 0.5, canvasTex(256, 220, (gg) => { gg.fillStyle = "#e5e7eb"; gg.fillRect(0, 0, 256, 220); gg.fillStyle = "#16a34a"; rr(gg, 60, 70, 136, 80, 10); gg.fill(); gg.fillRect(196, 95, 18, 30); gg.fillStyle = "#334155"; gg.font = FONT(36); gg.textAlign = "center"; gg.fillText("BATERI", 128, 196); }), { transparent: false });
  battTop.rotation.x = -Math.PI / 2; battTop.position.set(0, Y + 0.06, 0.58); ph.add(battTop);
  const lcdMat = new THREE.MeshBasicMaterial({ map: ET.lcdOff, toneMapped: false });
  const lcd = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.38), lcdMat); lcd.rotation.x = -Math.PI / 2; lcd.position.set(0.05, Y + 0.025, -0.6); ph.add(lcd);
  box(0.68, 0.02, 0.44, std("#0b0f17"), 0.05, Y + 0.005, -0.6, ph);
  const spk = cyl(0.09, 0.05, std("#334155"), 18); spk.position.set(-0.3, Y + 0.02, -0.25); ph.add(spk);
  const spkRing = new THREE.Mesh(new THREE.RingGeometry(0.1, 0.13, 24), glowMat("#00C2FF", 0)); spkRing.rotation.x = -Math.PI / 2; spkRing.position.set(-0.3, Y + 0.05, -0.25); ph.add(spkRing);
  const camL = cyl(0.06, 0.05, std("#0f172a"), 16); camL.position.set(0.32, Y + 0.02, -0.82); ph.add(camL);
  // copper traces (polylines in board space) + pulses
  const C0 = V(0, Y, 0.05);
  const PATHS = [
    [V(0, Y, 0.28), V(0, Y, 0.18)], // battery -> chip
    [V(0.06, Y, -0.1), V(0.06, Y, -0.38)], // chip -> screen
    [V(-0.1, Y, -0.05), V(-0.3, Y, -0.05), V(-0.3, Y, -0.15)], // chip -> speaker
    [V(0.1, Y, -0.08), V(0.32, Y, -0.08), V(0.32, Y, -0.36)], // chip -> camera (passes beside the screen)
    [V(-0.12, Y, 0.12), V(-0.36, Y, 0.12), V(-0.36, Y, 0.5)], // chip -> charging side
  ];
  const traceM = new THREE.MeshBasicMaterial({ color: "#d4a63a", toneMapped: false });
  const traceGlowM = glowMat("#00C2FF", 0);
  const traces = PATHS.map((pts) => {
    const segs = []; let len = 0;
    for (let i = 0; i + 1 < pts.length; i++) {
      const a = pts[i], b = pts[i + 1], L = a.distanceTo(b), mid = a.clone().lerp(b, 0.5);
      const hor = Math.abs(a.x - b.x) > Math.abs(a.z - b.z);
      const m = new THREE.Mesh(new THREE.BoxGeometry(hor ? L + 0.02 : 0.022, 0.006, hor ? 0.022 : L + 0.02), traceM); m.position.copy(mid); ph.add(m);
      const gm = new THREE.Mesh(new THREE.BoxGeometry(hor ? L + 0.03 : 0.04, 0.008, hor ? 0.04 : L + 0.03), traceGlowM); gm.position.copy(mid).add(V(0, 0.003, 0)); ph.add(gm);
      segs.push({ a, b, L, l0: len }); len += L;
    }
    const pulses = Array.from({ length: 3 }, () => { const s = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), glowMat("#e0faff", 1)); s.visible = false; ph.add(s); const h = sprite(ET.glow, 0.12, s); return s; });
    return { segs, len, pulses };
  });
  const pointAt = (tr, u) => { const d = u * tr.len; for (const s of tr.segs) if (d <= s.l0 + s.L + 1e-6) return s.a.clone().lerp(s.b, (d - s.l0) / s.L); return tr.segs[tr.segs.length - 1].b.clone(); };
  const chipGlow = glowSprite(ET.glow, 0.9, ph); chipGlow.position.set(0, Y + 0.12, 0.05);
  const chipRing = sprite(ET.ring, 0.5, ph); chipRing.position.set(0, Y + 0.08, 0.05);
  const beacon = glowSprite(ET.glow, 4, g, true); beacon.position.set(0, 1.4, 0);
  const what = glowSprite(ET.what, 5, g, true); what.position.set(0, 7.5, 0);
  // chip dots for the ending: every building, house and car carries one
  const dotOf = (parent, y, s, d) => { const m = glowSprite(ET.glow, s, parent, true); m.position.y = y; m.visible = false; dots.push({ m, d, s }); };
  blds.forEach((b) => { const s = new THREE.Object3D(); s.position.set(b.x, 0, b.z); g.add(s); dotOf(s, b.h + 1.2, 2.6, b.d); });
  houses.forEach((h) => dotOf(h.g, 4.2, 2.0, h.d));
  cars.forEach((c, i) => dotOf(c.group, 3.2, 3.2, 20 + i));
  // power icons for "phone, kereta, komputer, mesin"
  const icons = ["phone", "car", "pc", "gear"].map((k, i) => { const s = glowSprite(ET.ic[k], 4.2, g, true); s.visible = false; return { s, k, i }; });
  return { group: g, blds, houses, lamps, cars, lift, liftMat, LT, chip, chipMat, chipGlow, chipRing, lcd, lcdMat, spkRing, traces, traceGlowM, pointAt, beacon, what, dots, icons, ph, PH: V(at.x, at.y + 0.92 + Y, at.z + 0.0) };
}

// ---------------------------------------------------------------- big phone on a desk with a small person
export function buildPhoneDesk(scene, at) {
  const g = new THREE.Group(); g.position.copy(at); scene.add(g);
  box(40, 0.6, 30, std("#dbe4ef"), 0, -0.3, 0, g);
  const desk = box(18, 1, 10, std("#c08552"), 0, 0.5, 0, g);
  const P = new THREE.Group(); P.position.set(1, 1, -1); P.rotation.x = -0.12; g.add(P);
  box(4.4, 8.6, 0.45, std("#111827", { metalness: 0.3, roughness: 0.35 }), 0, 4.3, 0, P);
  const scrMat = new THREE.MeshBasicMaterial({ map: ET.home, toneMapped: false, transparent: true });
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(3.95, 8.1), scrMat); scr.position.set(0, 4.3, 0.235); P.add(scr);
  box(1.6, 0.5, 1.4, std("#334155"), 0, 0.25, 0.4, P); // stand
  const tap = new THREE.Mesh(new THREE.RingGeometry(0.25, 0.42, 28), glowMat("#ffffff", 0)); tap.position.set(-0.8, 3.2, 0.26); P.add(tap);
  const glow = sprite(ET.glow, 12, g); glow.position.set(1, 5.5, -0.8);
  const man = person(41, false); man.obj.scale.setScalar(1.7); man.obj.position.set(-3.3, 1, 1.6); man.obj.rotation.y = 0.9; g.add(man.obj);
  const icons = ["call", "msg", "contact"].map((k, i) => { const s = glowSprite(ET.ic[k], 2.4, g, true); s.position.set(4.3, 7.4 - i * 2.6, 0.6); const x = glowSprite(ET.x, 1.1, g, true); x.position.copy(s.position).add(V(0.85, -0.75, 0.2)); s.visible = x.visible = false; return { s, x, k }; });
  const what = glowSprite(ET.what, 1.8, g, true); what.position.set(-3.3, 5.3, 1.6); what.visible = false;
  return { group: g, scrMat, tap, glow, man, icons, what };
}

// ---------------------------------------------------------------- road with a row of cars
export function buildRoad(scene, at) {
  const g = new THREE.Group(); g.position.copy(at); scene.add(g);
  box(160, 1, 40, std("#8fbf7a"), 0, -0.5, 0, g);
  box(160, 0.06, 7, std("#3b4252"), 0, 0.03, 0, g);
  box(160, 0.1, 1.6, std("#cbd5e1"), 0, 0.05, -4.3, g); box(160, 0.1, 1.6, std("#cbd5e1"), 0, 0.05, 4.3, g);
  for (let x = -80; x < 80; x += 4) box(1.8, 0.07, 0.18, std("#f5f7fa"), x, 0.07, 0, g);
  const R = rng(55);
  for (let x = -76; x < 76; x += 9) { const h = 4 + R() * 9, w = 6 + R() * 2; const m = std(["#e2e8f0", "#bfdbfe", "#fde68a", "#fecaca"][Math.floor(R() * 4)]); box(w, h, 5, m, x, h / 2, -9, g); }
  for (let x = -74; x < 76; x += 10) { const tr = new THREE.Mesh(new THREE.ConeGeometry(1.2, 3, 8), std("#16a34a")); tr.position.set(x, 2.6, -5.6); tr.castShadow = true; g.add(tr); const tk = cyl(0.18, 1.2, std("#78350f"), 6); tk.position.set(x, 0.6, -5.6); g.add(tk); }
  const cars = [];
  for (let i = 0; i < 6; i++) { const c = car(300 + i, i === 3); g.add(c.group); c.lane = i % 2 ? -1.7 : 1.7; c.x0 = -30 + i * 7.5 + (i % 2) * 2.5; cars.push(c); }
  return { group: g, cars, hero: cars[3] };
}

// ---------------------------------------------------------------- pump house, pipe and houses with taps
export function buildWater(scene, at) {
  const g = new THREE.Group(); g.position.copy(at); scene.add(g);
  box(90, 1, 30, std("#a7d08c"), 0, -0.5, 0, g);
  // pump house at x = -14
  const ph = new THREE.Group(); ph.position.set(-14, 0, 0); g.add(ph);
  box(6, 4.5, 5, std("#e2e8f0"), 0, 2.25, 0, ph);
  const roof = box(6.6, 0.4, 5.6, std("#0066DE"), 0, 4.7, 0, ph);
  const wheel = new THREE.Group(); wheel.position.set(3.25, 2.2, 0.5); ph.add(wheel);
  const wm = cyl(1.2, 0.3, std("#64748b", { metalness: 0.5, roughness: 0.4 }), 20); wm.rotation.z = Math.PI / 2; wheel.add(wm);
  for (let k = 0; k < 4; k++) { const sp = box(0.12, 2.2, 0.25, std("#FF8A00"), 0.2, 0, 0, wheel); sp.rotation.x = (k * Math.PI) / 4; }
  const panelMat = std("#0B1E3F", { emissive: new THREE.Color("#22C55E"), emissiveIntensity: 1 });
  const panel = box(1.6, 1.2, 0.1, panelMat, 0.9, 2.8, 2.56, ph);
  const panelX = glowSprite(ET.x, 1.6, ph, true); panelX.position.set(0.9, 4.6, 2.7); panelX.visible = false;
  // tank
  const tank = cyl(1.8, 3.6, std("#93c5fd"), 20); tank.position.set(-14 - 5, 1.8, -1); g.add(tank);
  // pipe from pump to houses along +x at z = 2.6, y = 0.9
  const PIPE = { x0: -11, x1: 30, y: 0.9, z: 2.6 };
  const pipe = cyl(0.42, PIPE.x1 - PIPE.x0, new THREE.MeshStandardMaterial({ color: "#cbd5e1", transparent: true, opacity: 0.35, roughness: 0.2 }), 16);
  pipe.rotation.z = Math.PI / 2; pipe.position.set((PIPE.x0 + PIPE.x1) / 2, PIPE.y, PIPE.z); pipe.castShadow = false; g.add(pipe);
  const waterMat = glowMat("#38bdf8", 0.85);
  const water = cyl(0.3, PIPE.x1 - PIPE.x0, waterMat, 12); water.rotation.z = Math.PI / 2; water.position.copy(pipe.position); water.castShadow = false; g.add(water);
  const flow = Array.from({ length: 34 }, (_, i) => { const s = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), glowMat("#e0f2fe", 0.95)); g.add(s); return s; });
  const houses = [], R = rng(9);
  [4, 14, 24].forEach((x, i) => {
    const hg = new THREE.Group(); hg.position.set(x, 0, -1.5); g.add(hg);
    box(5, 3.4, 4, std(["#fef3c7", "#e0f2fe", "#fce7f3"][i]), 0, 1.7, 0, hg);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(3.9, 2, 4), std("#b45309")); roof.rotation.y = Math.PI / 4; roof.position.y = 4.4; roof.castShadow = true; hg.add(roof);
    box(0.2, 1.6, 0.2, std("#94a3b8"), 1.6, 0.8, 4.1, hg); // riser from pipe
    const spout = box(0.7, 0.18, 0.18, std("#94a3b8", { metalness: 0.6 }), 1.3, 1.7, 4.1, hg);
    const bucket = cyl(0.5, 0.7, std("#0066DE"), 14); bucket.position.set(1.0, 0.35, 4.1); hg.add(bucket);
    const stream = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1, 8), glowMat("#7dd3fc", 0.9)); stream.position.set(1.0, 1.15, 4.1); hg.add(stream);
    const drops = Array.from({ length: 3 }, () => { const d = sprite(ET.drop, 0.45, hg); d.visible = false; return d; });
    houses.push({ hg, stream, drops, x, i });
  });
  return { group: g, wheel, panelMat, panelX, waterMat, water, flow, houses, PIPE };
}

// ---------------------------------------------------------------- hospital ward
export function buildWard(scene, at) {
  const g = new THREE.Group(); g.position.copy(at); scene.add(g);
  box(20, 0.6, 16, std("#e2e8f0"), 0, -0.3, 0, g);
  box(20, 9, 0.5, std("#cfe3f0"), 0, 4.5, -8, g); box(0.5, 9, 16, std("#dbeafe"), -10, 4.5, 0, g);
  const wl = box(3.2, 0.2, 0.6, std("#f8fafc", { emissive: new THREE.Color("#ffffff"), emissiveIntensity: 0 }), -2, 8, -7.6, g);
  // bed + patient
  const bed = new THREE.Group(); bed.position.set(-1.5, 0, -2); g.add(bed);
  box(3.4, 0.9, 6.4, std("#94a3b8"), 0, 0.6, 0, bed); box(3.2, 0.4, 6.2, std("#f8fafc"), 0, 1.25, 0, bed); box(3.4, 1.6, 0.3, std("#64748b"), 0, 1.5, -3.2, bed);
  box(2.2, 0.25, 1, std("#ffffff"), 0, 1.55, -2.4, bed); // pillow
  const pat = person(77, false); pat.obj.rotation.x = -Math.PI / 2; pat.obj.position.set(0, 1.75, -2.6); pat.obj.scale.setScalar(1.3); bed.add(pat.obj);
  box(3.0, 0.3, 3.6, std("#7dd3fc"), 0, 1.72, 0.9, bed); // blanket
  // monitor on a stand
  const mon = new THREE.Group(); mon.position.set(2.6, 0, -4.6); mon.rotation.y = -0.35; g.add(mon);
  const pole = cyl(0.12, 4.6, std("#64748b"), 8); pole.position.y = 2.3; mon.add(pole);
  box(3.2, 2.2, 0.4, std("#1f2937"), 0, 5.2, 0, mon);
  const scrMat = new THREE.MeshBasicMaterial({ map: ET.ecg, toneMapped: false });
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 1.9), scrMat); scr.position.set(0, 5.2, 0.21); mon.add(scr);
  const monGlow = sprite(ET.glow, 6, mon); monGlow.position.set(0, 5.2, 0.6);
  const ledMat = std("#111827", { emissive: new THREE.Color("#22C55E"), emissiveIntensity: 1 }); box(0.25, 0.25, 0.1, ledMat, 1.3, 6.0, 0.22, mon);
  // doctor with a torch
  const doc = person(12, false); doc.obj.scale.setScalar(1.5); doc.obj.position.set(6.2, 0, -1.2); doc.obj.rotation.y = -1.9; g.add(doc.obj);
  box(0.66, 0.75, 0.6, std("#f8fafc"), 0, 1.0, 0, doc.obj); // white coat
  const torch = new THREE.Group(); torch.position.set(5.6, 2.2, -1.5); g.add(torch);
  const tb = cyl(0.12, 0.6, std("#334155"), 10); tb.rotation.z = Math.PI / 2; torch.add(tb);
  const beam = new THREE.Mesh(new THREE.ConeGeometry(1.6, 6, 24, 1, true), new THREE.MeshBasicMaterial({ color: "#fff7cc", transparent: true, opacity: 0.22, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }));
  beam.position.set(-3, 0, 0); beam.rotation.z = -Math.PI / 2; torch.add(beam);
  const spot = sprite(ET.warm, 3.5, g); spot.position.set(0.5, 2.4, -1.4);
  return { group: g, scrMat, monGlow, ledMat, torch, beam, spot, doc, mon };
}
