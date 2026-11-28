// Sensor worlds for "Apa Jadi Kalau Semua Sensor dalam Dunia Jadi Buta?" (episode #12; generic, no real brands).
import * as THREE from "../vendor/three.module.js";
import { std, box, canvasTex, rr, FONT, person, sprite, rng, TEX } from "./kit.js";
import { car, ET } from "./elec.js";

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const glowMat = (c, o = 1) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, toneMapped: false, depthWrite: false });
const cyl = (r, h, mat, seg = 18) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), mat); m.castShadow = true; m.receiveShadow = true; return m; };
const top = (s) => { s.material.depthTest = false; s.renderOrder = 10; return s; };
const topMat = (map, side = "#111827") => [std(side), std(side), new THREE.MeshStandardMaterial({ map, roughness: 0.5 }), std(side), std(side), std(side)];

// ---------------------------------------------------------------- textures
const signTex = (text, bg, fg = "#fff", w = 768, h = 192, px = 92) => canvasTex(w, h, (g) => { g.fillStyle = bg; rr(g, 6, 6, w - 12, h - 12, 30); g.fill(); g.fillStyle = fg; g.font = FONT(px); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, w / 2, h / 2 + 4); });
const radial = (c0, c1) => canvasTex(256, 256, (g) => { const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, c0); gr.addColorStop(0.4, c1); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); });
const icon = (kind, bg) => canvasTex(256, 256, (g) => {
  g.fillStyle = bg; rr(g, 10, 10, 236, 236, 52); g.fill(); g.fillStyle = "#fff"; g.strokeStyle = "#fff"; g.lineWidth = 16; g.lineCap = "round"; g.lineJoin = "round";
  if (kind === "eye") { g.beginPath(); g.moveTo(34, 128); g.quadraticCurveTo(128, 30, 222, 128); g.quadraticCurveTo(128, 226, 34, 128); g.fill(); g.fillStyle = bg; g.beginPath(); g.arc(128, 128, 40, 0, 7); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(128, 128, 18, 0, 7); g.fill(); }
  if (kind === "ear") { g.lineWidth = 22; g.beginPath(); g.arc(128, 104, 54, Math.PI, 0.35 * Math.PI, false); g.quadraticCurveTo(150, 190, 112, 206); g.stroke(); g.lineWidth = 14; g.beginPath(); g.arc(128, 106, 22, Math.PI, 0.2 * Math.PI); g.stroke(); }
  if (kind === "hand") { for (let i = 0; i < 4; i++) { rr(g, 72 + i * 30, 46 + (i === 0 || i === 3 ? 22 : 0), 24, 100, 12); g.fill(); } rr(g, 70, 120, 120, 92, 30); g.fill(); g.save(); g.translate(70, 150); g.rotate(-0.7); rr(g, -12, -60, 26, 72, 12); g.fill(); g.restore(); }
  if (kind === "sun") { g.beginPath(); g.arc(128, 128, 44, 0, 7); g.fill(); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; g.beginPath(); g.moveTo(128 + Math.cos(a) * 64, 128 + Math.sin(a) * 64); g.lineTo(128 + Math.cos(a) * 92, 128 + Math.sin(a) * 92); g.stroke(); } }
  if (kind === "flame") { g.beginPath(); g.moveTo(128, 36); g.bezierCurveTo(196, 108, 196, 150, 184, 176); g.bezierCurveTo(166, 214, 90, 214, 72, 176); g.bezierCurveTo(60, 140, 80, 110, 100, 96); g.bezierCurveTo(100, 126, 112, 140, 124, 140); g.bezierCurveTo(118, 100, 128, 70, 128, 36); g.fill(); }
  if (kind === "move") { g.lineWidth = 18; for (const [x, y, a] of [[128, 50, -Math.PI / 2], [128, 206, Math.PI / 2], [50, 128, Math.PI], [206, 128, 0]]) { g.beginPath(); g.moveTo(128, 128); g.lineTo(x, y); g.stroke(); g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(10, 0); g.lineTo(-24, -24); g.lineTo(-24, 24); g.closePath(); g.fill(); g.restore(); } }
  if (kind === "brain") { g.beginPath(); g.ellipse(128, 124, 86, 70, 0, 0, 7); g.fill(); g.strokeStyle = bg; g.lineWidth = 10; g.beginPath(); g.moveTo(128, 60); g.lineTo(128, 190); g.stroke(); for (const [x, y] of [[88, 100], [168, 100], [92, 150], [164, 150]]) { g.beginPath(); g.arc(x, y, 18, 0, Math.PI); g.stroke(); } }
});
const smokeTex = radial("rgba(150,155,165,0.75)", "rgba(140,146,156,0.35)");
const burstTex = canvasTex(256, 256, (g) => { g.fillStyle = "#FF8A00"; g.beginPath(); for (let i = 0; i < 20; i++) { const a = (i / 20) * Math.PI * 2, r = i % 2 ? 60 : 120; g.lineTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); } g.closePath(); g.fill(); g.fillStyle = "#fff7d6"; g.beginPath(); g.arc(128, 128, 44, 0, 7); g.fill(); });
const gridTex = (col) => canvasTex(360, 740, (g) => {
  g.strokeStyle = col; g.lineWidth = 3; g.globalAlpha = 0.9;
  for (let x = 30; x < 360; x += 50) { g.beginPath(); g.moveTo(x, 20); g.lineTo(x, 720); g.stroke(); }
  for (let y = 30; y < 740; y += 50) { g.beginPath(); g.moveTo(20, y); g.lineTo(340, y); g.stroke(); }
  g.fillStyle = col; for (let x = 30; x < 360; x += 50) for (let y = 30; y < 740; y += 50) { g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); }
});
const dialTex = canvasTex(256, 256, (g) => {
  g.fillStyle = "#0B1E3F"; g.beginPath(); g.arc(128, 128, 122, 0, 7); g.fill(); g.strokeStyle = "#F5F7FA"; g.lineWidth = 8; g.beginPath(); g.arc(128, 128, 104, 0, 7); g.stroke();
  g.lineWidth = 6; for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 - Math.PI / 2; g.beginPath(); g.moveTo(128 + Math.cos(a) * 82, 128 + Math.sin(a) * 82); g.lineTo(128 + Math.cos(a) * 100, 128 + Math.sin(a) * 100); g.stroke(); }
  g.fillStyle = "#00C2FF"; g.font = FONT(34); g.textAlign = "center"; g.fillText("ALT", 128, 186);
});
const needleTex = canvasTex(256, 256, (g) => { g.fillStyle = "#FF8A00"; g.beginPath(); g.moveTo(128, 40); g.lineTo(140, 128); g.lineTo(116, 128); g.closePath(); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(128, 128, 12, 0, 7); g.fill(); });
const sensorTopTex = canvasTex(256, 256, (g) => {
  g.fillStyle = "#111827"; g.fillRect(0, 0, 256, 256); g.strokeStyle = "#334155"; g.lineWidth = 8; g.strokeRect(14, 14, 228, 228);
  const gr = g.createRadialGradient(128, 110, 6, 128, 110, 58); gr.addColorStop(0, "#7dd3fc"); gr.addColorStop(0.5, "#1e3a8a"); gr.addColorStop(1, "#0b1220"); g.fillStyle = gr; g.beginPath(); g.arc(128, 110, 58, 0, 7); g.fill();
  g.fillStyle = "#cbd5e1"; g.font = FONT(36); g.textAlign = "center"; g.fillText("SENSOR", 128, 212);
});
const cpuTex = canvasTex(256, 256, (g) => { g.fillStyle = "#111827"; g.fillRect(0, 0, 256, 256); g.strokeStyle = "#334155"; g.lineWidth = 8; g.strokeRect(14, 14, 228, 228); g.fillStyle = "#cbd5e1"; g.font = FONT(84); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("CIP", 128, 136); g.beginPath(); g.arc(44, 44, 10, 0, 7); g.fill(); });
const stripeTex = canvasTex(64, 256, (g) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#111827" : "#F59E0B"; g.fillRect(0, i * 32, 64, 32); } });

export const SX = {
  glow: ET.glow, red: ET.red, warm: ET.warm, ring: ET.ring, x: ET.x, what: TEX.what, bang: TEX.bang, smoke: smokeTex, burst: burstTex, dial: dialTex, needle: needleTex,
  ic: { eye: icon("eye", "#0066DE"), ear: icon("ear", "#8B5CF6"), hand: icon("hand", "#FF8A00"), sun: icon("sun", "#F59E0B"), flame: icon("flame", "#E23B3B"), move: icon("move", "#22C55E"), brain: icon("brain", "#0EA5E9") },
  gridCyan: gridTex("#00C2FF"), gridRed: gridTex("#FF4D5E"), green: radial("rgba(80,255,140,0.9)", "rgba(34,197,94,0.35)"),
};

// ---------------------------------------------------------------- sensor chip (used floating in the city and on the lab board)
export function sensorChip(parent, s = 1) {
  const g = new THREE.Group(); parent.add(g);
  const body = box(2.4 * s, 0.5 * s, 2.4 * s, topMat(sensorTopTex), 0, 0, 0, g);
  const pin = std("#d4d4d8", { metalness: 0.8, roughness: 0.3 });
  for (let i = 0; i < 4; i++) { const o = (-0.9 + i * 0.6) * s; for (const [x, z, w, d] of [[o, 1.35 * s, 0.22, 0.45], [o, -1.35 * s, 0.22, 0.45], [1.35 * s, o, 0.45, 0.22], [-1.35 * s, o, 0.45, 0.22]]) box(w * s, 0.12 * s, d * s, pin, x, -0.15 * s, z, g); }
  const glow = sprite(SX.glow, 7 * s, g); glow.position.y = 0.2 * s;
  return { g, body, glow };
}

// ---------------------------------------------------------------- city overlay: radar rings + red crosses on every sensor dot
export function cityRadar(city) {
  const rings = [], xs = [];
  city.dots.forEach((d, i) => {
    const p = d.m.parent;
    const r = top(sprite(SX.ring, 1, p)); r.position.y = d.m.position.y; r.visible = false; rings.push({ r, d: d.d, s: d.s, ph: (i * 0.37) % 1.6 });
    const x = top(sprite(SX.x, d.s * 0.55, p)); x.position.y = d.m.position.y; x.visible = false; xs.push({ x, d: d.d, s: d.s * 0.55 });
  });
  return { rings, xs };
}

// ---------------------------------------------------------------- big phone: finger taps, sensor grid under the glass
export function phoneExtras(desk) {
  const P = desk.tap.parent;
  const skin = std("#D9A27A");
  const hand = new THREE.Group(); P.add(hand);
  const finger = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 1.3, 6, 12), skin); finger.rotation.x = Math.PI / 2; finger.position.z = 0.9; finger.castShadow = true; hand.add(finger);
  box(0.8, 0.75, 0.8, skin, 0.1, -0.4, 2.0, hand);
  const sleeve = box(0.9, 0.85, 2.2, std("#0066DE"), 0.12, -0.45, 3.4, hand);
  const grid = new THREE.Mesh(new THREE.PlaneGeometry(3.95, 8.1), new THREE.MeshBasicMaterial({ map: SX.gridCyan, transparent: true, opacity: 0, toneMapped: false, depthWrite: false })); grid.position.set(0, 4.3, 0.245); P.add(grid);
  const x = top(sprite(SX.x, 1.6, P)); x.position.set(0, 4.3, 0.6); x.visible = false;
  return { P, hand, grid, x };
}

