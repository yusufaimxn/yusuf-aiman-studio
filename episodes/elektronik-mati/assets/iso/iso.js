// Isometric 3D world for "Apa Jadi Kalau Semua Elektronik Dunia Berhenti Berfungsi?".
// STEADY pacing (user rule 2026-11-28): one script line = one scene = one place, one main action, one smooth camera move.
// Pure function of timeline time: draw(t) runs on every hf-seek with absolute seconds.
import * as THREE from "../vendor/three.module.js";
import * as K from "./kit.js";
import { buildCity, buildPhoneDesk, buildRoad, buildWater, buildWard, ET } from "./elec.js";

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
const CT = V(0, 0, 0), PD = V(300, 0, 0), RD = V(600, 0, 0), WT = V(900, 0, 0), WR = V(1200, 0, 0);
const city = buildCity(scene, CT), desk = buildPhoneDesk(scene, PD), road = buildRoad(scene, RD), wat = buildWater(scene, WT), ward = buildWard(scene, WR);

// ---------------------------------------------------------------- key times (one main action per scene)
const tk = {
  phone2: WD(2, "phone") - 0.05, kereta2: WD(2, "kereta") - 0.05, komputer2: WD(2, "komputer") - 0.05, mesin2: WD(2, "mesin") - 0.05, mati: WD(2, "mati"),
  gelap3: WD(3, "gelap"), call: WD(3, "call"), mesej: WD(3, "mesej"), hubungi: WD(3, "dihubungi"),
  berhenti4: WD(4, "berhenti"), enjin: WD(4, "enjin"), komputer4: WD(4, "komputer"),
  gelap5: WD(5, "gelap"), lampu: WD(5, "Lampu"), lif: WD(5, "lif"), padam: WD(5, "padam"),
  kering: WD(6, "kering"), pam: WD(6, "pam"),
  tak7: WD(7, "tak"),
  kecil: WD(8, "kecil"), hentikan: WD(8, "hentikan"),
  cip9: WD(9, "cip"), otak: WD(9, "otak"), kawal: WD(9, "kawal"), mengalir: WD(9, "mengalir"),
  berhenti10: WD(10, "berhenti"), arahan: WD(10, "arahan"), diam: WD(10, "diam"),
  bergerak: WD(11, "bergerak"), cipcip: WD(11, "cip-cip"),
};
const ISO = [1, 0.82, 1], TOP = [0.55, 2.4, 0.7], BOARD = [0.25, 1.9, 0.75], HIGH = [1, 1.1, 1];
const PH = city.PH;

// car kinematics: cruise, then brake to a stop over `dec` seconds (continuous speed)
const stopCurve = (t, a, dec = 0.8) => (t < a ? t : a + (dec / 2) * (1 - Math.pow(1 - clamp01((t - a) / dec), 2)));
const startCurve = (t, a) => { const u = Math.max(0, t - a); return u < 1 ? (u * u) / 2 : u - 0.5; };
const ROAD_V = 6, BRAKE_A = tk.berhenti4 - 1.3, BRAKE_D = 1.6;
const roadS = (t) => ROAD_V * (stopCurve(t, BRAKE_A, BRAKE_D) - S.kereta);
const WATER_A = S.air + 0.35, WATER_D = tk.kering - WATER_A;
const waterM = (t) => stopCurve(t, WATER_A, WATER_D);

