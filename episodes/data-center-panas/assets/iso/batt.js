// Battery-world pieces for "Apa Jadi Kalau Semua Bateri dalam Dunia ni Hilang?" (generic, no real brands).
// Builders return groups + handles; iso.js animates them as pure functions of time.
import * as THREE from "../vendor/three.module.js";
import { std, box, canvasTex, rr, FONT, person, sprite, rng, TEX } from "./kit.js";
import { ET } from "./elec.js";

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const glowMat = (c, o = 1) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, toneMapped: false, depthWrite: false });
const cyl = (r, h, mat, seg = 16) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), mat); m.castShadow = true; m.receiveShadow = true; return m; };
const topSprite = (tex, s, parent) => { const m = sprite(tex, s, parent); m.material.depthTest = false; m.renderOrder = 10; return m; };

// ---------------------------------------------------------------- textures
const battIcon = (level, col) => canvasTex(256, 256, (g) => {
  g.fillStyle = "#0B1E3F"; rr(g, 8, 8, 240, 240, 56); g.fill();
  g.strokeStyle = "#fff"; g.lineWidth = 16; rr(g, 40, 82, 160, 92, 18); g.stroke();
  g.fillStyle = "#fff"; rr(g, 204, 108, 20, 40, 6); g.fill();
  g.fillStyle = col; for (let i = 0; i < level; i++) { rr(g, 56 + i * 36, 98, 28, 60, 6); g.fill(); }
  if (level === 0) { g.strokeStyle = col; g.lineWidth = 14; g.lineCap = "round"; g.beginPath(); g.moveTo(100, 104); g.lineTo(140, 152); g.moveTo(140, 104); g.lineTo(100, 152); g.stroke(); }
});
const icon = (bg, paint) => canvasTex(256, 256, (g) => { g.fillStyle = bg; rr(g, 10, 10, 236, 236, 52); g.fill(); g.fillStyle = "#fff"; g.strokeStyle = "#fff"; g.lineWidth = 16; g.lineCap = "round"; g.lineJoin = "round"; paint(g); });
const laptopIcon = (bg) => icon(bg, (g) => { rr(g, 58, 60, 140, 96, 10); g.fill(); g.fillStyle = bg; rr(g, 70, 72, 116, 72, 4); g.fill(); g.fillStyle = "#fff"; rr(g, 34, 166, 188, 22, 8); g.fill(); });
const bolt = (g, x, y, s) => { g.beginPath(); g.moveTo(x + 10 * s, y); g.lineTo(x - 22 * s, y + 52 * s); g.lineTo(x, y + 52 * s); g.lineTo(x - 10 * s, y + 96 * s); g.lineTo(x + 26 * s, y + 38 * s); g.lineTo(x + 4 * s, y + 38 * s); g.closePath(); g.fill(); };
const evIcon = icon("#22C55E", (g) => { rr(g, 36, 128, 184, 56, 18); g.fill(); g.beginPath(); g.moveTo(70, 132); g.lineTo(96, 92); g.lineTo(166, 92); g.lineTo(190, 132); g.fill(); g.fillStyle = "#22C55E"; for (const x of [80, 176]) { g.beginPath(); g.arc(x, 188, 20, 0, 7); g.fill(); } g.fillStyle = "#FFD23F"; bolt(g, 128, 24, 0.62); });
const boltIcon = canvasTex(256, 256, (g) => { g.fillStyle = "#FFD23F"; g.shadowColor = "rgba(255,210,63,0.9)"; g.shadowBlur = 30; bolt(g, 128, 22, 2.2); });
const plugIcon = icon("#0066DE", (g) => { rr(g, 82, 92, 92, 70, 14); g.fill(); g.fillRect(96, 52, 14, 44); g.fillRect(146, 52, 14, 44); g.fillRect(120, 160, 16, 50); });
const desktopTex = canvasTex(512, 320, (g) => {
  const gr = g.createLinearGradient(0, 0, 512, 320); gr.addColorStop(0, "#0066DE"); gr.addColorStop(1, "#00C2FF"); g.fillStyle = gr; g.fillRect(0, 0, 512, 320);
  const C = ["#F5F7FA", "#FF8A00", "#22C55E", "#8B5CF6"]; for (let i = 0; i < 4; i++) { g.fillStyle = C[i]; rr(g, 24, 24 + i * 64, 44, 44, 10); g.fill(); }
  g.fillStyle = "rgba(255,255,255,0.92)"; rr(g, 120, 50, 340, 210, 16); g.fill(); g.fillStyle = "#0B1E3F"; g.fillRect(120, 50, 340, 30);
  g.fillStyle = "#94a3b8"; for (let i = 0; i < 5; i++) g.fillRect(140, 104 + i * 28, 220 + (i % 2) * 70, 12);
  g.fillStyle = "rgba(11,30,63,0.6)"; g.fillRect(0, 290, 512, 30);
});
const blackTex = canvasTex(64, 64, (g) => { g.fillStyle = "#04070d"; g.fillRect(0, 0, 64, 64); });
const tvOffTex = canvasTex(256, 144, (g) => { g.fillStyle = "#06090f"; g.fillRect(0, 0, 256, 144); const gr = g.createLinearGradient(0, 0, 256, 144); gr.addColorStop(0, "rgba(255,255,255,0.12)"); gr.addColorStop(0.5, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 144); });
const clockFace = canvasTex(256, 256, (g) => {
  g.fillStyle = "#fff"; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.strokeStyle = "#0B1E3F"; g.lineWidth = 14; g.beginPath(); g.arc(128, 128, 112, 0, 7); g.stroke();
  g.fillStyle = "#0B1E3F"; for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; g.beginPath(); g.arc(128 + Math.cos(a) * 88, 128 + Math.sin(a) * 88, i % 3 ? 5 : 9, 0, 7); g.fill(); }
});
const label = (text, bg, fg, w = 512, h = 160, px = 86) => canvasTex(w, h, (g) => { g.fillStyle = bg; rr(g, 8, 8, w - 16, h - 16, 40); g.fill(); g.fillStyle = fg; g.font = FONT(px); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, w / 2, h / 2 + 4); });
const signTex = (sym, bg) => canvasTex(256, 256, (g) => { g.fillStyle = bg; g.beginPath(); g.arc(128, 128, 112, 0, 7); g.fill(); g.fillStyle = "#fff"; g.font = FONT(190); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(sym, 128, 142); });
const dustTex = canvasTex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
export const BT = {
  full: battIcon(4, "#22C55E"), low: battIcon(1, "#FF4D5E"), empty: battIcon(0, "#FF4D5E"),
  laptop: laptopIcon("#8B5CF6"), laptopG: laptopIcon("#6b7280"), ev: evIcon, bolt: boltIcon, plug: plugIcon,
  desktop: desktopTex, black: blackTex, tvOff: tvOffTex, clock: clockFace, plus: signTex("+", "#FF4D5E"), minus: signTex("−", "#0B1E3F"),
  elek: label("ELEKTRIK?", "#FFD23F", "#0B1E3F"), dust: dustTex,
};

