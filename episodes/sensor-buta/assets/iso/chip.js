// Chip-shortage worlds for "Apa Jadi Kalau Dunia Kehabisan Cip?" (generic, no real brands or places).
import * as THREE from "../vendor/three.module.js";
import { std, box, canvasTex, rr, FONT, person, sprite, rng, TEX } from "./kit.js";
import { car } from "./elec.js";

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const glowMat = (c, o = 1) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, toneMapped: false });
const cyl = (r, h, mat, seg = 18) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), mat); m.castShadow = true; m.receiveShadow = true; return m; };
const top = (s) => { s.material.depthTest = false; s.renderOrder = 10; return s; };
const topMat = (map) => [std("#111827"), std("#111827"), new THREE.MeshStandardMaterial({ map, roughness: 0.5 }), std("#111827"), std("#111827"), std("#111827")];

// ---------------------------------------------------------------- textures
const chipTex = (label = "CIP") => canvasTex(256, 256, (g) => { g.fillStyle = "#111827"; g.fillRect(0, 0, 256, 256); g.strokeStyle = "#334155"; g.lineWidth = 8; g.strokeRect(14, 14, 228, 228); g.fillStyle = "#cbd5e1"; g.font = FONT(84); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(label, 128, 136); g.beginPath(); g.arc(44, 44, 10, 0, 7); g.fill(); });
const boxTex = canvasTex(256, 256, (g) => { g.fillStyle = "#e7c9a0"; g.fillRect(0, 0, 256, 256); g.fillStyle = "#0B1E3F"; rr(g, 64, 64, 128, 128, 10); g.fill(); g.strokeStyle = "#d4a63a"; g.lineWidth = 8; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(84 + i * 30, 50); g.lineTo(84 + i * 30, 64); g.moveTo(84 + i * 30, 192); g.lineTo(84 + i * 30, 206); g.stroke(); } });
const signTex = (text, bg, fg = "#fff", w = 768, h = 192, px = 92) => canvasTex(w, h, (g) => { g.fillStyle = bg; rr(g, 6, 6, w - 12, h - 12, 30); g.fill(); g.fillStyle = fg; g.font = FONT(px); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, w / 2, h / 2 + 4); });
const crackTex = canvasTex(180, 360, (g) => { g.fillStyle = "#0b1220"; rr(g, 0, 0, 180, 360, 24); g.fill(); g.strokeStyle = "rgba(255,255,255,0.9)"; g.lineWidth = 4; const P = [[90, 150], [20, 60], [90, 150], [160, 40], [90, 150], [30, 300], [90, 150], [170, 250], [90, 150], [100, 350]]; for (let i = 0; i < P.length; i += 2) { g.beginPath(); g.moveTo(...P[i]); g.lineTo(...P[i + 1]); g.stroke(); } });
const cardTex = (hasChip) => canvasTex(512, 320, (g) => {
  const gr = g.createLinearGradient(0, 0, 512, 320); gr.addColorStop(0, "#0066DE"); gr.addColorStop(1, "#0B1E3F"); g.fillStyle = gr; rr(g, 0, 0, 512, 320, 28); g.fill();
  g.fillStyle = "rgba(255,255,255,0.85)"; g.font = FONT(30, 700); g.fillText("BANK", 40, 60); for (let i = 0; i < 4; i++) { rr(g, 40 + i * 110, 230, 90, 22, 8); g.fill(); }
  if (hasChip) { const c = g.createLinearGradient(60, 110, 160, 190); c.addColorStop(0, "#f8e08e"); c.addColorStop(1, "#c99a2e"); g.fillStyle = c; rr(g, 60, 110, 100, 78, 12); g.fill(); g.strokeStyle = "#8a6a1e"; g.lineWidth = 3; g.strokeRect(85, 110, 50, 78); g.beginPath(); g.moveTo(60, 149); g.lineTo(160, 149); g.stroke(); }
  else { g.strokeStyle = "#FF4D5E"; g.lineWidth = 6; g.setLineDash([12, 8]); rr(g, 60, 110, 100, 78, 12); g.stroke(); }
});
const socketTex = canvasTex(256, 256, (g) => { g.fillStyle = "rgba(255,77,94,0.25)"; rr(g, 20, 20, 216, 216, 30); g.fill(); g.strokeStyle = "#FF4D5E"; g.lineWidth = 14; g.setLineDash([26, 16]); rr(g, 20, 20, 216, 216, 30); g.stroke(); g.setLineDash([]); g.fillStyle = "#fff"; g.font = FONT(130); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("?", 128, 140); });
const tagTex = canvasTex(256, 256, (g) => { g.fillStyle = "#ffffff"; rr(g, 20, 40, 216, 176, 30); g.fill(); g.fillStyle = "#FF4D5E"; g.beginPath(); g.moveTo(128, 64); g.lineTo(196, 140); g.lineTo(152, 140); g.lineTo(152, 196); g.lineTo(104, 196); g.lineTo(104, 140); g.lineTo(60, 140); g.closePath(); g.fill(); });
const boltTex = canvasTex(256, 256, (g) => { g.fillStyle = "#FF8A00"; g.beginPath(); g.arc(128, 128, 116, 0, 7); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.moveTo(146, 36); g.lineTo(76, 140); g.lineTo(122, 140); g.lineTo(104, 220); g.lineTo(182, 108); g.lineTo(134, 108); g.closePath(); g.fill(); });
const spannerTex = canvasTex(256, 256, (g) => { g.fillStyle = "#334155"; g.beginPath(); g.arc(128, 128, 116, 0, 7); g.fill(); g.save(); g.translate(128, 128); g.rotate(-0.8); g.fillStyle = "#e2e8f0"; rr(g, -18, -10, 36, 120, 14); g.fill(); g.beginPath(); g.arc(0, -40, 46, 0, 7); g.fill(); g.fillStyle = "#334155"; g.fillRect(-16, -100, 32, 60); g.restore(); g.strokeStyle = "#FF4D5E"; g.lineWidth = 20; g.lineCap = "round"; g.beginPath(); g.moveTo(170, 170); g.lineTo(226, 226); g.moveTo(226, 170); g.lineTo(170, 226); g.stroke(); });
const xTex = canvasTex(256, 256, (g) => { g.fillStyle = "#FF4D5E"; g.beginPath(); g.arc(128, 128, 118, 0, 7); g.fill(); g.strokeStyle = "#fff"; g.lineWidth = 28; g.lineCap = "round"; g.beginPath(); g.moveTo(84, 84); g.lineTo(172, 172); g.moveTo(172, 84); g.lineTo(84, 172); g.stroke(); });
const radial = (c0, c1) => canvasTex(256, 256, (g) => { const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, c0); gr.addColorStop(0.4, c1); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); });
const waferTex = canvasTex(512, 512, (g) => { const gr = g.createLinearGradient(0, 0, 512, 512); gr.addColorStop(0, "#c7d2fe"); gr.addColorStop(0.35, "#e0f2fe"); gr.addColorStop(0.55, "#f5d0fe"); gr.addColorStop(0.8, "#bae6fd"); gr.addColorStop(1, "#a5b4fc"); g.fillStyle = gr; g.beginPath(); g.arc(256, 256, 250, 0, 7); g.fill(); });
const mapTex = canvasTex(1024, 640, (g) => {
  g.fillStyle = "#0f2a5c"; g.fillRect(0, 0, 1024, 640); g.strokeStyle = "rgba(0,194,255,0.10)"; g.lineWidth = 2; for (let x = 0; x < 1024; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 640); g.stroke(); } for (let y = 0; y < 640; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y); g.stroke(); }
  const r = rng(11); g.fillStyle = "#2f7a5a";
  [[210, 200, 150, 110], [270, 440, 80, 120], [520, 180, 100, 80], [560, 380, 90, 120], [760, 210, 190, 110], [860, 470, 80, 60]].forEach(([x, y, w, h]) => { g.beginPath(); g.ellipse(x, y, w, h, r() - 0.5, 0, 7); g.fill(); });
});
export const CT = { chip: chipTex(), box: boxTex, out: signTex("TAKDE STOK", "#FF4D5E"), card: cardTex(true), cardEmpty: cardTex(false), socket: socketTex, tag: tagTex, bolt: boltTex, spanner: spannerTex, x: xTex,
  glow: radial("rgba(0,194,255,0.95)", "rgba(0,194,255,0.35)"), warm: radial("rgba(255,220,150,0.95)", "rgba(255,190,90,0.35)"), blue: radial("rgba(120,170,255,0.9)", "rgba(80,120,255,0.3)"), what: TEX.what, clock: TEX.clock, crack: crackTex, wafer: waferTex };

