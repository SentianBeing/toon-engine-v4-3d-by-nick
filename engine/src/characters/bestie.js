// Bestie: golden-blonde high ponytail (physics), side-swept bangs, face-framing
// strands (physics), teal scrunchie. Same slim body as the cheerleader.
import * as THREE from 'three';
import { toonMat, toonMesh, canvasTex, inkPath, resetSeed } from '../toon.js';
import { limb, ball, thickSheet, hairTexture } from '../parts.js';
import { buildRig } from '../rig.js';
import { Face, faceShell } from '../face.js';
import { Character } from '../character.js';
import { HairStrand } from '../hairsim.js';
import { buildTeeOutfit, teeLegwear } from '../outfits/tee_shorts.js';
import { buildWeddingOutfit, buildVeil, buildStormWisps } from '../outfits/wedding.js';

// Outfits she can wear: createBestie({ outfit: 'tee' | 'wedding' }). Add new ones here.
export const BESTIE_OUTFITS = ['tee', 'wedding'];

export const BESTIE_COLORS = {
  skin: '#f2f2ef', hair: '#f6c443', hairDark: '#d38c25', hairLight: '#ffe38f', hairLine: '#b8741c',
  scrunchie: '#2fb3a3', scrunchieDark: '#1f8a7d',
};

const tri = (x) => 1 - Math.abs(2 * (x - Math.floor(x)) - 1);
const smooth = (a, b, x) => { const t = THREE.MathUtils.clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const V = (x, y, z) => new THREE.Vector3(x, y, z);

export function createBestie(opts = {}) {
  const C = { ...BESTIE_COLORS, ...(opts.colors || {}) };
  const p = {
    headR: 0.5, neckLen: 0.1, torsoLen: 0.7, pelvisH: 0.04,
    shoulderX: 0.25, shoulderDrop: 0.09, upperArm: 0.46, foreArm: 0.42,
    hipX: 0.11, thigh: 0.86, shin: 0.84, ankleH: 0.09, restArm: 9,
  };
  const J = buildRig(p);
  const R = p.headR;

  // ---------------- head + face ----------------
  const head = ball(R, C.skin);
  head.position.y = R * 0.92;
  J.head.add(head);
  const face = new Face('bestie');
  head.add(faceShell(R, face));

  // ---------------- hair ----------------
  const hair = new THREE.Group(); hair.name = 'hair'; head.add(hair);
  const hTex = hairTexture(C.hair, C.hairLine, C.hairLight, { strands: 8, seed: 12 });
  hTex.wrapS = hTex.wrapT = THREE.RepeatWrapping;
  const hOuter = toonMat('#ffffff', { map: hTex, soft: true });
  const hInner = toonMat(C.hairDark);

  // scalp, pulled back tight toward the ponytail (strand lines converge at the tie)
  const capTex = canvasTex(1024, 512, (ctx, w, h) => {
    resetSeed(14);
    ctx.fillStyle = C.hair; ctx.fillRect(0, 0, w, h);
    for (let k = 0; k < 14; k++) {
      const x = (k + 0.5) / 14 * w;
      inkPath(ctx, [[x, 0], [x, h * 0.55], [x + (k % 2 ? 6 : -6), h]], { width: 3, color: C.hairLine, jitter: 2 });
    }
    ctx.globalAlpha = 0.55; ctx.fillStyle = C.hairLight;
    for (let k = 0; k < 7; k++) ctx.fillRect((k + 0.25) / 7 * w, h * 0.35, 8, h * 0.3);
  });
  capTex.wrapS = THREE.RepeatWrapping;
  const cap = toonMesh(new THREE.SphereGeometry(R * 1.07, 48, 28, Math.PI * 0.5, Math.PI * 2, 0, Math.PI * 0.58), toonMat('#ffffff', { map: capTex, soft: true }));
  cap.rotation.x = -0.42;
  hair.add(cap);

  // side-swept bangs: 6 uneven clumps, longer on her right, swept toward her left
  const bangTex = canvasTex(1024, 256, (ctx, w, h) => {
    resetSeed(91);
    ctx.fillStyle = C.hair; ctx.fillRect(0, 0, w, h);
    for (let k = 0; k <= 6; k++) inkPath(ctx, [[k / 6 * w, h], [k / 6 * w + 10, h * 0.3]], { width: 5, color: C.hairLine, jitter: 2 });
    ctx.fillStyle = C.hairLight; ctx.globalAlpha = 0.55;
    for (let k = 0; k < 6; k++) ctx.fillRect((k + 0.35) / 6 * w, h * 0.12, 7, h * 0.32);
  });
  const SP = 6, A = 1.38;
  const bangs = toonMesh(thickSheet((u, v) => {
    const sweep = 0.32 * (1 - v) * (1 - v);
    const a = (u - 0.5) * 2 * A + sweep;
    const k = Math.pow(tri(u * SP), 0.85);
    const edge = Math.abs(u - 0.5) * 2;
    const tipEl = THREE.MathUtils.degToRad(-1 + (1 - u) * 6 + u * 16 + edge * edge * 16);
    const valEl = THREE.MathUtils.degToRad(30 + edge * 8);
    const bottom = valEl - k * (valEl - tipEl);
    const el = bottom + v * (THREE.MathUtils.degToRad(68) - bottom);
    const r = R * (1.1 + 0.06 * (1 - v) * k);
    return V(r * Math.cos(el) * Math.sin(a), r * Math.sin(el), r * Math.cos(el) * Math.cos(a));
  }, { nu: SP * 10, nv: 10, thickness: 0.035 }), [toonMat('#ffffff', { map: bangTex }), hInner, toonMat(C.hair)]);
  hair.add(bangs);

  // scrunchie at the ponytail tie (lumpy torus)
  const tie = V(0, 0.36, -0.43);
  const scrGeo = new THREE.TorusGeometry(0.085, 0.045, 12, 28);
  const sp = scrGeo.attributes.position;
  for (let i = 0; i < sp.count; i++) {
    const x = sp.getX(i), y = sp.getY(i), a = Math.atan2(y, x), f = 1 + 0.16 * Math.sin(a * 9);
    sp.setXYZ(i, x * f, y * f, sp.getZ(i) * (1 + 0.25 * Math.sin(a * 9)));
  }
  scrGeo.computeVertexNormals();
  const scr = toonMesh(scrGeo, toonMat(C.scrunchie), { outlineScale: 0.8 });
  scr.position.copy(tie).add(V(0, 0.03, -0.04)); scr.rotation.x = 0.85;
  hair.add(scr);

  // ---- physics strands ----
  const outfit = BESTIE_OUTFITS.includes(opts.outfit) ? opts.outfit : 'tee';
  const dyn = [];
  // high ponytail: rises from the tie, arcs back and falls to the shoulder blades
  const ponytail = new HairStrand(hair, [
    tie, V(0, 0.42, -0.58), V(0, 0.33, -0.74), V(0, 0.12, -0.83), V(0.01, -0.12, -0.83),
    V(0.02, -0.38, -0.76), V(0.03, -0.62, -0.66), V(0.05, -0.84, -0.6), V(0.1, -1.0, -0.58),
  ], {
    mat: hOuter, lobes: 6, lobeAmt: 0.16,
    radius: t => THREE.MathUtils.lerp(0.075, 0.16, smooth(0, 0.22, t)) * Math.pow(1 - t, 0.62) + 0.004,
    stiffRoot: 0.22, stiffTip: 0.012, damping: 0.978, wind: 0.8,
    colliders: [{ center: V(0, 0, 0), radius: 0.58 }, { center: V(0, -1.05, -0.02), radius: 0.4 }],
  });
  dyn.push(ponytail);
  // two face-framing strands in front of the ears
  for (const s of [1, -1]) {
    const x = s * 0.4;
    dyn.push(new HairStrand(hair, [
      V(x, 0.1, 0.25), V(x * 1.1, -0.06, 0.27), V(x * 1.14, -0.22, 0.26), V(x * 1.16, -0.38, 0.24), V(x * 1.2, -0.52, 0.22),
    ], {
      mat: hOuter, lobes: 2, lobeAmt: 0.2, samples: 16, sides: 12, flatten: 0.6, outlineScale: 0.8,
      radius: t => 0.062 * Math.pow(1 - t, 0.7) + 0.003,
      stiffRoot: 0.35, stiffTip: 0.05, damping: 0.97, wind: 0.5,
      colliders: [{ center: V(0, 0, 0), radius: 0.53 }],
    }));
  }

  // ---------------- outfit ----------------
  let legwear, veil = null;
  if (outfit === 'wedding') {
    const w = buildWeddingOutfit(J, p, opts.outfitColors);
    legwear = w.shoe;
    // veil goes after the hair strands so it drapes over the simulated ponytail
    const veilDyn = buildVeil(hair, R, { ponytail, colors: opts.outfitColors });
    veil = veilDyn;
    dyn.push(...buildStormWisps(hair, hOuter));   // stray wisps pulled loose by the storm
  } else {
    buildTeeOutfit(J, p, opts.outfitColors);
    legwear = (s) => teeLegwear(J, p, s, opts.outfitColors);
  }

  // ---------------- body (same build as the cheerleader) ----------------
  const neck = limb(0.07, 0.06, C.skin, { outline: false });
  neck.position.y = p.neckLen + 0.02; J.neck.add(neck);
  for (const s of ['L', 'R']) {
    J['shoulder_' + s].add(limb(0.068, p.upperArm, C.skin));
    J['elbow_' + s].add(limb(0.068, p.foreArm - 0.06, C.skin));
    const hand = ball(0.085, C.skin); hand.position.y = -0.03; J['wrist_' + s].add(hand);
    J['hip_' + s].add(limb(0.078, p.thigh, C.skin));
    J['knee_' + s].add(limb(0.078, p.shin, C.skin, { taper: 0.88 }));
    legwear(s);
  }

  const ch = new Character(outfit === 'tee' ? 'bestie' : 'bestie_' + outfit, J, face, p, { expression: 'neutral', ...opts });
  ch.outfit = outfit;
  ch.dynamics.push(...dyn);
  if (veil) ch.dynamics.push(veil);
  return ch;
}
