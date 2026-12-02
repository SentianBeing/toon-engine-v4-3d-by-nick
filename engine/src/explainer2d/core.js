// 2D explainer toolkit (canvas). Look: deep purple world, faint grid, soft vignette, drifting
// specks, glowing letter-spaced labels built word by word, pill badges, flat glowing icons.
// All drawing is in a 1920x1080 logical space; the stage scales to the output canvas.

export const PAL = {
  bg0: '#1c1430', bg1: '#3a2860', bg2: '#4b3576', grid: 'rgba(190,170,255,0.06)',
  cream: '#f6e6c8', gold: '#f7c34e', coral: '#f2756a', mint: '#7fe0c0', ink: '#1b2142', violet: '#b9a6ff',
};
export const FONT = "'Archivo Black', 'Arial Black', sans-serif";
export const SUBFONT = "'Nunito', 'Arial Rounded MT Bold', 'Arial Black', sans-serif";

export const clamp01 = x => Math.max(0, Math.min(1, x));
export const seg = (t, a, b) => clamp01((t - a) / (b - a));
export const ease = {
  out: x => 1 - (1 - x) ** 3, in2: x => x * x, inOut: x => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2),
  back: x => { const c = 1.7; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2; },
  elastic: x => (x === 0 || x === 1 ? x : 2 ** (-10 * x) * Math.sin((x * 10 - 0.75) * (2 * Math.PI) / 3) + 1),
};
export const lerp = (a, b, k) => a + (b - a) * k;

// deterministic noise for wobble / specks
let _s = 1;
export const srand = (s) => { _s = s; };
export const rnd = () => { _s = (_s * 16807) % 2147483647; return (_s - 1) / 2147483646; };

export class Stage {
  constructor(canvas) { this.c = canvas; this.ctx = canvas.getContext('2d'); this.W = 1920; this.H = 1080; }
  begin() { const k = this.c.width / this.W; this.ctx.setTransform(k, 0, 0, k, 0, 0); return this.ctx; }
}