// ---------------------------------------------------------------- battery icons over every building/house/car in the city + dust
export function addCityBatteries(city) {
  const g = city.group, R = rng(1111), items = [];
  const add = (parent, y, s, d) => { const m = topSprite(BT.full, s, parent); m.position.y = y; m.visible = false; items.push({ m, d, s, k: items.length }); };
  city.blds.forEach((b) => { const o = new THREE.Object3D(); o.position.set(b.x, 0, b.z); g.add(o); add(o, b.h + 1.6, 3.2, b.d); });
  city.houses.forEach((h) => add(h.g, 4.4, 2.6, h.d));
  city.cars.forEach((c, i) => add(c.group, 3.4, 4.2, 18 + i));
  const dust = Array.from({ length: 140 }, (_, i) => {
    const it = items[Math.floor(R() * items.length)];
    const m = sprite(BT.dust, 0.9, g); m.material.color.set(R() < 0.5 ? "#FF8A8A" : "#d1d5db"); m.material.depthTest = false; m.renderOrder = 11; m.visible = false;
    return { m, it, vx: (R() - 0.5) * 3, vy: 1 + R() * 2.5, vz: (R() - 0.5) * 3, dl: R() * 0.25 };
  });
  // giant title battery hovering over the plaza
  const hero = topSprite(BT.full, 14, g); hero.position.set(0, 20, 0); hero.visible = false;
  return { items, dust, hero };
}

