// Isometric 3D world for "Apa Jadi Kalau Semua Bateri dalam Dunia ni Hilang?" (#11, built on the #08 steady template).
// STEADY pacing: one script line = one scene = one place, one main action, one smooth camera move.
// Pure function of timeline time: draw(t) runs on every hf-seek with absolute seconds.
import * as THREE from "../vendor/three.module.js";
import * as K from "./kit.js";
import { buildCity, buildPhoneDesk, buildRoad, buildWard, ET } from "./elec.js";
import { BT, addCityBatteries, addLaptop, addPhoneBits, addRoadBits, buildRoom, addWardBits, buildGiantBattery } from "./batt.js";

const T = window.YA_T, S = T.scenes;
const WD = (n, w) => { const x = T.words[n].find((v) => v[0].toLowerCase().startsWith(w.toLowerCase())); if (!x) throw new Error("word " + n + " " + w); return x[1]; };
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const ease = (x) => { x = clamp01(x); return x * x * (3 - 2 * x); };
const lerp = (a, b, k) => a + (b - a) * k;
const span = (t, a, b) => ease((t - a) / (b - a));
const V = (x, y, z) => new THREE.Vector3(x, y, z);

const W = 1080, H = 1920;
const canvas = document.getElementById("iso-canvas");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;

const scene = new THREE.Scene();
scene.background = new THREE.Color("#cfe8f7");
const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, -500, 1500);
const hemi = new THREE.HemisphereLight("#e3f1ff", "#7a6a5a", 1.15); scene.add(hemi);
const sun = new THREE.DirectionalLight("#ffe0b0", 2.5); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.02;
scene.add(sun); scene.add(sun.target);

// ---------------------------------------------------------------- worlds (far apart so no view sees another)
const CT = V(0, 0, 0), PD = V(300, 0, 0), RD = V(600, 0, 0), RM = V(900, 0, 0), WR = V(1200, 0, 0);
const city = buildCity(scene, CT), desk = buildPhoneDesk(scene, PD), road = buildRoad(scene, RD), room = buildRoom(scene, RM), ward = buildWard(scene, WR);
// the #08 plaza props are not part of this story: hide the opened phone + its table, beacon and "?"
city.ph.visible = false; city.beacon.visible = false; city.what.visible = false;
city.group.children.forEach((m) => { if (m.isMesh && m.geometry.type === "BoxGeometry" && Math.abs(m.position.y - 0.45) < 1e-3 && m.position.x === 0 && m.position.z === 0) m.visible = false; });
const cb = addCityBatteries(city), lap = addLaptop(desk), pb = addPhoneBits(desk), rb = addRoadBits(road), wb = addWardBits(ward), gb = buildGiantBattery(city);
const hero = road.hero;
hero.ecuMat.transparent = true; hero.ecuMat.opacity = 0.4; hero.ecuMat.color.set("#7f1d1d"); hero.ecuMat.emissive.set("#FF4D5E"); hero.ecuMat.depthWrite = false;
rb.term.forEach((m) => (m.visible = false));
hero.ecuGlow.material.map = ET.red;

// list icons for "phone, laptop, ... kereta" (line 02) with a red cross each
const R0 = V(1, 0, -1).normalize();
const listIcons = [ET.icg.phone, BT.laptopG, ET.icg.car].map((tex, i) => {
  const s = K.sprite(tex, 4.6, city.group); s.material.depthTest = false; s.renderOrder = 12; s.visible = false;
  const x = K.sprite(ET.x, 2, city.group); x.material.depthTest = false; x.renderOrder = 13; x.visible = false;
  return { s, x, i };
});

