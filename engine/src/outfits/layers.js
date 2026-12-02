// Layered outfits + fabric realism (2026-11-27): "2D-ish photo-real" cloth on the cel look.
//  - fabricize(): thread grain, weave (denim twill / flannel brushed), soft occlusion under collar + above hem, stitched seams
//  - OVER painters: open over-garments (flannel, denim trucker, bomber, cardigan) on a transparent canvas; cutOpening() clears the front
import { canvasTex, inkPath, curve, resetSeed, rand } from '../toon.js';
import { shade } from './garment.js';
import { leatherPaint } from './depth.js';
import { inkSleeve } from './ink.js';

export function fabricize(ctx, W, H, base, { kind = 'cotton', seams = [0.25, 0.75], hem = 0.9, collarAO = true, seed = 41 } = {}) {
  resetSeed(seed);
  const dk = shade(base, -0.35), lt = shade(base, 0.3);
  const n = kind === 'knit' ? 900 : 2600;
  for (let i = 0; i < n; i++) {
    const x = rand() * W, y = rand() * H, l = 4 + rand() * 10;
    ctx.globalAlpha = 0.018 + rand() * 0.02; ctx.strokeStyle = rand() < 0.5 ? dk : lt; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (kind === 'denim' ? l * 0.7 : l), y + (kind === 'denim' ? -l * 0.7 : 0)); ctx.stroke();
  }
  if (kind === 'denim') { ctx.globalAlpha = 0.12; ctx.strokeStyle = lt; ctx.lineWidth = 2; for (let k = -H; k < W; k += 9) { ctx.beginPath(); ctx.moveTo(k, H); ctx.lineTo(k + H, 0); ctx.stroke(); } }
  if (kind === 'flannel') { ctx.globalAlpha = 0.08; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1; for (let k = -H; k < W; k += 6) { ctx.beginPath(); ctx.moveTo(k, H); ctx.lineTo(k + H, 0); ctx.stroke(); } }
  if (kind === 'nylon') for (let k = 0; k < 5; k++) {   // sheen on each puffer baffle
    const y0 = (k + 0.15) / 5 * H, y1 = (k + 0.6) / 5 * H, g = ctx.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,0.10)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.fillRect(0, y0, W, y1 - y0);
  }
  ctx.globalAlpha = 1;
  if (collarAO) { const g = ctx.createLinearGradient(0, 0, 0, H * 0.12); g.addColorStop(0, 'rgba(10,12,30,0.28)'); g.addColorStop(1, 'rgba(10,12,30,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H * 0.12); }
  if (hem) { const g = ctx.createLinearGradient(0, H * (hem - 0.08), 0, H * hem); g.addColorStop(0, 'rgba(10,12,30,0)'); g.addColorStop(1, 'rgba(10,12,30,0.18)'); ctx.fillStyle = g; ctx.fillRect(0, H * (hem - 0.08), W, H * 0.08); }
  ctx.setLineDash([10, 8]);
  for (const sx of seams) {
    ctx.strokeStyle = dk; ctx.globalAlpha = 0.45; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(sx * W, H * 0.06); ctx.lineTo(sx * W, H); ctx.stroke();
    ctx.strokeStyle = lt; ctx.globalAlpha = 0.5; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(sx * W + 9, H * 0.06); ctx.lineTo(sx * W + 9, H); ctx.stroke();
  }
  if (hem) { ctx.strokeStyle = lt; ctx.globalAlpha = 0.5; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, H * hem - 10); ctx.lineTo(W, H * hem - 10); ctx.stroke(); }
  ctx.setLineDash([]); ctx.globalAlpha = 1;
}

