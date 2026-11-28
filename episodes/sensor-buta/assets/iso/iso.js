// Isometric 3D world for "Apa Jadi Kalau Semua Sensor dalam Dunia Jadi Buta?" (episode #12).
// Style Bible: one script line = one scene = one place, one main action, one smooth camera move.
// Pure function of timeline time: draw(t) runs on every hf-seek with absolute seconds.
import * as THREE from "../vendor/three.module.js";
import * as K from "./kit.js";
import { buildCity, buildPhoneDesk } from "./elec.js";
import { SX, sensorChip, cityRadar, phoneExtras, buildMall, buildParking, buildKitchen, buildSky, buildLab } from "./sensor.js";

const T = window.YA_T, S = T.scenes;
const WD = (n, w, k = 0) => { const x = T.words[n].filter((v) => v[0].toLowerCase().startsWith(w.toLowerCase()))[k]; if (!x) throw new Error("word " + n + " " + w); return x[1]; };
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const ease = (x) => { x = clamp01(x); return x * x * (3 - 2 * x); };
const lerp = (a, b, k) => a + (b - a) * k;
const span = (t, a, b) => ease((t - a) / (b - a));
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const C = (a, b, k) => new THREE.Color(a).lerp(new THREE.Color(b), clamp01(k));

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
const CT = V(0, 0, 0), PD = V(300, 0, 0), DR = V(600, 0, 0), PK = V(900, 0, 0), KT = V(1200, 0, 0), SK = V(1500, 0, 0), LB = V(1800, 0, 0);
const city = buildCity(scene, CT), desk = buildPhoneDesk(scene, PD), mall = buildMall(scene, DR), park = buildParking(scene, PK), kit = buildKitchen(scene, KT), sky = buildSky(scene, SK), lab = buildLab(scene, LB);
city.beacon.visible = false; city.what.visible = false; city.icons.forEach((i) => (i.s.visible = false));
const radar = cityRadar(city), ph = phoneExtras(desk);
desk.icons.forEach((i) => (i.s.visible = i.x.visible = false));
const qChip = sensorChip(city.group, 2.2); const CHIP_AT = V(0, 13, 0);
const chipWhat = K.sprite(SX.what, 6, city.group); chipWhat.material.depthTest = false; chipWhat.renderOrder = 10; chipWhat.visible = false;

// ---------------------------------------------------------------- key times
const tk = {
  buta: WD(1, "Buta?"),
  pagi: WD(2, "pagi"), tiba: WD(2, "tiba"), detect: WD(2, "detect"),
  sentuh: WD(3, "sentuh"), takde: WD(3, "takde"), apa3: WD(3, "apa-apa"), jadi3: WD(3, "jadi"), skrin2: WD(3, "skrin", 1), sensor3: WD(3, "sensor"),
  terbukak: WD(4, "terbukak"), sebab4: WD(4, "sebab"), nampak: WD(4, "nampak"),
  sensor5: WD(5, "sensor"), diam: WD(5, "diam"), sampai: WD(5, "sampailah"), dum: WD(5, "dum"),
  alarm: WD(6, "alarm"), senyap: WD(6, "senyap"), walaupun: WD(6, "walaupun"), penuh: WD(6, "penuh"),
  tak7: WD(7, "tak"), setinggi: WD(7, "setinggi"),
  apa8: WD(8, "apa?"), semua8: WD(8, "semua"),
  deria: WD(9, "deria"), mata: WD(9, "Mata"), telinga: WD(9, "telinga"), kulit: WD(9, "kulit"), cip9: WD(9, "cip"),
  cahaya: WD(10, "cahaya"), sentuhan: WD(10, "sentuhan"), haba: WD(10, "haba"), gerakan: WD(10, "gerakan"), isyarat: WD(10, "isyarat"), faham: WD(10, "faham"),
  tanpa: WD(11, "Tanpa"), sensor11: WD(11, "sensor"), otak: WD(11, "otak"), mata11: WD(11, "mata"), tahu11: WD(11, "tahu"), luar: WD(11, "luar"),
};
const ISO = [1, 0.82, 1], HIGH = [1, 1.1, 1];
const DAWN = (t) => span(t, tk.pagi - 0.6, tk.pagi + 1.4);
const SIG0 = tk.isyarat - 0.15; // electric pulses start flowing
const LABX = (t) => {
  if (t < SIG0) return -7;
  if (t < S.otak) return lerp(-7, 7, span(t, SIG0, SIG0 + 2.4));
  return lerp(lerp(7, -2.8, span(t, S.otak, tk.komputer || S.otak + 1.4)), 7, span(t, tk.otak - 0.6, tk.otak + 0.8));
};
tk.komputer = WD(11, "komputer") + 0.4;

