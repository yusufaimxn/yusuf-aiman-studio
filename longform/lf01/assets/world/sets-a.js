// LF01 sets A: HQ campus, boardroom, "atlas" (one man holding a giant tower), White House + Congress.
import { THREE, C, rng, clamp01, ease, lerp, span, pop, V, std, glow, basic, mesh, box, cyl, group, canvasTex, rr, FONT, labelTex, sprite, setScale, card, tower, person, arc, fence, STAMP } from "./lib.js";

const loader = new THREE.TextureLoader();
export const IMG = {};
export const imgReady = Promise.all(["nvidia-logo", "nvidia-hq-photo"].map((n) => new Promise((res) => loader.load(`assets/images/${n}.png`, (t) => { t.colorSpace = THREE.SRGBColorSpace; IMG[n] = t; res(); }, undefined, () => res()))));

function ground(root, size, color = C.ground) {
  const g = mesh(new THREE.BoxGeometry(size, 0.4, size), std(color), root, 0, -0.2, 0); g.castShadow = false; return g;
}
function roads(root, size, step, color = "#0f1f3d") {
  const m = std(color);
  for (let x = -size / 2 + step / 2; x < size / 2; x += step) { const r = box(1.6, 0.05, size, m, root, x, 0.02, 0); r.castShadow = false; }
  for (let z = -size / 2 + step / 2; z < size / 2; z += step) { const r = box(size, 0.05, 1.6, m, root, 0, 0.025, z); r.castShadow = false; }
}
function tree(root, x, z, s = 1) {
  const g = group(root, x, 0, z);
  cyl(0.12 * s, 0.15 * s, 0.6 * s, 6, std("#3b2a1e"), g, 0, 0.3 * s, 0);
  mesh(new THREE.ConeGeometry(0.7 * s, 1.6 * s, 7), std("#1f6b45"), g, 0, 1.3 * s, 0);
  return g;
}
// light streak cars on a loop road (function of t)
function streaks(root, n, len, z0, seed) {
  const r = rng(seed), list = [];
  for (let i = 0; i < n; i++) {
    const dir = i % 2 ? 1 : -1, col = dir > 0 ? "#fff3c4" : "#ff6a6a";
    const m = box(1.4, 0.18, 0.22, basic(col), root, 0, 0.25, z0 + (dir > 0 ? -0.35 : 0.35));
    list.push({ m, dir, s0: r() * len, v: 6 + r() * 4 });
  }
  return (t, speed = 1) => list.forEach((c) => { const s = ((c.s0 + c.dir * c.v * t * speed) % len + len) % len; c.m.position.x = s - len / 2; });
}

