// OTP world pieces for "Apa Jadi Kalau Kod OTP Tak Pernah Sampai?" (#15). Generic, no real brands or apps.
// Builds on kit.js (std, box, person, sprite) and elec.js (ET textures). Screens are live canvases redrawn per frame.
import * as THREE from "../vendor/three.module.js";
import { std, box, canvasTex, rr, FONT, person, sprite } from "./kit.js";
import { ET } from "./elec.js";

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const cyl = (r, h, mat, seg = 16) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), mat); m.castShadow = true; m.receiveShadow = true; return m; };
export const topSprite = (tex, s, parent) => { const m = sprite(tex, s, parent); m.material.depthTest = false; m.renderOrder = 12; m.visible = false; return m; };

// ---------------------------------------------------------------- icon textures
const roundIcon = (bg, paint) => canvasTex(256, 256, (g) => {
  g.fillStyle = bg; rr(g, 10, 10, 236, 236, 56); g.fill();
  g.fillStyle = "#fff"; g.strokeStyle = "#fff"; g.lineWidth = 18; g.lineCap = "round"; g.lineJoin = "round"; paint(g);
});
const lockPaint = (g) => { g.lineWidth = 22; g.beginPath(); g.moveTo(88, 120); g.lineTo(88, 92); g.arc(128, 92, 40, Math.PI, 0); g.lineTo(168, 120); g.stroke(); rr(g, 62, 116, 132, 98, 18); g.fill(); g.fillStyle = "rgba(0,0,0,0.35)"; g.beginPath(); g.arc(128, 156, 14, 0, 7); g.fill(); g.fillRect(122, 160, 12, 30); };
const keyPaint = (g) => { g.lineWidth = 20; g.beginPath(); g.arc(88, 128, 34, 0, 7); g.stroke(); g.beginPath(); g.moveTo(122, 128); g.lineTo(214, 128); g.moveTo(186, 128); g.lineTo(186, 160); g.moveTo(208, 128); g.lineTo(208, 152); g.stroke(); };
const shieldPaint = (g) => { g.beginPath(); g.moveTo(128, 32); g.lineTo(206, 62); g.quadraticCurveTo(206, 170, 128, 224); g.quadraticCurveTo(50, 170, 50, 62); g.closePath(); g.fill(); g.strokeStyle = "#22C55E"; g.lineWidth = 22; g.beginPath(); g.moveTo(92, 128); g.lineTo(118, 154); g.lineTo(166, 100); g.stroke(); };
const chatPaint = (g) => { rr(g, 46, 60, 164, 116, 30); g.fill(); g.beginPath(); g.moveTo(82, 170); g.lineTo(70, 214); g.lineTo(126, 172); g.fill(); };
const mailPaint = (g) => { rr(g, 44, 72, 168, 116, 14); g.fill(); g.strokeStyle = "#0066DE"; g.lineWidth = 14; g.beginPath(); g.moveTo(54, 84); g.lineTo(128, 142); g.lineTo(202, 84); g.stroke(); };
const codeTex = canvasTex(512, 200, (g) => {
  g.fillStyle = "#00C2FF"; rr(g, 8, 8, 496, 184, 50); g.fill(); g.fillStyle = "#0B1E3F"; g.font = FONT(64); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("OTP", 104, 104);
  g.fillStyle = "#fff"; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(214 + i * 50, 102, 15, 0, 7); g.fill(); }
});
const codeBoxTex = canvasTex(512, 200, (g) => {
  g.fillStyle = "#F5F7FA"; rr(g, 8, 8, 496, 184, 40); g.fill();
  for (let i = 0; i < 6; i++) { g.strokeStyle = "#94a3b8"; g.lineWidth = 8; rr(g, 30 + i * 78, 50, 62, 100, 14); g.stroke(); }
});
const houseSign = canvasTex(768, 180, (g) => { g.fillStyle = "#0B1E3F"; rr(g, 8, 8, 752, 164, 34); g.fill(); g.strokeStyle = "#00C2FF"; g.lineWidth = 8; rr(g, 22, 22, 724, 136, 26); g.stroke(); g.fillStyle = "#fff"; g.font = FONT(78); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("AKAUN KORANG", 384, 96); });
const serverSign = canvasTex(512, 140, (g) => { g.fillStyle = "#0066DE"; rr(g, 6, 6, 500, 128, 28); g.fill(); g.fillStyle = "#fff"; g.font = FONT(70); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("SERVER", 256, 74); });
const tick = canvasTex(256, 256, (g) => { g.fillStyle = "#22C55E"; g.beginPath(); g.arc(128, 128, 118, 0, 7); g.fill(); g.strokeStyle = "#fff"; g.lineWidth = 28; g.lineCap = "round"; g.lineJoin = "round"; g.beginPath(); g.moveTo(76, 132); g.lineTo(112, 168); g.lineTo(184, 92); g.stroke(); });
export const OT = {
  lock: roundIcon("#E23B3B", lockPaint), lockG: roundIcon("#6b7280", lockPaint), key: roundIcon("#0066DE", keyPaint), key2: roundIcon("#00A3E0", keyPaint),
  shield: roundIcon("#22C55E", (g) => { g.fillStyle = "#fff"; shieldPaint(g); }), chat: roundIcon("#22C55E", chatPaint), mail: roundIcon("#0066DE", mailPaint),
  code: codeTex, codeBox: codeBoxTex, tick, x: ET.x, what: ET.what, glow: ET.glow, red: ET.red, house: houseSign, server: serverSign,
};

