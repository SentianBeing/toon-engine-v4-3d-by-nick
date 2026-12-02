// "Painted-real" garments (2026-11-27, after the ref professor's brown leather jacket):
// toon soft-ramp material + a normal map drawn in the garment's own UV layout (drape folds, waist wrinkles,
// elbow creases, cuff stacking, seam ridges, leather grain) so folds catch the light in cel style.
// Also: mottled worn-leather painter, edge-thickness piping along an open front, AO on the layer underneath.
import * as THREE from 'three';
import { toonMat, toonMesh, resetSeed, rand } from '../toon.js';
import { shade } from './garment.js';

const cache = {};
function toNormal(c, strength) {
  const ctx = c.getContext('2d'), W = c.width, H = c.height, src = ctx.getImageData(0, 0, W, H).data, out = ctx.createImageData(W, H);
  const h = (x, y) => src[((Math.min(H - 1, Math.max(0, y))) * W + ((x + W) % W)) * 4] / 255;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const dx = (h(x + 1, y) - h(x - 1, y)) * strength, dy = (h(x, y + 1) - h(x, y - 1)) * strength, l = Math.hypot(dx, dy, 1), i = (y * W + x) * 4;
    out.data[i] = (-dx / l * 0.5 + 0.5) * 255; out.data[i + 1] = (dy / l * 0.5 + 0.5) * 255; out.data[i + 2] = (1 / l * 0.5 + 0.5) * 255; out.data[i + 3] = 255;
  }
  ctx.putImageData(out, 0, 0);
  const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.colorSpace = THREE.NoColorSpace; return t;
}
const ridge = (ctx, pts, w, v, blur) => { ctx.save(); ctx.filter = `blur(${blur}px)`; ctx.strokeStyle = `rgb(${v},${v},${v})`; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(...pts[0]); for (let i = 1; i < pts.length; i++) ctx.lineTo(...pts[i]); ctx.stroke(); ctx.restore(); };
function grain(ctx, W, H, kind, seed) {
  resetSeed(seed);
  if (kind === 'leather') for (let i = 0; i < W * H / 260; i++) { const v = 110 + rand() * 40; ctx.fillStyle = `rgba(${v},${v},${v},0.55)`; ctx.beginPath(); ctx.arc(rand() * W, rand() * H, 1.2 + rand() * 2.2, 0, 7); ctx.fill(); }
  if (kind === 'denim') { ctx.strokeStyle = 'rgba(160,160,160,0.6)'; ctx.lineWidth = 1.5; for (let k = -H; k < W; k += 5) { ctx.beginPath(); ctx.moveTo(k, H); ctx.lineTo(k + H, 0); ctx.stroke(); } }
  if (kind === 'wool' || kind === 'knit') for (let i = 0; i < W * H / 400; i++) { const v = 100 + rand() * 60; ctx.fillStyle = `rgba(${v},${v},${v},0.4)`; ctx.fillRect(rand() * W, rand() * H, 2, 2); }
}
// torso relief (canvas bottom = hem, u 0.5 = front). gapTop/gapBot = front opening (px of 1024) so folds bend toward it
export function torsoNormal(kind, { seams = [0.25, 0.75], gapTop = 0, gapBot = 0, strength = 5 } = {}) {
  const key = `t_${kind}_${seams}_${gapTop}_${gapBot}`; if (cache[key]) return cache[key];
  const W = 1024, H = 1024, c = document.createElement('canvas'); c.width = W; c.height = H; const ctx = c.getContext('2d');
  ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, W, H); resetSeed(91);
  for (let i = 0; i < 14; i++) { const x = rand() * W, y0 = H * (0.5 + rand() * 0.25), bend = (rand() - 0.5) * 40; ridge(ctx, [[x, H], [x + bend * 0.5, (H + y0) / 2], [x + bend, y0]], 22 + rand() * 18, 150, 9); ridge(ctx, [[x + 26, H], [x + 26 + bend * 0.5, (H + y0) / 2 + 20], [x + 26 + bend, y0 + 30]], 14, 95, 8); }   // drape from the hem
  for (const side of [0.18, 0.82]) for (let k = 0; k < 4; k++) { const y = H * (0.5 + k * 0.07), x = W * side; ridge(ctx, [[x - 90, y + 10], [x, y - 8], [x + 90, y + 10]], 12, k % 2 ? 160 : 100, 6); }   // waist wrinkles at the sides
  for (const s of [-1, 1]) { const x = W * 0.5 + s * W * 0.3; ridge(ctx, [[x, H * 0.08], [x - s * 60, H * 0.3]], 18, 155, 8); ridge(ctx, [[x + s * 30, H * 0.1], [x - s * 40, H * 0.34]], 10, 100, 6); }   // armpit pull
  if (gapTop || gapBot) for (const s of [-1, 1]) { const x0 = W / 2 + s * (gapTop + 40), x1 = W / 2 + s * (gapBot + 40); ridge(ctx, [[x0, 0], [x1, H]], 30, 165, 10); ridge(ctx, [[x0 + s * 34, 0], [x1 + s * 34, H]], 12, 105, 6); }   // rolled front edge
  for (const sx of seams) { ridge(ctx, [[sx * W, 0], [sx * W, H]], 5, 70, 1); ridge(ctx, [[sx * W + 7, 0], [sx * W + 7, H]], 6, 175, 2); }
  ridge(ctx, [[0, H * 0.9], [W, H * 0.9]], 6, 80, 1);
  grain(ctx, W, H, kind, 3);
  return (cache[key] = toNormal(c, strength));
}
// sleeve relief (CapsuleGeometry after remapV: canvas top = shoulder/elbow end per `at`)
export function sleeveNormal(kind, at, { strength = 5 } = {}) {
  const key = `s_${kind}_${at}`; if (cache[key]) return cache[key];
  const W = 256, H = 512, c = document.createElement('canvas'); c.width = W; c.height = H; const ctx = c.getContext('2d');
  ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, W, H); resetSeed(at === 'bottom' ? 5 : 6);
  const elbowY = at === 'bottom' ? H * 0.86 : H * 0.1;
  for (let i = 0; i < 5; i++) { const y = elbowY + (i - 2) * 22 * (at === 'bottom' ? 1 : -1) * 0.8, sag = 16 + rand() * 10; ridge(ctx, [[W * 0.2, y], [W * 0.5, y + sag], [W * 0.8, y - 4]], 10, i % 2 ? 95 : 165, 4); }   // elbow crease fan
  for (let i = 0; i < 3; i++) { const x = W * (0.2 + rand() * 0.6); ridge(ctx, [[x, H * 0.25], [x + 30 - rand() * 60, H * 0.7]], 16, 150, 7); }   // long twist folds
  if (at === 'top') for (let k = 0; k < 4; k++) { const y = H * (0.8 + k * 0.045); ridge(ctx, [[0, y], [W * 0.35, y + 8], [W * 0.7, y - 6], [W, y + 4]], 9, k % 2 ? 100 : 165, 3); }   // stacked at the cuff
  ridge(ctx, [[2, 0], [2, H]], 5, 75, 1);
  grain(ctx, W, H, kind, 4);
  return (cache[key] = toNormal(c, strength));
}
// toon material with relief
export function paintedMat(map, normalMap, { side = THREE.FrontSide, alphaTest = 0, scale = 1 } = {}) {
  const m = toonMat('#ffffff', { map, soft: true, side, alphaTest });
  m.normalMap = normalMap; m.normalScale = new THREE.Vector2(scale, scale); m.needsUpdate = true; return m;
}

