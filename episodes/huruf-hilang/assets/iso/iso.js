// Isometric 3D world for "Apa Jadi Kalau Komputer Tak Faham Huruf?" (built on the #08 steady template).
// STEADY pacing: one script line = one scene = one place, one main action, one smooth camera move.
// Pure function of timeline time: draw(t) runs on every hf-seek with absolute seconds.
import * as THREE from "../vendor/three.module.js";
import * as K from "./kit.js";
import { buildPhoneDesk, buildWard, ET } from "./elec.js";
import { addLaptop } from "./batt.js";
import { HT, fontsReady, paintLaptop, paintPhone, paintBoard, paintRecord, addDeskScreens, buildAirport, addWardRecord, buildBitWorld, Dyn } from "./huruf.js";

const T = window.YA_T, S = T.scenes;
const WD = (n, w, k = 0) => { const x = T.words[n].filter((v) => v[0].toLowerCase().replace(/^["“]/, "").startsWith(w.toLowerCase()))[k]; if (!x) throw new Error("word " + n + " " + w); return x[1]; };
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
scene.background = new THREE.Color("#16284a");
const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, -500, 1500);
const hemi = new THREE.HemisphereLight("#e3f1ff", "#7a6a5a", 1.15); scene.add(hemi);
const sun = new THREE.DirectionalLight("#ffe0b0", 2.5); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.02;
scene.add(sun); scene.add(sun.target);

// ---------------------------------------------------------------- worlds (far apart so no view sees another)
const PD = V(300, 0, 0), AP = V(600, 0, 0), WR = V(900, 0, 0), CW = V(1200, 0, 0);
const desk = buildPhoneDesk(scene, PD), lap = addLaptop(desk), ds = addDeskScreens(desk, lap);
const air = buildAirport(scene, AP);
const ward = buildWard(scene, WR), wr = addWardRecord(ward);
const bw = buildBitWorld(scene, CW);
// a big record screen on the ward's back wall (readable), next to the bedside ECG monitor
const recScr = new THREE.Mesh(new THREE.PlaneGeometry(7.0, 4.6), new THREE.MeshBasicMaterial({ map: wr.rd.tex, toneMapped: false }));
recScr.position.set(3.2, 5.0, -7.68); ward.group.add(recScr);
K.box(7.5, 5.1, 0.2, new THREE.MeshStandardMaterial({ color: "#1f2937" }), 3.2, 5.0, -7.8, ward.group);
ward.scrMat.map = ET.ecg;

scene.updateMatrixWorld(true);

const meshOf = (root, mat) => { let f = null; root.traverse((o) => { if (o.isMesh && o.material === mat) f = o; }); return f; };
const lapScr = meshOf(desk.group, lap.scrMat), phScr = meshOf(desk.group, desk.scrMat);
const LS = new THREE.Vector3(), PS = new THREE.Vector3(), LN = new THREE.Vector3(), PN = new THREE.Vector3(), RS = new THREE.Vector3();
lapScr.getWorldPosition(LS); phScr.getWorldPosition(PS); lapScr.getWorldDirection(LN); phScr.getWorldDirection(PN); recScr.getWorldPosition(RS);
const dirOf = (n, up = 0.18, side = 0.12) => [n.x + side, n.y + up, n.z];
const LD = dirOf(LN), PDd = dirOf(PN, 0.15, 0.1), WIDE = [0.6, 0.55, 1];
ds.q.position.copy(LS).addScaledVector(LN, 0.25).sub(PD);

// ---------------------------------------------------------------- key times (one main action per scene)
const tk = {
  hai: WD(2, "hai"), tapi: WD(2, "tapi"), kotak: WD(2, "kotak"),
  mesej: WD(3, "Mesej"), simbol3: WD(3, "simbol"), baca3: WD(3, "baca"),
  search: WD(4, "search"), kosong: WD(4, "kosong"),
  login: WD(5, "login"), ditolak: WD(5, "ditolak"), lain: WD(5, "lain"),
  papan: WD(6, "papan"), simbol6: WD(6, "simbol"), tahu6: WD(6, "tahu"),
  ubat: WD(7, "ubat"), dibaca: WD(7, "dibaca"), berhenti: WD(7, "berhenti"),
  macam: WD(8, "macam"), huruf8: WD(8, "huruf"),
  huruf9: WD(9, "huruf"), kenal: WD(9, "kenal"), kosong9: WD(9, "kosong"), satu9: WD(9, "satu"),
  kamus10: WD(10, "kamus"), hurufA: WD(10, "huruf", 1), sebenarnya: WD(10, "sebenarnya"), enam: WD(10, "enam"), lima: WD(10, "lima"), hilang: WD(10, "hilang"), tinggal: WD(10, "tinggal"),
  maksud: WD(11, "Maksudnya"), nombor11: WD(11, "nombor"), menyamar: WD(11, "menyamar"), huruf11: WD(11, "huruf"),
};
const KMW = bw.KM.position.clone().add(CW);
const BIT_A = CW.clone().add(V(-44, 3.5, 0)), BIT_B = CW.clone().add(V(-12, 3.5, 0)), BIT_D = [0.35, 0.55, 1];
const DESK_W = PD.clone().add(V(-1.2, 3.2, 0));

const SHOTS = [
  { t0: 0, from: { p: DESK_W, h: 27 }, to: { p: DESK_W, h: 23 }, dir: WIDE, bg: "#16284a", night: 0.55 },
  // same desk: continuous zoom from the wide desk into the laptop
  { t0: S.taip, from: { p: DESK_W, h: 23, dir: WIDE }, to: { p: LS.clone(), h: 8.6, dir: LD }, zoom: 1.6, drift: 0.94, bg: "#16284a", night: 0.55, shake: [tk.kotak, 0.3, 0.45] },
  { t0: S.chat, from: { p: LS.clone(), h: 8.1, dir: LD }, to: { p: PS.clone().add(V(0, -0.3, 0)), h: 11.2, dir: PDd }, zoom: 1.3, drift: 0.95, bg: "#16284a", night: 0.55, shake: [tk.simbol3, 0.25, 0.4] },
  { t0: S.search, from: { p: PS.clone().add(V(0, -0.3, 0)), h: 11.2, dir: PDd }, to: { p: LS.clone(), h: 8.4, dir: LD }, zoom: 1.3, drift: 0.95, bg: "#16284a", night: 0.55, shake: [tk.kosong, 0.3, 0.45] },
  { t0: S.login, from: { p: LS.clone(), h: 8.4 }, to: { p: LS.clone().add(V(0, -0.1, 0)), h: 7.2 }, dir: LD, bg: "#16284a", night: 0.55, shake: [tk.ditolak, 0.35, 0.5] },
  { t0: S.airport, from: { p: AP.clone().add(V(-2.2, 6.6, -3)), h: 23.5 }, to: { p: AP.clone().add(V(1.8, 6.8, -3)), h: 22 }, dir: [0.42, 0.5, 1], bg: "#cfe8f7", night: 0.05 },
  { t0: S.hospital, from: { p: WR.clone().add(V(0.6, 4.4, -3.6)), h: 15 }, to: { p: RS.clone().add(V(-0.2, -1.4, 0)), h: 13 }, dir: [0.32, 0.42, 1], bg: (t) => (t < tk.berhenti ? "#dfe9f3" : "#3a1420"), night: (t) => lerp(0.15, 0.5, span(t, tk.berhenti, tk.berhenti + 0.5)) },
  // back at the desk: one long push into the broken laptop screen
  { t0: S.soalan, from: { p: DESK_W, h: 25, dir: WIDE }, to: { p: LS.clone(), h: 3.2, dir: LD }, zoom: 4.2, drift: 1, bg: "#0b1530", night: 0.75 },
  // inside the computer: fly along the bit highway...
  { t0: S.bit, from: { p: BIT_A, h: 20 }, to: { p: BIT_B, h: 18 }, dir: BIT_D, bg: "#040a1c", night: 0.6 },
  // ...which ends at the "kamus" (continuous)
  { t0: S.kamus, from: { p: BIT_B, h: 18, dir: BIT_D }, to: { p: KMW.clone().add(V(0, 5.8, 0)), h: 32, dir: [0.25, 0.45, 1] }, zoom: 2.2, drift: 1.0, orbit: [0.25, -0.15], bg: "#040a1c", night: 0.6, shake: [tk.hilang, 0.3, 0.5] },
  { t0: S.samar, from: { p: KMW.clone().add(V(0, 5.8, 0)), h: 32 }, to: { p: KMW.clone().add(V(0, 7.0, 0)), h: 33.5 }, dir: [-0.15, 0.45, 1], bg: "#040a1c", night: 0.6 },
  { t0: S.akhir, from: { p: DESK_W, h: 26 }, to: { p: DESK_W, h: 24 }, dir: WIDE, fy: 0.16, bg: "#16284a", night: 0.5 },
];
SHOTS.forEach((s, i) => (s.t1 = i + 1 < SHOTS.length ? SHOTS[i + 1].t0 : T.total));
function shotAt(t) { let s = SHOTS[0]; for (const x of SHOTS) if (t >= x.t0) s = x; return s; }
const val = (v, t) => (typeof v === "function" ? v(t) : v);

const camDir = new THREE.Vector3(), CAMT = new THREE.Vector3();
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
    if (s.orbit) { const d = V(...s.to.dir); d.x = lerp(s.orbit[0], s.orbit[1], kd); camDir.lerp(d.normalize(), k).normalize(); }
  } else {
    const k = ease(u) * 0.6 + u * 0.4;
    target = s.from.p.clone().lerp(s.to.p, k); h = lerp(s.from.h, s.to.h, k);
    if (s.from.dir) camDir.copy(V(...s.from.dir).normalize().lerp(V(...s.to.dir).normalize(), k)).normalize();
    else camDir.set(...s.dir).normalize();
  }
  CAMT.copy(target);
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
const showPop = (spr, t, a, b, size, d = 0.3) => { spr.visible = t >= a && t < b; if (spr.visible) spr.scale.setScalar(size * pop(t, a, d)); };
const glitchOn = (t, a, d = 0.35) => t >= a && t < a + d && Math.floor(t * 20) % 2 === 0;

// ---------------------------------------------------------------- desk: laptop + phone screens
function stateDesk(t) {
  const cur = Math.floor(t * 2.2) % 2 === 0;
  let lp, ph = { n: 4, b: 4, head: true };
  if (t < S.chat) {
    const keysAt = [tk.hai - 0.12, tk.hai + 0.12, tk.hai + 0.36];
    const typed = keysAt.filter((a) => t >= a).length;
    const boxes = t >= tk.kotak || glitchOn(t, tk.tapi + 0.15, 0.4);
    lp = { mode: boxes ? "type" : "ok", typed, boxes, cur };
    ds.keys.forEach((k, i) => { showPop(k, t, keysAt[i], keysAt[i] + 0.7, 0.8, 0.2); if (k.visible) k.position.y = 0.7 + 0.35 * span(t, keysAt[i], keysAt[i] + 0.4); k.material.opacity = 1 - span(t, keysAt[i] + 0.4, keysAt[i] + 0.7); });
    ph = { n: 4, b: 0, head: false };
  } else {
    ds.keys.forEach((k) => (k.visible = false));
    if (t < S.search) lp = { mode: "type", typed: 3, boxes: true, cur: false };
    else if (t < S.login) { const q = Math.min(17, Math.max(0, Math.floor((t - S.search - 0.3) * 14))); lp = { mode: "search", q, broken: true, empty: t >= tk.kosong || glitchOn(t, tk.kosong - 0.35), cur }; }
    else if (t < S.airport) {
      const dots = Math.min(8, Math.max(0, Math.floor((t - S.login - 0.2) / 0.11)));
      const e = t - tk.ditolak, sh = e > 0 && e < 0.5 ? Math.round(Math.sin(e * 50) * 22 * (1 - e / 0.5)) : 0;
      lp = { mode: "login", dots, rejected: t >= tk.ditolak, shake: sh, reveal: t >= tk.lain - 0.05 };
    } else if (t < S.akhir) lp = { mode: "mess", f: Math.floor(t * 4) % 6 };
    else lp = { mode: "ok", typed: 3, sent: true, ok: true, boxes: false };
    // phone: bubbles arrive, then turn into symbols one by one
    if (t < S.search) {
      const n = t < S.chat + 0.25 ? 0 : Math.min(4, 1 + Math.floor((t - S.chat - 0.25) / 0.32));
      const b = Math.max(0, Math.min(4, Math.floor((t - tk.simbol3 + 0.25) / 0.16) + 1));
      ph = { n, b: t >= tk.simbol3 - 0.25 ? b : 0, head: t >= tk.simbol3 + 0.5 };
    }
    if (t >= S.akhir) ph = { n: 4, b: 0, head: false };
  }
  paintLaptop(ds.lapD, lp); paintPhone(ds.phD, ph);
  lap.glow.visible = true; desk.glow.visible = true;
  // the small person: looks at the phone, shakes head on "baca"
  desk.man.look(t >= tk.baca3 && t < S.search ? Math.sin(t * 9) * 0.5 : t >= S.search && t < S.airport ? -1.0 : -0.4);
  showPop(ds.q, t, tk.macam - 0.1, S.bit, 1.7, 0.4);
  if (ds.q.visible) ds.q.material.opacity = 0.95;
  desk.tap.visible = false;
}

// ---------------------------------------------------------------- airport: board flips to symbols, travellers stop, lost
function stateAirport(t) {
  const a = tk.simbol6 - 0.35, step = 0.16;
  const k = (t - a) / step, b = Math.max(0, Math.min(6, Math.floor(k)));
  const flip = k >= 0 && k < 6 ? Math.floor(k) : -1, fk = flip >= 0 ? Math.floor((k - flip) * 3) : 0;
  paintBoard(air.bd, { b, flip, fk });
  const stopT = tk.tahu6 - 0.3;
  air.people.forEach((P) => {
    const tw = Math.min(t, stopT) - S.airport + 6, moving = t < stopT;
    let x = P.x0 + P.vx * tw * 0.6; x = ((x + 18) % 36 + 36) % 36 - 18;
    P.p.obj.position.set(x, 0, P.z0); P.p.obj.rotation.y = moving ? (P.vx > 0 ? Math.PI / 2 : -Math.PI / 2) : (P.vx > 0 ? Math.PI / 2 : -Math.PI / 2) + Math.sin((t - stopT) * 3 + P.ph) * 1.2;
    P.p.walk(t + P.ph, moving);
    if (!moving) P.p.obj.position.y = 0;
    P.p.look(moving ? 0 : Math.sin(t * 4 + P.ph) * 0.7);
    showPop(P.q, t, stopT + 0.08 * P.i, S.hospital, 1.6, 0.3);
    P.q.position.set(x, 4.4, P.z0);
  });
}

// ---------------------------------------------------------------- hospital: medicine record turns into symbols, doctor stops
function stateWard(t) {
  ET.ecg.offset.x = t * 0.55;
  const a = tk.dibaca - 0.35, b = Math.max(0, Math.min(4, Math.floor((t - a) / 0.16) + (t >= a ? 1 : 0)));
  paintRecord(wr.rd, { b: t >= a ? b : 0 });
  // doctor walks toward the bed with the medicine, stops on "berhenti"
  const k = span(t, S.hospital, tk.berhenti - 0.1);
  ward.doc.obj.position.set(lerp(6.4, 3.4, k), 0, lerp(-5.0, -4.4, k)); ward.doc.obj.rotation.y = -Math.PI / 2 - 0.3;
  ward.doc.look(t >= tk.berhenti ? Math.sin(t * 5) * 0.4 : 0);
  showPop(wr.stop, t, tk.berhenti - 0.05, S.soalan, 1.5, 0.3); wr.stop.position.set(ward.doc.obj.position.x, 4.0, ward.doc.obj.position.z);
  wr.warn.visible = t >= tk.berhenti; wr.warn.material.opacity = 0.5 + 0.4 * Math.sin(t * 9);
}

// ---------------------------------------------------------------- inside the computer
function stateBits(t) {
  const L = bw.X1 - bw.X0, cardsOn = t < tk.hilang || t >= S.samar + 0.2;
  bw.bits.forEach((B) => {
    B.s.visible = t >= S.bit - 0.5;
    const x = bw.X0 + (((B.x0 - bw.X0 + B.sp * t) % L) + L) % L;
    B.s.position.set(x, B.y + Math.sin(t * 3 + B.x0) * 0.1, B.z);
    B.s.material.opacity = Math.min(1, (bw.X1 - x) / 3);
  });
  // letters the computer does not understand, then the big 0 and 1
  const ct = CAMT.clone().sub(CW);
  bw.letters.forEach((l, i) => { showPop(l.s, t, tk.huruf9 - 0.2 + i * 0.12, tk.kosong9 - 0.1, 3.0, 0.35); showPop(l.x, t, tk.huruf9 + 0.35 + i * 0.1, tk.kosong9 - 0.1, 1.6, 0.25);
    l.s.position.copy(ct).add(V(-2.9 + i * 2.9, 4.0, 0)); l.x.position.copy(l.s.position).add(V(1.3, -1.2, 0.3)); });
  showPop(bw.big0, t, tk.kosong9 - 0.05, S.kamus + 0.6, 5.2, 0.35); showPop(bw.big1, t, tk.satu9 - 0.05, S.kamus + 0.6, 5.2, 0.35);
  bw.big0.position.copy(ct).add(V(-2.4, 4.4, 0)); bw.big1.position.copy(ct).add(V(2.4, 4.4, 0));
  // kamus: cards light up one by one on "kamus"
  bw.cards.forEach((c) => {
    const a = tk.kamus10 - 0.5 + c.i * 0.08, fall = tk.hilang + c.i * 0.05, back = S.samar + 0.2 + c.i * 0.05;
    let y = c.base.y, s = 1, op = 1, lit = true;
    if (t < a) { s = 0.001; }
    else if (t < fall) s = pop(t, a, 0.3);
    else if (t < back) { const e = span(t, fall, fall + 0.7); y = c.base.y - e * 1.2; lit = false; op = 1 - 0.55 * e; c.m.rotation.z = (c.i % 2 ? 1 : -1) * 0.25 * e; }
    else { s = pop(t, back, 0.3); c.m.rotation.z = 0; }
    if (t < fall || t >= back) c.m.rotation.z = 0;
    c.m.position.y = y; c.m.scale.setScalar(s); c.m.material.map = lit ? c.c.on : c.c.off; c.m.material.opacity = op;
    // highlight card A while A = 65 is shown, and h/a/i during "hai"
    const hot = (c.i === 0 && t >= tk.sebenarnya && t < tk.hilang) || ([5, 4, 6].includes(c.i) && t >= S.samar + 0.8 && t < S.akhir);
    if (hot) c.m.scale.setScalar(s * (1.12 + 0.04 * Math.sin(t * 8)));
  });
  bw.frameM.emissiveIntensity = cardsOn && t >= tk.kamus10 - 0.5 ? 0.9 : 0.08;
  bw.rackGlow.visible = cardsOn && t >= tk.kamus10 - 0.5;
  // key A presses, the letter appears above it, the number 65 + its bits on the right
  const press = t >= tk.hurufA - 0.1 && t < tk.hurufA + 0.25 ? 1 : 0;
  bw.cap.position.y = 0.9 - 0.5 * press;
  const letOn = (t >= tk.hurufA && t < tk.hilang + 0.4) || t >= S.samar + 0.2;
  bw.letA.visible = letOn; if (letOn) bw.letA.scale.setScalar(4.2 * pop(t, t >= S.samar ? S.samar + 0.2 : tk.hurufA, 0.35));
  bw.letA.material.opacity = t >= tk.hilang && t < S.samar ? 1 - span(t, tk.hilang, tk.hilang + 0.4) : 1;
  bw.n65.visible = t >= tk.enam - 0.1; if (bw.n65.visible) { const s = pop(t, tk.enam - 0.1, 0.35); bw.n65.scale.set(5.6 * s, 2.8 * s, 1); }
  bw.bin.visible = t >= tk.lima + 0.1; if (bw.bin.visible) { const s = pop(t, tk.lima + 0.1, 0.35); bw.bin.scale.set(7.2 * s, 1.4 * s, 1); }
  bw.n65.material.color.set(t >= tk.hilang && t < S.samar ? "#94a3b8" : "#ffffff");
  showPop(bw.q, t, tk.tinggal - 0.1, S.samar + 0.2, 2.4, 0.35);
  bw.beamM.opacity = t >= tk.sebenarnya && t < tk.hilang ? 0.75 * span(t, tk.sebenarnya, tk.sebenarnya + 0.4) : t >= S.samar + 0.2 ? 0.6 : 0;
  // "hai": 104 97 105 fly into the kamus, h a i fly out and line up
  bw.fly.forEach((f) => {
    const t0 = S.samar + 0.6 + f.i * 0.4, card = bw.cards[[5, 4, 6][f.i]].base.clone().add(V(0, 6, -3 + 0.15));
    const start = V(-3.6, 2.6 + f.i * 1.2, 5), out = V(-3.2 + f.i * 3.2, 20.4, 2.5);
    const e1 = span(t, t0, t0 + 0.7), e2 = span(t, t0 + 0.75, t0 + 1.45);
    f.sn.visible = t >= t0 && t < t0 + 0.75;
    if (f.sn.visible) { f.sn.position.copy(start).lerp(card, e1); const s = pop(t, t0, 0.25) * (1 - 0.4 * e1); f.sn.scale.set(3.6 * s, 1.8 * s, 1); }
    f.sl.visible = t >= t0 + 0.75;
    if (f.sl.visible) {
      f.sl.position.copy(card).lerp(out, e2);
      const glow = t >= tk.menyamar - 0.1 ? 1 + 0.12 * Math.sin((t - tk.menyamar) * 10) : 1;
      f.sl.scale.setScalar(lerp(1.6, 4.0, e2) * pop(t, t0 + 0.75, 0.25) * glow);
    }
  });
}

function draw(t) {
  document.getElementById("iso-wrap").style.opacity = "1";
  const h = frame(shotAt(t), t);
  stateDesk(t); stateAirport(t); stateWard(t); stateBits(t);
  renderer.render(scene, cam);
}
window.YA_ISO = { draw };
let lastT = 0;
window.addEventListener("hf-seek", (e) => { lastT = e.detail.time; draw(lastT); });
fontsReady.then(() => draw(lastT));
window.__hf = window.__hf || {}; window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady.iso = Promise.all([fontsReady, renderer.compileAsync ? renderer.compileAsync(scene, cam).catch(() => {}) : Promise.resolve()]);
draw(0);