// ---------------------------------------------------------------- mall entrance: sliding glass doors that need a sensor
export function buildMall(scene, at) {
  const g = new THREE.Group(); g.position.copy(at); scene.add(g);
  box(50, 0.6, 40, std("#d6dde8"), 0, -0.3, 6, g);
  for (let x = -24; x <= 24; x += 3) box(0.08, 0.02, 30, std("#c3ccd9"), x, 0.01, 8, g);
  box(30, 11, 10, std("#e0e7ff"), 0, 5.5, -6, g); box(30.2, 1.2, 10.2, std("#0066DE"), 0, 10.4, -6, g);
  box(9, 6.2, 0.3, std("#334155"), 0, 3.1, -0.9, g); // door frame
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(8, 2), new THREE.MeshBasicMaterial({ map: signTex("MALL", "#0B1E3F", "#00C2FF"), toneMapped: false })); sign.position.set(0, 7.8, -0.95); g.add(sign);
  const inside = box(8.2, 5.4, 0.1, std("#fde68a", { emissive: new THREE.Color("#ffe3a0"), emissiveIntensity: 0.6 }), 0, 2.8, -1.2, g);
  const glassM = new THREE.MeshStandardMaterial({ color: "#9bd3f5", transparent: true, opacity: 0.55, roughness: 0.05, metalness: 0.1 });
  const doors = [-1, 1].map((s) => { const d = box(3.9, 5.3, 0.14, glassM, s * 1.98, 2.75, -0.6, g); box(0.12, 5.3, 0.18, std("#94a3b8"), s * 0.05, 0, 0, d); return d; });
  for (const x of [-11, -6.5, 6.5, 11]) box(3.6, 4.5, 0.12, glassM, x, 2.6, -0.95, g);
  const ledM = std("#111827", { emissive: new THREE.Color("#22C55E"), emissiveIntensity: 1.4 });
  const sens = box(1.4, 0.45, 0.5, std("#1f2937"), 0, 6.45, -0.5, g); box(0.25, 0.15, 0.05, ledM, 0.4, 6.45, -0.23, g);
  const beam = new THREE.Mesh(new THREE.ConeGeometry(2.8, 6.3, 28, 1, true), new THREE.MeshBasicMaterial({ color: "#4ade80", transparent: true, opacity: 0.22, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }));
  beam.position.set(0, 3.2, 1.2); beam.rotation.x = 0.35; g.add(beam);
  const x = top(sprite(SX.x, 1.2, g)); x.position.set(1.5, 6.5, 0); x.visible = false;
  const eye = top(sprite(SX.ic.eye, 1.8, g)); eye.position.set(-1.9, 6.5, 0); eye.visible = false;
  const man = person(47, false); man.obj.scale.setScalar(1.7); g.add(man.obj);
  const bang = top(sprite(SX.what, 1.6, g)); bang.visible = false;
  const others = [person(45, true), person(46, false)].map((p, i) => { p.obj.scale.setScalar(1.6); p.obj.position.set(i ? 8 : -9, 0, i ? 5 : 3.5); p.obj.rotation.y = i ? -0.6 : 0.5; g.add(p.obj); return p; });
  const pots = [-5.2, 5.2].map((x) => { box(1.2, 1.0, 1.2, std("#a16207"), x, 0.5, 1.2, g); const tr = new THREE.Mesh(new THREE.SphereGeometry(1.0, 10, 8), std("#16a34a")); tr.position.set(x, 1.9, 1.2); tr.castShadow = true; g.add(tr); return tr; });
  return { group: g, doors, ledM, beam, x, eye, man, bang, others, inside };
}

