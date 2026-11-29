// Low-poly cast for Yusuf Aiman long-form videos (Three.js r170).
// Real people are built as recognisable low-poly look-alikes (hair, clothes, silhouette),
// in the same flat-shaded style as the isometric worlds. No textures, no photos.
// Every character is a jointed rig: root > hips > spine > (neck > head) + shoulders > elbows; hips > legs.
import * as THREE from "../lib/vendor/three.module.js";

const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, metalness: 0, flatShading: true, ...o });
const shade = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };
const mesh = (geo, m, parent, x = 0, y = 0, z = 0) => { const o = shade(new THREE.Mesh(geo, m)); o.position.set(x, y, z); if (parent) parent.add(o); return o; };
const joint = (parent, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };

// tapered low-poly limb hanging down from its joint
function limb(parent, len, rTop, rBot, m, seg = 7) {
  const geo = new THREE.CylinderGeometry(rTop, rBot, len, seg);
  geo.translate(0, -len / 2, 0);
  return mesh(geo, m, parent);
}

// ---------------------------------------------------------------- face
function face(head, o) {
  const white = mat("#ffffff", { roughness: 0.4 }), dark = mat(o.eye || "#1b1410", { roughness: 0.3 });
  const brow = mat(o.brow || o.hairColor);
  const eyes = [], brows = [];
  for (const s of [-1, 1]) {
    const e = mesh(new THREE.SphereGeometry(0.05, 10, 8), white, head, s * 0.105, 0.03, 0.285);
    e.scale.set(1, 1.1, 0.5);
    const p = mesh(new THREE.SphereGeometry(0.034, 8, 6), dark, head, s * 0.105, 0.028, 0.305);
    p.scale.set(1, 1.1, 0.6);
    const b = mesh(new THREE.BoxGeometry(0.13, 0.026, 0.03), brow, head, s * 0.11, 0.135, 0.285);
    b.rotation.z = s * -0.08;
    eyes.push(e, p); brows.push(b);
  }
  const nose = mesh(new THREE.ConeGeometry(0.04, 0.09, 5), mat(o.skin), head, 0, -0.02, 0.32);
  nose.rotation.x = Math.PI / 2;
  const mouth = mesh(new THREE.BoxGeometry(0.13, 0.024, 0.03), mat("#6b2a22"), head, 0, -0.13, 0.285);
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.013, 4, 10, Math.PI), mat("#6b2a22"));
  smile.scale.set(1, 0.45, 1);
  smile.position.set(0, -0.12, 0.29); smile.rotation.z = Math.PI; shade(smile); head.add(smile);
  for (const s of [-1, 1]) { const ear = mesh(new THREE.SphereGeometry(0.06, 7, 6), mat(o.skin), head, s * 0.29, 0, 0); ear.scale.set(0.5, 1, 0.8); }
  return {
    set(expr) {
      smile.visible = expr === "smile";
      mouth.visible = expr !== "smile";
      mouth.scale.set(1, expr === "shock" ? 4 : 1, 1);
      mouth.position.y = expr === "shock" ? -0.15 : -0.13;
      brows.forEach((b, i) => {
        const s = i === 0 ? -1 : 1;
        b.position.y = expr === "shock" ? 0.17 : expr === "worry" ? 0.15 : 0.135;
        b.rotation.z = expr === "worry" ? s * 0.25 : expr === "angry" ? s * -0.3 : s * -0.08;
      });
    },
  };
}