// ============================================================ HQ: triangle building with glowing floors in a night city
export function buildHQ(scene, at) {
  const root = group(scene, at.x, at.y, at.z);
  ground(root, 120); roads(root, 120, 24);
  const floors = [], bands = [];
  const tri = (r, h, mat, y) => { const m = mesh(new THREE.CylinderGeometry(r, r, h, 3), mat, root, 0, y, 0); m.rotation.y = Math.PI / 6; return m; };
  const hqRoot = group(root); const HQS = 1.5;
  for (let i = 0; i < 4; i++) {
    const r = 10 - i * 0.35, y = i * 1.7;
    const slab = mesh(new THREE.CylinderGeometry(r, r, 1.25, 3), std("#2a3d63"), hqRoot, 0, y + 0.62, 0); slab.rotation.y = Math.PI / 6;
    const bm = glow(C.neon, 1.1); const band = mesh(new THREE.CylinderGeometry(r + 0.05, r + 0.05, 0.42, 3, 1, true), bm, hqRoot, 0, y + 1.45, 0, false); band.rotation.y = Math.PI / 6;
    bands.push(bm); floors.push(slab);
  }
  const roofY = 4 * 1.7 + 0.2;
  const roof = mesh(new THREE.CylinderGeometry(8.6, 8.9, 0.4, 3), std("#1c2c4c"), hqRoot, 0, roofY, 0); roof.rotation.y = Math.PI / 6;
  const skyMat = glow("#a8ffbe", 0.9);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2, rr2 = 3.2 + (i % 3);
    const sk = mesh(new THREE.ConeGeometry(0.9, 0.9, 3), skyMat, hqRoot, Math.cos(a) * rr2, roofY + 0.6, Math.sin(a) * rr2 * 0.6); sk.rotation.y = a;
  }
  // logo sign
  const logo = card(IMG["nvidia-logo"] || labelTex("NVIDIA"), 4.2, 4.2, hqRoot); logo.position.set(0, roofY + 3.4, 0); logo.rotation.y = Math.PI / 4;
  const logoGlow = sprite(canvasTex(256, 256, (g) => { const gr = g.createRadialGradient(128, 128, 10, 128, 128, 128); gr.addColorStop(0, "rgba(118,185,0,0.65)"); gr.addColorStop(1, "rgba(118,185,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }), 14, 14, hqRoot);
  logoGlow.position.set(0, roofY + 3.2, -0.5);
  // plaza + trees
  const plaza = mesh(new THREE.CylinderGeometry(15, 15, 0.08, 40), std("#1b335c"), root, 0, 0.04, 0); plaza.castShadow = false;
  for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2; tree(root, Math.cos(a) * 13, Math.sin(a) * 13, 1.1); }
  // neighbours
  const r = rng(7), towers = [];
  for (let gx = -2; gx <= 2; gx++) for (let gz = -2; gz <= 2; gz++) {
    if (Math.abs(gx) <= 0 && Math.abs(gz) <= 0) continue;
    const cx = gx * 24, cz = gz * 24;
    for (let k = 0; k < 2; k++) {
      const x = cx + (k - 0.5) * 9 + (r() - 0.5) * 2, z = cz + (r() - 0.5) * 8;
      if (Math.hypot(x, z) < 22) continue;
      const h = 4 + r() * (Math.hypot(gx, gz) > 1.5 ? 18 : 10);
      towers.push(tower(root, x, z, 5 + r() * 2, 5 + r() * 2, h, ["#2a4170", "#22365e", "#31497a", "#1e3358"][Math.floor(r() * 4)], r() > 0.3 ? C.warm : "#bfe8ff"));
    }
  }
  const cars = [-36, -12, 12, 36].map((z, i) => streaks(root, 8, 120, z, 30 + i));
  // flying statement paper
  const paper = card(canvasTex(256, 330, (g) => { g.fillStyle = "#f5f7fa"; g.fillRect(0, 0, 256, 330); g.fillStyle = "#76B900"; g.fillRect(24, 24, 90, 26); g.fillStyle = "#9aa6b8"; for (let i = 0; i < 9; i++) g.fillRect(24, 76 + i * 26, i === 8 ? 120 : 208, 10); }), 2.4, 3.1, root);
  paper.visible = false;
  // confetti
  const conf = []; const cr = rng(99);
  for (let i = 0; i < 90; i++) { const m = box(0.35, 0.05, 0.22, basic(["#5cff8a", "#76B900", "#00C2FF", "#F5F7FA"][i % 4]), root); m.castShadow = false; m.visible = false; conf.push({ m, x: (cr() - 0.5) * 30, z: (cr() - 0.5) * 30, y0: 16 + cr() * 8, sp: 1.5 + cr(), rot: cr() * 6 }); }

  const views = {
    wide: { p: [0, 5, 0], h: 60, dir: [1, 0.75, 1] }, mid: { p: [0, 7, 0], h: 40, dir: [1, 0.7, 1] },
    close: { p: [0, 9, 0], h: 28, dir: [1, 0.55, 1] }, logo: { p: [0, 16, 0], h: 14, dir: [1, 0.35, 1] },
    low: { p: [0, 9, 0], h: 34, dir: [1, 0.32, 1] }, top: { p: [0, 0, 0], h: 80, dir: [0.4, 2, 0.5] },
    city: { p: [0, 5, 0], h: 75, dir: [1, 0.9, 1] },
  };
  function update(t, sc) {
    const a = sc.a || {}, k = clamp01((t - sc.s0) / (sc.s1 - sc.s0)), act = sc.act || "lit";
    cars.forEach((f) => f(t, act === "allDark" ? 0.2 : 1));
    let lit = [1, 1, 1, 1];
    if (act === "floorsOff") lit = lit.map((_, i) => (t < sc.s0 + 0.8 + (3 - i) * ((sc.s1 - sc.s0 - 1.6) / 4) ? 1 : 0));
    if (act === "allDark" || act === "dimAll") lit = [0, 0, 0, 0];
    if (act === "relight") lit = lit.map((_, i) => (t >= sc.s0 + 0.6 + i * 0.35 ? 1 : 0));
    if (act === "dawn") lit = [0.7, 0.7, 0.7, 0.7];
    bands.forEach((m, i) => (m.emissiveIntensity = 1.2 * lit[i] + 0.05));
    skyMat.emissiveIntensity = act === "allDark" ? 0.05 : 0.9;
    const dimN = act === "neighborsDim" ? 1 - span(t, sc.s0 + 0.8, sc.s0 + 2.4) : act === "allDark" ? 0.25 : 1;
    towers.forEach((tw, i) => (tw.mat.emissiveIntensity = 0.9 * (act === "neighborsDim" ? (Math.hypot(tw.g.position.x, tw.g.position.z) < 50 ? dimN : 1) : dimN)));
    logoGlow.material.opacity = act === "allDark" ? 0.15 : 1;
    const g = (act === "grow" ? lerp(0.75, 1.35, ease(k * 1.2)) : a.scale || 1) * HQS;
    hqRoot.scale.set(g, g, g);
    hqRoot.position.y = 0; hqRoot.rotation.z = 0;
    if (act === "shake") { const e = t - sc.s0 - (a.at || 0.6); if (e > 0 && e < 1.2) { hqRoot.rotation.z = Math.sin(e * 30) * 0.02 * (1.2 - e); } }
    paper.visible = act === "paperFly";
    if (paper.visible) { const u = ease((t - sc.s0 - 0.3) / 2.6); paper.position.set(lerp(2, 10, u), lerp(8, 18, u), lerp(2, 6, u)); paper.rotation.set(-0.4 + u * 0.6, 0.6 + u * 2.2, 0.2 * Math.sin(t * 3)); }
    conf.forEach((c) => {
      const on = act === "confetti" || act === "confettiStop";
      c.m.visible = on; if (!on) return;
      let tt = t - sc.s0; if (act === "confettiStop") tt = Math.min(tt, a.freeze ?? 1.4);
      const y = c.y0 - tt * c.sp * 3; c.m.position.set(c.x + Math.sin(tt * 2 + c.rot) * 0.8, Math.max(0.3, y), c.z);
      c.m.rotation.set(tt * 3 + c.rot, tt * 2, c.rot);
    });
    return { bg: act === "dawn" ? "#3a3f6b" : act === "allDark" ? "#040a18" : "#0a1733", fog: act === "allDark" ? 0.6 : 0.3, night: act === "dawn" ? 0.35 : 0.85 };
  }
  return { root, views, update };
}

// ============================================================ BOARDROOM
export function buildBoard(scene, at) {
  const root = group(scene, at.x, at.y, at.z);
  const fl = box(26, 0.4, 20, std("#2a3d63"), root, 0, -0.2, 0); fl.castShadow = false;
  const pl = new THREE.PointLight("#ffe2b8", 120, 40, 1.4); pl.position.set(0, 8, 2); root.add(pl);
  const carpet = box(18, 0.05, 9, std("#7a2e3a"), root, 0, 0.02, 0); carpet.castShadow = false;
  box(26, 9, 0.4, std("#24365a"), root, 0, 4.5, -10); box(0.4, 9, 20, std("#1f3052"), root, -13, 4.5, 0);
  // wall screen with green chart
  const scrTex = canvasTex(1024, 512, (g) => { g.fillStyle = "#06122a"; g.fillRect(0, 0, 1024, 512); g.strokeStyle = "#5cff8a"; g.lineWidth = 10; g.beginPath(); [40, 120, 90, 210, 170, 300, 260, 380].forEach((y, i) => g.lineTo(60 + i * 130, 460 - y)); g.stroke(); g.fillStyle = "#76B900"; g.font = FONT(64); g.fillText("NVIDIA", 60, 90); });
  const scr = card(scrTex, 10, 5, root); scr.position.set(1, 5.2, -9.75);
  const scrMat = scr.material;
  // table
  box(14, 0.35, 4, std("#3b2a1e"), root, 0, 1.4, 0); [[-6, -1.4], [6, -1.4], [-6, 1.4], [6, 1.4]].forEach(([x, z]) => box(0.3, 1.4, 0.3, std("#2b1f16"), root, x, 0.7, z));
  // chairs + members
  const members = [];
  const seats = [[-4.5, -2.6, 0], [-1.5, -2.6, 0], [1.5, -2.6, 0], [4.5, -2.6, 0], [-3, 2.6, Math.PI], [0, 2.6, Math.PI], [3, 2.6, Math.PI]];
  seats.forEach(([x, z, ry], i) => {
    const ch = group(root, x, 0, z); ch.rotation.y = ry;
    box(1.1, 0.2, 1.1, std("#101a2e"), ch, 0, 0.9, 0); box(1.1, 1.6, 0.2, std("#101a2e"), ch, 0, 1.7, -0.5);
    const p = person(200 + i, { suit: true, hair: i % 3 === 0 ? "#8a8f99" : undefined }); p.obj.position.set(x, 0, z); p.obj.rotation.y = ry; root.add(p.obj); p.obj.scale.setScalar(1.25);
    members.push(p);
  });
  // door on the left wall (two leaves)
  const doorFrame = box(0.5, 6.4, 5.2, std("#0d1830"), root, -12.75, 3.2, 3);
  const light = mesh(new THREE.PlaneGeometry(4.4, 5.8), basic("#eaf6ff", { transparent: true, opacity: 0 }), root, -12.5, 2.95, 3, false); light.rotation.y = Math.PI / 2;
  const leaves = [-1, 1].map((s) => { const pv = group(root, -12.55, 0, 3 + s * 2.2); const lf = box(0.25, 5.8, 2.2, std("#5a3d28"), pv, 0, 2.9, -s * 1.1); box(0.3, 0.15, 0.5, glow("#ffd27a", 0.6), pv, 0.15, 2.9, -s * 1.9); return pv; });
  // buttons on table
  const btn = [["#22C55E", -1.2], ["#FF4D5E", 1.2]].map(([c, x]) => { const m = cyl(0.55, 0.6, 0.35, 20, glow(c, 0.9), root, x, 1.75, 0); return m; });
  // padlock sprite + clock + stamp
  const lockTex = canvasTex(256, 256, (g) => { g.strokeStyle = "#d4dbe6"; g.lineWidth = 26; g.beginPath(); g.arc(128, 108, 56, Math.PI, 0); g.stroke(); g.fillStyle = "#f2b705"; rr(g, 50, 108, 156, 120, 22); g.fill(); g.fillStyle = "#3b2a1e"; g.beginPath(); g.arc(128, 160, 16, 0, 7); g.fill(); g.fillRect(122, 160, 12, 36); });
  const lock = sprite(lockTex, 3, 3, root); lock.position.set(-12.2, 3.2, 3);
  const clk = sprite(canvasTex(256, 256, (g) => { g.fillStyle = "#fff"; g.beginPath(); g.arc(128, 128, 116, 0, 7); g.fill(); g.strokeStyle = "#1F2937"; g.lineWidth = 14; g.beginPath(); g.arc(128, 128, 100, 0, 7); g.stroke(); }), 2.2, 2.2, root); clk.position.set(-6, 6.6, -9.6);
  const hands = [0, 1].map((i) => { const h = box(0.08, i ? 0.7 : 0.5, 0.05, basic("#1F2937"), root, -6, 6.6, -9.4); return h; });
  const stamp = sprite(STAMP("DITOLAK"), 6, 2.1, root, { order: 5 }); stamp.position.set(0, 4.5, 0);
  const views = {
    wide: { p: [0, 1.5, 0], h: 20, dir: [1, 0.85, 1.1] }, table: { p: [0, 2, 0], h: 12, dir: [0.9, 0.7, 1.1] },
    door: { p: [-11, 3, 3], h: 10, dir: [1.4, 0.45, 0.4] }, doorWide: { p: [-8, 3, 2], h: 15, dir: [1.4, 0.55, 0.6] },
    buttons: { p: [0, 1.8, 0], h: 5.5, dir: [0.4, 0.8, 1] }, screen: { p: [1, 4, -8], h: 9, dir: [0.4, 0.3, 1] },
    clock: { p: [-5, 5.5, -8], h: 7, dir: [0.6, 0.4, 1] },
  };
  function update(t, sc) {
    const a = sc.a || {}, k = clamp01((t - sc.s0) / (sc.s1 - sc.s0)), act = sc.act || "idle";
    let door = 1; // 1 = closed
    if (act === "doorClose") door = 1 - (1 - span(t, sc.s0 + (a.at ?? 0.6), sc.s0 + (a.at ?? 0.6) + 0.5));
    if (act === "doorOpen") door = 1 - span(t, sc.s0 + 0.5, sc.s0 + 2.6);
    if (act === "doorClose") door = span(t, sc.s0 + (a.at ?? 0.6), sc.s0 + (a.at ?? 0.6) + 0.45);
    leaves.forEach((pv, i) => (pv.rotation.y = (i ? -1 : 1) * (1 - door) * 1.45));
    light.material.opacity = act === "doorOpen" ? 0.9 * (1 - door) : act === "doorClose" ? 0.6 * (1 - door) : 0;
    members.forEach((m, i) => {
      m.sit(act === "sit" ? 1 - span(t, sc.s0 + 0.4 + i * 0.12, sc.s0 + 0.9 + i * 0.12) * 0 : 0);
      const up = act === "handsUp" ? span(t, sc.s0 + 0.8 + (i % 3) * 0.06, sc.s0 + 1.3 + (i % 3) * 0.06) : 0; m.arms[1].rotation.z = -2.7 * up;
      m.head.rotation.y = Math.sin(t * 0.7 + i) * 0.25;
    });
    if (act === "sit") members.forEach((m, i) => { const u = span(t, sc.s0 + 0.3 + i * 0.1, sc.s0 + 0.9 + i * 0.1); m.obj.position.y = lerp(0.6, 0, u); m.obj.visible = u > 0.02; });
    else members.forEach((m) => { m.obj.position.y = 0; m.obj.visible = act !== "empty"; });
    btn.forEach((b, i) => { const on = act === "buttons"; b.visible = on; b.material.emissiveIntensity = 0.6 + 0.5 * Math.abs(Math.sin(t * 3 + i * 1.5)); b.scale.setScalar(on ? pop(t, sc.s0 + 0.4 + i * 0.25) : 1); });
    lock.visible = act === "padlock"; if (lock.visible) setScale(lock, pop(t, sc.s0 + (a.at ?? 1.2), 0.4));
    stamp.visible = act === "stamp"; if (stamp.visible) setScale(stamp, lerp(1.6, 1, ease((t - sc.s0 - 0.6) / 0.18)) * (t > sc.s0 + 0.6 ? 1 : 0.0001));
    const sec = t * 6; hands[0].rotation.z = -sec * 0.1; hands[1].rotation.z = -sec;
    scrMat.color.set(a.screenRed ? "#ff8a8a" : "#ffffff");
    return { bg: "#0d1a36", night: 0.2, lamp: true };
  }
  return { root, views, update };
}

// ============================================================ ATLAS: tiny figure holding up a giant tower
export function buildAtlas(scene, at) {
  const root = group(scene, at.x, at.y, at.z);
  ground(root, 60, "#14284d");
  const tw = group(root, 0, 6.3, 0);
  const m = std("#2a3d63", { emissive: new THREE.Color(C.neon), emissiveMap: WIN(), emissiveIntensity: 0.9 });
  const body = box(5, 12, 5, m, tw, 0, 6, 0);
  box(5.4, 0.5, 5.4, std("#33507f"), tw, 0, 12.2, 0);
  const logo = card(IMG["nvidia-logo"] || labelTex("NVIDIA"), 3.4, 3.4, tw); logo.position.set(0, 9, 2.52);
  const p = person(55, { shirt: "#151515", hair: "#9aa0a8" }); p.obj.scale.setScalar(3.0);
  const fspot = mesh(new THREE.ConeGeometry(3.4, 12, 24, 1, true), basic("#fff6dc", { transparent: true, opacity: 0.14, side: THREE.DoubleSide, depthWrite: false }), root, 0, 6, 0, false);
  const fpool = mesh(new THREE.CircleGeometry(3, 32), basic("#fff6dc", { transparent: true, opacity: 0.22, depthWrite: false }), root, 0, 0.02, 0, false); fpool.rotation.x = -Math.PI / 2; root.add(p.obj); p.obj.position.set(0, 0, 0);
  p.raise(1);
  const govHand = group(root, 0, 40, 0); // a beam from above that lowers him back
  const beam = mesh(new THREE.CylinderGeometry(1.4, 1.4, 40, 20, 1, true), basic("#eaf6ff", { transparent: true, opacity: 0.0, side: THREE.DoubleSide, depthWrite: false }), root, 0, 20, 0, false);
  const views = { wide: { p: [0, 9.5, 0], h: 26, dir: [1, 0.3, 1] }, base: { p: [0, 4.5, 0], h: 13, dir: [1, 0.18, 1] }, top: { p: [0, 11, 0], h: 22, dir: [1, 0.35, 1] } };
  function update(t, sc) {
    const k = clamp01((t - sc.s0) / (sc.s1 - sc.s0)), act = sc.act || "hold";
    let vis = 1, wob = 0, fall = 0;
    if (act === "vanish") { vis = 1 - span(t, sc.s0 + 0.9, sc.s0 + 1.3); const e = t - sc.s0 - 1.3; if (e > 0) { wob = Math.sin(e * 22) * 0.04 * Math.exp(-e * 1.2); fall = Math.min(1.2, e * 2); } }
    tw.position.y = 6.3 - fall;
    if (act === "wobble") wob = Math.sin(t * 6) * 0.025 * span(t, sc.s0 + 0.5, sc.s0 + 1.5);
    if (act === "return") { const u = span(t, sc.s0 + 0.4, sc.s0 + 2.6); p.obj.position.y = lerp(10, 0, u); beam.material.opacity = 0.35 * (1 - span(t, sc.s0 + 2.6, sc.s0 + 3.3)); } else { p.obj.position.y = 0; beam.material.opacity = 0; }
    p.obj.visible = vis > 0.5; fspot.material.opacity = 0.14 * vis; fpool.material.opacity = 0.22 * vis;
    tw.rotation.z = wob; tw.rotation.x = wob * 0.6;
    p.obj.children.forEach(() => {});
    p.arms.forEach((a2, i) => (a2.rotation.z = (i ? 1 : -1) * -2.8 + Math.sin(t * 5) * 0.05));
    return { bg: "#0d1d3f", night: 0.45 };
  }
  return { root, views, update };
}
function WIN() { const c = canvasTex(128, 256, (g) => { g.fillStyle = "#000"; g.fillRect(0, 0, 128, 256); g.fillStyle = "#fff"; for (let r = 0; r < 8; r++) for (let q = 0; q < 4; q++) if ((r + q) % 3) g.fillRect(10 + q * 30, 12 + r * 30, 18, 14); }); c.wrapS = c.wrapT = THREE.RepeatWrapping; c.repeat.set(3, 5); return c; }

// ============================================================ WHITE HOUSE (night) + CONGRESS (dome, witness chair)
export function buildWH(scene, at) {
  const root = group(scene, at.x, at.y, at.z);
  ground(root, 90, "#163a2e");
  const lawn = box(40, 0.1, 26, std("#1e5a3e"), root, 0, 0.05, 6); lawn.castShadow = false;
  const wall = std("#e9eef5", { emissive: new THREE.Color("#ffe6b0"), emissiveIntensity: 0.25 });
  const wh = group(root, 0, 0, -2);
  box(18, 5, 7, wall, wh, 0, 2.5, 0); box(9, 4, 6, wall, wh, -13, 2, 0.5); box(9, 4, 6, wall, wh, 13, 2, 0.5);
  box(18.6, 0.5, 7.6, std("#cfd8e6"), wh, 0, 5.25, 0);
  // portico
  const por = group(wh, 0, 0, 4.2);
  mesh(new THREE.CylinderGeometry(3.6, 3.6, 0.5, 24, 1, false, 0, Math.PI), std("#dfe6f0"), por, 0, 5.3, 0);
  for (let i = 0; i < 6; i++) { const a = (i / 5) * Math.PI; cyl(0.25, 0.28, 5, 10, wall, por, Math.cos(a) * 3.2, 2.5, Math.sin(a) * 3.2 * 0.6); }
  const winMat = glow("#ffd890", 1.2);
  for (let i = -3; i <= 3; i++) for (let j = 0; j < 2; j++) box(0.9, 1.3, 0.1, winMat, wh, i * 2.3, 1.4 + j * 2.1, 3.55);
  const flag = group(wh, 0, 5.5, 0); cyl(0.06, 0.06, 4, 6, std("#d4dbe6"), flag, 0, 2, 0); box(1.8, 1, 0.05, std("#c8102e"), flag, 0.95, 3.4, 0);
  cyl(1.5, 1.7, 0.6, 20, std("#c9d3e2"), root, 0, 0.3, 12); const fount = cyl(0.3, 0.3, 1.6, 10, glow("#bfe8ff", 0.8), root, 0, 1.1, 12);
  for (let i = 0; i < 10; i++) tree(root, -18 + i * 4, 18, 1.3);
  // light beam toward HQ (goes off frame to the east)
  const beamA = V(0, 6, 2), beamB = V(60, 2, -30);
  const beam = arc(root, beamA, beamB, 16, C.neon, 0.35);
  // Congress (east side)
  const cg = group(root, 0, 0, -40);
  box(30, 4, 9, wall, cg, 0, 2, 0); box(10, 2, 9, wall, cg, 0, 5, 0);
  cyl(3.4, 3.8, 2.2, 20, wall, cg, 0, 7, 0); mesh(new THREE.SphereGeometry(3.6, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), std("#f1f4f9", { emissive: new THREE.Color("#ffe6b0"), emissiveIntensity: 0.3 }), cg, 0, 8.1, 0);
  cyl(0.5, 0.6, 1.6, 10, wall, cg, 0, 12.4, 0);
  // hearing room inside (separate floor platform in front)
  const room = group(root, 30, 0, -40);
  box(18, 0.3, 12, std("#2b1f16"), room, 0, 0.15, 0);
  const panel = box(14, 2.2, 1.6, std("#4a3322"), room, 0, 1.1, -3.5);
  for (let i = -3; i <= 3; i++) { const p = person(500 + i, { suit: true }); p.obj.position.set(i * 1.9, 1.1, -4.6); room.add(p.obj); }
  const chair = group(room, 0, 0, 3); box(1.3, 0.25, 1.3, std("#0f1830"), chair, 0, 1, 0); box(1.3, 1.8, 0.25, std("#0f1830"), chair, 0, 1.9, 0.6);
  box(2.6, 1.1, 1.2, std("#3b2a1e"), room, 0, 0.55, 1.6);
  const mic = cyl(0.05, 0.05, 0.6, 6, std("#111"), room, 0, 1.4, 1.4);
  const spot = mesh(new THREE.ConeGeometry(2.6, 9, 24, 1, true), basic("#fff6dc", { transparent: true, opacity: 0.14, side: THREE.DoubleSide, depthWrite: false }), room, 0, 5, 3, false);
  // speech bubbles (red) for angry politicians
  const bub = [0, 1, 2].map((i) => { const s = sprite(labelTex("!", { bg: "#FF4D5E", fg: "#fff", border: "#fff", w: 256, h: 256, px: 170, radius: 120 }), 2.4, 2.4, cg); s.position.set(-8 + i * 8, 9 + (i % 2) * 2, 5); return s; });
  const views = {
    front: { p: [0, 3.5, 0], h: 26, dir: [0.6, 0.45, 1] }, wide: { p: [0, 2, 0], h: 48, dir: [1, 0.8, 1] },
    close: { p: [0, 4, 2], h: 14, dir: [0.4, 0.3, 1] }, beam: { p: [18, 6, -6], h: 50, dir: [0.7, 0.9, 1] },
    capitol: { p: [0, 6, -40], h: 30, dir: [0.6, 0.45, 1] }, hearing: { p: [30, 1.5, -40], h: 13, dir: [0.9, 0.6, 1] },
  };
  function update(t, sc) {
    const a = sc.a || {}, act = sc.act || "night";
    fount.scale.y = 1 + Math.sin(t * 4) * 0.08;
    winMat.emissiveIntensity = act === "glowOn" ? lerp(0.1, 1.2, span(t, sc.s0 + 0.3, sc.s0 + 1.5)) : 1.2;
    beam.set(act === "beam" ? span(t, sc.s0 + (a.at ?? 0.5), sc.s0 + (a.at ?? 0.5) + 2.2) : act === "beamHold" ? 1 : 0);
    bub.forEach((b, i) => { b.visible = act === "angry"; if (b.visible) setScale(b, pop(t, sc.s0 + 0.6 + i * 0.35)); });
    spot.material.opacity = act === "hearing" ? 0.14 + 0.02 * Math.sin(t * 9) : 0.0;
    return { bg: "#06112a", night: 0.75 };
  }
  return { root, views, update };
}
