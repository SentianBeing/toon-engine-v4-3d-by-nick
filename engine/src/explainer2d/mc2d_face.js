// 2D MC head (redesign 2026-11-26): brown spiky anime hair, optional orange beanie pushed back,
// small plum bean eyes, plus "dynamic" anime expression FX (anger veins, sweat drops, gloom, sparkles, hearts...).
//   drawMCHead(ctx, { x, y, r, expr, beanie, tilt, squash, t })   (x,y = head centre, r = head radius)
//   drawMCBust(ctx, ...) same, with hoodie shoulders under the head
//   panelFX(ctx, w, h, kind, t) background layer for a reaction panel
export const INK = '#1b2142';
export const MC2 = { skin: '#fbeee4', hair: '#7a4a2a', hairDark: '#4e2c16', hairLight: '#b07a4c', beanie: '#f5953a', rib: '#c9611b', hoodie: '#f28a2e', hoodieDark: '#d0661a', iris: '#4b1f3f', irisTop: '#7b3a5e', blush: '#ff8fa3' };

// ---------------------------------------------------------------- primitives
const path = (ctx, pts, close) => { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); if (close) ctx.closePath(); };
const L = (ctx, pts, { w = 5, c = INK, fill = null, close = false, cap = 'round' } = {}) => {
  path(ctx, pts, close); if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (w) { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.lineJoin = 'round'; ctx.lineCap = cap; ctx.stroke(); }
};
const Q = (ctx, a, b, c, { w = 5, col = INK } = {}) => { ctx.beginPath(); ctx.moveTo(...a); ctx.quadraticCurveTo(...b, ...c); ctx.lineWidth = w; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.stroke(); };
const circ = (ctx, x, y, r, fill, w = 5, col = INK) => { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (w) { ctx.lineWidth = w; ctx.strokeStyle = col; ctx.stroke(); } };
const ell = (ctx, x, y, rx, ry, rot, fill, w = 5, col = INK) => { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (w) { ctx.lineWidth = w; ctx.strokeStyle = col; ctx.stroke(); } };
const hash = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
function star4(ctx, x, y, s, fill = '#fff', rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? s * 0.28 : s; ctx.lineTo(Math.sin(a) * r, -Math.cos(a) * r); } ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = s * 0.12; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore(); }
function heart(ctx, x, y, s, fill = '#ff4d6d', w = 4) { ctx.save(); ctx.translate(x, y); ctx.beginPath(); ctx.moveTo(0, s * 0.35); ctx.bezierCurveTo(-s * 1.1, -s * 0.35, -s * 0.5, -s * 1.05, 0, -s * 0.45); ctx.bezierCurveTo(s * 0.5, -s * 1.05, s * 1.1, -s * 0.35, 0, s * 0.35); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); if (w) { ctx.lineWidth = w; ctx.strokeStyle = INK; ctx.stroke(); } ctx.restore(); }
function drop(ctx, x, y, s, rot = 0, fill = '#8fd3ff') { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.beginPath(); ctx.moveTo(0, -s * 1.5); ctx.bezierCurveTo(s * 0.4, -s * 0.6, s, -s * 0.1, s, s * 0.35); ctx.arc(0, s * 0.35, s, 0, Math.PI); ctx.bezierCurveTo(-s, -s * 0.1, -s * 0.4, -s * 0.6, 0, -s * 1.5); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = Math.max(2.5, s * 0.14); ctx.strokeStyle = INK; ctx.stroke(); ctx.beginPath(); ctx.ellipse(-s * 0.35, s * 0.1, s * 0.18, s * 0.32, 0.3, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill(); ctx.restore(); }

// ---------------------------------------------------------------- hair
function spikeRing(cx, cy, r0, r1, a0, a1, n, seed, jag = 0.25) {   // alternating valley/tip points along an arc (angles in rad, 0 = up, + = clockwise)
  const pts = [];
  for (let i = 0; i <= n * 2; i++) {
    const t = i / (n * 2), a = a0 + (a1 - a0) * t + (i % 2 ? (hash(seed + i) - 0.5) * jag * (a1 - a0) / n : 0);
    const r = i % 2 ? r1 * (0.88 + 0.2 * hash(seed + i * 3)) : r0;
    pts.push([cx + Math.sin(a) * r, cy - Math.cos(a) * r]);
  }
  return pts;
}
function backHair(ctx, R, beanie) {
  // spiky outer silhouette behind the head: flares out at the sides and back
  const pts = beanie ? spikeRing(0, 0, R * 1.0, R * 1.22, -2.0, 2.0, 6, 3, 0.4) : spikeRing(0, -R * 0.04, R * 1.02, R * 1.48, -1.95, 1.95, 7, 7, 0.45);
  pts.push([R * 0.6, -R * 0.1], [-R * 0.6, -R * 0.1]);
  L(ctx, pts, { fill: MC2.hairDark, w: R * 0.055, close: true });
  if (!beanie) {   // crown mass
    ctx.beginPath(); ctx.arc(0, -R * 0.08, R * 1.08, Math.PI * 1.02, Math.PI * 1.98); ctx.closePath(); ctx.fillStyle = MC2.hair; ctx.fill();
  }
}
function bangPts(R, beanie, lift = 0) {
  const top = beanie ? -R * 0.62 : -R * 1.08;
  const tips = BANG_TIPS, pts = [];
  for (const [x, y] of tips) pts.push([x * R - (y > -0.3 ? R * 0.05 : 0), (y - lift) * R]);
  pts.push([R * 1.1, top + R * 0.3], [R * 0.6, top], [-R * 0.6, top], [-R * 1.1, top + R * 0.3]);
  return { pts, top, tips };
}
const BANG_TIPS = [[-0.98, -0.05], [-0.86, -0.42], [-0.78, -0.08], [-0.62, -0.5], [-0.5, -0.2], [-0.36, -0.52], [-0.24, -0.18], [-0.08, -0.5], [0.06, -0.12], [0.2, -0.5], [0.34, -0.2], [0.48, -0.52], [0.6, -0.24], [0.74, -0.5], [0.86, -0.1], [0.94, -0.42], [0.99, 0.02]];
// warm cel shadow the fringe casts on the forehead (key light from upper-left -> shadow drops down-right)
function bangShadow(ctx, R, beanie) {
  const { pts } = bangPts(R, beanie);
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, R * 0.985, 0, Math.PI * 2); ctx.clip();
  ctx.translate(R * 0.05, R * 0.11);
  ctx.filter = `blur(${R * 0.06}px)`; ctx.fillStyle = 'rgba(205,130,135,0.35)'; path(ctx, pts.map(([x, y]) => [x, y + R * 0.08]), true); ctx.fill();   // soft occlusion
  ctx.filter = `blur(${R * 0.008}px)`; ctx.fillStyle = 'rgba(190,104,112,0.72)'; path(ctx, pts, true); ctx.fill();                                 // crisp cel band
  ctx.restore();
}
function bangs(ctx, R, beanie, lift = 0) {
  // front fringe: arc over the forehead, zig-zag pointed tips swept toward the viewer's left
  const { pts, top, tips } = bangPts(R, beanie, lift);
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, R * 1.07, 0, Math.PI * 2); ctx.clip();   // keep the fringe on the skull
  const hg = ctx.createLinearGradient(-R * 0.4, top, R * 0.3, -R * 0.1); hg.addColorStop(0, '#93582f'); hg.addColorStop(0.55, MC2.hair); hg.addColorStop(1, '#5a3219');   // HD: warm top, deep tips
  L(ctx, pts, { fill: hg, w: R * 0.055, close: true });
  // strand lines + shine band
  for (let i = 1; i < tips.length - 1; i += 2) { const [x, y] = tips[i]; Q(ctx, [x * R * 0.7, top + R * 0.25], [x * R * 0.9, (y - lift) * R * 0.2 - R * 0.6], [x * R, (y - lift) * R - R * 0.08], { w: R * 0.025, col: MC2.hairDark }); }
  ctx.globalAlpha = 0.85;
  const sy = beanie ? -R * 0.55 : -R * 0.78;
  for (let i = 0; i < 6; i++) { const x = -R * 0.72 + i * R * 0.29; L(ctx, [[x, sy], [x + R * 0.2, sy - R * 0.03], [x + R * 0.16, sy + R * 0.08], [x + R * 0.02, sy + R * 0.1]], { fill: MC2.hairLight, w: 0, close: true }); }
  ctx.globalAlpha = 1; ctx.restore();
  // side locks in front of the ears
  for (const s of [-1, 1]) L(ctx, [[s * R * 0.84, -R * 0.45], [s * R * 1.06, -R * 0.15], [s * R * 1.0, R * 0.38], [s * R * 0.9, R * 0.05], [s * R * 0.86, R * 0.3], [s * R * 0.76, -R * 0.1]], { fill: MC2.hair, w: R * 0.05, close: true });
}
function beanieHat(ctx, R) {
  ctx.save(); ctx.rotate(-0.08);
  ctx.beginPath(); ctx.arc(0, -R * 0.55, R * 1.02, Math.PI * 1.02, Math.PI * 1.98); ctx.closePath(); ctx.fillStyle = MC2.beanie; ctx.fill(); ctx.lineWidth = R * 0.06; ctx.strokeStyle = INK; ctx.stroke();
  ctx.save(); ctx.clip(); for (let i = -7; i <= 7; i++) L(ctx, [[i * R * 0.15, -R * 0.6], [i * R * 0.1, -R * 1.6]], { w: R * 0.03, c: MC2.rib }); ctx.restore();
  ctx.beginPath(); ctx.roundRect(-R * 1.1, -R * 0.82, R * 2.2, R * 0.4, R * 0.18); ctx.fillStyle = MC2.beanie; ctx.fill(); ctx.lineWidth = R * 0.06; ctx.strokeStyle = INK; ctx.stroke();
  for (let i = -10; i <= 10; i++) L(ctx, [[i * R * 0.1, -R * 0.76], [i * R * 0.1, -R * 0.48]], { w: R * 0.025, c: MC2.rib });
  ctx.restore();
}
function ahoge(ctx, R, bounce = 0) {
  ctx.beginPath(); ctx.moveTo(-R * 0.05, -R * 1.02); ctx.bezierCurveTo(-R * 0.2, -R * 1.5, R * 0.3, -R * (1.62 + bounce), R * 0.32, -R * (1.38 + bounce * 0.5));
  ctx.bezierCurveTo(R * 0.18, -R * (1.5 + bounce), -R * 0.05, -R * 1.4, R * 0.08, -R * 1.02); ctx.closePath();
  ctx.fillStyle = MC2.hair; ctx.fill(); ctx.lineWidth = R * 0.045; ctx.strokeStyle = INK; ctx.stroke();
}

