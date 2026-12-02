// Messy-haired blonde: long wavy, slightly messy blonde hair with choppy bangs and flyaway strands,
// a royal-blue snapback worn backwards (strap + holes over the forehead, brim at the back),
// a puffy red varsity jacket (white-striped ribbed collar / cuffs / hem) open over a white tee,
// blue jeans with rolled cuffs, white sneakers. Same slim body + anime face family as the cheerleader rig.
import * as THREE from 'three';
import { toonMat, toonMesh, canvasTex, inkPath, resetSeed } from '../toon.js';
import { limb, ball, latheBody, thickSheet, hairTexture, sneaker } from '../parts.js';
import { buildRig } from '../rig.js';
import { Face, faceShell } from '../face.js';
import { Character } from '../character.js';

export const BLONDE_COLORS = {
  skin: '#f2f2ef',
  hair: '#f3c63f', hairDark: '#cf9324', hairLight: '#fff0a0', hairLine: '#a8721a',
  cap: '#2d3fae', capDark: '#1f2d82', capLine: '#141c5a',
  jacket: '#e2342a', jacketDark: '#b5221c', jacketLine: '#7a1410', rib: '#f6f4ef', tee: '#f7f7f4',
  denim: '#4a74c0', denimDark: '#36589a', denimLine: '#2a4478', cuff: '#7d9fd8',
  shoe: '#f4f5f7', shoeAccent: '#e2342a',
  sweater: '#3f9a92', sweaterDark: '#2c7570', duck: '#f7cc3a', beak: '#f08a24', duckLine: '#1b2142',
};

const tri = (x) => 1 - Math.abs(2 * (x - Math.floor(x)) - 1);
const smooth = (a, b, x) => { const t = THREE.MathUtils.clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const hash = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };   // 0..1, deterministic
const D = THREE.MathUtils.degToRad;

