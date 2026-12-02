// Flat glowing props for science explainers: box (opaque / x-ray cutaway / opening), atom,
// detector (Geiger counter), hammer, poison vial (intact / shattered + gas).
import { PAL, softLight, ease, seg, lerp } from './core.js';
const INK = '#1b2142';
const stroke = (ctx, w = 6, c = INK) => { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); };

// box centred at x, bottom at y. lid: 0 closed .. 1 open flaps. xray: 0 solid .. 1 see-through front
export function drawBox(ctx, { x, y, w = 560, h = 380, lid = 0, xray = 0, inner = null, glowIn = 0 } = {}) {
  const d = 70;                                        // depth offset (side/top in 2.5D)
  const L = x - w / 2, R = x + w / 2, T = y - h;
  // back + inside
  ctx.save();
  ctx.beginPath(); ctx.rect(L, T, w, h); ctx.fillStyle = '#5b3f2a'; ctx.fill();
  if (inner) { ctx.save(); ctx.beginPath(); ctx.rect(L + 6, T + 6, w - 12, h - 12); ctx.clip(); inner(); ctx.restore(); }
  ctx.restore();
  // side face
  ctx.beginPath(); ctx.moveTo(R, T); ctx.lineTo(R + d, T - d * 0.55); ctx.lineTo(R + d, y - d * 0.55); ctx.lineTo(R, y); ctx.closePath();
  ctx.fillStyle = '#b27b45'; ctx.fill(); stroke(ctx);
  // front face (fades out in x-ray mode -> dashed outline)
  ctx.save(); ctx.globalAlpha *= 1 - xray;
  ctx.beginPath(); ctx.rect(L, T, w, h); ctx.fillStyle = '#d39a5c'; ctx.fill();
  ctx.fillStyle = 'rgba(120,70,30,0.35)'; ctx.fillRect(x - 40, T, 80, h);            // tape
  ctx.strokeStyle = 'rgba(90,50,20,0.5)'; ctx.lineWidth = 3; for (const yy of [T + 60, y - 50]) { ctx.beginPath(); ctx.moveTo(L + 30, yy); ctx.lineTo(L + 120, yy); ctx.stroke(); }
  ctx.font = "34px 'Archivo Black', sans-serif"; ctx.fillStyle = 'rgba(80,40,15,0.55)'; ctx.textAlign = 'center'; ctx.fillText('THIS SIDE UP', x + 150, y - 40);
  ctx.restore();
  ctx.save(); if (xray > 0) ctx.setLineDash([16, 12]); ctx.beginPath(); ctx.rect(L, T, w, h); stroke(ctx, 6, xray > 0 ? `rgba(246,230,200,${0.4 + 0.6 * xray})` : INK); ctx.restore();
  if (glowIn > 0) softLight(ctx, x, T, 520, 'rgba(255,240,200,1)', glowIn);
  // top flaps: closed = the two halves of the lid lying on top; open = swung up and out from the side edges
  const dd = d * 0.55, k = ease.out(lid);
  for (const s of [-1, 1]) {
    const hinge = s < 0 ? L : R;
    const free0 = [x, T], free1 = [hinge + s * w * 0.2, T - w * 0.42];           // free edge: closed (centre) -> open (up/out)
    const fx = lerp(free0[0], free1[0], k), fy = lerp(free0[1], free1[1], k);
    ctx.beginPath(); ctx.moveTo(hinge, T); ctx.lineTo(fx, fy); ctx.lineTo(fx + d, fy - dd); ctx.lineTo(hinge + d, T - dd); ctx.closePath();
    ctx.fillStyle = k > 0.05 ? '#c48a50' : '#e0aa6b'; ctx.fill(); stroke(ctx);
  }
  if (k < 0.05) { ctx.beginPath(); ctx.moveTo(x, T); ctx.lineTo(x + d, T - dd); stroke(ctx, 4); }
  return { L, R, T, y };
}

export function drawAtom(ctx, { x, y, s = 1, t = 0, flash = 0, alpha = 1 } = {}) {
  ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(x, y); ctx.scale(s, s);
  softLight(ctx, 0, 0, 130 + flash * 200, flash > 0 ? 'rgba(160,255,140,0.9)' : 'rgba(255,200,110,0.55)', 0.8 + flash);
  for (let k = 0; k < 3; k++) {
    ctx.save(); ctx.rotate(k * Math.PI / 3 + t * 0.4); ctx.beginPath(); ctx.ellipse(0, 0, 80, 26, 0, 0, 7);
    ctx.strokeStyle = 'rgba(246,230,200,0.85)'; ctx.lineWidth = 3.5; ctx.stroke();
    const a = t * (2.2 + k * 0.4) + k * 2; ctx.fillStyle = PAL.cream; ctx.shadowColor = PAL.cream; ctx.shadowBlur = 12;
    ctx.beginPath(); ctx.arc(Math.cos(a) * 80, Math.sin(a) * 26, 6.5, 0, 7); ctx.fill(); ctx.restore();
  }
  const nuc = [[0, 0, '#f2756a'], [-12, -8, '#f7c34e'], [11, -9, '#f2756a'], [-10, 10, '#f7c34e'], [12, 9, '#f2756a'], [0, -16, '#f7c34e'], [1, 15, '#f7c34e']];
  for (const [nx, ny, c] of nuc) { ctx.beginPath(); ctx.arc(nx + Math.sin(t * 9 + nx) * 1.5, ny, 13, 0, 7); ctx.fillStyle = c; ctx.fill(); stroke(ctx, 3.5); }
  ctx.restore();
}