// ---------------------------------------------------------------- laptop on the phone desk (with a wall plug)
export function addLaptop(desk) {
  const g = desk.group;
  const L = new THREE.Group(); L.position.set(-5.4, 1, 0.6); L.rotation.y = 0.25; g.add(L);
  box(4.4, 0.22, 3, std("#cbd5e1", { metalness: 0.4, roughness: 0.4 }), 0, 0.11, 0, L);
  box(3.9, 0.02, 1.6, std("#334155"), 0, 0.23, -0.3, L); // keyboard
  const hinge = new THREE.Group(); hinge.position.set(0, 0.22, -1.48); hinge.rotation.x = -0.22; L.add(hinge);
  box(4.4, 2.9, 0.14, std("#cbd5e1", { metalness: 0.4, roughness: 0.4 }), 0, 1.45, 0, hinge);
  const scrMat = new THREE.MeshBasicMaterial({ map: BT.desktop, toneMapped: false });
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(4.1, 2.6), scrMat); scr.position.set(0, 1.45, 0.075); hinge.add(scr);
  const glow = sprite(ET.glow, 7, L); glow.position.set(0, 2, -0.6); glow.material.opacity = 0.45;
  // power strip on the desk + cable + plug
  const strip = box(2.6, 0.35, 0.9, std("#f8fafc"), -8.0, 1.18, 3.0, g);
  const ledMat = std("#111827", { emissive: new THREE.Color("#22C55E"), emissiveIntensity: 1 }); box(0.2, 0.08, 0.2, ledMat, -9.0, 1.38, 3.0, g);
  const plug = new THREE.Group(); plug.position.set(-7.6, 1.35, 3.0); g.add(plug);
  box(0.7, 0.55, 0.6, std("#1f2937"), 0, 0.2, 0, plug);
  const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1, 8), std("#1f2937")); cable.castShadow = true; g.add(cable);
  const laptopPort = V(-5.4 - 2.2 * Math.cos(0.25), 1.12, 0.6 + 2.2 * Math.sin(0.25));
  const plugIc = topSprite(BT.plug, 1.6, g); plugIc.position.set(-7.6, 3.0, 3.0); plugIc.visible = false;
  const x = topSprite(ET.x, 1.2, g); x.position.set(-4.2, 4.6, 0.6); x.visible = false;
  return { L, scrMat, glow, ledMat, plug, plug0: plug.position.clone(), cable, laptopPort, plugIc, x };
}

// ---------------------------------------------------------------- phone extras: battery indicator + "full" ghost
export function addPhoneBits(desk) {
  const g = desk.group;
  const ind = topSprite(BT.full, 2.2, g); ind.position.set(1, 8.2, -0.2); ind.visible = false;
  const ghost = topSprite(BT.full, 2.4, g); ghost.position.set(4.6, 6.2, 0.6); ghost.visible = false;
  const ghostX = topSprite(ET.x, 1.1, g); ghostX.position.set(5.4, 5.4, 0.8); ghostX.visible = false;
  return { ind, ghost, ghostX };
}

