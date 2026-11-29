// Self-driving world pieces for "Apa Jadi Kalau Semua Kereta Jadi Self-Driving?" (#12). Generic, no real brands.
// Builds on kit.js (std, box, person, sprite) and elec.js (city, ET textures).
import * as THREE from "../vendor/three.module.js";
import { std, box, canvasTex, rr, FONT, person, sprite, rng, TEX } from "./kit.js";
import { ET } from "./elec.js";

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const glowMat = (c, o = 1) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, toneMapped: false, depthWrite: false });
const cyl = (r, h, mat, seg = 16) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), mat); m.castShadow = true; m.receiveShadow = true; return m; };
const topSprite = (tex, s, parent) => { const m = sprite(tex, s, parent); m.material.depthTest = false; m.renderOrder = 12; m.visible = false; return m; };

// ---------------------------------------------------------------- icon textures
const roundIcon = (bg, paint) => canvasTex(256, 256, (g) => {
  g.fillStyle = bg; rr(g, 10, 10, 236, 236, 56); g.fill();
  g.fillStyle = "#fff"; g.strokeStyle = "#fff"; g.lineWidth = 18; g.lineCap = "round"; g.lineJoin = "round"; paint(g);
});
const wheelPaint = (g) => { g.beginPath(); g.arc(128, 128, 74, 0, 7); g.stroke(); g.beginPath(); g.arc(128, 128, 18, 0, 7); g.fill();
  g.beginPath(); g.moveTo(58, 120); g.lineTo(198, 120); g.moveTo(128, 136); g.lineTo(128, 200); g.stroke(); };
