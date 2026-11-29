// Shared low-poly helpers for the LF01 world (Three.js r170). Seeded only: no Math.random.
import * as THREE from "../vendor/three.module.js";
export { THREE };

export const C = {
  navy: "#0B1E3F", deep: "#061226", ground: "#12264a", ground2: "#183160", line: "#2b4a80",
  green: "#76B900", neon: "#5cff8a", cyan: "#00C2FF", blue: "#0066DE", orange: "#FF8A00", red: "#FF4D5E",
  light: "#F5F7FA", dark: "#1F2937", white: "#ffffff", warm: "#ffd27a",
};
export function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
export const clamp01 = (x) => Math.max(0, Math.min(1, x));
export const ease = (x) => { x = clamp01(x); return x * x * (3 - 2 * x); };
export const easeOut = (x) => 1 - Math.pow(1 - clamp01(x), 3);
export const lerp = (a, b, k) => a + (b - a) * k;
export const span = (t, a, b) => ease((t - a) / (b - a));
export const backOut = (x) => { x = clamp01(x); const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
export const pop = (t, a, d = 0.35) => Math.max(0.0001, backOut((t - a) / d));
export const V = (x, y, z) => new THREE.Vector3(x, y, z);

export const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.82, metalness: 0.05, flatShading: true, ...o });
export const glow = (color, i = 1, o = {}) => std(color, { emissive: new THREE.Color(color), emissiveIntensity: i, ...o });
export const basic = (color, o = {}) => new THREE.MeshBasicMaterial({ color, ...o });

export function mesh(geo, mat, parent, x = 0, y = 0, z = 0, shadow = true) {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z);
  m.castShadow = shadow; m.receiveShadow = true; if (parent) parent.add(m); return m;
}
export const box = (w, h, d, mat, parent, x = 0, y = 0, z = 0) => mesh(new THREE.BoxGeometry(w, h, d), mat, parent, x, y, z);
export const cyl = (rt, rb, h, seg, mat, parent, x = 0, y = 0, z = 0) => mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat, parent, x, y, z);
export function group(parent, x = 0, y = 0, z = 0) { const g = new THREE.Group(); g.position.set(x, y, z); if (parent) parent.add(g); return g; }

export function canvasTex(w, h, paint) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; paint(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
export function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
export const FONT = (px, wt = 800) => `${wt} ${px}px Sora, Inter, sans-serif`;

// rounded label: big text, optional small line under it
export function labelTex(text, o = {}) {
  const { bg = C.navy, fg = C.light, border = C.neon, w = 1024, h = 256, px = 120, sub = "", subPx = 54, radius = 48 } = o;
  return canvasTex(w, h, (g) => {
    if (bg) { g.fillStyle = bg; rr(g, 10, 10, w - 20, h - 20, radius); g.fill(); }
    if (border) { g.strokeStyle = border; g.lineWidth = 12; rr(g, 16, 16, w - 32, h - 32, radius - 6); g.stroke(); }
    g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle";
    g.font = FONT(px); g.fillText(text, w / 2, sub ? h * 0.42 : h / 2 + 6, w - 60);
    if (sub) { g.font = FONT(subPx, 600); g.globalAlpha = 0.8; g.fillText(sub, w / 2, h * 0.76, w - 60); }
  });
}
export function sprite(tex, w, h, parent, o = {}) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: o.depthTest ?? true }));
  s.scale.set(w, h ?? w, 1); s.userData.base = [w, h ?? w]; if (o.order) s.renderOrder = o.order; if (parent) parent.add(s); return s;
}
export function setScale(s, k) { const [w, h] = s.userData.base; s.scale.set(w * k, h * k, 1); }
// flat plane with a texture, facing +z (rotate as needed)
export function card(tex, w, h, parent, o = {}) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide, ...o }));
  if (parent) parent.add(m); return m;
}

// window grid texture for towers (white squares on black -> emissive map)
export const WINDOWS = canvasTex(128, 256, (g) => {
  g.fillStyle = "#000"; g.fillRect(0, 0, 128, 256); g.fillStyle = "#fff";
  for (let r = 0; r < 4; r++) for (let c = 0; c < 2; c++) if ((r * 7 + c * 3) % 5 !== 0) g.fillRect(18 + c * 60, 22 + r * 60, 32, 26);
});
WINDOWS.wrapS = WINDOWS.wrapT = THREE.RepeatWrapping;

export function tower(parent, x, z, w, d, h, color = "#22365e", lit = C.warm) {
  const g = group(parent, x, 0, z);
  const em = WINDOWS.clone(); em.needsUpdate = true; em.repeat.set(Math.max(1, Math.round(w / 2.5)), Math.max(1, Math.round(h / 4)));
  const mat = std(color, { emissive: new THREE.Color(lit), emissiveMap: em, emissiveIntensity: 0.7 });
  box(w, h, d, mat, g, 0, h / 2, 0);
  box(w + 0.25, 0.25, d + 0.25, std("#2d4675"), g, 0, h + 0.12, 0);
  return { g, mat, h };
}