// ---------------------------------------------------------------- key times (one main action per scene)
const tk = {
  lesap: WD(2, "lesap"), phone2: WD(2, "phone") - 0.05, laptop2: WD(2, "laptop") - 0.05, kereta2: WD(2, "kereta") - 0.05,
  gelap3: WD(3, "gelap"), penuh: WD(3, "penuh"),
  wayar4: WD(4, "wayar"), dicucuk: WD(4, "dicucuk"), cabut: WD(4, "Cabut"), mati4: WD(4, "mati"),
  elektrik5: WD(5, "elektrik"), kaku: WD(5, "kaku"), minyak: WD(5, "minyak"), start: WD(5, "start"), bateri5: WD(5, "bateri"),
  remote: WD(6, "remote"), jam: WD(6, "jam"), dinding: WD(6, "dinding"), pengesan: WD(6, "pengesan"), asap: WD(6, "asap"), senyap: WD(6, "senyap"),
  terputus: WD(7, "terputus"), kecemasan: WD(7, "kecemasan"), backup: WD(7, "backup"), hospital7: WD(7, "hospital"), menyala: WD(7, "menyala"),
  apa: WD(8, "apa"), bergantung: WD(8, "bergantung"),
  elektrik9: WD(9, "elektrik"), sebenarnya: WD(9, "Sebenarnya"), bahan: WD(9, "bahan"), kimia: WD(9, "kimia"),
  disambung: WD(10, "disambung"), ion: WD(10, "ion"), bergerak10: WD(10, "bergerak"), tolak: WD(10, "tolak"), tulah: WD(10, "Tulah"),
  tenaga: WD(11, "tenaga"), botol: WD(11, "botol"), bergerak11: WD(11, "bergerak"),
};
const ISO = [1, 0.82, 1], TOP = [0.55, 2.4, 0.7], BAT = [0.55, 0.42, 1], HIGH = [1, 1.1, 1];
const GC = gb.C.clone(), GV = GC.clone().add(V(1.7, 0.9, 0));

const stopCurve = (t, a, dec = 0.8) => (t < a ? t : a + (dec / 2) * (1 - Math.pow(1 - clamp01((t - a) / dec), 2)));
const startCurve = (t, a) => { const u = Math.max(0, t - a); return u < 1 ? (u * u) / 2 : u - 0.5; };