const SHOTS = [
  { t0: 0, from: { p: V(0, 4, 0), h: 40 }, to: { p: V(0, 4, 0), h: 50 }, dir: ISO, bg: "#2a4677", night: 0.5 },
  { t0: S.serentak, from: { p: V(0, 5, 0), h: 58 }, to: { p: V(0, 5, 0), h: 46 }, dir: [1, 0.9, 0.85], bg: (t) => (t < tk.mati ? "#2a4677" : "#14223f"), night: (t) => lerp(0.5, 0.85, span(t, tk.mati, tk.mati + 1.2)), shake: [tk.mati, 0.5, 0.9] },
  { t0: S.phone, from: { p: PD.clone().add(V(0.6, 4.8, 0)), h: 22 }, to: { p: PD.clone().add(V(0.6, 4.8, 0)), h: 19 }, dir: [0.45, 0.45, 1], bg: (t) => (t < tk.gelap3 ? "#c9d8ea" : "#7d8ea6"), night: (t) => lerp(0.1, 0.55, span(t, tk.gelap3, tk.gelap3 + 0.5)), shake: [tk.gelap3, 0.35, 0.5] },
  { t0: S.kereta, follow: (t) => RD.clone().add(V(road.hero.x0 + roadS(t) - 0.6, 1.2, road.hero.lane)), h0: 16, h1: 11, dir: [0.3, 0.5, 1], bg: "#bcd9ee", night: 0.2, shake: [tk.berhenti4 + 0.2, 0.25, 0.4] },
  { t0: S.gelap, from: { p: V(0, 20, -13), h: 42 }, to: { p: V(0, 11, -13), h: 34 }, dir: ISO, bg: (t) => (t < tk.padam ? "#0d1a38" : "#070e22"), night: 0.85, shake: [tk.padam, 0.4, 0.7] },
  { t0: S.air, follow: (t) => WT.clone().add(V(lerp(16, -11.5, span(t, S.air + 0.5, tk.pam + 0.2)), 2.4, 1)), h0: 21, h1: 19, dir: [0.3, 0.55, 1], bg: "#cfe8f7", night: 0.15, shake: [tk.pam, 0.3, 0.5] },
  { t0: S.hospital, from: { p: WR.clone().add(V(1, 3.6, -2)), h: 17 }, to: { p: WR.clone().add(V(1.6, 4.2, -3)), h: 12.5 }, dir: [1, 0.75, 1.05], bg: "#0b1a2e", night: 0.78, shake: [tk.tak7, 0.3, 0.6] },
  { t0: S.soalan, from: { p: V(0, 0, 0), h: 74 }, to: { p: V(0, 0, 0), h: 50 }, dir: TOP, bg: "#050b1c", night: 0.9 },
  // continuous: zoom from the dark city into the one glowing dot = the phone's chip
  { t0: S.cip, from: { p: V(0, 0, 0), h: 50, dir: TOP }, to: { p: PH.clone(), h: 2.9, dir: BOARD }, zoom: 3.4, drift: 0.92, bg: "#050b1c", night: (t) => lerp(0.9, 0.55, span(t, S.cip, S.cip + 3)) },
  { t0: S.arahan, from: { p: PH.clone(), h: 2.67 }, to: { p: PH.clone(), h: 2.5 }, dir: BOARD, bg: "#050b1c", night: (t) => lerp(0.55, 0.75, span(t, tk.berhenti10, tk.berhenti10 + 1)), shake: [tk.diam, 0.35, 0.6] },
  // continuous: long pull-out from the chip back to the relit city
  { t0: S.nampak, from: { p: PH.clone(), h: 2.5, dir: BOARD }, to: { p: V(0, 3, 0), h: 72, dir: HIGH }, zoom: 4.2, drift: 0.97, bg: "#0d1a38", night: 0.85 },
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
    // exponential zoom over `zoom` seconds, then a gentle drift
    const k = ease((t - s.t0) / s.zoom), kd = clamp01((t - s.t0 - s.zoom) / Math.max(0.1, s.t1 - s.t0 - s.zoom));
    h = s.from.h * Math.pow(s.to.h / s.from.h, k) * lerp(1, s.drift, kd);
    const kp = Math.pow(k, 0.6);
    target = s.from.p.clone().lerp(s.to.p, kp);
    const d0 = V(...s.from.dir).normalize(), d1 = V(...s.to.dir).normalize();
    camDir.copy(d0.lerp(d1, k)).normalize();
  } else {
    const k = ease(u) * 0.6 + u * 0.4;
    if (s.follow) { target = s.follow(t); h = lerp(s.h0, s.h1, k); }
    else { target = s.from.p.clone().lerp(s.to.p, k); h = lerp(s.from.h, s.to.h, k); }
    camDir.set(...s.dir).normalize();
  }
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

// ---------------------------------------------------------------- city power at time t for an element at distance d from the centre
function cityPower(t, d, r) {
  if (t < S.phone) return t < tk.mati + d * 0.022 ? 1 : 0;
  if (t < S.soalan) return t < (r < 0.82 ? tk.gelap5 + d * 0.02 : tk.padam + r * 0.08) ? 1 : 0;
  if (t < S.nampak + 0.6) return 0;
  return t >= S.nampak + 0.6 + d * 0.03 ? 1 : 0;
}
function carMove(t) {
  if (t < S.phone) return stopCurve(t, tk.mati, 0.9);
  if (t < S.soalan) return stopCurve(t, tk.gelap5, 0.9);
  if (t < S.nampak) return 0;
  return startCurve(t, S.nampak + 0.8);
}
const lampOrder = city.lamps.slice().sort((a, b) => a.d - b.d);
lampOrder.forEach((l, i) => (l.o = i));