// ---------------------------------------------------------------- hair styles
const HAIR = {
  // silver, combed straight back, short at sides (Jensen)
  sweptBack(head, m) {
    const top = mesh(new THREE.SphereGeometry(0.34, 14, 9, 0, Math.PI * 2, 0, Math.PI * 0.4), m, head, 0, 0.07, -0.05);
    top.scale.set(1, 1.05, 1.08);
    const back = mesh(new THREE.SphereGeometry(0.33, 12, 8), m, head, 0, 0.03, -0.1); back.scale.set(0.99, 0.94, 0.8);
    for (const s of [-1, 1]) { const side = mesh(new THREE.SphereGeometry(0.16, 8, 6), m, head, s * 0.26, 0.08, -0.05); side.scale.set(0.45, 0.9, 1.3); }
  },
  // shoulder-length bob with side part (Kress)
  bob(head, m) {
    const top = mesh(new THREE.SphereGeometry(0.35, 12, 9, 0, Math.PI * 2, 0, Math.PI * 0.5), m, head, 0, 0.03, -0.02);
    top.scale.set(1.04, 1, 1.08);
    const shell = mesh(new THREE.CylinderGeometry(0.36, 0.4, 0.5, 12, 1, true, Math.PI * 0.3, Math.PI * 1.4), m, head, 0, -0.2, -0.02);
    shell.material = m.clone(); shell.material.side = THREE.DoubleSide;
    const fringe = mesh(new THREE.SphereGeometry(0.2, 10, 6), m, head, 0.07, 0.2, 0.17); fringe.scale.set(1.5, 0.55, 0.9); fringe.rotation.z = -0.3;
  },
  // voluminous front swoop, swept back and to the side (Trump)
  swoop(head, m) {
    const top = mesh(new THREE.SphereGeometry(0.345, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.45), m, head, 0, 0.07, -0.02);
    top.scale.set(1.05, 1.05, 1.12);
    const front = mesh(new THREE.SphereGeometry(0.2, 10, 7), m, head, -0.04, 0.27, 0.18); front.scale.set(1.7, 0.7, 0.9); front.rotation.z = 0.15;
    const back = mesh(new THREE.SphereGeometry(0.32, 10, 7), m, head, 0, 0.02, -0.12); back.scale.set(1.08, 0.9, 0.85);
    for (const s of [-1, 1]) mesh(new THREE.BoxGeometry(0.06, 0.18, 0.26), m, head, s * 0.31, 0.04, -0.04);
  },
  shortSide(head, m) {
    const top = mesh(new THREE.SphereGeometry(0.33, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.4), m, head, 0, 0.06, -0.02);
    top.scale.set(1, 0.9, 1.05);
  },
  bald(head, m) {
    const ring = mesh(new THREE.SphereGeometry(0.33, 12, 8, Math.PI * 0.15, Math.PI * 1.7, Math.PI * 0.35, Math.PI * 0.25), m, head, 0, 0, -0.01);
    ring.rotation.y = Math.PI;
  },
};