// ---------------------------------------------------------------- a big floating chip (title / question) that can shatter
export function bigChip(parent, s = 1) {
  const g = new THREE.Group(); parent.add(g);
  const body = box(6 * s, 0.7 * s, 6 * s, topMat(CT.chip), 0, 0, 0, g);
  const pin = std("#d4d4d8", { metalness: 0.8, roughness: 0.3 });
  for (let i = 0; i < 8; i++) { const o = (-2.45 + i * 0.7) * s; for (const [x, z, w, d] of [[o, 3.35 * s, 0.3, 0.7], [o, -3.35 * s, 0.3, 0.7], [3.35 * s, o, 0.7, 0.3], [-3.35 * s, o, 0.7, 0.3]]) box(w * s, 0.15 * s, d * s, pin, x, -0.2 * s, z, g); }
  const glow = sprite(CT.glow, 16 * s, g); glow.position.y = -0.5;
  const shards = Array.from({ length: 28 }, (_, i) => { const r = rng(i * 7 + 1); const m = box(0.9 * s, 0.4 * s, 0.9 * s, std("#111827", { emissive: new THREE.Color("#00C2FF"), emissiveIntensity: 0.6 }), 0, 0, 0, parent); m.visible = false; return { m, v: V(r() - 0.5, r() * 0.8 - 0.1, r() - 0.5).normalize().multiplyScalar(6 + r() * 6), spin: V(r() * 6, r() * 6, r() * 6) }; });
  return { g, body, glow, shards };
}

