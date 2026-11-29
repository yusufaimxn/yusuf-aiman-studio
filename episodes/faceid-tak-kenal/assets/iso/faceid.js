// Face-recognition worlds for "Apa Jadi Kalau Face ID Tak Kenal Muka Sesiapa?" (episode #13; generic, no real brands).
import * as THREE from "../vendor/three.module.js";
import { std, box, canvasTex, rr, FONT, person, sprite, rng, TEX } from "./kit.js";
import { ET } from "./elec.js";

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const glowMat = (c, o = 1) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, toneMapped: false, depthWrite: false });
const top = (s) => { s.material.depthTest = false; s.renderOrder = 10; return s; };
const scrPlane = (w, h, map) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map, toneMapped: false, transparent: true }));
const radial = (c0, c1) => canvasTex(256, 256, (g) => { const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, c0); gr.addColorStop(0.4, c1); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); });

// ---------------------------------------------------------------- textures
// the face-scan glyph: four corner brackets + a simple face
function faceGlyph(g, cx, cy, s, col, lw) {
  g.strokeStyle = col; g.lineWidth = lw; g.lineCap = "round"; g.lineJoin = "round";
  const a = s * 0.5, b = s * 0.2;
  for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { g.beginPath(); g.moveTo(cx + sx * a, cy + sy * (a - b)); g.lineTo(cx + sx * a, cy + sy * a); g.lineTo(cx + sx * (a - b), cy + sy * a); g.stroke(); }
  g.beginPath(); g.moveTo(cx - s * 0.16, cy - s * 0.14); g.lineTo(cx - s * 0.16, cy - s * 0.04); g.moveTo(cx + s * 0.16, cy - s * 0.14); g.lineTo(cx + s * 0.16, cy - s * 0.04); g.stroke();
  g.beginPath(); g.moveTo(cx, cy - s * 0.1); g.lineTo(cx, cy + s * 0.04); g.lineTo(cx - s * 0.05, cy + s * 0.04); g.stroke();
  g.beginPath(); g.arc(cx, cy + s * 0.08, s * 0.17, 0.25 * Math.PI, 0.75 * Math.PI); g.stroke();
}
const faceTex = (col, bg) => canvasTex(256, 256, (g) => {
  if (bg) { g.fillStyle = bg; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); faceGlyph(g, 128, 128, 140, "#fff", 14); }
  else faceGlyph(g, 128, 128, 200, col, 16);
});
const padlock = (g, cx, cy, s, col) => {
  g.strokeStyle = col; g.fillStyle = col; g.lineWidth = s * 0.12; g.beginPath(); g.arc(cx, cy - s * 0.12, s * 0.26, Math.PI, 0); g.stroke();
  rr(g, cx - s * 0.4, cy - s * 0.12, s * 0.8, s * 0.62, s * 0.1); g.fill();
};
const lockTex = canvasTex(256, 256, (g) => { g.fillStyle = "#FF8A00"; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); padlock(g, 128, 120, 150, "#fff"); });
const lockGreenTex = canvasTex(256, 256, (g) => { g.fillStyle = "#22C55E"; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.strokeStyle = "#fff"; g.lineWidth = 26; g.lineCap = "round"; g.beginPath(); g.moveTo(74, 132); g.lineTo(112, 170); g.lineTo(184, 92); g.stroke(); });
// phone lock screen: scanning (cyan), failed (red)
const lockScreen = (state) => canvasTex(360, 740, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 740); gr.addColorStop(0, "#0B1E3F"); gr.addColorStop(1, "#0066DE"); g.fillStyle = gr; rr(g, 0, 0, 360, 740, 36); g.fill();
  g.fillStyle = "#000"; rr(g, 130, 18, 100, 30, 15); g.fill(); // camera notch
  g.fillStyle = "#fff"; g.font = FONT(84, 800); g.textAlign = "center"; g.fillText("9:41", 180, 190);
  const col = state === "fail" ? "#FF4D5E" : "#00C2FF";
  if (state === "fail") { g.fillStyle = "rgba(255,77,94,0.18)"; g.beginPath(); g.arc(180, 400, 120, 0, 7); g.fill(); }
  faceGlyph(g, 180, 400, 190, col, 14);
  g.font = FONT(34, 800); g.fillStyle = col; g.fillText(state === "fail" ? "TAK KENAL" : "IMBAS MUKA...", 180, 580);
  padlock(g, 180, 670, 60, "rgba(255,255,255,0.85)");
});
// passcode keypad, n = dots filled; ok = unlocked tick
const keypad = (n, ok = false) => canvasTex(360, 740, (g) => {
  g.fillStyle = "#0b1220"; rr(g, 0, 0, 360, 740, 36); g.fill();
  g.fillStyle = "#000"; rr(g, 130, 18, 100, 30, 15); g.fill();
  g.fillStyle = "#e2e8f0"; g.font = FONT(30, 700); g.textAlign = "center"; g.fillText("PASSCODE", 180, 120);
  for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(80 + i * 40, 175, 12, 0, 7); g.strokeStyle = ok ? "#22C55E" : "#fff"; g.lineWidth = 4; g.stroke(); if (i < n) { g.fillStyle = ok ? "#22C55E" : "#fff"; g.fill(); } }
  g.font = FONT(46, 700);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) {
    if (r === 3 && c !== 1) continue;
    const x = 80 + c * 100, y = 270 + r * 112;
    g.fillStyle = "rgba(255,255,255,0.16)"; g.beginPath(); g.arc(x, y, 42, 0, 7); g.fill();
    g.fillStyle = "#fff"; g.textBaseline = "middle"; g.fillText(r === 3 ? "0" : String(r * 3 + c + 1), x, y + 2);
  }
});
const KEYPAD = Array.from({ length: 7 }, (_, n) => keypad(n));
const KEYOK = keypad(6, true);
// payment terminal + floating phone card
const termTex = (bad) => canvasTex(256, 192, (g) => {
  g.fillStyle = bad ? "#3b0a12" : "#0B1E3F"; g.fillRect(0, 0, 256, 192);
  g.fillStyle = bad ? "#FF4D5E" : "#00C2FF"; g.font = FONT(52, 800); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(bad ? "GAGAL" : "BAYAR", 128, 100);
});
const appCard = (bad) => canvasTex(256, 420, (g) => {
  g.fillStyle = "#111827"; rr(g, 4, 4, 248, 412, 40); g.fill();
  const gr = g.createLinearGradient(0, 0, 0, 420); gr.addColorStop(0, "#F5F7FA"); gr.addColorStop(1, "#dbeafe"); g.fillStyle = gr; rr(g, 18, 18, 220, 384, 30); g.fill();
  g.fillStyle = "#0066DE"; rr(g, 18, 18, 220, 70, 30); g.fill(); g.fillRect(18, 60, 220, 28);
  g.fillStyle = "#fff"; g.font = FONT(34, 800); g.textAlign = "center"; g.fillText("BANK", 128, 66);
  const col = bad ? "#FF4D5E" : "#0066DE";
  faceGlyph(g, 128, 210, 130, col, 12);
  g.fillStyle = col; g.font = FONT(30, 800); g.fillText(bad ? "GAGAL" : "SCAN MUKA", 128, 340);
});
const signTex = (text, bg, fg = "#fff", w = 768, h = 192, px = 92) => canvasTex(w, h, (g) => { g.fillStyle = bg; rr(g, 6, 6, w - 12, h - 12, 30); g.fill(); g.fillStyle = fg; g.font = FONT(px); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, w / 2, h / 2 + 4); });
const panelTex = (state) => canvasTex(200, 300, (g) => {
  g.fillStyle = "#0b1220"; rr(g, 0, 0, 200, 300, 26); g.fill();
  const col = state === "bad" ? "#FF4D5E" : state === "ok" ? "#22C55E" : "#00C2FF";
  faceGlyph(g, 100, 130, 130, col, 11);
  g.fillStyle = col; g.fillRect(30, 250, 140, 16);
});
const codeTex = (s, col = "#00C2FF") => canvasTex(256, 96, (g) => {
  g.fillStyle = "rgba(11,30,63,0.85)"; rr(g, 4, 4, 248, 88, 22); g.fill(); g.strokeStyle = col; g.lineWidth = 4; rr(g, 4, 4, 248, 88, 22); g.stroke();
  g.fillStyle = col; g.font = "700 50px 'JetBrains Mono', monospace"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, 128, 50);
});
const CODES = ["A7F3", "0C91", "5E2B", "D41A", "9B07", "3FC8", "E62D", "18A4"];
const chipTopTex = canvasTex(256, 256, (g) => { g.fillStyle = "#111827"; g.fillRect(0, 0, 256, 256); g.strokeStyle = "#334155"; g.lineWidth = 8; g.strokeRect(14, 14, 228, 228); padlock(g, 128, 120, 110, "#cbd5e1"); g.fillStyle = "#cbd5e1"; g.font = FONT(30); g.textAlign = "center"; g.fillText("CIP", 128, 214); });
const neqTex = canvasTex(256, 256, (g) => { g.fillStyle = "#FF4D5E"; g.beginPath(); g.arc(128, 128, 118, 0, 7); g.fill(); g.strokeStyle = "#fff"; g.lineWidth = 22; g.lineCap = "round"; g.beginPath(); g.moveTo(70, 104); g.lineTo(186, 104); g.moveTo(70, 152); g.lineTo(186, 152); g.moveTo(160, 62); g.lineTo(96, 194); g.stroke(); });
const eqTex = canvasTex(256, 256, (g) => { g.fillStyle = "#22C55E"; g.beginPath(); g.arc(128, 128, 118, 0, 7); g.fill(); g.strokeStyle = "#fff"; g.lineWidth = 22; g.lineCap = "round"; g.beginPath(); g.moveTo(70, 104); g.lineTo(186, 104); g.moveTo(70, 152); g.lineTo(186, 152); g.stroke(); });
const beamTex = canvasTex(64, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "rgba(0,194,255,0.9)"); gr.addColorStop(1, "rgba(0,194,255,0.05)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 256); });

export const FX = {
  glow: ET.glow, red: ET.red, warm: ET.warm, x: ET.x, what: TEX.what, bang: TEX.bang, home: ET.home, off: ET.off,
  faceCyan: faceTex("#00C2FF"), faceRed: faceTex("#FF4D5E"), faceGreen: faceTex("#22C55E"),
  faceBadge: faceTex(null, "#0066DE"), faceBadgeRed: faceTex(null, "#FF4D5E"), faceBadgeGreen: faceTex(null, "#22C55E"),
  lock: lockTex, lockOk: lockGreenTex, scan: lockScreen("scan"), fail: lockScreen("fail"), KEYPAD, KEYOK,
  termOk: termTex(false), termBad: termTex(true), appOk: appCard(false), appBad: appCard(true),
  panelIdle: panelTex("idle"), panelBad: panelTex("bad"), panelOk: panelTex("ok"),
  codes: CODES.map((c) => codeTex(c)), codesRed: CODES.map((c) => codeTex(c, "#FF4D5E")), neq: neqTex, eq: eqTex,
  ir: radial("rgba(255,120,200,1)", "rgba(200,40,140,0.55)"), irCyan: radial("rgba(160,240,255,1)", "rgba(0,194,255,0.55)"), green: radial("rgba(80,255,140,0.9)", "rgba(34,197,94,0.35)"),
};

// ---------------------------------------------------------------- scan beam: a soft cone from a camera point to a target (both world space)
export function scanBeam(scene, col = "#00C2FF") {
  const geo = new THREE.ConeGeometry(1, 1, 24, 1, true); geo.translate(0, -0.5, 0); // apex at origin, base at y=-1
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.25, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }));
  m.visible = false; scene.add(m);
  const up = V(0, -1, 0);
  return { m, set(a, b, r, op, color) {
    const d = b.clone().sub(a), L = d.length();
    m.position.copy(a); m.scale.set(r, L, r); m.quaternion.setFromUnitVectors(up, d.normalize());
    m.material.opacity = op; if (color) m.material.color.set(color); m.visible = op > 0.005;
  } };
}