// ---------------------------------------------------------------- outfits
// Torso = one jacket block + a V-shaped opening (shirt) on its front face + flat lapels lying on the surface.
function vShape(w, h) { // downward V, apex at bottom
  const sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(0, -h); sh.closePath();
  return new THREE.ShapeGeometry(sh);
}
function outfit(rig, o) {
  const { spine } = rig;
  const parts = {};
  const W = o.build === "broad" ? 0.7 : o.build === "slim" ? 0.58 : 0.64, D = 0.4, Hh = 0.8, front = D / 2 + 0.002;
  const kind = o.outfit;
  const jacketM = kind === "leather" ? mat("#16181d", { roughness: 0.25, metalness: 0.15 }) : mat(o.suit || "#1c2a4a");
  const shirtM = kind === "leather" ? mat("#34373e") : mat(o.shirt || "#f5f7fa");
  const jacket = mesh(new THREE.BoxGeometry(W, Hh, D, 2, 2, 2), jacketM, spine, 0, Hh / 2, 0);
  // shoulders rounded
  for (const s of [-1, 1]) { const c = mesh(new THREE.SphereGeometry(0.13, 8, 6), jacketM, spine, s * (W / 2 - 0.05), Hh - 0.04, 0); c.scale.set(1, 0.7, 1.4); }
  const vDepth = kind === "leather" ? 0.42 : kind === "blazer" ? 0.36 : 0.46;
  const v = mesh(vShape(kind === "leather" ? 0.3 : 0.26, vDepth), shirtM, spine, 0, Hh, front);
  if (kind === "suit") {
    const tieM = mat(o.tie || "#c8102e", { roughness: 0.5 });
    mesh(new THREE.BoxGeometry(0.09, 0.07, 0.02), tieM, spine, 0, Hh - 0.05, front + 0.01);
    const tl = o.longTie ? 0.68 : 0.5;
    const tie = mesh(new THREE.BoxGeometry(0.075, tl, 0.015), tieM, spine, 0, Hh - 0.07 - tl / 2, front + 0.012);
    for (const s of [-1, 1]) { const c = mesh(new THREE.BoxGeometry(0.1, 0.06, 0.015), shirtM, spine, s * 0.06, Hh - 0.03, front + 0.015); c.rotation.z = s * -0.55; }
    if (o.flagPin) mesh(new THREE.BoxGeometry(0.04, 0.028, 0.015), mat("#c8102e"), spine, -W * 0.3, Hh - 0.22, front + 0.01);
    // jacket button line
    mesh(new THREE.SphereGeometry(0.018, 6, 4), mat("#0b0f1a"), spine, 0, Hh - vDepth - 0.06, front + 0.01);
  }
  if (kind === "blazer" && o.necklace !== false) {
    const n = mesh(new THREE.TorusGeometry(0.075, 0.01, 4, 12, Math.PI), mat("#d8c38a", { roughness: 0.3, metalness: 0.7 }), spine, 0, Hh - 0.04, front + 0.01);
    n.rotation.z = Math.PI;
  }
  // lapels / moto collar lying flat on the front face
  for (const s of [-1, 1]) {
    const lap = mesh(new THREE.BoxGeometry(0.08, vDepth * 0.95, 0.02), jacketM, spine, s * 0.105, Hh - vDepth * 0.5, front + 0.01);
    lap.rotation.z = s * 0.3;
    lap.material = jacketM.clone(); lap.material.color.offsetHSL(0, 0, 0.05);
  }
  if (kind === "leather") {
    const zipM = mat("#6c717a", { roughness: 0.5, metalness: 0.2 });
    mesh(new THREE.BoxGeometry(0.012, Hh - vDepth - 0.02, 0.01), zipM, spine, 0.09, (Hh - vDepth) / 2, front + 0.006); // asymmetric zip
    for (const s of [-1, 1]) mesh(new THREE.BoxGeometry(0.11, 0.012, 0.01), zipM, spine, s * 0.2, 0.26, front + 0.006);
    mesh(new THREE.BoxGeometry(W * 0.9, 0.06, 0.02), jacketM, spine, 0, 0.04, front + 0.006); // waist band
    for (const s of [-1, 1]) { const col = mesh(new THREE.BoxGeometry(0.16, 0.1, 0.06), jacketM, spine, s * 0.13, Hh + 0.02, 0.1); col.rotation.z = s * -0.35; }
    parts.legs = mat("#1d1f24"); parts.shoes = mat("#0d0d0f", { roughness: 0.4 }); parts.cuff = jacketM;
  } else {
    parts.legs = kind === "blazer" ? mat(o.pants || "#1a1f2b") : jacketM; parts.shoes = mat("#121212", { roughness: 0.35 }); parts.cuff = shirtM;
  }
  parts.sleeve = jacketM;
  return parts;
}