// ---------------------------------------------------------------- chip factory with conveyor, stock pallet and truck
export function buildFab(scene, at) {
  const g = new THREE.Group(); g.position.copy(at); scene.add(g);
  box(60, 1, 40, std("#cbd5e1"), 0, -0.5, 0, g); box(60, 0.05, 6, std("#475569"), 0, 0.03, 9, g);
  const winMat = std("#ffffff", { emissive: new THREE.Color("#00C2FF"), emissiveIntensity: 0.9 });
  box(18, 7, 12, std("#f8fafc"), -6, 3.5, -4, g); box(18.2, 0.8, 12.2, std("#0066DE"), -6, 5.6, -4, g);
  for (let i = 0; i < 6; i++) box(2, 1.2, 0.1, winMat, -13 + i * 2.8, 3.2, 2.05, g);
  for (const x of [-11, -6, -1]) { box(2.2, 1.2, 2.2, std("#94a3b8"), x, 7.6, -6, g); const f = cyl(0.8, 0.2, std("#475569"), 14); f.position.set(x, 8.3, -6); g.add(f); }
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(7, 1.75), new THREE.MeshBasicMaterial({ map: signTex("KILANG CIP", "#0B1E3F", "#00C2FF"), toneMapped: false })); sign.position.set(-6, 5.6, 2.12); g.add(sign);
  box(3.2, 3.4, 0.2, std("#1f2937"), 2.4, 1.7, 2.05, g); // door
  const belt = box(14, 0.35, 1.6, std("#334155"), 9.5, 1.0, 3.5, g);
  for (let x = 3; x <= 16; x += 1.6) { const leg = box(0.15, 1, 0.15, std("#64748b"), x, 0.5, 3.5 + 0.6, g); box(0.15, 1, 0.15, std("#64748b"), x, 0.5, 3.5 - 0.6, g); }
  const boxMat = [std("#e7c9a0"), std("#e7c9a0"), new THREE.MeshStandardMaterial({ map: CT.box, roughness: 0.8 }), std("#d6b48a"), std("#e7c9a0"), std("#e7c9a0")];
  const items = Array.from({ length: 9 }, () => box(1, 0.8, 1, boxMat, 0, 1.6, 3.5, g));
  // truck at the end of the belt
  const truck = new THREE.Group(); truck.position.set(21, 0, 3.5); g.add(truck);
  box(7, 3.4, 3, std("#f5f7fa"), 0, 2.3, 0, truck); box(2.2, 2.6, 2.8, std("#FF8A00"), 4.6, 1.9, 0, truck);
  for (const [x, z] of [[-2.2, 1.5], [2.2, 1.5], [4.4, 1.5], [-2.2, -1.5], [2.2, -1.5], [4.4, -1.5]]) { const w = cyl(0.55, 0.4, std("#111827"), 14); w.rotation.x = Math.PI / 2; w.position.set(x, 0.55, z); truck.add(w); }
  // stock pallet (empties box by box)
  const pal = new THREE.Group(); pal.position.set(10, 0, 9.5); g.add(pal);
  box(5, 0.3, 3.4, std("#a16207"), 0, 0.15, 0, pal);
  const stock = []; for (let y = 0; y < 3; y++) for (let x = 0; x < 4; x++) for (let z = 0; z < 3; z++) stock.push(box(1.05, 0.85, 1.0, boxMat, -1.65 + x * 1.1, 0.75 + y * 0.9, -1.1 + z * 1.1, pal));
  stock.sort((a, b) => b.position.y - a.position.y || b.position.x - a.position.x);
  const x = top(sprite(CT.x, 3, pal)); x.position.set(0, 4.6, 0); x.visible = false;
  return { group: g, winMat, items, stock, x, belt };
}