// ---------------------------------------------------------------- live screens (canvas redrawn on every frame)
export function liveScreen(w, h) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  return { c, g: c.getContext("2d"), tex, w, h, paint(fn) { fn(this.g, w, h); tex.needsUpdate = true; } };
}
const txt = (g, s, x, y, px, col, wt = 800, al = "center") => { g.fillStyle = col; g.font = FONT(px, wt); g.textAlign = al; g.textBaseline = "middle"; g.fillText(s, x, y); };
// phone frame: status bar + background
export function phoneBg(g, w, h, top = "#0B1E3F", bot = "#13315f") {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, top); gr.addColorStop(1, bot); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  txt(g, "9:41", 40, 44, 30, "#fff", 700, "left"); for (let i = 0; i < 4; i++) { g.fillStyle = "#fff"; g.fillRect(w - 120 + i * 18, 52 - i * 7, 12, 8 + i * 7); }
}
// six code boxes; filled = number of dots, cursor blink at box `cur`
export function codeBoxes(g, x, y, bw, filled, cur, blink, col = "#00C2FF", bad = false) {
  const gap = bw * 0.22;
  for (let i = 0; i < 6; i++) {
    const bx = x + i * (bw + gap);
    g.fillStyle = "rgba(255,255,255,0.08)"; rr(g, bx, y, bw, bw * 1.3, 14); g.fill();
    g.strokeStyle = bad ? "#FF4D5E" : i === cur && blink ? col : "rgba(255,255,255,0.45)"; g.lineWidth = i === cur && blink ? 7 : 5; rr(g, bx, y, bw, bw * 1.3, 14); g.stroke();
    if (i < filled) { g.fillStyle = "#fff"; g.beginPath(); g.arc(bx + bw / 2, y + bw * 0.65, bw * 0.14, 0, 7); g.fill(); }
    if (i === cur && blink) { g.fillStyle = col; g.fillRect(bx + bw / 2 - 3, y + bw * 0.35, 6, bw * 0.6); }
  }
}
export function button(g, x, y, w, h, label, bg, press = 0) {
  const s = 1 - 0.06 * press; g.save(); g.translate(x + w / 2, y + h / 2); g.scale(s, s);
  g.fillStyle = bg; rr(g, -w / 2, -h / 2, w, h, h / 2); g.fill(); txt(g, label, 0, 4, h * 0.42, "#fff"); g.restore();
}
export function spinner(g, x, y, r, t, col = "#00C2FF") {
  g.lineWidth = r * 0.22; g.lineCap = "round"; g.strokeStyle = "rgba(255,255,255,0.15)"; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke();
  g.strokeStyle = col; g.beginPath(); g.arc(x, y, r, t * 6, t * 6 + 1.8); g.stroke();
}
export function lockGlyph(g, x, y, s, col) {
  g.save(); g.translate(x, y); g.scale(s / 256, s / 256); g.translate(-128, -128); g.fillStyle = col; g.strokeStyle = col; g.lineCap = "round"; lockPaint(g); g.restore();
}
export { txt };