// ---------------------------------------------------------------- the rig
export function character(o) {
  const root = new THREE.Group(); root.name = o.name || "character";
  const skin = mat(o.skin || "#f0c8a4");
  const hairM = mat(o.hairColor || "#2a1d15", { roughness: o.hairRough ?? 0.7 });
  const build = o.build === "broad" ? 1.12 : o.build === "slim" ? 0.94 : 1;

  const hips = joint(root, 0, 1.0, 0);
  const spine = joint(hips, 0, 0.02, 0);
  const neck = joint(spine, 0, 0.82, 0);
  mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.14, 7), skin, neck, 0, 0.05, 0);
  const head = joint(neck, 0, 0.36, 0.02);
  const skull = mesh(new THREE.SphereGeometry(0.32, 12, 10), skin, head);
  skull.scale.set(0.95 * (o.jaw || 1), 1.08, 0.98);

  const shoulders = [];
  const parts = outfit({ spine, shoulders, hips }, o);
  // arms
  const arms = [];
  for (const s of [-1, 1]) {
    const sh = joint(spine, s * (o.build === "broad" ? 0.38 : o.build === "slim" ? 0.32 : 0.35), 0.72, 0);
    limb(sh, 0.4, 0.085, 0.075, parts.sleeve);
    const el = joint(sh, 0, -0.4, 0);
    limb(el, 0.36, 0.075, 0.068, parts.sleeve);
    mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.05, 7), parts.cuff, el, 0, -0.36, 0);
    const hand = mesh(new THREE.SphereGeometry(0.075, 8, 6), skin, el, 0, -0.43, 0.01); hand.scale.set(0.8, 1.1, 0.9);
    sh.rotation.z = s * 0.12;
    arms.push({ sh, el, hand });
  }
  // legs
  const legs = [];
  for (const s of [-1, 1]) {
    const hp = joint(hips, s * 0.13, 0.02, 0);
    limb(hp, 0.5, 0.11, 0.09, parts.legs);
    const kn = joint(hp, 0, -0.5, 0);
    limb(kn, 0.46, 0.09, 0.075, parts.legs);
    const shoe = mesh(new THREE.BoxGeometry(0.15, 0.09, 0.28), parts.shoes, kn, 0, -0.49, 0.05);
    legs.push({ hp, kn, shoe });
  }
  if (o.dress) { // skirt option
    mesh(new THREE.CylinderGeometry(0.27, 0.36, 0.5, 9), parts.legs, hips, 0, -0.2, 0);
  }

  HAIR[o.hair || "shortSide"](head, hairM);
  const f = face(head, { ...o, hairColor: o.hairColor, skin: o.skin || "#f0c8a4" });
  if (o.glasses) {
    const gm = mat("#1a1a1a", { roughness: 0.3, metalness: 0.4 });
    for (const s of [-1, 1]) { const r = mesh(new THREE.TorusGeometry(0.075, 0.012, 4, 14), gm, head, s * 0.11, 0.04, 0.31); }
    mesh(new THREE.BoxGeometry(0.07, 0.012, 0.012), gm, head, 0, 0.05, 0.32);
  }

  const rig = { root, hips, spine, neck, head, arms, legs, face: f };

  // poses: rotations in radians per joint. Pose = pure function, deterministic.
  rig.pose = (name, k = 1) => {
    const P = POSES[name] || POSES.idle;
    const lerp = (a, b) => a + (b - a) * k;
    const [L, R] = arms; // L = screen-right (-x side) arm
    L.sh.rotation.set(lerp(0, P.lsx || 0), 0, lerp(-0.12, P.lsz ?? -0.12));
    R.sh.rotation.set(lerp(0, P.rsx || 0), 0, lerp(0.12, P.rsz ?? 0.12));
    L.el.rotation.set(lerp(0, P.lex || 0), 0, 0);
    R.el.rotation.set(lerp(0, P.rex || 0), 0, 0);
    spine.rotation.set(lerp(0, P.spx || 0), 0, lerp(0, P.spz || 0));
    head.rotation.set(lerp(0, P.hx || 0), lerp(0, P.hy || 0), lerp(0, P.hz || 0));
    f.set(P.face || "neutral");
    return rig;
  };
  rig.pose("idle");
  return rig;
}

