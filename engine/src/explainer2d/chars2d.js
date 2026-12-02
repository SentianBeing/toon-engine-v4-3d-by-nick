// 2D versions of the cast for explainer segments (same palette + face language as the 3D puppets).
// drawMC(ctx, opts): the MC (orange beanie + hoodie, navy trousers, ring eyes with red iris)
// drawCat(ctx, opts): ginger cat (alive / happy / scared / dead)
export const INK = '#1b2142';
export const MC = { skin: '#f2f2ef', hoodie: '#f28a2e', hoodieDark: '#d0661a', beanie: '#f5953a', rib: '#c9611b', pants: '#1d2d63', shoe: '#2f63c4', sole: '#e9edf5' };

const L = (ctx, pts, { w = 5, c = INK, fill = null, close = false } = {}) => {
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  if (close) ctx.closePath(); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (w) { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); }
};
const circle = (ctx, x, y, r, fill, w = 5) => { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (w) { ctx.lineWidth = w; ctx.strokeStyle = INK; ctx.stroke(); } };
// a limb segment as a fat rounded stroke with ink outline
const limb = (ctx, a, b, r, color) => {
  ctx.lineCap = 'round';
  ctx.strokeStyle = INK; ctx.lineWidth = r * 2 + 9; ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.stroke();
  ctx.strokeStyle = color; ctx.lineWidth = r * 2; ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.stroke();
};
const end = (p, len, ang) => [p[0] + Math.sin(ang) * len, p[1] + Math.cos(ang) * len];   // ang 0 = straight down

// walk cycle helper -> pose
export function walkPose(ph, amt = 1) {
  const s = Math.sin(ph), c = Math.cos(ph);
  return { legL: [0.42 * s * amt, Math.max(0, -c) * 0.5 * amt], legR: [-0.42 * s * amt, Math.max(0, c) * 0.5 * amt],
    armL: [-0.35 * s * amt, -0.25], armR: [0.35 * s * amt, 0.25], bob: Math.abs(c) * 8 * amt };
}

/** opts: x, y (feet), s scale, pose {armL:[sh,el], armR, legL:[hip,knee], legR, lean, head, bob}, face {eyes, mouth, brows, look:[x,y], sweat, blush} */
export function drawMC(ctx, { x, y, s = 1, pose = {}, face = {}, alpha = 1, flip = 1 } = {}) {
  const P = { armL: [0.12, -0.15], armR: [-0.12, 0.15], legL: [0.04, 0], legR: [-0.04, 0], lean: 0, head: 0, bob: 0, ...pose };
  ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(x, y - P.bob * s); ctx.scale(s * flip, s); ctx.rotate(P.lean);
  // proportions (feet at 0): legs 0..-150, torso -150..-300, head centre -385 r 82
  const hipL = [-26, -150], hipR = [26, -150], shL = [-58, -282], shR = [58, -282];
  // --- legs (trousers, sneakers)
  for (const [hip, [a, k], side] of [[hipR, P.legR, 1], [hipL, P.legL, -1]]) {
    const knee = end(hip, 72, a), foot = end(knee, 70, a - k);
    limb(ctx, hip, knee, 22, MC.pants); limb(ctx, knee, foot, 20, MC.pants);
    ctx.save(); ctx.translate(foot[0], foot[1] + 4);
    ctx.beginPath(); ctx.ellipse(side * -4 + 10, 0, 34, 17, 0, 0, Math.PI * 2); ctx.fillStyle = MC.shoe; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
    L(ctx, [[-20, 10], [40, 10]], { w: 6, c: MC.sole }); ctx.restore();
  }
  // --- back arm
  const arm = (sh, [a, e], color) => { const el = end(sh, 66, a), hd = end(el, 60, a + e); limb(ctx, sh, el, 19, color); limb(ctx, el, hd, 17, color); circle(ctx, hd[0], hd[1], 17, MC.skin, 5); return hd; };
  // --- hoodie torso
  ctx.save();
  L(ctx, [[-62, -292], [-74, -230], [-70, -150], [70, -150], [74, -230], [62, -292], [30, -306], [-30, -306]], { close: true, fill: MC.hoodie, w: 6 });
  L(ctx, [[-60, -162], [60, -162]], { w: 4, c: MC.hoodieDark });                    // hem band
  L(ctx, [[-36, -222], [36, -222], [44, -172], [-44, -172]], { close: true, fill: MC.hoodieDark, w: 4 });   // pocket
  L(ctx, [[-14, -300], [-16, -248]], { w: 4, c: '#ffffff' }); L(ctx, [[14, -300], [16, -248]], { w: 4, c: '#ffffff' }); // drawstrings
  ctx.beginPath(); ctx.ellipse(0, -300, 60, 20, 0, 0, Math.PI * 2); ctx.fillStyle = MC.hoodieDark; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); // hood
  ctx.restore();
  const hands = { L: arm(shL, P.armL, MC.hoodie), R: arm(shR, P.armR, MC.hoodie) };
  // --- head
  ctx.save(); ctx.translate(0, -385); ctx.rotate(P.head);
  circle(ctx, 0, 0, 82, MC.skin, 6);
  mcFace(ctx, face);
  // beanie: ribbed dome + cuff
  ctx.save(); ctx.beginPath(); ctx.arc(0, -8, 86, Math.PI * 1.04, Math.PI * 1.96); ctx.closePath(); ctx.fillStyle = MC.beanie; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  ctx.clip(); for (let i = -6; i <= 6; i++) L(ctx, [[i * 13, -10], [i * 9, -95]], { w: 3, c: MC.rib }); ctx.restore();
  ctx.beginPath(); ctx.roundRect(-92, -30, 184, 34, 16); ctx.fillStyle = MC.beanie; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  for (let i = -8; i <= 8; i++) L(ctx, [[i * 10.5, -24], [i * 10.5, -2]], { w: 2.5, c: MC.rib });
  ctx.restore();
  ctx.restore();
  return hands;
}

