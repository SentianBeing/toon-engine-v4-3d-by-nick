// Explainer: Schrödinger's cat (2D). render(ctx, t) draws one frame at time t (seconds).
import { PAL, purpleBg, vignette, wordLine, pill, callout, subtitle, makeChunks, dotsRow, softLight, seg, ease, lerp, clamp01 } from '../core.js';
import { drawMC, drawCat, walkPose } from '../chars2d.js';
import { drawBox, drawAtom, drawDetector, drawHammer, drawVial, spark } from '../props2d.js';

export const DURATION = 27.2;
export const LINES = [
  { text: 'Imagine a cat sealed inside a box.', start: 0.3, end: 3.6 },
  { text: 'Inside: a radioactive atom, a detector, and a vial of poison.', start: 3.9, end: 8.4 },
  { text: 'If the atom decays, the detector trips the hammer, and the vial breaks.', start: 8.6, end: 12.6 },
  { text: "There's exactly a fifty-fifty chance.", start: 12.8, end: 15.8 },
  { text: 'Until someone looks, physics says the cat is alive and dead at once.', start: 16.0, end: 20.4 },
  { text: 'So you open the box...', start: 20.6, end: 23.3 },
  { text: 'and reality picks just one answer.', start: 23.7, end: 26.6 },
];
const CHUNKS = makeChunks(LINES);

const BOX = { x: 1180, y: 880, w: 560, h: 380 };
const ATOM = [1360, 600], DET = [1355, 790], HAM = [1150, 600], VIAL = [1170, 868], CATIN = [1010, 868];

