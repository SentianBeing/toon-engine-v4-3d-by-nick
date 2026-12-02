// 2D ink layer for clothes (2026-11-27, "HD feel" like the reference):
// a few deliberate tapered brush strokes in the outline navy at the folds (armpits, waist, hem, elbows, cuffs, knees)
// each with a hard-edged cel shadow beside it. Clean colour, crisp lines - no noise.
import { resetSeed, rand } from '../toon.js';
import { shade } from './garment.js';

export const INK = '#1b2142';
// tapered brush stroke along a quadratic curve: p0 -> (ctrl) -> p1, width w at the belly
export function brush(ctx, p0, c, p1, w, color = INK, { alpha = 0.92, taper = 0.55 } = {}) {
  const N = 24, L = [], Rr = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, mt = 1 - t;
    const x = mt * mt * p0[0] + 2 * mt * t * c[0] + t * t * p1[0], y = mt * mt * p0[1] + 2 * mt * t * c[1] + t * t * p1[1];
    const dx = 2 * mt * (c[0] - p0[0]) + 2 * t * (p1[0] - c[0]), dy = 2 * mt * (c[1] - p0[1]) + 2 * t * (p1[1] - c[1]), l = Math.hypot(dx, dy) || 1;
    const ww = w * 0.5 * Math.pow(Math.sin(Math.PI * Math.min(1, t * 0.92 + 0.04)), taper);
    L.push([x - dy / l * ww, y + dx / l * ww]); Rr.push([x + dy / l * ww, y - dx / l * ww]);
  }
  ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(...L[0]); L.forEach(p => ctx.lineTo(...p)); Rr.reverse().forEach(p => ctx.lineTo(...p)); ctx.closePath(); ctx.fill(); ctx.restore();
}
// hard-edged cel shadow wedge (polygon) in a darker tone of the cloth
export function celShadow(ctx, pts, base, k = -0.16, alpha = 0.85) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = shade(base, k); ctx.beginPath(); ctx.moveTo(...pts[0]); pts.slice(1).forEach(p => ctx.lineTo(...p)); ctx.closePath(); ctx.fill(); ctx.restore();
}
// torso (1024 canvas, u 0.5 = front, bottom = hem). gap = front opening half-width px (skip strokes there)
export function inkTorso(ctx, W, H, base, { seed = 1, gap = 0, hem = 0.9, scale = 1 } = {}) {
  resetSeed(seed); const j = () => (rand() - 0.5) * 14, s = scale, cx = W / 2;
  const open = (u) => gap && Math.abs(u * W) < gap + 40;   // keep clear of the front opening
  for (const sd of [-1, 1]) {
    const X = (u) => cx + sd * u * W;
    // armpit pull: shadow wedge + bold stroke sweeping down toward the chest
    celShadow(ctx, [[X(0.215), H * 0.05], [X(0.25), H * 0.05], [X(0.235), H * 0.3], [X(0.2), H * 0.26]], base, -0.16, 0.8);
    brush(ctx, [X(0.2), H * 0.06 + j()], [X(0.17), H * 0.17], [X(0.135), H * 0.27 + j()], 13 * s);
    brush(ctx, [X(0.17), H * 0.2], [X(0.15), H * 0.25], [X(0.12), H * 0.29], 6 * s, INK, { alpha: 0.7 });
    // waist bunching on the front-side: two curved strokes with a hard shadow between
    for (let k = 0; k < 2; k++) { const y = H * (0.6 + k * 0.09) + j(); if (open(0.12)) continue;
      celShadow(ctx, [[X(0.2), y - 8], [X(0.12), y + 6], [X(0.2), y + 18]], base, -0.15, 0.75);
      brush(ctx, [X(0.205), y], [X(0.16), y - 12], [X(0.105), y + 8], 11 * s); }
    // hem drape: a stroke rising from the hem
    if (hem) { const u = 0.09 + rand() * 0.05; if (!open(u)) { const x = X(u);
      celShadow(ctx, [[x, H * hem], [x + 18, H * hem], [x + 5, H * (hem - 0.14)]], base, -0.15, 0.8);
      brush(ctx, [x, H * hem], [x - 6, H * (hem - 0.07)], [x + 5, H * (hem - 0.15)], 10 * s); } }
  }
  if (!gap) brush(ctx, [W * 0.45, H * 0.38 + j()], [W * 0.475, H * 0.44], [W * 0.445, H * 0.5], 7 * s, INK, { alpha: 0.65 });   // chest crease
}
// sleeve (256x512 after remapV): at = 'bottom' -> elbow at the canvas bottom (upper arm), 'top' -> elbow at top, cuff at bottom (forearm)
export function inkSleeve(ctx, W, H, base, at, { seed = 2, scale = 1, cuff = true } = {}) {
  resetSeed(seed + (at === 'top' ? 10 : 0)); const s = scale;
  const ey = at === 'bottom' ? H * 0.84 : H * 0.12, dir = at === 'bottom' ? -1 : 1;
  celShadow(ctx, [[W * 0.28, ey], [W * 0.72, ey - dir * 10], [W * 0.6, ey + dir * 46], [W * 0.36, ey + dir * 40]], base, -0.15, 0.75);   // elbow fold shadow
  for (let k = 0; k < 3; k++) { const y = ey + dir * k * 22, x0 = W * (0.22 + rand() * 0.06), x1 = W * (0.7 + rand() * 0.08); brush(ctx, [x0, y], [(x0 + x1) / 2, y + dir * (18 - k * 3)], [x1, y - dir * 6], (13 - k * 3) * s); }
  if (at === 'bottom') brush(ctx, [W * 0.4, H * 0.1], [W * 0.44, H * 0.22], [W * 0.38, H * 0.32], 6 * s, INK, { alpha: 0.7 });   // shoulder twist
  if (at === 'top' && cuff) for (let k = 0; k < 2; k++) { const y = H * (0.82 + k * 0.06); brush(ctx, [W * 0.3, y], [W * 0.5, y + 10], [W * 0.7, y - 2], (7 - k * 2) * s); }   // cuff bunching
}
// pants leg (256x512 after remapV). part: 'thigh' (hip at top, knee at bottom) | 'shin' (knee at top, ankle at bottom)
export function inkLeg(ctx, W, H, base, part, { seed = 3, scale = 1 } = {}) {
  resetSeed(seed + (part === 'shin' ? 5 : 0)); const s = scale;
  if (part === 'thigh') {
    brush(ctx, [W * 0.36, H * 0.05], [W * 0.42, H * 0.16], [W * 0.38, H * 0.26], 7 * s, INK, { alpha: 0.75 });   // crotch pull
    celShadow(ctx, [[W * 0.3, H * 0.86], [W * 0.7, H * 0.84], [W * 0.62, H * 0.96], [W * 0.38, H * 0.96]], base, -0.13, 0.7);
    brush(ctx, [W * 0.3, H * 0.88], [W * 0.5, H * 0.94], [W * 0.68, H * 0.86], 8 * s);   // knee
  } else {
    brush(ctx, [W * 0.32, H * 0.06], [W * 0.5, H * 0.12], [W * 0.66, H * 0.05], 7 * s, INK, { alpha: 0.8 });
    for (let k = 0; k < 2; k++) { const y = H * (0.8 + k * 0.08); celShadow(ctx, [[W * 0.3, y - 4], [W * 0.7, y - 8], [W * 0.66, y + 14], [W * 0.34, y + 16]], base, -0.12, 0.6); brush(ctx, [W * 0.28, y], [W * 0.48, y + 12 - k * 4], [W * 0.72, y - 6], (8 - k) * s); }   // ankle stacking
  }
}