const SHOTS = [
  { t0: 0, from: { p: V(0, 7, 0), h: 44 }, to: { p: V(0, 7, 0), h: 52 }, dir: ISO, bg: "#2a4677", night: 0.45 },
  { t0: S.lesap, from: { p: V(0, 7, 0), h: 52 }, to: { p: V(0, 6, 0), h: 60 }, dir: ISO, bg: "#2a4677", night: 0.45, shake: [tk.lesap, 0.5, 0.9] },
  { t0: S.phone, from: { p: PD.clone().add(V(0.6, 4.8, 0)), h: 22 }, to: { p: PD.clone().add(V(0.8, 4.8, 0)), h: 18.5 }, dir: [0.45, 0.45, 1], bg: (t) => (t < tk.gelap3 ? "#c9d8ea" : "#9aabc2"), night: (t) => lerp(0.1, 0.35, span(t, tk.gelap3, tk.gelap3 + 0.5)), shake: [tk.gelap3, 0.35, 0.5] },
  // same desk: one continuous dolly from the phone to the laptop
  { t0: S.laptop, from: { p: PD.clone().add(V(0.8, 4.8, 0)), h: 18.5 }, to: { p: PD.clone().add(V(-5.6, 2.6, 1.4)), h: 11 }, dir: [0.45, 0.45, 1], bg: "#9aabc2", night: (t) => lerp(0.35, 0.5, span(t, tk.cabut + 0.3, tk.cabut + 0.8)), shake: [tk.cabut, 0.3, 0.45] },
  { t0: S.kereta, follow: (t) => { const k = span(t, tk.kaku + 0.4, tk.minyak + 0.5); return { p: RD.clone().add(V(lerp(-14.5, -4.9, k), lerp(1.6, 1.2, k), lerp(1.7, -1.7, k))), h: lerp(18, 11, k) - 1.0 * span(t, S.kereta, tk.kaku), d: V(0.3, 0.95, 1).normalize().lerp(V(0.3, 0.5, 1).normalize(), k) }; }, bg: "#bcd9ee", night: 0.2, shake: [tk.start, 0.25, 0.4] },
  { t0: S.rumah, from: { p: RM.clone().add(V(-3.0, 4.9, -3.4)), h: 21.5 }, to: { p: RM.clone().add(V(-2.3, 4.9, -3.2)), h: 19 }, dir: [1, 0.75, 1], bg: "#e8d9c2", night: (t) => lerp(0.15, 0.4, span(t, tk.senyap - 0.2, tk.senyap + 0.6)) },
  { t0: S.hospital, from: { p: WR.clone().add(V(0.6, 4.2, -4.2)), h: 19.5 }, to: { p: WR.clone().add(V(1.0, 4.4, -4.6)), h: 16 }, dir: [1, 0.75, 1.05], bg: (t) => (t < tk.terputus ? "#16284a" : "#081224"), night: (t) => (t < tk.terputus ? 0.4 : 0.86), shake: [tk.terputus, 0.3, 0.6] },
  { t0: S.soalan, from: { p: V(0, 0, 0), h: 70 }, to: { p: V(0, 2, 0), h: 42 }, dir: TOP, bg: "#050b1c", night: 0.9 },
  // continuous: zoom from the dark city straight into the giant battery
  { t0: S.dalam, from: { p: V(0, 2, 0), h: 42, dir: TOP }, to: { p: GC.clone(), h: 14, dir: BAT }, zoom: 2.3, drift: 0.94, bg: "#050b1c", night: (t) => lerp(0.9, 0.55, span(t, S.dalam, S.dalam + 2.5)) },
  { t0: S.ion, from: { p: GC.clone(), h: 13.2 }, to: { p: GV.clone(), h: 17 }, dir: BAT, bg: "#050b1c", night: 0.55 },
  // continuous: long pull-out from the battery back to the relit city
  { t0: S.botol, from: { p: GV.clone(), h: 17, dir: BAT }, to: { p: V(0, 3, 0), h: 70, dir: HIGH }, zoom: 3.6, drift: 0.97, bg: "#0d1a38", night: 0.85 },
  { t0: S.akhir, from: { p: V(0, 3, 0), h: 66 }, to: { p: V(0, 3, 0), h: 60 }, dir: HIGH, fy: 0.16, bg: "#0d1a38", night: 0.85 },
];
SHOTS.forEach((s, i) => (s.t1 = i + 1 < SHOTS.length ? SHOTS[i + 1].t0 : T.total));
function shotAt(t) { let s = SHOTS[0]; for (const x of SHOTS) if (t >= x.t0) s = x; return s; }
const val = (v, t) => (typeof v === "function" ? v(t) : v);

