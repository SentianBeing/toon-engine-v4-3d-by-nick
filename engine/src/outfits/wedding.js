// Storm-worn wedding dress: lace bodice + long lace sleeves, satin sash, full
// floor-length skirt that is slightly crooked with a torn hem, wet mud up to the
// knees, grass stuck to the hem. Plus a cloth-sim lace veil and a leaf in the hair.
import * as THREE from 'three';
import { toonMat, toonMesh, canvasTex, inkPath, curve, rand, resetSeed } from '../toon.js';
import { latheBody, limb } from '../parts.js';
import { ClothSheet, HairStrand } from '../hairsim.js';
import { flatShoe } from './casual.js';

export const WEDDING_COLORS = {
  dress: '#fbfaf5', lace: '#c3c7d4', laceDeep: '#a3a8ba', sash: '#eef0f6', pearl: '#fffdf4',
  mud: '#6b4a33', mudDark: '#3e2a1d', mudWet: '#86603f', grass: '#4f9a3c', grassLight: '#79bf52', grassDark: '#356e2a',
  leaf: '#5fa33e', leafDark: '#3c7a2a',
};

const smooth = (a, b, x) => { const t = THREE.MathUtils.clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

// little lace motif: flower rosette + scallops, inked in pale blue-grey
function laceMotifs(ctx, w, h, C, { y0 = 0, y1 = 1, density = 26, seed = 3 } = {}) {
  resetSeed(seed);
  for (let n = 0; n < density; n++) {
    const x = rand() * w, y = (y0 + rand() * (y1 - y0)) * h, r = 10 + rand() * 12;
    for (let k = 0; k < 5; k++) {
      const a = k / 5 * Math.PI * 2 + rand();
      inkPath(ctx, curve(t => [x + Math.cos(a) * r * t + Math.sin(t * Math.PI) * 4, y + Math.sin(a) * r * t], 6), { width: 2.2, color: C.lace, jitter: 0.6 });
    }
    inkPath(ctx, curve(t => [x + Math.cos(t * 6.28) * r * 0.35, y + Math.sin(t * 6.28) * r * 0.35], 12), { width: 2, color: C.laceDeep });
    // trailing vine
    const vx = (rand() - 0.5) * 60;
    inkPath(ctx, curve(t => [x + vx * t, y + r + t * 40 + Math.sin(t * 6) * 6], 10), { width: 1.8, color: C.lace, jitter: 0.5 });
  }
}

// wet mud: dark at the hem, ragged tide line at knee height, drips + splashes above
function mudLayer(ctx, w, h, C, lineY) {
  resetSeed(88);
  const top = (x) => lineY + Math.sin(x / w * 12) * 34 + Math.sin(x / w * 31 + 1) * 18 + Math.sin(x / w * 77 + 2) * 7;
  // 1) soaked, dirty-grey wash a little above the mud (wet fabric wicking it up)
  ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = '#b8a48c';
  ctx.beginPath(); ctx.moveTo(0, h); for (let x = 0; x <= w; x += 8) ctx.lineTo(x, top(x) - 40 - Math.abs(Math.sin(x / w * 9)) * 50); ctx.lineTo(w, h); ctx.fill(); ctx.restore();
  // 2) main mud body, semi-opaque near the tide line, solid at the hem
  const g = ctx.createLinearGradient(0, lineY - 40, 0, h);
  g.addColorStop(0, 'rgba(134,96,63,0.75)'); g.addColorStop(0.35, C.mud); g.addColorStop(1, C.mudDark);
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, h);
  for (let x = 0; x <= w; x += 6) ctx.lineTo(x, top(x)); ctx.lineTo(w, h); ctx.closePath(); ctx.fill();
  // 3) tongues of mud kicked up higher by each step
  for (let n = 0; n < 22; n++) {
    const x = rand() * w, y = top(x), L = 30 + rand() * 90, wd = 14 + rand() * 30;
    ctx.fillStyle = rand() < 0.5 ? C.mud : C.mudWet; ctx.globalAlpha = 0.85;
    ctx.beginPath(); ctx.moveTo(x - wd, y + 6); ctx.quadraticCurveTo(x - wd * 0.3, y - L * 0.6, x, y - L); ctx.quadraticCurveTo(x + wd * 0.4, y - L * 0.5, x + wd, y + 6); ctx.fill();
  }
  // 4) drips down, splatter up
  for (let n = 0; n < 50; n++) {
    const x = rand() * w, y = top(x) - 2, L = 10 + rand() * 60;
    ctx.globalAlpha = 0.9; inkPath(ctx, [[x, y], [x + (rand() - 0.5) * 4, y + L]], { width: 4 + rand() * 7, color: C.mudDark });
  }
  for (let n = 0; n < 160; n++) {
    const x = rand() * w, y = lineY - rand() * h * 0.3, r = 1.5 + rand() * 6 * (1 - (lineY - y) / (h * 0.3));
    ctx.globalAlpha = 0.5 + rand() * 0.45; ctx.fillStyle = rand() < 0.5 ? C.mud : C.mudWet;
    ctx.beginPath(); ctx.ellipse(x, y, r, r * (0.6 + rand()), rand() * 3, 0, Math.PI * 2); ctx.fill();
  }
  // 5) lighter half-dried patches + dark soaked hem + grass stains
  for (let n = 0; n < 26; n++) { ctx.globalAlpha = 0.3; ctx.fillStyle = '#a07a55'; ctx.beginPath(); ctx.ellipse(rand() * w, lineY + rand() * (h - lineY) * 0.7 + 30, 20 + rand() * 50, 8 + rand() * 18, rand(), 0, 7); ctx.fill(); }
  ctx.globalAlpha = 0.8; ctx.fillStyle = C.mudDark; ctx.fillRect(0, h * 0.94, w, h * 0.06);
  ctx.globalAlpha = 1;
  for (let n = 0; n < 40; n++) {
    const x = rand() * w, y = h * (0.78 + rand() * 0.17);
    inkPath(ctx, [[x, y], [x + (rand() - 0.5) * 24, y - 20 - rand() * 30]], { width: 3.5, color: rand() < 0.5 ? C.grassDark : C.grass });
  }
}