// generic tiny person; suit=true gives dark jacket + white shirt
const SHIRTS = ["#0066DE", "#FF8A00", "#22C55E", "#E23B3B", "#8B5CF6", "#F5F7FA", "#0EA5E9", "#F59E0B", "#334155"];
const SKIN = ["#F1C9A5", "#D9A27A", "#B57A52", "#8D5A3B"];
export function person(seed, o = {}) {
  const r = rng(seed * 97 + 13), g = new THREE.Group();
  const shirt = std(o.shirt || (o.suit ? "#1d2a44" : SHIRTS[Math.floor(r() * SHIRTS.length)]));
  const skin = std(SKIN[Math.floor(r() * SKIN.length)]);
  const legs = std(o.suit ? "#141c2e" : r() > 0.5 ? "#1F2937" : "#475569");
  mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.75, 8), legs, g, 0, 0.38, 0);
  const body = mesh(new THREE.CapsuleGeometry(0.27, 0.45, 4, 10), shirt, g, 0, 1.08, 0);
  if (o.suit) mesh(new THREE.BoxGeometry(0.16, 0.4, 0.05), std("#e8edf5"), g, 0, 1.18, 0.25, false);
  const arms = [-1, 1].map((s) => {
    const pv = group(g, 0.33 * s, 1.36, 0); const a = mesh(new THREE.CapsuleGeometry(0.08, 0.42, 3, 6), shirt, pv, 0, -0.27, 0); a.castShadow = true; return pv;
  });
  const head = group(g, 0, 1.72, 0);
  mesh(new THREE.SphereGeometry(0.24, 14, 10), skin, head);
  mesh(new THREE.SphereGeometry(0.25, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.45), std(o.hair || (r() > 0.3 ? "#1b1410" : "#8a8f99")), head, 0, 0.03, 0);
  if (o.phone) { const ph = box(0.12, 0.22, 0.04, glow("#00C2FF", 0.8), g, 0, 1.25, 0.33); ph.rotation.x = -0.6; }
  return { obj: g, head, body, arms,
    raise(k) { arms.forEach((a, i) => (a.rotation.z = (i ? 1 : -1) * -2.6 * k)); },
    sit(k) { g.position.y = -0.35 * k; } };
}

// big bezier arc between two points (for maps / beams); returns {mesh, set(k)} with draw progress
export function arc(parent, a, b, height, color, radius = 0.25, seg = 80) {
  const mid = a.clone().add(b).multiplyScalar(0.5); mid.y += height;
  const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
  const geo = new THREE.TubeGeometry(curve, seg, radius, 6, false);
  const m = mesh(geo, glow(color, 1.6), parent, 0, 0, 0, false);
  const head = mesh(new THREE.SphereGeometry(radius * 2.4, 12, 8), glow(color, 2.2), parent, 0, 0, 0, false);
  const total = geo.index.count;
  return { mesh: m, head, curve, set(k) {
    k = clamp01(k); geo.setDrawRange(0, Math.floor(total * k / 6) * 6); m.visible = k > 0.001;
    head.visible = k > 0.001 && k < 0.999; head.position.copy(curve.getPoint(k));
  } };
}
// translucent red laser fence (ring of vertical planes) around (x,z) with radius
export function fence(parent, r, h, color = C.red, sides = 24) {
  const g = group(parent);
  const geo = new THREE.CylinderGeometry(r, r, h, sides, 1, true);
  const tex = canvasTex(64, 256, (c) => { const gr = c.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "rgba(255,77,94,0)"); gr.addColorStop(1, "rgba(255,77,94,1)"); c.fillStyle = gr; c.fillRect(0, 0, 64, 256); c.fillStyle = "rgba(255,255,255,0.7)"; for (let y = 20; y < 256; y += 40) c.fillRect(0, y, 64, 3); });
  const m = mesh(geo, new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide, depthWrite: false, color }), g, 0, h / 2, 0, false);
  const ring = mesh(new THREE.TorusGeometry(r, 0.12, 6, sides * 2), basic(color), g, 0, 0.05, 0, false); ring.rotation.x = Math.PI / 2;
  return { g, set(k) { g.visible = k > 0.01; m.scale.set(1, Math.max(0.001, k), 1); m.position.y = (h * k) / 2; } };
}
// pulsing ground ring (pin / highlight)
export function pinRing(parent, r, color) {
  const m = mesh(new THREE.RingGeometry(r * 0.8, r, 40), basic(color, { transparent: true, side: THREE.DoubleSide, depthWrite: false }), parent, 0, 0.06, 0, false);
  m.rotation.x = -Math.PI / 2; return m;
}
export const STAMP = (text, color = C.red) => canvasTex(1024, 360, (g) => {
  g.translate(512, 180); g.rotate(-0.08); g.strokeStyle = color; g.lineWidth = 22; rr(g, -470, -140, 940, 280, 40); g.stroke();
  g.fillStyle = color; g.font = FONT(150); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, 0, 8, 860);
});
