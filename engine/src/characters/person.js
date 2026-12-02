// Parametric 3D person in the house style: same rig/face system as the hero characters,
// with per-character build (height, width, belly, hunch), hair, outfit, face style and props.
//   createPerson('grandma')  or  createPerson({ ...CAST.grandma, colors: {...} })
// Presets live in CAST (see the character sheet: tools/render_previews.mjs cast).
import * as THREE from 'three';
import { toonMat, toonMesh, canvasTex, inkPath, curve, resetSeed, rand, seg } from '../toon.js';
import { buildGirlHair, GIRL_STYLES } from './girlhair.js';
import { limb, ball, latheBody, thickSheet, hairTexture, ribTexture, sneaker } from '../parts.js';
import { buildRig } from '../rig.js';
import { Face, faceShell, FACE_STYLES } from '../face.js';
import { Character } from '../character.js';
import { SkirtDeformer } from '../fx/skirt.js';
import { fabricize, OVER, cutOpening, overSleeveTex } from '../outfits/layers.js';
import { realMat, sunglasses } from '../outfits/real.js';
import { beard2d } from './beard2d.js';
import { inkTorso, inkLeg } from '../outfits/ink.js';
import { torsoNormal, sleeveNormal, paintedMat, frontEdges, aoUnder } from '../outfits/depth.js';
import { ribBand, ribRing, sleeveMap, drawStars, drawstrings, hood as hoodMesh, quilt as quiltFn, quiltLimb, remapV, flattenShoulders } from '../outfits/garment.js';
import { bendArms } from './bendarm.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const SKIN = '#f1f1ee';
const smooth = (a, b, x) => { const t = THREE.MathUtils.clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const tri = (x) => 1 - Math.abs(2 * (x - Math.floor(x)) - 1);

// ------------------------------------------------------------------ builds (proportions)
export const BUILDS = {
  //            torso  width  thigh shin  arm   armR  legR  head   shape
  male:       { T: 0.92, r: 0.36, th: 0.66, sh: 0.64, ua: 0.48, fa: 0.44, armR: 0.1, legR: 0.12, headR: 0.5, shape: 'male' },
  tall:       { T: 1.02, r: 0.35, th: 0.84, sh: 0.82, ua: 0.54, fa: 0.5, armR: 0.095, legR: 0.115, headR: 0.5, shape: 'male' },
  lanky:      { T: 1.04, r: 0.3, th: 0.9, sh: 0.88, ua: 0.56, fa: 0.52, armR: 0.082, legR: 0.1, headR: 0.48, shape: 'male' },
  big:        { T: 0.98, r: 0.52, th: 0.56, sh: 0.52, ua: 0.46, fa: 0.42, armR: 0.13, legR: 0.16, headR: 0.5, shape: 'belly' },
  stocky:     { T: 0.86, r: 0.42, th: 0.56, sh: 0.54, ua: 0.44, fa: 0.4, armR: 0.115, legR: 0.135, headR: 0.52, shape: 'male' },
  female:     { T: 0.74, r: 0.26, th: 0.82, sh: 0.8, ua: 0.46, fa: 0.42, armR: 0.068, legR: 0.078, headR: 0.5, shape: 'female' },
  femaleTall: { T: 0.8, r: 0.27, th: 0.92, sh: 0.9, ua: 0.5, fa: 0.46, armR: 0.07, legR: 0.08, headR: 0.5, shape: 'female' },
  mother:     { T: 0.78, r: 0.29, th: 0.74, sh: 0.72, ua: 0.46, fa: 0.42, armR: 0.072, legR: 0.082, headR: 0.5, shape: 'female' },
  elder:      { T: 0.74, r: 0.32, th: 0.46, sh: 0.44, ua: 0.4, fa: 0.36, armR: 0.075, legR: 0.085, headR: 0.47, shape: 'old', hunch: 14 },
  kid:        { T: 0.56, r: 0.24, th: 0.42, sh: 0.4, ua: 0.32, fa: 0.3, armR: 0.065, legR: 0.075, headR: 0.5, shape: 'female' },
};

function torsoProfile(b) {
  const { r, shape } = b;
  if (shape === 'female') return [[0, 0], [0.94, 0], [0.97, 0.15], [0.9, 0.42], [1.0, 0.7], [1.0, 0.85], [0.9, 0.93], [0.62, 0.98], [0.34, 1.0], [0, 1.0]].map(([k, y]) => [k * r, y]);
  if (shape === 'belly') return [[0, -0.02], [0.82, 0.0], [0.97, 0.12], [1.04, 0.35], [1.0, 0.6], [0.9, 0.82], [0.72, 0.94], [0.36, 1.0], [0, 1.0]].map(([k, y]) => [k * r, y]);
  if (shape === 'old') return [[0, 0], [0.92, 0], [1.0, 0.2], [1.0, 0.55], [0.95, 0.8], [0.8, 0.94], [0.36, 1.0], [0, 1.0]].map(([k, y]) => [k * r, y]);
  return [[0, -0.02], [0.9, 0.0], [0.98, 0.06], [1.0, 0.35], [1.02, 0.66], [1.02, 0.84], [0.94, 0.92], [0.7, 0.975], [0.42, 1.0], [0, 1.0]].map(([k, y]) => [k * r, y]);
}

// ------------------------------------------------------------------ outfit painters
// Canvas: u=0.5 is the front centre, canvas bottom = bottom of the torso.
const PAINT = {
  suit(ctx, w, h, C) {
    ctx.fillStyle = C.top; ctx.fillRect(0, 0, w, h);
    const cx = w / 2;
    // shirt V + tie
    inkPath(ctx, [[cx - 95, 0], [cx, h * 0.55], [cx + 95, 0]], { width: 0, close: true, fill: C.shirt });
    if (C.tie) { inkPath(ctx, [[cx - 16, h * 0.03], [cx + 16, h * 0.03], [cx + 24, h * 0.42], [cx, h * 0.5], [cx - 24, h * 0.42]], { width: 4, close: true, fill: C.tie, color: C.line }); inkPath(ctx, [[cx - 20, 0], [cx + 20, 0], [cx + 14, h * 0.05], [cx - 14, h * 0.05]], { width: 3, close: true, fill: C.tie, color: C.line }); }
    // lapels
    for (const s of [-1, 1]) inkPath(ctx, [[cx + s * 95, 0], [cx + s * 150, h * 0.22], [cx + s * 70, h * 0.3], [cx + s * 6, h * 0.56]], { width: 5, color: C.line });
    inkPath(ctx, [[cx, h * 0.56], [cx + (C.open ? 18 : 0), h]], { width: 5, color: C.line });
    if (!C.open) for (const y of [0.66, 0.82]) { ctx.fillStyle = C.line; ctx.beginPath(); ctx.arc(cx - 14, h * y, 9, 0, 7); ctx.fill(); }
    for (const s of [-1, 1]) inkPath(ctx, [[cx + s * 140, h * 0.7], [cx + s * 220, h * 0.7]], { width: 4, color: C.line });   // pockets
    inkPath(ctx, [[cx + 120, h * 0.3], [cx + 190, h * 0.3]], { width: 4, color: C.line });
    if (C.pocketSquare) inkPath(ctx, [[cx + 128, h * 0.3], [cx + 150, h * 0.25], [cx + 170, h * 0.3]], { width: 3, close: true, fill: C.pocketSquare, color: C.line });
  },
  dress(ctx, w, h, C) {
    ctx.fillStyle = C.top; ctx.fillRect(0, 0, w, h);
    const cx = w / 2;
    inkPath(ctx, curve(t => [cx - 110 + t * 220, Math.sin(t * Math.PI) * h * 0.12], 16), { width: 5, color: C.line });
    if (C.belt) { ctx.fillStyle = C.belt; ctx.fillRect(0, h * 0.86, w, h * 0.07); }
    for (const dx of [-60, 70]) inkPath(ctx, [[cx + dx, h * 0.45], [cx + dx * 1.2, h * 0.84]], { width: 3, color: C.line, jitter: 2 });
    if (C.necklace) for (let i = 0; i < 15; i++) { const t = i / 14, x = cx - 90 + t * 180, y = Math.sin(t * Math.PI) * h * 0.16 + 6; ctx.fillStyle = C.necklace; ctx.beginPath(); ctx.arc(x, y, 10, 0, 7); ctx.fill(); ctx.strokeStyle = '#a8a29a'; ctx.lineWidth = 2; ctx.stroke(); }
  },
  cardigan(ctx, w, h, C) {
    ctx.fillStyle = C.top; ctx.fillRect(0, 0, w, h);
    const cx = w / 2;
    inkPath(ctx, [[cx - 80, 0], [cx - 34, h], [cx + 34, h], [cx + 80, 0]], { width: 0, close: true, fill: C.shirt });
    for (const s of [-1, 1]) inkPath(ctx, [[cx + s * 80, 0], [cx + s * 34, h]], { width: 5, color: C.line });
    for (let k = 0; k < 4; k++) { ctx.fillStyle = C.line; ctx.beginPath(); ctx.arc(cx - 52 + k * 5, h * (0.35 + k * 0.17), 8, 0, 7); ctx.fill(); }
    ctx.fillStyle = C.topDark; ctx.fillRect(0, h * 0.9, w, h * 0.1);
    for (let i = 0; i < 60; i++) inkPath(ctx, [[i / 60 * w, h * 0.9], [i / 60 * w, h]], { width: 2, color: C.line });
    if (C.necklace) for (let i = 0; i < 17; i++) { const t = i / 16, x = cx - 75 + t * 150, y = Math.sin(t * Math.PI) * h * 0.2 + 4; ctx.fillStyle = C.necklace; ctx.beginPath(); ctx.arc(x, y, 10, 0, 7); ctx.fill(); ctx.strokeStyle = '#a8a29a'; ctx.lineWidth = 2; ctx.stroke(); }
  },
  cassock(ctx, w, h, C) {
    ctx.fillStyle = C.top; ctx.fillRect(0, 0, w, h);
    const cx = w / 2;
    inkPath(ctx, [[cx, 0], [cx, h]], { width: 4, color: C.line });
    for (let k = 0; k < 9; k++) { ctx.fillStyle = '#3a3a48'; ctx.beginPath(); ctx.arc(cx, h * (0.08 + k * 0.105), 7, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#ffffff'; ctx.fillRect(cx - 18, 0, 36, h * 0.04);
  },
  polo(ctx, w, h, C) {
    ctx.fillStyle = C.top; ctx.fillRect(0, 0, w, h);
    const cx = w / 2;
    inkPath(ctx, [[cx - 22, 0], [cx - 22, h * 0.28], [cx + 22, h * 0.28], [cx + 22, 0]], { width: 4, color: C.line, fill: C.topDark });
    for (const y of [0.1, 0.2]) { ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(cx, h * y, 8, 0, 7); ctx.fill(); }
    if (C.logo === 'pizza') {   // little pizza slice badge on the left chest
      const lx = cx + 120, ly = h * 0.3;
      inkPath(ctx, [[lx - 40, ly - 30], [lx + 40, ly - 30], [lx, ly + 50]], { width: 5, close: true, fill: '#f6c44b', color: '#5a2a12' });
      inkPath(ctx, [[lx - 44, ly - 34], [lx + 44, ly - 34]], { width: 12, color: '#c9803a' });
      for (const [px, py] of [[-14, -14], [12, -10], [0, 14]]) { ctx.fillStyle = '#d0402e'; ctx.beginPath(); ctx.arc(lx + px, ly + py, 8, 0, 7); ctx.fill(); }
    }
    ctx.fillStyle = C.topDark; ctx.fillRect(0, h * 0.94, w, h * 0.06);
  },
  duckCrop(ctx, w, h, C) {   // the eleven-dollar duck sweater, now a crop top on a 6'2" wrestler
    ctx.fillStyle = C.skin; ctx.fillRect(0, 0, w, h);
    const top = h * 0.62; ctx.fillStyle = '#3f9a92'; ctx.fillRect(0, 0, w, top);
    for (let i = 0; i < 26; i++) inkPath(ctx, [[(i + 0.5) / 26 * w, 0], [(i + 0.5) / 26 * w + 2, top]], { width: 2.5, color: '#2c7570', jitter: 1.2 });
    ctx.fillStyle = '#2c7570'; ctx.fillRect(0, top - 34, w, 34); inkPath(ctx, [[0, top], [w, top]], { width: 5, color: C.line });
    const cx = w / 2, cy = top * 0.5; ctx.save(); ctx.translate(cx, cy); ctx.scale(1.3, 1.6);
    ctx.fillStyle = '#f7cc3a'; ctx.strokeStyle = C.line; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(-10, 18, 70, 40, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(45, -30, 32, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f08a24'; ctx.beginPath(); ctx.moveTo(72, -36); ctx.lineTo(102, -28); ctx.lineTo(72, -20); ctx.fill(); ctx.stroke(); ctx.fillStyle = C.line; ctx.beginPath(); ctx.arc(52, -36, 5, 0, 7); ctx.fill(); ctx.restore();
    inkPath(ctx, [[cx - 6, h * 0.8], [cx, h * 0.84], [cx + 6, h * 0.8]], { width: 4, color: C.line });   // belly button
  },
  hoodie(ctx, w, h, C) {   // pullover: kangaroo pocket with shaded openings, side seams, fold creases (the 3D hood/strings/rib hem are meshes)
    ctx.fillStyle = C.top; ctx.fillRect(0, 0, w, h);
    const L = '#1b2142', cx = w * 0.5, top = h * 0.56, bot = h * 0.9;   // pocket inked in the outline navy (ref)
    const pts = [[cx - 125, bot], [cx - 125, top + 46], [cx - 76, top], [cx + 76, top], [cx + 125, top + 46], [cx + 125, bot]];
    ctx.fillStyle = C.topDark; ctx.globalAlpha = 0.3; ctx.beginPath(); ctx.moveTo(...pts[0]); pts.forEach(q => ctx.lineTo(...q)); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
    inkPath(ctx, pts, { width: 6, color: L });
    for (const s of [-1, 1]) { inkPath(ctx, [[cx + s * 125, top + 46], [cx + s * 76, top]], { width: 8, color: L }); inkPath(ctx, [[cx + s * 112, top + 52], [cx + s * 70, top + 12]], { width: 3, color: C.topDark }); }
    for (const x of [0.25, 0.75]) inkPath(ctx, [[w * x, h * 0.12], [w * x, h]], { width: 3, color: C.topDark });
    for (const [x, y, s] of [[0.36, 0.3, 1], [0.62, 0.36, -1], [0.43, 0.48, 1]]) inkPath(ctx, [[w * x, h * y], [w * x + s * 30, h * y + 18], [w * x + s * 58, h * y + 14]], { width: 3, color: C.topDark, jitter: 1 });
    if (C.print) { ctx.font = 'bold 64px Arial Black, Arial'; ctx.textAlign = 'center'; ctx.lineWidth = 8; ctx.strokeStyle = C.line; ctx.strokeText(C.print, cx, h * 0.38); ctx.fillStyle = '#ffffff'; ctx.fillText(C.print, cx, h * 0.38); }
  },
  henley(ctx, w, h, C) {   // long-sleeve henley: 3-button placket
    ctx.fillStyle = C.top; ctx.fillRect(0, 0, w, h); const cx = w / 2, L = shade(C.top, -0.25);
    inkPath(ctx, [[cx - 18, 0], [cx - 18, h * 0.3], [cx + 18, h * 0.3], [cx + 18, 0]], { width: 3, color: L });
    for (let k = 0; k < 3; k++) { ctx.fillStyle = '#e8e2d4'; ctx.beginPath(); ctx.arc(cx, h * (0.07 + k * 0.08), 8, 0, 7); ctx.fill(); ctx.strokeStyle = L; ctx.lineWidth = 2; ctx.stroke(); }
  },
  turtle(ctx, w, h, C) {   // fine-rib turtleneck
    ctx.fillStyle = C.top; ctx.fillRect(0, 0, w, h); ctx.globalAlpha = 0.35; ctx.fillStyle = shade(C.top, -0.25); for (let i = 0; i < 90; i++) ctx.fillRect((i + 0.5) / 90 * w - 1.5, 0, 3, h); ctx.globalAlpha = 1;
  },
  shirt(ctx, w, h, C) {   // button-up shirt (collar is a mesh); C.check = gingham
    ctx.fillStyle = C.top; ctx.fillRect(0, 0, w, h); const cx = w / 2, L = shade(C.top, -0.25);
    if (C.check) { ctx.globalAlpha = 0.3; ctx.fillStyle = C.check; for (let x = 0; x < w; x += 40) ctx.fillRect(x, 0, 6, h); for (let y = 0; y < h; y += 40) ctx.fillRect(0, y, w, 6); ctx.globalAlpha = 1; }
    inkPath(ctx, [[cx - 20, 0], [cx - 20, h]], { width: 3, color: L }); inkPath(ctx, [[cx + 20, 0], [cx + 20, h]], { width: 3, color: L });
    for (let k = 0; k < 6; k++) { ctx.fillStyle = '#f4f2ec'; ctx.beginPath(); ctx.arc(cx, h * (0.1 + k * 0.15), 8, 0, 7); ctx.fill(); ctx.strokeStyle = L; ctx.lineWidth = 2; ctx.stroke(); }
  },
  zipHoodie(ctx, w, h, C) {   // open zip-up hoodie over a tee
    PAINT.hoodie(ctx, w, h, { ...C, print: '' });
    const cx = w / 2, L = shade(C.top, -0.35);
    ctx.fillStyle = C.top; ctx.fillRect(cx - 130, h * 0.5, 260, h * 0.5);   // no kangaroo pocket: split pockets instead
    for (const s of [-1, 1]) inkPath(ctx, [[cx + s * 150, h * 0.62], [cx + s * 95, h * 0.84]], { width: 8, color: L });
    inkPath(ctx, [[cx - 34, 0], [cx - 26, h], [cx + 26, h], [cx + 34, 0]], { width: 0, close: true, fill: C.shirt || '#f4f1ea' });
    for (const s of [-1, 1]) { inkPath(ctx, [[cx + s * 34, 0], [cx + s * 26, h]], { width: 5, color: L }); for (let y = 6; y < h; y += 14) { ctx.fillStyle = '#9aa2ae'; ctx.fillRect(cx + s * 30 - 4, y, 8, 6); } }
    ctx.fillStyle = '#c9ced6'; ctx.fillRect(cx - 40, h * 0.86, 14, 34); inkPath(ctx, [[cx - 40, h * 0.86], [cx - 26, h * 0.86], [cx - 26, h * 0.86 + 34], [cx - 40, h * 0.86 + 34]], { width: 3, close: true, color: C.line });   // zip pull
  },
  knit(ctx, w, h, C) {   // chunky cable-knit sweater (the reference girl's cream jumper)
    ctx.fillStyle = C.top; ctx.fillRect(0, 0, w, h);
    const L = shade(C.top, -0.2), Hi = shade(C.top, 0.35);
    for (let i = 0; i < 56; i++) { const x = (i + 0.5) / 56 * w; ctx.globalAlpha = 0.6; ctx.fillStyle = L; ctx.fillRect(x - 2, 0, 4, h); ctx.globalAlpha = 0.5; ctx.fillStyle = Hi; ctx.fillRect(x + 4, 0, 3, h); }
    ctx.globalAlpha = 1; const cx = w / 2;
    for (const dx of [-150, 0, 150]) {   // cables: twisted rope columns
      ctx.fillStyle = C.top; ctx.fillRect(cx + dx - 34, 0, 68, h);
      for (let y = -20; y < h; y += 52) for (const s of [-1, 1]) {
        inkPath(ctx, [[cx + dx - s * 28, y], [cx + dx + s * 28, y + 52]], { width: 7, color: L });
        inkPath(ctx, [[cx + dx - s * 24, y + 4], [cx + dx + s * 24, y + 48]], { width: 3, color: Hi });
      }
      for (const s of [-1, 1]) inkPath(ctx, [[cx + dx + s * 40, 0], [cx + dx + s * 40, h]], { width: 4, color: L });
    }
  },
  pajama(ctx, w, h, C) {   // star-print PJ top with a button placket
    ctx.fillStyle = C.top; ctx.fillRect(0, 0, w, h);
    drawStars(ctx, w, h, C.starC || '#ffffff', 11, 13);
    const cx = w / 2; ctx.fillStyle = C.top; ctx.fillRect(cx - 22, h * 0.05, 44, h);
    inkPath(ctx, [[cx - 22, h * 0.05], [cx - 22, h]], { width: 3, color: C.topDark }); inkPath(ctx, [[cx + 22, h * 0.05], [cx + 22, h]], { width: 3, color: C.topDark });
    for (let k = 0; k < 4; k++) { ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(cx, h * (0.16 + k * 0.2), 10, 0, 7); ctx.fill(); ctx.strokeStyle = C.topDark; ctx.lineWidth = 3; ctx.stroke(); }
  },
  puffer(ctx, w, h, C) {   // quilted puffer, zipped open at the collar: quilt seams line up with the mesh bulges (rows set in OUTFITS)
    ctx.fillStyle = C.top; ctx.fillRect(0, 0, w, h);
    const L = shade(C.top, 0.25), rows = 5, cx = w / 2;
    for (let k = 1; k < rows; k++) inkPath(ctx, [[0, h - k / rows * h], [w, h - k / rows * h]], { width: 5, color: '#0c0c12' });
    for (let k = 0; k < rows; k++) { ctx.globalAlpha = 0.35; ctx.fillStyle = L; ctx.fillRect(0, h - (k + 0.72) / rows * h, w, 10); } ctx.globalAlpha = 1;
    inkPath(ctx, [[cx - 40, 0], [cx, h * 0.2], [cx + 40, 0]], { width: 0, close: true, fill: C.shirt || '#f2c33a' });
    inkPath(ctx, [[cx, h * 0.2], [cx, h]], { width: 5, color: '#0c0c12' }); inkPath(ctx, [[cx + 6, h * 0.2], [cx + 6, h]], { width: 2, color: '#8a8e9a' });
    for (const s of [-1, 1]) inkPath(ctx, [[cx + s * 130, h * 0.66], [cx + s * 170, h * 0.86]], { width: 6, color: '#0c0c12' });
  },
  coat(ctx, w, h, C) {   // open wool coat over a shirt (+ scarf mesh)
    ctx.fillStyle = C.top; ctx.fillRect(0, 0, w, h);
    const cx = w / 2, L = shade(C.top, -0.35);
    inkPath(ctx, [[cx - 90, 0], [cx - 60, h], [cx + 60, h], [cx + 90, 0]], { width: 0, close: true, fill: C.shirt });
    for (let k = 0; k < 4; k++) { ctx.fillStyle = shade(C.shirt, -0.3); ctx.beginPath(); ctx.arc(cx, h * (0.3 + k * 0.17), 7, 0, 7); ctx.fill(); }
    for (const s of [-1, 1]) { inkPath(ctx, [[cx + s * 90, 0], [cx + s * 60, h]], { width: 6, color: L }); inkPath(ctx, [[cx + s * 90, 0], [cx + s * 150, h * 0.2], [cx + s * 84, h * 0.36]], { width: 5, color: L }); }
    for (const s of [-1, 1]) { inkPath(ctx, [[cx + s * 120, h * 0.68], [cx + s * 210, h * 0.68]], { width: 5, color: L }); inkPath(ctx, [[cx + s * 120, h * 0.68], [cx + s * 120, h * 0.72], [cx + s * 210, h * 0.72], [cx + s * 210, h * 0.68]], { width: 3, color: L }); }
    for (const x of [0.25, 0.75]) inkPath(ctx, [[w * x, 0], [w * x, h]], { width: 3, color: shade(C.top, -0.18) });
  },
  vest(ctx, w, h, C) {
    ctx.fillStyle = C.top; ctx.fillRect(0, 0, w, h);
    const cx = w / 2;
    inkPath(ctx, [[cx - 85, 0], [cx, h * 0.42], [cx + 85, 0]], { width: 0, close: true, fill: C.shirt });
    if (C.tie) inkPath(ctx, [[cx - 14, 0], [cx + 14, 0], [cx + 20, h * 0.36], [cx, h * 0.42], [cx - 20, h * 0.36]], { width: 4, close: true, fill: C.tie, color: C.line });
    inkPath(ctx, [[cx - 85, 0], [cx, h * 0.42], [cx + 85, 0]], { width: 5, color: C.line });
    for (let y = h * 0.5; y < h * 0.9; y += 40) for (let x = 0; x < w; x += 46) inkPath(ctx, [[x, y], [x + 23, y + 20], [x + 46, y]], { width: 2.5, color: C.topDark });   // argyle-ish knit
    ctx.fillStyle = C.topDark; ctx.fillRect(0, h * 0.92, w, h * 0.08);
  },
  jacket(ctx, w, h, C) {   // team/track jacket: zip, chest stripe, text
    ctx.fillStyle = C.top; ctx.fillRect(0, 0, w, h);
    const cx = w / 2;
    ctx.fillStyle = C.accent; ctx.fillRect(0, h * 0.32, w, h * 0.07);
    inkPath(ctx, [[cx, 0], [cx, h]], { width: 5, color: C.line }); inkPath(ctx, [[cx + 7, 0], [cx + 7, h]], { width: 2, color: '#d8dde6' });
    ctx.fillStyle = C.topDark; ctx.fillRect(0, h * 0.92, w, h * 0.08);
    if (C.print) { ctx.save(); ctx.font = 'bold 74px Arial Black, Arial'; ctx.textAlign = 'center'; ctx.lineWidth = 9; ctx.strokeStyle = C.line; ctx.fillStyle = '#ffffff';
      ctx.strokeText(C.print, 0.02 * w + 120, h * 0.62); ctx.fillText(C.print, 0.02 * w + 120, h * 0.62); ctx.strokeText(C.print, w - 120, h * 0.62); ctx.fillText(C.print, w - 120, h * 0.62); ctx.restore(); }
  },
  flannel(ctx, w, h, C) {   // open plaid over-shirt on a graphic tee
    ctx.fillStyle = C.top; ctx.fillRect(0, 0, w, h);
    ctx.globalAlpha = 0.35; ctx.fillStyle = C.topDark;
    for (let x = 0; x < w; x += 64) ctx.fillRect(x, 0, 22, h);
    for (let y = 0; y < h; y += 64) ctx.fillRect(0, y, w, 22);
    ctx.globalAlpha = 1;
    const cx = w / 2;
    inkPath(ctx, [[cx - 70, 0], [cx - 60, h], [cx + 60, h], [cx + 70, 0]], { width: 0, close: true, fill: C.shirt });
    for (const s of [-1, 1]) inkPath(ctx, [[cx + s * 70, 0], [cx + s * 60, h]], { width: 5, color: C.line });
    // paint-splat star on the tee (film club kid)
    inkPath(ctx, curve(t => { const a = t * Math.PI * 2, r = 26 + 12 * Math.sin(a * 5); return [cx + Math.cos(a) * r, h * 0.42 + Math.sin(a) * r]; }, 40), { width: 3, close: true, fill: '#f2b33d', color: C.line });
  },
  tee(ctx, w, h, C) {
    ctx.fillStyle = C.top; ctx.fillRect(0, 0, w, h);
    if (C.stripes) { ctx.fillStyle = C.stripes; for (let y = h * 0.08; y < h; y += 64) ctx.fillRect(0, y, w, 24); }
    if (C.graphic) { const cx = w / 2, cy = h * 0.4; ctx.fillStyle = C.graphic; ctx.beginPath(); ctx.arc(cx, cy, 95, 0, 7); ctx.fill(); ctx.fillStyle = C.top; ctx.beginPath(); ctx.arc(cx + 30, cy - 25, 80, 0, 7); ctx.fill();
      ctx.fillStyle = C.graphic; for (const [x, y, r] of [[-120, -70, 10], [110, 60, 8], [-60, 90, 6]]) { ctx.beginPath(); ctx.arc(cx + x, cy + y, r, 0, 7); ctx.fill(); } }
    if (C.print) { ctx.font = 'bold 58px Arial Black, Arial'; ctx.textAlign = 'center'; ctx.fillStyle = C.printColor || '#ffffff'; ctx.fillText(C.print, w / 2, h * 0.42); }
  },
  apron(ctx, w, h, C) {
    ctx.fillStyle = C.shirt; ctx.fillRect(0, 0, w, h);
    const cx = w / 2;
    inkPath(ctx, [[cx - 150, h * 0.08], [cx + 150, h * 0.08], [cx + 190, h], [cx - 190, h]], { width: 5, close: true, fill: C.top, color: C.line });
    inkPath(ctx, [[cx - 80, h * 0.6], [cx + 80, h * 0.6], [cx + 80, h * 0.78], [cx - 80, h * 0.78]], { width: 4, close: true, color: C.line });
    ctx.fillStyle = '#d8d8d8'; ctx.fillRect(cx - 60, h * 0.6 - 30, 8, 34); ctx.fillRect(cx - 40, h * 0.6 - 38, 6, 42);   // comb + scissors
  },
};
// outfit -> torso painter, sleeve colour key, lower body
const OUTFITS = {
  suit:     { paint: 'suit', sleeve: 'top', lower: 'pants', collar: 'shirt' },
  dress:    { paint: 'dress', sleeve: 'top', lower: 'skirt' },
  cardigan: { paint: 'cardigan', sleeve: 'top', lower: 'skirt' },
  cassock:  { paint: 'cassock', sleeve: 'top', lower: 'robe' },
  polo:     { paint: 'polo', sleeve: 'top', lower: 'pants', collar: 'top', shortSleeve: true },
  hoodie:   { paint: 'hoodie', sleeve: 'top', lower: 'pants', hood: true, strings: true, ribHem: true, ribCuff: true, folds: true },
  zipHoodie:{ paint: 'zipHoodie', sleeve: 'top', lower: 'pants', hood: true, strings: true, ribHem: true, ribCuff: true, folds: true },
  knit:     { paint: 'knit', fabric: 'knit', skirtTuck: true, sleeve: 'top', lower: 'skirt', rollNeck: 'top', ribHem: true, ribCuff: true, folds: true, knitSleeve: true, bulk: 1.06 },
  knitPants:{ paint: 'knit', fabric: 'knit', sleeve: 'top', lower: 'pants', rollNeck: 'top', ribHem: true, ribCuff: true, folds: true, knitSleeve: true, bulk: 1.06 },
  pajama:   { paint: 'pajama', sleeve: 'top', lower: 'pants', crew: 'topDark', ribCuff: true, folds: true, starSleeve: true, starPants: true },
  puffer:   { paint: 'puffer', fabric: 'nylon', sleeve: 'top', lower: 'pants', rollNeck: 'shirt', standCollar: true, quilt: 5, bulk: 1.14, folds: false, puffSleeve: true },
  // layered (base garment + open over-layer). over = OVER painter, drop = over-layer length change (+ longer / - cropped)
  flannelHoodie: { paint: 'hoodie', sleeve: 'top', lower: 'pants', hood: true, strings: true, ribHem: true, ribCuff: true, over: 'flannel', drop: 0.08, jeans: true },
  denimHoodie:   { paint: 'hoodie', sleeve: 'top', lower: 'pants', hood: true, strings: true, ribHem: true, ribCuff: true, over: 'denim', drop: -0.1 },
  bomberHoodie:  { paint: 'hoodie', sleeve: 'top', lower: 'pants', hood: true, strings: true, ribHem: true, ribCuff: true, over: 'bomber', drop: -0.06, jeans: true },
  flannelTee:    { paint: 'tee', sleeve: 'top', lower: 'pants', collar: 'top', over: 'flannel', drop: 0.1, jeans: true },
  cardiSkirt:    { paint: 'tee', sleeve: 'top', lower: 'skirt', collar: 'top', over: 'cardigan', drop: 0.12 },
  blouseCardi:   { paint: 'shirt', sleeve: 'top', lower: 'skirt', shirtCollar: true, over: 'cardigan', drop: 0.02, folds: true },   // collared blouse + open cardigan + skirt (+ spec.collarBow)
  blouseCardiPants: { paint: 'shirt', sleeve: 'top', lower: 'pants', shirtCollar: true, over: 'cardigan', drop: 0.02, folds: true },   /* 2026-12-01: Mia's look with fitted pants (kneeling astride: no skirt deforming) */
  cardiPants:    { paint: 'tee', sleeve: 'top', lower: 'pants', collar: 'top', over: 'cardigan', drop: 0.12, jeans: true },
  teeCrew:  { paint: 'tee', sleeve: 'top', lower: 'pants', crew: 'topDark', shortSleeve: true, folds: true },
  tank:     { paint: 'tee', sleeve: 'top', lower: 'pants', shortSleeve: true, tank: true, crew: 'topDark', ribHem: true },   /* 2026-12-02 s91: plain sleeveless tank top (no sleeve puff, bare arms) */
  henley:   { paint: 'henley', sleeve: 'top', lower: 'pants', crew: 'topDark', folds: true },
  turtle:   { paint: 'turtle', sleeve: 'top', lower: 'pants', rollNeck: 'top', ribHem: true, ribCuff: true, folds: true, knitSleeve: true, fabric: 'knit' },
  shirt:    { paint: 'shirt', sleeve: 'top', lower: 'pants', shirtCollar: true, folds: true },
  coat:     { paint: 'coat', sleeve: 'top', lower: 'pants', collar: 'shirt', scarf: true, tail: 0.42, folds: true, bulk: 1.04 },
  duckCrop: { paint: 'duckCrop', sleeve: 'sleeveC', lower: 'pants', collar: 'sleeveC', shortSleeve: true },
  vest:     { paint: 'vest', sleeve: 'shirt', lower: 'pants', collar: 'shirt' },
  jacket:   { paint: 'jacket', sleeve: 'top', lower: 'pants', collar: 'top' },
  flannel:  { paint: 'flannel', sleeve: 'top', lower: 'pants' },
  tee:      { paint: 'tee', sleeve: 'top', lower: 'pants', shortSleeve: true },
  teeSkirt: { paint: 'tee', sleeve: 'top', lower: 'skirt', shortSleeve: true },
  apron:    { paint: 'apron', sleeve: 'shirt', lower: 'pants', shortSleeve: true },
};

const OVER_DROP = { varsity: -0.02, gloss: -0.04, leatherBrown: 0.05, flannel: 0.08, denim: -0.1, bomber: -0.06, cardigan: 0.12, leather: -0.08 };

// ------------------------------------------------------------------ hair
function capMesh(R, C, { tilt = -0.25, cover = 0.56, scale = 1.07, seed = 3 } = {}) {
  const capTex = canvasTex(1024, 512, (ctx, w, h) => {
    resetSeed(seed); ctx.fillStyle = C.hair; ctx.fillRect(0, 0, w, h);
    for (let k = 0; k < 16; k++) { const x = (k + 0.5) / 16 * w; inkPath(ctx, [[x, 0], [x + (rand() - 0.5) * 30, h]], { width: 3, color: C.hairLine, jitter: 2 }); }
    ctx.globalAlpha = 0.5; ctx.fillStyle = C.hairLight; for (let k = 0; k < 6; k++) ctx.fillRect((k + 0.3) / 6 * w, h * 0.3, 8, h * 0.3);
  });
  capTex.wrapS = THREE.RepeatWrapping;
  const cap = toonMesh(new THREE.SphereGeometry(R * scale, seg(40, 12), seg(24, 8), 0, Math.PI * 2, 0, Math.PI * cover), toonMat('#ffffff', { map: capTex, soft: true }));
  cap.rotation.x = tilt;
  return cap;
}
// spiky / clumped fringe across the forehead: a thick sheet hugging the head
function fringe(R, C, { span = 1.25, clumps = 6, tip = 14, sweep = 0.0, lift = 0, topEl = 72, valley = 40, tipJitter = 0.0, seed = 5 } = {}) {
  const tex = canvasTex(1024, 256, (ctx, w, h) => {
    resetSeed(seed); ctx.fillStyle = C.hair; ctx.fillRect(0, 0, w, h);
    for (let k = 0; k <= clumps; k++) inkPath(ctx, [[k / clumps * w, h], [k / clumps * w + 10, h * 0.3]], { width: 5, color: C.hairLine, jitter: 2 });
    ctx.fillStyle = C.hairLight; ctx.globalAlpha = 0.5; for (let k = 0; k < clumps; k++) ctx.fillRect((k + 0.35) / clumps * w, h * 0.15, 7, h * 0.3);
  });
  resetSeed(seed);
  const jit = Array.from({ length: clumps + 2 }, () => (rand() - 0.5) * tipJitter);
  const D = THREE.MathUtils.degToRad;
  return toonMesh(thickSheet((u, v) => {
    const a = (u - 0.5) * 2 * span + sweep * (1 - v) * (1 - v);
    const k = Math.pow(tri(u * clumps), 0.85);
    const edge = Math.abs(u - 0.5) * 2;
    const tipEl = D(tip + edge * edge * 22 + lift + jit[Math.floor(u * clumps)] * 30);
    const valEl = D(valley + edge * 8);
    const bottom = valEl - k * (valEl - tipEl);
    const el = bottom + v * (D(topEl) - bottom);
    const r = R * (1.08 + 0.07 * (1 - v) * k + lift * 0.006 * (1 - v) * k);
    return V(r * Math.cos(el) * Math.sin(a), r * Math.sin(el), r * Math.cos(el) * Math.cos(a));
  }, { nu: clumps * 10, nv: 10, thickness: 0.035 }), [toonMat('#ffffff', { map: tex }), toonMat(C.hairDark), toonMat(C.hair)]);
}
// curtain of hair behind/around the head down to `len` below the head centre
function backCurtain(R, C, { len = 1.2, width = 1.0, spread = 1.15, seed = 9, front = 0.62 } = {}) {
  const tex = hairTexture(C.hair, C.hairLine, C.hairLight, { strands: 14, seed });
  return toonMesh(thickSheet((u, v) => {
    const a = Math.PI + (u - 0.5) * 2 * Math.PI * front;            // wraps from one side, round the back, to the other
    const y = R * 0.55 - v * len;
    const rr = R * (1.08 + 0.12 * smooth(0.0, 0.5, v)) * (spread + (1 - spread) * (1 - v)) * width;
    const sideK = Math.abs(Math.sin(a));
    return V(rr * Math.sin(a), y + (v > 0.92 ? tri(u * 9) * 0.06 * (v - 0.92) / 0.08 : 0), rr * Math.cos(a) * (0.92 + 0.08 * sideK));
  }, { nu: 48, nv: 16, thickness: 0.04, flip: -1 }), [toonMat('#ffffff', { map: tex, soft: true }), toonMat(C.hairDark), toonMat(C.hair)]);
}
function bumps(R, C, { n = 40, size = 0.13, band = [0.1, 1.0], seed = 4 } = {}) {   // curly / permed hair
  const g = new THREE.Group(); resetSeed(seed);
  const m = toonMat(C.hair), md = toonMat(C.hairDark);
  for (let i = 0; i < n; i++) {
    const y = band[0] + (band[1] - band[0]) * (i / n), th = i * 2.39996;
    const r = Math.sqrt(1 - y * y);
    const d = V(Math.cos(th) * r, y, Math.sin(th) * r);
    if (d.z > 0.55 && d.y < 0.5) continue;                     // keep the face clear
    const s = ball(R * size * (0.85 + rand() * 0.4), null, { mat: i % 4 ? m : md, outlineScale: 0.7 });
    s.position.copy(d.multiplyScalar(R * 1.02)); g.add(s);
  }
  return g;
}

export function buildHair(head, R, style, C) {
  const hair = new THREE.Group(); hair.name = 'hair'; head.add(hair);
  const add = (...m) => m.forEach(x => hair.add(x));
  const cap = (o = {}) => capMesh(R, C, { cover: 0.5, tilt: -0.45, ...o });
  switch (style) {
    case 'short':    add(cap(), fringe(R, C, { span: 1.2, clumps: 7, tip: 30, valley: 48, sweep: 0.3 })); break;
    case 'quiff': {  // Brandon: swept-up front lobe, forehead showing
      add(cap({ tilt: -0.55 }));
      const q = fringe(R, C, { span: 1.25, clumps: 6, tip: 40, valley: 50, topEl: 78, lift: 8, sweep: 0.7, seed: 8 }); q.scale.set(1.02, 1.04, 1.06); add(q);
      break;
    }
    case 'spiky':    add(cap(), fringe(R, C, { span: 1.3, clumps: 7, tip: 18, valley: 40, lift: 4, tipJitter: 1.0, seed: 6 })); break;
    case 'curly':    add(cap({ scale: 1.05 }), bumps(R, C, { n: 70, size: 0.16, band: [-0.1, 0.98] })); break;
    case 'perm':     add(cap({ scale: 1.05 }), bumps(R, { ...C, hairDark: C.hair }, { n: 64, size: 0.16, band: [0.08, 0.98], seed: 11 })); break;
    case 'long':     add(cap(), fringe(R, C, { span: 1.3, clumps: 6, tip: 14, valley: 36, seed: 7 }), backCurtain(R, C, { len: 1.25, spread: 1.15 })); break;
    case 'longPart': {   // centre-parted, no bangs, face framed
      add(cap({ tilt: -0.5 }), backCurtain(R, C, { len: 1.15, spread: 1.1, front: 0.78 }));
      for (const s of [-1, 1]) { const f = fringe(R, C, { span: 0.62, clumps: 2, tip: 22, valley: 34, topEl: 84, seed: 12 + s }); f.rotation.y = s * 0.62; add(f); }
      break;
    }
    case 'bob':      add(cap(), fringe(R, C, { span: 1.35, clumps: 7, tip: 14, valley: 36, seed: 13 }), backCurtain(R, C, { len: 0.72, spread: 1.18, front: 0.7 })); break;
    case 'bun': {
      add(cap({ tilt: -0.3 }));
      for (const s of [-1, 1]) { const f = fringe(R, C, { span: 0.62, clumps: 2, tip: 34, valley: 44, topEl: 84, seed: 14 + s }); f.rotation.y = s * 0.62; add(f); }
      const b = ball(R * 0.36, C.hair); b.position.set(0, R * 0.62, -R * 0.78); add(b);
      break;
    }
    case 'lowBun': {
      add(cap({ tilt: -0.3 }));
      for (const s of [-1, 1]) { const f = fringe(R, C, { span: 0.62, clumps: 2, tip: 30, valley: 42, topEl: 84, seed: 15 + s }); f.rotation.y = s * 0.66; add(f); }
      const b = ball(R * 0.34, C.hair); b.position.set(0, -R * 0.1, -R * 0.98); add(b);
      break;
    }
    case 'pigtails': {
      add(cap(), fringe(R, C, { span: 1.3, clumps: 6, tip: 16, valley: 38 }));
      for (const s of [-1, 1]) { const t = limb(R * 0.15, R * 0.75, C.hair, { taper: 0.45 }); t.position.set(s * R * 0.88, R * 0.25, -R * 0.35); t.rotation.z = s * 0.45; add(t);
        const tie = ball(R * 0.1, C.accent || '#e8507a'); tie.position.set(s * R * 0.9, R * 0.25, -R * 0.35); add(tie); }
      break;
    }
    case 'ponytail': {
      add(cap(), fringe(R, C, { span: 1.3, clumps: 6, tip: 16, valley: 38, sweep: 0.3 }));
      const t = limb(R * 0.2, R * 1.4, C.hair, { taper: 0.4 }); t.position.set(0, R * 0.55, -R * 0.95); t.rotation.x = 0.35; add(t);
      break;
    }
    case 'baldRing': {  // bald crown, hair ring round the back + sides
      const g = new THREE.TorusGeometry(R * 0.86, R * 0.14, 12, 40, Math.PI * 1.25);
      const ring = toonMesh(g, toonMat(C.hair), { outlineScale: 0.8 });
      ring.rotation.set(Math.PI / 2 - 0.12, 0, Math.PI * 1.375 - Math.PI / 2); ring.position.y = -R * 0.04; ring.scale.set(1.08, 1.12, 1); add(ring);
      break;
    }
    case 'franklin': {  // bald crown, long grey hair hanging from the sides/back
      const g = new THREE.TorusGeometry(R * 0.86, R * 0.14, 12, 40, Math.PI * 1.25);
      const ring = toonMesh(g, toonMat(C.hair), { outlineScale: 0.8 });
      ring.rotation.set(Math.PI / 2 - 0.12, 0, Math.PI * 1.375 - Math.PI / 2); ring.position.y = -R * 0.04; ring.scale.set(1.08, 1.12, 1); add(ring);
      const back = backCurtain(R, C, { len: 1.15, spread: 1.05, front: 0.62 }); back.position.y = -R * 0.45; add(back);
      break;
    }
    case 'buzz':     add(cap({ cover: 0.47, scale: 1.03 })); break;
    case 'none': break;
  }
  return hair;
}

// ------------------------------------------------------------------ accessories
function glasses3D(head, R, st, color = '#2b2a33') {
  const g = new THREE.Group();
  const m = toonMat(color);
  const rr = st.eyeR * R * 1.75;
  for (const s of [-1, 1]) {
    const x = st.eyeX * R * s, y = st.eyeY * R, z = Math.sqrt(Math.max(0, (R * 1.04) ** 2 - x * x - y * y)) + 0.03;
    const ring = toonMesh(new THREE.TorusGeometry(rr, 0.012, 8, 32), m, { outlineScale: 0.5 });
    ring.position.set(x, y, z); ring.rotation.y = s * 0.28; g.add(ring);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(rr, 24), new THREE.MeshBasicMaterial({ color: '#dfefff', transparent: true, opacity: 0.18, depthWrite: false }));
    lens.position.copy(ring.position); lens.rotation.y = ring.rotation.y; g.add(lens);
    const arm = toonMesh(new THREE.CylinderGeometry(0.01, 0.01, R * 0.7, 6).rotateX(Math.PI / 2), m, { outlineScale: 0.5 });
    arm.position.set(s * R * 0.9, y + 0.02, z * 0.35); arm.rotation.y = s * 0.15; g.add(arm);
  }
  const bridge = toonMesh(new THREE.CylinderGeometry(0.01, 0.01, st.eyeX * R * 2 - rr * 2.1, 6).rotateZ(Math.PI / 2), m, { outlineScale: 0.5 });
  bridge.position.set(0, st.eyeY * R + 0.02, Math.sqrt(R * R * 1.08 - (st.eyeY * R) ** 2) + 0.02); g.add(bridge);
  head.add(g); return g;
}
function baseballCap(head, R, C) {
  const g = new THREE.Group();
  const tex = canvasTex(1024, 512, (ctx, w, h) => {
    ctx.fillStyle = C.cap; ctx.fillRect(0, 0, w, h);
    for (let k = 0; k < 6; k++) inkPath(ctx, [[k / 6 * w, 0], [k / 6 * w, h]], { width: 3, color: C.capLine || '#00000055' });
    if (C.capLogo) { const cx = w * 0.75, cy = h * 0.55;  // front of the sphere segment lands at u≈0.75
      inkPath(ctx, [[cx - 46, cy - 36], [cx + 46, cy - 36], [cx, cy + 48]], { width: 6, close: true, fill: '#f6c44b', color: '#5a2a12' });
      for (const [px, py] of [[-14, -16], [14, -12], [0, 12]]) { ctx.fillStyle = '#d0402e'; ctx.beginPath(); ctx.arc(cx + px, cy + py, 9, 0, 7); ctx.fill(); } }
  });
  const dome = toonMesh(new THREE.SphereGeometry(R * 1.08, 40, 20, 0, Math.PI * 2, 0, Math.PI * 0.47), toonMat('#ffffff', { map: tex }));
  dome.rotation.x = -0.2; g.add(dome);
  const brim = toonMesh(new THREE.CylinderGeometry(R * 0.62, R * 0.62, 0.035, 32, 1, false, -Math.PI / 2, Math.PI), toonMat(C.capBrim || C.cap));
  brim.scale.set(1, 1, 1.1); brim.position.set(0, R * 0.22, R * 0.82); brim.rotation.x = 0.12; g.add(brim);
  const btn = ball(0.04, C.cap); btn.position.y = R * 1.1; g.add(btn);
  head.add(g); return g;
}
export function phoneProp({ glow = true } = {}) {
  const g = new THREE.Group();
  const body = toonMesh(new THREE.BoxGeometry(0.16, 0.3, 0.025), toonMat('#1c1d26'), { outlineScale: 0.6 }); g.add(body);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.135, 0.265), new THREE.MeshBasicMaterial({ color: glow ? '#bfe2ff' : '#2a2f3e' }));
  scr.position.z = 0.0135; g.add(scr); g.userData.screen = scr;
  return g;
}
export function tissueProp() {
  const g = new THREE.Group(); resetSeed(17);
  for (let i = 0; i < 5; i++) { const b = ball(0.05 + rand() * 0.03, '#fbfbf8', { outlineScale: 0.6 }); b.position.set((rand() - 0.5) * 0.08, (rand() - 0.5) * 0.08, (rand() - 0.5) * 0.06); g.add(b); }
  return g;
}
export function bookProp(color = '#3a2230') {
  const g = new THREE.Group();
  const b = toonMesh(new THREE.BoxGeometry(0.34, 0.44, 0.07), toonMat(color), { outlineScale: 0.7 }); g.add(b);
  const pages = new THREE.Mesh(new THREE.BoxGeometry(0.31, 0.42, 0.072), toonMat('#f1e8d2')); pages.position.x = 0.02; g.add(pages);
  const cross = new THREE.Mesh(new THREE.PlaneGeometry(0.03, 0.14), new THREE.MeshBasicMaterial({ color: '#d4b25a' })); cross.position.z = 0.037; g.add(cross);
  const cb = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.03), new THREE.MeshBasicMaterial({ color: '#d4b25a' })); cb.position.set(0, 0.03, 0.037); g.add(cb);
  return g;
}