// ---------------------------------------------------------------- devices
// a big standing phone: screen = live canvas (front = +z of the group)
export function bigPhone(parent, w = 2.2, h = 4.4, sw = 512, sh = 1024) {
  const g = new THREE.Group(); parent.add(g);
  box(w, h, 0.22, std("#111827", { metalness: 0.3, roughness: 0.35 }), 0, h / 2, 0, g);
  const scr = liveScreen(sw, sh);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.9, h * 0.93), new THREE.MeshBasicMaterial({ map: scr.tex, toneMapped: false }));
  m.position.set(0, h / 2, 0.115); g.add(m);
  box(w * 0.5, 0.25, 0.9, std("#334155"), 0, 0.12, 0.25, g); // stand foot
  const glow = sprite(ET.glow, w * 3.2, g); glow.position.set(0, h / 2, -0.4); glow.material.opacity = 0.5;
  return { group: g, scr, glow, w, h };
}
// a laptop (front = +z): screen = live canvas
export function laptop(parent, w = 5.2) {
  const g = new THREE.Group(); parent.add(g);
  const h = w * 0.62;
  box(w, 0.18, w * 0.68, std("#94a3b8", { metalness: 0.4, roughness: 0.4 }), 0, 0.09, 0, g);
  box(w * 0.9, 0.02, w * 0.36, std("#475569"), 0, 0.19, 0.04, g);
  const lid = new THREE.Group(); lid.position.set(0, 0.18, -w * 0.33); lid.rotation.x = -0.18; g.add(lid);
  box(w, h, 0.14, std("#94a3b8", { metalness: 0.4, roughness: 0.4 }), 0, h / 2, 0, lid);
  const scr = liveScreen(1024, Math.round(1024 * 0.62));
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.92, h * 0.88), new THREE.MeshBasicMaterial({ map: scr.tex, toneMapped: false }));
  m.position.set(0, h / 2, 0.075); lid.add(m);
  return { group: g, scr };
}

function floor(g, col, w = 60, d = 60) { const f = box(w, 0.6, d, std(col), 0, -0.3, 0, g); f.castShadow = false; return f; }
function desk(g, w, d, col = "#c08552") { box(w, 0.8, d, std(col), 0, 0.4, 0, g); return 0.8; }

// ---------------------------------------------------------------- bank: big phone on a desk + small person
export function buildBank(scene, at) {
  const g = new THREE.Group(); g.position.copy(at); scene.add(g);
  floor(g, "#dbe4ef"); const y = desk(g, 14, 8);
  const P = bigPhone(g, 3.4, 6.8); P.group.position.set(0, y, -1); P.group.rotation.y = Math.PI / 4;
  const man = person(52, false); man.obj.scale.setScalar(1.5); man.obj.position.set(-4.4, 0, 3.2); man.obj.rotation.y = 0.6; g.add(man.obj);
  const lock = topSprite(OT.lock, 2.2, g), x = topSprite(OT.x, 1.0, g);
  return { group: g, P, man, lock, x };
}

