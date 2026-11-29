// Isometric 3D world for "Apa Jadi Kalau Semua Kereta Jadi Self-Driving?" (#12, built on the #08 steady template).
// STEADY pacing: one script line = one scene = one place, one main action, one smooth camera move.
// Pure function of timeline time: draw(t) runs on every hf-seek with absolute seconds.
import * as THREE from "../vendor/three.module.js";
import * as K from "./kit.js";
import { buildCity } from "./elec.js";
import { DT, addCityAV, buildCabin, buildHighway, buildOffice, buildDepot, buildRain } from "./drive.js";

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
const CT = V(0, 0, 0), KB = V(300, 0, 0), HW = V(600, 0, 0), OF = V(900, 0, 0), DP = V(1200, 0, 0), RN = V(1500, 0, 0);
const city = buildCity(scene, CT), cab = buildCabin(scene, KB), hw = buildHighway(scene, HW), of = buildOffice(scene, OF), dp = buildDepot(scene, DP), rn = buildRain(scene, RN);
// the #08 plaza props are not part of this story: hide the opened phone + its table, beacon and "?"
city.ph.visible = false; city.beacon.visible = false; city.what.visible = false;
city.group.children.forEach((m) => { if (m.isMesh && m.geometry.type === "BoxGeometry" && Math.abs(m.position.y - 0.45) < 1e-3 && m.position.x === 0 && m.position.z === 0) m.visible = false; });
// see-through city: anything tall standing between the camera and the subject is hidden while the camera is close
const OCC = city.group.children.filter((c) => c.visible).map((c) => { const bb = new THREE.Box3().setFromObject(c); return { c, ctr: bb.getCenter(new THREE.Vector3()), top: bb.max.y, r: Math.max(bb.max.x - bb.min.x, bb.max.z - bb.min.z) / 2 }; }).filter((o) => o.top > 1.4 && o.r < 20);
const av = addCityAV(city), hero = av.hero;

// ---------------------------------------------------------------- key times (one main action per scene)
const tk = {
  sd1: WD(1, "Self"),
  orang2: WD(2, "orang"), stereng2: WD(2, "stereng"), bergerak2: WD(2, "bergerak"), sendiri2: WD(2, "sendiri"),
  stereng3: WD(3, "stereng"), pedal: WD(3, "pedal"), korang3: WD(3, "Korang"), tidur: WD(3, "tidur"), makan: WD(3, "makan"), kerja3: WD(3, "kerja"),
  potong: WD(4, "potong"), brek: WD(4, "brek"), mengejut: WD(4, "mengejut"), semua4: WD(4, "Semua"), tenang: WD(4, "tenang"),
  kerja5: WD(5, "kerja"), parking: WD(5, "parking"), terus5: WD(5, "terus"), ambil: WD(5, "ambil"),
  lorry: WD(6, "lorry"), teksi: WD(6, "teksi"), kereta6: WD(6, "kereta"), ehail: WD(6, "e-hailing"), takde6: WD(6, "takde"), pemandu6: WD(6, "pemandu"), hilang: WD(6, "hilang"),
  hujan: WD(7, "hujan"), lebat: WD(7, "lebat"), berhenti: WD(7, "berhenti"), tak7: WD(7, "tak"), nampak7: WD(7, "nampak"),
  macam: WD(8, "macam"), nampak8: WD(8, "nampak"), mata8: WD(8, "mata"),
  robot: WD(9, "robot"), sebenarnya: WD(9, "Sebenarnya"), sendiri9: WD(9, "sendiri"), mata9: WD(9, "mata"),
  kamera: WD(10, "Kamera"), radar: WD(10, "radar"), laser: WD(10, "laser"), scan: WD(10, "scan"), komputer: WD(10, "komputer"), teka: WD(10, "teka"),
  jadi11: WD(11, "Jadi"), mengantuk: WD(11, "mengantuk"), phone11: WD(11, "phone"), tapi11: WD(11, "tapi"), belajar: WD(11, "belajar"),
};
const PLAZA = [1, 0.9, -1], ISO = [1, 0.82, 1], TOP = [0.55, 2.4, 0.7], HIGH = [1, 1.1, 1];

// ---------------------------------------------------------------- city traffic (always flowing)
const cityCarPos = (c, t) => {
  const s = c.s0 + c.v * t * c.dir, pos = ((s % 104) + 104) % 104 - 52;
  return c.alongX ? V(pos, 0, c.lane) : V(c.lane, 0, pos);
};
const C0 = av.cars[0];
const HERO = V(-1.2, 0, 7.3);
const heroX = (t) => (t < tk.jadi11 ? -1.2 : -1.2 + 1.6 * Math.max(0, Math.min(t - tk.jadi11, 1.5)) ** 2 / 3 + (t > tk.jadi11 + 1.5 ? 1.6 * (t - tk.jadi11 - 1.5) : 0));