// ---------------------------------------------------------------- phone shop
export function buildShop(scene, at) {
  const g = new THREE.Group(); g.position.copy(at); scene.add(g);
  box(22, 0.6, 16, std("#e5e7eb"), 0, -0.3, 0, g);
  box(22, 8, 0.4, std("#dbeafe"), 0, 4, -6, g); box(0.4, 8, 16, std("#e0f2fe"), -11, 4, 2, g);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(8, 2), new THREE.MeshBasicMaterial({ map: signTex("KEDAI PHONE", "#0066DE"), toneMapped: false })); sign.position.set(0, 7, -5.78); g.add(sign);
  const shelfM = std("#f8fafc"), phones = [];
  const PC = ["#0066DE", "#22C55E", "#FF8A00", "#8B5CF6", "#E23B3B", "#0EA5E9"];
  for (let r = 0; r < 3; r++) {
    box(16, 0.2, 1.2, shelfM, 0, 1.4 + r * 1.6, -5.2, g);
    for (let c = 0; c < 8; c++) { const p = box(0.7, 1.2, 0.12, std("#111827", { emissive: new THREE.Color(PC[(r * 8 + c) % 6]), emissiveIntensity: 0.55 }), -6.6 + c * 1.9, 2.1 + r * 1.6, -5.0, g); phones.push({ p, k: c + r * 0.6 }); }
  }
  for (let r = 0; r < 2; r++) { box(1.2, 0.2, 10, shelfM, -10.2, 1.8 + r * 1.8, 0, g); for (let c = 0; c < 5; c++) { const p = box(0.12, 1.2, 0.7, std("#111827", { emissive: new THREE.Color(PC[c % 6]), emissiveIntensity: 0.55 }), -10.0, 2.5 + r * 1.8, -3.6 + c * 1.9, g); phones.push({ p, k: -1 + c * 0.25 + r * 0.4 }); } }
  box(9, 1.3, 1.8, std("#0B1E3F"), 1, 0.65, 1.2, g); box(9.2, 0.12, 2, std("#cbd5e1"), 1, 1.36, 1.2, g);
  const out = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 1.3), new THREE.MeshBasicMaterial({ map: CT.out, transparent: true, toneMapped: false })); out.position.set(0, 4.9, -4.5); out.visible = false; g.add(out);
  const seller = person(5, false); seller.obj.scale.setScalar(1.5); seller.obj.position.set(-1.5, 0, -1.4); g.add(seller.obj);
  const cust = person(19, false); cust.obj.scale.setScalar(1.5); cust.obj.position.set(3, 0, 3.6); cust.obj.rotation.y = Math.PI; g.add(cust.obj);
  const cracked = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 1.4), new THREE.MeshBasicMaterial({ map: CT.crack, transparent: true, toneMapped: false, side: THREE.DoubleSide })); g.add(cracked);
  const spanner = top(sprite(CT.spanner, 1.8, g)); spanner.visible = false;
  return { group: g, phones, out, seller, cust, cracked, spanner };
}

