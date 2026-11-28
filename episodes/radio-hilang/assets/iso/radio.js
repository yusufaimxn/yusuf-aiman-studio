// Radio-wave world pieces for "Apa Jadi Kalau Gelombang Radio Hilang dari Dunia?" (generic, no real brands or logos).
// Radio waves are drawn as glowing cyan ripples; "hilang" = ripples fade with static.
import * as THREE from "../vendor/three.module.js";
import { std, box, canvasTex, rr, FONT, person, sprite, rng, TEX } from "./kit.js";
import { ET, car } from "./elec.js";

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const glowMat = (c, o = 1) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, toneMapped: false, depthWrite: false, blending: THREE.AdditiveBlending });
const cyl = (r, h, mat, seg = 16) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), mat); m.castShadow = true; m.receiveShadow = true; return m; };
const topSprite = (tex, s, parent) => { const m = sprite(tex, s, parent); m.material.depthTest = false; m.renderOrder = 10; return m; };

// ---------------------------------------------------------------- icons (generic shapes)
function icon(kind, bg) {
  return canvasTex(256, 256, (g) => {
    g.fillStyle = bg; rr(g, 10, 10, 236, 236, 52); g.fill();
    g.fillStyle = "#fff"; g.strokeStyle = "#fff"; g.lineWidth = 20; g.lineCap = "round"; g.lineJoin = "round";
    if (kind === "wifi") { for (const r of [40, 80, 120]) { g.beginPath(); g.arc(128, 200, r, -Math.PI * 0.78, -Math.PI * 0.22); g.stroke(); } g.beginPath(); g.arc(128, 196, 14, 0, 7); g.fill(); }
    if (kind === "signal") { for (let i = 0; i < 4; i++) { rr(g, 50 + i * 42, 180 - i * 34 - 30, 28, 30 + i * 34 + 14, 6); g.fill(); } }
    if (kind === "audio") { g.lineWidth = 22; g.beginPath(); g.arc(128, 140, 70, Math.PI, 0); g.stroke(); rr(g, 44, 132, 40, 74, 14); g.fill(); rr(g, 172, 132, 40, 74, 14); g.fill(); }
    if (kind === "pin") { g.beginPath(); g.arc(128, 104, 58, Math.PI * 0.85, Math.PI * 0.15); g.lineTo(128, 214); g.closePath(); g.fill(); g.fillStyle = bg; g.beginPath(); g.arc(128, 104, 24, 0, 7); g.fill(); }
    if (kind === "data") { g.beginPath(); g.moveTo(96, 200); g.lineTo(96, 70); g.moveTo(60, 106); g.lineTo(96, 66); g.lineTo(132, 106); g.stroke(); g.beginPath(); g.moveTo(164, 56); g.lineTo(164, 186); g.moveTo(128, 150); g.lineTo(164, 190); g.lineTo(200, 150); g.stroke(); }
    if (kind === "mail") { rr(g, 40, 70, 176, 120, 16); g.fill(); g.strokeStyle = bg; g.lineWidth = 14; g.beginPath(); g.moveTo(52, 84); g.lineTo(128, 140); g.lineTo(204, 84); g.stroke(); }
    if (kind === "voice") { rr(g, 40, 60, 176, 116, 34); g.fill(); g.beginPath(); g.moveTo(80, 170); g.lineTo(64, 214); g.lineTo(126, 172); g.fill(); g.fillStyle = bg; for (const x of [88, 128, 168]) { rr(g, x - 8, 100 - (x === 128 ? 14 : 0), 16, 40 + (x === 128 ? 28 : 0), 8); g.fill(); } }
  });
}
const KINDS = ["wifi", "signal", "audio", "pin", "data", "mail", "voice"];
export const RT = { ic: {}, icg: {} };
const COL = { wifi: "#0066DE", signal: "#FF8A00", audio: "#8B5CF6", pin: "#22C55E", data: "#0EA5E9", mail: "#0066DE", voice: "#22C55E" };
KINDS.forEach((k) => { RT.ic[k] = icon(k, COL[k]); RT.icg[k] = icon(k, "#6b7280"); });
// soft dot for the wave lanes + a wifi arc for the room
RT.dot = canvasTex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.35, "rgba(255,255,255,0.8)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
RT.arc = canvasTex(256, 256, (g) => { g.strokeStyle = "#00C2FF"; g.lineCap = "round"; g.lineWidth = 26; g.shadowColor = "#00C2FF"; g.shadowBlur = 18; g.beginPath(); g.arc(128, 190, 110, -Math.PI * 0.78, -Math.PI * 0.22); g.stroke(); });
RT.dash = canvasTex(128, 64, (g) => { g.fillStyle = "#FF8A8A"; rr(g, 8, 20, 112, 24, 12); g.fill(); });
// phone screens: signal bars n = 4..0
function screen(n, wifi = null) {
  return canvasTex(360, 740, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 740); gr.addColorStop(0, "#0066DE"); gr.addColorStop(1, "#00C2FF"); g.fillStyle = gr; rr(g, 0, 0, 360, 740, 36); g.fill();
    g.fillStyle = "#fff"; g.font = FONT(30, 700); g.fillText("9:41", 26, 46);
    for (let i = 0; i < 4; i++) { g.fillStyle = i < n ? "#fff" : "rgba(255,255,255,0.28)"; g.fillRect(250 + i * 18, 40 - i * 7, 12, 8 + i * 7); }
    if (n === 0) { g.strokeStyle = "#FF4D5E"; g.lineWidth = 7; g.lineCap = "round"; g.beginPath(); g.moveTo(244, 14); g.lineTo(320, 46); g.stroke(); }
    g.textAlign = "center"; g.font = FONT(96, 800); g.fillStyle = "#fff"; g.fillText("9:41", 180, 200);
    if (n === 0) { g.fillStyle = "rgba(11,30,63,0.55)"; rr(g, 40, 260, 280, 86, 24); g.fill(); g.fillStyle = "#fff"; g.font = FONT(40, 800); g.fillText("TIADA SERVIS", 180, 316); }
    if (wifi !== null) {
      g.fillStyle = "rgba(11,30,63,0.6)"; rr(g, 40, 380, 280, 260, 30); g.fill();
      g.strokeStyle = wifi ? "#fff" : "rgba(255,255,255,0.4)"; g.lineWidth = 18; g.lineCap = "round";
      for (const r of [40, 80, 115]) { g.beginPath(); g.arc(180, 590, r, -Math.PI * 0.78, -Math.PI * 0.22); g.stroke(); }
      if (!wifi) { g.strokeStyle = "#FF4D5E"; g.lineWidth = 16; g.beginPath(); g.moveTo(110, 440); g.lineTo(250, 600); g.moveTo(250, 440); g.lineTo(110, 600); g.stroke(); }
    }
  });
}
RT.scr = [0, 1, 2, 3, 4].map((n) => screen(n));
RT.scrWifi = screen(0, true); RT.scrNoWifi = screen(0, false);

