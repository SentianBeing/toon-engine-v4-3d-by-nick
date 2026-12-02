// Garment detail kit (2026-11-27 clothing upgrade, after the reference video):
// 3D ribbed bands (hems, cuffs, roll-necks), hood rolls, drawstrings, quilting, fold-line sleeve textures.
import * as THREE from 'three';
import { toonMat, toonMesh, canvasTex, inkPath, resetSeed, rand } from '../toon.js';
import { inkSleeve } from './ink.js';

export function shade(hex, k) { const c = new THREE.Color(hex); const hsl = {}; c.getHSL(hsl); c.setHSL(hsl.h, hsl.s, THREE.MathUtils.clamp(hsl.l + k * (k > 0 ? 1 - hsl.l : hsl.l), 0, 1)); return '#' + c.getHexString(); }

// vertical-rib knit texture (for bands and knit sleeves)
export function ribMap(base, { ribs = 36, line = null, w = 512, h = 128, k = -0.22, seams = false } = {}) {
  const L = line || shade(base, k);
  return canvasTex(w, h, (ctx, W, H) => {
    resetSeed(17); ctx.fillStyle = base; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < ribs; i++) { const x = (i + 0.5) / ribs * W; ctx.fillStyle = L; ctx.globalAlpha = 0.55; ctx.fillRect(x - 2, 0, 4, H); ctx.globalAlpha = 0.25; ctx.fillStyle = '#ffffff'; ctx.fillRect(x + W / ribs * 0.3, 0, 3, H); }
    ctx.globalAlpha = 1;
    if (seams) { ctx.fillStyle = '#121735'; ctx.fillRect(0, 0, W, H * 0.1); ctx.fillRect(0, H * 0.9, W, H * 0.1); }   // inked seam where the band meets the garment (ref)
  });
}

// ribbed tube band: open cylinder, radius rTop->rBot over height h (top at y=0, going down), with real 3D ridges
export function ribBand(rTop, rBot, h, color, { ribs = 40, amp = 0.012, zScale = 1, outlineScale = 1, line = null } = {}) {
  const g = new THREE.CylinderGeometry(rTop, rBot, h, ribs * 4, 2, true);
  g.translate(0, -h / 2, 0);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), a = Math.atan2(x, z), k = 1 + amp * Math.cos(a * ribs); p.setX(i, x * k); p.setZ(i, z * k * zScale); }
  g.computeVertexNormals();
  return toonMesh(g, toonMat('#ffffff', { map: ribMap(color, { ribs, line, seams: true }), side: THREE.DoubleSide }), { outlineScale });
}

// ribbed torus (roll-neck / rolled hood edge): ridges run across the tube, repeated around the ring
export function ribRing(R, tube, color, { ribs = 48, amp = 0.12, outlineScale = 1, line = null } = {}) {
  const g = new THREE.TorusGeometry(R, tube, 14, ribs * 4);
  const p = g.attributes.position, c = new THREE.Vector3(), v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); const u = Math.atan2(v.y, v.x); c.set(Math.cos(u) * R, Math.sin(u) * R, 0);
    v.sub(c).multiplyScalar(1 + amp * Math.max(0, Math.cos(u * ribs))).add(c); p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  const L = line || shade(color, -0.2);
  const tex = canvasTex(1024, 64, (ctx, W, H) => { ctx.fillStyle = color; ctx.fillRect(0, 0, W, H); ctx.fillStyle = L; ctx.globalAlpha = 0.5; for (let i = 0; i < ribs; i++) ctx.fillRect((i + 0.5) / ribs * W - 3, 0, 6, H); });
  return toonMesh(g, toonMat('#ffffff', { map: tex }), { outlineScale });
}

