// CHAPTER 4 (M121-M150): game two, capture the flag (dusk). Mason's huddle with Zoe in the middle, the hollow tree,
// "I want the glory", Theo's worst job, the charge, Mason takes the bait, you stroll around the archery range and take
// the flag, the camp goes crazy, the water bottle, field lights flicker, days: 2, and Zoe's "wet sock" subscribe bit.
import * as THREE from 'three';
import { P, V, PI, OX, sm } from './kit.js';
import { flat2D } from './kit.js';
import { makeRules2D } from './rules2d.js';
import { ease, seg, clamp01, over } from '../../director.js';

export default function (K, ctx, shot, H) {
  const { C, Pr, sets, O } = K, { T, at: atL, word } = H;
  const { mc, zoe, theo, mason, tyler, kayla, brooke, cheer1, cheer2, bandKid, grassGuy, director } = C;
  const ext = sets.ext, W = (x, y, z) => V(x, y, z);
  const HT = ext.hollowTree, HOLE = ext.treeHole, BASE = W(1.0, 0, 24.0);
  const dusk = () => { K.stage('ext', 'dusk'); };
  const gameCard = (c, u, a, b) => { O.game.querySelector('.a').textContent = a; O.game.querySelector('.b').textContent = b; const k = sm(seg(u, 0.02, 0.2)); O.game.style.opacity = k; O.game.style.transform = `translate(-50%,-50%) scale(${0.9 + 0.1 * k})`; };
  const flags = (redInTree = true) => { Pr.flagB.visible = true; Pr.flagB.position.copy(BASE).add(V(1.4, 0, 0.4)); Pr.flagB.rotation.set(0, 0, 0); if (redInTree) { Pr.flagR.visible = true; Pr.flagR.position.copy(HOLE).add(V(0.05, -1.2, 0)); Pr.flagR.rotation.set(0, PI / 2, 0); Pr.flagR.scale.setScalar(0.8); } };
  const wave = t => { Pr.flagB.userData.cloth.rotation.y = Math.sin(t * 3) * 0.25; Pr.flagR.userData.cloth.rotation.y = Math.sin(t * 3 + 1) * 0.25; };
  // guards at the tree: Mason right in front of it, Tyler + Kayla either side
  const TREE = { mason: W(HT.x + 2.4, 0, HT.z), tyler: W(HT.x + 2.0, 0, HT.z - 2.2), kayla: W(HT.x + 2.0, 0, HT.z + 2.2) };
  const guards = (c, t) => { K.put(mason, TREE.mason, PI / 2, P.crossArms, { t }); K.put(tyler, TREE.tyler, PI / 2 + 0.3, P.handsHips, { t }); K.put(kayla, TREE.kayla, PI / 2 - 0.3, P.handsHips, { t }); K.expr(mason, { eyes: 'half', brows: 'cocky', mouth: 'smugSmile' }); K.expr(tyler, 'smirk'); K.expr(kayla, 'smirk'); };
  const home = (c, t) => { K.put(mc, BASE, -PI / 2, P.stand, { t }); K.put(theo, BASE.clone().add(V(-0.4, 0, 1.3)), -PI / 2 - 0.4, P.stand, { t }); K.put(bandKid, BASE.clone().add(V(0.8, 0, 1.6)), -PI / 2 - 0.6, P.stand, { t }); K.put(grassGuy, BASE.clone().add(V(0.6, 0, -1.4)), -PI / 2 + 0.4, P.stand, { t }); };

  // M121-M123 "Game two. Capture the flag. Wednesday." dusk wide over the field + flags
  shot(T('M121'), { cam: K.cam([13, 8.5, 34], [-10, 1.5, 21], 44, -3, [11.5, 7.8, 32.5], [-10, 1.5, 21], 42, -2), ease: ease.lin,
    setup() { dusk(); }, update(c, u, t) { K.crowd('field'); flags(); wave(t); home(c, t); guards(c, t); gameCard(c, u, 'GAME TWO', 'CAPTURE THE FLAG'); if (t > T('M123')) K.screenTag(c, 'wed', 0, -0.28, 'WEDNESDAY', '', T('M123'), ''); } });
  // M124-M125 "This is Mason's game. He's never lost it." low angle hero shot at the tree
  shot(T('M124'), { cam: K.cam([HT.x + 6.4, 1.1, HT.z - 0.9], [HT.x + 2.4, 3.0, HT.z], 40, 6, [HT.x + 6.0, 1.1, HT.z - 0.8], [HT.x + 2.4, 3.1, HT.z], 38, 7), ease: ease.out,
    setup() { dusk(); }, update(c, u, t) { flags(); wave(t); guards(c, t); tyler.root.visible = false; kayla.root.visible = false; K.put(mason, TREE.mason, PI / 2, P.proud, { t }); K.expr(mason, { eyes: 'smug', brows: 'cocky', mouth: 'smugGrin' }); if (t > T('M125')) K.tag(c, 'never', mason, 'NEVER LOST', 'capture the flag', T('M125'), 'warn', 0.45); } });
  // M126 "Before it starts, his team huddles behind the dining hall."
  const HUD = W(-13.2, 0, 5.4);
  const huddle = (c, t, withZoe = 0) => { const ring = [mason, tyler, kayla, cheer2, grassGuy]; ring.forEach((ch, i) => { const a = i / ring.length * PI * 2 + 0.3; K.put(ch, HUD.clone().add(V(Math.cos(a) * 1.55, 0, Math.sin(a) * 1.55)), Math.atan2(-Math.cos(a), -Math.sin(a)), { spine: [16, 0, 0], chest: [6, 0, 0], head: [8, 0, 0], shoulder_L: [-30, 0, 40], shoulder_R: [-30, 0, -40], elbow_L: [-20, 0, 0], elbow_R: [-20, 0, 0] }, { t }); });
    K.expr(mason, { eyes: 'half', brows: 'angry', mouth: 'smugOpen' }); [tyler, kayla, cheer2, grassGuy].forEach(ch => K.expr(ch, { eyes: 'open', brows: 'raised', mouth: 'flat' }));
    if (withZoe > 0) { K.put(zoe, HUD.clone(), -2.0, { shoulder_R: [-100, 0, -20], elbow_R: [-90, 0, 0], head: [-12, 0, 0] }, { t }); K.ghost(zoe, t, withZoe); } };
  shot(T('M126'), { cam: K.cam([-17.6, 4.4, 2.0], [-12.8, 2.0, 5.8], 42, 3, [-17.2, 4.3, 2.3], [-12.8, 2.0, 5.8], 40, 3), ease: ease.lin,
    setup() { dusk(); }, update(c, u, t) { huddle(c, t); } });
  // M127-M128 "So does Zoe. Right in the middle." top-down on the huddle, Zoe crouched in the centre with a thumbs up
  shot(T('M127'), { cam: K.cam(HUD.clone().add(V(-1.2, 7.4, -2.4)), HUD.clone().add(V(0, 1.6, 0)), 46, 4, HUD.clone().add(V(-1.0, 7.0, -2.2)), HUD.clone().add(V(0, 1.6, 0)), 44, 5), ease: ease.out,
    setup() { dusk(); }, update(c, u, t) { huddle(c, t, sm(seg(u, 0, 0.25))); K.expr(zoe, { eyes: 'happy', brows: 'raised', mouth: 'D' }); if (t > T('M128')) K.tag(c, 'mid', zoe, 'RIGHT IN THE MIDDLE', '', T('M128'), 'ghost', 0.2); } });
  // M129 "She comes back with everything." she glides back across the field to you at your base
  shot(T('M129'), { cam: K.cam([0.0, 3.0, 17.4], [-1.5, 2.3, 23.0], 42, 2, [0.0, 3.0, 17.9], [-1.5, 2.3, 23.0], 40, 2), ease: ease.lin,
    setup() { dusk(); }, update(c, u, t) { flags(); wave(t); home(c, t); K.walk(zoe, W(-6.0, 0, 21.0), W(-0.6, 0, 23.4), T('M129') - 0.2, T('M130') - 0.1, t, { hz: 4, extra: P.float }); zoe.rootY = 0.25; zoe.J.root.position.y = 0.25; K.ghost(zoe, t, 1); K.expr(zoe, { eyes: 'happy', brows: 'raised', mouth: 'D' }); K.expr(mc, { eyes: 'open', brows: 'raised', mouth: 'smile' }); } });
  // M130 "Flag's in the hollow tree behind the archery range. Two guys on it." she reports + insert of the tree
  shot(T('M130'), { cam: K.cam([-3.6, 2.7, 21.0], [-0.6, 2.7, 23.4], 40, 2, [-3.4, 2.7, 21.2], [-0.6, 2.7, 23.4], 38, 2), ease: ease.out,
    setup() { dusk(); }, update(c, u, t) { flags(); home(c, t); K.put(zoe, W(-0.6, 0, 23.4), PI / 2 - 0.2, over(P.pointR, { shoulder_R: [-88, -40, -6] }), { t, y: 0.15 }); K.ghost(zoe, t, 1); K.expr(zoe, { eyes: 'open', brows: 'raised', mouth: 'smugOpen' }); } });
  shot(atL('M130', 0.5), { cam: K.cam([HT.x + 9.5, 3.6, HT.z + 5.5], [HT.x + 1.2, 2.4, HT.z], 42, -2, [HT.x + 9.1, 3.6, HT.z + 5.2], [HT.x + 1.2, 2.4, HT.z], 40, -2), ease: ease.lin,
    setup() { dusk(); }, update(c, u, t) { flags(); wave(t); guards(c, t); mason.root.visible = false; K.worldTag(c, 'flag', HOLE.clone().add(V(0.2, 0.7, 0)), '🚩 FLAG', 'in the hollow tree', atL('M130', 0.52), 'warn', 4); K.tag(c, 'g1', tyler, 'GUARD', '', atL('M130', 0.75), '', 0.3); K.tag(c, 'g2', kayla, 'GUARD', '', atL('M130', 0.8), '', 0.3); } });
  // M131 "And Mason's guarding it himself... 'I want the glory.'" Mason, chest out, at the tree
  shot(T('M131'), { camF: () => K.med(mason, { yaw: 15, pitch: -8, dist: 3.8, fov: 40, up: -0.5, roll: 4 }), ease: ease.out,
    setup() { dusk(); }, update(c, u, t) { flags(); wave(t); guards(c, t); K.put(mason, TREE.mason, PI / 2, over(P.proud, { shoulder_R: [-150, 0, -20], elbow_R: [-20, 0, 0] }), { t }); K.expr(mason, { eyes: 'smug', brows: 'cocky', mouth: 'smugOpen' }); if (t > word('M131', 'i')) K.tag(c, 'glory', mason, '"I WANT THE GLORY."', '', word('M131', 'glory') - 0.6, 'warn', 0.45, -4); } });
  // M132 "You've known Mason since fourth grade." you, scheming at your base
  shot(T('M132'), { camF: () => K.med(mc, { yaw: 25, pitch: 0, dist: 3.4, fov: 40, up: -0.4 }), ease: ease.out,
    setup() { dusk(); }, update(c, u, t) { flags(); home(c, t); K.put(mc, BASE, -PI / 2, { shoulder_R: [-60, 0, 10], elbow_R: [-120, 0, 0], head: [6, 0, -6] }, { t }); K.expr(mc, { eyes: 'smug', brows: 'skeptical', mouth: 'smugSmile', look: { x: 1, y: 0 } }); K.tag(c, 'g4', mc, 'SINCE 4TH GRADE', '', T('M132') + 0.4, '', 0.4); } });
  // M133 "He has never once not chased someone running away from him." Mason chasing grass guy round a tree, blindly
  shot(T('M133'), { cam: K.cam([-2.0, 2.4, 6.8], [-7.0, 1.8, 2.2], 42, 3, [-2.4, 2.4, 6.4], [-7.0, 1.8, 2.2], 40, 3), ease: ease.lin,
    setup() { K.stage('ext', 'day'); c => 0; }, update(c, u, t) { c.look.sat = 0.75; const a = (t - T('M133')) * 2.6, r = 2.2, cx = -7.0, cz = 2.6; const p1 = W(cx + Math.cos(a) * r, 0, cz + Math.sin(a) * r), p2 = W(cx + Math.cos(a - 0.9) * r, 0, cz + Math.sin(a - 0.9) * r);
      K.put(grassGuy, p1, a + PI, over(K.P.run, { shoulder_L: [-150, 0, 30], shoulder_R: [-150, 0, -30] }), { t, idle: 0, y: Math.abs(Math.sin(t * 11)) * 0.08 }); K.put(mason, p2, a + PI, K.P.run, { t, idle: 0, y: Math.abs(Math.sin(t * 11 + 1)) * 0.08 });
      K.expr(grassGuy, { eyes: 'squint', brows: 'worried', mouth: 'Obig' }); K.expr(mason, { eyes: 'angryEye', brows: 'angry', mouth: 'grin' }); K.screenTag(c, 'ftb', -0.55, 0.6, 'EVERY. TIME.', '', T('M133') + 0.5, 'warn', -4); } });
  // M134 "So you give Theo the worst job of his life." hand on his shoulder, he gulps
  shot(T('M134'), { cam: K.cam([-2.4, 2.5, 22.2], [0.8, 2.4, 24.6], 42, 0, [-2.2, 2.5, 22.4], [0.8, 2.4, 24.6], 40, 0), ease: ease.lin,
    setup() { dusk(); }, update(c, u, t, s) { flags(); home(c, t); K.put(mc, BASE, -PI / 2 - 0.6, { shoulder_R: [-70, 0, -40], elbow_R: [-20, 0, 0] }, { t }); K.put(theo, BASE.clone().add(V(-0.5, 0, 1.2)), PI * 0.9, P.stand, { t }); K.look(theo, K.head(mc)); K.expr(theo, { eyes: 'wide', brows: 'worried', mouth: 'wavy', sweat: true }); K.expr(mc, { eyes: 'smug', brows: 'raised', mouth: 'smugSmile' });
      K.tag(c, 'worst', theo, 'WORST JOB', 'of his life', T('M134') + 1.4, 'warn', 0.4); } });
  // M135 '"Run straight at their side. Scream. Don't stop."' you point toward the archery range
  shot(T('M135'), { camF: () => K.med(mc, { yaw: -30, pitch: 0, dist: 3.4, fov: 40, up: -0.4 }), ease: ease.out,
    setup() { dusk(); }, update(c, u, t) { flags(); home(c, t); K.put(mc, BASE, -PI / 2 - 0.6, over(P.pointR, { head: [0, -20, 0] }), { t }); K.put(theo, BASE.clone().add(V(-0.5, 0, 1.2)), PI * 0.9, P.stand, { t }); K.expr(mc, { eyes: 'half', brows: 'flat', mouth: 'flat' }); } });
  // M136 '"Why?"' Theo
  shot(T('M136'), { cam: K.cam([-1.0, 2.6, 22.5], [0.4, 2.6, 25.2], 38, 0, [-0.95, 2.6, 22.8], [0.4, 2.6, 25.2], 36, 0), ease: ease.out,
    setup() { dusk(); }, update(c, u, t) { flags(); home(c, t); K.put(theo, BASE.clone().add(V(-0.5, 0, 1.2)), PI * 0.9, P.shrug, { t }); K.expr(theo, { eyes: 'wide', brows: 'worried', mouth: 'O', sweat: true }); } });
  // M137 '"Trust me."' you, wink
  shot(T('M137'), { camF: () => K.med(mc, { yaw: 15, pitch: 0, dist: 3.0, fov: 38, up: -0.4 }), ease: ease.out,
    setup() { dusk(); }, update(c, u, t) { flags(); home(c, t); K.put(mc, BASE, -PI / 2 - 0.6, P.stand, { t }); K.expr(mc, 'wink'); } });
  // M138 "The horn goes off."
  shot(T('M138'), { cam: K.cam([-6.0, 1.5, 30.0], [-8.0, 3.0, 26.0], 40, 5, [-6.2, 1.5, 29.6], [-8.0, 3.0, 26.0], 38, 6), ease: ease.out, shake: (u) => u < 0.5 ? 0.012 : 0.003,
    setup() { dusk(); }, update(c, u, t) { K.put(director, W(-8.0, 0, 26.0), 0.7, { shoulder_R: [-150, 0, -10], elbow_R: [-20, 0, 0], head: [-8, 0, 0] }, { t }); K.holdW(Pr.bottle, director, 'R', [0, 0.1, 0]); K.expr(director, { eyes: 'squint', brows: 'raised', mouth: 'D' }); K.worldTag(c, 'honk', K.head(director, 1.0), 'HOOOONK 📯', '', T('M138'), 'warn', 6); } });
  // M139 "Theo and the band kids charge down the left side, screaming." tracking the charge
  const chargers = (t, t0, t1) => { [[theo, 0], [bandKid, 1.0], [grassGuy, -1.0]].forEach(([ch, dz]) => { K.walk(ch, W(0, 0, 24 + dz), W(-26, 0, 27 + dz), t0, t1, t, { run: true, hz: 11, extra: { shoulder_L: [-160, 0, 30], shoulder_R: [-160, 0, -30], head: [-10, 0, 0] } }); K.expr(ch, { eyes: 'squint', brows: 'worried', mouth: 'Obig' }); }); };
  const T0 = T('M139') - 0.2, T1 = T('M142');
  shot(T('M139'), { cam: K.cam([-1, 2.2, 32.0], [-2, 2.0, 25.5], 44, -3, [-8, 2.2, 32.5], [-10, 2.0, 26.5], 44, -3), ease: ease.lin,
    setup() { dusk(); }, update(c, u, t) { flags(); wave(t); chargers(t, T0, T1); K.screenTag(c, 'aaa', 0, 0.62, 'AAAAAAAAA', '', T('M139') + 0.3, 'warn', -3); } });
  // M140 "Mason sees Theo and leaves the flag to chase him." Mason's head snaps round, he bolts
  shot(T('M140'), { cam: K.cam([HT.x + 11, 2.6, HT.z - 2.0], [HT.x + 2.6, 2.4, HT.z + 0.6], 42, 3, [HT.x + 10.6, 2.6, HT.z - 1.8], [HT.x + 2.6, 2.4, HT.z + 2.0], 40, 3), ease: ease.lin,
    setup() { dusk(); }, update(c, u, t) { flags(); wave(t); guards(c, t); chargers(t, T0, T1); const go = T('M140') + 1.0;
      if (t < go) { K.look(mason, theo.root.position.clone().add(V(0, 2.6, 0))); K.expr(mason, { eyes: 'wide', brows: 'angry', mouth: 'o' }); } else { K.walk(mason, TREE.mason, W(-22, 0, 30), go, go + 3.5, t, { run: true, hz: 11 }); K.expr(mason, { eyes: 'angryEye', brows: 'angry', mouth: 'grin' }); } } });
  // M141 "Both guards go with him." wide: all three peel off after Theo
  shot(T('M141'), { cam: K.cam([-22, 7.5, 25], [-31, 1.2, 22], 44, -2, [-22.4, 7.3, 25.4], [-31, 1.2, 24], 42, -2), ease: ease.lin,
    setup() { dusk(); }, update(c, u, t) { flags(); wave(t); chargers(t, T0, T1); const go = T('M140') + 1.0; K.walk(mason, TREE.mason, W(-22, 0, 30), go, go + 3.5, t, { run: true, hz: 11 }); K.walk(tyler, TREE.tyler, W(-23, 0, 28.5), T('M141'), T('M141') + 3.0, t, { run: true, hz: 11 }); K.walk(kayla, TREE.kayla, W(-23.5, 0, 31), T('M141') + 0.15, T('M141') + 3.2, t, { run: true, hz: 11 });
      [mason, tyler, kayla].forEach(ch => K.expr(ch, { eyes: 'angryEye', brows: 'angry', mouth: 'grin' })); } });
  // M142 "You walk around the back of the archery range, reach into the hollow tree, and take the flag."
  const pathPts = [W(-22, 0, 27.5), W(-33.4, 0, 27.0), W(-34.4, 0, 20.4)];
  const mcStroll = (t, t0, t1) => { const k = clamp01((t - t0) / (t1 - t0)), seg1 = 0.72; if (k < seg1) return K.walk(mc, pathPts[0], pathPts[1], t0, t0 + (t1 - t0) * seg1, t, { hz: 5, extra: { shoulder_L: [8, 0, 14], elbow_L: [-25, 0, 0] } }); return K.walk(mc, pathPts[1], pathPts[2], t0 + (t1 - t0) * seg1, t1, t, { hz: 5 }); };
  shot(T('M142'), { cam: K.cam([-20.5, 2.8, 32.0], [-27, 2.2, 27.0], 42, 2, [-29.0, 2.8, 30.5], [-34.0, 2.4, 22.0], 42, 2), ease: ease.inOutSine,
    setup() { dusk(); }, update(c, u, t) { flags(); wave(t); const tEnd = atL('M142', 0.7); mcStroll(t, T('M142') - 0.2, tEnd); K.expr(mc, { eyes: 'half', brows: 'raised', mouth: 'smugSmile' });
      if (t > tEnd) { const k = sm(clamp01((t - tEnd) / 1.0)); K.put(mc, pathPts[2], PI / 2, { shoulder_R: [-90 + 20 * k, 0, -10], elbow_R: [-10, 0, 0] }, { t }); Pr.flagR.position.copy(K.hand(mc)).add(V(0, -1.2 + k * 0.1, 0)); Pr.flagR.rotation.set(0, PI / 2, -0.3 * k); } } });
  // M143 "You walk it home while Mason chases Theo in circles." flag on your shoulder in front, the chase loops behind
  shot(T('M143'), { cam: K.cam([-14.0, 2.4, 12.0], [-19.0, 2.4, 19.0], 42, 2, [-11.0, 2.4, 13.0], [-15.0, 2.4, 20.0], 42, 2), ease: ease.lin,
    setup() { dusk(); }, update(c, u, t) { flags(false); wave(t); K.walk(mc, W(-21, 0, 17.0), W(-12, 0, 19.0), T('M143') - 0.4, T('M144') + 0.8, t, { hz: 5, extra: { shoulder_R: [-150, 0, -10], elbow_R: [-60, 0, 0] } }); K.hold(Pr.flagR, mc, 'R', [0, 0.05, 0.05], [0, 0, 0.5]); Pr.flagR.scale.setScalar(0.8); K.expr(mc, { eyes: 'smug', brows: 'cocky', mouth: 'smugGrin' });
      const a = (t - T('M143')) * 2.4, cx = -25, cz = 28.5, r = 2.6; K.put(theo, W(cx + Math.cos(a) * r, 0, cz + Math.sin(a) * r), a + PI, over(K.P.run, { shoulder_L: [-160, 0, 30], shoulder_R: [-160, 0, -30] }), { t, idle: 0, y: Math.abs(Math.sin(t * 11)) * 0.08 }); K.put(mason, W(cx + Math.cos(a - 1) * r, 0, cz + Math.sin(a - 1) * r), a + PI, K.P.run, { t, idle: 0, y: Math.abs(Math.sin(t * 11 + 1)) * 0.08 }); K.expr(theo, { eyes: 'squint', brows: 'worried', mouth: 'Obig' }); K.expr(mason, { eyes: 'angryEye', brows: 'angry', mouth: 'grit' }); } });
  // M144 "The whole camp goes crazy." you hold the flag up at base, crowd jumping
  shot(T('M144'), { cam: K.cam([6.5, 1.5, 30.5], [1.4, 2.8, 24.0], 42, 5, [6.1, 1.5, 30.0], [1.4, 2.9, 24.0], 40, 6), ease: ease.out,
    setup() { dusk(); K.crowds.field.people.forEach(p => { p.expr = 'laugh'; p.hop = 0.15; }); }, update(c, u, t) { K.crowd('field'); flags(false); wave(t); K.put(mc, BASE, -PI / 2 + 0.6, { shoulder_R: [-170, 0, -10], elbow_R: [-5, 0, 0], head: [-10, 0, 0] }, { t }); K.holdW(Pr.flagR, mc, 'R', [0, -0.6, 0], [0, 0, 0]); Pr.flagR.scale.setScalar(0.8); K.expr(mc, { eyes: 'happy', brows: 'raised', mouth: 'grin' });
      [[bandKid, 1.2, 1.6], [cheer1, -1.2, 2.0], [grassGuy, 2.0, -0.6], [cheer2, -0.6, -1.8]].forEach(([ch, dx, dz], i) => { K.put(ch, BASE.clone().add(V(dx, 0, dz)), Math.atan2(-dx, -dz), P.cheer, { t, y: Math.max(0, Math.sin(t * 8 + i)) * 0.25 }); K.expr(ch, 'happy'); }); } });
  // M145 "A cheer girl asks you to sign her water bottle." Brooke holds out the bottle, you sign
  shot(T('M145'), { cam: K.two(mc, brooke, { side: 1, fov: 40, extra: 0.4 }), ease: ease.lin,
    setup() { dusk(); K.crowds.field.people.forEach(p => { p.expr = 'smile'; p.hop = 0; }); }, update(c, u, t, s) { flags(false); K.put(mc, BASE, -PI / 2 + 0.6, { shoulder_R: [-60, 0, -10], elbow_R: [-50 + Math.sin(t * 14) * 8, 0, 0], head: [12, 0, 0] }, { t }); K.put(brooke, BASE.clone().add(V(-1.2, 0, 0.9)), PI / 2 + 0.6, { shoulder_L: [-60, 0, -10], elbow_L: [-30, 0, 0], head: [4, 0, 8] }, { t });
      K.hold(Pr.bottle, brooke, 'L', [0, -0.12, 0.08]); K.expr(brooke, { eyes: 'happy', brows: 'raised', mouth: 'smile', blush: 1 }); K.expr(mc, { eyes: 'shrink', brows: 'high', mouth: 'smile', blush: 0.6 }); s.cam = K.two(mc, brooke, { side: 1, fov: 40, extra: 0.4 }); K.tag(c, 'sign', brooke, '"Can you sign this?"', '', T('M145') + 0.6, '', 0.3); } });
  // M146 "Zoe laughs so hard the field lights flicker." Zoe doubled over laughing, the four field lights stutter
  shot(T('M146'), { cam: K.cam([-3.6, 2.0, 25.6], [0.0, 3.4, 22.4], 44, -5, [-3.4, 2.0, 25.3], [0.0, 3.5, 22.4], 42, -6), ease: ease.lin, shake: () => 0.008,
    setup() { dusk(); }, update(c, u, t) { flags(false); const f = (Math.sin(t * 31) * Math.sin(t * 9.7) > 0 ? 1 : 0.1); ext.setFieldLights(f); c.look.exposure = 0.92 + 0.1 * f;
      K.put(mc, BASE.clone().add(V(2.6, 0, 1.8)), -PI / 2 + 0.6, P.stand, { t }); K.put(zoe, W(0.0, 0, 22.4), -0.7, over(P.laughBend, { head: [-20 + Math.sin(t * 18) * 5, 0, 0] }), { t, y: 0.3 }); K.ghost(zoe, t, 1); K.expr(zoe, { eyes: 'squint', brows: 'raised', mouth: 'laugh', blush: 0.8 }); K.expr(mc, { eyes: 'flat', brows: 'raised', mouth: 'smile' }); } });
  // M147 "Days until the bonfire: two." dusk wide, counter
  shot(T('M147'), { cam: K.cam([10, 6.5, 34], [-6, 1.5, 20], 44, 0, [9, 6.8, 33], [-6, 1.5, 20], 44, 0), ease: ease.lin,
    setup() { dusk(); }, update(c, u, t) { K.crowd('field'); flags(false); K.put(mc, BASE, -PI / 2, P.stand, { t }); O.days.querySelector('.b').textContent = '2'; const k = sm(seg(u, 0.05, 0.25)); O.days.style.opacity = k; O.days.style.transform = `translate(-50%,-50%) scale(${0.85 + 0.15 * k})`; } });
  // M148-M150 "Quick thing. If you're not subscribed, Zoe says you have the aura of a wet sock. Fix it." Zoe to camera
  shot(T('M148'), { cam: K.cam([2.6, 2.9, 27.2], [0.6, 2.7, 23.2], 40, 0, [2.5, 2.9, 26.8], [0.6, 2.7, 23.2], 38, 0), ease: ease.out,
    setup() { dusk(); }, update(c, u, t) { const fix = t > T('M150'); K.put(zoe, W(0.6, 0, 23.2), 0, fix ? over(P.pointR, { shoulder_R: [-92, 40, -6] }) : P.crossArms, { t, y: 0.1 }); K.ghost(zoe, t, 1); K.expr(zoe, fix ? { eyes: 'angryEye', brows: 'angry', mouth: 'flat' } : t > T('M149') ? { eyes: 'lidded', brows: 'skeptical', mouth: 'smugSmile' } : { eyes: 'open', brows: 'raised', mouth: 'smile' });
      if (t > T('M149')) K.worldTag(c, 'sock', K.head(zoe, 0.9), 'AURA: WET SOCK 🧦', '', word('M149', 'aura'), 'warn', 5); const k = sm(seg(t, T('M149') + 0.3, T('M149') + 0.7)); O.cta.style.opacity = k; O.cta.style.transform = `translateX(-50%) scale(${0.8 + 0.2 * k + (fix ? 0.06 * Math.sin(t * 12) : 0)})`; } });
  // 2D game-rule explainers
  { const R2 = makeRules2D(H); for (const id of ['M130', 'M131', 'M133', 'M134', 'M135']) flat2D(K, shot, H, R2, id); }
}