// ---------------------------------------------------------------- big phone (screen faces +z), used in the bedroom and the dark phone world
export function bigPhone(parent, s = 1) {
  const P = new THREE.Group(); parent.add(P);
  box(4.4 * s, 8.6 * s, 0.45 * s, std("#111827", { metalness: 0.3, roughness: 0.35 }), 0, 4.3 * s, 0, P);
  const scrMat = new THREE.MeshBasicMaterial({ map: FX.off, toneMapped: false, transparent: true });
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(3.95 * s, 8.1 * s), scrMat); scr.position.set(0, 4.3 * s, 0.235 * s); P.add(scr);
  const camPt = new THREE.Object3D(); camPt.position.set(0, 8.12 * s, 0.3 * s); P.add(camPt); // front camera / dot projector
  const camGlow = sprite(FX.glow, 1.0 * s, P); camGlow.position.set(0, 8.12 * s, 0.32 * s); camGlow.visible = false;
  return { P, scrMat, camPt, camGlow };
}

// ---------------------------------------------------------------- bedroom: morning window, bed, person + big phone
export function buildBedroom(scene, at) {
  const g = new THREE.Group(); g.position.copy(at); scene.add(g);
  box(28, 0.6, 24, std("#e9d8c4"), 0, -0.3, 0, g);
  for (let x = -13; x <= 13; x += 2) box(0.06, 0.02, 24, std("#d9c3aa"), x, 0.01, 0, g);
  box(28, 12, 0.6, std("#dbeafe"), 0, 6, -12, g); box(0.6, 12, 24, std("#e0e7ff"), -14, 6, 0, g);
  // window with morning light
  const winM = std("#fff7d6", { emissive: new THREE.Color("#ffe6a8"), emissiveIntensity: 1.1 });
  box(7, 5, 0.1, winM, 5, 6.5, -11.65, g); box(7.6, 0.35, 0.4, std("#ffffff"), 5, 3.9, -11.5, g); box(0.25, 5, 0.2, std("#ffffff"), 5, 6.5, -11.55, g);
  const sunG = sprite(FX.warm, 14, g); sunG.position.set(5, 6.5, -10.8);
  // bed
  box(9, 1.6, 12, std("#8b5e3c"), -8.5, 0.8, -5, g); box(8.6, 0.8, 11.6, std("#f8fafc"), -8.5, 2.0, -5, g);
  box(8.7, 0.5, 6.5, std("#0066DE"), -8.5, 2.5, -2.4, g); box(3.2, 0.7, 2.2, std("#ffffff"), -10.2, 2.7, -9.6, g); box(3.2, 0.7, 2.2, std("#ffffff"), -6.6, 2.7, -9.6, g);
  box(9, 4, 0.5, std("#8b5e3c"), -8.5, 2.0, -11.2, g);
  // bedside table + lamp, rug, plant
  box(2.6, 2.2, 2.6, std("#a16207"), -2.5, 1.1, -9.5, g);
  const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.8, 1.1, 12), std("#fde68a", { emissive: new THREE.Color("#ffd27a"), emissiveIntensity: 0.6 })); lamp.position.set(-2.5, 3.0, -9.5); g.add(lamp);
  box(10, 0.05, 7, std("#FF8A00"), 1.5, 0.03, 3, g);
  const pot = box(1.3, 1.3, 1.3, std("#b45309"), 11.5, 0.65, -9.5, g); const leaf = new THREE.Mesh(new THREE.IcosahedronGeometry(1.4, 0), std("#16a34a")); leaf.position.set(11.5, 2.4, -9.5); leaf.castShadow = true; g.add(leaf);
  // the phone (stands up on "angkat") and its owner
  const base = new THREE.Group(); base.position.set(3, 0, 0); g.add(base);
  const ph = bigPhone(base, 1);
  box(1.6, 0.5, 1.4, std("#334155"), 0, 0.25, 0.3, base);
  const man = person(41, false); man.obj.scale.setScalar(1.9); man.obj.position.set(-3.4, 0, 3.4); man.obj.rotation.y = 0.75; g.add(man.obj);
  const beam = scanBeam(scene);
  const x = top(sprite(FX.x, 1.8, g)); x.visible = false;
  const lock = top(sprite(FX.lock, 2.2, g)); lock.visible = false;
  const what = top(sprite(FX.what, 1.8, g)); what.visible = false;
  return { group: g, base, ph, man, beam, x, lock, what };
}