const zzz = roundIcon("#8B5CF6", (g) => { g.font = FONT(120); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("Z", 104, 150); g.font = FONT(80); g.fillText("z", 176, 88); });
const food = roundIcon("#FF8A00", (g) => { g.beginPath(); g.arc(128, 128, 84, 0, Math.PI); g.closePath(); g.fill(); rr(g, 36, 118, 184, 16, 8); g.fill(); g.lineWidth = 12; for (const x of [96, 128, 160]) { g.beginPath(); g.moveTo(x, 100); g.quadraticCurveTo(x - 14, 82, x, 66); g.quadraticCurveTo(x + 14, 50, x, 36); g.stroke(); } });
const laptop = roundIcon("#0066DE", (g) => { rr(g, 62, 62, 132, 92, 10); g.fill(); g.fillStyle = "#0066DE"; rr(g, 76, 76, 104, 64, 4); g.fill(); g.fillStyle = "#fff"; rr(g, 40, 164, 176, 22, 8); g.fill(); });
const cutin = roundIcon("#E23B3B", (g) => { g.beginPath(); g.moveTo(80, 208); g.lineTo(80, 150); g.quadraticCurveTo(80, 110, 128, 100); g.lineTo(168, 94); g.stroke(); g.beginPath(); g.moveTo(150, 64); g.lineTo(188, 92); g.lineTo(156, 126); g.stroke(); g.lineWidth = 10; g.setLineDash([16, 14]); g.beginPath(); g.moveTo(180, 200); g.lineTo(180, 150); g.stroke(); });
const brake = roundIcon("#E23B3B", (g) => { g.beginPath(); g.arc(128, 128, 64, 0, 7); g.stroke(); g.font = FONT(96); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("!", 128, 134); g.beginPath(); g.arc(128, 128, 96, -2.4, -0.75); g.stroke(); g.beginPath(); g.arc(128, 128, 96, 0.75, 2.4); g.stroke(); });
const park = roundIcon("#0066DE", (g) => { g.font = FONT(170); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("P", 128, 140); });
const pin = canvasTex(256, 256, (g) => { g.fillStyle = "#22C55E"; g.beginPath(); g.arc(128, 100, 74, Math.PI, 0); g.quadraticCurveTo(202, 150, 128, 236); g.quadraticCurveTo(54, 150, 54, 100); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(128, 100, 30, 0, 7); g.fill(); });
const cap = roundIcon("#334155", (g) => { g.beginPath(); g.ellipse(128, 112, 74, 50, 0, Math.PI, 0); g.fill(); g.fillRect(54, 108, 148, 18); g.beginPath(); g.ellipse(150, 132, 74, 14, 0, 0, 7); g.fill(); g.fillStyle = "#FF8A00"; g.fillRect(110, 78, 36, 22); g.fillStyle = "#fff"; g.beginPath(); g.arc(128, 186, 34, 0, 7); g.fill(); });
const eyeP = (g) => { g.beginPath(); g.moveTo(34, 128); g.quadraticCurveTo(128, 34, 222, 128); g.quadraticCurveTo(128, 222, 34, 128); g.fill(); g.fillStyle = "#0B1E3F"; g.beginPath(); g.arc(128, 128, 38, 0, 7); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(140, 116, 12, 0, 7); g.fill(); };
const eye = roundIcon("#00A3E0", eyeP), eyeBad = roundIcon("#6b7280", eyeP);
const sleepy = roundIcon("#8B5CF6", (g) => { g.beginPath(); g.arc(128, 128, 76, 0, 7); g.stroke(); g.beginPath(); g.moveTo(84, 112); g.quadraticCurveTo(100, 126, 116, 112); g.moveTo(140, 112); g.quadraticCurveTo(156, 126, 172, 112); g.stroke(); g.beginPath(); g.arc(128, 166, 14, 0, 7); g.fill(); });
const brain = roundIcon("#22C55E", (g) => { g.beginPath(); g.arc(104, 104, 40, Math.PI * 0.6, Math.PI * 1.9); g.arc(152, 104, 40, Math.PI * 1.1, Math.PI * 0.4); g.arc(150, 152, 40, Math.PI * 1.6, Math.PI * 0.9); g.arc(106, 152, 40, Math.PI * 0.1, Math.PI * 1.4); g.closePath(); g.stroke(); g.beginPath(); g.moveTo(128, 70); g.lineTo(128, 190); g.stroke(); });
const radar = roundIcon("#0B1E3F", (g) => { g.strokeStyle = "#00C2FF"; for (const r of [36, 66, 96]) { g.beginPath(); g.arc(128, 200, r, -2.4, -0.74); g.stroke(); } g.fillStyle = "#00C2FF"; g.beginPath(); g.arc(128, 200, 16, 0, 7); g.fill(); });
const arrowT = canvasTex(256, 128, (g) => { g.fillStyle = "rgba(0,194,255,0.95)"; for (let i = 0; i < 3; i++) { rr(g, 8 + i * 58, 52, 38, 24, 10); g.fill(); } g.beginPath(); g.moveTo(186, 22); g.lineTo(250, 64); g.lineTo(186, 106); g.closePath(); g.fill(); });
const robotT = roundIcon("#64748b", (g) => { rr(g, 70, 80, 116, 96, 22); g.fill(); g.fillStyle = "#00C2FF"; g.beginPath(); g.arc(104, 126, 14, 0, 7); g.arc(152, 126, 14, 0, 7); g.fill(); g.fillStyle = "#fff"; g.fillRect(122, 42, 12, 40); g.beginPath(); g.arc(128, 40, 14, 0, 7); g.fill(); rr(g, 100, 150, 56, 10, 4); g.fillStyle = "#64748b"; g.fill(); });
const taxiSign = canvasTex(256, 96, (g) => { g.fillStyle = "#facc15"; rr(g, 4, 4, 248, 88, 20); g.fill(); g.fillStyle = "#111827"; g.font = FONT(58); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("TEKSI", 128, 52); });
const rideSign = canvasTex(256, 96, (g) => { g.fillStyle = "#22C55E"; rr(g, 4, 4, 248, 88, 20); g.fill(); g.fillStyle = "#fff"; g.font = FONT(50); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("e-RIDE", 128, 52); });
const officeSign = canvasTex(768, 160, (g) => { g.fillStyle = "#0B1E3F"; rr(g, 8, 8, 752, 144, 30); g.fill(); g.fillStyle = "#fff"; g.font = FONT(80); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("PEJABAT", 384, 86); });
const depotSign = canvasTex(768, 160, (g) => { g.fillStyle = "#FF8A00"; rr(g, 8, 8, 752, 144, 30); g.fill(); g.fillStyle = "#fff"; g.font = FONT(80); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("DEPOH", 384, 86); });
const ringFlat = canvasTex(256, 256, (g) => { const gr = g.createRadialGradient(128, 128, 60, 128, 128, 128); gr.addColorStop(0, "rgba(0,194,255,0)"); gr.addColorStop(0.82, "rgba(0,194,255,0.55)"); gr.addColorStop(0.9, "rgba(170,240,255,0.95)"); gr.addColorStop(1, "rgba(0,194,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); });
const hazardT = canvasTex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,190,60,1)"); gr.addColorStop(0.4, "rgba(255,138,0,0.55)"); gr.addColorStop(1, "rgba(255,138,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
const tick = canvasTex(256, 256, (g) => { g.fillStyle = "#22C55E"; g.beginPath(); g.arc(128, 128, 118, 0, 7); g.fill(); g.strokeStyle = "#fff"; g.lineWidth = 28; g.lineCap = "round"; g.lineJoin = "round"; g.beginPath(); g.moveTo(76, 132); g.lineTo(112, 168); g.lineTo(184, 92); g.stroke(); });

export const DT = {
  wheel: roundIcon("#0066DE", wheelPaint), wheelG: roundIcon("#6b7280", wheelPaint), zzz, food, laptop, cutin, brake, park, pin, cap, eye, eyeBad, sleepy, brain, radar,
  arrow: arrowT, robot: robotT, taxi: taxiSign, ride: rideSign, office: officeSign, depot: depotSign, ring: ringFlat, hazard: hazardT, tick, x: ET.x, what: TEX.what, phone: ET.ic.phone, glow: ET.glow,
};

// ---------------------------------------------------------------- self-driving car (scale 1 ~ 3.4 long, front = +x, driver on the right = -z)
const COLS = ["#0066DE", "#F5F7FA", "#E23B3B", "#FF8A00", "#22C55E", "#334155", "#00A3E0", "#F59E0B"];
export function avCar(seed, o = {}) {
  const g = new THREE.Group(), r = rng(seed * 11 + 5);
  const col = o.color || COLS[Math.floor(r() * COLS.length)];
  const bodyMat = std(col, { transparent: !!o.ghost, opacity: o.ghost ? 0.45 : 1 });
  box(3.4, 0.6, 1.6, bodyMat, 0, 0.62, 0, g);
  box(0.6, 0.12, 1.5, std("#0f172a"), 1.5, 0.98, 0, g); // bonnet strip
  const glassMat = new THREE.MeshStandardMaterial({ color: "#7dd3fc", transparent: true, opacity: o.glass ?? 0.35, roughness: 0.1, metalness: 0.1, depthWrite: false });
  const glass = box(1.95, 0.72, 1.48, glassMat, -0.25, 1.28, 0, g); glass.castShadow = false;
  const roofMat = new THREE.MeshStandardMaterial({ color: "#7dd3fc", transparent: true, opacity: o.roof ?? 0.3, roughness: 0.1, depthWrite: false });
  const roof = box(1.85, 0.08, 1.4, roofMat, -0.25, 1.68, 0, g);
  const wheelM = std("#111827");
  for (const [x, z] of [[1.1, 0.8], [-1.1, 0.8], [1.1, -0.8], [-1.1, -0.8]]) { const w = cyl(0.36, 0.28, wheelM, 14); w.rotation.x = Math.PI / 2; w.position.set(x, 0.36, z); g.add(w); }
  // interior: four seats, dash, steering wheel (driver = -z), pedals
  const seatM = std("#1f2937"), seats = [];
  for (const [x, z] of [[0.2, -0.38], [0.2, 0.38], [-0.75, -0.38], [-0.75, 0.38]]) {
    const s = new THREE.Group(); s.position.set(x, 0.92, z); g.add(s);
    box(0.5, 0.14, 0.52, seatM, 0, 0, 0, s); box(0.12, 0.5, 0.5, seatM, -0.24, 0.3, 0, s);
    seats.push(s);
  }
  box(0.25, 0.32, 1.42, std("#0f172a"), 0.62, 1.05, 0, g); // dash
  const steer = new THREE.Group(); steer.position.set(0.48, 1.22, -0.38); g.add(steer);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.035, 8, 20), std("#111827")); ring.rotation.y = Math.PI / 2; ring.rotation.x = 0.0; steer.add(ring);
  box(0.04, 0.04, 0.3, std("#111827"), 0, 0, 0, steer); box(0.22, 0.05, 0.05, std("#111827"), 0.1, -0.04, 0, steer);
  const pedals = new THREE.Group(); pedals.position.set(0.55, 0.85, -0.38); g.add(pedals);
  box(0.06, 0.16, 0.08, std("#94a3b8"), 0, 0, -0.09, pedals); box(0.06, 0.16, 0.12, std("#94a3b8"), 0, 0, 0.07, pedals);
  // lights
  const head = std("#fff7d6", { emissive: new THREE.Color("#fff2b0"), emissiveIntensity: 1.2 });
  const tail = std("#7f1d1d", { emissive: new THREE.Color("#FF4D5E"), emissiveIntensity: 0.6 });
  const haz = std("#7c2d12", { emissive: new THREE.Color("#FF8A00"), emissiveIntensity: 0 });
  for (const z of [0.52, -0.52]) { box(0.08, 0.18, 0.34, head, 1.72, 0.75, z, g); box(0.08, 0.18, 0.34, tail, -1.72, 0.75, z, g); }
  for (const [x, z] of [[1.55, 0.82], [1.55, -0.82], [-1.55, 0.82], [-1.55, -0.82]]) box(0.22, 0.12, 0.04, haz, x, 0.8, z, g);
  const beam = sprite(ET.warm, 2.2, g); beam.position.set(2.3, 0.8, 0);
  // sensors: roof lidar puck, front camera, bumper radars
  const senM = std("#0B1E3F", { emissive: new THREE.Color("#00C2FF"), emissiveIntensity: 0.25 });
  const lidar = cyl(0.2, 0.22, senM, 18); lidar.position.set(-0.25, 1.83, 0); g.add(lidar);
  { const b = cyl(0.24, 0.05, std("#111827"), 18); b.position.set(-0.25, 1.73, 0); g.add(b); }
  const camS = box(0.1, 0.1, 0.24, senM, 0.72, 1.55, 0, g);
  const radF = box(0.06, 0.12, 0.6, senM, 1.73, 0.5, 0, g), radB = box(0.06, 0.12, 0.6, senM, -1.73, 0.5, 0, g);
  const senGlow = sprite(ET.glow, 1.6, g); senGlow.position.set(-0.25, 1.95, 0); senGlow.visible = false;
  // flat scan ring on the ground
  const scanMat = new THREE.MeshBasicMaterial({ map: ringFlat, transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
  const scan = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), scanMat); scan.rotation.x = -Math.PI / 2; scan.position.y = 0.06; scan.scale.setScalar(7); g.add(scan);
  const out = { group: g, bodyMat, glassMat, roofMat, roof, seats, steer, pedals, head, tail, haz, beam, senM, lidar, camS, radF, radB, senGlow, scan, scanMat };
  if (o.sign) { const sg = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.34), new THREE.MeshBasicMaterial({ map: o.sign, transparent: true, side: THREE.DoubleSide, toneMapped: false })); sg.position.set(-0.25, 1.92, 0); sg.rotation.y = Math.PI / 2 + 0.6; g.add(sg); box(0.5, 0.2, 0.14, std("#facc15"), -0.25, 1.82, 0, g); out.signM = sg; }
  return out;
}

