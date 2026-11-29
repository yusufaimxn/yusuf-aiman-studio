// Isometric 3D world for "Apa Jadi Kalau Jam dekat Semua Komputer Salah Tarikh?" (#16, built on the #08 steady template).
// STEADY pacing: one script line = one scene = one place, one main action, one smooth camera move.
// Pure function of timeline time: draw(t) runs on every hf-seek with absolute seconds.
import * as THREE from "../vendor/three.module.js";
import * as K from "./kit.js";
import { buildCity } from "./elec.js";
import { CT_TEX, SCR, CAL_SPIN, CAL_BAD, CAL_OK, addCityClock, buildPhone, buildCounter, buildBedroom, buildAirport, buildChip, buildAtom } from "./clock.js";

const T = window.YA_T, S = T.scenes;
const WD = (n, w, k = 0) => { const xs = T.words[n].filter((v) => v[0].toLowerCase().startsWith(w.toLowerCase())); if (!xs[k]) throw new Error("word " + n + " " + w); return xs[k][1]; };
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
const CT = V(0, 0, 0), PH = V(300, 0, 0), KN = V(600, 0, 0), BL = V(900, 0, 0), AP = V(1200, 0, 0), CP = V(1500, 0, 0), AT = V(1800, 0, 0);
const city = buildCity(scene, CT);
// the #08 plaza props are not part of this story: hide the opened phone + its table, beacon and "?"
city.ph.visible = false; city.beacon.visible = false; city.what.visible = false;
city.group.children.forEach((m) => { if (m.isMesh && m.geometry.type === "BoxGeometry" && Math.abs(m.position.y - 0.45) < 1e-3 && m.position.x === 0 && m.position.z === 0) m.visible = false; });
// see-through city: anything tall standing between the camera and the subject is hidden while the camera is close
const OCC = city.group.children.filter((c) => c.visible).map((c) => { const bb = new THREE.Box3().setFromObject(c); return { c, ctr: bb.getCenter(new THREE.Vector3()), top: bb.max.y, r: Math.max(bb.max.x - bb.min.x, bb.max.z - bb.min.z) / 2 }; }).filter((o) => o.top > 1.4 && o.r < 20);
const ck = addCityClock(city);
const ph = buildPhone(scene, PH), kn = buildCounter(scene, KN), bl = buildBedroom(scene, BL), ap = buildAirport(scene, AP), cp = buildChip(scene, CP), at = buildAtom(scene, AT);

// ---------------------------------------------------------------- key times (one main action per scene)
const tk = {
  salah1: WD(1, "Salah"),
  lari2: WD(2, "lari"), y1970: WD(2, "1970"), depan: WD(2, "depan"),
  website: WD(3, "website"), amaran: WD(3, "amaran"), merah: WD(3, "merah"), sambungan: WD(3, "Sambungan"),
  login: WD(4, "login"), otp4: WD(4, "OTP"), exp4: WD(4, "expired"),
  kad5: WD(5, "kad"), tolak: WD(5, "tolak"), tamat: WD(5, "tamat"),
  alarm: WD(6, "Alarm"), bunyi: WD(6, "berbunyi"), meeting: WD(6, "meeting"), lari6: WD(6, "lari"),
  papan: WD(7, "papan"), kucar: WD(7, "kucar"),
  kenapa: WD(8, "kenapa"), huru: WD(8, "huru"),
  masa9: WD(9, "masa"), semak: WD(9, "semak"), sijil: WD(9, "Sijil"), kod9: WD(9, "kod"), exp9: WD(9, "expired"),
  selaras: WD(10, "diselaraskan"), atom: WD(10, "atom"), bila10: WD(10, "Bila"), lari10: WD(10, "lari"), setuju: WD(10, "setuju"),
  jadi11: WD(11, "Jadi"), jam11: WD(11, "jam"), perasan: WD(11, "perasan"),
};
const ISO = [1, 0.82, 1], TOP = [0.55, 2.4, 0.7], HIGH = [1, 1.1, 1];
const TW = ck.TOP.clone();

