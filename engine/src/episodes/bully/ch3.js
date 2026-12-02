// CHAPTER 3 (M042-M057): the bus. The deal (2D contract card), the cover story (file card), Rule One (red card),
// "Jake has never talked less in his life", "Got it." -> she talks the whole ride (word counter).
import * as THREE from 'three';
import { P, V, PI, sm } from './kit.js';
import { ease, seg, clamp01, setExpr } from '../../director.js';
import { XC, title, words, line, chip, check, arrow, head, dotsRow, ease as xease, seg as xseg } from './explain.js';

export default function (K, ctx, shot, H) {
  const { C, sets, D, U, Pr } = K, { T, at, word, E } = H;
  const { mc, jackieJ } = C;
  const BU = sets.bus, ox = BU.origin.x, Z = BU.seatZ(4);
  const JX = -3.12, MX = -1.88;
  const seated = (c, t, { jex = 'smile', mex = 'neutral', jTalk = false, mLook = 0, jLook = 0 } = {}) => {
    const sway = Math.sin(t * 2.1) * 1.2;
    K.sit(jackieJ, V(ox + JX, 0, Z + 0.12), 0, 0.95, { head: [4 + (jTalk ? Math.sin(t * 7) * 4 : 0), jLook, sway], shoulder_L: [-20, 0, 12], elbow_L: [-70, 0, 0], shoulder_R: [jTalk ? -60 + Math.sin(t * 5) * 25 : -20, 0, -12], elbow_R: [jTalk ? -90 : -70, 0, 0] }, t);
    K.sit(mc, V(ox + MX, 0, Z + 0.12), 0, 0.95, { head: [6, mLook, -sway], shoulder_L: [-20, 0, 10], elbow_L: [-70, 0, 0], shoulder_R: [-20, 0, -10], elbow_R: [-70, 0, 0] }, t);
    setExpr(c, jackieJ, jex); setExpr(c, mc, mex);
  };
  const twoShotCam = (r = 4) => K.cam([-2.35, 3.25, Z + 3.7], [-2.5, 2.55, Z], 40, r, [-2.4, 3.2, Z + 3.25], [-2.5, 2.55, Z], 38, r + 1);
  const dim = (c, k) => { c.look.exposure = 1 - 0.38 * k; c.look.sat = 1 - 0.3 * k; };

  // ===== 24  "On the bus, you make a deal." bus interior WS down the aisle (town scrolling past), push toward the pair
  shot(T('M042'), { cam: K.cam([-0.6, 5.6, Z + 9.0], [-2.5, 2.6, Z], 42, -4, [-1.0, 5.3, Z + 6.8], [-2.5, 2.6, Z], 40, -5), ease: ease.inOutSine,
    setup() { K.stage('bus'); },
    update(c, u, t) { seated(c, t, { jex: 'smile', mex: 'neutral' }); } });
  // ===== 25  "You'll get her through the week. In return, she owes you one honest answer." -> THE DEAL card over the dimmed two-shot
  const dealT0 = word('M043', 'get') - 0.2;
  const DEAL = (withQuotes) => ({ title: 'THE DEAL 🤝', color: '#2f6fd6', lines: [
        { k: 'YOU', text: 'get her through the week', t: word('M043', 'get') },
        { k: 'SHE', text: 'owes you <b>ONE</b> honest answer', t: word('M044', 'owes') },
        ...(withQuotes ? [{ k: 'Q', text: '<span class="hand">"Why me? Every Friday. For three years."</span>', t: -1 }] : [])],
        stamp: { text: 'DEAL', t: T('M049') + 0.05 }, sig: [['~Pencil', T('M049') + 0.2, 8], ['~Jackie', T('M049') + 0.35, 34]] });
  shot(T('M043'), { cam: twoShotCam(4), ease: ease.lin,
    setup() { K.stage('bus'); },
    update(c, u, t) { seated(c, t, { jex: 'smile', mex: 'neutral' }); c.lipTarget = null;
      const wGet = word('M043', 'get'), wOwes = word('M044', 'owes');
      U.X.show(t, dealT0, T('M045') - 0.12, (g, t) => {
        title(g, 'THE DEAL', t, dealT0 + 0.1);
        head(g, 500, 500, 120, 'mc', t, dealT0 + 0.3, { bob: 6 }); head(g, 1420, 500, 120, 'jackie', t, dealT0 + 0.45, { mood: 'smile', bob: 6 });
        chip(g, 'YOU', 500, 700, t, wGet - 0.15, { color: XC.orange }); chip(g, 'HER', 1420, 700, t, wGet - 0.05, { color: XC.blue });
        line(g, 'gets her through the week', 960, 360, t, wGet, { size: 44 }); dotsRow(g, 960, 300, 5, t, wGet + 0.5, 0.12, { r: 9 });
        arrow(g, 660, 420, 1255, 420, t, wGet + 0.1, 'rgba(255,162,76,0.85)');
        arrow(g, 1255, 580, 660, 580, t, wOwes + 0.1, 'rgba(247,195,78,0.9)');
        words(g, [{ text: 'owes', at: wOwes }, { text: 'ONE', at: wOwes + 0.25, color: XC.gold }, { text: 'honest answer', at: wOwes + 0.45 }], 960, 640, t, { size: 44 });
      }); } });
  // ===== 25b "To what?" -> Jackie, turned to you, her face (over the seat in front, no overlap)
  shot(T('M045') - 0.1, { cam: K.cam([-2.05, 2.95, Z + 1.85], [-3.1, 2.55, Z + 0.1], 52, -4, [-2.1, 2.93, Z + 1.75], [-3.1, 2.55, Z + 0.1], 50, -5), ease: ease.lin,
    setup() { K.stage('bus'); },
    update(c, u, t) { seated(c, t, { jLook: 35, mLook: -25, jex: { eyes: 'half', brows: 'skeptical', mouth: 'flat' }, mex: 'neutral' }); c.lipTarget = jackieJ; } });
  // ===== 25c "Why me. Every Friday. For three years." -> you, turned to her, your face
  shot(T('M046') - 0.1, { cam: K.cam([-2.7, 2.95, Z + 1.85], [-1.85, 2.6, Z + 0.1], 52, 4, [-2.68, 2.93, Z + 1.75], [-1.85, 2.6, Z + 0.1], 50, 5), ease: ease.lin,
    setup() { K.stage('bus'); },
    update(c, u, t) { seated(c, t, { jLook: 30, mLook: -35, jex: { eyes: 'wide', brows: 'worried', mouth: 'flat' }, mex: t > T('M048') ? { eyes: 'half', brows: 'angry', mouth: 'flat' } : { eyes: 'half', brows: 'neutral', mouth: 'flat' } }); c.lipTarget = mc;
      if (t > T('M047')) K.tag(c, 'fri', mc, 'every Friday', '× 3 years', T('M047') + 0.1, 'red', 0.45, 4); } });
  // ===== 25d "Deal." -> both faces, she shakes on it, DEAL stamp
  shot(T('M049') - 0.15, { cam: K.cam([-2.5, 2.98, Z + 1.9], [-2.5, 2.7, Z + 0.1], 62, 3, [-2.5, 2.96, Z + 1.8], [-2.5, 2.7, Z + 0.1], 60, 4), ease: ease.lin,
    setup() { K.stage('bus'); },
    update(c, u, t) { seated(c, t, { jLook: 30, mLook: -25, jex: { eyes: 'happy', brows: 'raised', mouth: 'smile' }, mex: { eyes: 'half', brows: 'raised', mouth: 'smirk' } }); c.lipTarget = jackieJ;
      if (t > T('M049') + 0.1) K.stamp('DEAL 🤝<small>signed on the bus</small>', clamp01((t - T('M049') - 0.1) / 0.2)); } });
  shot(T('M050'), { cam: twoShotCam(-4), ease: ease.lin,
    setup() { K.stage('bus'); },
    update(c, u, t) { seated(c, t, { jex: 'smile', mex: 'neutral' });
      const t0 = T('M050') - 0.05, rows = [['shadow student', word('M050', 'shadow')], ['thinking about transferring', word('M050', 'transferring')], ['follows you for one week', word('M050', 'following')]];
      U.X.show(t, t0, T('M051') - 0.05, (g, t) => {
        title(g, 'COVER STORY', t, t0 + 0.1);
        head(g, 470, 520, 135, 'jackie', t, t0 + 0.3, { mood: 'smile', bob: 5 }); chip(g, 'JACKIE', 470, 735, t, t0 + 0.5, { color: XC.blue, size: 40 });
        rows.forEach(([txt, at], i) => { const y = 400 + i * 150; check(g, 820, y, t, at + 0.35); line(g, txt, 880, y, t, at, { size: 50, align: 'left' }); });
      }); } });
  // ===== 27  "And one rule. Rule one: don't draw attention. Talk as little as possible. If anyone figures out who she is, it's over." RULE ONE card
  shot(T('M051'), { cam: twoShotCam(6), ease: ease.lin,
    setup() { K.stage('bus'); },
    update(c, u, t) { seated(c, t, { jex: { eyes: 'open', brows: 'raised', mouth: 'flat' }, mex: { eyes: 'half', brows: 'angry', mouth: 'flat' } });
      const t0 = T('M051') - 0.05, wOver = word('M054', 'over');
      U.X.show(t, t0, E('M054') + 0.15, (g, t) => {
        title(g, 'RULE  ONE', t, t0 + 0.1, { color: XC.coral });
        const rows = [['🙈', "don't draw attention", word('M052', 'don')], ['🤐', 'talk as little as possible', word('M053', 'talk')]];
        rows.forEach(([ic, txt, at], i) => { const y = 330 + i * 140, k = xease.back(xseg(t, at - 0.1, at + 0.3));
          chip(g, String(i + 1), 570, y, t, at - 0.1, { size: 44, color: XC.coral });
          line(g, txt, 640, y, t, at, { size: 54, align: 'left' }); });
        line(g, 'if anyone finds out who she is...', 960, 610, t, word('M054', 'if'), { size: 46, color: XC.violet });
        const ko = xseg(t, wOver - 0.05, wOver + 0.25); if (ko > 0) { const sh = (1 - ko) * Math.sin(t * 70) * 14;
          g.save(); g.translate(960 + sh, 750); g.scale(0.6 + 0.4 * xease.back(ko), 0.6 + 0.4 * xease.back(ko)); g.globalAlpha = ko;
          g.font = "700 120px 'Fredoka', sans-serif"; g.letterSpacing = '10px'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = XC.coral; g.shadowBlur = 30; g.fillStyle = XC.coral; g.fillText("IT'S OVER", 0, 0); g.shadowBlur = 0; g.fillText("IT'S OVER", 0, 0); g.restore(); }
      }); } });
  // ===== 28  "Jake has never talked less in his life." two-shot from the side, MC side-eye, she nods (zipping her lips)
  shot(T('M055'), { cam: K.cam([1.0, 3.4, Z + 1.8], [-2.5, 2.5, Z + 0.1], 42, -6, [0.8, 3.35, Z + 2.0], [-2.5, 2.5, Z + 0.1], 40, -7), ease: ease.lin,
    setup() { K.stage('bus'); },
    update(c, u, t) { seated(c, t, { jex: { eyes: 'happy', brows: 'raised', mouth: 'tiny' }, mex: { eyes: 'half', brows: 'skeptical', mouth: 'flat' }, mLook: 26, jLook: -10 });
      K.tag(c, 'never', jackieJ, 'Jake: has never talked less', '(ever)', word('M055', 'never'), 'yel', 0.45, 3); } });
  // ===== 29  "'Got it,' she says." MS on Jackie, finger-guns / thumbs up
  shot(T('M056'), { cam: K.cam([-1.6, 3.6, Z + 4.4], [-2.8, 2.45, Z], 38, 6, [-1.7, 3.55, Z + 4.0], [-2.8, 2.45, Z], 36, 7), ease: ease.out,
    setup() { K.stage('bus'); },
    update(c, u, t) { seated(c, t, { jex: { eyes: 'wink', brows: 'raised', mouth: 'grin' } }); c.lipTarget = jackieJ;
      K.sit(jackieJ, V(ox + JX, 0, Z + 0.12), 0, 0.95, { shoulder_R: [-80, 0, -30], elbow_R: [-70, 0, 0], shoulder_L: [-20, 0, 12], elbow_L: [-70, 0, 0], head: [-2, 0, 6] }, t); } });
  // ===== 30  "Then she talks for the whole rest of the bus ride." WS: she never stops, MC stares out of the window; word counter rockets
  const talkT0 = word('M057', 'talks');
  shot(T('M057'), { cam: K.cam([-0.3, 4.4, Z + 4.4], [-2.6, 2.4, Z], 42, 4, [-0.5, 4.3, Z + 3.9], [-2.6, 2.4, Z], 40, 5), ease: ease.lin,
    setup() { K.stage('bus'); },
    update(c, u, t) { seated(c, t, { jex: { eyes: 'happy', brows: 'raised', mouth: 'D' }, mex: { eyes: 'flat', brows: 'neutral', mouth: 'flat' }, jTalk: true, mLook: -38, jLook: 18 });
      c.lipTarget = null; jackieJ.lipSync = 0.25 + 0.25 * Math.abs(Math.sin(t * 13)) + 0.2 * Math.abs(Math.sin(t * 7.3));
      const n = Math.round(Math.pow(clamp01((t - talkT0) / 2.4), 2.2) * 4812) + 3;
      U.hud({ label: 'words since "talk as little as possible"', value: n.toLocaleString(), sub: n > 2000 ? 'and counting' : '' }, t, talkT0);
      const p = D.proj(K.head(jackieJ, 0.4));
      D.add((g, ww, h) => { g.strokeStyle = '#10142a'; g.lineWidth = h * 0.004; for (let i = 0; i < 3; i++) { const ph = (t * 1.6 + i / 3) % 1; g.globalAlpha = 1 - ph; g.beginPath(); for (let k = 0; k <= 20; k++) { const x = p.x + h * 0.05 + ph * h * 0.18 + k * h * 0.006, y = p.y - h * 0.08 - ph * h * 0.05 + Math.sin(k * 1.2 + t * 12) * h * 0.008; k ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); } });
      if (t > talkT0 + 1.0) { const q = D.proj(K.head(mc, 0.3)); D.add(D.mark(q.x + 60, q.y - 50, 0.06, '...', (t - talkT0 - 1) / 0.3, '#ffffff')); } } });
}
