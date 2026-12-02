// Spiky anime hair for the MC (brown): a scalp cap + curved, tapering "blade" clumps.
// buildAnimeHair(head, R, C, { beanie }) adds a group named 'hair' to the head.
//   beanie = true  -> only what shows under a pushed-back beanie: bangs, side tufts, nape spikes
//   beanie = false -> full spiky head with crown spikes + an ahoge (cowlick)
// Head-local coords: +z = face, +y = up. Face features: brows at y=0.08R, eyes at y=-0.16R (keep bangs above ~0.12R).
import * as THREE from 'three';
import { toonMat, toonMesh, canvasTex, inkPath, resetSeed, rand, REF } from '../toon.js';
import { thickSheet } from '../parts.js';

// bang clumps: [root az, tip el, tip az, width, bend]; tip el gets +7 deg (keeps brows readable)
export const BANGS = [
  [-56, 8, -70, 0.3, -0.03], [-40, 4, -52, 0.32, -0.02], [-24, 6, -36, 0.32, 0.02], [-8, 0, -16, 0.34, -0.03],
  [8, 5, 0, 0.32, 0.02], [22, 2, 16, 0.32, 0.03], [38, 6, 32, 0.3, 0.02], [54, 10, 50, 0.28, 0.02], [66, 12, 64, 0.24, 0.02],
  [-30, 20, -24, 0.36, 0.0], [10, 22, 8, 0.36, 0.0], [44, 22, 40, 0.32, 0.0],
];
// zig-zag outline (face head-units, x right, y up) of the shadow the fringe casts on the forehead.
// drop = how far below the tips the shadow reaches; shift = sideways offset (key light from the viewer's left -> shadow falls right)
export function bangShadowOutline(drop = 0.1, shift = 0.03) {
  const tips = BANGS.slice(0, 9).map(([, el, az]) => { const e = D(el + 7), a = D(az); return [Math.sin(a) * Math.cos(e) * 1.1 + shift, Math.sin(e) * 1.1 - drop]; });
  const pts = [[-1.1, 0.9]];
  tips.forEach((t, i) => { if (i) { const p = tips[i - 1]; pts.push([(p[0] + t[0]) / 2, Math.max(p[1], t[1]) + 0.13]); } pts.push(t); });
  pts.push([1.1, 0.9]);
  return pts;
}

export const ANIME_HAIR = { hair: '#7a4a2a', hairDark: '#4e2c16', hairLight: '#b07a4c', hairLine: '#3b200f' };

const D = (deg) => deg * Math.PI / 180;
export const sph = (el, az, r) => new THREE.Vector3(r * Math.cos(D(el)) * Math.sin(D(az)), r * Math.sin(D(el)), r * Math.cos(D(el)) * Math.cos(D(az)));

// texture for a blade: u across, v root(0)->tip(1). Strand lines + an anime shine band near the root.
export function bladeTex(C, seed) {
  return canvasTex(256, 512, (ctx, w, h) => {
    resetSeed(seed);
    ctx.fillStyle = C.hair; ctx.fillRect(0, 0, w, h);
    // darker toward the tip edges
    const g = ctx.createLinearGradient(0, 0, w, 0); g.addColorStop(0, C.hairDark + 'aa'); g.addColorStop(0.3, C.hair + '00'); g.addColorStop(0.7, C.hair + '00'); g.addColorStop(1, C.hairDark + 'aa');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    // HD depth: darker near the roots (under the shine) and a warm bounce toward the tips
    const v = ctx.createLinearGradient(0, 0, 0, h); v.addColorStop(0, C.hairLight + '55'); v.addColorStop(0.35, C.hair + '00'); v.addColorStop(0.75, C.hairDark + '00'); v.addColorStop(1, C.hairDark + 'bb');
    ctx.fillStyle = v; ctx.fillRect(0, 0, w, h);
    // strand lines converging to the tip (canvas y = 1 - v)
    for (const x of [0.32, 0.5, 0.68]) inkPath(ctx, [[x * w, h * 0.98], [x * w + (0.5 - x) * w * 0.5, h * 0.45], [w * 0.5 + (rand() - 0.5) * 10, h * 0.08]], { width: REF ? 5 : 3, color: REF ? C.hairLight + 'bb' : C.hairLine + '99', jitter: 1.2 });
    // shine: one soft light streak per clump (reads as a continuous band across neighbouring clumps)
    ctx.fillStyle = C.hairLight; ctx.globalAlpha = 0.6;
    ctx.beginPath(); ctx.moveTo(w * 0.18, h * 0.6); ctx.lineTo(w * 0.82, h * 0.58); ctx.lineTo(w * 0.7, h * 0.66); ctx.lineTo(w * 0.3, h * 0.67); ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 1;
  });
}

// One clump: a curved strip along a Catmull-Rom path, width tapering to a point, slightly cupped.
export function blade(pts, width, mats, { thick = 0.05, cup = 0.25, bend = 0 } = {}) {
  const cv = new THREE.CatmullRomCurve3(pts.map(p => p.clone()));
  const geo = thickSheet((u, v) => {
    const c = cv.getPoint(v), t = cv.getTangent(v);
    const out = c.clone().normalize();                                  // away from the head centre
    const side = new THREE.Vector3().crossVectors(t, out).normalize();
    const s = (u - 0.5) * 2;
    const wv = width * Math.pow(1 - v, 1.35) * (0.8 + 0.45 * Math.sin(Math.min(1, v * 2.5) * Math.PI / 2));   // fat belly, sharp point
    const p = c.addScaledVector(side, s * wv).addScaledVector(out, -cup * wv * s * s);   // edges curl toward the head
    if (bend) p.addScaledVector(side, bend * v * v);                                       // tip flick
    return p;
  }, { nu: 8, nv: 14, thicknessFn: (u, v) => thick * (1 - v * 0.92) });
  return toonMesh(geo, mats, { outlineScale: 0.8 });
}