const camDir = new THREE.Vector3();
function shakeVec(sh, t, h) {
  if (!sh) return V(0, 0, 0);
  const [ts, amp, dur] = sh, e = t - ts;
  if (e <= 0 || e >= dur) return V(0, 0, 0);
  const a = amp * Math.exp(-e * 4) * h * 0.02; return V(Math.sin(e * 61) * a, Math.sin(e * 47 + 1) * a, Math.cos(e * 53) * a);
}
function frame(s, t) {
  const u = clamp01((t - s.t0) / Math.max(0.01, s.t1 - s.t0));
  let target, h;
  if (s.zoom) {
    const k = ease((t - s.t0) / s.zoom), kd = clamp01((t - s.t0 - s.zoom) / Math.max(0.1, s.t1 - s.t0 - s.zoom));
    h = s.from.h * Math.pow(s.to.h / s.from.h, k) * lerp(1, s.drift, kd);
    target = s.from.p.clone().lerp(s.to.p, Math.pow(k, 0.6));
    camDir.copy(V(...s.from.dir).normalize().lerp(V(...s.to.dir).normalize(), k)).normalize();
  } else {
    const k = ease(u) * 0.6 + u * 0.4;
    if (s.follow) { const f = s.follow(t); target = f.p; h = f.h; camDir.copy(f.d).normalize(); }
    else {
    target = s.from.p.clone().lerp(s.to.p, k); h = lerp(s.from.h, s.to.h, k);
    if (s.from.dir) camDir.copy(V(...s.from.dir).normalize().lerp(V(...s.to.dir).normalize(), k)).normalize();
    else camDir.set(...s.dir).normalize();
  } }
  target.y -= (s.fy || 0) * h;
  target.add(shakeVec(s.shake, t, h));
  cam.position.copy(target).addScaledVector(camDir, 400); cam.up.set(0, 1, 0); cam.lookAt(target);
  const w = h * W / H; cam.left = -w / 2; cam.right = w / 2; cam.top = h / 2; cam.bottom = -h / 2; cam.updateProjectionMatrix();
  sun.position.copy(target).add(V(-35, 60, 30)); sun.target.position.copy(target);
  const sc = sun.shadow.camera, r = Math.max(h, w) * 0.85;
  sc.left = -r; sc.right = r; sc.top = r; sc.bottom = -r; sc.near = 1; sc.far = 260; sc.updateProjectionMatrix();
  scene.background.set(val(s.bg, t));
  const night = val(s.night, t) || 0; hemi.intensity = lerp(1.15, 0.35, night); sun.intensity = lerp(2.5, 0.35, night);
  return h;
}
const pop = (t, a, d = 0.3) => Math.max(0.001, K.backOut(clamp01((t - a) / d)));
const flick = (t, a, b) => t >= a && t < b && Math.floor(t * 14) % 3 !== 0;
const showPop = (spr, t, a, b, size, d = 0.3) => { spr.visible = t >= a && t < b; if (spr.visible) spr.scale.setScalar(size * pop(t, a, d)); };

