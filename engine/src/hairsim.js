// Fluid hair: a verlet rope simulated in world space, skinned every frame into a
// continuous tapered tube (no segment seams). Shape memory keeps the authored
// silhouette; inertia makes it swing, lag and settle when the head moves.
import * as THREE from 'three';
import { outlineMat } from './toon.js';

const _v = new THREE.Vector3(), _c = new THREE.Vector3();

export class HairStrand {
  /**
   * parent: Object3D the strand hangs from (usually the head mesh)
   * rest:   Vector3[] rest shape in parent-local space, rest[0] = root (pinned)
   * opts.radius(t) radius along the strand (t 0..1), opts.lobes clump count around the tube
   */
  constructor(parent, rest, opts = {}) {
    this.parent = parent;
    this.rest = rest.map(p => p.clone());
    this.o = {
      radius: t => 0.05 * (1 - t), lobes: 5, lobeAmt: 0.14, sides: 18, samples: 30,
      stiffRoot: 0.3, stiffTip: 0.02, damping: 0.975, gravity: 9.8, wind: 0.6,
      colliders: [], outlineScale: 1, flatten: 1, ...opts,
    };
    const n = rest.length;
    this.len = rest.map((p, i) => (i ? p.distanceTo(rest[i - 1]) : 0));
    this.k = rest.map((_, i) => THREE.MathUtils.lerp(this.o.stiffRoot, this.o.stiffTip, Math.pow(i / (n - 1), 0.7)));
    this.p = rest.map(() => new THREE.Vector3());
    this.prev = rest.map(() => new THREE.Vector3());
    this.restW = rest.map(() => new THREE.Vector3());
    this.local = rest.map(() => new THREE.Vector3());
    this.curve = new THREE.CatmullRomCurve3(this.local, false, 'centripetal');
    this.init = false;

    // tube geometry, rebuilt in place each frame (shared by the ink hull)
    const { sides, samples } = this.o;
    const V = (samples + 1) * (sides + 1);
    const g = this.geo = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(V * 3), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(V * 3), 3));
    const uv = new Float32Array(V * 2), idx = [];
    for (let j = 0; j <= samples; j++) for (let k = 0; k <= sides; k++) {
      const q = j * (sides + 1) + k; uv[q * 2] = k / sides; uv[q * 2 + 1] = 1 - j / samples;
      if (j < samples && k < sides) { const a = q, b = q + 1, c = q + sides + 2, d = q + sides + 1; idx.push(a, b, c, a, c, d); }
    }
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    g.setIndex(idx);
    this.mesh = new THREE.Mesh(g, opts.mat);
    this.mesh.frustumCulled = false;
    const hull = new THREE.Mesh(g, outlineMat(this.o.outlineScale));
    hull.name = 'outline'; hull.renderOrder = -1; hull.userData.isOutline = true; hull.frustumCulled = false;
    this.mesh.add(hull);
    parent.add(this.mesh);
  }

  update(dt, time = 0) {
    const { parent, p, prev, restW, rest, k, len, o } = this;
    parent.updateWorldMatrix(true, false);
    for (let i = 0; i < rest.length; i++) restW[i].copy(rest[i]).applyMatrix4(parent.matrixWorld);
    if (!this.init || dt <= 0) {          // still frames: deterministic rest shape
      for (let i = 0; i < p.length; i++) { p[i].copy(restW[i]); prev[i].copy(restW[i]); }
      this.init = true; this.build(); return;
    }
    const steps = Math.min(6, Math.ceil(dt * 120)), h = dt / steps;
    const scale = parent.matrixWorld.getMaxScaleOnAxis();
    for (let s = 0; s < steps; s++) {
      const tt = time - dt + (s + 1) * h;
      p[0].copy(restW[0]); prev[0].copy(restW[0]);
      for (let i = 1; i < p.length; i++) {
        const f = i / (p.length - 1);
        _v.subVectors(p[i], prev[i]).multiplyScalar(o.damping);
        prev[i].copy(p[i]);
        p[i].add(_v);
        p[i].y -= o.gravity * h * h * 0.15;
        // gentle breeze so hair is never perfectly frozen
        p[i].x += Math.sin(tt * 1.7 + i * 0.6) * o.wind * f * h * h * 2;
        p[i].z += Math.cos(tt * 1.1 + i * 0.45) * o.wind * f * h * h * 1.5;
        p[i].lerp(restW[i], k[i]);   // shape memory
      }
      // length constraints (follow-the-leader keeps it inextensible and stable)
      for (let i = 1; i < p.length; i++) {
        _v.subVectors(p[i], p[i - 1]); const d = _v.length() || 1e-6;
        p[i].copy(p[i - 1]).addScaledVector(_v, (len[i] * scale) / d);
      }
      // sphere colliders (parent-local centre, radius) -> push out
      for (const c of o.colliders) {
        _c.copy(c.center).applyMatrix4(parent.matrixWorld); const r = c.radius * scale;
        for (let i = 1; i < p.length; i++) {
          _v.subVectors(p[i], _c); const d = _v.length();
          if (d < r) p[i].copy(_c).addScaledVector(_v, r / (d || 1e-6));
        }
      }
    }
    this.build();
  }

  build() {
    const { o, p, local, curve } = this;
    const inv = this.parent.matrixWorld.clone().invert();
    for (let i = 0; i < p.length; i++) local[i].copy(p[i]).applyMatrix4(inv);
    curve.updateArcLengths();
    const pos = this.geo.attributes.position.array, nor = this.geo.attributes.normal.array;
    const T = new THREE.Vector3(), N = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), D = new THREE.Vector3();
    for (let j = 0; j <= o.samples; j++) {
      const t = j / o.samples;
      curve.getPointAt(t, C); curve.getTangentAt(t, T);
      if (j === 0) { N.set(1, 0, 0).addScaledVector(T, -T.x); if (N.lengthSq() < 1e-4) N.set(0, 0, 1); N.normalize(); }
      else { N.addScaledVector(T, -N.dot(T)).normalize(); }      // parallel transport
      B.crossVectors(T, N);
      const r = o.radius(t);
      for (let k = 0; k <= o.sides; k++) {
        const th = k / o.sides * Math.PI * 2, cs = Math.cos(th), sn = Math.sin(th);
        const lobe = 1 + o.lobeAmt * (0.6 + t) * Math.abs(Math.sin(th * o.lobes * 0.5));
        D.copy(N).multiplyScalar(cs).addScaledVector(B, sn * o.flatten);
        const q = (j * (o.sides + 1) + k) * 3;
        pos[q] = C.x + D.x * r * lobe; pos[q + 1] = C.y + D.y * r * lobe; pos[q + 2] = C.z + D.z * r * lobe;
        D.normalize(); nor[q] = D.x; nor[q + 1] = D.y; nor[q + 2] = D.z;
      }
    }
    this.geo.attributes.position.needsUpdate = true;
    this.geo.attributes.normal.needsUpdate = true;
  }
}