export function buildAnimeHair(head, R, colors = {}, { beanie = false } = {}) {
  const C = { ...ANIME_HAIR, ...colors };
  const hair = new THREE.Group(); hair.name = 'hair'; head.add(hair);
  const mats = (seed) => [toonMat('#ffffff', { map: bladeTex(C, seed), soft: true }), toonMat(C.hairDark), toonMat(C.hair)];
  const mA = mats(5), mB = mats(9);
  const add = (pts, w, o = {}, m = mA) => { const b = blade(pts.map(([el, az, r]) => sph(el, az, r * R)), w * R, m, o); hair.add(b); return b; };

  // 1) scalp cap: front edge sits high on the forehead (hidden under the bangs), back edge low at the nape
  const scalp = toonMesh(new THREE.SphereGeometry(R * 1.05, 48, 28, 0, Math.PI * 2, 0, Math.PI * 0.53), toonMat(C.hair));
  // tilt: front edge ~40 deg up (skin shows between bang tips), back edge ~-30 deg (sign checked on renders)
  scalp.rotation.x = -0.62; hair.add(scalp);
  if (beanie) {   // fill under the pushed-back beanie so no gap shows between the fringe roots and the cuff
    const fill = toonMesh(new THREE.SphereGeometry(R * 1.04, 40, 20, 0, Math.PI * 2, 0, Math.PI * 0.36), toonMat(C.hairDark), { outline: false }); hair.add(fill);
  }

  // 2) bangs: swept toward the viewer's left, tips at different lengths, all above the brows
  //    [root el, root az] -> [mid] -> [tip el, tip az], radius grows so they stand off the forehead
  const rootEl = beanie ? 58 : 72;   // roots start inside the scalp and run along it, so no clump end pokes out
  const bangs = BANGS;
  for (const [az, tEl, tAz, w, bend] of bangs) {
    const te = tEl + 15;   /* 2026-11-29: tips well above the brows so the eyes read from above-eye cameras too */ const mEl = (rootEl + te) / 2; add([[rootEl, az * 0.6, 0.9], [mEl + 8, az * 0.8, 1.03], [mEl - 4, (az * 0.7 + tAz) / 2, 1.12], [te + 4, tAz * 0.97, 1.13], [te, tAz, 1.1]], w, { bend: bend * R, cup: 0.35 }, az % 2 ? mA : mB);
  }

  // 3) side tufts in front of the ears (sideburn spikes), two layers each side
  for (const s of [-1, 1]) {
    add([[34, s * 72, 1.0], [12, s * 80, 1.1], [-8, s * 78, 1.1], [-26, s * 74, 1.06]], 0.24, { cup: 0.3 });
    add([[30, s * 92, 1.0], [10, s * 100, 1.1], [-10, s * 104, 1.1], [-22, s * 110, 1.08]], 0.24, { cup: 0.3 }, mB);
  }

  // 3b) behind-the-ear tufts so the profile isn't bare
  for (const s of [-1, 1]) for (const [az, tEl, w] of [[122, -30, 0.3], [146, -34, 0.3]]) {
    add([[26, s * az, 1.0], [4, s * (az + 4), 1.1], [-16, s * (az + 8), 1.13], [tEl, s * (az + 12), 1.16]], w, { cup: 0.3 }, az > 130 ? mA : mB);
  }

  // 4) back / nape spikes flaring out under the scalp edge
  for (let i = 0; i < 7; i++) {
    const az = 180 + (i - 3) * 24;
    add([[22, az, 1.0], [0, az, 1.1], [-22, az + (i - 3) * 2, 1.14], [-38, az + (i - 3) * 4, 1.2]], 0.3, { cup: 0.3 }, i % 2 ? mA : mB);
  }

  if (!beanie) {
    // 5) crown spikes: rows fanning back and out from the top, tips lifting off the skull
    const crown = [];   // [el0, az0, r0, el1, az1, r1, width]: three rings of spikes, tips lifting off the skull
    for (let k = 0; k < 8; k++) { const az = -150 + k * 300 / 7; crown.push([74, az * 0.6, 0.98, 38, az * 1.05 + (k % 2 ? 6 : -6), 1.2 + 0.04 * (k % 3), 0.4]); }
    for (let k = 0; k < 6; k++) { const az = 100 + k * 32; crown.push([60, az, 0.98, 12, az + (k - 2.5) * 4, 1.3, 0.38]); }
    crown.push([86, 0, 0.98, 58, 0, 1.22, 0.42], [84, 150, 0.98, 50, 175, 1.3, 0.42]);
    crown.forEach(([e0, a0, r0, e1, a1, r1, w], i) => add([[e0, a0, r0], [(e0 + e1) / 2 + 6, (a0 + a1) / 2, (r0 + r1) / 2 + 0.06], [e1, a1, r1]], w, { cup: 0.3 }, i % 2 ? mA : mB));
    // 6) ahoge: one thin curled strand sticking up off the crown
    const ahoge = blade([new THREE.Vector3(0, R * 1.0, R * 0.0), new THREE.Vector3(-R * 0.02, R * 1.22, -R * 0.06), new THREE.Vector3(R * 0.08, R * 1.36, -R * 0.02), new THREE.Vector3(R * 0.2, R * 1.34, R * 0.1)], R * 0.1, mA, { cup: 0, thick: 0.035 });
    ahoge.name = 'ahoge'; hair.add(ahoge);
  }
  return hair;
}