// ---------------------------------------------------------------- city
// the grid stays on when batteries vanish; it only goes dark in the question scene (power cut at night), and relights at the end
function cityPower(t, d, r) {
  if (t < S.soalan) return 1;
  if (t < S.botol + 0.5) return 0;
  return t >= S.botol + 0.5 + d * 0.03 ? 1 : 0;
}
const carMove = (t) => (t < S.phone ? stopCurve(t, tk.lesap, 0.9) : t < S.botol ? 0 : startCurve(t, tk.bergerak11 - 0.2));
const wp = new THREE.Vector3();
function stateCity(t, h) {
  city.blds.forEach((b) => (b.mat.emissiveIntensity = cityPower(t, b.d, b.r) * 0.9));
  city.houses.forEach((b) => (b.mat.emissiveIntensity = cityPower(t, b.d, b.r) * 0.9));
  city.lamps.forEach((l) => { const on = cityPower(t, l.d, 0); l.hm.emissiveIntensity = on * 1.4; l.gl.visible = on > 0; });
  const m = carMove(t);
  city.cars.forEach((c) => {
    const s = c.s0 + c.v * m * c.dir, pos = ((s % 104) + 104) % 104 - 52;
    if (c.alongX) { c.group.position.set(pos, 0, c.lane); c.group.rotation.y = c.dir > 0 ? 0 : Math.PI; }
    else { c.group.position.set(c.lane, 0, pos); c.group.rotation.y = c.dir > 0 ? -Math.PI / 2 : Math.PI / 2; }
    const on = t < tk.lesap ? 1 : t >= S.botol ? cityPower(t, 20, 0.5) : 0; // EV lights die with the battery
    c.head.emissiveIntensity = on * 1.2; c.tail.emissiveIntensity = on * 0.8; c.beam.visible = on > 0;
  });
  // the title battery over the plaza, then it crumbles on "lesap"
  const heroOn = t < tk.lesap + 0.6;
  cb.hero.visible = heroOn;
  if (heroOn) {
    const dead = t >= tk.lesap - 0.05;
    cb.hero.material.map = dead ? BT.empty : t >= tk.lesap - 0.5 && Math.floor(t * 10) % 2 ? BT.low : BT.full;
    cb.hero.material.opacity = dead ? 1 - span(t, tk.lesap, tk.lesap + 0.6) : 1;
    cb.hero.scale.setScalar(14 * pop(t, 0.15, 0.5) * (1 + 0.05 * Math.sin(t * 5)) * (dead ? 1 + 0.25 * span(t, tk.lesap, tk.lesap + 0.6) : 1));
    cb.hero.position.y = 9 + Math.sin(t * 2) * 0.5;
  }
  // small batteries over everything: appear one by one, crumble together on "lesap", come back on "bergerak" (line 11)
  cb.items.forEach((it) => {
    const a = S.lesap + 0.25 + it.d * 0.035, die = tk.lesap + it.d * 0.006, back = tk.bergerak11 - 0.3 + it.d * 0.012;
    let vis = false, sc = 0, map = BT.full, op = 1;
    if (t >= a && t < die + 0.55 && t < S.phone) { vis = true; sc = pop(t, a, 0.35); if (t >= die) { map = BT.empty; op = 1 - span(t, die + 0.1, die + 0.55); sc *= 1 + 0.3 * span(t, die, die + 0.55); } }
    if (t >= back) { vis = true; sc = pop(t, back, 0.35); }
    it.m.visible = vis; it.m.material.map = map; it.m.material.opacity = op; it.m.scale.setScalar(it.s * sc * Math.min(1, h / 40));
  });
  cb.dust.forEach((p) => {
    const die = tk.lesap + p.it.d * 0.006 + 0.1 + p.dl, e = t - die;
    p.m.visible = t < S.phone && e > 0 && e < 1.3;
    if (!p.m.visible) return;
    p.it.m.getWorldPosition(wp);
    p.m.position.set(wp.x + p.vx * e, wp.y + p.vy * e - 3.5 * e * e, wp.z + p.vz * e);
    p.m.material.opacity = 1 - e / 1.3; p.m.scale.setScalar(0.9 * (1 - 0.4 * e) * Math.min(1, h / 40) * 1.4);
  });
  // "phone, laptop, ... kereta": dead device icons
  [tk.phone2, tk.laptop2, tk.kereta2].forEach((a, i) => {
    const ic = listIcons[i], o = (i - 1) * 8.2;
    showPop(ic.s, t, a, S.phone, 5.2, 0.35); showPop(ic.x, t, a + 0.18, S.phone, 2.2, 0.3);
    const p = R0.clone().multiplyScalar(o).add(V(0, 16 + Math.sin(t * 2 + i) * 0.3, 0));
    ic.s.position.copy(p); ic.x.position.copy(p).add(V(1.7, -1.6, 1.7));
  });
}