// ---------------------------------------------------------------- road extras: EV icon, petrol car battery
export function addRoadBits(road) {
  const g = road.group;
  const ev = road.cars[2];
  const evIc = topSprite(BT.ev, 2.8, ev.group); evIc.position.set(0, 3.6, 0); evIc.visible = false;
  const evX = topSprite(ET.x, 1.2, ev.group); evX.position.set(1.0, 2.9, 0.4); evX.visible = false;
  const h = road.hero;
  h.ecu.scale.set(1.3, 2.4, 1.2); h.ecu.position.y = 1.2;
  h.ecuMat.color.set("#111827");
  const term = [0.12, -0.12].map((dz, i) => box(0.1, 0.12, 0.1, std(i ? "#1f2937" : "#E23B3B"), 0.95 + (i ? -0.15 : 0.15), 1.48, 0.35 + dz, h.group));
  const battIc = topSprite(BT.full, 1.5, h.group); battIc.position.set(0.95, 2.6, 0.35); battIc.visible = false;
  h.ecuX.position.set(1.55, 2.1, 0.6);
  return { ev, evIc, evX, battIc, term };
}

// ---------------------------------------------------------------- living room cut-away: remote, wall clock, smoke detector
export function buildRoom(scene, at) {
  const g = new THREE.Group(); g.position.copy(at); scene.add(g);
  box(18, 0.6, 16, std("#e7d3b5"), 0, -0.3, 0, g);
  box(18, 9, 0.5, std("#dbeafe"), 0, 4.5, -8, g); box(0.5, 9, 16, std("#e0f2fe"), -9, 4.5, 0, g);
  box(8, 0.05, 6, std("#0066DE"), 0.5, 0.03, -1, g); // rug
  // tv on the back wall
  box(6, 0.8, 1.4, std("#8b5e3c"), 0.5, 0.4, -7, g);
  box(5.2, 3.0, 0.25, std("#111827"), 0.5, 3.6, -7.55, g);
  const tv = new THREE.Mesh(new THREE.PlaneGeometry(4.9, 2.75), new THREE.MeshBasicMaterial({ map: BT.tvOff, toneMapped: false })); tv.position.set(0.5, 3.6, -7.41); g.add(tv);
  // coffee table + remote
  box(3.6, 0.9, 2, std("#a16207"), 0.5, 0.45, -1.5, g);
  const remote = new THREE.Group(); remote.position.set(0.8, 0.95, -1.4); remote.rotation.y = 0.5; g.add(remote);
  box(0.42, 0.14, 1.3, std("#1f2937"), 0, 0, 0, remote);
  const btnM = std("#E23B3B", { emissive: new THREE.Color("#E23B3B"), emissiveIntensity: 0 }); box(0.14, 0.06, 0.14, btnM, 0, 0.1, -0.4, remote);
  const tap = new THREE.Mesh(new THREE.RingGeometry(0.25, 0.4, 28), glowMat("#ffffff", 0)); tap.rotation.x = -Math.PI / 2; tap.position.set(0.8, 1.15, -1.4); g.add(tap);
  const remoteBatt = topSprite(BT.empty, 1.6, g); remoteBatt.position.set(0.8, 2.6, -1.4); remoteBatt.visible = false;
  // sofa + person
  box(6, 1.1, 2.4, std("#475569"), 0.5, 0.55, 3.2, g); box(6, 1.6, 0.6, std("#475569"), 0.5, 1.6, 4.2, g);
  box(0.6, 1.4, 2.4, std("#3f4b5c"), -2.8, 0.9, 3.2, g); box(0.6, 1.4, 2.4, std("#3f4b5c"), 3.8, 0.9, 3.2, g);
  const man = person(23, false); man.obj.scale.setScalar(1.35); man.obj.position.set(2.2, 0.0, 1.4); man.obj.rotation.y = Math.PI + 0.3; g.add(man.obj);
  // wall clock on the left wall
  const clk = new THREE.Group(); clk.position.set(-8.7, 4.8, -4.0); clk.rotation.y = Math.PI / 2; g.add(clk);
  const face = new THREE.Mesh(new THREE.CircleGeometry(1.25, 32), new THREE.MeshBasicMaterial({ map: BT.clock, toneMapped: false })); clk.add(face);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.28, 0.1, 8, 32), std("#0B1E3F")); clk.add(rim);
  const hand = (len, w, c) => { const p = new THREE.Group(); p.position.z = 0.05; const m = new THREE.Mesh(new THREE.BoxGeometry(w, len, 0.04), new THREE.MeshBasicMaterial({ color: c, toneMapped: false })); m.position.y = len / 2 - 0.1; p.add(m); clk.add(p); return p; };
  const hHour = hand(0.7, 0.12, "#0B1E3F"), hMin = hand(1.0, 0.08, "#0B1E3F"), hSec = hand(1.05, 0.04, "#E23B3B");
  const clkX = topSprite(ET.x, 1.0, g); clkX.position.set(-8.3, 6.2, -3.0); clkX.visible = false;
  // smoke detector on the back wall, high
  const sd = new THREE.Group(); sd.position.set(-8.7, 7.6, -6.5); sd.rotation.y = Math.PI / 2; g.add(sd);
  const sdb = cyl(0.65, 0.25, std("#f8fafc"), 24); sdb.rotation.x = Math.PI / 2; sd.add(sdb);
  const sdLed = std("#7f1d1d", { emissive: new THREE.Color("#FF4D5E"), emissiveIntensity: 1 }); const led = box(0.14, 0.14, 0.1, sdLed, 0.25, 0, 0.16, sd);
  const sdGlow = sprite(ET.red, 1.2, sd); sdGlow.position.set(0.25, 0, 0.3);
  const sdX = topSprite(ET.x, 1.0, g); sdX.position.set(-8.2, 8.5, -5.6); sdX.visible = false;
  // room lamp
  const lampM = std("#fef3c7", { emissive: new THREE.Color("#ffd27a"), emissiveIntensity: 1.2 });
  const pole = cyl(0.08, 4.4, std("#475569"), 8); pole.position.set(-6.8, 2.2, 3.6); g.add(pole);
  box(1.2, 0.8, 1.2, lampM, -6.8, 4.6, 3.6, g);
  const lampGlow = sprite(ET.warm, 6, g); lampGlow.position.set(-6.8, 4.6, 3.6);
  return { group: g, remote, btnM, tap, remoteBatt, man, clk, hHour, hMin, hSec, clkX, sdLed, sdGlow, sdX, lampM, lampGlow };
}