// ---------------------------------------------------------------- shop counter: payment terminal, customer, cashier
export function buildShop(scene, at) {
  const g = new THREE.Group(); g.position.copy(at); scene.add(g);
  box(34, 0.6, 26, std("#e2e8f0"), 0, -0.3, 0, g);
  for (let x = -16; x <= 16; x += 4) box(0.06, 0.02, 26, std("#cbd5e1"), x, 0.01, 0, g);
  box(34, 11, 0.6, std("#fef3c7"), 0, 5.5, -10, g);
  const sign = scrPlane(10, 2.5, signTex("KEDAI", "#22C55E")); sign.position.set(0, 9, -9.65); g.add(sign);
  const COLS = ["#0066DE", "#FF8A00", "#22C55E", "#E23B3B", "#8B5CF6", "#F59E0B"], R = rng(13);
  for (const sx of [-10, 10]) for (let r = 0; r < 3; r++) {
    box(9, 0.3, 2.2, std("#94a3b8"), sx, 1.6 + r * 2.2, -8.6, g);
    for (let i = 0; i < 6; i++) box(1.1, 1.3 + R() * 0.4, 1.3, std(COLS[Math.floor(R() * 6)]), sx - 3.7 + i * 1.45, 2.4 + r * 2.2, -8.6, g);
  }
  box(14, 3.2, 3.4, std("#0B1E3F"), 0, 1.6, -2.5, g); box(14.3, 0.3, 3.7, std("#cbd5e1"), 0, 3.35, -2.5, g);
  // terminal
  const term = new THREE.Group(); term.position.set(2.5, 3.5, -2.0); g.add(term);
  box(1.8, 0.5, 2.4, std("#1f2937"), 0, 0.25, 0, term);
  const tScr = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.1), new THREE.MeshBasicMaterial({ map: FX.termOk, toneMapped: false })); tScr.position.set(0, 0.85, 0.4); tScr.rotation.x = -0.6; term.add(tScr);
  box(1.6, 1.2, 0.2, std("#1f2937"), 0, 0.85, 0.32, term).rotation.x = -0.6;
  tScr.position.z = 0.45; tScr.renderOrder = 2;
  // goods on the counter (a bag the cashier pulls back on "Gagal")
  const bag = new THREE.Group(); bag.position.set(-2.5, 3.5, -1.6); g.add(bag);
  box(2.4, 2.2, 1.6, std("#f5d0a9"), 0, 1.1, 0, bag); box(0.9, 1.0, 0.8, std("#E23B3B"), -0.5, 2.5, 0, bag); box(0.7, 1.3, 0.7, std("#22C55E"), 0.5, 2.6, 0.1, bag);
  const cashier = person(52, false); cashier.obj.scale.setScalar(1.8); cashier.obj.position.set(1, 0, -6); g.add(cashier.obj);
  const cust = person(53, false); cust.obj.scale.setScalar(1.8); cust.obj.position.set(0.5, 0, 2.6); cust.obj.rotation.y = Math.PI; g.add(cust.obj);
  const app = top(sprite(FX.appOk, 1, g)); app.center.set(0.5, 0); app.visible = false;
  const x = top(sprite(FX.x, 1.6, g)); x.visible = false;
  return { group: g, tScr, bag, cashier, cust, app, x };
}