// Cloth sheet (veils, capes): verlet grid, top row pinned to the parent, shape
// memory toward the authored drape, sphere + strand colliders.
export class ClothSheet {
  /** rest(i, j) -> Vector3 in parent-local space; i = column (0..cols), j = row (0..rows), row 0 pinned */
  constructor(parent, rest, { cols = 10, rows = 14, mat, stiffTop = 0.2, stiffBottom = 0.012, damping = 0.975, wind = 1, colliders = [], strands = [] } = {}) {
    Object.assign(this, { parent, cols, rows, damping, wind, colliders, strands });
    const n = (cols + 1) * (rows + 1);
    this.rest = []; this.k = [];
    for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) {
      this.rest.push(rest(i, j)); this.k.push(THREE.MathUtils.lerp(stiffTop, stiffBottom, Math.pow(j / rows, 0.6)));
    }
    this.p = this.rest.map(() => new THREE.Vector3()); this.prev = this.rest.map(() => new THREE.Vector3());
    this.restW = this.rest.map(() => new THREE.Vector3());
    // structural constraints
    this.links = [];
    const id = (i, j) => j * (cols + 1) + i;
    for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) {
      if (i < cols) this.links.push([id(i, j), id(i + 1, j), this.rest[id(i, j)].distanceTo(this.rest[id(i + 1, j)])]);
      if (j < rows) this.links.push([id(i, j), id(i, j + 1), this.rest[id(i, j)].distanceTo(this.rest[id(i, j + 1)])]);
    }
    const g = this.geo = new THREE.PlaneGeometry(1, 1, cols, rows);   // same vertex order: row-major from top
    g.attributes.position.setUsage(THREE.DynamicDrawUsage);
    this.mesh = new THREE.Mesh(g, mat); this.mesh.frustumCulled = false; this.mesh.renderOrder = 2;
    parent.add(this.mesh); this.init = false;
  }
  update(dt, time = 0) {
    const { parent, p, prev, restW, rest, k, cols } = this;
    parent.updateWorldMatrix(true, false);
    const M = parent.matrixWorld, scale = M.getMaxScaleOnAxis();
    for (let i = 0; i < rest.length; i++) restW[i].copy(rest[i]).applyMatrix4(M);
    if (!this.init || dt <= 0) { for (let i = 0; i < p.length; i++) { p[i].copy(restW[i]); prev[i].copy(restW[i]); } this.init = true; return this.build(); }
    const steps = Math.min(6, Math.ceil(dt * 120)), h = dt / steps;
    for (let s = 0; s < steps; s++) {
      const tt = time - dt + (s + 1) * h;
      for (let i = 0; i < p.length; i++) {
        if (i <= cols) { p[i].copy(restW[i]); prev[i].copy(restW[i]); continue; }
        const row = Math.floor(i / (cols + 1)) / this.rows, col = (i % (cols + 1)) / cols;
        _v.subVectors(p[i], prev[i]).multiplyScalar(this.damping); prev[i].copy(p[i]); p[i].add(_v);
        p[i].y -= 9.8 * h * h * 0.2;
        const gust = Math.sin(tt * 1.3 + row * 2.2 + col * 1.5) + 0.5 * Math.sin(tt * 3.1 + row * 4);
        p[i].x += gust * this.wind * row * h * h * 2.5;
        p[i].z -= (0.6 + 0.4 * Math.sin(tt * 0.8 + col * 2)) * this.wind * row * h * h * 2;
        p[i].lerp(restW[i], k[i]);
      }
      for (let it = 0; it < 4; it++) {
        for (const [a, b, L] of this.links) {
          _v.subVectors(p[b], p[a]); const d = _v.length() || 1e-6, diff = (d - L * scale) / d;
          const pa = a <= cols, pb = b <= cols;
          if (pa && pb) continue;
          if (pa) p[b].addScaledVector(_v, -diff); else if (pb) p[a].addScaledVector(_v, diff);
          else { p[a].addScaledVector(_v, diff * 0.5); p[b].addScaledVector(_v, -diff * 0.5); }
        }
      }
      const push = (c, r) => { for (let i = cols + 1; i < p.length; i++) { _v.subVectors(p[i], c); const d = _v.length(); if (d < r) p[i].copy(c).addScaledVector(_v, r / (d || 1e-6)); } };
      for (const c of this.colliders) push(_c.copy(c.center).applyMatrix4(M), c.radius * scale);
      for (const st of this.strands) st.p.forEach((q, i) => i && push(q, (st.o.radius(i / (st.p.length - 1)) + 0.05) * scale));
    }
    this.build();
  }
  build() {
    const inv = this.parent.matrixWorld.clone().invert(), pos = this.geo.attributes.position;
    for (let i = 0; i < this.p.length; i++) { _v.copy(this.p[i]).applyMatrix4(inv); pos.setXYZ(i, _v.x, _v.y, _v.z); }
    pos.needsUpdate = true; this.geo.computeVertexNormals();
  }
}