// ---------------------------------------------------------------- eyes / brows / mouths
const EX = 0.38, EY = 0.1;   // eye centres in head units
function eye(ctx, R, kind, s, look = [0, 0]) {
  const x = s * EX * R + look[0] * R * 0.05, y = EY * R + look[1] * R * 0.04, lw = R * 0.05;
  switch (kind) {
    case 'bean': case 'half': case 'lidded': case 'angry': case 'determined': {
      const rx = R * 0.095, ry = R * 0.135;
      const lid = { bean: -0.65, half: -0.05, lidded: 0.2, angry: -0.25, determined: -0.35 }[kind];
      const slope = kind === 'angry' || kind === 'determined' ? s * 0.5 : 0;   // inner corner lower = glare
      const ly = y + ry * lid;
      // clip the iris to below the lid line (no skin-coloured patch, so it works on shaded skin)
      ctx.save(); path(ctx, [[x - rx * 1.6, ly + slope * rx * 1.6], [x + rx * 1.6, ly - slope * rx * 1.6], [x + rx * 1.6, y + ry * 2], [x - rx * 1.6, y + ry * 2]], true); ctx.clip();
      ell(ctx, x, y, rx, ry, 0, MC2.iris, 0);
      const g = ctx.createLinearGradient(0, y - ry, 0, y + ry); g.addColorStop(0, MC2.iris); g.addColorStop(1, MC2.irisTop); ell(ctx, x, y + ry * 0.2, rx * 0.7, ry * 0.6, 0, g, 0);
      circ(ctx, x - rx * 0.3, Math.max(y - ry * 0.4, ly + ry * 0.35), rx * 0.32, '#fff', 0);
      if (kind === 'determined') circ(ctx, x + rx * 0.35, y + ry * 0.35, rx * 0.16, '#fff', 0);
      ctx.restore();
      ctx.save();
      L(ctx, [[x - rx * 1.35, ly + slope * rx * 1.35 + (kind === 'bean' ? R * 0.01 : 0)], [x + rx * 1.35, ly - slope * rx * 1.35]], { w: lw });
      ctx.restore(); break;
    }
    case 'happy': Q(ctx, [x - R * 0.12, y + R * 0.04], [x, y - R * 0.16], [x + R * 0.12, y + R * 0.04], { w: lw * 1.2 }); break;
    case 'closed': Q(ctx, [x - R * 0.12, y - R * 0.02], [x, y + R * 0.1], [x + R * 0.12, y - R * 0.02], { w: lw * 1.2 }); break;
    case 'xd': L(ctx, [[x - s * R * 0.12, y - R * 0.1], [x + s * R * 0.08, y], [x - s * R * 0.12, y + R * 0.1]], { w: lw * 1.3 }); break;
    case 'squeeze': L(ctx, [[x - s * R * 0.13, y - R * 0.08], [x + s * R * 0.07, y + R * 0.01], [x - s * R * 0.13, y + R * 0.07]], { w: lw * 1.3 }); break;
    case 'ring': circ(ctx, x, y, R * 0.16, '#fff', lw); circ(ctx, x + look[0] * R * 0.04, y + look[1] * R * 0.03, R * 0.035, INK, 0); break;
    case 'tinyRing': circ(ctx, x, y, R * 0.17, '#fff', lw); circ(ctx, x, y, R * 0.022, INK, 0); break;
    case 'dot': circ(ctx, x, y, R * 0.035, INK, 0); break;
    case 'flat': L(ctx, [[x - R * 0.11, y], [x + R * 0.11, y]], { w: lw * 1.2 }); L(ctx, [[x - R * 0.05, y + R * 0.01], [x + R * 0.05, y + R * 0.01], [x + R * 0.03, y + R * 0.06], [x - R * 0.03, y + R * 0.06]], { fill: MC2.iris, w: 0, close: true }); break;
    case 'spiral': { ctx.beginPath(); for (let k = 0; k < 60; k++) { const a = k * 0.32 * s, rr = R * 0.15 * k / 60; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } ctx.lineWidth = lw * 0.8; ctx.strokeStyle = INK; ctx.stroke(); circ(ctx, x, y, R * 0.16, null, lw * 0.8); break; }
    case 'heart': heart(ctx, x, y + R * 0.03, R * 0.16, '#ff3d6e', lw * 0.8); circ(ctx, x - R * 0.06, y - R * 0.05, R * 0.03, '#fff', 0); break;
    case 'sparkle': {
      ell(ctx, x, y, R * 0.14, R * 0.19, 0, MC2.iris, lw);
      const g = ctx.createLinearGradient(0, y - R * 0.19, 0, y + R * 0.19); g.addColorStop(0, MC2.iris); g.addColorStop(1, '#c0569a'); ell(ctx, x, y + R * 0.04, R * 0.1, R * 0.13, 0, g, 0);
      star4(ctx, x - R * 0.03, y - R * 0.04, R * 0.1, '#fff'); circ(ctx, x + R * 0.06, y + R * 0.09, R * 0.025, '#fff', 0); circ(ctx, x - R * 0.07, y + R * 0.1, R * 0.015, '#fff', 0); break;
    }
    case 'teary': {
      ell(ctx, x, y, R * 0.13, R * 0.17, 0, MC2.iris, lw);
      circ(ctx, x - R * 0.04, y - R * 0.06, R * 0.05, '#fff', 0); circ(ctx, x + R * 0.05, y + R * 0.06, R * 0.025, '#fff', 0);
      ctx.save(); ctx.beginPath(); ctx.ellipse(x, y, R * 0.13, R * 0.17, 0, 0, Math.PI * 2); ctx.clip();
      ctx.globalAlpha = 0.55; ell(ctx, x, y + R * 0.15, R * 0.2, R * 0.08, 0, '#9fe0ff', 0); ctx.restore();
      L(ctx, [[x - R * 0.15, y + R * 0.15], [x - R * 0.05, y + R * 0.2], [x + R * 0.05, y + R * 0.15], [x + R * 0.15, y + R * 0.2]], { w: lw * 0.6, c: '#5fb7ea' }); break;
    }
    case 'wink': if (s > 0) Q(ctx, [x - R * 0.12, y], [x, y - R * 0.12], [x + R * 0.12, y], { w: lw * 1.2 }); else eye(ctx, R, 'bean', s, look); break;
  }
}
function brow(ctx, R, kind, s) {
  // s = -1 left, +1 right. Inner end = toward the nose (x -> 0).
  const x = s * EX * R, y = -R * 0.2, w = R * 0.06, P = (dx, dy) => [x + dx * R, y + dy * R];
  const pts = {
    neutral: [P(-0.1, 0.01), P(0, -0.02), P(0.1, 0.01)],
    raised:  [P(-0.11, -0.05), P(0, -0.11), P(0.11, -0.06)],
    high:    [P(-0.11, -0.12), P(0, -0.19), P(0.11, -0.13)],
    flat:    [P(-0.11, 0.03), P(0.11, 0.03)],
    angry:   [P(s * 0.12, -0.08), P(-s * 0.12, 0.07)],      // outer high, inner low
    worried: [P(s * 0.12, 0.04), P(-s * 0.12, -0.09)],      // outer low, inner high
    smug:    s > 0 ? [P(-0.11, -0.1), P(0, -0.17), P(0.11, -0.12)] : [P(-0.11, 0.05), P(0.11, 0.04)],
  }[kind] || [P(-0.1, 0), P(0.1, 0)];
  L(ctx, pts, { w });
}
function mouth(ctx, R, kind) {
  const y = R * 0.5, lw = R * 0.05;
  const open = (pts, { tongue = true, teeth = false } = {}) => {
    ctx.save(); L(ctx, pts, { fill: '#8b1e2b', w: lw, close: true }); path(ctx, pts, true); ctx.clip();
    if (teeth) { const ty = Math.min(...pts.map(p => p[1])); ctx.fillStyle = '#fff'; ctx.fillRect(-R, ty - 2, R * 2, R * 0.07); }
    if (tongue) { const by = Math.max(...pts.map(p => p[1])); ell(ctx, 0, by, R * 0.16, R * 0.11, 0, '#ef7488', 0); }
    ctx.restore(); L(ctx, pts, { w: lw, close: true });
  };
  const arc = (k, n = 12) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return k(t); });
  switch (kind) {
    case 'smile': Q(ctx, [-R * 0.1, y - R * 0.02], [0, y + R * 0.07], [R * 0.1, y - R * 0.02], { w: lw * 0.9 }); break;
    case 'smirk': Q(ctx, [-R * 0.12, y + R * 0.02], [R * 0.02, y + R * 0.06], [R * 0.14, y - R * 0.06], { w: lw * 0.9 }); break;
    case 'flat': L(ctx, [[-R * 0.09, y], [R * 0.09, y]], { w: lw * 0.9 }); break;
    case 'frown': Q(ctx, [-R * 0.11, y + R * 0.04], [0, y - R * 0.05], [R * 0.11, y + R * 0.04], { w: lw * 0.9 }); break;
    case 'o': ell(ctx, 0, y + R * 0.02, R * 0.05, R * 0.065, 0, '#8b1e2b', lw * 0.9); break;
    case 'grin': open([...arc(t => [-R * 0.2 + t * R * 0.4, y - R * 0.04], 2), ...arc(t => [R * 0.2 - t * R * 0.4, y - R * 0.04 + Math.sin(t * Math.PI) * R * 0.22])], { teeth: true }); break;
    case 'D': open([...arc(t => [-R * 0.25 + t * R * 0.5, y - R * 0.08], 2), ...arc(t => [R * 0.25 - t * R * 0.5, y - R * 0.08 + Math.sin(t * Math.PI) * R * 0.34])], { teeth: true }); break;
    case 'scream': open(arc(t => [Math.sin(t * Math.PI * 2) * R * 0.17 + Math.sin(t * 40) * R * 0.012, y + R * 0.08 - Math.cos(t * Math.PI * 2) * R * 0.26], 40)); break;
    case 'cry': open([...arc(t => [-R * 0.2 + t * R * 0.4, y + R * 0.02 - Math.sin(t * Math.PI * 4) * R * 0.03], 16), ...arc(t => [R * 0.2 - t * R * 0.4, y + R * 0.02 + Math.sin(t * Math.PI) * R * 0.2], 10)]); break;
    case 'grit': {
      const pts = [[-R * 0.22, y - R * 0.06], [R * 0.22, y - R * 0.06], [R * 0.18, y + R * 0.1], [-R * 0.18, y + R * 0.1]];
      L(ctx, pts, { fill: '#fff', w: lw, close: true }); L(ctx, [[-R * 0.2, y + R * 0.02], [R * 0.2, y + R * 0.02]], { w: lw * 0.6 });
      for (let i = -2; i <= 2; i++) L(ctx, [[i * R * 0.075, y - R * 0.06], [i * R * 0.07, y + R * 0.1]], { w: lw * 0.6 }); break;
    }
    case 'wavy': L(ctx, arc(t => [-R * 0.14 + t * R * 0.28, y + Math.sin(t * Math.PI * 3) * R * 0.03], 24), { w: lw * 0.9 }); break;
    case 'cat': L(ctx, arc(t => [-R * 0.12 + t * R * 0.24, y + Math.abs(Math.sin(t * Math.PI * 2)) * R * 0.06], 24), { w: lw * 0.9 }); break;
    case 'tiny': L(ctx, [[-R * 0.035, y], [R * 0.035, y]], { w: lw * 0.9 }); break;
    case 'drool': ell(ctx, 0, y, R * 0.06, R * 0.04, 0, '#8b1e2b', lw * 0.8); L(ctx, [[R * 0.05, y + R * 0.02], [R * 0.07, y + R * 0.15]], { w: lw * 0.8, c: '#7cc8ff' }); break;
    case 'smugOpen': open([[-R * 0.13, y - R * 0.02], [R * 0.16, y - R * 0.08], [R * 0.08, y + R * 0.08], [-R * 0.06, y + R * 0.07]], { tongue: false, teeth: true }); break;
    case 'zigzag': L(ctx, arc(t => [-R * 0.16 + t * R * 0.32, y + (Math.floor(t * 6) % 2 ? -1 : 1) * R * 0.03], 6), { w: lw * 0.9 }); break;
  }
}

