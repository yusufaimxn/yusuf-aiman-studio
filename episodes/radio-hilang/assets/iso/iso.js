// Isometric 3D world for "Apa Jadi Kalau Gelombang Radio Hilang dari Dunia?" (ep #10).
// STEADY pacing (Style Bible, ep #08): one script line = one scene = one place, one main action, one smooth camera move.
// Pure function of timeline time: draw(t) runs on every hf-seek with absolute seconds.
import * as THREE from "../vendor/three.module.js";
import * as K from "./kit.js";
import { ET, buildPhoneDesk } from "./elec.js";
import { RT, buildRadioCity, buildRoom, buildParking, buildSky, buildStreet, buildLab, laneUpdate, tower } from "./radio.js";

const T = window.YA_T, S = T.scenes;
const WD = (n, w) => { const x = T.words[n].find((v) => v[0].toLowerCase().startsWith(w.toLowerCase())); if (!x) throw new Error("word " + n + " " + w); return x[1]; };
const WDn = (n, w, k) => { const xs = T.words[n].filter((v) => v[0].toLowerCase().startsWith(w.toLowerCase())); if (!xs[k]) throw new Error("word " + n + " " + w + k); return xs[k][1]; };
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
const CT = V(0, 0, 0), PD = V(300, 0, 0), RM = V(600, 0, 0), PK = V(900, 0, 0), SK = V(1200, 0, 0), ST = V(1500, 0, 0), LB = V(1800, 0, 0), SEA = V(2100, 0, 0);
const city = buildRadioCity(scene, CT), desk = buildPhoneDesk(scene, PD), room = buildRoom(scene, RM), park = buildParking(scene, PK);
const sky = buildSky(scene, SK), street = buildStreet(scene, ST), lab = buildLab(scene, LB);
const sea = K.buildSeaBlock(THREE, scene, SEA);
desk.icons[2].s.material.map = RT.ic.data;

// sea extras: tower on the coast, data climbs it, the last wireless hop to the phone is gone
const seaG = new THREE.Group(); seaG.position.copy(SEA); scene.add(seaG);
const seaTower = tower(seaG, -19, 0.5, 13); seaTower.group.position.y = 1.3;
const seaMan = K.person(61, true); seaMan.obj.scale.setScalar(1.5); seaMan.obj.position.set(-27, 1.3, 2); seaMan.obj.rotation.y = 0.9; seaG.add(seaMan.obj);
const climb = [V(-24, 1.6, 0), V(-19, 1.6, 0.5), V(-19, 13.5, 0.5)];
const climbLen = climb[0].distanceTo(climb[1]) + climb[1].distanceTo(climb[2]);
const climbAt = (u) => { const d = u * climbLen, a = climb[0].distanceTo(climb[1]); return d < a ? climb[0].clone().lerp(climb[1], d / a) : climb[1].clone().lerp(climb[2], (d - a) / climb[1].distanceTo(climb[2])); };
const climbDots = Array.from({ length: 6 }, () => { const s = new THREE.Mesh(new THREE.SphereGeometry(0.34, 10, 8), new THREE.MeshStandardMaterial({ color: "#00C2FF", emissive: new THREE.Color("#00C2FF"), emissiveIntensity: 2.2 })); seaG.add(s); return s; });
const HOP0 = V(-19, 13.5, 0.5), HOP1 = V(-27, 4.6, 2);
const dashes = Array.from({ length: 7 }, (_, i) => { const s = K.sprite(RT.dash, 1.2, seaG); s.material.depthTest = false; s.renderOrder = 10; s.position.copy(HOP0.clone().lerp(HOP1, (i + 0.5) / 7)); s.visible = false; return s; });
const seaX = K.sprite(ET.x, 2.4, seaG); seaX.material.depthTest = false; seaX.renderOrder = 11; seaX.position.copy(HOP0.clone().lerp(HOP1, 0.5).add(V(0, 1.5, 0.5))); seaX.visible = false;
const seaOK = K.sprite(K.TEX.bubbleGreen, 2.4, seaG); seaOK.material.depthTest = false; seaOK.renderOrder = 11; seaOK.position.set(4, -9.5, 2); seaOK.visible = false;