function mcFace(ctx, { eyes = 'ring', mouth = 'smile', brows = 'neutral', look = [0, 0], sweat = false, blush = 0 } = {}) {
  const lx = look[0] * 10, ly = look[1] * 8;
  for (const s of [-1, 1]) {
    const ex = s * 28 + lx, ey = 16 + ly;
    if (eyes === 'happy') L(ctx, [[ex - 14, ey + 4], [ex, ey - 9], [ex + 14, ey + 4]], { w: 6 });
    else if (eyes === 'closed') L(ctx, [[ex - 14, ey], [ex, ey + 7], [ex + 14, ey]], { w: 6 });
    else {
      const r = eyes === 'wide' ? 20 : 16;
      circle(ctx, ex, ey, r, '#ffffff', 4);
      circle(ctx, ex + look[0] * 3, ey + look[1] * 3, eyes === 'wide' ? 6 : 8, '#7d2a3a', 0);
      circle(ctx, ex + look[0] * 3, ey + look[1] * 3, eyes === 'wide' ? 3.5 : 4.5, '#1d1a22', 0);
      if (eyes === 'half') L(ctx, [[ex - r, ey - 2], [ex + r, ey - 2]], { w: 6 });
    }
    // brows
    const by = ey - 30;
    if (brows === 'raised') L(ctx, [[ex - 13, by - 6], [ex + 13, by - 8]], { w: 5 });
    else if (brows === 'worried') L(ctx, [[ex - s * 13, by - 2], [ex + s * 13, by - 10]], { w: 5 });
    else if (brows === 'angry') L(ctx, [[ex - s * 13, by - 10], [ex + s * 13, by]], { w: 5 });
    else L(ctx, [[ex - 12, by - 3], [ex + 12, by - 3]], { w: 5 });
    if (blush) { ctx.save(); ctx.globalAlpha = blush * 0.55; ctx.fillStyle = '#ff8f9a'; ctx.beginPath(); ctx.ellipse(s * 48 + lx, 44 + ly, 13, 7, 0, 0, 7); ctx.fill(); ctx.restore(); }
  }
  const my = 54 + ly, mx = lx;
  if (mouth === 'smile') L(ctx, [[mx - 12, my], [mx, my + 7], [mx + 12, my]], { w: 5 });
  else if (mouth === 'grin') { L(ctx, [[mx - 18, my - 3], [mx, my + 14], [mx + 18, my - 3]], { w: 5, fill: '#8b1e2b', close: true }); }
  else if (mouth === 'o') circle(ctx, mx, my + 2, 7, '#8b1e2b', 4);
  else if (mouth === 'O') { ctx.beginPath(); ctx.ellipse(mx, my + 4, 12, 16, 0, 0, 7); ctx.fillStyle = '#8b1e2b'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); }
  else if (mouth === 'wavy') L(ctx, [[mx - 14, my], [mx - 7, my - 4], [mx, my], [mx + 7, my - 4], [mx + 14, my]], { w: 4 });
  else L(ctx, [[mx - 10, my], [mx + 10, my]], { w: 5 });
  if (sweat) { ctx.save(); ctx.translate(70, -10); ctx.beginPath(); ctx.moveTo(0, -16); ctx.quadraticCurveTo(12, 4, 0, 10); ctx.quadraticCurveTo(-12, 4, 0, -16); ctx.fillStyle = '#bfe3ff'; ctx.fill(); ctx.lineWidth = 3.5; ctx.strokeStyle = '#4a77b8'; ctx.stroke(); ctx.restore(); }
}