// ---------------------------------------------------------------- car park: reversing car, sensor arcs, a pole
export function buildParking(scene, at) {
  const g = new THREE.Group(); g.position.copy(at); scene.add(g);
  box(60, 1, 40, std("#6b7280"), 0, -0.5, 0, g);
  for (let z = -9; z <= 9; z += 3.6) box(9, 0.04, 0.14, std("#f5f7fa"), -2, 0.02, z - 1.8, g);
  box(0.2, 0.04, 22, std("#f5f7fa"), -6.5, 0.02, 0, g);
  box(1, 1.6, 40, std("#cbd5e1"), -10, 0.8, 0, g); // back wall
  const pole = new THREE.Group(); pole.position.set(-6.4, 0, 0); g.add(pole);
  const pm = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 2.4, 16), new THREE.MeshStandardMaterial({ map: stripeTex, roughness: 0.6 })); pm.position.y = 1.2; pm.castShadow = true; pole.add(pm);
  const hero = car(612); hero.group.position.set(3, 0, 0); g.add(hero.group); hero.beam.visible = false;
  const rev = std("#ffffff", { emissive: new THREE.Color("#ffffff"), emissiveIntensity: 1.2 }); for (const z of [0.3, -0.3]) box(0.06, 0.12, 0.18, rev, -1.74, 0.62, z, hero.group);
  const others = [[-1.5, -3.6, 620], [-1.5, 3.6, 631], [-1.5, 7.2, 644], [-1.5, -7.2, 653]].map(([x, z, s]) => { const c = car(s); c.group.position.set(x, 0, z); c.group.rotation.y = Math.PI; g.add(c.group); c.beam.visible = false; c.head.emissiveIntensity = 0; c.tail.emissiveIntensity = 0; return c; });
  const arcs = Array.from({ length: 3 }, () => { const s = sprite(SX.ring, 1, g); s.visible = false; return s; });
  const dotM = std("#111827", { emissive: new THREE.Color("#00C2FF"), emissiveIntensity: 1.2 }); for (const z of [0.45, -0.45]) box(0.05, 0.1, 0.1, dotM, -1.73, 0.55, z, hero.group);
  const x = top(sprite(SX.x, 1.2, hero.group)); x.position.set(-1.9, 2.4, 0); x.visible = false;
  const burst = top(sprite(SX.burst, 3, g)); burst.position.set(-5.8, 1.4, 0); burst.visible = false;
  return { group: g, pole, hero, others, arcs, dotM, x, burst };
}