// ---------------------------------------------------------------- hospital extras: ceiling lights, emergency light, backup (UPS) box
export function addWardBits(ward) {
  const g = ward.group;
  ward.torch.visible = false; ward.spot.visible = false; // a torch needs a battery too
  const ceilM = std("#f8fafc", { emissive: new THREE.Color("#ffffff"), emissiveIntensity: 1.1 });
  const ceil = [[-3, -4], [3, -4]].map(([x, z]) => { box(3.2, 0.25, 0.8, ceilM, x, 8.6, z, g); const s = sprite(ET.warm, 7, g); s.position.set(x, 8.2, z); return s; });
  // emergency light: twin heads above the door on the back wall
  const em = new THREE.Group(); em.position.set(-6.6, 7.2, -7.6); g.add(em);
  box(1.8, 0.6, 0.4, std("#f8fafc"), 0, 0, 0, em);
  const emM = std("#fde68a", { emissive: new THREE.Color("#FF8A00"), emissiveIntensity: 0 });
  [-0.55, 0.55].forEach((x) => { const hd = box(0.5, 0.5, 0.5, emM, x, -0.45, 0.3, em); hd.rotation.x = 0.4; });
  const emGlow = sprite(ET.warm, 4, em); emGlow.position.set(0, -0.8, 0.8); emGlow.visible = false;
  const door = box(2.4, 5.2, 0.2, std("#94a3b8"), -6.6, 2.6, -7.7, g);
  box(1.4, 0.4, 0.1, std("#22C55E", { emissive: new THREE.Color("#22C55E"), emissiveIntensity: 0.3 }), -6.6, 5.6, -7.6, g); // exit sign
  const emX = topSprite(ET.x, 1.2, g); emX.position.set(-4.6, 5.0, -7.0); emX.visible = false;
  // backup (UPS) box by the bed
  const ups = new THREE.Group(); ups.position.set(4.6, 0, -5.6); g.add(ups);
  box(1.6, 2.4, 1.4, std("#1f2937"), 0, 1.2, 0, ups);
  const upsM = std("#111827", { emissive: new THREE.Color("#22C55E"), emissiveIntensity: 1 }); box(0.9, 0.3, 0.05, upsM, 0, 1.9, 0.72, ups);
  const upsBatt = topSprite(BT.full, 1.6, ups); upsBatt.position.set(0, 3.4, 0.4); upsBatt.visible = false;
  const upsX = topSprite(ET.x, 1.2, ups); upsX.position.set(0.8, 2.8, 0.8); upsX.visible = false;
  return { ceilM, ceil, emM, emGlow, emX, upsM, upsBatt, upsX };
}

