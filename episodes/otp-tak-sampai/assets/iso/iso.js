// Isometric 3D world for "Apa Jadi Kalau Kod OTP Tak Pernah Sampai?" (#15, built on the #08 steady template + #12 worlds()).
// STEADY pacing: one script line = one scene = one place, one main action, one smooth camera move.
// Pure function of timeline time: draw(t) runs on every hf-seek with absolute seconds.
import * as THREE from "../vendor/three.module.js";
import * as K from "./kit.js";
import { buildCity } from "./elec.js";
import { OT, topSprite, bigPhone, phoneBg, codeBoxes, button, spinner, lockGlyph, txt, buildBank, buildOnline, buildNewPhone, buildReset, buildHouse, SAX } from "./otp.js";

const T = window.YA_T, S = T.scenes;
const WD = (n, w, k = 0) => { const x = T.words[n].filter((v) => v[0].toLowerCase().startsWith(w.toLowerCase()))[k]; if (!x) throw new Error("word " + n + " " + w); return x[1]; };
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const ease = (x) => { x = clamp01(x); return x * x * (3 - 2 * x); };
const lerp = (a, b, k) => a + (b - a) * k;
const span = (t, a, b) => ease((t - a) / (b - a));
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const { rr } = K;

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
const CT = V(0, 0, 0), BK = V(300, 0, 0), ON = V(600, 0, 0), NB = V(900, 0, 0), RS = V(1200, 0, 0), HS = V(1500, 0, 0);
const city = buildCity(scene, CT), bank = buildBank(scene, BK), shop = buildOnline(scene, ON), nb = buildNewPhone(scene, NB), rs = buildReset(scene, RS), hs = buildHouse(scene, HS);
// the #08 plaza props are not part of this story: hide the opened phone, beacon and "?"; the table stays for our big phone
city.ph.visible = false; city.beacon.visible = false; city.what.visible = false;
const OCC = city.group.children.filter((c) => c.visible).map((c) => { const bb = new THREE.Box3().setFromObject(c); return { c, ctr: bb.getCenter(new THREE.Vector3()), top: bb.max.y, r: Math.max(bb.max.x - bb.min.x, bb.max.z - bb.min.z) / 2 }; }).filter((o) => o.top > 1.4 && o.r < 20);
const CP = bigPhone(city.group, 2.2, 4.4); CP.group.position.set(0, 0.9, 0); CP.group.rotation.y = Math.PI / 4;
const PHC = V(0, 0.9 + 2.2, 0); // centre of the plaza phone screen
const bubble = topSprite(K.TEX.bubbleGrey, 1.4, city.group);
// locks (then green ticks) over every building and house
const marks = [...city.blds.map((b) => ({ p: V(b.x, b.h + 1.6, b.z), d: b.d, r: b.r, s: 3.0 })), ...city.houses.map((h) => ({ p: V(h.x, 4.6, h.z), d: h.d, r: h.r, s: 2.2 }))]
  .map((m) => ({ ...m, lock: topSprite(OT.lock, m.s, city.group), ok: topSprite(OT.tick, m.s * 0.9, city.group) }));
const maxD = Math.max(...marks.map((m) => m.d));
const qCode = topSprite(OT.codeBox, 1, city.group), qWhat = topSprite(OT.what, 1, city.group);

