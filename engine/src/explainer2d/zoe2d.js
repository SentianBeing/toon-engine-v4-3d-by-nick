// 2D Zoe (cheer captain) in the same style as drawMC: ink outlines, flat fills, same proportions
// (feet at y=0, legs 0..-150, torso -150..-300, head centre -385 r 82).
// ghost: renders to an offscreen layer first so overlapping parts don't double up, then composites it
// see-through with a cool blue tint + aura (matches the 3D ghost).
import { INK } from './chars2d.js';

export const ZOE = { skin: '#f6f3ee', hair: '#ee6a2c', hairDark: '#c9481f', hairHi: '#ff9152', top: '#fbfaf6', red: '#e2342a', sock: '#ffffff', shoe: '#e2342a', iris: '#8a4a2a', blush: '#ff8f9a' };

const L = (ctx, pts, { w = 5, c = INK, fill = null, close = false } = {}) => {
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  if (close) ctx.closePath(); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (w) { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); }
};
const circle = (ctx, x, y, r, fill, w = 5) => { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (w) { ctx.lineWidth = w; ctx.strokeStyle = INK; ctx.stroke(); } };
const limb = (ctx, a, b, r, color) => {
  ctx.lineCap = 'round';
  ctx.strokeStyle = INK; ctx.lineWidth = r * 2 + 9; ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.stroke();
  ctx.strokeStyle = color; ctx.lineWidth = r * 2; ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.stroke();
};
const end = (p, len, ang) => [p[0] + Math.sin(ang) * len, p[1] + Math.cos(ang) * len];
// smooth closed blob through points
const blob = (ctx, pts, fill, w = 6) => {
  ctx.beginPath(); const n = pts.length;
  for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2; if (i === 0) ctx.moveTo(mx, my); else ctx.quadraticCurveTo(p[0], p[1], mx, my); }
  const p = pts[0], q = pts[1 % n]; ctx.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2);
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); if (w) { ctx.lineWidth = w; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.stroke(); }
};

let _layer = null;
function layer(w, h) {
  if (!_layer || _layer.width !== w || _layer.height !== h) { _layer = document.createElement('canvas'); _layer.width = w; _layer.height = h; }
  return _layer;
}

/** opts: x, y (feet), s, pose {armL:[sh,el], armR, legL, legR, lean, head, bob, float}, face {eyes, mouth, brows, look:[x,y], blush, pink, talk},
 *  alpha, ghost (0..1 = how ghostly), flip, t */
export function drawZoe(ctx, o = {}) {
  const { ghost = 0, alpha = 1, t = 0 } = o;
  if (!ghost) { ctx.save(); ctx.globalAlpha *= alpha; body(ctx, o); ctx.restore(); return; }
  // aura behind
  const s = o.s || 1, cx = o.x, cy = o.y - 230 * s;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.55 * alpha * ghost;
  const g = ctx.createRadialGradient(cx, cy, 20 * s, cx, cy, 330 * s); g.addColorStop(0, 'rgba(150,200,255,0.55)'); g.addColorStop(1, 'rgba(120,170,255,0)');
  ctx.fillStyle = g; ctx.fillRect(cx - 340 * s, cy - 340 * s, 680 * s, 680 * s); ctx.restore();
  // figure on its own layer
  const C = ctx.canvas, Lc = layer(C.width, C.height), lx = Lc.getContext('2d');
  lx.setTransform(1, 0, 0, 1, 0, 0); lx.clearRect(0, 0, Lc.width, Lc.height); lx.setTransform(ctx.getTransform());
  body(lx, o);
  lx.setTransform(1, 0, 0, 1, 0, 0); lx.globalCompositeOperation = 'source-atop'; lx.fillStyle = `rgba(190,215,255,${0.28 * ghost})`; lx.fillRect(0, 0, Lc.width, Lc.height); lx.globalCompositeOperation = 'source-over';
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = alpha * (1 - 0.3 * ghost);
  ctx.shadowColor = 'rgba(160,210,255,0.9)'; ctx.shadowBlur = 26 * ghost; ctx.drawImage(Lc, 0, 0); ctx.restore();
  // drifting motes
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 10; i++) { const a = i * 2.4 + t * 0.6, r = (120 + (i * 37) % 90) * s, k = (t * 0.35 + i * 0.13) % 1;
    ctx.globalAlpha = alpha * ghost * 0.8 * Math.sin(k * Math.PI); ctx.fillStyle = '#d8ecff';
    ctx.beginPath(); ctx.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.9 - k * 60 * s, 4 * s, 0, 7); ctx.fill(); }
  ctx.restore();
}

