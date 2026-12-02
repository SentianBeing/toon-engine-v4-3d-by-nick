// Photo-real garment materials (2026-11-27): PBR jackets + sunglasses that sit inside the toon look.
// MeshPhysicalMaterial + procedural normal maps (leather pebble, denim twill, wool/flannel weave, nylon crinkle),
// clearcoat / sheen, and a room environment for reflections (studio.add() attaches it to any material flagged userData.real).
import * as THREE from 'three';
import { resetSeed, rand } from '../toon.js';

const cache = {};
// height field drawn on a canvas -> tangent-space normal map
function normalTex(key, size, drawHeight, strength = 2, repeat = 1) {
  if (cache[key]) return cache[key];
  const c = document.createElement('canvas'); c.width = c.height = size; const ctx = c.getContext('2d');
  ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, size, size); drawHeight(ctx, size);
  const src = ctx.getImageData(0, 0, size, size).data, out = ctx.createImageData(size, size), H = (x, y) => src[(((y + size) % size) * size + ((x + size) % size)) * 4] / 255;
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const dx = (H(x + 1, y) - H(x - 1, y)) * strength, dy = (H(x, y + 1) - H(x, y - 1)) * strength, l = Math.hypot(dx, dy, 1), i = (y * size + x) * 4;
    out.data[i] = (-dx / l * 0.5 + 0.5) * 255; out.data[i + 1] = (dy / l * 0.5 + 0.5) * 255; out.data[i + 2] = (1 / l * 0.5 + 0.5) * 255; out.data[i + 3] = 255;
  }
  ctx.putImageData(out, 0, 0);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat, repeat); t.colorSpace = THREE.NoColorSpace;
  return (cache[key] = t);
}
const blob = (ctx, x, y, r, v) => { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${v},${v},${v},0.9)`); g.addColorStop(1, `rgba(${v},${v},${v},0)`); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); };
export const NORMALS = {
  leather: () => normalTex('leather', 512, (ctx, S) => { resetSeed(5); for (let i = 0; i < 5200; i++) blob(ctx, rand() * S, rand() * S, 3 + rand() * 6, 150 + rand() * 80);
    ctx.strokeStyle = 'rgba(60,60,60,0.5)'; ctx.lineWidth = 1.5; for (let i = 0; i < 70; i++) { const x = rand() * S, y = rand() * S; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 20 - rand() * 40, y + 10, x + 40 - rand() * 80, y + 6 - rand() * 12); ctx.stroke(); } }, 2.2, 3),
  denim: () => normalTex('denim', 256, (ctx, S) => { ctx.strokeStyle = 'rgba(210,210,210,0.9)'; ctx.lineWidth = 2; for (let k = -S; k < S * 2; k += 6) { ctx.beginPath(); ctx.moveTo(k, S); ctx.lineTo(k + S, 0); ctx.stroke(); } resetSeed(6); for (let i = 0; i < 900; i++) blob(ctx, rand() * S, rand() * S, 2 + rand() * 3, rand() < 0.5 ? 90 : 170); }, 2.6, 6),
  wool: () => normalTex('wool', 256, (ctx, S) => { resetSeed(7); ctx.strokeStyle = 'rgba(200,200,200,0.7)'; ctx.lineWidth = 2; for (let k = 0; k < S; k += 4) { ctx.beginPath(); ctx.moveTo(0, k); ctx.lineTo(S, k); ctx.stroke(); } ctx.strokeStyle = 'rgba(80,80,80,0.45)'; for (let k = 0; k < S; k += 4) { ctx.beginPath(); ctx.moveTo(k, 0); ctx.lineTo(k, S); ctx.stroke(); } for (let i = 0; i < 1500; i++) blob(ctx, rand() * S, rand() * S, 2 + rand() * 4, 100 + rand() * 120); }, 1.8, 7),
  knit: () => normalTex('knit', 256, (ctx, S) => { for (let x = 0; x < S; x += 16) for (let y = 0; y < S; y += 12) { blob(ctx, x + 4, y + 6, 7, 210); blob(ctx, x + 12, y + 6, 7, 210); } }, 3, 6),
  nylon: () => normalTex('nylon', 256, (ctx, S) => { resetSeed(8); for (let i = 0; i < 300; i++) { const x = rand() * S, y = rand() * S; ctx.strokeStyle = `rgba(${rand() < 0.5 ? 70 : 190},128,128,0.35)`; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 30 - rand() * 60, y + 8 - rand() * 16); ctx.stroke(); } }, 1.2, 3),
};
const FINISH = {   // physical parameters per material
  leather: { roughness: 0.42, clearcoat: 0.45, clearcoatRoughness: 0.28, normalScale: 0.7, sheen: 0, envMapIntensity: 0.38 },
  denim:   { roughness: 0.9, sheen: 0.5, sheenRoughness: 0.75, sheenColor: '#9fb6d8', normalScale: 0.7, envMapIntensity: 0.3 },
  wool:    { roughness: 0.93, sheen: 0.9, sheenRoughness: 0.5, sheenColor: '#ffffff', normalScale: 0.6, envMapIntensity: 0.28 },
  knit:    { roughness: 0.95, sheen: 1.0, sheenRoughness: 0.45, sheenColor: '#ffffff', normalScale: 0.8, envMapIntensity: 0.28 },
  gloss:   { roughness: 0.24, clearcoat: 0.85, clearcoatRoughness: 0.12, normalScale: 0.45, sheen: 0, envMapIntensity: 0.55 },   // shiny nylon shell (Theo)
  nylon:   { roughness: 0.32, clearcoat: 0.25, clearcoatRoughness: 0.4, normalScale: 0.4, sheen: 0, envMapIntensity: 0.5 },
};
// a garment material: painted colour map + procedural surface. kind: leather | denim | wool | knit | nylon
export function realMat(kind, { map = null, color = '#ffffff', alphaTest = 0, side = THREE.FrontSide, normal = null, ...over } = {}) {
  over.normal = normal;
  const f = { ...FINISH[kind], ...over };
  const m = new THREE.MeshPhysicalMaterial({ color, map, alphaTest, side, roughness: f.roughness, metalness: f.metalness || 0,
    clearcoat: f.clearcoat || 0, clearcoatRoughness: f.clearcoatRoughness ?? 0.3, sheen: f.sheen || 0, sheenRoughness: f.sheenRoughness ?? 0.6, sheenColor: new THREE.Color(f.sheenColor || '#ffffff'),
    normalMap: over.normal || NORMALS[kind === 'gloss' ? 'nylon' : kind](), normalScale: new THREE.Vector2(f.normalScale, f.normalScale), envMapIntensity: f.envMapIntensity });
  if (map) map.colorSpace = THREE.SRGBColorSpace;
  m.userData.real = true; return m;
}
export const metalMat = (color = '#c9ccd2', rough = 0.22) => { const m = new THREE.MeshPhysicalMaterial({ color, metalness: 1, roughness: rough, envMapIntensity: 1.0 }); m.userData.real = true; return m; };

// room environment for reflections (one per renderer)
let ENV = null;
export async function realEnv(renderer) {
  if (ENV) return ENV;
  const { RoomEnvironment } = await import('three/addons/environments/RoomEnvironment.js');
  const pm = new THREE.PMREMGenerator(renderer); ENV = pm.fromScene(new RoomEnvironment(), 0.03).texture; pm.dispose(); return ENV;
}
export function attachEnv(root, env) { root.traverse((o) => { const ms = Array.isArray(o.material) ? o.material : [o.material]; for (const m of ms) if (m?.userData?.real) { m.envMap = env; m.needsUpdate = true; } }); }

// ------------------------------------------------------------------ sunglasses
// Wayfarer-style: glossy black acetate frame, dark lenses that mirror the room, metal hinge studs.
export function sunglasses(head, R, st, { frame = '#0d0d10', lens = '#0b0e16', tint = null } = {}) {
  const g = new THREE.Group(); g.name = 'sunglasses';
  const frameM = new THREE.MeshPhysicalMaterial({ color: frame, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 0.7, side: THREE.DoubleSide }); frameM.userData.real = true;
  const lensM = new THREE.MeshPhysicalMaterial({ color: lens, roughness: 0.04, metalness: 0.35, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 1.3, iridescence: tint ? 0.6 : 0, sheen: 0, side: THREE.DoubleSide }); lensM.userData.real = true;
  const w = R * 0.42, h = R * 0.3, ey = st.eyeY * R + R * 0.03, ex = Math.max(st.eyeX * R * 1.05, w * 0.62);
  const lensShape = (sx, sy, inset = 0) => { const s = new THREE.Shape(), W = w * sx - inset * 2, Hh = h * sy - inset * 2, r = Hh * 0.35;
    s.moveTo(-W / 2 + r, Hh / 2); s.lineTo(W / 2 - r * 0.4, Hh / 2); s.quadraticCurveTo(W / 2, Hh / 2, W / 2, Hh / 2 - r * 0.4); s.lineTo(W / 2 * 0.86, -Hh / 2 + r); s.quadraticCurveTo(W / 2 * 0.8, -Hh / 2, W / 2 * 0.8 - r, -Hh / 2);
    s.lineTo(-W / 2 + r, -Hh / 2); s.quadraticCurveTo(-W / 2, -Hh / 2, -W / 2, -Hh / 2 + r); s.lineTo(-W / 2, Hh / 2 - r); s.quadraticCurveTo(-W / 2, Hh / 2, -W / 2 + r, Hh / 2); return s; };
  const surfZ = (x, y, out = 0.035) => Math.sqrt(Math.max(0, (R * 1.02) ** 2 - x * x - y * y)) + out;
  for (const s of [-1, 1]) {
    const x = ex * s, z = surfZ(x, ey), ry = s * Math.asin(Math.min(0.9, x / R)) * 0.8;
    const pod = new THREE.Group(); pod.position.set(x, ey, z); pod.rotation.y = ry; pod.scale.x = s; g.add(pod);
    const ring = lensShape(1.12, 1.18); ring.holes.push(lensShape(1.12, 1.18, R * 0.035));
    const fr = new THREE.Mesh(new THREE.ExtrudeGeometry(ring, { depth: 0.022, bevelEnabled: true, bevelThickness: 0.007, bevelSize: 0.005, bevelSegments: 3, curveSegments: 18 }), frameM); fr.position.z = -0.012; pod.add(fr);
    const lg = new THREE.ExtrudeGeometry(lensShape(1.05, 1.1), { depth: 0.006, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.003, bevelSegments: 2, curveSegments: 18 });
    const p = lg.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) - (p.getX(i) ** 2) * 1.6); lg.computeVertexNormals();
    pod.add(new THREE.Mesh(lg, lensM));
    const stud = new THREE.Mesh(new THREE.SphereGeometry(0.008, 10, 8), metalMat('#d8dbe2', 0.15)); stud.position.set(w * 0.5, h * 0.36, 0.018); pod.add(stud);
    // temple arm: a tube hugging the head from the hinge round to the ear
    const yA = ey + h * 0.3, rr = Math.sqrt(Math.max(0.01, (R * 1.04) ** 2 - yA * yA)), a0 = Math.atan2(Math.abs(x) + w * 0.56, z - 0.02), pts = [];
    pts.push(new THREE.Vector3(s * (Math.abs(x) + w * 0.56), yA, z - 0.015));
    for (let k = 0; k <= 8; k++) { const a = Math.max(a0, 0.6) + k / 8 * (1.75 - Math.max(a0, 0.6)); pts.push(new THREE.Vector3(s * Math.sin(a) * rr, yA - k * 0.004, Math.cos(a) * rr)); }
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.011, 8), frameM));
  }
  // keyhole bridge between the inner rims
  const xi = ex - w * 0.56, bz = surfZ(0, ey) + 0.01, bc = new THREE.CatmullRomCurve3([new THREE.Vector3(-xi, ey + h * 0.2, bz - 0.01), new THREE.Vector3(0, ey + h * 0.34, bz + 0.005), new THREE.Vector3(xi, ey + h * 0.2, bz - 0.01)]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(bc, 12, 0.012, 8), frameM));
  head.add(g); return g;
}
