// CHAPTER 9 (M196-M254): Friday. The blockade ("Say your real name."), her hands tingle, her hair gets shorter in front
// of forty cameras, BANG (the hook, now from the other side), whispered "Don't. Move.", she grows to your eye level,
// your hoodie over her head, the run, the boys' locker room: Jake in a duck crop top, the apology, "It's unisex."
import * as THREE from 'three';
import { P, V, PI, sm } from './kit.js';
import { ease, seg, clamp01, setExpr, walkCycle } from '../../director.js';
import { blendPoses } from '../../rig.js';
import { KIDS } from '../../env/westbrook.js';
import { rand, resetSeed } from '../../toon.js';

export default function (K, ctx, shot, H) {
  const { C, sets, D, U, Pr, O } = K, { T, at, word, E } = H;
  const { mc, mcTee, jackie, jakeDuck, brooke, mate2 } = C;
  const HL = sets.hall, LR = sets.locker, ox = HL.origin.x;
  const w = (x, y, z) => V(ox + x, y, z), wl = (x, y, z) => V(LR.origin.x + x, y, z);
  const face = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
  const lerpV = (a, b, k) => a.clone().lerp(b, k);

  // ---- blocking (the hook spot: left lockers, z = 0)
  const JP = w(-4.6, 0, 0), JROT = PI / 2, MP = w(-3.66, 0, -0.30), MROT = -PI / 2 + 0.32;      // the BANG pair (same as the hook)
  const BRK = w(-1.5, 0, -1.6), JPRE = w(-4.3, 0, 0.7), MPRE = w(-3.05, 0, 1.45);
  const MP2 = w(-2.95, 0, -0.12), MROT2 = face(MP2, JP), MSTAND = { spine: [2, 0, 0], neck: [-2, 0, 0], head: [-2, 0, 0], shoulder_R: [-10, 0, -8], shoulder_L: [-10, 0, 8], elbow_R: [-20, 0, 0], elbow_L: [-20, 0, 0] };
  const tBang = word('M214', 'bang') + 0.02, tHair0 = word('M208', 'hair'), tGrow0 = T('M226'), tGrow1 = T('M230'), tPull = word('M232', 'pull'), tThrow = word('M232', 'throw'), tRun = word('M232', 'run') - 0.3;
  // hair / height / tightness of the transformation at time t
  const hairK = (t) => 1 - 0.68 * sm(clamp01((t - tHair0) / (T('M227') - tHair0)));
  const growK = (t) => sm(clamp01((t - tGrow0) / (tGrow1 - tGrow0)));

  // ---- crowds: the blockade (phones up) around the hook spot, and the crowd waiting outside the locker room
  resetSeed(191); const blk = [];
  for (let i = 0; i < 44; i++) { const x = -3.6 + rand() * 8.0, z = -9 + rand() * 18; if (Math.hypot(x + 4.1, z - 0.6) < 3.0) continue; blk.push({ x, z, variant: KIDS[Math.floor(rand() * KIDS.length)], facing: Math.atan2(-4.1 - x, 0.6 - z) + PI, expr: rand() < 0.6 ? 'ooh' : 'neutral' }); }
  const BC = K.addPhoneCrowd('blockade', 'hall', blk, { x: -4.1, z: 0.6 });
  resetSeed(192); const wt = [];
  for (let i = 0; i < 26; i++) { const a = PI * 0.55 + rand() * PI * 0.9, r = 3.4 + rand() * 3; const x = 3.8 + Math.cos(a) * r, z = 20.5 + Math.sin(a) * r; if (x > 4.6 || x < -4.4) continue; wt.push({ x, z, variant: KIDS[Math.floor(rand() * KIDS.length)], facing: Math.atan2(3.8 - x, 20.5 - z) + PI, expr: 'ooh' }); }
  const WC = K.addPhoneCrowd('waiting', 'hall', wt, { x: 4.0, z: 20.5 });

  // ================= state of the Friday hallway at time t
  const friday = (c, t, { crowd = true } = {}) => {
    jackie.setHairLength(hairK(t)); const g = growK(t); jackie.root.scale.setScalar(1 + 0.12 * g);
    const tight = clamp01((t - T('M224')) / 2) * 0.06; jackie.J.chest.scale.set(1 + tight + 0.08 * g, 1, 1 + tight);
    if (t < tBang - 0.25) {
      // walking in (M196-M198), then cornered by the blockade
      const k = clamp01((t - T('M196')) / (T('M198') + 1.6 - T('M196')));
      const jp = lerpV(w(-4.2, 0, 9), JPRE, k), mp = lerpV(w(-2.9, 0, 9.6), MPRE, k), walking = k < 1;
      K.put(jackie, jp, walking ? PI : face(JPRE, BRK), walking ? walkCycle(t, 7) : { head: [t > T('M204') && t < T('M206') ? 26 : 2, t > T('M206') ? 30 : 0, 0], shoulder_L: [t > T('M204') ? -50 : -10, 0, 12], elbow_L: [t > T('M204') ? -80 : -10, 0, 0], shoulder_R: [t > T('M204') ? -50 : -10, 0, -12], elbow_R: [t > T('M204') ? -80 : -10, 0, 0] }, { idle: walking ? 0 : 0.5, t });
      K.put(mc, mp, walking ? PI : face(MPRE, BRK) - 0.3, walking ? walkCycle(t + 0.3, 6.6) : { head: [4, t > T('M206') ? -40 : 0, 0] }, { idle: walking ? 0 : 0.5, t });
      setExpr(c, jackie, t > T('M206') ? { eyes: 'wide', brows: 'worried', mouth: 'O', blush: 0.5 } : t > T('M203') ? { eyes: 'wide', brows: 'worried', mouth: 'flat' } : 'smile');
      setExpr(c, mc, t > T('M207') ? { eyes: 'wide', brows: 'raised', mouth: 'O', sweat: true } : { eyes: 'open', brows: 'worried', mouth: 'flat' });
    } else {
      // the BANG pair: she slides down the lockers at first, then straightens as she grows to your eye level
      const crouch = 1 - g; const jitter = Math.sin(t * 38) * 1.4 * crouch;
      const pinned = { ...P.pinned, hip_L: [-56 * crouch, 0, 4], hip_R: [-56 * crouch, 0, -4], knee_L: [98 * crouch, 0, 0], knee_R: [98 * crouch, 0, 0], ankle_L: [-40 * crouch, 0, 0], ankle_R: [-40 * crouch, 0, 0], head: [8 + jitter, -20 * crouch, 4] };
      if (t < tPull) {
        // as she grows to your eye level you straighten up and ease back half a step, so the two faces never touch
        const gp = { ...pinned, neck: [6, -12 * crouch, 0], shoulder_L: [-34 + 14 * g, 22, 16], shoulder_R: [-34 + 14 * g, -22, -16], elbow_L: [-112 + 40 * g, 0, 0], elbow_R: [-112 + 40 * g, 0, 0] };
        K.put(jackie, JP, JROT - 0.45 * g, gp, { y: -0.5 * crouch, idle: 0 });
        const ks = clamp01((t - (tBang - 0.25)) / 0.25), back = sm(clamp01((t - tGrow0) / (tGrow1 - 0.6 - tGrow0)));
        K.put(mc, lerpV(MP, MP2, back), MROT + (MROT2 + 0.4 - MROT) * back, blendPoses(blendPoses(blendPoses(P.slamWind, P.slam, sm(ks)), MSTAND, back), walkCycle(t, 5), back > 0.02 && back < 0.98 ? 0.55 * Math.sin(back * PI) : 0), { idle: 0.3, t });
        setExpr(c, jackie, t > T('M226') ? { eyes: 'wide', brows: 'raised', mouth: 'O', blush: 0.6 } : { eyes: 'wide', brows: 'worried', mouth: 'wavy', blush: 0.5, sweat: t > T('M223') });
        setExpr(c, mc, t > T('M231') ? { eyes: 'angryEye', brows: 'angry', mouth: 'grit' } : { eyes: 'wide', brows: 'worried', mouth: 'grit', sweat: true });
      } else {
        // hoodie off (MC -> grey tee), over her head, grab her hand, run down the hall to the boys' locker room
        const kp = clamp01((t - tPull) / 0.6); mc.root.visible = false;
        const runK = clamp01((t - tRun) / (T('M234') + 0.2 - tRun)), z = runK * 19.5;
        const running = t > tRun;
        K.put(mcTee, running ? w(-1.2, 0, z + 0.4) : MP2, running ? 0 : MROT2, running ? K.run(t, 11) : { shoulder_L: [-170 * (1 - kp) - 20, 0, 20], shoulder_R: [-170 * (1 - kp) - 20, 0, -20], elbow_L: [-20, 0, 0], elbow_R: [-20, 0, 0] }, { idle: 0 });
        K.put(jackie, running ? w(-2.3, 0, z - 0.8) : JP, running ? 0 : JROT, running ? K.run(t + 0.2, 11) : pinned, { y: running ? 0 : -0.5 * crouch, idle: 0 });
        if (t > tThrow) { Pr.hood.visible = true; Pr.hood.position.copy(K.head(jackie, -0.15)); Pr.hood.rotation.set(0, jackie.root.rotation.y, 0); Pr.hood.scale.setScalar(0.92); }
        else { Pr.hood.visible = true; Pr.hood.position.copy(K.hand(mcTee, 'R').add(K.hand(mcTee, 'L')).multiplyScalar(0.5).add(V(0, -0.3, 0))); Pr.hood.scale.setScalar(1.0); }
        setExpr(c, mcTee, { eyes: 'angryEye', brows: 'angry', mouth: 'grit' }); setExpr(c, jackie, { eyes: 'wide', brows: 'worried', mouth: 'O' });
      }
    }
    K.put(brooke, BRK, face(BRK, JPRE), t > T('M199') ? { shoulder_R: [-90, 0, -10], elbow_R: [-20, 0, 0] } : { head: [4, 0, 0] }, { t }); K.hold(Pr.phone, brooke, 'R', [0.05, -0.12, 0.06]);
    setExpr(c, brooke, t > T('M217') ? { eyes: 'wide', brows: 'raised', mouth: 'O' } : { eyes: 'half', brows: 'skeptical', mouth: 'smugSmile' });
    if (crowd) { K.crowd('blockade'); BC.showPhones(t > T('M198')); if (t > T('M198') + 0.6) BC.recFrames(t, 4); BC.hop(t > T('M217') && t < T('M220') || t > T('M233') ? 0.14 : 0);
      if (t > T('M233')) BC.glareAt(w(-1.7, 2.5, 10), T('M233'), { speed: 0.02, jitter: 0.2, expr: 'ooh' }); }
  };
  const sparkle = (ch, t, n = 8, up = -0.1) => { const p = D.proj(K.head(ch, up)); D.add(D.sparkles(p.x, p.y, 0.1, t, { n })); };

  // ===== 97  "Friday. One week since she woke up like this." chapter card, walking in
  shot(T('M196'), { camF: (c, u, t) => { const k = clamp01((t - T('M196')) / (T('M198') + 1.6 - T('M196'))), z = 9 - k * 8.3; return K.cam([-0.4, 3.4, z - 5.2], [-3.4, 2.6, z], 42, 5); }, ease: ease.lin,
    setup() { K.stage('hall'); }, update(c, u, t) { K.chapter(c, 'FRIDAY', 'day 7', t, T('M196') + 0.1, 2.6); friday(c, t); } });
  // ===== 98  "You're walking her to class when Brooke and half the school block the hallway. Phones out." low wide behind you two: the wall of phones
  shot(T('M198'), { cam: K.cam([-2.6, 2.4, 7.6], [-2.4, 2.6, -2.0], 44, 8, [-2.8, 2.5, 6.0], [-2.4, 2.6, -2.0], 42, 9), ease: ease.lin,
    setup() { K.stage('hall'); }, update(c, u, t) { friday(c, t); K.tag(c, 'brk', brooke, 'BROOKE', '+ half the school', T('M198') + 1.4, 'yel', 0.45, -4); } });
  // ===== 99  "'Okay, Jackie,' Brooke says. 'If that's even your name. Say your real name.'" Brooke's face
  shot(T('M200'), { camF: K.faceCamF(brooke, { dist: 3.6, side: 0.2, up: 0.05, roll: 6, push: 0.4, front: true }), ease: ease.lin,
    setup() { K.stage('hall'); }, update(c, u, t) { friday(c, t); c.lipTarget = brooke; } });
  // ===== 100 "Jackie doesn't answer. Because she's looking down at her hands. And they're tingling." her hands, sparkles
  shot(T('M203'), { camF: K.faceCamF(jackie, { dist: 3.4, side: 0.35, up: -0.3, ty: -0.9, roll: -5, push: 0.4 }), ease: ease.lin,
    setup() { K.stage('hall'); }, update(c, u, t) { friday(c, t); if (t > word('M205', 'tingling') - 0.3) { for (const s of ['L', 'R']) { const p = D.proj(K.hand(jackie, s)); D.add(D.sparkles(p.x, p.y, 0.06, t, { n: 6, seed: s === 'L' ? 3 : 9 })); } } } });
  // ===== 101 "She looks up at you. And you see it." her face -> your face
  shot(T('M206'), { camF: K.faceCamF(jackie, { dist: 3.6, side: -0.5, up: 0.1, roll: -6 }), ease: ease.lin, setup() { K.stage('hall'); }, update(c, u, t) { friday(c, t); } });
  shot(T('M207'), { camF: K.faceCamF(mc, { dist: 3.8, side: 0.5, up: 0.1, roll: 7, push: 0.6 }), ease: ease.out, setup() { K.stage('hall'); }, update(c, u, t) { friday(c, t); } });
  // ===== 102 "Her hair is getting shorter." over your shoulder onto her, the hair pulls up, sparkles
  shot(T('M208'), { camF: K.faceCamF(jackie, { dist: 3.9, side: -0.75, up: 0.3, roll: -8 }), ease: ease.lin,
    setup() { K.stage('hall'); }, update(c, u, t) { friday(c, t); sparkle(jackie, t, 10, -0.6); K.tag(c, 'hair', jackie, 'hair: getting SHORTER', '', word('M208', 'shorter'), 'red', 0.45, 4); } });
  // ===== 103 "Right now. In the hallway. In front of forty cameras." 3 fast cuts: phones / Brooke + crowd / her hair
  shot(T('M209'), { cam: K.cam([1.6, 3.6, 5.4], [-3.0, 2.6, 0], 46, -9, [1.0, 3.5, 4.4], [-3.0, 2.6, 0], 44, -10), ease: ease.out, setup() { K.stage('hall'); }, update(c, u, t) { friday(c, t); } });
  shot(T('M210'), { cam: K.cam([-3.6, 3.0, 3.6], [-0.5, 2.8, -3.0], 44, 10, [-3.4, 3.0, 3.0], [-0.5, 2.8, -3.0], 42, 11), ease: ease.out, setup() { K.stage('hall'); }, update(c, u, t) { friday(c, t); } });
  shot(T('M211'), { cam: K.cam([2.2, 4.4, 6.2], [-3.4, 2.4, 0.4], 44, 6, [1.6, 4.2, 5.2], [-3.4, 2.4, 0.4], 42, 7), ease: ease.out,
    setup() { K.stage('hall'); }, update(c, u, t) { friday(c, t); K.worldTag(c, 'c40', w(0.4, 4.6, -1), '📱 × 40', 'all recording', word('M211', 'forty'), 'yel', -4); } });
  // ===== 104 "She's turning back." her face, sparkles everywhere
  shot(T('M212'), { camF: K.faceCamF(jackie, { dist: 3.4, side: -0.45, up: 0.1, roll: 8, push: 0.5 }), ease: ease.out,
    setup() { K.stage('hall'); }, update(c, u, t) { friday(c, t); sparkle(jackie, t, 12, -0.4); } });
  // ===== 105 "You have about one second." your face, fast push, the world desaturates a little
  shot(T('M213'), { camF: K.faceCamF(mc, { dist: 4.4, side: 0.35, up: 0.05, roll: -6, push: 1.4 }), ease: ease.in,
    setup() { K.stage('hall'); }, update(c, u, t) { friday(c, t); c.look.sat = 1 - 0.4 * u; U.hud({ label: 'time left', value: (1 - u).toFixed(1) + ' s', sub: '' }, t, T('M213') + 0.1); } });
  // ===== 106 "BANG." the hook's opening shot, exactly
  shot(tBang - 0.3, { cam: K.cam([-0.4, 2.3, -3.6], [-4.4, 2.95, -0.2], 40, 9, [-0.8, 2.3, -3.3], [-4.4, 2.95, -0.2], 38, 10), ease: ease.out,
    shake: (u, t) => (t > tBang && t < tBang + 0.35 ? 0.05 * (1 - (t - tBang) / 0.35) : 0),
    setup() { K.stage('hall'); },
    update(c, u, t) { friday(c, t); if (t > tBang) { const hp = K.hand(mc).add(V(-0.1, 0.05, 0)), k = (t - tBang) / 0.45, p = D.proj(hp); if (k < 1) D.add(D.burst(p.x, p.y, 0.16, k, { seed: 7 })); D.add(D.bang(p.x + 140, p.y - 110, 0.1, (t - tBang) / 0.9)); } } });
  // ===== 107 "This is where you came in. Your arm, your shoulder and your hoodie between her and every phone in the hallway." the reverse: down into the gap
  shot(T('M215'), { cam: K.cam([-2.2, 6.2, 2.6], [-4.45, 2.6, 0.05], 38, 3, [-2.5, 5.9, 2.2], [-4.45, 2.6, 0.05], 36, 4), ease: ease.lin,
    setup() { K.stage('hall'); }, update(c, u, t) { friday(c, t); sparkle(jackie, t, 10, -0.5); K.worldTag(c, 'hid', w(-2.6, 4.7, 0.6), 'what the hook didn’t show you', '', T('M215') + 0.6, 'red', -3); } });
  // ===== 108 "The hallway loses its mind. They think it's a confession. 'HE'S GONNA SAY IT!'" crowd hearts, hops; the yeller
  shot(T('M217'), { cam: K.cam([3.6, 5.0, 8.8], [-3.6, 2.4, 0], 46, -6, [2.8, 4.6, 7.2], [-3.6, 2.4, 0], 44, -7), ease: ease.lin, shake: () => 0.008,
    setup() { K.stage('hall'); },
    update(c, u, t) { friday(c, t); resetSeed(5); for (let i = 0; i < 10; i++) { const p = D.proj(w(-3 + rand() * 7, 3.6 + rand(), -6 + rand() * 12)), k = clamp01((t - T('M217') - i * 0.12) / 0.4); if (p.ok && k > 0) D.add(D.mark(p.x, p.y - k * 40, 0.05, i % 2 ? '💕' : '!!', k, '#ff7ab0')); }
      if (t > T('M219')) { c.lipTarget = mate2; K.put(mate2, w(0.6, 0, 6.4), face(w(0.6, 0, 6.4), JP), { ...P.yell }, { idle: 0 }); setExpr(c, mate2, { eyes: 'wide', brows: 'raised', mouth: 'Obig' }); K.tag(c, 'yell', mate2, '"HE’S GONNA SAY IT!"', '', T('M219'), 'red', 0.4, 5); } } });
  // ===== 108b "HE'S GONNA SAY IT!" quick cut to the kid yelling it, face on
  shot(T('M219') - 0.05, { camF: K.faceCamF(mate2, { dist: 3.6, side: 0.3, up: 0.1, roll: 8, push: 0.5, front: true }), ease: ease.out, shake: () => 0.006,
    setup() { K.stage('hall'); },
    update(c, u, t) { friday(c, t); c.lipTarget = mate2; K.put(mate2, w(0.6, 0, 6.4), face(w(0.6, 0, 6.4), JP), { ...P.yell }, { idle: 0 }); setExpr(c, mate2, { eyes: 'wide', brows: 'raised', mouth: 'Obig' }); } });
  // ===== 109 "'Don't. Move. Your hair is getting shorter.'" your face, whispering (the hook's angle on you)
  shot(T('M220'), { camF: K.faceCamF(mc, { dist: 3.4, side: 1.2, up: 0.1, roll: 6 }), ease: ease.lin, setup() { K.stage('hall'); }, update(c, u, t) { friday(c, t); c.lipTarget = mc; } });
  // ===== 110 "She's breathing fast. 'My sweater's getting tight.'" her face over your shoulder
  shot(T('M223'), { camF: K.faceCamF(jackie, { dist: 3.4, side: -0.9, up: 0.2, roll: -6 }), ease: ease.lin,
    setup() { K.stage('hall'); }, update(c, u, t) { friday(c, t); c.lipTarget = t > T('M224') ? jackie : null; if (t > T('M224')) K.tag(c, 'tight', jackie, 'sweater: tight', '', T('M224') + 0.3, '', 0.4, 4); } });
  // ===== 111 "'I know.'" you
  shot(T('M225') - 0.05, { camF: K.faceCamF(mc, { dist: 3.4, side: 1.2, up: 0.05, roll: -6 }), ease: ease.lin, setup() { K.stage('hall'); }, update(c, u, t) { friday(c, t); c.lipTarget = mc; } });
  // ===== 112 "'Hey.' Her voice cracks. Lower. 'I'm getting taller.'" side profile: she rises to your eye line
  shot(T('M226'), { cam: K.cam([-2.9, 3.1, 7.6], [-4.2, 2.9, 0], 36, 6, [-3.1, 3.2, 6.6], [-4.2, 3.0, 0], 35, 6), ease: ease.lin,
    setup() { K.stage('hall'); }, update(c, u, t) { friday(c, t); c.lipTarget = t > T('M227') && t < T('M228') ? null : jackie; if (t > T('M229')) { const p = D.proj(K.head(jackie, 0.6)); D.add(D.mark(p.x, p.y - 40, 0.07, '↑', 1, '#ffd23f')); } } });
  // ===== 113 "She's looking at you at eye level now." profile 2-shot, eye-line tag
  shot(T('M230'), { cam: K.cam([-3.75, 3.35, 4.9], [-3.78, 3.3, -0.1], 38, 3, [-3.75, 3.35, 4.3], [-3.78, 3.3, -0.1], 36, 3), ease: ease.lin,
    setup() { K.stage('hall'); }, update(c, u, t) { friday(c, t); const a = D.proj(K.head(jackie)), b = D.proj(K.head(mc)); D.add((g, ww, h) => { g.setLineDash([h * 0.02, h * 0.015]); g.strokeStyle = '#ffd23f'; g.lineWidth = h * 0.006; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); g.setLineDash([]); });
      K.worldTag(c, 'eye', w(-3.8, 4.25, -0.1), 'eye level', '', T('M230') + 0.3, 'yel', 0); } });
  // ===== 114 "So you do the only thing you can do." your face, decision
  shot(T('M231'), { cam: K.cam([-4.3, 3.4, 4.6], [-3.7, 3.3, -0.1], 38, -7, [-4.25, 3.4, 4.0], [-3.7, 3.3, -0.1], 36, -8), ease: ease.out, setup() { K.stage('hall'); }, update(c, u, t) { friday(c, t); } });
  // ===== 115 "You pull off your hoodie, throw it over her head, grab her hand and run." the move (wide) -> whip into the run
  shot(T('M232'), { cam: K.cam([-0.2, 3.4, 5.4], [-3.4, 2.6, 0.2], 42, 6, [0.2, 3.2, 6.8], [-2.4, 2.4, 2.0], 44, 3), ease: ease.inOut,
    setup() { K.stage('hall'); },
    update(c, u, t) { friday(c, t); for (const [t0, s] of [[tPull, 'HOODIE OFF'], [tThrow, 'OVER HER HEAD'], [word('M232', 'grab'), 'GRAB'], [word('M232', 'run'), 'RUN!']]) if (t > t0 && t < t0 + 1.2) { const p = D.proj(K.head(mcTee, 0.7)); D.add(D.mark(p.x, p.y - (t - t0) * 30, 0.06, s, (t - t0) / 0.2, '#ffd23f')); }
      if (t > tRun) { const p = D.proj(K.head(mcTee)); D.add(D.speedLines(p.x, p.y, 0.8)); } } });
  // ===== 116 "The hallway screams like it's the end of a movie." tracking the run, crowd going crazy
  shot(T('M233'), { camF: (c, u, t) => { const z = clamp01((t - tRun) / (T('M234') + 0.2 - tRun)) * 19.5; return K.cam([1.6, 3.4, z + 6.4], [-1.8, 2.6, z], 46, -6); }, ease: ease.lin, shake: () => 0.01,
    setup() { K.stage('hall'); }, update(c, u, t) { friday(c, t); const p = D.proj(K.head(jackie)); D.add(D.speedLines(p.x, p.y, 0.9, { color: 'rgba(255,255,255,0.7)' })); } });
  // ===== 117 "You crash into the boys' locker room." inside: the door bursts open, you stumble in
  const tCrash = T('M234') + 0.15;
  const lockerRoom = (c, t, { hood = true } = {}) => {
    const k = clamp01((t - tCrash) / 0.7);
    K.put(mcTee, lerpV(wl(1.0, 0, 6.6), wl(1.3, 0, 4.4), sm(k)), PI + 0.86, k < 1 ? K.run(t, 9) : { spine: [16, 0, 0], shoulder_L: [-40, 0, 20], elbow_L: [-60, 0, 0], shoulder_R: [-40, 0, -20], elbow_R: [-60, 0, 0], head: [-4, 0, 0] }, { idle: 0 });
    K.put(jakeDuck, lerpV(wl(-0.4, 0, 6.2), wl(-0.8, 0, 2.6), sm(k)), k < 1 ? PI : 0.86, k < 1 ? K.run(t + 0.2, 9) : (t < T('M236') ? { spine: [10 + Math.sin(t * 6) * 3, 0, 0], chest: [Math.sin(t * 6) * 3, 0, 0], shoulder_L: [-10, 0, 14], shoulder_R: [-10, 0, -14] } : { spine: [6 + Math.sin(t * 1.8), 0, 0], chest: [Math.sin(t * 1.8) * 1.2, 0, 0], shoulder_L: [-10, 0, 14], shoulder_R: [-10, 0, -14] }), { idle: 0 });
    if (hood) { Pr.hood.visible = true; Pr.hood.position.copy(K.head(jakeDuck, -0.15)); Pr.hood.rotation.set(0, jakeDuck.root.rotation.y, 0); Pr.hood.scale.setScalar(0.95); }
    setExpr(c, mcTee, { eyes: 'wide', brows: 'worried', mouth: 'O', sweat: true }); setExpr(c, jakeDuck, { eyes: 'half', brows: 'worried', mouth: 'O', sweat: true });
  };
  shot(T('M234'), { cam: K.cam([0.2, 3.9, -2.8], [0.2, 2.8, 5.6], 44, -6, [0.2, 3.8, -2.2], [0.2, 2.8, 5.6], 42, -7), ease: ease.out, shake: (u, t) => (t > tCrash && t < tCrash + 0.4 ? 0.04 : 0),
    setup() { K.stage('locker'); }, update(c, u, t) { lockerRoom(c, t); if (t > tCrash && t < tCrash + 0.5) { const p = D.proj(wl(0, 3.4, 6.8)); D.add(D.burst(p.x, p.y, 0.2, (t - tCrash) / 0.5, { seed: 3 })); } } });
  // ===== 118 "And standing in front of you, breathing hard, six foot two, is Jake. In an eleven-dollar duck sweater that is now a crop top."
  const tReveal = word('M235', 'jake') - 0.2;
  shot(T('M235'), { camF: K.faceCamF(jakeDuck, { dist: 5.6, side: -0.5, up: 0.2, ty: -0.8, fov: 40, roll: 5, push: 0.6 }), ease: ease.lin,
    setup() { K.stage('locker'); },
    update(c, u, t) { lockerRoom(c, t, { hood: t < tReveal }); if (t >= tReveal) { setExpr(c, jakeDuck, { eyes: 'wide', brows: 'worried', mouth: 'O', sweat: true }); K.tag(c, 'jk', jakeDuck, 'JAKE', '6\'2" · back', tReveal + 0.2, 'red', 0.45, -4); } } });
  shot(T('M236'), { cam: K.cam([1.0, 3.0, 5.0], [-0.75, 2.4, 2.6], 38, -6, [0.8, 2.9, 4.5], [-0.75, 2.3, 2.6], 34, -7), ease: ease.out,
    setup() { K.stage('locker'); },
    update(c, u, t) { lockerRoom(c, t, { hood: false }); setExpr(c, jakeDuck, { eyes: 'flat', brows: 'neutral', mouth: 'flat', blush: 0.3 });
      K.worldTag(c, 'crop', K.head(jakeDuck, -1.5).add(V(0.6, 0, 0.3)), '$11 duck sweater', '→ crop top', word('M236', 'crop') - 0.3, 'duck', 5); } });
  // ===== 119-121 the talk (straight horizons, clean faces): Jake / you / Jake / you
  const talk = (c, t) => { lockerRoom(c, t, { hood: false }); setExpr(c, jakeDuck, { eyes: 'sadEye', brows: 'worried', mouth: 'flat' }); setExpr(c, mcTee, { eyes: 'open', brows: 'neutral', mouth: 'flat' }); };
  shot(T('M237'), { camF: K.faceCamF(jakeDuck, { dist: 4.4, side: 0.4, up: 0.05, roll: 0, push: 0.5 }), ease: ease.lin, setup() { K.stage('locker'); }, update(c, u, t) { talk(c, t); c.lipTarget = jakeDuck; } });
  shot(T('M239') - 0.05, { camF: K.faceCamF(mcTee, { dist: 4.2, side: -0.45, up: 0.05, roll: 0 }), ease: ease.lin, setup() { K.stage('locker'); }, update(c, u, t) { talk(c, t); c.lipTarget = mcTee; } });
  shot(T('M240') - 0.05, { camF: K.faceCamF(jakeDuck, { dist: 4.0, side: 0.35, up: 0.0, roll: 0 }), ease: ease.lin, setup() { K.stage('locker'); }, update(c, u, t) { talk(c, t); c.lipTarget = jakeDuck; } });
  shot(T('M241') - 0.05, { camF: K.faceCamF(mcTee, { dist: 4.0, side: -0.4, up: 0.0, roll: 0, push: 0.5 }), ease: ease.lin, setup() { K.stage('locker'); }, update(c, u, t) { talk(c, t); setExpr(c, mcTee, { eyes: 'open', brows: 'worried', mouth: 'flat' }); c.lipTarget = mcTee; } });
  // ===== 122 "Jake looks at the floor. 'I'm sorry,' he says. 'Not for the sweater. For everything before the sweater.'" slow push on Jake
  shot(T('M242'), { camF: K.faceCamF(jakeDuck, { dist: 4.6, side: 0.3, up: -0.1, roll: 0, push: 1.0 }), ease: ease.inOut,
    setup() { K.stage('locker'); },
    update(c, u, t) { lockerRoom(c, t, { hood: false }); K.put(jakeDuck, wl(-0.8, 0, 2.6), 0.86, { head: [t < T('M243') ? 26 : 10, 0, 0], spine: [6, 0, 0], shoulder_L: [-10, 0, 14], shoulder_R: [-10, 0, -14] }, { t });
      setExpr(c, jakeDuck, { eyes: 'sadEye', brows: 'worried', mouth: t > T('M244') ? 'smile' : 'flat', blush: 0.3 }); c.lipTarget = t > T('M243') ? jakeDuck : null; } });
  // ===== 123 "Two minutes later, Jake walks out. The hallway is still waiting." outside the locker-room door, the crowd
  const JX = w(3.4, 0, 20.4), BX = w(1.25, 0, 19.4), MX = w(4.4, 0, 21.6);
  const outside = (c, t, { jex = { eyes: 'flat', brows: 'neutral', mouth: 'flat' }, bex = { eyes: 'half', brows: 'skeptical', mouth: 'flat' }, jHead = [4, 0, 0] } = {}) => {
    const k = sm(clamp01((t - T('M246')) / 1.6)); K.put(jakeDuck, lerpV(w(5.2, 0, 21.8), JX, k), k < 1 ? -PI / 2 : face(JX, BX), k < 1 ? walkCycle(t, 6) : { head: jHead }, { idle: k < 1 ? 0 : 0.6, t }); setExpr(c, jakeDuck, jex);
    K.put(mcTee, MX, -PI / 2 - 0.3, { head: [4, 0, 0] }, { t }); setExpr(c, mcTee, { eyes: 'half', brows: 'raised', mouth: 'flat' });
    if (t > T('M248')) { K.put(brooke, BX, face(BX, JX), { head: [4, 0, 0] }, { t }); setExpr(c, brooke, bex); }
    K.crowd('waiting'); WC.showPhones(true); WC.recFrames(t, 4); };
  shot(T('M246'), { cam: K.cam([-2.6, 4.6, 14.2], [3.6, 2.4, 20.8], 44, -4, [-1.8, 4.3, 15.4], [3.6, 2.4, 20.8], 42, -5), ease: ease.lin, setup() { K.stage('hall'); }, update(c, u, t) { outside(c, t); } });
  // ===== 124 "Brooke steps up. 'Where's Jackie?'" Brooke / "'She moved.'" Jake / "Brooke squints. 'Then why are you wearing her sweater?'" Brooke
  shot(T('M248'), { camF: K.faceCamF(brooke, { dist: 4.0, side: -0.45, up: 0.05, roll: -7 }), ease: ease.lin, setup() { K.stage('hall'); }, update(c, u, t) { outside(c, t); c.lipTarget = t > T('M249') ? brooke : null; } });
  shot(T('M250') - 0.05, { camF: K.faceCamF(jakeDuck, { dist: 4.2, side: 0.45, up: 0.05, roll: 6 }), ease: ease.lin, setup() { K.stage('hall'); }, update(c, u, t) { outside(c, t, { jex: { eyes: 'flat', brows: 'neutral', mouth: 'flat' } }); c.lipTarget = jakeDuck; } });
  shot(T('M251') - 0.05, { camF: K.faceCamF(brooke, { dist: 3.8, side: -0.4, up: 0.0, roll: -9, push: 0.5 }), ease: ease.lin,
    setup() { K.stage('hall'); }, update(c, u, t) { outside(c, t, { bex: { eyes: 'squint', brows: 'skeptical', mouth: t > T('M252') ? 'smirk' : 'flat' } }); c.lipTarget = t > T('M252') ? brooke : null; } });
  // ===== 125 "Jake looks down at the duck." tilt down from his face to the duck
  shot(T('M253'), { cam: K.cam([1.9, 3.4, 18.6], [3.4, 3.4, 20.4], 36, 0, [1.9, 2.8, 18.6], [3.4, 2.5, 20.4], 36, 0), ease: ease.inOut,
    setup() { K.stage('hall'); }, update(c, u, t) { outside(c, t, { jHead: [30, 0, 0], jex: { eyes: 'flat', brows: 'neutral', mouth: 'flat' } }); } });
  // ===== 126 "'It's unisex.'" Jake's face, Dutch snap, stamp
  shot(T('M254') - 0.05, { camF: K.faceCamF(jakeDuck, { dist: 4.0, side: 0.5, up: 0.05, roll: 12 }), ease: ease.out,
    setup() { K.stage('hall'); }, update(c, u, t) { outside(c, t, { jex: { eyes: 'half', brows: 'cocky', mouth: 'smugSmile' } }); c.lipTarget = jakeDuck; if (t > E('M254')) K.stamp('UNISEX.<small>(it is now)</small>', clamp01((t - E('M254')) / 0.2)); } });
}