// ---------------------------------------------------------------- key times (one main action per scene)
const tk = {
  tekan: WD(2, "tekan"), kod2: WD(2, "kod"), senyap: WD(2, "senyap"), takde2: WD(2, "Takde"),
  bank: WD(3, "bank"), tersekat: WD(3, "Tersekat"), masukkan: WD(3, "masukkan"), duit: WD(3, "Duit"), tak3: WD(3, "tak"),
  online: WD(4, "online"), dah4: WD(4, "dah"), bayaran: WD(4, "bayaran"), gagal: WD(4, "gagal"), troli: WD(4, "Troli"),
  phone5: WD(5, "phone"), chat: WD(5, "chat"), email: WD(5, "email"), semua5: WD(5, "semua"), disahkan: WD(5, "disahkan"),
  lupa: WD(6, "Lupa"), reset: WD(6, "reset"), tak6: WD(6, "tak"), sebab: WD(6, "sebab"), pernah6: WD(6, "pernah"), sampai6: WD(6, "sampai"),
  bandar: WD(7, "bandar"), orang7: WD(7, "orang"), terkunci: WD(7, "terkunci"),
  macam: WD(8, "macam"), nombor: WD(8, "nombor"), kunci8: WD(8, "kunci"),
  pass1: WD(9, "password"), cukup: WD(9, "cukup"), sebenarnya: WD(9, "Sebenarnya"), dicuri: WD(9, "dicuri"), kunci9: WD(9, "kunci"), pegang: WD(9, "pegang"), phone9: WD(9, "phone"),
  dibuat: WD(10, "dibuat"), hidup: WD(10, "hidup"), mati: WD(10, "mati"), kalau10: WD(10, "Kalau"), tak10: WD(10, "tak"), tutup: WD(10, "tutup"), pintu: WD(10, "pintu"),
  geram: WD(11, "geram"), sebenarnya11: WD(11, "sebenarnya"), halang: WD(11, "halang"), scammer: WD(11, "scammer"), rumah: WD(11, "rumah"),
};
const ISO = [1, 0.82, 1], LOW = [1, 0.5, 1], TOPV = [0.55, 2.2, 0.75];
const at = (base, x, y, z) => base.clone().add(V(x, y, z));
const DOORW = HS.clone().add(hs.DOOR), HOUSEC = HS.clone().add(V(0, 2.6, 0));