// mottled, worn leather (ref professor jacket): soft light/dark patches, worn highlights on edges + seams, soft panel seams
export function leatherPaint(ctx, W, H, base, { seams = true, sleeve = false, seed = 21 } = {}) {
  resetSeed(seed);
  const lt = shade(base, 0.22), dk = shade(base, -0.3);
  ctx.fillStyle = base; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < (sleeve ? 30 : 70); i++) { const x = rand() * W, y = rand() * H, r = (sleeve ? 30 : 60) + rand() * (sleeve ? 60 : 140), g = ctx.createRadialGradient(x, y, 0, x, y, r), c = rand() < 0.5 ? lt : dk;
    g.addColorStop(0, c + '1c'); g.addColorStop(1, c + '00'); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); }
  for (let i = 0; i < W * H / 900; i++) { ctx.fillStyle = rand() < 0.5 ? lt + '14' : dk + '14'; ctx.fillRect(rand() * W, rand() * H, 2, 2); }
  if (seams && !sleeve) {
    const soft = (pts) => { ctx.save(); ctx.filter = 'blur(1.5px)'; ctx.strokeStyle = dk; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(...pts[0]); pts.slice(1).forEach(p => ctx.lineTo(...p)); ctx.stroke(); ctx.strokeStyle = lt + 'aa'; ctx.lineWidth = 2; ctx.translate(5, 2); ctx.stroke(); ctx.restore(); };
    for (const x of [0.25, 0.75]) soft([[W * x, H * 0.04], [W * x, H * 0.9]]);
    for (const s of [-1, 1]) soft([[W / 2 + s * 250, H * 0.05], [W / 2 + s * 235, H * 0.9]]);
  }
  if (sleeve) {   // painted crease shading to match the relief (soft dark/light pairs)
    for (let i = 0; i < 5; i++) { const y = H * (0.1 + rand() * 0.8); ctx.save(); ctx.filter = 'blur(4px)'; ctx.strokeStyle = dk + '80'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(W * 0.2, y); ctx.quadraticCurveTo(W * 0.5, y + 14, W * 0.8, y - 4); ctx.stroke(); ctx.strokeStyle = lt + '70'; ctx.lineWidth = 4; ctx.translate(0, -8); ctx.stroke(); ctx.restore(); }
  }
}

