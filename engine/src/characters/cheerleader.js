// Head Cheerleader: long red two-tone hair, spiky bangs, ahoge, navy headband, cheer uniform.
import * as THREE from 'three';
import { toonMat, toonMesh, canvasTex, inkPath, curve, resetSeed } from '../toon.js';
import { limb, ball, latheBody, thickSheet, hairTexture, sneaker } from '../parts.js';
import { buildRig } from '../rig.js';
import { Face, faceShell } from '../face.js';
import { Character } from '../character.js';
import { buildCasualOutfit, flatShoe } from '../outfits/casual.js';
import { buildWeddingOutfit, buildVeil, buildStormWisps } from '../outfits/wedding.js';
import { SkirtDeformer } from '../fx/skirt.js';

// Outfits she can wear: createCheerleader({ outfit: 'cheer' | 'casual' | 'wedding' })
export const CHEER_OUTFITS = ['cheer', 'casual', 'wedding'];

export const CHEER_COLORS = {
  skin: '#f2f2ef', uniform: '#f6f4ef', red: '#e63b2b', redDark: '#b8221c', line: '#7a1712',
  hair: '#f2621f', hairDark: '#c42a1c', hairLight: '#ff8a3d', hairLine: '#b5321a',
  band: '#2a3157', shoe: '#e63b2b',
};