export const OVER = {
  flannel(ctx, W, H, C) {   // open plaid flannel shirt, chest pockets with flaps
    const a = C.outer || '#b8342c', b = C.outerDark || shade(a, -0.45), c = C.outerLine || '#1c1c26';
    ctx.fillStyle = a; ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 0.55; ctx.fillStyle = b; for (let x = 0; x < W; x += 96) ctx.fillRect(x, 0, 40, H); for (let y = 0; y < H; y += 96) ctx.fillRect(0, y, W, 40);
    ctx.globalAlpha = 0.35; ctx.fillStyle = c; for (let x = 18; x < W; x += 96) ctx.fillRect(x, 0, 6, H); for (let y = 18; y < H; y += 96) ctx.fillRect(0, y, W, 6);
    ctx.globalAlpha = 0.25; ctx.fillStyle = '#f4efe2'; for (let x = 70; x < W; x += 96) ctx.fillRect(x, 0, 3, H); for (let y = 70; y < H; y += 96) ctx.fillRect(0, y, W, 3);
    ctx.globalAlpha = 1; fabricize(ctx, W, H, a, { kind: 'flannel', hem: 0 });
    for (const s of [-1, 1]) { const px = W / 2 + s * 190, py = H * 0.3; ctx.strokeStyle = c; ctx.lineWidth = 4; ctx.strokeRect(px - 50, py - 10, 100, 90); inkPath(ctx, [[px - 50, py - 10], [px + 50, py - 10], [px + 50, py + 18], [px, py + 30], [px - 50, py + 18]], { width: 4, close: true, color: c }); }
    return { gapTop: 80, gapBot: 150, edge: c, buttons: '#e9e4d6', sleeve: a, sleeveKind: 'plaid', cuff: b, real: 'wool', relief: 'wool', lining: '#e9e2d0' };
  },
  denim(ctx, W, H, C) {   // trucker jacket: yoke seam, chest flaps, copper contrast stitching
    const a = C.outer || '#4f6f9e', L = shade(a, -0.4), st = '#e0a24a';
    ctx.fillStyle = a; ctx.fillRect(0, 0, W, H); fabricize(ctx, W, H, a, { kind: 'denim', hem: 0.9 });
    ctx.fillStyle = shade(a, -0.15); ctx.fillRect(0, H * 0.9, W, H * 0.1);
    inkPath(ctx, curve(t => [t * W, H * 0.22 + Math.sin(t * Math.PI * 2) * 10], 30), { width: 4, color: L });
    ctx.setLineDash([9, 7]); ctx.strokeStyle = st; ctx.lineWidth = 2.5;
    for (const y of [0.235, 0.89]) { ctx.beginPath(); ctx.moveTo(0, H * y); ctx.lineTo(W, H * y); ctx.stroke(); }
    for (const s of [-1, 1]) for (const dx of [-40, 40]) { ctx.beginPath(); ctx.moveTo(W / 2 + s * 200 + dx, H * 0.24); ctx.lineTo(W / 2 + s * 200 + dx, H * 0.88); ctx.stroke(); }
    ctx.setLineDash([]);
    for (const s of [-1, 1]) { const px = W / 2 + s * 200; inkPath(ctx, [[px - 60, H * 0.3], [px + 60, H * 0.3], [px + 60, H * 0.36], [px, H * 0.4], [px - 60, H * 0.36]], { width: 4, close: true, fill: shade(a, -0.08), color: L }); ctx.fillStyle = '#c9a25a'; ctx.beginPath(); ctx.arc(px, H * 0.375, 9, 0, 7); ctx.fill(); }
    return { gapTop: 70, gapBot: 120, edge: L, buttons: '#c9a25a', sleeve: a, sleeveKind: 'denim', cuff: shade(a, -0.15), real: 'denim', relief: 'denim', lining: '#d9c9a6' };
  },
  bomber(ctx, W, H, C) {   // varsity bomber: contrast ribbed hem, chest letter
    const a = C.outer || '#2c3a5c', L = shade(a, -0.45), rib = C.outerRib || '#e9e4d6';
    ctx.fillStyle = a; ctx.fillRect(0, 0, W, H); fabricize(ctx, W, H, a, { kind: 'cotton', hem: 0.88 });
    ctx.fillStyle = rib; ctx.fillRect(0, H * 0.88, W, H * 0.12); ctx.fillStyle = a; ctx.fillRect(0, H * 0.92, W, H * 0.03);
    if (C.letter) { const px = W / 2 + 190; ctx.font = '900 150px Georgia, serif'; ctx.textAlign = 'center'; ctx.lineWidth = 12; ctx.strokeStyle = rib; ctx.strokeText(C.letter, px, H * 0.48); ctx.fillStyle = C.letterC || '#c8a23a'; ctx.fillText(C.letter, px, H * 0.48); }
    for (const s of [-1, 1]) inkPath(ctx, [[W / 2 + s * 150, H * 0.6], [W / 2 + s * 120, H * 0.82]], { width: 6, color: L });
    return { gapTop: 60, gapBot: 70, edge: L, zip: true, sleeve: C.outerSleeve || rib, sleeveKind: 'leather', cuff: a, real: 'wool', sleeveReal: 'leather', relief: 'wool', sleeveRelief: 'leather', lining: rib };
  },
  cardigan(ctx, W, H, C) {   // long open knit cardigan with patch pockets
    const a = C.outer || '#c9b6e4', L = shade(a, -0.2), Hi = shade(a, 0.3);
    ctx.fillStyle = a; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 60; i++) { const x = (i + 0.5) / 60 * W; ctx.globalAlpha = 0.5; ctx.fillStyle = L; ctx.fillRect(x - 2, 0, 4, H); ctx.globalAlpha = 0.4; ctx.fillStyle = Hi; ctx.fillRect(x + 4, 0, 3, H); }
    ctx.globalAlpha = 1; fabricize(ctx, W, H, a, { kind: 'knit', hem: 0.92, seams: [] });
    for (const s of [-1, 1]) { const px = W / 2 + s * 170; inkPath(ctx, [[px - 70, H * 0.62], [px + 70, H * 0.62], [px + 70, H * 0.84], [px - 70, H * 0.84]], { width: 4, close: true, color: L }); }
    return { gapTop: 110, gapBot: 170, edge: shade(a, -0.3), band: shade(a, -0.08), sleeve: a, sleeveKind: 'knit', cuff: shade(a, -0.1), real: 'knit', relief: 'knit', lining: shade(a, 0.2) };
  },
  varsity(ctx, W, H, C) {   // letterman jacket (ref: Bully3 thumbnail): royal-blue wool body, striped rib hem, snap front, chenille letter patch
    const a = C.outer || '#2348c4', st = C.stripe || '#ffffff', rib = C.outerRib || '#1c2f86', cx = W / 2, L = '#1b2142';
    ctx.fillStyle = a; ctx.fillRect(0, 0, W, H);
    for (const [u, k] of [[0.34, 0.14], [0.66, 0.1]]) { const g = ctx.createLinearGradient(u * W - 90, 0, u * W + 90, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, `rgba(255,255,255,${k})`); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(u * W - 90, 0, 180, H * 0.86); }
    fabricize(ctx, W, H, a, { kind: 'wool', hem: 0, seams: [0.25, 0.75] });
    // striped rib waistband: blue / white / blue / white / blue
    const y0 = H * 0.86; ctx.fillStyle = rib; ctx.fillRect(0, y0, W, H - y0); ctx.fillStyle = st; ctx.fillRect(0, y0 + (H - y0) * 0.3, W, (H - y0) * 0.13); ctx.fillRect(0, y0 + (H - y0) * 0.58, W, (H - y0) * 0.13);
    ctx.fillStyle = 'rgba(0,0,0,0.18)'; for (let i = 0; i < 110; i++) ctx.fillRect(i / 110 * W, y0, 3, H - y0);
    inkPath(ctx, [[0, y0], [W, y0]], { width: 5, color: L });
    // welt pockets with leather trim
    for (const s of [-1, 1]) { inkPath(ctx, [[cx + s * 150, H * 0.58], [cx + s * 195, H * 0.8]], { width: 16, color: C.outerSleeve || '#eceef4' }); inkPath(ctx, [[cx + s * 150, H * 0.58], [cx + s * 195, H * 0.8]], { width: 4, color: L }); }
    // chenille letter on the wearer's left chest: white felt, red outline, stitched edge
    if (C.letter !== '') { const px = cx + 165, py = H * 0.46, ch = C.letter || 'T'; ctx.save(); ctx.font = '900 190px Georgia, "Times New Roman", serif'; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
      ctx.lineWidth = 34; ctx.strokeStyle = C.letterEdge || '#d6283a'; ctx.strokeText(ch, px, py); ctx.lineWidth = 12; ctx.strokeStyle = '#ffffff'; ctx.strokeText(ch, px, py);
      ctx.fillStyle = '#f7f7f4'; ctx.fillText(ch, px, py); ctx.lineWidth = 3; ctx.strokeStyle = L; ctx.setLineDash([6, 5]); ctx.strokeText(ch, px, py); ctx.restore(); }
    return { body: a, gapTop: 56, gapBot: 66, edge: L, sleeve: C.outerSleeve || '#e4e6ec', sleeveKind: 'leather', cuff: rib, real: 'wool', sleeveReal: 'leather', forceReal: true, relief: 'wool', sleeveRelief: 'leather', lining: rib, reliefScale: 0.3,
      snaps: '#f4f4f6', stripeCuff: st, collar: rib, collarStripe: st, bulk: 1.12, sleeveBulk: 1.25 };
  },
  gloss(ctx, W, H, C) {   // shiny nylon jacket (Theo): clean blue, soft vertical sheen bands, navy rib collar/hem, chest zip pocket, inked seams
    const a = C.outer || '#2a63d4', rib = C.outerRib || '#1a2b5c', cx = W / 2, L = '#1b2142';
    ctx.fillStyle = a; ctx.fillRect(0, 0, W, H);
    for (const [u, k] of [[0.36, 0.22], [0.64, 0.16], [0.12, 0.1], [0.88, 0.1]]) { const g = ctx.createLinearGradient(u * W - 70, 0, u * W + 70, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, `rgba(255,255,255,${k})`); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(u * W - 70, 0, 140, H); }
    ctx.fillStyle = rib; ctx.fillRect(0, H * 0.88, W, H * 0.12); ctx.fillStyle = shade(rib, 0.2); for (let i = 0; i < 90; i++) ctx.fillRect(i / 90 * W, H * 0.88, 4, H * 0.12);
    for (const x of [0.25, 0.75]) inkPath(ctx, [[W * x, 0], [W * x, H * 0.88]], { width: 4, color: L });
    for (const s of [-1, 1]) { inkPath(ctx, [[cx + s * 150, H * 0.05], [cx + s * 330, H * 0.3]], { width: 4, color: L }); inkPath(ctx, [[cx + s * 130, H * 0.62], [cx + s * 175, H * 0.84]], { width: 7, color: L }); }
    inkPath(ctx, [[cx + 170, H * 0.3], [cx + 290, H * 0.3]], { width: 7, color: '#9aa3b4' }); ctx.fillStyle = '#d8dde6'; ctx.fillRect(cx + 282, H * 0.29, 12, 30);
    ctx.save(); ctx.font = '700 40px Arial'; ctx.fillStyle = '#ffffff'; ctx.globalAlpha = 0.9; ctx.fillText('W', cx - 300, H * 0.3); ctx.restore();
    return { gapTop: 70, gapBot: 95, edge: L, zip: true, sleeve: a, sleeveKind: 'gloss', cuff: rib, real: 'gloss', forceReal: true, relief: 'wool', lining: rib, reliefScale: 0.35 };
  },
  leather(ctx, W, H, C) { return OVER.leatherBrown(ctx, W, H, { ...C, outer: C.outer || '#211b19', lining: C.lining || '#5a4a40' }); },
  leatherBrown(ctx, W, H, C) {   // the ref professor's jacket: mottled worn leather, soft seams, slash pockets, painted crease shading
    const a = C.outer || '#5b3d27';
    leatherPaint(ctx, W, H, a, {});
    const dk = shade(a, -0.38), lt = shade(a, 0.28), cx = W / 2;
    for (const s of [-1, 1]) {   // slash pockets with a welt + soft shadow
      ctx.save(); ctx.filter = 'blur(2px)'; ctx.strokeStyle = dk; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(cx + s * 160, H * 0.6); ctx.lineTo(cx + s * 215, H * 0.8); ctx.stroke(); ctx.restore();
      ctx.strokeStyle = lt + '99'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx + s * 166, H * 0.6); ctx.lineTo(cx + s * 221, H * 0.8); ctx.stroke(); }
    ctx.fillStyle = dk; ctx.fillRect(0, H * 0.9, W, H * 0.1); ctx.fillStyle = shade(a, -0.2); for (let i = 0; i < 80; i++) ctx.fillRect(i / 80 * W, H * 0.9, 5, H * 0.1);   // waistband
    for (const s of [-1, 1]) { const g = ctx.createLinearGradient(cx + s * 140, 0, cx + s * 260, 0); g.addColorStop(0, lt + '55'); g.addColorStop(1, lt + '00'); ctx.fillStyle = g; ctx.fillRect(Math.min(cx + s * 140, cx + s * 260), 0, 120, H * 0.9); }   // worn lighter along the front
    return { bulk: 1.16, sleeveBulk: 1.3, gapTop: 70, gapBot: 82, edge: dk, sleeve: a, sleeveKind: 'leatherPaint', cuff: dk, real: 'leather', relief: 'leather', reliefScale: 0.22, lining: C.lining || '#d9c09a' };
  },
};

