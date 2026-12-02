// Anime "2D-look" hair for girls: every mass is built from cel-shaded clumps (pointed blades) with inked strand
// lines, a hard two-tone ramp, a dark underside, an "angel ring" shine band across the crown, and a drawn
// cel shadow under the fringe (returned as `shadow`, fed into the face layer).
//   buildGirlHair(head, R, style, colors) -> { hair, shadow }
//   styles: longStraight | twinTails | ponytail | bob | wavyLong | sideBun | hime
import * as THREE from 'three';
import { toonMat, toonMesh, canvasTex, inkPath, resetSeed, rand, curve, REF } from '../toon.js';
import { thickSheet, ball } from '../parts.js';

export const GIRL_STYLES = ['softBangs', 'refWavy', 'longStraight', 'twinTails', 'ponytail', 'bob', 'wavyLong', 'sideBun', 'hime', 'sweptLong', 'goldCurls'];
const D = (deg) => deg * Math.PI / 180;
const sph = (el, az, r) => new THREE.Vector3(r * Math.cos(D(el)) * Math.sin(D(az)), r * Math.sin(D(el)), r * Math.cos(D(el)) * Math.cos(D(az)));
const hexMix = (a, b, t) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString();

// clump texture: flat base, darker tip third (cel step, not a smooth gradient), inked strands converging to the tip
function clumpTex(C, seed, { shine = false, fine = false } = {}) {
  if (fine) return fineTex(C, seed);
  return canvasTex(256, 512, (ctx, w, h) => {
    resetSeed(seed);
    ctx.fillStyle = C.hair; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = C.hairDark; ctx.globalAlpha = 0.55;                   // hard-edged shade step near the tip (canvas y=0 = tip)
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(w, 0); ctx.lineTo(w, h * 0.2); for (let k = 6; k >= 0; k--) ctx.lineTo(k / 6 * w, h * (0.16 + 0.08 * (k % 2))); ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 1;
    for (const x of [0.28, 0.5, 0.72]) inkPath(ctx, [[x * w, h], [x * w + (0.5 - x) * w * 0.4, h * 0.5], [w * 0.5 + (rand() - 0.5) * 12, h * 0.04]], { width: REF ? 5 : 2.6, color: REF ? C.hairLight + 'cc' : C.hairLine, jitter: 1 });   // REF: lighter sheen strands
    if (shine) { ctx.fillStyle = C.hairLight; ctx.globalAlpha = 0.8; ctx.fillRect(w * 0.2, h * 0.7, w * 0.6, h * 0.05); }
  });
}

// 'sweptLong' clump texture: many fine strand lines (darker + a few bright), cel step at the tip, soft root shade
function fineTex(C, seed) {
  return canvasTex(256, 1024, (ctx, w, h) => {
    resetSeed(seed);
    ctx.fillStyle = C.hair; ctx.fillRect(0, 0, w, h);
    const g = ctx.createLinearGradient(0, h, 0, h * 0.78); g.addColorStop(0, C.hairDark + '88'); g.addColorStop(1, C.hairDark + '00'); ctx.fillStyle = g; ctx.fillRect(0, h * 0.78, w, h * 0.22);   // root shade
    ctx.fillStyle = C.hairDark; ctx.globalAlpha = 0.5;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(w, 0); ctx.lineTo(w, h * 0.16); for (let k = 8; k >= 0; k--) ctx.lineTo(k / 8 * w, h * (0.1 + 0.07 * (k % 2) + rand() * 0.03)); ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 1;
    for (let i = 0; i < 9; i++) { const x = (0.1 + 0.8 * i / 8 + (rand() - 0.5) * 0.04) * w, y0 = h * (0.55 + rand() * 0.45);
      inkPath(ctx, [[x, y0], [x + (0.5 - x / w) * w * 0.35, h * (0.25 + rand() * 0.15)], [w * 0.5 + (rand() - 0.5) * 20, h * 0.03]], { width: 2 + rand() * 1.6, color: C.hairLine + 'aa', jitter: 0.8 }); }
    for (let i = 0; i < 3; i++) { const x = (0.25 + rand() * 0.5) * w;   // bright sheen strands
      inkPath(ctx, [[x, h * 0.92], [x + (rand() - 0.5) * 20, h * 0.6], [w * 0.5, h * 0.3]], { width: 3, color: C.hairLight + 'dd', jitter: 0.5 }); }
  });
}

