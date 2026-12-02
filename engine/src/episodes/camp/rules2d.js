// "So, the rules." (M043-M054, except Theo M045 which stays 3D) as a 2D explainer segment,
// drawn on a full-screen canvas that sits above the 3D view and below tags/subtitles.
// Same 2D language as src/explainer2d (purple world, glowing labels, pill badges) + the 2D MC and a 2D ghost Zoe.
import { PAL, purpleBg, vignette, softLight, seg, ease, lerp, clamp01, srand, rnd } from '../../explainer2d/core.js';
import { drawMC, walkPose, INK } from '../../explainer2d/chars2d.js';
import { drawZoe } from '../../explainer2d/zoe2d.js';
import { gameBeats } from './games2d.js';

export const NF = "Nunito, 'Arial Rounded MT Bold', 'Arial Black', sans-serif";
export const back = x => ease.back(clamp01(x));

export function glowText(ctx, text, x, y, size, color, k = 1, { spacing = 0.06, align = 'center' } = {}) {
  if (k <= 0) return;
  const e = ease.out(clamp01(k));
  ctx.save(); ctx.globalAlpha *= e; ctx.font = `900 ${size}px ${NF}`; ctx.letterSpacing = `${size * spacing}px`; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.translate(x, y + (1 - e) * 20);
  ctx.lineJoin = 'round'; ctx.lineWidth = size * 0.16; ctx.strokeStyle = 'rgba(20,12,36,0.9)'; ctx.strokeText(text, 0, 0);
  ctx.shadowColor = color; ctx.shadowBlur = 24; ctx.fillStyle = color; ctx.fillText(text, 0, 0); ctx.shadowBlur = 0; ctx.fillText(text, 0, 0);
  ctx.restore();
}
export function pillBadge(ctx, text, x, y, k, { size = 38, color = PAL.gold, bg = 'rgba(28,18,44,0.86)' } = {}) {
  const s = back(k); if (s <= 0) return;
  ctx.save(); ctx.font = `900 ${size}px ${NF}`; ctx.letterSpacing = `${size * 0.1}px`;
  const w = ctx.measureText(text).width + size * 1.5, h = size * 1.7;
  ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= Math.min(1, s * 1.5);
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, h / 2); ctx.fillStyle = bg; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = color; ctx.stroke();
  ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.shadowColor = color; ctx.shadowBlur = 16; ctx.fillText(text, 0, 3); ctx.shadowBlur = 0; ctx.fillText(text, 0, 3);
  ctx.restore();
}
export const header = (ctx, n, text, t, t0, color = PAL.cream) => { pillBadge(ctx, `RULE ${n}`, 960, 110, seg(t, t0, t0 + 0.35)); glowText(ctx, text, 960, 200, 70, color, seg(t, t0 + 0.12, t0 + 0.5)); };