function body(ctx, { x, y, s = 1, pose = {}, face = {}, flip = 1, t = 0 } = {}) {
  const P = { armL: [0.14, -0.12], armR: [-0.14, 0.12], legL: [0.05, 0], legR: [-0.05, 0], lean: 0, head: 0, bob: 0, float: 0, ...pose };
  const fy = P.float ? Math.sin(t * 2.2) * 8 * P.float : 0;
  ctx.save(); ctx.translate(x, y - P.bob * s - fy * s); ctx.scale(s * flip, s); ctx.rotate(P.lean);
  const hipL = [-20, -150], hipR = [20, -150], shL = [-48, -284], shR = [48, -284];
  // ---- back hair (behind everything)
  ctx.save(); ctx.translate(0, -385); ctx.rotate(P.head);
  blob(ctx, [[-96, -40], [-108, 60], [-112, 150], [-96, 225], [-40, 238], [40, 238], [96, 225], [112, 150], [108, 60], [96, -40], [0, -100]], ZOE.hair, 6);
  ctx.save(); ctx.globalAlpha = 0.9; L(ctx, [[-70, 60], [-78, 200]], { w: 8, c: ZOE.hairDark }); L(ctx, [[72, 50], [80, 190]], { w: 8, c: ZOE.hairDark }); L(ctx, [[-40, 120], [-44, 220]], { w: 6, c: ZOE.hairDark }); L(ctx, [[44, 110], [46, 215]], { w: 6, c: ZOE.hairDark }); ctx.restore();
  ctx.restore();
  // ---- legs: white legs, knee socks with red stripes, red shoes
  for (const [hip, [a, k], side] of [[hipR, P.legR, 1], [hipL, P.legL, -1]]) {
    const knee = end(hip, 74, a), foot = end(knee, 70, a - k);
    limb(ctx, hip, knee, 14, ZOE.skin); limb(ctx, knee, foot, 14, ZOE.sock);
    const sk = [knee[0] + (foot[0] - knee[0]) * 0.18, knee[1] + (foot[1] - knee[1]) * 0.18];
    ctx.save(); ctx.translate(sk[0], sk[1]); L(ctx, [[-13, 0], [13, 0]], { w: 5, c: ZOE.red }); L(ctx, [[-13, 10], [13, 10]], { w: 5, c: ZOE.red }); ctx.restore();
    ctx.save(); ctx.translate(foot[0], foot[1] + 3);
    ctx.beginPath(); ctx.ellipse(side * -2 + 8, 0, 27, 14, 0, 0, Math.PI * 2); ctx.fillStyle = ZOE.shoe; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
    L(ctx, [[-14, 8], [30, 8]], { w: 5, c: '#ffffff' }); ctx.restore();
  }
  // ---- skirt (pleated, two red hem bands)
  L(ctx, [[-50, -182], [50, -182], [76, -100], [-76, -100]], { close: true, fill: ZOE.top, w: 6 });
  L(ctx, [[-71, -116], [71, -116]], { w: 6, c: ZOE.red }); L(ctx, [[-66, -132], [66, -132]], { w: 5, c: ZOE.red });
  for (const px of [-30, -10, 10, 30]) L(ctx, [[px * 0.95, -178], [px * 1.45, -102]], { w: 2.5, c: '#d9d4cc' });
  L(ctx, [[-50, -182], [50, -182]], { w: 7, c: ZOE.red });
  // ---- top (sleeveless, red V collar, big red C)
  L(ctx, [[-50, -296], [-56, -240], [-50, -182], [50, -182], [56, -240], [50, -296], [22, -308], [-22, -308]], { close: true, fill: ZOE.top, w: 6 });
  L(ctx, [[-22, -306], [0, -266], [22, -306]], { w: 7, c: ZOE.red }); L(ctx, [[-14, -305], [0, -278], [14, -305]], { w: 3, c: '#ffffff' });
  ctx.save(); ctx.font = "900 46px Nunito, 'Arial Black', sans-serif"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.strokeText('C', 0, -226); ctx.fillStyle = ZOE.red; ctx.fillText('C', 0, -226); ctx.restore();
  // ---- arms (bare)
  const arm = (sh, [a, e]) => { const el = end(sh, 64, a), hd = end(el, 58, a + e); limb(ctx, sh, el, 12, ZOE.skin); limb(ctx, el, hd, 11, ZOE.skin); circle(ctx, hd[0], hd[1], 14, ZOE.skin, 5); return hd; };
  arm(shL, P.armL); arm(shR, P.armR);
  // ---- head
  ctx.save(); ctx.translate(0, -385); ctx.rotate(P.head);
  circle(ctx, 0, 0, 82, face.pink ? mix(ZOE.skin, '#ffb0bd', face.pink) : ZOE.skin, 6);
  zoeFace(ctx, face, t);
  // fringe: spiky bangs across the forehead + side locks framing the face
  ctx.beginPath(); ctx.moveTo(-90, -6);
  ctx.quadraticCurveTo(-92, -96, 0, -98); ctx.quadraticCurveTo(92, -96, 90, -6);
  const sp = [[74, -18], [60, -46], [46, -14], [30, -44], [14, -16], [-2, -46], [-18, -14], [-34, -44], [-48, -12], [-62, -44], [-76, -16]];
  for (const [px, py] of sp) ctx.lineTo(px, py);
  ctx.closePath(); ctx.fillStyle = ZOE.hair; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.stroke();
  L(ctx, [[-40, -84], [-20, -60]], { w: 4, c: ZOE.hairHi }); L(ctx, [[30, -86], [44, -66]], { w: 4, c: ZOE.hairHi });
  for (const sd of [-1, 1]) blob(ctx, [[sd * 78, -40], [sd * 98, 30], [sd * 96, 120], [sd * 84, 150], [sd * 74, 110], [sd * 76, 20]], ZOE.hair, 5);
  // ahoge
  ctx.beginPath(); ctx.moveTo(0, -96); ctx.bezierCurveTo(-4, -150, 30, -168, 40, -142); ctx.bezierCurveTo(46, -126, 30, -118, 24, -128);
  ctx.lineWidth = 15; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke(); ctx.lineWidth = 8; ctx.strokeStyle = ZOE.hair; ctx.stroke();
  ctx.restore();
  ctx.restore();
}