export function render(ctx, t) {
  purpleBg(ctx, t, { glowX: 1100, glowY: 520 });

  // ---------- state by time ----------
  const lid = t < 2.5 ? 1 : t < 20.6 ? 1 - ease.inOut(seg(t, 2.5, 3.0)) : ease.out(seg(t, 22.2, 22.9));
  const xray = t < 12.8 ? ease.inOut(seg(t, 3.9, 4.5)) : t < 16 ? 1 - ease.inOut(seg(t, 12.8, 13.3)) : t < 20.6 ? 0.85 * ease.inOut(seg(t, 16.2, 16.8)) : 0.85 * (1 - seg(t, 20.6, 21.2));
  const inside = t >= 3.9 && t < 21.2;
  // chain reaction (what-if demo) and reset
  const flash = t > 9.1 && t < 9.5 ? 1 - seg(t, 9.1, 9.5) : 0;
  const sparkK = seg(t, 9.25, 9.85);
  const needle = t < 9.85 ? 0 : t < 12.2 ? Math.min(1, seg(t, 9.85, 10.05) + Math.sin(t * 40) * 0.05) : 0;
  const click = t > 9.85 && t < 10.4 ? 1 - seg(t, 9.85, 10.4) : 0;
  const swingK = t >= 10.25 && t < 12.2 ? Math.min(1, (t - 10.25) / 0.25) ** 2 : 0;
  const broken = t >= 10.5 && t < 12.2 ? seg(t, 10.5, 11.4) : 0;
  const rewindFlash = t > 12.1 && t < 12.5 ? Math.sin(seg(t, 12.1, 12.5) * Math.PI) : 0;

  // ---------- box with interior ----------
  const catState = (t >= 10.5 && t < 12.2) ? 'scared' : 'alive';
  const blink = (t % 3.1) < 0.12 ? 1 : 0;
  const superK = seg(t, 16.3, 16.9) * (1 - seg(t, 20.6, 21.0));
  const inner = () => {
    // soft interior light
    softLight(ctx, BOX.x, BOX.y - 200, 420, 'rgba(255,214,150,0.35)', inside ? 1 : 0.3);
    if (t >= 2.0 && t < 23.9) {
      const drop = t < 2.4 ? ease.in2(seg(t, 2.0, 2.4)) : 1;
      const cy = lerp(BOX.y - BOX.h - 60, CATIN[1], drop);
      if (superK > 0) {
        const j = Math.sin(t * 37) * 6, flick = 0.5 + 0.5 * Math.sin(t * 9.0);
        drawCat(ctx, { x: CATIN[0] - 6 + j, y: cy, s: 0.95, state: 'alive', t, alpha: 0.35 + 0.4 * flick, tint: '#8fe6ff' });
        drawCat(ctx, { x: CATIN[0] + 6 - j, y: cy, s: 0.95, state: 'dead', t, alpha: 0.35 + 0.4 * (1 - flick), tint: '#ff8fd0' });
      } else drawCat(ctx, { x: CATIN[0], y: cy, s: 0.95, state: catState, blink, t });
    }
    if (inside) {
      const a1 = ease.out(seg(t, 4.4, 4.8)), a2 = ease.out(seg(t, 5.5, 5.9)), a3 = ease.out(seg(t, 6.6, 7.0));
      if (a1) drawAtom(ctx, { x: ATOM[0], y: ATOM[1], s: 0.72 * (0.6 + 0.4 * a1), t, flash, alpha: a1 });
      if (a2) { ctx.save(); ctx.globalAlpha = a2; drawDetector(ctx, { x: DET[0], y: DET[1], s: 0.78, needle, click }); ctx.restore(); }
      if (a3) { ctx.save(); ctx.globalAlpha = a3; drawHammer(ctx, { x: HAM[0], y: HAM[1], s: 1.1, swing: swingK }); drawVial(ctx, { x: VIAL[0], y: VIAL[1], s: 0.85, broken, t }); ctx.restore(); }
      spark(ctx, ATOM, [DET[0] - 110, DET[1] - 20], sparkK);
    }
  };
  drawBox(ctx, { x: BOX.x, y: BOX.y, w: BOX.w, h: BOX.h, lid, xray, inner, glowIn: t > 22.2 && t < 24 ? ease.inOut(seg(t, 22.2, 23.3)) : 0 });

  // cat hopping in from the right (outside the box)
  if (t < 2.0) {
    const k = seg(t, 0.3, 2.0), hop = Math.abs(Math.sin(k * Math.PI * 3)) * 70;
    const x = lerp(1760, 1080, ease.inOut(k)), y = lerp(880, BOX.y - BOX.h - 60, ease.in2(seg(t, 1.6, 2.0))) - hop * (1 - seg(t, 1.6, 2.0));
    drawCat(ctx, { x, y, s: 0.95, state: 'alive', t, flip: -1, blink });
  }
  // cat leaps out alive at the end
  if (t >= 23.9) {
    const k = seg(t, 23.9, 24.6), x = lerp(CATIN[0], 1060, ease.out(k)), y = lerp(BOX.y - 120, 900, k) - Math.sin(k * Math.PI) * 300;
    drawCat(ctx, { x, y, s: 1.05, state: k < 1 ? 'alive' : 'happy', t, flip: -1 });
    if (k >= 1) pill(ctx, 'ALIVE!', 1250, 520, t, 24.8, { color: PAL.mint, size: 46 });
  }

  // ---------- the MC ----------
  let mx = 430, pose = { head: Math.sin(t * 1.1) * 0.03, bob: Math.abs(Math.sin(t * 2)) * 3 }, face = { eyes: 'ring', mouth: 'smile', look: [0.7, 0] };
  if (t >= 3.9 && t < 8.6) { pose = { ...pose, armR: [1.75 * ease.out(seg(t, 4.3, 4.7)), 0.15] }; face = { eyes: 'ring', mouth: 'o', brows: 'raised', look: [1, -0.3] }; }
  if (t >= 8.6 && t < 12.8) { const fl = t > 10.5 && t < 11.6; pose = { ...pose, lean: fl ? -0.08 : 0, armL: fl ? [0.9, -1.9] : [0.12, -0.15], armR: fl ? [-0.9, 1.9] : [-0.12, 0.15] }; face = fl ? { eyes: 'wide', mouth: 'O', brows: 'worried', look: [1, 0], sweat: true } : { eyes: 'ring', mouth: 'flat', brows: 'neutral', look: [1, 0] }; }
  if (t >= 12.8 && t < 16) { pose = { ...pose, armR: [0.35, -2.9], head: 0.08 * Math.sin(t * 3) }; face = { eyes: 'half', mouth: 'flat', brows: 'raised', look: [0.8, -0.4] }; }
  if (t >= 16 && t < 20.6) { pose = { ...pose, armL: [3.0, 0.9], head: -0.1 }; face = { eyes: 'ring', mouth: 'wavy', brows: 'worried', look: [1, -0.2] }; }
  if (t >= 20.6 && t < 23.6) {
    const k = seg(t, 20.6, 21.9); mx = lerp(430, 760, ease.inOut(k));
    pose = k < 1 ? { ...walkPose(t * 7) } : { armR: [1.5 * ease.out(seg(t, 21.9, 22.3)), -0.3], armL: [0.2, -0.1] };
    face = { eyes: t > 22.6 ? 'wide' : 'ring', mouth: t > 22.6 ? 'O' : 'flat', brows: 'raised', look: [1, -0.2] };
  }
  if (t >= 23.6) { mx = 760; pose = { armL: [-2.6, 0.6], armR: [2.6, -0.6], bob: Math.abs(Math.sin(t * 5)) * 10 }; face = { eyes: 'happy', mouth: 'grin', brows: 'raised', blush: 1 }; }
  drawMC(ctx, { x: mx, y: 900, s: 1.08, pose, face });
  // confused question marks
  if (t >= 16.6 && t < 20.6) for (let i = 0; i < 3; i++) {
    const k = ease.back(seg(t, 16.8 + i * 0.4, 17.2 + i * 0.4)); if (k <= 0) continue;
    ctx.save(); ctx.translate(mx - 80 + i * 70, 330 - i * 30 + Math.sin(t * 3 + i) * 8); ctx.scale(k, k); ctx.font = "70px 'Archivo Black', sans-serif"; ctx.textAlign = 'center';
    ctx.fillStyle = PAL.cream; ctx.shadowColor = PAL.cream; ctx.shadowBlur = 16; ctx.fillText('?', 0, 0); ctx.restore();
  }

  // ---------- labels / callouts ----------
  const head = (words, a, b) => { const fade = 1 - seg(t, b - 0.3, b); if (t >= a && t < b) wordLine(ctx, words, 960, 110, t, { size: 48, dots: true, alpha: fade }); };
  head([{ text: 'CAT', at: 0.5 }, { text: 'BOX', at: 1.4 }, { text: 'SEALED', at: 2.9, color: PAL.coral }], 0, 3.9);
  head([{ text: 'INSIDE THE BOX', at: 4.0 }], 3.9, 8.6);
  if (t >= 4.2 && t < 8.6) {
    const f = 1 - seg(t, 8.3, 8.6); ctx.save(); ctx.globalAlpha = f;
    callout(ctx, [ATOM[0] + 60, ATOM[1] - 40], [1640, 420], 'ATOM', t, 4.6, { color: PAL.gold });
    callout(ctx, [DET[0] + 60, DET[1] - 40], [1700, 640], 'DETECTOR', t, 5.6);
    callout(ctx, [VIAL[0] - 30, VIAL[1] - 90], [700, 330], 'POISON', t, 6.8, { color: PAL.mint });
    ctx.restore();
  }
  head([{ text: 'IF IT DECAYS', at: 8.7, color: PAL.coral }, { text: 'CLICK', at: 9.9 }, { text: 'SMASH', at: 10.5, color: PAL.coral }], 8.6, 12.8);
  if (t >= 8.6 && t < 12.6) {    // dashed "what-if" frame around the box
    ctx.save(); ctx.globalAlpha = seg(t, 8.6, 9.0) * (1 - seg(t, 12.2, 12.6)); ctx.setLineDash([22, 16]); ctx.lineWidth = 4; ctx.strokeStyle = PAL.coral;
    ctx.beginPath(); ctx.roundRect(BOX.x - BOX.w / 2 - 40, BOX.y - BOX.h - 120, BOX.w + 150, BOX.h + 150, 30); ctx.stroke();
    ctx.setLineDash([]); ctx.font = "30px 'Archivo Black', sans-serif"; ctx.fillStyle = PAL.coral; ctx.fillText('WHAT IF...', BOX.x - BOX.w / 2 - 20, BOX.y - BOX.h - 85); ctx.restore();
  }
  head([{ text: 'FIFTY', at: 12.9 }, { text: 'FIFTY', at: 13.4 }], 12.8, 16.0);
  if (t >= 12.8 && t < 16) {
    const f = 1 - seg(t, 15.7, 16.0), sw = Math.sin(t * 6) > 0;
    ctx.save(); ctx.globalAlpha = f;
    drawAtom(ctx, { x: BOX.x + 30, y: 300, s: 0.6 * ease.back(seg(t, 13.0, 13.4)), t, flash: sw ? 0.15 : 0 });
    pill(ctx, 'DECAYS  50%', BOX.x - 240, 420, t, 13.6, { color: sw ? PAL.coral : 'rgba(246,230,200,0.55)', size: 34 });
    pill(ctx, "DOESN'T  50%", BOX.x + 300, 420, t, 13.9, { color: !sw ? PAL.mint : 'rgba(246,230,200,0.55)', size: 34 });
    ctx.restore();
  }
  head([{ text: 'ALIVE', at: 16.4, color: PAL.mint }, { text: '+', at: 16.9 }, { text: 'DEAD', at: 17.3, color: PAL.coral }], 16.0, 20.6);
  pill(ctx, 'SUPERPOSITION', 1180, 230, t, 18.2, { color: PAL.gold, size: 40, out: 20.3 });
  head([{ text: 'OBSERVE', at: 20.9, color: PAL.gold }, { text: '→', at: 23.9 }, { text: 'ONE ANSWER', at: 24.2, color: PAL.mint }], 20.6, DURATION + 1);
  if (t > 25.2) dotsRow(ctx, 960, 200, 5, t, 25.3, 0.14);

  // ---------- light burst when the box opens, rewind flash ----------
  if (t > 22.6 && t < 24.2) { const a = t < 23.5 ? seg(t, 22.6, 23.5) ** 2 : 1 - seg(t, 23.5, 24.2); ctx.fillStyle = `rgba(255,248,232,${a})`; ctx.fillRect(0, 0, 1920, 1080); }
  if (rewindFlash > 0) { ctx.fillStyle = `rgba(246,230,200,${rewindFlash * 0.85})`; ctx.fillRect(0, 0, 1920, 1080); }

  vignette(ctx, 0.5);
  subtitle(ctx, CHUNKS, t);
  // fade in/out
  const fade = Math.max(1 - seg(t, 0, 0.3), seg(t, DURATION - 0.4, DURATION));
  if (fade > 0) { ctx.fillStyle = `rgba(14,9,24,${fade})`; ctx.fillRect(0, 0, 1920, 1080); }
}