const SHOTS = [
  // crane down from the evening city onto the big phone on the plaza table
  { t0: 0, from: { p: V(0, 4, 0), h: 46, dir: TOPV }, to: { p: PHC.clone(), h: 8.4, dir: LOW }, zoom: 3.3, drift: 0.97, bg: "#f2d6b3", night: 0.22 },
  // same phone, continuous slow push-in to the screen
  { t0: S.senyap, from: { p: PHC.clone(), h: 8.4 }, to: { p: PHC.clone().add(V(0, -0.5, 0)), h: 6.6 }, dir: LOW, bg: "#f2d6b3", night: 0.25 },
  { t0: S.bank, from: { p: at(BK, -1.6, 4.4, 1.2), h: 11.5 }, to: { p: at(BK, 0.6, 4.6, -0.8), h: 10 }, dir: [1, 0.55, 1], bg: "#e6eef8", night: 0.05 },
  { t0: S.online, from: { p: at(ON, -0.8, 2.8, 0.8), h: 17.5 }, to: { p: at(ON, 0.2, 2.8, -0.2), h: 16 }, dir: [1, 0.7, 1], bg: "#e6eef8", night: 0.05, shake: [tk.gagal, 0.25, 0.35] },
  { t0: S.baru, from: { p: at(NB, -0.8, 4.6, -0.7), h: 16 }, to: { p: at(NB, -0.8, 3.6, -0.7), h: 14 }, dir: [1, 0.7, 1], bg: "#e6eef8", night: 0.05 },
  { t0: S.reset, from: { p: at(RS, 0, 2.6, 0), h: 12.5 }, to: { p: at(RS, 0, 2.6, 0), h: 10 }, dir: [1, 0.6, 1], bg: "#e8e2d8", night: 0.1 },
  { t0: S.bandar, from: { p: V(0, 3, 0), h: 34 }, to: { p: V(0, 3, 0), h: 58 }, dir: [1, 1.15, 1], bg: "#0d1a38", night: 0.85, shake: [tk.terkunci + 0.5, 0.25, 0.4] },
  // same city: zoom down onto the small floating code box
  { t0: S.soalan, from: { p: V(0, 3, 0), h: 58, dir: [1, 1.15, 1] }, to: { p: V(0, 8, 0), h: 11, dir: ISO }, zoom: 3.2, drift: 0.94, bg: "#0d1a38", night: 0.85 },
  { t0: S.kunci, from: { p: at(HS, 0.9, 2.4, 2.2), h: 19 }, to: { p: DOORW.clone().add(SAX(3.0)).add(V(0, 0.3, 0)), h: 15.5 }, dir: ISO, bg: "#0a1733", night: 0.6 },
  // same house: pull out to show the code's trip (server -> tower -> phone)
  { t0: S.sekali, from: { p: DOORW.clone().add(SAX(3.0)).add(V(0, 0.3, 0)), h: 15.5 }, to: { p: HS.clone().add(SAX(-1.4)).add(V(0, 2.2, 0)), h: 28 }, dir: ISO, bg: "#0a1733", night: 0.6, shake: [tk.tutup + 0.15, 0.3, 0.35] },
  { t0: S.scammer, from: { p: HS.clone().add(SAX(-1.4)).add(V(0, 2.2, 0)), h: 28 }, to: { p: DOORW.clone().add(SAX(-1.2)).add(V(0, 0.8, 0)), h: 18 }, dir: ISO, bg: "#0a1733", night: 0.6, shake: [tk.halang - 0.05, 0.2, 0.3] },
  { t0: S.akhir, from: { p: V(0, 3, 0), h: 62 }, to: { p: V(0, 3, 0), h: 56 }, dir: [1, 1.15, 1], fy: 0.16, bg: "#0d1a38", night: 0.85 },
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
  } else {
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
const showPop = (spr, t, a, b, size, d = 0.3) => { spr.visible = t >= a && t < b; if (spr.visible) spr.scale.setScalar(size * pop(t, a, d)); };
const blink = (t) => Math.floor(t * 2.2) % 2 === 0;
const arc = (a, b, k, hgt) => a.clone().lerp(b, k).add(V(0, Math.sin(k * Math.PI) * hgt, 0));

// ---------------------------------------------------------------- city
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
// the plaza phone screen: code boxes, "hantar kod", sending..., then nothing
function paintCityPhone(t) {
  CP.scr.paint((g, w, h) => {
    phoneBg(g, w, h);
    txt(g, "Masukkan kod", w / 2, 230, 50, "#fff");
    txt(g, "Kod dihantar ke phone korang", w / 2, 300, 26, "rgba(255,255,255,0.7)", 600);
    const silent = t >= tk.senyap;
    codeBoxes(g, 38, 380, 60, 0, 0, blink(t), "#00C2FF", silent && blink(t * 0.7));
    const press = t >= tk.tekan - 0.05 && t < tk.tekan + 0.3 ? 1 : 0;
    button(g, 76, 560, w - 152, 96, "HANTAR KOD", "#0066DE", press);
    if (t >= tk.tekan && t < tk.senyap) { spinner(g, w / 2, 780, 40, t); txt(g, "Menunggu mesej...", w / 2, 860, 30, "#fff", 600); }
    if (silent) {
      const k = span(t, tk.senyap, tk.senyap + 0.5);
      g.globalAlpha = k; g.fillStyle = "rgba(255,255,255,0.12)"; rr(g, 70, 720, w - 140, 220, 30); g.fill();
      g.strokeStyle = "#94a3b8"; g.lineWidth = 8; rr(g, w / 2 - 60, 750, 120, 84, 12); g.stroke(); g.beginPath(); g.moveTo(w / 2 - 60, 756); g.lineTo(w / 2, 800); g.lineTo(w / 2 + 60, 756); g.stroke();
      txt(g, "Tiada mesej", w / 2, 890, 34, "#cbd5e1", 700); g.globalAlpha = 1;
    }
  });
}
function stateCity(t, h, night) {
  const inCity = t < S.bank || t >= S.bandar;
  if (!inCity) return;
  cutaway(h);
  const lit = lerp(0.15, 0.95, clamp01((night - 0.1) / 0.5));
  city.blds.forEach((b) => (b.mat.emissiveIntensity = lit));
  city.houses.forEach((b) => (b.mat.emissiveIntensity = lit));
  city.lamps.forEach((l) => { l.hm.emissiveIntensity = lit * 1.4; l.gl.visible = night > 0.3; });
  city.cars.forEach((c, i) => { const p = cityCarPos(c, t); c.group.position.copy(p); c.group.rotation.y = c.alongX ? (c.dir > 0 ? 0 : Math.PI) : (c.dir > 0 ? -Math.PI / 2 : Math.PI / 2); });
  CP.group.visible = t < S.bank; city.group.children.forEach(() => {});
  if (t < S.bank) paintCityPhone(t);
  CP.glow.material.opacity = 0.5 + 0.15 * Math.sin(t * 3);
  // waiting bubble beside the phone: pulses after "tekan", fades on "senyap"
  const bOn = t >= tk.tekan + 0.1 && t < tk.senyap + 0.6;
  bubble.visible = bOn;
  if (bOn) { bubble.position.copy(V(0, 0.9, 0)).add(SAX(1.9, 4.5)); bubble.scale.setScalar(1.3 * pop(t, tk.tekan + 0.1) * (1 + 0.06 * Math.sin(t * 9))); bubble.material.opacity = 1 - span(t, tk.senyap, tk.senyap + 0.6); }
  // locks over the city (wave from the centre), turned into ticks at the end
  marks.forEach((m) => {
    const a = lerp(tk.bandar - 0.1, tk.terkunci + 0.3, m.d / maxD) + m.r * 0.12;
    const lockOn = t >= a && t < S.akhir + 0.15 + m.r * 0.6;
    m.lock.visible = lockOn && t >= S.bandar;
    if (m.lock.visible) { m.lock.position.copy(m.p).add(V(0, Math.sin(t * 2 + m.r * 6) * 0.15, 0)); m.lock.scale.setScalar(m.s * pop(t, a, 0.3) * (t >= S.akhir ? 1 - span(t, S.akhir + m.r * 0.6, S.akhir + 0.15 + m.r * 0.6) : 1)); }
    const okA = S.akhir + 0.1 + m.r * 0.6;
    m.ok.visible = t >= okA; if (m.ok.visible) { m.ok.position.copy(m.p); m.ok.scale.setScalar(m.s * 0.9 * pop(t, okA, 0.3)); }
  });
  // the question: a small code box floating over the plaza, then "?"
  showPop(qCode, t, S.soalan + 0.3, S.kunci, 1, 0.35);
  if (qCode.visible) { qCode.scale.set(3.4 * pop(t, S.soalan + 0.3, 0.35), 1.33 * pop(t, S.soalan + 0.3, 0.35), 1); qCode.position.set(0, 8 + Math.sin(t * 2) * 0.12, 0); }
  showPop(qWhat, t, tk.macam - 0.05, S.kunci, 2.4, 0.35); qWhat.position.set(0, 10.4 + Math.sin(t * 3) * 0.12, 0);
}

// ---------------------------------------------------------------- bank app: stuck on the code screen, balance locked
function stateBank(t) {
  if (t < S.bank || t >= S.online) return;
  const stuck = t >= tk.tersekat, locked = t >= tk.tak3 - 0.1;
  bank.P.scr.paint((g, w, h) => {
    phoneBg(g, w, h, "#0066DE", "#0B1E3F");
    txt(g, "BANK", 60, 140, 56, "#fff", 800, "left");
    g.fillStyle = "rgba(255,255,255,0.12)"; rr(g, 40, 200, w - 80, 220, 30); g.fill();
    txt(g, "Baki akaun", 80, 250, 30, "rgba(255,255,255,0.8)", 600, "left");
    g.save(); g.filter = "blur(10px)"; txt(g, "RM 8,888.88", 80, 340, 66, "#fff", 800, "left"); g.restore();
    if (locked) { const k = pop(t, tk.tak3 - 0.1, 0.35); g.fillStyle = `rgba(11,30,63,${0.55 * Math.min(1, k)})`; rr(g, 40, 200, w - 80, 220, 30); g.fill(); lockGlyph(g, w / 2, 310, 150 * k, "#FF4D5E"); }
    txt(g, "Masukkan kod", w / 2, 520, 44, "#fff");
    const shake = stuck && t < tk.tersekat + 0.5 ? Math.sin((t - tk.tersekat) * 60) * 12 * (1 - (t - tk.tersekat) / 0.5) : 0;
    codeBoxes(g, 38 + shake, 580, 60, 0, 0, blink(t), "#00C2FF", stuck);
    if (stuck) txt(g, "Kod belum diterima", w / 2, 720, 30, "#FF8A9A", 700);
    spinner(g, w / 2, 840, 34, t, "#ffffff");
  });
  showPop(bank.lock, t, tk.tak3 - 0.1, S.online, 1.8, 0.35); bank.lock.position.copy(bank.P.group.position).add(SAX(1.1, 5.4));
  bank.man.look(Math.sin(t * 1.5) * 0.15 + (stuck ? 0.3 : 0));
}

// ---------------------------------------------------------------- online checkout: pay bar, fail, trolley left behind
function stateOnline(t) {
  if (t < S.online || t >= S.baru) return;
  const fail = t >= tk.gagal;
  shop.scr.paint((g, w, h) => {
    g.fillStyle = fail ? "#7f1d2a" : "#0B1E3F"; g.fillRect(0, 0, w, h);
    txt(g, "TROLI KORANG", w / 2, 80, 50, "#fff");
    const C = ["#FF8A00", "#0066DE", "#22C55E", "#F59E0B"]; C.forEach((c, i) => { g.fillStyle = c; rr(g, 70 + i * 160, 140, 120, 100, 18); g.fill(); });
    if (!fail) {
      const k = span(t, tk.dah4, tk.gagal - 0.1);
      txt(g, k > 0 ? "Sahkan bayaran dengan kod..." : "Sedia untuk bayar", w / 2, 320, 34, "#cbd5e1", 600);
      g.fillStyle = "rgba(255,255,255,0.15)"; rr(g, 80, 380, w - 160, 50, 25); g.fill();
      g.fillStyle = "#00C2FF"; rr(g, 80, 380, Math.max(50, (w - 160) * k * 0.85), 50, 25); g.fill();
      button(g, 180, 460, w - 360, 80, "BAYAR", "#22C55E", t >= tk.dah4 - 0.1 && t < tk.dah4 + 0.2 ? 1 : 0);
    } else {
      txt(g, "BAYARAN GAGAL", w / 2, 350, 72, "#fff");
      txt(g, "Kod pengesahan tak diterima", w / 2, 440, 34, "#ffd1d6", 600);
    }
  });
  showPop(shop.x, t, tk.gagal, S.baru, 2.2, 0.3); shop.x.position.copy(shop.kiosk.position).add(V(0.4, 6.3, 0.4));
  // trolley rolls slowly away to the side, left behind
  const roll = span(t, tk.troli - 0.2, tk.troli + 1.6);
  shop.tr.group.position.copy(V(-1.2, 0, 1.2)).add(SAX(-1.8 * roll)).add(V(0, 0, 0.0));
  shop.tr.group.rotation.y = Math.PI / 4 + 0.35 * roll;
  shop.tr.wheels.forEach((w) => (w.rotation.y = roll * 6));
}

// ---------------------------------------------------------------- new phone: accounts try to move, bounce back
function paintPhoneNew(t, bad) {
  nb.nw.scr.paint((g, w, h) => {
    phoneBg(g, w, h);
    txt(g, "Phone baru", w / 2, 170, 40, "#fff");
    txt(g, "Sahkan akaun", w / 2, 250, 30, "rgba(255,255,255,0.75)", 600);
    codeBoxes(g, 34, 330, 46, 0, 0, blink(t), "#00C2FF", bad);
    if (bad) txt(g, "Tak boleh disahkan", w / 2, 500, 28, "#FF8A9A", 700); else spinner(g, w / 2, 520, 30, t);
  });
  nb.old.scr.paint((g, w, h) => {
    phoneBg(g, w, h, "#334155", "#1f2937");
    txt(g, "Phone lama", w / 2, 170, 38, "#e2e8f0");
    [["#22C55E", 120], ["#0066DE", 280]].forEach(([c, x]) => { g.fillStyle = c; rr(g, x - 60, 300, 120, 120, 30); g.fill(); });
  });
}
function stateNewPhone(t) {
  if (t < S.baru || t >= S.reset) return;
  const bad = t >= tk.disahkan;
  paintPhoneNew(t, bad);
  const A = nb.old.group.position.clone().add(V(0, 4.8, 0)), B = nb.nw.group.position.clone().add(V(0, 5.2, 0));
  [tk.chat, tk.email].forEach((a, i) => {
    const ic = nb.icons[i], go = span(t, a - 0.1, a + 0.7), back = span(t, tk.disahkan + i * 0.12, tk.disahkan + 0.7 + i * 0.12);
    ic.s.visible = t >= a - 0.15;
    if (!ic.s.visible) { ic.x.visible = false; return; }
    const k = go * (1 - back);
    ic.s.position.copy(arc(A, B, k, 2.2)).add(V(i * 0.4, i * 0.6, -i * 0.4)); ic.s.scale.setScalar(1.6 * pop(t, a - 0.15, 0.3));
    showPop(ic.x, t, tk.disahkan + 0.2 + i * 0.12, S.reset, 0.8, 0.25); ic.x.position.copy(ic.s.position).add(V(0.5, -0.5, 0.5));
  });
}

// ---------------------------------------------------------------- reset password: button pressed again and again
function stateReset(t) {
  if (t < S.reset || t >= S.bandar) return;
  const presses = []; for (let a = tk.reset - 0.1; a < tk.sampai6; a += 0.55) presses.push(a);
  const pressed = presses.some((a) => t >= a && t < a + 0.18);
  const gone = t >= tk.tak6 - 0.1, never = t >= tk.pernah6;
  rs.L.scr.paint((g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#0B1E3F"); gr.addColorStop(1, "#13315f"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    txt(g, "Lupa password?", w / 2, 110, 66, "#fff");
    g.fillStyle = "rgba(255,255,255,0.1)"; rr(g, 212, 175, 600, 70, 20); g.fill(); txt(g, "••••••••", w / 2, 212, 40, "#94a3b8", 700);
    button(g, 312, 285, 400, 90, "RESET", t >= tk.reset - 0.2 ? "#FF8A00" : "#0066DE", pressed ? 1 : 0);
    if (t >= tk.reset - 0.1) {
      spinner(g, w / 2 - 210, 460, 32, t, never ? "#FF4D5E" : "#00C2FF");
      txt(g, never ? "Kod tak pernah sampai" : "Menunggu kod...", w / 2 + 30, 462, 40, never ? "#FF8A9A" : "#e2e8f0", 700);
      if (gone) { g.globalAlpha = span(t, tk.tak6 - 0.1, tk.tak6 + 0.3); txt(g, "Hantar semula", w / 2, 560, 34, "#94a3b8", 600); g.globalAlpha = 1; }
    }
  });
  rs.man.look(pressed ? 0.25 : 0);
}

// ---------------------------------------------------------------- the digital house: two keys, the code's short life, the shut door
function paintHousePhone(t, mode) {
  hs.P.scr.paint((g, w, h) => {
    phoneBg(g, w, h);
    if (mode === "key") {
      const k = span(t, tk.phone9 + 0.2, tk.phone9 + 0.6);
      g.globalAlpha = 0.3 + 0.7 * k; g.fillStyle = "#00A3E0"; rr(g, 100, 260, 200, 200, 50); g.fill();
      g.strokeStyle = "#fff"; g.lineWidth = 16; g.lineCap = "round"; g.beginPath(); g.arc(160, 360, 30, 0, 7); g.stroke(); g.beginPath(); g.moveTo(190, 360); g.lineTo(270, 360); g.moveTo(250, 360); g.lineTo(250, 390); g.stroke();
      txt(g, "KUNCI KEDUA", w / 2, 540, 40, "#fff"); g.globalAlpha = 1;
    } else if (mode === "code") {
      const arrive = t >= tk.hidup - 0.2, dead = t >= tk.mati;
      txt(g, "Kod OTP", w / 2, 200, 40, "#fff");
      codeBoxes(g, 34, 280, 46, arrive && !dead ? 6 : 0, -1, false, "#00C2FF", dead);
      txt(g, dead ? "Kod tamat" : arrive ? "Sekali guna" : "Menunggu...", w / 2, 460, 32, dead ? "#FF8A9A" : "#cbd5e1", 700);
    } else txt(g, "Menunggu...", w / 2, 400, 32, "#cbd5e1", 700);
  });
}
const TH0 = SAX(-7.5).add(V(3.5, 0.3, 3.5)), THD = hs.DOOR.clone().add(V(0.6, -1.5, 1.6));
function thiefPos(t) {
  // walk in on "Sebenarnya", take key 1 on "dicuri", step back; come back in scene 11, get stopped on "halang"
  if (t < S.scammer) {
    const k = span(t, tk.sebenarnya - 0.2, tk.dicuri - 0.1), back = span(t, tk.dicuri + 0.5, tk.kunci9);
    return TH0.clone().lerp(THD, k * (1 - 0.55 * back));
  }
  const k = span(t, S.scammer + 0.2, tk.sebenarnya11), back = span(t, tk.halang + 0.2, tk.halang + 1.4);
  return TH0.clone().lerp(THD, 0.45 + 0.55 * k - 0.7 * back);
}
function stateHouse(t, h) {
  if (t < S.kunci || t >= S.akhir) return;
  const sp = hs.sp, D = hs.DOOR;
  const L1 = D.clone().add(V(0.45, 0.1, 0.5)), L2 = D.clone().add(V(0.45, -0.7, 0.5));
  // door: shut in 09, ajar while waiting for the second key in 10, slammed on "tutup"
  const ajar = span(t, S.sekali + 0.3, S.sekali + 1.2) * (1 - span(t, tk.tutup - 0.05, tk.tutup + 0.2));
  const jig = t >= tk.sebenarnya11 && t < tk.sebenarnya11 + 0.6 ? Math.sin((t - tk.sebenarnya11) * 50) * 0.03 : 0;
  hs.hinge.rotation.y = -1.0 * ajar + jig;
  hs.inside.material.opacity = 0.9 * ajar; hs.frameMat.emissiveIntensity = 1.6 * ajar;
  // lock plates: 1 = password (blue), 2 = phone (cyan); 1 flashes red once stolen
  const stolen = t >= tk.dicuri && t < S.sekali;
  hs.lock1.emissive.set(stolen && Math.floor(t * 6) % 2 ? "#FF4D5E" : "#0066DE"); hs.lock1.emissiveIntensity = t >= tk.pass1 - 0.1 ? 1.4 : 0.4;
  hs.lock2.emissiveIntensity = t >= tk.kunci9 - 0.1 ? 1.2 + 0.4 * Math.sin(t * 6) : 0.4;
  // key 1 (password): at the door, stolen by the thief
  const tp = thiefPos(t);
  hs.thief.obj.visible = t >= tk.sebenarnya - 0.3 && t < S.sekali || t >= S.scammer;
  hs.thief.obj.position.copy(tp); hs.thief.obj.rotation.y = Math.atan2(THD.x - TH0.x, THD.z - TH0.z) + ((t < S.scammer && t > tk.dicuri + 0.5) || t > tk.halang + 0.2 ? Math.PI : 0);
  hs.thief.walk(t, true);
  const k1On = (t >= tk.pass1 - 0.15 && t < S.sekali) || (t >= S.scammer);
  sp.key1.visible = k1On;
  if (k1On) {
    const hand = tp.clone().add(V(0.3, 2.3, 0.3));
    const p = t >= S.scammer ? hand : t < tk.dicuri ? L1.clone().add(V(0.5, 0.6, 0.5)) : L1.clone().add(V(0.5, 0.6, 0.5)).lerp(hand, span(t, tk.dicuri, tk.dicuri + 0.5));
    sp.key1.position.copy(p); sp.key1.scale.setScalar(1.3 * pop(t, t >= S.scammer ? S.scammer : tk.pass1 - 0.15));
  }
  // key 2 (the phone): appears on "kunci kedua", flies into the phone on "phone korang"
  const k2On = t >= tk.kunci9 - 0.15 && t < tk.phone9 + 0.7;
  sp.key2.visible = k2On;
  if (k2On) { sp.key2.position.copy(arc(L2.clone().add(V(0.5, 0.4, 0.5)), hs.PHN.clone().add(V(0, 0.6, 0)), span(t, tk.phone9 - 0.1, tk.phone9 + 0.5), 1.6)); sp.key2.scale.setScalar(1.3 * pop(t, tk.kunci9 - 0.15) * (1 - 0.5 * span(t, tk.phone9 + 0.3, tk.phone9 + 0.7))); }
  paintHousePhone(t, t >= S.sekali ? "code" : t >= tk.phone9 ? "key" : "wait");
  hs.P.glow.material.opacity = t >= tk.phone9 && t < S.sekali ? 0.9 : 0.45;
  // 10: one code made at the server, travels via the tower to the phone, lives a short while, dies
  const SRV = hs.SRV, TOP = hs.TOP, PHN = hs.PHN.clone().add(V(0, 1.6, 0));
  const c1 = t >= tk.dibuat - 0.1 && t < tk.mati + 0.5;
  sp.code.visible = c1;
  if (c1) {
    const a = tk.dibuat - 0.1, k1 = span(t, a, a + 0.7), k2 = span(t, a + 0.7, tk.hidup - 0.2);
    const p = k2 > 0 ? arc(TOP, PHN, k2, 1.2) : arc(SRV, TOP, k1, 1.0);
    sp.code.position.copy(p); const s = pop(t, a, 0.3) * (1 - span(t, tk.mati, tk.mati + 0.5)); sp.code.scale.set(2.4 * s, 0.94 * s, 1);
    sp.code.material.opacity = 1 - span(t, tk.mati, tk.mati + 0.5);
  }
  const rOn = t >= tk.hidup - 0.2 && t < tk.mati + 0.6;
  hs.ring.visible = rOn;
  if (rOn) {
    const left = 1 - clamp01((t - tk.hidup + 0.2) / (tk.mati - tk.hidup + 0.2));
    hs.timer.paint((g) => { g.clearRect(0, 0, 256, 256); g.lineWidth = 18; g.lineCap = "round"; g.strokeStyle = "rgba(255,255,255,0.2)"; g.beginPath(); g.arc(128, 128, 100, 0, 7); g.stroke(); g.strokeStyle = left > 0.3 ? "#00C2FF" : "#FF4D5E"; g.beginPath(); g.arc(128, 128, 100, -Math.PI / 2, -Math.PI / 2 + Math.max(0.001, left) * Math.PI * 2); g.stroke(); });
    hs.ring.position.copy(PHN); hs.ring.scale.setScalar(3.4 * pop(t, tk.hidup - 0.2, 0.3)); hs.ring.material.opacity = 1 - span(t, tk.mati + 0.1, tk.mati + 0.6);
  }
  // the second try: the key never arrives (stops at the tower, crossed)
  const c2 = t >= tk.kalau10 - 0.1 && t < tk.tutup + 0.2;
  sp.code2.visible = c2;
  if (c2) { const k = span(t, tk.kalau10 - 0.1, tk.tak10); sp.code2.position.copy(arc(SRV, TOP, k, 1.0)); const s = pop(t, tk.kalau10 - 0.1) * (1 - span(t, tk.tutup - 0.2, tk.tutup + 0.2)); sp.code2.scale.set(2.4 * s, 0.94 * s, 1); }
  showPop(sp.x2, t, tk.tak10 + 0.1, tk.tutup + 0.2, 1.4, 0.25); sp.x2.position.copy(TOP).add(V(0.9, -0.6, 0.9));
  showPop(sp.lock, t, tk.pintu - 0.1, S.scammer, 2.2, 0.3); sp.lock.position.copy(D).add(V(0.8, 2.8, 0.8));
  // 11: the thief comes back with the stolen password: the door stays shut, a green shield
  showPop(sp.x, t, tk.sebenarnya11 + 0.2, tk.halang + 0.4, 1.2, 0.25); sp.x.position.copy(D).add(V(1.2, 0.5, 1.2));
  showPop(sp.shield, t, tk.halang - 0.1, S.akhir, 2.8, 0.35); sp.shield.position.copy(D).add(V(0.6, 2.6, 0.6));
  if (sp.shield.visible) sp.shield.scale.multiplyScalar(1 + 0.04 * Math.sin(t * 5));
}

// only the world on screen is drawn (keeps the CPU render fast)
function worlds(t) {
  city.group.visible = t < S.bank || (t >= S.bandar && t < S.kunci) || t >= S.akhir;
  bank.group.visible = t >= S.bank && t < S.online; shop.group.visible = t >= S.online && t < S.baru; nb.group.visible = t >= S.baru && t < S.reset;
  rs.group.visible = t >= S.reset && t < S.bandar; hs.group.visible = t >= S.kunci && t < S.akhir;
}
function draw(t) {
  document.getElementById("iso-wrap").style.opacity = "1";
  worlds(t);
  const { h, night } = frame(shotAt(t), t);
  stateCity(t, h, night); stateBank(t); stateOnline(t); stateNewPhone(t); stateReset(t); stateHouse(t, h);
  renderer.render(scene, cam);
}
window.YA_ISO = { draw };
window.addEventListener("hf-seek", (e) => draw(e.detail.time));
window.__hf = window.__hf || {}; window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady.iso = renderer.compileAsync ? renderer.compileAsync(scene, cam).catch(() => {}) : Promise.resolve();
draw(0);
