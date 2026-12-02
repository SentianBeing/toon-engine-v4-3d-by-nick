// MC "Nerd": blue beanie (no hair), royal-blue hoodie, navy baggy trousers.
import * as THREE from 'three';
import { inkTorso, inkSleeve, inkLeg } from '../outfits/ink.js';
import { remapV, flattenShoulders } from '../outfits/garment.js';
import { toonMat, toonMesh, canvasTex, inkPath, curve, resetSeed } from '../toon.js';
import { limb, ball, latheBody, ribTexture, sneaker } from '../parts.js';
import { buildRig } from '../rig.js';
import { Face, faceShell } from '../face.js';
import { Character } from '../character.js';
import { buildAnimeHair, bangShadowOutline } from './animehair.js';

export const NERD_COLORS = {
  skin: '#f1f1ee',
  hoodie: '#f28a2e', hoodieDark: '#d0661a', hoodieLine: '#9a4310',
  beanie: '#f5953a', beanieRib: '#c9611b',
  pants: '#1d2d63', pantsLine: '#121c42',
  string: '#f4f4f4', aglet: '#b9c0cc',
  shoe: '#2f63c4',
};

export function createNerd(opts = {}) {
  const C = { ...NERD_COLORS, ...(opts.colors || {}) };
  const p = {
    headR: 0.5, neckLen: 0.07, torsoLen: 0.98, pelvisH: 0.06,
    shoulderX: 0.40, shoulderDrop: 0.13, upperArm: 0.5, foreArm: 0.46,
    hipX: 0.17, thigh: 0.62, shin: 0.6, ankleH: 0.1, restArm: 6, ...(opts.p || {}),
  };
  const J = buildRig(p);

  // ---- head ----
  const head = ball(p.headR, C.skin);
  head.position.y = p.headR * 0.92;
  J.head.add(head);
  const face = new Face('nerd');
  if (opts.hair === 'anime') { face.style = { ...face.style, anim: opts.animFace !== false, hairShadow: { outline: bangShadowOutline() } }; }
  head.add(faceShell(p.headR, face));

  // opts.hair: 'anime' adds spiky brown hair; opts.beanie: false takes the beanie off
  const wantBeanie = opts.beanie !== false;
  if (opts.hair === 'anime') buildAnimeHair(head, p.headR, opts.hairColors, { beanie: wantBeanie });

  // beanie: ribbed dome + thick folded cuff, sits low on the forehead
  const beanie = new THREE.Group();
  const domeTex = ribTexture(C.beanie, C.beanieRib, { ribs: 30 });
  const dome = toonMesh(new THREE.SphereGeometry(p.headR * 1.075, 48, 24, 0, Math.PI * 2, 0, Math.PI * 0.42), toonMat('#ffffff', { map: domeTex }));
  dome.scale.y = 1.12;
  beanie.add(dome);
  const cuffTex = ribTexture(C.beanie, C.beanieRib, { ribs: 44 });
  const cuff = latheBody([
    [1.06, -0.17], [1.11, -0.15], [1.135, -0.08], [1.14, 0.0], [1.13, 0.08], [1.1, 0.15], [1.05, 0.17],
  ].map(([r, y]) => [r * p.headR, y * p.headR]), toonMat('#ffffff', { map: cuffTex }), { zScale: 1.0 });
  cuff.position.y = p.headR * 0.27;
  beanie.add(cuff);
  beanie.position.set(0, p.headR * 0.0, -p.headR * 0.03);
  beanie.rotation.x = -0.18; // tipped back a little so the cuff dips to the brows in front
  if (opts.hair === 'anime') { beanie.rotation.x = -0.52; beanie.scale.setScalar(1.06); beanie.position.set(0, p.headR * 0.04, -p.headR * 0.06); }   // pushed back so the bangs show
  beanie.name = 'beanie'; beanie.visible = wantBeanie;
  head.add(beanie);

  // ---- torso: hoodie ----
  const hoodieTex = canvasTex(1024, 1024, (ctx, w, h) => {
    resetSeed(3);
    ctx.fillStyle = C.hoodie; ctx.fillRect(0, 0, w, h);
    // ribbed hem band (bottom of texture = v=0 = bottom of torso)
    ctx.fillStyle = C.hoodieDark; ctx.fillRect(0, h * 0.9, w, h * 0.1);
    for (let i = 0; i < 70; i++) inkPath(ctx, [[i / 70 * w, h * 0.905], [i / 70 * w, h]], { width: 2, color: C.hoodieLine, jitter: 1 });
    inkPath(ctx, [[0, h * 0.9], [w, h * 0.9]], { width: 7, color: '#121735' });   // inked hem seam (ref)
    // kangaroo pocket (front = u 0.5)
    const cx = w * 0.5, top = h * 0.55, bot = h * 0.87;
    const pts = [[cx - 115, bot], [cx - 115, top + 40], [cx - 70, top], [cx + 70, top], [cx + 115, top + 40], [cx + 115, bot]];
    ctx.fillStyle = C.hoodieDark; ctx.beginPath(); ctx.moveTo(...pts[0]); pts.forEach(q => ctx.lineTo(...q)); ctx.closePath(); ctx.globalAlpha = 0.35; ctx.fill(); ctx.globalAlpha = 1;
    inkPath(ctx, pts, { width: 6, color: '#1b2142' });
    // pocket openings (slanted shading)
    inkPath(ctx, [[cx - 115, top + 40], [cx - 70, top]], { width: 8, color: '#1b2142' });
    inkPath(ctx, [[cx + 115, top + 40], [cx + 70, top]], { width: 8, color: '#1b2142' });
    // side seams
    inkPath(ctx, [[w * 0.25, h * 0.15], [w * 0.25, h * 0.9]], { width: 3, color: C.hoodieDark });
    inkPath(ctx, [[w * 0.75, h * 0.15], [w * 0.75, h * 0.9]], { width: 3, color: C.hoodieDark });
    if (opts.ink !== false) inkTorso(ctx, w, h, C.hoodie, { hem: 0.9, seed: 5 });
  });
  const T = p.torsoLen;
  const torso = latheBody([
    [0.0, -0.02], [0.36, 0.0], [0.4, 0.04], [0.41, 0.3], [0.42, 0.62], [0.42, 0.82], [0.39, 0.91], [0.3, 0.97], [0.18, 1.0], [0.0, 1.0],
  ].map(([r, y]) => [r, y * T]), toonMat('#ffffff', { map: hoodieTex }), { zScale: 0.66 });
  torso.position.y = -T * 0.5 - 0.02;
  J.chest.add(torso);
  // hood collar: thick ring around the neck, bulkier at the back
  const hood = toonMesh(new THREE.TorusGeometry(0.2, 0.085, 16, 40), toonMat(C.hoodie));
  hood.rotation.x = Math.PI / 2 - 0.15; hood.scale.set(1.05, 1.0, 0.85); hood.position.set(0, T * 0.5, -0.03);
  J.chest.add(hood);
  const hoodBack = toonMesh(new THREE.SphereGeometry(0.24, 24, 16), toonMat(C.hoodieDark));
  hoodBack.scale.set(1.2, 0.8, 0.6); hoodBack.position.set(0, T * 0.4, -0.26);
  J.chest.add(hoodBack);
  // drawstrings with metal aglets
  for (const sx of [-1, 1]) {
    const g = new THREE.Group();
    const str = toonMesh(new THREE.CylinderGeometry(0.014, 0.014, 0.3, 8).translate(0, -0.15, 0), toonMat(C.string), { outlineScale: 1 });
    const tip = toonMesh(new THREE.CylinderGeometry(0.018, 0.018, 0.05, 8).translate(0, -0.325, 0), toonMat(C.aglet), { outlineScale: 1 });
    const eye = toonMesh(new THREE.TorusGeometry(0.019, 0.006, 8, 18), toonMat('#e9ecf2', { soft: true }), { outlineScale: 0.7 }); eye.position.set(0, 0.016, 0.004); g.add(str, tip, eye);   // eyelet (ref)
    g.position.set(sx * 0.085, T * 0.43, 0.25);
    g.rotation.z = sx * 0.06; g.rotation.x = -0.12;
    J.chest.add(g);
  }

  // ---- neck ----
  const neck = limb(0.085, 0.06, C.skin, { outline: false });
  neck.position.y = p.neckLen + 0.02;
  J.neck.add(neck);

  // ---- arms: fat sleeves, darker cuffs, ball hands ----
  for (const s of ['L', 'R']) {
    const slv = (at) => toonMat('#ffffff', { map: canvasTex(256, 512, (ctx, w, h) => { ctx.fillStyle = C.hoodie; ctx.fillRect(0, 0, w, h); if (opts.ink !== false) inkSleeve(ctx, w, h, C.hoodie, at, { seed: 9 }); }) });
    const up = remapV(limb(0.125, p.upperArm, null, { mat: slv('bottom') })); J['shoulder_' + s].add(up);
    const fo = remapV(limb(0.118, p.foreArm - 0.08, null, { mat: slv('top') })); J['elbow_' + s].add(fo);
    const cuffM = limb(0.112, 0.04, C.hoodieDark); cuffM.position.y = -(p.foreArm - 0.08); J['elbow_' + s].add(cuffM);
    const hand = ball(0.1, C.skin); hand.position.y = -0.04; J['wrist_' + s].add(hand);
  }

  if (opts.shoulders !== 'round') flattenShoulders(J);
  // ---- legs: baggy trousers (slightly flared), sneakers ----
  const pantsTexFor = (part) => canvasTex(256, 512, (ctx, w, h) => {
    ctx.fillStyle = C.pants; ctx.fillRect(0, 0, w, h);
    inkPath(ctx, [[w * 0.5, 0], [w * 0.5, h]], { width: 3, color: C.pantsLine });
    if (opts.ink !== false) inkLeg(ctx, w, h, C.pants, part, { seed: 4 });
  });
  const pantsTex = pantsTexFor('thigh'), shinTex = pantsTexFor('shin');
  const pelvis = latheBody([[0, -0.1], [0.3, -0.08], [0.34, 0.0], [0.36, 0.12], [0.0, 0.14]], toonMat(C.pants), { zScale: 0.66 });
  pelvis.position.y = 0;
  J.hips.add(pelvis);
  for (const s of ['L', 'R']) {
    J['hip_' + s].add(remapV(limb(0.15, p.thigh, null, { mat: toonMat('#ffffff', { map: pantsTex }) })));
    J['knee_' + s].add(remapV(limb(0.15, p.shin - 0.02, null, { mat: toonMat('#ffffff', { map: shinTex }), taper: 1.12 })));
    const shoe = sneaker({ upper: C.shoe, len: 0.4, w: 0.2, h: 0.15 });
    shoe.position.set(0, -p.ankleH, 0.03);
    J['ankle_' + s].add(shoe);
  }

  const ch = new Character('nerd', J, face, p, opts);
  ch.beanie = beanie;
  return ch;
}