// ---------------------------------------------------------------- props
export function bulb(ctx, x, y, on, { cord = 160, s = 1 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, -cord); ctx.lineTo(0, -28); ctx.stroke();
  if (on > 0.05) { ctx.restore(); softLight(ctx, x, y + 10 * s, 340 * s, `rgba(255,214,120,${0.55 * on})`); ctx.save(); ctx.translate(x, y); ctx.scale(s, s); }
  ctx.beginPath(); ctx.roundRect(-16, -34, 32, 26, 4); ctx.fillStyle = '#5a5f73'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 16, 30, 0, 7); ctx.fillStyle = on > 0.05 ? `rgb(255,${Math.round(200 + 40 * on)},${Math.round(110 + 60 * on)})` : '#8a8fa6'; ctx.fill(); ctx.lineWidth = 5; ctx.stroke();
  ctx.strokeStyle = on > 0.05 ? '#c98a1a' : '#5d6276'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(-4, 14); ctx.lineTo(4, 8); ctx.lineTo(8, 22); ctx.stroke();
  ctx.restore();
}
function phone(ctx, x, y, staticK, t, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(0.12);
  ctx.beginPath(); ctx.roundRect(-70, -130, 140, 260, 22); ctx.fillStyle = '#1c1d26'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  ctx.save(); ctx.beginPath(); ctx.roundRect(-58, -112, 116, 222, 12); ctx.clip();
  ctx.fillStyle = '#8ec3ef'; ctx.fillRect(-58, -112, 116, 222);
  if (staticK > 0) { srand(1 + Math.floor(t * 24)); for (let i = 0; i < 260; i++) { const g = Math.floor(rnd() * 255); ctx.fillStyle = `rgba(${g},${g},${g},${staticK})`; ctx.fillRect(-58 + rnd() * 116, -112 + rnd() * 222, 4 + rnd() * 14, 3 + rnd() * 5); } }
  else { ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.roundRect(-44, -90, 70, 22, 10); ctx.fill(); ctx.fillStyle = '#4b7bf0'; ctx.beginPath(); ctx.roundRect(-20, -58, 64, 22, 10); ctx.fill(); }
  ctx.restore(); ctx.restore();
}
function can(ctx, x, y, s = 1) {   // y = bottom
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.roundRect(-32, -120, 64, 120, 8); ctx.fillStyle = '#e2493c'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.fillRect(-32, -78, 64, 16); ctx.strokeRect(-32, -78, 64, 16);
  ctx.beginPath(); ctx.ellipse(0, -120, 32, 9, 0, 0, 7); ctx.fillStyle = '#c9ccd8'; ctx.fill(); ctx.stroke();
  ctx.restore();
}
function table(ctx, x, y, w = 360) {
  ctx.save(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.fillStyle = '#9a6a3c';
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.roundRect(x + s * (w / 2 - 40) - 12, y, 24, 170, 6); ctx.fill(); ctx.stroke(); }
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - 26, w, 34, 10); ctx.fillStyle = '#b07a46'; ctx.fill(); ctx.stroke(); ctx.restore();
}
function logWall(ctx, x, y0, y1, w = 130) {
  ctx.save(); ctx.lineWidth = 6; ctx.strokeStyle = INK;
  for (let y = y0; y < y1; y += 62) { ctx.beginPath(); ctx.roundRect(x - w / 2, y, w, 60, 26); ctx.fillStyle = (Math.round(y / 62) % 2) ? '#8a5a34' : '#9a6a3c'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(x - w / 2 + 14, y + 30, 9, 20, 0, 0, 7); ctx.fillStyle = '#c99a62'; ctx.fill(); ctx.lineWidth = 3; ctx.stroke(); ctx.lineWidth = 6; }
  ctx.restore();
}
export function kid(ctx, x, y, s, col, t, ph = 0) {   // grey "everyone else" silhouette
  ctx.save(); ctx.translate(x, y + Math.sin(t * 2 + ph) * 3); ctx.scale(s, s); ctx.lineWidth = 6; ctx.strokeStyle = INK;
  ctx.beginPath(); ctx.roundRect(-70, -300, 140, 190, 50); ctx.fillStyle = col; ctx.fill(); ctx.stroke();
  for (const sx of [-1, 1]) { ctx.beginPath(); ctx.roundRect(sx * 34 - 22, -120, 44, 120, 18); ctx.fill(); ctx.stroke(); }
  ctx.beginPath(); ctx.arc(0, -385, 82, 0, 7); ctx.fillStyle = '#e9e9ee'; ctx.fill(); ctx.stroke();
  ctx.fillStyle = INK; for (const sx of [-1, 1]) { ctx.beginPath(); ctx.arc(sx * 26, -380, 7, 0, 7); ctx.fill(); }
  ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-10, -340); ctx.lineTo(10, -340); ctx.stroke();
  ctx.restore();
}
export function eyeBadge(ctx, x, y, ok, k) {
  const s = back(k); if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const col = ok ? '#7fe0a0' : '#ff6a6a';
  ctx.beginPath(); ctx.arc(0, 0, 54, 0, 7); ctx.fillStyle = 'rgba(28,18,44,0.88)'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = col; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-34, 0); ctx.quadraticCurveTo(0, -30, 34, 0); ctx.quadraticCurveTo(0, 30, -34, 0); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 11, 0, 7); ctx.fillStyle = INK; ctx.fill();
  ctx.lineWidth = 9; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.beginPath();
  if (ok) { ctx.moveTo(20, 30); ctx.lineTo(32, 44); ctx.lineTo(56, 14); } else { ctx.moveTo(-40, -40); ctx.lineTo(40, 40); }
  ctx.stroke(); ctx.restore();
}
function monitor(ctx, x, y, t, spikeAt) {
  ctx.save(); ctx.translate(x, y); ctx.lineWidth = 7; ctx.strokeStyle = INK;
  ctx.fillStyle = '#c9ccd8'; ctx.beginPath(); ctx.roundRect(-18, 150, 36, 200, 8); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.roundRect(-110, 340, 220, 30, 12); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#e4e6ee'; ctx.beginPath(); ctx.roundRect(-270, -170, 540, 330, 30); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#0d1a1a'; ctx.beginPath(); ctx.roundRect(-240, -140, 480, 270, 16); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.roundRect(-240, -140, 480, 270, 16); ctx.clip();
  ctx.strokeStyle = 'rgba(80,255,170,0.12)'; ctx.lineWidth = 2; for (let gx = -240; gx < 240; gx += 40) { ctx.beginPath(); ctx.moveTo(gx, -140); ctx.lineTo(gx, 130); ctx.stroke(); }
  const head = ((t * 260) % 560) - 280;
  ctx.strokeStyle = '#5dffb0'; ctx.lineWidth = 6; ctx.shadowColor = '#5dffb0'; ctx.shadowBlur = 16; ctx.beginPath();
  for (let px = -240; px <= 240; px += 4) {
    const tt = t - (head - px) / 260; let v = 0; const ph = ((tt % 1.1) + 1.1) % 1.1;
    if (ph < 0.06) v = -ph / 0.06 * 18; else if (ph < 0.1) v = 70 * Math.sin((ph - 0.06) / 0.04 * Math.PI); else if (ph < 0.16) v = -20 * Math.sin((ph - 0.1) / 0.06 * Math.PI);
    if (spikeAt != null && Math.abs(tt - spikeAt) < 0.12) v -= 110 * Math.sin((tt - spikeAt + 0.12) / 0.24 * Math.PI);
    const a = px < head ? 1 : 0.15; if (px === -240) ctx.moveTo(px, -10 - v); else ctx.lineTo(px, -10 - v);
    if (a < 1 && px > head && px < head + 6) { ctx.stroke(); ctx.globalAlpha = 0.25; ctx.beginPath(); ctx.moveTo(px, -10 - v); }
  }
  ctx.stroke(); ctx.restore();
  ctx.font = `900 30px ${NF}`; ctx.fillStyle = '#5dffb0'; ctx.textAlign = 'right'; ctx.fillText('♥ 64', 220, -100);
  ctx.restore();
}
export function heart(ctx, x, y, r, col, a = 1) {
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(r / 30, r / 30); ctx.beginPath(); ctx.moveTo(0, 26); ctx.bezierCurveTo(-60, -12, -24, -54, 0, -22); ctx.bezierCurveTo(24, -54, 60, -12, 0, 26); ctx.fillStyle = col; ctx.shadowColor = col; ctx.shadowBlur = 20; ctx.fill(); ctx.restore();
}
export function bubble(ctx, x, y, w, h, tail, text, k, size = 44) {
  const s = back(k); if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 40); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(tail[0] - 24, h / 2 - 4); ctx.lineTo(tail[0] + tail[1], h / 2 + 60); ctx.lineTo(tail[0] + 24, h / 2 - 4); ctx.fill(); ctx.stroke();
  ctx.fillRect(tail[0] - 20, h / 2 - 10, 40, 10);
  ctx.font = `900 ${size}px ${NF}`; ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  text.split('\n').forEach((ln, i, a) => ctx.fillText(ln, 0, (i - (a.length - 1) / 2) * size * 1.15));
  ctx.restore();
}
function steam(ctx, x, y, t) {
  for (let i = 0; i < 6; i++) { const k = (t * 1.3 + i / 6) % 1; ctx.save(); ctx.globalAlpha = 0.8 * Math.sin(k * Math.PI); ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(x + (i % 2 ? 1 : -1) * (30 + k * 40), y - k * 160, 16 + k * 22, 0, 7); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(27,33,66,0.5)'; ctx.stroke(); ctx.restore(); }
}

// ---------------------------------------------------------------- scene
export function makeRules2D(H) {
  const T = id => H.T(id), L = H.timing.lines.reduce((m, l) => (m[l.id] = l, m), {}), env = H.timing.envelope;
  let cv = document.getElementById('rules2d');
  if (!cv) { cv = document.createElement('canvas'); cv.id = 'rules2d'; cv.width = 1920; cv.height = 1080; cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;display:none;'; document.getElementById('view').after(cv); }
  const ctx = cv.getContext('2d');
  // Zoe's mouth: open with the voice while inside one of her quote windows
  const talk = (id, t) => { const l = L[id]; if (!l || !l.quotes.some(([a, b]) => t >= a && t <= b)) return 0; return Math.min(1, (env[Math.floor(t * 24)] || 0) * 1.3); };
  const beats = [
    ['M043', title], ['M044', rule1], ['M046', rule2], ['M047', walls], ['M048', rule3], ['M049', pee], ['M050', flicker], ['M051', dont], ['M052', rule4], ['M053', feel], ['M054', beep],
  ];
  function title(t, t0) {
    purpleBg(ctx, t, { glowX: 960, glowY: 420 });
    const k = seg(t, t0, t0 + 0.5);
    glowText(ctx, 'THE GHOST RULES', 960, 230, 120, PAL.gold, k, { spacing: 0.08 });
    const a = back(seg(t, t0 + 0.1, t0 + 0.45)), b = back(seg(t, t0 + 0.25, t0 + 0.6));
    if (a > 0) drawMC(ctx, { x: 700, y: 900, s: 1.05 * a, pose: { armR: [-0.3, 0.6], armL: [0.12, -0.15] }, face: { eyes: 'half', mouth: 'smile' } });
    if (b > 0) drawZoe(ctx, { x: 1230, y: 900, s: 1.05 * b, ghost: 1, t, pose: { armR: [-2.6 + Math.sin(t * 10) * 0.25, -0.4], float: 1 }, face: { eyes: 'happy', mouth: 'grin', blush: 0.6 } });
  }
  function rule1(t, t0) {
    purpleBg(ctx, t, { glowX: 1000, glowY: 520 });
    header(ctx, 1, 'ONLY YOU CAN SEE HER', t, t0);
    const wave = Math.sin(t * 12) * 0.35;
    kid(ctx, 1290, 900, 0.95, '#6c7389', t, 0); kid(ctx, 1600, 920, 0.9, '#7a6c89', t, 1.3);
    drawZoe(ctx, { x: 1010, y: 900, s: 1, ghost: 1, t, pose: { armR: [-2.0 + wave, -0.5], float: 1 }, face: { eyes: 'open', mouth: 'grin', look: [1, 0], blush: 0.4 } });
    drawMC(ctx, { x: 470, y: 900, s: 1, pose: { armR: [-0.12, 0.15] }, face: { eyes: 'wide', mouth: 'o', look: [1, 0] } });
    eyeBadge(ctx, 470, 360, true, seg(t, t0 + 0.6, t0 + 0.95));
    eyeBadge(ctx, 1290, 380, false, seg(t, t0 + 0.9, t0 + 1.25)); eyeBadge(ctx, 1600, 400, false, seg(t, t0 + 1.1, t0 + 1.45));
  }
  function rule2(t, t0) {
    purpleBg(ctx, t, { glowX: 1000, glowY: 560 });
    header(ctx, 2, "SHE CAN'T TOUCH ANYTHING", t, t0);
    table(ctx, 1180, 760); can(ctx, 1150, 734);
    const swipe = Math.sin((t - t0) * 7);                      // arm swings through the can, again and again
    drawZoe(ctx, { x: 860, y: 900, s: 1, ghost: 1, t, pose: { armR: [-1.45 + swipe * 0.18, -0.15 - swipe * 0.1], lean: 0.05 }, face: { eyes: 'angry', brows: 'angry', mouth: 'pout', look: [1, 0.3], blush: 0.4 } });
    if (Math.abs(swipe) < 0.35) { ctx.save(); ctx.globalAlpha = 0.7; ctx.strokeStyle = '#cfe6ff'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(1150, 670, 50 + (t * 200) % 40, 0, 7); ctx.stroke(); ctx.restore(); }
    pillBadge(ctx, '✕  NOPE', 1180, 470, seg(t, t0 + 0.7, t0 + 1.0), { color: '#ff6a6a' });
  }
  function walls(t, t0) {
    purpleBg(ctx, t, { glowX: 960, glowY: 560 });
    glowText(ctx, 'BUT WALLS CAN’T STOP HER', 960, 160, 70, PAL.mint, seg(t, t0, t0 + 0.4));
    const t1 = L.M047.end, u = seg(t, t0 + 0.1, t1 - 0.2), x = lerp(430, 1480, u);
    logWall(ctx, 960, 300, 900);
    const wp = walkPose(t * 9, 1);
    drawZoe(ctx, { x, y: 900, s: 0.95, ghost: 1, t, pose: { ...wp, float: 0 }, face: { eyes: 'open', mouth: 'smile', look: [1, 0], blush: 0.4 } });
    if (Math.abs(x - 960) < 140) for (let i = 0; i < 3; i++) { ctx.save(); ctx.globalAlpha = 0.6 * (1 - i / 3); ctx.strokeStyle = '#cfe6ff'; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(960, 640, 40 + i * 30 + (t * 120) % 30, 120 + i * 40, 0, 0, 7); ctx.stroke(); ctx.restore(); }
    const pins = [['BOATHOUSE', 1560, 360], ['KITCHEN', 1660, 500], ["COUNSELORS' CABIN", 1520, 640]];
    pins.forEach(([s, px, py], i) => pillBadge(ctx, '📍 ' + s, px, py, seg(t, t0 + 0.9 + i * 0.25, t0 + 1.2 + i * 0.25), { size: 30, color: PAL.cream }));
  }
  function rule3(t, t0) {
    const on = t < H.word('M048', 'lights') ? 1 : ((Math.floor(t * 14) % 3) ? 1 : 0.1) * (0.6 + 0.4 * Math.sin(t * 31));
    purpleBg(ctx, t, { glowX: 1150, glowY: 400 });
    header(ctx, 3, 'EMBARRASSED = LIGHTS FLICKER', t, t0, '#ffb3c6');
    bulb(ctx, 1220, 420, on, { cord: 160 });
    phone(ctx, 1500, 660, t >= H.word('M048', 'screens') ? 0.9 : 0, t, 1);
    drawZoe(ctx, { x: 760, y: 900, s: 1, ghost: 1, t, pose: { armL: [2.7, 0.9], armR: [-2.7, -0.9], float: 1 }, face: { eyes: 'squeeze', brows: 'worried', mouth: 'wavy', blush: 1, pink: 0.7 } });
    if (on < 0.5) { ctx.fillStyle = 'rgba(8,4,18,0.35)'; ctx.fillRect(0, 0, 1920, 1080); }
  }
  function pee(t, t0) {
    purpleBg(ctx, t, { glowX: 960, glowY: 480 });
    const pk = seg(t, H.word('M049', 'ghosts'), L.M049.end);
    drawMC(ctx, { x: 620, y: 900, s: 1, pose: { armR: [-0.6, 1.2], head: -0.08 }, face: { eyes: 'ring', mouth: 'smile', brows: 'raised', look: [1, -0.3] } });
    bubble(ctx, 720, 290, 560, 170, [-140, -40], 'So... do ghosts\nhave to pee?', seg(t, H.word('M049', 'ask') - 0.1, H.word('M049', 'ask') + 0.25), 46);
    drawZoe(ctx, { x: 1320, y: 900, s: 1, ghost: 1, t, pose: { float: 1, armL: [0.3, -0.2], armR: [-0.3, 0.2] }, face: { eyes: pk > 0.3 ? 'wide' : 'open', brows: pk > 0.3 ? 'raised' : 'neutral', mouth: pk > 0.5 ? 'o' : 'flat', blush: 0.3 + pk * 0.9, pink: pk * 0.8, look: [-1, 0] } });
    glowText(ctx, '(very normally)', 1130, 300, 34, PAL.violet, seg(t, H.word('M049', 'very'), H.word('M049', 'very') + 0.3));
  }
  function flicker(t, t0) {
    const sh = 10 * Math.sin(t * 53), sv = 7 * Math.cos(t * 41);
    ctx.save(); ctx.translate(sh, sv);
    purpleBg(ctx, t, { glowX: 960, glowY: 420 });
    for (let i = 0; i < 5; i++) { const on = ((Math.floor(t * 17 + i * 3.3) % 3) ? 1 : 0) * (0.5 + 0.5 * Math.sin(t * 29 + i)); bulb(ctx, 300 + i * 330, 260, on, { cord: 260, s: 0.8 }); }
    drawMC(ctx, { x: 560, y: 920, s: 0.95, pose: { armR: [-0.12, 0.15] }, face: { eyes: 'wide', mouth: 'wavy', brows: 'worried', sweat: true, look: [1, 0] } });
    drawZoe(ctx, { x: 1300, y: 920, s: 1.05, ghost: 1, t, pose: { armL: [0.5, -0.5], armR: [-0.5, 0.5], float: 1 }, face: { eyes: 'squeeze', brows: 'angry', mouth: 'wavy', blush: 1.2, pink: 1 } });
    steam(ctx, 1300, 380, t);
    ctx.restore();
    if ((Math.floor(t * 12) % 4) === 0) { ctx.fillStyle = 'rgba(255,240,200,0.12)'; ctx.fillRect(0, 0, 1920, 1080); } else if ((Math.floor(t * 12) % 4) === 2) { ctx.fillStyle = 'rgba(8,4,18,0.4)'; ctx.fillRect(0, 0, 1920, 1080); }
  }
  function dont(t, t0) {
    purpleBg(ctx, t, { glowX: 960, glowY: 520 });
    const k = ease.out(seg(t, t0, t0 + 0.25));
    drawZoe(ctx, { x: 960, y: 1330 + (1 - k) * 60, s: 2.05, ghost: 1, t, pose: { armR: [-1.0, -1.6], float: 0.4 }, face: { eyes: 'angry', brows: 'angry', mouth: 'flat', blush: 1, pink: 0.6, talk: talk('M051', t) } });
    for (let i = 0; i < 3; i++) { ctx.save(); ctx.strokeStyle = '#ff6a6a'; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.translate(1290, 300); ctx.rotate(i * 2.1 + 0.4); ctx.beginPath(); ctx.moveTo(0, 18); ctx.lineTo(0, 40); ctx.stroke(); ctx.restore(); }
  }
  function rule4(t, t0) {
    purpleBg(ctx, t, { glowX: 960, glowY: 520 });
    header(ctx, 4, 'SAD = SHE FADES', t, t0, '#a9c8ff');
    const f = seg(t, t0 + 0.4, L.M052.end + 0.2);
    drawZoe(ctx, { x: 960, y: 910, s: 1.05, ghost: 1, alpha: 1 - 0.7 * f, t, pose: { armL: [0.1, -0.1], armR: [-0.1, 0.1], head: 0.12, float: 1 }, face: { eyes: 'half', brows: 'worried', mouth: 'frown', blush: 0.2, look: [0, 1] } });
    // opacity meter
    ctx.save(); ctx.translate(1420, 560); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(246,230,200,0.6)'; ctx.beginPath(); ctx.roundRect(-26, -200, 52, 400, 26); ctx.stroke();
    const h = 380 * (1 - 0.7 * f); ctx.fillStyle = '#a9c8ff'; ctx.shadowColor = '#a9c8ff'; ctx.shadowBlur = 18; ctx.beginPath(); ctx.roundRect(-18, 190 - h, 36, h, 18); ctx.fill(); ctx.restore();
  }
  function feel(t, t0) {
    purpleBg(ctx, t, { glowX: 960, glowY: 520 });
    drawZoe(ctx, { x: 960, y: 910, s: 1.15, ghost: 1, alpha: 0.4, t, pose: { armR: [-2.5, -2.2], armL: [0.1, -0.1], head: 0.1, float: 1 }, face: { eyes: 'closed', brows: 'worried', mouth: 'flat', blush: 0.2 } });
    const p = 0.5 + 0.5 * Math.sin(t * 6); heart(ctx, 945, 610, 26 + p * 6, '#ff9ab0', 0.35 + 0.3 * p);
    for (let i = 0; i < 14; i++) { const k = ((t - t0) * 0.5 + i / 14) % 1; ctx.save(); ctx.globalAlpha = 0.7 * Math.sin(k * Math.PI); ctx.fillStyle = '#d8ecff'; ctx.beginPath(); ctx.arc(960 + Math.sin(i * 2.3) * 180, 800 - k * 520, 5, 0, 7); ctx.fill(); ctx.restore(); }
  }
  function beep(t, t0) {
    purpleBg(ctx, t, { glowX: 1250, glowY: 480 });
    const bt = H.word('M054', 'beeped');
    glowText(ctx, 'MEANWHILE · HOSPITAL', 1270, 150, 44, PAL.cream, seg(t, t0, t0 + 0.4), { spacing: 0.12 });
    monitor(ctx, 1270, 470, t, bt);
    drawZoe(ctx, { x: 560, y: 910, s: 1, ghost: 1, alpha: 0.45, t, pose: { armR: [-0.15, 0.1], armL: [0.15, -0.1], float: 1 }, face: { eyes: 'half', brows: 'worried', mouth: 'flat', look: [1, 0], talk: talk('M054', t) } });
    pillBadge(ctx, 'BEEP', 1270, 300, seg(t, bt, bt + 0.25), { size: 54, color: '#5dffb0' });
  }
  { const GB = gameBeats(ctx, H); for (const id in GB) beats.push([id, GB[id]]); }
  return {
    canvas: cv,
    show(on) { cv.style.display = on ? 'block' : 'none'; },
    draw(id, t) {
      const b = beats.find(x => x[0] === id); if (!b) return;
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, 1920, 1080);
      b[1](t, T(id) + 0.06);
      vignette(ctx, 0.5);
    },
  };
}