// a small grey robot that "sits" in the driver seat (the myth, crossed out later)
export function robot(parent) {
  const g = new THREE.Group(); if (parent) parent.add(g);
  const m = std("#94a3b8", { metalness: 0.5, roughness: 0.35, transparent: true, opacity: 0.95 });
  box(0.3, 0.38, 0.28, m, 0, 0.25, 0, g);
  const hd = box(0.26, 0.22, 0.26, m, 0.02, 0.58, 0, g);
  const eyeM = new THREE.MeshBasicMaterial({ color: "#00C2FF", toneMapped: false });
  box(0.02, 0.05, 0.05, eyeM, 0.16, 0.6, 0.06, g); box(0.02, 0.05, 0.05, eyeM, 0.16, 0.6, -0.06, g);
  for (const z of [0.18, -0.18]) { const a = box(0.3, 0.07, 0.07, m, 0.15, 0.32, z, g); }
  { const an = cyl(0.015, 0.14, m, 6); an.position.set(0.02, 0.76, 0); g.add(an); }
  return { group: g, mat: m };
}

// ---------------------------------------------------------------- truck (box lorry)
export function lorry(seed) {
  const g = new THREE.Group();
  box(1.6, 1.5, 1.8, std("#0066DE"), 2.3, 1.25, 0, g); // cab
  const gl = box(0.06, 0.6, 1.5, new THREE.MeshStandardMaterial({ color: "#7dd3fc", transparent: true, opacity: 0.6 }), 3.11, 1.6, 0, g); gl.castShadow = false;
  box(4.4, 2.3, 2.0, std("#F5F7FA"), -0.9, 1.65, 0, g); // container
  box(4.5, 0.25, 2.05, std("#FF8A00"), -0.9, 0.55, 0, g);
  const wheelM = std("#111827");
  for (const [x, z] of [[2.3, 0.95], [2.3, -0.95], [-1.9, 0.95], [-1.9, -0.95], [-0.4, 0.95], [-0.4, -0.95]]) { const w = cyl(0.42, 0.3, wheelM, 14); w.rotation.x = Math.PI / 2; w.position.set(x, 0.42, z); g.add(w); }
  const seat = box(0.4, 0.5, 0.5, std("#1f2937"), 2.0, 1.25, -0.45, g);
  return { group: g };
}