// ---------------------------------------------------------------- backgrounds
export function purpleBg(ctx, t, { grid = true, glowX = 960, glowY = 480, hue = 0 } = {}) {
  const g = ctx.createRadialGradient(glowX, glowY, 80, glowX, glowY, 1250);
  g.addColorStop(0, PAL.bg2); g.addColorStop(0.55, PAL.bg1); g.addColorStop(1, PAL.bg0);
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1920, 1080);
  if (grid) {
    ctx.strokeStyle = PAL.grid; ctx.lineWidth = 2;
    for (let x = 0; x <= 1920; x += 80) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 1080); ctx.stroke(); }
    for (let y = 0; y <= 1080; y += 80) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1920, y); ctx.stroke(); }
  }
  // drifting specks
  srand(7);
  for (let i = 0; i < 70; i++) {
    const x = (rnd() * 1920 + t * (6 + rnd() * 14)) % 1920, y = (rnd() * 1080 - t * (3 + rnd() * 6) + 1080) % 1080, r = 1 + rnd() * 2.2;
    ctx.fillStyle = `rgba(255,240,220,${0.15 + 0.35 * (0.5 + 0.5 * Math.sin(t * 1.7 + i))})`;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  }
}
export function vignette(ctx, amt = 0.55) {
  const g = ctx.createRadialGradient(960, 540, 420, 960, 540, 1150);
  g.addColorStop(0, 'rgba(10,6,20,0)'); g.addColorStop(1, `rgba(10,6,20,${amt})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1920, 1080);
}

// ---------------------------------------------------------------- glow helpers
export function glow(ctx, color, blur, fn) { ctx.save(); ctx.shadowColor = color; ctx.shadowBlur = blur; fn(); ctx.restore(); }
export function softLight(ctx, x, y, r, color, a = 1) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save(); ctx.globalAlpha = a; ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore();
}

// ---------------------------------------------------------------- labels
// words: [{ text, color?, at }] appear one by one (fade + rise + slight scale), separated by "·" if dots
export function wordLine(ctx, words, x, y, t, { size = 46, spacing = 0.14, dots = false, align = 'center', alpha = 1 } = {}) {
  ctx.save();
  ctx.font = `${size}px ${FONT}`; ctx.letterSpacing = `${size * spacing}px`; ctx.textBaseline = 'middle';
  const gap = size * (dots ? 1.6 : 0.55);
  const widths = words.map(w => ctx.measureText(w.text).width);
  const total = widths.reduce((a, b) => a + b, 0) + gap * (words.length - 1);
  let cx = align === 'center' ? x - total / 2 : x;
  words.forEach((w, i) => {
    const k = seg(t, w.at, w.at + 0.35);
    if (k > 0) {
      const e = ease.out(k);
      ctx.save(); ctx.globalAlpha = e * alpha * (w.fade != null ? w.fade : 1);
      ctx.translate(cx + widths[i] / 2, y + (1 - e) * 18); ctx.scale(0.92 + 0.08 * e, 0.92 + 0.08 * e);
      const col = w.color || PAL.cream;
      ctx.shadowColor = col; ctx.shadowBlur = 22; ctx.fillStyle = col; ctx.textAlign = 'center';
      ctx.fillText(w.text, 0, 0); ctx.shadowBlur = 0; ctx.fillText(w.text, 0, 0);
      ctx.restore();
      if (dots && i < words.length - 1 && seg(t, words[i + 1].at - 0.1, words[i + 1].at + 0.2) > 0) {
        ctx.save(); ctx.globalAlpha = seg(t, words[i + 1].at - 0.1, words[i + 1].at + 0.2) * alpha; ctx.fillStyle = PAL.cream;
        ctx.beginPath(); ctx.arc(cx + widths[i] + gap / 2, y, size * 0.09, 0, 7); ctx.fill(); ctx.restore();
      }
    }
    cx += widths[i] + gap;
  });
  ctx.restore();
}

// pill badge (dark translucent capsule, thin light border, glowing cream text)
export function pill(ctx, text, x, y, t, at, { size = 40, color = PAL.cream, out = Infinity } = {}) {
  const k = ease.back(seg(t, at, at + 0.4)) * (1 - seg(t, out, out + 0.3));
  if (k <= 0) return;
  ctx.save(); ctx.font = `${size}px ${FONT}`; ctx.letterSpacing = `${size * 0.08}px`;
  const w = ctx.measureText(text).width + size * 1.4, h = size * 1.75;
  ctx.translate(x, y); ctx.scale(k, k); ctx.globalAlpha = Math.min(1, k);
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, h / 2);
  ctx.fillStyle = 'rgba(28,18,44,0.82)'; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(246,230,200,0.45)'; ctx.stroke();
  ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.shadowColor = color; ctx.shadowBlur = 18;
  ctx.fillText(text, 0, 2); ctx.shadowBlur = 0; ctx.fillText(text, 0, 2);
  ctx.restore();
}

// progress dots that appear one by one
export function dotsRow(ctx, x, y, n, t, at, step = 0.18, { r = 13, color = PAL.gold } = {}) {
  for (let i = 0; i < n; i++) {
    const k = ease.back(seg(t, at + i * step, at + i * step + 0.25));
    if (k <= 0) continue;
    ctx.save(); ctx.translate(x + (i - (n - 1) / 2) * r * 3.4, y); ctx.scale(k, k);
    ctx.shadowColor = color; ctx.shadowBlur = 16; ctx.fillStyle = color; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.restore();
  }
}

// leader-line callout: line from an object to a label, drawn on, label pops
export function callout(ctx, from, to, text, t, at, { size = 34, color = PAL.cream } = {}) {
  const k = seg(t, at, at + 0.4); if (k <= 0) return;
  ctx.save(); ctx.strokeStyle = 'rgba(246,230,200,0.75)'; ctx.lineWidth = 3; ctx.setLineDash([2, 9]); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(from[0], from[1]); ctx.lineTo(lerp(from[0], to[0], ease.out(k)), lerp(from[1], to[1], ease.out(k))); ctx.stroke();
  ctx.setLineDash([]); ctx.fillStyle = color; ctx.beginPath(); ctx.arc(from[0], from[1], 6, 0, 7); ctx.fill(); ctx.restore();
  wordLine(ctx, [{ text, at: at + 0.25, color }], to[0], to[1], t, { size, align: 'center' });
}

// subtitles (our house style: Nunito Black, white, thick dark outline, lower third, pop per chunk)
export function subtitle(ctx, chunks, t) {
  const c = chunks.find(c => t >= c.start && t < c.end); if (!c) return;
  const k = clamp01((t - c.start) / 0.12), s = 0.84 + 0.16 * ease.out(k) + 0.05 * Math.sin(k * Math.PI);
  ctx.save(); ctx.translate(960, 952); ctx.scale(s, s);
  ctx.font = `900 62px ${SUBFONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.lineWidth = 14; ctx.strokeStyle = '#0b0b12'; ctx.strokeText(c.text, 0, 4);
  ctx.fillStyle = '#ffffff'; ctx.fillText(c.text, 0, 0);
  ctx.restore();
}
// split narration lines into 2-4 word chunks timed across [start,end]
export function makeChunks(lines) {
  const out = [];
  for (const { text, start, end } of lines) {
    const words = text.split(' '), groups = []; let cur = [];
    for (const w of words) { cur.push(w); if (cur.length >= 4 || (/[.,!?]$/.test(w) && cur.length >= 2)) { groups.push(cur.join(' ')); cur = []; } }
    if (cur.length) { if (cur.length === 1 && groups.length) groups[groups.length - 1] += ' ' + cur[0]; else groups.push(cur.join(' ')); }
    const tot = groups.reduce((a, g) => a + g.length + 4, 0); let acc = 0;
    for (const g of groups) { const a = start + (end - start) * acc / tot; acc += g.length + 4; out.push({ text: g, start: a, end: start + (end - start) * acc / tot + 0.05 }); }
  }
  return out;
}