// ---------------------------------------------------------------- car factory yard: finished cars waiting for one chip
export function buildCarYard(scene, at) {
  const g = new THREE.Group(); g.position.copy(at); scene.add(g);
  box(70, 1, 50, std("#9ca3af"), 0, -0.5, 0, g);
  for (let z = -8; z <= 10; z += 6) for (let x = -16; x <= 16; x += 4.4) box(0.15, 0.06, 3.6, std("#f5f7fa"), x, 0.03, z, g);
  box(40, 9, 8, std("#e2e8f0"), 0, 4.5, -18, g); box(40.2, 0.8, 8.2, std("#FF8A00"), 0, 8.6, -18, g);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(10, 2.5), new THREE.MeshBasicMaterial({ map: signTex("KILANG KERETA", "#0B1E3F", "#FF8A00"), toneMapped: false })); sign.position.set(0, 6.4, -13.9); g.add(sign);
  const cars = [], R = rng(31);
  [-8, -2, 4, 10].forEach((z, row) => { for (let i = 0; i < 7; i++) { const c = car(500 + row * 10 + i); c.group.position.set(-13.8 + i * 4.4, 0, z - 1.0); c.group.rotation.y = Math.PI / 2; g.add(c.group); const s = top(sprite(CT.socket, 1.5, g)); s.position.set(-13.8 + i * 4.4, 2.8, z - 1.0 + 0.9); s.visible = false; cars.push({ c, s, d: Math.hypot(-13.8 + i * 4.4, z) + R() * 2 }); } });
  const big = new THREE.Group(); big.position.set(0, 7, 2); g.add(big);
  const bc = box(2.6, 0.35, 2.6, topMat(CT.chip), 0, 0, 0, big); bc.rotation.x = 0.9;
  const bx = top(sprite(CT.x, 1.6, big)); bx.position.set(1.4, -1, 1.2);
  big.visible = false;
  return { group: g, cars, big, bx };
}

// ---------------------------------------------------------------- bank card printer
export function buildCardMachine(scene, at) {
  const g = new THREE.Group(); g.position.copy(at); scene.add(g);
  box(24, 0.6, 16, std("#e2e8f0"), 0, -0.3, 0, g); box(14, 1, 7, std("#94a3b8"), 0, 0.5, 0, g);
  box(5, 3.2, 3.6, std("#f8fafc"), -3.5, 2.6, 0, g); box(5.1, 0.5, 3.7, std("#0066DE"), -3.5, 4.0, 0, g);
  const ledMat = std("#111827", { emissive: new THREE.Color("#22C55E"), emissiveIntensity: 1.2 }); box(0.5, 0.5, 0.1, ledMat, -2.0, 3.2, 1.85, g);
  const scr = box(1.6, 0.9, 0.08, std("#0B1E3F", { emissive: new THREE.Color("#00C2FF"), emissiveIntensity: 0.5 }), -4.2, 3.0, 1.84, g);
  box(0.2, 0.4, 2.2, std("#111827"), -0.9, 1.7, 0, g); // slot
  box(6, 0.15, 2.6, std("#334155"), 2.4, 1.1, 0, g); // tray
  const mk = (tex) => { const m = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.04, 1.5), [std("#0B1E3F"), std("#0B1E3F"), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.4 }), std("#0B1E3F"), std("#0B1E3F"), std("#0B1E3F")]); m.castShadow = true; g.add(m); return m; };
  const old = Array.from({ length: 6 }, (_, i) => { const m = mk(CT.card); m.position.set(3.8, 1.22 + i * 0.05, 0); m.rotation.y = (i % 2 ? 0.05 : -0.04); return m; });
  const fresh = mk(CT.cardEmpty); fresh.visible = false;
  const ring = top(sprite(CT.socket, 1.0, g)); ring.visible = false;
  const x = top(sprite(CT.x, 0.9, g)); x.visible = false;
  return { group: g, ledMat, scr, old, fresh, ring, x };
}