// ---------------------------------------------------------------- city traffic: our own self-driving cars on the two middle roads
export function addCityAV(city) {
  city.cars.forEach((c) => (c.group.visible = false));
  const R = rng(4242), cars = [];
  for (let i = 0; i < 16; i++) {
    const c = avCar(500 + i); c.group.scale.setScalar(0.55); city.group.add(c.group);
    const alongX = i % 2 === 0, lane = (i % 4 < 2 ? 8 : -8) + (i % 3 === 0 ? 0.7 : -0.7);
    const ic = topSprite(DT.wheel, 1, city.group), x = topSprite(DT.x, 1, city.group);
    cars.push({ ...c, alongX, lane, s0: R() * 100, v: 3 + R() * 2, dir: R() < 0.5 ? 1 : -1, ic, x, k: i });
  }
  // the hero waits at a crossing on the z = 8 road, in front of the plaza
  const hero = avCar(77, { color: "#0066DE" }); hero.group.scale.setScalar(0.55); hero.group.position.set(-1.2, 0, 7.3); city.group.add(hero.group);
  const zebra = new THREE.Group(); city.group.add(zebra);
  for (let k = 0; k < 6; k++) box(0.35, 0.09, 2.8, std("#f8fafc"), 1.6 + k * 0.6, 0.075, 8, zebra);
  const peds = [0, 1, 2].map((k) => { const p = person(900 + k, false); p.obj.scale.setScalar(0.55); city.group.add(p.obj); return p; });
  const rob = robot(hero.seats[0]); rob.group.position.set(0.05, 0.05, 0);
  const myth = topSprite(DT.robot, 1, city.group), mythX = topSprite(DT.x, 1, city.group), eyeIc = topSprite(DT.eye, 1, city.group), what = topSprite(DT.what, 1, city.group);
  // scan visuals around the hero
  const lidarRings = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.RingGeometry(0.92, 1, 64), glowMat("#00C2FF", 0)); m.rotation.x = -Math.PI / 2; m.position.y = 0.1; hero.group.add(m); return m; });
  const coneM = new THREE.MeshBasicMaterial({ color: "#00C2FF", transparent: true, opacity: 0, depthWrite: false, toneMapped: false, side: THREE.DoubleSide });
  const cone = new THREE.Mesh(new THREE.ConeGeometry(2.6, 9, 24, 1, true), coneM); cone.rotation.z = Math.PI / 2; cone.position.set(0.72 + 4.5, 1.4, 0); hero.group.add(cone);
  const radarArcs = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.RingGeometry(0.92, 1, 32, 1, -0.6, 1.2), glowMat("#22C55E", 0)); m.rotation.x = -Math.PI / 2; m.position.set(1.75, 0.5, 0); hero.group.add(m); return m; });
  const radarArcsB = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.RingGeometry(0.92, 1, 32, 1, Math.PI - 0.6, 1.2), glowMat("#22C55E", 0)); m.rotation.x = -Math.PI / 2; m.position.set(-1.75, 0.5, 0); hero.group.add(m); return m; });
  // "point cloud" dots on the things the car sees, and prediction arrows
  const dots = [];
  const dotM = glowMat("#7dd3fc", 0.95);
  for (let k = 0; k < 90; k++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.07, 6, 5), dotM); s.visible = false; city.group.add(s); dots.push({ m: s, k }); }
  const arrows = [0, 1, 2, 3].map(() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.5), new THREE.MeshBasicMaterial({ map: arrowT, transparent: true, depthWrite: false, toneMapped: false, opacity: 0 })); m.rotation.x = -Math.PI / 2; m.position.y = 0.12; city.group.add(m); return m; });
  const ends = { sleepy: topSprite(DT.sleepy, 1, city.group), sleepyX: topSprite(DT.x, 1, city.group), phone: topSprite(DT.phone, 1, city.group), phoneX: topSprite(DT.x, 1, city.group), brain: topSprite(DT.brain, 1, city.group) };
  return { cars, hero, peds, rob, myth, mythX, eyeIc, what, lidarRings, cone, coneM, radarArcs: [...radarArcs, ...radarArcsB], dots, arrows, ends, zebra };
}