const SHOTS = [
  { t0: 0, follow: (t) => ({ p: V(0, 8, 0), h: t < S.bandar ? lerp(44, 54, ease(t / S.bandar) * 0.6 + (t / S.bandar) * 0.4) : lerp(54, 40, span(t, S.bandar, S.phone)), dir: ISO }),
    bg: (t) => C("#2a4677", "#cfe8f7", DAWN(t)), night: (t) => lerp(0.5, 0.1, DAWN(t)), shake: [tk.detect, 0.35, 0.6] },
  { t0: S.phone, from: { p: PD.clone().add(V(0.4, 4.9, 0)), h: 15 }, to: { p: PD.clone().add(V(0.6, 4.9, 0)), h: 12.5 }, dir: [0.45, 0.45, 1], bg: "#d6e2f0", night: 0.12 },
  { t0: S.pintu, from: { p: DR.clone().add(V(0, 3.6, 3.5)), h: 19 }, to: { p: DR.clone().add(V(0, 3.6, 1.5)), h: 16 }, dir: [0.55, 0.5, 1], bg: "#dbeafe", night: 0.1, shake: [tk.terbukak, 0.25, 0.4] },
  { t0: S.parking, from: { p: PK.clone().add(V(-1.8, 1, 0)), h: 13 }, to: { p: PK.clone().add(V(-3, 1, 0)), h: 11.5 }, dir: [-1, 0.85, 0.35], bg: "#cbd5e1", night: 0.15, shake: [tk.dum, 0.7, 0.7] },
  { t0: S.dapur, from: { p: KT.clone().add(V(-1.6, 3.4, -3)), h: 17.5 }, to: { p: KT.clone().add(V(-1.0, 4.8, -3.5)), h: 16.5 }, dir: [0.45, 0.6, 1], bg: "#fde7d1", night: (t) => lerp(0.15, 0.35, span(t, tk.walaupun, tk.penuh + 0.5)) },
  { t0: S.langit, from: { p: SK.clone().add(V(0.5, 6.2, 0)), h: 19 }, to: { p: SK.clone().add(V(0.5, 6.6, 0)), h: 22 }, dir: [0.6, 0.3, 1], bg: "#0b1f45", night: 0.55, shake: [tk.tak7, 0.25, 0.5] },
  { t0: S.soalan, from: { p: V(0, 9, 0), h: 52 }, to: { p: V(0, 11, 0), h: 38 }, dir: [0.6, 1.6, 0.8], bg: "#060d20", night: 0.9 },
  { t0: S.deria, follow: (t) => {
      const x = LABX(t);
      let h;
      if (t < S.isyarat) h = lerp(10, 13, span(t, tk.mata - 0.4, tk.kulit + 0.3));
      else if (t < S.otak) h = lerp(13, 14, span(t, SIG0, SIG0 + 2.4));
      else h = lerp(lerp(14, 26, span(t, S.otak, tk.komputer)), 14, span(t, tk.otak - 0.6, tk.otak + 0.8)) * lerp(1, 1.12, span(t, tk.tahu11, S.akhir));
      return { p: lab.group.localToWorld(V(x, 1.4, 0)), h, dir: [0.5, 0.95, 1] };
    }, bg: (t) => C("#0a1630", "#04070f", span(t, tk.sensor11, tk.sensor11 + 1.5)), night: (t) => lerp(0.35, 0.6, span(t, tk.sensor11, tk.sensor11 + 1.5)), shake: [tk.sensor11 + 0.3, 0.3, 0.5] },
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
  const bg = val(s.bg, t); if (bg.isColor) scene.background.copy(bg); else scene.background.set(bg);
  const night = val(s.night, t) || 0; hemi.intensity = lerp(1.15, 0.35, night); sun.intensity = lerp(2.5, 0.35, night);
  return h;
}
const pop = (t, a, d = 0.3) => Math.max(0.001, K.backOut(clamp01((t - a) / d)));
const flick = (t, a, b) => t >= a && t < b && Math.floor(t * 14) % 3 !== 0;
const startCurve = (t, a) => { const u = Math.max(0, t - a); return u < 1 ? (u * u) / 2 : u - 0.5; };
const bump = (t, a, d) => { const u = (t - a) / d; return u <= 0 || u >= 1 ? 0 : Math.sin(u * Math.PI); };