// clear the front opening of an over-layer canvas and ink / band its edges
export function cutOpening(ctx, W, H, o) {
  const cx = W / 2;
  ctx.save(); ctx.globalCompositeOperation = 'destination-out'; ctx.globalAlpha = 1; ctx.fillStyle = '#000';
  ctx.beginPath(); ctx.moveTo(cx - o.gapTop, 0); ctx.lineTo(cx + o.gapTop, 0); ctx.lineTo(cx + o.gapBot, H); ctx.lineTo(cx - o.gapBot, H); ctx.closePath(); ctx.fill(); ctx.restore();
  for (const s of [-1, 1]) {
    const p0 = [cx + s * o.gapTop, 0], p1 = [cx + s * o.gapBot, H];
    if (o.band) inkPath(ctx, [[p0[0] + s * 22, 0], [p1[0] + s * 22, H]], { width: 40, color: o.band });
    if (o.zip) { inkPath(ctx, [[p0[0] + s * 6, 0], [p1[0] + s * 6, H]], { width: 7, color: o.real === 'leather' ? '#6e737c' : '#a7adb8' });
      if (o.real === 'leather') { ctx.fillStyle = '#c4c8d0'; for (let y = 4; y < H; y += 9) { const t = y / H, x = p0[0] + (p1[0] - p0[0]) * t + s * 6; ctx.fillRect(x - 3, y, 6, 3); } } }
    inkPath(ctx, [p0, p1], { width: 8, color: '#1b2142' });   // inked front edge (ref)
  }
  if (o.snaps) for (let k = 0; k < 5; k++) { const t = 0.12 + k * 0.17, x = cx - (o.gapTop + (o.gapBot - o.gapTop) * t) - 30; ctx.fillStyle = o.snaps; ctx.beginPath(); ctx.arc(x, H * t, 15, 0, 7); ctx.fill(); ctx.strokeStyle = '#1b2142'; ctx.lineWidth = 4; ctx.stroke(); ctx.fillStyle = '#c9ccd4'; ctx.beginPath(); ctx.arc(x - 3, H * t - 3, 5, 0, 7); ctx.fill(); }
  if (o.buttons) for (let k = 0; k < 6; k++) { const t = 0.12 + k * 0.15, x = cx - (o.gapTop + (o.gapBot - o.gapTop) * t) - 26; ctx.fillStyle = o.buttons; ctx.beginPath(); ctx.arc(x, H * t, 10, 0, 7); ctx.fill(); ctx.strokeStyle = '#00000055'; ctx.lineWidth = 2; ctx.stroke(); }
}