// ---------------------------------------------------------------- cabin: one big car, roof off
export function buildCabin(scene, at) {
  const g = new THREE.Group(); g.position.copy(at); scene.add(g);
  box(60, 0.6, 40, std("#dbe4ef"), 0, -0.3, 0, g);
  for (let x = -24; x <= 24; x += 6) box(0.12, 0.02, 40, std("#c7d2e0"), x, 0.01, 0, g);
  const c = avCar(31, { color: "#0066DE", glass: 0.12, roof: 0 }); c.group.scale.setScalar(3); g.add(c.group);
  c.roof.visible = false; c.lidar.visible = false;
  const p = person(203, false); p.obj.scale.setScalar(0.6); c.seats[2].add(p.obj); p.obj.position.set(0.02, -0.35, 0); p.obj.rotation.y = Math.PI / 2;
  const icons = [DT.zzz, DT.food, DT.laptop].map((tx) => topSprite(tx, 1, g));
  const wheelIc = topSprite(DT.wheel, 1, g), wheelX = topSprite(DT.x, 1, g);
  const tray = box(0.5, 0.06, 0.8, std("#e5e7eb"), -0.25, 1.15, 0, c.group); tray.visible = false;
  const lap = new THREE.Group(); lap.position.set(-0.25, 1.19, 0); c.group.add(lap); lap.visible = false;
  box(0.22, 0.02, 0.3, std("#334155"), 0, 0, 0, lap); const scr = box(0.02, 0.2, 0.3, new THREE.MeshBasicMaterial({ color: "#00C2FF", toneMapped: false }), -0.11, 0.1, 0, lap);
  return { group: g, car: c, person: p, icons, wheelIc, wheelX, tray, lap };
}