// ---------------------------------------------------------------- giant battery (question -> inside -> ions -> energy in a bottle)
function stateGiant(t) {
  const on = t >= S.soalan;
  gb.group.visible = on; if (!on) return;
  const rise = span(t, tk.apa - 0.25, tk.apa + 0.75);
  gb.group.position.y = lerp(-12, 0, rise) + (rise < 1 ? 0 : 0);
  gb.edgeM.color.set(t < S.dalam ? "#FF8A00" : "#00C2FF");
  gb.outline.visible = t >= tk.apa - 0.2 && t < S.dalam + 1.2;
  gb.outline.material.opacity = (0.55 + 0.25 * Math.sin(t * 5)) * (1 - span(t, S.dalam + 0.2, S.dalam + 1.2));
  gb.what.visible = t >= tk.apa && t < S.dalam + 1.0;
  gb.what.scale.setScalar(6 * pop(t, tk.apa, 0.35)); gb.what.material.opacity = 1 - span(t, S.dalam, S.dalam + 1.0);
  gb.what.position.y = gb.B.h + 5.5 + Math.sin(t * 3) * 0.3;
  // "simpan elektrik" -> bolt inside, crossed out on "Sebenarnya", gone by "kimia"
  showPop(gb.elek, t, tk.elektrik9 - 0.1, tk.kimia + 0.3, 3.4, 0.35);
  gb.elek.material.opacity = 1 - span(t, tk.bahan - 0.1, tk.kimia + 0.3);
  showPop(gb.elekX, t, tk.sebenarnya - 0.05, tk.kimia + 0.3, 1.9, 0.3);
  gb.elekX.material.opacity = 1 - span(t, tk.bahan - 0.1, tk.kimia + 0.3);
  // chemicals light up on "bahan kimia"
  const chem = span(t, tk.bahan - 0.1, tk.kimia + 0.2);
  const pulse = 0.5 + 0.5 * Math.sin(t * 4);
  gb.anodeM.emissiveIntensity = chem * (0.25 + 0.2 * pulse); gb.cathM.emissiveIntensity = chem * (0.25 + 0.2 * (1 - pulse));
  gb.elyM.opacity = 0.14 + 0.18 * chem;
  gb.bubbles.forEach((b, i) => {
    const vis = t >= tk.kimia - 0.2;
    b.m.visible = vis; if (!vis) return;
    const u = ((t - tk.kimia) * 0.25 + b.ph) % 1;
    b.m.position.set(b.x, gb.Y0 + 0.6 + u * (gb.B.h - 1.2), b.z); b.m.material.opacity = 0.6 * Math.sin(u * Math.PI) * span(t, tk.kimia - 0.2, tk.kimia + 0.5);
  });
  // ions: wait in the bottom layer, then travel up through the separator once connected
  const tI = tk.ion - 0.15, yA = gb.Y0 + 1.8, yC = gb.Y0 + gb.B.h - 1.8;
  gb.ions.forEach((p, i) => {
    const vis = t >= tk.kimia - 0.1;
    p.m.visible = vis; if (!vis) return;
    let y;
    if (t < tI) y = yA + (p.ph - 0.5) * 2.0 + Math.sin(t * 3 + i) * 0.08;
    else { const u = ((t - tI) * 0.32 * p.sp + p.ph) % 1; y = lerp(yA - 1.0, yC + 1.0, u); }
    p.m.position.set(p.x + Math.sin(t * 2 + i) * 0.06, y, p.z);
    p.m.scale.setScalar(pop(t, tk.kimia - 0.1 + (i % 6) * 0.05, 0.3) * (t >= tI && t < tI + 0.4 ? 1.3 : 1));
  });
  // electrons leave by the wire, the bulb lights on "Tulah elektrik"
  const tE = tk.tolak - 0.15;
  gb.electrons.forEach((e) => {
    const u = (t - tE) * 0.22 - e.u0; // they fill the wire one after another, from the bottom terminal
    e.m.visible = t >= tE && u >= 0;
    if (e.m.visible) e.m.position.copy(gb.wire.at(u));
  });
  const lit = t >= tk.tulah - 0.1;
  gb.bulbM.emissiveIntensity = lit ? 1.6 + 0.2 * Math.sin(t * 9) : 0;
  gb.bulbGlow.visible = lit; gb.bulbGlow.scale.setScalar(7 * pop(t, tk.tulah - 0.1, 0.35) * (1 + 0.05 * Math.sin(t * 7)));
}