// ---------------------------------------------------------------- key times (one main action per scene)
const tk = {
  wireless: WD(2, "wireless"), tiba: WD(2, "tiba"), senyap: WD(2, "senyap"),
  takde3: WD(3, "takde"), signal: WD(3, "signal"), call: WD(3, "call"), mesej: WD(3, "mesej"), data: WD(3, "data"),
  router: WD(4, "router"), menyala: WD(4, "menyala"), tapi: WD(4, "tapi"), connect: WD(4, "connect"),
  tekan: WD(5, "tekan"), banyak: WD(5, "banyak"), kali: WD(5, "kali"), langsung: WD(5, "langsung"), respon: WD(5, "respon"),
  tak6: WD(6, "tak"), bercakap: WD(6, "bercakap"), menara: WD(6, "menara"),
  susah: WD(7, "susah"), walkie: WD(7, "walkie"), diam: WD(7, "diam"),
  kenapa: WD(8, "kenapa"), nampak8: WD(8, "nampak"), gelombang8: WD(8, "gelombang"),
  cahaya: WD(9, "cahaya"), mata: WD(9, "mata"), ia: WD(9, "Ia"), terbang: WD(9, "terbang"), bawa: WD(9, "bawa"), lain: WD(9, "lain"),
  wifi10: WD(10, "Wi-Fi"), bt: WD(10, "Bluetooth"), sig10: WD(10, "signal"), gps: WD(10, "GPS"), sama: WD(10, "sama"), lorong: WD(10, "lorong"), berbeza: WD(10, "berbeza"),
  internet: WD(11, "internet"), kabel: WD(11, "Kabel"), lompatan: WD(11, "lompatan"), hilang11: WD(11, "hilang"),
  kalau12: WD(12, "Kalau"),
};
const ISO = [1, 0.82, 1], TOP = [0.55, 2.4, 0.7], HIGH = [1, 1.1, 1], SIDE = [0.42, 0.33, 1];