// ---------------------------------------------------------------- highway: four lanes, even, calm flow
export function buildHighway(scene, at) {
  const g = new THREE.Group(); g.position.copy(at); scene.add(g);
  box(400, 1, 60, std("#8fbf7a"), 0, -0.5, 0, g);
  box(400, 0.06, 16, std("#3b4252"), 0, 0.03, 0, g);
  box(400, 0.5, 0.4, std("#cbd5e1"), 0, 0.3, 0, g); // median
  for (const z of [-8.2, 8.2]) box(400, 0.6, 0.3, std("#94a3b8"), 0, 0.35, z, g);
  for (let x = -200; x < 200; x += 5) for (const z of [-3.8, 3.8]) box(2.2, 0.07, 0.16, std("#f5f7fa"), x, 0.07, z, g);
  const R = rng(91);
  for (let x = -196; x < 200; x += 8) for (const z of [-12, 12]) { const tr = new THREE.Mesh(new THREE.ConeGeometry(1.3, 3.4, 8), std(R() < 0.5 ? "#16a34a" : "#15803d")); tr.position.set(x + R() * 3, 2.4, z + (R() - 0.5) * 3); tr.castShadow = true; g.add(tr); }
  const LANES = [[5.9, 1], [1.9, 1], [-1.9, -1], [-5.9, -1]], cars = [];
  LANES.forEach(([z, dir], li) => { for (let k = 0; k < 9; k++) { const c = avCar(700 + li * 20 + k); c.group.rotation.y = dir > 0 ? 0 : Math.PI; g.add(c.group); cars.push({ ...c, z, dir, x0: -60 + k * 11 + li * 3.3, li }); } });
  const ghost = avCar(1, { color: "#E23B3B", ghost: true }); g.add(ghost.group); ghost.group.visible = false;
  const links = cars.map(() => { const m = box(1, 0.05, 0.18, glowMat("#00C2FF", 0), 0, 0.1, 0, g); m.castShadow = false; return m; });
  const icCut = topSprite(DT.cutin, 1, g), icCutX = topSprite(DT.x, 1, g), icBrake = topSprite(DT.brake, 1, g), icBrakeX = topSprite(DT.x, 1, g), icOk = topSprite(DT.tick, 1, g);
  return { group: g, cars, ghost, links, icCut, icCutX, icBrake, icBrakeX, icOk, LANES };
}