const SHOTS = [
  // crane down from the morning city onto one moving car: nobody in the driver seat
  { t0: 0, follow: (t) => { const k = span(t, 0.2, 2.9); const p = cityCarPos(C0, t).add(V(0, 0.7, 0)); return { p: V(0, 6, 0).lerp(p, k), h: lerp(46, 7, k), d: V(0.55, 1.5 - 0.3 * k, 0.75) }; }, bg: "#cfe8f7", night: 0.05 },
  // same city, continuous pull-out: every car drives itself
  { t0: S.sendiri, follow: (t) => { const k = span(t, S.sendiri + 0.6, tk.sendiri2 + 0.4); const p = cityCarPos(C0, t).add(V(0, 0.7, 0)); return { p: p.lerp(V(0, 4, 0), k), h: lerp(7, 50, k), d: V(0.55, 1.2 + 0.3 * k, 0.75) }; }, bg: "#cfe8f7", night: 0.05 },
  { t0: S.kabin, from: { p: KB.clone().add(V(-0.4, 3.4, 0)), h: 23 }, to: { p: KB.clone().add(V(-0.8, 3.2, 0)), h: 18.5 }, dir: [1, 1.1, 0.85], bg: "#e6eef8", night: 0.05 },
  { t0: S.lebuh, follow: (t) => { const dt = t - S.lebuh; return { p: HW.clone().add(V(HW_V * dt * 0.92 + 6, 0, 1.2)), h: lerp(30, 26, span(t, S.lebuh, S.pejabat)), d: V(0.55, 0.85, 1).normalize() }; }, bg: "#cfe8f7", night: 0.05, shake: [tk.mengejut, 0.15, 0.3] },
  { t0: S.pejabat, follow: (t) => { const x = ofCarX(t); return { p: OF.clone().add(V(-1 + 0.9 * Math.max(0, x - 2), 2.2, 0)), h: lerp(29, 27, span(t, S.pejabat, S.depoh)), d: V(...ISO) }; }, bg: "#cfe8f7", night: 0.05 },
  { t0: S.depoh, from: { p: DP.clone().add(V(0, 2.4, 1)), h: 42 }, to: { p: DP.clone().add(V(0, 2.4, 1)), h: 36 }, dir: [0.35, 0.6, 1], bg: "#e8e2d8", night: 0.1, shake: [tk.hilang, 0.25, 0.4] },
  { t0: S.hujan, follow: (t) => { const x = rnCarX(t); return { p: RN.clone().add(V(x + 1.5, 1, -0.8)), h: lerp(19, 13, span(t, S.hujan, S.soalan)), d: V(0.75, 0.75, 1).normalize() }; }, bg: "#0b1426", night: 0.8 },
  { t0: S.soalan, from: { p: HERO.clone(), h: 64 }, to: { p: HERO.clone(), h: 24 }, dir: TOP, bg: "#2a4677", night: 0.45 },
  // continuous: from the top view down into the hero car
  { t0: S.mata, from: { p: HERO.clone(), h: 24, dir: TOP }, to: { p: HERO.clone().add(V(0.2, 0.7, 0)), h: 5.6, dir: PLAZA }, zoom: 2.4, drift: 0.96, bg: "#2a4677", night: 0.45 },
  { t0: S.scan, from: { p: HERO.clone().add(V(0.2, 0.7, 0)), h: 5.4 }, to: { p: HERO.clone().add(V(2.4, 0.4, 1.0)), h: 12 }, dir: PLAZA, bg: "#24406f", night: 0.5 },
  // continuous: long pull-out back to the whole city at night, all cars flowing with their scan rings
  { t0: S.pemandu, from: { p: HERO.clone().add(V(2.4, 0.4, 1.0)), h: 12, dir: PLAZA }, to: { p: V(0, 3, 0), h: 62, dir: HIGH }, zoom: 3.4, drift: 0.97, bg: "#0d1a38", night: 0.85 },
  { t0: S.akhir, from: { p: V(0, 3, 0), h: 60 }, to: { p: V(0, 3, 0), h: 55 }, dir: HIGH, fy: 0.16, bg: "#0d1a38", night: 0.85 },
];
SHOTS.forEach((s, i) => (s.t1 = i + 1 < SHOTS.length ? SHOTS[i + 1].t0 : T.total));
function shotAt(t) { let s = SHOTS[0]; for (const x of SHOTS) if (t >= x.t0) s = x; return s; }
const val = (v, t) => (typeof v === "function" ? v(t) : v);