// ---------------------------------------------------------------- wave emitter: N flat rings that expand and fade
export function emitter(parent, pos, { R = 10, n = 4, color = "#00C2FF", period = 1.6, thick = 0.07, flat = true, phase = 0 } = {}) {
  const g = new THREE.Group(); g.position.copy(pos); parent.add(g);
  if (!flat) { parent.updateMatrixWorld(true); const w = g.getWorldPosition(new THREE.Vector3()); g.lookAt(w.add(new THREE.Vector3(100, 82, 100))); }
  const rings = Array.from({ length: n }, () => {
    const m = new THREE.Mesh(new THREE.RingGeometry(1 - thick, 1, 72), glowMat(color, 0)); if (flat) m.rotation.x = -Math.PI / 2; m.renderOrder = 5; g.add(m); return m;
  });
  return {
    group: g,
    update(t, amp = 1, reach = 1) {
      rings.forEach((m, i) => {
        const u = (((t + phase) / period + i / n) % 1 + 1) % 1;
        m.visible = amp > 0.002 && u * R > 0.05;
        m.scale.setScalar(Math.max(0.01, u * R * reach));
        m.material.opacity = amp * Math.pow(1 - u, 1.3) * 0.95;
      });
    },
  };
}

// ---------------------------------------------------------------- telco tower (lattice look, panel antennas, red beacon)
export function tower(parent, x, z, h = 16) {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  const steel = std("#cbd5e1", { metalness: 0.4, roughness: 0.5 }), red = std("#E23B3B");
  box(2.6, 0.5, 2.6, std("#94a3b8"), 0, 0.25, 0, g);
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.16, h, 6), steel);
    leg.position.set(sx * 0.55, h / 2, sz * 0.55); leg.rotation.z = -sx * 0.035; leg.rotation.x = sz * 0.035; leg.castShadow = true; g.add(leg);
  }
  for (let y = 2; y < h; y += 2.2) { const band = box(1.25 - y * 0.02, 0.12, 1.25 - y * 0.02, (Math.round(y / 2.2) % 2 ? red : steel), 0, y, 0, g); band.castShadow = false; }
  for (let k = 0; k < 3; k++) {
    const a = (k / 3) * Math.PI * 2 + 0.6; const p = box(0.45, 1.8, 0.18, std("#f8fafc"), Math.cos(a) * 0.75, h - 1.6, Math.sin(a) * 0.75, g); p.rotation.y = -a + Math.PI / 2;
  }
  box(0.08, 2.2, 0.08, steel, 0, h + 1, 0, g);
  const bm = std("#7f1d1d", { emissive: new THREE.Color("#FF4D5E"), emissiveIntensity: 1.5 });
  const bea = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), bm); bea.position.y = h + 2.15; g.add(bea);
  return { group: g, top: V(x, h - 1.6, z), beacon: bm };
}