// ---------------------------------------------------------------- face extras
function extras(ctx, R, e, t) {
  const lw = R * 0.05;
  if (e.blush) { ctx.save(); ctx.globalAlpha = 0.55 * e.blush; for (const s of [-1, 1]) ell(ctx, s * R * 0.52, R * 0.36, R * 0.16, R * 0.08, 0, MC2.blush, 0); ctx.globalAlpha = 1;
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) L(ctx, [[s * R * 0.42 + i * R * 0.065 - R * 0.02, R * 0.4], [s * R * 0.42 + i * R * 0.065 + R * 0.03, R * 0.31]], { w: R * 0.025, c: '#e0536f' }); ctx.restore(); }
  if (e.gloom) { ctx.save(); ctx.beginPath(); ctx.arc(0, 0, R * 1.0, 0, Math.PI * 2); ctx.clip(); const g = ctx.createLinearGradient(0, -R, 0, -R * 0.1); g.addColorStop(0, '#6a5acdcc'); g.addColorStop(1, '#6a5acd00'); ctx.fillStyle = g; ctx.fillRect(-R, -R, R * 2, R * 0.95);
    for (let i = -4; i <= 4; i++) L(ctx, [[i * R * 0.12, -R * 0.62], [i * R * 0.12, -R * (0.3 + 0.08 * (i % 2))]], { w: R * 0.025, c: '#3b2f8a' }); ctx.restore(); }
  if (e.vein) { const x = R * 0.62, y = -R * 0.55, s = R * 0.2; ctx.save(); ctx.translate(x, y); ctx.rotate(0.2);
    for (let k = 0; k < 4; k++) { ctx.save(); ctx.rotate(k * Math.PI / 2); Q(ctx, [s * 0.25, -s * 0.9], [s * 0.15, -s * 0.2], [s * 0.9, -s * 0.25], { w: R * 0.06, col: '#d8202f' }); ctx.restore(); } ctx.restore(); }
  if (e.bigSweat) drop(ctx, R * 0.95, -R * 0.45, R * 0.17, -0.25);
  if (e.sweat) { drop(ctx, -R * 0.9, -R * 0.2, R * 0.08, 0.4); drop(ctx, R * 0.92, -R * 0.05, R * 0.07, -0.4); }
  if (e.flySweat) for (let i = 0; i < 5; i++) { const a = -2.4 + i * 0.6 + Math.sin(t * 3 + i) * 0.05, r = R * (1.35 + 0.1 * (i % 2)); drop(ctx, Math.sin(a) * r, -Math.cos(a) * r, R * 0.07, a + Math.PI); }
  if (e.tearStreams) for (const s of [-1, 1]) { ctx.save(); const g = ctx.createLinearGradient(0, EY * R, 0, R * 1.4); g.addColorStop(0, '#8fd3ff'); g.addColorStop(1, '#8fd3ff55'); ctx.fillStyle = g;
    path(ctx, [[s * R * 0.28, R * 0.18], [s * R * 0.48, R * 0.18], [s * R * 0.52, R * 1.6], [s * R * 0.26, R * 1.6]], true); ctx.fill(); ctx.lineWidth = lw * 0.7; ctx.strokeStyle = '#3d8fd1'; ctx.stroke();
    for (let k = 0; k < 3; k++) L(ctx, [[s * R * (0.33 + k * 0.05), R * 0.3], [s * R * (0.34 + k * 0.05), R * 1.5]], { w: R * 0.015, c: '#ffffffaa' }); ctx.restore(); }
  if (e.tearDots) for (const s of [-1, 1]) drop(ctx, s * R * 0.58, R * 0.2, R * 0.06, s * 0.6);
  if (e.steam) for (const s of [-1, 1]) for (let k = 0; k < 2; k++) { const x = s * R * (1.05 + k * 0.15), y = -R * (0.85 + k * 0.25); circ(ctx, x, y, R * (0.13 - k * 0.03), '#ffffff', R * 0.035); }
  if (e.vlines) for (let i = -2; i <= 2; i++) L(ctx, [[i * R * 0.15, -R * 1.2], [i * R * 0.15, -R * 1.45]], { w: R * 0.04 });
  if (e.snot) { circ(ctx, R * 0.2, R * 0.38, R * 0.16, '#bfe8ffaa', R * 0.03, '#4a9fd8'); circ(ctx, R * 0.15, R * 0.32, R * 0.04, '#ffffff', 0); }
}

