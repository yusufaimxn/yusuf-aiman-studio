// LF01 map set: extruded low-poly world (Natural Earth 1:50m via world-atlas), Pacific-centred.
import { THREE, C, clamp01, ease, lerp, span, pop, V, std, glow, basic, mesh, box, cyl, group, canvasTex, labelTex, sprite, setScale, arc, fence, pinRing } from "./lib.js";
import { WORLD } from "./worlddata.js";

export const PLACES = {
  taiwan: [121, 23.7], santaclara: [-121.95, 37.37], dc: [-77, 38.9], beijing: [116.4, 39.9], shanghai: [121.47, 31.23],
  singapore: [103.82, 1.35], kl: [101.69, 3.14], johor: [103.75, 1.6], china: [104, 34], us: [-98, 39], malaysia: [102, 4],
  sea: [108, 5], pacific: [-178, 25], usa_w: [-120, 38],
};
const lonFix = (lon) => (lon < -25 ? lon + 360 : lon);
export const P2 = (name) => { const [lo, la] = PLACES[name]; return V(lonFix(lo), 0, -la); };

export function buildMap(scene, at) {
  const root = group(scene, at.x, at.y, at.z);
  const sea = mesh(new THREE.PlaneGeometry(520, 260), std("#081631"), root, 180, -0.05, -20); sea.rotation.x = -Math.PI / 2; sea.castShadow = false;
  // lat/lon grid
  const gridMat = basic("#12305f");
  for (let lo = 0; lo <= 360; lo += 15) { const l = box(0.08, 0.02, 200, gridMat, root, lo, 0.0, -10); l.castShadow = false; }
  for (let la = -60; la <= 75; la += 15) { const l = box(380, 0.02, 0.08, gridMat, root, 180, 0.0, -la); l.castShadow = false; }
  const countries = {};
  const side = std("#0e2347");
  WORLD.forEach((c) => {
    const top = std("#2f5f9e", { emissive: new THREE.Color("#1a3a6a"), emissiveIntensity: 0.25 });
    const shapes = c.p.map((ring) => {
      const mean = ring.reduce((s, p) => s + p[0], 0) / ring.length, shift = mean < -25 ? 360 : 0;
      return new THREE.Shape(ring.map(([x, y]) => new THREE.Vector2(x + shift, y)));
    });
    const geo = new THREE.ExtrudeGeometry(shapes, { depth: 0.9, bevelEnabled: false });
    geo.rotateX(-Math.PI / 2);
    const m = mesh(geo, [top, side], root, 0, 0, 0); m.castShadow = false; m.receiveShadow = true;
    countries[c.n] = { m, top };
  });
  // dynamic props (re-used per scene)
  const pins = [], arcs = [], labels = [];
  const mkPin = () => { const g = group(root); const s = cyl(0.12, 0.12, 3, 8, glow(C.light, 0.6), g, 0, 2.4, 0); const head = mesh(new THREE.SphereGeometry(0.75, 16, 12), glow(C.neon, 1.4), g, 0, 4.2, 0); const ring = pinRing(g, 2.4, C.neon); return { g, head, ring, s }; };
  for (let i = 0; i < 6; i++) pins.push(mkPin());
  const lab = () => { const s = sprite(labelTex("X"), 14, 3.5, root, { order: 4 }); s.visible = false; return s; };
  for (let i = 0; i < 6; i++) labels.push(lab());
  const labCache = {};
  const fences = [0, 1].map(() => fence(root, 10, 6));
  const wall = group(root, 180, 0, -25);
  const wm = mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: C.red, transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false }), wall, 0, 0, 0, false);
  wm.rotation.y = Math.PI / 2;
  const pawn = group(root); const pts = [[0, 0], [1.6, 0], [1.6, 0.4], [1.0, 0.7], [0.7, 1.8], [0.5, 2.6], [0.9, 2.9], [0.9, 3.1], [0.4, 3.3], [0.8, 3.9], [0.6, 4.6], [0, 4.8]].map(([x, y]) => new THREE.Vector2(x, y));
  mesh(new THREE.LatheGeometry(pts, 18), glow(C.green, 0.6), pawn); pawn.scale.setScalar(2.2);
  const mag = group(root); mesh(new THREE.TorusGeometry(5, 0.6, 10, 40), std("#cfd8e6", { metalness: 0.5 }), mag, 0, 0, 0); box(1, 1, 7, std("#3b2a1e"), mag, 5.5, 0, 5.5).rotation.y = Math.PI / 4;
  const lens = mesh(new THREE.CircleGeometry(4.6, 40), new THREE.MeshBasicMaterial({ color: "#bfe8ff", transparent: true, opacity: 0.18, depthWrite: false }), mag, 0, 0, 0, false);
  mag.rotation.x = -Math.PI / 2;
  const stacks = [0, 1, 2, 3].map((i) => { const g = group(root); for (let j = 0; j < 12; j++) box(4, 0.5, 2.2, std(j % 2 ? "#2f9e4f" : "#38b35a"), g, 0, 0.25 + j * 0.52, 0); return g; });
  const dc = []; for (let i = 0; i < 9; i++) { const g = group(root); box(1.6, 1.1, 1.2, std("#d9e1ec"), g, 0, 0.55, 0); box(1.7, 0.15, 1.3, glow(C.neon, 1), g, 0, 1.15, 0); g.visible = false; dc.push(g); }

  const views = {
    world: { p: [175, 0, -20], h: 150, dir: [0.15, 1, 0.55] }, pacific: { p: [178, 0, -30], h: 95, dir: [0.15, 1, 0.6] },
    asia: { p: [118, 0, -22], h: 70, dir: [0.2, 1, 0.65] }, sea: { p: [106, 0, -4], h: 28, dir: [0.25, 1, 0.7] },
    malaysia: { p: [103, 0, -3], h: 16, dir: [0.3, 1, 0.75] }, johor: { p: [103.6, 0, -1.8], h: 6, dir: [0.35, 1, 0.8] },
    us: { p: [262, 0, -38], h: 45, dir: [0.2, 1, 0.7] }, uschina: { p: [180, 0, -32], h: 120, dir: [0.15, 1, 0.65] },
    taiwanus: { p: [180, 0, -32], h: 110, dir: [0.15, 1, 0.6] }, china: { p: [110, 0, -33], h: 45, dir: [0.2, 1, 0.7] },
    taiwan: { p: [121, 0, -24], h: 14, dir: [0.3, 1, 0.75] }, dc: { p: [283, 0, -39], h: 14, dir: [0.3, 1, 0.7] },
    chinasea: { p: [112, 0, -18], h: 55, dir: [0.2, 1, 0.65] },
  };
  const placeV = (n) => (typeof n === "string" ? P2(n) : V(n[0], 0, n[1]));

  function update(t, sc) {
    const a = sc.a || {}, t0 = sc.s0, rel = (x) => t0 + x, Hs = (sc.camH || 60) / 60;
    // highlights
    Object.values(countries).forEach((c) => { c.top.color.set("#2f5f9e"); c.top.emissive.set("#1a3a6a"); c.top.emissiveIntensity = 0.25; c.m.position.y = 0; });
    Object.entries(a.hi || {}).forEach(([n, spec]) => {
      const c = countries[n]; if (!c) return; const [col, at0 = 0.2] = Array.isArray(spec) ? spec : [spec, 0.2];
      const u = span(t, rel(at0), rel(at0 + 0.6));
      c.top.color.set("#2f5f9e").lerp(new THREE.Color(col), u); c.top.emissive.set(col); c.top.emissiveIntensity = 0.25 + 0.3 * u; c.m.position.y = 0.6 * u;
    });
    // pins with labels
    pins.forEach((p) => (p.g.visible = false)); labels.forEach((l) => (l.visible = false));
    (a.pins || []).forEach(([pl, at0 = 0.3, col = C.neon, text, sz = 1], i) => {
      const p = pins[i]; if (!p) return; const v = placeV(pl); p.g.position.copy(v).add(V(0, 0.9, 0)); p.g.visible = t >= rel(at0);
      const k = pop(t, rel(at0), 0.4); p.g.scale.setScalar(k * sz * Hs); p.head.material.color.set(col); p.head.material.emissive.set(col);
      p.ring.material.color.set(col); const rp = ((t - rel(at0)) * 0.8) % 1; p.ring.scale.setScalar(0.4 + rp); p.ring.material.opacity = 1 - rp;
      if (text) {
        const l = labels[i]; const key = text + col; if (!labCache[key]) labCache[key] = labelTex(text, { border: col, px: 110 });
        l.material.map = labCache[key]; l.visible = t >= rel(at0 + 0.15); l.position.copy(v).add(V(0, 9 * sz * Hs, 0)); l.userData.base = [13 * sz * Hs, 3.25 * sz * Hs]; setScale(l, pop(t, rel(at0 + 0.15), 0.4));
      }
    });
    // arcs: [from, to, color, at, dur, height]
    while (arcs.length < (a.arcs || []).length) arcs.push(null);
    (a.arcs || []).forEach(([f, to, col = C.neon, at0 = 0.4, dur = 1.8, ht = 25], i) => {
      const key = `${f}|${to}|${col}|${ht}`;
      if (!arcs[i] || arcs[i].key !== key) { if (arcs[i]) { root.remove(arcs[i].o.mesh); root.remove(arcs[i].o.head); } arcs[i] = { key, o: arc(root, placeV(f).add(V(0, 1, 0)), placeV(to).add(V(0, 1, 0)), ht, col, (sc.a.arcR || 0.45) * Math.max(0.4, Hs)) }; }
      arcs[i].o.set(span(t, rel(at0), rel(at0 + dur)));
    });
    for (let i = (a.arcs || []).length; i < arcs.length; i++) if (arcs[i]) arcs[i].o.set(0);
    // laser fences around places: [place, r, at]
    fences.forEach((f) => f.set(0));
    (a.fence || []).forEach(([pl, r = 10, at0 = 0.4], i) => { const f = fences[i]; f.g.position.copy(placeV(pl)); f.g.scale.set(r / 10, 1, r / 10); f.set(span(t, rel(at0), rel(at0 + 0.8))); });
    // wall between US and China in the Pacific
    const wk = a.wall !== undefined ? span(t, rel(a.wall), rel(a.wall + 0.9)) : 0; wall.visible = wk > 0.01; wm.scale.set(110, Math.max(0.01, 14 * wk), 1); wm.position.y = 7 * wk;
    // pawn
    pawn.visible = !!a.pawn; if (a.pawn) { const [pl, at0 = 0.5] = a.pawn; pawn.position.copy(placeV(pl)).add(V(0, 0.9 + 12 * Hs * (1 - span(t, rel(at0), rel(at0 + 0.6))), 0)); pawn.scale.setScalar(2.2 * Hs * 1.4); }
    mag.visible = !!a.mag; if (a.mag) { const v = placeV(a.mag[0]); const u = ease((t - rel(0.3)) / 2.5); mag.position.copy(v).add(V(lerp(-18, 0, u), 6, lerp(10, 0, u))); }
    stacks.forEach((s, i) => { const sp = (a.stacks || [])[i]; s.visible = !!sp; if (sp) { s.position.copy(placeV(sp[0])).add(V(0, 0.9, 0)); s.scale.set(sp[1] || 1, (sp[1] || 1) * span(t, rel(0.3 + i * 0.2), rel(1 + i * 0.2)) + 0.001, sp[1] || 1); } });
    dc.forEach((d, i) => { const on = a.dc && i < a.dc.length; d.visible = !!on; if (on) { const [pl, at0 = 0.4] = a.dc[i]; d.position.copy(placeV(pl)).add(V(0, 0.9, 0)); d.scale.setScalar(pop(t, rel(at0), 0.4) * (a.dcScale || 1)); } });
    return { bg: "#061226", night: 0.15, mapLight: true };
  }
  return { root, views, update };
}
