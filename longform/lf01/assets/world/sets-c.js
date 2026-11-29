// LF01 sets C: keynote stage, diner, desk, 1993 office, chip, data center, exteriors (Singapore / Taiwan / Shanghai), props hall.
import { THREE, C, rng, clamp01, ease, easeOut, lerp, span, pop, V, std, glow, basic, mesh, box, cyl, group, canvasTex, rr, FONT, labelTex, sprite, setScale, card, tower, person, fence, STAMP } from "./lib.js";
import { IMG } from "./sets-a.js";

const floorBox = (root, w, d, col) => { const f = box(w, 0.4, d, std(col), root, 0, -0.2, 0); f.castShadow = false; return f; };
const cone = (parent, r, h, col, op = 0.16) => mesh(new THREE.ConeGeometry(r, h, 28, 1, true), basic(col, { transparent: true, opacity: op, side: THREE.DoubleSide, depthWrite: false }), parent, 0, 0, 0, false);

// ============================================================ STAGE (keynote)
export function buildStage(scene, at) {
  const root = group(scene, at.x, at.y, at.z);
  floorBox(root, 60, 40, "#0b162e");
  const stage = box(22, 1.2, 10, std("#1b2742"), root, 0, 0.6, 0);
  [[0, 5.1, 22.4, 0.25], [0, -5.1, 22.4, 0.25]].forEach(([x, z, w, d]) => (box(w, 0.14, d, glow(C.neon, 1.2), root, x, 1.22, z).castShadow = false)); [[-11.1], [11.1]].forEach(([x]) => (box(0.25, 0.14, 10.4, glow(C.neon, 1.2), root, x, 1.22, 0).castShadow = false));
  // LED wall
  const ledTex = canvasTex(1024, 512, (g) => { const gr = g.createLinearGradient(0, 0, 1024, 512); gr.addColorStop(0, "#0b3d1a"); gr.addColorStop(0.5, "#1f7a2e"); gr.addColorStop(1, "#06122a"); g.fillStyle = gr; g.fillRect(0, 0, 1024, 512); g.fillStyle = "rgba(255,255,255,0.06)"; for (let x = 0; x < 1024; x += 16) g.fillRect(x, 0, 2, 512); });
  const led = card(ledTex, 24, 11, root); led.position.set(0, 7, -5.2);
  const logo = card(IMG["nvidia-logo"] || labelTex("NVIDIA"), 5, 5, root); logo.position.set(0, 7.4, -5.1);
  // spotlight
  const spot = cone(root, 3.4, 16, "#fff6dc", 0.13); spot.position.set(0, 9.2, 1);
  const pool = mesh(new THREE.CircleGeometry(3.4, 40), basic("#fff6dc", { transparent: true, opacity: 0.25, depthWrite: false }), root, 0, 1.25, 1, false); pool.rotation.x = -Math.PI / 2;
  // empty chair + leather jacket
  const chair = group(root, 0, 1.2, 1.2);
  box(1.4, 0.2, 1.4, std("#2b2f3a"), chair, 0, 1.0, 0); box(1.4, 1.8, 0.2, std("#2b2f3a"), chair, 0, 1.9, -0.65); [[-0.6, -0.6], [0.6, -0.6], [-0.6, 0.6], [0.6, 0.6]].forEach(([x, z]) => box(0.12, 1, 0.12, std("#111"), chair, x, 0.5, z));
  const jacket = group(chair, 0, 2.2, -0.5); box(1.5, 1.3, 0.3, std("#121212", { roughness: 0.35, metalness: 0.3 }), jacket, 0, 0, 0.1); box(0.35, 1.2, 0.28, std("#121212", { roughness: 0.35 }), jacket, -0.85, -0.25, 0.12); box(0.35, 1.2, 0.28, std("#121212", { roughness: 0.35 }), jacket, 0.85, -0.25, 0.12);
  // ship wheel
  const wheel = group(root, -5, 4.2, 1.5);
  mesh(new THREE.TorusGeometry(2, 0.22, 8, 30), std("#8a5a2b"), wheel); for (let i = 0; i < 8; i++) { const s = box(0.18, 5, 0.18, std("#8a5a2b"), wheel); s.rotation.z = (i / 8) * Math.PI; } cyl(0.5, 0.5, 0.5, 12, std("#6b4423"), wheel).rotation.x = Math.PI / 2;
  const wpost = box(0.5, 3, 0.5, std("#6b4423"), root, -5, 2.6, 1.0);
  // audience heads
  const r = rng(5), crowd = [];
  for (let i = 0; i < 40; i++) { const p = person(700 + i, { phone: i % 3 === 0 }); p.obj.position.set(-12 + (i % 10) * 2.6 + r() * 0.6, 0, 8 + Math.floor(i / 10) * 2.4); p.obj.rotation.y = Math.PI; root.add(p.obj); crowd.push(p); }
  const flashes = []; for (let i = 0; i < 10; i++) { const s = sprite(canvasTex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 2, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }), 2, 2, root); s.position.set(-11 + i * 2.5, 2.4, 8.6 + (i % 3) * 2.4); flashes.push(s); }
  const views = { wide: { p: [0, 4, 2], h: 26, dir: [0.6, 0.5, 1] }, mid: { p: [0, 3.5, 1], h: 15, dir: [0.5, 0.35, 1] }, chair: { p: [0, 3, 1.2], h: 7, dir: [0.7, 0.35, 1] }, wheel: { p: [-4, 4, 1.5], h: 9, dir: [0.7, 0.3, 1] }, crowd: { p: [0, 2, 8], h: 18, dir: [0.4, 0.8, -1] } };
  function update(t, sc) {
    const a = sc.a || {}, act = sc.act || "spot";
    const sOn = act === "dark" ? 0 : act === "spotOn" ? span(t, sc.s0 + 0.4, sc.s0 + 0.9) : act === "dim" ? 1 - 0.7 * span(t, sc.s0 + 0.5, sc.s0 + 2) : 1;
    spot.material.opacity = 0.13 * sOn; pool.material.opacity = 0.25 * sOn;
    chair.visible = act === "chair" || a.chair; wheel.visible = wpost.visible = act === "wheel";
    wheel.rotation.z = Math.sin(t * 0.8) * 0.4;
    crowd.forEach((p, i) => (p.obj.visible = !!a.crowd));
    flashes.forEach((f, i) => { f.visible = !!a.flash && Math.floor(t * 9 + i * 3.7) % 7 === 0; });
    led.material.color.set(act === "dark" || act === "dim" ? "#2b3550" : "#ffffff");
    return { bg: "#050b1c", night: act === "dark" ? 0.95 : 0.8 };
  }
  return { root, views, update };
}

