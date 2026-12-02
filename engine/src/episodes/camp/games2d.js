// 2D explainer beats for the game rules (same look as rules2d): the two traditions, the scavenger hunt,
// the capture-the-flag plan as a tactics board, and how Mafia works. Each beat = one narration line.
import { PAL, purpleBg, softLight, seg, ease, lerp, clamp01 } from '../../explainer2d/core.js';
import { drawMC, INK } from '../../explainer2d/chars2d.js';
import { drawZoe } from '../../explainer2d/zoe2d.js';
import { glowText, pillBadge, kid, back, NF } from './rules2d.js';
import { CLUES, drawMap } from './kit.js';

const RED = '#e2493c', BLUE = '#3f7fd6', GOLD = PAL.gold;
const pop = (t, a, d = 0.35) => back(seg(t, a, a + d));

// ---------------------------------------------------------------- props
function trophy(ctx, x, y, s = 1, shine = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.lineJoin = 'round';
  softLight(ctx, 0, -120, 260, 'rgba(255,214,90,0.5)', 0.6 + 0.4 * shine); ctx.restore(); ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineWidth = 7; ctx.strokeStyle = INK;
  ctx.fillStyle = '#7a4a2a'; ctx.beginPath(); ctx.roundRect(-90, -40, 180, 40, 8); ctx.fill(); ctx.stroke();
  ctx.fillStyle = GOLD; ctx.beginPath(); ctx.roundRect(-26, -100, 52, 62, 8); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-110, -250); ctx.lineTo(110, -250); ctx.quadraticCurveTo(100, -110, 0, -100); ctx.quadraticCurveTo(-100, -110, -110, -250); ctx.fill(); ctx.stroke();
  for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(sd * 118, -200, 34, sd > 0 ? -1.6 : 1.6 - Math.PI, sd > 0 ? 1.6 : Math.PI * 1.5 - 0.0, sd < 0); ctx.lineWidth = 12; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 6; ctx.strokeStyle = GOLD; ctx.stroke(); }
  ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.ellipse(-50, -200, 12, 34, 0.2, 0, 7); ctx.fill();
  ctx.restore();
}
function cash(ctx, x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineWidth = 6; ctx.strokeStyle = INK;
  for (let i = 0; i < 5; i++) { ctx.save(); ctx.translate(i * 8 - 16, -i * 22); ctx.rotate((i % 2 ? 1 : -1) * 0.04); ctx.fillStyle = '#7fd08a'; ctx.beginPath(); ctx.roundRect(-150, -40, 300, 80, 10); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 26, 0, 7); ctx.fillStyle = '#5ab06a'; ctx.fill(); ctx.stroke(); ctx.fillStyle = INK; ctx.font = `900 34px ${NF}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('$', 0, 2); ctx.restore(); }
  ctx.restore();
}
function crown(ctx, x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(-120, 0); ctx.lineTo(-130, -110); ctx.lineTo(-65, -50); ctx.lineTo(0, -140); ctx.lineTo(65, -50); ctx.lineTo(130, -110); ctx.lineTo(120, 0); ctx.closePath(); ctx.fillStyle = GOLD; ctx.fill(); ctx.stroke();
  for (const [px, c] of [[-60, '#e2493c'], [0, '#3f7fd6'], [60, '#43a85a']]) { ctx.beginPath(); ctx.arc(px, -30, 14, 0, 7); ctx.fillStyle = c; ctx.fill(); ctx.stroke(); }
  ctx.restore();
}
function box(ctx, x, y, s = 1, glow = 0) {   // the Confession Box (y = bottom)
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineWidth = 7; ctx.strokeStyle = INK;
  if (glow) { ctx.restore(); softLight(ctx, x, y - 150 * s, 320 * s, 'rgba(255,220,150,0.5)', glow); ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineWidth = 7; ctx.strokeStyle = INK; }
  ctx.fillStyle = '#a8703c'; ctx.beginPath(); ctx.roundRect(-170, -260, 340, 260, 14); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#8a5a2c'; ctx.beginPath(); ctx.roundRect(-190, -290, 380, 46, 12); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#1b1426'; ctx.beginPath(); ctx.roundRect(-80, -276, 160, 18, 8); ctx.fill();
  ctx.fillStyle = '#f6e6c8'; ctx.font = `900 40px ${NF}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('CONFESSIONS', 0, -150);
  ctx.restore();
}
function card(ctx, x, y, s = 1, rot = 0, { text = '', folds = 0, col = '#fffaf0' } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.lineWidth = 5; ctx.strokeStyle = INK;
  const w = folds ? 70 : 120, h = folds ? 50 : 160;
  ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 8); ctx.fill(); ctx.stroke();
  if (text) { ctx.fillStyle = INK; ctx.font = `900 ${folds ? 26 : 56}px ${NF}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 2); }
  else if (!folds) { ctx.lineWidth = 4; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-40, -40 + i * 26); ctx.lineTo(i === 3 ? 10 : 40, -40 + i * 26); ctx.stroke(); } }
  ctx.restore();
}
function fire(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  softLight(ctx, 0, -60, 300, 'rgba(255,150,60,0.55)', 0.8 + 0.2 * Math.sin(t * 9)); ctx.restore(); ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.lineWidth = 6; ctx.strokeStyle = INK;
  for (const r of [-0.4, 0.4]) { ctx.save(); ctx.rotate(r); ctx.fillStyle = '#7a4a2a'; ctx.beginPath(); ctx.roundRect(-110, -16, 220, 32, 14); ctx.fill(); ctx.stroke(); ctx.restore(); }
  const fl = (sc, col, ph) => { const h = 150 * sc * (1 + 0.08 * Math.sin(t * 11 + ph)); ctx.beginPath(); ctx.moveTo(-60 * sc, -10); ctx.quadraticCurveTo(-70 * sc, -h * 0.6, 0, -h); ctx.quadraticCurveTo(70 * sc, -h * 0.6, 60 * sc, -10); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.stroke(); };
  fl(1, '#f2753a', 0); fl(0.65, '#ffc04a', 1.3);
  ctx.restore();
}
function dot(ctx, x, y, col, label = '', r = 30, k = 1) {   // tactics-board player token
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.stroke();
  if (label) { ctx.font = `900 26px ${NF}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(20,12,36,0.9)'; ctx.strokeText(label, 0, -r - 22); ctx.fillStyle = '#fff'; ctx.fillText(label, 0, -r - 22); }
  ctx.restore();
}
function arrow(ctx, pts, k, col, { dash = false, w = 9 } = {}) {   // polyline drawn on over k (0..1) with a head
  if (k <= 0) return; let tot = 0; const seglen = []; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seglen.push(d); tot += d; }
  let rem = tot * clamp01(k); ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; if (dash) ctx.setLineDash([22, 16]);
  ctx.beginPath(); ctx.moveTo(...pts[0]); let end = pts[0], dir = [1, 0];
  for (let i = 1; i < pts.length && rem > 0; i++) { const d = seglen[i - 1], f = Math.min(1, rem / d); end = [lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)]; dir = [pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]]; ctx.lineTo(...end); rem -= d; }
  ctx.stroke(); ctx.setLineDash([]); const a = Math.atan2(dir[1], dir[0]); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(end[0] + Math.cos(a) * 26, end[1] + Math.sin(a) * 26); ctx.lineTo(end[0] + Math.cos(a + 2.5) * 22, end[1] + Math.sin(a + 2.5) * 22); ctx.lineTo(end[0] + Math.cos(a - 2.5) * 22, end[1] + Math.sin(a - 2.5) * 22); ctx.fill();
  ctx.restore(); return end;
}
const along = (pts, k) => { let tot = 0; const L = []; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(d); tot += d; } let rem = tot * clamp01(k); for (let i = 1; i < pts.length; i++) { if (rem <= L[i - 1]) { const f = rem / L[i - 1]; return [lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)]; } rem -= L[i - 1]; } return pts[pts.length - 1]; };