export function buildWeddingOutfit(J, p, colors = {}) {
  const C = { ...WEDDING_COLORS, ...colors };
  const T = p.torsoLen;

  // ---- bodice: lace over satin, scalloped sweetheart neckline, a little mud splash low ----
  const bodTex = canvasTex(1024, 1024, (ctx, w, h) => {
    ctx.fillStyle = C.dress; ctx.fillRect(0, 0, w, h);
    laceMotifs(ctx, w, h, C, { y0: 0.05, y1: 0.95, density: 34, seed: 5 });
    const cx = w * 0.5;
    // sweetheart neckline scallops
    for (const s of [-1, 1]) inkPath(ctx, curve(t => [cx + s * t * 230, h * 0.1 + Math.sin(t * Math.PI) * 60 - t * 40 + Math.abs(Math.sin(t * 30)) * 10], 40), { width: 3, color: C.laceDeep });
    resetSeed(17);
    for (let n = 0; n < 14; n++) { ctx.fillStyle = C.mudWet; ctx.globalAlpha = 0.6; ctx.beginPath(); ctx.arc(rand() * w, h * (0.8 + rand() * 0.18), 2 + rand() * 4, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
  });
  const torso = latheBody([
    [0.0, 0.0], [0.24, 0.0], [0.245, 0.15], [0.255, 0.45], [0.272, 0.72], [0.268, 0.86], [0.222, 0.95], [0.1, 1.0], [0.0, 1.0],
  ].map(([r, y]) => [r, y * T]), toonMat('#ffffff', { map: bodTex }), { zScale: 0.72 });
  torso.position.y = -T * 0.5; torso.rotation.z = 0.025;      // a touch crooked
  J.chest.add(torso);
  // pearl choker-ish neckline trim
  for (let k = 0; k < 13; k++) {
    const a = (k / 12 - 0.5) * 2.2;
    const pearl = toonMesh(new THREE.SphereGeometry(0.016, 10, 8), toonMat(C.pearl), { outlineScale: 0.5 });
    pearl.position.set(Math.sin(a) * 0.2, T * 0.42 - Math.cos(a) * 0.04, Math.cos(a) * 0.16); J.chest.add(pearl);
  }

  // ---- long lace sleeves with scalloped cuffs (dirt on the cuffs) ----
  const sleeveTex = canvasTex(512, 1024, (ctx, w, h) => {
    ctx.fillStyle = C.dress; ctx.fillRect(0, 0, w, h);
    laceMotifs(ctx, w, h, C, { density: 22, seed: 9 });
  });
  const cuffTex = canvasTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = C.dress; ctx.fillRect(0, 0, w, h);
    laceMotifs(ctx, w, h, C, { density: 10, seed: 11 });
    resetSeed(23); ctx.fillStyle = C.mudWet;
    for (let n = 0; n < 16; n++) { ctx.globalAlpha = 0.6; ctx.beginPath(); ctx.arc(rand() * w, h * (0.6 + rand() * 0.4), 3 + rand() * 6, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
  });
  for (const s of ['L', 'R']) {
    const up = limb(0.082, p.upperArm, null, { mat: toonMat('#ffffff', { map: sleeveTex }) });
    J['shoulder_' + s].add(up);
    const fo = limb(0.079, p.foreArm - 0.12, null, { mat: toonMat('#ffffff', { map: cuffTex }), taper: 1.12 });
    J['elbow_' + s].add(fo);
    const cuff = toonMesh(new THREE.TorusGeometry(0.088, 0.014, 8, 24), toonMat(C.lace), { outlineScale: 0.6 });
    cuff.rotation.x = Math.PI / 2; cuff.position.y = -(p.foreArm - 0.08); J['elbow_' + s].add(cuff);
  }

  // ---- satin sash with a bow at the back (bow slipped off-centre) ----
  const sash = toonMesh(new THREE.CylinderGeometry(0.262, 0.258, 0.07, 48, 1, true).scale(1, 1, 0.8), toonMat(C.sash, { side: THREE.DoubleSide }), { outlineScale: 0.7 });
  sash.position.y = p.pelvisH + 0.11; sash.rotation.z = 0.03; J.hips.add(sash);
  const bow = new THREE.Group();
  for (const sd of [-1, 1]) {
    const loop = toonMesh(new THREE.SphereGeometry(1, 16, 10), toonMat(C.sash), { outlineScale: 0.6 });
    loop.scale.set(0.09, 0.05, 0.03); loop.position.x = sd * 0.08; loop.rotation.z = sd * 0.3; bow.add(loop);
    const tail = toonMesh(new THREE.BoxGeometry(0.06, 0.45, 0.012).translate(0, -0.22, 0), toonMat(C.sash), { outlineScale: 0.6 });
    tail.rotation.z = sd * 0.12 + 0.05; tail.position.x = sd * 0.02; bow.add(tail);
  }
  bow.position.set(0.07, p.pelvisH + 0.11, -0.21); bow.rotation.y = Math.PI + 0.3; J.hips.add(bow);

  // ---- skirt: full, floor length, crooked, torn hem, mud to the knees ----
  const hemY = -(p.thigh + p.shin + p.ankleH) + 0.05;     // just above the ground (hips-local)
  const profile = [[0.0, hemY], [0.8, hemY], [0.79, hemY + 0.07], [0.62, -1.15], [0.44, -0.55], [0.31, -0.12], [0.258, 0.08], [0.25, 0.15], [0.0, 0.15]];
  const kneeV = ((-p.thigh) - hemY) / (0.15 - hemY);       // texture height of the knee line
  const skirtTex = canvasTex(2048, 1024, (ctx, w, h) => {
    ctx.fillStyle = C.dress; ctx.fillRect(0, 0, w, h);
    // soft vertical folds
    resetSeed(4);
    for (let i = 0; i < 16; i++) { const x = (i + 0.5) / 16 * w; inkPath(ctx, [[x, h * 0.2], [x + (rand() - 0.5) * 40, h]], { width: 3, color: C.lace, jitter: 3 }); }
    laceMotifs(ctx, w, h, C, { y0: 0.25, y1: 0.75, density: 60, seed: 7 });
    // scalloped lace border just above the hem (mostly buried in mud)
    for (let x = 0; x < w; x += 40) inkPath(ctx, curve(t => [x + t * 40, h * 0.83 + Math.sin(t * Math.PI) * 16], 8), { width: 3, color: C.laceDeep });
    mudLayer(ctx, w, h, C, h * (1 - kneeV));
  });
  const jag = (a) => 0.07 * Math.abs(Math.sin(a * 7)) * Math.abs(Math.sin(a * 13 + 1)) + 0.04 * Math.abs(Math.sin(a * 23 + 2));
  const skirt = latheBody(profile, toonMat('#ffffff', { map: skirtTex }), {
    zScale: 0.82, segments: 96,
    displace: (a, y) => 1 + 0.045 * Math.sin(a * 11) * smooth(-0.3, hemY, y),     // folds
    warp: (x, y, z, a) => {
      const low = smooth(-0.2, hemY, y);
      // crooked: hem hiked up on her left-front, dragging lower at the back right
      let dy = (0.13 * x / 0.8 + 0.05 * z / 0.6) * low;
      if (y < hemY + 0.08) dy += jag(a);                                           // torn, ragged hem
      return [x - 0.03 * low, y + dy, z - 0.04 * low];                             // sags back, slightly off-axis
    },
  });
  skirt.position.y = p.pelvisH; skirt.rotation.set(0, 0.07, -0.025);
  J.hips.add(skirt);

  // ---- grass blades + a couple of leaves stuck to the hem ----
  resetSeed(66);
  const grassMats = [toonMat(C.grass), toonMat(C.grassLight), toonMat(C.grassDark)];
  const bladeGeo = new THREE.ConeGeometry(0.014, 1, 4).translate(0, 0.5, 0);
  for (let n = 0; n < 40; n++) {
    const a = (rand() - 0.5) * 2 * Math.PI, y0 = hemY + 0.04 + rand() * 0.22;
    const r = THREE.MathUtils.lerp(0.79, 0.74, (y0 - hemY) / 0.3) + 0.012;
    const blade = toonMesh(bladeGeo, grassMats[n % 3], { outlineScale: 0.45 });
    blade.scale.set(1, 0.09 + rand() * 0.12, 1);
    blade.position.set(Math.sin(a) * r, y0, Math.cos(a) * r * 0.82);
    blade.lookAt(blade.position.clone().multiplyScalar(3).setY(y0));          // face outward...
    blade.rotateX(-Math.PI / 2 + 0.25 + rand() * 0.5);                      // ...then lie against the fabric
    blade.rotateZ((rand() - 0.5) * 1.6);
    skirt.add(blade);
  }
  for (const a of [0.6, -2.4, 2.9]) {
    const lf = leafMesh(C, 0.75); const r = 0.775;
    lf.position.set(Math.sin(a) * r, hemY + 0.18, Math.cos(a) * r * 0.82);
    lf.lookAt(lf.position.clone().multiplyScalar(3).setY(hemY + 0.18)); lf.rotateZ(rand() * 3);
    skirt.add(lf);
  }

  return { shoe: (s) => { const sh = flatShoe({ shoe: C.mud, shoeSole: C.mudDark }); sh.position.set(0, -p.ankleH, 0.02); J['ankle_' + s].add(sh); } };
}

// flat leaf with a midrib (outlined), unit ~0.12 long * scale
export function leafMesh(C = WEDDING_COLORS, scale = 1) {
  const sh = new THREE.Shape();
  sh.moveTo(0, -0.06); sh.quadraticCurveTo(0.045, -0.01, 0, 0.07); sh.quadraticCurveTo(-0.045, -0.01, 0, -0.06);
  const g = new THREE.ExtrudeGeometry(sh, { depth: 0.006, bevelEnabled: false, curveSegments: 10 }).translate(0, 0, -0.003);
  const tex = canvasTex(128, 128, (ctx, w, h) => {
    ctx.fillStyle = C.leaf; ctx.fillRect(0, 0, w, h);
    inkPath(ctx, [[w / 2, h], [w / 2, 0]], { width: 4, color: C.leafDark });
    for (let k = 1; k < 5; k++) for (const s of [-1, 1]) inkPath(ctx, [[w / 2, h - k * 24], [w / 2 + s * 30, h - k * 24 - 18]], { width: 2.5, color: C.leafDark });
  });
  // planar uv from xy
  const pos = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / 0.1 + 0.5, (pos.getY(i) + 0.06) / 0.13);
  const m = toonMesh(g, toonMat('#ffffff', { map: tex }), { outlineScale: 0.5 });
  m.scale.setScalar(scale);
  return m;
}

// Veil: pearl comb at the crown + long sheer lace veil (cloth physics), leaf caught in the hair.
export function buildVeil(hair, R, { ponytail = null, colors = {}, combR = 1.1 } = {}) {
  const C = { ...WEDDING_COLORS, ...colors };
  // comb: arc of pearls over the crown, behind the bangs
  const B = 0.62;                                                        // comb tilted back from vertical
  const comb = (t, rr = R * combR) => { const f = t * 1.15; return new THREE.Vector3(Math.sin(f) * rr, Math.cos(f) * Math.cos(B) * rr, -Math.cos(f) * Math.sin(B) * rr); };
  for (let k = 0; k <= 12; k++) {
    const pearl = toonMesh(new THREE.SphereGeometry(k % 2 ? 0.022 : 0.03, 10, 8), toonMat(C.pearl), { outlineScale: 0.5 });
    pearl.scale.setScalar(combR > 1.12 ? 1.25 : 1); pearl.position.copy(comb(k / 6 - 1)); hair.add(pearl);
  }
  const veilTex = canvasTex(512, 1024, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(255,255,255,0.42)'; ctx.fillRect(0, 0, w, h);
    // faint tulle dots + scattered lace sprigs
    resetSeed(31);
    for (let n = 0; n < 40; n++) {
      const x = rand() * w, y = h * (0.1 + rand() * 0.75);
      for (let k = 0; k < 4; k++) { const a = k / 4 * 6.28 + rand(); inkPath(ctx, [[x, y], [x + Math.cos(a) * 9, y + Math.sin(a) * 9]], { width: 2, color: 'rgba(205,208,218,0.9)' }); }
    }
    // lace border along the sides and the bottom, ink edge so it reads like the rest of the style
    for (let y = 0; y < h; y += 26) for (const x of [10, w - 10]) inkPath(ctx, curve(t => [x + Math.sin(t * Math.PI) * 6 * (x < w / 2 ? 1 : -1), y + t * 26], 6), { width: 3, color: 'rgba(174,178,194,0.95)' });
    for (let x = 0; x < w; x += 30) inkPath(ctx, curve(t => [x + t * 30, h - 14 - Math.sin(t * Math.PI) * 10], 6), { width: 3, color: 'rgba(174,178,194,0.95)' });
    inkPath(ctx, [[2, 0], [2, h - 2], [w - 2, h - 2], [w - 2, 0]], { width: 3, color: 'rgba(27,33,66,0.55)' });
    // mud has crept up the bottom of the veil too
    const g = ctx.createLinearGradient(0, h * 0.86, 0, h); g.addColorStop(0, 'rgba(107,74,51,0)'); g.addColorStop(1, 'rgba(90,62,42,0.75)');
    ctx.fillStyle = g; ctx.fillRect(0, h * 0.86, w, h * 0.14);
  });
  const mat = toonMat('#ffffff', { map: veilTex, transparent: true, side: THREE.DoubleSide, soft: true });
  mat.depthWrite = false;
  const rows = 16, cols = 10;
  const veil = new ClothSheet(hair, (i, j) => {
    const u = i / cols - 0.5;
    if (j === 0) return comb(u * 2, R * (combR - 0.02));
    const lift = smooth(0, 4, j);                           // goes back over the ponytail, then drops
    const halfW = 0.36 + 0.3 * smooth(0, 9, j) + j * 0.008;
    const y = R * 0.55 - j * 0.16 - 0.08 * lift;
    const z = -R * 0.6 - 0.55 * lift - j * 0.018 + Math.cos(u * Math.PI) * 0.06;
    return new THREE.Vector3(u * 2 * halfW, y, z);
  }, {
    cols, rows, mat, stiffTop: 0.25, stiffBottom: 0.01, damping: 0.972, wind: 1.4,
    colliders: [{ center: new THREE.Vector3(0, 0, 0), radius: R * 1.18 }, { center: new THREE.Vector3(0, -1.05, -0.02), radius: 0.42 },
      { center: new THREE.Vector3(0, -1.75, 0), radius: 0.5 }, { center: new THREE.Vector3(0, -2.35, 0), radius: 0.66 }],
    strands: ponytail ? [ponytail] : [],
  });
  // a leaf caught in her hair, above her right temple
  const leaf = leafMesh(C, 1.9);
  leaf.position.set(-R * 0.6, R * 0.78, R * 0.6); leaf.rotation.set(-0.35, -0.7, 0.75);
  hair.add(leaf);
  // a tiny twig with it
  const twig = toonMesh(new THREE.CylinderGeometry(0.006, 0.008, 0.11, 6), toonMat('#6b4a33'), { outlineScale: 0.4 });
  twig.position.set(-R * 0.5, R * 0.86, R * 0.58); twig.rotation.set(0.3, 0, 1.2); hair.add(twig);
  return veil;
}

// stray wisps pulled loose by wind and rain (physics strands)
export function buildStormWisps(hair, mat) {
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  return [[0.3, 0.42, 0.3, 0.28, 0.05, 0.1], [-0.18, 0.5, 0.25, -0.2, 0.18, 0.08], [0.42, 0.2, -0.15, 0.3, -0.05, -0.1], [-0.42, 0.25, -0.2, -0.28, -0.1, -0.05]]
    .map(([x0, y0, z0, dx, dy, dz]) => new HairStrand(hair, [0, 1, 2, 3].map(k => V(x0 + dx * k / 3 * (0.6 + 0.4 * k / 3), y0 + dy * k / 3 - 0.06 * (k / 3) ** 2, z0 + dz * k / 3)), {
      mat, lobes: 1, lobeAmt: 0.1, samples: 10, sides: 8, outlineScale: 0.6,
      radius: t => 0.018 * (1 - t) + 0.002, stiffRoot: 0.4, stiffTip: 0.05, damping: 0.96, wind: 2,
    }));
}
