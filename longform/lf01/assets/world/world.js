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
  const orb = s.three.orbit || 0; if (orb) camDir.applyAxisAngle(V(0, 1, 0), orb * (k - 0.5));
  const sh = s.three.shake; if (sh) { const e = t - s.s0 - sh[0]; if (e > 0 && e < sh[2]) { const amp = sh[1] * Math.exp(-e * 4) * h * 0.02; target.add(V(Math.sin(e * 61) * amp, Math.sin(e * 47 + 1) * amp, Math.cos(e * 53) * amp)); } }
  cam.position.copy(target).addScaledVector(camDir, 800); cam.up.set(0, 1, 0); cam.lookAt(target);
  const w = (h * W) / H; cam.left = -w / 2; cam.right = w / 2; cam.top = h / 2; cam.bottom = -h / 2; cam.updateProjectionMatrix();
  sun.position.copy(target).add(V(-40, 70, 35)); sun.target.position.copy(target);
  rim.position.copy(target).add(V(50, 30, -60)); rim.target.position.copy(target);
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
  hemi.intensity = lerp(1.25, 0.55, night); sun.intensity = lerp(2.6, 0.9, night); rim.intensity = look.warm ? 0.3 : 0.9;
  hemi.color.set(look.warm ? "#ffe9cf" : "#cfe2ff");
  renderer.render(scene, cam);
}
window.LF_DRAW = draw;
window.addEventListener("hf-seek", (e) => draw(e.detail.time));
draw(0);
(renderer.compileAsync ? renderer.compileAsync(scene, cam).catch(() => {}) : Promise.resolve()).then(() => READY());