// ---------------------------------------------------------------- city at dusk: tower in the plaza sends waves to everything
export function buildRadioCity(scene, at) {
  const g = new THREE.Group(); g.position.copy(at); scene.add(g);
  const ground = box(110, 1, 110, std("#8fbf7a"), 0, -0.5, 0, g); ground.castShadow = false;
  const asphalt = std("#3b4252"), lineM = std("#f5f7fa");
  const ROADS = [-24, -8, 8, 24];
  for (const c of ROADS) { box(110, 0.06, 3.2, asphalt, 0, 0.03, c, g); box(3.2, 0.065, 110, asphalt, c, 0.033, 0, g); }
  for (const c of ROADS) for (let k = -52; k < 52; k += 3) { box(1.2, 0.08, 0.14, lineM, k, 0.07, c, g); box(0.14, 0.085, 1.2, lineM, c, 0.072, k, g); }
  box(12.4, 0.1, 12.4, std("#cbd5e1"), 0, 0.05, 0, g);
  const R = rng(1010), blds = [], houses = [], lamps = [], spots = [];
  const lit = (h, w) => { const m = std(["#e2e8f0", "#cbd5e1", "#bfdbfe", "#fde68a", "#e5e7eb"][Math.floor(R() * 5)], { emissive: new THREE.Color("#ffd27a"), emissiveMap: TEX.windows.clone(), emissiveIntensity: 0.9 }); m.emissiveMap.needsUpdate = true; m.emissiveMap.repeat.set(Math.max(1, Math.round(w / 1.6)), Math.max(1, Math.round(h / 3))); return m; };
  const add = (x, z, w, d, h) => { const mat = lit(h, w); box(w, h, d, mat, x, h / 2, z, g); box(w + 0.3, 0.3, d + 0.3, std("#94a3b8"), x, h + 0.15, z, g); blds.push({ mat, x, z, h, d: Math.hypot(x, z) }); spots.push(V(x, h + 0.4, z)); };
  const house = (x, z) => {
    const hg = new THREE.Group(); hg.position.set(x, 0, z); g.add(hg);
    const mat = std(["#fef3c7", "#e0f2fe", "#fce7f3", "#dcfce7"][Math.floor(R() * 4)], { emissive: new THREE.Color("#ffd27a"), emissiveMap: TEX.windows.clone(), emissiveIntensity: 0.9 }); mat.emissiveMap.needsUpdate = true;
    box(3, 2.2, 3, mat, 0, 1.1, 0, hg);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(2.4, 1.4, 4), std("#b45309")); roof.rotation.y = Math.PI / 4; roof.position.y = 2.9; roof.castShadow = true; hg.add(roof);
    houses.push({ mat, x, z, d: Math.hypot(x, z) }); spots.push(V(x, 2.4, z));
  };
  const CEN = [-40, -16, 0, 16, 40];
  for (const bx of CEN) for (const bz of CEN) {
    if (bx === 0 && bz === 0) continue;
    const low = bx >= 0 && bz >= 0 && bx + bz <= 32, outer = Math.abs(bx) === 40 || Math.abs(bz) === 40;
    if (low || (outer && (bx > 0 || bz > 0) && R() < 0.7)) { for (const [dx, dz] of [[-3.5, -3.5], [3.5, -3.5], [-3.5, 3.5], [3.5, 3.5]]) if (R() < 0.85) house(bx + dx, bz + dz); continue; }
    const n = 1 + Math.floor(R() * 3);
    for (let i = 0; i < n; i++) { const w = 4 + R() * 3, d = 4 + R() * 3, h = 6 + R() * (outer ? 10 : 18); add(bx + (n > 1 ? (i - (n - 1) / 2) * 6 : 0), bz + (R() - 0.5) * 3, w, d, h); }
  }
  const poleM = std("#475569");
  for (const c of [-8, 8]) for (let k = -46; k <= 46; k += 7) for (const [x, z] of [[k, c + 2.1], [c + 2.1, k + 3.5]]) {
    if (Math.abs(x) < 7 && Math.abs(z) < 7) continue;
    const p = cyl(0.09, 3.2, poleM, 6); p.position.set(x, 1.6, z); g.add(p);
    const hm = std("#fef3c7", { emissive: new THREE.Color("#ffd27a"), emissiveIntensity: 1.4 }); box(0.5, 0.2, 0.5, hm, x, 3.25, z, g);
    const gl = sprite(ET.warm, 3, g); gl.position.set(x, 3.1, z); lamps.push({ hm, gl });
  }
  const cars = [];
  for (let i = 0; i < 16; i++) {
    const c = car(500 + i); c.group.scale.setScalar(0.55); g.add(c.group);
    const alongX = i % 2 === 0, lane = (i % 4 < 2 ? 8 : -8) + (i % 3 === 0 ? 0.7 : -0.7);
    cars.push({ ...c, alongX, lane, s0: R() * 100, v: 3 + R() * 2, dir: R() < 0.5 ? 1 : -1 });
  }
  // the telco tower in the plaza + big waves; small "wireless" ripples on many roofs
  const tw = tower(g, 0, 0, 16);
  const big = emitter(g, tw.top, { R: 46, n: 5, period: 2.4, thick: 0.035 });
  const big2 = emitter(g, V(0, 5, 0), { R: 40, n: 4, period: 3.0, thick: 0.03, phase: 0.7 });
  const RS = rng(31);
  const small = spots.filter(() => RS() < 0.45).map((p, i) => emitter(g, p, { R: 3.2, n: 2, period: 1.1 + RS() * 0.6, thick: 0.14, phase: RS() * 2 }));
  // four floating wireless icons
  const icons = ["wifi", "signal", "audio", "pin"].map((k, i) => { const s = topSprite(RT.ic[k], 4.4, g); s.visible = false; return { s, k, i }; });
  const what = topSprite(ET.what, 6, g); what.visible = false; what.position.set(0, 21, 0);
  return { group: g, blds, houses, lamps, cars, tower: tw, big, big2, small, icons, what, TOP: V(at.x, tw.top.y, at.z) };
}