const camDir = new THREE.Vector3();
let viewTarget = new THREE.Vector3();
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
  } else if (s.follow) { const f = s.follow(t); target = f.p; h = f.h; camDir.copy(f.d).normalize(); }
  else {
    const k = ease(u) * 0.6 + u * 0.4;
    target = s.from.p.clone().lerp(s.to.p, k); h = lerp(s.from.h, s.to.h, k);
    camDir.set(...s.dir).normalize();
  }
  target.y -= (s.fy || 0) * h;
  target.add(shakeVec(s.shake, t, h));
  viewTarget.copy(target);
  cam.position.copy(target).addScaledVector(camDir, 400); cam.up.set(0, 1, 0); cam.lookAt(target);
  const w = h * W / H; cam.left = -w / 2; cam.right = w / 2; cam.top = h / 2; cam.bottom = -h / 2; cam.updateProjectionMatrix();
  sun.position.copy(target).add(V(-35, 60, 30)); sun.target.position.copy(target);
  const sc = sun.shadow.camera, r = Math.max(h, w) * 0.85;
  sc.left = -r; sc.right = r; sc.top = r; sc.bottom = -r; sc.near = 1; sc.far = 260; sc.updateProjectionMatrix();
  scene.background.set(val(s.bg, t));
  const night = val(s.night, t) || 0; hemi.intensity = lerp(1.15, 0.35, night); sun.intensity = lerp(2.5, 0.35, night);
  return { h, night };
}
const pop = (t, a, d = 0.3) => Math.max(0.001, K.backOut(clamp01((t - a) / d)));
const flick = (t, a, b) => t >= a && t < b && Math.floor(t * 14) % 3 !== 0;
const showPop = (spr, t, a, b, size, d = 0.3) => { spr.visible = t >= a && t < b; if (spr.visible) spr.scale.setScalar(size * pop(t, a, d)); };
// a screen-anchored icon placed in world space: offset (sx, sy) in view-heights from the view centre
const right = new THREE.Vector3(), up = new THREE.Vector3();
function place(spr, h, sx, sy) {
  right.set(0, 1, 0).cross(camDir).normalize(); up.copy(camDir).cross(right).normalize();
  spr.position.copy(viewTarget).addScaledVector(right, sx * h).addScaledVector(up, sy * h).addScaledVector(camDir, 30);
  spr.position.sub(spr.parent.getWorldPosition(new THREE.Vector3()));
}

// ---------------------------------------------------------------- city
function lightCar(c, on) { c.head.emissiveIntensity = on * 1.2; c.tail.emissiveIntensity = on * 0.6 + 0.2; c.beam.visible = on > 0.3; }
function cutaway(h) {
  const on = h < 30, hw = (h * W / H) / 2, hh = h / 2;
  const rt = new THREE.Vector3(0, 1, 0).cross(camDir).normalize(), upv = camDir.clone().cross(rt).normalize();
  OCC.forEach((o) => {
    if (!on) { o.c.visible = true; return; }
    const base = o.ctr.clone().setY(0).sub(viewTarget), topv = base.clone().setY(o.top - viewTarget.y);
    const along = Math.max(base.dot(camDir), topv.dot(camDir)), x = base.dot(rt);
    const y0 = base.dot(upv), y1 = topv.dot(upv);
    const hit = Math.abs(x) < hw + o.r && Math.max(y0, y1) > -hh - o.r && Math.min(y0, y1) < hh + o.r;
    o.c.visible = !(along > 2 && hit);
  });
}
function stateCity(t, h, night) {
  cutaway(t < S.kabin || t >= S.soalan ? h : 99);
  const lit = lerp(0.15, 0.95, clamp01((night - 0.1) / 0.5));
  city.blds.forEach((b) => (b.mat.emissiveIntensity = lit));
  city.houses.forEach((b) => (b.mat.emissiveIntensity = lit));
  city.lamps.forEach((l) => { l.hm.emissiveIntensity = lit * 1.4; l.gl.visible = night > 0.3; });
  const heroTime = t >= S.soalan;
  av.cars.forEach((c, i) => {
    const p = cityCarPos(c, t);
    c.group.position.copy(p);
    c.group.rotation.y = c.alongX ? (c.dir > 0 ? 0 : Math.PI) : (c.dir > 0 ? -Math.PI / 2 : Math.PI / 2);
    c.group.visible = !(heroTime && (i === 4 || i === 8)); // the hero takes their lane later in the story
    lightCar(c, night > 0.3 ? 1 : 0.3);
    c.steer.rotation.x = Math.sin(t * 1.3 + i) * 0.25; // the wheel turns by itself
    // wheel icons over every car: appear on "orang", crossed on "stereng"; scan rings on "sendiri"
    const a = tk.orang2 - 0.1 + i * 0.03, dead = tk.stereng2 + i * 0.04;
    const icS = 0.06 * h, onIc = t >= a && t < S.kabin;
    c.ic.visible = onIc; c.x.visible = onIc && t >= dead;
    if (onIc) {
      const pp = p.clone().add(V(0, 1.6 + 0.025 * h, 0));
      c.ic.position.copy(pp); c.ic.scale.setScalar(icS * pop(t, a, 0.3) * (t >= dead ? 1 - 0.6 * span(t, dead + 0.4, dead + 1.0) : 1));
      c.ic.material.opacity = t >= dead ? 1 - span(t, dead + 0.4, dead + 1.0) : 1;
      c.x.position.copy(pp).add(V(0.012 * h, -0.012 * h, 0.012 * h)); c.x.scale.setScalar(icS * 0.45 * pop(t, dead, 0.25)); c.x.material.opacity = c.ic.material.opacity;
    }
    const ringOn = (t >= tk.sendiri2 - 0.2 + i * 0.03 && t < S.kabin) || t >= S.pemandu + 0.5 + i * 0.05;
    c.scanMat.opacity = ringOn ? (0.55 + 0.2 * Math.sin(t * 4 + i)) : 0;
    c.scan.scale.setScalar(ringOn ? 6 * (t < S.kabin ? pop(t, tk.sendiri2 - 0.2 + i * 0.03, 0.5) : pop(t, S.pemandu + 0.5 + i * 0.05, 0.5)) * (1 + 0.08 * Math.sin(t * 3 + i)) : 0.01);
  });
}