// one clump along a Catmull-Rom path: fat body, sharp tip, edges cupped toward the head
function clump(pts, width, mats, { thick = 0.045, cup = 0.3, bend = 0, taper = 1.3, outward = null, outlineScale = 0.75 } = {}) {
  const cv = new THREE.CatmullRomCurve3(pts);
  const geo = thickSheet((u, v) => {
    const c = cv.getPoint(v), t = cv.getTangent(v);
    const out = outward ? outward(c) : new THREE.Vector3(c.x, Math.max(c.y, 0) * 0.3, c.z).normalize();
    const side = new THREE.Vector3().crossVectors(t, out).normalize();
    const s = (u - 0.5) * 2;
    const wv = width * Math.pow(1 - v, taper) * (0.8 + 0.45 * Math.sin(Math.min(1, v * 2.2) * Math.PI / 2));
    const p = c.addScaledVector(side, s * wv).addScaledVector(out, -cup * wv * s * s);
    if (bend) p.addScaledVector(side, bend * v * v);
    return p;
  }, { nu: 8, nv: 20, thicknessFn: (u, v) => thick * (1 - v * 0.9) });
  return toonMesh(geo, mats, { outlineScale });
}

// path for a clump that starts on the crown, rolls over the skull and hangs down to y = -len (head units)
function hangPath(az, len, R, { flare = 0.12, rootEl = 70, wave = 0, inward = 0, curlOut = 0 } = {}) {
  const pts = [sph(rootEl, az * 0.5, R * 0.95), sph(38, az, R * 1.06), sph(4, az, R * 1.1)];
  const dir = new THREE.Vector3(Math.sin(D(az)), 0, Math.cos(D(az)));
  const n = 5;
  for (let i = 1; i <= n; i++) {
    const t = i / n, y = -R * 0.25 - (len * R - R * 0.25) * t;
    let r = R * (1.1 + flare * t) - inward * R * Math.sin(t * Math.PI) * 0.5 + curlOut * R * t * t * t;
    r += wave * R * Math.sin(t * Math.PI * 3 + az * 0.05);
    pts.push(new THREE.Vector3(dir.x * r, y, dir.z * r * 0.92));
  }
  return pts;
}


// ---------------------------------------------------------------------------------------------------------------
// 'refWavy' (2026-11-26): the reference girl's hair. NO bangs - the face and forehead are fully open; one smooth soft mass
// that frames the face like a hood, falls in big gentle waves and flares toward the waist; rounded scalloped hem; a few
// long darker strand lines and 2-3 glowing lavender highlight stripes per side. Optional thin headband (colors.band).
function buildRefWavy(head, R, C) {
  const hair = new THREE.Group(); hair.name = 'hair'; head.add(hair);
  const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const lerp = (a, b, t) => a + (b - a) * t;
  // scalp: covers the top only, hairline right at the top of the forehead
  const scalp = toonMesh(new THREE.SphereGeometry(R * 1.075, 48, 24, 0, Math.PI * 2, 0, Math.PI * 0.22), toonMat(C.hair));
  scalp.rotation.x = 0; scalp.scale.y = 1.06;   // crown cap (the part line comes from the mass' front edge) hair.add(scalp);
  // the main mass: azimuth runs from the left face edge, round the BACK, to the right face edge
  const Ytop = R * 1.1, Ybot = -R * 2.7;
  // front opening half-angle (deg) at height y. A centre PART at the top, then the hair sweeps down over the temples
  // and the OUTER CHEEKS (covers the face's round outline, like the reference), opening slightly again below the chin.
  const edge = (y) => {
    if (y > R * 0.45) return lerp(52, 6, sm(R * 0.45, R * 1.08, y));       // centre part -> sweeping over the temples
    if (y > -R * 0.7) return 52 + 4 * sm(R * 0.45, -R * 0.7, y);          // over the outer cheeks (eyes at ~19 deg stay clear)
    return lerp(56, 46, sm(-R * 0.7, -R * 1.5, y));                        // curtains forward over the shoulders
  };
  const rad = (y, az) => {
    const skull = Math.sqrt(Math.max(0, (R * 1.12) ** 2 - Math.min(y, R * 1.08) ** 2));
    const flare = lerp(R * 1.0, R * 1.62, sm(-R * 0.6, Ybot, y));         // widens toward the waist
    const base = y > -R * 0.35 ? skull : lerp(skull, flare, sm(-R * 0.35, -R * 1.1, y));
    const wave = R * 0.11 * Math.sin(y / R * 3.2 + az * 2.2) * sm(-R * 0.4, -R * 1.2, y);   // big soft waves
    return Math.max(base, R * 0.35) + wave;
  };
  const surf = (u, v, out = 0) => {
    const yb = Ybot + R * 0.14 * Math.sin(u * Math.PI * 7);               // rounded scalloped hem
    const y = lerp(yb, Ytop, v);
    const e = THREE.MathUtils.degToRad(edge(y));
    const az = e + u * (Math.PI * 2 - 2 * e);                              // 0 = face; passes the back at u = 0.5
    const r = rad(y, az) + out;
    const zk = Math.cos(az) < 0 && y < -R * 0.5 ? 0.82 : 1;   // flatten only the BACK (against the body); front curtains stay forward
    return new THREE.Vector3(r * Math.sin(az), y, r * Math.cos(az) * zk);
  };
  const tex = canvasTex(1024, 1024, (ctx, w, h) => {
    resetSeed(77); ctx.fillStyle = C.hair; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 26; i++) {                                         // long darker strand lines following the waves
      const x0 = (i + 0.5) / 26 * w + (rand() - 0.5) * 14;
      inkPath(ctx, curve(t => [x0 + Math.sin(t * 7 + i) * 9, h * (0.04 + 0.9 * t)], 24), { width: 3.5, color: C.hairDark, jitter: 0.6 });
    }
  });
  tex.wrapS = THREE.RepeatWrapping;
  const mOut = toonMat('#ffffff', { map: tex, soft: true });
  const mass = toonMesh(thickSheet((u, v) => surf(u, v), { nu: 96, nv: 48, thickness: 0.045 }), [mOut, toonMat(C.hairDark), toonMat(C.hair)]);
  hair.add(mass);
  // glowing lavender stripes riding on the waves (2 per side + one at the back)
  const glow = toonMat(C.hairGlow || hexMix(C.hair, '#b89cff', 0.55)), glowMat = glow;
  for (const [u, y0, y1] of [[0.1, 0.35, -2.2], [0.2, 0.55, -2.4], [0.8, 0.55, -2.4], [0.9, 0.35, -2.2], [0.5, 0.6, -2.0]]) {
    const pts = []; for (let k = 0; k <= 22; k++) { const y = lerp(R * y0, R * y1, k / 22); const v = (y - (Ybot + R * 0.14 * Math.sin(u * Math.PI * 7))) / (Ytop - Ybot - R * 0.14 * Math.sin(u * Math.PI * 7)); pts.push(surf(u, Math.min(1, Math.max(0, v)), R * 0.035)); }
    hair.add(toonMesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 64, R * 0.042, 8, false), glowMat, { outlineScale: 0.8 }));
  }
  if (C.band) {   // thin headband over the crown
    const band = toonMesh(new THREE.TorusGeometry(R * 1.06, R * 0.045, 10, 64, Math.PI * 1.1), toonMat(C.band), { outlineScale: 0.7 });
    band.rotation.set(0, Math.PI / 2, 0); band.rotation.order = 'YXZ'; band.rotation.x = -0.25; band.position.y = R * 0.05; band.rotation.z = Math.PI * -0.05 + Math.PI * 0.5 - Math.PI * 0.55; hair.add(band);
  }
  return { hair, shadow: null };
}