// ---------------------------------------------------------------- living room: router still on, Wi-Fi arcs break before the phone
export function buildRoom(scene, at) {
  const g = new THREE.Group(); g.position.copy(at); scene.add(g);
  box(22, 0.6, 18, std("#e7d3b5"), 0, -0.3, 0, g);
  box(22, 9, 0.5, std("#f6e7c8"), 0, 4.5, -9, g); box(0.5, 9, 18, std("#f2dcb4"), -11, 4.5, 0, g);
  box(8, 0.1, 6, std("#0066DE", { roughness: 1 }), 1, 0.06, 1, g); // rug
  // tv cabinet + tv (off) against the back wall, router on top of the cabinet
  box(7, 1.6, 1.6, std("#8b5e34"), -4, 0.8, -7.6, g);
  box(5.2, 3, 0.25, std("#111827"), -4, 4.0, -8.5, g);
  const R0 = V(-1.6, 1.6, -7.5);
  const rg = new THREE.Group(); rg.position.copy(R0); g.add(rg);
  box(1.8, 0.45, 1.1, std("#f8fafc"), 0, 0.23, 0, rg);
  for (const x of [-0.6, 0.6]) { const a = box(0.1, 1.4, 0.1, std("#1f2937"), x, 1.1, -0.4, rg); a.rotation.z = x * 0.35; }
  const leds = [0, 1, 2, 3].map((i) => { const m = std("#064e3b", { emissive: new THREE.Color("#22C55E"), emissiveIntensity: 1.6 }); box(0.16, 0.1, 0.05, m, -0.5 + i * 0.33, 0.28, 0.56, rg); return m; });
  const rGlow = sprite(ET.glow, 2.6, rg); rGlow.position.set(0, 0.6, 0.6); rGlow.material.color = new THREE.Color("#22C55E");
  // sofa + person with phone (front right)
  const S0 = V(4.5, 0, 3.2);
  const sofa = new THREE.Group(); sofa.position.copy(S0); sofa.rotation.y = -0.6; g.add(sofa);
  box(6, 1.1, 2.4, std("#475569"), 0, 0.55, 0, sofa); box(6, 1.8, 0.6, std("#475569"), 0, 1.5, 1.0, sofa); box(0.6, 1.5, 2.4, std("#475569"), -3, 1.0, 0, sofa); box(0.6, 1.5, 2.4, std("#475569"), 3, 1.0, 0, sofa);
  const man = person(55, true); man.obj.scale.setScalar(1.7); man.obj.position.set(3.2, 0, 6.2); man.obj.rotation.y = -2.4; g.add(man.obj);
  const P1 = V(3.0, 1.6, 6.6); // where the phone sits in the hands (approx)
  const ph = new THREE.Group(); ph.position.copy(P1).add(V(0.4, 1.8, 0.6)); g.add(ph);
  const phMat = new THREE.SpriteMaterial({ map: RT.scrWifi, transparent: true, depthTest: false }); const phS = new THREE.Sprite(phMat); phS.scale.set(1.6, 3.2, 1); phS.renderOrder = 11; ph.add(phS);
  const arcs = Array.from({ length: 5 }, () => { const s = topSprite(RT.arc, 2.2, g); s.visible = false; return s; });
  const x = topSprite(ET.x, 1.5, g); x.visible = false; x.position.copy(ph.position).add(V(1.6, 1.6, -1.0));
  // lamp + plant for scale
  const lampP = cyl(0.1, 5, std("#334155"), 8); lampP.position.set(-9, 2.5, -6); g.add(lampP);
  const shade = new THREE.Mesh(new THREE.ConeGeometry(1.1, 1.2, 14, 1, true), std("#fde68a", { emissive: new THREE.Color("#ffd27a"), emissiveIntensity: 0.8, side: THREE.DoubleSide })); shade.position.set(-9, 5.3, -6); g.add(shade);
  const pot = cyl(0.7, 1.2, std("#b45309"), 10); pot.position.set(9, 0.6, -7); g.add(pot);
  const plant = new THREE.Mesh(new THREE.IcosahedronGeometry(1.4, 0), std("#16a34a")); plant.position.set(9, 2.2, -7); plant.castShadow = true; g.add(plant);
  return { group: g, R: V(at.x + R0.x, at.y + R0.y + 1.0, at.z + R0.z), P: V(at.x, at.y, at.z).add(ph.position), leds, rGlow, arcs, x, phMat, man };
}