// ---------------------------------------------------------------- the hero at the crossing (question -> eyes -> scan -> new driver)
const pedPath = [
  { a: V(3.1, 0.1, 10.6), b: V(3.1, 0.1, 5.6), t0: S.mata + 0.4, d: 7.5 },
  { a: V(4.1, 0.1, 5.7), b: V(4.1, 0.1, 10.4), t0: S.mata + 1.6, d: 7.5 },
  { a: V(-6.8, 0.1, 5.9), b: V(-1.0, 0.1, 5.9), t0: S.mata, d: 9 },
];
const pedPos = (k, t) => { const p = pedPath[k]; return p.a.clone().lerp(p.b, clamp01((t - p.t0) / p.d)); };
function stateHero(t, h) {
  const on = t >= S.soalan;
  hero.group.visible = on; av.zebra.visible = true;
  av.peds.forEach((p, k) => { p.obj.visible = t >= S.soalan; const q = pedPos(k, t); p.obj.position.copy(q); const dir = pedPath[k].b.clone().sub(pedPath[k].a); p.obj.rotation.y = Math.atan2(dir.x, dir.z); p.walk(t, t > pedPath[k].t0 && t < pedPath[k].t0 + pedPath[k].d); p.obj.position.y = 0.1 + (t > pedPath[k].t0 && t < pedPath[k].t0 + pedPath[k].d ? Math.abs(Math.sin(t * 14)) * 0.04 : 0); });
  if (!on) { av.dots.forEach((d) => (d.m.visible = false)); av.arrows.forEach((a) => (a.material.opacity = 0)); [av.myth, av.mythX, av.eyeIc, av.what, ...Object.values(av.ends)].forEach((s) => (s.visible = false)); return; }
  hero.group.position.set(heroX(t), 0, HERO.z);
  lightCar(hero, 1);
  // "?" over the car in the top view
  showPop(av.what, t, tk.macam - 0.05, S.mata + 1.2, 0.16 * h, 0.35);
  av.what.position.copy(HERO).add(V(0, 3 + Math.sin(t * 3) * 0.2, 0)); av.what.material.opacity = 1 - span(t, S.mata + 0.4, S.mata + 1.2);
  // the myth: a robot holding the wheel, crossed on "Sebenarnya"
  const robOn = t < tk.sebenarnya + 0.9;
  av.rob.group.visible = robOn; av.rob.group.scale.setScalar(t < tk.sebenarnya + 0.3 ? 1 : 1 - span(t, tk.sebenarnya + 0.3, tk.sebenarnya + 0.9) + 0.001);
  hero.steer.rotation.x = t < tk.sebenarnya ? 0.15 * Math.sin(t * 2) : 0.2 * Math.sin(t * 1.3);
  showPop(av.myth, t, tk.robot - 0.1, tk.mata9 - 0.2, 0.17 * h, 0.35); place(av.myth, h, -0.12, 0.2); av.myth.material.opacity = 1 - span(t, tk.sebenarnya + 0.5, tk.sebenarnya + 1.0);
  showPop(av.mythX, t, tk.sebenarnya - 0.05, tk.sebenarnya + 1.0, 0.08 * h, 0.25); place(av.mythX, h, -0.06, 0.15); av.mythX.material.opacity = av.myth.material.opacity;
  // sensors light up on "sendiri ... jadi mata"
  const sen = span(t, tk.sendiri9 - 0.2, tk.mata9);
  hero.senM.emissiveIntensity = 0.25 + 1.6 * sen * (0.85 + 0.15 * Math.sin(t * 8));
  hero.senGlow.visible = sen > 0.05; hero.senGlow.scale.setScalar(1.6 * sen * (1 + 0.1 * Math.sin(t * 6)));
  showPop(av.eyeIc, t, tk.mata9 - 0.1, S.pemandu + 0.6, 0.15 * h, 0.35); place(av.eyeIc, h, 0, 0.2); av.eyeIc.material.opacity = 1 - span(t, S.scan + 1.2, S.scan + 1.8);
  // scan: camera cone, radar arcs, lidar rings, point dots, prediction arrows
  const camK = span(t, tk.kamera - 0.1, tk.kamera + 0.4) * (1 - span(t, S.pemandu + 0.8, S.pemandu + 2));
  av.coneM.opacity = 0.16 * camK; av.cone.visible = camK > 0.01;
  av.radarArcs.forEach((m, i) => { const st = tk.radar - 0.1; const on = t >= st && t < S.pemandu + 2; m.visible = on; if (!on) return; const u = ((t - st) * 0.8 + (i % 3) / 3) % 1; m.scale.setScalar(0.5 + u * 5); m.material.opacity = 0.8 * (1 - u) * (1 - span(t, S.pemandu + 0.8, S.pemandu + 2)); });
  av.lidarRings.forEach((m, i) => { const st = tk.laser - 0.1; const on = t >= st && t < S.pemandu + 2; m.visible = on; if (!on) return; const u = ((t - st) * 0.6 + i / 3) % 1; m.scale.setScalar(0.8 + u * 9); m.material.opacity = 0.85 * (1 - u) * (1 - span(t, S.pemandu + 0.8, S.pemandu + 2)); });
  hero.lidar.rotation.y = t * 6;
  const targets = [];
  av.peds.forEach((p, k) => { for (let j = 0; j < 14; j++) targets.push(pedPos(k, t).add(V(Math.sin(j * 2.3) * 0.18, 0.15 + (j / 14) * 1.0, Math.cos(j * 2.3) * 0.18))); });
  av.cars.forEach((c, i) => { if (!c.group.visible) return; const p = c.group.position; if (p.distanceTo(HERO) < 9) for (let j = 0; j < 8; j++) targets.push(p.clone().add(V((j % 4 - 1.5) * 0.45, 0.4 + (j > 3 ? 0.35 : 0), (j % 2 ? 0.4 : -0.4)))); });
  for (let j = 0; j < 16; j++) targets.push(V(-6 + j * 0.8, 0.12, 9.75)); // kerb line ahead
  const dotsOn = t >= tk.scan - 0.1 && t < S.pemandu + 1.6;
  av.dots.forEach((d, j) => { const q = targets[j]; d.m.visible = dotsOn && !!q && t >= tk.scan - 0.1 + (j % 30) * 0.02; if (d.m.visible) { d.m.position.copy(q); d.m.scale.setScalar(0.8 + 0.3 * Math.sin(t * 9 + j)); } });
  // arrows: where each pedestrian and the nearest car will be next
  const arrK = span(t, tk.teka - 0.1, tk.teka + 0.4) * (1 - span(t, S.pemandu + 0.8, S.pemandu + 1.8));
  av.arrows.forEach((a, k) => {
    a.material.opacity = 0.95 * arrK; a.visible = arrK > 0.01; if (!a.visible) return;
    if (k < 3) { const dir = pedPath[k].b.clone().sub(pedPath[k].a).normalize(); a.position.copy(pedPos(k, t)).addScaledVector(dir, 1.1).setY(0.14); a.rotation.set(-Math.PI / 2, 0, -Math.atan2(dir.z, dir.x)); a.scale.set(1.6 * arrK, 1.2, 1); }
    else { const c = av.cars.filter((c) => c.group.visible && c.group.position.distanceTo(HERO) < 14)[0]; if (!c) { a.visible = false; return; } const d = c.alongX ? V(c.dir, 0, 0) : V(0, 0, c.dir); a.position.copy(c.group.position).addScaledVector(d, 2.2).setY(0.14); a.rotation.set(-Math.PI / 2, 0, -Math.atan2(d.z, d.x)); a.scale.set(2.2 * arrK, 1.6, 1); }
  });
  // the new driver: never sleepy, never on the phone, still learning
  const E = av.ends;
  showPop(E.sleepy, t, tk.mengantuk - 0.1, S.akhir, 0.12 * h, 0.35); place(E.sleepy, h, -0.13, 0.17);
  showPop(E.sleepyX, t, tk.mengantuk + 0.15, S.akhir, 0.055 * h, 0.25); place(E.sleepyX, h, -0.1, 0.14);
  showPop(E.phone, t, tk.phone11 - 0.1, S.akhir, 0.12 * h, 0.35); place(E.phone, h, 0.13, 0.17);
  showPop(E.phoneX, t, tk.phone11 + 0.15, S.akhir, 0.055 * h, 0.25); place(E.phoneX, h, 0.16, 0.14);
  showPop(E.brain, t, tk.belajar - 0.1, S.akhir, 0.13 * h, 0.35); place(E.brain, h, 0, 0.06); E.brain.scale.multiplyScalar(1 + 0.06 * Math.sin(t * 6));
  [E.sleepy, E.sleepyX, E.phone, E.phoneX, E.brain].forEach((s) => (s.material.opacity = 1 - span(t, S.akhir - 0.3, S.akhir)));
}