function stateCity(t, h) {
  city.blds.forEach((b) => { const p = cityPower(t, b.d, b.r); b.mat.emissiveIntensity = p * 0.9; });
  city.houses.forEach((b) => { const p = cityPower(t, b.d, b.r); b.mat.emissiveIntensity = p * 0.9; });
  const nL = lampOrder.length;
  city.lamps.forEach((l) => {
    let on = cityPower(t, l.d, 0);
    if (t >= S.gelap && t < S.soalan) on = t < tk.lampu + (l.o / nL) * 1.9 ? 1 : 0;
    l.hm.emissiveIntensity = on * 1.4; l.gl.visible = on > 0;
  });
  const m = carMove(t);
  city.cars.forEach((c) => {
    const s = c.s0 + c.v * m * c.dir, pos = ((s % 104) + 104) % 104 - 52;
    if (c.alongX) { c.group.position.set(pos, 0, c.lane); c.group.rotation.y = c.dir > 0 ? 0 : Math.PI; }
    else { c.group.position.set(c.lane, 0, pos); c.group.rotation.y = c.dir > 0 ? -Math.PI / 2 : Math.PI / 2; }
    const on = cityPower(t, Math.hypot(c.group.position.x, c.group.position.z), 0.5);
    c.head.emissiveIntensity = on * 1.2; c.tail.emissiveIntensity = on * 0.8; c.beam.visible = on > 0;
  });
  // lift: climbs, then sticks between floors on "lif"
  const inGelap = t >= S.gelap && t < S.soalan;
  const ly = inGelap ? 3 + (Math.min(t, tk.lif) - S.gelap) * 2.4 + (t > tk.lif ? Math.exp(-(t - tk.lif) * 9) * Math.sin((t - tk.lif) * 50) * 0.15 : 0) : 12;
  city.lift.position.y = ly; city.liftMat.emissiveIntensity = inGelap ? (t < tk.lif || flick(t, tk.lif, tk.lif + 0.4) ? 1 : 0) : cityPower(t, 16, 0.5);
  // power icons: phone, kereta, komputer, mesin -> grey on "mati"
  const R = V(1, 0, -1).normalize();
  city.icons.forEach((ic) => {
    const a = [tk.phone2, tk.kereta2, tk.komputer2, tk.mesin2][ic.i], o = (ic.i - 1.5) * 7.2;
    ic.s.visible = t >= a && t < S.phone;
    const dead = t >= tk.mati + ic.i * 0.08;
    ic.s.material.map = dead ? ET.icg[ic.k] : ET.ic[ic.k];
    ic.s.position.copy(R.clone().multiplyScalar(o)).add(V(0, 17 - (dead ? 1.5 * span(t, tk.mati, tk.mati + 0.6) : 0) + Math.sin(t * 2 + ic.i) * 0.3, 0));
    ic.s.scale.setScalar(4.6 * pop(t, a, 0.35) * (dead ? 0.85 : 1));
  });
  // the one small glowing thing in the dark city (soalan) -> it is the phone's chip
  const bOn = t >= tk.kecil - 0.1 && t < S.cip + 2.2;
  city.beacon.visible = bOn;
  city.beacon.scale.setScalar(4.5 * pop(t, tk.kecil - 0.1, 0.4) * (1 + 0.18 * Math.sin(t * 6)) * Math.min(1, h / 30));
  city.beacon.material.opacity = 1 - span(t, S.cip + 0.8, S.cip + 2.2);
  city.what.visible = t >= tk.hentikan - 0.05 && t < S.cip + 1.2;
  city.what.scale.setScalar(7 * pop(t, tk.hentikan - 0.05, 0.35) * Math.min(1, h / 45));
  city.what.material.opacity = 1 - span(t, S.cip + 0.2, S.cip + 1.2);
  city.what.position.y = 9 + Math.sin(t * 3) * 0.3;

  // chip board: alive in cip, dies on "berhenti" (arahan), alive again from nampak
  const alive = (t >= tk.cip9 - 0.2 && t < tk.berhenti10) || t >= S.nampak;
  const flow = (t >= tk.kawal - 0.1 && t < tk.berhenti10) || t >= S.nampak + 0.3;
  const dying = t >= tk.berhenti10 && t < S.nampak;
  const brain = t >= tk.otak - 0.1 && alive;
  city.chipMat.emissiveIntensity = alive ? 0.55 + (brain ? 0.35 * Math.abs(Math.sin(t * 4)) : 0) : flick(t, tk.berhenti10, tk.berhenti10 + 0.35) ? 0.5 : 0;
  city.chipGlow.visible = alive || flick(t, tk.berhenti10, tk.berhenti10 + 0.35);
  city.chipGlow.scale.setScalar(0.9 * (alive ? pop(t, tk.cip9 - 0.2, 0.4) : 1) * (1 + (brain ? 0.25 : 0.08) * Math.sin(t * 5)));
  const rp = ((t - tk.otak) * 0.9) % 1;
  city.chipRing.visible = brain && t < S.arahan + 0.0; city.chipRing.scale.setScalar(0.35 + rp * 0.9); city.chipRing.material.opacity = 1 - rp;
  city.traceGlowM.opacity = flow ? 0.55 * span(t, tk.kawal - 0.1, tk.kawal + 0.4) : dying ? 0.55 * (1 - span(t, tk.berhenti10, tk.berhenti10 + 0.6)) : 0;
  const tf = dying ? tk.berhenti10 : t; // pulses freeze where they are when the chip stops
  city.traces.forEach((tr, j) => tr.pulses.forEach((p, q) => {
    const vis = flow || (dying && t < tk.berhenti10 + 2.2);
    p.visible = vis; if (!vis) return;
    const u = ((tf - tk.kawal) * 0.75 + q / 3 + j * 0.13) % 1;
    p.position.copy(city.pointAt(tr, Math.max(0, u)));
    const op = dying ? 1 - span(t, tk.berhenti10 + 0.4, tk.berhenti10 + 2.2) : 1;
    p.material.opacity = op; p.children[0].material.opacity = op;
    p.material.color.set(dying ? "#FF8A8A" : "#e0faff");
  }));
  const lcdOn = (t >= tk.kawal + 0.5 && t < tk.berhenti10 + 0.15) || t >= S.nampak + 0.3 || (t < S.soalan && cityPower(t, 0, 0) > 0);
  city.lcdMat.map = lcdOn ? ET.lcdOn : ET.lcdOff;
  const sp = ((t * 1.6) % 1);
  city.spkRing.material.opacity = flow && t >= tk.kawal + 0.5 ? 0.9 * (1 - sp) : 0; city.spkRing.scale.setScalar(1 + sp * 0.8);
  // chip dots in every building, house and car (nampak)
  city.dots.forEach((d) => {
    const a = tk.cipcip - 0.25 + d.d * 0.018;
    d.m.visible = t >= a;
    d.m.scale.setScalar(d.s * pop(t, a, 0.35) * (1 + 0.15 * Math.sin(t * 4 + d.d)));
  });
}