// ---------------------------------------------------------------- parking: key fob presses, nothing answers
export function buildParking(scene, at) {
  const g = new THREE.Group(); g.position.copy(at); scene.add(g);
  box(60, 1, 40, std("#9ca3af"), 0, -0.5, 0, g);
  box(60, 0.06, 30, std("#4b5563"), 0, 0.03, 0, g);
  for (let x = -24; x <= 24; x += 5) { box(0.18, 0.08, 6, std("#f5f7fa"), x, 0.07, -4, g); box(0.18, 0.08, 6, std("#f5f7fa"), x, 0.07, 6, g); }
  const R = rng(7);
  for (let x = -20; x < 22; x += 8) { const h = 6 + R() * 8; box(7, h, 5, std(["#e2e8f0", "#bfdbfe", "#fde68a"][Math.floor(R() * 3)]), x, h / 2, -14, g); }
  const cars = [];
  [-17.5, -12.5, -2.5, 2.5, 7.5, 17.5].forEach((x, i) => { const c = car(700 + i); c.group.position.set(x, 0, -4); c.group.rotation.y = Math.PI / 2; g.add(c.group); cars.push(c); });
  [-12.5, -7.5, 12.5].forEach((x, i) => { const c = car(720 + i); c.group.position.set(x, 0, 6); c.group.rotation.y = -Math.PI / 2; g.add(c.group); cars.push(c); });
  // hero car (blue) with amber indicators that never blink
  const hero = car(3); hero.group.position.set(-2.5, 0, 6); hero.group.rotation.y = -Math.PI / 2; g.add(hero.group);
  hero.bodyMat.color.set("#0066DE");
  const indM = std("#78350f", { emissive: new THREE.Color("#FF8A00"), emissiveIntensity: 0 });
  for (const [x, z] of [[1.72, 0.75], [1.72, -0.75], [-1.72, 0.75], [-1.72, -0.75]]) box(0.1, 0.16, 0.2, indM, x, 0.95, z, hero.group);
  hero.head.emissiveIntensity = 0; hero.tail.emissiveIntensity = 0; hero.beam.visible = false;
  cars.forEach((c) => { c.head.emissiveIntensity = 0; c.tail.emissiveIntensity = 0; c.beam.visible = false; });
  // driver with the key fob
  const man = person(33, false); man.obj.scale.setScalar(1.5); man.obj.position.set(3.4, 0, 10.5); man.obj.rotation.y = -2.3; g.add(man.obj);
  const F0 = V(3.9, 1.8, 11.3);
  const fob = new THREE.Group(); fob.position.copy(F0); fob.scale.setScalar(2.2); g.add(fob);
  box(0.32, 0.5, 0.14, std("#111827"), 0, 0, 0, fob);
  const fobLed = std("#450a0a", { emissive: new THREE.Color("#FF4D5E"), emissiveIntensity: 0 }); box(0.1, 0.08, 0.05, fobLed, 0, 0.15, 0.08, fob);
  const fobRings = emitter(g, F0, { R: 2.2, n: 3, period: 0.5, thick: 0.12, flat: false });
  const big = topSprite(ET.glow, 1, g); big.visible = false; big.position.copy(F0);
  const x = topSprite(ET.x, 1.8, g); x.visible = false; x.position.set(-2.5, 3.6, 6);
  const what = topSprite(ET.what, 1.6, g); what.visible = false; what.position.set(3.4, 4.4, 10.5);
  return { group: g, hero, indM, man, fob, fobLed, fobRings, x, what, F: V(at.x + F0.x, at.y + F0.y, at.z + F0.z), H: V(at.x - 2.5, at.y + 1, at.z + 6) };
}