// ---------------------------------------------------------------- city: sensor dots pulse like radar, go blind (title/line 2), dark question, lit ending
function stateCity(t) {
  const early = t < S.soalan, end = t >= S.akhir;
  const on = early ? 0.9 * (1 - 0.75 * DAWN(t)) : end ? 0.9 : 0;
  city.blds.forEach((b) => (b.mat.emissiveIntensity = on));
  city.houses.forEach((b) => (b.mat.emissiveIntensity = on));
  city.lamps.forEach((l) => { l.hm.emissiveIntensity = on * 1.5; l.gl.visible = on > 0.3; });
  const m = early ? t : end ? startCurve(t, S.akhir) + 40 : 40;
  city.cars.forEach((c) => {
    const s = c.s0 + c.v * m * c.dir, pos = ((s % 104) + 104) % 104 - 52;
    if (c.alongX) { c.group.position.set(pos, 0, c.lane); c.group.rotation.y = c.dir > 0 ? 0 : Math.PI; }
    else { c.group.position.set(c.lane, 0, pos); c.group.rotation.y = c.dir > 0 ? -Math.PI / 2 : Math.PI / 2; }
    c.head.emissiveIntensity = on * 1.3; c.tail.emissiveIntensity = on * 0.9; c.beam.visible = on > 0.3;
  });
  city.liftMat.emissiveIntensity = on;
  city.chipMat.emissiveIntensity = 0; city.chipGlow.visible = false; city.chipRing.visible = false;
  city.spkRing.material.opacity = 0; city.traceGlowM.opacity = 0;
  city.traces.forEach((tr) => tr.pulses.forEach((p) => (p.visible = false)));
  // sensor dots: alive (cyan + radar ring) ... blind (red cross) ... faint again for "semua benda" ... alive at the end
  const offAt = (d) => tk.tiba + 0.5 + d * 0.026;
  city.dots.forEach((d, i) => {
    let vis = false, sc = d.s, op = 1;
    if (early) { vis = t < offAt(d.d); sc = d.s * pop(t, 0.15 + d.d * 0.01, 0.35) * (1 + 0.15 * Math.sin(t * 4 + d.d)); }
    else if (end) { const a = S.akhir + 0.3 + d.d * 0.02; vis = t >= a; sc = d.s * pop(t, a, 0.35) * (1 + 0.15 * Math.sin(t * 4 + d.d)); }
    else { const a = tk.semua8 - 0.1 + d.d * 0.012; vis = t >= a; sc = d.s * 0.7 * pop(t, a, 0.35); op = 0.55 + 0.25 * Math.sin(t * 5 + d.d); }
    d.m.visible = vis; d.m.scale.setScalar(Math.max(0.001, sc)); d.m.material.opacity = op;
    const r = radar.rings[i]; const live = vis && (early || end);
    r.r.visible = live;
    if (live) { const u = ((t + r.ph) % 1.6) / 1.6; r.r.scale.setScalar(r.s * (0.6 + u * 1.8)); r.r.material.opacity = (1 - u) * 0.9; }
    const x = radar.xs[i]; const xa = offAt(d.d); x.x.visible = early && t >= xa; x.x.scale.setScalar(x.s * pop(t, xa, 0.3));
  });

  // the question: one sensor chip floating over the dark city
  const inQ = t >= S.soalan && t < S.deria;
  qChip.g.visible = inQ; qChip.g.position.copy(CHIP_AT).add(V(0, Math.sin(t * 1.5) * 0.4, 0)); qChip.g.rotation.y = t * 0.35;
  qChip.g.scale.setScalar(pop(t, S.soalan + 0.2, 0.4)); qChip.glow.material.opacity = 0.6 + 0.3 * Math.sin(t * 5);
  chipWhat.visible = inQ && t >= tk.apa8 - 0.1; chipWhat.position.set(0, 21, 0); chipWhat.scale.setScalar(6 * pop(t, tk.apa8 - 0.1, 0.35));
}

