// CHAPTER 2 (M022-M041): the knock, Mom, "Honey. There's a girl here. For you.", "J... Jackie.", nine pancakes,
// the thrift store (XXL, the duck sweater), $11 at the counter, "Lunch money?" "Lunch money."
import * as THREE from 'three';
import { P, V, PI, sm } from './kit.js';
import { ease, seg, clamp01, setExpr } from '../../director.js';

export default function (K, ctx, shot, H) {
  const { C, sets, D, U, Pr } = K, { T, at, word, E } = H;
  const { mc, jackieH, bMom } = C;
  const PO = sets.porch, KI = sets.kitchen, TH = sets.thrift;
  const w = (S, x, y, z) => V(S.origin.x + x, y, z);
  const porchY = 0.8;
  const doorOpen = (k) => { PO.door.rotation.y = 1.45 * sm(clamp01(k)); };
  const hoodieShy = (t, amp = 1) => ({ shoulder_L: [-24, 18, 14], elbow_L: [-96, 0, 0], shoulder_R: [-24, -18, -14], elbow_R: [-96, 0, 0], head: [6 + Math.sin(t * 1.2) * 2 * amp, 0, 4], spine: [-2, 0, 0] });
  const momP = w(PO, 0, porchY, -2.3), jackP = w(PO, 0.1, porchY, -0.4), mcIn = w(PO, 1.4, porchY, -6.2);
  const porch = (c, t, { momRot = 0, jexp = 'nervous', mexp = 'smile', mc: showMc = true, momX = 0, jackX = 0 } = {}) => {
    doorOpen(1);
    K.put(bMom, momP.clone().add(V(momX, 0, 0)), momRot, { shoulder_R: [-10, 0, -8], head: [4, 0, 0] }, { t }); setExpr(c, bMom, mexp);
    K.put(jackieH, jackP.clone().add(V(jackX, 0, 0)), PI, hoodieShy(t), { t }); setExpr(c, jackieH, jexp);
    if (showMc) { K.put(mc, mcIn, 0.15, { head: [4, 0, 0] }, { t }); setExpr(c, mc, { eyes: 'open', brows: 'raised', mouth: 'flat' }); }
  };
  const knock = (t, t0) => { for (let i = 0; i < 3; i++) { const k = (t - (t0 + i * 0.28)) / 0.5; if (k > 0 && k < 1) { const p = D.proj(w(PO, 0.2 + i * 0.35, 3.6 + (i % 2) * 0.4, -2.7)); D.add(D.mark(p.x, p.y, 0.065, 'KNOCK', 1 - k * 0.3, '#ffffff')); } } };

  // ===== 12  "Twenty minutes later, there's a knock at your door. Your mom answers it." porch exterior, KNOCK x3, the door swings open
  shot(T('M022'), { cam: K.cam([-3.2, 3.2, 10.5], [0, 3.2, -2.4], 40, -3, [-2.4, 3.1, 8.6], [0, 3.2, -2.4], 38, -4), ease: ease.inOutSine,
    setup() { K.stage('porch'); },
    update(c, u, t) { const ko = clamp01((t - T('M023') - 0.2) / 0.6); doorOpen(ko);
      K.put(jackieH, jackP, PI, hoodieShy(t), { t }); setExpr(c, jackieH, 'nervous');
      if (ko > 0.2) { K.put(bMom, momP, 0, { head: [4, 0, 0] }, { t }); setExpr(c, bMom, 'smile'); }
      knock(t, word('M022', 'knock')); } });
  // ===== 13  "There's a girl on your porch, swimming in a hoodie that goes down to her knees." over Mom's shoulder from inside: WS of Jackie
  shot(T('M024'), { cam: K.cam([0.7, 4.0, -6.2], [0.1, 2.4, -0.4], 40, 4, [0.6, 3.85, -5.5], [0.1, 2.35, -0.4], 38, 5), ease: ease.lin,
    setup() { K.stage('porch'); },
    update(c, u, t) { porch(c, t, { mc: false }); bMom.root.visible = false; setExpr(c, jackieH, { eyes: 'wide', brows: 'worried', mouth: 'tiny', blush: 0.5 });
      K.tag(c, 'knees', jackieH, 'hoodie → knees', 'size XXL', word('M024', 'knees'), 'red', 0.35, -4); } });
  // ===== 14  "Your mom turns around very slowly." over Jackie's shoulder: Mom turns 180° to you inside; Dutch rolls in
  shot(T('M025'), { cam: K.cam([0.9, 4.3, 3.0], [0.15, 3.2, -2.3], 40, 0, [0.8, 4.2, 2.2], [0.15, 3.25, -2.3], 36, -12), ease: ease.inOutSine,
    setup() { K.stage('porch'); },
    update(c, u, t) { const k = sm(seg(u, 0.1, 0.85)); porch(c, t, { jackX: -0.75, momRot: PI * k, mexp: k > 0.5 ? { eyes: 'wide', brows: 'raised', mouth: 'O' } : 'smile' });
      if (k > 0.85) { const p = D.proj(K.head(bMom, 0.5)); D.add(D.mark(p.x + 60, p.y - 50, 0.09, '!', (u - 0.85) / 0.1)); } } });
  // ===== 15  "Honey. There's a girl here. For you." inside: MS on Mom facing you, Jackie small in the doorway behind her
  shot(T('M026') - 0.1, { cam: K.cam([1.2, 3.6, -7.6], [0.05, 3.1, -2.3], 36, 5, [1.0, 3.55, -6.9], [0.05, 3.1, -2.3], 34, 6), ease: ease.lin,
    setup() { K.stage('porch'); },
    update(c, u, t) { porch(c, t, { momRot: PI, mc: false, mexp: { eyes: 'sparkle', brows: 'raised', mouth: 'grin', blush: 0.5 } }); c.lipTarget = bMom;
      K.tag(c, 'girl', bMom, '"a GIRL"', 'for YOU', word('M027', 'girl'), 'yel', 0.45, 5); } });
  // ===== 16  "She has never said that sentence before." MS on MC, deadpan, a little tally HUD
  shot(T('M029'), { cam: K.cam([-0.6, 3.6, -3.2], [1.4, 3.3, -6.2], 36, -6, [-0.4, 3.55, -3.6], [1.4, 3.3, -6.2], 34, -7), ease: ease.lin,
    setup() { K.stage('porch'); },
    update(c, u, t) { porch(c, t, { momRot: PI }); bMom.root.visible = false; jackieH.root.visible = false; setExpr(c, mc, { eyes: 'flat', brows: 'raised', mouth: 'flat' });
      U.hud({ label: 'times Mom said this', value: t > at('M029', 0.5) ? '1' : '0', sub: 'in 16 years' }, t, T('M029') + 0.1, E('M029') + 0.3); } });
  // ===== 17  "And what's your name, sweetie?" / "The girl panics." / "J... Jackie." porch side two-shot, push; sweat; JAKE -> JACKIE
  shot(T('M030'), { camF: K.faceCamF(bMom, { dist: 3.6, side: -0.45, up: 0.1, roll: -5, push: 0.3, front: true }), ease: ease.lin,
    setup() { K.stage('porch'); },
    update(c, u, t) { porch(c, t, { mc: false, mexp: { eyes: 'happy', brows: 'raised', mouth: 'smile', blush: 0.4 } }); c.lipTarget = bMom; setExpr(c, jackieH, { eyes: 'wide', brows: 'worried', mouth: 'tiny', blush: 0.5 }); } });
  shot(T('M031') - 0.1, { cam: K.cam([1.6, 3.8, -6.0], [0.1, 2.75, -0.4], 38, -6, [1.45, 3.75, -5.4], [0.1, 2.75, -0.4], 36, -7), ease: ease.lin,
    setup() { K.stage('porch'); },
    update(c, u, t) { porch(c, t, { mc: false, momX: -0.85, mexp: { eyes: 'happy', brows: 'raised', mouth: 'smile', blush: 0.4 } });
      c.lipTarget = t < T('M031') ? bMom : jackieH;
      const panic = t > T('M031'); setExpr(c, jackieH, panic ? { eyes: 'shrink', brows: 'worried', mouth: 'wavy', sweat: true, blush: 0.6 } : { eyes: 'wide', brows: 'worried', mouth: 'tiny', blush: 0.5 });
      if (panic) { const p = D.proj(K.head(jackieH, 0.2)); D.add(D.sweat(p.x + 60, p.y - 10, 0.035, (t - T('M031')) / 0.3)); D.add(D.sweat(p.x - 55, p.y + 15, 0.028, (t - T('M031') - 0.2) / 0.3)); }
      if (t > word('M032', 'jackie') - 0.3) {
        const p = D.proj(K.head(jackieH, 0.15).add(V(0.9, 0, 0))), k1 = clamp01((t - (word('M032', 'jackie') - 0.3)) / 0.25), k2 = clamp01((t - word('M032', 'jackie') - 0.1) / 0.3);
        D.add((g, ww, h) => { g.globalAlpha = k1; g.font = `${h * 0.075}px "Permanent Marker"`; g.textAlign = 'center'; g.lineWidth = h * 0.012; g.strokeStyle = '#10142a';
          g.strokeText('JAKE', p.x, p.y); g.fillStyle = '#ffffff'; g.fillText('JAKE', p.x, p.y);
          if (k2 > 0) { g.strokeStyle = '#e2342a'; g.lineWidth = h * 0.012; g.beginPath(); g.moveTo(p.x - h * 0.1, p.y - h * 0.02); g.lineTo(p.x - h * 0.1 + h * 0.2 * k2, p.y - h * 0.03); g.stroke();
            g.globalAlpha = k2; g.save(); g.translate(p.x + h * 0.02, p.y - h * 0.08); g.rotate(-0.08); g.font = `${h * 0.06}px "Permanent Marker"`; g.lineWidth = h * 0.01; g.strokeStyle = '#10142a'; g.strokeText('JACKIE', 0, 0); g.fillStyle = '#ffd23f'; g.fillText('JACKIE', 0, 0); g.restore(); } }); }
      if (t > T('M033')) K.tag(c, 'close', jackieH, 'closest thing to "Jake"', '', T('M033') + 0.1, '', 0.35, 4); } });
  // ===== 18  "Your mom makes Jackie nine pancakes and asks if she needs a ride anywhere, ever, for the rest of her life." kitchen, stack builds 1 -> 9
  const tAsk = word('M034', 'asks') - 0.15;
  const kitchen18 = (c, t, n) => {
    KI.stack.children.forEach((m, i) => { m.visible = i === 0 || i <= n; });
    K.sit(jackieH, KI.marks.jackieSeat, PI, 0.82, { shoulder_R: [-70, 0, -10], elbow_R: [-60, 0, 0], shoulder_L: [-40, 0, 14], elbow_L: [-80, 0, 0], head: [10 + Math.sin(t * 12) * 3, 0, 0] }, t);
    setExpr(c, jackieH, { eyes: 'happy', brows: 'raised', mouth: Math.sin(t * 10) > 0 ? 'O' : 'smile', blush: 0.6 });
    K.put(bMom, w(KI, -3.2, 0, 1.4), PI / 2 - 0.5, { shoulder_R: [-70, 0, -20], elbow_R: [-30, 0, 0], head: [6, 0, 0] }, { t }); setExpr(c, bMom, { eyes: 'sparkle', brows: 'raised', mouth: 'grin', blush: 0.4 });
  };
  // comic speech bubble above a character's head (2D doodle layer)
  const bubble = (ch, text, t0, t, up = 0.95) => {
    const p = D.proj(K.head(ch, up)), k = clamp01((t - t0) / 0.25); if (k <= 0) return;
    D.add((g, ww, h) => {
      const fs = h * 0.042; g.font = `${fs}px Fredoka`; const lines = text.split('\n'), tw = Math.max(...lines.map(l => g.measureText(l).width));
      const bw = tw + fs * 1.4, bh = lines.length * fs * 1.25 + fs * 0.9, sc = 0.6 + 0.4 * (1 - Math.pow(1 - k, 3)) + Math.sin(k * Math.PI) * 0.06;
      g.save(); g.globalAlpha = k; g.translate(p.x, p.y - h * 0.03); g.scale(sc, sc);
      const x0 = -bw / 2, y0 = -bh - fs * 0.9, r = fs * 0.7;
      g.beginPath(); g.moveTo(x0 + r, y0); g.arcTo(x0 + bw, y0, x0 + bw, y0 + bh, r); g.arcTo(x0 + bw, y0 + bh, x0, y0 + bh, r);
      g.lineTo(fs * 0.3, y0 + bh); g.lineTo(-fs * 0.1, 0); g.lineTo(-fs * 0.6, y0 + bh);
      g.arcTo(x0, y0 + bh, x0, y0, r); g.arcTo(x0, y0, x0 + bw, y0, r); g.closePath();
      g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = h * 0.005; g.strokeStyle = '#10142a'; g.stroke();
      g.fillStyle = '#10142a'; g.textAlign = 'center'; g.textBaseline = 'middle';
      lines.forEach((l, i) => g.fillText(l, 0, y0 + fs * 0.45 + fs * 0.625 + i * fs * 1.25));
      g.restore(); });
  };
  // ===== 18  "Your mom makes Jackie nine pancakes..." kitchen, stack builds 1 -> 9
  shot(T('M034'), { cam: K.cam([4.6, 4.4, -2.6], [0.0, 2.0, 2.0], 44, -4, [3.9, 4.1, -2.0], [0.0, 2.0, 2.0], 42, -5), ease: ease.inOutSine,
    setup() { K.stage('kitchen'); KI.stack.visible = true; },
    update(c, u, t) { const n = Math.min(9, 1 + Math.floor(seg(t, T('M034'), tAsk - 0.2) * 9)); kitchen18(c, t, n);
      U.hud({ label: 'pancakes', value: '🥞 × ' + n, sub: n >= 9 ? 'she ate all of them' : '' }, t, T('M034') + 0.1); } });
  // ===== 18b "...and asks if she needs a ride anywhere, ever, for the rest of her life." Mom's face + her speech bubble
  shot(tAsk, { camF: K.faceCamF(bMom, { dist: 5.0, side: 0.6, up: 0.15, ty: 0.25, roll: 5, push: 0.3 }), ease: ease.lin,
    setup() { K.stage('kitchen'); KI.stack.visible = true; },
    update(c, u, t) { kitchen18(c, t, 9); c.lipTarget = null;
      const txt = t > word('M034', 'life') - 0.1 ? 'Need a ride anywhere?\nEver? For the rest\nof your life? 🚗' : t > word('M034', 'ever') - 0.1 ? 'Need a ride anywhere?\nEver?' : 'Need a ride anywhere? 🚗';
      bubble(bMom, txt, word('M034', 'ride') - 0.35, t); } });
  // ===== 19  "Then you take her to the thrift store, because everything Jake owns is XXL." thrift WS, MC holds a giant red shirt against her
  shot(T('M035'), { cam: K.cam([-1.8, 3.6, 8.2], [1.2, 2.5, 1.2], 42, 4, [-1.2, 3.5, 7.2], [1.2, 2.5, 1.2], 40, 5), ease: ease.lin,
    setup() { K.stage('thrift'); TH.duck.visible = true; },
    update(c, u, t) { K.put(jackieH, w(TH, 0.3, 0, 1.6), 0.4, hoodieShy(t), { t }); setExpr(c, jackieH, { eyes: 'flat', brows: 'skeptical', mouth: 'flat' });
      K.put(mc, w(TH, 2.0, 0, 2.3), -1.0, { shoulder_R: [-75, 0, -10], elbow_R: [-20, 0, 0], shoulder_L: [-70, 0, 30], elbow_L: [-20, 0, 0] }, { t }); setExpr(c, mc, { eyes: 'open', brows: 'raised', mouth: 'smile' });
      const hp = K.head(jackieH, -1.25).add(V(0.25, 0, 0.55)); Pr.xxl.visible = true; Pr.xxl.position.copy(hp); Pr.xxl.rotation.set(0, 0.4 + PI / 2, 0);
      if (t > word('M035', 'xxl')) K.worldTag(c, 'xxl', hp.clone().add(V(0, 0.6, 0)), 'XXL', 'everything Jake owns', word('M035', 'xxl'), 'red', -5); } });
  // ===== 20  "She grabs a sweater with a duck on it." she holds it up, sparkles, happy
  shot(T('M036'), { cam: K.cam([-2.4, 3.6, 6.0], [0.2, 2.6, 0.6], 38, -5, [-2.0, 3.55, 5.3], [0.2, 2.6, 0.6], 36, -6), ease: ease.out,
    setup() { K.stage('thrift'); TH.duck.visible = false; },
    update(c, u, t) { K.put(jackieH, w(TH, 0.2, 0, 0.7), 0.35, { shoulder_R: [-120, 0, -10], elbow_R: [-30, 0, 0], shoulder_L: [-30, 0, 20], elbow_L: [-60, 0, 0], head: [-6, 0, 0] }, { t });
      setExpr(c, jackieH, { eyes: 'sparkle', brows: 'raised', mouth: 'D', blush: 0.7 });
      const hp = K.hand(jackieH, 'R'); Pr.sweater.visible = true; Pr.sweater.position.copy(hp).add(V(0, -0.7, 0.05)); Pr.sweater.rotation.set(0, 0.35 - PI / 2, 0);
      const p = D.proj(hp.clone().add(V(0, -0.6, 0))); D.add(D.sparkles(p.x, p.y, 0.12, t, { n: 9, color: '#fff6b0' }));
      K.worldTag(c, 'duckT', hp.clone().add(V(0.3, 0.5, 0)), 'the duck sweater 🦆', '', word('M036', 'duck'), 'duck', 4); } });
  // ===== 21  "At the counter, it's eleven dollars. She looks at you." register insert -> Jackie turns to MC
  shot(T('M037'), { cam: K.cam([3.2, 3.6, 2.2], [3.8, 2.8, 5.3], 34, -4, [3.35, 3.5, 2.6], [3.8, 2.8, 5.3], 30, -5), ease: ease.out,
    setup() { K.stage('thrift'); TH.duck.visible = false; },
    update(c, u, t) { K.put(jackieH, TH.marks.counterJackie, 0, hoodieShy(t), { t }); K.put(mc, TH.marks.counterMC, 0, P.stand, { t });
      K.worldTag(c, 'r11', w(TH, 3.8, 3.85, 5.2), '$11.00', '', word('M037', 'eleven'), 'yel', -3); } });
  shot(T('M038'), { cam: K.cam([4.9, 4.5, 8.2], [4.9, 2.8, 3.6], 40, 7, [4.9, 4.4, 7.6], [4.9, 2.8, 3.6], 38, 8), ease: ease.lin,
    setup() { K.stage('thrift'); TH.duck.visible = false; },
    update(c, u, t) { const k = sm(seg(u, 0.1, 0.5)); K.put(jackieH, TH.marks.counterJackie, k * 0.95, { ...hoodieShy(t), head: [-4, 0, 0] }, { t }); K.put(mc, TH.marks.counterMC, 0, P.stand, { t });
      setExpr(c, jackieH, { eyes: 'half', brows: 'raised', mouth: 'flat' }); setExpr(c, mc, { eyes: 'open', brows: 'neutral', mouth: 'flat' }); } });
  // ===== 22  "You pull out your wallet." MS on MC, wallet out
  shot(T('M039'), { cam: K.cam([4.4, 3.9, 7.8], [5.4, 2.8, 3.6], 38, -6, [4.5, 3.85, 7.3], [5.4, 2.8, 3.6], 36, -7), ease: ease.out,
    setup() { K.stage('thrift'); TH.duck.visible = false; },
    update(c, u, t) { K.put(mc, TH.marks.counterMC, -0.9, { shoulder_R: [-56, 0, -6], elbow_R: [-60, 0, 0], head: [16, 0, 0] }, { t }); K.hold(Pr.wallet, mc, 'R', [0, -0.1, 0.06]);
      setExpr(c, mc, { eyes: 'half', brows: 'neutral', mouth: 'flat' }); K.put(jackieH, TH.marks.counterJackie, 0.95, hoodieShy(t), { t }); } });
  // ===== 23  "'Lunch money?' she says." / "'Lunch money.'" shot / reverse, alternating Dutch
  shot(T('M040'), { cam: K.cam([5.9, 3.9, 7.6], [4.3, 2.95, 3.6], 38, -8, [5.8, 3.85, 7.1], [4.3, 2.95, 3.6], 36, -9), ease: ease.lin,
    setup() { K.stage('thrift'); TH.duck.visible = false; },
    update(c, u, t) { K.put(jackieH, TH.marks.counterJackie, 0.95, { ...hoodieShy(t), head: [-6, 0, 6] }, { t }); K.put(mc, TH.marks.counterMC, -0.95, P.stand, { t }); c.lipTarget = jackieH;
      setExpr(c, jackieH, { eyes: 'half', brows: 'cocky', mouth: 'smugSmile', blush: 0.4 }); } });
  shot(T('M041') - 0.1, { cam: K.cam([5.2, 4.2, 7.6], [5.5, 3.1, 3.6], 38, 8, [5.25, 4.15, 7.1], [5.5, 3.1, 3.6], 36, 9), ease: ease.lin,
    setup() { K.stage('thrift'); TH.duck.visible = false; },
    update(c, u, t) { K.put(jackieH, TH.marks.counterJackie, 0.95, hoodieShy(t), { t }); K.put(mc, TH.marks.counterMC, -0.95, { shoulder_R: [-40, 0, -6], elbow_R: [-50, 0, 0] }, { t }); K.hold(Pr.cash, mc, 'R', [0, -0.12, 0.05]);
      c.lipTarget = mc; setExpr(c, mc, { eyes: 'flat', brows: 'neutral', mouth: 'smirk' }); } });
}