function stateDesk(t) {
  const off = t >= tk.gelap3 || flick(t, tk.gelap3 - 0.4, tk.gelap3);
  desk.scrMat.map = off ? ET.off : ET.home;
  desk.glow.visible = !off; desk.glow.material.opacity = 0.6;
  const taps = [S.phone + 0.5, S.phone + 1.15, tk.gelap3 + 0.45, tk.call - 0.1, tk.mesej - 0.1, tk.hubungi - 0.5];
  let tp = -1; for (const a of taps) if (t >= a && t < a + 0.45) tp = (t - a) / 0.45;
  desk.tap.material.opacity = tp >= 0 ? 0.85 * (1 - tp) : 0; desk.tap.scale.setScalar(0.6 + Math.max(0, tp) * 0.9);
  desk.man.obj.rotation.z = tp >= 0 ? -0.08 * Math.sin(tp * Math.PI) : 0;
  desk.man.look(t > tk.hubungi ? Math.sin(t * 4) * 0.5 : 0.4);
  [tk.call, tk.mesej, tk.hubungi].forEach((a, i) => {
    const ic = desk.icons[i];
    ic.s.visible = t >= a - 0.05 && t < S.kereta; ic.s.scale.setScalar(2.4 * pop(t, a - 0.05, 0.3));
    ic.x.visible = t >= a + 0.2 && t < S.kereta; ic.x.scale.setScalar(1.1 * pop(t, a + 0.2, 0.3));
  });
  desk.what.visible = t >= tk.hubungi + 0.25 && t < S.kereta; desk.what.scale.setScalar(1.8 * pop(t, tk.hubungi + 0.25));
}

