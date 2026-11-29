// LF01 3D world: one renderer, many sets far apart; each scene (= one script line) picks a set, a camera move and an action.
// Pure function of time: draw(t) runs on every hf-seek (t = root time; LF.offset converts to episode time).
import { THREE, clamp01, ease, lerp, V } from "./lib.js";
import { buildHQ, buildBoard, buildAtlas, buildWH, imgReady } from "./sets-a.js";
import { buildMap } from "./sets-map.js";
import { buildStage, buildDiner, buildDesk, buildOffice, buildChip, buildDC, buildExt } from "./sets-c.js";

const LF = window.LF;
window.__hf = window.__hf || {}; window.__hf.buildReady = window.__hf.buildReady || {};
let READY; window.__hf.buildReady.world = new Promise((r) => (READY = r));
const W = 1920, H = 1080;
const canvas = document.getElementById("iso-canvas");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.08;

const scene = new THREE.Scene();
scene.background = new THREE.Color("#0a1733");
const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, -2000, 4000);
const hemi = new THREE.HemisphereLight("#cfe2ff", "#1a2440", 1.0); scene.add(hemi);
const sun = new THREE.DirectionalLight("#fff0d8", 2.2); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.03;
scene.add(sun); scene.add(sun.target);
const rim = new THREE.DirectionalLight("#5cff8a", 0.9); scene.add(rim); scene.add(rim.target);

await imgReady;
const SETS = {};
const place = (name, fn, x) => { SETS[name] = fn(scene, V(x, 0, 0)); SETS[name].at = V(x, 0, 0); SETS[name].root.visible = false; };
place("hq", buildHQ, 0); place("board", buildBoard, 400); place("atlas", buildAtlas, 600); place("wh", buildWH, 800);
place("map", buildMap, 2000); place("stage", buildStage, 1200); place("diner", buildDiner, 1400); place("desk", buildDesk, 1600);
place("office", buildOffice, 1700); place("chip", buildChip, 1800); place("dc", buildDC, 2600); place("ext", buildExt, 2900);

const scenes = LF.lines;
scenes.forEach((x, k) => { x.k = k; const pv = scenes[k - 1]; x.newSet = !pv || !pv.three || !x.three || pv.three.set !== x.three.set; });
// floating glow particles around the camera target (deterministic in t)
const PN = 260, pGeo = new THREE.BufferGeometry(), pPos = new Float32Array(PN * 3);
pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
const dotTex = (() => { const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"); const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.35, "rgba(160,240,255,0.7)"); gr.addColorStop(1, "rgba(160,240,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); return t; })();
const pMat = new THREE.PointsMaterial({ size: 9, sizeAttenuation: false, map: dotTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: "#bff6ff", opacity: 0.75 });
const parts = new THREE.Points(pGeo, pMat); parts.frustumCulled = false; parts.renderOrder = 9; scene.add(parts);
const PR = Array.from({ length: PN }, (_, k) => [((k * 0.6180339) % 1), ((k * 0.7548776) % 1), ((k * 0.5698403) % 1), 0.4 + ((k * 0.3247) % 1) * 0.8]);
function updParts(target, h, t) {
  const w = h * 1.9;
  for (let k = 0; k < PN; k++) { const [a, b, c, sp] = PR[k];
    pPos[k * 3] = target.x + (a - 0.5) * w + Math.sin(t * 0.4 * sp + k) * h * 0.02;
    pPos[k * 3 + 1] = target.y + ((b + t * 0.025 * sp) % 1) * h * 0.9 - h * 0.25;
    pPos[k * 3 + 2] = target.z + (c - 0.5) * w; }
  pGeo.attributes.position.needsUpdate = true;
}
// impact moments per action -> camera shake
function autoShake(s) {
  const a = s.three.a || {}, act = s.three.act; const out = [];
  if (act === "doorClose") out.push([(a.at ?? 0.6) + 0.4, 1.2]);
  if (act === "fdoorClose") out.push([1.2, 1.2]);
  if (act === "paper") out.push([0.8, 0.8]);
  if (act === "padlock") out.push([1.2, 0.8]);
  if (act === "stamp" || a.stamp !== undefined) out.push([(a.stamp ?? 0.6) + 0.18, 1.4]);
  if (a.pawn) out.push([(a.pawn[1] ?? 0.5) + 0.6, 1.2]);
  if (a.wall !== undefined) out.push([a.wall + 0.5, 0.6]);
  if (act === "allDark" || act === "vanish") out.push([1.2, 0.7]);
  return out;
}
function sceneAt(t) { let s = null; for (const x of scenes) { if (t >= x.s0 - 0.001) s = x; else break; } return s; }
const toView = (set, v) => (typeof v === "string" ? set.views[v] : v);