// sleeve map with fold creases at the elbow end (CapsuleGeometry: v runs along the limb, 1 = joint end)
export function sleeveMap(base, { folds = 3, at = 'bottom', line = null, knit = false, stars = null, quilt = 0, post = null } = {}) {
  const L = line || shade(base, -0.28);
  return canvasTex(256, 512, (ctx, W, H) => {
    resetSeed(at === 'bottom' ? 23 : 29); ctx.fillStyle = base; ctx.fillRect(0, 0, W, H);
    if (knit) { ctx.globalAlpha = 0.35; ctx.fillStyle = shade(base, -0.2); for (let i = 0; i < 18; i++) ctx.fillRect((i + 0.5) / 18 * W - 2, 0, 4, H); ctx.globalAlpha = 1; }
    if (stars) drawStars(ctx, W, H, stars, 9);
    if (post) post(ctx, W, H);
    if (quilt) { for (let k = 1; k < quilt; k++) inkPath(ctx, [[0, k / quilt * H], [W, k / quilt * H]], { width: 4, color: L }); }
    // creases: short arcs on the front half of the sleeve near the elbow
    if (folds) inkSleeve(ctx, W, H, base, at);
  });
}

export function drawStars(ctx, W, H, color, n = 14, size = 14) {
  ctx.fillStyle = color;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = (i + 0.5 + (j % 2) * 0.5) / n * W, y = (j + 0.5) / n * H, r = size * (W / 1024 + 0.5);
    ctx.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * 0.45 : r; ctx[k ? 'lineTo' : 'moveTo'](x + Math.cos(a) * rr, y + Math.sin(a) * rr); } ctx.closePath(); ctx.fill();
  }
}

// hoodie drawstrings with aglets, hanging from (x0, y0, z0) in the parent's frame
export function drawstrings(parent, { y, z, gap = 0.07, len = 0.28, color = '#f4f4f4', aglet = '#b9c0cc', r = 0.013, tilt = -0.14 } = {}) {
  const out = [];
  for (const sx of [-1, 1]) {
    const g = new THREE.Group();
    // slight S-curve so it reads as cord, not a stick
    const curveP = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(sx * 0.008, -len * 0.4, 0.01), new THREE.Vector3(-sx * 0.006, -len * 0.75, 0.004), new THREE.Vector3(0, -len, 0)]);
    g.add(toonMesh(new THREE.TubeGeometry(curveP, 16, r, 8), toonMat(color), { outlineScale: 1 }));
    const tip = toonMesh(new THREE.CylinderGeometry(r * 1.25, r * 1.25, 0.05, 10).translate(0, -len - 0.022, 0), toonMat(aglet), { outlineScale: 1 });
    g.add(tip);
    const eye = toonMesh(new THREE.TorusGeometry(r * 1.6, r * 0.5, 8, 18), toonMat('#e9ecf2', { soft: true }), { outlineScale: 0.7 });   // metal eyelet the cord comes out of (ref)
    eye.position.set(0, r * 1.2, 0.004); g.add(eye);
    g.position.set(sx * gap, y, z); g.rotation.set(tilt, 0, sx * 0.05); parent.add(g); out.push(g);
  }
  return out;
}

// hood: a thick rolled ring round the neck + the bunched hood resting on the upper back
export function hood(parent, { y, r, color, dark, zScale = 0.68 }) {
  const g = new THREE.Group(); g.name = 'hood';
  const ring = toonMesh(new THREE.TorusGeometry(r * 0.62 + 0.03, 0.07 + r * 0.05, 16, 48), toonMat(color));
  ring.rotation.x = Math.PI / 2 - 0.18; ring.scale.set(1.0, 1.0, zScale * 1.25); ring.position.set(0, y, -0.02); g.add(ring);
  // the inner lining shows as a darker crescent at the front opening
  const lining = toonMesh(new THREE.TorusGeometry(r * 0.62 + 0.01, 0.045, 10, 40, Math.PI), toonMat(dark), { outline: false });
  lining.rotation.set(Math.PI / 2 - 0.18, 0, Math.PI); lining.scale.set(1, 1, zScale * 1.25); lining.position.set(0, y + 0.03, -0.02); g.add(lining);
  const back = toonMesh(new THREE.SphereGeometry(0.25, 24, 16), toonMat(color));
  back.scale.set(r * 2.9 + 0.1, 0.75, 0.5); back.position.set(0, y - 0.13, -r * zScale - 0.06); back.rotation.x = 0.25; g.add(back);
  const fold = toonMesh(new THREE.TorusGeometry(0.17, 0.028, 8, 24, Math.PI), toonMat(dark), { outlineScale: 0.6 });
  fold.position.set(0, y - 0.1, -r * zScale - 0.17); fold.rotation.set(0.2, 0, Math.PI); g.add(fold);
  parent.add(g); return g;
}