// ---------------------------------------------------------------- office: drop-off, no parking, off to the next rider
export function buildOffice(scene, at) {
  const g = new THREE.Group(); g.position.copy(at); scene.add(g);
  box(160, 1, 60, std("#8fbf7a"), 0, -0.5, 0, g);
  box(160, 0.06, 7, std("#3b4252"), 0, 0.03, 4, g);
  for (let x = -80; x < 80; x += 4) box(1.8, 0.07, 0.16, std("#f5f7fa"), x, 0.07, 4, g);
  box(160, 0.18, 2.4, std("#cbd5e1"), 0, 0.09, -0.6, g); // sidewalk
  const offMat = std("#e2e8f0", { emissive: new THREE.Color("#ffd27a"), emissiveMap: TEX.windows.clone(), emissiveIntensity: 0.25 }); offMat.emissiveMap.needsUpdate = true; offMat.emissiveMap.repeat.set(5, 6);
  box(12, 20, 9, offMat, 5, 10, -7, g); box(12.4, 0.4, 9.4, std("#94a3b8"), 5, 20.2, -7, g);
  box(3, 2.6, 0.3, std("#0B1E3F"), 4, 1.3, -2.45, g); // door
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(6, 1.25), new THREE.MeshBasicMaterial({ map: DT.office, transparent: true, toneMapped: false })); sign.position.set(4, 3.6, -2.4); g.add(sign);
  // empty parking lot beside the office
  box(10, 0.08, 9, std("#475569"), -8, 0.05, -7, g);
  for (let k = 0; k < 5; k++) box(0.12, 0.1, 4, std("#f8fafc"), -12.5 + k * 2.25, 0.08, -5.5, g);
  const pSign = topSprite(DT.park, 1, g), pX = topSprite(DT.x, 1, g);
  const car = avCar(55, { color: "#00A3E0" }); g.add(car.group);
  const rider = person(321, true); g.add(rider.obj);
  const next = person(654, true); g.add(next.obj); next.obj.position.set(16, 0.18, -0.6); next.obj.rotation.y = Math.PI / 2;
  const pinS = topSprite(DT.pin, 1, g);
  const trees = []; for (let x = -30; x <= 40; x += 10) { if (Math.abs(x - 4) < 9) continue; const tr = new THREE.Mesh(new THREE.ConeGeometry(1.2, 3, 8), std("#16a34a")); tr.position.set(x, 2.2, -2.5); tr.castShadow = true; g.add(tr); }
  return { group: g, car, rider, next, pSign, pX, pinS };
}

