// Full-screen 2D explainer inserts for the bully episode, in the house explainer style (deep purple world, faint grid,
// drifting specks, glowing words that build one by one, capsule pills, flat glowing icons). Replaces the paper cards.
// Usage: const X = makeExplain(); X.show(t, t0, t1, (g, t) => { ...draw in 1920x1080... });  X.hide() each shot.
import { PAL, purpleBg, vignette, seg, ease, lerp, clamp01, softLight, dotsRow } from '../../explainer2d/core.js';

const F = "'Fredoka', 'Arial Rounded MT Bold', sans-serif";
export const XC = { cream: PAL.cream, gold: PAL.gold, coral: PAL.coral, mint: PAL.mint, violet: PAL.violet, blue: '#7fb2ff', orange: '#ffa24c' };

export function makeExplain() {
  let cv = document.getElementById('bExp');
  if (!cv) {
    cv = document.createElement('canvas'); cv.id = 'bExp'; cv.width = 1920; cv.height = 1080;
    Object.assign(cv.style, { position: 'absolute', inset: '0', width: '100%', height: '100%', pointerEvents: 'none', opacity: '0' });
    document.body.insertBefore(cv, document.getElementById('sub'));
  }
  const g = cv.getContext('2d');
  return {
    hide() { cv.style.opacity = 0; },
    // t0..t1 on screen; 0.3 s soft cross-dissolve + gentle zoom in, 0.25 s out
    show(t, t0, t1, draw) {
      const kin = seg(t, t0, t0 + 0.3), kout = seg(t, t1 - 0.25, t1), k = kin * (1 - kout);
      cv.style.opacity = k; cv.style.transform = `scale(${1.04 - 0.04 * ease.out(kin) + 0.02 * kout + 0.035 * clamp01((t - t0) / Math.max(1, t1 - t0))})`;
      if (k <= 0) return;
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 1920, 1080);
      purpleBg(g, t, { glowX: 960, glowY: 470 }); draw(g, t); vignette(g, 0.5);
    },
  };
}