// ---------------------------------------------------------------- office entrance: glass doors that open only for a known face
export function buildOffice(scene, at) {
  const g = new THREE.Group(); g.position.copy(at); scene.add(g);
  box(46, 0.6, 36, std("#d6dde8"), 0, -0.3, 6, g);
  for (let x = -22; x <= 22; x += 3) box(0.08, 0.02, 28, std("#c3ccd9"), x, 0.01, 8, g);
  box(30, 12, 10, std("#cbd5e1"), 0, 6, -6, g); box(30.2, 1.2, 10.2, std("#0B1E3F"), 0, 12.4, -6, g);
  for (let y = 7.5; y < 12; y += 2) for (let x = -13; x <= 13; x += 3.2) if (Math.abs(x) > 5) box(2.4, 1.3, 0.1, std("#93c5fd", { emissive: new THREE.Color("#bfdbfe"), emissiveIntensity: 0.3 }), x, y, -0.95, g);
  box(9, 6.2, 0.3, std("#334155"), 0, 3.1, -0.9, g);
  const sign = scrPlane(8, 2, signTex("OFIS", "#0066DE")); sign.position.set(0, 7.9, -0.75); g.add(sign);
  box(8.2, 5.4, 0.1, std("#e0f2fe", { emissive: new THREE.Color("#dbeafe"), emissiveIntensity: 0.5 }), 0, 2.8, -1.2, g);
  const glassM = new THREE.MeshStandardMaterial({ color: "#9bd3f5", transparent: true, opacity: 0.55, roughness: 0.05, metalness: 0.1 });
  const doors = [-1, 1].map((s) => { const d = box(3.9, 5.3, 0.14, glassM, s * 1.98, 2.75, -0.6, g); box(0.12, 5.3, 0.18, std("#94a3b8"), s * 0.05, 0, 0, d); return d; });
  for (const x of [-11, -6.5, 6.5, 11]) box(3.6, 4.5, 0.12, glassM, x, 2.6, -0.95, g);
  const ledM = std("#111827", { emissive: new THREE.Color("#00C2FF"), emissiveIntensity: 1.2 }); box(8.6, 0.25, 0.2, ledM, 0, 6.05, -0.6, g);
  // scanner pillar beside the door
  box(1.2, 4.6, 1.0, std("#e2e8f0"), 5.6, 2.3, 0.6, g);
  const pScr = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.5), new THREE.MeshBasicMaterial({ map: FX.panelIdle, toneMapped: false })); pScr.position.set(5.6, 3.6, 1.11); g.add(pScr);
  const camPt = V(5.6, 4.5, 1.2);
  const man = person(47, false); man.obj.scale.setScalar(1.8); g.add(man.obj);
  const beam = scanBeam(scene);
  const x = top(sprite(FX.x, 1.4, g)); x.visible = false;
  const bang = top(sprite(FX.what, 1.6, g)); bang.visible = false;
  const others = [person(45, true), person(46, false)].map((p, i) => { p.obj.scale.setScalar(1.6); p.obj.position.set(i ? 9 : -9, 0, i ? 6 : 4); p.obj.rotation.y = i ? -0.6 : 0.5; g.add(p.obj); return p; });
  for (const px of [-5.2]) { box(1.2, 1.0, 1.2, std("#a16207"), px, 0.5, 1.2, g); const tr = new THREE.Mesh(new THREE.SphereGeometry(1.0, 10, 8), std("#16a34a")); tr.position.set(px, 1.9, 1.2); tr.castShadow = true; g.add(tr); }
  return { group: g, doors, ledM, pScr, camPt, man, beam, x, bang, others };
}