// ---------------------------------------------------------------- expressions
// eyes, brows, mouth, look, plus extras flags and panel bg kind / pose (tilt, squash, shoulders)
export const MC2_EXPR = {
  neutral:    { label: 'neutral', eyes: 'bean', brows: 'neutral', mouth: 'smile', bg: 'plain' },
  cheerful:   { label: 'cheerful', eyes: 'happy', brows: 'raised', mouth: 'grin', bg: 'sun', fx: ['sparkles'], tilt: 0.12, blush: 0.5 },
  laughXD:    { label: 'XD laughing', eyes: 'xd', brows: 'raised', mouth: 'D', bg: 'burst', blush: 0.7, tearDots: true, tilt: -0.18, shake: true, fx: ['haha'] },
  smug:       { label: 'smug', eyes: 'half', brows: 'smug', mouth: 'smirk', bg: 'shine', tilt: 0.14, fx: ['gleam'], look: [0.6, 0] },
  shocked:    { label: 'shocked', eyes: 'tinyRing', brows: 'high', mouth: 'o', bg: 'shock', vlines: true, squash: 1.1, fx: ['bang'] },
  panic:      { label: 'PANIC', eyes: 'ring', brows: 'worried', mouth: 'scream', bg: 'speed', flySweat: true, squash: 1.12, tilt: 0.1, shake: true, fx: ['?!'] },
  rage:       { label: 'rage', eyes: 'angry', brows: 'angry', mouth: 'grit', bg: 'fire', vein: true, steam: true, tilt: -0.05, squash: 0.94 },
  annoyed:    { label: 'annoyed', eyes: 'flat', brows: 'flat', mouth: 'zigzag', bg: 'plain2', bigSweat: true, vein: false, look: [-0.5, 0] },
  sobbing:    { label: 'sobbing', eyes: 'squeeze', brows: 'worried', mouth: 'cry', bg: 'rain', tearStreams: true, squash: 0.96 },
  flustered:  { label: 'flustered', eyes: 'spiral', brows: 'worried', mouth: 'wavy', bg: 'pink', blush: 1, steam: true, flySweat: false, tilt: 0.16 },
  lovestruck: { label: 'love-struck', eyes: 'heart', brows: 'raised', mouth: 'cat', bg: 'hearts', blush: 0.9, tilt: -0.12, fx: ['hearts'] },
  starry:     { label: 'starry-eyed', eyes: 'sparkle', brows: 'high', mouth: 'D', bg: 'sparkle', fx: ['sparkles'], squash: 1.04 },
  determined: { label: 'determined', eyes: 'determined', brows: 'angry', mouth: 'flat', bg: 'speedV', fx: ['fireEyes'] },
  deadInside: { label: 'dead inside', eyes: 'dot', brows: 'flat', mouth: 'flat', bg: 'gloom', gloom: true, tilt: 0.04, fx: ['soul'] },
  sleepy:     { label: 'sleepy', eyes: 'closed', brows: 'neutral', mouth: 'drool', bg: 'night', snot: true, tilt: 0.25, fx: ['zzz'] },
  dizzy:      { label: 'dizzy', eyes: 'spiral', brows: 'worried', mouth: 'wavy', bg: 'swirl', tilt: -0.2, fx: ['stars'] },
  teary:      { label: 'teary / touched', eyes: 'teary', brows: 'worried', mouth: 'wavy', bg: 'soft', blush: 0.5 },
  wink:       { label: 'wink', eyes: 'wink', brows: 'smug', mouth: 'smugOpen', bg: 'sun', fx: ['star'], tilt: 0.1 },
  sideEye:    { label: 'side-eye', eyes: 'half', brows: 'flat', mouth: 'flat', bg: 'plain2', look: [1, 0.2], sweat: true },
  sus:        { label: 'suspicious', eyes: 'lidded', brows: 'angry', mouth: 'wavy', bg: 'shine', look: [-0.8, 0], tilt: -0.1, fx: ['hmm'] },
};