// ---------------------------------------------------------------- depot: lorry, taxi, e-hailing car, drivers
export function buildDepot(scene, at) {
  const g = new THREE.Group(); g.position.copy(at); scene.add(g);
  box(80, 1, 60, std("#a8a29e"), 0, -0.5, 0, g);
  box(40, 0.05, 20, std("#d6d3d1"), 0, 0.03, 0, g);
  for (let x = -12; x <= 12; x += 6) box(0.15, 0.07, 9, std("#facc15"), x, 0.06, -1, g);
  const shed = box(40, 9, 8, std("#e2e8f0"), 0, 4.5, -11, g);
  box(40.6, 0.5, 8.6, std("#FF8A00"), 0, 9.2, -11, g);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(8, 1.65), new THREE.MeshBasicMaterial({ map: DT.depot, transparent: true, toneMapped: false })); sign.position.set(0, 7.2, -6.95); g.add(sign);
  const L = lorry(1); L.group.rotation.y = -Math.PI / 2; L.group.position.set(-9, 0, -1); g.add(L.group);
  const taxi = avCar(2, { color: "#facc15", sign: DT.taxi }); taxi.group.rotation.y = -Math.PI / 2; taxi.group.scale.setScalar(1.25); taxi.group.position.set(-3, 0, -1); g.add(taxi.group);
  const ride = avCar(3, { color: "#F5F7FA", sign: DT.ride }); ride.group.rotation.y = -Math.PI / 2; ride.group.scale.setScalar(1.25); ride.group.position.set(3, 0, -1); g.add(ride.group);
  const van = avCar(4, { color: "#22C55E" }); van.group.rotation.y = -Math.PI / 2; van.group.scale.setScalar(1.25); van.group.position.set(9, 0, -1); g.add(van.group);
  const drivers = [-9, -3, 3, 9].map((x, i) => { const p = person(410 + i, false); p.obj.position.set(x + 1.6, 0, 4.4); p.obj.rotation.y = 0.3; g.add(p.obj); const c = box(0.62, 0.14, 0.62, std("#334155"), 0, 2.0, 0, p.obj); const ic = topSprite(DT.cap, 1, g); const x2 = topSprite(DT.x, 1, g); return { p, ic, x: x2, X: x + 1.6 }; });
  const bigX = topSprite(DT.x, 1, g);
  return { group: g, lorry: L, taxi, ride, van, drivers, bigX };
}

// ---------------------------------------------------------------- rainy night road
export function buildRain(scene, at) {
  const g = new THREE.Group(); g.position.copy(at); scene.add(g);
  box(240, 1, 60, std("#4b6b46"), 0, -0.5, 0, g);
  box(240, 0.06, 8, std("#2b3140"), 0, 0.03, 0, g);
  box(240, 0.12, 2.2, std("#64748b"), 0, 0.06, -5.1, g); // shoulder
  for (let x = -120; x < 120; x += 4) box(1.8, 0.07, 0.16, std("#e2e8f0"), x, 0.07, 0, g);
  const puddleM = new THREE.MeshStandardMaterial({ color: "#93c5fd", transparent: true, opacity: 0.25, roughness: 0.05, metalness: 0.3 });
  const R = rng(17);
  for (let k = 0; k < 40; k++) { const p = new THREE.Mesh(new THREE.CircleGeometry(0.6 + R() * 1.4, 16), puddleM); p.rotation.x = -Math.PI / 2; p.position.set(-110 + R() * 220, 0.08, (R() - 0.5) * 7); g.add(p); }
  const lampM = std("#fef3c7", { emissive: new THREE.Color("#ffd27a"), emissiveIntensity: 1.4 });
  for (let x = -110; x < 120; x += 14) { const pl = cyl(0.1, 4, std("#475569"), 6); pl.position.set(x, 2, -6.6); g.add(pl); box(0.6, 0.2, 0.6, lampM, x, 4.05, -6.6, g); const gl = sprite(ET.warm, 4, g); gl.position.set(x, 3.8, -6.6); }
  const car = avCar(88, { color: "#F5F7FA" }); g.add(car.group);
  const other = avCar(89, { color: "#334155" }); g.add(other.group);
  const dropM = new THREE.MeshBasicMaterial({ color: "#cfe8ff", transparent: true, opacity: 0.55, depthWrite: false, toneMapped: false });
  const drops = []; for (let k = 0; k < 420; k++) { const d = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.9, 0.03), dropM); g.add(d); drops.push({ m: d, x: R() * 44 - 22, z: R() * 26 - 13, ph: R(), sp: 0.9 + R() * 0.4 }); }
  const eyeX = topSprite(DT.eyeBad, 1, g), xx = topSprite(DT.x, 1, g);
  const hz = [0, 1, 2, 3].map(() => sprite(DT.hazard, 1.6, car.group));
  [[1.55, 0.82], [1.55, -0.82], [-1.55, 0.82], [-1.55, -0.82]].forEach(([x, z], i) => { hz[i].position.set(x, 0.85, z); hz[i].visible = false; });
  return { group: g, car, other, drops, eyeX, xx, hz };
}