// ---------------------------------------------------------------- text
// words: [{ text, at, color? }] build one by one (fade + rise), glowing
export function words(g, list, x, y, t, { size = 54, weight = 700, align = 'center', gap = 0.32, spacing = 0.02 } = {}) {
  g.save(); g.font = `${weight} ${size}px ${F}`; g.letterSpacing = `${size * spacing}px`; g.textBaseline = 'middle';
  const ws = list.map(w => g.measureText(w.text).width), sp = size * gap, tot = ws.reduce((a, b) => a + b, 0) + sp * (list.length - 1);
  let cx = align === 'center' ? x - tot / 2 : align === 'right' ? x - tot : x;
  list.forEach((w, i) => {
    const k = seg(t, w.at, w.at + 0.35);
    if (k > 0) { const e = ease.out(k), col = w.color || XC.cream;
      g.save(); g.globalAlpha = e; g.translate(cx + ws[i] / 2, y + (1 - e) * 16); g.textAlign = 'center';
      g.shadowColor = col; g.shadowBlur = 20; g.fillStyle = col; g.fillText(w.text, 0, 0); g.shadowBlur = 0; g.fillText(w.text, 0, 0); g.restore(); }
    cx += ws[i] + sp;
  });
  g.restore(); return tot;
}
export const line = (g, text, x, y, t, at, opts = {}) => words(g, text.split(' ').map((w, i) => ({ text: w, at: at + i * (opts.step ?? 0.07), color: opts.color })), x, y, t, opts);
export function title(g, text, t, at, { y = 150, color = XC.gold, size = 92 } = {}) {
  words(g, text.split(' ').map((w, i) => ({ text: w, at: at + i * 0.12, color })), 960, y, t, { size, weight: 700, spacing: 0.08 });
  const k = ease.out(seg(t, at + 0.2, at + 0.7)); if (k <= 0) return;
  g.save(); g.globalAlpha = 0.55 * k; g.strokeStyle = color; g.lineWidth = 3; g.lineCap = 'round';
  g.beginPath(); g.moveTo(960 - 180 * k, y + size * 0.72); g.lineTo(960 + 180 * k, y + size * 0.72); g.stroke(); g.restore();
}
// capsule pill (dark translucent, thin light border, glowing coloured text)
export function chip(g, text, x, y, t, at, { size = 36, color = XC.cream, align = 'center' } = {}) {
  const k = ease.back(seg(t, at, at + 0.4)); if (k <= 0) return 0;
  g.save(); g.font = `700 ${size}px ${F}`; g.letterSpacing = `${size * 0.08}px`;
  const w = g.measureText(text).width + size * 1.3, h = size * 1.7, cx = align === 'left' ? x + w / 2 : x;
  g.translate(cx, y); g.scale(k, k); g.globalAlpha = Math.min(1, k);
  g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, h / 2); g.fillStyle = 'rgba(28,18,44,0.82)'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = 'rgba(246,230,200,0.4)'; g.stroke();
  g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = color; g.shadowBlur = 16; g.fillText(text, 0, 2); g.shadowBlur = 0; g.fillText(text, 0, 2);
  g.restore(); return w;
}
export function check(g, x, y, t, at, color = XC.mint) {
  const k = seg(t, at, at + 0.3); if (k <= 0) return;
  g.save(); g.strokeStyle = color; g.lineWidth = 9; g.lineCap = 'round'; g.lineJoin = 'round'; g.shadowColor = color; g.shadowBlur = 14;
  const p = [[x - 18, y], [x - 4, y + 14], [x + 22, y - 16]], L1 = 1, kk = k * 2;
  g.beginPath(); g.moveTo(...p[0]); g.lineTo(lerp(p[0][0], p[1][0], Math.min(1, kk)), lerp(p[0][1], p[1][1], Math.min(1, kk)));
  if (kk > L1) g.lineTo(lerp(p[1][0], p[2][0], kk - 1), lerp(p[1][1], p[2][1], kk - 1)); g.stroke(); g.restore();
}
export function arrow(g, x0, y0, x1, y1, t, at, color = 'rgba(246,230,200,0.7)') {
  const k = ease.out(seg(t, at, at + 0.4)); if (k <= 0) return;
  const x = lerp(x0, x1, k), y = lerp(y0, y1, k), a = Math.atan2(y1 - y0, x1 - x0);
  g.save(); g.strokeStyle = color; g.fillStyle = color; g.lineWidth = 4; g.setLineDash([3, 12]); g.lineCap = 'round';
  g.beginPath(); g.moveTo(x0, y0); g.lineTo(x, y); g.stroke(); g.setLineDash([]);
  g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(8, 0); g.lineTo(-12, -11); g.lineTo(-12, 11); g.closePath(); g.fill(); g.restore();
}
export const glowDot = (g, x, y, r, color, a = 1) => softLight(g, x, y, r, color, a);
export { dotsRow, seg, ease, clamp01, lerp };