// sleeve canvas for an over-layer (plaid / denim / knit / leather), with elbow creases
export function overSleeveTex(o, at) {
  return canvasTex(256, 512, (ctx, W, H) => {
    const a = o.sleeve; ctx.fillStyle = a; ctx.fillRect(0, 0, W, H);
    if (o.sleeveKind === 'plaid') { const b = shade(a, -0.45); ctx.globalAlpha = 0.55; ctx.fillStyle = b; for (let x = 0; x < W; x += 48) ctx.fillRect(x, 0, 20, H); for (let y = 0; y < H; y += 48) ctx.fillRect(0, y, W, 20); ctx.globalAlpha = 1; }
    if (o.sleeveKind === 'knit') { ctx.globalAlpha = 0.45; ctx.fillStyle = shade(a, -0.2); for (let i = 0; i < 18; i++) ctx.fillRect((i + 0.5) / 18 * W - 2, 0, 4, H); ctx.globalAlpha = 1; }
    fabricize(ctx, W, H, a, { kind: o.sleeveKind === 'denim' ? 'denim' : o.sleeveKind === 'plaid' ? 'flannel' : 'cotton', seams: [0.0], hem: 0, collarAO: false });
    if (o.sleeveKind === 'gloss') { const g = ctx.createLinearGradient(0, 0, W, 0); g.addColorStop(0.35, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,0.2)'); g.addColorStop(0.65, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
    if (o.sleeveKind === 'leatherPaint') { leatherPaint(ctx, W, H, a, { sleeve: true, seed: at === 'top' ? 31 : 32 }); inkSleeve(ctx, W, H, a, at); return; }
    if (o.sleeveKind === 'leatherBlack') {
      resetSeed(3);
      for (let i = 0; i < 7; i++) { const y = H * (0.25 + rand() * 0.6); inkPath(ctx, [[W * 0.25, y], [W * 0.5, y + 8], [W * 0.75, y - 2]], { width: 3, color: '#050507' }); inkPath(ctx, [[W * 0.27, y + 4], [W * 0.5, y + 12], [W * 0.73, y + 2]], { width: 1.5, color: '#3a3a42' }); }
      if (at === 'top') inkPath(ctx, [[W * 0.5, H * 0.75], [W * 0.5, H]], { width: 7, color: '#9aa0aa' });
    }
    if (o.sleeveKind === 'leather') { const g = ctx.createLinearGradient(0, 0, W, 0); g.addColorStop(0.3, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,0.18)'); g.addColorStop(0.7, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
    resetSeed(at === 'bottom' ? 7 : 8); const L = shade(a, -0.4), y0 = at === 'bottom' ? H * 0.8 : H * 0.14;
    inkSleeve(ctx, W, H, a, at);
  });
}