export const POSES = {
  idle: { face: "neutral" },
  smile: { face: "smile", lsz: -0.18, rsz: 0.18 },
  present: { face: "smile", rsx: -1.2, rsz: 0.5, rex: -0.5, lsz: -0.15 },     // keynote gesture, right hand out
  wave: { face: "smile", rsx: -0.2, rsz: 2.5, rex: -0.9, lsz: -0.15 },
  shock: { face: "shock", lsx: -0.6, lsz: -0.7, lex: -1.6, rsx: -0.6, rsz: 0.7, rex: -1.6, spx: -0.08, hx: -0.08 },
  worry: { face: "worry", lsx: -0.3, lex: -1.3, rsx: -0.3, rex: -1.3, lsz: -0.05, rsz: 0.05, hx: 0.15 },
  bow: { face: "worry", spx: 0.25, hx: 0.3, lsz: -0.05, rsz: 0.05 },
  point: { face: "angry", rsx: -1.5, rsz: 0.1, rex: -0.1, lsz: -0.15 },
  podium: { face: "neutral", lsx: -0.9, lex: -0.6, rsx: -0.9, rex: -0.6, lsz: -0.2, rsz: 0.2 },
  armsCrossed: { face: "neutral", lsx: -0.5, lsz: 0.7, lex: -1.9, rsx: -0.5, rsz: -0.7, rex: -1.9 },
};

// ---------------------------------------------------------------- the cast
export const CAST = {
  jensen: () => character({ name: "Jensen Huang", outfit: "leather", hair: "sweptBack", hairColor: "#b9bcc2", brow: "#5a5a5c", hairRough: 0.55, skin: "#e9c09a", jaw: 1.05 }),
  kress: () => character({ name: "Colette Kress", outfit: "blazer", hair: "bob", hairColor: "#b98a55", brow: "#6e5236", skin: "#f1cdb0", suit: "#202a3d", shirt: "#eef0f3", build: "slim" }),
  trump: () => character({ name: "Donald Trump", outfit: "suit", hair: "swoop", hairColor: "#e3b867", brow: "#c99c56", skin: "#efb98d", suit: "#1b2a4e", tie: "#c8102e", longTie: true, flagPin: true, build: "broad", jaw: 1.1 }),
  vance: () => character({ name: "JD Vance", outfit: "suit", hair: "shortSide", hairColor: "#3a2a1e", skin: "#f1c9a5", suit: "#2b2f38", tie: "#1f3d7a" }),
  board: (i = 0) => {
    const hairC = ["#9aa0a6", "#2a1d15", "#d9d9d9", "#5b4636", "#7b7f86", "#1b1410", "#c6b9a5"][i % 7];
    const style = ["shortSide", "shortSide", "bald", "shortSide", "bald", "shortSide", "bob"][i % 7];
    const skinC = ["#f1c9a5", "#d9a27a", "#f0c8a4", "#b57a52", "#e9c09a", "#8d5a3b", "#f1cdb0"][i % 7];
    const suit = ["#1f2430", "#2d3340", "#1c2a4a", "#33302c", "#232831", "#1a1f2b", "#2a2f3b"][i % 7];
    const tie = ["#0066DE", "#5b6b7a", "#7a1f2b", "#1f5a3a", "#3a3f4a", "#0b4f8a", "#6b4a8a"][i % 7];
    return style === "bob"
      ? character({ name: "Board " + i, outfit: "blazer", hair: "bob", hairColor: hairC, skin: skinC, suit, build: "slim", necklace: false })
      : character({ name: "Board " + i, outfit: "suit", hair: style, hairColor: hairC, skin: skinC, suit, tie });
  },
  // faceless silhouette for people under unproven allegations (e.g. Alice Huang)
  silhouette: () => {
    const rig = character({ name: "Silhouette", outfit: "blazer", hair: "bob", hairColor: "#05070d", skin: "#05070d", suit: "#05070d", shirt: "#05070d", build: "slim", necklace: false });
    const dark = new THREE.MeshStandardMaterial({ color: "#070a12", roughness: 1, emissive: new THREE.Color("#00110a"), flatShading: true });
    rig.root.traverse((m) => { if (m.isMesh) m.material = dark; });
    // hide facial features: nothing readable on the face
    rig.head.children.forEach((c) => { if (c.isMesh && c.position.z > 0.2) c.visible = false; });
    rig.pose = ((orig) => (n, k) => { orig(n, k); rig.head.children.forEach((c) => { if (c.isMesh && c.position.z > 0.2) c.visible = false; }); return rig; })(rig.pose);
    return rig;
  },
};