export function drawDetector(ctx, { x, y, s = 1, needle = 0, click = 0 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.roundRect(-80, -70, 160, 140, 18); ctx.fillStyle = '#e8d34a'; ctx.fill(); stroke(ctx);
  ctx.beginPath(); ctx.arc(0, -12, 44, Math.PI, 0); ctx.lineTo(44, 4); ctx.lineTo(-44, 4); ctx.closePath(); ctx.fillStyle = '#fbf6e6'; ctx.fill(); stroke(ctx, 4);
  for (let k = 0; k <= 6; k++) { const a = Math.PI + k / 6 * Math.PI; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 36, -12 + Math.sin(a) * 36); ctx.lineTo(Math.cos(a) * 42, -12 + Math.sin(a) * 42); stroke(ctx, 3); }
  const na = Math.PI + (0.15 + 0.7 * needle) * Math.PI; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(na) * 38, -12 + Math.sin(na) * 38); stroke(ctx, 4, '#d0402f');
  for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(-50 + k * 14, 34); ctx.lineTo(-50 + k * 14, 56); stroke(ctx, 4); }
  ctx.beginPath(); ctx.arc(46, 44, 11, 0, 7); ctx.fillStyle = click > 0 ? '#ff5a4a' : '#6b2a22'; ctx.fill(); stroke(ctx, 3);
  if (click > 0) softLight(ctx, 46, 44, 60, 'rgba(255,90,74,1)', click);
  // probe wire
  ctx.beginPath(); ctx.moveTo(-80, -20); ctx.quadraticCurveTo(-130, -60, -150, -20); stroke(ctx, 5);
  ctx.restore();
}

export function drawHammer(ctx, { x, y, s = 1, swing = 0 } = {}) {        // pivot at (x,y); swing 0 raised .. 1 down
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.arc(0, 0, 10, 0, 7); ctx.fillStyle = '#9aa1b5'; ctx.fill(); stroke(ctx, 4);
  ctx.rotate(lerp(-1.25, 0.15, swing));
  ctx.beginPath(); ctx.roundRect(-8, 0, 16, 120, 6); ctx.fillStyle = '#a2683a'; ctx.fill(); stroke(ctx, 4);
  ctx.beginPath(); ctx.roundRect(-34, 112, 68, 34, 6); ctx.fillStyle = '#7c8296'; ctx.fill(); stroke(ctx, 4);
  ctx.restore();
}

export function drawVial(ctx, { x, y, s = 1, broken = 0, t = 0 } = {}) {   // bottom at y
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (broken < 0.05) {
    ctx.beginPath(); ctx.moveTo(-14, -120); ctx.lineTo(-14, -78); ctx.lineTo(-44, -10); ctx.quadraticCurveTo(-48, 0, -36, 0); ctx.lineTo(36, 0); ctx.quadraticCurveTo(48, 0, 44, -10); ctx.lineTo(14, -78); ctx.lineTo(14, -120); ctx.closePath();
    ctx.fillStyle = 'rgba(220,240,255,0.55)'; ctx.fill();
    ctx.save(); ctx.clip(); ctx.fillStyle = '#7fe08a'; ctx.fillRect(-60, -46 + Math.sin(t * 3) * 3, 120, 60); ctx.restore();
    stroke(ctx, 5);
    ctx.beginPath(); ctx.roundRect(-20, -138, 40, 20, 5); ctx.fillStyle = '#5a3b8a'; ctx.fill(); stroke(ctx, 4);
    // skull label
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, -30, 10, 0, 7); ctx.fill(); ctx.fillRect(-6, -24, 12, 7);
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(-4, -31, 2.5, 0, 7); ctx.arc(4, -31, 2.5, 0, 7); ctx.fill();
    softLight(ctx, 0, -30, 70, 'rgba(127,224,138,0.8)', 0.5);
  } else {
    // shards + green gas
    const k = ease.out(broken);
    for (const [sx, sy, r] of [[-40, -10, -0.6], [30, -14, 0.5], [-10, -30, 0.2], [44, -4, 1.1], [-56, -2, -1.2]]) {
      ctx.save(); ctx.translate(sx * (0.6 + k), sy * (0.6 + k * 0.6)); ctx.rotate(r * k * 2);
      ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(4, -16); ctx.lineTo(12, 2); ctx.closePath(); ctx.fillStyle = 'rgba(220,240,255,0.8)'; ctx.fill(); stroke(ctx, 3); ctx.restore();
    }
    for (let i = 0; i < 9; i++) {
      const a = i / 9 * Math.PI * 2, r = 30 + k * 90;
      ctx.save(); ctx.globalAlpha *= 0.55 * (1 - Math.max(0, broken - 0.7) / 0.3 * 0.3);
      ctx.beginPath(); ctx.arc(Math.cos(a + t) * r * 0.6, -40 - k * 60 + Math.sin(a + t) * r * 0.4, 34 + k * 20, 0, 7); ctx.fillStyle = '#8fe08a'; ctx.fill(); ctx.restore();
    }
  }
  ctx.restore();
}

// travelling glowing particle along a straight path
export function spark(ctx, a, b, k, color = 'rgba(160,255,140,1)') {
  if (k <= 0 || k >= 1) return;
  const x = lerp(a[0], b[0], k), y = lerp(a[1], b[1], k) - Math.sin(k * Math.PI) * 40;
  softLight(ctx, x, y, 60, color, 1); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, 7, 0, 7); ctx.fill();
}