// ---------------------------------------------------------------- airport: a row of face gates, queues behind each
export function buildAirport(scene, at) {
  const g = new THREE.Group(); g.position.copy(at); scene.add(g);
  box(60, 0.6, 44, std("#E5E7EB"), 0, -0.3, 4, g);
  for (let x = -28; x <= 28; x += 4) box(0.1, 0.03, 44, std("#cbd5e1"), x, 0.02, 4, g);
  box(60, 8, 0.3, std("#BFDBFE", { transparent: true, opacity: 0.45 }), 0, 4, -10, g);
  const jet = new THREE.Group(); jet.position.set(6, 0, -17); g.add(jet);
  const fus = new THREE.Mesh(new THREE.CapsuleGeometry(1.4, 16, 4, 12), std("#f8fafc")); fus.rotation.z = Math.PI / 2; fus.position.y = 2.6; fus.castShadow = true; jet.add(fus);
  box(3.4, 0.25, 18, std("#cbd5e1"), 0.4, 2.3, 0, jet); box(1.6, 3.2, 0.3, std("#0066DE"), -8, 4.6, 0, jet);
  const sign = scrPlane(14, 2.4, signTex("BERLEPAS", "#0B1E3F", "#00C2FF", 1024, 192, 100)); sign.position.set(0, 9.5, -9.7); g.add(sign);
  const GX = [-14, -7, 0, 7, 14];
  const gates = GX.map((gx, i) => {
    const gg = new THREE.Group(); gg.position.set(gx, 0, 0); g.add(gg);
    const mat = std("#22C55E", { emissive: new THREE.Color("#22C55E"), emissiveIntensity: 1.1 });
    box(0.8, 4.4, 2.0, std("#F5F7FA"), -1.9, 2.2, 0, gg); box(0.8, 4.4, 2.0, std("#F5F7FA"), 1.9, 2.2, 0, gg); box(4.6, 0.7, 2.0, std("#F5F7FA"), 0, 4.75, 0, gg);
    box(4.4, 0.28, 2.05, mat, 0, 5.25, 0, gg);
    const glass = box(3, 1.2, 0.1, std("#7dd3fc", { transparent: true, opacity: 0.6 }), 0, 1.3, 0, gg);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.3), new THREE.MeshBasicMaterial({ map: FX.panelOk, toneMapped: false })); scr.position.set(1.9, 3.4, 1.02); gg.add(scr);
    const x = top(sprite(FX.x, 1.6, gg)); x.position.set(0, 7, 0); x.visible = false;
    const q = Array.from({ length: 9 }, (_, k) => { const p = person(70 + i * 11 + k, k % 3 === 0); p.obj.scale.setScalar(1.45); p.obj.position.set((k % 2 ? 0.25 : -0.25), 0, 3 + k * 1.6); p.obj.rotation.y = Math.PI; gg.add(p.obj); return p; });
    return { gg, mat, scr, glass, x, q };
  });
  return { group: g, gates };
}