// ---------------------------------------------------------------- online checkout: kiosk screen + trolley full of boxes
export function trolley(parent) {
  const g = new THREE.Group(); parent.add(g);
  const wire = std("#cbd5e1", { metalness: 0.6, roughness: 0.3 });
  box(2.6, 0.12, 1.6, wire, 0, 0.75, 0, g);
  for (const [x, z] of [[-1.25, -0.75], [1.25, -0.75], [-1.25, 0.75], [1.25, 0.75]]) box(0.08, 1.2, 0.08, wire, x, 1.35, z, g);
  box(2.6, 0.08, 0.08, wire, 0, 1.95, 0.76, g); box(2.6, 0.08, 0.08, wire, 0, 1.95, -0.76, g); box(0.08, 0.08, 1.6, wire, 1.28, 1.95, 0, g);
  box(0.08, 0.08, 1.6, std("#E23B3B"), -1.7, 2.3, 0, g); box(0.5, 0.08, 0.08, wire, -1.45, 2.1, 0.7, g); box(0.5, 0.08, 0.08, wire, -1.45, 2.1, -0.7, g);
  const wheels = [];
  for (const [x, z] of [[-1.1, -0.7], [1.1, -0.7], [-1.1, 0.7], [1.1, 0.7]]) { const w = cyl(0.2, 0.14, std("#111827"), 12); w.rotation.x = Math.PI / 2; w.position.set(x, 0.2, z); g.add(w); wheels.push(w); box(0.06, 0.4, 0.06, wire, x, 0.5, z, g); }
  const C = ["#FF8A00", "#0066DE", "#22C55E", "#F59E0B", "#8B5CF6", "#E23B3B"];
  const boxes = [];
  [[-0.7, -0.35, 0.9], [0.4, -0.3, 0.8], [-0.4, 0.4, 0.7], [0.7, 0.4, 0.9], [-0.1, 0, 0.6], [0.2, 0.1, 0.55]].forEach(([x, z, s], i) => {
    const b = box(s, s * 0.8, s, std(C[i]), x, 0.81 + s * 0.4 + (i > 3 ? 0.7 : 0), z, g); b.rotation.y = i * 0.4; boxes.push(b);
  });
  return { group: g, wheels, boxes };
}
export function buildOnline(scene, at) {
  const g = new THREE.Group(); g.position.copy(at); scene.add(g);
  floor(g, "#e2e8f0");
  // checkout pad on the floor + a tall kiosk screen
  box(10, 0.1, 6, std("#cbd5e1"), 0, 0.05, 0, g);
  const kiosk = new THREE.Group(); kiosk.position.set(1.6, 0, -1.6); kiosk.rotation.y = Math.PI / 4; g.add(kiosk);
  box(1.0, 2.4, 0.8, std("#334155"), 0, 1.2, 0, kiosk);
  box(4.4, 3.2, 0.2, std("#111827"), 0, 3.9, 0, kiosk);
  const scr = liveScreen(768, 560);
  const sm = new THREE.Mesh(new THREE.PlaneGeometry(4.16, 2.98), new THREE.MeshBasicMaterial({ map: scr.tex, toneMapped: false })); sm.position.set(0, 3.9, 0.105); kiosk.add(sm);
  const tr = trolley(g); tr.group.position.set(-1.2, 0, 1.2); tr.group.rotation.y = Math.PI / 4;
  const x = topSprite(OT.x, 2.2, g);
  return { group: g, scr, tr, x, kiosk };
}

// ---------------------------------------------------------------- new phone: old + new phone on a desk, account icons hop across
export function buildNewPhone(scene, at) {
  const g = new THREE.Group(); g.position.copy(at); scene.add(g);
  floor(g, "#dbe4ef"); const y = desk(g, 16, 8, "#a16207");
  const old = bigPhone(g, 2.0, 4.0, 400, 800); old.group.position.set(-2.6, y, 0.6); old.group.rotation.y = Math.PI / 4;
  const nw = bigPhone(g, 2.2, 4.4, 400, 800); nw.group.position.set(1.0, y, -2.0); nw.group.rotation.y = Math.PI / 4;
  const icons = [OT.chat, OT.mail].map((tx) => ({ s: topSprite(tx, 1.6, g), x: topSprite(OT.x, 0.8, g) }));
  return { group: g, old, nw, icons, y };
}