// ------------------------------------------------------------------ the factory
export function createPerson(spec) {
  const S = typeof spec === 'string' ? CAST[spec] : spec;
  const b = { ...BUILDS[S.build || 'male'], ...(S.buildOverride || {}) };
  const C = { skin: SKIN, line: '#1b2142', hairLine: '#00000055', ...S.colors };
  C.hairDark = C.hairDark || shade(C.hair || '#333', -0.25); C.hairLight = C.hairLight || shade(C.hair || '#333', 0.25);
  C.topDark = C.topDark || shade(C.top, -0.18);
  const p = {
    headR: b.headR, neckLen: 0.08, torsoLen: b.T, pelvisH: 0.05,
    shoulderX: b.r * 0.98 + b.armR * 0.3, shoulderDrop: 0.1 + b.r * 0.08, upperArm: b.ua, foreArm: b.fa,
    hipX: Math.max(0.1, b.r * 0.42), thigh: b.th, shin: b.sh, ankleH: 0.09, restArm: b.shape === 'belly' ? 14 : 7,
  };
  const J = buildRig(p);
  const R = p.headR;

  // face style registered under the character's id so Face() can find it
  // face style (2026-11-28): everyone gets the same animated expression style as the leads -
  //   guys -> Nick's (MC 'bean' eyes under a lid line, eased blinks/mouth), girls -> Ava's (anime eyes + lashes).
  //   spec.faceStyle: 'old' keeps the original dot eyes; spec.face still overrides any field.
  const OLD_FS = { eyeX: 0.27, eyeY: -0.16, eyeR: 0.1, eyeType: 'dot', browY: 0.08, browLen: 0.12, mouthY: -0.46, mouthW: 0.11, blushX: 0.48, blushY: -0.36, blushDefault: 0, lashes: false };
  const fem = b.shape === 'female';
  const NEW_FS = fem
    ? { anim: true, eyeType: 'anime', lashes: true, eyeR: 0.092, eyeX: 0.33, eyeY: -0.12, browY: 0.08, browLen: 0.11, mouthY: -0.45, mouthW: 0.12, blushX: 0.5, blushY: -0.35, blushDefault: 0, irisDark: '#2a1d4a', irisLight: '#8a6ad8' }
    : { ...FACE_STYLES.nerd, anim: true };
  const fs = { ...(S.faceStyle === 'old' ? OLD_FS : NEW_FS), skin: C.skin, ...S.face };
  const fsName = 'person_' + (S.id || Math.random().toString(36).slice(2));
  FACE_STYLES[fsName] = fs;
  const head = ball(R, C.skin); head.position.y = R * 0.92; J.head.add(head);
  const face = new Face(fsName); head.add(faceShell(R, face));
  if (!S.cap && GIRL_STYLES.includes(S.hair)) {   // anime cel hair (girls): clumps + angel ring + drawn fringe shadow on the face
    const gh = buildGirlHair(head, R, S.hair, { hair: C.hair, hairDark: S.colors?.hairDark, hairLight: S.colors?.hairLight, hairGlow: S.colors?.hairGlow, band: S.colors?.band, hairLine: S.colors?.hairLine, bow: S.colors?.bow, ribbon: C.ribbon || C.accent }, { fringeLift: S.fringeLift || 0 });
    if (gh.shadow) { face.style = { ...face.style, hairShadow: { outline: gh.shadow, ...(gh.shadowStyle || {}) } }; face.redraw(); }
  } else if (!S.cap) buildHair(head, R, S.hair || 'short', { ...C, hair: C.hair || '#333' });
  else { const sb = capMesh(R, C, { cover: 0.56, tilt: -0.9, scale: 1.04 }); head.add(sb); }   // hair showing under the cap at the back/sides
  if (S.glasses) glasses3D(head, R, fs, S.glasses);
  if (S.sunglasses) sunglasses(head, R, fs, typeof S.sunglasses === 'object' ? S.sunglasses : {});
  if (S.beard2d) { if (face.style.mustache) { face.style = { ...face.style, mustache: null }; face.redraw(); } beard2d(head, R, fs, typeof S.beard2d === 'object' ? S.beard2d : {}); }   // hand-drawn fluffy beard (ref professor)
  if (S.cap) baseballCap(head, R, C);
  if (S.beard) { const bd = toonMesh(new THREE.SphereGeometry(R * 0.72, 32, 20, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55), toonMat(C.hair)); bd.position.set(0, -R * 0.12, R * 0.22); bd.scale.set(1, 1, 0.9); head.add(bd);
    // keep the mouth visible: the face shell renders on top (renderOrder 2) but sits behind the beard -> lift the beard back a little
    bd.position.z = R * 0.12; }
  if (S.hoops) for (const s of [-1, 1]) { const h = toonMesh(new THREE.TorusGeometry(R * 0.2, R * 0.028, 10, 32), toonMat(S.hoops, { soft: true }), { outlineScale: 0.5 }); h.position.set(s * R * 0.8, -R * 0.72, R * 0.36); h.rotation.y = s * 0.7; head.add(h);
    const stud = ball(0.022, S.hoops, { outlineScale: 0.5 }); stud.position.set(s * R * 0.8, -R * 0.5, R * 0.36); head.add(stud); }
  if (S.earrings) for (const s of [-1, 1]) { const e = ball(0.035, S.earrings, { outlineScale: 0.5 }); e.position.set(s * R * 0.98, -R * 0.2, 0.02); head.add(e); }

  // torso
  // any base outfit can take an open over-layer: { outfit: 'tee', over: 'leather' }
  const O0 = OUTFITS[S.outfit || 'suit'], O = S.over ? { ...O0, over: S.over, drop: S.drop ?? OVER_DROP[S.over] ?? 0 } : O0;
  const T = b.T;
  let overInfo = null, overTex = null;
  if (O.over) overTex = canvasTex(1024, 1024, (ctx, w, h) => { overInfo = OVER[O.over](ctx, w, h, C); if (S.ink !== false) inkTorso(ctx, w, h, overInfo.sleeve, { gap: overInfo.gapTop, hem: 0.88, seed: 7 }); cutOpening(ctx, w, h, overInfo); });
  const torsoTex = canvasTex(1024, 1024, (ctx, w, h) => { resetSeed(31); PAINT[O.paint](ctx, w, h, C); if (S.fabric !== false) fabricize(ctx, w, h, C.top, { kind: O.fabric || 'cotton', hem: O.ribHem ? 0 : 0.92, seams: O.paint === 'knit' || O.paint === 'puffer' ? [] : [0.25, 0.75] }); if (S.ink !== false && (O.folds || O.hood) && !O.quilt) inkTorso(ctx, w, h, C.top, { hem: O.ribHem ? 0.89 : 0.9, seed: 3, gap: overInfo ? 9999 : 0 }); if (overInfo) aoUnder(ctx, w, h, overInfo.gapTop, overInfo.gapBot); });
  const bulk = O.bulk || 1, tz = b.shape === 'belly' ? 0.82 : O.skirtTuck ? 0.8 : 0.68;
  const prof = torsoProfile(b).map(([r, y]) => [r * bulk, y * T]);
  const torso = latheBody(prof, toonMat('#ffffff', { map: torsoTex }), { zScale: tz, rows: O.quilt ? 60 : 0, displace: O.quilt ? quiltFn(O.quilt, 0.0, T * 0.93, 0.07) : null });
  torso.position.y = -T * 0.5 - 0.02; J.chest.add(torso);
  if (b.hunch) J.root.userData.rest.spine.x += THREE.MathUtils.degToRad(b.hunch), J.root.userData.rest.neck.x -= THREE.MathUtils.degToRad(b.hunch * 0.6);
  // collar
  if (O.collar) {
    const col = toonMesh(new THREE.TorusGeometry(0.12 + b.r * 0.12, 0.035, 10, 32), toonMat(C[O.collar] || C.shirt || C.top), { outlineScale: 1 });
    col.rotation.x = Math.PI / 2 - 0.1; col.scale.set(1, 0.85, 1); col.position.set(0, T * 0.47, 0.0); J.chest.add(col);
  }
  const tBot = -T * 0.5 - 0.02;   // torso bottom in the chest frame
  if (O.over) {   // open over-garment: a second, slightly larger shell; its front is cut away so the base layer shows
    const ob = bulk * (1 + ((overInfo.bulk || 1.09) - 1) * 0.36 / b.r), drop = O.drop || 0;   // same padding on every build (big guys no longer balloon)
    const tex = overTex;
    const oprof = torsoProfile(b).map(([r, y]) => [r * ob * (y < 0.5 ? 1 + 0.06 * Math.max(0, drop) * 4 * (0.5 - y) : 1), T - (T - y * T) * (1 + drop)]);
    const useReal = overInfo.real && (overInfo.forceReal || S.real === 'pbr'), relief = overInfo.relief || 'wool';
    const shell = latheBody(oprof, useReal ? realMat(overInfo.real, { map: tex, alphaTest: 0.5, side: THREE.DoubleSide, normal: torsoNormal(relief, { gapTop: overInfo.gapTop, gapBot: overInfo.gapBot }), normalScale: overInfo.reliefScale || 0.4 })
      : paintedMat(tex, torsoNormal(relief, { gapTop: overInfo.gapTop, gapBot: overInfo.gapBot, seams: overInfo.reliefSeams || [0.25, 0.75] }), { side: THREE.DoubleSide, alphaTest: 0.5, scale: overInfo.reliefScale || 0.3 }), { zScale: tz });
    frontEdges(J.chest, oprof, tz, overInfo.gapTop, overInfo.gapBot, overInfo.body || overInfo.sleeve, overInfo.lining || shade(overInfo.sleeve, 0.45), torso.position.y);
    shell.position.y = torso.position.y; shell.userData.noCast = true; J.chest.add(shell);
    if (overInfo.lapels) for (const s of [-1, 1]) {   // biker lapels folded back, with a silver snap
      const lp = toonMesh(new THREE.BoxGeometry(0.15, 0.3, 0.025).translate(0, -0.15, 0), realMat('leather', { color: overInfo.sleeve }), { outlineScale: 1 });
      lp.position.set(s * (0.1 + b.r * 0.12), T * 0.45, b.r * tz * 0.85 + 0.03); lp.rotation.set(-0.25, s * 0.35, s * 0.32); J.chest.add(lp);
      const sn = new THREE.Mesh(new THREE.SphereGeometry(0.013, 10, 8), realMat('leather', { color: '#d6d9e0', metalness: 1, roughness: 0.2 })); sn.position.set(0, -0.22, 0.016); lp.add(sn);
    }
    // shirt / jacket collar folded over the shoulders
    const colR = 0.13 + b.r * 0.14, cl = toonMesh(new THREE.TorusGeometry(colR, 0.04, 8, 32, Math.PI * 1.5), useReal ? realMat(overInfo.sleeveReal || overInfo.real, { color: overInfo.sleeve }) : toonMat(overInfo.sleeve, { soft: true }), { outlineScale: 0.7 });
    cl.rotation.set(Math.PI / 2 - 0.35, 0, Math.PI * 0.75 + Math.PI); cl.scale.set(1.05, 0.95, 1); cl.position.set(0, T * 0.47, -0.02); J.chest.add(cl);
    if (overInfo.collar) { cl.visible = false;   // ribbed knit collar with two stripes
      const rc = ribRing(colR * 1.02, 0.05, overInfo.collar, { ribs: 40, amp: 0.1 }); rc.rotation.x = Math.PI / 2 - 0.25; rc.scale.set(1.04, 0.92, 1); rc.position.set(0, T * 0.47, -0.01); J.chest.add(rc);
      for (const dy of [0.018, -0.018]) { const sr = toonMesh(new THREE.TorusGeometry(colR * 1.02 + 0.045, 0.009, 6, 48), toonMat(overInfo.collarStripe, { soft: true }), { outline: false }); sr.rotation.x = Math.PI / 2 - 0.25; sr.scale.set(1.04, 0.92, 1); sr.position.set(0, T * 0.47 + dy, -0.01); J.chest.add(sr); } }
  }
  if (O.hood) hoodMesh(J.chest, { y: T * 0.5, r: b.r * bulk, color: C.top, dark: C.topDark, zScale: tz });
  if (O.strings) drawstrings(J.chest, { y: T * 0.44, z: b.r * bulk * tz * 0.92 + 0.03, gap: 0.045 + b.r * 0.06, len: 0.16 + T * 0.14, color: C.string || '#f4f4f4', aglet: C.aglet || '#c3c8d2', r: 0.009 + b.r * 0.01 });
  if (O.ribHem) { const sk = false, r0 = torsoProfile(b)[1][0] * bulk, hb = ribBand(r0 * 1.04, r0 * 1.0, T * (sk ? 0.13 : 0.1), C.hem || C.topDark, { ribs: 44, amp: 0.012, zScale: sk ? 0.86 : tz }); hb.position.y = tBot + T * 0.1; if (O.skirtTuck) hb.scale.z = 0.8 / tz * 1.0; J.chest.add(hb); }
  if (O.rollNeck) {   // turtleneck / roll-neck: ribbed tube + a folded-over ring on top
    const nc = C[O.rollNeck] || C.top, rn = 0.1 + b.r * 0.06;
    const tube = ribBand(rn * 1.05, rn * 1.25, 0.2, nc, { ribs: 30, amp: 0.06, outlineScale: 1 }); tube.position.y = T * 0.5 + 0.13; J.chest.add(tube);
    const roll = ribRing(rn * 1.25 + 0.02, 0.07, nc, { ribs: 30, amp: 0.16 }); roll.rotation.x = Math.PI / 2; roll.scale.set(1, 0.9, 1); roll.position.y = T * 0.5 - 0.0; J.chest.add(roll);
    if (O.standCollar) { const sc = ribBand(rn * 1.9, rn * 1.75, 0.16, C.top, { ribs: 26, amp: 0.0, outlineScale: 1 }); sc.position.y = T * 0.5 + 0.06; sc.scale.z = 0.85; J.chest.add(sc);
      const g = new THREE.CylinderGeometry(0.008, 0.008, 0.16, 6); const zp = toonMesh(g, toonMat('#9aa0ac'), { outline: false }); zp.position.set(0, T * 0.5 - 0.02, rn * 1.6 + 0.02); J.chest.add(zp); }
  }
  if (O.shirtCollar) for (const s of [-1, 1]) { const cp = toonMesh(new THREE.BoxGeometry(0.17, 0.1, 0.02).translate(s * 0.085, -0.05, 0), toonMat(C.top), { outlineScale: 1 }); cp.position.set(s * 0.04, T * 0.5 + 0.02, b.r * tz * 0.7 + 0.04); cp.rotation.set(-0.5, s * 0.3, s * 0.45); J.chest.add(cp); }
  if (S.collarBow) {   // ribbon bow tied at the collar (2026-11-28)
    const bc = S.collarBow, g = new THREE.Group(); g.position.set(0, T * 0.5 - 0.03, b.r * tz * 0.7 + 0.075); g.rotation.x = -0.35; J.chest.add(g);
    const knot = toonMesh(new THREE.SphereGeometry(0.028, 14, 10), toonMat(shade(bc, -0.12)), { outlineScale: 0.6 }); knot.scale.set(1, 1.1, 0.7); g.add(knot);
    for (const sd of [-1, 1]) {
      const loop = toonMesh(new THREE.SphereGeometry(0.06, 16, 12), toonMat(bc), { outlineScale: 0.6 }); loop.scale.set(1.15, 0.62, 0.38); loop.position.set(sd * 0.068, 0.006, -0.006); loop.rotation.z = sd * 0.25; g.add(loop);
      const tail = toonMesh(new THREE.BoxGeometry(0.036, 0.13, 0.008).translate(0, -0.065, 0), toonMat(bc), { outlineScale: 0.6 }); tail.position.set(sd * 0.012, -0.012, 0.004); tail.rotation.z = sd * 0.32; g.add(tail);
    }
  }
  if (O.crew) { const cr = ribRing(0.11 + b.r * 0.12, 0.03, C[O.crew] || C.topDark, { ribs: 40, amp: 0.12 }); cr.rotation.x = Math.PI / 2 - 0.1; cr.scale.set(1, 0.85, 1); cr.position.set(0, T * 0.47, 0); J.chest.add(cr); }
  if (O.scarf) {   // scarf: wrapped ring + two hanging tails down the front
    const sc = C.scarf || '#b8c9d6', ring = ribRing(0.13 + b.r * 0.1, 0.06, sc, { ribs: 24, amp: 0.08 }); ring.rotation.x = Math.PI / 2 - 0.12; ring.scale.set(1, 0.9, 1); ring.position.set(0, T * 0.5, 0); J.chest.add(ring);
    [[-0.08, 0.42, 0.05], [0.06, 0.32, -0.1]].forEach(([x, len, rz]) => {
      const g = new THREE.CapsuleGeometry(0.055, len, 4, 16); g.translate(0, -len / 2, 0); g.scale(1.2, 1, 0.38);
      const tl = remapV(toonMesh(g, toonMat('#ffffff', { map: canvasTex(128, 256, (ctx, w, h) => { ctx.fillStyle = sc; ctx.fillRect(0, 0, w, h); ctx.fillStyle = shade(sc, -0.25); for (let i = 0; i < 6; i++) ctx.fillRect((i + 0.5) / 6 * w - 2, 0, 4, h); ctx.fillStyle = shade(sc, -0.35); ctx.fillRect(0, 4, w, 14); }) }), { outlineScale: 1 }));
      tl.position.set(x, T * 0.44, b.r * tz + 0.07); tl.rotation.set(-0.1, 0, rz); J.chest.add(tl); });
  }
  if (S.stole) for (const s of [-1, 1]) {   // priest's stole: two hanging bands
    const band = toonMesh(new THREE.BoxGeometry(0.11, T * 1.25, 0.03), toonMat(S.stole), { outlineScale: 1 });
    band.position.set(s * 0.12, T * 0.0, b.r * 0.68 + 0.02); band.rotation.x = -0.06; J.chest.add(band);
    const cross = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.12), new THREE.MeshBasicMaterial({ color: '#f2d27a' })); cross.position.set(s * 0.12, -T * 0.42, b.r * 0.68 + 0.04); J.chest.add(cross);
  }
  // neck
  const neck = limb(0.07 + b.r * 0.03, 0.06, C.skin, { outline: false }); neck.position.y = p.neckLen + 0.02; J.neck.add(neck);
  // arms
  const sleeveC = C[O.sleeve] || C.top; const ssFab = (ctx, w, h) => fabricize(ctx, w, h, sleeveC, { kind: O.fabric || 'cotton', seams: [0.0], hem: 0, collarAO: false });
  for (const s of ['L', 'R']) {
    if (O.shortSleeve && !O.over) {
      if (!O.tank) J['shoulder_' + s].add(limb(b.armR * 1.25, p.upperArm * 0.45, sleeveC));   // tank: no sleeve
      const ua = limb(b.armR * 0.82, p.upperArm, C.skin); J['shoulder_' + s].add(ua);
      J['elbow_' + s].add(limb(b.armR * 0.8, p.foreArm - 0.05, C.skin));
    } else {
      const ar = b.armR * (O.bulk || 1) * (O.puffSleeve ? 1.12 : 1);
      if (overInfo) { const ar2 = ar + ((overInfo.sleeveBulk || 1.18) - 1) * 0.1, om = (at) => overInfo.real && (overInfo.forceReal || S.real === 'pbr') ? realMat(overInfo.sleeveReal || overInfo.real, { map: overSleeveTex(overInfo, at), normal: sleeveNormal(overInfo.relief || 'wool', at), normalScale: overInfo.reliefScale || 0.4 }) : paintedMat(overSleeveTex(overInfo, at), sleeveNormal(overInfo.sleeveRelief || overInfo.relief || 'wool', at), { scale: overInfo.reliefScale || 0.3 });
        J['shoulder_' + s].add(remapV(limb(ar2, p.upperArm, null, { mat: om('bottom') }))); J['elbow_' + s].add(remapV(limb(ar2 * 0.96, p.foreArm - 0.1, null, { mat: om('top') })));
        if (!O.ribCuff) { const ic = limb(ar * 0.92, 0.05, C.top); ic.position.y = -(p.foreArm - 0.1); J['elbow_' + s].add(ic); }
        const oc = toonMesh(new THREE.TorusGeometry(ar2 * 0.97, 0.022, 8, 24), toonMat(overInfo.cuff), { outlineScale: 1 }); oc.rotation.x = Math.PI / 2; oc.position.y = -(p.foreArm - 0.1) - 0.0; J['elbow_' + s].add(oc);
        if (overInfo.stripeCuff) { oc.visible = false; const cb = ribBand(ar2 * 0.98, ar * 0.95, 0.11, overInfo.cuff, { ribs: 26, amp: 0, outlineScale: 1 }); cb.position.y = -(p.foreArm - 0.1) + 0.02; J['elbow_' + s].add(cb);
          for (const dy of [0.035, 0.07]) { const sr = toonMesh(new THREE.TorusGeometry(ar2 * 0.97 - dy * 0.15, 0.008, 6, 28), toonMat(overInfo.stripeCuff, { soft: true }), { outline: false }); sr.rotation.x = Math.PI / 2; sr.position.y = -(p.foreArm - 0.1) + 0.02 - dy; J['elbow_' + s].add(sr); } } }
      else if (O.puffSleeve) { J['shoulder_' + s].add(quiltLimb(ar, p.upperArm, sleeveC, 3)); J['elbow_' + s].add(quiltLimb(ar * 0.95, p.foreArm - 0.06, sleeveC, 3)); }
      else if (O.folds) {
        const sm = (at) => toonMat('#ffffff', { map: sleeveMap(sleeveC, { at, knit: O.knitSleeve, stars: O.starSleeve ? (C.starC || '#ffffff') : null, post: ssFab }) });
        J['shoulder_' + s].add(remapV(limb(ar, p.upperArm, null, { mat: sm('bottom') })));
        J['elbow_' + s].add(remapV(limb(ar * 0.95, p.foreArm - 0.06, null, { mat: sm('top') })));
      } else { J['shoulder_' + s].add(limb(ar, p.upperArm, sleeveC)); J['elbow_' + s].add(limb(ar * 0.95, p.foreArm - 0.06, sleeveC)); }
      if (O.ribCuff) { const cf = ribBand(ar * 1.0, ar * 0.92, 0.075, C.hem || C.topDark, { ribs: 22, amp: 0.03, outlineScale: 1 }); cf.position.y = -(p.foreArm - 0.06) + 0.035; J['elbow_' + s].add(cf); }
      else { const cuff = limb(ar * 0.9, 0.035, O.paint === 'suit' ? C.shirt : shade(sleeveC, -0.15)); cuff.position.y = -(p.foreArm - 0.06); J['elbow_' + s].add(cuff); }
    }
    const hand = ball(0.08 + b.armR * 0.15, C.skin); hand.position.y = -0.035; J['wrist_' + s].add(hand);
  }
  if (S.shoulders !== 'round') flattenShoulders(J);
  if (globalThis.__bendArms) bendArms(J);   // 2026-12-01 EXPERIMENTAL skinned elbows, opt-in only (real bulge cause was flattenShoulders' sink, fixed in garment.js)
  // lower body
  const pantsC = C.pants || '#24263a';
  let skirtMesh = null;
  if (O.lower === 'pants') {
    const pel = latheBody([[0, -0.1], [b.r * 0.82, -0.08], [b.r * 0.93, 0.0], [b.r * 0.98, 0.12], [0, 0.14]], toonMat(pantsC), { zScale: 0.68 }); J.hips.add(pel);
  }
  if (O.lower === 'skirt' || O.lower === 'robe' || O.tail) {
    const robe = O.lower === 'robe' || !!O.tail;
    const len = O.tail ? O.tail * (b.th + b.sh) : robe ? b.th + b.sh - 0.02 : (S.skirtLen ?? 0.62) * (b.th + b.sh);
    const flare = O.tail ? b.r * 1.3 : robe ? b.r * 1.35 : b.r * 1.55;
    const sc = robe ? C.top : (C.skirt || C.top);
    const skTex = canvasTex(1024, 512, (ctx, w, h) => { resetSeed(77); ctx.fillStyle = sc; ctx.fillRect(0, 0, w, h); for (let i = 0; i < 10; i++) { const x = (i + 0.5) / 10 * w; inkPath(ctx, [[x, h * 0.25], [x + ((i % 3) - 1) * 8, h]], { width: 3, color: shade(sc, -0.3), jitter: 2 }); } if (robe) inkPath(ctx, [[w / 2, 0], [w / 2, h]], { width: O.tail ? 7 : 4, color: O.tail ? shade(sc, -0.45) : C.line }); });
    skirtMesh = latheBody([[0.0, -len], [flare, -len], [flare * 0.99, -len + 0.03], [b.r * 1.05, -len * 0.45], [b.r * 0.97, -0.06], [b.r * 0.94, 0.06], [0, 0.06]],
      toonMat('#ffffff', { map: skTex }), { zScale: 0.82, rows: 48, segments: 96, displace: (a, y) => 1 + 0.05 * Math.sin(a * 9) * smooth(-0.1, -len, y) });
    skirtMesh.position.y = p.pelvisH; J.hips.add(skirtMesh);
  }
  const legC = O.lower === 'pants' ? pantsC : (C.legs || C.skin);
  const legR = O.lower === 'pants' ? b.legR * 1.2 : b.legR;
  const pantsMatFor = (part) => O.lower === 'pants' ? toonMat('#ffffff', { map: canvasTex(256, 512, (ctx, w, h) => { ctx.fillStyle = legC; ctx.fillRect(0, 0, w, h);
    if (O.starPants) drawStars(ctx, w, h, C.starC || '#ffffff', 5, 9); else { fabricize(ctx, w, h, legC, { kind: O.jeans || S.jeans ? 'denim' : 'cotton', seams: [], hem: 0, collarAO: false }); inkPath(ctx, [[w * 0.5, 0], [w * 0.5, h]], { width: 3, color: shade(legC, -0.3) }); inkPath(ctx, [[w * 0.0 + 2, 0], [w * 0.0 + 2, h]], { width: 3, color: shade(legC, -0.3) }); }  if (S.ink !== false && !O.starPants) inkLeg(ctx, w, h, legC, part); }) }) : null;
  const pantsMat = pantsMatFor('thigh'), shinMat = pantsMatFor('shin');
  for (const s of ['L', 'R']) {
    J['hip_' + s].add(remapV(limb(legR, p.thigh, legC, pantsMat ? { mat: pantsMat } : {})));
    J['knee_' + s].add(remapV(limb(legR, p.shin - 0.02, legC, { taper: O.lower === 'pants' ? 1.06 : 0.86, ...(shinMat ? { mat: shinMat } : {}) })));
    if (O.lower === 'pants') { const hb = toonMesh(new THREE.TorusGeometry(legR * 1.08, 0.022, 8, 28), toonMat(shade(legC, -0.12)), { outlineScale: 1 }); hb.rotation.x = Math.PI / 2; hb.position.y = -(p.shin - 0.02) - legR * 0.55; J['knee_' + s].add(hb); }
    let shoe;
    if (S.shoe === 'sneaker') shoe = sneaker({ upper: C.shoe || '#e9e9ee', len: 0.36, w: 0.17, h: 0.13 });
    else { shoe = new THREE.Group(); const sm = toonMesh(new THREE.SphereGeometry(0.5, 24, 14), toonMat(C.shoe || '#1a1a22')); const pz = sm.geometry.attributes.position; for (let i = 0; i < pz.count; i++) if (pz.getY(i) < -0.1) pz.setY(i, -0.1 - (pz.getY(i) + 0.1) * 0.15); sm.geometry.computeVertexNormals(); sm.scale.set(0.16, 0.12, 0.36); sm.position.set(0, 0.04, 0.06); shoe.add(sm); }
    shoe.position.set(0, -p.ankleH, 0.03); J['ankle_' + s].add(shoe);
  }

  const ch = new Character(S.id || 'person', J, face, p, { expression: S.expression || 'neutral' });
  ch.spec = S; ch.build = b;
  if (skirtMesh) ch.dynamics.push(new SkirtDeformer(skirtMesh, J, { top: 0.06, hem: -(O.tail ? O.tail * (b.th + b.sh) : O.lower === 'robe' ? b.th + b.sh - 0.02 : (S.skirtLen ?? 0.62) * (b.th + b.sh)), thigh: p.thigh, legR: b.legR }));
  // props in hands
  const prop = (k, make) => { if (!S.props || !S.props[k]) return; const o = make(); o.position.set(0, -0.12, 0.04); J['wrist_' + k].add(o); ch.props[k] = o; };
  for (const k of ['L', 'R']) prop(k, () => ({ phone: phoneProp, tissue: tissueProp, book: bookProp }[S.props[k]]()));
  return ch;
}