// ---------------------------------------------------------------- city overlay: a crowd on the plaza, a face icon over every head, a giant scan glyph
export function cityFaces(city) {
  const g = city.group, R = rng(91), crowd = [];
  const spots = [];
  for (let i = 0; i < 26; i++) spots.push([(R() - 0.5) * 11, (R() - 0.5) * 11]);
  for (let i = 0; i < 16; i++) { const along = i % 2, k = -20 + (i >> 1) * 5.5; spots.push(along ? [k, 10.3] : [10.3, k]); }
  spots.forEach(([x, z], i) => {
    const p = person(200 + i, i % 4 === 0); p.obj.scale.setScalar(1.5); p.obj.position.set(x, 0.1, z); p.obj.rotation.y = R() * Math.PI * 2; g.add(p.obj);
    const ic = top(sprite(FX.faceBadge, 1.5, g)); ic.position.set(x, 4.0, z); ic.visible = false;
    crowd.push({ p, ic, x, z, d: Math.hypot(x, z), r: R() });
  });
  const big = top(sprite(FX.faceCyan, 16, g)); big.position.set(0, 13, 0); big.visible = false;
  return { crowd, big };
}

// ---------------------------------------------------------------- dark phone world: big phone, a low-poly head, IR dots, wire mesh, code, locked chip
export function buildPhoneWorld(scene, at) {
  const g = new THREE.Group(); g.position.copy(at); scene.add(g);
  const floor = box(60, 0.6, 60, std("#0d1b3a", { emissive: new THREE.Color("#0B1E3F"), emissiveIntensity: 0.5 }), 0, -0.3, 0, g);
  for (let k = -28; k <= 28; k += 4) { box(60, 0.02, 0.06, glowMat("#00C2FF", 0.22), 0, 0.01, k, g); box(0.06, 0.02, 60, glowMat("#00C2FF", 0.22), k, 0.01, 0, g); }
  const ph = bigPhone(g, 1.4); ph.P.position.set(0, 0, 0);
  box(2.2, 0.6, 2.0, std("#334155"), 0, 0.3, 0.4, g);
  // low-poly head (generic, no face details beyond shape) in front of the phone, facing it
  const head = new THREE.Group(); head.position.set(0, 8.4, 11); head.rotation.y = Math.PI; g.add(head);
  const hg = new THREE.IcosahedronGeometry(1, 2); hg.scale(2.1, 2.7, 2.3);
  const P = hg.attributes.position, tmp = V(0, 0, 0);
  for (let i = 0; i < P.count; i++) { // nose bump + chin + eye sockets, all on the +z face
    tmp.fromBufferAttribute(P, i);
    const fz = tmp.z > 0 ? tmp.z / 2.3 : 0;
    if (Math.abs(tmp.x) < 0.5 && tmp.y > -0.9 && tmp.y < 0.5) tmp.z += 0.55 * fz * (1 - Math.abs(tmp.x) / 0.5);
    if (Math.abs(Math.abs(tmp.x) - 0.85) < 0.45 && tmp.y > 0.2 && tmp.y < 0.9) tmp.z -= 0.25 * fz;
    if (tmp.y < -1.6) tmp.z *= 0.85;
    P.setXYZ(i, tmp.x, tmp.y, tmp.z);
  }
  hg.computeVertexNormals();
  const skinM = std("#D9A27A", { transparent: true, opacity: 1 });
  const solid = new THREE.Mesh(hg, skinM); solid.castShadow = true; head.add(solid);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.2, 2.6, 10), std("#D9A27A")); neck.position.y = -3.4; head.add(neck);
  const shoulders = box(6, 1.6, 2.6, std("#0066DE"), 0, -5.2, 0, head);
  const wire = new THREE.LineSegments(new THREE.WireframeGeometry(hg), new THREE.LineBasicMaterial({ color: "#00C2FF", transparent: true, opacity: 0, toneMapped: false }));
  wire.scale.setScalar(1.01); head.add(wire);
  // IR dot targets: vertices on the face side of the head
  const targets = [];
  for (let i = 0; i < P.count; i++) { tmp.fromBufferAttribute(P, i); if (tmp.z > -0.2) targets.push(tmp.clone().multiplyScalar(1.03)); }
  const uniq = []; targets.forEach((v) => { if (!uniq.some((u) => u.distanceToSquared(v) < 0.05)) uniq.push(v); });
  const N = uniq.length;
  const dotGeo = new THREE.BufferGeometry(); dotGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(N * 3), 3));
  const dots = new THREE.Points(dotGeo, new THREE.PointsMaterial({ map: FX.ir, size: 22, sizeAttenuation: false, transparent: true, depthWrite: false, toneMapped: false, color: "#ffffff" }));
  dots.frustumCulled = false; dots.visible = false; g.add(dots);
  const R = rng(17); const delay = uniq.map(() => R());
  // code tiles + the locked chip + compare marks
  const chip = new THREE.Group(); chip.position.set(7.5, 1.0, 6); g.add(chip);
  const chipMat = new THREE.MeshStandardMaterial({ map: chipTopTex, roughness: 0.5, emissive: new THREE.Color("#00C2FF"), emissiveIntensity: 0 });
  box(3.6, 0.8, 3.6, [std("#111827"), std("#111827"), chipMat, std("#111827"), std("#111827"), std("#111827")], 0, 0, 0, chip);
  const pin = std("#d4d4d8", { metalness: 0.8, roughness: 0.3 });
  for (let i = 0; i < 5; i++) { const o = -1.4 + i * 0.7; for (const [x, z, w, d] of [[o, 2.0, 0.3, 0.5], [o, -2.0, 0.3, 0.5], [2.0, o, 0.5, 0.3], [-2.0, o, 0.5, 0.3]]) box(w, 0.14, d, pin, x, -0.25, z, chip); }
  const chipGlow = sprite(FX.glow, 9, chip); chipGlow.position.y = 0.8; chipGlow.visible = false;
  const chipRed = sprite(FX.red, 9, chip); chipRed.position.y = 0.8; chipRed.visible = false;
  const codes = FX.codes.map((t, i) => { const s = top(sprite(t, 1, g)); s.scale.set(2.6, 0.975, 1); s.visible = false; return { s, i }; });
  const stored = [0, 1, 2].map((i) => { const s = top(sprite(FX.codes[i + 3], 1, g)); s.scale.set(2.2, 0.83, 1); s.visible = false; return s; });
  const fresh = [0, 1, 2].map((i) => { const s = top(sprite(FX.codes[i + 3], 1, g)); s.scale.set(2.2, 0.83, 1); s.visible = false; return s; });
  const freshBad = [0, 1, 2].map((i) => FX.codesRed[(i + 5) % 8]);
  const mark = top(sprite(FX.eq, 1.6, g)); mark.visible = false;
  const lock = top(sprite(FX.lock, 2.4, g)); lock.visible = false;
  const what = top(sprite(FX.what, 3, g)); what.visible = false;
  const camPt = new THREE.Object3D(); ph.camPt.add(camPt);
  g.updateMatrixWorld(true);
  return { group: g, ph, head, solid, skinM, wire, dots, targets: uniq, delay, chip, chipMat, chipGlow, chipRed, codes, stored, fresh, freshBad, mark, lock, what };
}