// ---------------------------------------------------------------- reset password: laptop on a desk
export function buildReset(scene, at) {
  const g = new THREE.Group(); g.position.copy(at); scene.add(g);
  floor(g, "#e5e7eb"); const y = desk(g, 14, 9, "#c08552");
  const L = laptop(g, 6.4); L.group.position.set(0, y, 0); L.group.rotation.y = Math.PI / 4;
  const mug = cyl(0.4, 0.8, std("#FF8A00")); mug.position.set(-4, y + 0.4, 2.6); g.add(mug);
  const man = person(61, false); man.obj.scale.setScalar(1.5); man.obj.position.set(-3.2, 0, 3.6); man.obj.rotation.y = 0.9; g.add(man.obj);
  return { group: g, L, man, y };
}

// ---------------------------------------------------------------- the digital house: door with two locks, server, tower, phone
// screen-horizontal axis for the ISO camera ([1,0.82,1]): s -> (s, 0, -s) / sqrt2
export const SAX = (s, y = 0) => V(s / Math.SQRT2, y, -s / Math.SQRT2);
export function buildHouse(scene, at) {
  const g = new THREE.Group(); g.position.copy(at); scene.add(g);
  const gnd = box(80, 0.6, 80, std("#10294f"), 0, -0.3, 0, g); gnd.castShadow = false;
  // glowing grid lines on the ground (digital world)
  const gm = new THREE.MeshBasicMaterial({ color: "#00C2FF", transparent: true, opacity: 0.35, toneMapped: false });
  for (let k = -36; k <= 36; k += 4) { box(80, 0.02, 0.06, gm, 0, 0.01, k, g).castShadow = false; box(0.06, 0.02, 80, gm, k, 0.012, 0, g).castShadow = false; }
  box(14, 0.3, 12, std("#1e3a66"), 0, 0.15, 0, g); // plot
  const H = new THREE.Group(); g.add(H);
  const wall = std("#F5F7FA");
  box(6, 4.2, 5, wall, 0, 0.3 + 2.1, 0, H);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(4.9, 2.4, 4), std("#0066DE")); roof.rotation.y = Math.PI / 4; roof.position.y = 0.3 + 4.2 + 1.2; roof.castShadow = true; H.add(roof);
  for (const x of [-1.9, 1.9]) box(1.0, 1.0, 0.1, std("#0f172a", { emissive: new THREE.Color("#00C2FF"), emissiveIntensity: 0.6 }), x, 2.9, 2.53, H);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.8), new THREE.MeshBasicMaterial({ map: OT.house, toneMapped: false, transparent: true })); sign.position.set(0, 4.0, 2.56); H.add(sign);
  // door on the +z face, hinged at its left edge
  const frameMat = std("#0B1E3F", { emissive: new THREE.Color("#00C2FF"), emissiveIntensity: 0 }); box(1.9, 3.0, 0.12, frameMat, 0, 0.3 + 1.5, 2.52, H);
  const hinge = new THREE.Group(); hinge.position.set(-0.8, 0.3, 2.6); H.add(hinge);
  const door = box(1.6, 2.8, 0.14, std("#FF8A00"), 0.8, 1.4, 0, hinge);
  const plate = (y, col) => { const m = std("#111827", { emissive: new THREE.Color(col), emissiveIntensity: 0.4 }); box(0.42, 0.42, 0.06, m, 1.25, y, 0.1, hinge); return m; };
  const lock1 = plate(1.9, "#0066DE"), lock2 = plate(1.1, "#00C2FF");
  const inside = box(1.5, 2.7, 0.05, new THREE.MeshBasicMaterial({ color: "#00C2FF", toneMapped: false, transparent: true, opacity: 0.9 }), 0, 0.3 + 1.4, 2.46, H);
  // phone (the second key lives here), server, telco tower
  const P = bigPhone(g, 1.6, 3.2, 400, 800); P.group.position.copy(SAX(4.2)).add(V(0.8, 0.3, 0.8)); P.group.rotation.y = Math.PI / 4;
  const srv = new THREE.Group(); srv.position.copy(SAX(-6.6)).add(V(-1, 0, -1)); g.add(srv);
  for (let i = 0; i < 3; i++) {
    const r = new THREE.Group(); r.position.set(i * 1.3 - 1.3, 0, -i * 0.4); srv.add(r);
    box(1.1, 3.6, 1.1, std("#1f2937"), 0, 1.8, 0, r);
    for (let k = 0; k < 6; k++) box(0.9, 0.08, 0.02, std("#0f172a", { emissive: new THREE.Color(k % 2 ? "#22C55E" : "#00C2FF"), emissiveIntensity: 1.2 }), 0, 0.6 + k * 0.5, 0.56, r);
  }
  const ss = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.72), new THREE.MeshBasicMaterial({ map: OT.server, toneMapped: false, transparent: true })); ss.position.set(0, 4.3, 0.6); ss.rotation.y = Math.PI / 4; srv.add(ss);
  const tw = new THREE.Group(); tw.position.copy(SAX(-4.0)).add(V(-4.5, 0, -4.5)); g.add(tw);
  const tm = std("#94a3b8", { metalness: 0.5, roughness: 0.4 });
  for (const [x, z] of [[-0.6, -0.6], [0.6, -0.6], [-0.6, 0.6], [0.6, 0.6]]) { const leg = box(0.12, 6.5, 0.12, tm, x * 0.6, 3.25, z * 0.6, tw); leg.rotation.z = x * -0.04; leg.rotation.x = z * 0.04; }
  for (let y = 1.3; y < 6.5; y += 1.6) box(0.9, 0.08, 0.9, tm, 0, y, 0, tw);
  for (const a of [0, 2.1, 4.2]) { const p = box(0.3, 1.0, 0.12, std("#F5F7FA"), Math.cos(a) * 0.5, 8.4, Math.sin(a) * 0.5, tw); p.position.y = 6.0; p.rotation.y = -a; }
  const tip = sprite(ET.red, 1.4, tw); tip.position.y = 6.8;
  const TOP = tw.position.clone().setY(6.4);
  // thief: dark clothes + eye mask
  const thief = person(77, false); thief.body.material = std("#1f2937"); thief.obj.children[0].material = std("#111827");
  box(0.5, 0.12, 0.5, std("#0b0b0b"), 0, 0.04, 0, thief.head); thief.obj.scale.setScalar(1.3); g.add(thief.obj);
  const sp = {
    key1: topSprite(OT.key, 1.1, g), key2: topSprite(OT.key2, 1.1, g), lock: topSprite(OT.lock, 1.6, g), x: topSprite(OT.x, 0.9, g), x2: topSprite(OT.x, 1.0, g),
    code: topSprite(OT.code, 1, g), code2: topSprite(OT.code, 1, g), shield: topSprite(OT.shield, 3.2, g), tick: topSprite(OT.tick, 1.4, g), what: topSprite(OT.what, 2, g),
  };
  sp.code.scale.set(2.4, 0.94, 1); sp.code2.scale.set(2.4, 0.94, 1);
  const timer = liveScreen(256, 256);
  const ring = topSprite(timer.tex, 3.2, g);
  return { group: g, frameMat, H, hinge, door, lock1, lock2, inside, P, srv, tw, TOP, thief, sp, timer, ring,
    DOOR: V(0, 1.8, 2.7), SRV: srv.position.clone().add(V(0, 2.2, 0)), PHN: P.group.position.clone().add(V(0, 1.8, 0)) };
}
