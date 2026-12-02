// Cloth physics (2026-11-26) for blankets / duvets: Verlet particles + distance constraints (structural, shear, bending),
// gravity, damping, collisions with spheres / capsules (the character's body) and boxes (mattress, pillow), friction.
// Rendered as a thick puffy slab (top + bottom surface + rim) with toon shading and the ink outline.
//   const c = new Cloth({ nx: 34, nz: 46, w: 2.1, l: 2.7, origin, thick: 0.09, tex })   // grid in the XZ plane at `origin`
//   c.colliders = [...]; c.settle(400); scene.add(c.mesh); per frame: c.step(dt) (optional: moving colliders / pins)
//   c.pinRow(0, targetFn)  -> pins the top edge (row 0) to positions (e.g. pulled up to the nose)
import * as THREE from 'three';
import { toonMat, outlineMat } from '../toon.js';

export class Cloth {
  constructor({ nx = 34, nz = 46, w = 2.1, l = 2.7, origin = new THREE.Vector3(), thick = 0.09, mat, stiff = 1, bend = 0.25 } = {}) {
    this.nx = nx; this.nz = nz; this.N = nx * nz; this.thick = thick;
    this.p = new Float32Array(this.N * 3); this.q = new Float32Array(this.N * 3);   // current / previous
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const k = (j * nx + i) * 3;
      this.p[k] = origin.x + (i / (nx - 1) - 0.5) * w; this.p[k + 1] = origin.y; this.p[k + 2] = origin.z + (j / (nz - 1)) * l;
    }
    this.q.set(this.p);
    const C = [], add = (a, b, k) => { const dx = this.p[a * 3] - this.p[b * 3], dz = this.p[a * 3 + 2] - this.p[b * 3 + 2]; C.push([a, b, Math.hypot(dx, dz), k]); };
    const id = (i, j) => j * nx + i;
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      if (i < nx - 1) add(id(i, j), id(i + 1, j), stiff);
      if (j < nz - 1) add(id(i, j), id(i, j + 1), stiff);
      if (i < nx - 1 && j < nz - 1) { add(id(i, j), id(i + 1, j + 1), stiff * 0.7); add(id(i + 1, j), id(i, j + 1), stiff * 0.7); }
      if (i < nx - 2) add(id(i, j), id(i + 2, j), bend);
      if (j < nz - 2) add(id(i, j), id(i, j + 2), bend);
    }
    this.C = C; this.colliders = []; this.pins = new Map(); this.gravity = -9.8; this.damp = 0.985; this.friction = 0.6; this.smooth = 2;
    this.buildMesh(mat);
  }
  // colliders: { type: 'sphere', c, r } | { type: 'capsule', a, b, r } | { type: 'box', min, max }  (world space, Vector3s)
  pinRow(j, fn) { for (let i = 0; i < this.nx; i++) this.pins.set(j * this.nx + i, (t) => fn(i / (this.nx - 1), t)); }
  unpinAll() { this.pins.clear(); }
  step(dt = 1 / 60, iters = 10, t = 0) {
    const p = this.p, q = this.q, g = this.gravity * dt * dt;
    for (let k = 0; k < this.N; k++) {
      const o = k * 3;
      for (let a = 0; a < 3; a++) { const v = (p[o + a] - q[o + a]) * this.damp; q[o + a] = p[o + a]; p[o + a] += v + (a === 1 ? g : 0); }
    }
    for (let it = 0; it < iters; it++) {
      for (const [a, b, L, k] of this.C) {
        const ia = a * 3, ib = b * 3, dx = p[ib] - p[ia], dy = p[ib + 1] - p[ia + 1], dz = p[ib + 2] - p[ia + 2];
        const d = Math.hypot(dx, dy, dz) || 1e-6, f = (d - L) / d * 0.5 * k;
        if (d < L && k < 0.5) continue;                     // bending springs only resist stretching (cloth folds freely)
        p[ia] += dx * f; p[ia + 1] += dy * f; p[ia + 2] += dz * f; p[ib] -= dx * f; p[ib + 1] -= dy * f; p[ib + 2] -= dz * f;
      }
      this.collide();
      for (const [k, fn] of this.pins) { const v = fn(t); p[k * 3] = v.x; p[k * 3 + 1] = v.y; p[k * 3 + 2] = v.z; }
    }
  }
  collide() {
    const p = this.p, q = this.q, pad = this.thick * 0.6, tmp = new THREE.Vector3(), ab = new THREE.Vector3();
    for (let k = 0; k < this.N; k++) {
      const o = k * 3; let hit = false;
      for (const c of this.colliders) {
        if (c.type === 'box') {
          const x = p[o], y = p[o + 1], z = p[o + 2];
          if (x > c.min.x - pad && x < c.max.x + pad && z > c.min.z - pad && z < c.max.z + pad && y < c.max.y + pad && y > c.min.y) {
            // push out through the nearest face (top usually; sides let the edges hang down)
            const dTop = c.max.y + pad - y, dL = x - (c.min.x - pad), dR = c.max.x + pad - x, dF = z - (c.min.z - pad), dB = c.max.z + pad - z;
            const m = Math.min(dTop, dL, dR, dF, dB);
            if (m === dTop) p[o + 1] = c.max.y + pad; else if (m === dL) p[o] = c.min.x - pad; else if (m === dR) p[o] = c.max.x + pad; else if (m === dF) p[o + 2] = c.min.z - pad; else p[o + 2] = c.max.z + pad;
            hit = true;
          }
          continue;
        }
        let cx, cy, cz;
        if (c.type === 'sphere') { cx = c.c.x; cy = c.c.y; cz = c.c.z; }
        else { ab.subVectors(c.b, c.a); tmp.set(p[o] - c.a.x, p[o + 1] - c.a.y, p[o + 2] - c.a.z); const t = Math.max(0, Math.min(1, tmp.dot(ab) / ab.lengthSq())); cx = c.a.x + ab.x * t; cy = c.a.y + ab.y * t; cz = c.a.z + ab.z * t; }
        const dx = p[o] - cx, dy = p[o + 1] - cy, dz = p[o + 2] - cz, d = Math.hypot(dx, dy, dz), R = c.r + pad;
        if (d < R && d > 1e-6) { const s = R / d; p[o] = cx + dx * s; p[o + 1] = cy + dy * s; p[o + 2] = cz + dz * s; hit = true; }
      }
      if (hit) for (let a = 0; a < 3; a++) q[o + a] = p[o + a] - (p[o + a] - q[o + a]) * (1 - this.friction);   // friction: kill sliding
    }
  }
  settle(steps = 400, dt = 1 / 60) { for (let s = 0; s < steps; s++) this.step(dt, 10, s * dt); this.update(); }
  // ---------------------------------------------------------------- rendering: puffy slab (top, bottom, rim)
  buildMesh(mat) {
    const { nx, nz, N } = this;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 2 * 3), 3));
    const uv = new Float32Array(N * 2 * 2);
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const k = j * nx + i; uv.set([i / (nx - 1), 1 - j / (nz - 1)], k * 2); uv.set([i / (nx - 1), 1 - j / (nz - 1)], (k + N) * 2); }
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    const idx = [], id = (i, j) => j * nx + i;
    for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) {
      const a = id(i, j), b = id(i + 1, j), c = id(i + 1, j + 1), d = id(i, j + 1);
      idx.push(a, d, b, b, d, c);                                  // top (faces up when the grid lies in XZ)
      idx.push(a + N, b + N, d + N, b + N, c + N, d + N);         // bottom
    }
    const ring = [];
    for (let i = 0; i < nx; i++) ring.push(id(i, 0)); for (let j = 1; j < nz; j++) ring.push(id(nx - 1, j));
    for (let i = nx - 2; i >= 0; i--) ring.push(id(i, nz - 1)); for (let j = nz - 2; j > 0; j--) ring.push(id(0, j));
    for (let r = 0; r < ring.length; r++) { const a = ring[r], b = ring[(r + 1) % ring.length]; idx.push(a, b, a + N, b, b + N, a + N, a, a + N, b, b, a + N, b + N); }
    g.setIndex(idx);
    this.geo = g;
    this.mesh = new THREE.Mesh(g, mat || toonMat('#25306a', { side: THREE.DoubleSide })); this.mesh.name = 'cloth';
    this.mesh.frustumCulled = false;
    const ol = new THREE.Mesh(g, outlineMat(1)); ol.userData.isOutline = true; ol.renderOrder = -1; ol.frustumCulled = false; this.mesh.add(ol);
    this.update();
  }
  update() {
    const { nx, nz, N } = this, pos = this.geo.attributes.position.array;
    /* display-only smoothing (physics untouched): Laplacian passes remove sub-grid crumples so the duvet reads soft and puffy */
    let p = this.p;
    if (this.smooth > 0) {
      let a = Float32Array.from(this.p), b = new Float32Array(a.length);
      for (let s = 0; s < this.smooth; s++) {
        for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
          const k = (j * nx + i) * 3; let cnt = 0, sx = 0, sy = 0, sz = 0;
          for (const [di, dj] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) { const ii = i + di, jj = j + dj; if (ii < 0 || jj < 0 || ii >= nx || jj >= nz) continue; const m = (jj * nx + ii) * 3; sx += a[m]; sy += a[m + 1]; sz += a[m + 2]; cnt++; }
          const w = this.pins.has(j * nx + i) ? 0.15 : 0.5;
          b[k] = a[k] * (1 - w) + sx / cnt * w; b[k + 1] = a[k + 1] * (1 - w) + sy / cnt * w; b[k + 2] = a[k + 2] * (1 - w) + sz / cnt * w;
        }
        [a, b] = [b, a];
      }
      p = a;
    }
    // top layer = particles; bottom = pushed down along the smoothed normal by `thick` (puffy duvet)
    const top = this.geo.attributes.position; pos.set(p, 0);
    const nrm = new Float32Array(N * 3), v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), n = new THREE.Vector3();
    const P = (i, j) => { const k = (Math.min(nz - 1, Math.max(0, j)) * nx + Math.min(nx - 1, Math.max(0, i))) * 3; return [p[k], p[k + 1], p[k + 2]]; };
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const a = P(i - 1, j), b = P(i + 1, j), c = P(i, j - 1), d = P(i, j + 1);
      v1.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); v2.set(d[0] - c[0], d[1] - c[1], d[2] - c[2]); n.crossVectors(v2, v1).normalize();
      /* no per-vertex flip: the grid winding is consistent (top = +y at rest); flipping on folds threw the under-layer out as spikes */
      const k = (j * nx + i) * 3;
      // edges taper: thinner at the hem so the slab reads as a soft rolled edge
      const e = Math.min(i, nx - 1 - i, j, nz - 1 - j), th = this.thick * Math.min(1, 0.35 + e * 0.22);
      pos[(k / 3 + N) * 3] = p[k] - n.x * th; pos[(k / 3 + N) * 3 + 1] = p[k + 1] - n.y * th; pos[(k / 3 + N) * 3 + 2] = p[k + 2] - n.z * th;
    }
    top.needsUpdate = true; this.geo.computeVertexNormals(); this.geo.computeBoundingSphere();
  }
}