function mix(a, b, k) {
  const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join('');
}

function zoeFace(ctx, { eyes = 'open', mouth = 'smile', brows = 'neutral', look = [0, 0], blush = 0.5, talk = 0 } = {}, t = 0) {
  const lx = look[0] * 9, ly = look[1] * 7;
  const blink = eyes === 'open' && (t % 3.7) < 0.1;
  for (const s of [-1, 1]) {
    const ex = s * 32 + lx, ey = 12 + ly;
    const ey2 = blink ? 'closed' : eyes;
    if (ey2 === 'happy') L(ctx, [[ex - 15, ey + 5], [ex, ey - 9], [ex + 15, ey + 5]], { w: 6 });
    else if (ey2 === 'closed') L(ctx, [[ex - 15, ey], [ex, ey + 7], [ex + 15, ey]], { w: 6 });
    else if (ey2 === 'squeeze') { L(ctx, [[ex - s * 14, ey - 8], [ex + s * 8, ey], [ex - s * 14, ey + 8]], { w: 6 }); }
    else {
      const h = ey2 === 'wide' ? 22 : ey2 === 'half' || ey2 === 'angry' ? 11 : 17, w = 13;
      ctx.save(); ctx.beginPath(); ctx.ellipse(ex, ey + 3, w, h, 0, 0, 7); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.clip();
      ctx.beginPath(); ctx.ellipse(ex + look[0] * 3, ey + 5 + look[1] * 3, 10, h - 1, 0, 0, 7); ctx.fillStyle = ZOE.iris; ctx.fill();
      ctx.beginPath(); ctx.ellipse(ex + look[0] * 3, ey + 7 + look[1] * 3, 5, Math.max(3, h - 8), 0, 0, 7); ctx.fillStyle = '#2a1410'; ctx.fill();
      circle(ctx, ex - 4 + look[0] * 3, ey - 2, 4, '#ffffff', 0);
      ctx.restore();
      // thick upper lash (tilts down on the outside for "angry")
      const tilt = ey2 === 'angry' ? 6 : 0;
      ctx.beginPath(); ctx.moveTo(ex - s * 17, ey - h + 4 - (s < 0 ? tilt : -tilt) * 0); ctx.quadraticCurveTo(ex, ey - h - 6 + (ey2 === 'half' ? 6 : 0), ex + s * 18, ey - h + 6 + tilt);
      ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke();
      L(ctx, [[ex + s * 17, ey - h + 6 + tilt], [ex + s * 23, ey - h + 1 + tilt]], { w: 5 });
    }
    const by = ey - 34;
    if (brows === 'angry') L(ctx, [[ex - s * 14, by - 8], [ex + s * 12, by + 2]], { w: 5 });
    else if (brows === 'worried') L(ctx, [[ex - s * 14, by + 1], [ex + s * 12, by - 7]], { w: 5 });
    else if (brows === 'raised') L(ctx, [[ex - 12, by - 8], [ex + 12, by - 9]], { w: 4.5 });
    else L(ctx, [[ex - 11, by - 3], [ex + 11, by - 4]], { w: 4.5 });
    if (blush) { ctx.save(); ctx.globalAlpha = Math.min(1, blush) * 0.6; ctx.fillStyle = ZOE.blush; ctx.beginPath(); ctx.ellipse(s * 50 + lx, 38 + ly, 14, 8, 0, 0, 7); ctx.fill(); ctx.restore(); }
    if (blush > 0.9) for (let k = -1; k <= 1; k++) L(ctx, [[s * 50 + lx + k * 7 - 3, 34 + ly], [s * 50 + lx + k * 7 + 3, 42 + ly]], { w: 2.5, c: '#d0566a' });
  }
  const my = 52 + ly, mx = lx;
  if (talk > 0.05) { ctx.beginPath(); ctx.ellipse(mx, my + 2, 9 + talk * 3, 3 + talk * 10, 0, 0, 7); ctx.fillStyle = '#8b1e2b'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); }
  else if (mouth === 'smile') L(ctx, [[mx - 10, my], [mx, my + 6], [mx + 10, my]], { w: 4.5 });
  else if (mouth === 'grin') L(ctx, [[mx - 15, my - 3], [mx, my + 12], [mx + 15, my - 3]], { w: 4.5, fill: '#8b1e2b', close: true });
  else if (mouth === 'o') circle(ctx, mx, my + 2, 6, '#8b1e2b', 4);
  else if (mouth === 'O') { ctx.beginPath(); ctx.ellipse(mx, my + 4, 11, 15, 0, 0, 7); ctx.fillStyle = '#8b1e2b'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); }
  else if (mouth === 'wavy') L(ctx, [[mx - 13, my], [mx - 6, my - 4], [mx, my], [mx + 6, my - 4], [mx + 13, my]], { w: 4 });
  else if (mouth === 'frown') L(ctx, [[mx - 10, my + 4], [mx, my - 2], [mx + 10, my + 4]], { w: 4.5 });
  else if (mouth === 'pout') { L(ctx, [[mx - 8, my], [mx + 8, my]], { w: 4.5 }); L(ctx, [[mx - 4, my + 5], [mx + 4, my + 5]], { w: 3 }); }
  else L(ctx, [[mx - 9, my], [mx + 9, my]], { w: 4.5 });
}