// ---------------------------------------------------------------- house cut-away: washing machine, aircond, TV + console
export function buildHouse(scene, at) {
  const g = new THREE.Group(); g.position.copy(at); scene.add(g);
  box(22, 0.6, 12, std("#f1e4d0"), 0, -0.3, 0, g); box(22, 8, 0.4, std("#fde7d1"), 0, 4, -6, g); box(0.4, 8, 12, std("#fcd9b6"), -11, 4, 0, g);
  // washing machine
  const wm = new THREE.Group(); wm.position.set(-7, 0, -3.5); g.add(wm);
  box(2.8, 3.2, 2.6, std("#f8fafc"), 0, 1.6, 0, wm);
  const door = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.15, 10, 28), std("#94a3b8", { metalness: 0.5 })); door.position.set(0, 1.5, 1.32); wm.add(door);
  const drum = new THREE.Mesh(new THREE.CircleGeometry(0.75, 24), new THREE.MeshStandardMaterial({ color: "#7dd3fc", emissive: new THREE.Color("#0EA5E9"), emissiveIntensity: 0.4 })); drum.position.set(0, 1.5, 1.31); wm.add(drum);
  const wmLed = std("#111827", { emissive: new THREE.Color("#22C55E"), emissiveIntensity: 1 }); box(0.3, 0.2, 0.1, wmLed, 0.9, 2.9, 1.32, wm);
  // aircond on the back wall
  const ac = new THREE.Group(); ac.position.set(0, 6, -5.6); g.add(ac);
  box(4.2, 1.2, 0.8, std("#f8fafc"), 0, 0, 0, ac); const flap = box(3.8, 0.12, 0.5, std("#e2e8f0"), 0, -0.6, 0.4, ac);
  const acLed = std("#111827", { emissive: new THREE.Color("#00C2FF"), emissiveIntensity: 1 }); box(0.25, 0.12, 0.05, acLed, 1.6, 0.1, 0.42, ac);
  const breeze = sprite(CT.glow, 3, ac); breeze.position.set(0, -1.6, 1.2);
  // TV + console
  const tv = new THREE.Group(); tv.position.set(6, 0, -4.4); g.add(tv);
  box(6, 1.2, 2, std("#a16207"), 0, 0.6, 0, tv);
  box(5.2, 3, 0.25, std("#111827"), 0, 3.0, -0.4, tv);
  const tvMat = new THREE.MeshBasicMaterial({ color: "#3b82f6", toneMapped: false }); const tvs = new THREE.Mesh(new THREE.PlaneGeometry(4.9, 2.7), tvMat); tvs.position.set(0, 3.0, -0.26); tv.add(tvs);
  box(1.6, 0.35, 1.0, std("#0f172a"), -1.5, 1.38, 0.2, tv); const conLed = std("#111827", { emissive: new THREE.Color("#00C2FF"), emissiveIntensity: 1.2 }); box(0.6, 0.06, 0.05, conLed, -1.5, 1.4, 0.72, tv);
  const sofa = box(5, 1.2, 2, std("#334155"), 5, 0.6, 3.2, g); box(5, 1.4, 0.5, std("#334155"), 5, 1.3, 4.1, g);
  const kid = person(23, false); kid.obj.scale.setScalar(1.3); kid.obj.position.set(4.6, 0.3, 2.6); kid.obj.rotation.y = Math.PI; g.add(kid.obj);
  const spots = [V(-7, 4.2, -2.2), V(0, 7.6, -4.6), V(4.5, 2.4, -3.2)];
  const bolts = spots.map((p) => { const s = top(sprite(CT.bolt, 1.6, g)); s.position.copy(p); s.visible = false; return s; });
  const spanners = spots.map((p) => { const s = top(sprite(CT.spanner, 1.9, g)); s.position.copy(p).add(V(0, 0.4, 0)); s.visible = false; return s; });
  return { group: g, drum, wmLed, flap, acLed, breeze, tvMat, conLed, bolts, spanners, kid };
}

// ---------------------------------------------------------------- electronics store: prices up, crowd rushes the last box
export function buildStore(scene, at) {
  const g = new THREE.Group(); g.position.copy(at); scene.add(g);
  box(30, 0.6, 22, std("#e5e7eb"), 0, -0.3, 0, g); box(30, 7, 0.4, std("#e0e7ff"), 0, 3.5, -10, g); box(0.4, 7, 22, std("#dbeafe"), -14.8, 3.5, 0.5, g);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(9, 2), new THREE.MeshBasicMaterial({ map: signTex("ELEKTRONIK", "#8B5CF6"), toneMapped: false })); sign.position.set(0, 5.7, -9.78); g.add(sign);
  const tags = [], R = rng(77), COL = ["#0066DE", "#22C55E", "#FF8A00", "#8B5CF6", "#E23B3B", "#0EA5E9", "#f5f7fa"];
  [-7, -1].forEach((z, row) => [-9, 0, 9].forEach((x) => {
    box(6.5, 2.4, 1.4, std("#f8fafc"), x, 1.2, z, g);
    for (let k = 0; k < 4; k++) if (R() < 0.35) box(1.1, 0.9, 0.9, std(COL[Math.floor(R() * COL.length)]), x - 2.3 + k * 1.5, 2.85, z, g);
    const tg = top(sprite(CT.tag, 1.6, g)); tg.position.set(x, 4.2, z + 0.4); tags.push({ s: tg, k: tags.length });
  }));
  const table = box(3, 1.1, 2, std("#0B1E3F"), 0, 0.55, 6, g);
  const last = box(1.2, 1, 1, std("#FF8A00", { emissive: new THREE.Color("#FF8A00"), emissiveIntensity: 0.3 }), 0, 1.6, 6, g);
  const lastGlow = sprite(CT.warm, 4, g); lastGlow.position.set(0, 1.9, 6);
  const crowd = Array.from({ length: 10 }, (_, i) => { const p = person(60 + i, false); p.obj.scale.setScalar(1.4); g.add(p.obj); const a = (i / 10) * Math.PI * 2 + 0.2; return { p, a, r0: 9 + (i % 3) * 1.5, r1: 2.6 + (i % 2) * 0.9 }; });
  return { group: g, tags, last, lastGlow, crowd };
}