// ---------------------------------------------------------------- desk: phone dies, laptop dies when unplugged
function stateDesk(t) {
  const off = t >= tk.gelap3 || flick(t, tk.gelap3 - 0.4, tk.gelap3);
  desk.scrMat.map = off ? ET.off : ET.home;
  desk.glow.visible = !off; desk.glow.material.opacity = 0.6;
  pb.ind.visible = t >= S.phone && t < tk.gelap3 + 0.5 && t < S.laptop;
  pb.ind.material.map = t >= tk.gelap3 - 0.45 ? BT.empty : BT.full;
  pb.ind.material.opacity = 1 - span(t, tk.gelap3, tk.gelap3 + 0.5);
  pb.ind.scale.setScalar(2.4 * pop(t, S.phone + 0.15, 0.35));
  showPop(pb.ghost, t, tk.penuh - 0.15, S.laptop + 0.6, 2.6, 0.35); showPop(pb.ghostX, t, tk.penuh + 0.15, S.laptop + 0.6, 1.2, 0.3);
  const taps = [S.phone + 0.5, tk.gelap3 + 0.45, tk.gelap3 + 0.95];
  let tp = -1; for (const a of taps) if (t >= a && t < a + 0.45) tp = (t - a) / 0.45;
  desk.tap.material.opacity = tp >= 0 ? 0.85 * (1 - tp) : 0; desk.tap.scale.setScalar(0.6 + Math.max(0, tp) * 0.9);
  desk.man.obj.rotation.z = tp >= 0 ? -0.08 * Math.sin(tp * Math.PI) : 0;
  desk.man.look(t < S.laptop ? (t > tk.gelap3 + 1.2 ? Math.sin(t * 4) * 0.5 : 0.4) : -0.6);
  desk.icons.forEach((ic) => { ic.s.visible = false; ic.x.visible = false; }); desk.what.visible = false;
  // laptop: alive on the wire, pulled on "Cabut"
  const pulled = span(t, tk.cabut - 0.05, tk.cabut + 0.3);
  lap.plug.position.copy(lap.plug0).add(V(-1.2 * pulled, 1.1 * pulled + 0.15 * Math.sin(pulled * Math.PI), 0.8 * pulled));
  const pp = lap.plug.position.clone().add(V(0.35, 0.15, 0)), a = lap.laptopPort, mid = a.clone().lerp(pp, 0.5), L = a.distanceTo(pp);
  lap.cable.position.copy(mid); lap.cable.scale.set(1, L, 1); lap.cable.quaternion.setFromUnitVectors(V(0, 1, 0), pp.clone().sub(a).normalize());
  const lOff = t >= tk.cabut + 0.3 || flick(t, tk.cabut + 0.05, tk.cabut + 0.3);
  lap.scrMat.map = lOff ? BT.black : BT.desktop; lap.glow.visible = !lOff;
  showPop(lap.plugIc, t, tk.dicucuk - 0.1, tk.cabut, 1.8, 0.3);
  showPop(lap.x, t, tk.mati4 - 0.1, S.kereta, 1.3, 0.3);
}

// ---------------------------------------------------------------- road: EV frozen, petrol car will not start (battery slot empty)
function stateRoad(t) {
  road.cars.forEach((c) => { c.group.position.set(c.x0, 0, c.lane); c.head.emissiveIntensity = 0; c.tail.emissiveIntensity = 0; c.beam.visible = false; });
  showPop(rb.evIc, t, tk.elektrik5 - 0.1, S.rumah, 2.9, 0.35); showPop(rb.evX, t, tk.kaku - 0.05, S.rumah, 1.3, 0.3);
  const cut = span(t, tk.minyak - 0.1, tk.minyak + 0.5);
  hero.bodyMat.opacity = lerp(1, 0.22, cut); hero.cabMat.opacity = lerp(1, 0.28, cut); hero.bodyMat.depthWrite = hero.cabMat.depthWrite = cut < 0.5;
  // key turn on "start": dim flicker, then nothing
  const tryOn = flick(t, tk.start - 0.1, tk.start + 0.35);
  hero.head.emissiveIntensity = tryOn ? 0.35 : 0;
  hero.ecu.visible = cut > 0.05;
  hero.ecuMat.emissiveIntensity = 0.25 + (t >= tk.start ? 0.45 * (Math.floor(t * 6) % 2) : 0);
  hero.ecuGlow.visible = cut > 0.3 && t >= tk.start; hero.ecuGlow.material.opacity = 0.35 + 0.35 * (Math.floor(t * 6) % 2);
  rb.battIc.material.map = BT.empty; showPop(rb.battIc, t, tk.bateri5 - 0.1, S.rumah, 1.6, 0.35);
  showPop(hero.ecuX, t, tk.start + 0.05, S.rumah, 1.0, 0.3);
}

