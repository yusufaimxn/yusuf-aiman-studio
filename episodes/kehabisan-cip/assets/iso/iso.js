// Isometric 3D world for "Apa Jadi Kalau Dunia Kehabisan Cip?" (episode #09).
// Style Bible: one script line = one scene = one place, one main action, one smooth camera move.
// Pure function of timeline time: draw(t) runs on every hf-seek with absolute seconds.
import * as THREE from "../vendor/three.module.js";
import * as K from "./kit.js";
import { buildCity } from "./elec.js";
import { bigChip, buildFab, buildShop, buildCarYard, buildCardMachine, buildHouse, buildStore, buildProcess, buildMap } from "./chip.js";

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
const CT = V(0, 0, 0), FB = V(300, 0, 0), SH = V(600, 0, 0), CY = V(900, 0, 0), CM = V(1200, 0, 0), HS = V(1500, 0, 0), ST = V(1800, 0, 0), PR = V(2100, 0, 0), MP = V(2400, 0, 0);
const city = buildCity(scene, CT), fab = buildFab(scene, FB), shop = buildShop(scene, SH), yard = buildCarYard(scene, CY), cardM = buildCardMachine(scene, CM);
const house = buildHouse(scene, HS), store = buildStore(scene, ST), proc = buildProcess(scene, PR), map = buildMap(scene, MP);
city.beacon.visible = false; city.what.visible = false; city.icons.forEach((i) => (i.s.visible = false));
const big = bigChip(city.group, 1); const CHIP_AT = V(0, 13, 0);
const chipWhat = K.sprite(K.TEX.what, 6, city.group); chipWhat.material.depthTest = false; chipWhat.renderOrder = 10; chipWhat.visible = false;

// ---------------------------------------------------------------- key times
const tk = {
  cip1: WD(1, "Cip?"),
  berhenti: WD(2, "berhenti"), stok: WD(2, "stok"), habis: WD(2, "habis"),
  kosong: WD(3, "kosong"), takde: WD(3, "takde"), rosak: WD(3, "rosak"), ganti: WD(3, "ganti"),
  siap: WD(4, "siap"), cip4: WD(4, "cip"), sampai: WD(4, "sampai"),
  baru: WD(5, "baru"), dibuat: WD(5, "dibuat"), cip5: WD(5, "cip"),
  mesin: WD(6, "Mesin"), aircond: WD(6, "aircond"), game: WD(6, "game"), baiki: WD(6, "baiki"),
  naik: WD(7, "naik"), orang: WD(7, "orang"), berebut: WD(7, "berebut"),
  kenapa: WD(8, "kenapa"),
  pasir: WD(9, "pasir"), ditapis: WD(9, "ditapis"), silikon: WD(9, "silikon"), dipotong: WD(9, "dipotong"), nipis: WD(9, "nipis"),
  cahaya: WD(10, "cahaya"), ukir: WD(10, "ukir"), kecil: WD(10, "kecil"), bersih: WD(10, "bersih"),
  beberapa: WD(11, "beberapa"), bina: WD(11, "bina"), bertahun: WD(11, "bertahun"),
};
const ISO = [1, 0.82, 1], HIGH = [1, 1.1, 1];
const PROC_X = (t) => (t < S.cahaya ? lerp(-14, -4, span(t, tk.pasir + 0.3, tk.ditapis + 0.4)) + lerp(0, 8.5, span(t, tk.dipotong - 0.3, tk.nipis)) : 4.5);