// ---------------------------------------------------------------- cabin: no wheel, no pedals, seats turn around
function stateCabin(t) {
  const c = cab.car;
  const sw = span(t, tk.stereng3 - 0.1, tk.stereng3 + 0.6), pd = span(t, tk.pedal - 0.1, tk.pedal + 0.5);
  c.steer.position.y = 1.22 - 0.45 * sw; c.steer.scale.setScalar(Math.max(0.001, 1 - sw));
  c.pedals.position.y = 0.85 - 0.3 * pd; c.pedals.scale.setScalar(Math.max(0.001, 1 - pd));
  const turn = span(t, tk.korang3 - 0.1, tk.korang3 + 0.9);
  c.seats[0].rotation.y = Math.PI * turn; c.seats[1].rotation.y = Math.PI * turn;
  showPop(cab.wheelIc, t, tk.stereng3 - 0.15, S.lebuh, 2.6, 0.3); cab.wheelIc.position.set(1.8, 7.6, -1.6);
  showPop(cab.wheelX, t, tk.stereng3 + 0.15, S.lebuh, 1.2, 0.25); cab.wheelX.position.set(2.6, 6.8, -0.8);
  [tk.tidur, tk.makan, tk.kerja3].forEach((a, i) => { const s = cab.icons[i]; showPop(s, t, a - 0.1, S.lebuh, 2.3, 0.35); s.position.set(-4.4 + i * 2.6, 7.2 + Math.sin(t * 2 + i) * 0.12, 2.2 - i * 1.6); });
  cab.lap.visible = t >= tk.kerja3 - 0.1; cab.lap.scale.setScalar(pop(t, tk.kerja3 - 0.1, 0.3));
  cab.person.head.rotation.z = t >= tk.tidur && t < tk.makan ? 0.35 : 0;
  c.steer.rotation.x = 0;
}