// ---------------------------------------------------------------- phone: finger taps, nothing happens; the screen itself is a sensor
function statePhone(t) {
  const presses = [tk.sentuh - 0.05, tk.takde - 0.1, tk.apa3 + 0.05];
  let press = 0; presses.forEach((p) => (press = Math.max(press, bump(t, p, 0.32))));
  const away = (1 - span(t, S.phone, tk.sentuh - 0.25)) * 5 + span(t, tk.skrin2 - 0.4, tk.skrin2 + 0.2) * 6;
  ph.hand.position.set(-0.6, 3.4, 0.26 + (1 - press) * 0.9 + away);
  ph.hand.visible = away < 5.9;
  let ring = 0, rs = 0; presses.forEach((p) => { const u = (t - p - 0.12) / 0.5; if (u > 0 && u < 1) { ring = 1 - u; rs = 0.8 + u * 1.6; } });
  desk.tap.material.opacity = ring * 0.9; desk.tap.scale.setScalar(Math.max(0.01, rs));
  desk.scrMat.map = desk.scrMat.map; // home screen never reacts
  desk.what.position.set(3.6, 8.9, 0.6); desk.what.visible = t >= tk.jadi3 - 0.1 && t < S.pintu; desk.what.scale.setScalar(1.8 * pop(t, tk.jadi3 - 0.1, 0.3));
  desk.man.look(t > tk.jadi3 ? Math.sin(t * 3) * 0.4 : 0.2);
  const red = t >= tk.sensor3 - 0.2;
  ph.grid.material.map = red ? SX.gridRed : SX.gridCyan;
  ph.grid.material.opacity = span(t, tk.skrin2 - 0.15, tk.skrin2 + 0.45) * (red && flick(t, tk.sensor3 - 0.2, tk.sensor3 + 0.15) ? 0.4 : 0.95);
  ph.grid.position.z = 0.245 + span(t, tk.skrin2 - 0.15, tk.skrin2 + 0.45) * 0.25;
  ph.x.visible = red; ph.x.scale.setScalar(1.6 * pop(t, tk.sensor3 - 0.2, 0.3));
}