// ---------------------------------------------------------------- kitchen: a burning pot, a smoke alarm that stays silent
export function buildKitchen(scene, at) {
  const g = new THREE.Group(); g.position.copy(at); scene.add(g);
  box(22, 0.6, 14, std("#e7d8c3"), 0, -0.3, 0, g); box(22, 9, 0.4, std("#fef3c7"), 0, 4.5, -7, g); box(0.4, 9, 14, std("#fde7d1"), -11, 4.5, 0, g);
  box(14, 2.4, 2.4, std("#93c5fd"), -2, 1.2, -5.6, g); box(14.2, 0.2, 2.6, std("#94a3b8"), -2, 2.5, -5.6, g);
  box(10, 2, 1.2, std("#bfdbfe"), -6, 6, -6.2, g); // wall cabinets
  const stove = box(3, 0.15, 2, std("#1f2937"), -3, 2.65, -5.6, g);
  const pot = cyl(0.8, 0.9, std("#E23B3B", { metalness: 0.2, roughness: 0.5 }), 20); pot.position.set(-3, 3.2, -5.5); g.add(pot);
  const fire = sprite(SX.warm, 1.6, g); fire.position.set(-3, 2.85, -5.1);
  const fridge = box(2.4, 5.4, 2.2, std("#e2e8f0"), 7, 2.7, -5.6, g); box(0.12, 1.6, 0.1, std("#94a3b8"), 6.2, 3.6, -4.45, g);
  box(4, 1.6, 2.4, std("#a16207"), 2, 0.8, 1.5, g); // table
  const alarm = new THREE.Group(); alarm.position.set(0.6, 6.6, -6.6); g.add(alarm);
  const disc = cyl(0.75, 0.3, std("#f8fafc"), 24); disc.rotation.x = Math.PI / 2; alarm.add(disc);
  const ledM = std("#111827", { emissive: new THREE.Color("#22C55E"), emissiveIntensity: 1.5 }); box(0.16, 0.16, 0.08, ledM, 0.35, 0.2, 0.18, alarm);
  for (let i = 0; i < 3; i++) box(0.7 - i * 0.18, 0.05, 0.05, std("#94a3b8"), -0.05, -0.2 + i * 0.13, 0.17, alarm);
  const x = top(sprite(SX.x, 1.3, alarm)); x.position.set(1.0, 0.8, 0.5); x.visible = false;
  const puffs = Array.from({ length: 46 }, (_, i) => { const s = sprite(SX.smoke, 1, g); s.visible = false; const r = rng(i * 11 + 4); return { s, r0: r(), r1: r(), r2: r(), d: i * 0.085 }; });
  const haze = sprite(SX.smoke, 1, g); haze.position.set(0, 4.5, -2); haze.visible = false;
  const cook = person(71, false); cook.obj.scale.setScalar(1.7); cook.obj.position.set(4.5, 0, 2.2); cook.obj.rotation.y = -2.4; g.add(cook.obj);
  return { group: g, pot, fire, alarm, ledM, x, puffs, haze, cook };
}