// ---------------------------------------------------------------- the making of a chip: sand -> silicon ingot -> wafers -> clean room with light
export function buildProcess(scene, at) {
  const g = new THREE.Group(); g.position.copy(at); scene.add(g);
  box(72, 0.6, 22, std("#eef2f7"), 8, -0.3, 0, g);
  // sand pile
  const sand = new THREE.Mesh(new THREE.ConeGeometry(3.4, 2.8, 24), std("#e8c58a")); sand.position.set(-14, 1.4, 0); sand.castShadow = true; g.add(sand);
  const grainM = std("#f0d29c", { emissive: new THREE.Color("#ffd27a"), emissiveIntensity: 0.3 });
  const grains = Array.from({ length: 40 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), grainM); g.add(m); m.visible = false; const r = rng(i * 13 + 2); return { m, o: V((r() - 0.5) * 3, r() * 1.8, (r() - 0.5) * 3), d: r() * 0.6 }; });
  // ingot on a cradle
  box(6.4, 0.5, 2, std("#64748b"), -4, 0.25, 0, g);
  const ingot = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 5.6, 32), new THREE.MeshStandardMaterial({ color: "#b9c6d6", metalness: 0.35, roughness: 0.25, emissive: new THREE.Color("#7dd3fc"), emissiveIntensity: 0 }));
  ingot.rotation.z = Math.PI / 2; ingot.position.set(-4, 1.5, 0); ingot.castShadow = true; g.add(ingot);
  const ingotGlow = sprite(CT.glow, 7, g); ingotGlow.position.set(-4, 1.6, 0); ingotGlow.visible = false;
  // saw beam
  const saw = new THREE.Mesh(new THREE.PlaneGeometry(0.08, 3.2), glowMat("#00C2FF", 0.9)); saw.position.set(-1.1, 1.5, 0); saw.rotation.y = Math.PI / 2; saw.visible = false; g.add(saw);
  const sawGlow = sprite(CT.glow, 2.6, g); sawGlow.position.set(-1.1, 1.5, 0); sawGlow.visible = false;
  // wafers
  const wMat = new THREE.MeshStandardMaterial({ map: CT.wafer, metalness: 0.6, roughness: 0.2 });
  const waferGeo = new THREE.CylinderGeometry(1.0, 1.0, 0.06, 40);
  const wafers = Array.from({ length: 6 }, () => { const w = new THREE.Mesh(waferGeo, [std("#9aa7b8"), wMat, std("#9aa7b8")]); w.castShadow = true; w.visible = false; g.add(w); return w; });
  // clean room (x 8..26): white walls, yellow light, workers in white suits, litho tool with a wafer under blue light
  const CR = V(12.5, 0, 0);
  box(18, 0.1, 18, std("#f8fafc"), CR.x, 0.05, 0, g);
  box(18, 7, 0.4, std("#f1f5f9"), CR.x, 3.5, -9, g);
  for (let i = 0; i < 4; i++) box(3, 0.12, 0.6, std("#fff7cc", { emissive: new THREE.Color("#ffe08a"), emissiveIntensity: 1.2 }), CR.x - 5 + i * 3.6, 6.9, -8.6, g);
  box(5, 3.6, 4, std("#e2e8f0"), CR.x, 1.8, -5.5, g); box(5.1, 0.4, 4.1, std("#0066DE"), CR.x, 3.4, -5.5, g);
  const arm = box(1.2, 0.8, 4.4, std("#cbd5e1"), CR.x, 4.4, -2.6, g);
  const head = box(1.4, 1, 1.4, std("#94a3b8"), CR.x, 4.4, 0, g);
  box(2.6, 1.0, 2.6, std("#cbd5e1"), CR.x, 0.5, 0, g);
  const wafer = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.06, 48), [std("#9aa7b8"), wMat, std("#9aa7b8")]); wafer.position.set(CR.x, 1.05, 0); g.add(wafer);
  const beam = new THREE.Mesh(new THREE.ConeGeometry(0.5, 3.2, 20, 1, true), new THREE.MeshBasicMaterial({ color: "#60a5fa", transparent: true, opacity: 0.4, depthWrite: false, toneMapped: false, side: THREE.DoubleSide })); beam.position.set(CR.x, 2.45, 0); g.add(beam);
  const beamSpot = sprite(CT.blue, 1.2, g); beamSpot.position.set(CR.x, 1.12, 0);
  const cellM = new THREE.MeshBasicMaterial({ color: "#1e3a8a", toneMapped: false });
  const cells = []; for (let i = -5; i <= 5; i++) for (let j = -5; j <= 5; j++) { const x = i * 0.19, z = j * 0.19; if (Math.hypot(x, z) > 1.0) continue; const m = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.012, 0.15), cellM); m.position.set(CR.x + x, 1.09, z); m.visible = false; g.add(m); cells.push({ m, x, z }); }
  const suit = (seed, x, z, ry) => { const p = person(seed, false); p.obj.traverse((o) => { if (o.isMesh) o.material = std("#f8fafc"); }); const hood = new THREE.Mesh(new THREE.SphereGeometry(0.29, 14, 10), std("#e2e8f0")); hood.position.y = 1.74; p.obj.add(hood); const visor = box(0.36, 0.14, 0.1, std("#1e293b"), 0, 1.74, 0.25, p.obj); p.obj.scale.setScalar(1.2); p.obj.position.set(x, 0, z); p.obj.rotation.y = ry; g.add(p.obj); return p; };
  const workers = [suit(81, CR.x - 3.2, 1.8, 0.9), suit(82, CR.x + 3.4, 2.6, -0.8), suit(83, CR.x + 5.5, -3, -1.6)];
  const glints = Array.from({ length: 8 }, (_, i) => { const s = sprite(CT.glow, 0.5, g); const r = rng(i * 3 + 5); s.position.set(CR.x - 6 + r() * 12, 1 + r() * 5, -6 + r() * 10); s.visible = false; return s; });
  return { group: g, sand, grains, ingot, ingotGlow, saw, sawGlow, wafers, CR, wafer, beam, beamSpot, cells, workers, glints, head };
}