const tri = (x) => 1 - Math.abs(2 * (x - Math.floor(x)) - 1); // 0..1..0 triangle wave
const smooth = (a, b, x) => { const t = THREE.MathUtils.clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

export function createCheerleader(opts = {}) {
  const C = { ...CHEER_COLORS, ...(opts.colors || {}) };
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
  const face = new Face('cheerleader');
  head.add(faceShell(R, face));

  // ---------------- hair ----------------
  const hair = new THREE.Group(); hair.name = 'hair';
  head.add(hair);
  const hTex = hairTexture(C.hair, C.hairLine, C.hairLight, { strands: 9, seed: 5 });
  const bangTex = canvasTex(1024, 256, (ctx, w, h) => {
    resetSeed(77);
    ctx.fillStyle = C.hair; ctx.fillRect(0, 0, w, h);
    for (let k = 0; k <= 7; k++) inkPath(ctx, [[k / 7 * w, h], [k / 7 * w + 4, h * 0.35]], { width: 5, color: C.hairLine, jitter: 2 });
    for (let k = 0; k < 7; k++) inkPath(ctx, [[(k + 0.5) / 7 * w, h * 0.92], [(k + 0.5) / 7 * w - 6, h * 0.55]], { width: 3, color: C.hairLine, jitter: 2 });
    ctx.fillStyle = C.hairLight; ctx.globalAlpha = 0.5;
    for (let k = 0; k < 7; k++) ctx.fillRect((k + 0.3) / 7 * w, h * 0.1, 6, h * 0.35);
  });
  hTex.wrapS = hTex.wrapT = THREE.RepeatWrapping;
  const hOuter = toonMat('#ffffff', { map: hTex, soft: true });
  const hInner = toonMat(C.hairDark);
  const hairMats = [hOuter, hInner, hOuter];

  // 1) scalp cap, tilted back so the front hairline is high and the back is low
  const capGeo = new THREE.SphereGeometry(R * 1.07, 48, 28, 0, Math.PI * 2, 0, Math.PI * 0.56);
  const cap = toonMesh(capGeo, toonMat(C.hair));
  cap.rotation.x = -0.38;
  hair.add(cap);

  // 2) spiky triangular bangs (7 clumps), slightly flicked outward at the tips
  const SP = 7, A = 1.42;
  const bangs = toonMesh(thickSheet((u, v) => {
    const a = (u - 0.5) * 2 * A;
    const k = tri(u * SP);
    const edge = Math.abs(u - 0.5) * 2;                       // 0 center -> 1 sides
    const tipEl = THREE.MathUtils.degToRad(2 + edge * edge * 22);
    const valEl = THREE.MathUtils.degToRad(30 + edge * 8);
    const bottom = valEl - k * (valEl - tipEl);
    const el = bottom + v * (THREE.MathUtils.degToRad(66) - bottom);
    const r = R * (1.1 + 0.05 * (1 - v) * k);
    return new THREE.Vector3(r * Math.cos(el) * Math.sin(a), r * Math.sin(el), r * Math.cos(el) * Math.cos(a));
  }, { nu: SP * 10, nv: 10, thickness: 0.035 }), [toonMat('#ffffff', { map: bangTex }), hInner, toonMat(C.hair)]);
  hair.add(bangs);

  // radius profile for the long hair: hugs the skull, flares over the shoulders
  const longR = (y) => {
    const skull = Math.sqrt(Math.max(0, (R * 1.1) ** 2 - Math.min(y, R * 1.05) ** 2));
    const flare = 0.52 + 0.06 * smooth(-0.3, -0.8, y) - 0.03 * smooth(-0.9, -1.5, y);
    return y > -0.2 ? Math.max(skull, 0.0) : THREE.MathUtils.lerp(skull, flare, smooth(-0.2, -0.55, y));
  };

  // 3) back curtain: long straight hair down to the waist, dark red inside
  const back = toonMesh(thickSheet((u, v) => {
    const a = Math.PI + (u - 0.5) * 2 * THREE.MathUtils.degToRad(98);
    const yb = -1.42 - 0.07 * tri(u * 9) - 0.08 * Math.sin(u * Math.PI);
    const y = yb + v * (R * 1.0 - yb);
    const r = longR(y);
    const zs = y < -0.2 ? THREE.MathUtils.lerp(1, 0.82, smooth(-0.2, -0.6, y)) : 1;
    return new THREE.Vector3(r * Math.sin(a), y, r * Math.cos(a) * zs);
  }, { nu: 48, nv: 36, thickness: 0.04 }), hairMats);
  hair.add(back);

  // 4) side locks framing the face, falling in front of the shoulders to the waist
  for (const side of [1, -1]) {
    const lock = toonMesh(thickSheet((u, v) => {
      const a0 = THREE.MathUtils.degToRad(52), a1 = THREE.MathUtils.degToRad(100);
      const a = side * (a0 + u * (a1 - a0));
      const yb = -1.25 - 0.16 * tri(u * 1.0) + 0.05 * u;
      const y = yb + v * (R * 0.95 - yb);
      const r = longR(y) * 1.0 + 0.022;
      // locks curve slightly forward as they fall
      const fwd = 0.07 * smooth(-0.35, -1.0, y);
      return new THREE.Vector3(r * Math.sin(a), y, r * Math.cos(a) + fwd);
    }, { nu: 16, nv: 30, thickness: 0.04, flip: side }), hairMats);
    hair.add(lock);
  }

  // 5) ahoge: one curled antenna strand
  const ahogeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, R * 1.0, 0.02), new THREE.Vector3(0.0, R * 1.22, 0.04),
    new THREE.Vector3(0.03, R * 1.42, 0.04), new THREE.Vector3(0.1, R * 1.5, 0.03),
    new THREE.Vector3(0.15, R * 1.42, 0.02), new THREE.Vector3(0.13, R * 1.33, 0.02),
  ]);
  const ahoge = toonMesh(new THREE.TubeGeometry(ahogeCurve, 40, 0.022, 8, false), toonMat(C.hair), { outlineScale: 0.8 });
  hair.add(ahoge);

  // 6) navy headband arching over the top, just behind the bangs
  const band = toonMesh(new THREE.TorusGeometry(R * 1.13, 0.032, 10, 64, Math.PI * 1.05), toonMat(C.band));
  band.rotation.set(0.62, 0, -0.025 * Math.PI);
  hair.add(band); if (opts.headband === false) band.visible = false;

  const outfit = CHEER_OUTFITS.includes(opts.outfit) ? opts.outfit : 'cheer';
  let wedding = null, dyn = [], skirtFollow = null;
  if (outfit === 'casual') { const r = buildCasualOutfit(J, p, opts.outfitColors); skirtFollow = { mesh: r.skirt, top: 0.05, hem: -0.82 }; }
  else if (outfit === 'wedding') {
    band.visible = false;                         // pearl comb takes the headband's place
    wedding = buildWeddingOutfit(J, p, opts.outfitColors);
    dyn = [...buildStormWisps(hair, hOuter), buildVeil(hair, R, { colors: opts.outfitColors, combR: 1.17 })];
  }
  else {
  // ---------------- torso: sleeveless cheer top ----------------
  const T = p.torsoLen;
  const topTex = canvasTex(1024, 1024, (ctx, w, h) => {
    resetSeed(9);
    ctx.fillStyle = C.uniform; ctx.fillRect(0, 0, w, h);
    const cx = w * 0.5;
    // V collar: red band, white stripe, red band (top of texture = top of torso)
    const V = (off, color, width) => inkPath(ctx, [[cx - 150 - off, h * 0.06], [cx, h * 0.30 + off * 1.2], [cx + 150 + off, h * 0.06]], { width, color, jitter: 1.5 });
    V(30, C.red, 34); V(0, C.uniform, 10); V(-24, C.red, 22);
    // red trim around the neckline back
    ctx.fillStyle = C.red; ctx.fillRect(0, 0, w, h * 0.035);
    // cursive "C" logo (opens to the right), with a little top curl
    ctx.save(); ctx.translate(cx, h * 0.52);
    const cPts = curve(t => { const a = 0.28 * Math.PI + t * 1.5 * Math.PI; return [Math.cos(a) * 66, Math.sin(a) * 90]; }, 32);
    inkPath(ctx, cPts, { width: 30, color: C.red, jitter: 1 });
    inkPath(ctx, [[cPts[cPts.length - 1][0], cPts[cPts.length - 1][1]], [cPts[cPts.length - 1][0] + 22, cPts[cPts.length - 1][1] + 4], [cPts[cPts.length - 1][0] + 26, cPts[cPts.length - 1][1] + 26]], { width: 16, color: C.red });
    ctx.restore();
    // waist stripe
    ctx.fillStyle = C.red; ctx.fillRect(0, h * 0.94, w, h * 0.06);
  });
  const torso = latheBody([
    [0.0, 0.0], [0.235, 0.0], [0.245, 0.15], [0.255, 0.45], [0.27, 0.72], [0.265, 0.86], [0.22, 0.95], [0.1, 1.0], [0.0, 1.0],
  ].map(([r, y]) => [r, y * T]), toonMat('#ffffff', { map: topTex }), { zScale: 0.72 });
  torso.position.y = -T * 0.5;
  J.chest.add(torso);

  // ---------------- skirt: pleated, two red hem bands, red waistband ----------------
  const skirtTex = canvasTex(1024, 512, (ctx, w, h) => {
    resetSeed(21);
    ctx.fillStyle = C.uniform; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = C.red;
    ctx.fillRect(0, 0, w, h * 0.09);                 // waistband (top)
    ctx.fillRect(0, h * 0.68, w, h * 0.09);          // hem band 1
    ctx.fillRect(0, h * 0.84, w, h * 0.09);          // hem band 2
    for (let i = 0; i < 24; i++) inkPath(ctx, [[i / 24 * w, h * 0.3], [i / 24 * w + 4, h]], { width: 2.5, color: '#c9c2bb', jitter: 1 });
  });
  const pleats = 24;
  const skirt = latheBody([[0.0, -0.52], [0.43, -0.52], [0.42, -0.5], [0.27, -0.06], [0.245, 0.02], [0.0, 0.02]],
    toonMat('#ffffff', { map: skirtTex }), { zScale: 0.8, rows: 40, segments: 96, displace: (a, y) => 1 + 0.05 * tri(a / (Math.PI * 2) * pleats) * smooth(0, -0.4, y) });
  skirt.position.y = p.pelvisH;
  J.hips.add(skirt);
  skirtFollow = { mesh: skirt, top: 0.02, hem: -0.52 };

  }

  // ---------------- neck ----------------
  const neck = limb(0.07, 0.06, C.skin, { outline: false });
  neck.position.y = p.neckLen + 0.02;
  J.neck.add(neck);

  // ---------------- arms ----------------
  for (const s of ['L', 'R']) {
    J['shoulder_' + s].add(limb(0.068, p.upperArm, C.skin));
    J['elbow_' + s].add(limb(0.068, p.foreArm - 0.06, C.skin));
    const hand = ball(0.085, C.skin); hand.position.y = -0.03; J['wrist_' + s].add(hand);
  }

  // ---------------- legs, socks, sneakers ----------------
  const sockTex = canvasTex(256, 512, (ctx, w, h) => {
    ctx.fillStyle = C.uniform; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = C.red; ctx.fillRect(0, h * 0.06, w, h * 0.07); ctx.fillRect(0, h * 0.18, w, h * 0.07);
  });
  for (const s of ['L', 'R']) {
    J['hip_' + s].add(limb(0.078, p.thigh, C.skin));
    J['knee_' + s].add(limb(0.078, p.shin, C.skin, { taper: 0.88 }));
    if (outfit === 'wedding') { wedding.shoe(s); continue; }
    if (outfit === 'casual') {
      const shoe = flatShoe(opts.outfitColors); shoe.position.set(0, -p.ankleH, 0.02); J['ankle_' + s].add(shoe);
      continue;
    }
    const sockGeo = new THREE.CylinderGeometry(0.083, 0.08, 0.36, 24, 1, true).translate(0, -0.18, 0);
    const sock = toonMesh(sockGeo, toonMat('#ffffff', { map: sockTex, side: THREE.DoubleSide }));
    sock.position.y = -p.shin + 0.28;
    J['knee_' + s].add(sock);
    const shoe = sneaker({ upper: C.shoe, len: 0.34, w: 0.15, h: 0.13 });
    shoe.position.set(0, -p.ankleH, 0.04);
    J['ankle_' + s].add(shoe);
  }

  const ch = new Character(outfit === 'cheer' ? 'cheerleader' : 'cheerleader_' + outfit, J, face, p, { expression: 'neutral', ...opts });
  ch.outfit = outfit;
  ch.dynamics.push(...dyn);
  if (skirtFollow) ch.dynamics.push(new SkirtDeformer(skirtFollow.mesh, J, { top: skirtFollow.top, hem: skirtFollow.hem }));
  if (opts.pompoms) { ch.attach('pompom', 'wrist_L'); ch.attach('pompom', 'wrist_R'); }
  return ch;
}