const SHOTS = [
  { t0: 0, from: { p: V(0, 7, 0), h: 72 }, to: { p: V(0, 6, 0), h: 58 }, dir: ISO, bg: "#33558c", night: 0.42 },
  { t0: S.senyap, from: { p: V(0, 6, 0), h: 58 }, to: { p: V(0, 6, 0), h: 66 }, dir: [1, 0.95, 0.85], bg: (t) => (t < tk.tiba ? "#33558c" : "#203a66"), night: (t) => lerp(0.42, 0.6, span(t, tk.tiba, tk.senyap)), shake: [tk.senyap, 0.35, 0.6] },
  { t0: S.phone, from: { p: PD.clone().add(V(0.6, 4.8, 0)), h: 22 }, to: { p: PD.clone().add(V(0.6, 4.8, 0)), h: 18.5 }, dir: [0.45, 0.45, 1], bg: "#c9d8ea", night: 0.12, shake: [tk.signal, 0.3, 0.5] },
  { t0: S.rumah, from: { p: RM.clone().add(V(-0.5, 2.6, 0)), h: 24 }, to: { p: RM.clone().add(V(0.6, 2.4, 1.2)), h: 21.5 }, dir: [1, 0.78, 1], bg: "#e9dcc6", night: 0.15 },
  { t0: S.parking, from: { p: PK.clone().add(V(0, 2, 7)), h: 27 }, to: { p: PK.clone().add(V(0.8, 1.8, 8.6)), h: 15 }, dir: [1, 0.85, 1], bg: "#cfe8f7", night: 0.05, shake: [tk.respon, 0.25, 0.45] },
  { t0: S.langit, follow: (t) => SK.clone().add(V(lerp(5, -3, span(t, S.langit + 0.2, tk.menara + 0.2)), 14, 1)), h0: 46, h1: 42, dir: SIDE, bg: "#9fd3f5", night: 0.0 },
  { t0: S.ambulans, from: { p: ST.clone().add(V(0, 8, 3)), h: 30 }, to: { p: ST.clone().add(V(-0.5, 3.2, 4)), h: 21 }, dir: ISO, bg: "#0b1730", night: 0.82, shake: [tk.diam, 0.3, 0.5] },
  { t0: S.soalan, from: { p: V(0, 0, 0), h: 84 }, to: { p: V(0, 0, 0), h: 64 }, dir: TOP, bg: "#060d22", night: 0.9 },
  { t0: S.antena, from: { p: LB.clone().add(V(-2, 6.5, 0)), h: 28 }, to: { p: LB.clone().add(V(1, 6.5, 0)), h: 31 }, dir: SIDE, bg: "#071430", night: 0.6 },
  { t0: S.lorong, from: { p: LB.clone().add(V(1, 6.8, 0)), h: 31 }, to: { p: LB.clone().add(V(0, 7.8, 2.5)), h: 40 }, dir: [0.5, 0.38, 1], bg: "#071430", night: 0.6 },
  { t0: S.kabel, follow: (t) => SEA.clone().add(V(12, -11.5, 0).lerp(V(-22, 7, 0), span(t, S.kabel + 0.3, tk.lompatan - 0.2))), h0: 20, h1: 31, dir: [0.4, 0.34, 1], bg: "#9fd3f5", night: 0.1 },
  { t0: S.akhir, from: { p: V(0, 4, 0), h: 66 }, to: { p: V(0, 4, 0), h: 58 }, dir: HIGH, fy: 0.16, bg: "#0d1a38", night: 0.85 },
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
  const k = ease(u) * 0.6 + u * 0.4;
  if (s.follow) { target = s.follow(t); h = lerp(s.h0, s.h1, k); }
  else { target = s.from.p.clone().lerp(s.to.p, k); h = lerp(s.from.h, s.to.h, k); }
  camDir.set(...s.dir).normalize();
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

// ---------------------------------------------------------------- city: waves alive -> die from the centre out (senyap) -> none (soalan) -> back (akhir)
function waveAmp(t, d) {
  if (t < S.phone) return 1 - span(t, tk.tiba + d * 0.03, tk.tiba + d * 0.03 + 0.5);
  if (t < S.akhir) return 0;
  return span(t, S.akhir + 0.3 + d * 0.02, S.akhir + 0.9 + d * 0.02);
}
function stateCity(t, h) {
  const inCity = t < S.phone || (t >= S.soalan && t < S.antena) || t >= S.akhir;
  city.group.visible = inCity;
  if (!inCity) return;
  const night = t >= S.soalan;
  city.blds.forEach((b) => (b.mat.emissiveIntensity = night ? 1.0 : 0.75));
  city.houses.forEach((b) => (b.mat.emissiveIntensity = night ? 1.0 : 0.75));
  city.lamps.forEach((l) => { l.hm.emissiveIntensity = 1.4; l.gl.visible = true; });
  city.cars.forEach((c) => {
    const s = c.s0 + c.v * t * c.dir, pos = ((s % 104) + 104) % 104 - 52;
    if (c.alongX) { c.group.position.set(pos, 0, c.lane); c.group.rotation.y = c.dir > 0 ? 0 : Math.PI; }
    else { c.group.position.set(c.lane, 0, pos); c.group.rotation.y = c.dir > 0 ? -Math.PI / 2 : Math.PI / 2; }
  });
  city.tower.beacon.emissiveIntensity = Math.floor(t * 1.5) % 2 ? 2 : 0.3;
  const a0 = waveAmp(t, 0);
  city.big.update(t, a0); city.big2.update(t, a0 * 0.6);
  city.small.forEach((e) => { const p = e.group.position; e.update(t, waveAmp(t, Math.hypot(p.x, p.z)) * 0.9); });
  // wireless icons: pop in on "wireless", go grey on "senyap"
  const R = V(1, 0, -1).normalize();
  city.icons.forEach((ic) => {
    const a = tk.wireless - 0.1 + ic.i * 0.18, o = (ic.i - 1.5) * 9;
    ic.s.visible = t >= a && t < S.phone;
    const dead = t >= tk.senyap - 0.05 + ic.i * 0.08;
    ic.s.material.map = dead ? RT.icg[ic.k] : RT.ic[ic.k];
    ic.s.position.copy(R.clone().multiplyScalar(o)).add(V(0, 24 - (dead ? 2 * span(t, tk.senyap, tk.senyap + 0.6) : 0) + Math.sin(t * 2 + ic.i) * 0.3, 0));
    ic.s.scale.setScalar(5.6 * pop(t, a, 0.35) * (dead ? 0.86 : 1));
  });
  city.what.visible = t >= tk.kenapa - 0.05 && t < S.antena;
  city.what.scale.setScalar(10 * pop(t, tk.kenapa - 0.05, 0.35));
  city.what.position.y = 12 + Math.sin(t * 3) * 0.4;
}

function stateDesk(t) {
  const n = t < tk.takde3 ? 4 : Math.max(0, 4 - Math.floor((t - tk.takde3) / ((tk.signal + 0.3 - tk.takde3) / 4)));
  desk.scrMat.map = RT.scr[n];
  desk.glow.visible = true; desk.glow.material.opacity = 0.5;
  const taps = [S.phone + 0.5, S.phone + 1.1, tk.call - 0.1, tk.mesej - 0.1, tk.data - 0.1];
  let tp = -1; for (const a of taps) if (t >= a && t < a + 0.45) tp = (t - a) / 0.45;
  desk.tap.material.opacity = tp >= 0 ? 0.85 * (1 - tp) : 0; desk.tap.scale.setScalar(0.6 + Math.max(0, tp) * 0.9);
  desk.man.obj.rotation.z = tp >= 0 ? -0.08 * Math.sin(tp * Math.PI) : 0;
  desk.man.look(t > tk.data ? Math.sin(t * 4) * 0.5 : 0.4);
  [tk.call, tk.mesej, tk.data].forEach((a, i) => {
    const ic = desk.icons[i];
    ic.s.visible = t >= a - 0.05 && t < S.rumah; ic.s.scale.setScalar(2.4 * pop(t, a - 0.05, 0.3));
    ic.x.visible = t >= a + 0.2 && t < S.rumah; ic.x.scale.setScalar(1.1 * pop(t, a + 0.2, 0.3));
  });
  desk.what.visible = t >= tk.data + 0.4 && t < S.rumah; desk.what.scale.setScalar(1.8 * pop(t, tk.data + 0.4));
}

function stateRoom(t) {
  room.leds.forEach((m, i) => (m.emissiveIntensity = (Math.floor(t * 5 + i * 1.7) % 3) ? 1.8 : 0.6));
  room.rGlow.material.opacity = 0.55 + 0.2 * Math.sin(t * 6);
  const broken = t >= tk.tapi;
  const local = (v) => v.clone().sub(RM);
  const A = local(room.R), B = local(room.P);
  room.arcs.forEach((s, i) => {
    const u = (((t - S.rumah) / 1.4 + i / room.arcs.length) % 1 + 1) % 1;
    const limit = broken ? 0.5 : 1;
    s.visible = t >= S.rumah && u < limit;
    s.position.copy(A.clone().lerp(B, u)).add(V(0, Math.sin(u * Math.PI) * 1.5, 0));
    s.scale.setScalar(1.1 + u * 1.4);
    s.material.opacity = broken ? (1 - u / 0.5) * 0.9 : 0.95 * Math.min(1, (1 - u) * 3);
    s.material.color.set(broken ? "#FF8A8A" : "#ffffff");
    if (broken && u > 0.38) s.position.y += Math.sin(t * 80 + i) * 0.12; // jitter = static
  });
  room.phMat.map = t >= tk.takde3 && t >= tk.tapi + 0.2 ? RT.scrNoWifi : RT.scrWifi;
  room.x.visible = t >= tk.connect - 0.05 && t < S.parking; room.x.scale.setScalar(1.5 * pop(t, tk.connect - 0.05, 0.3));
  room.man.look(t > tk.connect ? Math.sin(t * 3.5) * 0.4 : 0.2);
}

function stateParking(t) {
  const presses = [tk.tekan, tk.banyak, tk.kali, tk.langsung - 0.25];
  let last = -1; for (const p of presses) if (t >= p) last = p;
  const e = last < 0 ? 9 : t - last;
  park.fobLed.emissiveIntensity = e < 0.18 ? 2.2 : 0;
  park.fob.rotation.z = e < 0.18 ? 0.25 : 0;
  park.fobRings.update(t, last < 0 ? 0 : Math.exp(-e * 6), 0.35);
  park.indM.emissiveIntensity = 0;
  park.x.visible = t >= tk.respon - 0.05 && t < S.langit; park.x.scale.setScalar(1.8 * pop(t, tk.respon - 0.05, 0.3));
  park.what.visible = t >= tk.langsung && t < S.langit; park.what.scale.setScalar(1.6 * pop(t, tk.langsung, 0.3));
  park.man.look(t > tk.respon ? Math.sin(t * 4) * 0.4 : 0.6);
}

function stateSky(t) {
  const px = lerp(18, 4, clamp01((t - S.langit) / (S.ambulans - S.langit)));
  sky.plane.position.set(px, 15.5, 6); sky.plane.rotation.set(0, Math.PI, Math.sin(t * 1.2) * 0.04);
  sky.dish.rotation.y = t * 2.2;
  const A = V(px - 2, 17.5, 6), B = V(-14, 18.5, -4);
  const cut = t >= tk.tak6;
  sky.bubbles.forEach((s, i) => {
    const t0 = S.langit + 0.3 + i * 0.55, u = clamp01((t - t0) / 1.1);
    const dirAB = i % 2 === 0;
    const uu = cut ? Math.min(u, 0.5) : u;
    s.visible = t >= t0 && (cut ? true : u < 1) && t < S.ambulans;
    s.position.copy(dirAB ? A.clone().lerp(B, uu) : B.clone().lerp(A, uu)).add(V(0, Math.sin(uu * Math.PI) * 2.5 + i * 0.7, 0));
    s.material.map = cut ? RT.icg.voice : RT.ic.voice;
    s.scale.setScalar(2.8 * pop(t, t0, 0.3) * (cut ? 0.9 : 1));
    if (cut) s.position.y += Math.sin(t * 60 + i) * 0.08;
  });
  sky.x.visible = t >= tk.menara - 0.05 && t < S.ambulans;
  sky.x.position.copy(A.clone().lerp(B, 0.5)).add(V(0, 5.5, 0)); sky.x.scale.setScalar(2.6 * pop(t, tk.menara - 0.05, 0.3));
  sky.cabMat.emissive.set(t >= tk.menara ? "#FF4D5E" : "#00C2FF");
  sky.cabMat.emissiveIntensity = t >= tk.menara ? 0.4 + 0.6 * (Math.floor(t * 5) % 2) : 0.7;
  sky.scramble.update(t, t >= tk.tak6 && t < S.ambulans ? 0.5 * Math.exp(-(t - tk.tak6) * 1.5) : 0, 0.5);
}

function stateStreet(t) {
  const blink = Math.floor(t * 4) % 2;
  for (const v of [street.amb, street.fire]) {
    v.lr.emissiveIntensity = blink ? 2.4 : 0.2; v.lb.emissiveIntensity = blink ? 0.2 : 2.4; v.gr.visible = !!blink; v.gb.visible = !blink;
  }
  const trying = t >= tk.walkie - 0.3 && t < tk.diam;
  const e = ((t - tk.walkie) % 0.7 + 0.7) % 0.7;
  street.ledM.emissiveIntensity = trying ? (e < 0.25 ? 2.2 : 0.3) : 0;
  street.tries.update(t, trying ? 0.6 * Math.exp(-e * 5) : 0, 0.3);
  street.x.visible = t >= tk.diam - 0.05 && t < S.soalan; street.x.scale.setScalar(1.8 * pop(t, tk.diam - 0.05, 0.3));
}

function stateLab(t) {
  const inLab = t >= S.antena && t < S.kabel;
  lab.group.visible = inLab; if (!inLab) return;
  const reveal = span(t, tk.cahaya - 0.1, tk.cahaya + 1.3);
  const mainFade = 1 - span(t, S.lorong + 0.2, tk.wifi10 + 0.4);
  const vis = reveal * (mainFade > 0.01 ? 1 : 0);
  laneUpdate(lab.main, t, vis, 5, -7, 7, lab.N);
  lab.main.mat.opacity = mainFade;
  lab.ringsA.update(t, reveal * mainFade);
  lab.A.tipM.emissiveIntensity = 0.4 + 1.2 * reveal * mainFade;
  const arrive = tk.lain;
  const got = t >= arrive && t < S.lorong + 0.5;
  lab.B.tipM.emissive.set(got ? "#22C55E" : "#00C2FF"); lab.B.tipM.emissiveIntensity = got ? 2 : 0.4 + 0.6 * reveal * mainFade;
  lab.B.gl.material.color.set(got ? "#22C55E" : "#ffffff"); lab.B.gl.visible = reveal > 0.1 && mainFade > 0.05;
  lab.A.gl.visible = reveal > 0.1 && mainFade > 0.05;
  // eye with a slash: our eyes cannot see this light
  lab.eye.visible = t >= tk.mata - 0.1 && t < tk.ia;
  lab.eye.scale.setScalar(3 * pop(t, tk.mata - 0.1, 0.3) * (1 - span(t, tk.ia - 0.3, tk.ia)) + 0.001);
  // the message rides the wave from A to B
  const mu = span(t, tk.bawa - 0.1, arrive);
  lab.mail.visible = t >= tk.bawa - 0.1 && t < arrive + 0.15;
  const mx = lerp(-7, 7, mu);
  lab.mail.position.set(mx, lab.main.y + Math.sin(lab.main.k * mx - t * 5) * lab.main.amp + 1.2, 0.5);
  lab.mail.scale.setScalar(2.2 * pop(t, tk.bawa - 0.1, 0.3));
  // four lanes, one per word; all pulse together on "sama"
  const starts = [tk.wifi10, tk.bt, tk.sig10, tk.gps];
  const pulse = Math.exp(-Math.max(0, t - tk.sama) * 2.2) * (t >= tk.sama ? 1 : 0);
  lab.LANES.forEach((L, i) => {
    const v = span(t, starts[i] - 0.1, starts[i] + 0.9);
    laneUpdate(L, t, v, 6, -8.5, 9, lab.N, t >= tk.berbeza ? 0.2 * span(t, tk.berbeza, tk.berbeza + 0.5) : 0);
    L.dots.forEach((d) => d.scale.setScalar(0.5 * (1 + pulse * 0.9)));
    L.mat.color.set(pulse > 0.25 ? "#ffffff" : ["#3b82f6", "#a78bfa", "#FF8A00", "#22C55E"][i]);
    const ic = lab.laneIcons[i];
    ic.visible = t >= starts[i] - 0.1; ic.scale.setScalar(2.4 * pop(t, starts[i] - 0.1, 0.3));
  });
}

const NO = 1e9;
function stateSea(t) {
  const inSea = t >= S.kabel && t < S.akhir;
  sea.update(t, { breakAt: NO, hoseAt: NO, hoseEnd: NO, sharkFrom: NO, sharkTo: NO + 1, shipAt: NO, anchorAt: NO, darkAt: NO });
  seaG.visible = inSea; if (!inSea) return;
  // data flows in the cable (reversed visually by the kit: land -> sea); climb dots reach the tower
  climbDots.forEach((d, i) => { const u = ((t * 0.45 + i / climbDots.length) % 1); d.position.copy(climbAt(u)); });
  seaTower.beacon.emissiveIntensity = Math.floor(t * 1.5) % 2 ? 2 : 0.3;
  seaOK.visible = t >= tk.kabel && t < S.akhir; seaOK.scale.setScalar(2.4 * pop(t, tk.kabel, 0.3));
  // the last hop: dashes appear on "lompatan", flicker, then vanish on "hilang"
  dashes.forEach((s, i) => {
    const a = tk.lompatan - 0.1 + i * 0.07;
    const gone = span(t, tk.hilang11 - 0.1 + i * 0.05, tk.hilang11 + 0.3 + i * 0.05);
    s.visible = t >= a && gone < 1 && (t < tk.hilang11 - 0.6 || Math.floor(t * 12 + i) % 3 !== 0);
    s.material.opacity = 1 - gone;
    s.scale.setScalar(1.2 * pop(t, a, 0.25));
    s.material.rotation = Math.atan2(HOP1.y - HOP0.y, HOP1.x - HOP0.x) * -1 + Math.PI;
  });
  seaX.visible = t >= tk.hilang11 && t < S.akhir; seaX.scale.setScalar(2.4 * pop(t, tk.hilang11, 0.3));
  seaMan.look(t > tk.hilang11 ? Math.sin(t * 4) * 0.4 : 0.3);
}

function draw(t) {
  document.getElementById("iso-wrap").style.opacity = "1";
  const h = frame(shotAt(t), t);
  stateCity(t, h); stateDesk(t); stateRoom(t); stateParking(t); stateSky(t); stateStreet(t); stateLab(t); stateSea(t);
  renderer.render(scene, cam);
}
window.YA_ISO = { draw };
window.addEventListener("hf-seek", (e) => draw(e.detail.time));
window.__hf = window.__hf || {}; window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady.iso = renderer.compileAsync ? renderer.compileAsync(scene, cam).catch(() => {}) : Promise.resolve();
draw(0);