// ---------------------------------------------------------------- panel backgrounds
const BG = {
  plain: ['#dfe6f2', '#c7d1e4'], plain2: ['#e6e2ef', '#cfc9de'], sun: ['#ffe9a8', '#ffc861'], burst: ['#ffd84d', '#ff9f43'], shine: ['#d9d2ff', '#a99cf0'],
  shock: ['#ffffff', '#cfd8ea'], speed: ['#ffb3a7', '#ff6b6b'], fire: ['#ff9a3c', '#d7263d'], rain: ['#6f8fb8', '#3f5a85'], pink: ['#ffd1dc', '#ff9ab3'],
  hearts: ['#ffe0ea', '#ffb3c8'], sparkle: ['#cfe8ff', '#8fc1ff'], speedV: ['#ffe082', '#ff8f3a'], gloom: ['#5b5478', '#2e2945'], night: ['#3a3f78', '#1e2150'],
  swirl: ['#d6f5e3', '#9fe0bf'], soft: ['#fff1e0', '#ffd6b0'],
};
export function panelFX(ctx, w, h, kind, t = 0) {
  const [a, b] = BG[kind] || BG.plain;
  const g = ctx.createRadialGradient(w / 2, h * 0.45, 10, w / 2, h * 0.45, Math.max(w, h) * 0.75); g.addColorStop(0, a); g.addColorStop(1, b);
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  const cx = w / 2, cy = h * 0.45, big = Math.max(w, h);
  ctx.save();
  if (kind === 'burst' || kind === 'sun' || kind === 'shine') { ctx.globalAlpha = kind === 'burst' ? 0.45 : 0.3; ctx.fillStyle = '#ffffff'; for (let i = 0; i < 24; i += 2) { const a0 = i / 24 * Math.PI * 2 + t * 0.2, a1 = (i + 1) / 24 * Math.PI * 2 + t * 0.2; path(ctx, [[cx, cy], [cx + Math.cos(a0) * big, cy + Math.sin(a0) * big], [cx + Math.cos(a1) * big, cy + Math.sin(a1) * big]], true); ctx.fill(); } }
  if (kind === 'shock') { ctx.strokeStyle = INK; for (let i = 0; i < 70; i++) { const a = i / 70 * Math.PI * 2 + hash(i) * 0.05, r0 = big * (0.32 + hash(i + 9) * 0.12); ctx.lineWidth = 1.5 + hash(i + 3) * 4; L(ctx, [[cx + Math.cos(a) * r0, cy + Math.sin(a) * r0], [cx + Math.cos(a) * big, cy + Math.sin(a) * big]], { w: 1.5 + hash(i + 3) * 4 }); } }
  if (kind === 'speed') { for (let i = 0; i < 40; i++) { const y = hash(i) * h, x0 = hash(i + 5) * w * 0.3; ctx.globalAlpha = 0.5; L(ctx, [[x0, y], [x0 + w * (0.4 + hash(i + 7) * 0.5), y]], { w: 2 + hash(i + 2) * 6, c: '#ffffff' }); } }
  if (kind === 'speedV') { for (let i = 0; i < 40; i++) { const x = hash(i) * w, y0 = hash(i + 5) * h * 0.3; ctx.globalAlpha = 0.5; L(ctx, [[x, h - y0], [x, h - y0 - h * (0.4 + hash(i + 7) * 0.5)]], { w: 2 + hash(i + 2) * 6, c: '#ffffff' }); } }
  if (kind === 'fire') { for (let i = 0; i < 16; i++) { const x = (i + 0.5) / 16 * w, fh = h * (0.35 + hash(i) * 0.35); ctx.globalAlpha = 0.85;
    ctx.beginPath(); ctx.moveTo(x - w / 16 * 0.9, h); ctx.quadraticCurveTo(x - w / 30, h - fh * 0.5, x + (hash(i + 2) - 0.5) * 30, h - fh); ctx.quadraticCurveTo(x + w / 30, h - fh * 0.5, x + w / 16 * 0.9, h); ctx.fillStyle = i % 2 ? '#ffd23f' : '#ff7b1c'; ctx.fill(); } }
  if (kind === 'rain' || kind === 'gloom') { ctx.globalAlpha = 0.35; for (let i = 0; i < 60; i++) { const x = hash(i) * w, y = hash(i + 4) * h; L(ctx, [[x, y], [x - (kind === 'rain' ? 8 : 0), y + 40 + hash(i) * 50]], { w: 3, c: kind === 'rain' ? '#d8ecff' : '#9a8fd0' }); } }
  if (kind === 'pink' || kind === 'soft') { ctx.globalAlpha = 0.5; for (let i = 0; i < 14; i++) circ(ctx, hash(i) * w, hash(i + 3) * h, 12 + hash(i + 6) * 34, '#ffffff', 0); }
  if (kind === 'hearts') { ctx.globalAlpha = 0.55; for (let i = 0; i < 12; i++) heart(ctx, hash(i) * w, hash(i + 3) * h, 14 + hash(i + 6) * 20, '#ff8fb0', 0); }
  if (kind === 'sparkle') { ctx.globalAlpha = 0.8; for (let i = 0; i < 14; i++) star4(ctx, hash(i) * w, hash(i + 3) * h, 8 + hash(i + 6) * 16, '#ffffff', 0); }
  if (kind === 'night') { for (let i = 0; i < 40; i++) circ(ctx, hash(i) * w, hash(i + 3) * h, 1.5 + hash(i + 6) * 2.5, '#fff7c2', 0); ctx.globalAlpha = 0.9; circ(ctx, w * 0.85, h * 0.18, 36, '#fff3b0', 0); ctx.globalCompositeOperation = 'destination-out'; circ(ctx, w * 0.82, h * 0.15, 32, '#000', 0); }
  if (kind === 'swirl') { ctx.globalAlpha = 0.35; ctx.beginPath(); for (let k = 0; k < 400; k++) { const a = k * 0.09, r = k * 0.9; ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } ctx.lineWidth = 14; ctx.strokeStyle = '#ffffff'; ctx.stroke(); }
  ctx.restore();
}