// ---------------------------------------------------------------- cat
export const CAT = { fur: '#f2a24e', stripe: '#cf7426', belly: '#fff3e4', nose: '#e87d8c' };
/** state: 'alive' | 'happy' | 'scared' | 'dead' ; blink 0..1 ; pose: { squash, tail, ears } */
export function drawCat(ctx, { x, y, s = 1, state = 'alive', blink = 0, t = 0, alpha = 1, flip = 1, tint = null } = {}) {
  ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(x, y); ctx.scale(s * flip, s);
  const dead = state === 'dead', scared = state === 'scared';
  const fur = tint || CAT.fur;
  // tail
  const tw = dead ? 0 : Math.sin(t * 3) * 0.25;
  ctx.save(); ctx.lineCap = 'round';
  const tail = (w, c) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(50, -20); ctx.bezierCurveTo(130, -10 + tw * 40, 140, -120 + tw * 60, 95 + tw * 50, dead ? -40 : -150); ctx.stroke(); };
  tail(34, INK); tail(24, fur); ctx.restore();
  // body (sitting pear)
  ctx.beginPath(); ctx.moveTo(-70, 0); ctx.bezierCurveTo(-80, -90, -45, -150, 0, -150); ctx.bezierCurveTo(45, -150, 80, -90, 70, 0); ctx.closePath();
  ctx.fillStyle = fur; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  ctx.save(); ctx.clip(); ctx.fillStyle = CAT.belly; ctx.beginPath(); ctx.ellipse(0, -40, 36, 70, 0, 0, 7); ctx.fill();
  for (const sx of [-1, 1]) for (let k = 0; k < 3; k++) L(ctx, [[sx * 70, -110 + k * 32], [sx * 46, -100 + k * 32]], { w: 7, c: CAT.stripe }); ctx.restore();
  // paws
  for (const sx of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sx * 30, -4, 24, 14, 0, 0, 7); ctx.fillStyle = CAT.belly; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); }
  // head
  ctx.save(); ctx.translate(0, -195 + (dead ? 8 : 0)); ctx.rotate(dead ? 0.25 : Math.sin(t * 1.3) * 0.05);
  const earDrop = scared ? 0.6 : dead ? 0.35 : 0;
  for (const sx of [-1, 1]) {
    ctx.save(); ctx.translate(sx * 46, -46); ctx.rotate(sx * (0.25 + earDrop));
    L(ctx, [[-24, 14], [0, -40], [24, 14]], { close: true, fill: fur, w: 6 }); L(ctx, [[-12, 8], [0, -20], [12, 8]], { close: true, fill: CAT.nose, w: 0 });
    ctx.restore();
  }
  ctx.beginPath(); ctx.ellipse(0, 0, 78, 66, 0, 0, Math.PI * 2); ctx.fillStyle = fur; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  for (let k = -1; k <= 1; k++) L(ctx, [[k * 16, -64], [k * 12, -42]], { w: 6, c: CAT.stripe });
  ctx.beginPath(); ctx.ellipse(0, 26, 34, 24, 0, 0, 7); ctx.fillStyle = CAT.belly; ctx.fill();
  // eyes
  for (const sx of [-1, 1]) {
    const ex = sx * 30, ey = -2;
    if (dead) { L(ctx, [[ex - 11, ey - 11], [ex + 11, ey + 11]], { w: 6 }); L(ctx, [[ex + 11, ey - 11], [ex - 11, ey + 11]], { w: 6 }); }
    else if (state === 'happy') L(ctx, [[ex - 13, ey + 5], [ex, ey - 8], [ex + 13, ey + 5]], { w: 6 });
    else if (blink > 0.5) L(ctx, [[ex - 12, ey], [ex + 12, ey]], { w: 6 });
    else { ctx.beginPath(); ctx.ellipse(ex, ey, scared ? 15 : 13, scared ? 18 : 16, 0, 0, 7); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
      ctx.beginPath(); ctx.ellipse(ex + 1, ey + 1, scared ? 4 : 6, scared ? 6 : 12, 0, 0, 7); ctx.fillStyle = '#22301e'; ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex - 3, ey - 6, 3, 0, 7); ctx.fill(); }
  }
  // nose, mouth, whiskers
  L(ctx, [[-7, 16], [7, 16], [0, 23]], { close: true, fill: CAT.nose, w: 3 });
  if (dead) { L(ctx, [[-12, 34], [12, 34]], { w: 4 }); ctx.beginPath(); ctx.ellipse(6, 42, 7, 9, 0, 0, 7); ctx.fillStyle = '#f08aa0'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke(); }
  else if (scared) L(ctx, [[-10, 36], [-4, 32], [2, 36], [8, 32], [12, 36]], { w: 4 });
  else { L(ctx, [[0, 23], [-6, 32], [-14, 30]], { w: 4 }); L(ctx, [[0, 23], [6, 32], [14, 30]], { w: 4 }); }
  for (const sx of [-1, 1]) for (const k of [-1, 1]) L(ctx, [[sx * 38, 22 + k * 6], [sx * 80, 18 + k * 14]], { w: 3 });
  ctx.restore();
  ctx.restore();
}