// ---------------------------------------------------------------- night sky above the clouds: a plane that cannot tell its height
export function buildSky(scene, at) {
  const g = new THREE.Group(); g.position.copy(at); scene.add(g);
  const cloudM = std("#dbe4f0", { emissive: new THREE.Color("#1e3a8a"), emissiveIntensity: 0.15 });
  const clouds = []; const R = rng(99);
  for (let i = 0; i < 26; i++) { const c = new THREE.Group(); const n = 3 + Math.floor(R() * 3); for (let k = 0; k < n; k++) { const s = new THREE.Mesh(new THREE.SphereGeometry(1.2 + R() * 1.4, 10, 8), cloudM); s.position.set(k * 1.6 - n * 0.8, R() * 0.6, (R() - 0.5) * 1.5); s.scale.y = 0.6; c.add(s); } c.position.set(-40 + R() * 80, -2 + R() * 1.2, -14 + R() * 24); g.add(c); clouds.push({ c, x0: c.position.x }); }
  const stars = Array.from({ length: 40 }, (_, i) => { const s = sprite(SX.glow, 0.25 + R() * 0.3, g); s.position.set(-30 + R() * 60, 8 + R() * 16, -26 + R() * 6); return s; });
  const plane = new THREE.Group(); plane.position.set(0, 5, 0); g.add(plane);
  const white = std("#f8fafc"), blue = std("#0066DE");
  const fus = cyl(0.75, 8, white, 20); fus.rotation.z = Math.PI / 2; plane.add(fus);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.75, 16, 12), white); nose.scale.x = 1.6; nose.position.x = 4; plane.add(nose);
  const tailc = new THREE.Mesh(new THREE.ConeGeometry(0.75, 2, 16), white); tailc.rotation.z = Math.PI / 2; tailc.position.x = -5; plane.add(tailc);
  box(2.2, 0.16, 10, white, 0.2, -0.2, 0, plane); box(1.2, 0.12, 4, white, -5, 0.2, 0, plane);
  box(1.6, 2.2, 0.16, blue, -5.2, 1.2, 0, plane); box(8, 0.2, 1.52, blue, 0, -0.25, 0, plane);
  const winM = std("#0b1220", { emissive: new THREE.Color("#ffe3a0"), emissiveIntensity: 1.1 });
  for (let i = 0; i < 9; i++) for (const z of [0.74, -0.74]) box(0.28, 0.24, 0.04, winM, -3 + i * 0.75, 0.25, z, plane);
  for (const z of [3, -3]) { const e = cyl(0.42, 1.6, std("#cbd5e1"), 14); e.rotation.z = Math.PI / 2; e.position.set(0.6, -0.6, z); plane.add(e); }
  const lightR = sprite(SX.red, 1.2, plane); lightR.position.set(0.1, -0.2, 5.1);
  const lightG = sprite(SX.green, 1.2, plane); lightG.position.set(0.1, -0.2, -5.1);
  const dial = top(sprite(SX.dial, 3.2, g)); dial.position.set(3.0, 8.4, 0.5);
  const needle = top(sprite(SX.needle, 3.2, g)); needle.position.copy(dial.position); needle.renderOrder = 11;
  const what = top(sprite(SX.what, 1.9, g)); what.position.set(4.6, 10.0, 0.5); what.visible = false; what.renderOrder = 12;
  const line = new THREE.Mesh(new THREE.BoxGeometry(0.08, 6, 0.08), glowMat("#FF8A00", 0)); line.position.set(0, 1.5, 0); g.add(line);
  return { group: g, clouds, plane, lightR, lightG, dial, needle, what, line, winM };
}

