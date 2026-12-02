// CHAPTER 10 (M255-M278): Monday after. Jake sits down next to you in front of the whole cafeteria, "I'm sorry. For
// three years of Fridays.", the envelope (first paycheck) + the payback ledger. Tuesday 6:04 a.m.: a new selfie (Brody).
// "Step one. Pancakes." End card: would you help him?
import * as THREE from 'three';
import { P, V, PI, sm } from './kit.js';
import { ease, seg, clamp01, setExpr, walkCycle } from '../../director.js';
import { blendPoses } from '../../rig.js';
import { envelopeProp } from '../../env/westbrook_town.js';

export default function (K, ctx, shot, H) {
  const { C, sets, D, U, Pr, O } = K, { T, at, word, E } = H;
  const { mc, jake, brody } = C;
  const CF = sets.cafe, BR = sets.bedroom, LR = sets.locker;
  const w = (S, x, y, z) => V(S.origin.x + x, y, z);
  const env = envelopeProp(); K.studioScene().add(env); K.props.push(env); env.visible = false;
  const BRODY_CHAT = { mode: 'chat', name: 'Unknown number', sub: 'iMessage', av: '?', avc: '#7b5cc4', time: '6:04' };

  // seated: you (mcSeat), Jake next to you (jakeSeat), facing the table (+z)
  const table = (c, t, { jex = { eyes: 'half', brows: 'neutral', mouth: 'flat' }, mex = { eyes: 'open', brows: 'raised', mouth: 'flat' }, jLook = 0, mLook = 0, jake: jakeOn = true, sitT = -1e9, phone = false } = {}) => {
    K.sit(mc, CF.marks.mcSeat, 0, 0.95, { head: [4, mLook, 0], shoulder_L: [-40, 0, 10], elbow_L: [-60, 0, 0], shoulder_R: [phone ? -70 : -40, 0, -10], elbow_R: [phone ? -40 : -60, 0, 0] }, t); setExpr(c, mc, mex);
    if (phone) K.hold(Pr.phone, mc, 'R', [0.05, -0.12, 0.06]);
    if (!jakeOn) return;
    const k = clamp01((t - sitT) / 0.8);
    if (k < 1) { K.unsit(jake); K.put(jake, CF.marks.jakeSeat.p.clone().add(V(-1.2 * (1 - k), 0, -0.6 * (1 - k))), 0.4 * (1 - k), blendPoses({ shoulder_R: [-60, 0, -10], elbow_R: [-60, 0, 0], hip_L: [-80 * k, 0, 0], hip_R: [-80 * k, 0, 0], knee_L: [80 * k, 0, 0], knee_R: [80 * k, 0, 0] }, walkCycle(t, 7), Math.max(0, 1 - k * 1.8)), { y: -0.85 * k, idle: 0 }); }
    else K.sit(jake, CF.marks.jakeSeat, 0, 0.95, { head: [4, jLook, 0], shoulder_L: [-40, 0, 10], elbow_L: [-60, 0, 0], shoulder_R: [-40, 0, -10], elbow_R: [-60, 0, 0] }, t);
    setExpr(c, jake, jex);
  };
  const turnCrowd = (t0) => { const cr = CF.crowds[0]; cr.glareAt(V(CF.origin.x - 0.7, 2.5, 1.4), t0, { speed: 0.05, jitter: 0.3, expr: 'stare' }); };

  // ===== 127 "Monday, at lunch, Jake puts his tray down and sits next to you. The whole cafeteria watches. The wrestling table goes quiet."
  shot(T('M255'), { cam: K.cam([5.6, 5.2, 9.0], [-0.4, 2.0, 1.6], 46, -4, [4.6, 4.8, 7.6], [-0.4, 2.0, 1.6], 44, -5), ease: ease.inOutSine,
    setup() { K.stage('cafe'); turnCrowd(T('M256')); },
    update(c, u, t) { K.chapter(c, 'MONDAY', 'one week later', t, T('M255') + 0.1, 2.4); table(c, t, { sitT: word('M255', 'sits') - 0.4 }); } });
  shot(T('M257'), { cam: K.cam([-4.6, 3.8, 12.6], [-9.0, 2.4, 9.0], 42, 6, [-5.0, 3.7, 12.0], [-9.0, 2.4, 9.0], 40, 7), ease: ease.lin,
    setup() { K.stage('cafe'); turnCrowd(-10); },
    update(c, u, t) { K.worldTag(c, 'wr', w(CF, -9.0, 4.0, 9.0), 'WRESTLING TABLE', '...silence', T('M257') + 0.3, 'red', -3); } });
  // ===== 128 "'I'm sorry,' he says. Loud enough for all of them to hear. 'For three years of Fridays.'" Jake's face, straight, slow push
  shot(T('M258'), { camF: K.faceCamF(jake, { dist: 4.4, side: 0.4, up: 0.15, roll: 0, push: 0.8 }), ease: ease.inOut,
    setup() { K.stage('cafe'); turnCrowd(-10); },
    update(c, u, t) { table(c, t, { jLook: -30, jex: { eyes: 'open', brows: 'worried', mouth: 'flat' } }); c.lipTarget = jake;
      if (t > T('M259')) K.tag(c, 'loud', jake, 'LOUD enough', 'for everyone', T('M259') + 0.2, 'yel', 0.45, -4); } });
  // ===== 129 "Then he slides an envelope across the table." top-down insert
  shot(T('M261'), { cam: K.cam([-0.2, 5.4, 3.6], [-0.4, 1.75, 2.0], 40, 0, [-0.2, 5.1, 3.4], [-0.4, 1.75, 2.0], 38, 0), ease: ease.lin,
    setup() { K.stage('cafe'); turnCrowd(-10); },
    update(c, u, t) { table(c, t, { jLook: -30 }); const k = sm(clamp01((t - T('M261') - 0.3) / 1.0)); env.visible = true; env.position.copy(w(CF, -1.25 + 1.05 * k, 1.78, 2.0)); env.rotation.set(0, 0.2 - 0.2 * k, 0); } });
  // ===== 130 "'I got a job. Grocery store. First paycheck.' He shrugs. 'You get paid back every Friday until we're even.'" Jake's face + ledger
  shot(T('M262'), { camF: K.faceCamF(jake, { dist: 4.2, side: 0.5, up: 0.1, roll: 5 }), ease: ease.lin,
    setup() { K.stage('cafe'); turnCrowd(-10); },
    update(c, u, t) { table(c, t, { jLook: -30, jex: t > T('M265') ? { eyes: 'half', brows: 'raised', mouth: 'smile' } : { eyes: 'open', brows: 'neutral', mouth: 'flat' } }); c.lipTarget = jake;
      env.visible = true; env.position.copy(w(CF, -0.2, 1.78, 2.0)); env.rotation.set(0, 0, 0);
      if (t > T('M265') && t < T('M266')) { K.put(jake, jake.root.position, 0, { ...jake.basePose, shoulder_L: [-30, 0, 40], shoulder_R: [-30, 0, -40] }, { y: jake.rootY, idle: 0 }); }
      U.hud({ label: 'lunch money ledger', value: t > T('M266') ? 'week 1 ✔' : '$ owed', sub: '3 years of Fridays · paying it back' }, t, word('M263', 'grocery')); } });
  // ===== 131 "Then, Tuesday morning, 6:04 a.m., your phone buzzes." the bedroom again (mirror of chapter 1)
  shot(T('M267'), { cam: K.cam([-1.2, 4.8, 4.6], [2.6, 1.6, -3.6], 46, 3, [0.2, 4.1, 2.2], [2.6, 1.7, -3.9], 44, 4), ease: ease.inOutSine,
    setup() { K.stage('bedroom'); },
    update(c, u, t) { K.chapter(c, 'TUESDAY', '6:04 AM', t, T('M267') + 0.2, 2.6); K.bedLie(true); K.lie(mc, w(BR, 4.2, 2.0, -4.25), 0, { hip_L: [2, 0, 4], hip_R: [2, 0, -4], knee_L: [0, 0, 0], knee_R: [0, 0, 0], head: [30, 0, 0], shoulder_L: [-6, 0, 12], shoulder_R: [-6, 0, -12], elbow_L: [-10, 0, 0], elbow_R: [-10, 0, 0] }); setExpr(c, mc, { eyes: 'closed', brows: 'neutral', mouth: 'flat' });
      if (t > word('M267', 'buzzes') - 0.1) { BR.phone.position.x = BR.origin.x + 1.3 + Math.sin(t * 60) * 0.012; BR.phoneScreen.material.color.set('#e8f4ff'); const p = D.proj(w(BR, 1.3, 1.7, -4.5)); D.add(D.mark(p.x, p.y - 30, 0.05, '))) ', 1, '#ffffff')); } } });
  // ===== 132 "A selfie. A girl with red hair in a wrestling jacket, looking absolutely terrified." phone frame = selfie (Brody)
  shot(T('M268'), { cam: K.cam([0.05, 3.25, 2.7], [-0.6, 3.1, 0.6], 40, 4, [0.05, 3.2, 2.45], [-0.6, 3.1, 0.6], 38, 5), ease: ease.out,
    setup() { K.stage('locker'); },
    update(c, u, t) { K.put(brody, w(LR, -0.6, 0, 0.5), 0.3, { shoulder_R: [-120, 0, -10], elbow_R: [-20, 0, 0], shoulder_L: [-40, 0, 20], elbow_L: [-110, 0, 0], head: [-4, 0, -8] }, { t });
      setExpr(c, brody, { eyes: 'wide', brows: 'worried', mouth: 'O', blush: 0.5, sweat: true });
      U.phone({ mode: 'selfie', x: 0.5, name: 'Unknown · photo', caption: t > word('M269', 'terrified') ? '...help?' : '' }, t, T('M268'), { tilt: 2, scale: 1.25 }); } });
  // ===== 133 "This is Brody. Don't laugh. You're the conspiracy guy, right?" the chat
  const chat = [{ from: 'in', text: 'This is Brody.', t: T('M270') + 0.05 }, { from: 'in', text: 'Don’t laugh.', t: T('M271') + 0.05 }, { from: 'in', text: 'You’re the conspiracy guy, right? 👀', t: T('M272') + 0.05 }];
  shot(T('M270'), { cam: K.cam([2.0, 3.4, -0.6], [4.1, 2.95, -3.3], 40, -5, [2.3, 3.35, -1.0], [4.1, 2.95, -3.3], 38, -6), ease: ease.lin,
    setup() { K.stage('bedroom'); },
    update(c, u, t) { K.sit(mc, w(BR, 4.2, 0, -3.2), 0, 1.85, { spine: [-14, 0, 0], hip_L: [-84, 0, 6], hip_R: [-84, 0, -6], knee_L: [6, 0, 0], knee_R: [6, 0, 0], shoulder_R: [-38, 0, -12], elbow_R: [-88, 0, 0], shoulder_L: [-30, 0, 14], elbow_L: [-80, 0, 0], head: [22, 0, 0] }, t);
      K.hold(Pr.phone, mc, 'R', [0.05, -0.12, 0.06]); setExpr(c, mc, t > T('M272') ? { eyes: 'happy', brows: 'raised', mouth: 'grin' } : { eyes: 'open', brows: 'raised', mouth: 'o' });
      U.phone({ ...BRODY_CHAT, msgs: chat }, t, T('M270') - 0.2); } });
  // ===== 134 "You show Jake the phone. He grins." cafeteria: you hold the phone out, Jake leans in -> his grin
  shot(T('M273'), { cam: K.cam([-0.7, 3.5, 5.2], [-0.7, 2.7, 1.35], 38, 4, [-0.7, 3.45, 4.6], [-0.7, 2.7, 1.35], 36, 5), ease: ease.lin,
    setup() { K.stage('cafe'); },
    update(c, u, t) { table(c, t, { phone: true, mLook: -25, jLook: 30, jex: t > T('M274') ? { eyes: 'happy', brows: 'raised', mouth: 'grin' } : { eyes: 'open', brows: 'raised', mouth: 'o' }, mex: { eyes: 'half', brows: 'raised', mouth: 'smirk' } }); } });
  // ===== 135 "'Step one,' he says. 'Pancakes.'" Jake's face, pancake sting
  shot(T('M275') - 0.05, { camF: K.faceCamF(jake, { dist: 4.0, side: 0.45, up: 0.1, roll: 8, push: 0.5 }), ease: ease.out,
    setup() { K.stage('cafe'); },
    update(c, u, t) { table(c, t, { phone: true, jLook: 10, jex: { eyes: 'happy', brows: 'cocky', mouth: 'grin' } }); c.lipTarget = jake;
      if (t > word('M276', 'pancakes')) { const p = D.proj(K.head(jake, 0.7)), k = clamp01((t - word('M276', 'pancakes')) / 0.3); D.add(D.mark(p.x + 120, p.y - 40, 0.1, '🥞', k)); D.add(D.burst(p.x + 120, p.y - 40, 0.1, Math.min(0.6, k), { color: '#f2c94c' })); } } });
  // ===== 136 "So, if your bully woke up as a girl and the only person who'd believe him was you, would you help him? Tell us in the comments..."
  shot(T('M277'), { cam: K.cam([4.8, 4.8, 8.6], [-0.7, 2.4, 1.4], 44, -3, [6.0, 6.0, 11.0], [-0.7, 2.4, 1.4], 46, -2), ease: ease.inOutSine,
    setup() { K.stage('cafe'); },
    update(c, u, t) { table(c, t, { jLook: -40, mLook: 30, jex: { eyes: 'happy', brows: 'raised', mouth: 'laugh' }, mex: { eyes: 'happy', brows: 'raised', mouth: 'laugh' } });
      const k = sm(clamp01((t - T('M277') - 0.3) / 0.5)); O.title.innerHTML = '<div class="l1">WOULD YOU</div><div class="l2">HELP HIM?</div><div class="l1" style="font-size:5vh;margin-top:2vh">tell us in the comments 👇</div>';
      O.title.style.opacity = k; O.title.style.transform = `scale(${0.85 + 0.15 * ease.out(k)})`; c.look.exposure = 1 - 0.25 * k;
      if (t > T('M278')) K.stamp('SUBSCRIBE 🔔<small>for more what ifs</small>', clamp01((t - T('M278') - 0.2) / 0.25));
      c.look.fade = seg(t, H.timing.duration - 1.0, H.timing.duration - 0.05); } });
}