// ---------------------------------------------------------------- mall: the door sensor is blind, the door never opens
function stateMall(t) {
  const beamOn = t < S.pintu + 0.55 || (t < S.pintu + 1.0 && flick(t, S.pintu + 0.55, S.pintu + 1.0));
  mall.beam.visible = beamOn; mall.beam.material.opacity = 0.22 + 0.06 * Math.sin(t * 8);
  mall.ledM.emissive.set(beamOn ? "#22C55E" : "#FF4D5E"); mall.ledM.emissiveIntensity = beamOn ? 1.4 : 0.3;
  const k = clamp01((t - S.pintu) / (tk.terbukak - 0.05 - S.pintu)), walkZ = lerp(11, 0.75, 1 - Math.pow(1 - k, 1.6));
  const back = bump(t, tk.terbukak - 0.05, 0.45) * 0.55;
  mall.man.obj.position.set(0.3, 0, walkZ + back); mall.man.obj.rotation.y = Math.PI;
  mall.man.walk(t, k < 1); if (k >= 1) mall.man.obj.position.y = 0;
  mall.man.look(t > tk.terbukak + 0.3 ? Math.sin(t * 2.5) * 0.5 : 0);
  mall.doors.forEach((d, i) => (d.position.z = -0.6 + (t > tk.terbukak - 0.05 && t < tk.terbukak + 0.25 ? Math.sin(t * 70 + i) * 0.03 : 0)));
  mall.bang.visible = t >= tk.terbukak + 0.15; mall.bang.position.set(0.3, 4.6, walkZ + back); mall.bang.scale.setScalar(1.6 * pop(t, tk.terbukak + 0.15, 0.3));
  mall.x.visible = t >= tk.sebab4 - 0.05; mall.x.scale.setScalar(1.4 * pop(t, tk.sebab4 - 0.05, 0.3));
  mall.eye.visible = t >= tk.nampak - 0.25; mall.eye.scale.setScalar(2.0 * pop(t, tk.nampak - 0.25, 0.3));
  mall.others.forEach((p, i) => p.look(Math.sin(t * 0.9 + i) * 0.5));
}

// ---------------------------------------------------------------- parking: the beeps stop, the car keeps reversing ... dum!
function stateParking(t) {
  const H = park.hero, CONTACT = -3.98;
  const k = clamp01((t - S.parking - 0.1) / (tk.dum - S.parking - 0.1));
  const x = t < tk.dum ? lerp(3.6, CONTACT, k) : CONTACT + bump(t, tk.dum, 0.35) * 0.3;
  H.group.position.set(x, 0, 0); H.group.rotation.z = t >= tk.dum ? Math.sin((t - tk.dum) * 40) * 0.03 * Math.exp(-(t - tk.dum) * 5) : 0;
  H.head.emissiveIntensity = 0.6; H.tail.emissiveIntensity = 1.0;
  const sensing = t < tk.sensor5 + 0.25;
  park.dotM.emissiveIntensity = sensing ? 1.2 : 0;
  park.arcs.forEach((a, i) => {
    a.visible = sensing && t > S.parking + 0.2;
    const u = ((t * 1.6 + i / 3) % 1);
    a.position.set(x - 1.9 - u * 1.2, 0.75, 0); a.scale.setScalar(0.6 + u * 2.4); a.material.opacity = (1 - u) * 0.9;
  });
  park.x.visible = t >= tk.diam - 0.05; park.x.scale.setScalar(1.2 * pop(t, tk.diam - 0.05, 0.3));
  park.pole.rotation.z = 0.32 * span(t, tk.dum, tk.dum + 0.18);
  park.burst.visible = t >= tk.dum && t < tk.dum + 0.7; park.burst.scale.setScalar(3.2 * pop(t, tk.dum, 0.18) * (1 - 0.6 * span(t, tk.dum + 0.3, tk.dum + 0.7)));
  park.burst.material.opacity = 1 - span(t, tk.dum + 0.35, tk.dum + 0.7);
}