function shade(hex, k) { const c = new THREE.Color(hex); const hsl = {}; c.getHSL(hsl); c.setHSL(hsl.h, hsl.s, THREE.MathUtils.clamp(hsl.l + k * (k > 0 ? 1 - hsl.l : hsl.l), 0, 1)); return '#' + c.getHexString(); }

// ------------------------------------------------------------------ cast (character sheet)
export const CAST = {
  // ---- funeral / hook ----
  mom: { id: 'mom', name: 'Mrs. Park', role: "Zoe's mom", build: 'mother', hair: 'longPart', outfit: 'dress', skirtLen: 0.68,
    colors: { hair: '#1c1a22', top: '#1d1c24', shoe: '#14141a', necklace: '#f4f1ea' }, face: { eyeType: 'anime', irisDark: '#2a1d1a', irisLight: '#6a4a3c', lashes: true, eyeR: 0.088, eyeX: 0.28, blushDefault: 0.25 }, props: { R: 'tissue' } },
  grandma: { id: 'grandma', name: 'Grandma Park', role: 'flew in from Seoul', build: 'elder', hair: 'perm', outfit: 'cardigan', skirtLen: 0.85, glasses: '#7a5a3a',
    colors: { hair: '#dcdce3', hairDark: '#a9a9b6', top: '#3b3242', shirt: '#e8e2ea', skirt: '#24222a', shoe: '#1a1a20', necklace: '#f4f1ea' }, face: { eyeR: 0.075, eyeX: 0.26, eyeY: -0.14, wrinkles: true, mouthW: 0.09 } },
  brandon: { id: 'brandon', name: 'Brandon', role: 'the ex', build: 'tall', hair: 'quiff', outfit: 'suit', shoe: 'sneaker',
    colors: { hair: '#6b4428', top: '#262a3a', shirt: '#f4f4f2', tie: '#8c2b3a', pants: '#262a3a', shoe: '#f1f1f4', open: true }, face: { eyeR: 0.085, browLen: 0.14, browY: 0.1 }, props: { R: 'phone' } },
  priest: { id: 'priest', name: 'Father Okafor', role: 'priest', build: 'lanky', hair: 'baldRing', outfit: 'cassock', stole: '#6b3fa0', glasses: '#2b2a33',
    colors: { hair: '#9a9aa4', top: '#17171d', shoe: '#101014' }, face: { eyeR: 0.07, eyeX: 0.25, wrinkles: true }, props: { L: 'book' } },
  pizza: { id: 'pizza', name: 'Sal', role: 'Friday pizza guy', build: 'big', hair: 'short', outfit: 'polo', cap: true, shoe: 'sneaker',
    colors: { hair: '#3a2a20', top: '#c8352b', logo: 'pizza', pants: '#2a2e3e', cap: '#c8352b', capBrim: '#a32a22', capLogo: true, shoe: '#e9e9ee' }, face: { mustache: '#3a2a20', eyeR: 0.085, mouthY: -0.52 }, props: { R: 'tissue' } },
  mcMom: { id: 'mcMom', name: 'Your mom', role: 'drove you here', build: 'mother', hair: 'bob', outfit: 'dress', skirtLen: 0.66,
    colors: { hair: '#7a4b2a', top: '#3a3f52', shoe: '#1c1c22' }, face: { eyeType: 'anime', irisDark: '#3a2a20', irisLight: '#8a6040', lashes: true, eyeR: 0.085, blushDefault: 0.2 } },
  priya: { id: 'priya', name: 'Priya', role: "Zoe's best friend", build: 'femaleTall', hair: 'longPart', outfit: 'dress', skirtLen: 0.6, earrings: '#f2d27a', props: { R: 'phone' },
    colors: { hair: '#14111a', top: '#3a2a4a', shoe: '#1c1c22', necklace: null }, face: { eyeType: 'anime', irisDark: '#2a1a14', irisLight: '#7a4a2a', lashes: true, eyeR: 0.092, eyeX: 0.28, blushDefault: 0.35 } },
  // ---- school (rest of the episode) ----
  theo: { id: 'theo', name: 'Theo', role: 'your best friend', build: 'stocky', hair: 'curly', outfit: 'hoodie', shoe: 'sneaker',
    colors: { hair: '#1d1a22', top: '#3f9b57', topDark: '#2e7a42', pants: '#4f6fb6', shoe: '#f2f2f4' }, face: { eyeType: 'ring', eyeR: 0.115, eyeX: 0.26, freckles: true } },
  nina: { id: 'nina', name: 'Nina Alvarez', role: 'film club', build: 'female', hair: 'longPart', outfit: 'flannel', shoe: 'sneaker',
    colors: { hair: '#3a2420', top: '#7a8a4a', shirt: '#f4efe6', pants: '#3a4258', shoe: '#f2efe8' }, face: { eyeType: 'anime', irisDark: '#2a1a14', irisLight: '#9a6a3a', lashes: true, eyeR: 0.09, blushDefault: 0.35, freckles: true }, earrings: '#f2b33d' },
  chloe: { id: 'chloe', name: 'Chloe', role: 'swim rival (-0.03 s)', build: 'femaleTall', hair: 'ponytail', outfit: 'jacket', shoe: 'sneaker',
    colors: { hair: '#f2d27a', top: '#178e9b', accent: '#ffffff', pants: '#1d2a44', shoe: '#ffffff', print: 'SWIM' }, face: { eyeType: 'anime', irisDark: '#173a4a', irisLight: '#3aa0c8', lashes: true, eyeR: 0.088, blushDefault: 0.4 } },
  gupta: { id: 'gupta', name: 'Mr. Gupta', role: 'gave Zoe a B+', build: 'lanky', hair: 'baldRing', outfit: 'vest', glasses: '#3a2a20', shoe: 'oxford',
    colors: { hair: '#2a2228', top: '#8a6a3a', shirt: '#eef2f6', tie: '#2a3a6a', pants: '#4a4a52', shoe: '#3a2418' }, face: { mustache: '#2a2228', eyeR: 0.07 } },
  sister: { id: 'sister', name: 'Little sister', role: 'Zoe walks through her head', build: 'kid', hair: 'pigtails', outfit: 'teeSkirt', skirtLen: 0.45, shoe: 'sneaker',
    colors: { hair: '#6b4428', top: '#f7a6c1', skirt: '#5f86d4', accent: '#f2b33d', shoe: '#ffffff' }, face: { eyeType: 'ring', eyeR: 0.12, blushDefault: 0.5 } },
  // ---- extra cast for the full episode ----
  mcGlow: { id: 'mcGlow', name: 'You (after the glow-up)', role: 'black jacket + real haircut', build: 'male', hair: 'quiff', outfit: 'suit', shoe: 'sneaker',
    colors: { hair: '#7a3a1a', top: '#1c1d24', shirt: '#f4f4f2', tie: null, pants: '#1d2d63', shoe: '#2f63c4', open: true }, face: { eyeType: 'ring', eyeX: 0.25, eyeY: -0.16, eyeR: 0.125, browY: 0.1, browLen: 0.12, mouthY: -0.47, mouthW: 0.1 } },
  lunchLady: { id: 'lunchLady', name: 'The lunch lady', role: 'knows your name', build: 'big', hair: 'bun', outfit: 'apron', shoe: 'oxford',
    colors: { hair: '#8a6a52', top: '#f4f4f0', shirt: '#7aa6c8', pants: '#3a3a44', shoe: '#2a2a32' }, face: { eyeR: 0.085, blushDefault: 0.4, lashes: true }, earrings: '#f2b33d' },
  franklin: { id: 'franklin', name: 'Ben Franklin', role: '1700s favour hack', build: 'male', buildOverride: { r: 0.42, shape: 'belly' }, hair: 'franklin', outfit: 'suit', glasses: '#6a5a3a', shoe: 'oxford',
    colors: { hair: '#d8d8de', top: '#7a4a2a', shirt: '#f2ead8', tie: null, pants: '#5a3a22', shoe: '#2a1a12', open: false }, face: { eyeR: 0.075, wrinkles: true, mouthW: 0.1 } },
  rival: { id: 'rival', name: 'The rival', role: 'lent the rare book', build: 'tall', hair: 'curly', outfit: 'suit', shoe: 'oxford',
    colors: { hair: '#f2f2f4', top: '#2a4a7a', shirt: '#f2ead8', tie: null, pants: '#e8e2d2', shoe: '#1a1a20', open: false }, face: { eyeR: 0.08, browLen: 0.15 } },
  girlBlonde: { id: 'girlBlonde', name: 'Blonde girl', role: '"Wait, who is that?"', build: 'female', hair: 'bob', outfit: 'teeSkirt', skirtLen: 0.5, shoe: 'sneaker',
    colors: { hair: '#f2d27a', top: '#f7a6c1', skirt: '#3a4a7a', shoe: '#ffffff' }, face: { eyeType: 'anime', irisDark: '#1a3a5a', irisLight: '#4a9ad8', lashes: true, eyeR: 0.09, blushDefault: 0.45 } },
  girlVend: { id: 'girlVend', name: 'Vending-machine girl', role: '', build: 'femaleTall', hair: 'ponytail', outfit: 'tee', shoe: 'sneaker',
    colors: { hair: '#1d1a22', top: '#2fb3a3', pants: '#2a3348', shoe: '#ffffff' }, face: { eyeType: 'anime', irisDark: '#2a1a14', irisLight: '#8a5a3a', lashes: true, eyeR: 0.088, blushDefault: 0.35 } },
  girlLocker: { id: 'girlLocker', name: 'Locker girl', role: 'the double take', build: 'female', hair: 'long', outfit: 'jacket', shoe: 'sneaker',
    colors: { hair: '#5a3424', top: '#7b5cc4', accent: '#f4f4f2', pants: '#2b2b33', shoe: '#f2f2f4' }, face: { eyeType: 'anime', irisDark: '#2a1a14', irisLight: '#9a6a3a', lashes: true, eyeR: 0.09, blushDefault: 0.4 } },
  barber: { id: 'barber', name: 'The barber', role: '"perfect for your face"', build: 'big', hair: 'buzz', outfit: 'apron', beard: true, shoe: 'oxford',
    colors: { hair: '#2a2228', top: '#2a2a32', shirt: '#e8e8ee', pants: '#2a2a32' }, face: { eyeR: 0.08, browLen: 0.15 } },
  // ---- "What If Your Bully Turned Into a Girl" ----
  jake: { id: 'jake', name: 'Jake', role: 'six-two, wrestling team', build: 'male', buildOverride: { T: 1.16, r: 0.54, th: 0.9, sh: 0.88, ua: 0.6, fa: 0.54, armR: 0.15, legR: 0.165, headR: 0.5 }, hair: 'buzz', outfit: 'hoodie', shoe: 'sneaker',
    colors: { hair: '#f3c63f', hairDark: '#cf9324', hairLight: '#fff0a0', top: '#c8302a', topDark: '#9e221e', print: 'WOLVES', pants: '#3a3f4e', shoe: '#f2f2f4' }, face: { eyeR: 0.085, browLen: 0.15, browY: 0.09, mouthW: 0.12 } },
  tanner: { id: 'tanner', name: 'Tanner', role: 'junior - Jake impression', build: 'tall', buildOverride: { r: 0.4 }, hair: 'spiky', outfit: 'hoodie', shoe: 'sneaker',
    colors: { hair: '#2a2024', top: '#c8302a', topDark: '#9e221e', print: 'WOLVES', pants: '#2c3242', shoe: '#1d1d24' }, face: { eyeR: 0.08, browLen: 0.15, browY: 0.1 } },
  brooke: { id: 'brooke', name: 'Brooke', role: 'knows everything', build: 'female', hair: 'ponytail', outfit: 'jacket', shoe: 'sneaker', props: { R: 'phone' },
    colors: { hair: '#4a2a1e', top: '#e86aa0', topDark: '#c44d82', accent: '#ffffff', pants: '#2b3350', shoe: '#ffffff' }, face: { eyeType: 'anime', irisDark: '#2a1a14', irisLight: '#8a5a3a', lashes: true, eyeR: 0.09, blushDefault: 0.4 }, earrings: '#f2d27a' },
  bMom: { id: 'bMom', name: 'Your mom', role: 'has never said that sentence', build: 'mother', hair: 'bob', outfit: 'cardigan', skirtLen: 0.7,
    colors: { hair: '#7a4b2a', top: '#8fb6d8', shirt: '#f4efe6', skirt: '#4a5a7a', shoe: '#e8a0b0' }, face: { eyeType: 'anime', irisDark: '#3a2a20', irisLight: '#8a6040', lashes: true, eyeR: 0.085, blushDefault: 0.25 } },
  freshman: { id: 'freshman', name: 'Freshman', role: '"Lunch money, shrimp."', build: 'male', buildOverride: { T: 0.72, r: 0.3, th: 0.5, sh: 0.48, ua: 0.4, fa: 0.36, armR: 0.08, legR: 0.1 }, hair: 'curly', outfit: 'tee', glasses: '#2b2a33', shoe: 'sneaker',
    colors: { hair: '#2a1d16', top: '#6fae5a', pants: '#3a4a6a', shoe: '#f2f2f4' }, face: { eyeType: 'ring', eyeR: 0.11 } },
  senior: { id: 'senior', name: 'Senior', role: 'drinks your chocolate milk', build: 'tall', hair: 'quiff', outfit: 'jacket', shoe: 'sneaker',
    colors: { hair: '#c89a4a', top: '#2a5a3a', topDark: '#1e4429', accent: '#f2d27a', pants: '#2b2b33', shoe: '#f2f2f4', print: '' }, face: { eyeR: 0.08, browLen: 0.14 } },
  brody: { id: 'brody', name: 'Brody', role: 'next Tuesday, 6:04 a.m.', build: 'female', hair: 'longPart', outfit: 'jacket', shoe: 'sneaker',
    colors: { hair: '#e0542c', hairDark: '#a8361c', hairLight: '#ff9a6a', top: '#c8302a', topDark: '#9e221e', accent: '#ffffff', print: 'WOLVES', pants: '#2c3242', shoe: '#f2f2f4' },
    face: { eyeType: 'anime', irisDark: '#1a4a2a', irisLight: '#4ab06a', lashes: true, eyeR: 0.09, blushDefault: 0.5, freckles: true } },
  jakeDuck: { id: 'jakeDuck', name: 'Jake', role: 'duck sweater = crop top', build: 'male', buildOverride: { T: 1.16, r: 0.54, th: 0.9, sh: 0.88, ua: 0.6, fa: 0.54, armR: 0.15, legR: 0.165, headR: 0.5 }, hair: 'buzz', outfit: 'duckCrop', shoe: 'sneaker',
    colors: { hair: '#f3c63f', hairDark: '#cf9324', hairLight: '#fff0a0', top: '#3f9a92', sleeveC: '#3f9a92', pants: '#4a74c0', shoe: '#f2f2f4' }, face: { eyeR: 0.085, browLen: 0.15, browY: 0.09, mouthW: 0.12 } },
};