// ---------------------------------------------------------------- sky: plane and control tower talking with voice bubbles
export function buildSky(scene, at) {
  const g = new THREE.Group(); g.position.copy(at); scene.add(g);
  box(120, 1, 60, std("#a7d08c"), 0, -0.5, 0, g);
  box(120, 0.08, 8, std("#4b5563"), 0, 0.05, 6, g);
  for (let x = -56; x < 56; x += 6) box(3, 0.1, 0.4, std("#f5f7fa"), x, 0.1, 6, g);
  // control tower (left)
  const T0 = V(-14, 0, -4);
  const tg = new THREE.Group(); tg.position.copy(T0); g.add(tg);
  box(6, 3, 6, std("#e2e8f0"), 0, 1.5, 0, tg);
  const shaft = cyl(1.4, 14, std("#f1f5f9"), 12); shaft.position.y = 9; tg.add(shaft);
  const cab = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 2.6, 2.6, 8), std("#0B1E3F", { emissive: new THREE.Color("#00C2FF"), emissiveIntensity: 0.7 })); cab.position.y = 17.3; cab.castShadow = true; tg.add(cab);
  const cabMat = cab.material;
  box(7.2, 0.5, 7.2, std("#cbd5e1"), 0, 18.9, 0, tg);
  const dish = new THREE.Group(); dish.position.y = 20; tg.add(dish);
  box(0.25, 1.2, 0.25, std("#64748b"), 0, 0.6, 0, dish); const bar = box(3.2, 0.6, 0.25, std("#f8fafc"), 0, 1.3, 0, dish);
  // terminal + a parked plane
  box(24, 5, 8, std("#e0f2fe"), 10, 2.5, -14, g); box(25, 0.5, 9, std("#0066DE"), 10, 5.25, -14, g);
  const mkPlane = (parent) => {
    const p = new THREE.Group(); parent.add(p);
    const fus = new THREE.Mesh(new THREE.CapsuleGeometry(0.9, 9, 4, 12), std("#f8fafc")); fus.rotation.z = Math.PI / 2; fus.castShadow = true; p.add(fus);
    box(3, 0.18, 11, std("#cbd5e1"), 0.6, -0.2, 0, p); box(1.2, 2.2, 0.2, std("#0066DE"), -4.6, 1.4, 0, p); box(1.4, 0.15, 4, std("#cbd5e1"), -4.6, 0.3, 0, p);
    box(0.9, 0.35, 1.5, std("#0B1E3F"), 4.6, 0.35, 0, p);
    return p;
  };
  const parked = mkPlane(g); parked.position.set(16, 1.6, -4); parked.rotation.y = 0.4;
  const plane = mkPlane(g);
  const bubbles = Array.from({ length: 4 }, (_, i) => { const s = topSprite(RT.ic.voice, 2.8, g); s.visible = false; return s; });
  const x = topSprite(ET.x, 2.6, g); x.visible = false;
  const scramble = emitter(g, V(T0.x, 20, T0.z), { R: 9, n: 3, period: 1.2, thick: 0.05, flat: false });
  return { group: g, plane, dish, cabMat, bubbles, x, scramble, T: V(at.x + T0.x, at.y + 17.5, at.z + T0.z), at };
}