export function buildGirlHair(head, R, style, colors = {}, { fringeLift = 0 } = {}) {   // fringeLift (deg): raise the bangs to open the forehead
  const C = { hair: '#3a3350', hairDark: null, hairLight: null, hairLine: null, ribbon: '#e8507a', ...colors };
  C.hairDark = C.hairDark || hexMix(C.hair, '#1a1030', 0.4);
  C.hairLight = C.hairLight || hexMix(C.hair, '#ffffff', 0.45);
  C.hairLine = C.hairLine || hexMix(C.hair, '#0e0a18', 0.6);
  if (style === 'refWavy') return buildRefWavy(head, R, C);
  const SW = style === 'sweptLong', GC = style === 'goldCurls';   // long pale-blonde hair, heavy side-swept fringe over one eye, wisps, big bow (2026-11-28)
  const hair = new THREE.Group(); hair.name = 'hair'; head.add(hair);
  const M = [1, 2, 3].map(sd => [toonMat('#ffffff', { map: clumpTex(C, sd * 7, { fine: SW || GC }), soft: SW || GC }), toonMat(C.hairDark), toonMat(C.hair)]);
  const mat = (i) => M[i % 3];
  const add = (m) => { hair.add(m); return m; };
  const S = (el, az, r) => sph(el, az, r * R);

  // 1) scalp cap (front edge high, under the fringe)
  const scalp = toonMesh(new THREE.SphereGeometry(R * 1.05, 48, 28, 0, Math.PI * 2, 0, Math.PI * 0.55), toonMat(C.hair)); if (GC) scalp.material = toonMat('#ffffff', { soft: true, map: canvasTex(1024, 512, (ctx, w, h) => { resetSeed(5); ctx.fillStyle = C.hair; ctx.fillRect(0, 0, w, h); for (let i = 0; i < 140; i++) { const x = rand() * w; inkPath(ctx, [[x, 0], [x + (rand() - 0.5) * 40, h * 0.5], [x + (rand() - 0.5) * 60, h]], { width: 2 + rand() * 3, color: rand() < 0.65 ? C.hairLine + '99' : C.hairLight + 'cc', jitter: 1 }); } }) });
  scalp.rotation.x = (GC ? -0.3 : -0.55) - fringeLift * Math.PI / 180 * 0.9; if (GC) scalp.scale.setScalar(1.05); add(scalp);   // the hairline rises with the fringe

  // 2) angel ring: a zig-zag light band across the crown, front and sides only
  // angel ring = a row of diamond-shaped light streaks across the crown (classic anime hair shine)
  const ring = new THREE.Group();
  const lum = (() => { const c = new THREE.Color(C.hair); return 0.3 * c.r + 0.59 * c.g + 0.11 * c.b; })();
  const shineMat = toonMat(lum < 0.12 ? hexMix(C.hair, '#8fa0e8', 0.45) : hexMix(C.hair, '#fff6e6', 0.4));   // dark hair -> cool blue-violet sheen
  for (let k = -6; k <= 6; k++) {
    const az0 = k * 15 + (k % 2) * 3, h = 12 + 5 * ((k * 5 + 7) % 3) / 2;
    ring.add(new THREE.Mesh(thickSheet((u, v) => { const wv = (1 - Math.abs(2 * v - 1)) * 2.4; return sph(48 + (v - 0.5) * h, az0 + (u - 0.5) * 2 * wv + (v - 0.5) * 3, R * 1.072); }, { nu: 4, nv: 6, thickness: 0.003 }), [shineMat, shineMat, shineMat]));
  }
  ring.name = 'angelRing';

  // 3) fringe: [root az, tip el, tip az, width, bend]
  const fringeSets = {
    blunt: [[-60, 14, -64, 0.26, 0], [-44, 10, -46, 0.27, 0], [-28, 8, -28, 0.28, 0], [-12, 6, -11, 0.28, 0], [4, 6, 5, 0.28, 0], [20, 8, 22, 0.28, 0], [36, 10, 39, 0.27, 0], [52, 12, 55, 0.26, 0], [66, 16, 68, 0.22, 0]],
    swept: [[-62, 12, -74, 0.28, -0.02], [-44, 6, -56, 0.3, -0.02], [-26, 2, -38, 0.32, -0.02], [-8, 0, -20, 0.32, -0.02], [10, 4, -2, 0.3, -0.02], [26, 8, 16, 0.28, -0.02], [42, 12, 34, 0.26, -0.02], [58, 16, 52, 0.24, -0.02], [-16, 18, -30, 0.36, 0]],
    wispy: [[-58, 16, -66, 0.22, 0.02], [-40, 8, -44, 0.24, -0.02], [-22, 2, -24, 0.24, 0.02], [-6, 10, -6, 0.22, 0], [6, 0, 8, 0.2, 0.02], [22, 4, 26, 0.24, -0.02], [40, 10, 44, 0.24, 0.02], [58, 16, 64, 0.22, -0.02]],
  };
  const SOFT = style === 'softBangs'; if (SOFT) style = 'longStraight';
  const fringeKind = { longStraight: 'wispy', twinTails: 'swept', ponytail: 'swept', bob: 'blunt', wavyLong: 'wispy', sideBun: 'swept', hime: 'blunt' }[style] || 'wispy';
  const tips = [];
  if (!SW && !GC) fringeSets[fringeKind].forEach(([az, tEl, tAz, w, bend], i) => {
    const te = tEl + 9 + fringeLift, mEl = (72 + te) / 2;
    tips.push([tAz, te]);
    add(clump([S(72, az * 0.6, 0.9), S(mEl + 8, az * 0.8, 1.03), S(mEl - 4, (az * 0.75 + tAz) / 2, 1.12), S(te + 4, tAz * 0.98, 1.13), S(te, tAz, 1.1)], w * R * (SOFT ? 1.2 : 1), mat(i), SOFT ? { bend: bend * R * 0.5, cup: 0.25, taper: 0.75 } : { bend: bend * R, cup: 0.35 }));   // soft: rounder, fuller tips
  });

  // 4) face-framing side locks (every style): long pointed locks in front of the ears
  const lockLen = { bob: 0.55, hime: 1.15, longStraight: 1.25, wavyLong: 1.3, twinTails: 0.85, ponytail: 0.8, sideBun: 0.8 }[style] ?? 0.9;
  if (!SW && !GC) for (const s of [-1, 1]) {
    add(clump(hangPath(s * (SOFT ? 56 : 70), lockLen, R, { flare: 0.05, rootEl: 60, wave: style === 'wavyLong' ? 0.05 : 0, inward: style === 'bob' ? 0.25 : 0 }), (SOFT ? 0.34 : 0.3) * R, mat(s + 1), SOFT ? { cup: 0.3, taper: 0.9 } : { cup: 0.35 }));
    add(clump(hangPath(s * (SOFT ? 64 : 88), lockLen * 0.9, R, { flare: 0.08, rootEl: 60, wave: style === 'wavyLong' ? 0.05 : 0, inward: style === 'bob' ? 0.25 : 0 }), (SOFT ? 0.38 : 0.3) * R, mat(s + 2), SOFT ? { cup: 0.3, taper: 0.9 } : { cup: 0.35 }));
  }

  // 5) back mass per style
  const backCurtain = (len, { n = 11, from = 105, to = 255, flare = 0.14, wave = 0, inward = 0, curlOut = 0, w = 0.42, backC = null } = {}) => {
    // dark backing layer just inside the clumps, so the body never shows through gaps between them
    const backing = toonMesh(thickSheet((u, v) => {
      const az = from - 8 + (to - from + 16) * u, cv = new THREE.CatmullRomCurve3(hangPath(az, len * 0.9, R, { flare: flare * 0.9, wave, inward, curlOut }));
      const pt = cv.getPoint(v * 0.97 + 0.03); const d = new THREE.Vector3(pt.x, 0, pt.z).normalize(); return pt.addScaledVector(d, -R * 0.05);
    }, { nu: 24, nv: 16, thickness: 0.02 }), [0, 1, 2].map(() => toonMat(backC || C.hairDark)), { outline: false });
    add(backing);
    for (let i = 0; i < n; i++) {
      const az = from + (to - from) * i / (n - 1), l = len * (0.94 + 0.12 * ((i * 7) % 3) / 2);
      add(clump(hangPath(az, l, R, { flare, wave, inward, curlOut }), w * R, mat(i), { cup: 0.3 }));
    }
  };
  const tail = (anchor, dir, len, { n = 9, spread = 0.24, w = 0.44, swing = 0, wave = 0 } = {}) => {   // a bundle of clumps hanging from a tie point
    const g = new THREE.Group(); g.position.copy(anchor);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, o = new THREE.Vector3(Math.cos(a) * spread * R, 0, Math.sin(a) * spread * R);
      const pts = [];
      for (let k = 0; k <= 7; k++) {
        const t = k / 7, bulge = Math.sin(Math.min(1, t * 1.5) * Math.PI) * 0.55 + 0.45, out = (1 - (1 - t) * (1 - t)) * len * R * 0.15;   // arcs away, then falls
        pts.push(new THREE.Vector3(o.x * bulge + dir.x * out + swing * R * t * t + wave * R * Math.sin(t * 9 + i), o.y * bulge - len * R * t + dir.y * R * Math.sin(t * Math.PI), o.z * bulge + dir.z * out));
      }
      const axisAt = (y) => { const t = THREE.MathUtils.clamp(-y / (len * R), 0, 1), out = (1 - (1 - t) * (1 - t)) * len * R * 0.15; return new THREE.Vector3(dir.x * out + swing * R * t * t, y, dir.z * out); };
      g.add(clump(pts, w * R, mat(i), { cup: 0.25, outward: (c) => { const v = c.clone().sub(axisAt(c.y)).setY(0); return v.lengthSq() > 1e-8 ? v.normalize() : new THREE.Vector3(0, 0, -1); } }));
    }
    hair.add(g); return g;
  };
  const tie = (pos, r = 0.12) => { const t = ball(r * R, C.ribbon, { outlineScale: 0.6 }); t.position.copy(pos); add(t);
    for (const s of [-1, 1]) { const loop = toonMesh(new THREE.SphereGeometry(r * R * 1.1, 16, 10), toonMat(C.ribbon), { outlineScale: 0.6 }); loop.scale.set(1.5, 0.8, 0.5); loop.position.copy(pos).add(new THREE.Vector3(s * r * R * 1.4, r * R * 0.3, 0)); loop.rotation.z = s * 0.4; add(loop); } };


  if (GC) {
    // big golden wavy curls (2026-11-28): soft centre part, curtain bangs sweeping out over the temples, then a huge mass of
    // S-waved locks that billow outward and end in curled hooks; a few loose strands across the forehead.
    // wavy lock: root on the skull -> out to the volume radius -> falls with side-to-side + in/out waves, tip hooks round
    const lock = (az, len, { w = 0.36, rootEl = 70, vol = 0.45, amp = 9, ph = 0, hook = 1, m = 0, out = 0 } = {}) => {
      const pts = [S(rootEl, az * 0.4, 0.97), S((rootEl + 30) / 2, az * 0.85, 1.12)];
      const n = 9;
      for (let i = 1; i <= n; i++) {
        const t = i / n, el = 28 - t * 0, y = R * (0.25 - (len + 0.25) * t);
        const a = D(az + amp * Math.sin(t * Math.PI * 3.2 + ph) + hook * 6 * Math.sign(az || 1) * t * t * t);
        const r = R * (1.16 + vol * Math.sin(Math.min(1, t * 1.4) * Math.PI / 2) + out * t + 0.06 * Math.cos(t * Math.PI * 3.2 + ph) * Math.min(1, t * 2));
        pts.push(new THREE.Vector3(Math.sin(a) * r, y, Math.cos(a) * r * (Math.cos(a) < 0 ? 0.85 : 1)));
      }
      const end = pts[pts.length - 1], d = new THREE.Vector3(end.x, 0, end.z).normalize();   // curl hook: tip turns back inward/up
      pts.push(end.clone().addScaledVector(d, -R * 0.1 * hook).add(new THREE.Vector3(0, -R * 0.02, 0)));
      return add(clump(pts, w * R, mat(m), { cup: 0.28, taper: 0.9, thick: 0.04 }));
    };
    // curtain bangs from a soft part (slightly off-centre), sweeping out over the temples to the cheeks
    const BG = [[-1, 3, 40, 38, 0.34], [-1, 8, 54, 26, 0.38], [-1, 14, 66, 12, 0.38], [1, 2, 36, 40, 0.32], [1, 6, 48, 28, 0.38], [1, 12, 62, 14, 0.38], [1, 18, 72, 2, 0.34], [-1, 20, 74, 0, 0.34]];   /* 2026-11-29: swept out to the temples - the face stays clear */
    BG.forEach(([sd, rAz, tAz, tEl, w], i) => {
      const pts = []; for (let k = 0; k <= 6; k++) { const t = k / 6, el = 86 + (tEl - 86) * t, az = sd * (rAz + (tAz - rAz) * (1 - (1 - t) * (1 - t))) + sd * 5 * Math.sin(t * Math.PI * 2), r = 1.0 + 0.17 * Math.sin(Math.min(1, t * 1.5) * Math.PI / 2); pts.push(S(el, az, r)); }
      tips.push([sd * tAz, tEl]);
      add(clump(pts, w * R, mat(i), { cup: 0.3, taper: 0.9, bend: sd * 0.03 * R }));
    });
    // a few loose strands falling over the forehead
    for (const [az, el, w] of [[-12, 30, 0.07], [6, 26, 0.06], [16, 34, 0.05]]) add(clump([S(80, az * 0.3, 0.98), S(62, az, 1.12), S(44, az + 4, 1.13), S(el, az - 3, 1.11)], w * R, mat(1), { cup: 0, thick: 0.012, outlineScale: 0.4, taper: 0.7 }));
    // the volume: three rings of wavy locks (outer/front-shoulder, sides, back) + a hidden fill mass
    // (2026-11-28) no smooth filler ball: the volume behind is a real hanging curtain (dark backing sheet + strand clumps),
    // and the crown is covered with locks sweeping back from the part, so it reads as hair from above/behind too
    backCurtain(2.5, { n: 16, from: 100, to: 260, flare: 0.3, wave: 0.05, w: 0.52, backC: hexMix(C.hair, C.hairDark, 0.45) });
    for (let i = 0; i < 11; i++) {   // crown: from the part, over the top, down the back of the head
      const az = 100 + i * 16 + (i % 2) * 4, j = (i % 3 - 1) * 6;
      add(clump([S(88, az * 0.2, 0.95), S(72, az * 0.7 + j, 1.1), S(48, az + j, 1.16), S(18, az + j * 1.5, 1.18), S(-12, az + j * 2, 1.16)], 0.5 * R, mat(i), { cup: 0.25, taper: 0.8 }));
    }
    let k = 0;
    for (const s of [-1, 1]) {
      for (let i = 0; i < 11; i++) { const az = 68 + i * 10.6, len = 2.3 + 0.5 * ((i * 7) % 4) / 3;
        lock(s * az, len, { ph: i * 1.3 + (s > 0 ? 0.8 : 0), w: 0.5, vol: 0.2 + 0.06 * (i % 2), amp: 6, hook: 0.5, m: k++ }); }
      for (let i = 0; i < 5; i++) { const az = 74 + i * 20;   // shorter top layer of curls over the mass = volume + overlap
        lock(s * az, 1.5 + 0.3 * (i % 2), { ph: i * 1.9 + 1, w: 0.44, vol: 0.3, amp: 8, hook: 0.6, m: k++, rootEl: 74 }); }
    }
    lock(180, 2.8, { ph: 1.1, w: 0.46, m: k++ });
  }

  if (SW) {
    // fringe: one part on the +x side; strands sweep across the forehead and fall over the -x eye (tips low), short on the open side
    // [tip az, tip el, width, root az]
    const F = [[-58, -6, 0.26, 40], [-46, -26, 0.3, 38], [-34, -18, 0.3, 36], [-24, -32, 0.28, 34], [-14, -20, 0.26, 32], [-4, -8, 0.24, 30], [6, 6, 0.22, 28],
      [-30, -40, 0.13, 36], [-8, -30, 0.11, 30],                                                   // thin long strands over the eye
      [18, 22, 0.2, 34], [30, 14, 0.22, 42], [44, 4, 0.24, 48], [56, -6, 0.24, 54]];                 // open side
    const ease = (t) => 1 - (1 - t) * (1 - t);
    F.forEach(([tAz, tEl, w, rAz], i) => {
      const pts = [];
      for (let k = 0; k <= 6; k++) { const t = k / 6, el = 82 + (tEl - 82) * t, az = rAz + (tAz - rAz) * ease(Math.min(1, t * 1.25)), r = 0.93 + 0.22 * Math.sin(Math.min(1, t * 1.6) * Math.PI / 2) - 0.04 * t * t;
        pts.push(S(el, az, r)); }
      tips.push([tAz, tEl]);
      add(clump(pts, w * R, mat(i), { cup: 0.32, taper: 1.1, bend: (i % 2 ? 0.02 : -0.02) * R, thick: 0.035 }));
    });
    // long face-framing locks falling in front of the shoulders to the chest (+ a thin one across the covered cheek)
    for (const s of [-1, 1]) for (const [az, len, w] of [[58, 2.2, 0.36], [70, 2.6, 0.42], [82, 2.45, 0.42], [94, 2.7, 0.44]])
      add(clump(hangPath(s * az, len, R, { flare: 0.12, rootEl: 64, wave: 0.025 }), w * R, mat(az), { cup: 0.3, taper: 0.85 }));
    add(clump([S(40, -28, 1.12), S(0, -40, 1.16), S(-40, -46, 1.16), S(-75, -50, 1.25)], 0.1 * R, mat(2), { cup: 0.15, thick: 0.02, outlineScale: 0.45 }));
    // stray wisps flying off the silhouette (ref's loose strands)
    for (const [az, el, dx, len] of [[-100, -10, -0.55, 2.0], [105, -25, 0.6, 2.2], [-70, 62, -0.3, 0.9], [78, 58, 0.32, 0.8]]) {
      const a = S(el, az, 1.1), s = Math.sign(dx);
      add(clump([a, a.clone().add(new THREE.Vector3(dx * R * 0.4, -len * R * 0.3, R * 0.15)), a.clone().add(new THREE.Vector3(dx * R * 0.8, -len * R * 0.65, R * 0.1)), a.clone().add(new THREE.Vector3(dx * R * 0.6 + s * R * 0.2, -len * R, 0))], 0.055 * R, mat(1), { cup: 0, thick: 0.014, taper: 0.7, outlineScale: 0.35 }));
    }
    backCurtain(3.4, { n: 22, from: 96, to: 264, flare: 0.26, wave: 0.025, w: 0.5, backC: hexMix(C.hair, C.hairDark, 0.55) });
    // big ribbon bow on top, toward the -x side
    if (C.bow !== null) {
      const bowC = C.bow || '#f2a3b8', bowD = hexMix(bowC, '#7a2a48', 0.35), bm = [toonMat(bowC, { soft: true }), toonMat(bowD), toonMat(bowC)];
      const bp = S(64, -42, 1.12), bow = new THREE.Group(); bow.position.copy(bp);
      bow.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(Math.sin(D(-40)), 0.3, Math.cos(D(-40))).normalize()); bow.rotateZ(0.12);   // stands up, faces forward-ish
      const knot = toonMesh(new THREE.SphereGeometry(R * 0.13, 20, 14), toonMat(bowD), { outlineScale: 0.6 }); knot.scale.set(1, 1.2, 0.9); knot.position.z = R * 0.04; bow.add(knot);
      for (const s of [-1, 1]) {
        // loop: a cupped, pinched ribbon (lathe-free): flattened sphere pinched at the knot end
        const lg = new THREE.SphereGeometry(R * 0.34, 32, 20); const lp = lg.attributes.position;
        for (let i = 0; i < lp.count; i++) { let x = lp.getX(i), y = lp.getY(i), z = lp.getZ(i); const t = (x / (R * 0.34) + 1) / 2, pinch = 0.25 + 0.75 * Math.sin(Math.min(1, t * 1.15) * Math.PI / 2);
          lp.setXYZ(i, s * (x * 1.1 + R * 0.4), y * pinch * 1.05 + R * 0.08 * t, z * pinch * 0.55 - R * 0.1 * t * t); }
        if (s < 0) { const ix = lg.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = t; } }   // mirrored: flip winding so the outline hull stays behind
        lg.computeVertexNormals();
        const loop = toonMesh(lg, toonMat(bowC), { outlineScale: 0.7 }); loop.rotation.z = s * 0.22; bow.add(loop);
        // tails hanging down from the knot
        bow.add(clump([new THREE.Vector3(0, -R * 0.05, -R * 0.02), new THREE.Vector3(s * R * 0.1, -R * 0.25, -R * 0.12), new THREE.Vector3(s * R * 0.16, -R * 0.45, -R * 0.22)], 0.12 * R, bm, { cup: 0.15, taper: 0.2, thick: 0.02, outward: () => new THREE.Vector3(0, 0, 1) }));
      }
      add(bow);
    }
  }
  switch (style) {
    case 'longStraight': backCurtain(2.6, { n: 12 }); break;
    case 'hime': backCurtain(2.8, { n: 12, flare: 0.08, w: 0.44 }); break;
    case 'wavyLong': backCurtain(2.5, { n: 12, wave: 0.07, flare: 0.25, curlOut: 0.15 }); break;
    case 'bob': backCurtain(0.62, { n: 11, flare: 0.05, inward: 0.3, w: 0.44, from: 100, to: 260 }); break;
    case 'ponytail': {
      backCurtain(0.4, { n: 9, flare: 0.02, inward: 0.25, w: 0.4, from: 110, to: 250 });
      const anchor = S(50, 180, 1.08); tail(anchor, new THREE.Vector3(0, 0.25, -1), 3.4); tie(anchor, 0.1);
      break;
    }
    case 'twinTails': {
      backCurtain(0.4, { n: 9, flare: 0.02, inward: 0.25, w: 0.4, from: 110, to: 250 });
      for (const s of [-1, 1]) { const anchor = S(42, s * 118, 1.06); tail(anchor, new THREE.Vector3(s * 0.8, 0.2, -0.6), 3.3, { spread: 0.21, w: 0.4 }); tie(anchor, 0.11); }
      break;
    }
    case 'sideBun': {
      backCurtain(0.4, { n: 9, flare: 0.02, inward: 0.25, w: 0.4, from: 110, to: 250 });
      const bp = S(55, 135, 1.12);   // messy bun high on one side, made of curled clumps
      const bun = ball(R * 0.36, C.hair, { outlineScale: 0.7 }); bun.position.copy(bp); add(bun);
      for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, c = bp.clone();
        add(clump([c.clone().add(new THREE.Vector3(Math.cos(a) * R * 0.1, Math.sin(a) * R * 0.1, 0)), c.clone().add(new THREE.Vector3(Math.cos(a) * R * 0.34, Math.sin(a) * R * 0.34, R * 0.05)), c.clone().add(new THREE.Vector3(Math.cos(a + 0.8) * R * 0.44, Math.sin(a + 0.8) * R * 0.44, R * 0.02))], 0.2 * R, mat(i), { cup: 0.2, outward: () => new THREE.Vector3(0.3, 0.3, -1).normalize() })); }
      tie(bp.clone().add(new THREE.Vector3(R * 0.06, -R * 0.3, R * 0.1)), 0.08);
      break;
    }
  }
  if (style === 'hime') {   // hime cut: straight cheek-length sidelocks
    for (const s of [-1, 1]) add(clump([S(62, s * 40, 0.95), S(30, s * 50, 1.12), S(0, s * 56, 1.15), S(-30, s * 58, 1.16), S(-48, s * 58, 1.16)], 0.36 * R, mat(1), { cup: 0.3, taper: 0.25 }));
  }
  add(ring);

  // shadow outline in face head-units (x right, y up) under the fringe tips, nudged down-right (key from upper-left)
  const tp = (GC ? tips : SW ? tips.filter((_, i) => i < 7 || i > 8).map(([az, el]) => [az, Math.max(el, 4)]) : tips.slice(0, 8)).map(([az, el]) => [Math.sin(D(az)) * Math.cos(D(el)) * 1.1 + 0.03, Math.sin(D(el)) * 1.1 - 0.1]).sort((a, b) => a[0] - b[0]);
  const shadow = [[-1.1, 0.9]];
  if (SW || GC) tp.forEach(t => shadow.push([t[0], t[1] + 0.05])); else tp.forEach((t, i) => { if (i) { const p = tp[i - 1]; shadow.push([(p[0] + t[0]) / 2, Math.max(p[1], t[1]) + 0.13]); } shadow.push(t); });
  shadow.push([1.1, 0.9]);
  return { hair, shadow: GC ? null : shadow, shadowStyle: SW || GC ? { color: 'rgba(206,140,138,0.42)', ao: 'rgba(200,140,150,0.16)' } : null };
}