// ---------------------------------------------------------------- highway: no cutting in, no sudden braking, calm flow
const HW_V = 7;
function stateHighway(t) {
  const dt = Math.max(0, t - S.lebuh), camX = HW_V * dt * 0.92 + 6;
  const L = 99;
  hw.cars.forEach((c, i) => {
    const raw = c.x0 + c.dir * HW_V * dt;
    const x = (((raw - camX + L / 2) % L) + L) % L - L / 2 + camX;
    c.group.position.set(x, 0, c.z);
    c.head.emissiveIntensity = 0.6; c.tail.emissiveIntensity = 0.5;
    c.scanMat.opacity = 0.35; c.scan.scale.setScalar(6);
  });
  // ghost car cuts in on "potong", red cross; the same ghost brakes hard on "brek", crossed
  const g = hw.ghost, gOn = t >= tk.potong - 0.2 && t < tk.mengejut + 0.9;
  g.group.visible = gOn;
  if (gOn) {
    const k = span(t, tk.potong - 0.1, tk.potong + 0.7);
    g.group.position.set(camX + 3 + 3 * k, 0.02, lerp(1.9, 5.9, k)); g.group.rotation.y = -0.45 * Math.sin(k * Math.PI);
    g.tail.emissiveIntensity = t >= tk.brek - 0.1 && Math.floor(t * 8) % 2 ? 2.5 : 0.4;
    g.bodyMat.opacity = 0.5 * (1 - span(t, tk.mengejut + 0.3, tk.mengejut + 0.9));
  }
  const P = HW.clone().add(V(camX - 600 + 600, 0, 0)).sub(HW); // local x of the view centre
  showPop(hw.icCut, t, tk.potong - 0.05, tk.semua4, 2.4, 0.3); hw.icCut.position.set(P.x - 0.5, 6.5, 4);
  showPop(hw.icCutX, t, tk.potong + 0.35, tk.semua4, 1.1, 0.25); hw.icCutX.position.set(P.x + 0.4, 5.8, 4.6);
  showPop(hw.icBrake, t, tk.brek - 0.1, tk.semua4, 2.4, 0.3); hw.icBrake.position.set(P.x + 4.5, 6.5, 4);
  showPop(hw.icBrakeX, t, tk.mengejut, tk.semua4, 1.1, 0.25); hw.icBrakeX.position.set(P.x + 5.4, 5.8, 4.6);
  [hw.icCut, hw.icCutX, hw.icBrake, hw.icBrakeX].forEach((s) => (s.material.opacity = 1 - span(t, tk.semua4 - 0.4, tk.semua4)));
  // calm: cyan links between the cars of each lane, a green tick
  const calm = span(t, tk.semua4 - 0.1, tk.tenang);
  hw.cars.forEach((c, i) => {
    const m = hw.links[i], nx = hw.cars.filter((o) => o.li === c.li && o !== c).map((o) => o.group.position.x - c.group.position.x).filter((d) => d > 0).sort((a, b) => a - b)[0];
    m.visible = calm > 0.01 && nx !== undefined && nx < 15;
    if (!m.visible) return;
    m.position.set(c.group.position.x + nx / 2, 0.12, c.z); m.scale.set(Math.max(0.01, nx - 3.6), 1, 1); m.material.opacity = 0.85 * calm * (0.75 + 0.25 * Math.sin(t * 5 + i));
  });
  showPop(hw.icOk, t, tk.tenang - 0.15, S.pejabat, 2.6, 0.35); hw.icOk.position.set(P.x + 2, 6.8, 4);
}