// ---------------------------------------------------------------- night street: ambulance + fire engine, the walkie-talkie stays silent
export function buildStreet(scene, at) {
  const g = new THREE.Group(); g.position.copy(at); scene.add(g);
  box(80, 1, 40, std("#6b8f5f"), 0, -0.5, 0, g);
  box(80, 0.06, 9, std("#3b4252"), 0, 0.03, 0, g);
  box(80, 0.1, 2, std("#cbd5e1"), 0, 0.05, -5.5, g);
  for (let x = -38; x < 38; x += 4) box(1.8, 0.07, 0.18, std("#f5f7fa"), x, 0.07, 0, g);
  const R = rng(17);
  for (let x = -34; x < 36; x += 8) { const h = 5 + R() * 9; const m = std(["#e2e8f0", "#bfdbfe", "#fde68a"][Math.floor(R() * 3)], { emissive: new THREE.Color("#ffd27a"), emissiveMap: TEX.windows.clone(), emissiveIntensity: 0.8 }); m.emissiveMap.needsUpdate = true; m.emissiveMap.repeat.set(4, Math.round(h / 3)); box(7, h, 5, m, x, h / 2, -10, g); }
  const van = (x, color, stripe, len = 6) => {
    const v = new THREE.Group(); v.position.set(x, 0, 1.8); g.add(v);
    box(len, 2.6, 2.4, std(color), 0, 1.7, 0, v); box(1.6, 1.8, 2.3, std(color), len / 2 + 0.8, 1.3, 0, v);
    box(1.0, 0.9, 2.32, std("#1e293b"), len / 2 + 1.1, 1.8, 0, v);
    box(len, 0.35, 2.45, std(stripe), 0, 1.5, 0, v);
    for (const [wx, wz] of [[-len / 2 + 1, 1.2], [-len / 2 + 1, -1.2], [len / 2 + 0.6, 1.2], [len / 2 + 0.6, -1.2]]) { const w = cyl(0.5, 0.35, std("#111827"), 14); w.rotation.x = Math.PI / 2; w.position.set(wx, 0.5, wz); v.add(w); }
    const lr = std("#7f1d1d", { emissive: new THREE.Color("#FF4D5E"), emissiveIntensity: 2 }), lb = std("#1e3a8a", { emissive: new THREE.Color("#3b82f6"), emissiveIntensity: 2 });
    box(0.5, 0.3, 0.6, lr, len / 2 - 0.3, 3.15, 0.5, v); box(0.5, 0.3, 0.6, lb, len / 2 - 0.3, 3.15, -0.5, v);
    const gr = sprite(ET.red, 3, v); gr.position.set(len / 2 - 0.3, 3.4, 0.5); const gb = sprite(ET.glow, 3, v); gb.position.set(len / 2 - 0.3, 3.4, -0.5);
    return { v, lr, lb, gr, gb };
  };
  const amb = van(-6, "#f8fafc", "#E23B3B"), fire = van(6.5, "#E23B3B", "#f5f7fa", 7);
  box(7, 0.25, 0.25, std("#cbd5e1"), 6.5, 3.3, 1.2, g); // ladder rail
  box(7, 0.25, 0.25, std("#cbd5e1"), 6.5, 3.3, 2.4, g);
  // paramedic holding a giant walkie-talkie (stylised)
  const medic = person(21, false); medic.obj.scale.setScalar(1.6); medic.obj.position.set(-1, 0, 6); medic.obj.rotation.y = 0.5; g.add(medic.obj);
  box(0.7, 0.8, 0.64, std("#22C55E"), 0, 1.05, 0, medic.obj); // green vest
  const W0 = V(1.3, 0, 6.5);
  const wt = new THREE.Group(); wt.position.copy(W0); g.add(wt);
  box(1.4, 3.0, 0.8, std("#1f2937"), 0, 1.9, 0, wt);
  box(1.1, 0.9, 0.05, std("#0f172a", { emissive: new THREE.Color("#00C2FF"), emissiveIntensity: 0.15 }), 0, 2.6, 0.42, wt);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) box(0.24, 0.14, 0.06, std("#475569"), -0.35 + c * 0.35, 1.5 - r * 0.3, 0.42, wt);
  box(0.16, 2.0, 0.16, std("#111827"), 0.45, 4.3, 0, wt);
  const ledM = std("#450a0a", { emissive: new THREE.Color("#FF4D5E"), emissiveIntensity: 0 }); box(0.22, 0.22, 0.1, ledM, -0.45, 3.3, 0.42, wt);
  const tries = emitter(g, W0.clone().add(V(0.45, 5.3, 0)), { R: 3, n: 3, period: 0.7, thick: 0.1, flat: false });
  const x = topSprite(ET.x, 1.8, g); x.visible = false; x.position.copy(W0).add(V(-1.4, 5.2, 0.3));
  return { group: g, amb, fire, ledM, tries, x, W: V(at.x + W0.x, at.y + 2.5, at.z + W0.z) };
}