// ---------------------------------------------------------------- living room: remote, clock, smoke detector go quiet
function stateRoom(t) {
  const tap = t >= tk.remote - 0.1 && t < tk.remote + 0.5 ? (t - tk.remote + 0.1) / 0.6 : -1;
  room.tap.material.opacity = tap >= 0 ? 0.9 * (1 - tap) : 0; room.tap.scale.setScalar(0.6 + Math.max(0, tap) * 1.2);
  showPop(room.remoteBatt, t, tk.remote + 0.1, S.hospital, 1.8, 0.35);
  room.man.look(t < tk.remote ? 0 : Math.sin(t * 3) * 0.4);
  // clock ticks every second, stops on "jam"
  const tc = Math.min(t, tk.jam + 0.15), sec = Math.floor(tc) + span(tc - Math.floor(tc), 0, 0.12);
  room.hSec.rotation.z = -sec * (Math.PI / 30) + 1.2; room.hMin.rotation.z = -tc * 0.01 - 1.9; room.hHour.rotation.z = -tc * 0.001 + 0.8;
  showPop(room.clkX, t, tk.dinding - 0.05, S.hospital, 1.2, 0.3);
  const ledOn = t < tk.pengesan && (t % 1.0) < 0.2;
  room.sdLed.emissiveIntensity = ledOn ? 1.6 : 0; room.sdGlow.visible = ledOn;
  showPop(room.sdX, t, tk.asap - 0.05, S.hospital, 1.2, 0.3);
}

// ---------------------------------------------------------------- hospital: grid off at night, no emergency light, no backup
function stateWard(t) {
  const grid = t < tk.terputus;
  wb.ceilM.emissiveIntensity = grid || flick(t, tk.terputus, tk.terputus + 0.3) ? 1.1 : 0;
  wb.ceil.forEach((s) => (s.visible = grid));
  ward.scrMat.map = grid ? ET.ecg : ET.black; ET.ecg.offset.x = t * 0.55;
  ward.monGlow.visible = grid; ward.ledMat.emissiveIntensity = grid ? 1 : 0;
  // emergency light tries on "kecemasan" and fails
  const tryE = flick(t, tk.kecemasan - 0.1, tk.kecemasan + 0.35);
  wb.emM.emissiveIntensity = tryE ? 0.5 : 0; wb.emGlow.visible = tryE; wb.emGlow.material.opacity = 0.4;
  showPop(wb.emX, t, tk.kecemasan + 0.35, S.soalan, 1.3, 0.3);
  // backup box: green while the grid is on, battery empty on "backup", crossed on "hospital"
  wb.upsM.emissive.set(grid ? "#22C55E" : "#FF4D5E"); wb.upsM.emissiveIntensity = grid ? 1 : t >= tk.backup && t < tk.menyala ? 0.6 * (Math.floor(t * 6) % 2) : 0.05;
  wb.upsBatt.material.map = BT.empty; showPop(wb.upsBatt, t, tk.backup - 0.1, S.soalan, 1.8, 0.35);
  showPop(wb.upsX, t, tk.hospital7, S.soalan, 1.3, 0.3);
  ward.doc.look(Math.sin(t * 1.4) * 0.45);
}

function draw(t) {
  document.getElementById("iso-wrap").style.opacity = "1";
  const h = frame(shotAt(t), t);
  stateCity(t, h); stateGiant(t); stateDesk(t); stateRoad(t); stateRoom(t); stateWard(t);
  renderer.render(scene, cam);
}
window.YA_ISO = { draw };
window.addEventListener("hf-seek", (e) => draw(e.detail.time));
window.__hf = window.__hf || {}; window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady.iso = renderer.compileAsync ? renderer.compileAsync(scene, cam).catch(() => {}) : Promise.resolve();
draw(0);