// ---------------------------------------------------------------- kitchen: smoke fills the house, the alarm stays silent
function stateKitchen(t) {
  kit.fire.scale.setScalar(1.6 + 0.3 * Math.sin(t * 13) + 0.2 * Math.sin(t * 7.3));
  const P0 = V(-3, 3.8, -5.4);
  kit.puffs.forEach((p) => {
    const born = S.dapur - 1.2 + p.d, k = clamp01((t - born) / 3.2);
    p.s.visible = t >= born;
    if (!p.s.visible) return;
    const fx = (p.r0 - 0.5) * 18 + 1.5, fy = 3.6 + p.r1 * 4.2, fz = (p.r2 - 0.2) * 9;
    p.s.position.set(P0.x + fx * k, P0.y + fy * Math.sqrt(k) * 0.9, P0.z + fz * k);
    p.s.scale.setScalar(1.0 + k * 4.2 + 0.2 * Math.sin(t * 2 + p.r0 * 9)); p.s.material.opacity = 0.65 * clamp01((t - born) / 0.4);
  });
  const hz = span(t, tk.walaupun - 0.2, tk.penuh + 0.6);
  kit.haze.visible = hz > 0.01; kit.haze.scale.setScalar(34); kit.haze.material.opacity = hz * 0.75;
  const alive = t < tk.alarm - 0.05;
  kit.ledM.emissive.set(alive ? "#22C55E" : "#334155"); kit.ledM.emissiveIntensity = alive ? (Math.floor(t * 2) % 2 ? 1.6 : 0.4) : (flick(t, tk.alarm - 0.05, tk.alarm + 0.35) ? 0.8 : 0);
  kit.x.visible = t >= tk.senyap - 0.05; kit.x.scale.setScalar(1.3 * pop(t, tk.senyap - 0.05, 0.3));
  kit.cook.look(t > tk.walaupun ? Math.sin(t * 7) * 0.25 : -0.3);
  kit.cook.body.rotation.x = t > tk.walaupun ? Math.max(0, Math.sin(t * 9)) * 0.15 : 0;
}

// ---------------------------------------------------------------- sky: the altimeter spins, the plane cannot tell its height
function stateSky(t) {
  const dt = t - S.langit;
  sky.clouds.forEach((c) => { let x = c.x0 - Math.max(0, dt) * 7; x = ((x + 40) % 80 + 80) % 80 - 40; c.c.position.x = x; });
  sky.plane.position.y = 5 + Math.sin(t * 1.3) * 0.25; sky.plane.rotation.set(Math.sin(t * 0.9) * 0.05, -0.45, Math.sin(t * 1.1) * 0.03);
  const blink = Math.floor(t * 2.5) % 2 === 0; sky.lightR.visible = blink; sky.lightG.visible = !blink;
  const lost = t >= tk.tak7 - 0.1;
  sky.needle.material.rotation = lost ? -(t - tk.tak7) * 11 - Math.sin(t * 17) * 0.6 : 0.6 + Math.sin(t * 1.4) * 0.12;
  sky.dial.material.color.set(lost && Math.floor(t * 6) % 2 ? "#ffb4bc" : "#ffffff");
  sky.line.material.opacity = !lost ? 0.75 : flick(t, tk.tak7 - 0.1, tk.tak7 + 0.6) ? 0.5 : 0;
  sky.line.position.y = sky.plane.position.y - 3.3;
  sky.what.visible = t >= tk.setinggi - 0.15; sky.what.scale.setScalar(1.9 * pop(t, tk.setinggi - 0.15, 0.3));
}