// ---------------------------------------------------------------- flat character heads (match the 3D cast)
// kind: 'mc' (orange beanie) | 'jackie' (blue cap + blonde hair) | 'tanner' (dark hair, red) ; mood: 'flat'|'smile'|'shock'
export function head(g, x, y, r, kind, t, at, { mood = 'flat', bob = 0 } = {}) {
  const k = ease.back(seg(t, at, at + 0.45)); if (k <= 0) return;
  g.save(); g.translate(x, y + Math.sin(t * 2.2 + x) * bob); g.scale(k, k); g.lineWidth = r * 0.06; g.strokeStyle = '#1b2142';
  softLight(g, 0, 0, r * 2.1, kind === 'mc' ? 'rgba(255,162,76,0.35)' : kind === 'jackie' ? 'rgba(127,178,255,0.35)' : 'rgba(242,117,106,0.35)', 1);
  if (kind === 'jackie') { g.fillStyle = '#f7c948'; g.beginPath(); g.ellipse(0, r * 0.35, r * 1.12, r * 1.25, 0, 0, 7); g.fill(); g.stroke(); }
  g.fillStyle = '#fbf7f0'; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.stroke();
  if (kind === 'mc') { g.fillStyle = '#ff9a2e'; g.beginPath(); g.arc(0, -r * 0.08, r * 1.02, Math.PI * 1.02, Math.PI * 1.98); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.roundRect(-r * 1.05, -r * 0.32, r * 2.1, r * 0.34, r * 0.12); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(27,33,66,0.35)'; g.lineWidth = r * 0.03; for (let i = -4; i <= 4; i++) { g.beginPath(); g.moveTo(i * r * 0.22, -r * 0.35); g.lineTo(i * r * 0.18, -r * 0.95 + Math.abs(i) * r * 0.06); g.stroke(); } g.strokeStyle = '#1b2142'; g.lineWidth = r * 0.06; }
  if (kind === 'jackie') { g.fillStyle = '#f7c948'; g.beginPath(); g.moveTo(-r, -r * 0.15); g.quadraticCurveTo(-r * 0.2, -r * 0.05, 0, -r * 0.5); g.quadraticCurveTo(r * 0.3, -r * 0.05, r, -r * 0.15); g.lineTo(r, -r * 0.6); g.lineTo(-r, -r * 0.6); g.closePath(); g.fill();
    g.fillStyle = '#2f4fd0'; g.beginPath(); g.arc(0, -r * 0.3, r * 0.98, Math.PI * 1.05, Math.PI * 1.95); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.roundRect(-r * 1.25, -r * 0.42, r * 1.1, r * 0.2, r * 0.1); g.fill(); g.stroke(); }
  if (kind === 'tanner') { g.fillStyle = '#2a1f24'; g.beginPath(); g.arc(0, -r * 0.1, r * 1.02, Math.PI * 1.0, Math.PI * 2.0); g.closePath(); g.fill(); g.stroke(); }
  // face
  const ey = kind === 'jackie' ? r * 0.18 : r * 0.12, blink = (t * 0.7 + x * 0.001) % 3.3 < 0.12;
  g.fillStyle = kind === 'jackie' ? '#6b4bd0' : '#1b2142';
  for (const s of [-1, 1]) { g.beginPath(); if (blink) g.ellipse(s * r * 0.32, ey, r * 0.12, r * 0.025, 0, 0, 7); else g.ellipse(s * r * 0.32, ey, r * 0.09, mood === 'shock' ? r * 0.16 : r * 0.13, 0, 0, 7); g.fill(); }
  g.fillStyle = 'rgba(242,117,106,0.35)'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * r * 0.55, ey + r * 0.28, r * 0.15, r * 0.08, 0, 0, 7); g.fill(); }
  g.strokeStyle = '#1b2142'; g.lineWidth = r * 0.05; g.lineCap = 'round'; g.beginPath();
  if (mood === 'smile') g.arc(0, ey + r * 0.32, r * 0.18, 0.2, Math.PI - 0.2); else if (mood === 'shock') { g.ellipse(0, ey + r * 0.45, r * 0.09, r * 0.12, 0, 0, 7); } else { g.moveTo(-r * 0.12, ey + r * 0.45); g.lineTo(r * 0.12, ey + r * 0.45); }
  g.stroke(); g.restore();
}
// tiny stick figure (for move breakdowns). pose: { lean, crouch, armF, armB, fallen } all 0..1-ish
export function stick(g, x, y, s, color, { lean = 0, crouch = 0, armF = 0, armB = 0, fallen = 0, flip = 1 } = {}) {
  g.save(); g.translate(x, y); g.scale(s * flip, s); g.rotate(fallen * Math.PI / 2 * 0.95); g.strokeStyle = color; g.lineWidth = 9; g.lineCap = 'round'; g.lineJoin = 'round';
  g.shadowColor = color; g.shadowBlur = 12;
  const hipY = -70 + crouch * 28, shX = lean * 34, shY = -150 + crouch * 40 + lean * 14;
  g.beginPath(); g.moveTo(0, hipY); g.lineTo(-22 - crouch * 14, -crouch * 4); g.moveTo(0, hipY); g.lineTo(22 + crouch * 16, -crouch * 4); g.stroke();
  g.beginPath(); g.moveTo(0, hipY); g.lineTo(shX, shY); g.stroke();
  g.beginPath(); g.moveTo(shX, shY + 8); g.lineTo(shX + 46 * Math.cos(-0.4 - armF * 0.9), shY + 8 + 46 * Math.sin(-0.4 - armF * 0.9) + 50); g.stroke();
  g.beginPath(); g.moveTo(shX, shY + 8); g.lineTo(shX - 30 + armB * 60, shY + 52 - armB * 50); g.stroke();
  g.beginPath(); g.arc(shX + lean * 10, shY - 30, 24, 0, 7); g.stroke(); g.restore();
}