const camDir = new THREE.Vector3();
function camH(set, s, t) { const [a0, b0] = s.three.v; const A = toView(set, a0), B = toView(set, b0 || a0); const u = clamp01((t - s.s0) / Math.max(0.01, s.s1 - s.s0)), k = ease(u) * 0.55 + u * 0.45; return A.h * Math.pow(B.h / A.h, k); }
function frame(set, s, t) {
  const [a0, b0] = s.three.v; const A = toView(set, a0), B = toView(set, b0 || a0);
  const u = clamp01((t - s.s0) / Math.max(0.01, s.s1 - s.s0)), k = ease(u) * 0.55 + u * 0.45;
  const pa = V(...A.p).add(set.at), pb = V(...B.p).add(set.at);
  const target = pa.lerp(pb, k);
  const h = A.h * Math.pow(B.h / A.h, k);
  const da = V(...A.dir).normalize(), db = V(...B.dir).normalize();
  camDir.copy(da.lerp(db, k)).normalize();
  const orb = s.three.orbit || (s.k % 2 ? 0.16 : -0.16); camDir.applyAxisAngle(V(0, 1, 0), orb * (k - 0.5));
  // swoop-in: extra yaw + zoom that settle in the first second of every scene
  const age = t - s.s0, sw = Math.pow(1 - clamp01(age / 1.0), 3);
  camDir.applyAxisAngle(V(0, 1, 0), (s.k % 2 ? -1 : 1) * (s.newSet ? 0.22 : 0.08) * sw);
  let hz = h * (1 + (s.newSet ? 0.28 : 0.1) * sw);
  const shs = autoShake(s); if (s.three.shake) shs.push([s.three.shake[0], s.three.shake[1]]);
  for (const [at, mag] of shs) { const e = t - s.s0 - at; if (e > 0 && e < 0.6) { const amp = mag * Math.exp(-e * 7) * h * 0.018; target.add(V(Math.sin(e * 61) * amp, Math.sin(e * 47 + 1) * amp, Math.cos(e * 53) * amp)); hz *= 1 - 0.04 * mag * Math.exp(-e * 9); } }
  cam.position.copy(target).addScaledVector(camDir, 800); cam.up.set(0, 1, 0); cam.lookAt(target);
  const w = (hz * W) / H; cam.left = -w / 2; cam.right = w / 2; cam.top = hz / 2; cam.bottom = -hz / 2; cam.updateProjectionMatrix();
  updParts(target, hz, t);
  sun.position.copy(target).add(V(-40, 70, 35)); sun.target.position.copy(target);
  const ra = -0.9 + 1.6 * u; rim.position.copy(target).add(V(Math.cos(ra) * 70, 30, Math.sin(ra) * 70 - 20)); rim.target.position.copy(target);
  const sc = sun.shadow.camera, r = Math.max(h, w) * 0.8; sc.left = -r; sc.right = r; sc.top = r; sc.bottom = -r; sc.near = 1; sc.far = 1600; sc.updateProjectionMatrix();
}

let lastKey = null;
function draw(rootT) {
  const t = rootT + (LF.offset || 0);
  const s = sceneAt(t);
  document.getElementById("iso-wrap").style.opacity = s && s.three && s.three.set ? "1" : "0";
  if (!s || !s.three || !s.three.set) return;
  const set = SETS[s.three.set];
  for (const k in SETS) SETS[k].root.visible = k === s.three.set;
  const look = set.update(t, { s0: s.s0, s1: s.s1, act: s.three.act, a: s.three.a || {}, camH: camH(set, s, t) }) || {};
  frame(set, s, t);
  scene.background.set(look.bg || "#0a1733");
  const night = look.night ?? 0.6;
  hemi.intensity = lerp(1.25, 0.55, night); sun.intensity = lerp(2.6, 0.9, night); rim.intensity = look.warm ? 0.45 : 1.25;
  pMat.opacity = look.noParticles ? 0 : 0.42 + 0.2 * night;
  hemi.color.set(look.warm ? "#ffe9cf" : "#cfe2ff");
  renderer.render(scene, cam);
}
window.LF_DRAW = draw;
window.addEventListener("hf-seek", (e) => draw(e.detail.time));
draw(0);
(renderer.compileAsync ? renderer.compileAsync(scene, cam).catch(() => {}) : Promise.resolve()).then(() => READY());
