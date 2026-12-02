// Geometry builders for the puppet style.
import * as THREE from 'three';
import { toonMat, toonMesh, canvasTex, inkPath, curve, rand, resetSeed, seg } from './toon.js';

// Capsule hanging DOWN from its joint: top cap center at y=0, bottom cap center at y=-len
export function limb(r, len, color, opts = {}) {
  const g = new THREE.CapsuleGeometry(r, len, seg(8, 3), seg(20, 8));
  g.translate(0, -len / 2, 0);
  if (opts.taper) {
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const t = THREE.MathUtils.clamp(-p.getY(i) / len, 0, 1);
      const s = 1 + (opts.taper - 1) * t;
      p.setX(i, p.getX(i) * s); p.setZ(i, p.getZ(i) * s);
    }
    g.computeVertexNormals();
  }
  return toonMesh(g, opts.mat || toonMat(color), opts);
}

export function ball(r, color, opts = {}) {
  return toonMesh(new THREE.SphereGeometry(r, seg(40, 12), seg(28, 8)), opts.mat || toonMat(color), opts);
}

// Lathe body with front at u=0.5 (so canvas textures can put logos in the middle)
export function latheBody(profile, mat, { zScale = 0.7, segments: segIn = 64, outline = true, displace = null, warp = null, rows = 0 } = {}) {
  let pts = profile.map(([r, y]) => new THREE.Vector2(r, y));
  if (rows) {   // resample the profile into evenly spaced rings (needed for cloth that deforms, e.g. skirts)
    const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + pts[i].distanceTo(pts[i - 1]));
    const out = []; let j = 0;
    for (let k = 0; k <= rows; k++) { const s = L[L.length - 1] * k / rows; while (j < pts.length - 2 && L[j + 1] < s) j++; const t = (s - L[j]) / ((L[j + 1] - L[j]) || 1); out.push(pts[j].clone().lerp(pts[j + 1], t)); }
    pts = out;
  }
  const g = new THREE.LatheGeometry(pts, seg(segIn, 16), Math.PI, Math.PI * 2);
  const p = g.attributes.position, uv = g.attributes.uv;
  const ys = profile.map(q => q[1]), y0 = Math.min(...ys), y1 = Math.max(...ys);
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), z = p.getZ(i), y = p.getY(i);
    if (displace) { const a = Math.atan2(x, z); const k = displace(a, y); x *= k; z *= k; }
    uv.setY(i, (y - y0) / (y1 - y0)); // v follows height so stripes/logos land where drawn
    if (warp) { const w = warp(x, y, z * zScale, Math.atan2(x, z)); x = w[0]; y = w[1]; z = w[2] / zScale; }
    p.setXYZ(i, x, y, z * zScale); // v follows height so stripes/logos land where drawn
  }
  g.computeVertexNormals();
  return toonMesh(g, mat, { outline });
}

// Thick parametric sheet (closed volume so the inverted-hull outline works).
// fn(u,v) -> Vector3. Outer side normal = cross(dP/du, dP/dv) * flip.
// Material groups: 0 = outer face, 1 = inner face, 2 = rim.
export function thickSheet(fn, { nu: nuIn = 24, nv: nvIn = 24, thickness = 0.04, flip = 1, thicknessFn = null } = {}) {
  const nu = seg(nuIn, 8), nv = seg(nvIn, 4);
  const P = [], N = [];
  const e = 1e-3;
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const u = i / nu, v = j / nv;
    const p = fn(u, v);
    const du = fn(Math.min(1, u + e), v).sub(fn(Math.max(0, u - e), v));
    const dv = fn(u, Math.min(1, v + e)).sub(fn(u, Math.max(0, v - e)));
    const n = new THREE.Vector3().crossVectors(du, dv).normalize().multiplyScalar(flip);
    P.push(p); N.push(n);
  }
  const pos = [], uv = [], idx = [];
  const ring = (nu + 1) * (nv + 1);
  for (let side = 0; side < 2; side++) {
    for (let k = 0; k < ring; k++) {
      const u = (k % (nu + 1)) / nu, v = Math.floor(k / (nu + 1)) / nv;
      const t = (thicknessFn ? thicknessFn(u, v) : thickness) * 0.5 * (side === 0 ? 1 : -1);
      const q = P[k].clone().addScaledVector(N[k], t);
      pos.push(q.x, q.y, q.z); uv.push(u, v);
    }
  }
  const g = new THREE.BufferGeometry();
  const at = (s, i, j) => s * ring + j * (nu + 1) + i;
  const outer = [], inner = [], rim = [];
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const a = at(0, i, j), b = at(0, i + 1, j), c = at(0, i + 1, j + 1), d = at(0, i, j + 1);
    if (flip > 0) outer.push(a, b, c, a, c, d); else outer.push(a, c, b, a, d, c);
    const a2 = at(1, i, j), b2 = at(1, i + 1, j), c2 = at(1, i + 1, j + 1), d2 = at(1, i, j + 1);
    if (flip > 0) inner.push(a2, c2, b2, a2, d2, c2); else inner.push(a2, b2, c2, a2, c2, d2);
  }
  const edge = (list) => {
    for (let k = 0; k < list.length - 1; k++) {
      const [i0, j0] = list[k], [i1, j1] = list[k + 1];
      const a = at(0, i0, j0), b = at(0, i1, j1), c = at(1, i1, j1), d = at(1, i0, j0);
      rim.push(a, d, b, b, d, c, a, b, d, b, c, d); // both windings: rims are tiny, avoids orientation bugs
    }
  };
  const bottom = [], top = [], left = [], right = [];
  for (let i = 0; i <= nu; i++) { bottom.push([i, 0]); top.push([i, nv]); }
  for (let j = 0; j <= nv; j++) { left.push([0, j]); right.push([nu, j]); }
  edge(bottom); edge(top); edge(left); edge(right);
  idx.push(...outer, ...inner, ...rim);
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.addGroup(0, outer.length, 0);
  g.addGroup(outer.length, inner.length, 1);
  g.addGroup(outer.length + inner.length, rim.length, 2);
  g.computeVertexNormals();
  return g;
}