export function createBlonde(opts = {}) {
  const C = { ...BLONDE_COLORS, ...(opts.colors || {}) };
  const p = {
    headR: 0.5, neckLen: 0.1, torsoLen: 0.7, pelvisH: 0.04,
    shoulderX: 0.25, shoulderDrop: 0.09, upperArm: 0.46, foreArm: 0.42,
    hipX: 0.11, thigh: 0.86, shin: 0.84, ankleH: 0.09, restArm: 11, ...(opts.p || {}),
  };
  const J = buildRig(p);
  const R = p.headR;

  // ---------------- head + face ----------------
  const head = ball(R, C.skin); head.position.y = R * 0.92; J.head.add(head);
  const face = new Face({
    eyeX: 0.3, eyeY: -0.17, eyeR: 0.09, eyeType: 'anime', irisDark: '#3a1d5c', irisLight: '#9b6ad8',
    browY: 0.06, browLen: 0.105, mouthY: -0.47, mouthW: 0.13, blushX: 0.5, blushY: -0.36, blushDefault: 0.6, lashes: true,
  });
  head.add(faceShell(R, face));

  // ---------------- hair (messy) ----------------
  const hair = new THREE.Group(); hair.name = 'hair'; head.add(hair);
  const hTex = hairTexture(C.hair, C.hairLine, C.hairLight, { strands: 14, seed: 23 }); hTex.wrapS = hTex.wrapT = THREE.RepeatWrapping;
  const hOuter = toonMat('#ffffff', { map: hTex, soft: true }), hInner = toonMat(C.hairDark), hairMats = [hOuter, hInner, hOuter];
  const bangTex = canvasTex(1024, 256, (ctx, w, h) => {
    resetSeed(91); ctx.fillStyle = C.hair; ctx.fillRect(0, 0, w, h);
    for (let k = 0; k <= 9; k++) inkPath(ctx, [[k / 9 * w, h], [k / 9 * w + 10 - hash(k) * 20, h * 0.3]], { width: 5, color: C.hairLine, jitter: 3 });
    for (let k = 0; k < 9; k++) inkPath(ctx, [[(k + 0.5) / 9 * w, h * 0.95], [(k + 0.5) / 9 * w - 8, h * 0.5]], { width: 3, color: C.hairLine, jitter: 3 });
    ctx.fillStyle = C.hairLight; ctx.globalAlpha = 0.55; for (let k = 0; k < 9; k++) ctx.fillRect((k + 0.3) / 9 * w, h * 0.12, 7, h * 0.32);
  });

  // 1) scalp cap (mostly hidden by the snapback)
  const scalp = toonMesh(new THREE.SphereGeometry(R * 1.07, 48, 28, 0, Math.PI * 2, 0, Math.PI * 0.56), toonMat(C.hair)); scalp.rotation.x = -0.38; hair.add(scalp);

  // 2) choppy, uneven bangs: 9 clumps of different lengths, tips flicked in different directions
  const SP = 9, A = 1.45;
  const bangs = toonMesh(thickSheet((u, v) => {
    const ci = Math.min(SP - 1, Math.floor(u * SP)), k = tri(u * SP), edge = Math.abs(u - 0.5) * 2;
    const len = 0.75 + 0.5 * hash(ci + 3);                                        // per-clump length
    const tipEl = D(-4 + edge * edge * 26 + (1 - len) * 18), valEl = D(30 + edge * 8);
    const bottom = valEl - k * (valEl - tipEl);
    const el = bottom + v * (D(64) - bottom);
    const sway = (hash(ci + 11) - 0.5) * 0.22 * (1 - v) * k;                       // tips flick sideways
    const a = (u - 0.5) * 2 * A + sway;
    const r = R * (1.1 + 0.06 * (1 - v) * k);
    return new THREE.Vector3(r * Math.cos(el) * Math.sin(a), r * Math.sin(el), r * Math.cos(el) * Math.cos(a));
  }, { nu: SP * 10, nv: 10, thickness: 0.035 }), [toonMat('#ffffff', { map: bangTex }), hInner, toonMat(C.hair)]);
  hair.add(bangs);

  // volume profile: hugs the skull, then puffs out wide (messy) over the shoulders
  const longR = (y) => {
    const skull = Math.sqrt(Math.max(0, (R * 1.12) ** 2 - Math.min(y, R * 1.05) ** 2));
    const flare = 0.6 + 0.07 * smooth(-0.3, -0.8, y) - 0.02 * smooth(-0.9, -1.4, y);
    return y > -0.2 ? skull : THREE.MathUtils.lerp(skull, flare, smooth(-0.2, -0.55, y));
  };
  const wave = (y, u, s = 1) => 0.035 * Math.sin(y * 9 + u * 17 * s) * smooth(-0.15, -0.6, y);

  // 3) back mass: long wavy hair to mid-back with a ragged, uneven bottom edge
  const back = toonMesh(thickSheet((u, v) => {
    const a = Math.PI + (u - 0.5) * 2 * D(102);
    const ci = Math.floor(u * 7);
    const yb = -1.3 - 0.07 * tri(u * 7) * (0.6 + 0.8 * hash(ci)) - 0.07 * Math.sin(u * Math.PI);
    const y = yb + v * (R * 1.0 - yb);
    const r = longR(y) + wave(y, u);
    const zs = y < -0.2 ? THREE.MathUtils.lerp(1, 0.85, smooth(-0.2, -0.6, y)) : 1;
    return new THREE.Vector3(r * Math.sin(a), y, r * Math.cos(a) * zs);
  }, { nu: 56, nv: 40, thickness: 0.045 }), hairMats);
  hair.add(back);

  // 4) wavy side locks over the shoulders, ends curling outward, one side longer (messy asymmetry)
  for (const side of [1, -1]) {
    const lenK = side > 0 ? 1.0 : 0.88;
    const lock = toonMesh(thickSheet((u, v) => {
      const a = side * (D(62) + u * D(52));
      const yb = (-1.2 - 0.18 * tri(u * 2)) * lenK;
      const y = yb + v * (R * 0.95 - yb);
      const r = longR(y) + 0.025 + wave(y, u, side) * 1.3;
      const fwd = 0.08 * smooth(-0.35, -1.0, y), out = 0.09 * smooth(-0.8, -1.25, y);   // curl out at the ends
      return new THREE.Vector3((r + out) * Math.sin(a), y, (r + out) * Math.cos(a) + fwd);
    }, { nu: 18, nv: 32, thickness: 0.04, flip: side }), hairMats);
    hair.add(lock);
  }

  // 5) flyaway strands: thin curved wisps poking out of the mass
  const wispMat = toonMat(C.hair);
  const wisps = [[-0.62, -0.75, 0.05, -0.8, -0.7, 0.12, 0.85],
    [0.64, -0.85, 0.0, 0.82, -0.8, 0.08, 0.85], [-0.3, -1.25, -0.35, -0.42, -1.38, -0.4, 0.8], [0.32, -1.22, -0.38, 0.45, -1.35, -0.42, 0.8]];
  for (const [x0, y0, z0, x1, y1, z1, s] of wisps) {
    const mid = new THREE.Vector3((x0 + x1) / 2, (y0 + y1) / 2 + 0.06, (z0 + z1) / 2);
    const cv = new THREE.QuadraticBezierCurve3(new THREE.Vector3(x0, y0, z0), mid, new THREE.Vector3(x1, y1, z1));
    hair.add(toonMesh(new THREE.TubeGeometry(cv, 16, 0.016 * s, 6, false), wispMat, { outlineScale: 0.7 }));
  }

  // ---------------- snapback cap, worn backwards ----------------
  const cap = new THREE.Group(); cap.name = 'cap'; hair.add(cap);
  const CR = R * 1.24;
  const capTex = canvasTex(1024, 512, (ctx, w, h) => {
    ctx.fillStyle = C.cap; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 6; i++) inkPath(ctx, [[i / 6 * w, 0], [i / 6 * w, h]], { width: 4, color: C.capDark });   // panel seams
    ctx.fillStyle = C.capDark; ctx.fillRect(0, h * 0.92, w, h * 0.08);                                               // sweatband edge
  });
  const dome = toonMesh(new THREE.SphereGeometry(CR, 48, 24, 0, Math.PI * 2, 0, Math.PI * 0.44), toonMat('#ffffff', { map: capTex }));
  cap.add(dome);
  const btn = toonMesh(new THREE.SphereGeometry(0.045, 12, 8), toonMat(C.capDark), { outlineScale: 0.7 }); btn.position.y = CR; cap.add(btn);
  // the brim sits at the BACK (cap worn backwards), slightly drooping
  const ri = CR * 0.94, ro = CR + 0.27, a0 = Math.PI * 0.24, a1 = Math.PI * 0.76;
  const shape = new THREE.Shape(); shape.absarc(0, 0, ro, a0, a1, false); shape.absarc(0, 0, ri, a1, a0, true);
  const brimGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.035, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 2, curveSegments: 40 });
  brimGeo.rotateX(-Math.PI / 2); brimGeo.scale(1, 1, 1.1);          // shape +y -> -z (back of the head)
  const brim = toonMesh(brimGeo, toonMat(C.cap)); brim.position.y = CR * Math.cos(Math.PI * 0.42) - 0.01; brim.rotation.x = 0.1; cap.add(brim);
  // the snapback strap arch + holes, now over the forehead
  const elFront = Math.PI * 0.42;                                      // rim angle from the top
  const strap = toonMesh(new THREE.TorusGeometry(0.17, 0.028, 8, 24, Math.PI), toonMat(C.capLine), { outlineScale: 0.6 });
  strap.position.set(0, CR * Math.cos(elFront) + 0.02, CR * Math.sin(elFront) * 0.98); strap.rotation.x = -0.35; cap.add(strap);
  const holeMat = new THREE.MeshBasicMaterial({ color: '#0d1238', side: THREE.DoubleSide });
  for (let i = 0; i < 4; i++) {   // adjustment holes sit ON the strap
    const hole = new THREE.Mesh(new THREE.CircleGeometry(0.014, 10), holeMat), a = Math.PI * (0.3 + i * 0.13);
    hole.position.set(Math.cos(a) * 0.17, Math.sin(a) * 0.17, 0.03); strap.add(hole);
  }
  cap.rotation.x = -0.36;   // tilted back: high over the bangs, low at the nape
  if (opts.cap === false) cap.visible = false;

  // ---------------- outfits ----------------
  //   opts.outfit: 'jacket' (red varsity over a white tee, default) | 'duck' (thrift-store duck sweater)
  //                | 'duckJacket' (duck sweater with the red jacket open over it) | 'hoodie' (Jake's XXL hoodie, knee length)
  const OUT = opts.outfit || 'jacket';
  const T = p.torsoLen;
  const ribStripes = (ctx, w, y0, y1) => { ctx.fillStyle = C.jacketDark; ctx.fillRect(0, y0, w, y1 - y0); ctx.fillStyle = C.rib; const hh = (y1 - y0); ctx.fillRect(0, y0 + hh * 0.3, w, hh * 0.13); ctx.fillRect(0, y0 + hh * 0.58, w, hh * 0.13); };
  const knit = (ctx, w, h, col, dark) => {   // chunky knit: vertical cable columns + little V stitches
    ctx.fillStyle = col; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 26; i++) { const x = (i + 0.5) / 26 * w; inkPath(ctx, [[x, 0], [x + 2, h]], { width: 2.5, color: dark, jitter: 1.2 }); }
    ctx.globalAlpha = 0.35; ctx.strokeStyle = dark; ctx.lineWidth = 2;
    for (let i = 0; i < 26; i++) for (let j = 0; j < 30; j++) { const x = (i + 0.5) / 26 * w, y = (j + 0.5) / 30 * h; ctx.beginPath(); ctx.moveTo(x - 8, y - 5); ctx.lineTo(x, y + 4); ctx.lineTo(x + 8, y - 5); ctx.stroke(); }
    ctx.globalAlpha = 1;
  };
  const duck = (ctx, cx, cy, sc) => {   // the duck: round yellow body + head, orange beak, dot eye, wing arc
    const L = C.duckLine;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(sc, sc * 2.1);
    inkPath(ctx, [[-120, 20], [-60, -40], [60, -36], [118, 10], [86, 66], [-70, 70], [-122, 40]], { width: 7, close: true, fill: C.duck, color: L, jitter: 1.5 });
    ctx.fillStyle = C.duck; ctx.strokeStyle = L; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(66, -78, 52, 0, 7); ctx.fill(); ctx.stroke();
    inkPath(ctx, [[110, -86], [160, -70], [112, -58]], { width: 6, close: true, fill: C.beak, color: L });
    ctx.fillStyle = L; ctx.beginPath(); ctx.arc(80, -90, 8, 0, 7); ctx.fill();
    inkPath(ctx, [[-50, 10], [0, 40], [40, 8]], { width: 6, color: L, jitter: 1 });
    inkPath(ctx, [[-122, 40], [-150, 18], [-118, 22]], { width: 6, close: true, fill: C.duck, color: L });
    ctx.restore();
  };
  const knitRib = (ctx, w, y0, y1, col, dark) => { ctx.fillStyle = dark; ctx.fillRect(0, y0, w, y1 - y0); ctx.fillStyle = col; for (let i = 0; i < 80; i++) ctx.fillRect(i / 80 * w, y0, w / 160, y1 - y0); };

  if (OUT === 'hoodie') {
    // Jake's XXL hoodie: a tent from the shoulders to the knees, sleeves past the hands, big hood, kangaroo pocket, WESTBROOK
    const len = T * 0.5 + p.pelvisH + p.thigh * 0.85;      // chest joint -> hem just above the knees
    const hTexH = canvasTex(1024, 1024, (ctx, w, h) => {
      resetSeed(61); ctx.fillStyle = C.jacket; ctx.fillRect(0, 0, w, h);
      const cx = w * 0.5;
      for (let i = 0; i < 9; i++) inkPath(ctx, [[cx - 330 + i * 82, h * 0.4], [cx - 345 + i * 86, h * 0.92]], { width: 2, color: C.jacketDark, jitter: 3 });
      inkPath(ctx, [[cx - 190, h * 0.52], [cx + 190, h * 0.52], [cx + 230, h * 0.74], [cx - 230, h * 0.74]], { width: 5, close: true, fill: C.jacket, color: C.jacketLine });
      ctx.fillStyle = C.rib; ctx.save(); ctx.translate(cx, h * 0.3); ctx.scale(1, 2); ctx.font = 'bold 70px Arial Black, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('WOLVES', 0, 0); ctx.restore();
      ctx.fillRect(cx - 34, h * 0.03, 6, h * 0.16); ctx.fillRect(cx + 28, h * 0.03, 6, h * 0.14);
      knitRib(ctx, w, h * 0.95, h, C.jacket, C.jacketDark);
    });
    const torso = latheBody([
      [0.0, -len], [0.4, -len], [0.43, -len + 0.06], [0.4, -T * 0.6], [0.34, -T * 0.1], [0.33, T * 0.3], [0.3, T * 0.42], [0.18, T * 0.5], [0.0, T * 0.51],
    ], toonMat('#ffffff', { map: hTexH }), { zScale: 0.78, rows: 40, displace: (a, y) => 1 + 0.035 * Math.sin(a * 7) * smooth(0, -len, y) });
    J.chest.add(torso);
    const hood = toonMesh(new THREE.TorusGeometry(0.22, 0.1, 16, 40), toonMat(C.jacket)); hood.rotation.x = Math.PI / 2 - 0.2; hood.scale.set(1.15, 1.0, 0.9); hood.position.set(0, T * 0.5, -0.06); J.chest.add(hood);
    const hoodBack = toonMesh(new THREE.SphereGeometry(0.3, 20, 14), toonMat(C.jacketDark)); hoodBack.scale.set(1.0, 0.75, 0.55); hoodBack.position.set(0, T * 0.42, -0.24); J.chest.add(hoodBack);
    for (const s of ['L', 'R']) {
      const sh = toonMesh(new THREE.SphereGeometry(1, 24, 16), toonMat(C.jacket)); sh.scale.set(0.17, 0.16, 0.16); sh.position.y = -0.05; J['shoulder_' + s].add(sh);
      J['shoulder_' + s].add(limb(0.13, p.upperArm, C.jacket));
      J['elbow_' + s].add(limb(0.125, p.foreArm + 0.06, C.jacket, { taper: 1.08 }));
      const hand = ball(0.07, C.skin); hand.position.y = -0.1; J['wrist_' + s].add(hand);
    }
  } else {
    const sweater = OUT === 'duck' || OUT === 'duckJacket', open = OUT === 'jacket' || OUT === 'duckJacket';
    const jTex = canvasTex(1024, 1024, (ctx, w, h) => {
      resetSeed(57);
      const cx = w * 0.5;
      if (sweater) {
        knit(ctx, w, h, C.sweater, C.sweaterDark);
        duck(ctx, cx, h * 0.47, open ? 0.62 : 1.05);
        knitRib(ctx, w, h * 0.9, h, C.sweater, C.sweaterDark);
      } else { ctx.fillStyle = C.tee; ctx.fillRect(0, 0, w, h); }
      if (open) {
        const gap = sweater ? 150 : 64;
        ctx.fillStyle = C.jacket; ctx.fillRect(0, 0, cx - gap, h); ctx.fillRect(cx + gap, 0, w - cx - gap, h);
        for (const s of [-1, 1]) inkPath(ctx, [[cx + s * gap, h * 0.02], [cx + s * (gap + 6), h * 0.9]], { width: 5, color: C.jacketLine, jitter: 1.5 });
        for (const s of [-1, 1]) inkPath(ctx, [[cx + s * (gap + 28), h * 0.05], [cx + s * (gap + 32), h * 0.9]], { width: 2.5, color: C.jacketDark, jitter: 1 });
        for (const dx of [-300, 300]) inkPath(ctx, [[cx + dx, h * 0.12], [cx + dx * 1.05, h * 0.88]], { width: 3, color: C.jacketDark, jitter: 2 });
        ctx.save(); ctx.beginPath(); ctx.rect(0, h * 0.88, cx - gap, h); ctx.rect(cx + gap, h * 0.88, w, h); ctx.clip(); ribStripes(ctx, w, h * 0.88, h); ctx.restore();
        if (sweater) { ctx.fillStyle = C.rib; ctx.font = 'bold 120px Arial Black, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('W', cx - 300, h * 0.42); }
      }
    });
    const bulk = sweater ? 1.04 : 1;
    const torso = latheBody([
      [0.0, -0.04], [0.27, -0.04], [0.285, 0.12], [0.295, 0.45], [0.31, 0.72], [0.3, 0.86], [0.24, 0.96], [0.1, 1.01], [0.0, 1.01],
    ].map(([r, y]) => [r * bulk, y * T]), toonMat('#ffffff', { map: jTex }), { zScale: 0.74 });
    torso.position.y = -T * 0.5; J.chest.add(torso);
    const ribTex = canvasTex(256, 128, (ctx, w, h) => open ? ribStripes(ctx, w, 0, h) : knitRib(ctx, w, 0, h, C.sweater, C.sweaterDark));
    const collar = toonMesh(new THREE.TorusGeometry(0.13, 0.045, 10, 32), toonMat('#ffffff', { map: ribTex }), { outlineScale: 0.8 });
    collar.rotation.x = Math.PI / 2 - 0.25; collar.position.set(0, T * 0.5, -0.01); collar.scale.set(1.05, 1, 0.85); J.chest.add(collar);
    const slv = open ? C.jacket : C.sweater;
    for (const s of ['L', 'R']) {
      const sh = toonMesh(new THREE.SphereGeometry(1, 24, 16), toonMat(slv)); sh.scale.set(open ? 0.135 : 0.12, 0.14, 0.13); sh.position.y = -0.05; J['shoulder_' + s].add(sh);
      J['shoulder_' + s].add(limb(open ? 0.098 : 0.094, p.upperArm, slv));
      J['elbow_' + s].add(limb(open ? 0.092 : 0.09, p.foreArm - 0.1, slv, { taper: 0.92 }));
      const cuff = toonMesh(new THREE.CylinderGeometry(0.082, 0.08, 0.09, 20, 1, true), open ? toonMat('#ffffff', { map: ribTex, side: THREE.DoubleSide }) : toonMat(C.sweaterDark, { side: THREE.DoubleSide }), { outlineScale: 0.7 });
      cuff.position.y = -(p.foreArm - 0.07); J['elbow_' + s].add(cuff);
      const hand = ball(0.085, C.skin); hand.position.y = -0.03; J['wrist_' + s].add(hand);
    }
  }

  // ---------------- neck ----------------
  const neck = limb(0.07, 0.06, C.skin, { outline: false }); neck.position.y = p.neckLen + 0.02; J.neck.add(neck);

  // ---------------- jeans with rolled cuffs, white sneakers ----------------
  const pel = latheBody([[0, -0.12], [0.2, -0.1], [0.245, 0.0], [0.25, 0.1], [0, 0.12]], toonMat(C.denim), { zScale: 0.7 }); J.hips.add(pel);
  for (const s of ['L', 'R']) {
    J['hip_' + s].add(limb(0.1, p.thigh, C.denim));
    J['knee_' + s].add(limb(0.094, p.shin - 0.06, C.denim, { taper: 1.02 }));
    const roll = toonMesh(new THREE.CylinderGeometry(0.104, 0.104, 0.08, 20), toonMat(C.cuff), { outlineScale: 0.8 }); roll.position.y = -(p.shin - 0.1); J['knee_' + s].add(roll);
    const shoe = sneaker({ upper: C.shoe, sole: '#e6e8ee', lace: C.shoeAccent, len: 0.34, w: 0.155, h: 0.13 }); shoe.position.set(0, -p.ankleH, 0.04); J['ankle_' + s].add(shoe);
  }

  const ch = new Character('blonde', J, face, p, { expression: 'neutral', ...opts });
  ch.cap = cap;
  const longParts = hair.children.filter(m => m !== scalp && m !== bangs && m !== cap);
  ch.setHairLength = (k) => { for (const m of longParts) { m.scale.y = k; m.position.y = R * (1 - k) * 0.95; m.scale.x = m.scale.z = 1 - (1 - k) * 0.08; } };   // 1 = full, ~0.35 = short
  return ch;
}
