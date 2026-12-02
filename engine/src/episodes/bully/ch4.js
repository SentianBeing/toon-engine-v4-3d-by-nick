// CHAPTER 4 (M058-M077): Monday. Jackie glued to your side, the rumour spreads (meter + whisper doodles), "She's your
// girlfriend." Brooke at your locker: "Okay. How?" / "We've been on and off since sixth grade." / Mostly on. Every Friday.
// Lunch: people know your name (popularity bar). "Correct it." "Tomorrow." -> You do not correct it tomorrow.
import * as THREE from 'three';
import { P, V, PI, sm } from './kit.js';
import { ease, seg, clamp01, setExpr, walkCycle } from '../../director.js';
import { Crowd3D } from '../../env/crowd3d.js';
import { KIDS } from '../../env/westbrook.js';
import { rand, resetSeed } from '../../toon.js';

export default function (K, ctx, shot, H) {
  const { C, sets, D, U, Pr, O } = K, { T, at, word, E } = H;
  const { mc, jackie, brooke, freshman, mate2 } = C;
  const HL = sets.hall, CA = sets.campus, CF = sets.cafe;
  const w = (S, x, y, z) => V(S.origin.x + x, y, z);

  // ---- hallway crowd lining the lockers (whisperers), facing the middle of the hall
  resetSeed(141); const ppl = [];
  for (let z = -26; z <= 26; z += 2.2) for (const s of [-1, 1]) { if (rand() < 0.35 || (s > 0 && Math.abs(z + 3) < 3.5)) continue; ppl.push({ x: s * 3.9 + (rand() - 0.5) * 0.4, z: z + (rand() - 0.5) * 0.6, variant: KIDS[Math.floor(rand() * KIDS.length)], facing: -s * PI / 2 + PI + (rand() - 0.5) * 0.8, expr: rand() < 0.5 ? 'smile' : 'neutral' }); }
  const hallCrowd = K.addCrowd('hallWalls', new Crowd3D(ppl, { posture: 'stand', seed: 142 }), 'hall');
  const fwd = new THREE.Vector3();
  hallCrowd.visibleIf = (p) => K.nearHide(p); const _unused = (p) => { const cam = K.studioCam(); cam.getWorldDirection(fwd); const fl = Math.hypot(fwd.x, fwd.z) || 1, fx = fwd.x / fl, fz = fwd.z / fl;
    const dx = p.x - cam.position.x, dz = p.z - cam.position.z; if (Math.hypot(dx, dz) < 2.4) return false; const al = dx * fx + dz * fz, lat = Math.abs(dx * fz - dz * fx); return !(al > 0 && al < 4.6 && lat < 1.0 + al * 0.28); };
  // ---- campus: a few students walking in
  resetSeed(143); const cp = []; for (let i = 0; i < 16; i++) cp.push({ x: (rand() < 0.5 ? -1 : 1) * (2.6 + rand() * 4), z: -4 + rand() * 18, variant: KIDS[Math.floor(rand() * KIDS.length)], facing: (rand() - 0.5) * 0.6, expr: 'smile' });
  K.addCrowd('campusWalk', new Crowd3D(cp, { posture: 'stand', seed: 144 }), 'campus');

  const walkPair = (c, t, t0, { z0 = 18, speed = 1.6, jex = 'smile', mex = 'neutral' } = {}) => {   // both walk down the hall towards -z, Jackie glued to your left
    const z = z0 - (t - t0) * speed, bob = (k) => Math.abs(Math.cos(t * 7 + k)) * 0.04;
    K.put(mc, w(HL, 0.55, 0, z), PI, walkCycle(t, 7), { idle: 0 }); mc.J.root.position.y = bob(0);
    K.put(jackie, w(HL, -0.45, 0, z + 0.1), PI - 0.08, walkCycle(t + 0.4, 7.6), { idle: 0 }); jackie.J.root.position.y = bob(1);
    setExpr(c, jackie, jex); setExpr(c, mc, mex);
    return z;
  };
  const MCL = w(HL, 4.3, 0, -3.0);        // MC's locker spot (right wall)

  // ===== 31  "Monday, there's a problem." campus establishing, students walking in, chapter card
  shot(T('M058'), { cam: K.cam([7.5, 2.2, 22], [0, 5.5, -10], 46, -4, [6.0, 2.6, 19], [0, 5.2, -10], 44, -5), ease: ease.inOutSine,
    setup() { K.stage('campus'); K.crowd('campusWalk'); },
    update(c, u, t) { K.chapter(c, 'MONDAY', 'day 3', t, T('M058') + 0.1, 2.4);
      K.put(mc, w(CA, 0.6, 0, 8 - u * 2.5), PI, walkCycle(t, 7), { idle: 0 }); K.put(jackie, w(CA, -0.5, 0, 8.1 - u * 2.5), PI, walkCycle(t + 0.4, 7.6), { idle: 0 }); setExpr(c, jackie, 'smile'); } });
  // ===== 32  "Jackie is new. Jackie is pretty. And Jackie won't leave your side." tracking shot backwards down the hall, tags on each beat
  shot(T('M059'), { camF: (c, u, t) => { const z = 18 - (t - T('M059')) * 1.6; return K.cam([0.2, 3.5, z - 5.4], [0.05, 2.7, z], 40, 5, null, null, null, null); }, ease: ease.lin,
    setup() { K.stage('hall'); K.crowd('hallWalls'); },
    update(c, u, t) { walkPair(c, t, T('M059'));
      K.tag(c, 'new', jackie, 'new', '', word('M059', 'new'), 'blue', 0.45, -6);
      K.tag(c, 'pretty', jackie, 'pretty', '', word('M060', 'pretty'), 'yel', 1.05, 5);
      if (t > word('M061', 'leave')) K.worldTag(c, 'side', K.head(mc, -0.3).add(V(-0.55, 0, 0)), 'won’t leave your side', '0 cm', word('M061', 'leave'), 'red', -3); } });
  // ===== 33  "So by second period, the whole school has decided the same thing. She's your girlfriend." whispers spread (heart doodles), meter fills, stamp
  shot(T('M062'), { cam: K.cam([2.8, 5.6, -8], [0, 2.4, 4], 46, 6, [2.4, 5.0, -6.2], [0, 2.4, 4], 44, 8), ease: ease.inOutSine,
    setup() { K.stage('hall'); K.crowd('hallWalls'); hallCrowd.glareAt(w(HL, 0, 2.5, 6), T('M062') + 0.2, { speed: 0.04, jitter: 0.3, expr: 'ooh' }); },
    update(c, u, t) { walkPair(c, t, T('M062'), { z0: 9, speed: 0.9 });
      const k = clamp01((t - T('M062')) / (T('M063') - T('M062')));
      U.hud({ label: 'girlfriend rumour', value: `<div style="width:26vh;height:2.6vh;border:.4vh solid #10142a;border-radius:1.4vh;overflow:hidden;background:#fff"><div style="width:${Math.round(k * 100)}%;height:100%;background:#e86aa0"></div></div>`, sub: k < 0.5 ? '2nd period...' : 'WHOLE SCHOOL' }, t, T('M062') + 0.1);
      resetSeed(9); for (let i = 0; i < 9; i++) { const ph = rand(), zz = 10 - i * 3.4, side = i % 2 ? 1 : -1; const p = D.proj(w(HL, side * 3.6, 3.8 + rand() * 0.4, zz)); const kk = clamp01((t - T('M062') - i * 0.22) / 0.4);
        if (p.ok && kk > 0) D.add((g, ww, h) => { g.globalAlpha = kk * (0.6 + 0.4 * Math.sin(t * 5 + ph * 6)); g.font = `${h * 0.05}px "Permanent Marker"`; g.textAlign = 'center'; g.lineWidth = h * 0.008; g.strokeStyle = '#10142a'; const s = i % 3 === 0 ? '💕' : i % 3 === 1 ? 'psst' : '!?'; g.strokeText(s, p.x, p.y - kk * h * 0.03); g.fillStyle = '#ff7ab0'; g.fillText(s, p.x, p.y - kk * h * 0.03); }); }
      if (t > word('M063', 'girlfriend') - 0.15) K.stamp('GIRLFRIEND?!<small>(she is not)</small>', clamp01((t - word('M063', 'girlfriend') + 0.15) / 0.2)); } });
  // ===== 34  "Brooke, who has never looked at you once in four years, stops you at your locker. 'Okay. How?'" clean 2-shot at the lockers, Dutch
  const brookeAt = (c, t, ex = { eyes: 'half', brows: 'skeptical', mouth: 'flat' }) => { K.put(brooke, w(HL, 2.6, 0, -2.2), PI / 2 + 0.9, { shoulder_R: [-60, 0, -6], elbow_R: [-80, 0, 0], head: [0, 0, 4] }, { t }); K.hold(Pr.phone, brooke, 'R', [0.05, -0.12, 0.06]); setExpr(c, brooke, ex); };
  shot(T('M064'), { cam: K.cam([0.0, 3.4, -7.4], [3.6, 2.8, -2.6], 40, 8, [0.4, 3.35, -6.6], [3.6, 2.8, -2.6], 38, 9), ease: ease.lin,
    setup() { K.stage('hall'); K.crowd('hallWalls'); },
    update(c, u, t) { K.put(mc, MCL, -PI / 2 - 0.5, { head: [4, 0, 0] }, { t }); setExpr(c, mc, t > T('M065') ? { eyes: 'wide', brows: 'raised', mouth: 'o' } : { eyes: 'open', brows: 'neutral', mouth: 'flat' });
      brookeAt(c, t); c.lipTarget = brooke;
      K.tag(c, 'brk', brooke, 'BROOKE', 'looked at you: 0 times in 4 yrs', word('M064', 'brooke'), 'yel', 0.45, -4); } });
  // ===== 34b "Okay. How?" Brooke's face (she's the one talking)
  shot(T('M065') - 0.05, { camF: K.faceCamF(brooke, { dist: 4.0, side: 0.5, up: 0.1, roll: -5, push: 0.4 }), ease: ease.lin,
    setup() { K.stage('hall'); K.crowd('hallWalls'); },
    update(c, u, t) { K.put(mc, MCL, -PI / 2 - 0.5, { head: [4, 0, 0] }, { t }); setExpr(c, mc, { eyes: 'shrink', brows: 'worried', mouth: 'wavy' });
      brookeAt(c, t, { eyes: 'half', brows: 'skeptical', mouth: 'smugSmile' }); c.lipTarget = brooke; } });
  // ===== 35  "Jackie walks up behind you. 'We've been on and off since sixth grade.'" over Brooke's shoulder: Jackie leans in past MC
  shot(T('M067'), { cam: K.cam([0.9, 3.6, -6.4], [4.1, 3.0, -3.6], 38, -7, [1.2, 3.55, -6.0], [4.1, 3.0, -3.6], 36, -8), ease: ease.out,
    setup() { K.stage('hall'); K.crowd('hallWalls'); },
    update(c, u, t) { K.put(mc, MCL, -PI / 2 - 0.5, P.stand, { t }); setExpr(c, mc, { eyes: 'half', brows: 'worried', mouth: 'wavy', sweat: true });
      const k = sm(clamp01((t - T('M067')) / 0.8)); K.put(jackie, w(HL, 4.5 - 0.25 * k, 0, -4.4 + 0.5 * k), -2.6, { spine: [8 * k, 0, 0], head: [-6, 0, -10 * k], shoulder_R: [-40 * k, 0, -10], elbow_R: [-60 * k, 0, 0] }, { t });
      setExpr(c, jackie, { eyes: 'half', brows: 'cocky', mouth: 'smugSmile', blush: 0.4 }); c.lipTarget = t > T('M068') ? jackie : null;
      brookeAt(c, t, { eyes: 'wide', brows: 'raised', mouth: 'o' }); } });
  // ===== 36  "Mostly on. Every Friday." Jackie MCU, tiny smirk, the yellow gag tag
  shot(T('M069'), { cam: K.cam([1.9, 3.4, -6.6], [4.2, 2.95, -3.9], 36, 6, [2.05, 3.4, -6.3], [4.2, 2.95, -3.9], 34, 7), ease: ease.out,
    setup() { K.stage('hall'); K.crowd('hallWalls'); },
    update(c, u, t) { K.put(mc, MCL, -PI / 2 - 0.5, P.stand, { t }); K.put(jackie, w(HL, 4.25, 0, -3.9), -2.6, { spine: [8, 0, 0], head: [-6, 0, -10] }, { t });
      setExpr(c, jackie, { eyes: 'smug', brows: 'cocky', mouth: 'smugGrin', blush: 0.3 }); brookeAt(c, t, { eyes: 'wide', brows: 'raised', mouth: 'o' });
      K.tag(c, 'mostly', jackie, 'mostly on 😏', 'every Friday', word('M069', 'mostly'), 'yel', 0.5, 5); } });
  // ===== 37  "By lunch, people know your real name. Not 'Pencil.' Your name. You've been invisible for four years, and Jake made you popular in four hours."
  shot(T('M071'), { cam: K.cam([4.6, 4.6, 6.4], [0.2, 2.4, 1.6], 44, -5, [3.6, 4.2, 5.4], [0.2, 2.4, 1.6], 42, -6), ease: ease.inOutSine,
    setup() { K.stage('cafe'); },
    update(c, u, t) { K.sit(mc, CF.marks.mcSeat, 0, 0.95, { head: [4, 0, 0] }, t); K.sit(jackie, CF.marks.jackieSeat, 0, 0.95, { head: [4, -20, 0] }, t);
      setExpr(c, mc, t > T('M072') ? { eyes: 'happy', brows: 'raised', mouth: 'smile', blush: 0.4 } : { eyes: 'open', brows: 'raised', mouth: 'flat' }); setExpr(c, jackie, 'smile');
      const wave = (ch, x, z, rot, t0) => { K.put(ch, w(CF, x, 0, z), rot, { shoulder_R: [-160 + Math.sin(t * 9) * 15, 0, -20], elbow_R: [-20, 0, 0] }, { t }); setExpr(ch === brooke ? c : c, ch, { eyes: 'happy', brows: 'raised', mouth: 'D' }); if (t > t0) K.tag(c, 'hey' + ch.key, ch, 'hey! 👋', 'says your REAL name', t0, '', 0.4, 0); };
      wave(freshman, -2.4, -1.6, 0.6, word('M071', 'real')); wave(mate2, 2.9, -1.4, -0.6, word('M073', 'name'));
      const k = clamp01((t - word('M074', 'popular')) / 1.2);
      U.hud({ label: 'popularity', value: `<div style="width:26vh;height:2.6vh;border:.4vh solid #10142a;border-radius:1.4vh;overflow:hidden;background:#fff"><div style="width:${Math.round(4 + k * 90)}%;height:100%;background:#2fb3a3"></div></div>`, sub: k > 0.5 ? 'known in 4 HOURS' : 'invisible: 4 years' }, t, T('M071') + 0.3);
      if (t > word('M072', 'pencil')) { const p = D.proj(K.head(mc, 1.1)); const kk = clamp01((t - word('M072', 'pencil')) / 0.3); D.add((g, ww, h) => { g.globalAlpha = kk; g.font = `${h * 0.05}px "Permanent Marker"`; g.textAlign = 'center'; g.lineWidth = h * 0.009; g.strokeStyle = '#10142a'; g.strokeText('PENCIL', p.x, p.y); g.fillStyle = '#ffffff'; g.fillText('PENCIL', p.x, p.y); g.strokeStyle = '#e2342a'; g.beginPath(); g.moveTo(p.x - h * 0.09, p.y - h * 0.012); g.lineTo(p.x + h * 0.09, p.y - h * 0.02); g.stroke(); }); } } });
  // ===== 38  "'Correct it,' Jackie hisses." / "'Tomorrow.'" side 2-shot at the table, shot/reverse feel with a slow lateral move
  shot(T('M075'), { camF: K.faceCamF(jackie, { dist: 3.8, side: 0.3, up: 0.1, roll: -6, push: 0.4, front: true }), ease: ease.lin,
    setup() { K.stage('cafe'); },
    update(c, u, t) { cafe75(c, u, t); } });
  shot(T('M076') - 0.05, { camF: K.faceCamF(mc, { dist: 3.8, side: -0.3, up: 0.1, roll: 6, push: 0.3, front: true }), ease: ease.lin,
    setup() { K.stage('cafe'); },
    update(c, u, t) { cafe75(c, u, t); } });
  function cafe75(c, u, t) { K.sit(mc, CF.marks.mcSeat, 0.15, 0.95, { head: [4, 18, 0] }, t); K.sit(jackie, CF.marks.jackieSeat, -0.35, 0.95, { head: [6, -10, 0], spine: [6, 0, 0] }, t);
      setExpr(c, jackie, { eyes: 'angryEye', brows: 'angry', mouth: 'grit', blush: 0.5 }); setExpr(c, mc, t > T('M076') ? { eyes: 'half', brows: 'neutral', mouth: 'smirk' } : { eyes: 'squint', brows: 'skeptical', mouth: 'flat' });
      c.lipTarget = t < T('M076') ? jackie : mc; }
  // ===== 39  "You do not correct it tomorrow." marker card
  shot(T('M077'), { cam: K.cam([0.6, 4.6, 6.2], [0.6, 2.6, 1.35], 40, 0, [0.6, 4.4, 5.4], [0.6, 2.6, 1.35], 38, 0), ease: ease.out,
    setup() { K.stage('cafe'); },
    update(c, u, t) { K.sit(mc, CF.marks.mcSeat, 0, 0.95, { head: [4, 0, 0] }, t); K.sit(jackie, CF.marks.jackieSeat, 0, 0.95, { head: [4, -25, 0] }, t);
      setExpr(c, mc, { eyes: 'happy', brows: 'raised', mouth: 'smile', blush: 0.5 }); setExpr(c, jackie, { eyes: 'flat', brows: 'skeptical', mouth: 'flat' });
      K.stamp('NARRATOR: he did not<small>correct it tomorrow.</small>', clamp01((t - word('M077', 'correct')) / 0.2)); } });
}