// ---------------------------------------------------------------- giant battery cut-away in the plaza (rises in the question scene)
// Upright cell: bottom = negative electrode (anode), middle = separator, top = positive electrode (cathode), electrolyte all round.
// Discharge: ions travel up through the separator inside; electrons cannot, so they leave the bottom terminal and run the wire loop up to the top one, through a bulb.
export function buildGiantBattery(city) {
  const g = new THREE.Group(); city.group.add(g);
  const B = { w: 4.4, d: 3.2, h: 9 };
  const shellM = new THREE.MeshStandardMaterial({ color: "#bfe9ff", transparent: true, opacity: 0.22, roughness: 0.1, depthWrite: false });
  const shell = box(B.w, B.h, B.d, shellM, 0, B.h / 2 + 0.6, 0, g); shell.castShadow = false;
  const edgeM = new THREE.LineBasicMaterial({ color: "#00C2FF", transparent: true, opacity: 0.9 });
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(B.w, B.h, B.d)), edgeM); edges.position.copy(shell.position); g.add(edges);
  box(B.w + 0.3, 0.6, B.d + 0.3, std("#0B1E3F"), 0, 0.3, 0, g); // base cap (−)
  box(B.w + 0.3, 0.5, B.d + 0.3, std("#E23B3B"), 0, B.h + 0.85, 0, g); // top cap (+)
  const topT = cyl(0.55, 0.6, std("#cbd5e1", { metalness: 0.7, roughness: 0.3 }), 18); topT.position.set(0, B.h + 1.4, 0); g.add(topT);
  const elyM = glowMat("#7dd3fc", 0.16);
  const ely = box(B.w - 0.3, B.h - 0.3, B.d - 0.3, elyM, 0, B.h / 2 + 0.6, 0, g); ely.castShadow = false;
  const anodeM = std("#374151", { emissive: new THREE.Color("#00C2FF"), emissiveIntensity: 0 });
  const cathM = std("#1d4ed8", { emissive: new THREE.Color("#00C2FF"), emissiveIntensity: 0 });
  const Y0 = 0.6;
  const anode = box(B.w - 0.6, 2.8, B.d - 0.6, anodeM, 0, Y0 + 0.4 + 1.4, 0, g);
  const cath = box(B.w - 0.6, 2.8, B.d - 0.6, cathM, 0, Y0 + B.h - 0.4 - 1.4, 0, g);
  const sep = box(B.w - 0.4, 0.14, B.d - 0.4, new THREE.MeshStandardMaterial({ color: "#f8fafc", transparent: true, opacity: 0.85 }), 0, Y0 + B.h / 2, 0, g);
  const plus = topSprite(BT.plus, 1.4, g); plus.position.set(-B.w / 2 + 0.7, Y0 + B.h - 0.9, B.d / 2 + 0.2);
  const minus = topSprite(BT.minus, 1.4, g); minus.position.set(-B.w / 2 + 0.7, Y0 + 2.2, B.d / 2 + 0.2);
  // ions (inside, rise from anode to cathode)
  const R = rng(4242);
  const ions = Array.from({ length: 26 }, (_, i) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), glowMat("#00C2FF", 1)); m.renderOrder = 5; g.add(m);
    const h = sprite(ET.glow, 0.9, m); h.material.depthWrite = false;
    return { m, x: (R() - 0.5) * (B.w - 1.2), z: (R() - 0.5) * (B.d - 1.2), ph: R(), sp: 0.8 + R() * 0.5 };
  });
  const bubbles = Array.from({ length: 18 }, () => { const m = sprite(BT.dust, 0.35, g); m.material.color.set("#e0f2fe"); m.visible = false; return { m, x: (R() - 0.5) * (B.w - 0.8), z: B.d / 2 - 0.25, ph: R() }; });
  // outer wire loop: bottom terminal (side) -> out right -> up -> bulb -> up -> over to the top terminal
  const RX = B.w / 2 + 2.6, ZW = 0.0;
  const P = [V(B.w / 2 + 0.15, Y0 + 1.0, ZW), V(RX, Y0 + 1.0, ZW), V(RX, Y0 + B.h / 2 - 0.9, ZW), V(RX, Y0 + B.h / 2 + 0.9, ZW), V(RX, B.h + 2.6, ZW), V(0, B.h + 2.6, ZW), V(0, B.h + 1.7, ZW)];
  const wireM = std("#f59e0b", { metalness: 0.6, roughness: 0.35 });
  const segs = []; let len = 0;
  for (let i = 0; i + 1 < P.length; i++) {
    const a = P[i], b = P[i + 1], L = a.distanceTo(b);
    if (i !== 2) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, L + 0.12, 8), wireM); c.position.copy(a.clone().lerp(b, 0.5)); c.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); c.castShadow = true; g.add(c); }
    segs.push({ a, b, L, l0: len }); len += L;
  }
  const wireAt = (u) => { const d = (((u % 1) + 1) % 1) * len; for (const s of segs) if (d <= s.l0 + s.L) return s.a.clone().lerp(s.b, (d - s.l0) / s.L); return P[P.length - 1].clone(); };
  const wire = { segs, len, at: wireAt };
  // bulb on the right
  const bulbG = new THREE.Group(); bulbG.position.set(RX, Y0 + B.h / 2, ZW); g.add(bulbG);
  const bulbM = new THREE.MeshStandardMaterial({ color: "#fff7cc", transparent: true, opacity: 0.75, emissive: new THREE.Color("#ffd27a"), emissiveIntensity: 0 });
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.9, 20, 16), bulbM); bulbG.add(bulb);
  const bulbBase = cyl(0.45, 0.5, std("#94a3b8", { metalness: 0.6 }), 14); bulbBase.position.y = -1.0; bulbG.add(bulbBase);
  const bulbTop = cyl(0.45, 0.3, std("#94a3b8", { metalness: 0.6 }), 14); bulbTop.position.y = 0.95; bulbG.add(bulbTop);
  const bulbGlow = sprite(ET.warm, 7, bulbG); bulbGlow.visible = false;
  // electrons on the wire
  const electrons = Array.from({ length: 16 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), glowMat("#FFD23F", 1)); m.visible = false; g.add(m); const h = sprite(ET.warm, 0.8, m); return { m, u0: i / 16 }; });
  // "electricity?" idea inside, crossed out
  const elek = topSprite(BT.bolt, 3.4, g); elek.position.set(0, Y0 + B.h / 2, 0); elek.visible = false;
  const elekX = topSprite(ET.x, 1.8, g); elekX.position.set(1.0, Y0 + B.h / 2 - 1.0, 0.5); elekX.visible = false;
  const outline = sprite(ET.glow, 16, g); outline.position.set(0, Y0 + B.h / 2, 0); outline.material.color.set("#FF8A00"); outline.visible = false;
  const what = topSprite(TEX.what, 5, g); what.position.set(0, B.h + 5.5, 0); what.visible = false;
  return { group: g, B, Y0, shellM, edgeM, elyM, anodeM, cathM, anode, cath, sep, ions, bubbles, wire, bulbM, bulbGlow, electrons, elek, elekX, outline, what, plus, minus,
    C: V(0, Y0 + B.h / 2, 0), RX };
}
