// Isometric 3D world for "Apa Jadi Kalau Face ID Tak Kenal Muka Sesiapa?" (episode #13).
// Style Bible: one script line = one scene = one place, one main action, one smooth camera move.
// Pure function of timeline time: draw(t) runs on every hf-seek with absolute seconds.
import * as THREE from "../vendor/three.module.js";
import * as K from "./kit.js";
import { buildCity } from "./elec.js";
import { FX, buildBedroom, buildShop, buildOffice, buildAirport, cityFaces, buildPhoneWorld } from "./faceid.js";

const T = window.YA_T, S = T.scenes;
const WD = (n, w, k = 0) => { const x = T.words[n].filter((v) => v[0].toLowerCase().startsWith(w.toLowerCase()))[k]; if (!x) throw new Error("word " + n + " " + w); return x[1]; };
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const ease = (x) => { x = clamp01(x); return x * x * (3 - 2 * x); };
const lerp = (a, b, k) => a + (b - a) * k;
const span = (t, a, b) => ease((t - a) / (b - a));
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const C = (a, b, k) => new THREE.Color(a).lerp(new THREE.Color(b), clamp01(k));
const VL = (a, b, k) => a.clone().lerp(b, clamp01(k));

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
const CT = V(0, 0, 0), BR = V(300, 0, 0), SH = V(600, 0, 0), OF = V(900, 0, 0), AP = V(1200, 0, 0), PW = V(1500, 0, 0);
const city = buildCity(scene, CT), room = buildBedroom(scene, BR), shop = buildShop(scene, SH), office = buildOffice(scene, OF), air = buildAirport(scene, AP), pw = buildPhoneWorld(scene, PW);
city.beacon.visible = false; city.what.visible = false; city.icons.forEach((i) => (i.s.visible = false)); city.dots.forEach((d) => (d.m.visible = false));
const faces = cityFaces(city);

// ---------------------------------------------------------------- key times
const tk = {
  sesiapa: WD(1, "Sesiapa"), kenal1: WD(1, "Kenal"),
  angkat: WD(2, "angkat"), tak2: WD(2, "tak"), kenal2: WD(2, "kenal"),
  dekat: WD(3, "Dekat"), cuba: WD(3, "Cuba"), tetap: WD(3, "Tetap"), terkunci: WD(3, "terkunci"), passcode3: WD(3, "passcode"), lupa: WD(3, "lupa"),
  bayar: WD(4, "bayar"), scan: WD(4, "scan"), gagal: WD(4, "Gagal"),
  pintu: WD(5, "pintu"), kenal5: WD(5, "kenal"), kali: WD(5, "kali"), tertutup: WD(5, "tertutup"),
  semua6: WD(6, "semua"), merah: WD(6, "merah"), barisan: WD(6, "Barisan"), berjela: WD(6, "berjela"),
  tiba: WD(7, "Tiba"), orang: WD(7, "orang"), asing: WD(7, "asing"),
  kenal8: WD(8, "kenal"), gambar: WD(8, "gambar"),
  bukan: WD(9, "Bukan"), sembur: WD(9, "sembur"), titik: WD(9, "titik"), infra: WD(9, "inframerah"), nampak: WD(9, "nampak"), baca: WD(9, "baca"), d3: WD(9, "3D"),
  kod10: WD(10, "kod"), disimpan: WD(10, "disimpan"), cip: WD(10, "cip"), berkunci: WD(10, "berkunci"), dibanding: WD(10, "dibanding"), pandang: WD(10, "pandang"),
  kod11: WD(11, "kod"), sepadan: WD(11, "sepadan"), canggih: WD(11, "canggih"), bergantung: WD(11, "bergantung"), lama: WD(11, "lama"), nombor: WD(11, "nombor"), kepala: WD(11, "kepala"),
  komen: WD(12, "Komen"),
};
const ISO = [1, 0.82, 1], HIGH = [1, 1.1, 1];
const PH_FRONT = [0.35, 0.38, 1], PH_SIDE = [1, 0.45, 1.3], PH_PROF = [1, 0.4, 0.18];
const dirLerp = (a, b, k) => a.map((v, i) => lerp(v, b[i], clamp01(k)));
const pwp = (x, y, z) => PW.clone().add(V(x, y, z));