// ---------------------------------------------------------------- head + bust
export function drawMCHead(ctx, { x = 0, y = 0, r = 100, expr = 'neutral', beanie = false, tilt, squash, t = 0 } = {}) {
  const e = typeof expr === 'string' ? MC2_EXPR[expr] : expr, R = r;
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt ?? e.tilt ?? 0); const sq = squash ?? e.squash ?? 1; ctx.scale(1 / Math.sqrt(sq), sq);
  backHair(ctx, R, beanie);
  if (!beanie) ahoge(ctx, R, e.label === 'shocked' || e.label === 'PANIC' ? 0.25 : 0);
  const sk = ctx.createRadialGradient(-R * 0.35, -R * 0.4, R * 0.1, 0, 0, R * 1.05); sk.addColorStop(0, '#fff6ec'); sk.addColorStop(0.7, '#f9e6d8'); sk.addColorStop(1, '#f1d2c4');
  circ(ctx, 0, 0, R, sk, R * 0.06);
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, R * 0.97, 0, Math.PI * 2); ctx.clip();   // warm mauve core shadow on the lower-right (key from upper-left)
  ctx.beginPath(); ctx.arc(0, 0, R * 1.2, 0, Math.PI * 2); ctx.arc(-R * 0.16, -R * 0.12, R * 1.0, 0, Math.PI * 2, true); ctx.fillStyle = 'rgba(214,160,170,0.75)'; ctx.fill('evenodd');
  ctx.beginPath(); ctx.arc(0, 0, R * 1.2, 0, Math.PI * 2); ctx.arc(-R * 0.1, -R * 0.08, R * 1.05, 0, Math.PI * 2, true); ctx.fillStyle = 'rgba(255,180,140,0.35)'; ctx.fill('evenodd');   // warm bounce rim
  ctx.restore();
  bangShadow(ctx, R, beanie);
  if (e.gloom) extras(ctx, R, { gloom: true }, t);
  for (const s of [-1, 1]) eye(ctx, R, e.eyes, s, e.look || [0, 0]);
  mouth(ctx, R, e.mouth);
  extras(ctx, R, { ...e, gloom: false, vein: false, bigSweat: false, steam: false, vlines: false, flySweat: false }, t);
  bangs(ctx, R, beanie);
  if (beanie) beanieHat(ctx, R);
  for (const s of [-1, 1]) brow(ctx, R, e.brows, s);       // brows drawn over the fringe (anime convention) so they always read
  extras(ctx, R, { vein: e.vein, bigSweat: e.bigSweat, steam: e.steam, vlines: e.vlines, flySweat: e.flySweat }, t);
  ctx.restore();
}
export function drawMCBust(ctx, { x, y, r = 100, expr = 'neutral', beanie = false, t = 0 } = {}) {
  const e = typeof expr === 'string' ? MC2_EXPR[expr] : expr, R = r;
  const up = e.squash > 1.05 ? R * 0.12 : 0;   // shoulders hunch up in shock/panic
  ctx.save(); ctx.translate(x, y);
  // hoodie shoulders
  L(ctx, [[-R * 1.25, R * 2.2], [-R * 1.2, R * 1.25 - up], [-R * 0.9, R * 0.92 - up], [R * 0.9, R * 0.92 - up], [R * 1.2, R * 1.25 - up], [R * 1.25, R * 2.2]], { fill: MC2.hoodie, w: R * 0.06, close: true });
  ell(ctx, 0, R * 0.92 - up * 0.6, R * 0.55, R * 0.16, 0, MC2.hoodieDark, R * 0.05);
  for (const s of [-1, 1]) { L(ctx, [[s * R * 0.16, R * 1.0 - up * 0.5], [s * R * 0.18, R * 1.6 - up * 0.5]], { w: R * 0.05, c: '#ffffff' }); }
  ctx.restore();
  const shake = e.shake ? R * 0.05 : 0;
  if (shake) { ctx.save(); ctx.globalAlpha = 0.25; drawMCHead(ctx, { x: x - shake * 2, y: y - R * 0.05, r, expr: e, beanie, t }); ctx.restore(); }
  drawMCHead(ctx, { x: x + shake, y: y - R * 0.05, r, expr: e, beanie, t });
  // panel-level FX around the head
  const f = e.fx || [];
  ctx.save(); ctx.translate(x, y - R * 0.05);
  const word = (txt, px, py, size, col, rot = 0) => { ctx.save(); ctx.translate(px, py); ctx.rotate(rot); ctx.font = `${size}px "Permanent Marker"`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = size * 0.16; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.strokeText(txt, 0, 0); ctx.fillStyle = col; ctx.fillText(txt, 0, 0); ctx.restore(); };
  if (f.includes('sparkles')) for (const [a, b, s] of [[-1.35, -0.9, 0.2], [1.4, -0.7, 0.16], [1.2, 0.4, 0.12], [-1.3, 0.3, 0.13]]) star4(ctx, a * R, b * R, s * R, '#fff6a8');
  if (f.includes('star')) star4(ctx, R * 0.75, R * 0.05, R * 0.16, '#fff6a8');
  if (f.includes('gleam')) star4(ctx, R * 0.62, R * 0.05, R * 0.14, '#ffffff', 0.3);
  if (f.includes('haha')) { word('HA', -R * 1.35, -R * 0.75, R * 0.42, '#ffffff', -0.25); word('HA', R * 1.35, -R * 0.55, R * 0.36, '#ffffff', 0.25); }
  if (f.includes('bang')) word('!!', R * 1.3, -R * 1.0, R * 0.6, '#ff4757', 0.15);
  if (f.includes('?!')) word('?!', R * 1.32, -R * 1.0, R * 0.6, '#ffffff', 0.15);
  if (f.includes('hmm')) word('hmm...', R * 1.1, -R * 1.15, R * 0.32, '#ffffff', 0.08);
  if (f.includes('hearts')) for (const [a, b, s] of [[-1.3, -0.9, 0.2], [1.35, -1.05, 0.24], [1.45, -0.35, 0.14]]) heart(ctx, a * R, b * R, s * R, '#ff3d6e', R * 0.035);
  if (f.includes('zzz')) { word('Z', R * 1.0, -R * 0.9, R * 0.3, '#ffffff', 0.2); word('Z', R * 1.3, -R * 1.25, R * 0.4, '#ffffff', 0.2); word('Z', R * 1.65, -R * 1.65, R * 0.5, '#ffffff', 0.2); }
  if (f.includes('stars')) for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + t; star4(ctx, Math.cos(a) * R * 1.05, -R * 1.15 + Math.sin(a) * R * 0.25, R * 0.12, '#ffe066', a); }
  if (f.includes('soul')) { ctx.globalAlpha = 0.85; ctx.beginPath(); ctx.moveTo(R * 0.05, R * 0.55); ctx.bezierCurveTo(R * 0.6, R * 0.3, R * 0.2, -R * 0.5, R * 0.95, -R * 1.2); ctx.bezierCurveTo(R * 1.5, -R * 1.2, R * 1.55, -R * 0.6, R * 1.1, -R * 0.55); ctx.bezierCurveTo(R * 0.8, -R * 0.5, R * 0.6, R * 0.1, R * 0.05, R * 0.55); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = R * 0.035; ctx.strokeStyle = INK; ctx.stroke();
    circ(ctx, R * 1.12, -R * 0.95, R * 0.03, INK, 0); circ(ctx, R * 1.3, -R * 0.95, R * 0.03, INK, 0); ctx.globalAlpha = 1; }
  if (f.includes('fireEyes')) for (const s of [-1, 1]) { ctx.save(); ctx.globalAlpha = 0.9; ctx.beginPath(); const ex = s * EX * R, ey = EY * R; ctx.moveTo(ex - R * 0.14, ey); ctx.quadraticCurveTo(ex - R * 0.1, ey - R * 0.3, ex + s * R * 0.05, ey - R * 0.45); ctx.quadraticCurveTo(ex + R * 0.02, ey - R * 0.2, ex + R * 0.16, ey); ctx.fillStyle = '#ff7b1c55'; ctx.fill(); ctx.restore(); }
  ctx.restore();
}