function stateRoad(t) {
  const s = roadS(Math.max(t, S.kereta)), stopped = t >= tk.berhenti4 + 0.25;
  road.cars.forEach((c, i) => {
    c.group.position.set(c.x0 + s, stopped ? Math.max(0, Math.exp(-(t - tk.berhenti4 - 0.25) * 8) * Math.sin((t - tk.berhenti4) * 40) * 0.05) : 0, c.lane);
    c.head.emissiveIntensity = stopped ? 0 : 1.2; c.tail.emissiveIntensity = stopped ? 0 : 0.8; c.beam.visible = !stopped;
  });
  const h = road.hero, cut = span(t, tk.enjin - 0.1, tk.enjin + 0.5);
  h.bodyMat.opacity = lerp(1, 0.2, cut); h.cabMat.opacity = lerp(1, 0.25, cut); h.bodyMat.depthWrite = h.cabMat.depthWrite = cut < 0.5;
  const dead = t >= tk.komputer4;
  h.ecuMat.emissive.set(t < tk.berhenti4 ? "#00C2FF" : "#FF4D5E");
  h.ecuMat.emissiveIntensity = t < tk.berhenti4 ? 0.8 : dead ? 0.05 : 0.2 + 0.5 * (Math.floor(t * 9) % 3 === 0 ? 1 : 0);
  h.ecuGlow.visible = cut > 0.3 && !dead; h.ecuGlow.material.map = ET.red; h.ecuGlow.material.opacity = 0.4 + 0.4 * (Math.floor(t * 9) % 3 === 0 ? 1 : 0);
  h.ecuX.visible = dead && t < S.gelap; h.ecuX.scale.setScalar(0.9 * pop(t, tk.komputer4, 0.3));
}

function stateWater(t) {
  const m = waterM(Math.max(t, S.air)), fs = 1 - clamp01((t - WATER_A) / WATER_D);
  wat.wheel.rotation.x = m * 5;
  const len = wat.PIPE.x1 - wat.PIPE.x0, drain = span(t, tk.kering - 0.3, tk.kering + 0.7);
  wat.flow.forEach((b, i) => { const x = wat.PIPE.x0 + ((i / wat.flow.length) * len + m * 6) % len; b.position.set(x, wat.PIPE.y, wat.PIPE.z); b.material.opacity = 0.95 * (1 - drain); b.visible = drain < 1; });
  wat.waterMat.opacity = 0.85 * (1 - drain); wat.water.visible = drain < 1;
  wat.panelMat.emissive.set(t < tk.kering ? "#22C55E" : "#FF4D5E");
  wat.panelMat.emissiveIntensity = t < tk.kering ? 1 : t < tk.pam ? 0.05 : 0.3 + 0.6 * (Math.floor(t * 6) % 2);
  wat.panelX.visible = t >= tk.pam && t < S.hospital; wat.panelX.scale.setScalar(1.6 * pop(t, tk.pam, 0.3));
  wat.houses.forEach((hs) => {
    const k = Math.max(0, fs);
    hs.stream.visible = k > 0.12; hs.stream.scale.set(0.3 + 0.7 * k, 1, 0.3 + 0.7 * k);
    hs.drops.forEach((d, j) => {
      const a = tk.kering - 0.5 + j * 0.45 + hs.i * 0.12, u = (t - a) / 0.5;
      d.visible = u > 0 && u < 1; d.position.set(1.0, 1.55 - u * 0.95, 4.1);
    });
  });
}

function stateWard(t) {
  const flat = t >= tk.tak7, off = t >= tk.tak7 + 0.95;
  ward.scrMat.map = off ? ET.black : flat ? ET.flat : ET.ecg;
  ET.ecg.offset.x = t * 0.55;
  ward.monGlow.visible = !off; ward.monGlow.material.opacity = flat ? 0.35 : 0.55;
  ward.ledMat.emissive.set(flat ? "#FF4D5E" : "#22C55E"); ward.ledMat.emissiveIntensity = off ? 0 : flat ? (Math.floor(t * 6) % 2) : 1;
  ward.torch.rotation.y = 0.15 * Math.sin(t * 0.9); ward.torch.rotation.z = 0.05 * Math.sin(t * 1.3);
  ward.beam.material.opacity = 0.2 + 0.03 * Math.sin(t * 17);
  ward.doc.look(Math.sin(t * 1.2) * 0.35);
}

function draw(t) {
  document.getElementById("iso-wrap").style.opacity = "1";
  const h = frame(shotAt(t), t);
  stateCity(t, h); stateDesk(t); stateRoad(t); stateWater(t); stateWard(t);
  renderer.render(scene, cam);
}
window.YA_ISO = { draw };
window.addEventListener("hf-seek", (e) => draw(e.detail.time));
window.__hf = window.__hf || {}; window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady.iso = renderer.compileAsync ? renderer.compileAsync(scene, cam).catch(() => {}) : Promise.resolve();
draw(0);