// ---------------------------------------------------------------- office: drop-off, no parking, straight to the next rider
const ofCarX = (t) => {
  const a = S.pejabat, stop = tk.kerja5 + 0.2, go = tk.terus5 - 0.1;
  if (t < stop) { const u = clamp01((t - a + 0.6) / (stop - a + 0.6)); return lerp(-26, 2, 1 - (1 - u) * (1 - u)); }
  if (t < go) return 2;
  const u = t - go; return Math.min(13.5, 2 + 3.2 * u * u);
};
function stateOffice(t) {
  const x = ofCarX(t);
  of.car.group.position.set(x, 0, 2.3); lightCar(of.car, 0.6); of.car.scanMat.opacity = 0.45; of.car.scan.scale.setScalar(6);
  // rider steps out at the door
  const out = span(t, tk.kerja5 + 0.3, tk.kerja5 + 0.8), walk = clamp01((t - tk.kerja5 - 0.8) / 2.0);
  of.rider.obj.visible = t >= tk.kerja5 + 0.3;
  of.rider.obj.position.set(2 + 0.2 * out, 0.18, lerp(1.2, -0.4, out) + lerp(0, -1.8, walk)); of.rider.obj.rotation.y = Math.PI;
  of.rider.obj.scale.setScalar(t > tk.kerja5 + 2.9 ? Math.max(0.001, 1 - span(t, tk.kerja5 + 2.9, tk.kerja5 + 3.3)) : 1);
  of.rider.walk(t, walk > 0 && walk < 1);
  showPop(of.pSign, t, tk.parking - 0.2, S.depoh, 3.2, 0.35); of.pSign.position.set(-8, 5.5, -7);
  showPop(of.pX, t, tk.parking + 0.15, S.depoh, 1.5, 0.25); of.pX.position.set(-7, 4.6, -6);
  showPop(of.pinS, t, tk.ambil - 0.15, S.depoh, 2.6, 0.35); of.pinS.position.set(16, 3.6 + Math.sin(t * 4) * 0.15, -0.6);
  of.next.look(t > tk.ambil ? -0.4 : 0);
}