// ---------------------------------------------------------------- the wave lab: two antennas, the message, then four lanes
export function buildLab(scene, at) {
  const g = new THREE.Group(); g.position.copy(at); scene.add(g);
  const tile = box(40, 1, 22, std("#13294f"), 0, -0.5, 0, g); tile.receiveShadow = true;
  for (let x = -18; x <= 18; x += 3) box(0.06, 0.02, 22, glowMat("#00C2FF", 0.12), x, 0.01, 0, g);
  const mast = (x) => {
    const m = new THREE.Group(); m.position.set(x, 0, 0); g.add(m);
    box(2.2, 0.5, 2.2, std("#64748b"), 0, 0.25, 0, m);
    const p = cyl(0.18, 8, std("#cbd5e1", { metalness: 0.4 }), 8); p.position.y = 4.2; m.add(p);
    const tipM = std("#0B1E3F", { emissive: new THREE.Color("#00C2FF"), emissiveIntensity: 0.4 });
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.45, 14, 10), tipM); tip.position.y = 8.4; m.add(tip);
    for (const y of [6.4, 7.2]) { const bar = box(1.6, 0.1, 0.1, std("#cbd5e1"), 0, y, 0, m); bar.castShadow = false; }
    const gl = sprite(ET.glow, 3, m); gl.position.y = 8.4;
    return { m, tipM, gl };
  };
  const A = mast(-7), B = mast(7);
  // the travelling wave between them: dotted sine with a message riding on it
  const N = 90;
  const lane = (color, amp, k, y, z) => {
    const mat = new THREE.SpriteMaterial({ map: RT.dot, color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
    const dots = Array.from({ length: N }, () => { const s = new THREE.Sprite(mat); s.scale.setScalar(0.55); s.visible = false; g.add(s); return s; });
    return { mat, dots, amp, k, y, z };
  };
  const main = lane("#00C2FF", 0.9, 1.3, 8.4, 0);
  const LANES = [lane("#3b82f6", 0.7, 2.4, 11.5, -2), lane("#a78bfa", 0.6, 3.4, 9.0, 1.5), lane("#FF8A00", 0.8, 1.6, 6.5, 3.5), lane("#22C55E", 1.0, 0.9, 4.0, 5.5)];
  const laneIcons = ["wifi", "audio", "signal", "pin"].map((k, i) => { const s = topSprite(RT.ic[k], 2.4, g); s.visible = false; s.position.set(-10, LANES[i].y, LANES[i].z); return s; });
  const mail = topSprite(RT.ic.mail, 2.2, g); mail.visible = false;
  const ringsA = emitter(g, V(-7, 8.4, 0), { R: 5, n: 3, period: 1.0, thick: 0.08, flat: false });
  const eye = topSprite(eyeTex, 3, g); eye.visible = false; eye.position.set(0, 13.4, 0);
  return { group: g, A, B, main, LANES, laneIcons, mail, ringsA, eye, N, C: V(at.x, at.y, at.z) };
}
const eyeTex = canvasTex(256, 256, (g) => {
  g.fillStyle = "#0B1E3F"; g.beginPath(); g.arc(128, 128, 118, 0, 7); g.fill();
  g.strokeStyle = "#fff"; g.lineWidth = 14; g.beginPath(); g.moveTo(40, 128); g.quadraticCurveTo(128, 50, 216, 128); g.quadraticCurveTo(128, 206, 40, 128); g.stroke();
  g.fillStyle = "#fff"; g.beginPath(); g.arc(128, 128, 30, 0, 7); g.fill();
  g.strokeStyle = "#FF4D5E"; g.lineWidth = 18; g.lineCap = "round"; g.beginPath(); g.moveTo(58, 58); g.lineTo(198, 198); g.stroke();
});
export function laneUpdate(L, t, vis, speed, x0, x1, N, extra = 0) {
  L.dots.forEach((s, i) => {
    const u = i / (N - 1), x = x0 + (x1 - x0) * u * vis;
    s.visible = vis > 0.01 && u <= vis;
    s.position.set(x, L.y + Math.sin(L.k * x - t * speed) * L.amp * (1 + extra), L.z);
  });
}
