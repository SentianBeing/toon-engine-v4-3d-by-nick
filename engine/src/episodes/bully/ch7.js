// CHAPTER 7 (M135-M187): Thursday. Tanner (the Jake impression) pins a freshman; "Let him go."; he swings, you step in
// and get slammed into the lockers; he goes for her again; Jake's wrestling takes over (duck, grab the wrist, drop the
// weight, twist); "Tap."; the hallway explodes; "Thank you."; the video (200K); untouchable; the fist bump.
// ONE choreography timeline (fight(t)) drives every character, every camera just films it -> continuity is guaranteed.
import * as THREE from 'three';
import { P, V, PI, sm } from './kit.js';
import { ease, seg, clamp01, setExpr, walkCycle } from '../../director.js';
import { blendPoses } from '../../rig.js';
import { XC, title, line, chip, arrow, stick, seg as xseg, ease as xease } from './explain.js';
import { KIDS } from '../../env/westbrook.js';
import { rand, resetSeed } from '../../toon.js';

export default function (K, ctx, shot, H) {
  const { C, sets, D, U, Pr, O } = K, { T, at, word, E } = H;
  const { mc, jackie, tanner, freshman, brooke, mate1, mate2, senior } = C;
  const HL = sets.hall, ox = HL.origin.x;
  const w = (x, y, z) => V(ox + x, y, z);
  const lerpV = (a, b, k) => a.clone().lerp(b, k);
  const ang = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;
  const FZ = -5.5;

  // ---- places
  const FP = w(-4.62, 0, FZ), FROT = PI / 2;                       // freshman pinned
  const TPIN = w(-3.66, 0, FZ - 0.34), TPINR = -PI / 2 + 0.32;     // Tanner pinning him
  const J0 = w(-1.0, 0, -2.1), M0 = w(0.35, 0, -2.4);              // where you two stop
  const T1 = w(-2.6, 0, -4.6), T2 = w(-1.85, 0, -3.85);            // Tanner squares up / lunges
  const MB = w(-1.55, 0, -3.25), MSLAM = w(-4.25, 0, -2.6);        // you step in / get slammed into the lockers
  const face = (from, to) => Math.atan2(to.x - from.x, to.z - from.z);
  const JROT = face(J0, T1), T1ROT = face(T1, J0), T2ROT = face(T2, J0);

  // ---- fight-ring crowd with phones (open side of the hall)
  resetSeed(171); const ring = [];
  for (let i = 0; i < 34; i++) { const a = -PI * 0.15 + rand() * PI * 1.3, r = 4.2 + rand() * 3.2; const x = -2.0 + Math.cos(a) * r * 0.9, z = -3.4 + Math.sin(a) * r * 1.4;
    if (x < -4.3 || x > 4.6) continue; ring.push({ x, z, variant: KIDS[Math.floor(rand() * KIDS.length)], facing: Math.atan2(-2.0 - x, -3.4 - z) + PI, expr: rand() < 0.5 ? 'ooh' : 'neutral' }); }
  const RC = K.addPhoneCrowd('fightRing', 'hall', ring, { x: -2.0, z: -3.4 });

  // ---- timing anchors
  const tWalk0 = T('M135'), tPin = T('M140') - 0.3, tTurn = T('M145'), tS1 = word('M149', 'swings'), tStep = T('M150'), tImp = word('M152', 'catches'), tGo = T('M153'),
    tDuck = word('M156', 'ducks'), tGrab = word('M156', 'grabs'), tDrop = word('M156', 'drops'), tTwist = word('M156', 'twists'), tDown = tTwist + 0.55,
    tTaps = [word('M159', 'taps'), T('M160') + 0.1, T('M161') + 0.05], tBoom = word('M163', 'explodes'), tUp = T('M164');

  // ================= the choreography: positions/poses for everyone at time t
  const fight = (c, t, { crowd = true } = {}) => {
    // freshman: pinned until Tanner lets go, then frozen against the lockers, then relieved
    K.put(freshman, FP, FROT, t < tTurn ? { ...P.pinned, head: [8 + Math.sin(t * 30) * 1.5, 0, 4] } : { head: [4, 0, 0], shoulder_L: [-20, 0, 14], shoulder_R: [-20, 0, -14] }, { y: t < tTurn ? -0.28 : 0, idle: 0 });
    setExpr(c, freshman, t < tUp ? { eyes: 'wide', brows: 'worried', mouth: 'wavy', sweat: true } : { eyes: 'sparkle', brows: 'raised', mouth: 'smile', blush: 0.4 });
    // Tanner
    let tp = TPIN, tr = TPINR, tpose = P.slam, tex = { eyes: 'half', brows: 'cocky', mouth: 'smugGrin' };
    if (t >= tTurn) { const k = sm(clamp01((t - tTurn) / 0.9)); tp = lerpV(TPIN, T1, k); tr = ang(TPINR, T1ROT, k); tpose = blendPoses(P.slam, { head: [-6, 0, 0], shoulder_L: [-10, 0, 12], shoulder_R: [-10, 0, -12] }, k); if (k > 0.0 && k < 1.0) tpose = blendPoses(tpose, walkCycle(t, 7.5), Math.min(1, Math.sin(k * PI) * 2.0)); tex = { eyes: 'happy', brows: 'cocky', mouth: 'laugh' }; }
    if (t >= T('M146')) tex = { eyes: 'half', brows: 'angry', mouth: 'smugGrin' };
    if (t >= tS1 - 0.35 && t < tImp + 0.6) { const kw = clamp01((t - (tS1 - 0.35)) / 0.35), kp = clamp01((t - tImp + 0.12) / 0.12); tpose = kp > 0 ? blendPoses(P.punchWind, P.punch, kp) : blendPoses(tpose, P.punchWind, kw); tex = { eyes: 'angryEye', brows: 'angry', mouth: 'grit' }; }
    if (t >= tImp + 0.6) { tpose = { head: [0, 0, 0], shoulder_L: [-30, 0, 20], elbow_L: [-70, 0, 0], shoulder_R: [-30, 0, -20], elbow_R: [-70, 0, 0] }; tex = { eyes: 'angryEye', brows: 'angry', mouth: 'grit' }; }
    if (t >= tGo) { const k = sm(clamp01((t - tGo) / 0.6)); tp = lerpV(T1, T2, k); tr = ang(T1ROT, T2ROT, k); if (k > 0.0 && k < 1.0) tpose = blendPoses(tpose, K.run(t, 12), Math.min(1, Math.sin(k * PI) * 2.2)); }
    if (t >= tDuck - 0.5 && t < tTwist) { const kp = clamp01((t - (tDuck - 0.08)) / 0.12); tpose = kp > 0 ? blendPoses(P.punchWind, P.punch, kp) : P.punchWind; tex = { eyes: 'angryEye', brows: 'angry', mouth: 'grit' }; }
    if (t >= T('M141') - 0.2 && t < T('M142')) { const kh = sm(clamp01((t - T('M141') + 0.2) / 0.3)); tpose = { ...tpose, chest: [0, -18 * kh, 0], neck: [0, -30 * kh, 0], head: [-6, -32 * kh, 0] }; }   // smug look back over the shoulder while he says it
    let plant = 0;
    if (t >= tTwist) { const k = clamp01((t - tTwist) / 0.55); tr = T2ROT + PI * 0.85 * sm(k); plant = k; tpose = { shoulder_R: [40 * k, 0, -30 * k], elbow_R: [-100 * k, 0, 0], shoulder_L: [-60, 0, 30], elbow_L: [-20, 0, 0], head: [-30 * k, 0, 0] }; tex = { eyes: 'shrink', brows: 'worried', mouth: 'O', sweat: true }; }
    if (t >= tDown) { tex = { eyes: 'closed', brows: 'worried', mouth: 'wavy', sweat: true }; let tap = 0; for (const tt of tTaps) { const d = t - tt; if (d > 0 && d < 0.22) tap = Math.sin(d / 0.22 * PI); }
      tpose = { shoulder_R: [40, 0, -30], elbow_R: [-100, 0, 0], shoulder_L: [-150 + 40 * tap, 0, 40], elbow_L: [-10, 0, 0], head: [-34, 0, 0], hip_L: [6, 0, 4], hip_R: [6, 0, -4] }; }
    K.put(tanner, tp, tr, tpose, { idle: t >= tTwist ? 0 : 0.6, t }); if (plant > 0) K.faceplant(tanner, plant); else { tanner.root.rotation.x = 0; }
    setExpr(c, tanner, tex);
    // you: walk in with Jackie, step in front of her, get slammed into the lockers, slump, recover
    let mp = M0, mr = face(M0, T1) + 0.3, mpose = { head: [4, 0, 0] }, mex = { eyes: 'wide', brows: 'worried', mouth: 'flat' };
    if (t < tPin + 2.0) { const k = clamp01((t - tWalk0) / (tPin + 2.0 - tWalk0)); mp = lerpV(w(0.35, 0, 7.5), M0, k); mr = PI; mpose = k < 1 ? walkCycle(t, 7) : mpose; mex = { eyes: 'open', brows: 'neutral', mouth: 'flat' }; }
    if (t >= tStep) { const k = sm(clamp01((t - tStep) / 0.5)); mp = lerpV(M0, MB, k); mr = face(MB, T1); mpose = { shoulder_L: [-50 * k, 0, 40 * k], elbow_L: [-20, 0, 0], head: [2, 0, 0] }; if (k < 1) mpose = blendPoses(mpose, walkCycle(t, 9), Math.min(1, Math.sin(k * PI) * 2)); mex = { eyes: 'angryEye', brows: 'angry', mouth: 'grit' }; }
    if (t >= tImp) { const k = sm(clamp01((t - tImp) / 0.32)); mp = lerpV(MB, MSLAM, k); mr = ang(face(MB, T1), PI / 2 + 0.2, k); mpose = blendPoses(mpose, { spine: [-14, 0, 10], head: [12, 0, 14], shoulder_R: [-30, 0, -10], elbow_R: [-110, 0, 0], shoulder_L: [-40, 0, 30], elbow_L: [-100, 0, 0], hip_L: [-20, 0, 0], hip_R: [-20, 0, 0], knee_L: [30, 0, 0], knee_R: [30, 0, 0] }, k); mex = { eyes: 'squint', brows: 'worried', mouth: 'grit', sweat: true }; }
    if (t >= tUp) { mpose = { head: [4, 0, 0], shoulder_R: [-40, 0, -10], elbow_R: [-110, 0, 0] }; mex = { eyes: 'sparkle', brows: 'raised', mouth: 'o' }; }
    K.put(mc, mp, mr, mpose, { idle: 0.5, t, y: t >= tImp && t < tUp ? -0.12 * sm(clamp01((t - tImp) / 0.32)) : 0 }); setExpr(c, mc, mex);
    // Jackie: walk in, stop, square up, duck / grab / drop / twist, kneel on him, get up
    let jp = J0, jr = JROT, jpose = { head: [0, 0, 0], shoulder_L: [-10, 0, 10], shoulder_R: [-10, 0, -10] }, jex = { eyes: 'open', brows: 'neutral', mouth: 'flat' }, jy = 0;
    if (t < tPin + 2.0) { const k = clamp01((t - tWalk0) / (tPin + 2.0 - tWalk0)); jp = lerpV(w(-1.0, 0, 7.8), J0, k); jr = PI; jpose = k < 1 ? walkCycle(t + 0.4, 7.6) : jpose; jex = 'smile'; }
    if (t >= T('M142')) jex = { eyes: 'wide', brows: 'worried', mouth: 'flat' };
    if (t >= T('M144')) jex = { eyes: 'angryEye', brows: 'angry', mouth: 'flat' };
    if (t >= tImp) jex = { eyes: 'wide', brows: 'worried', mouth: 'O' };
    if (t >= T('M154')) { const b = Math.sin((t - T('M154')) * 2.0); jex = { eyes: 'half', brows: 'angry', mouth: b > 0.2 ? 'flat' : 'tiny' };
      jpose = { ...jpose, spine: [-3 * b, 0, 0], chest: [-5 * b, 0, 0], neck: [2 * b, 0, 0], head: [-2 * b, 0, 0], shoulder_L: [-10, 0, 12 + 5 * b], shoulder_R: [-10, 0, -12 - 5 * b] }; }
    if (t >= tDuck) { const kd = sm(clamp01((t - tDuck) / 0.2)); jpose = { hip_L: [-40 * kd, 0, 8], hip_R: [-40 * kd, 0, -8], knee_L: [70 * kd, 0, 0], knee_R: [70 * kd, 0, 0], ankle_L: [-30 * kd, 0, 0], ankle_R: [-30 * kd, 0, 0], spine: [30 * kd, 0, 0], head: [-20 * kd, 0, 0] }; jy = -0.42 * kd; }
    if (t >= tGrab) { const kg = sm(clamp01((t - tGrab) / 0.15)); jpose = { ...jpose, shoulder_R: [-100 * kg, 0, -20], elbow_R: [-20, 0, 0], shoulder_L: [-90 * kg, 0, 20], elbow_L: [-40, 0, 0] }; }
    if (t >= tDrop) { const kk = sm(clamp01((t - tDrop) / 0.2)); jy = -0.42 - 0.25 * kk; jpose = { ...jpose, spine: [30 + 10 * kk, 0, 0] }; }
    if (t >= tTwist) { const kt = sm(clamp01((t - tTwist) / 0.55)); jr = ang(JROT, JROT + 1.2, kt); }
    if (t >= tDown) { const dir = new THREE.Vector3(Math.sin(T2ROT + PI * 0.85), 0, Math.cos(T2ROT + PI * 0.85)); jp = T2.clone().add(dir.clone().multiplyScalar(1.2)).add(new THREE.Vector3(dir.z, 0, -dir.x).multiplyScalar(0.75)); jr = Math.atan2(-dir.z, dir.x);
      jpose = { ...P.kneel, shoulder_R: [-60, 0, -10], elbow_R: [-50, 0, 0], shoulder_L: [-40, 0, 20], elbow_L: [-70, 0, 0], head: [10, 0, 0] }; jy = -1.0; jex = { eyes: 'half', brows: 'angry', mouth: 'flat' }; }
    if (t >= tUp) { const ku = sm(clamp01((t - tUp) / 0.6)); jy = -1.0 * (1 - ku); jpose = blendPoses(jpose, { head: [6, 0, 0], shoulder_L: [-10, 0, 10], shoulder_R: [-10, 0, -10] }, ku); jex = { eyes: 'wide', brows: 'raised', mouth: 'tiny', blush: 0.6 }; }
    K.put(jackie, jp, jr, jpose, { y: jy, idle: t >= tDuck && t < tUp ? 0 : 0.6, t }); setExpr(c, jackie, jex);
    // crowd: phones out once it starts, frozen silence, then the explosion
    if (crowd) { K.crowd('fightRing'); RC.showPhones(t > T('M141')); RC.hop(t > tBoom ? 0.16 : 0); if (t > T('M141')) RC.recFrames(t, 4); }
  };
  const impactFX = (t) => { for (const [t0, who, r] of [[tImp, mc, 0.15], [tImp + 0.32, mc, 0.18]]) { const k = (t - t0) / 0.45; if (k > 0 && k < 1) { const p = D.proj(K.head(who, -0.9)); D.add(D.burst(p.x, p.y, r, k, { seed: Math.round(t0) })); } } };
  const masterCam = (r = 4, push = 0) => K.cam([3.9, 2.7, -6.4], [-1.6, 2.0, -3.2], 44, r, [3.9 - push, 2.7, -6.4 + push * 0.5], [-1.6, 2.0, -3.2], 42, r + 1);

  // ===== 63  "Thursday morning, you see Jake in the hallway." behind him: red WOLVES hoodie, Jake's swagger, chapter card
  const TW0 = T('M135'), tanWalk = (t) => { const k = clamp01((t - TW0) / (tPin - TW0)); return lerpV(w(-1.4, 0, 3.0), TPIN, k); };
  const walking = (c, t) => { fight(c, t, { crowd: false }); if (t < tPin) { const p = tanWalk(t); K.put(tanner, p, PI - 0.25, { ...walkCycle(t, 6), chest: [0, Math.sin(t * 6) * 8, 0], shoulder_L: [-10 + Math.sin(t * 6) * 18, 0, 20], shoulder_R: [-10 - Math.sin(t * 6) * 18, 0, -20] }, { idle: 0 }); tanner.root.rotation.x = 0; setExpr(c, tanner, { eyes: 'half', brows: 'cocky', mouth: 'smugSmile' }); } };
  shot(T('M135'), { camF: (c, u, t) => { const p = tanWalk(t); return K.cam([p.x + 1.2 - ox, 3.4, p.z + 5.0], [p.x - ox, 2.6, p.z - 2], 42, -6); },
    setup() { K.stage('hall'); K.crowd('hallWalls'); },
    update(c, u, t) { K.chapter(c, 'THURSDAY', 'day 5', t, T('M135') + 0.1, 2.4); walking(c, t); K.tag(c, 'jk?', tanner, 'JAKE...?', '', T('M135') + 1.0, 'red', 0.45, -4); } });
  // ===== 64  "Except it isn't Jake. It's Tanner, a junior who's been doing a Jake impression all week." front: his face
  shot(T('M136'), { camF: K.faceCamF(tanner, { dist: 4.4, side: 0.35, up: -0.2, roll: 7 }), ease: ease.lin,
    setup() { K.stage('hall'); K.crowd('hallWalls'); },
    update(c, u, t) { walking(c, t); K.tag(c, 'tan', tanner, 'TANNER', 'junior · Jake impression', word('M137', 'tanner'), 'red', 0.45, -4); } });
  // ===== 65  "Jake's walk. Jake's hoodie." low side: the swagger, then the hoodie
  shot(T('M138'), { camF: (c, u, t) => { const p = tanWalk(t); return K.cam([p.x + 3.6 - ox, 2.2, p.z - 0.8], [p.x - ox, 2.3, p.z], 42, 8); }, ease: ease.lin,
    setup() { K.stage('hall'); K.crowd('hallWalls'); },
    update(c, u, t) { walking(c, t); if (t > T('M139')) K.worldTag(c, 'hood', K.head(tanner, -1.0), 'Jake’s hoodie', '(copy)', T('M139'), 'yel', 4); } });
  // ===== 66  "He has a freshman pinned against the lockers." profile along the lockers (the hook composition)
  shot(T('M140'), { cam: K.cam([-2.6, 3.0, FZ + 7.2], [-4.0, 2.5, FZ], 36, -6, [-2.8, 3.0, FZ + 6.2], [-4.0, 2.5, FZ], 35, -6), ease: ease.lin,
    setup() { K.stage('hall'); }, update(c, u, t) { fight(c, t); K.tag(c, 'fr', freshman, 'freshman', '', T('M140') + 0.5, 'blue', 0.4, 4); } });
  // ===== 67  "'Lunch money, shrimp.'" Tanner, profile MS, Dutch
  shot(T('M141'), { cam: K.cam([-4.3, 3.0, FZ - 3.3], [-3.6, 2.8, FZ - 0.4], 46, 7, [-4.28, 3.0, FZ - 3.0], [-3.6, 2.8, FZ - 0.4], 44, 8), ease: ease.lin,
    setup() { K.stage('hall'); }, update(c, u, t) { fight(c, t); c.lipTarget = tanner; } });
  // ===== 68  "Jackie stops. She's watching herself." her face, Dutch; mirror doodle
  shot(T('M142'), { camF: K.faceCamF(jackie, { dist: 4.0, side: 0.35, up: 0.15, roll: -10 }), ease: ease.lin,
    setup() { K.stage('hall'); },
    update(c, u, t) { fight(c, t); if (t > T('M143')) K.tag(c, 'self', jackie, 'watching herself', '(3 years of it)', T('M143') + 0.1, '', 0.45, 4); } });
  // ===== 69  "'Let him go.'" her face, push
  shot(T('M144') - 0.05, { camF: K.faceCamF(jackie, { dist: 3.8, side: -0.3, up: 0.1, roll: 6, push: 0.6 }), ease: ease.out,
    setup() { K.stage('hall'); }, update(c, u, t) { fight(c, t); c.lipTarget = jackie; } });
  // ===== 70  "Tanner laughs. 'Or what? You think I won't hit you 'cause you're a girl? Too bad.'" low angle on his face
  shot(T('M145'), { camF: K.faceCamF(tanner, { dist: 4.3, side: 0.45, up: -0.7, roll: 9, push: 0.5 }), ease: ease.lin,
    setup() { K.stage('hall'); }, update(c, u, t) { fight(c, t); c.lipTarget = tanner; } });
  // ===== 71  "He swings. And you step in front of her." master (side), slow-motion feel, speed lines
  shot(T('M149'), { cam: masterCam(4, 0.6), ease: ease.out,
    setup() { K.stage('hall'); },
    update(c, u, t) { fight(c, t); if (t > tS1 - 0.1 && t < tS1 + 0.6) { const p = D.proj(K.head(tanner, -0.5)); D.add(D.speedLines(p.x, p.y, clamp01((t - tS1 + 0.1) / 0.3))); }
      if (t > tStep) K.tag(c, 'step', mc, 'YOU', 'step in', tStep + 0.15, 'yel', 0.4, -5); } });
  // ===== 72  "You've never stepped in front of anyone in your life." your face, determined
  shot(T('M151'), { camF: K.faceCamF(mc, { dist: 4.2, side: -0.45, up: 0.1, roll: -7, push: 0.4 }), ease: ease.lin,
    setup() { K.stage('hall'); }, update(c, u, t) { fight(c, t); } });
  // ===== 73  "His fist catches your shoulder and slams you into the lockers." master closer -> impact burst, big shake, slam
  shot(T('M152'), { cam: K.cam([2.2, 2.9, -5.6], [-2.6, 2.4, -3.0], 42, -5, [1.8, 2.9, -5.2], [-3.0, 2.4, -2.9], 40, -6), ease: ease.inOut,
    shake: (u, t) => (t > tImp && t < tImp + 0.6 ? 0.05 * (1 - (t - tImp) / 0.6) : 0),
    setup() { K.stage('hall'); }, update(c, u, t) { fight(c, t); impactFX(t); if (t > tImp + 0.32) { const p = D.proj(K.head(mc, -0.6)); D.add(D.bang(p.x - 120, p.y - 80, 0.09, (t - tImp - 0.32) / 0.9)); } } });
  // ===== 74  "He goes for her again." master, Tanner lunges
  shot(T('M153'), { cam: masterCam(-4, 0.4), ease: ease.lin, setup() { K.stage('hall'); }, update(c, u, t) { fight(c, t); } });
  // ===== 75  "Jake's size is gone. But Jake has wrestled since he was eight, and his brain remembers everything." her eyes sharpen
  // in-her-head panel: brain + the move replaying as stick figures + muscle-memory bar
  const brainPanel = (t, t0) => {
    const kin = clamp01((t - t0) / 0.35); if (kin <= 0) return;
    D.add((g, ww, h) => {
      const pw = h * 0.5, ph = h * 0.56, x0 = ww - pw - h * 0.06 + (1 - ease.out(kin)) * pw * 1.2, y0 = h * 0.14;
      g.save(); g.globalAlpha = kin;
      // thought-bubble tail toward her head (left)
      g.fillStyle = '#ffffff'; g.strokeStyle = '#10142a'; g.lineWidth = h * 0.005;
      for (const [dx, dy, r] of [[-h * 0.05, ph * 0.62, h * 0.022], [-h * 0.11, ph * 0.72, h * 0.014], [-h * 0.16, ph * 0.8, h * 0.009]]) { g.beginPath(); g.arc(x0 + dx, y0 + dy, r, 0, 7); g.fill(); g.stroke(); }
      g.beginPath(); g.roundRect(x0, y0, pw, ph, h * 0.03); g.fill(); g.stroke();
      g.fillStyle = '#10142a'; g.textAlign = 'center'; g.font = `${h * 0.045}px "Permanent Marker"`; g.fillText('🧠 IN HER HEAD', x0 + pw / 2, y0 + h * 0.065);
      // stick-figure replay: duck -> grab -> drop -> twist (cycles), with the step label
      const steps = ['DUCK', 'GRAB', 'DROP', 'TWIST'], cyc = ((t - t0) * 1.6) % 4, si = Math.floor(cyc), f = cyc - si;
      const cx = x0 + pw / 2, gy = y0 + ph * 0.66, sc = h * 0.0016;
      const fig = (x, col, pose) => { g.strokeStyle = col; g.lineWidth = h * 0.007; g.lineCap = 'round';
        const [hx, hy, bx, by, a1x, a1y, a2x, a2y, l1x, l2x] = pose.map(v => v * sc * 60);
        g.beginPath(); g.arc(x + hx, gy - 110 * sc * 1 + hy, h * 0.022, 0, 7); g.stroke();
        g.beginPath(); g.moveTo(x + hx, gy - 90 * sc + hy); g.lineTo(x + bx, gy - 40 * sc + by); g.moveTo(x + (hx + bx) / 2, gy - 70 * sc + (hy + by) / 2); g.lineTo(x + a1x, gy - 70 * sc + a1y); g.moveTo(x + (hx + bx) / 2, gy - 70 * sc + (hy + by) / 2); g.lineTo(x + a2x, gy - 70 * sc + a2y);
        g.moveTo(x + bx, gy - 40 * sc + by); g.lineTo(x + l1x, gy); g.moveTo(x + bx, gy - 40 * sc + by); g.lineTo(x + l2x, gy); g.stroke(); };
      const her = [[0.1, 0, 0, 0, 0.5, 0.2, -0.4, 0.2, -0.3, 0.3], [0.3, 0.45, 0.1, 0.25, 0.6, 0.3, -0.2, 0.4, -0.4, 0.4], [0.5, 0.4, 0.2, 0.25, 0.9, 0.1, 0.8, 0.2, -0.3, 0.5], [0.3, 0.7, 0.1, 0.45, 0.9, 0.5, 0.7, 0.6, -0.5, 0.5], [0.6, 0.5, 0.2, 0.35, 1.0, 0.3, 0.9, 0.4, -0.3, 0.6]];
      const him = [[-0.3, 0, 0, 0, 0.6, -0.1, 0.4, 0.2, -0.3, 0.3], [-0.2, 0, 0, 0, 0.9, -0.2, 0.3, 0.2, -0.3, 0.3], [-0.1, 0, 0, 0, 0.8, 0.0, 0.3, 0.2, -0.3, 0.3], [0.4, 0.6, 0.1, 0.4, 0.6, 0.5, 0.2, 0.6, -0.2, 0.4], [1.0, 1.4, 0.4, 0.9, 1.2, 1.3, 0.8, 1.2, 0.0, 0.7]];
      const lerpP = (A, k) => A[si].map((v, i) => v + (A[si + 1][i] - v) * sm(Math.min(1, f * 1.6)));
      fig(cx - h * 0.07, '#e2342a', lerpP(him, f).map((v, i) => (i % 2 === 0 && i !== 1 ? -v : v)));
      fig(cx + h * 0.05, '#2f6fd6', lerpP(her, f).map((v, i) => (i % 2 === 0 && i !== 1 ? -v : v)));
      g.strokeStyle = '#10142a'; g.lineWidth = h * 0.003; g.beginPath(); g.moveTo(x0 + pw * 0.12, gy + h * 0.004); g.lineTo(x0 + pw * 0.88, gy + h * 0.004); g.stroke();
      g.font = `${h * 0.038}px Fredoka`; steps.forEach((st, i) => { g.fillStyle = i === si ? '#e2342a' : 'rgba(16,20,42,0.35)'; g.fillText(st, x0 + pw * (0.17 + i * 0.22), gy + h * 0.055); });
      // muscle memory bar fills while the narrator explains
      const mm = clamp01((t - word('M155', 'brain')) / 1.6) * 0.75 + 0.25 * clamp01((t - t0) / 1.2);
      g.fillStyle = 'rgba(16,20,42,0.12)'; g.fillRect(x0 + pw * 0.1, y0 + ph * 0.86, pw * 0.8, h * 0.026); g.fillStyle = '#f2c94c'; g.fillRect(x0 + pw * 0.1, y0 + ph * 0.86, pw * 0.8 * mm, h * 0.026);
      g.strokeStyle = '#10142a'; g.strokeRect(x0 + pw * 0.1, y0 + ph * 0.86, pw * 0.8, h * 0.026);
      g.fillStyle = '#10142a'; g.font = `${h * 0.03}px Fredoka`; g.fillText(`muscle memory ${Math.round(mm * 100)}%`, x0 + pw / 2, y0 + ph * 0.83);
      g.restore(); });
  };
  // ===== 75  "Jake's size is gone. But Jake has wrestled since he was eight, and his brain remembers everything." her face from the front: calm, serious, breathing
  shot(T('M154'), { camF: K.faceCamF(jackie, { dist: 4.0, side: 0.15, up: 0.05, tx: 0, roll: -6, push: 0.6, front: true }), ease: ease.inOut,
    setup() { K.stage('hall'); },
    update(c, u, t) { fight(c, t); brainPanel(t, T('M154') + 0.4); } });
  // ===== 76  "She ducks the punch, grabs his wrist, drops her weight and twists." master, labels on each beat
  shot(T('M156'), { cam: K.cam([3.6, 2.4, -6.6], [-1.6, 1.8, -3.4], 44, 5, [3.0, 2.4, -6.2], [-1.6, 1.8, -3.4], 42, 6), ease: ease.lin,
    shake: (u, t) => (t > tDown - 0.1 && t < tDown + 0.4 ? 0.04 : 0),
    setup() { K.stage('hall'); },
    update(c, u, t) { fight(c, t);
      const lab = (txt, t0, n) => { if (t > t0) K.worldTag(c, 'mv' + n, K.head(jackie, 0.6).add(V(n * 0.35 - 0.5, 0, 0)), txt, '', t0, n % 2 ? 'yel' : 'red', (n % 2 ? 4 : -4)); };
      lab('1 DUCK', tDuck, 0); lab('2 WRIST', tGrab, 1); lab('3 DROP', tDrop, 2); lab('4 TWIST', tTwist, 3);
      if (t > tDown - 0.05 && t < tDown + 0.45) { const p = D.proj(K.head(tanner, -0.3)); D.add(D.burst(p.x, p.y, 0.16, (t - tDown + 0.05) / 0.5, { seed: 77 })); } } });
  // ===== 77  "Two seconds later, Tanner is face down on the floor with his arm behind his back." THE MOVE card over a high angle
  shot(T('M157'), { cam: K.cam([0.2, 7.6, -1.0], [-1.9, 0.6, -4.6], 42, 0, [0.0, 7.0, -1.6], [-1.9, 0.6, -4.6], 40, 0), ease: ease.lin,
    setup() { K.stage('hall'); },
    update(c, u, t) { fight(c, t);
      const t0 = T('M157'), steps = [['1  DUCK', { crouch: 1 }, { armF: 1, lean: 0.5 }], ['2  GRAB', { crouch: 0.6, armF: 0.9 }, { armF: 1, lean: 0.4 }], ['3  DROP', { crouch: 1, lean: 0.7, armF: 0.8 }, { lean: 0.9, armF: 0.6 }], ['4  TWIST', { crouch: 0.7, lean: 0.5, armB: 1 }, { fallen: 1 }]];
      U.X.show(t, t0, E('M157') + 0.05, (g, t) => {
        title(g, 'THE MOVE', t, t0 + 0.05, { color: XC.gold });
        steps.forEach(([lab, her, him], i) => { const x = 330 + i * 420, at = t0 + 0.25 + i * 0.5, k = xseg(t, at, at + 0.35), y = 600;
          if (k > 0) { g.save(); g.globalAlpha = xease.out(k); g.beginPath(); g.roundRect(x - 170, y - 300, 340, 380, 34); g.fillStyle = 'rgba(28,18,44,0.55)'; g.fill(); g.strokeStyle = 'rgba(246,230,200,0.25)'; g.lineWidth = 2.5; g.stroke();
            stick(g, x + 45, y, 0.95, XC.blue, her); stick(g, x - (him.fallen ? 10 : 55), him.fallen ? y - 22 : y, 0.95, XC.coral, { ...him, flip: -1 }); g.restore(); }
          chip(g, lab, x, y + 135, t, at + 0.1, { size: 38, color: i === 3 ? XC.gold : XC.cream });
          if (i < 3) arrow(g, x + 180, y - 110, x + 240, y - 110, t, at + 0.35); });
        line(g, 'face down in 2 seconds', 960, 835, t, t0 + 2.3, { size: 46, color: XC.mint });
      }); } });
  // ===== 78  "'Tap,' she says." low on her face, kneeling on him
  shot(T('M158'), { camF: K.faceCamF(jackie, { dist: 3.6, side: 0.5, up: -0.2, roll: 6 }), ease: ease.lin, setup() { K.stage('hall'); }, update(c, u, t) { fight(c, t); c.lipTarget = jackie; } });
  // ===== 79  "He taps the floor. Three times. Fast." floor level at his hand, counter
  shot(T('M159'), { camF: (c, u, t) => { const h = K.hand(tanner, 'L'); return K.cam([h.x + 3.6 - ox, 2.2, h.z + 3.2], [h.x - ox, 0.6, h.z], 40, 4); }, ease: ease.lin,
    setup() { K.stage('hall'); },
    update(c, u, t) { fight(c, t); const n = tTaps.filter(x => t >= x).length; U.hud({ label: 'taps', value: '✋ × ' + n, sub: n >= 3 ? 'FAST' : '' }, t, T('M159') + 0.05);
      for (const tt of tTaps) { const k = (t - tt) / 0.35; if (k > 0 && k < 1) { const p = D.proj(K.hand(tanner, 'L')); D.add(D.mark(p.x, p.y - 60, 0.06, 'TAP', 1 - k * 0.5, '#ffffff')); } } } });
  // ===== 80  "The hallway is silent. Then it explodes." wide: everyone frozen, phones up -> cheering
  shot(T('M162'), { cam: K.cam([4.0, 5.2, 4.6], [-2.0, 1.8, -4.0], 46, -4, [3.4, 4.8, 3.2], [-2.0, 1.8, -4.0], 44, -6), ease: ease.in,
    shake: (u, t) => (t > tBoom ? 0.025 : 0),
    setup() { K.stage('hall'); }, update(c, u, t) { fight(c, t); if (t > tBoom) { const p = D.proj(w(-2, 4.5, -4)); D.add(D.burst(p.x, p.y, 0.3, Math.min(0.5, (t - tBoom) / 1.2), { color: '#ffd23f', spikes: 16 })); } } });
  // ===== 81  "The freshman stares at her. 'Thank you,' he says. And he means it." his face
  shot(T('M164'), { camF: K.faceCamF(freshman, { dist: 3.4, side: 0.2, up: 0.0, roll: 6, front: true }), ease: ease.lin,
    setup() { K.stage('hall'); }, update(c, u, t) { fight(c, t); c.lipTarget = t > T('M165') ? freshman : null; K.tag(c, 'means', freshman, '"thank you"', '(means it)', T('M166'), 'yel', 0.35, -4); } });
  // ===== 82  "Jackie doesn't know what to do with her face." her face, flustered swirls
  shot(T('M167'), { camF: K.faceCamF(jackie, { dist: 3.8, side: -0.4, up: 0.1, roll: -6 }), ease: ease.lin,
    setup() { K.stage('hall'); },
    update(c, u, t) { fight(c, t); setExpr(c, jackie, { eyes: Math.sin(t * 5) > 0 ? 'shrink' : 'wide', brows: 'worried', mouth: 'wavy', blush: 0.9 });
      const p = D.proj(K.head(jackie, 0.5)); D.add((g, ww, h) => { g.strokeStyle = '#10142a'; g.lineWidth = h * 0.005; for (const sx of [-1, 1]) { g.beginPath(); for (let i = 0; i < 40; i++) { const a = i * 0.4 * sx + t * 5, r = i * h * 0.0012; i ? g.lineTo(p.x + sx * h * 0.12 + Math.cos(a) * r, p.y + Math.sin(a) * r) : g.moveTo(p.x + sx * h * 0.12, p.y); } g.stroke(); } }); } });
  // ===== 83  "All day, people stop her. 'That was insane.' Nobody moves out of her way because they're scared. They walk up to her because they like her."
  const MZ0 = T('M168'), jWalk = (t) => w(0.2, 0, 10 - (t - MZ0) * 1.1);
  shot(MZ0, { camF: (c, u, t) => { const p = jWalk(t); return K.cam([p.x + 1.6 - ox, 3.4, p.z - 5.0], [p.x - ox, 2.5, p.z], 40, 6); }, ease: ease.lin,
    setup() { K.stage('hall'); K.crowd('hallWalls'); W_hall_glare(); },
    update(c, u, t) { const p = jWalk(t); K.put(jackie, p, PI, walkCycle(t, 7), { idle: 0 }); setExpr(c, jackie, { eyes: 'happy', brows: 'raised', mouth: 'smile', blush: 0.6 });
      const fan = (ch, dx, dz, t0, txt) => { K.put(ch, p.clone().add(V(dx, 0, dz)), dx > 0 ? -PI / 2 - 0.4 : PI / 2 + 0.4, { shoulder_R: [-150 + Math.sin(t * 9) * 12, 0, -24], elbow_R: [-20, 0, 0] }, { t }); setExpr(c, ch, { eyes: 'sparkle', brows: 'raised', mouth: 'D' }); if (t > t0) K.tag(c, 'fan' + ch.key, ch, txt, '', t0, '', 0.35, dx > 0 ? 4 : -4); };
      fan(brooke, 1.9, -2.2, word('M169', 'that'), '"That was INSANE."'); fan(mate2, -1.9, -3.4, T('M171'), '"you’re awesome!"'); c.lipTarget = t > T('M169') - 0.1 && t < T('M170') ? brooke : null; } });
  // ===== 83b "That was insane." quick cut to Brooke's face as Jackie passes
  shot(T('M169') - 0.1, { camF: K.faceCamF(brooke, { dist: 3.6, side: 0.35, up: 0.1, roll: 6, push: 0.3, front: true }), ease: ease.lin,
    setup() { K.stage('hall'); K.crowd('hallWalls'); W_hall_glare(); },
    update(c, u, t) { const p = jWalk(t); K.put(jackie, p, PI, walkCycle(t, 7), { idle: 0 }); setExpr(c, jackie, { eyes: 'happy', brows: 'raised', mouth: 'smile', blush: 0.6 });
      K.put(brooke, p.clone().add(V(1.9, 0, -2.2)), -PI / 2 - 0.4, { shoulder_R: [-150 + Math.sin(t * 9) * 12, 0, -24], elbow_R: [-20, 0, 0] }, { t }); setExpr(c, brooke, { eyes: 'sparkle', brows: 'raised', mouth: 'D' }); c.lipTarget = brooke; } });
  // back to the walk after her line
  shot(T('M170'), { camF: (c, u, t) => { const p = jWalk(t); return K.cam([p.x + 1.6 - ox, 3.4, p.z - 5.0], [p.x - ox, 2.5, p.z], 40, 6); }, ease: ease.lin,
    setup() { K.stage('hall'); K.crowd('hallWalls'); W_hall_glare(); },
    update(c, u, t) { const p = jWalk(t); K.put(jackie, p, PI, walkCycle(t, 7), { idle: 0 }); setExpr(c, jackie, { eyes: 'happy', brows: 'raised', mouth: 'smile', blush: 0.6 });
      const fan = (ch, dx, dz, t0, txt) => { K.put(ch, p.clone().add(V(dx, 0, dz)), dx > 0 ? -PI / 2 - 0.4 : PI / 2 + 0.4, { shoulder_R: [-150 + Math.sin(t * 9) * 12, 0, -24], elbow_R: [-20, 0, 0] }, { t }); setExpr(c, ch, { eyes: 'sparkle', brows: 'raised', mouth: 'D' }); if (t > t0) K.tag(c, 'fan' + ch.key, ch, txt, '', t0, 'yel', 0.4, 0); };
      fan(brooke, 1.9, -2.2, -1, '"That was INSANE."'); fan(mate2, -1.9, -3.4, T('M171'), '"you’re awesome!"'); } });
  const W_hall_glare = () => W_g.glareAt(w(0, 2.5, 0), -10, { speed: 0, jitter: 0, expr: 'smile' }); const W_g = K.crowd('hallWalls', false);
  // ===== 84  "By lunch, the video has a title. Tanner Lost to a Girl. Two hundred thousand views." the phone
  shot(T('M172'), { cam: K.cam([2.5, 3.6, 6.0], [-1.0, 2.6, 0], 42, -3, [2.2, 3.5, 5.4], [-1.0, 2.6, 0], 40, -3), ease: ease.lin,
    setup() { K.stage('hall'); K.crowd('hallWalls'); },
    update(c, u, t) { c.look.exposure = 0.72; const v = Math.round(Math.pow(clamp01((t - word('M174', 'two') + 0.6) / 1.8), 1.6) * 200000);
      U.phone({ mode: 'video', x: 0.5, title: t > word('M173', 'tanner') - 0.1 ? 'Tanner Lost to a Girl 💀' : 'IMG_2231.mov', views: (v >= 200000 ? '200K' : v.toLocaleString()) + ' views', sub: 'uploaded by @westbrookgossip · 3 hrs' }, t, T('M172') - 0.1, { tilt: -3, scale: 1.15 }); } });
  // ===== 85  "She's the most famous girl at Westbrook. And you're famous too..." / "...nobody wants to mess with you." hallway: bullies step aside
  const MW0 = T('M175'), mWalk = (t) => w(0.4, 0, 12 - (t - MW0) * 1.0);
  shot(MW0, { camF: (c, u, t) => { const p = mWalk(t); return K.cam([p.x - 1.4 - ox, 3.5, p.z - 5.2], [p.x - ox, 2.7, p.z], 40, -5); }, ease: ease.lin,
    setup() { K.stage('hall'); K.crowd('hallWalls'); },
    update(c, u, t) { const p = mWalk(t); K.put(mc, p, PI, walkCycle(t, 6.6), { idle: 0 }); setExpr(c, mc, t > T('M177') ? { eyes: 'half', brows: 'cocky', mouth: 'smirk' } : { eyes: 'open', brows: 'raised', mouth: 'flat' });
      K.put(jackie, p.clone().add(V(-1.0, 0, 0.1)), PI, walkCycle(t + 0.4, 7.2), { idle: 0 }); setExpr(c, jackie, 'smile');
      const away = (ch, x, z, t0) => { const k = sm(clamp01((t - t0) / 0.6)); K.put(ch, w(x, 0, z), PI / 2 * Math.sign(-x) * (1 - k) + (x > 0 ? 0.2 : -0.2) + PI * k, { head: [4, 0, 0] }, { t }); setExpr(c, ch, k > 0.5 ? { eyes: 'wide', brows: 'worried', mouth: 'tiny', sweat: true } : { eyes: 'half', brows: 'cocky', mouth: 'smugSmile' }); };
      away(senior, 2.6, 4.0, word('M177', 'nobody')); away(mate1, -2.6, 2.6, word('M178', 'bully'));
      U.hud({ label: t > T('M176') ? 'you' : 'Jackie', value: t > T('M177') ? 'UNTOUCHABLE 🛡️' : t > T('M176') ? '"supposed boyfriend"' : 'most famous girl', sub: t > T('M178') ? 'who’d bully HER boyfriend?' : '' }, t, T('M175') + 0.1); } });
  // ===== 86  "Later, at your locker, she looks at your shoulder." clean 2-shot at your locker
  const LM = w(3.95, 0, -3.1), LJ = w(2.55, 0, -4.15), LMR = face(LM, LJ), LJR = face(LJ, LM);
  const locker = (c, t, { mex = { eyes: 'open', brows: 'neutral', mouth: 'flat' }, jex = { eyes: 'open', brows: 'worried', mouth: 'flat' }, fist = 0 } = {}) => {
    K.put(mc, LM, LMR, { shoulder_L: [-20, 0, 14], elbow_L: [-40, 0, 0], shoulder_R: [-70 * fist, 0, -10], elbow_R: [-30 * fist, 0, 0], head: [6, 0, 0] }, { t }); setExpr(c, mc, mex);
    K.put(jackie, LJ, LJR, { shoulder_R: [-80 * fist, 0, -6], elbow_R: [-14 * fist, 0, 0], head: [-2, 0, 0] }, { t }); setExpr(c, jackie, jex); };
  shot(T('M179'), { cam: K.cam([0.2, 3.5, 0.6], [3.3, 2.8, -3.6], 40, 5, [0.6, 3.45, 0.1], [3.3, 2.8, -3.6], 38, 6), ease: ease.lin,
    setup() { K.stage('hall'); }, update(c, u, t) { locker(c, t, { jex: { eyes: 'open', brows: 'worried', mouth: 'tiny' } }); K.worldTag(c, 'bruise', K.head(mc, -0.95).add(V(0.25, 0, 0.1)), '💥 ow', '', word('M179', 'shoulder'), '', 4); } });
  // ===== 87  "'You stepped in front of me.'" her face
  shot(T('M180') - 0.05, { camF: K.faceCamF(jackie, { dist: 3.9, side: -0.55, up: 0.15, roll: -6 }), ease: ease.lin,
    setup() { K.stage('hall'); }, update(c, u, t) { locker(c, t, { jex: { eyes: 'open', brows: 'worried', mouth: 'flat', blush: 0.4 } }); c.lipTarget = jackie; } });
  // ===== 88  "'Yeah. It didn't go great.'" your face
  shot(T('M181') - 0.05, { camF: K.faceCamF(mc, { dist: 4.0, side: 0.45, up: 0.1, roll: 6 }), ease: ease.lin,
    setup() { K.stage('hall'); }, update(c, u, t) { locker(c, t, { mex: { eyes: 'half', brows: 'raised', mouth: 'smirk' } }); c.lipTarget = mc; } });
  // ===== 89  "'You're a total nerd, bro.' She holds out her fist. 'But respect.'" her face, fist comes up
  shot(T('M183') - 0.05, { camF: K.faceCamF(jackie, { dist: 4.2, side: -0.6, up: 0.1, roll: -5 }), ease: ease.lin,
    setup() { K.stage('hall'); }, update(c, u, t) { locker(c, t, { jex: { eyes: 'half', brows: 'cocky', mouth: 'smugSmile', blush: 0.4 }, fist: sm(clamp01((t - T('M184')) / 0.5)) * 0 + 0 });
      const kf = sm(clamp01((t - T('M184')) / 0.5)); K.put(jackie, LJ, LJR, { shoulder_R: [-80 * kf, 0, -6], elbow_R: [-14 * kf, 0, 0] }, { t }); c.lipTarget = jackie; } });
  // ===== 90  "You bump it." side close on the two fists, spark
  const tBump = word('M186', 'bump');
  shot(T('M186') - 0.05, { cam: K.cam([4.6, 3.0, -6.4], [3.25, 2.5, -3.6], 36, 4, [4.4, 3.0, -6.1], [3.25, 2.5, -3.6], 34, 4), ease: ease.out,
    setup() { K.stage('hall'); },
    update(c, u, t) { locker(c, t, { mex: { eyes: 'happy', brows: 'raised', mouth: 'smile', blush: 0.3 }, jex: { eyes: 'happy', brows: 'raised', mouth: 'smile', blush: 0.5 }, fist: 1 });
      const k = (t - tBump) / 0.5; if (k > 0 && k < 1) { const a = K.hand(mc), b = K.hand(jackie), m = a.add(b).multiplyScalar(0.5), p = D.proj(m); D.add(D.burst(p.x, p.y, 0.08, k, { color: '#ffffff', spikes: 10 })); } } });
  // ===== 91  "Three years, and it's the first time Jake's hand has touched you without shoving." held 2-shot, warm
  shot(T('M187'), { cam: K.cam([1.4, 3.3, -0.4], [3.25, 2.7, -3.6], 40, 0, [1.7, 3.25, -0.9], [3.25, 2.7, -3.6], 38, 0), ease: ease.inOutSine,
    setup() { K.stage('hall'); },
    update(c, u, t) { locker(c, t, { mex: { eyes: 'open', brows: 'raised', mouth: 'smile', blush: 0.4 }, jex: { eyes: 'happy', brows: 'neutral', mouth: 'smile', blush: 0.5 }, fist: 1 - sm(clamp01((t - T('M187') - 1.2) / 0.6)) });
      K.worldTag(c, 'first', w(3.25, 4.4, -3.6), 'first touch without a shove', '3 years', word('M187', 'first'), 'yel', 0); } });
}