const orbit = (a, y = 0.82) => V(Math.cos(a) * 1.414, y, Math.sin(a) * 1.414);
const SHOTS = [
  // crane down from the morning city onto the calendar tower, the page flips fast and stops on a wrong date
  { t0: 0, from: { p: V(0, 4, 0), h: 58, dir: HIGH }, to: { p: TW.clone().add(V(0, -1.2, 0)), h: 17, dir: ISO }, zoom: 3.2, drift: 0.96, bg: "#cfe8f7", night: 0.05 },
  // same city, continuous pull-out: every building's screen shows a different wrong date
  { t0: S.lari, from: { p: TW.clone().add(V(0, -1.2, 0)), h: 16.3 }, to: { p: V(0, 6, 0), h: 54 }, dir: ISO, bg: "#cfe8f7", night: 0.08 },
  { t0: S.website, from: { p: PH.clone().add(V(0, 5.6, 0.4)), h: 17 }, to: { p: PH.clone().add(V(0, 5.6, 0.4)), h: 12.8 }, dir: [0.44, 0.3, 0.9], bg: "#e6eef8", night: 0.05, shake: [WD(3, "merah"), 0.2, 0.35] },
  { t0: S.otp, from: { p: PH.clone().add(V(0, 5.6, 0.4)), h: 12.8 }, to: { p: PH.clone().add(V(0, 5.9, 0.4)), h: 11.2 }, dir: [0.44, 0.3, 0.9], bg: "#e6eef8", night: 0.05, shake: [WD(4, "expired"), 0.3, 0.4] },
  { t0: S.kaunter, follow: (t) => { const k = span(t, S.kaunter, S.bilik); return { p: KN.clone().add(V(1.2, 3.6, 0.6)), h: lerp(12, 9.4, k), d: V(lerp(0.25, 0.8, k), 0.75, 1).normalize() }; }, bg: "#f3ede4", night: 0.05, shake: [WD(5, "tolak"), 0.3, 0.4] },
  { t0: S.bilik, from: { p: BL.clone().add(V(0.5, 3.6, -3.5)), h: 20.5 }, to: { p: BL.clone().add(V(2.6, 4, -4.6)), h: 19.5 }, dir: ISO, bg: "#dbe7f5", night: 0.12 },
  { t0: S.airport, from: { p: AP.clone().add(V(1, 3.2, -1)), h: 24 }, to: { p: AP.clone().add(V(2, 6.6, -6)), h: 23 }, dir: [0.35, 0.42, 1], bg: "#cfe8f7", night: 0.08 },
  { t0: S.soalan, from: { p: V(0, 4, 0), h: 72 }, to: { p: V(0, 4, 0), h: 50 }, dir: TOP, bg: "#2a4677", night: 0.45 },
  { t0: S.semak, from: { p: CP.clone().add(V(-1.5, 2.2, 0)), h: 17 }, to: { p: CP.clone().add(V(1.2, 2.4, 0)), h: 15 }, dir: ISO, bg: "#0b2a1c", night: 0.25, shake: [WD(9, "expired"), 0.3, 0.4] },
  // pull out from the atomic clock to the ring of computers it keeps in sync
  { t0: S.atom, from: { p: AT.clone().add(V(0, 12.5, 0)), h: 15, dir: [1, 0.55, 1] }, to: { p: AT.clone().add(V(0, 5, 0)), h: 44, dir: [1, 0.95, 1] }, zoom: 4.0, drift: 0.97, bg: "#9cc8f0", night: 0.05 },
  // back home: every clock in the city agrees again, slow orbit
  { t0: S.kecil, follow: (t) => { const k = clamp01((t - S.kecil) / (S.akhir - S.kecil)); return { p: V(0, 6, 0), h: lerp(50, 44, ease(k)), d: orbit(Math.PI / 4 - 0.5 * k) }; }, bg: "#cfe8f7", night: 0.05 },
  { t0: S.akhir, follow: (t) => ({ p: V(0, 3, 0), h: lerp(60, 55, span(t, S.akhir, T.total)), d: orbit(Math.PI / 4 - 0.5 - 0.05 * (t - S.akhir), 1.1) }), fy: 0.16, bg: "#cfe8f7", night: 0.05 },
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
const showPop = (spr, t, a, b, size, d = 0.3, aspect = 1) => { spr.visible = t >= a && t < b; if (spr.visible) { const k = size * pop(t, a, d); spr.scale.set(k, k * aspect, 1); } };
const fadeOut = (spr, t, a, b) => { spr.material.opacity = 1 - span(t, a, b); };
// a screen-anchored icon placed in world space: offset (sx, sy) in view-heights from the view centre
const right = new THREE.Vector3(), up = new THREE.Vector3();
function place(spr, h, sx, sy) {
  right.set(0, 1, 0).cross(camDir).normalize(); up.copy(camDir).cross(right).normalize();
  spr.position.copy(viewTarget).addScaledVector(right, sx * h).addScaledVector(up, sy * h).addScaledVector(camDir, 30);
  spr.position.sub(spr.parent.getWorldPosition(new THREE.Vector3()));
}

// ---------------------------------------------------------------- city: calendar tower, date screens, traffic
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
const cityCarPos = (c, t) => { const s = c.s0 + c.v * t * c.dir, pos = ((s % 104) + 104) % 104 - 52; return c.alongX ? V(pos, 0, c.lane) : V(c.lane, 0, pos); };
function stateCity(t, h, night) {
  const inCity = t < S.website || (t >= S.soalan && t < S.semak) || t >= S.kecil;
  if (!inCity) return;
  cutaway(h);
  const lit = lerp(0.15, 0.95, clamp01((night - 0.1) / 0.5));
  city.blds.forEach((b) => (b.mat.emissiveIntensity = lit));
  city.houses.forEach((b) => (b.mat.emissiveIntensity = lit));
  city.lamps.forEach((l) => { l.hm.emissiveIntensity = lit * 1.4; l.gl.visible = night > 0.3; });
  city.cars.forEach((c, i) => {
    const p = cityCarPos(c, t); c.group.position.copy(p);
    c.group.rotation.y = c.alongX ? (c.dir > 0 ? 0 : Math.PI) : (c.dir > 0 ? -Math.PI / 2 : Math.PI / 2);
  });
  // calendar page: steady at first, flips fast just before "Salah", lands on 1 JAN 1970 (red)
  const f0 = tk.salah1 - 1.3, f1 = tk.salah1 + 0.15;
  let tex = CAL_OK, sq = 1;
  if (t >= f0 && t < f1) { const k = Math.floor((t - f0) * 14); tex = CAL_SPIN[k % CAL_SPIN.length]; sq = 0.55 + 0.45 * Math.abs(Math.cos((t - f0) * 14 * Math.PI)); }
  else if (t >= f1 && t < S.kecil) tex = CAL_BAD;
  if (t >= S.kecil + 0.6) tex = CAL_OK;
  ck.pageM.map = tex; ck.pz.scale.y = sq; ck.px.scale.y = sq;
  ck.ring.material.opacity = t >= f1 && t < f1 + 1 ? 0.9 * (1 - (t - f1)) : (t >= tk.jam11 && t < S.akhir ? 0.6 + 0.2 * Math.sin(t * 5) : 0);
  ck.ring.material.map = t >= S.kecil ? CT_TEX.glow : CT_TEX.red;
  ck.ring.scale.setScalar(t >= S.kecil ? 12 : 9 * (1 + 0.6 * clamp01(t - f1)));
  // date screens over buildings: wrong dates pop in two waves ("1970" / "depan"), all red in the question, synced again at the end
  const sScale = 0.12 * h;
  ck.screens.forEach((s, i) => {
    const a = (i % 2 ? tk.depan : tk.y1970) - 0.15 + (i >> 1) * 0.05;
    let vis = false, map = s.bad, k = 1;
    if (t >= S.lari && t < S.website) { vis = t >= a; k = pop(t, a, 0.3); map = Math.floor(t * 6 + i) % 9 === 0 ? CT_TEX.bad[4] : s.bad; }
    else if (t >= S.soalan && t < S.semak) { vis = true; map = Math.floor(t * 5 + i) % 7 === 0 ? CT_TEX.bad[4] : s.bad; }
    else if (t >= S.kecil) { const g = tk.jadi11 + 0.1 + i * 0.04; vis = t < S.akhir + 0.3; map = t >= g ? CT_TEX.good : s.bad; k = t >= g ? pop(t, g, 0.3) : 1; s.s.material.opacity = 1 - span(t, S.akhir - 0.2, S.akhir + 0.3); }
    if (t < S.kecil) s.s.material.opacity = 1;
    s.s.visible = vis; s.s.material.map = map; s.s.scale.set(sScale * k, sScale * 0.5 * k, 1);
  });
  // "?" over the tower in the question
  showPop(ck.towerWhat, t, tk.kenapa - 0.1, S.semak, 0.16 * h, 0.35); ck.towerWhat.position.set(0, 18 + Math.sin(t * 3) * 0.4, 0);
  // the small clocks: a glow dot on every building on "jam"
  city.dots.forEach((d) => { const a = tk.jam11 - 0.2 + d.d * 0.012; d.m.visible = t >= a && t < S.akhir; if (d.m.visible) d.m.scale.setScalar(d.s * pop(t, a, 0.35) * (1 + 0.12 * Math.sin(t * 5 + d.d))); });
}

// ---------------------------------------------------------------- phone: website warning, then the OTP is "expired"
function statePhone(t, h) {
  if (t < S.website || t >= S.kaunter) return;
  let map = SCR.web;
  if (t >= tk.amaran - 0.05) map = SCR.warn;
  if (t >= S.otp - 0.1) map = t >= tk.exp4 - 0.05 ? SCR.otpBad : SCR.otp;
  ph.scr.material.map = map;
  // the warning screen pulses red; the phone nudges on "merah"
  ph.body.position.x = t >= tk.merah && t < tk.merah + 0.4 ? Math.sin((t - tk.merah) * 60) * 0.06 : 0;
  showPop(ph.shield, t, tk.merah - 0.05, S.otp, 0.1 * h, 0.25); place(ph.shield, h, 0.17, 0.2);
  showPop(ph.otpX, t, tk.exp4 - 0.05, S.kaunter, 0.1 * h, 0.25); place(ph.otpX, h, 0.17, 0.2);
  showPop(ph.clock, t, tk.exp4 + 0.2, S.kaunter, 0.11 * h, 0.3); place(ph.clock, h, -0.17, 0.2);
}

// ---------------------------------------------------------------- counter: card in, checking, declined (system thinks it has expired)
function stateCounter(t, h) {
  if (t < S.kaunter || t >= S.bilik) return;
  const ins = span(t, tk.kad5 - 0.3, tk.kad5 + 0.5);
  kn.card.position.set(0, lerp(2.6, 0.95, ins), lerp(2.4, 1.45, ins)); kn.card.rotation.set(-0.3, 0, 0);
  kn.tscr.material.map = t >= tk.tolak - 0.05 ? SCR.term2 : t >= tk.kad5 + 0.3 ? SCR.term1 : SCR.term0;
  kn.flash.visible = t >= tk.tolak - 0.05 && Math.floor((t - tk.tolak) * 6) % 2 === 0 && t < tk.tolak + 1.6;
  showPop(kn.bigX, t, tk.tolak, S.bilik, 0.11 * h, 0.25); place(kn.bigX, h, 0.17, 0.2);
  showPop(kn.cal, t, tk.tamat - 0.1, S.bilik, 0.2 * h, 0.35); place(kn.cal, h, -0.15, 0.19);
  kn.cashier.look(t > tk.tolak ? 0.5 : 0.1);
}

// ---------------------------------------------------------------- bedroom: the alarm never rings, meetings slide to the wrong day
function stateBedroom(t, h) {
  if (t < S.bilik || t >= S.airport) return;
  const bad = t >= tk.alarm - 0.05;
  bl.alScr.material.map = bad && Math.floor(t * 3) % 2 === 0 ? SCR.alarmBad : bad ? SCR.alarmBad : SCR.alarmOn;
  bl.alScr.visible = !(bad && Math.floor(t * 4) % 3 === 0);
  showPop(bl.bellIc, t, tk.alarm, S.airport, 0.09 * h, 0.3); bl.bellIc.position.set(0.4, 5.2, -5);
  showPop(bl.silentX, t, tk.bunyi, S.airport, 0.045 * h, 0.25); bl.silentX.position.set(1.4, 4.6, -4.4);
  bl.meets.forEach((m, j) => {
    const a = tk.lari6 - 0.2 + j * 0.12, k = span(t, a, a + 0.6);
    m.m.position.x = lerp(bl.cellX(m.d), bl.cellX(m.to), k); m.m.position.y = bl.cellY(m.k) + Math.sin(k * Math.PI) * 0.6;
    m.m.material.color.set(k > 0.5 ? "#FF4D5E" : m.col);
    m.m.scale.setScalar(t >= tk.meeting - 0.1 ? 1 + 0.15 * Math.sin(clamp01((t - tk.meeting + 0.1) / 0.3) * Math.PI) : 1);
  });
}

// ---------------------------------------------------------------- airport: every row of the board keeps flipping
function stateAirport(t, h) {
  if (t < S.airport || t >= S.soalan) return;
  ap.rows.forEach((r) => {
    const a = tk.papan - 0.2 + r.i * 0.1;
    if (t < a) { r.m.material.map = r.ok; r.m.scale.y = 1; return; }
    const k = Math.floor((t - a) * 9 + r.i), ph = ((t - a) * 9 + r.i) % 1;
    r.m.material.map = r.bads[k % r.bads.length]; r.m.scale.y = 0.35 + 0.65 * Math.abs(Math.cos(ph * Math.PI));
  });
  ap.pax.forEach((p, i) => p.look(t > tk.papan ? 0.15 * Math.sin(t * 2 + i) : 0));
  ap.bangs.forEach((b, i) => { showPop(b, t, tk.kucar - 0.1 + i * 0.12, S.soalan, 0.07 * h, 0.3); const p = ap.pax[i * 3].obj.position; b.position.set(p.x, 3.4 + Math.sin(t * 4 + i) * 0.1, p.z); });
}

// ---------------------------------------------------------------- inside the computer: the clock chip checks the certificate and the OTP
function stateChip(t, h) {
  if (t < S.semak || t >= S.atom) return;
  const on = span(t, tk.masa9 - 0.2, tk.masa9 + 0.4), broke = t >= tk.exp9 - 0.05;
  cp.chipMat.emissiveIntensity = broke ? (Math.floor(t * 8) % 2 ? 0.9 : 0.1) : 0.9 * on;
  cp.chipMat.emissive.set(broke ? "#FF4D5E" : "#00C2FF");
  cp.glow.visible = on > 0.05; cp.glow.material.map = broke ? CT_TEX.red : CT_TEX.glow; cp.glow.scale.setScalar(5 * on * (1 + 0.08 * Math.sin(t * 6)));
  cp.xtal.position.y = 0.45 + (on > 0.5 ? Math.sin(t * 40) * 0.02 : 0); // the crystal ticks
  const lk = span(t, tk.semak - 0.1, tk.semak + 0.4);
  cp.links.forEach((m, i) => { m.material.opacity = lk * (0.55 + 0.35 * Math.sin(t * 6 + i)); m.material.color.set(broke ? "#FF4D5E" : "#00C2FF"); });
  const TS = 0.2 * h;
  showPop(cp.time, t, tk.masa9 - 0.1, broke ? tk.exp9 : S.atom, TS, 0.3, 0.5); place(cp.time, h, 0, 0.24);
  showPop(cp.timeBad, t, tk.exp9 - 0.05, S.atom, TS, 0.25, 0.5); place(cp.timeBad, h, 0, 0.24);
  const CS = 0.2 * h;
  showPop(cp.cert, t, tk.sijil - 0.1, broke ? tk.exp9 : S.atom, CS, 0.3, 0.625); place(cp.cert, h, -0.15, -0.12);
  showPop(cp.certBad, t, tk.exp9 + 0.05, S.atom, CS, 0.25, 0.625); place(cp.certBad, h, -0.15, -0.12);
  showPop(cp.otp, t, tk.kod9 - 0.1, broke ? tk.exp9 : S.atom, CS, 0.3, 0.625); place(cp.otp, h, 0.15, -0.12);
  showPop(cp.otpBad, t, tk.exp9 + 0.15, S.atom, CS, 0.25, 0.625); place(cp.otpBad, h, 0.15, -0.12);
  [[tk.sijil + 0.5, -0.15], [tk.kod9 + 0.5, 0.15]].forEach(([a, sx], i) => {
    showPop(cp.ticks[i], t, a, broke ? tk.exp9 + 0.05 * (i + 1) : S.atom, 0.065 * h, 0.25); place(cp.ticks[i], h, sx + 0.08, -0.05);
    showPop(cp.xs[i], t, tk.exp9 + 0.05 + 0.1 * i, S.atom, 0.065 * h, 0.25); place(cp.xs[i], h, sx + 0.08, -0.05);
  });
}

// ---------------------------------------------------------------- atomic clock: sync waves, then links break and the computers disagree
function stateAtom(t, h) {
  if (t < S.atom || t >= S.kecil) return;
  at.halo.scale.setScalar(10 * (1 + 0.1 * Math.sin(t * 4))); at.atom.material.rotation = t * 0.6;
  const sy = tk.selaras - 0.2;
  at.pulses.forEach((m, i) => { const on = t >= sy; m.visible = on; if (!on) return; const u = ((t - sy) * 0.45 + i / 3) % 1; m.scale.setScalar(2 + u * 18); m.material.opacity = 0.8 * (1 - u) * (t >= tk.setuju ? 1 - span(t, tk.setuju, tk.setuju + 0.8) : 1); });
  at.pcs.forEach((c) => {
    const a = sy + c.i * 0.12, broken = c.i % 3 === 0 ? tk.lari10 + c.i * 0.04 : tk.setuju - 0.1 + c.i * 0.05;
    const isBroken = t >= broken;
    c.link.material.opacity = t < a ? 0 : isBroken ? 0.9 * (1 - span(t, broken, broken + 0.6)) : 0.85 * span(t, a, a + 0.3) * (0.75 + 0.25 * Math.sin(t * 6 + c.i));
    c.link.material.color.set(isBroken ? "#FF4D5E" : "#00C2FF");
    c.s.material.map = isBroken ? c.bad : c.good;
    showPop(c.q, t, tk.setuju + c.i * 0.05, S.kecil, 0.06 * h, 0.3);
  });
}

// only the world on screen is drawn (keeps the CPU render fast)
function worlds(t) {
  const inCity = t < S.website || (t >= S.soalan && t < S.semak) || t >= S.kecil;
  city.group.visible = inCity;
  ph.group.visible = t >= S.website && t < S.kaunter; kn.group.visible = t >= S.kaunter && t < S.bilik; bl.group.visible = t >= S.bilik && t < S.airport;
  ap.group.visible = t >= S.airport && t < S.soalan; cp.group.visible = t >= S.semak && t < S.atom; at.group.visible = t >= S.atom && t < S.kecil;
}
function draw(t) {
  document.getElementById("iso-wrap").style.opacity = "1";
  worlds(t);
  const { h, night } = frame(shotAt(t), t);
  stateCity(t, h, night); statePhone(t, h); stateCounter(t, h); stateBedroom(t, h); stateAirport(t, h); stateChip(t, h); stateAtom(t, h);
  renderer.render(scene, cam);
}
window.YA_ISO = { draw };
window.addEventListener("hf-seek", (e) => draw(e.detail.time));
window.__hf = window.__hf || {}; window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady.iso = renderer.compileAsync ? renderer.compileAsync(scene, cam).catch(() => {}) : Promise.resolve();
draw(0);