// ---------------------------------------------------------------- world map: only a few chip factories; a new one grows very slowly
export function buildMap(scene, at) {
  const g = new THREE.Group(); g.position.copy(at); scene.add(g);
  const mapM = new THREE.MeshStandardMaterial({ map: mapTex, roughness: 0.9, emissive: new THREE.Color("#0B1E3F"), emissiveIntensity: 0.3 });
  const m = new THREE.Mesh(new THREE.BoxGeometry(48, 0.6, 30), [std("#0b1530"), std("#0b1530"), mapM, std("#0b1530"), std("#0b1530"), std("#0b1530")]); m.position.y = -0.3; m.receiveShadow = true; g.add(m);
  const SITES = [V(-9.5, 0, -7.6), V(13, 0, -5.8), V(4.0, 0, 3.6), V(16.5, 0, 0.5)];
  const fabs = SITES.map((p, i) => {
    const f = new THREE.Group(); f.position.copy(p); g.add(f);
    box(2.6, 1.2, 1.8, std("#f8fafc"), 0, 0.6, 0, f); box(2.7, 0.2, 1.9, std("#0066DE"), 0, 1.2, 0, f);
    const gl = top(sprite(CT.glow, 4.5, f)); gl.position.y = 1.4; gl.visible = false;
    f.scale.setScalar(0.001); return { f, gl, i };
  });
  // construction site
  const site = new THREE.Group(); site.position.set(-1.5, 0, 8.2); site.userData.s = 1.7; g.add(site);
  box(3.6, 0.1, 2.8, std("#a16207"), 0, 0.05, 0, site);
  const frameM = new THREE.MeshBasicMaterial({ color: "#FF8A00", wireframe: true });
  const scaffold = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.4, 2.0), frameM); scaffold.position.y = 1.2; site.add(scaffold);
  const mast = box(0.18, 4.2, 0.18, std("#F59E0B"), 1.9, 2.1, -1.1, site);
  const jib = new THREE.Group(); jib.position.set(1.9, 4.2, -1.1); site.add(jib); box(3.6, 0.16, 0.16, std("#F59E0B"), -1.2, 0, 0, jib);
  const clock = top(sprite(CT.clock, 2.2, site)); clock.position.set(0, 5.4, 0); clock.visible = false;
  site.visible = false;
  return { group: g, fabs, site, scaffold, jib, clock };
}