// tactics board for capture the flag: your side (blue) left, Mason's side (red) right
const FIELD = { x0: 250, x1: 1670, y0: 300, y1: 860 };
const TREE = [1500, 470], RANGE = [1380, 700];
function field(ctx, t, { tree = true } = {}) {
  const { x0, x1, y0, y1 } = FIELD;
  ctx.save(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.fillStyle = '#5aa15a'; ctx.beginPath(); ctx.roundRect(x0, y0, x1 - x0, y1 - y0, 24); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(63,127,214,0.22)'; ctx.fillRect(x0 + 4, y0 + 4, (x1 - x0) / 2 - 4, y1 - y0 - 8); ctx.fillStyle = 'rgba(226,73,60,0.22)'; ctx.fillRect((x0 + x1) / 2, y0 + 4, (x1 - x0) / 2 - 4, y1 - y0 - 8);
  ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 6; ctx.setLineDash([18, 14]); ctx.beginPath(); ctx.moveTo((x0 + x1) / 2, y0 + 10); ctx.lineTo((x0 + x1) / 2, y1 - 10); ctx.stroke(); ctx.setLineDash([]);
  ctx.font = `900 30px ${NF}`; ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.fillText('YOUR SIDE', (x0 * 3 + x1) / 4, y1 - 24); ctx.fillText("MASON'S SIDE", (x0 + x1 * 3) / 4, y1 - 24);
  // archery range (targets) + hollow tree with the flag
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(RANGE[0] + i * 70 - 70, RANGE[1], 22, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); ctx.beginPath(); ctx.arc(RANGE[0] + i * 70 - 70, RANGE[1], 10, 0, 7); ctx.fillStyle = RED; ctx.fill(); }
  if (tree) { ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.fillStyle = '#3d7a3a'; ctx.beginPath(); ctx.arc(TREE[0], TREE[1], 62, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#5a3a20'; ctx.beginPath(); ctx.arc(TREE[0], TREE[1], 22, 0, 7); ctx.fill(); ctx.stroke();
    ctx.font = `56px ${NF}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('🚩', TREE[0] + 6, TREE[1] - 8); }
  ctx.restore();
}

// ---------------------------------------------------------------- beats
export function gameBeats(ctx, H) {
  const L = H.timing.lines.reduce((m, l) => (m[l.id] = l, m), {});
  const E = id => L[id].end, W = (id, w) => H.word(id, w);
  const trad = (n, title, t, t0) => { pillBadge(ctx, `TRADITION ${n}`, 960, 110, seg(t, t0, t0 + 0.35)); glowText(ctx, title, 960, 200, 70, PAL.cream, seg(t, t0 + 0.12, t0 + 0.5)); };
  const B = {};
  // ---- tradition 1: the Senior Cup
  B.M013 = (t, t0) => { purpleBg(ctx, t, { glowX: 960, glowY: 520 }); trad(1, 'THE SENIOR CUP', t, t0); const k = pop(t, t0 + 0.2, 0.5); if (k > 0) trophy(ctx, 960, 860, 1.25 * k, 0.5 + 0.5 * Math.sin(t * 3)); };
  B.M014 = (t, t0) => { purpleBg(ctx, t, { glowX: 960, glowY: 520 }); glowText(ctx, '3 GAMES · ALL WEEK', 960, 170, 70, GOLD, seg(t, t0, t0 + 0.4));
    [['🗺️', 'SCAVENGER HUNT', 'MONDAY'], ['🚩', 'CAPTURE THE FLAG', 'WEDNESDAY'], ['🎭', 'MAFIA', 'THURSDAY']].forEach(([ic, nm, day], i) => {
      const k = pop(t, t0 + 0.25 + i * 0.3); if (k <= 0) return; const x = 480 + i * 480;
      ctx.save(); ctx.translate(x, 560); ctx.scale(k, k); ctx.lineWidth = 6; ctx.strokeStyle = GOLD; ctx.fillStyle = 'rgba(28,18,44,0.88)'; ctx.beginPath(); ctx.roundRect(-200, -200, 400, 400, 30); ctx.fill(); ctx.stroke();
      ctx.font = `150px ${NF}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(ic, 0, -50);
      ctx.font = `900 38px ${NF}`; ctx.fillStyle = '#fff'; ctx.fillText(nm, 0, 90); ctx.font = `900 28px ${NF}`; ctx.fillStyle = GOLD; ctx.fillText(`GAME ${i + 1} · ${day}`, 0, 145); ctx.restore(); }); };
  B.M015 = (t, t0) => { purpleBg(ctx, t, { glowX: 960, glowY: 560 }); const k = pop(t, t0 + 0.1, 0.5); if (k > 0) cash(ctx, 960, 760, 1.1 * k);
    const v = Math.round(800 * ease.out(seg(t, t0 + 0.2, E('M015') - 0.3))); glowText(ctx, `$${v}`, 960, 330, 170, '#7fe0a0', seg(t, t0, t0 + 0.3)); pillBadge(ctx, 'FROM THE SENIOR FUND', 960, 470, seg(t, t0 + 0.6, t0 + 0.9), { size: 32, color: PAL.cream }); };
  B.M016 = (t, t0) => { purpleBg(ctx, t, { glowX: 960, glowY: 500 }); glowText(ctx, 'CAMP QUEEN', 960, 170, 90, GOLD, seg(t, t0, t0 + 0.4));
    const dk = ease.inOut(seg(t, t0 + 0.4, E('M016') - 0.2)); crown(ctx, lerp(560, 1360, dk), lerp(560, 330, dk) - Math.sin(dk * Math.PI) * 120, 0.9);
    trophy(ctx, 560, 860, 0.7); glowText(ctx, 'WINNER', 560, 920, 40, PAL.cream, 1);
    ctx.save(); ctx.globalAlpha = 0.95; kid(ctx, 1360, 900, 0.9, '#c96a9a', t); ctx.restore(); glowText(ctx, '?', 1360, 470, 120, PAL.cream, seg(t, t0 + 0.2, t0 + 0.5));
    pillBadge(ctx, 'LAST NIGHT · AT THE BONFIRE', 960, 270, seg(t, t0 + 0.8, t0 + 1.1), { size: 28, color: PAL.cream }); };
  // ---- tradition 2: the Confession Box
  B.M020 = (t, t0) => { purpleBg(ctx, t, { glowX: 960, glowY: 520 }); trad(2, 'THE CONFESSION BOX', t, t0); const k = pop(t, t0 + 0.2, 0.5); if (k > 0) box(ctx, 960, 880, 1.15 * k, 0.6); };
  B.M021 = (t, t0) => { purpleBg(ctx, t, { glowX: 960, glowY: 520 }); box(ctx, 960, 900, 0.95, 0.4); glowText(ctx, 'ONE CARD EACH · ANONYMOUS', 960, 160, 60, PAL.cream, seg(t, t0, t0 + 0.4));
    const src = [[300, 520], [520, 380], [1400, 380], [1620, 520]]; let n = 0;
    src.forEach(([sx, sy], i) => { kid(ctx, sx, sy + 380, 0.55, ['#6c7389', '#7a6c89', '#6c8979', '#89806c'][i], t, i);
      const a = t0 + 0.3 + i * 0.35, k = seg(t, a, a + 0.6); if (k <= 0) { card(ctx, sx, sy + 120, 0.5, 0, { text: '?' }); return; }
      if (k >= 1) { n++; return; } const p = [lerp(sx, 960, ease.inOut(k)), lerp(sy + 120, 640, ease.inOut(k)) - Math.sin(k * Math.PI) * 160]; card(ctx, p[0], p[1], 0.5 * (1 - 0.5 * k), k * 6, { text: '?' }); });
    pillBadge(ctx, `CARDS IN: ${n + 0}`, 960, 330, seg(t, t0 + 0.3, t0 + 0.6), { size: 30, color: GOLD }); };
  B.M022 = (t, t0) => { purpleBg(ctx, t, { glowX: 960, glowY: 560 }); glowText(ctx, 'LAST NIGHT: READ ALOUD', 960, 160, 64, GOLD, seg(t, t0, t0 + 0.4));
    fire(ctx, 960, 900, 1.1, t); const k = pop(t, t0 + 0.4, 0.5); if (k > 0) card(ctx, 960, 470, 1.4 * k, -0.05);
    for (let i = 0; i < 5; i++) kid(ctx, 260 + i * 350 + (i > 1 ? 0 : 0), 1060, 0.55, '#5a5f73', t, i); };
  B.M023 = (t, t0) => { purpleBg(ctx, t, { glowX: 960, glowY: 520 });
    ctx.save(); ctx.translate(960, 560); ctx.scale(pop(t, t0, 0.3), pop(t, t0, 0.3)); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.fillStyle = '#fffaf0'; ctx.beginPath(); ctx.roundRect(-330, -230, 660, 460, 20); ctx.fill(); ctx.stroke();
    ctx.font = `900 54px ${NF}`; ctx.fillStyle = INK; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText('NAME:', -270, -130); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-90, -110); ctx.lineTo(270, -110); ctx.stroke();
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-270, 0 + i * 60); ctx.lineTo(i === 2 ? 60 : 270, 0 + i * 60); ctx.stroke(); }
    const x = seg(t, t0 + 0.3, t0 + 0.6); if (x > 0) { ctx.strokeStyle = RED; ctx.lineWidth = 18; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-100, -170); ctx.lineTo(-100 + 360 * x, -50); ctx.stroke(); ctx.beginPath(); ctx.moveTo(260, -170); ctx.lineTo(260 - 360 * x, -50); ctx.stroke(); }
    ctx.restore(); pillBadge(ctx, 'NO NAMES', 960, 190, seg(t, t0 + 0.2, t0 + 0.5), { size: 48, color: RED }); };
  B.M024 = (t, t0) => { purpleBg(ctx, t, { glowX: 960, glowY: 520 }); glowText(ctx, '...BUT EVERYONE FIGURES IT OUT', 960, 160, 60, PAL.cream, seg(t, t0, t0 + 0.4));
    const xs = [360, 660, 960, 1260, 1560]; xs.forEach((x, i) => kid(ctx, x, 920, 0.8, i === 2 ? '#c9a24a' : '#5a5f73', t, i));
    const k = seg(t, t0 + 0.5, t0 + 0.9); if (k > 0) { softLight(ctx, 960, 650, 260, 'rgba(255,230,150,0.6)', k); [360, 660, 1260, 1560].forEach((x, i) => arrow(ctx, [[x, 420], [lerp(x, 960, 0.75), 400]], seg(t, t0 + 0.6 + i * 0.12, t0 + 0.9 + i * 0.12), '#ffd23f', { w: 7 })); }
    pillBadge(ctx, '👀  IT WAS HIM', 960, 330, seg(t, t0 + 1.1, t0 + 1.4), { size: 34, color: GOLD }); };
  // ---- game one: the scavenger hunt
  B.M089 = (t, t0) => { purpleBg(ctx, t, { glowX: 960, glowY: 520 }); glowText(ctx, '20 CLUES · ALL OVER CAMP', 960, 140, 62, GOLD, seg(t, t0, t0 + 0.4));
    const n = Math.round(20 * seg(t, t0 + 0.2, E('M089') - 0.1)), W2 = 1060, H2 = 700;
    ctx.save(); ctx.translate(960 - W2 / 2, 220); const k = pop(t, t0, 0.35); ctx.translate(W2 / 2, H2 / 2); ctx.scale(k, k); ctx.translate(-W2 / 2, -H2 / 2);
    drawMap(ctx, W2, H2, 0, { found: 0 }); ctx.restore();
    // cover the clues not yet "placed"
    ctx.save(); ctx.translate(960 - W2 / 2, 220); CLUES.forEach(([x, y], i) => { if (i < n) { ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(x * W2, y * H2, 14 + 6 * Math.max(0, 1 - (t - (t0 + 0.2 + i * 0.07)) * 4), 0, 7); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); } else { ctx.fillStyle = '#f4e8c8'; ctx.beginPath(); ctx.arc(x * W2, y * H2, 15, 0, 7); ctx.fill(); } }); ctx.restore();
    pillBadge(ctx, `${n} / 20`, 1600, 300, seg(t, t0 + 0.2, t0 + 0.5), { size: 44, color: GOLD }); };
  // ---- game two: the capture-the-flag plan (tactics board)
  const guardsAt = [[TREE[0] - 110, TREE[1] + 40], [TREE[0] + 20, TREE[1] + 120]], MASON = [TREE[0] - 70, TREE[1] - 60];
  B.M130 = (t, t0) => { purpleBg(ctx, t, { glowX: 960, glowY: 560 }); glowText(ctx, "ZOE'S INTEL", 960, 140, 64, '#a9c8ff', seg(t, t0, t0 + 0.4)); field(ctx, t);
    pillBadge(ctx, 'FLAG: HOLLOW TREE', TREE[0] - 30, TREE[1] - 120, seg(t, W('M130', 'hollow') - 0.1, W('M130', 'hollow') + 0.2), { size: 26, color: PAL.cream });
    guardsAt.forEach((g, i) => dot(ctx, g[0], g[1], RED, 'GUARD', 28, pop(t, W('M130', 'two') + i * 0.15)));
    drawZoe(ctx, { x: 420, y: 760, s: 0.55, ghost: 1, t, pose: { float: 1, armR: [-2.2, -0.3] }, face: { eyes: 'happy', mouth: 'grin' } }); };
  B.M131 = (t, t0) => { purpleBg(ctx, t, { glowX: 960, glowY: 560 }); glowText(ctx, '...AND MASON HIMSELF', 960, 140, 64, '#ff8a80', seg(t, t0, t0 + 0.4)); field(ctx, t);
    guardsAt.forEach(g => dot(ctx, g[0], g[1], RED, 'GUARD', 28)); const k = pop(t, t0 + 0.3, 0.45); dot(ctx, MASON[0], MASON[1], '#b8202a', 'MASON', 36, k);
    if (t > W('M131', 'glory')) pillBadge(ctx, '"I WANT THE GLORY"', MASON[0] - 260, MASON[1] - 90, seg(t, W('M131', 'glory'), W('M131', 'glory') + 0.3), { size: 26, color: GOLD }); };
  B.M133 = (t, t0) => { purpleBg(ctx, t, { glowX: 960, glowY: 520 }); glowText(ctx, 'MASON ALWAYS CHASES', 960, 150, 66, '#ff8a80', seg(t, t0, t0 + 0.4));
    // a little loop: someone runs away -> Mason chases, every time
    const ph = ((t - t0) * 0.45 + 0.2) % 1, path = [[460, 740], [960, 560], [1460, 740], [960, 920], [460, 740]];
    const run = along(path, ph), ch = along(path, (ph + 0.86) % 1);
    ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 6; ctx.setLineDash([14, 14]); ctx.beginPath(); path.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.stroke(); ctx.restore();
    dot(ctx, run[0], run[1], BLUE, 'RUNS AWAY', 30); dot(ctx, ch[0], ch[1], '#b8202a', 'MASON', 36);
    pillBadge(ctx, 'CHASE RATE: 100%', 960, 330, seg(t, t0 + 0.6, t0 + 0.9), { size: 40, color: GOLD }); pillBadge(ctx, 'SINCE 4TH GRADE', 960, 440, seg(t, t0 + 0.9, t0 + 1.2), { size: 26, color: PAL.cream }); };
  B.M134 = (t, t0) => { purpleBg(ctx, t, { glowX: 960, glowY: 560 }); glowText(ctx, 'THE PLAN', 960, 140, 70, GOLD, seg(t, t0, t0 + 0.4)); field(ctx, t);
    guardsAt.forEach(g => dot(ctx, g[0], g[1], RED, '', 26)); dot(ctx, MASON[0], MASON[1], '#b8202a', 'MASON', 34);
    const k = pop(t, t0 + 0.3, 0.45); dot(ctx, 560, 380, BLUE, 'THEO', 32, k); dot(ctx, 560, 720, '#f28a2e', 'YOU', 32, 1); dot(ctx, 470, 560, BLUE, '', 24); dot(ctx, 470, 470, BLUE, '', 24);
    pillBadge(ctx, 'THEO = BAIT', 560, 270, seg(t, t0 + 0.6, t0 + 0.9), { size: 34, color: '#ff8a80' }); };
  B.M135 = (t, t0) => { purpleBg(ctx, t, { glowX: 960, glowY: 560 }); glowText(ctx, 'THE PLAN', 960, 140, 70, GOLD, 1); field(ctx, t);
    const t1 = E('M135'), u = seg(t, t0 + 0.1, t1);
    const theoPath = [[560, 380], [1100, 360], [1560, 340], [1200, 330], [800, 350]], youPath = [[560, 720], [1100, 820], [1600, 800], [1610, 560], [TREE[0] + 40, TREE[1] + 40]];
    arrow(ctx, theoPath, seg(u, 0, 0.6), '#7fb5ff', { w: 8 }); const th = along(theoPath, seg(u, 0, 0.75)); dot(ctx, th[0], th[1], BLUE, 'THEO', 32);
    if (u > 0.2) glowText(ctx, 'AAAAAA!', th[0], th[1] - 90, 40, '#ffd23f', seg(u, 0.2, 0.3));
    const ck = seg(u, 0.25, 0.9); [MASON, ...guardsAt].forEach((g, i) => { const tgt = along(theoPath, Math.max(0, seg(u, 0, 0.75) - 0.12 - i * 0.05)); const p = [lerp(g[0], tgt[0], ease.inOut(ck)), lerp(g[1], tgt[1], ease.inOut(ck))]; if (ck > 0.05) arrow(ctx, [g, p], 1, 'rgba(255,120,110,0.75)', { dash: true, w: 6 }); dot(ctx, p[0], p[1], i ? RED : '#b8202a', i ? '' : 'MASON', i ? 26 : 34); });
    arrow(ctx, youPath, seg(u, 0.35, 1), '#ffb36a', { dash: true, w: 8 }); const yo = along(youPath, seg(u, 0.35, 1)); dot(ctx, yo[0], yo[1], '#f28a2e', 'YOU', 32);
    if (u > 0.97) pillBadge(ctx, '✓ FLAG', TREE[0], TREE[1] - 130, seg(t, t1 - 0.15, t1 + 0.1), { size: 34, color: '#7fe0a0' }); };
  // ---- game three: Mafia
  const RING = 12, ringPos = (i, rx = 560, ry = 250, cx = 960, cy = 640) => [cx + Math.cos(i / RING * Math.PI * 2 - Math.PI / 2) * rx, cy + Math.sin(i / RING * Math.PI * 2 - Math.PI / 2) * ry];
  const MAF = [2, 6, 9];
  const roleCard = (x, y, k, face, mafia) => { ctx.save(); ctx.translate(x, y); const sx = Math.abs(Math.cos(face * Math.PI)); ctx.scale(Math.max(0.05, sx) * k, k); ctx.lineWidth = 5; ctx.strokeStyle = INK;
    const showFace = face > 0.5; ctx.fillStyle = showFace ? (mafia ? '#8a1e2b' : '#2a3a6a') : '#e8d8b8'; ctx.beginPath(); ctx.roundRect(-50, -70, 100, 140, 12); ctx.fill(); ctx.stroke();
    ctx.font = `900 ${showFace ? 22 : 54}px ${NF}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = showFace ? '#fff' : INK; ctx.fillText(showFace ? (mafia ? 'MAFIA' : 'TOWN') : '?', 0, showFace ? 30 : 0);
    if (showFace) { ctx.font = `44px ${NF}`; ctx.fillText(mafia ? '🔪' : '🙂', 0, -18); } ctx.restore(); };
  B.M167 = (t, t0) => { purpleBg(ctx, t, { glowX: 960, glowY: 600 }); glowText(ctx, 'EVERYONE GETS A SECRET ROLE', 960, 150, 60, PAL.cream, seg(t, t0, t0 + 0.4)); fire(ctx, 960, 720, 0.7, t);
    for (let i = 0; i < RING; i++) { const [x, y] = ringPos(i); roleCard(x, y, pop(t, t0 + 0.15 + i * 0.06), 0, false); } };
  B.M168 = (t, t0) => { purpleBg(ctx, t, { glowX: 960, glowY: 600 }); glowText(ctx, 'A FEW ARE THE MAFIA', 960, 150, 66, '#ff8a80', seg(t, t0, t0 + 0.4)); fire(ctx, 960, 720, 0.7, t);
    for (let i = 0; i < RING; i++) { const [x, y] = ringPos(i), m = MAF.includes(i); roleCard(x, y, 1, m ? seg(t, t0 + 0.3 + MAF.indexOf(i) * 0.2, t0 + 0.6 + MAF.indexOf(i) * 0.2) : seg(t, t0 + 1.0, t0 + 1.3), m); }
    pillBadge(ctx, 'MAFIA × 3', 960, 290, seg(t, t0 + 0.9, t0 + 1.2), { size: 36, color: '#ff8a80' }); };
  B.M169 = (t, t0) => { purpleBg(ctx, t, { glowX: 960, glowY: 560 }); glowText(ctx, 'EVERYONE ELSE: FIND WHO’S LYING', 960, 150, 58, '#a9c8ff', seg(t, t0, t0 + 0.4));
    const xs = [380, 670, 960, 1250, 1540]; xs.forEach((x, i) => { kid(ctx, x, 940, 0.75, i === 3 ? '#8a3a4a' : '#4a5a8a', t, i); glowText(ctx, i === 3 ? '😇' : '?', x, 520, 64, PAL.cream, seg(t, t0 + 0.3 + i * 0.1, t0 + 0.6 + i * 0.1)); });
    const k = seg(t, t0 + 0.9, t0 + 1.3); if (k > 0) { ctx.save(); ctx.translate(lerp(700, 1250, ease.inOut(k)), 640); ctx.lineWidth = 12; ctx.strokeStyle = INK; ctx.beginPath(); ctx.arc(0, 0, 90, 0, 7); ctx.fillStyle = 'rgba(200,230,255,0.25)'; ctx.fill(); ctx.stroke(); ctx.lineWidth = 22; ctx.beginPath(); ctx.moveTo(64, 64); ctx.lineTo(150, 150); ctx.stroke(); ctx.restore(); }
    pillBadge(ctx, 'VOTE THEM OUT', 960, 300, seg(t, t0 + 1.3, t0 + 1.6), { size: 36, color: GOLD }); };
  B.M170 = (t, t0) => { purpleBg(ctx, t, { glowX: 960, glowY: 520 }); glowText(ctx, 'WIN MAFIA = WIN THE CUP', 960, 160, 70, GOLD, seg(t, t0, t0 + 0.4));
    ctx.save(); ctx.font = `140px ${NF}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.globalAlpha = pop(t, t0 + 0.2) > 0 ? 1 : 0; ctx.fillText('🎭', 560, 600); ctx.restore();
    arrow(ctx, [[720, 600], [1180, 600]], seg(t, t0 + 0.4, t0 + 0.8), GOLD, { w: 12 }); const k = pop(t, t0 + 0.7, 0.45); if (k > 0) trophy(ctx, 1380, 780, 0.9 * k, 1); };
  B.M179 = (t, t0) => { purpleBg(ctx, t, { glowX: 960, glowY: 560 }); ctx.fillStyle = 'rgba(6,4,20,0.55)'; ctx.fillRect(0, 0, 1920, 1080);
    glowText(ctx, 'NIGHT · EYES CLOSED', 960, 140, 62, '#a9c8ff', seg(t, t0, t0 + 0.4)); ctx.save(); ctx.font = `90px ${NF}`; ctx.textAlign = 'center'; ctx.fillText('🌙', 1700, 200); ctx.restore(); fire(ctx, 960, 740, 0.55, t);
    const names = ['MASON', 'TYLER', 'KAYLA'];
    for (let i = 0; i < RING; i++) { const [x, y] = ringPos(i, 600, 260, 960, 700), m = MAF.indexOf(i); ctx.save(); ctx.translate(x, y); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.fillStyle = m >= 0 ? '#8a1e2b' : '#4a5070'; ctx.beginPath(); ctx.arc(0, 0, 40, 0, 7); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; if (m >= 0) { ctx.fillStyle = '#fff'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * 13, -4, 5, 0, 7); ctx.fill(); } } else for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 13 - 7, -2); ctx.lineTo(s * 13 + 7, -2); ctx.stroke(); }
      ctx.restore(); if (m >= 0) glowText(ctx, names[m], x, y - 70, 30, '#ff8a80', seg(t, W('M179', names[m].toLowerCase()) - 0.05, W('M179', names[m].toLowerCase()) + 0.25)); }
    const vic = ringPos(4, 600, 260, 960, 700); if (t > W('M179', 'pick')) { MAF.forEach((i, j) => arrow(ctx, [ringPos(i, 600, 260, 960, 700), vic], seg(t, W('M179', 'pick') + j * 0.1, W('M179', 'pick') + 0.4 + j * 0.1), 'rgba(255,110,100,0.85)', { dash: true, w: 6 })); pillBadge(ctx, 'VICTIM', vic[0], vic[1] + 80, seg(t, W('M179', 'victims'), W('M179', 'victims') + 0.3), { size: 26, color: '#ff8a80' }); }
    drawZoe(ctx, { x: 190, y: 640, s: 0.55, ghost: 1, t, pose: { float: 1 }, face: { eyes: 'wide', mouth: 'o', look: [1, 0.4] } }); pillBadge(ctx, '👁 ZOE SEES EVERYTHING', 260, 300, seg(t, t0 + 0.4, t0 + 0.7), { size: 26, color: '#a9c8ff' }); };
  return B;
}