// ---------- textures ----------
export function hairTexture(base, dark, light, { strands = 26, seed = 7 } = {}) {
  return canvasTex(512, 1024, (ctx, w, h) => {
    resetSeed(seed);
    ctx.fillStyle = base; ctx.fillRect(0, 0, w, h);
    // long flowing strand strokes (hand-inked, darker tone)
    for (let i = 0; i < strands; i++) {
      const x0 = rand() * w, sway = (rand() - 0.5) * 60, len = h * (0.35 + rand() * 0.65), y0 = rand() * h * 0.3;
      inkPath(ctx, curve(t => [x0 + Math.sin(t * 3 + i) * sway * t, y0 + t * len], 20), { width: 3 + rand() * 3, color: dark, jitter: 1.5 });
    }
    for (let i = 0; i < strands * 0.5; i++) {
      const x0 = rand() * w, y0 = rand() * h * 0.5;
      inkPath(ctx, curve(t => [x0 + Math.sin(t * 2) * 10, y0 + t * h * 0.25], 10), { width: 4, color: light, jitter: 1 });
    }
  });
}

export function ribTexture(base, line, { ribs = 28, horizontal = false, band = null } = {}) {
  return canvasTex(1024, 256, (ctx, w, h) => {
    resetSeed(11);
    ctx.fillStyle = base; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < ribs; i++) {
      const x = (i + 0.5) / ribs * w;
      inkPath(ctx, [[x, 0], [x + (rand() - 0.5) * 6, h]], { width: 4, color: line, jitter: 2 });
    }
    if (band) { ctx.fillStyle = band; ctx.fillRect(0, h * 0.94, w, h * 0.06); }
  });
}

// Pom-pom: radial spikes alternating red/white
export function pompom(radius = 0.17, colors = ['#e8402e', '#f6f4f0']) {
  const g = new THREE.Group();
  const mats = colors.map(c => toonMat(c));
  const N = 70;
  const cone = new THREE.ConeGeometry(radius * 0.16, radius, 5);
  cone.translate(0, radius * 0.5, 0);
  const up = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < N; i++) {
    const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = i * 2.39996;
    const dir = new THREE.Vector3(Math.cos(th) * r, y, Math.sin(th) * r);
    const m = toonMesh(cone, mats[i % 2 === 0 ? 0 : (i % 3 === 0 ? 0 : 1)], { outlineScale: 0.45 });
    m.quaternion.setFromUnitVectors(up, dir);
    m.scale.setScalar(0.85 + rand() * 0.35);
    g.add(m);
  }
  g.add(ball(radius * 0.55, colors[1], { outline: false }));
  return g;
}

// Sneaker: chunky rounded block, colored upper, white sole & toe cap, lace stripe
export function sneaker({ upper = '#e8402e', sole = '#f4f4f2', lace = '#ffffff', len = 0.36, w = 0.16, h = 0.13 } = {}) {
  const g = new THREE.Group();
  const shape = (sx, sy, sz, color, y, z, outline = true) => {
    const geo = new THREE.SphereGeometry(0.5, 32, 20);
    // flatten bottom
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) if (p.getY(i) < -0.15) p.setY(i, -0.15 - (p.getY(i) + 0.15) * 0.15);
    geo.computeVertexNormals();
    const m = toonMesh(geo, toonMat(color), { outline });
    m.scale.set(sx, sy, sz); m.position.set(0, y, z); g.add(m); return m;
  };
  shape(w, h * 1.15, len, upper, h * 0.45, len * 0.12);              // upper
  shape(w * 1.06, h * 0.55, len * 1.06, sole, h * 0.1, len * 0.14);  // sole
  shape(w * 0.82, h * 0.7, len * 0.42, sole, h * 0.3, len * 0.42, false); // toe cap
  // laces: three little white bars
  for (let i = 0; i < 3; i++) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(w * 0.55, 0.012, 0.02), toonMat(lace));
    bar.position.set(0, h * 0.98 - i * 0.012, len * (0.02 + i * 0.07)); bar.rotation.x = -0.35; g.add(bar);
  }
  return g;
}