// horizontal quilting for a lathe displace(a, y): bulges between seams
export const quilt = (rows, y0, y1, amp = 0.06) => (a, y) => { const t = (y - y0) / (y1 - y0); if (!(t > 0 && t < 1)) return 1; return 1 + amp * Math.pow(Math.max(0, Math.sin(Math.PI * ((t * rows) % 1))), 0.7); };

// puffy quilted sleeve segment (capsule with ring bulges)
export function quiltLimb(r, len, color, rows = 3, amp = 0.16) {
  const g = new THREE.CapsuleGeometry(r, len, 6, 24); g.translate(0, -len / 2, 0);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const t = THREE.MathUtils.clamp(-p.getY(i) / len, 0, 1), k = 1 + amp * Math.pow(Math.max(0, Math.sin(Math.PI * ((t * rows) % 1))), 0.7); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); }
  g.computeVertexNormals();
  return remapV(toonMesh(g, toonMat('#ffffff', { map: sleeveMap(color, { folds: 0, quilt: rows }) })));
}

// CapsuleGeometry squeezes the cylinder part into a sliver of v: re-map v by height so painted folds/prints land where drawn
// sloped shoulders (ref): squash the dome of every upper-arm piece above the shoulder joint so it tucks into the torso
// instead of poking up as a ball. Applied to the mesh and its outline hull alike.
export function flattenShoulders(J, k = 0.62, sink = 0.05) {
  const done = new Set();
  for (const s of ['L', 'R']) { const L = Math.abs(J['elbow_' + s].position.y) || 0.3; J['shoulder_' + s].traverse((o) => {
    if (!o.isMesh || done.has(o.geometry)) return; done.add(o.geometry);
    if (o.parent !== J['shoulder_' + s] && !o.userData.isOutline) return;   // only the upper-arm pieces (+ their hulls), not the forearm chain
    const p = o.geometry.attributes.position; let moved = false;
    for (let i = 0; i < p.count; i++) { let y = p.getY(i); if (y > 0) { y *= k; const sq = 1 - 0.08 * Math.min(1, y / 0.08); p.setX(i, p.getX(i) * sq); p.setZ(i, p.getZ(i) * sq); } p.setY(i, y - sink * (globalThis.__oldElbowSink ? 1 : Math.min(1, Math.max(0, (y + L) / L)))); moved = true; }   // softer dome + sink the upper arm under the shoulder slope; sink fades to 0 at the elbow so the end-cap stays centred on the pivot (2026-12-01: a full sink pushed it 0.05 past the joint = the elbow bulge)
    if (moved) { p.needsUpdate = true; o.geometry.computeVertexNormals(); o.geometry.computeBoundingSphere(); }
  }); }
}
export function remapV(mesh) {
  const g = mesh.geometry, p = g.attributes.position, uv = g.attributes.uv; g.computeBoundingBox();
  const y0 = g.boundingBox.min.y, y1 = g.boundingBox.max.y;
  for (let i = 0; i < p.count; i++) uv.setY(i, (p.getY(i) - y0) / (y1 - y0));
  uv.needsUpdate = true; return mesh;
}