// rolled front edges with a lining/piping line: real thickness along an open front
// prof: the shell's [r, y] profile (shell local), zScale: lathe z squash, gapTop/gapBot: opening (px of 1024)
export function frontEdges(parent, prof, zScale, gapTop, gapBot, outer, lining, yOff = 0) {
  const ys = prof.map(p => p[1]), y0 = Math.min(...ys), y1 = Math.max(...ys), rAt = (y) => { for (let i = 1; i < prof.length; i++) { const [ra, ya] = prof[i - 1], [rb, yb] = prof[i]; if ((y - ya) * (y - yb) <= 0 && ya !== yb) return ra + (rb - ra) * (y - ya) / (yb - ya); } return prof[1][0]; };
  const out = [];
  for (const s of [-1, 1]) {
    const pts = [];
    for (let k = 0; k <= 14; k++) { const t = k / 14, y = y0 + (y1 - y0) * (0.02 + t * 0.9), v = (y - y0) / (y1 - y0), gap = gapBot + (gapTop - gapBot) * v, a = s * 2 * Math.PI * gap / 1024, r = rAt(y) * 1.005;
      pts.push(new THREE.Vector3(Math.sin(a) * r, y + yOff, Math.cos(a) * r * zScale)); }
    const curve = new THREE.CatmullRomCurve3(pts);
    const roll = toonMesh(new THREE.TubeGeometry(curve, 40, 0.026, 10), toonMat(outer, { soft: true }), { outlineScale: 0.9 });
    const pipe = toonMesh(new THREE.TubeGeometry(curve, 40, 0.009, 6), toonMat(lining, { soft: true }), { outline: false });
    pipe.position.set(-s * 0.022, 0, 0.012); roll.userData.noCast = pipe.userData.noCast = true; parent.add(roll, pipe); out.push(roll, pipe);
  }
  return out;
}

// soft occlusion painted onto the layer underneath, next to the jacket edges and under the collar
export function aoUnder(ctx, W, H, gapTop, gapBot) {
  const N = 64;
  for (let b = 0; b < N; b++) {   // exact integer rows: overlapping strips would double the alpha into visible lines
    const y = Math.round(b / N * H), y2 = Math.round((b + 1) / N * H), v = 1 - (b + 0.5) / N, gap = gapBot + (gapTop - gapBot) * v;
    for (const s of [-1, 1]) { const x = Math.round(W / 2 + s * gap), g = ctx.createLinearGradient(x, 0, x - s * 55, 0); g.addColorStop(0, 'rgba(15,10,25,0.42)'); g.addColorStop(1, 'rgba(15,10,25,0)'); ctx.fillStyle = g; ctx.fillRect(s > 0 ? x - 55 : x, y, 55, y2 - y); }
  }
  const g = ctx.createLinearGradient(0, 0, 0, H * 0.1); g.addColorStop(0, 'rgba(15,10,25,0.4)'); g.addColorStop(1, 'rgba(15,10,25,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H * 0.1);
}
