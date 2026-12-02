// CHAPTER 5 (M078-M107): Tuesday. Shadowing montage, the chair kicks (counter 1->11), "Because then it's twelve.",
// lunch: "Pencil" x5 (nobody looks at you), the senior drinks her chocolate milk, Rule One stops her, her hands shake,
// "Same move. Same smile." (flashback of Jake doing it to you), the quiet walk home at sunset.
import * as THREE from 'three';
import { P, V, PI, sm } from './kit.js';
import { ease, seg, clamp01, setExpr, walkCycle } from '../../director.js';
import { milkCarton } from '../../env/westbrook_rooms.js';

export default function (K, ctx, shot, H) {
  const { C, sets, D, U, Pr, O } = K, { T, at, word, E } = H;
  const { mc, jackie, jake, senior, mate1, mate2, freshman, brooke } = C;
  const HL = sets.hall, CL = sets.class, CF = sets.cafe, WK = sets.walk;
  const w = (S, x, y, z) => V(S.origin.x + x, y, z);
  const milk = milkCarton(); K.studioScene().add(milk); K.props.push(milk); milk.visible = false;

  // ---- classroom blocking: MC at his desk (row 1, col 1), the kicker right behind (row 2), Jackie at the next desk
  const desks = (c, t, { kick = 0, mex = { eyes: 'flat', brows: 'neutral', mouth: 'flat' }, jex = 'neutral', jLook = 0, mLook = 0 } = {}) => {
    K.sit(mc, CL.marks.mcSeat, PI, 0.95, { head: [6 + kick * 6, mLook, 0], chest: [kick * 5, 0, 0], shoulder_L: [-40, 0, 10], elbow_L: [-60, 0, 0], shoulder_R: [-40, 0, -10], elbow_R: [-60, 0, 0] }, t);
    K.sit(jackie, CL.marks.jackieSeat, PI, 0.95, { head: [4, jLook, 0], shoulder_L: [-40, 0, 10], elbow_L: [-60, 0, 0], shoulder_R: [-40, 0, -10], elbow_R: [-60, 0, 0] }, t);
    K.sit(mate1, CL.marks.kicker, PI, 0.95, { hip_R: [-80 - kick * 40, 0, -6], knee_R: [80 - kick * 60, 0, 0], head: [6, 0, 0], spine: [-6, 0, 0] }, t);
    setExpr(c, mc, mex); setExpr(c, jackie, jex); setExpr(c, mate1, { eyes: 'half', brows: 'cocky', mouth: 'smugSmile' });
  };
  // kick k (0..1 pulse) at each of 11 evenly spaced beats across M081-M082
  const kickT = (i) => word('M081', 'kicks') + i * ((E('M082') + 0.2 - word('M081', 'kicks')) / 11);
  const kickPulse = (t) => { let k = 0; for (let i = 0; i < 11; i++) { const d = t - kickT(i); if (d > 0 && d < 0.18) k = Math.max(k, Math.sin(d / 0.18 * PI)); } return k; };
  const kicks = (t) => { let n = 0; for (let i = 0; i < 11; i++) if (t >= kickT(i)) n++; return n; };

  // ===== 40  "Tuesday, Jackie shadows your whole day. Every class. Every hallway." chapter card + quick 2-angle montage
  shot(T('M078'), { cam: K.cam([7.4, 4.6, 8.2], [-1.0, 1.8, -1.0], 44, -6, [6.4, 4.2, 7.0], [-1.0, 1.8, -1.0], 42, -6), ease: ease.out,
    setup() { K.stage('class'); },
    update(c, u, t) { K.chapter(c, 'TUESDAY', 'day 4', t, T('M078') + 0.1, 2.6); desks(c, t, { jex: 'smile', jLook: -25 }); } });
  shot(T('M080') - 0.05, { camF: (c, u, t) => { const z = 6 - (t - T('M080')) * 1.6; return K.cam([1.6, 3.1, z - 4.6], [0.05, 2.7, z], 42, -7); }, ease: ease.lin,
    setup() { K.stage('hall'); K.crowd('hallWalls'); },
    update(c, u, t) { const z = 6 - (t - T('M080')) * 1.6; K.put(mc, w(HL, 0.55, 0, z), PI, walkCycle(t, 7), { idle: 0 }); K.put(jackie, w(HL, -0.45, 0, z + 0.1), PI, walkCycle(t + 0.4, 7.6), { idle: 0 }); setExpr(c, jackie, 'smile'); } });
  // ===== 41  "First period, the guy behind you kicks your chair. Eleven times. You don't turn around." low 3/4 from the aisle, kicks + counter
  shot(T('M081'), { cam: K.cam([1.2, 2.6, -0.4], [-2.0, 2.2, 1.5], 40, 6, [1.0, 2.55, -0.1], [-2.0, 2.2, 1.5], 38, 7), ease: ease.lin,
    setup() { K.stage('class'); },
    update(c, u, t) { const kp = kickPulse(t); desks(c, t, { kick: kp, jLook: -40, jex: { eyes: 'wide', brows: 'worried', mouth: 'tiny' } });
      const n = kicks(t); U.hud({ label: 'chair kicks', value: `🦵 × ${n}`, sub: n >= 11 ? 'you did not turn around' : '' }, t, word('M081', 'kicks') - 0.2);
      if (kp > 0.3) { const p = D.proj(K.head(mc, -1.6).add(V(0, 0, 0.6))); D.add(D.burst(p.x, p.y, 0.05, 0.3, { color: '#ffffff', spikes: 8, seed: n })); } } });
  // ===== 42  "'Why don't you say something?' she whispers." / "'Because then it's twelve.'" OTS pair
  shot(T('M084'), { cam: K.cam([-0.7, 2.95, -2.2], [2.0, 2.75, 1.45], 36, -6, [-0.6, 2.95, -1.9], [2.0, 2.75, 1.45], 35, -7), ease: ease.lin,
    setup() { K.stage('class'); },
    update(c, u, t) { desks(c, t, { jLook: 45, mLook: -10, jex: { eyes: 'open', brows: 'worried', mouth: 'tiny' } }); c.lipTarget = jackie; } });
  shot(T('M085') - 0.1, { cam: K.cam([0.7, 3.0, -2.2], [-2.0, 2.85, 1.45], 36, 7, [0.6, 3.0, -1.9], [-2.0, 2.85, 1.45], 35, 8), ease: ease.lin,
    setup() { K.stage('class'); },
    update(c, u, t) { desks(c, t, { mLook: -40, jLook: 45, mex: { eyes: 'half', brows: 'neutral', mouth: 'flat' } }); c.lipTarget = mc;
      U.hud({ label: 'chair kicks', value: '🦵 × 12?', sub: 'if he says anything' }, t, word('M085', 'twelve')); } });
  // ===== 43  "The girlfriend rumor changed some things. Not these." wide classroom, slow push
  shot(T('M086'), { cam: K.cam([7.6, 5.2, 9.0], [-1.5, 1.8, 0.5], 44, 4, [6.8, 4.8, 8.0], [-1.5, 1.8, 0.5], 42, 4), ease: ease.lin,
    setup() { K.stage('class'); },
    update(c, u, t) { const kp = t > T('M087') ? kickPulse(t - (T('M087') - kickT(0))) : 0; desks(c, t, { kick: kp }); if (t > T('M087')) K.tag(c, 'nt', mc, 'not these.', '', T('M087') + 0.05, 'red', 0.45, -4); } });
  // ===== 44  "By lunch, she's counting on her fingers. Five people have called you 'Pencil.' Not one of them looked at you when they said it."
  const lunch = (c, t, { jex = 'neutral', mex = { eyes: 'flat', brows: 'neutral', mouth: 'flat' }, count = 0, milkOn = true } = {}) => {
    K.sit(mc, CF.marks.mcSeat, 0, 0.95, { head: [8, 0, 0], shoulder_L: [-40, 0, 10], elbow_L: [-60, 0, 0], shoulder_R: [-40, 0, -10], elbow_R: [-60, 0, 0] }, t);
    const fing = count > 0 ? { shoulder_L: [-70, 0, 20], elbow_L: [-100, 0, 0], head: [10, -20, 0] } : { shoulder_L: [-40, 0, 10], elbow_L: [-60, 0, 0] };
    K.sit(jackie, CF.marks.jackieSeat, 0, 0.95, { head: [6, -10, 0], shoulder_R: [-40, 0, -10], elbow_R: [-60, 0, 0], ...fing }, t);
    setExpr(c, jackie, jex); setExpr(c, mc, mex);
    if (milkOn) { milk.visible = true; milk.position.copy(CF.marks.jackieTray.p).add(V(0.25, 1.82, -0.05)); milk.rotation.set(0, 0, 0); }
  };
  shot(T('M088'), { cam: K.cam([2.2, 3.4, 4.6], [0.7, 2.4, 1.4], 38, -5, [2.0, 3.35, 4.1], [0.7, 2.4, 1.4], 36, -6), ease: ease.lin,
    setup() { K.stage('cafe'); },
    update(c, u, t) { const n = Math.min(5, Math.floor(seg(t, word('M089', 'five') - 0.6, E('M090')) * 6)); lunch(c, t, { count: n, jex: { eyes: 'flat', brows: 'skeptical', mouth: 'flat' } });
      U.hud({ label: '"Pencil" today', value: '✋ × ' + n, sub: n >= 5 ? 'looked at you: 0' : '' }, t, T('M088') + 0.3);
      // the callers walk past behind you, not looking
      const passer = (ch, t0, x0) => { const k = (t - t0) / 2.2; if (k < 0 || k > 1) { ch.root.visible = false; return; } K.put(ch, w(CF, x0 - k * 7, 0, -0.7), -PI / 2, walkCycle(t, 7), { idle: 0 }); setExpr(c, ch, { eyes: 'half', brows: 'neutral', mouth: 'smirk' }); K.tag(c, 'pc' + ch.key, ch, '"Pencil."', '(eyes on phone)', t0 + 0.4, '', 0.35, 0); };
      passer(mate2, word('M089', 'five') - 0.2, 4.5); passer(freshman, word('M090', 'not') - 0.4, 4.2); } });
  // ===== 45  "Then a senior stops at your table." low angle up at the senior, Dutch
  const seniorAt = (c, t, pose = {}, ex = { eyes: 'half', brows: 'cocky', mouth: 'smugSmile' }) => { K.put(senior, w(CF, 1.75, 0, 0.05), 0.25, { head: [4, 0, 0], ...pose }, { t }); setExpr(c, senior, ex); };
  shot(T('M091'), { cam: K.cam([4.6, 1.7, 1.2], [1.8, 3.3, 0.05], 42, 10, [4.3, 1.75, 1.1], [1.8, 3.35, 0.05], 40, 11), ease: ease.out,
    setup() { K.stage('cafe'); },
    update(c, u, t) { lunch(c, t, { jex: { eyes: 'open', brows: 'raised', mouth: 'flat' } }); seniorAt(c, t); K.tag(c, 'sen', senior, 'a senior', '', T('M091') + 0.4, '', 0.45, -5); } });
  // ===== 46  "He picks up Jackie's chocolate milk, drinks the whole thing, and puts the empty carton back on her tray." 'Welcome to Westbrook, new girl.'
  shot(T('M092'), { cam: K.cam([4.4, 3.6, 4.4], [1.2, 2.9, 0.8], 40, -6, [4.0, 3.5, 3.9], [1.2, 2.9, 0.8], 38, -7), ease: ease.lin,
    setup() { K.stage('cafe'); },
    update(c, u, t) { const t1 = word('M092', 'picks'), t2 = word('M092', 'drinks'), t3 = word('M092', 'puts');
      const reach = t < t1 ? 0 : t < t2 ? sm((t - t1) / 0.5) : t < t3 ? 1 : 1 - sm((t - t3) / 0.6);
      const drink = t > t2 && t < t3 ? 1 : 0;
      lunch(c, t, { milkOn: false, jex: { eyes: 'wide', brows: 'raised', mouth: 'o' } });
      seniorAt(c, t, drink ? { shoulder_R: [-150, 0, -30], elbow_R: [-90, 0, 0], head: [-24, 0, 0] } : { shoulder_R: [-40 - 30 * reach, 0, -10], elbow_R: [-30, 0, 0] }, drink ? { eyes: 'closed', brows: 'raised', mouth: 'O' } : { eyes: 'half', brows: 'cocky', mouth: 'smugSmile' });
      if (reach > 0.3 || drink) { K.hold(milk, senior, 'R', [0, -0.12, 0.06]); } else { milk.visible = true; milk.position.copy(CF.marks.jackieTray.p).add(V(0.25, 1.82, -0.05)); milk.rotation.set(0, 0, 0); }
      if (drink) { const p = D.proj(K.head(senior, 0.2)); D.add(D.mark(p.x + 90, p.y - 40, 0.055, Math.sin(t * 10) > 0 ? 'glug' : 'glug glug', 1, '#ffffff')); }
      if (t > T('M093')) { c.lipTarget = senior; K.tag(c, 'wel', senior, '"Welcome to Westbrook"', 'new girl', T('M093') + 0.1, 'red', 0.45, 4); } } });
  // ===== 47  "She starts to stand up. Her mouth opens. Then she remembers rule one. She sits back down." Jackie MS, RULE ONE flash card
  shot(T('M094'), { cam: K.cam([2.8, 3.1, 4.4], [1.35, 2.6, 1.35], 38, 6, [2.6, 3.1, 4.0], [1.35, 2.6, 1.35], 36, 6), ease: ease.lin,
    setup() { K.stage('cafe'); },
    update(c, u, t) { const up = t < T('M096') ? sm(clamp01((t - T('M094')) / 0.6)) : 1 - sm(clamp01((t - word('M097', 'sits')) / 0.5));
      K.sit(mc, CF.marks.mcSeat, 0, 0.95, { head: [4, 20, 0] }, t); setExpr(c, mc, { eyes: 'open', brows: 'worried', mouth: 'frown' });
      if (up > 0.02) { K.unsit(jackie); K.put(jackie, CF.marks.jackieSeat.p.clone().add(V(0, 0, -0.3 * up)), 0, { hip_L: [-80 * (1 - up), 0, 0], hip_R: [-80 * (1 - up), 0, 0], knee_L: [80 * (1 - up), 0, 0], knee_R: [80 * (1 - up), 0, 0], shoulder_L: [-20, 0, 20], shoulder_R: [-20, 0, -20], spine: [10 * (1 - up), 0, 0] }, { y: -(1 - up) * 0.75, idle: 0 }); }
      else K.sit(jackie, CF.marks.jackieSeat, 0, 0.95, { head: [8, 0, 0] }, t);
      setExpr(c, jackie, t > word('M095', 'mouth') && t < T('M096') ? { eyes: 'angryEye', brows: 'angry', mouth: 'O' } : t >= T('M096') ? { eyes: 'half', brows: 'worried', mouth: 'flat' } : { eyes: 'angryEye', brows: 'angry', mouth: 'grit' });
      const kr = clamp01((t - word('M096', 'rule')) / 0.15) * (1 - clamp01((t - E('M096') - 0.2) / 0.25)); if (kr > 0) K.stamp('RULE #1<small>don’t draw attention</small>', kr); } });
  // ===== 48  "She just sits there. Her hands are shaking. Not because she's scared." hands on the tray, straight frame, music out
  shot(T('M098'), { cam: K.cam([1.6, 3.3, 4.6], [1.35, 1.95, 1.8], 38, 0, [1.55, 3.25, 4.3], [1.35, 1.95, 1.8], 36, 0), ease: ease.lin,
    setup() { K.stage('cafe'); },
    update(c, u, t) { const sh = t > T('M099') ? 1 : 0;
      K.sit(jackie, CF.marks.jackieSeat, 0, 0.95, { head: [14, 0, 0], shoulder_L: [-46, 0, 10], elbow_L: [-56 + Math.sin(t * 40) * 3 * sh, 0, 0], shoulder_R: [-46, 0, -10], elbow_R: [-56 + Math.cos(t * 37) * 3 * sh, 0, 0] }, t);
      K.sit(mc, CF.marks.mcSeat, 0, 0.95, { head: [4, 20, 0] }, t); setExpr(c, jackie, { eyes: 'angryEye', brows: 'angry', mouth: 'grit' });
      milk.visible = true; milk.position.copy(CF.marks.jackieTray.p).add(V(0.25, 1.82, -0.05)); milk.rotation.set(0, 0, 0.0);
      if (t > T('M100')) K.tag(c, 'ns', jackie, 'not scared.', '', T('M100') + 0.1, 'red', 0.4, -3); } });
  // ===== 49  "Because that's exactly what Jake used to do to you. Same move. Same smile." flashback: Jake drinks YOUR milk -> back to the senior
  shot(T('M101'), { cam: K.cam([4.0, 3.4, 4.2], [0.6, 2.8, 0.7], 40, -6, [3.7, 3.35, 3.8], [0.6, 2.8, 0.7], 38, -7), ease: ease.lin,
    setup() { K.stage('cafe'); },
    update(c, u, t) { K.flashback(c);
      K.sit(mc, CF.marks.mcSeat, 0, 0.95, { head: [12, 0, 0] }, t); setExpr(c, mc, { eyes: 'half', brows: 'worried', mouth: 'frown' }); jackie.root.visible = false;
      K.put(jake, w(CF, 0.4, 0, 0.05), 0.25, { shoulder_R: [-150, 0, -30], elbow_R: [-90, 0, 0], head: [-24, 0, 0] }, { t }); setExpr(c, jake, { eyes: 'closed', brows: 'raised', mouth: 'O' }); K.hold(milk, jake, 'R', [0, -0.12, 0.06]);
      K.tag(c, 'ys', jake, 'Jake, 3 years ago', 'your milk', T('M101') + 0.3, 'red', 0.45, -4); } });
  shot(T('M102') - 0.05, { cam: K.cam([4.8, 2.0, 1.6], [1.8, 3.3, 0.05], 40, 9, [4.5, 2.05, 1.5], [1.8, 3.35, 0.05], 38, 10), ease: ease.out,
    setup() { K.stage('cafe'); },
    update(c, u, t) { lunch(c, t, { milkOn: false }); seniorAt(c, t, {}, { eyes: 'half', brows: 'cocky', mouth: 'smugGrin' }); K.tag(c, 'sm', senior, 'same move.', '', T('M102'), 'yel', 0.45, 4); } });
  shot(T('M103') - 0.05, { cam: K.cam([-2.4, 2.3, -1.6], [1.2, 3.3, 0.05], 40, -9, [-2.2, 2.35, -1.4], [1.2, 3.35, 0.05], 38, -10), ease: ease.out,
    setup() { K.stage('cafe'); },
    update(c, u, t) { K.flashback(c); K.sit(mc, CF.marks.mcSeat, 0, 0.95, { head: [12, 0, 0] }, t); jackie.root.visible = false;
      K.put(jake, w(CF, 1.2, 0, 0.05), -1.5, { head: [4, 0, 0] }, { t }); setExpr(c, jake, { eyes: 'half', brows: 'cocky', mouth: 'smugGrin' }); K.tag(c, 'ss', jake, 'same smile.', '', T('M103'), 'yel', 0.45, -4); } });
  // ===== 50  "After school, she's quiet the whole walk home." / 'How do you do this every day?' / 'You get used to it.' / 'You shouldn't have to.'
  const walkHome = (c, t, t0, { jex = { eyes: 'half', brows: 'worried', mouth: 'flat' }, mex = { eyes: 'half', brows: 'neutral', mouth: 'flat' }, jy = 0, my = 0 } = {}) => {
    const z = 22 - (t - t0) * 0.9; K.put(mc, w(WK, 1.55, 0, z), PI, { ...walkCycle(t, 5.6), head: [4, my, 0] }, { idle: 0 }); K.put(jackie, w(WK, 0.45, 0, z + 0.2), PI, { ...walkCycle(t + 0.4, 6), head: [12, jy, 0] }, { idle: 0 });
    setExpr(c, jackie, jex); setExpr(c, mc, mex); return z; };
  const wt0 = T('M104');
  shot(wt0, { camF: (c, u, t) => { const z = 22 - (t - wt0) * 0.9; return K.cam([-5.5, 2.6, z - 3.0], [1.0, 2.6, z], 42, 2); }, ease: ease.lin,
    setup() { K.stage('walk'); }, update(c, u, t) { walkHome(c, t, wt0); } });
  shot(T('M105') - 0.1, { camF: (c, u, t) => { const z = 22 - (t - wt0) * 0.9; return K.cam([-0.5, 3.4, z - 4.0], [1.0, 2.95, z], 38, -4); }, ease: ease.lin,
    setup() { K.stage('walk'); },
    update(c, u, t) { walkHome(c, t, wt0, { jex: t > T('M107') ? { eyes: 'open', brows: 'worried', mouth: 'frown' } : { eyes: 'half', brows: 'worried', mouth: 'flat' }, jy: -22, my: 18 });
      c.lipTarget = t < T('M106') ? jackie : t < T('M107') ? mc : jackie; } });
}