// ============================================================ DINER (generic 24h diner) – kitchen sink + booth table
export function buildDiner(scene, at) {
  const root = group(scene, at.x, at.y, at.z);
  floorBox(root, 30, 22, "#e9e2d4");
  const tiles = canvasTex(256, 256, (g) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? "#e8e2d6" : "#c9c0ae"; g.fillRect(x * 32, y * 32, 32, 32); } }); tiles.wrapS = tiles.wrapT = THREE.RepeatWrapping; tiles.repeat.set(6, 4);
  const fl = mesh(new THREE.PlaneGeometry(30, 22), new THREE.MeshStandardMaterial({ map: tiles, roughness: 0.9 }), root, 0, 0.01, 0, false); fl.rotation.x = -Math.PI / 2;
  box(30, 8, 0.4, std("#c43c3c"), root, 0, 4, -11); box(0.4, 8, 22, std("#f4efe4"), root, -15, 4, 0);
  const sign = card(labelTex("DINER 24 JAM", { bg: "#1b1b1b", fg: "#ff6a6a", border: "#ff6a6a", px: 120 }), 9, 2.25, root); sign.position.set(4, 6.5, -10.75);
  // kitchen: sink + plates
  const k = group(root, -9, 0, -6);
  box(8, 2.4, 3, std("#b9c3cf", { metalness: 0.6, roughness: 0.4 }), k, 0, 1.2, 0); const sink = box(3, 0.4, 2, std("#7c8796", { metalness: 0.7 }), k, -1.5, 2.3, 0);
  cyl(0.12, 0.12, 1.4, 8, std("#cfd8e6", { metalness: 0.8 }), k, -1.5, 3, -0.9);
  const plates = []; for (let s = 0; s < 3; s++) for (let i = 0; i < 9; i++) { const p = cyl(0.65, 0.5, 0.08, 18, std("#fbfbf8"), k, 1.2 + s * 1.3, 2.45 + i * 0.12, -0.2 + (s % 2) * 0.4); plates.push(p); }
  const bubbles = []; const r = rng(3); for (let i = 0; i < 24; i++) { const b = mesh(new THREE.SphereGeometry(0.12 + r() * 0.12, 10, 8), basic("#eaf6ff", { transparent: true, opacity: 0.8 }), k, -1.5 + (r() - 0.5) * 2.4, 2.6, (r() - 0.5) * 1.4, false); bubbles.push({ b, ph: r() * 6, sp: 0.4 + r() * 0.5 }); }
  // young worker (generic)
  const w = person(31, { shirt: "#f5f7fa", hair: "#1b1410" }); w.obj.position.set(-10.5, 0, -3.8); w.obj.rotation.y = Math.PI; root.add(w.obj); w.obj.scale.setScalar(1.35);
  // booth table with 3 cups + napkin sketch
  const tb = group(root, 6, 0, 2);
  box(5, 0.25, 3, std("#d64545"), tb, 0, 2, 0); cyl(0.2, 0.3, 2, 8, std("#888"), tb, 0, 1, 0);
  box(5, 1.4, 1.2, std("#b83232"), tb, 0, 0.7, -2.3); box(5, 2.6, 0.4, std("#b83232"), tb, 0, 1.6, -2.9); box(5, 1.4, 1.2, std("#b83232"), tb, 0, 0.7, 2.3); box(5, 2.6, 0.4, std("#b83232"), tb, 0, 1.6, 2.9);
  const cups = [-1.9, 1.9, 1.3].map((x, i) => { const c = group(tb, x, 2.13, i === 2 ? 1.1 : -0.9); cyl(0.32, 0.26, 0.5, 14, std("#f6f1e7"), c, 0, 0.25, 0); mesh(new THREE.CircleGeometry(0.27, 14), basic("#5a3a22"), c, 0, 0.49, 0, false).rotation.x = -Math.PI / 2; return c; });
  const napTex = canvasTex(512, 512, (g) => { g.fillStyle = "#fbfbf8"; g.fillRect(0, 0, 512, 512); g.strokeStyle = "#1d4ed8"; g.lineWidth = 8; rr(g, 120, 140, 270, 200, 20); g.stroke(); g.beginPath(); for (let i = 0; i < 6; i++) { g.moveTo(150 + i * 42, 140); g.lineTo(150 + i * 42, 100); g.moveTo(150 + i * 42, 340); g.lineTo(150 + i * 42, 380); } g.stroke(); g.font = FONT(56); g.fillStyle = "#1d4ed8"; g.fillText("GPU?", 190, 260); });
  const nap = card(napTex, 1.6, 1.6, tb); nap.rotation.x = -Math.PI / 2; nap.position.set(0.2, 2.14, 0.2);
  const steam = cups.map((c) => { const s = sprite(canvasTex(64, 128, (g) => { const gr = g.createLinearGradient(0, 128, 0, 0); gr.addColorStop(0, "rgba(255,255,255,0.5)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(16, 0, 32, 128); }), 0.5, 1.2, c); s.position.y = 1.1; return s; });
  const views = { kitchen: { p: [-9, 2.5, -6], h: 9, dir: [0.8, 0.7, 1] }, table: { p: [6, 2.2, 2], h: 6.5, dir: [0.7, 0.9, 1] }, wide: { p: [0, 2, 0], h: 22, dir: [1, 0.8, 1] }, napkin: { p: [6.2, 2.1, 2.2], h: 3, dir: [0.2, 1, 0.5] } };
  function update(t, sc) {
    const act = sc.act || "wash";
    bubbles.forEach(({ b, ph, sp }) => { const u = ((t * sp + ph) % 1); b.position.y = 2.5 + u * 0.8; b.material.opacity = 0.85 * (1 - u); });
    w.arms[1].rotation.z = act === "wash" ? -0.9 + Math.sin(t * 6) * 0.35 : 0; w.arms[0].rotation.z = act === "wash" ? 0.7 + Math.sin(t * 6 + 1) * 0.3 : 0;
    plates.forEach((p, i) => (p.visible = act !== "table" || true));
    steam.forEach((s, i) => (s.material.opacity = 0.6 + 0.3 * Math.sin(t * 3 + i)));
    nap.material.opacity = act === "table" ? span(t, sc.s0 + 0.8, sc.s0 + 1.8) : 1;
    return { bg: "#2a2033", night: 0.25, warm: true };
  }
  return { root, views, update };
}

// ============================================================ DESK (newspaper, secret file, phones, email, magnifier, scales)
export function buildDesk(scene, at) {
  const root = group(scene, at.x, at.y, at.z);
  floorBox(root, 40, 30, "#14233f");
  const desk = box(12, 0.5, 7, std("#5a3d28"), root, 0, 2.6, 0); [[-5.5, -3], [5.5, -3], [-5.5, 3], [5.5, 3]].forEach(([x, z]) => box(0.4, 2.6, 0.4, std("#3b2a1e"), root, x, 1.3, z));
  // lamp
  const lamp = group(root, -4.5, 2.85, -2); cyl(0.6, 0.7, 0.2, 16, std("#1F2937"), lamp); const arm = box(0.12, 2.4, 0.12, std("#1F2937"), lamp, 0, 1.2, 0); const hood = mesh(new THREE.ConeGeometry(0.8, 0.9, 16, 1, true), std("#0066DE", { side: THREE.DoubleSide }), lamp, 0.7, 2.4, 0.4); hood.rotation.z = 0.9;
  const lampLight = new THREE.PointLight("#ffd9a0", 30, 14, 1.6); lampLight.position.set(-3.6, 5.2, -1.4); root.add(lampLight);
  const bulb = mesh(new THREE.SphereGeometry(0.2, 10, 8), basic("#fff3c4"), lamp, 0.95, 2.1, 0.5, false);
  // monitor with circuit blueprint
  const mon = group(root, 2, 2.85, -2.4); box(4.4, 2.8, 0.25, std("#111827"), mon, 0, 1.9, 0); box(0.3, 0.8, 0.3, std("#111827"), mon, 0, 0.4, 0);
  const bp = card(canvasTex(512, 320, (g) => { g.fillStyle = "#061a3a"; g.fillRect(0, 0, 512, 320); g.strokeStyle = "#00C2FF"; g.lineWidth = 4; for (let i = 0; i < 14; i++) { g.beginPath(); g.moveTo(20 + i * 34, 30); g.lineTo(20 + i * 34, 140 + (i % 4) * 20); g.lineTo(256, 180); g.stroke(); } g.fillStyle = "#5cff8a"; g.fillRect(206, 150, 100, 70); }), 4.1, 2.55, mon); bp.position.set(0, 1.9, 0.14);
  // newspaper
  const npTex = canvasTex(768, 512, (g) => { g.fillStyle = "#f3efe6"; g.fillRect(0, 0, 768, 512); g.fillStyle = "#111"; g.font = FONT(64); g.fillText("THE DAILY TECH", 40, 80); g.fillRect(40, 100, 688, 6); g.font = FONT(46); g.fillText("CEO, rahsia & cip", 40, 170); g.fillStyle = "#777"; for (let i = 0; i < 9; i++) g.fillRect(40 + (i % 2) * 350, 210 + Math.floor(i / 2) * 50, 320, 14); });
  const paper = card(npTex, 4.6, 3.1, root); paper.rotation.x = -Math.PI / 2;
  // secret file
  const fTex = canvasTex(512, 380, (g) => { g.fillStyle = "#d9b26a"; rr(g, 0, 20, 512, 360, 18); g.fill(); g.fillStyle = "#c79a4f"; rr(g, 0, 0, 200, 60, 14); g.fill(); g.translate(256, 210); g.rotate(-0.15); g.strokeStyle = "#c81e1e"; g.lineWidth = 12; rr(g, -170, -55, 340, 110, 16); g.stroke(); g.fillStyle = "#c81e1e"; g.font = FONT(80); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("SULIT", 0, 4); });
  const file = card(fTex, 4.2, 3.1, root); file.rotation.x = -Math.PI / 2; file.position.set(-0.5, 2.87, 0.6);
  // phones (6) with notification badges
  const phones = []; for (let i = 0; i < 6; i++) { const g = group(root, -4 + i * 1.6, 2.87, 2.2); const scr = box(0.9, 0.08, 1.7, std("#111827", { emissive: new THREE.Color("#00C2FF"), emissiveIntensity: 0 }), g, 0, 0.04, 0); const bd = sprite(labelTex(String(9 + i * 7), { bg: "#FF4D5E", border: "#fff", w: 256, h: 256, px: 130, radius: 120 }), 0.8, 0.8, g); bd.position.set(0.4, 0.8, -0.6); phones.push({ g, scr, bd }); }
  // email planes
  const planes = []; for (let i = 0; i < 8; i++) { const p = mesh(new THREE.ConeGeometry(0.35, 1.1, 3), basic("#F5F7FA"), root, 0, 0, 0, false); p.rotation.z = -Math.PI / 2; planes.push(p); }
  const screens = []; for (let i = 0; i < 8; i++) { const s = box(1.6, 1, 0.1, std("#0b1220", { emissive: new THREE.Color("#00C2FF"), emissiveIntensity: 0.2 }), root, -7 + (i % 4) * 4.6, 6 + Math.floor(i / 4) * 2.6, -8); screens.push(s); }
  // magnifier
  const mag = group(root); mesh(new THREE.TorusGeometry(1.4, 0.18, 8, 30), std("#cfd8e6", { metalness: 0.6 }), mag); box(0.3, 0.3, 2.2, std("#3b2a1e"), mag, 1.6, 0, 1.6).rotation.y = Math.PI / 4; mesh(new THREE.CircleGeometry(1.3, 30), new THREE.MeshBasicMaterial({ color: "#bfe8ff", transparent: true, opacity: 0.25, depthWrite: false }), mag, 0, 0, 0, false); mag.rotation.x = -Math.PI / 2;
  // scales of justice
  const sc = group(root, 0, 2.85, 0); cyl(0.9, 1.1, 0.3, 16, std("#c9a227", { metalness: 0.6 }), sc, 0, 0.15, 0); cyl(0.12, 0.12, 4, 8, std("#c9a227", { metalness: 0.6 }), sc, 0, 2.2, 0);
  const beam = group(sc, 0, 4.2, 0); box(5, 0.18, 0.18, std("#c9a227", { metalness: 0.6 }), beam);
  const pans = [-1, 1].map((s) => { const p = group(beam, s * 2.4, 0, 0); cyl(0.02, 0.02, 1.6, 4, std("#c9a227"), p, 0, -0.8, 0); cyl(1, 0.7, 0.25, 18, std("#c9a227", { metalness: 0.6 }), p, 0, -1.65, 0); return p; });
  // spotlight on desk & stamp sprite
  const stamp = sprite(STAMP("SULIT"), 5, 1.75, root, { order: 6 }); stamp.position.set(0, 5, 1.5);
  const views = { desk: { p: [0, 3, 0], h: 11, dir: [0.7, 1, 1] }, paper: { p: [0, 2.9, 0.6], h: 5.5, dir: [0.25, 1, 0.6] }, file: { p: [-0.5, 2.9, 0.6], h: 5, dir: [0.25, 1, 0.55] }, phones: { p: [0, 3, 2.2], h: 7, dir: [0.4, 1, 0.9] }, monitor: { p: [2, 4.6, -2.2], h: 5, dir: [0.25, 0.3, 1] }, screens: { p: [0, 6, -4], h: 16, dir: [0.4, 0.5, 1] }, scales: { p: [0, 5.2, 0], h: 8, dir: [0.6, 0.35, 1] }, lamp: { p: [-2, 4, -0.5], h: 8, dir: [0.8, 0.6, 1] } };
  function update(t, s) {
    const a = s.a || {}, act = s.act || "desk", t0 = s.s0;
    // newspaper drop
    paper.visible = act === "paper"; if (paper.visible) { const u = easeOut((t - t0 - 0.2) / 0.7); paper.position.set(0, lerp(9, 2.88, u), 0.6); paper.rotation.z = lerp(0.9, 0.08, u); }
    lampLight.intensity = act === "paper" || act === "lampFlicker" ? (Math.floor(t * 11) % 4 === 0 ? 8 : 30) : 30;
    file.visible = act === "file" || act === "fileOpen"; file.rotation.z = 0.05;
    phones.forEach((p, i) => { const on = act === "phones" && t > t0 + 0.4 + i * 0.35; p.g.visible = act === "phones"; p.scr.material.emissiveIntensity = on ? 0.9 : 0.05; p.bd.visible = on; if (on) setScale(p.bd, pop(t, t0 + 0.4 + i * 0.35)); });
    planes.forEach((p, i) => { p.visible = act === "email"; if (!p.visible) return; const st = t0 + 0.3 + i * 0.25, u = ease((t - st) / 1.4); const to = screens[i].position; p.position.set(lerp(0, to.x, u), lerp(3.2, to.y, u) + Math.sin(u * Math.PI) * 2, lerp(0, to.z + 0.4, u)); p.visible = u > 0 && u < 1; });
    screens.forEach((sc2, i) => { sc2.visible = act === "email"; sc2.material.emissiveIntensity = t > t0 + 1.7 + i * 0.25 ? 1 : 0.15; });
    mag.visible = act === "mag"; if (mag.visible) { mag.position.set(Math.sin(t * 0.8) * 2, 4, Math.cos(t * 0.6) * 1.2); }
    const scalesOn = act === "scales"; sc.visible = scalesOn; beam.rotation.z = scalesOn ? Math.sin(t * 1.1) * 0.05 * (a.still ? 0.4 : 1) : 0; pans.forEach((p) => (p.rotation.z = -beam.rotation.z));
    stamp.visible = act === "file" && a.stamp; if (stamp.visible) setScale(stamp, t > t0 + a.stamp ? lerp(1.6, 1, ease((t - t0 - a.stamp) / 0.16)) : 0.0001);
    mon.visible = act === "desk" || act === "monitor"; lamp.visible = act !== "email";
    return { bg: "#081227", night: 0.6 };
  }
  return { root, views, update };
}

// ============================================================ 1993 OFFICE (3 desks, CRTs, logo lights up; game screen)
export function buildOffice(scene, at) {
  const root = group(scene, at.x, at.y, at.z);
  floorBox(root, 22, 16, "#3a3f4b");
  box(22, 7, 0.4, std("#cfc6b4"), root, 0, 3.5, -8); box(0.4, 7, 16, std("#bdb3a0"), root, -11, 3.5, 0);
  const crts = [];
  [-5, 0, 5].forEach((x, i) => {
    const d = group(root, x, 0, -1);
    box(3.6, 0.3, 2.2, std("#8b6b4a"), d, 0, 2.1, 0); box(0.2, 2, 2, std("#6b4f35"), d, -1.6, 1, 0); box(0.2, 2, 2, std("#6b4f35"), d, 1.6, 1, 0);
    box(1.8, 1.6, 1.6, std("#d9d2c0"), d, 0, 3.05, -0.2);
    const s = box(1.4, 1.1, 0.05, std("#0a2a12", { emissive: new THREE.Color("#5cff8a"), emissiveIntensity: 0.3 }), d, 0, 3.1, 0.62); crts.push(s);
    const p = person(400 + i, { shirt: ["#334155", "#0066DE", "#F5F7FA"][i] }); p.obj.position.set(x, 0, 1.4); p.obj.rotation.y = Math.PI; root.add(p.obj); p.obj.scale.setScalar(1.3);
  });
  const sign = card(IMG["nvidia-logo"] || labelTex("NVIDIA"), 3.2, 3.2, root); sign.position.set(0, 5.4, -7.75);
  const signGlow = mesh(new THREE.PlaneGeometry(5, 5), basic("#76B900", { transparent: true, opacity: 0, depthWrite: false }), root, 0, 5.4, -7.78, false);
  // game screen (big CRT) for "cip grafik untuk game"
  const gameTex = (sharp) => canvasTex(512, 384, (g) => { g.fillStyle = "#0b1730"; g.fillRect(0, 0, 512, 384); const n = sharp ? 64 : 12; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const v = Math.sin(x / n * 6) + Math.cos(y / n * 5); g.fillStyle = v > 0.6 ? "#22C55E" : v > -0.2 ? "#0066DE" : "#00C2FF"; g.fillRect(x * 512 / n, 200 + y * 184 / n, 512 / n + 1, 184 / n + 1); } g.fillStyle = "#FF8A00"; g.beginPath(); g.moveTo(240, 230); g.lineTo(280, 230); g.lineTo(260, 190); g.fill(); });
  const blurT = gameTex(false), sharpT = gameTex(true);
  const game = group(root, 6.5, 0, 4); box(4.4, 3.6, 3.4, std("#d9d2c0"), game, 0, 3.3, 0); const gs = card(blurT, 3.6, 2.7, game); gs.position.set(0, 3.4, 1.72);
  box(2, 1.5, 2, std("#8b6b4a"), game, 0, 0.75, 0);
  const chip = box(1, 0.15, 1, glow(C.neon, 1.2), game, 0, 1.6, 2.2);
  const views = { wide: { p: [0, 2.5, 0], h: 14, dir: [1, 0.8, 1.1] }, sign: { p: [0, 4.5, -6], h: 7, dir: [0.4, 0.3, 1] }, game: { p: [6.5, 3, 4], h: 7, dir: [0.6, 0.35, 1] } };
  function update(t, sc) {
    const act = sc.act || "office";
    const lit = act === "logoOn" ? span(t, sc.s0 + 1.4, sc.s0 + 2) : 1;
    signGlow.material.opacity = 0.35 * lit; sign.material.color.setScalar(0.3 + 0.7 * lit);
    crts.forEach((c, i) => (c.material.emissiveIntensity = 0.3 + 0.2 * Math.sin(t * 7 + i)));
    game.visible = act === "game"; gs.material.map = t > sc.s0 + 1.6 ? sharpT : blurT; chip.scale.setScalar(act === "game" ? pop(t, sc.s0 + 1.4) : 1);
    return { bg: "#141a2a", night: 0.3, warm: true };
  }
  return { root, views, update };
}

// ============================================================ CHIP (board + thousands of lights -> brain; vault; race)
export function buildChip(scene, at) {
  const root = group(scene, at.x, at.y, at.z);
  const pcb = box(40, 0.6, 40, std("#06331b"), root, 0, -0.3, 0); pcb.castShadow = false;
  const traceM = glow("#2fbf6a", 0.5);
  for (let i = 0; i < 26; i++) { const ang = (i / 26) * Math.PI * 2; const L = 8 + (i % 5) * 2.5; const tr = box(L, 0.05, 0.18, traceM, root, Math.cos(ang) * (5 + L / 2), 0.03, Math.sin(ang) * (5 + L / 2)); tr.rotation.y = -ang; tr.castShadow = false; }
  const pkg = box(8, 0.8, 8, std("#1b1f27", { metalness: 0.4, roughness: 0.4 }), root, 0, 0.4, 0);
  const die = box(5, 0.3, 5, std("#3a4150", { metalness: 0.8, roughness: 0.25, emissive: new THREE.Color(C.neon), emissiveIntensity: 0.2 }), root, 0, 0.95, 0);
  for (let i = 0; i < 4; i++) for (let j = -3; j <= 3; j++) { const pin = box(0.3, 0.15, 0.9, std("#c9a227", { metalness: 0.8 }), root, 0, 0.1, 0); const s = i % 2 ? 1 : -1; if (i < 2) pin.position.set(j * 1, 0.1, s * 4.5); else { pin.position.set(s * 4.5, 0.1, j * 1); pin.rotation.y = Math.PI / 2; } }
  // light points (instanced)
  const N = 900, geo = new THREE.SphereGeometry(0.075, 6, 4), mat = basic("#eaffff");
  const pts = new THREE.InstancedMesh(geo, mat, N); pts.frustumCulled = false; root.add(pts);
  const r = rng(11), grid = [], brain = [], cpu = [];
  for (let i = 0; i < N; i++) {
    grid.push(V((i % 30 - 14.5) * 0.15, 1.15, (Math.floor(i / 30) - 14.5) * 0.15));
    // brain: two lobes ellipsoid surface
    const u = r() * Math.PI * 2, v = Math.acos(2 * r() - 1), lobe = i % 2 ? 1 : -1;
    brain.push(V(lobe * 1.35 + Math.sin(v) * Math.cos(u) * 1.7, 5 + Math.cos(v) * 1.9 + Math.sin(u * 3) * 0.15, Math.sin(v) * Math.sin(u) * 2.6));
    cpu.push(r() * Math.PI * 2);
  }
  const dummy = new THREE.Object3D();
  // the single "teacher" sphere vs 1000
  const vault = group(root); for (let i = 0; i < 6; i++) { const w = box(10, 3.2, 0.5, std("#56627a", { metalness: 0.6, emissive: new THREE.Color("#1a2a44"), emissiveIntensity: 0.4 }), vault, 0, 1.6, 0); const ang = (i / 6) * Math.PI * 2; w.position.set(Math.cos(ang) * 9, 1.6, Math.sin(ang) * 9); w.rotation.y = -ang + Math.PI / 2; } vault.visible = false;
  const fz = fence(root, 7, 5);
  const views = { board: { p: [0, 0.8, 0], h: 22, dir: [1, 1.2, 1] }, die: { p: [0, 1, 0], h: 6, dir: [0.6, 1, 0.8] }, points: { p: [0, 1.2, 0], h: 5.2, dir: [0.3, 1, 0.6] }, brain: { p: [0, 4, 0], h: 10, dir: [0.8, 0.6, 1] }, vault: { p: [0, 2.5, 0], h: 16, dir: [1, 0.8, 1] } };
  function update(t, sc) {
    const a = sc.a || {}, act = sc.act || "board", t0 = sc.s0;
    die.material.emissiveIntensity = act === "board" ? 0.2 + 0.4 * span(t, t0 + 0.6, t0 + 1.6) : act === "points" || act === "brain" ? 0.03 : 0.6;
    traceM.emissiveIntensity = 0.4 + 0.4 * Math.abs(Math.sin(t * 2));
    const showPts = act === "points" || act === "brain"; pts.visible = showPts;
    if (showPts) {
      const m = act === "brain" ? ease((t - t0 - 0.5) / 2.2) : 0;
      for (let i = 0; i < N; i++) {
        const g = grid[i], b = brain[i], ph = cpu[i];
        dummy.position.set(lerp(g.x, b.x, m), lerp(g.y + 0.12 + Math.max(0, Math.sin(t * 6 + ph)) * 0.25 * (1 - m), b.y, m), lerp(g.z, b.z, m));
        const on = act === "points" ? t > t0 + 0.4 + (i % 30) * 0.01 : true;
        dummy.scale.setScalar(on ? 1 + 0.5 * Math.abs(Math.sin(t * 5 + ph)) : 0.001); dummy.updateMatrix(); pts.setMatrixAt(i, dummy.matrix);
      }
      pts.instanceMatrix.needsUpdate = true;
    }
    vault.visible = act === "vault"; fz.set(act === "vault" && a.fence !== undefined ? span(t, t0 + a.fence, t0 + a.fence + 0.8) : 0);
    return { bg: "#03140b", night: 0.6 };
  }
  return { root, views, update };
}

// ============================================================ DATA CENTER hall (racks, boxes, flashlight, hero GB300 rack, serial label)
export function buildDC(scene, at) {
  const root = group(scene, at.x, at.y, at.z);
  floorBox(root, 70, 60, "#1a2438");
  const tileT = canvasTex(256, 256, (g) => { g.fillStyle = "#1d283d"; g.fillRect(0, 0, 256, 256); g.strokeStyle = "#2b3a57"; g.lineWidth = 4; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 256); g.moveTo(0, i * 64); g.lineTo(256, i * 64); g.stroke(); } }); tileT.wrapS = tileT.wrapT = THREE.RepeatWrapping; tileT.repeat.set(16, 14);
  const fl = mesh(new THREE.PlaneGeometry(70, 60), new THREE.MeshStandardMaterial({ map: tileT, roughness: 0.8 }), root, 0, 0.01, 0, false); fl.rotation.x = -Math.PI / 2;
  const ledT = canvasTex(64, 256, (g) => { g.fillStyle = "#000"; g.fillRect(0, 0, 64, 256); for (let y = 8; y < 256; y += 16) { g.fillStyle = y % 48 === 8 ? "#00C2FF" : "#5cff8a"; g.fillRect(8, y, 10, 5); g.fillStyle = "#3a6"; g.fillRect(24, y, 30, 3); } });
  const rackM = std("#34425e", { emissive: new THREE.Color("#ffffff"), emissiveMap: ledT, emissiveIntensity: 1.2 });
  const dl = new THREE.PointLight("#bfe0ff", 200, 70, 1.2); dl.position.set(-6, 14, 0); root.add(dl);
  const rackG = new THREE.BoxGeometry(1.2, 4.2, 2);
  const rows = 8, per = 14, racks = new THREE.InstancedMesh(rackG, rackM, rows * per * 2); racks.castShadow = true; racks.receiveShadow = true;
  const d = new THREE.Object3D(); let n = 0;
  for (let r = 0; r < rows; r++) for (let s = 0; s < 2; s++) for (let i = 0; i < per; i++) { d.position.set(-22 + i * 1.3 + (r % 2) * 0, 2.1, -24 + r * 6 + s * 2.4); d.rotation.y = s ? Math.PI : 0; d.updateMatrix(); racks.setMatrixAt(n++, d.matrix); }
  root.add(racks);
  // hero rack at aisle end
  const hero = group(root, 4.5, 0, 6);
  box(1.6, 5, 2.2, std("#0d1117", { metalness: 0.5 }), hero, 0, 2.5, 0);
  for (let i = 0; i < 10; i++) box(1.45, 0.3, 0.05, glow(C.neon, 1.6), hero, 0, 0.6 + i * 0.44, 1.12);
  const heroGlow = sprite(canvasTex(256, 256, (g) => { const gr = g.createRadialGradient(128, 128, 10, 128, 128, 128); gr.addColorStop(0, "rgba(92,255,138,0.55)"); gr.addColorStop(1, "rgba(92,255,138,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }), 10, 10, hero); heroGlow.position.set(0, 2.6, 0.5);
  const serial = card(canvasTex(512, 160, (g) => { g.fillStyle = "#f5f7fa"; rr(g, 0, 0, 512, 160, 14); g.fill(); g.fillStyle = "#111"; g.font = FONT(36, 700); g.fillText("S/N  GB3-0X7A-41K9", 24, 60); for (let i = 0; i < 40; i++) g.fillRect(24 + i * 11, 84, i % 3 ? 4 : 7, 56); }), 1.2, 0.38, hero);
  serial.position.set(0.4, 1.4, -1.12); serial.rotation.y = Math.PI;
  const hfence = fence(hero, 2.6, 5.5);
  // boxes (unopened green boxes)
  const boxes = []; const br = rng(9); for (let i = 0; i < 30; i++) { const b = box(1.3, 1, 1.3, std(i % 3 ? "#2f9e4f" : "#38b35a"), root, -8 + (i % 6) * 1.5 + br() * 0.2, 0.5 + Math.floor(i / 18) * 1.02, 12 + Math.floor((i % 18) / 6) * 1.5); boxes.push(b); }
  const tape = boxes.map((b) => { const t2 = box(1.32, 0.04, 0.25, std("#e8d9a6"), b, 0, 0.51, 0); return t2; });
  // flashlight cone
  const torch = group(root, 4.5, 3.5, 16); const tc = mesh(new THREE.ConeGeometry(2.8, 12, 24, 1, true), basic("#fff7d6", { transparent: true, opacity: 0.14, side: THREE.DoubleSide, depthWrite: false }), torch, 0, 0, -6, false); tc.rotation.x = Math.PI / 2;
  const views = { hall: { p: [-6, 2, -4], h: 30, dir: [1, 0.9, 1] }, aisle: { p: [-6, 2.5, 3], h: 16, dir: [1, 0.55, 0.6] }, fly: { p: [-8, 3, -6], h: 40, dir: [0.8, 1.1, 1] }, hero: { p: [4.5, 2.6, 6], h: 8, dir: [0.6, 0.4, 1] }, serial: { p: [4.9, 1.4, 4.9], h: 2.2, dir: [0.3, 0.15, -1] }, boxes: { p: [-4.5, 1.2, 13.5], h: 10, dir: [1, 0.8, 1] }, door: { p: [-4.5, 2, 10], h: 16, dir: [1, 0.6, 1.2] } };
  function update(t, sc) {
    const a = sc.a || {}, act = sc.act || "hall", t0 = sc.s0;
    rackM.emissiveIntensity = act === "dark" || act === "torch" ? 0.35 : 1.2; dl.intensity = act === "dark" || act === "torch" ? 40 : 200;
    ledT.offset.y = Math.floor(t * 4) * 0.0625;
    hero.visible = act === "hero" || act === "torch" || act === "serial" || act === "fence";
    hfence.set(act === "fence" ? span(t, t0 + 0.5, t0 + 1.3) : 0);
    heroGlow.material.opacity = act === "torch" ? span(t, t0 + 1.2, t0 + 2) : 1;
    torch.visible = act === "torch"; if (torch.visible) { torch.rotation.y = lerp(0.5, 0, ease((t - t0 - 0.3) / 1.6)); }
    boxes.forEach((b, i) => (b.visible = act === "boxes" || act === "fill"));
    if (act === "fill") boxes.forEach((b, i) => { const u = ease((t - t0 - 0.3 - i * 0.05) / 0.4); b.scale.setScalar(Math.max(0.001, u)); });
    else boxes.forEach((b) => b.scale.setScalar(1));
    return { bg: "#0b1426", night: act === "torch" || act === "dark" ? 0.8 : 0.3 };
  }
  return { root, views, update };
}

// ============================================================ EXTERIORS: Singapore office (MEGASPEED), Taiwan factory, Shanghai campus, petitions, dominoes, race
export function buildExt(scene, at) {
  const root = group(scene, at.x, at.y, at.z);
  floorBox(root, 160, 60, "#14284d");
  // Singapore office at x=-50
  const sg = group(root, -50, 0, 0);
  const sgT = tower(sg, 0, 0, 8, 8, 22, "#20406e", "#bfe8ff"); tower(sg, -11, 3, 6, 6, 14, "#1b3459"); tower(sg, 10, 2, 5, 7, 17, "#1b3459");
  const sgSign = card(labelTex("MEGASPEED", { bg: "#0B1E3F", fg: "#F5F7FA", border: "#00C2FF", px: 130 }), 7.5, 1.9, sg); sgSign.position.set(0, 4, 4.1);
  // Taiwan factory at x=0
  const fx = group(root, 0, 0, 0);
  box(20, 6, 12, std("#4a5568"), fx, 0, 3, 0); for (let i = 0; i < 4; i++) { const r2 = mesh(new THREE.CylinderGeometry(2, 2, 12, 3, 1), std("#5a6578"), fx, -7.5 + i * 5, 7, 0); r2.rotation.x = Math.PI / 2; r2.rotation.y = Math.PI / 2; }
  cyl(0.8, 1, 8, 10, std("#6b7280"), fx, 8, 4, -4);
  const fdoor = box(5, 4.4, 0.3, std("#2d3748"), fx, 0, 2.2, 6.1);
  const fsign = card(labelTex("PEMBUAT SERVER · TAIWAN", { px: 70, bg: "#0B1E3F", border: "#00C2FF" }), 9, 2.25, fx); fsign.position.set(0, 5.4, 6.2);
  // Shanghai campus at x=50 (dark sky, big halls)
  const shg = group(root, 50, 0, 0);
  for (let i = 0; i < 5; i++) box(7, 3.5, 22, std("#26324a", { emissive: new THREE.Color("#5cff8a"), emissiveIntensity: 0.06 }), shg, -14 + i * 7.5, 1.75, 0);
  tower(shg, 16, -14, 5, 5, 26, "#22365e", "#ffb3c1"); tower(shg, -18, -16, 5, 5, 32, "#22365e", "#bfe8ff"); tower(shg, 0, -20, 6, 6, 38, "#22365e", "#ffd27a");
  const shSign = card(labelTex("SHANGHAI", { px: 120, border: "#FF4D5E" }), 9, 2.25, shg); shSign.position.set(0, 6, 11.5);
  // two buildings + thin light bridge (relationship)
  const br = group(root, 0, 0, -30);
  const bA = tower(br, -10, 0, 6, 6, 12, "#20406e", "#bfe8ff"), bB = tower(br, 10, 0, 6, 6, 12, "#2a2f4a", "#ffb3c1");
  const bridge = mesh(new THREE.BoxGeometry(14, 0.15, 0.15), glow(C.cyan, 1.8), br, 0, 9, 0, false);
  // dominoes row
  const dom = group(root, -50, 0, -30); const dominos = []; for (let i = 0; i < 12; i++) { const pv = group(dom, -11 + i * 2, 0, 0); box(0.5, 3, 1.5, i ? std("#d9e1ec") : glow(C.green, 0.6), pv, 0, 1.5, 0); dominos.push(pv); }
  // race track: two cars
  const race = group(root, 50, 0, -30); box(40, 0.1, 8, std("#1f2937"), race, 0, 0.05, 0); for (let i = 0; i < 10; i++) box(2, 0.12, 0.25, basic("#f5f7fa"), race, -18 + i * 4, 0.1, 0);
  const cars = [[C.green, -2], ["#6b7280", 2]].map(([c, z]) => { const g = group(race, 0, 0, z); box(3.2, 0.7, 1.6, std(c), g, 0, 0.6, 0); box(1.6, 0.5, 1.3, std("#0b1220"), g, -0.2, 1.15, 0); [-1.1, 1.1].forEach((x) => [-0.8, 0.8].forEach((zz) => cyl(0.4, 0.4, 0.3, 12, std("#111"), g, x, 0.4, zz).rotation.x = Math.PI / 2)); return g; });
  // petition scroll + crowd with signs
  const pet = group(root, 0, 0, 30);
  const scroll = card(canvasTex(256, 1024, (g) => { g.fillStyle = "#f5f1e6"; g.fillRect(0, 0, 256, 1024); g.fillStyle = "#334155"; for (let i = 0; i < 40; i++) g.fillRect(20 + (i % 2) * 20, 30 + i * 24, 120 + (i * 37) % 90, 8); }), 3, 12, pet);
  scroll.position.set(0, 6, 0);
  const crowd = []; for (let i = 0; i < 24; i++) { const p = person(900 + i, { phone: true }); p.obj.position.set(-12 + (i % 8) * 3.2, 0, 6 + Math.floor(i / 8) * 3); root.add(p.obj); p.obj.position.add(pet.position); const sign = card(labelTex("JENSEN", { px: 110, bg: "#76B900", fg: "#0B1E3F", border: "#fff" }), 1.8, 0.45, p.obj); sign.position.set(0, 2.6, 0.2); crowd.push(p); }
  const door = box(6, 8, 0.6, std("#3a4150", { metalness: 0.6 }), pet, 0, 4, -6);
  const views = { sg: { p: [-50, 6, 0], h: 30, dir: [0.8, 0.6, 1] }, sgSign: { p: [-50, 4, 4], h: 9, dir: [0.4, 0.3, 1] }, factory: { p: [0, 3, 3], h: 20, dir: [0.7, 0.5, 1] }, fdoor: { p: [0, 2.4, 6], h: 9, dir: [0.3, 0.25, 1] }, shanghai: { p: [50, 5, 0], h: 46, dir: [0.8, 0.8, 1] }, bridge: { p: [0, 7, -30], h: 26, dir: [0.4, 0.4, 1] }, dominos: { p: [-50, 1.5, -30], h: 14, dir: [0.4, 0.6, 1] }, race: { p: [50, 1, -30], h: 16, dir: [0.4, 0.9, 1] }, petition: { p: [0, 4, 34], h: 26, dir: [0.4, 0.6, 1] }, gate: { p: [0, 4, 28], h: 18, dir: [0.4, 0.4, 1] } };
  function update(t, sc) {
    const a = sc.a || {}, act = sc.act || "", t0 = sc.s0;
    sgT.mat.emissiveIntensity = 0.9;
    fdoor.position.y = act === "fdoorClose" ? lerp(6.6, 2.2, ease((t - t0 - 0.6) / 0.7)) : 2.2;
    bridge.material.emissiveIntensity = 1 + 0.6 * Math.sin(t * 4); bridge.scale.x = act === "bridge" ? Math.max(0.01, span(t, t0 + 0.6, t0 + 1.6)) : 1;
    dominos.forEach((pv, i) => { const st = t0 + 0.6 + i * 0.16; pv.rotation.z = act === "dominos" ? -1.15 * ease((t - st) / 0.25) : 0; });
    cars.forEach((c, i) => { const v = i ? 7 : 11; c.position.x = act === "race" ? -16 + ((t - t0) * v) % 36 : -16; });
    scroll.scale.y = act === "petition" ? Math.max(0.05, span(t, t0 + 0.2, t0 + 2.5)) : 1; scroll.position.y = 6 * scroll.scale.y;
    crowd.forEach((p, i) => { p.obj.visible = act === "petition" || act === "crowd" || act === "gate"; p.raise(act === "crowd" ? 0.6 + 0.1 * Math.sin(t * 4 + i) : 0); });
    door.visible = act === "gate"; const crowdAct = act === "petition" || act === "crowd" || act === "gate"; fsign.visible = !crowdAct; scroll.visible = crowdAct;
    return { bg: act === "shanghai" ? "#060b1a" : "#0a1733", night: 0.75 };
  }
  return { root, views, update };
}
