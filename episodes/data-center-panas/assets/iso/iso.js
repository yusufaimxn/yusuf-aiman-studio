// Isometric 3D world for "Apa Jadi Kalau Semua Data Center Kepanasan?" (built on the #08 steady template).
// STEADY pacing: one script line = one scene = one place, one main action, one smooth camera move.
// Pure function of timeline time: draw(t) runs on every hf-seek with absolute seconds.
import * as THREE from "../vendor/three.module.js";
import * as K from "./kit.js";
import { buildPhoneDesk, buildCity, ET } from "./elec.js";
import { addLaptop } from "./batt.js";
import { fontsReady, Dyn, buildAirport } from "./huruf.js";
import { DCT, buildCampus, buildShop, dressOffice, dressAirport, paintPhoneApps, paintTerminal, paintOffice, paintCheckin, paintKiosk, paintMeter } from "./dc.js";

const T = window.YA_T, S = T.scenes;
const WD = (n, w, k = 0) => { const x = T.words[n].filter((v) => v[0].toLowerCase().replace(/^["“]/, "").startsWith(w.toLowerCase()))[k]; if (!x) throw new Error("word " + n + " " + w); return x[1]; };
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const ease = (x) => { x = clamp01(x); return x * x * (3 - 2 * x); };
const lerp = (a, b, k) => a + (b - a) * k;
const span = (t, a, b) => ease((t - a) / (b - a));
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const C = (a) => new THREE.Color(a);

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
const CP = V(0, 0, 0), PD = V(400, 0, 0), SH = V(600, 0, 0), OF = V(800, 0, 0), AP = V(1000, 0, 0), CY = V(1300, 0, 0);
const cp = buildCampus(scene, CP);
const desk = buildPhoneDesk(scene, PD), phD = new Dyn(720, 1480); desk.scrMat.map = phD.tex; desk.scrMat.needsUpdate = true;
const shop = buildShop(scene, SH);
const desk2 = buildPhoneDesk(scene, OF), lap2 = addLaptop(desk2), off = dressOffice(desk2), lapD = new Dyn(1024, 640);
lap2.scrMat.map = lapD.tex; lap2.scrMat.needsUpdate = true; desk2.man.obj.position.set(5.6, 1, 1.4); desk2.man.obj.rotation.y = -0.7;
const air = buildAirport(scene, AP), ad = dressAirport(air);
const city = buildCity(scene, CY);
city.what.visible = false; city.beacon.visible = false; city.chipGlow.visible = false; city.chipRing.visible = false;
cp.sun.visible = false;

// notification icons over the city towers (they vanish on "senyap")
const NOTE_TEX = [DCT.msg, DCT.play, DCT.heart, DCT.bell];
const notes = city.blds.slice().sort((a, b) => a.d - b.d).slice(0, 16).map((b, i) => {
  const s = K.sprite(NOTE_TEX[i % 4], 3.2, city.group); s.material.depthTest = false; s.renderOrder = 10; s.visible = false;
  return { s, b, i, ph: (i * 0.37) % 1 };
});
const deadBell = K.sprite(DCT.bell, 7, city.group), deadPlay = K.sprite(DCT.play, 7, city.group), deadX1 = K.sprite(DCT.x, 3, city.group), deadX2 = K.sprite(DCT.x, 3, city.group);
[deadBell, deadPlay, deadX1, deadX2].forEach((s) => { s.material.depthTest = false; s.renderOrder = 11; s.visible = false; });
deadBell.material.color.set("#9ca3af"); deadPlay.material.color.set("#9ca3af");

scene.updateMatrixWorld(true);
const meshOf = (root, mat) => { let f = null; root.traverse((o) => { if (o.isMesh && o.material === mat) f = o; }); return f; };
const phScr = meshOf(desk.group, desk.scrMat), lapScr = meshOf(desk2.group, lap2.scrMat);
const PS = new THREE.Vector3(), PN = new THREE.Vector3(), LS = new THREE.Vector3(), LN = new THREE.Vector3();
phScr.getWorldPosition(PS); phScr.getWorldDirection(PN); lapScr.getWorldPosition(LS); lapScr.getWorldDirection(LN);
const dirOf = (n, up = 0.18, side = 0.12) => [n.x + side, n.y + up, n.z];
const PDd = dirOf(PN, 0.15, 0.1), LD = dirOf(LN), WIDE = [0.6, 0.55, 1];
off.cloudIc.position.copy(LS).sub(OF).add(V(0, 3.1, 0)); off.x.position.copy(off.cloudIc.position).add(V(0.9, -0.45, 0.3));

// ---------------------------------------------------------------- key times (one main action per scene)
const tk = {
  bangunan2: WD(2, "bangunan"), panas2: WD(2, "panas"), melampau: WD(2, "melampau"), serentak: WD(2, "serentak"),
  app3: WD(3, "app"), loading: WD(3, "loading"), takde3: WD(3, "Takde"), keluar: WD(3, "keluar"),
  bayar: WD(4, "bayar"), ewallet: WD(4, "e-wallet"), gagal: WD(4, "Gagal"), cari: WD(4, "cari"), tunai: WD(4, "tunai"),
  file5: WD(5, "file"), cloud5: WD(5, "cloud"), buka: WD(5, "buka"), email: WD(5, "Email"), masuk: WD(5, "masuk"),
  sistem6: WD(6, "sistem"), tersangkut6: WD(6, "tersangkut"), barisan: WD(6, "Barisan"), panjang: WD(6, "panjang"),
  senyap: WD(7, "senyap"), notif: WD(7, "notifikasi"), video7: WD(7, "video"), apa7: WD(7, "apa-apa"),
  macam: WD(8, "macam"), dunia8: WD(8, "dunia"),
  cloud9: WD(9, "cloud"), langit: WD(9, "langit"), sebenarnya: WD(9, "Sebenarnya"), server: WD(9, "server"), cip9: WD(9, "cip"), haba: WD(9, "haba"),
  aircond: WD(10, "aircond"), kipas: WD(10, "kipas"), air10: WD(10, "air", 1), kalah: WD(10, "kalah"), perlahan: WD(10, "perlahankan"), diri10: WD(10, "diri"), shut: WD(10, "shut"),
  scroll: WD(11, "scroll"), bilik: WD(11, "bilik"), berpeluh: WD(11, "berpeluh"),
};
const CC = V(0, 3, 0), CHIP = cp.CHIP.clone(), CH_D = [0.45, 0.75, 1], IN_D = [0.55, 0.62, 1], IN_P = V(-2.5, 2.2, 0.5);
const TOP = [0.45, 0.95, 1];
const SHOTS = [
  { t0: 0, from: { p: CC, h: 64 }, to: { p: CC, h: 58 }, dir: WIDE, bg: "#9fd3f2", night: 0, heat: (t) => 0.18 + 0.1 * span(t, 0, 3) },
  // same campus: crane up and out to show every hall heating at once
  { t0: S.panas, from: { p: CC, h: 58, dir: WIDE }, to: { p: V(-8, 3, -10), h: 92, dir: [0.5, 0.8, 1] }, bg: "#f4b183", night: 0, shake: [tk.melampau, 0.35, 0.5], heat: (t) => lerp(0.3, 1, span(t, tk.panas2 - 0.5, tk.melampau + 0.4)) },
  { t0: S.phone, from: { p: PS.clone().add(V(0, -0.4, 0)), h: 13.5 }, to: { p: PS.clone().add(V(0, -0.2, 0)), h: 10.8 }, dir: PDd, bg: "#16284a", night: 0.3 },
  { t0: S.kedai, from: { p: shop.TERM.clone().add(V(0.6, -0.9, 0.4)), h: 13.5, dir: [0.8, 0.5, 1] }, to: { p: shop.TERM.clone().add(V(0, -0.7, 0.2)), h: 11.5, dir: [0.35, 0.5, 1] }, bg: "#fde68a", night: 0.05, shake: [tk.gagal, 0.3, 0.45] },
  { t0: S.pejabat, from: { p: LS.clone().add(V(0, 0.4, 0)), h: 10.5 }, to: { p: LS.clone().add(V(0, 0.3, 0)), h: 8.4 }, dir: LD, bg: "#e7e5e4", night: 0.1, shake: [tk.buka, 0.25, 0.4] },
  { t0: S.airport, from: { p: AP.clone().add(V(-7.5, 3.4, -1.5)), h: 16 }, to: { p: AP.clone().add(V(-5, 3.8, 4)), h: 25 }, dir: [0.42, 0.5, 1], bg: "#cfe8f7", night: 0.05 },
  { t0: S.senyap, from: { p: CY.clone().add(V(0, 4, 0)), h: 72 }, to: { p: CY.clone().add(V(0, 3, 0)), h: 58 }, dir: WIDE, bg: "#0b1530", night: 0.78 },
  // campus at night from above: one long push towards the hot hall (continues into the next line)
  { t0: S.soalan, from: { p: CC, h: 78, dir: TOP }, to: { p: CC.clone().add(V(0, 1, 0)), h: 40, dir: WIDE }, zoom: S.server - S.soalan, drift: 1, bg: "#0b1530", night: 0.92, heat: 0.85 },
  { t0: S.server, from: { p: CC.clone().add(V(0, 1, 0)), h: 40 }, to: { p: CC.clone().add(V(0, 1, 0)), h: 36 }, dir: WIDE, bg: "#0b1530", night: 0.92, heat: 0.75 },
  // roof is off: push from the hall into one rack, ending on its chip on "cip"
  { t0: tk.sebenarnya + 0.9, from: { p: CC.clone().add(V(0, 1, 0)), h: 36, dir: WIDE }, to: { p: CHIP.clone().add(V(0, 0.2, 0)), h: 9, dir: CH_D }, zoom: Math.max(1, tk.cip9 - tk.sebenarnya - 0.9), drift: 0.96, bg: "#0b1530", night: 0.55, heat: 0.75 },
  // same hall: pull back to show the cooling, then push back into the chip as the cold loses
  { t0: S.sejuk, from: { p: CHIP.clone().add(V(0, 0.2, 0)), h: 8.6, dir: CH_D }, to: { p: IN_P, h: 27, dir: IN_D }, zoom: 1.7, drift: 0.97, bg: "#0b1530", night: 0.55, heat: 0.75 },
  { t0: tk.kalah - 1.0, from: { p: IN_P, h: 26.2, dir: IN_D }, to: { p: CHIP.clone().add(V(0, 0.3, 0)), h: 7.6, dir: CH_D }, zoom: 1.9, drift: 0.94, bg: (t) => (t < tk.shut ? "#0b1530" : "#1a0c18"), night: 0.55, heat: 0.8, shake: [tk.shut, 0.3, 0.5] },
  // same campus: pull all the way out to the town at night; every scroll goes to this hall
  { t0: S.berpeluh, from: { p: CHIP.clone().add(V(0, 0.3, 0)), h: 7.1, dir: CH_D }, to: { p: CC.clone().add(V(6, 0, 8)), h: 70, dir: WIDE }, zoom: 2.6, drift: 0.95, bg: "#0b1530", night: (t) => lerp(0.55, 0.92, span(t, S.berpeluh + 0.8, S.berpeluh + 2)), heat: 0.12 },
  { t0: S.akhir, from: { p: CC, h: 64 }, to: { p: CC, h: 60 }, dir: WIDE, fy: 0.16, bg: "#1c2f5c", night: 0.45, heat: 0.12 },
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
const SKY_HOT = C("#f08a4b"), SKY = C("#9fd3f2"), SUNC = C("#ffe0b0"), SUNHOT = C("#ffb070");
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
  const heat = val(s.heat, t) || 0, day = t < S.phone;
  scene.background.set(val(s.bg, t)); if (day) scene.background.copy(SKY).lerp(SKY_HOT, clamp01((heat - 0.2) / 0.8));
  const night = val(s.night, t) || 0; hemi.intensity = lerp(1.15, 0.22, night); sun.intensity = lerp(2.5, 0.25, night) * (day ? 1 + heat * 0.25 : 1);
  sun.color.copy(SUNC).lerp(SUNHOT, day ? heat : 0); hemi.color.set(day ? "#ffe9d6" : "#e3f1ff");
  return { h, heat };
}
const pop = (t, a, d = 0.3) => Math.max(0.001, K.backOut(clamp01((t - a) / d)));
const showPop = (spr, t, a, b, size, d = 0.3) => { spr.visible = t >= a && t < b; if (spr.visible) spr.scale.setScalar(size * pop(t, a, d)); };
const STEP = (t) => Math.floor(t * 14) % 12;

// ---------------------------------------------------------------- campus: heat on the roofs, cut-away hall, cooling, chip, town at night
const ROOF0 = C("#e2e8f0"), ROOF1 = C("#ff8a00"), ROOF2 = C("#ff4d5e");
const ledOrder = cp.leds.map((l, i) => ({ l, i, d: l.l.position.distanceTo(cp.HR) })).sort((a, b) => a.d - b.d);
function stateCampus(t, heat) {
  const inCampus = t < S.phone || (t >= S.soalan && t < S.akhir + 99);
  if (!inCampus) return;
  // roofs: grey -> orange -> red with heat
  cp.heatMats.forEach((m, i) => {
    const k = clamp01(heat * 1.1 - (i % 3) * 0.04);
    m.color.copy(ROOF0).lerp(k < 0.5 ? ROOF1 : ROOF2, k < 0.5 ? k * 2 : (k - 0.5) * 2);
    if (k >= 0.5) m.color.copy(ROOF1).lerp(ROOF2, (k - 0.5) * 2);
    m.emissiveIntensity = Math.max(0, k - 0.35) * 0.8;
  });
  cp.hazes.forEach((z) => {
    const on = heat > 0.22 && !(t >= tk.sebenarnya && t < S.berpeluh + 1.8); z.h.visible = on; if (!on) return;
    const c = ((t * 0.45 + z.ph) % 1);
    z.h.position.set(z.x + Math.sin(t * 2 + z.ph * 6) * 0.6, z.y + c * 7, z.z);
    z.h.scale.setScalar(z.s * (0.6 + c * 0.8) * (0.7 + heat * 0.5)); z.h.material.opacity = Math.sin(c * Math.PI) * clamp01((heat - 0.2) * 1.6);
  });
  cp.towers.forEach((tw) => tw.steam.forEach((s, k) => { const c = (t * 0.35 + k / 4) % 1; s.position.set(tw.x + c * 1.5, 7 + c * 6, tw.z); s.scale.setScalar(3 + c * 4); s.material.opacity = 0.6 * Math.sin(c * Math.PI) * (t >= S.soalan && t < S.akhir ? 0.2 : 1); }));
  // fans spin (faster when hot)
  const spin = t * (6 + heat * 10);
  cp.fans.forEach((f, i) => (f.blades.rotation.y = spin + i));
  // town lights at night
  const night = t >= S.soalan ? (t >= S.akhir ? 0.55 : 1) : 0;
  cp.town.forEach((b) => (b.mat.emissiveIntensity = night * 0.9));
  // hall glow: red at the question, blue (cool) at the end
  cp.redGlow.visible = t >= S.soalan && t < tk.sebenarnya + 0.6; if (cp.redGlow.visible) { cp.redGlow.material.opacity = 0.55 + 0.2 * Math.sin(t * 5); cp.redGlow.scale.setScalar(50 + 6 * Math.sin(t * 3)); }
  cp.blueGlow.visible = t >= S.berpeluh + 1.2 && t < S.akhir; if (cp.blueGlow.visible) cp.blueGlow.material.opacity = 0.35 * span(t, S.berpeluh + 1.2, S.berpeluh + 2.2);
  showPop(cp.what, t, tk.macam - 0.1, S.server + 0.6, 6.5, 0.4);
  // the cloud in the sky gets crossed and drops onto the roof on "Sebenarnya"
  const cl = t >= tk.cloud9 - 0.2 && t < tk.sebenarnya + 0.9;
  cp.cloud.visible = cl;
  if (cl) {
    const fall = span(t, tk.sebenarnya - 0.1, tk.sebenarnya + 0.5), s = pop(t, tk.cloud9 - 0.2, 0.4);
    cp.cloud.position.set(0, lerp(20, 7.4, fall) + Math.sin(t * 2) * 0.3 * (1 - fall), 0); cp.cloud.scale.set(14 * s * (1 - 0.3 * fall), 8.75 * s * (1 - 0.3 * fall), 1);
    cp.cloud.material.opacity = 1 - span(t, tk.sebenarnya + 0.45, tk.sebenarnya + 0.85);
  }
  showPop(cp.cloudX, t, tk.langit - 0.05, tk.sebenarnya, 4.2, 0.3); cp.cloudX.position.set(4.6, 17.2, 2);
  // shell lifts away (cut-away) after "Sebenarnya", comes back for the pull-out
  let lift = 0;
  if (t >= S.server && t < S.berpeluh) lift = span(t, tk.sebenarnya + 0.25, tk.sebenarnya + 1.1);
  else if (t >= S.berpeluh && t < S.akhir) lift = 1 - span(t, S.berpeluh + 0.8, S.berpeluh + 1.8);
  cp.shell.position.y = lift * 16; cp.shell.visible = lift < 0.99;
  cp.shellMats.forEach((m) => { m.opacity = 1 - lift; m.depthWrite = lift < 0.05; });
  cp.fans.forEach((f) => f.mats.forEach((m) => { m.opacity = 1 - lift; m.depthWrite = lift < 0.05; }));
  const inside = t >= tk.sebenarnya && t < S.berpeluh + 1.8;
  // racks: LEDs blink; heat sprites rise; on "shut" they go dark from the hero rack outwards
  const dead = t >= tk.shut && t < S.berpeluh + 0.6;
  ledOrder.forEach(({ l, d }, k) => {
    const off = dead && t >= tk.shut + d * 0.06;
    const blinkRate = t >= tk.perlahan && t < S.berpeluh ? 2 : 6;
    const on = !off && Math.floor(t * blinkRate + l.s * 0.37) % 4 !== 0;
    l.l.material = on ? l.m : cp.ledOff;
  });
  const hot = inside ? (t < tk.haba - 0.4 ? 0.3 : t < tk.aircond ? 0.9 : t < tk.kalah ? lerp(0.9, 0.35, span(t, tk.aircond, tk.aircond + 1.5)) : t < tk.shut + 0.8 ? lerp(0.35, 1.2, span(t, tk.kalah - 0.2, tk.kalah + 1.2)) : lerp(1.2, 0.4, span(t, tk.shut + 0.8, tk.shut + 2))) : 0;
  cp.heat.forEach((hs) => {
    hs.s.visible = inside && hot > 0.05; if (!hs.s.visible) return;
    const c = (t * 0.6 + hs.ph) % 1; hs.s.position.set(hs.x, 4.6 + c * 3, hs.z); hs.s.scale.setScalar((1.6 + c * 1.6) * hot); hs.s.material.opacity = Math.sin(c * Math.PI) * Math.min(1, hot);
  });
  // cooling: fans spin from "aircond", cold air flows along the aisles, chilled water runs in the pipes; all lose on "kalah"
  const coolOn = inside && t >= tk.aircond - 0.4, coolK = coolOn ? span(t, tk.aircond - 0.4, tk.aircond + 0.4) * (1 - span(t, tk.kalah - 0.1, tk.kalah + 0.8)) : (inside ? 0.25 : 0);
  cp.units.forEach((u, i) => (u.fan.rotation.x = t * (2 + 14 * coolK) + i));
  cp.coldTiles.forEach((m) => (m.material.opacity = 0.08 + 0.32 * coolK));
  cp.coldPx.forEach((p, i) => {
    p.s.visible = coolK > 0.02; if (!p.s.visible) return;
    const c = ((t * p.sp) / 18 + p.ph) % 1; p.s.position.set(-9.4 + c * 17, p.y, p.lane + Math.sin(c * 9 + i) * 0.3);
    p.s.material.opacity = coolK * Math.min(1, Math.sin(c * Math.PI) * 1.6); p.s.scale.setScalar(1.2 + 0.4 * Math.sin(t * 3 + i));
  });
  const waterK = inside && t >= tk.air10 - 0.3 ? span(t, tk.air10 - 0.3, tk.air10 + 0.3) * (1 - span(t, tk.kalah, tk.kalah + 0.8)) : 0;
  cp.waterPx.forEach((p) => { p.s.visible = waterK > 0.02; if (!p.s.visible) return; const c = (t * 0.5 + p.ph) % 1; p.s.position.set(-11 + c * 22, 4.95, -cp.D / 2 + 0.55); p.s.material.opacity = waterK; });
  cp.pipeM.emissiveIntensity = 0.15 + 0.6 * waterK;
  // hero chip: cyan -> orange -> red; slows down, then shuts down
  let ck = 0.25;
  if (t >= tk.cip9 - 0.3 && t < tk.aircond) ck = lerp(0.25, 0.7, span(t, tk.cip9 - 0.3, tk.haba + 0.2));
  else if (t >= tk.aircond && t < tk.kalah - 0.2) ck = lerp(0.7, 0.35, span(t, tk.aircond, tk.aircond + 1.5));
  else if (t >= tk.kalah - 0.2 && t < S.berpeluh + 0.6) ck = lerp(0.35, 1, span(t, tk.kalah - 0.2, tk.perlahan));
  const chipOff = t >= tk.shut && t < S.berpeluh + 0.6;
  const cc = C("#00C2FF").lerp(C("#FF8A00"), clamp01(ck * 1.6)).lerp(C("#FF4D5E"), clamp01((ck - 0.6) * 2.5));
  const slow = t >= tk.perlahan && !chipOff ? 0.5 + 0.5 * Math.sin(t * 5) : 1;
  cp.chipM.emissive.copy(cc); cp.chipM.emissiveIntensity = chipOff ? 0 : (0.5 + ck * 0.8) * slow;
  cp.finM.emissiveIntensity = chipOff ? 0.1 : Math.max(0, ck - 0.4) * 1.2;
  cp.chipGlow.visible = !chipOff; cp.chipGlow.material.color.copy(cc); cp.chipGlow.scale.setScalar(2 + ck * 1.6);
  cp.chipHeat.forEach((p) => {
    p.s.visible = inside && !chipOff && ck > 0.45; if (!p.s.visible) return;
    const c = (t * 0.9 + p.ph) % 1; p.s.position.set(Math.sin(c * 8 + p.ph * 9) * 0.25, 0.5 + c * 1.8, 0.25); p.s.scale.setScalar(0.5 + c * 0.9); p.s.material.opacity = Math.sin(c * Math.PI) * clamp01((ck - 0.45) * 2.5);
  });
  // heat meter beside the chip
  const mOn = inside && t >= tk.cip9 - 0.2 && t < S.berpeluh + 0.6;
  cp.meter.visible = mOn;
  if (mOn) {
    const speed = t < tk.perlahan ? 3 : t < tk.diri10 ? 2 : t < tk.shut ? 1 : 0;
    paintMeter(cp.meterD, { heat: Math.round(ck * 8), speed });
    const s = pop(t, tk.cip9 - 0.2, 0.35); cp.meter.scale.set(2.4 * s, 1.2 * s, 1);
  }
  // sweating hall + scroll arcs from the town
  const sw = t >= S.berpeluh + 1.6 && t < S.akhir;
  cp.drops.forEach((d, i) => {
    d.s.visible = sw; if (!sw) return;
    const c = ((t - S.berpeluh) * 0.45 + d.ph) % 1, y = d.y0 - c * 3.8;
    d.s.position.set(d.wall === "f" ? d.x : d.x, y, d.wall === "f" ? d.z : d.z); d.s.material.opacity = Math.min(1, (1 - c) * 2) * span(t, tk.berpeluh - 0.4, tk.berpeluh + 0.2);
    d.s.scale.set(0.9, 1.1, 1);
  });
  cp.arcs.forEach((a, i) => {
    const t0 = tk.scroll - 0.4 + i * 0.07, on = t >= t0 && t < S.akhir;
    a.tube.material.opacity = on ? 0.45 * span(t, t0, t0 + 0.4) : 0;
    showPop(a.ph, t, t0 - 0.1, S.akhir, 2.4, 0.3);
    a.pkt.visible = on; if (on) { const c = ((t - t0) * 0.7 + i * 0.13) % 1; a.pkt.position.copy(a.c.getPoint(c)); }
  });
}

// ---------------------------------------------------------------- phone: every app just spins
function statePhone(t) {
  if (t < S.phone - 0.5 || t > S.kedai + 0.5) return;
  const k = t < tk.app3 - 0.15 ? 0 : Math.min(9, 1 + Math.floor((t - tk.app3 + 0.15) / 0.11));
  paintPhoneApps(phD, { k, step: STEP(t), open: t >= tk.takde3 - 0.1 });
  desk.man.look(t >= tk.loading && t < S.kedai ? Math.sin(t * 7) * 0.5 : -0.4);
}

// ---------------------------------------------------------------- shop: e-wallet scan fails, customer takes out cash
function stateShop(t) {
  if (t < S.kedai - 0.5 || t > S.pejabat + 0.5) return;
  const st = t < tk.ewallet - 0.05 ? 0 : t < tk.gagal - 0.05 ? 1 : 2;
  paintTerminal(shop.termD, { st, step: STEP(t) });
  // customer raises the phone to the terminal on "bayar", lowers it after "Gagal"
  const up = span(t, tk.bayar - 0.2, tk.bayar + 0.4) * (1 - span(t, tk.gagal + 0.4, tk.gagal + 0.9));
  shop.phone.position.set(-0.25, 1.95 + up * 0.5, 0.5 + up * 0.5);
  shop.cust.look(t >= tk.gagal && t < tk.cari ? Math.sin((t - tk.gagal) * 9) * 0.5 : 0);
  showPop(shop.x, t, tk.gagal - 0.05, S.pejabat, 1.8, 0.3);
  showPop(shop.cashSign, t, tk.tunai - 0.15, S.pejabat, 1, 0.3); if (shop.cashSign.visible) shop.cashSign.scale.set(4.4 * shop.cashSign.scale.x, 2.2 * shop.cashSign.scale.x, 1);
  shop.bills.forEach((b, i) => {
    const a = tk.cari + i * 0.18; b.visible = t >= a && t < S.pejabat;
    if (!b.visible) return;
    const k = span(t, a, a + 0.6), s = pop(t, a, 0.25);
    b.position.set(lerp(4.2, 0.4 + i * 0.5, k), lerp(3.2, 2.3 + i * 0.12, k) + Math.sin(k * Math.PI) * 1.2, lerp(2.2, -0.9, k)); b.scale.set(1.8 * s, 0.9 * s, 1);
  });
}

// ---------------------------------------------------------------- office: cloud file will not open, inbox stays empty
function stateOffice(t) {
  if (t < S.pejabat - 0.5 || t > S.airport + 0.5) return;
  const st = t < tk.file5 - 0.05 ? 0 : t < tk.buka - 0.05 ? 1 : 2;
  const mail = t < tk.email - 0.1 ? 0 : t < tk.masuk - 0.1 ? 1 : 2;
  paintOffice(lapD, { st, mail, step: STEP(t) });
  showPop(off.cloudIc, t, tk.cloud5 - 0.1, S.airport, 1, 0.3); if (off.cloudIc.visible) off.cloudIc.scale.set(2.6 * off.cloudIc.scale.x, 1.6 * off.cloudIc.scale.x, 1);
  showPop(off.x, t, tk.buka - 0.05, S.airport, 1.1, 0.3);
  desk2.man.look(t >= tk.buka ? Math.sin(t * 6) * 0.4 : -0.9);
}

// ---------------------------------------------------------------- airport: check-in stuck, the queue grows
const Q0 = V(-7, 0, -1.6);
function stateAirport(t) {
  if (t < S.airport - 0.5 || t > S.senyap + 0.5) return;
  const a = tk.tersangkut6 - 0.3, k = (t - a) / 0.14, b = Math.max(0, Math.min(6, Math.floor(k)));
  const flip = k >= 0 && k < 6 ? Math.floor(k) : -1, fk = flip >= 0 ? Math.floor((k - flip) * 3) : 0;
  paintCheckin(air.bd, { b, flip, fk });
  ad.kiosks.forEach((ks, i) => paintKiosk(ks.d, { st: t >= tk.tersangkut6 + i * 0.12 ? 1 : 0, step: STEP(t) }));
  air.people.forEach((P, i) => {
    const slot = Q0.clone().add(V(Math.sin(i * 1.7) * 0.25, 0, i * 1.3));
    const ta = i < 5 ? -1 : tk.barisan - 0.6 + (i - 5) * 0.2, dx = Math.max(0, ta - t) * 5.5, moving = dx > 0.01;
    P.p.obj.position.set(slot.x + dx, 0, slot.z);
    P.p.obj.rotation.y = moving ? -Math.PI / 2 : Math.PI + Math.sin(t * 1.3 + P.ph) * (t > tk.tersangkut6 ? 0.5 : 0.1);
    P.p.walk(t + P.ph, moving); if (!moving) P.p.obj.position.y = 0;
    P.p.look(t > tk.tersangkut6 && !moving ? Math.sin(t * 3 + P.ph) * 0.6 : 0);
    const qOn = [1, 3, 6, 9].includes(i);
    if (qOn) { showPop(P.q, t, tk.panjang - 0.2 + i * 0.05, S.senyap, 1.6, 0.3); P.q.position.set(slot.x + dx, 4.4, slot.z); } else P.q.visible = false;
  });
  ad.agent.look(t > tk.tersangkut6 ? Math.sin(t * 4) * 0.6 : 0);
}

// ---------------------------------------------------------------- city at night: every notification disappears
const R_ = V(1, 0, -1).normalize();
function stateCity(t) {
  if (t < S.senyap - 0.5 || t > S.soalan + 0.5) return;
  city.lamps.forEach((l) => { l.hm.emissiveIntensity = 1.4; l.gl.visible = true; });
  city.cars.forEach((c) => {
    const s = c.s0 + c.v * (t - S.senyap) * 0.6 * c.dir, pos = ((s % 104) + 104) % 104 - 52;
    if (c.alongX) { c.group.position.set(pos, 0, c.lane); c.group.rotation.y = c.dir > 0 ? 0 : Math.PI; }
    else { c.group.position.set(c.lane, 0, pos); c.group.rotation.y = c.dir > 0 ? -Math.PI / 2 : Math.PI / 2; }
    c.head.emissiveIntensity = 1.2; c.tail.emissiveIntensity = 0.8; c.beam.visible = true;
  });
  notes.forEach((n) => {
    const gone = tk.senyap - 0.15 + n.i * 0.06, born = S.senyap + 0.1 + n.ph * 0.8;
    n.s.visible = t >= born && t < gone + 0.25;
    if (!n.s.visible) return;
    const s = pop(t, born, 0.3) * (1 - span(t, gone, gone + 0.25));
    n.s.position.set(n.b.x, n.b.h + 2.6 + Math.sin(t * 3 + n.i) * 0.35, n.b.z); n.s.scale.setScalar(3.4 * Math.max(0.001, s));
  });
  showPop(deadBell, t, tk.notif - 0.1, S.soalan, 7, 0.35); deadBell.position.copy(R_.clone().multiplyScalar(-6)).add(V(0, 20, 0));
  showPop(deadX1, t, tk.notif + 0.15, S.soalan, 3.2, 0.25); deadX1.position.copy(deadBell.position).add(V(2.3, -2.3, 0));
  showPop(deadPlay, t, tk.video7 - 0.1, S.soalan, 7, 0.35); deadPlay.position.copy(R_.clone().multiplyScalar(6)).add(V(0, 20, 0));
  showPop(deadX2, t, tk.video7 + 0.15, S.soalan, 3.2, 0.25); deadX2.position.copy(deadPlay.position).add(V(2.3, -2.3, 0));
}

function draw(t) {
  document.getElementById("iso-wrap").style.opacity = "1";
  const { heat } = frame(shotAt(t), t);
  stateCampus(t, heat); statePhone(t); stateShop(t); stateOffice(t); stateAirport(t); stateCity(t);
  renderer.render(scene, cam);
}
window.YA_ISO = { draw };
let lastT = 0;
window.addEventListener("hf-seek", (e) => { lastT = e.detail.time; draw(lastT); });
fontsReady.then(() => draw(lastT));
window.__hf = window.__hf || {}; window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady.iso = Promise.all([fontsReady, renderer.compileAsync ? renderer.compileAsync(scene, cam).catch(() => {}) : Promise.resolve()]);
draw(0);