const SHOTS = [
  // title: the city at dawn, a giant scan glyph over the plaza
  { t0: 0, from: { p: V(0, 7, 0), h: 46 }, to: { p: V(0, 7, 0), h: 40 }, dir: ISO, bg: (t) => C("#9cc3e8", "#cfe8f7", t / 3.6), night: 0.15, shake: [tk.sesiapa, 0.35, 0.6] },
  // bedroom (lines 2-3, one place): slow push in, then closer to the phone
  { t0: S.bilik, follow: (t) => {
      const k1 = span(t, S.bilik, S.kunci3), k2 = span(t, S.kunci3, S.kedai);
      const p = VL(BR.clone().add(V(0.4, 4.4, 1.6)), BR.clone().add(V(0.9, 4.6, 1.4)), k1).lerp(BR.clone().add(V(1.6, 5.2, 1.0)), k2);
      return { p, h: lerp(lerp(23, 20, k1), 16, k2), dir: [0.45, 0.45, 1] };
    }, bg: "#f3e6d6", night: 0.08, shake: [tk.tak2, 0.3, 0.5] },
  { t0: S.kedai, from: { p: SH.clone().add(V(-0.6, 4.6, 0.5)), h: 20 }, to: { p: SH.clone().add(V(0.8, 4.6, 0.5)), h: 18 }, dir: [0.7, 0.55, 1], bg: "#fdf4e3", night: 0.08, shake: [tk.gagal, 0.3, 0.5] },
  { t0: S.ofis, from: { p: OF.clone().add(V(1.5, 3.6, 3.5)), h: 19.5 }, to: { p: OF.clone().add(V(1.5, 3.6, 1.8)), h: 15.5 }, dir: [0.55, 0.5, 1], bg: "#dbeafe", night: 0.1, shake: [tk.tertutup, 0.25, 0.4] },
  { t0: S.airport, from: { p: AP.clone().add(V(9, 2.5, 5)), h: 24 }, to: { p: AP.clone().add(V(-5, 2.5, 6)), h: 25 }, dir: [0.7, 0.75, 1], bg: "#e0ecf8", night: 0.1, shake: [tk.merah, 0.2, 0.4] },
  // the city again: a crowd of strangers, crane up, sky turns grey
  { t0: S.bandar, from: { p: V(0, 2.5, 0), h: 24 }, to: { p: V(0, 4, 0), h: 38 }, dir: ISO, bg: (t) => C("#cfe8f7", "#8a9bb3", span(t, S.bandar, tk.asing + 0.6)), night: (t) => lerp(0.15, 0.45, span(t, S.bandar, tk.asing + 0.6)), shake: [tk.asing, 0.25, 0.5] },
  // inside: the phone in the dark (lines 8-11, one place, continuous camera)
  { t0: S.soalan, follow: (t) => {
      // question: front of the phone
      if (t < S.titik) return { p: VL(pwp(0, 6.2, 0), pwp(0, 8.5, 0), span(t, S.soalan, S.titik)), h: lerp(24, 18, span(t, S.soalan, S.titik)), dir: PH_FRONT };
      // dots: orbit to the side, phone + head in view
      if (t < S.kod) { const k = span(t, S.titik, S.titik + 1.6); return { p: VL(pwp(0, 8.5, 0), pwp(0, 8.4, 6.6), k), h: lerp(18, lerp(29, 26, span(t, tk.baca, S.kod)), k), dir: dirLerp(PH_FRONT, PH_PROF, k) }; }
      // code: from the head down to the chip
      if (t < S.lama) { const k = span(t, S.kod, tk.cip); return { p: VL(pwp(0, 8.4, 6.6), pwp(6.2, 5.6, 6.5), k), h: lerp(26, 19.5, k), dir: dirLerp(PH_PROF, PH_SIDE, k) }; }
      // old key: pull back to the phone's face
      const k = span(t, tk.bergantung - 0.3, tk.lama + 0.2);
      return { p: VL(pwp(6.2, 5.6, 6.5), pwp(0.6, 6.6, 0), k), h: lerp(19.5, 20, k) * lerp(1, 0.9, span(t, tk.lama, S.akhir)), dir: dirLerp(PH_SIDE, PH_FRONT, k) };
    }, bg: "#060d20", night: 0.75, shake: [tk.sepadan, 0.25, 0.5] },
  { t0: S.akhir, from: { p: V(0, 3, 0), h: 62 }, to: { p: V(0, 3, 0), h: 55 }, dir: HIGH, fy: 0.16, bg: "#0d1a38", night: 0.8 },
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
const shakeX = (t, a, d = 0.5) => (t > a && t < a + d ? Math.sin((t - a) * 60) * 0.12 * (1 - (t - a) / d) : 0);
const HEAD = new THREE.Vector3();

// ---------------------------------------------------------------- city: title glyph, the crowd of strangers, the lit ending
function stateCity(t) {
  const title = t < S.bilik, crowdScene = t >= S.bandar && t < S.soalan, end = t >= S.akhir;
  const on = end ? 0.9 : crowdScene ? lerp(0.1, 0.5, span(t, S.bandar, tk.asing + 0.6)) : 0.1;
  city.blds.forEach((b) => (b.mat.emissiveIntensity = on));
  city.houses.forEach((b) => (b.mat.emissiveIntensity = on));
  city.lamps.forEach((l) => { l.hm.emissiveIntensity = on * 1.5; l.gl.visible = on > 0.3; });
  const m = title ? t : crowdScene ? 6 + (t - S.bandar) : end ? startCurve(t, S.akhir) + 20 : 20;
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
  // the giant glyph: cyan pulse ... red on "Sesiapa" (title); green at the end
  const big = faces.big;
  big.visible = title || end;
  if (title) { const red = t >= tk.sesiapa - 0.05; big.material.map = red ? FX.faceRed : FX.faceCyan; big.scale.setScalar(16 * pop(t, 0.15, 0.5) * (1 + 0.05 * Math.sin(t * 6)) * (red ? 1 + 0.12 * bump(t, tk.sesiapa - 0.05, 0.35) : 1)); big.position.set(shakeX(t, tk.sesiapa) * 20, 13, 0); }
  if (end) { big.material.map = FX.faceGreen; big.scale.setScalar(13 * pop(t, S.akhir + 0.3, 0.5) * (1 + 0.04 * Math.sin(t * 4))); big.position.set(0, 13, 0); }
  // the crowd: icons over every head
  faces.crowd.forEach((c, i) => {
    c.p.look(Math.sin(t * 1.3 + c.r * 9) * 0.5);
    let vis = false, map = FX.faceBadge, sc = 1.5;
    if (title) { const a = 0.6 + c.d * 0.05; vis = t >= a; map = t >= tk.kenal1 + c.d * 0.03 ? FX.faceBadgeRed : FX.faceBadge; sc = 1.5 * pop(t, a, 0.3); }
    else if (crowdScene) { const a = S.bandar + 0.15 + c.d * 0.04; vis = t >= a; const r = t >= tk.asing - 0.15 + c.d * 0.02; map = r ? FX.faceBadgeRed : FX.faceBadge; sc = 1.7 * pop(t, a, 0.3) * (r ? 1 + 0.3 * bump(t, tk.asing - 0.15 + c.d * 0.02, 0.3) : 1); }
    else if (end) { const a = S.akhir + 0.4 + c.d * 0.03; vis = t >= a; map = FX.faceBadgeGreen; sc = 2.4 * pop(t, a, 0.3); }
    c.ic.visible = vis; c.ic.material.map = map; c.ic.scale.setScalar(Math.max(0.001, sc)); c.ic.position.y = 4.0 + (crowdScene ? 0.3 : 0) + (end ? 1 : 0);
  });
}

// ---------------------------------------------------------------- bedroom: the phone stands up, scans, refuses; closer, again; locked; keypad; forgot
const SCANS = [[tk.angkat + 0.45, tk.tak2 - 0.05], [tk.dekat + 0.15, tk.cuba - 0.05], [tk.cuba + 0.35, tk.tetap - 0.05]];
function stateRoom(t) {
  const R = room, P = R.ph.P;
  const up = span(t, tk.angkat - 0.1, tk.angkat + 0.5);
  P.rotation.x = lerp(-Math.PI / 2 + 0.02, -0.12, up); P.position.set(0, lerp(0.3, 0.5, up), 0.3);
  // owner steps closer on "Dekat"
  const k = span(t, tk.dekat - 0.2, tk.dekat + 0.6);
  R.man.obj.position.set(lerp(-3.4, -1.6, k), 0, lerp(3.4, 2.7, k));
  R.man.walk(t, t > tk.dekat - 0.2 && t < tk.dekat + 0.6); if (!(t > tk.dekat - 0.2 && t < tk.dekat + 0.6)) R.man.obj.position.y = 0;
  R.man.look(t > tk.lupa - 0.3 ? Math.sin(t * 4) * 0.5 : 0.1);
  // screen + beam
  let scr = FX.off, beamOp = 0, beamCol = "#00C2FF";
  if (t >= tk.angkat) scr = FX.scan;
  for (const [a, b] of SCANS) { if (t >= a && t < b) { scr = FX.scan; beamOp = 0.28 + 0.12 * Math.sin(t * 18); } if (t >= b && t < b + 0.35) { scr = FX.fail; beamOp = 0.3 * (1 - (t - b) / 0.35); beamCol = "#FF4D5E"; } if (t >= b + 0.35) scr = FX.fail; }
  if (t >= tk.cuba + 0.35 && t < SCANS[2][1]) scr = FX.scan;
  if (t >= tk.dekat + 0.15 && t < SCANS[1][1]) scr = FX.scan;
  if (t >= tk.passcode3 - 0.1) scr = FX.KEYPAD[0];
  R.ph.scrMat.map = scr;
  R.ph.camGlow.visible = beamOp > 0; R.ph.camGlow.scale.setScalar(1.2 + 0.4 * Math.sin(t * 20));
  R.man.head.getWorldPosition(HEAD); const camW = new THREE.Vector3(); R.ph.camPt.getWorldPosition(camW);
  R.beam.set(camW, HEAD, 0.75, t < S.kedai ? beamOp : 0, beamCol);
  // marks: red x over the phone after each failure, the padlock on "terkunci", "?" on "lupa"
  const lastFail = [...SCANS].reverse().find(([, b]) => t >= b);
  R.x.visible = !!lastFail && t < tk.terkunci - 0.1; if (lastFail) { R.x.scale.setScalar(1.8 * pop(t, lastFail[1], 0.3)); R.x.position.set(5.4, 8.4, 0.6); }
  R.lock.visible = t >= tk.terkunci - 0.15; R.lock.position.set(5.6 + shakeX(t, tk.terkunci - 0.15, 0.7) * 3, 8.4, 0.6); R.lock.scale.setScalar(2.4 * pop(t, tk.terkunci - 0.15, 0.3));
  R.what.visible = t >= tk.lupa - 0.15; R.what.position.set(-1.6, 5.4, 2.7); R.what.scale.setScalar(1.9 * pop(t, tk.lupa - 0.15, 0.3));
}

// ---------------------------------------------------------------- shop: the bank app asks for a face scan ... fails
function stateShop(t) {
  const Sh = shop, bad = t >= tk.gagal - 0.05;
  Sh.tScr.material.map = bad ? FX.termBad : FX.termOk;
  const a = tk.scan - 0.35;
  Sh.app.visible = t >= a; Sh.app.material.map = bad ? FX.appBad : FX.appOk;
  const s = pop(t, a, 0.35) * (bad ? 1 + 0.12 * bump(t, tk.gagal - 0.05, 0.3) : 1);
  Sh.app.scale.set(2.5 * s, 4.1 * s, 1); Sh.app.position.set(-1.0 + shakeX(t, tk.gagal, 0.5) * 4, 4.4, 2.8);
  Sh.x.visible = bad; Sh.x.position.set(0.3, 8.4, 3.2); Sh.x.scale.setScalar(1.6 * pop(t, tk.gagal - 0.05, 0.3));
  Sh.bag.position.z = -1.6 - 2.2 * span(t, tk.gagal + 0.2, tk.gagal + 0.9);
  Sh.cust.look(bad ? Math.sin(t * 3) * 0.4 : 0); Sh.cashier.look(Math.sin(t * 1.1) * 0.3);
}

// ---------------------------------------------------------------- office: walk up, the scanner refuses, the glass stays shut ... bonk
function stateOffice(t) {
  const O = office;
  const k1 = clamp01((t - S.ofis) / (tk.kenal5 - 0.4 - S.ofis));
  const k2 = span(t, tk.kali + 0.5, tk.tertutup - 0.05);
  const p1 = V(lerp(2.6, 2.6, k1), 0, lerp(11, 2.4, 1 - Math.pow(1 - k1, 1.6)));
  const p2 = V(0.4, 0, 0.75), back = bump(t, tk.tertutup - 0.05, 0.45) * 0.55;
  const p = p1.clone().lerp(p2, k2); p.z += back;
  O.man.obj.position.copy(p); O.man.obj.rotation.y = k2 > 0 && k2 < 1 ? Math.PI + 0.6 : Math.PI + (k1 >= 1 && k2 === 0 ? -0.9 : 0);
  const moving = (k1 > 0 && k1 < 1) || (k2 > 0 && k2 < 1); O.man.walk(t, moving); if (!moving) O.man.obj.position.y = 0;
  O.man.look(t > tk.tertutup + 0.3 ? Math.sin(t * 2.5) * 0.5 : 0);
  const scanning = t >= tk.kenal5 - 0.3 && t < tk.kali - 0.05, bad = t >= tk.kali - 0.05;
  O.pScr.material.map = bad ? FX.panelBad : FX.panelIdle;
  O.ledM.emissive.set(bad ? "#FF4D5E" : "#00C2FF"); O.ledM.emissiveIntensity = bad ? (flick(t, tk.kali - 0.05, tk.kali + 0.5) ? 0.4 : 1.4) : 1.2;
  O.man.head.getWorldPosition(HEAD);
  const camW = O.group.localToWorld(O.camPt.clone());
  O.beam.set(camW, HEAD, 0.6, t >= S.ofis && t < S.airport ? (scanning ? 0.26 + 0.1 * Math.sin(t * 18) : bad && t < tk.kali + 0.3 ? 0.3 * (1 - (t - tk.kali + 0.05) / 0.35) : 0) : 0, bad ? "#FF4D5E" : "#00C2FF");
  O.x.visible = bad; O.x.position.set(5.6, 6.4, 1.2); O.x.scale.setScalar(1.4 * pop(t, tk.kali - 0.05, 0.3));
  O.doors.forEach((d, i) => (d.position.z = -0.6 + (t > tk.tertutup - 0.05 && t < tk.tertutup + 0.25 ? Math.sin(t * 70 + i) * 0.03 : 0)));
  O.bang.visible = t >= tk.tertutup + 0.15; O.bang.position.set(p.x, 4.6, p.z); O.bang.scale.setScalar(1.6 * pop(t, tk.tertutup + 0.15, 0.3));
  O.others.forEach((q, i) => q.look(Math.sin(t * 0.9 + i) * 0.5));
}

// ---------------------------------------------------------------- airport: the gates turn red one by one, the queues grow
function stateAirport(t) {
  air.gates.forEach((G, i) => {
    const a = tk.merah - 0.5 + (4 - i) * 0.14, red = t >= a;
    G.mat.color.set(red ? "#FF4D5E" : "#22C55E"); G.mat.emissive.set(red ? "#FF4D5E" : "#22C55E"); G.mat.emissiveIntensity = red && flick(t, a, a + 0.4) ? 0.4 : 1.1;
    G.scr.material.map = red ? FX.panelBad : FX.panelOk;
    G.x.visible = red; G.x.scale.setScalar(1.6 * pop(t, a, 0.3));
    G.q.forEach((p, k) => {
      const join = tk.barisan - 0.2 + (k - 4) * 0.22 + i * 0.05;
      const inQ = k < 4 || t >= join, kk = k < 4 ? 1 : span(t, join, join + 0.7);
      p.obj.visible = inQ;
      p.obj.position.z = 3 + k * 1.6 + (1 - kk) * 6;
      p.walk(t + k, kk > 0 && kk < 1); if (!(kk > 0 && kk < 1)) p.obj.position.y = 0;
      p.look(red ? Math.sin(t * 2 + k + i) * 0.5 : 0);
    });
  });
}

// ---------------------------------------------------------------- phone world: question, IR dots, 3D mesh, code, locked chip, compare, passcode
const tmpV = new THREE.Vector3();
function statePhoneWorld(t) {
  const P = pw;
  const inside = t >= S.soalan && t < S.akhir;
  // phone screen
  let scr = FX.scan;
  if (t >= tk.sepadan - 0.05) scr = FX.fail;
  if (t >= tk.bergantung - 0.2) {
    const typing = [0, 1, 2, 3, 4, 5].map((i) => tk.lama + 0.45 + i * 0.2);
    const n = typing.filter((x) => t >= x).length; scr = FX.KEYPAD[n];
    if (t >= tk.kepala - 0.05) scr = FX.KEYOK;
    if (t >= tk.kepala + 0.45) scr = FX.home;
  }
  P.ph.scrMat.map = scr;
  const projecting = t >= tk.sembur - 0.1 && t < tk.baca;
  P.ph.camGlow.visible = inside && (t < S.titik || projecting); P.ph.camGlow.material.map = projecting ? FX.ir : FX.glow;
  P.ph.camGlow.scale.setScalar((projecting ? 2.4 : 1.4) * (1 + 0.25 * Math.sin(t * 9)));
  // "?" over the camera ... a photo flash on "gambar"
  P.what.visible = t >= tk.kenal8 - 0.15 && t < S.titik; P.what.position.set(0, 14.5, 0.6); P.what.scale.setScalar(3 * pop(t, tk.kenal8 - 0.15, 0.3));
  // head: appears on "Bukan", turns to show depth, dissolves into code
  const headIn = span(t, tk.bukan - 0.2, tk.bukan + 0.5), headOut = span(t, tk.kod10 - 0.3, tk.disimpan);
  P.head.visible = t >= tk.bukan - 0.2 && t < S.lama;
  P.head.scale.setScalar(Math.max(0.001, lerp(0.6, 1, headIn) * (1 - 0.6 * headOut)));
  P.head.rotation.y = Math.PI + 0.45 * Math.sin(clamp01((t - tk.d3 + 0.2) / 2.2) * Math.PI * 2) * span(t, tk.d3 - 0.2, tk.d3 + 0.3);
  const reading = span(t, tk.baca - 0.1, tk.baca + 0.6);
  P.skinM.opacity = lerp(1, 0.25, reading) * (1 - headOut); P.solid.visible = P.skinM.opacity > 0.02;
  P.head.children.forEach((c) => { if (c !== P.solid && c !== P.wire) c.visible = reading < 0.5 && headOut < 0.1; });
  P.wire.material.opacity = Math.min(reading, 1 - headOut) * 0.95;
  // IR dots: fly from the projector onto the face, then turn cyan with the mesh
  P.dots.visible = t >= tk.sembur - 0.1 && t < tk.disimpan;
  if (P.dots.visible) {
    P.head.updateMatrix(); P.ph.P.updateMatrix();
    const src = P.ph.camPt.position.clone().applyMatrix4(P.ph.P.matrix);
    const arr = P.dots.geometry.attributes.position.array;
    P.targets.forEach((v, i) => {
      const a = tk.sembur - 0.1 + P.delay[i] * (tk.nampak - tk.sembur - 0.4), k = ease((t - a) / 0.55);
      tmpV.copy(v).applyMatrix4(P.head.matrix);
      const q = t < a ? src : src.clone().lerp(tmpV, k);
      arr[i * 3] = q.x; arr[i * 3 + 1] = q.y; arr[i * 3 + 2] = q.z;
    });
    P.dots.geometry.attributes.position.needsUpdate = true;
    P.dots.material.map = reading > 0.5 ? FX.irCyan : FX.ir; P.dots.material.size = 30 + 8 * Math.sin(t * 7); P.dots.material.opacity = 1 - headOut;
  }
  // code tiles: stream from the head to the chip
  P.head.updateMatrix();
  const HEADC = V(0, 8.4, 11), CHIPC = V(7.5, 1.6, 6);
  P.codes.forEach((c, i) => {
    const a = tk.kod10 - 0.1 + i * 0.22, k = span(t, a, a + 1.4);
    c.s.visible = t >= a && k < 1;
    const p = HEADC.clone().lerp(CHIPC, k); p.y += Math.sin(k * Math.PI) * 3.2 + (i % 3 - 1) * 0.6 * (1 - k); p.x += (i % 2 ? 1 : -1) * 0.8 * (1 - k);
    c.s.position.copy(p); c.s.scale.set(2.6 * pop(t, a, 0.25) * (1 - 0.5 * k), 0.975 * pop(t, a, 0.25) * (1 - 0.5 * k), 1);
  });
  // the locked chip
  P.chip.visible = t >= tk.disimpan - 0.5 && t < tk.bergantung + 0.4;
  P.chip.scale.setScalar(pop(t, tk.disimpan - 0.5, 0.4));
  const fed = span(t, tk.kod10 + 0.9, tk.cip + 0.2);
  P.chipMat.emissiveIntensity = fed * (0.7 + 0.3 * Math.sin(t * 6));
  P.chipGlow.visible = fed > 0.05 && t < tk.sepadan - 0.05; P.chipGlow.material.opacity = fed;
  P.chipRed.visible = t >= tk.sepadan - 0.05 && t < tk.bergantung + 0.3; P.chipRed.material.opacity = flick(t, tk.sepadan - 0.05, tk.sepadan + 0.6) ? 0.5 : 1;
  P.lock.visible = t >= tk.berkunci - 0.15 && t < tk.bergantung + 0.3;
  P.lock.position.set(7.5 + shakeX(t, tk.canggih - 0.1, 0.6) * 3, 4.6, 6); P.lock.scale.setScalar(2.4 * pop(t, tk.berkunci - 0.15, 0.3));
  // compare: stored code (left) vs this look (right)
  const cmpIn = t >= tk.dibanding - 0.15 && t < tk.bergantung + 0.3, bad = t >= tk.sepadan - 0.05;
  const pulse = 1 + 0.15 * Math.max(bump(t, tk.pandang - 0.1, 0.4), bump(t, tk.kod11, 0.4));
  P.stored.forEach((s, i) => { s.visible = cmpIn; s.position.set(4.6, 9.6 - i * 1.15, 6); s.scale.set(2.2 * pop(t, tk.dibanding - 0.15 + i * 0.08, 0.25), 0.83 * pop(t, tk.dibanding - 0.15 + i * 0.08, 0.25), 1); });
  P.fresh.forEach((s, i) => { s.visible = cmpIn; s.material.map = bad ? P.freshBad[i] : FX.codes[i + 3]; s.position.set(10.4, 9.6 - i * 1.15, 6); s.scale.set(2.2 * pop(t, tk.dibanding + 0.2 + i * 0.08, 0.25), 0.83 * pop(t, tk.dibanding + 0.2 + i * 0.08, 0.25), 1); });
  P.mark.visible = cmpIn && t >= tk.dibanding + 0.4; P.mark.material.map = bad ? FX.neq : FX.eq; P.mark.position.set(7.5, 8.45, 6);
  P.mark.scale.setScalar(1.6 * pop(t, bad ? tk.sepadan - 0.05 : tk.dibanding + 0.4, 0.3) * pulse);
}

function draw(t) {
  document.getElementById("iso-wrap").style.opacity = "1";
  frame(shotAt(t), t);
  stateCity(t); stateRoom(t); stateShop(t); stateOffice(t); stateAirport(t); statePhoneWorld(t);
  renderer.render(scene, cam);
}
window.YA_ISO = { draw };
window.addEventListener("hf-seek", (e) => draw(e.detail.time));
window.__hf = window.__hf || {}; window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady.iso = renderer.compileAsync ? renderer.compileAsync(scene, cam).catch(() => {}) : Promise.resolve();
draw(0);
