// CHAPTER 1 (M001-M021): Saturday 6:04 a.m. The phone buzzes, who Jake is (lunch money, "Pencil"), the selfie,
// the texts, why you (Westbrook Unexplained, 212 followers), Jake mocking your videos, "Lunch Money" in his phone.
import * as THREE from 'three';
import { P, V, PI, sm } from './kit.js';
import { ease, seg, clamp01, setExpr } from '../../director.js';

export default function (K, ctx, shot, H) {
  const { C, sets, D, U, Pr } = K, { T, at, word, E } = H;
  const { mc, jake, jackieH, mate1, mate2 } = C;
  const BR = sets.bedroom, AP = sets.apt, HL = sets.hall, LR = sets.locker;
  const w = (S, x, y, z) => V(S.origin.x + x, y, z);
  const JAKE_CHAT = { mode: 'chat', name: 'JAKE 💀', sub: 'iMessage', av: 'J', avc: '#e2342a', time: '6:04' };

  // ---- blocking helpers
  const inBed = (c, t, up = 0) => {   // lying (up=0) -> sitting up against the headboard (up=1)
    if (up < 0.5) { K.bedLie(true); K.lie(mc, w(BR, 4.2, 2.0, -4.25), 0, { hip_L: [2, 0, 4], hip_R: [2, 0, -4], knee_L: [0, 0, 0], knee_R: [0, 0, 0], head: [30, 0, 0], shoulder_L: [-6, 0, 12], shoulder_R: [-6, 0, -12], elbow_L: [-10, 0, 0], elbow_R: [-10, 0, 0] }); }
    else { K.bedLie(false); K.sit(mc, w(BR, 4.2, 0, -3.2), 0, 1.85, { spine: [-14, 0, 0], hip_L: [-84, 0, 6], hip_R: [-84, 0, -6], knee_L: [6, 0, 0], knee_R: [6, 0, 0], shoulder_R: [-38, 0, -12], elbow_R: [-88, 0, 0], shoulder_L: [-30, 0, 14], elbow_L: [-80, 0, 0], head: [22, 0, 0] }, t);
      K.hold(Pr.phone, mc, 'R', [0.05, -0.12, 0.06], null); }
  };
  const phoneBuzz = (c, t, t0) => { const p = D.proj(w(BR, 1.3, 1.7, -4.5)); if (!p.ok) return; const k = Math.sin(t * 40) > 0 ? 1 : 0;
    D.add((g, ww, h) => { g.strokeStyle = '#10142a'; g.lineWidth = h * 0.005; g.lineCap = 'round'; for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { const r = h * (0.045 + i * 0.022 + k * 0.006); g.beginPath(); g.arc(p.x, p.y, r, s > 0 ? -0.6 : PI - 0.6, s > 0 ? 0.6 : PI + 0.6); g.stroke(); } });
    BR.phone.position.x = BR.origin.x + 1.3 + Math.sin(t * 60) * 0.012; BR.phoneScreen.material.color.set('#e8f4ff'); };
  const flash = (c, on) => K.flashback(c, on);

  // ===== 1  "Saturday. 6:04 a.m. Your phone buzzes." dawn bedroom: slow push from the door towards the bed + nightstand
  shot(0, { cam: [{ u: 0, pos: [BR.origin.x - 1.2, 4.8, 4.6], target: [BR.origin.x + 2.6, 1.6, -3.6], fov: 46, roll: -3 }, { u: 1, pos: [BR.origin.x + 0.2, 4.1, 2.2], target: [BR.origin.x + 2.6, 1.7, -3.9], fov: 44, roll: -4 }], ease: ease.inOutSine,
    setup() { K.stage('bedroom'); },
    update(c, u, t) { inBed(c, t, 0); setExpr(c, mc, { eyes: 'closed', brows: 'neutral', mouth: 'flat' });
      K.chapter(c, 'SATURDAY', '6:04 AM', t, 0.4, 3.6); if (t > word('M003', 'phone') - 0.1) phoneBuzz(c, t);
      else { BR.phone.position.x = BR.origin.x + 1.3; BR.phoneScreen.material.color.set('#8ec3ef'); } } });
  // ===== 2  "Jake." MC jolts up, grabs the phone; the phone slides in: notification from JAKE
  shot(T('M004') - 0.25, { cam: K.cam([0.6, 3.7, -0.8], [4.0, 2.9, -3.3], 40, 5, [1.0, 3.6, -1.2], [4.0, 2.9, -3.3], 38, 6), ease: ease.out,
    setup() { K.stage('bedroom'); },
    update(c, u, t) { inBed(c, t, 1); setExpr(c, mc, { eyes: 'squint', brows: 'skeptical', mouth: 'flat' }); Pr.phone.visible = true;
      U.phone({ ...JAKE_CHAT, mode: 'notif', preview: 'sent a photo', notifT: T('M004') + 0.15, x: 0.74 }, t, T('M004') - 0.2); } });
  // ===== 3  FLASHBACK "Since sixth grade, he's taken your lunch money every Friday." hallway: Jake's hand out, you pay up
  shot(T('M005'), { cam: K.cam([3.5, 3.4, 4.8], [3.85, 2.9, -2.4], 40, -7, [3.55, 3.4, 3.9], [3.85, 2.9, -2.4], 38, -8), ease: ease.lin,
    setup() { K.stage('hall'); },
    update(c, u, t) { flash(c, true);
      K.put(jake, w(HL, 4.5, 0, -2.9), -PI / 2 + 0.55, { shoulder_R: [-58, 0, -14], elbow_R: [-26, 0, 0], head: [6, 0, 0], spine: [-4, 0, 0] }, { t });
      K.put(mc, w(HL, 3.2, 0, -2.0), PI / 2 - 0.55, { shoulder_R: [-48, 0, -4], elbow_R: [-36, 0, 0], head: [12, 0, 0], neck: [6, 0, 0], spine: [6, 0, 0] }, { t });
      setExpr(c, jake, { eyes: 'half', brows: 'cocky', mouth: 'smugSmile' }); setExpr(c, mc, { eyes: 'half', brows: 'worried', mouth: 'frown' });
      K.hold(Pr.cash, mc, 'R', [0, -0.12, 0.05]);
      K.tag(c, 'fri', jake, 'EVERY FRIDAY', 'since 6th grade', word('M005', 'every'), 'red', 0.5, -4);
      K.worldTag(c, 'lm', w(HL, 3.9, 2.6, -2.3), '$', '', word('M005', 'lunch'), 'yel', 6); } });
  // ===== 4  FLASHBACK "He calls you 'Pencil' because you're tall and skinny and 'snap easy.'" Jake laughing, PENCIL label, pencil snaps
  shot(T('M006'), { cam: K.cam([4.2, 2.5, 3.6], [4.0, 3.2, -2.5], 40, 8, [4.15, 2.55, 3.0], [4.0, 3.2, -2.5], 38, 9), ease: ease.lin,
    setup() { K.stage('hall'); },
    update(c, u, t) { flash(c, true);
      K.put(jake, w(HL, 4.5, 0, -2.9), -PI / 2 + 0.55, { shoulder_R: [-80, 0, -30], elbow_R: [-10, 0, 0], head: [-6, 0, 0], chest: [Math.sin(t * 14) * 2, 0, 0] }, { t });
      K.put(mc, w(HL, 3.2, 0, -2.0), PI / 2 - 0.55, { head: [14, 0, 0], neck: [8, 0, 0], shoulder_L: [-10, 0, 20], shoulder_R: [-10, 0, -20] }, { t });
      setExpr(c, jake, { eyes: 'happy', brows: 'raised', mouth: 'laugh' }); setExpr(c, mc, { eyes: 'half', brows: 'worried', mouth: 'wavy' });
      K.tag(c, 'pen', mc, '"PENCIL"', 'tall + skinny', word('M006', 'pencil'), 'yel', 0.4, 4);
      const ks = clamp01((t - word('M006', 'snap')) / 0.35), hp = D.proj(K.head(mc, 1.9).add(V(1.0, 0, 0)));
      D.add((g, ww, h) => { if (t < word('M006', 'skinny')) return; const L = h * 0.16, a = ks * 0.5; g.save(); g.translate(hp.x + h * 0.22, hp.y + h * 0.12); g.lineWidth = h * 0.005; g.strokeStyle = '#10142a';
        for (const s of [-1, 1]) { g.save(); g.translate(s * (L / 2) * 0.02, 0); g.rotate(s * a); g.fillStyle = '#f2c94c'; g.fillRect(s > 0 ? 0 : -L / 2, -h * 0.014, L / 2, h * 0.028); g.strokeRect(s > 0 ? 0 : -L / 2, -h * 0.014, L / 2, h * 0.028);
          if (s < 0) { g.fillStyle = '#f2d2a8'; g.beginPath(); g.moveTo(-L / 2, -h * 0.014); g.lineTo(-L / 2 - h * 0.03, 0); g.lineTo(-L / 2, h * 0.014); g.fill(); g.stroke(); } else { g.fillStyle = '#e86aa0'; g.fillRect(L / 2 - h * 0.02, -h * 0.014, h * 0.02, h * 0.028); } g.restore(); }
        if (ks > 0 && ks < 1) D.burst(0, 0, 0.05, ks, { color: '#ffffff', spikes: 8 })(g, ww, h); g.restore(); });
      if (t > word('M006', 'snap')) { const p = D.proj(K.head(mc, 0.2)); D.add(D.sweat(p.x - 50, p.y, 0.03)); } } });
  // ===== 5  "The text is a selfie. A girl in Jake's hoodie, hair everywhere, looking like she's seen a ghost." phone frame = selfie
  shot(T('M007'), { cam: K.cam([0.05, 3.15, 1.55], [0.4, 2.95, -1.5], 40, 4, [0.05, 3.1, 1.25], [0.4, 2.95, -1.5], 38, 5), ease: ease.out,
    setup() { K.stage('apt'); },
    update(c, u, t) { K.put(jackieH, w(AP, 0.4, 0, -1.6), 0, { shoulder_R: [-120, 0, -10], elbow_R: [-20, 0, 0], head: [-4, 0, -8], shoulder_L: [-40, 0, 20], elbow_L: [-110, 0, 0] }, { t });
      setExpr(c, jackieH, { eyes: 'wide', brows: 'worried', mouth: 'O', blush: 0.4, sweat: true });
      U.phone({ mode: 'selfie', x: 0.5, name: 'JAKE 💀 · photo', caption: t > word('M008', 'ghost') ? 'it’s me.' : '' }, t, T('M007'), { tilt: -2, scale: 1.25 });
    } });
  // ===== 6  "This is Jake. If you tell anyone, I'll..." / typing... / "Actually I can't do anything. Look at my arms. Please help."
  //          MC sitting up in bed, lit by the phone, the chat on the right
  const chat = [{ from: 'in', text: 'This is Jake.', t: T('M009') + 0.1 }, { from: 'in', text: 'If you tell anyone, I’ll...', t: T('M010') + 0.05 },
    { from: 'in', text: 'Actually I can’t do anything.', t: T('M011') + 0.05 }, { from: 'in', text: 'Look at my arms. 😭', t: T('M012') + 0.05 }, { from: 'in', text: 'Please help.', t: T('M013') + 0.05 }];
  shot(T('M009'), { cam: K.cam([2.0, 3.4, -0.6], [4.1, 2.95, -3.3], 40, -5, [2.3, 3.35, -1.0], [4.1, 2.95, -3.3], 38, -6), ease: ease.lin,
    setup() { K.stage('bedroom'); },
    update(c, u, t) { inBed(c, t, 1); const late = t > T('M011'); setExpr(c, mc, late ? { eyes: 'wide', brows: 'raised', mouth: 'flat', sweat: true } : { eyes: 'half', brows: 'neutral', mouth: 'flat' });
      U.phone({ ...JAKE_CHAT, msgs: chat, typing: [E('M010') + 0.05, T('M011') + 0.05] }, t, T('M009') - 0.2);
      if (t > T('M012')) { const p = D.proj(K.head(mc, 0.3)); D.add(D.mark(p.x + 70, p.y - 70, 0.07, '?!', (t - T('M012')) / 0.25)); } } });
  // ===== 7  "Why you?" whip to MC, a slow Dutch roll, big '?'
  shot(T('M014'), { cam: K.cam([2.3, 3.3, -0.2], [4.2, 3.0, -3.3], 38, 6, [2.5, 3.25, -0.6], [4.2, 3.05, -3.3], 36, 12), ease: ease.out,
    setup() { K.stage('bedroom'); },
    update(c, u, t) { inBed(c, t, 1); setExpr(c, mc, { eyes: 'half', brows: 'raised', mouth: 'tiny' }); const p = D.proj(K.head(mc, 0.4)); D.add(D.mark(p.x + 90, p.y - 50, 0.12, '?', (t - T('M014')) / 0.25)); } });
  // ===== 8  "Because you run Westbrook Unexplained. A conspiracy channel. 212 followers. Theories about..." dolly across the cork board to the monitor
  shot(T('M015'), { cam: [{ u: 0, pos: [BR.origin.x - 4.6, 4.2, -1.2], target: [BR.origin.x - 5.0, 4.0, -6.0], fov: 42, roll: 3 }, { u: 0.45, pos: [BR.origin.x - 3.6, 3.5, -1.6], target: [BR.origin.x - 4.4, 3.2, -6.0], fov: 40, roll: -2 },
      { u: 1, pos: [BR.origin.x - 3.9, 3.35, -2.6], target: [BR.origin.x - 4.5, 3.1, -5.0], fov: 38, roll: -4 }], ease: ease.inOutSine,
    setup() { K.stage('bedroom'); },
    update(c, u, t) {
      K.worldTag(c, 'chan', w(BR, -4.5, 4.3, -4.9), 'WESTBROOK UNEXPLAINED', 'conspiracy channel', word('M015', 'westbrook'), 'blue', -3);
      K.worldTag(c, 'f212', w(BR, -3.3, 3.75, -4.9), '212 followers', '', word('M017', 'two'), 'yel', 4);
      if (t > word('M018', 'cafeteria')) K.worldTag(c, 'meat', w(BR, -5.6, 2.55, -4.9), '🥩 cafeteria meat?', '', word('M018', 'cafeteria'), '', -5);
      if (t > word('M018', 'art')) K.worldTag(c, 'art', w(BR, -3.5, 2.55, -4.9), '🎨 hasn’t aged since 1998', '', word('M018', 'art'), '', 4); } });
  // ===== 9  FLASHBACK "Jake used to read your videos out loud in the locker room, in a dumb voice." Jake on the bench, teammates laughing
  shot(T('M019'), { cam: K.cam([2.4, 3.1, 5.6], [-0.6, 2.4, 0.3], 42, -6, [2.0, 3.0, 4.9], [-0.6, 2.4, 0.3], 40, -7), ease: ease.lin,
    setup() { K.stage('locker'); },
    update(c, u, t) { flash(c, true);
      K.sit(jake, w(LR, -0.6, 0, -1.5 + 0.55), 0, 0.95, { shoulder_R: [-70, 0, -6], elbow_R: [-80, 0, 0], shoulder_L: [-30, 0, 30], elbow_L: [-90, 0, 0], head: [6, 0, 0], chest: [Math.sin(t * 6) * 3, 0, 0] }, t);
      K.hold(Pr.phone2, jake, 'R', [0.05, -0.12, 0.06]);
      K.put(mate1, w(LR, 1.5, 0, 0.6), -0.9, { spine: [14, 0, 0], head: [-8, 0, 0], shoulder_L: [-20, 0, 30], elbow_L: [-100, 0, 0], chest: [Math.sin(t * 13) * 3, 0, 0] }, { t });
      K.put(mate2, w(LR, -2.6, 0, 0.9), 0.9, { spine: [10, 0, 0], head: [-10, 0, 0], chest: [Math.sin(t * 11 + 1) * 3, 0, 0] }, { t });
      setExpr(c, jake, { eyes: 'half', brows: 'raised', mouth: Math.sin(t * 9) > 0 ? 'O' : 'wavy' }); setExpr(c, mate1, 'laughXD'); setExpr(c, mate2, { eyes: 'happy', brows: 'raised', mouth: 'laugh' });
      const p = D.proj(K.head(jake, 0.8)); const kk = clamp01((t - T('M019') - 0.3) / 0.3);
      D.add((g, ww, h) => { g.globalAlpha = kk; g.translate(p.x + h * 0.02, p.y - h * 0.12); g.rotate(-0.05 + Math.sin(t * 9) * 0.03); const bw = h * 0.5, bh = h * 0.13; g.fillStyle = '#fffdf6'; g.strokeStyle = '#10142a'; g.lineWidth = h * 0.005;
        g.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * PI * 2, r = 1 + 0.06 * Math.sin(a * 9 + t * 8); g.lineTo(Math.cos(a) * bw / 2 * r, Math.sin(a) * bh / 2 * r); } g.closePath(); g.fill(); g.stroke();
        g.beginPath(); g.moveTo(-bw * 0.1, bh * 0.45); g.lineTo(-bw * 0.2, bh * 0.85); g.lineTo(0, bh * 0.48); g.fill(); g.stroke();
        g.fillStyle = '#10142a'; g.font = `${h * 0.036}px "Permanent Marker"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('"the cafeteria meat... is ALIVE" 🤪', 0, 0); }); } });
  // ===== 10 "And now he's texting the only person at school weird enough to believe him." MC in bed, phone glow, slow push, decision
  shot(T('M020'), { cam: K.cam([4.6, 4.1, 1.8], [4.2, 2.9, -3.2], 42, 3, [4.5, 3.8, 0.8], [4.2, 2.95, -3.2], 40, 2), ease: ease.inOutSine,
    setup() { K.stage('bedroom'); },
    update(c, u, t) { inBed(c, t, 1); setExpr(c, mc, t > at('M020', 0.6) ? { eyes: 'half', brows: 'raised', mouth: 'smirk' } : { eyes: 'open', brows: 'worried', mouth: 'flat' });
      K.tag(c, 'weird', mc, 'weird enough to believe', '✓', word('M020', 'weird'), 'yel', 0.5, 3); } });
  // ===== 11 "Your number is saved in his phone as Lunch Money." contact card gag, push in
  shot(T('M021'), { cam: K.cam([2.0, 3.4, -0.6], [4.1, 2.95, -3.3], 40, -5, [2.4, 3.35, -1.1], [4.1, 2.95, -3.3], 36, -6), ease: ease.out,
    setup() { K.stage('bedroom'); },
    update(c, u, t) { inBed(c, t, 1); setExpr(c, mc, { eyes: 'half', brows: 'neutral', mouth: 'flat' });
      U.phone({ mode: 'contact', name: 'Lunch Money', sub: 'saved by: Jake', av: '💰' }, t, word('M021', 'saved') - 0.15, { tilt: 3, scale: 1.05 });
      if (t > word('M021', 'lunch')) { const p = D.proj(K.head(mc, 0.3)); D.add(D.mark(p.x - 80, p.y - 40, 0.06, '...', (t - word('M021', 'lunch')) / 0.3, '#ffffff')); } } });
}