const SHOTS = [
  { t0: 0, from: { p: V(0, 8, 0), h: 44 }, to: { p: V(0, 8, 0), h: 54 }, dir: ISO, bg: "#2a4677", night: 0.5, shake: [tk.cip1, 0.5, 0.8] },
  { t0: S.kilang, from: { p: FB.clone().add(V(7, 2.5, 5.5)), h: 31 }, to: { p: FB.clone().add(V(8, 2.5, 6.5)), h: 25 }, dir: ISO, bg: "#cfe8f7", night: (t) => lerp(0.1, 0.35, span(t, tk.berhenti, tk.berhenti + 0.8)), shake: [tk.habis, 0.35, 0.6] },
  { t0: S.phone, from: { p: SH.clone().add(V(-3.5, 3.4, 0)), h: 17 }, to: { p: SH.clone().add(V(2.5, 3.4, 0.6)), h: 16 }, dir: [0.55, 0.6, 1], bg: "#dfe8f5", night: 0.15 },
  { t0: S.kereta, from: { p: CY.clone().add(V(0, 9, -1)), h: 36 }, to: { p: CY.clone().add(V(0, 3.5, 1)), h: 27 }, dir: ISO, bg: "#cfe8f7", night: 0.1, shake: [tk.sampai, 0.3, 0.5] },
  { t0: S.kad, from: { p: CM.clone().add(V(0.4, 2.2, 0)), h: 10.5 }, to: { p: CM.clone().add(V(0.8, 1.6, 0.1)), h: 7 }, dir: [0.5, 1.1, 1], bg: "#dbe7f3", night: 0.15, shake: [tk.dibuat, 0.25, 0.4] },
  { t0: S.rumah, from: { p: HS.clone().add(V(-5, 3.4, -2)), h: 17 }, to: { p: HS.clone().add(V(3.5, 3.4, -2)), h: 17 }, dir: [0.45, 0.6, 1], bg: "#fde7d1", night: 0.2 },
  { t0: S.harga, from: { p: ST.clone().add(V(0, 2, 3)), h: 17 }, to: { p: ST.clone().add(V(0, 2, 2)), h: 26 }, dir: ISO, bg: "#e0e7ff", night: 0.2 },
  { t0: S.soalan, from: { p: V(0, 9, 0), h: 52 }, to: { p: V(0, 11, 0), h: 38 }, dir: [0.6, 1.6, 0.8], bg: "#060d20", night: 0.9 },
  { t0: S.pasir, follow: (t) => ({ p: PR.clone().add(V(PROC_X(t), 1.8, 0.5)), h: lerp(12.5, 11.5, span(t, S.pasir, S.cahaya)), dir: [0.4, 0.75, 1] }), bg: "#eef2f7", night: 0.15 },
  { t0: S.cahaya, follow: (t) => { const k = span(t, S.cahaya, S.cahaya + 3.2); return { p: PR.clone().add(V(lerp(4.5, proc.CR.x, k), lerp(1.8, 1.2, k), lerp(0.5, 0, k))), h: 11.5 * Math.pow(6.2 / 11.5, k) * lerp(1, 0.93, span(t, S.cahaya + 3.2, S.dunia)), dir: [lerp(0.4, 0.45, k), lerp(0.75, 1.35, k), 1] }; }, bg: "#f5f1dc", night: 0.15 },
  { t0: S.dunia, from: { p: MP.clone().add(V(3, 0, 0)), h: 46 }, to: { p: MP.clone().add(V(3, 0, 0)), h: 55 }, dir: [0.6, 1.5, 1], bg: "#06102a", night: 0.55 },
  { t0: S.akhir, from: { p: V(0, 3, 0), h: 66 }, to: { p: V(0, 3, 0), h: 58 }, dir: HIGH, fy: 0.16, bg: "#0d1a38", night: 0.85 },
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
  if (s.follow) { const f = s.follow(t); target = f.p; h = f.h; camDir.set(...f.dir).normalize(); }
  else { const k = ease(u) * 0.6 + u * 0.4; target = s.from.p.clone().lerp(s.to.p, k); h = lerp(s.from.h, s.to.h, k); camDir.set(...s.dir).normalize(); }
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
const stopCurve = (t, a, dec = 0.8) => (t < a ? t : a + (dec / 2) * (1 - Math.pow(1 - clamp01((t - a) / dec), 2)));
const startCurve = (t, a) => { const u = Math.max(0, t - a); return u < 1 ? (u * u) / 2 : u - 0.5; };

// ---------------------------------------------------------------- city: lit at dusk (title), dark (question), lit with chip dots (ending)
function stateCity(t) {
  const on = t < S.soalan ? 1 : t >= S.akhir ? 1 : 0;
  city.blds.forEach((b) => (b.mat.emissiveIntensity = on * 0.9));
  city.houses.forEach((b) => (b.mat.emissiveIntensity = on * 0.9));
  city.lamps.forEach((l) => { l.hm.emissiveIntensity = on * 1.4; l.gl.visible = on > 0; });
  const m = t < S.soalan ? t : t >= S.akhir ? startCurve(t, S.akhir) + 40 : 40;
  city.cars.forEach((c) => {
    const s = c.s0 + c.v * m * c.dir, pos = ((s % 104) + 104) % 104 - 52;
    if (c.alongX) { c.group.position.set(pos, 0, c.lane); c.group.rotation.y = c.dir > 0 ? 0 : Math.PI; }
    else { c.group.position.set(c.lane, 0, pos); c.group.rotation.y = c.dir > 0 ? -Math.PI / 2 : Math.PI / 2; }
    c.head.emissiveIntensity = on * 1.2; c.tail.emissiveIntensity = on * 0.8; c.beam.visible = on > 0;
  });
  city.liftMat.emissiveIntensity = on;
  city.chipMat.emissiveIntensity = t >= S.akhir ? 0.6 : 0; city.chipGlow.visible = t >= S.akhir; city.chipRing.visible = false;
  city.spkRing.material.opacity = 0; city.traceGlowM.opacity = 0;
  city.traces.forEach((tr) => tr.pulses.forEach((p) => (p.visible = false)));
  city.dots.forEach((d) => { const a = S.akhir + 0.3 + d.d * 0.02; d.m.visible = t >= a; d.m.scale.setScalar(d.s * pop(t, a, 0.35) * (1 + 0.15 * Math.sin(t * 4 + d.d))); });

  // the big chip: floats, flickers, shatters on "Cip?" ... reassembles for the question
  const inTitle = t < S.kilang, inQ = t >= S.soalan && t < S.pasir;
  const broken = inTitle && t >= tk.cip1 + 0.25;
  const re0 = S.soalan + 0.15, re1 = S.soalan + 1.2;
  const whole = (inTitle && !broken) || (inQ && t >= re1);
  big.g.visible = whole; big.g.position.copy(CHIP_AT).add(V(0, Math.sin(t * 1.5) * 0.4, 0)); big.g.rotation.y = t * 0.35;
  big.glow.visible = whole && !(inTitle && flick(t, tk.cip1 - 0.3, tk.cip1 + 0.25));
  big.glow.material.opacity = inQ ? 0.6 + 0.3 * Math.sin(t * 5) : 0.9;
  big.shards.forEach((s) => {
    let k = -1;
    if (inTitle && broken) k = (t - tk.cip1 - 0.25) / 1.6;
    if (inQ && t >= re0 && t < re1) k = 1 - (t - re0) / (re1 - re0);
    s.m.visible = k > 0 && k < 1;
    if (!s.m.visible) return;
    s.m.position.copy(CHIP_AT).addScaledVector(s.v, k * 1.4).add(V(0, -6 * k * k, 0));
    s.m.rotation.set(s.spin.x * k, s.spin.y * k, s.spin.z * k);
  });
  chipWhat.visible = inQ && t >= tk.kenapa - 0.1; chipWhat.position.set(0, 21, 0); chipWhat.scale.setScalar(6 * pop(t, tk.kenapa - 0.1, 0.35));
}

function stateFab(t) {
  const m = stopCurve(Math.max(t, S.kilang), tk.berhenti, 0.7);
  fab.items.forEach((b, i) => { const x = 3 + ((i * 1.5 + m * 2) % 13.5); b.position.set(x, 1.6, 3.5); b.visible = x < 15.8; });
  fab.winMat.emissiveIntensity = t < tk.berhenti ? 0.9 : flick(t, tk.berhenti, tk.berhenti + 0.4) ? 0.6 : 0.05;
  const N = fab.stock.length, a = tk.stok - 0.2;
  fab.stock.forEach((b, i) => { const at = a + (i / N) * (tk.habis - a); b.visible = t < at + 0.12; b.scale.setScalar(t < at ? 1 : Math.max(0.001, 1 - (t - at) / 0.12)); });
  fab.x.visible = t >= tk.habis && t < S.phone; fab.x.scale.setScalar(3 * pop(t, tk.habis, 0.3));
}

function stateShop(t) {
  shop.phones.forEach((p) => { const at = tk.kosong - 0.9 + p.k * 0.13; p.p.visible = t < at + 0.15; p.p.scale.setScalar(t < at ? 1 : Math.max(0.001, 1 - (t - at) / 0.15)); });
  shop.out.visible = t >= tk.takde - 0.15; const d = clamp01((t - tk.takde + 0.15) / 0.35); shop.out.position.y = 4.9 + (1 - K.backOut(d)) * 2.5;
  const lift = span(t, tk.rosak - 0.2, tk.rosak + 0.3);
  shop.cracked.position.set(3, lerp(2.0, 4.6, lift), 3.1); shop.cracked.scale.setScalar(lerp(0.8, 2.0, lift));
  shop.cust.look(Math.sin(t * 2) * 0.2); shop.seller.look(t > tk.rosak ? Math.sin(t * 4) * 0.5 : 0.3);
  shop.spanner.visible = t >= tk.ganti - 0.05; shop.spanner.position.set(4.7, 5.6, 3.1); shop.spanner.scale.setScalar(1.8 * pop(t, tk.ganti - 0.05, 0.3));
}

function stateYard(t) {
  const lit = t >= tk.siap - 0.1 && t < tk.cip4;
  yard.cars.forEach((c) => {
    c.c.head.emissiveIntensity = lit ? 1.2 : 0; c.c.tail.emissiveIntensity = lit ? 0.8 : 0; c.c.beam.visible = false;
    const a = tk.cip4 - 0.1 + c.d * 0.025;
    c.s.visible = t >= a; c.s.scale.setScalar(1.5 * pop(t, a, 0.3)); c.s.material.opacity = 0.65 + 0.35 * Math.abs(Math.sin(t * 5 + c.d));
  });
  yard.big.visible = t >= tk.sampai - 0.1; yard.big.scale.setScalar(pop(t, tk.sampai - 0.1, 0.35)); yard.big.rotation.y = Math.sin(t * 1.2) * 0.3;
}

function stateCard(t) {
  const out = span(t, tk.baru - 0.4, tk.dibuat - 0.1), jam = t >= tk.dibuat;
  cardM.fresh.visible = t >= tk.baru - 0.4;
  cardM.fresh.position.set(lerp(-1.0, 1.35, out) + (jam && t < tk.dibuat + 0.4 ? Math.sin(t * 60) * 0.03 : 0), 1.42, 0);
  cardM.ledMat.emissive.set(jam ? "#FF4D5E" : "#22C55E"); cardM.ledMat.emissiveIntensity = jam ? 0.5 + 0.7 * (Math.floor(t * 6) % 2) : 1.2;
  cardM.scr.material.emissive.set(jam ? "#FF4D5E" : "#00C2FF");
  cardM.ring.visible = t >= tk.cip5 - 0.15; cardM.ring.position.set(0.68, 1.6, 0); cardM.ring.scale.setScalar(0.9 * pop(t, tk.cip5 - 0.15, 0.3) * (1 + 0.08 * Math.sin(t * 8)));
  cardM.x.visible = t >= tk.cip5 + 0.35; cardM.x.position.set(1.25, 2.0, -0.3); cardM.x.scale.setScalar(0.8 * pop(t, tk.cip5 + 0.35, 0.3));
}

function stateHouse(t) {
  const wmOn = t < tk.mesin + 0.1, acOn = t < tk.aircond + 0.1, tvOn = t < tk.game + 0.1;
  house.drum.rotation.z = stopCurve(t, tk.mesin + 0.1, 0.6) * 8; house.wmLed.emissiveIntensity = wmOn ? 1 : 0;
  house.drum.material.emissiveIntensity = wmOn ? 0.4 : 0;
  house.flap.rotation.x = acOn ? 0.6 : 0; house.acLed.emissiveIntensity = acOn ? 1 : 0; house.breeze.visible = acOn; house.breeze.material.opacity = 0.35 + 0.15 * Math.sin(t * 6);
  house.tvMat.color.set(tvOn ? (Math.floor(t * 3) % 2 ? "#3b82f6" : "#22C55E") : flick(t, tk.game + 0.1, tk.game + 0.5) ? "#64748b" : "#0b0f17"); house.conLed.emissiveIntensity = tvOn ? 1.2 : 0;
  [tk.mesin, tk.aircond, tk.game].forEach((a, i) => { const b = house.bolts[i]; b.visible = t >= a && t < tk.baiki - 0.05; b.scale.setScalar(1.6 * pop(t, a, 0.3)); });
  house.spanners.forEach((s, i) => { const a = tk.baiki - 0.1 + i * 0.12; s.visible = t >= a; s.scale.setScalar(1.9 * pop(t, a, 0.3)); });
  house.kid.look(t > tk.game ? Math.sin(t * 3) * 0.6 : 0);
}

function stateStore(t) {
  store.tags.forEach((g) => { const a = tk.naik - 0.15 + g.k * 0.08, k = span(t, a, a + 0.5); g.s.position.y = 4.2 + k * 1.4; g.s.scale.setScalar(lerp(1.5, 2.3, k) * (k > 0 && k < 1 ? 1 + 0.15 * Math.sin(k * Math.PI) : 1)); });
  const k = span(t, tk.orang - 0.3, tk.berebut + 0.5);
  store.crowd.forEach((c, i) => {
    const r = lerp(c.r0, c.r1, k), j = k > 0.6 ? Math.sin(t * 9 + i) * 0.12 : 0;
    const x = Math.cos(c.a) * r + j, z = 6 + Math.sin(c.a) * r * 0.75;
    c.p.obj.position.set(x, k > 0 && k < 1 ? Math.abs(Math.sin(t * 14 + i)) * 0.12 : 0, z);
    c.p.obj.rotation.y = Math.atan2(-x, 6 - z);
  });
  store.last.rotation.y = t * 0.8; store.lastGlow.material.opacity = 0.6 + 0.3 * Math.sin(t * 6);
}

function stateProcess(t) {
  const P = proc;
  const g0 = tk.ditapis - 0.25;
  P.grains.forEach((gr) => {
    const k = clamp01((t - g0 - gr.d) / 1.1); gr.m.visible = k > 0 && k < 1;
    if (!gr.m.visible) return;
    const a = V(-14, 2.4, 0).add(gr.o), b = V(-4, 1.5, 0); gr.m.position.copy(a.lerp(b, k)); gr.m.position.y += Math.sin(k * Math.PI) * 3;
  });
  P.sand.scale.set(1, lerp(1, 0.55, span(t, g0, g0 + 1.6)), 1); P.sand.position.y = 1.4 * P.sand.scale.y;
  const grow = span(t, tk.ditapis, tk.silikon + 0.3), cut = clamp01((t - tk.dipotong) / 1.8);
  P.ingot.visible = grow > 0.01; P.ingot.scale.set(1, Math.max(0.02, grow * (1 - cut * 0.25)), 1); P.ingot.position.x = -4 - cut * 0.7;
  P.ingot.material.emissiveIntensity = t >= tk.silikon ? 0.5 * Math.exp(-(t - tk.silikon) * 2) : 0;
  P.ingotGlow.visible = t >= tk.silikon - 0.05 && t < tk.silikon + 1.2; P.ingotGlow.material.opacity = 1 - span(t, tk.silikon, tk.silikon + 1.2); P.ingotGlow.scale.setScalar(7 * pop(t, tk.silikon - 0.05, 0.3));
  const sawOn = t >= tk.dipotong - 0.2 && t < tk.nipis + 0.2;
  P.saw.visible = P.sawGlow.visible = sawOn; P.saw.position.x = P.sawGlow.position.x = -1.1 - cut * 1.4; P.saw.material.opacity = 0.6 + 0.4 * Math.abs(Math.sin(t * 20));
  P.wafers.forEach((w, i) => {
    const a = tk.dipotong + i * 0.28, k = span(t, a, a + 0.7);
    w.visible = t >= a;
    const from = V(-1.1 - cut * 1.4, 1.5, 0), to = V(4, 0.1 + i * 0.07, 0);
    w.position.copy(from.lerp(to, k)); w.position.y += Math.sin(k * Math.PI) * 1.2; w.rotation.set(0, 0, lerp(Math.PI / 2, 0, k));
    if (i === P.wafers.length - 1 && t >= tk.nipis - 0.1) { const u = span(t, tk.nipis - 0.1, tk.nipis + 0.6); w.position.set(4, lerp(0.1 + i * 0.07, 2.8, u), lerp(0, 0.6, u)); w.scale.setScalar(lerp(1, 1.4, u)); w.rotation.set(lerp(0, 1.15, u), t * 0.4, 0); }
  });
  // clean room: light carves a grid of tiny switches on the wafer
  const scanA = tk.ukir - 0.2, scanB = tk.kecil + 1.0, sk = clamp01((t - scanA) / (scanB - scanA));
  const beamOn = t >= tk.cahaya - 0.1;
  P.beam.visible = P.beamSpot.visible = beamOn && sk < 1; const row = Math.floor(sk * 11), rx = ((row % 2 ? 1 - (sk * 11 % 1) : sk * 11 % 1) - 0.5) * 2.0, rz = (row / 10 - 0.5) * 2.0;
  P.beam.position.set(P.CR.x + rx, 2.45, rz); P.beamSpot.position.set(P.CR.x + rx, 1.12, rz); P.beamSpot.scale.setScalar(1.0 + 0.2 * Math.sin(t * 30));
  P.cells.forEach((c) => { const order = (c.z + 1) / 2 * 0.98 + 0.01; c.m.visible = beamOn && sk >= order; });
  P.glints.forEach((s, i) => { const a = tk.bersih - 0.1 + i * 0.12, u = ((t - a) % 1.2) / 1.2; s.visible = t >= a && t < S.dunia; s.scale.setScalar(0.6 * Math.sin(u * Math.PI)); });
  P.workers.forEach((w, i) => w.look(Math.sin(t * 0.8 + i) * 0.4));
}

function stateMap(t) {
  map.fabs.forEach((f) => { const a = tk.beberapa - 0.2 + f.i * 0.25; f.f.scale.setScalar(pop(t, a, 0.35)); f.gl.visible = t >= a; f.gl.scale.setScalar(4.5 * (1 + 0.15 * Math.sin(t * 4 + f.i))); });
  const sa = tk.bina - 0.3; map.site.visible = t >= sa; map.site.scale.setScalar(1.7 * pop(t, sa, 0.35));
  map.scaffold.scale.y = lerp(0.15, 0.4, span(t, sa, T.total)); map.scaffold.position.y = 1.2 * map.scaffold.scale.y;
  map.jib.rotation.y = (t - sa) * 0.25;
  map.clock.visible = t >= tk.bertahun - 0.1; map.clock.scale.setScalar(2.2 * pop(t, tk.bertahun - 0.1, 0.35)); map.clock.material.rotation = -(t - tk.bertahun) * 0.8;
}

function draw(t) {
  document.getElementById("iso-wrap").style.opacity = "1";
  frame(shotAt(t), t);
  stateCity(t); stateFab(t); stateShop(t); stateYard(t); stateCard(t); stateHouse(t); stateStore(t); stateProcess(t); stateMap(t);
  renderer.render(scene, cam);
}
window.YA_ISO = { draw };
window.addEventListener("hf-seek", (e) => draw(e.detail.time));
window.__hf = window.__hf || {}; window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady.iso = renderer.compileAsync ? renderer.compileAsync(scene, cam).catch(() => {}) : Promise.resolve();
draw(0);