// ---------------------------------------------------------------- depot: lorry, taxi, e-hailing with nobody at the wheel
function stateDepot(t) {
  const calls = [tk.lorry, tk.teksi, tk.kereta6, tk.ehail];
  dp.drivers.forEach((d, i) => {
    showPop(d.ic, t, calls[i] - 0.1, S.hujan, 2.0, 0.3); d.ic.position.set(d.X, 5.0 + Math.sin(t * 2 + i) * 0.1, 4.4);
    showPop(d.x, t, tk.takde6 + i * 0.08, S.hujan, 0.95, 0.25); d.x.position.set(d.X + 0.7, 4.4, 5.0);
    const gone = span(t, tk.pemandu6 + i * 0.12, tk.pemandu6 + 0.6 + i * 0.12);
    d.p.obj.scale.setScalar(Math.max(0.001, 1 - gone)); d.p.obj.position.y = -0.4 * gone;
    d.ic.material.opacity = d.x.material.opacity = 1 - span(t, tk.hilang - 0.3, tk.hilang + 0.2);
  });
  // the vehicles keep working on their own: lights + scan rings come on once the drivers are gone
  const self = span(t, tk.pemandu6 + 0.3, tk.pemandu6 + 0.9);
  [dp.taxi, dp.ride, dp.van].forEach((c, i) => { lightCar(c, self); c.scanMat.opacity = 0.5 * self; c.scan.scale.setScalar(6 * Math.max(0.01, self)); c.senM.emissiveIntensity = 0.25 + 1.2 * self; });
  showPop(dp.bigX, t, tk.hilang - 0.05, S.hujan, 5, 0.35); dp.bigX.position.set(0, 7, 3);
}

// ---------------------------------------------------------------- rainy night: the car cannot see and pulls over
const RN_V = 6;
const rnCarX = (t) => {
  const a = S.hujan, b = tk.berhenti - 0.1, dec = 1.3;
  if (t < b) return -10 + RN_V * (t - a);
  const e = Math.min(t - b, dec); return -10 + RN_V * (b - a) + RN_V * (e - (e * e) / (2 * dec));
};
function stateRain(t) {
  const x = rnCarX(t), b = tk.berhenti - 0.1;
  const side = span(t, b, b + 1.3);
  rn.car.group.position.set(x, 0, lerp(1.9, -4.3, side)); rn.car.group.rotation.y = 0.35 * Math.sin(side * Math.PI);
  lightCar(rn.car, 1);
  rn.other.group.position.set(-30 + 4 * (t - S.hujan), 0, 1.9); lightCar(rn.other, 1); rn.other.scanMat.opacity = 0;
  // scan ring: wide in light rain, flickers and shrinks when it pours
  const bad = span(t, tk.lebat - 0.1, tk.lebat + 1.0);
  const fl = t >= tk.lebat && Math.floor(t * 12) % 4 === 0 ? 0.25 : 1;
  rn.car.scanMat.opacity = (0.75 - 0.35 * bad) * fl; rn.car.scan.scale.setScalar(lerp(10, 3.2, bad) * (1 + 0.05 * Math.sin(t * 9)));
  rn.car.senM.emissiveIntensity = lerp(1.2, 0.3, bad) * fl;
  // hazard lights after it stops
  const hz = t >= b + 0.6 && Math.floor((t - b) * 2.4) % 2 === 0;
  rn.car.haz.emissiveIntensity = hz ? 2.2 : 0; rn.hz.forEach((s) => (s.visible = hz));
  showPop(rn.eyeX, t, tk.tak7 - 0.1, S.soalan, 2.4, 0.35); rn.eyeX.position.set(x + 2.6, 2.6, rn.car.group.position.z + 1.6);
  showPop(rn.xx, t, tk.nampak7, S.soalan, 1.1, 0.25); rn.xx.position.set(x + 3.3, 2.0, rn.car.group.position.z + 2.3);
  // rain: falling streaks around the view
  const dens = 0.55 + 0.45 * bad;
  rn.drops.forEach((d, i) => { const vis = i / rn.drops.length < dens; d.m.visible = vis; if (!vis) return; const u = ((t * 1.6 * d.sp + d.ph) % 1); d.m.position.set(x + d.x, 14 - u * 14, d.z); });
}

// only the world on screen is drawn (keeps the CPU render fast)
function worlds(t) {
  const inCity = t < S.kabin || t >= S.soalan;
  city.group.visible = inCity; cab.group.visible = t >= S.kabin && t < S.lebuh; hw.group.visible = t >= S.lebuh && t < S.pejabat;
  of.group.visible = t >= S.pejabat && t < S.depoh; dp.group.visible = t >= S.depoh && t < S.hujan; rn.group.visible = t >= S.hujan && t < S.soalan;
}
function draw(t) {
  document.getElementById("iso-wrap").style.opacity = "1";
  worlds(t);
  const { h, night } = frame(shotAt(t), t);
  stateCity(t, h, night); stateHero(t, h); stateCabin(t); stateHighway(t); stateOffice(t); stateDepot(t); stateRain(t);
  renderer.render(scene, cam);
}
window.YA_ISO = { draw };
window.addEventListener("hf-seek", (e) => draw(e.detail.time));
window.__hf = window.__hf || {}; window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady.iso = renderer.compileAsync ? renderer.compileAsync(scene, cam).catch(() => {}) : Promise.resolve();
draw(0);