// body colliders for a character lying / sitting: capsules along the bones + a head sphere (world space)
export function bodyColliders(ch, pad = 0) {
  ch.root.updateMatrixWorld(true);
  const W = (j) => { const v = new THREE.Vector3(); ch.J[j].getWorldPosition(v); return v; };
  const head = new THREE.Vector3(); ch.J.head.localToWorld(head.set(0, ch.p.headR * 0.92, 0));
  const cap = (a, b, r) => ({ type: 'capsule', a: W(a), b: W(b), r: r + pad });
  return [
    { type: 'sphere', c: head, r: ch.p.headR * 1.02 + pad },
    cap('hips', 'chest', 0.4), cap('chest', 'neck', 0.36),
    cap('hip_L', 'knee_L', 0.17), cap('knee_L', 'ankle_L', 0.16), cap('hip_R', 'knee_R', 0.17), cap('knee_R', 'ankle_R', 0.16),
    cap('shoulder_L', 'elbow_L', 0.14), cap('elbow_L', 'wrist_L', 0.13), cap('shoulder_R', 'elbow_R', 0.14), cap('elbow_R', 'wrist_R', 0.13),
    { type: 'sphere', c: W('ankle_L').add(new THREE.Vector3(0, 0.08, 0)), r: 0.2 + pad }, { type: 'sphere', c: W('ankle_R').add(new THREE.Vector3(0, 0.08, 0)), r: 0.2 + pad },
  ];
}