// ---------------------------------------------------------------- lab board: sensor -> copper wires -> brain chip
export function buildLab(scene, at) {
  const root = new THREE.Group(); root.position.copy(at); scene.add(root);
  const g = new THREE.Group(); g.rotation.y = Math.PI / 2; root.add(g);
  box(60, 0.6, 30, std("#0e3b2c"), 0, -0.3, 0, g);
  const R = rng(5); const faint = std("#14532d");
  for (let i = 0; i < 30; i++) box(2 + R() * 8, 0.03, 0.12, faint, -28 + R() * 56, 0.02, -14 + R() * 28, g);
  const S = sensorChip(g, 1); S.g.position.set(-7, 0.35, 0); S.g.rotation.y = -Math.PI / 2; S.glow.scale.setScalar(4);
  const B = new THREE.Group(); B.position.set(7, 0.45, 0); B.rotation.y = -Math.PI / 2; g.add(B);
  const bMat = new THREE.MeshStandardMaterial({ map: cpuTex, roughness: 0.5, emissive: new THREE.Color("#00C2FF"), emissiveIntensity: 0 });
  box(5, 0.7, 5, [std("#111827"), std("#111827"), bMat, std("#111827"), std("#111827"), std("#111827")], 0, 0, 0, B);
  const pin = std("#d4d4d8", { metalness: 0.8, roughness: 0.3 });
  for (let i = 0; i < 7; i++) { const o = -2.1 + i * 0.7; for (const [x, z, w, d] of [[o, 2.8, 0.3, 0.6], [o, -2.8, 0.3, 0.6], [2.8, o, 0.6, 0.3], [-2.8, o, 0.6, 0.3]]) box(w, 0.14, d, pin, x, -0.2, z, B); }
  const bGlow = sprite(SX.glow, 8, B); bGlow.position.y = 1.2;
  const bRing = top(sprite(SX.ring, 6, B)); bRing.position.y = 0.6; bRing.visible = false;
  // three copper wires from the sensor's right pins to the chip's left pins
  const Y = 0.06, copper = new THREE.MeshBasicMaterial({ color: "#d4a63a", toneMapped: false });
  const PATHS = [[V(-5.5, Y, -0.6), V(-1.5, Y, -0.6), V(-1.5, Y, -1.4), V(4.4, Y, -1.4)], [V(-5.5, Y, 0), V(4.4, Y, 0)], [V(-5.5, Y, 0.6), V(0.5, Y, 0.6), V(0.5, Y, 1.4), V(4.4, Y, 1.4)]];
  const wires = PATHS.map((pts) => {
    const segs = []; let len = 0;
    for (let i = 0; i + 1 < pts.length; i++) {
      const a = pts[i], b = pts[i + 1], L = a.distanceTo(b), hor = Math.abs(a.x - b.x) > Math.abs(a.z - b.z);
      const mat = copper.clone();
      const m = new THREE.Mesh(new THREE.BoxGeometry(hor ? L + 0.2 : 0.2, 0.06, hor ? 0.2 : L + 0.2), mat); m.position.copy(a.clone().lerp(b, 0.5)); g.add(m);
      segs.push({ a, b, L, l0: len, m, mat }); len += L;
    }
    const pulses = Array.from({ length: 4 }, () => { const s = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 8), glowMat("#e0faff", 1)); s.visible = false; g.add(s); sprite(SX.glow, 1.4, s); return s; });
    return { segs, len, pulses };
  });
  const pointAt = (w, u) => { const d = u * w.len; for (const s of w.segs) if (d <= s.l0 + s.L + 1e-6) return s.a.clone().lerp(s.b, (d - s.l0) / s.L); return w.segs[w.segs.length - 1].b.clone(); };
  // senses around the sensor (line 9) and inputs flying in (line 10)
  const mk = (tex, sz) => { const s = top(sprite(tex, sz, g)); s.visible = false; return s; };
  const senses = ["eye", "ear", "hand"].map((k, i) => ({ s: mk(SX.ic[k], 2.0), p: V(-7, 4.4 - Math.abs(i - 1) * 0.9, (i - 1) * 2.3), k }));
  const beams = senses.map(() => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1, 8), glowMat("#00C2FF", 0.8)); m.visible = false; g.add(m); return m; });
  const inputs = ["sun", "hand", "flame", "move"].map((k, i) => ({ s: mk(SX.ic[k], 2.0), from: V(-12.5, 4.2, (i - 1.5) * 2.0), k }));
  const brainIc = mk(SX.ic.brain, 3.0); brainIc.position.set(7, 4.8, 0);
  const eyeX = mk(SX.ic.eye, 2.0); eyeX.position.set(7, 3.6, 3.0);
  const xMark = mk(SX.x, 1.0); xMark.position.set(7, 2.9, 3.8); xMark.renderOrder = 12;
  const what = mk(SX.what, 2.2); what.position.set(7, 3.8, -3.2);
  const sX = mk(SX.x, 1.6); sX.position.set(-7, 2.4, 0.4);
  root.updateMatrixWorld(true);
  return { group: g, S, B, bMat, bGlow, bRing, wires, pointAt, senses, beams, inputs, brainIc, eyeX, xMark, what, sX };
}