// ---------------------------------------------------------------- lab: sensor = senses -> electric signal -> chip; without it the chip is blind
function stateLab(t) {
  const L = lab, SP = V(-7, 0.6, 0);
  const blind = t >= tk.sensor11 - 0.1;
  L.S.glow.visible = !blind || flick(t, tk.sensor11 - 0.1, tk.sensor11 + 0.4);
  const flare = Math.max(bump(t, tk.deria - 0.1, 0.6), bump(t, tk.cip9, 0.7), ...[tk.cahaya, tk.sentuhan, tk.haba, tk.gerakan].map((a) => bump(t, a + 0.2, 0.5)));
  L.S.glow.scale.setScalar(3.2 * (1 + flare * 0.6)); L.S.glow.position.y = 0.9; L.S.glow.material.opacity = blind ? 0.4 : 0.55 + flare * 0.45;
  L.sX.visible = blind; L.sX.scale.setScalar(1.6 * pop(t, tk.sensor11 - 0.1, 0.3));
  // senses (eye, ear, skin) pop around the sensor, then fold into the little chip
  const sa = [tk.mata - 0.1, tk.telinga - 0.1, tk.kulit - 0.1];
  L.senses.forEach((s, i) => {
    const fold = span(t, tk.cip9 - 0.1, tk.cip9 + 0.45);
    s.s.visible = t >= sa[i] && t < tk.cip9 + 0.45 && t < S.isyarat;
    s.s.position.copy(s.p).lerp(SP, fold); s.s.scale.setScalar(2.4 * pop(t, sa[i], 0.3) * (1 - fold * 0.8));
    const b = L.beams[i]; b.visible = s.s.visible && fold < 0.9;
    if (b.visible) { const a = s.s.position.clone(), d = SP.clone().sub(a); b.position.copy(a).addScaledVector(d, 0.5); b.scale.set(1, d.length(), 1); b.quaternion.setFromUnitVectors(V(0, 1, 0), d.clone().normalize()); b.material.opacity = 0.5 + 0.3 * Math.sin(t * 9 + i); }
  });
  // inputs (light, touch, heat, motion) fly into the sensor
  const ia = [tk.cahaya, tk.sentuhan, tk.haba, tk.gerakan];
  L.inputs.forEach((s, i) => {
    const a = ia[i] - 0.35, k = span(t, a + 0.25, a + 0.85);
    s.s.visible = t >= a && k < 1 && t < S.otak;
    s.s.position.copy(s.from).lerp(SP, k); s.s.scale.setScalar(2.0 * pop(t, a, 0.25) * (1 - k * 0.7));
  });
  // electric pulses along the three wires, until the sensor goes blind
  const flowing = t >= SIG0 && t < tk.sensor11 - 0.1;
  L.wires.forEach((w, wi) => {
    w.pulses.forEach((p, j) => {
      const u = (t - SIG0) * 0.42 - j * 0.25 - wi * 0.06;
      p.visible = flowing && u > 0; if (!p.visible) return;
      p.position.copy(L.pointAt(w, u % 1)).add(V(0, 0.15, 0));
    });
    const a = tk.sensor11 + wi * 0.25, cut = t >= a;
    w.segs.forEach((s) => s.mat.color.set(!cut ? "#d4a63a" : t < a + 0.45 && Math.floor(t * 12) % 2 ? "#FF4D5E" : t < a + 0.45 ? "#d4a63a" : "#3f3f46"));
  });
  // the chip ("brain") lights up as signals arrive; without senses it flickers, lost
  const lit = span(t, SIG0 + 1.8, SIG0 + 2.4);
  const lost = t >= tk.tahu11 - 0.1;
  L.bMat.emissiveIntensity = lost ? (Math.floor(t * 9) % 3 ? 0.15 : 0.6) : lit * 0.9;
  L.bGlow.visible = lit > 0.02 || t >= S.otak; L.bGlow.material.opacity = lost ? (Math.floor(t * 9) % 3 ? 0.2 : 0.6) : 0.25 + lit * 0.65;
  L.bRing.visible = t >= tk.faham - 0.1 && t < S.otak; L.bRing.scale.setScalar(6 * (1 + 0.6 * ((t - tk.faham) % 0.8))); L.bRing.material.opacity = 1 - ((t - tk.faham) % 0.8) / 0.8;
  L.brainIc.visible = t >= tk.otak - 0.15; L.brainIc.scale.setScalar(3.0 * pop(t, tk.otak - 0.15, 0.3));
  L.eyeX.visible = L.xMark.visible = t >= tk.mata11 - 0.15; L.eyeX.scale.setScalar(2.0 * pop(t, tk.mata11 - 0.15, 0.3)); L.xMark.scale.setScalar(1.0 * pop(t, tk.mata11, 0.3));
  L.what.visible = lost; L.what.scale.setScalar(2.2 * pop(t, tk.tahu11 - 0.1, 0.3));
}

function draw(t) {
  document.getElementById("iso-wrap").style.opacity = "1";
  frame(shotAt(t), t);
  stateCity(t); statePhone(t); stateMall(t); stateParking(t); stateKitchen(t); stateSky(t); stateLab(t);
  renderer.render(scene, cam);
}
window.YA_ISO = { draw };
window.addEventListener("hf-seek", (e) => draw(e.detail.time));
window.__hf = window.__hf || {}; window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady.iso = renderer.compileAsync ? renderer.compileAsync(scene, cam).catch(() => {}) : Promise.resolve();
draw(0);
