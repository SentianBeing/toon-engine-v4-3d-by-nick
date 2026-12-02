// BEND ARMS (2026-12-01): fixes the elbow bulge + inner-elbow crease line.
// Arms are two rigid capsules (upper arm on shoulder_*, forearm on elbow_*). Bent, the upper arm's round end-cap pokes out
// behind the elbow and the two caps overlap in the crease, each drawing its own outline. Fix: every arm piece that reaches the
// elbow becomes a SkinnedMesh driven by BOTH joints (shoulder + elbow) with one shared smooth weight along the arm axis, so the
// caps (and their outline hulls) bend through the elbow like one tube. Pieces away from the elbow (shoulder puffs, cuffs) stay rigid.
// GPU skinning: no per-frame CPU cost. Opt out per file with globalThis.__rigidArms = true. Blend width: globalThis.__elbowBlend.
import * as THREE from 'three';

const I4 = () => new THREE.Matrix4();
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export function bendArms(J, sides = ['L', 'R']) {
  if (globalThis.__rigidArms) return;
  for (const s of sides) {
    const sh = J['shoulder_' + s], el = J['elbow_' + s], wr = J['wrist_' + s];
    if (!sh || !el) continue;
    const relEl = I4().compose(el.position, new THREE.Quaternion(), el.scale);   // elbow at rest, in shoulder space
    const L1 = el.position.length();
    const rel = (o) => {   // object-local -> shoulder-local (rest pose)
      const m = I4(); let p = o;
      while (p && p !== sh && p !== el) { p.updateMatrix(); m.premultiply(p.matrix); p = p.parent; }
      if (p === el) m.premultiply(relEl);
      return p ? m : null;
    };
    const axis = el.position.clone().normalize();
    const along = (v) => v.dot(axis);   // distance from the shoulder along the arm
    /* collect the meshes (incl. outline hulls) hanging off this shoulder/elbow but not the hand */
    const list = [];
    sh.traverse((o) => {
      if (!o.isMesh || o.isSkinnedMesh) return;
      for (let p = o; p && p !== sh; p = p.parent) if (p === wr) return;
      const m = rel(o); if (!m) return;
      const pos = o.geometry.attributes.position, v = new THREE.Vector3();
      let lo = Infinity, hi = -Infinity, rMax = 0;
      for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i).applyMatrix4(m); const a = along(v); lo = Math.min(lo, a); hi = Math.max(hi, a); if (Math.abs(a - L1) < 0.08) rMax = Math.max(rMax, v.clone().sub(axis.clone().multiplyScalar(a)).length()); }
      list.push({ o, m, lo, hi, rMax });
    });
    const rMax = Math.max(0.03, ...list.map((e) => e.rMax));
    const B = (globalThis.__elbowBlend ?? 1.35) * rMax;   // half-width of the bend zone around the elbow
    const skel = new THREE.Skeleton([sh, el], [I4(), relEl.clone().invert()]);
    const seen = new Set();
    for (const { o, m, lo, hi } of list) {
      if (hi < L1 - B || lo > L1 + B) continue;   // never reaches the elbow: stays rigid
      let g = o.geometry; if (seen.has(g)) g = g.clone(); seen.add(g);
      const pos = g.attributes.position, n = pos.count, si = new Uint16Array(n * 4), sw = new Float32Array(n * 4), v = new THREE.Vector3();
      for (let i = 0; i < n; i++) { v.fromBufferAttribute(pos, i).applyMatrix4(m); const w = smooth(L1 - B, L1 + B, along(v)); si[i * 4 + 1] = 1; sw[i * 4] = 1 - w; sw[i * 4 + 1] = w; }
      g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
      const k = new THREE.SkinnedMesh(g, o.material);
      k.name = o.name; k.userData = o.userData; k.renderOrder = o.renderOrder; k.visible = o.visible; k.castShadow = o.castShadow; k.receiveShadow = o.receiveShadow;
      k.position.copy(o.position); k.quaternion.copy(o.quaternion); k.scale.copy(o.scale); k.frustumCulled = false;
      k.bind(skel, m);
      const par = o.parent, idx = par.children.indexOf(o);
      for (const c of [...o.children]) k.add(c);
      par.children[idx] = k; k.parent = par; o.parent = null;
    }
  }
}
