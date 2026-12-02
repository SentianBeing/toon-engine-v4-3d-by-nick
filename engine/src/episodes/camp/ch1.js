// CHAPTER 1 (M001-M042): camp intro, Zoe + "Pumpkin", the director's two traditions, Mason, the Confession Box,
// the Haunted Hike + the log, the rescue, the ambulance, and Zoe on the end of your bunk at 2 a.m.
import * as THREE from 'three';
import { P, V, PI, OX, sm } from './kit.js';
import { flat2D } from './kit.js';
import { makeRules2D } from './rules2d.js';
import { ease, seg, clamp01, over } from '../../director.js';

export default function (K, ctx, shot, H) {
  const { C, Pr, sets, O } = K, { T, at, word } = H;
  const { mc, zoe, zoeA, mason, theo, dana, director, brooke, cheer1, cheer2, bandKid, grassGuy, tyler, kayla } = C;
  const ext = sets.ext, cr = sets.creek, cab = sets.cabin;
  const kneelY = ch => -(ch.p.thigh * 0.85 + ch.p.shin * 0.68);
  const W = (x, y, z) => V(x, y, z);

  // ---------------------------------------------------------------- day camp
  const ST = { x: 0, z: -11.0, top: 0.9 };
  const DIR = W(0.9, 0.9, -11.0), BOX = W(-1.3, 0.9, -10.5);
  const asm = (c, t, { zoeE = 'smile', masonPose = P.crossArms } = {}) => {   // the assembly in front of the stage
    K.crowd('assembly');
    K.put(director, DIR, 0, P.talkR, { t }); K.expr(director, { eyes: 'open', brows: 'raised', mouth: 'smile' });
    Pr.box.visible = true; Pr.box.position.copy(BOX); Pr.box.rotation.y = 0.2;
    K.put(mason, W(-2.4, 0, -6.4), PI - 0.2, masonPose, { t }); K.expr(mason, { eyes: 'half', brows: 'cocky', mouth: 'smugSmile' });
    K.put(zoeA, W(2.6, 0, -6.2), PI + 0.15, P.stand, { t }); K.expr(zoeA, zoeE);
    K.put(brooke, W(3.7, 0, -5.6), PI + 0.3, P.stand, { t }); K.expr(brooke, 'smile');
    K.put(cheer1, W(1.5, 0, -5.4), PI, P.stand, { t }); K.expr(cheer1, 'smile');
    K.put(theo, W(-0.6, 0, -4.6), PI, P.stand, { t }); K.expr(theo, { eyes: 'open', brows: 'neutral', mouth: 'smile' });
    K.put(mc, W(0.5, 0, -3.9), PI + 0.1, P.stand, { t }); K.expr(mc, { eyes: 'open', brows: 'neutral', mouth: 'flat' });
    K.put(tyler, W(-3.7, 0, -7.3), PI - 0.3, P.stand, { t }); K.put(kayla, W(-1.3, 0, -7.5), PI, P.stand, { t });
  };

  // M001 "Camp Pinehollow." aerial over the lake looking back at camp
  shot(0, { cam: K.cam([-14, 30, -46], [0, 0, -2], 42, 3, [-8, 18, -34], [0, 0.5, 2], 40, 2), ease: ease.out,
    setup() { K.stage('ext', 'day'); }, update(c, u, t) { K.crowd('field'); K.screenTag(c, 'camp', 0, 0.55, 'CAMP PINEHOLLOW', '', 0.5, ''); } });
  // M002 "Senior trip." buses unloading
  shot(T('M002'), { cam: K.cam([OX.bus + 9, 3.2, 12], [OX.bus - 2, 2.2, -4], 42, -3, [OX.bus + 7, 3.0, 10], [OX.bus - 3, 2.2, -4], 40, -2), ease: ease.lin,
    setup() { K.stage('bus'); }, update(c, u, t) { K.crowd('bus'); K.walk(mc, W(OX.bus - 1.2, 0, -0.5), W(OX.bus + 0.5, 0, 3), T('M002'), T('M003') + 0.5, t, { extra: { shoulder_R: [4, 0, -6], elbow_R: [-6, 0, 0] } }); K.hold(Pr.duffel, mc, 'R', [0, -0.3, 0.05]); K.expr(mc, 'smile'); } });
  // M003 "Five days, one lake, no Wi-Fi." on the dock, phone up hunting for signal
  shot(T('M003'), { cam: K.cam([14.4, 2.3, -15.6], [9, 2.6, -21], 40, 4, [14.0, 2.3, -16.0], [9, 2.7, -21], 39, 5), ease: ease.out,
    setup() { K.stage('ext', 'day'); },
    update(c, u, t) { const sw = Math.sin(t * 3) * 25; K.put(mc, W(9, 0.675, -21), 0.5 + Math.sin(t * 1.5) * 0.4, { ...P.phoneUp, shoulder_R: [-150, sw, -10], elbow_R: [-10, 0, 0], head: [-14, 0, 0] }, { t });
      K.hold(Pr.phone, mc, 'R', [0, 0.1, 0.05], [0, 0, 0]); K.expr(mc, { eyes: 'squint', brows: 'worried', mouth: 'wavy' });
      K.worldTag(c, 'wifi', K.hand(mc).add(V(0, 0.5, 0)), 'NO WI-FI', '0 bars', word('M003', 'wi'), 'warn', 6); } });

  // M004 "Zoe Carter is the loudest girl here." cheering on the lawn, low angle
  const cheerGroup = (c, t, zoePose = null, zoeE = { eyes: 'happy', brows: 'raised', mouth: 'D' }) => {
    const hop = k => Math.max(0, Math.sin(t * 7 + k)) * 0.25;
    K.put(zoeA, W(6, 0, 4.2), 0.1, zoePose || over(P.cheer, { shoulder_L: [35, 0, 140 + Math.sin(t * 8) * 15], shoulder_R: [35, 0, -140 - Math.sin(t * 8) * 15] }), { t, y: hop(0) }); K.expr(zoeA, zoeE);
    K.put(cheer1, W(4.5, 0, 3.4), 0.25, over(P.cheer, {}), { t, y: hop(1.3) }); K.expr(cheer1, 'happy');
    K.put(cheer2, W(7.5, 0, 3.3), -0.2, over(P.cheer, {}), { t, y: hop(2.1) }); K.expr(cheer2, 'happy');
    K.put(brooke, W(6.1, 0, 2.4), 0.05, over(P.cheer, {}), { t, y: hop(0.7) }); K.expr(brooke, 'happy');
  };
  shot(T('M004'), { cam: K.cam([7.4, 1.0, 9.8], [6, 2.5, 4], 42, -5, [7.0, 1.0, 9.2], [6, 2.6, 4], 40, -6), ease: ease.out,
    setup() { K.stage('ext', 'day'); }, update(c, u, t) { K.crowd('field'); cheerGroup(c, t); K.tag(c, 'zoe', zoeA, 'ZOE CARTER', 'the loudest girl here', T('M004') + 0.4, '', 0.55); } });
  // M005 "Captain of the cheer team." wider, the squad in formation
  shot(T('M005'), { cam: K.cam([2.2, 2.6, 11.5], [5.8, 2.0, 3.6], 40, 3, [2.6, 2.8, 11.0], [5.8, 2.0, 3.6], 40, 2), ease: ease.lin,
    setup() { K.stage('ext', 'day'); }, update(c, u, t) { cheerGroup(c, t); K.tag(c, 'cap', zoeA, 'CAPTAIN', '📣', T('M005') + 0.2, 'warn', 0.55); } });
  // M006 "Laughs like a car alarm." medium, head thrown back, shake
  shot(T('M006'), { cam: K.cam([7.9, 2.6, 7.6], [6, 2.4, 4.2], 38, 4, [7.7, 2.6, 7.2], [6, 2.45, 4.2], 37, 6), ease: ease.out, shake: (u, t) => 0.006 + 0.006 * Math.abs(Math.sin(t * 14)),
    setup() { K.stage('ext', 'day'); },
    update(c, u, t) { cheerGroup(c, t, over(P.laughBend, { head: [-24 + Math.sin(t * 18) * 4, 0, 0], spine: [-6, 0, 0] }), { eyes: 'squint', brows: 'raised', mouth: 'laugh' }); K.worldTag(c, 'alarm', K.head(zoeA, 0.9), 'WEE-OOO 🚨', '', T('M006') + 0.3, 'warn', -5); } });
  // M007 "In four years, she has never once said your real name." over your shoulder, her across the lawn
  shot(T('M007'), { cam: K.cam([-2.0, 3.4, 14.4], [5.4, 2.1, 4.4], 38, -2, [-1.7, 3.4, 14.0], [5.4, 2.1, 4.4], 36, -2), ease: ease.lin,
    setup() { K.stage('ext', 'day'); },
    update(c, u, t) { cheerGroup(c, t, over(P.stand, {}), { eyes: 'happy', brows: 'raised', mouth: 'smile' }); K.put(mc, W(1.3, 0, 10.5), 2.6, P.stand, { t }); K.look(mc, K.head(zoeA), 0.6); K.expr(mc, { eyes: 'half', brows: 'worried', mouth: 'flat' }); } });
  // M008 "She calls you Pumpkin." she turns, points + waves; label lands on you
  const pumpkinTwo = (c, t, zp = P.wave) => { K.put(zoeA, W(4.6, 0, 6.6), -2.0, zp, { t }); K.put(mc, W(1.8, 0, 8.6), 0.9, P.stand, { t }); K.look(zoeA, K.head(mc)); K.look(mc, K.head(zoeA)); };
  shot(T('M008'), { cam: K.cam([0.2, 2.7, 11.8], [4.0, 2.2, 6.8], 42, 3, [0.4, 2.7, 11.4], [4.0, 2.2, 6.8], 40, 3), ease: ease.lin,
    setup() { K.stage('ext', 'day'); },
    update(c, u, t) { K.crowd('field'); pumpkinTwo(c, t, over(P.wave, { shoulder_R: [30, 0, -140 + Math.sin(t * 10) * 18] })); K.expr(zoeA, { eyes: 'happy', brows: 'raised', mouth: 'D' }); K.expr(mc, { eyes: 'half', brows: 'neutral', mouth: 'flat' });
      K.tag(c, 'pk', mc, '"PUMPKIN!"', '', word('M008', 'pumpkin'), 'warn', 0.45, -4); } });
  // M009-M010 "Because of the orange hoodie. Since ninth grade." medium on you, you look down at the hoodie
  shot(T('M009'), { camF: () => K.med(mc, { yaw: 20, pitch: 6, dist: 3.4, fov: 40, up: -0.65 }), ease: ease.out,
    setup() { K.stage('ext', 'day'); },
    update(c, u, t) { pumpkinTwo(c, t, P.stand); K.put(mc, W(1.8, 0, 8.6), 0.9, { head: [22, 0, 0], neck: [8, 0, 0], shoulder_L: [-20, 0, -4], elbow_L: [-30, 0, 0] }, { t }); K.expr(mc, { eyes: 'half', brows: 'flat', mouth: 'flat', look: { x: 0, y: -1 } });
      K.worldTag(c, 'hood', K.chest(mc).add(V(0.0, -0.1, 0.4)), '🎃 ORANGE HOODIE', t > T('M010') ? 'since 9th grade' : '', T('M009') + 0.15, '', 0); } });
  // M011 "Now everybody does." campers passing, each one says it
  shot(T('M011'), { cam: K.cam([5.0, 2.6, 14.0], [1.8, 2.0, 8.2], 44, -3, [4.6, 2.6, 13.4], [1.8, 2.0, 8.2], 42, -3), ease: ease.lin,
    setup() { K.stage('ext', 'day'); },
    update(c, u, t) { K.put(mc, W(1.8, 0, 8.6), 0.6, P.stand, { t }); K.expr(mc, { eyes: 'flat', brows: 'flat', mouth: 'flat' });
      const t0 = T('M011'); K.walk(tyler, W(-3, 0, 10.5), W(6, 0, 10.8), t0 - 1, t0 + 2.5, t); K.walk(bandKid, W(6, 0, 6.6), W(-3, 0, 6.4), t0 - 0.6, t0 + 2.8, t); K.walk(grassGuy, W(-2.5, 0, 9.4), W(6.5, 0, 9.6), t0 - 0.3, t0 + 3.2, t);
      K.expr(tyler, 'grin'); K.expr(bandKid, 'smile'); K.expr(grassGuy, 'smile');
      K.tag(c, 'p1', tyler, '"Pumpkin!"', '', t0 + 0.05, '', 0.3); K.tag(c, 'p2', bandKid, '"Hi Pumpkin"', '', t0 + 0.4, '', 0.3); K.tag(c, 'p3', grassGuy, '"Pumpkin 🎃"', '', t0 + 0.75, '', 0.3); } });

  // M012 "Day one, the director explains two traditions." high wide over the assembly
  shot(T('M012'), { cam: K.cam([9, 9, 6], [0, 1.5, -9], 42, -3, [7, 8, 4], [0, 1.6, -9.5], 40, -2), ease: ease.lin,
    setup() { K.stage('ext', 'day'); }, update(c, u, t) { asm(c, t); K.put(director, DIR, 0, over(P.bothOut, { shoulder_R: [-40 - 20 * Math.max(0, Math.sin(t * 2)), 0, -30] }), { t }); K.tag(c, 'dir', director, 'THE DIRECTOR', 'Mr. Hollis', T('M012') + 0.6, '', 0.5); } });
  // M013 "One: the Senior Cup." low angle, he holds up the trophy
  shot(T('M013'), { cam: K.cam([2.6, 1.7, -6.8], [0.9, 3.6, -11], 40, 5, [2.4, 1.6, -7.2], [0.9, 3.7, -11], 38, 6), ease: ease.out,
    setup() { K.stage('ext', 'day'); },
    update(c, u, t) { asm(c, t); const k = sm(seg(u, 0, 0.3)); K.put(director, DIR, 0, { shoulder_R: [-30 - 130 * k, 0, -12], elbow_R: [-30 * (1 - k), 0, 0], head: [-6, 0, 0] }, { t }); K.holdW(Pr.trophy, director, 'R', [0, 0.06, 0], [0, 0.3, 0]); K.expr(director, { eyes: 'happy', brows: 'raised', mouth: 'D' });
      K.worldTag(c, 'cup', V(-0.6, 5.2, -11), '#1  THE SENIOR CUP 🏆', '', word('M013', 'senior'), 'warn', -3); } });
  // M014 "Three games all week." 3 fingers + label
  shot(T('M014'), { camF: () => K.med(director, { yaw: 12, pitch: -6, dist: 4.4, fov: 40, up: -0.55, roll: -3 }), ease: ease.out,
    setup() { K.stage('ext', 'day'); },
    update(c, u, t) { asm(c, t); K.put(director, DIR, 0, { shoulder_L: [-140, 0, 20], elbow_L: [-20, 0, 0], head: [-4, 0, 0] }, { t }); K.expr(director, { eyes: 'open', brows: 'raised', mouth: 'D' }); K.worldTag(c, 'three', K.hand(director, 'L').add(V(0, 0.55, 0)), '3 GAMES', 'all week', T('M014') + 0.25, '', 4); } });
  // M015 "The winner gets $800 from the senior fund," the crowd goes "ooh"
  shot(T('M015'), { cam: K.cam([0.2, 2.6, -8.6], [0.5, 2.2, -3.5], 42, 2, [0.2, 2.6, -8.2], [0.5, 2.2, -3.5], 40, 3), ease: ease.lin,
    setup() { K.stage('ext', 'day'); K.crowds.assembly.setExpr(() => 'ooh'); },
    update(c, u, t) { asm(c, t, { zoeE: { eyes: 'wide', brows: 'raised', mouth: 'o' } }); K.expr(theo, { eyes: 'wide', brows: 'high', mouth: 'O' }); K.expr(mc, { eyes: 'wide', brows: 'raised', mouth: 'o' }); K.expr(brooke, 'shocked'); K.expr(cheer1, 'shocked');
      K.screenTag(c, 'cash', 0, 0.55, '$800', 'senior fund', word('M015', 'eight'), 'warn', -3); } });
  // M016 "and on the last night, they crown the Camp Queen." crown up, cheer girls light up
  shot(T('M016'), { cam: K.cam([-1.2, 3.8, -5.2], [0.9, 3.7, -11], 40, -4, [-1.0, 3.8, -5.6], [0.9, 3.8, -11], 38, -5), ease: ease.out,
    setup() { K.stage('ext', 'day'); K.crowds.assembly.setExpr(() => 'smile'); },
    update(c, u, t) { asm(c, t); K.put(director, DIR, 0, { shoulder_R: [-165, 0, -12], elbow_R: [-10, 0, 0], head: [-8, 0, 0] }, { t }); K.holdW(Pr.crown, director, 'R', [0, 0.12, 0], [0.2, 0, 0]); K.expr(director, { eyes: 'happy', brows: 'raised', mouth: 'D' });
      K.worldTag(c, 'queen', V(0.9, 5.3, -11), 'CAMP QUEEN 👑', '', word('M016', 'camp'), '', 4); } });
  // M017 "Mason Pike, hockey captain, has never lost a camp game." low angle on Mason, arms crossed
  shot(T('M017'), { camF: () => K.med(mason, { yaw: 20, pitch: -12, dist: 4.2, fov: 40, up: -0.6, roll: 5 }), ease: ease.out,
    setup() { K.stage('ext', 'day'); },
    update(c, u, t) { asm(c, t); K.put(mason, W(-2.4, 0, -6.4), PI - 0.2 + 2.9 * sm(seg(u, 0, 0.2)), P.crossArms, { t }); K.expr(mason, { eyes: 'half', brows: 'cocky', mouth: 'smugGrin' });
      K.tag(c, 'mason', mason, 'MASON PIKE', 'hockey captain · never lost', T('M017') + 0.3, 'warn', 0.45); } });
  // M018 "He's already told everyone who he's crowning." he points across at Zoe, buddies laugh
  shot(T('M018'), { cam: K.cam([0.4, 2.7, -8.4], [-2.4, 2.5, -6.4], 42, 3, [0.2, 2.7, -8.2], [-2.4, 2.5, -6.4], 40, 3), ease: ease.lin,
    setup() { K.stage('ext', 'day'); },
    update(c, u, t) { asm(c, t); K.put(mason, W(-2.4, 0, -6.4), 1.55, over(P.pointR, { head: [0, 0, 0] }), { t }); K.look(mason, K.head(zoeA)); K.expr(mason, 'wink');
      K.put(tyler, W(-3.7, 0, -7.3), 1.2, P.laughBend, { t }); K.expr(tyler, 'laughXD'); K.put(kayla, W(-2.8, 0, -7.6), 0.8, P.stand, { t }); K.expr(kayla, 'smile'); } });
  // M019 "Zoe." her reaction: polite, very fake smile
  shot(T('M019'), { camF: () => K.med(zoeA, { yaw: -15, pitch: 2, dist: 3.4, fov: 38, up: -0.5 }), ease: ease.out,
    setup() { K.stage('ext', 'day'); },
    update(c, u, t) { asm(c, t); K.put(zoeA, W(2.6, 0, -6.2), -1.3, P.stand, { t }); K.expr(zoeA, { eyes: 'flat', brows: 'worried', mouth: 'smile', sweat: true }); } });
  // M020 "Two: the Confession Box." he pats the box
  shot(T('M020'), { cam: K.cam([-3.4, 2.2, -7.6], [-0.4, 2.3, -10.6], 40, -3, [-3.1, 2.2, -8.0], [-0.4, 2.3, -10.6], 38, -3), ease: ease.out,
    setup() { K.stage('ext', 'day'); },
    update(c, u, t) { asm(c, t); K.put(director, W(-0.4, 0.9, -11.0), -0.3, { shoulder_R: [-40 + Math.abs(Math.sin(t * 6)) * -10, 0, -20], elbow_R: [-30, 0, 0], head: [10, 0, 0] }, { t }); K.expr(director, { eyes: 'open', brows: 'raised', mouth: 'smile' });
      K.worldTag(c, 'box', V(-1.3, 2.4, -10.5), '#2  THE CONFESSION BOX', '', word('M020', 'confession'), '', -3); } });
  // M021 "Everyone drops in one anonymous confession." kids file past dropping folded cards
  shot(T('M021'), { cam: K.cam([2.6, 3.6, -5.6], [-1.2, 2.0, -9.4], 44, 3, [2.4, 3.6, -5.9], [-1.2, 2.0, -9.4], 42, 3), ease: ease.lin,
    setup() { K.stage('ext', 'day'); },
    update(c, u, t) { asm(c, t); brooke.root.visible = false; zoeA.root.visible = false; const t0 = T('M021'); const q = [theo, bandKid, grassGuy, cheer1];
      q.forEach((ch, i) => { const s = t0 - 0.6 + i * 0.75; K.walk(ch, W(-5.5, 0, -8.7), W(3.0, 0, -8.7), s, s + 3.4, t, { extra: { shoulder_R: [-80, 0, 0], elbow_R: [-20, 0, 0] } }); });
      Pr.box.position.set(-1.3, 0.9, -10.1); Pr.card.visible = true; const k = ((t - t0) % 0.75) / 0.75; Pr.card.position.set(-1.3, 1.6 + 0.6 - k * 0.6, -10.1); Pr.card.rotation.set(0, k * 2, 0); } });
  // M022 "On the last night, the director reads them all at the bonfire." he mimes reading a card, glasses on nose
  shot(T('M022'), { camF: () => K.med(director, { yaw: 15, pitch: -4, dist: 3.8, fov: 38, up: -0.5, roll: 2 }), ease: ease.out,
    setup() { K.stage('ext', 'day'); },
    update(c, u, t) { asm(c, t); K.put(director, DIR, 0, P.holdCard2, { t }); K.hold(Pr.card2, director, 'R', [0.12, -0.1, 0.1], [1.2, 0, 0]); K.expr(director, { eyes: 'half', brows: 'raised', mouth: 'o' }); } });
  // M023 "No names." finger wag
  shot(T('M023'), { camF: () => K.med(director, { yaw: -10, pitch: -6, dist: 3.2, fov: 38, up: -0.45 }), ease: ease.out,
    setup() { K.stage('ext', 'day'); },
    update(c, u, t) { asm(c, t); K.put(director, DIR, 0, { shoulder_R: [-100, 0, -10], elbow_R: [-70, Math.sin(t * 14) * 20, 0], head: [0, 0, 0] }, { t }); K.expr(director, { eyes: 'half', brows: 'flat', mouth: 'flat' }); K.screenTag(c, 'nn', 0.45, 0.5, 'NO NAMES', '', T('M023') + 0.1, 'warn', 5); } });
  // M024 "But somehow, every year, everybody figures out who wrote what." the whole crowd turns to stare at Theo
  shot(T('M024'), { cam: K.cam([1.8, 3.0, -9.0], [-0.6, 2.3, -4.6], 42, -4, [1.6, 3.0, -8.7], [-0.6, 2.3, -4.6], 40, -5), ease: ease.lin,
    setup() { K.stage('ext', 'day'); K.crowds.assembly.glareAt(V(-0.6, 2.5, -4.6), T('M024') + 1.0, { speed: 0.02, expr: 'stare' }); },
    update(c, u, t) { asm(c, t); const k = sm(clamp01((t - T('M024') - 1.4) / 0.5)); K.expr(theo, k > 0.5 ? { eyes: 'shrink', brows: 'worried', mouth: 'wavy', sweat: true } : { eyes: 'open', brows: 'neutral', mouth: 'smile' });
      [mason, zoeA, brooke, cheer1, mc, tyler, kayla].forEach(ch => { K.look(ch, K.head(theo), k); }); } });
  // M025 "Zoe drops hers in first." at the box
  const zoeBox = (c, t, ps) => { asm(c, t); K.put(zoeA, W(-1.3, 0.9, -9.7), PI, ps, { t }); };
  shot(T('M025'), { cam: K.cam([0.6, 2.6, -13.4], [-1.3, 3.5, -9.7], 42, 3, [0.5, 2.6, -13.15], [-1.3, 3.5, -9.7], 40, 3), ease: ease.out,
    setup() { K.stage('ext', 'day'); K.crowds.assembly.resetGlare(); },
    update(c, u, t) { zoeBox(c, t, { shoulder_R: [-60 + 20 * sm(seg(u, 0.4, 0.8)), 0, 6], elbow_R: [-40, 0, 0], head: [16, 0, 0] }); K.expr(zoeA, { eyes: 'half', brows: 'worried', mouth: 'tiny', blush: 0.8 }); K.hold(Pr.card, zoeA, 'R', [0, -0.12, 0.06]); if (u > 0.75) Pr.card.visible = false; } });
  // M026 "She folds it about nine times." medium on her hands folding, counter ticks to 9
  shot(T('M026'), { cam: K.cam([-0.3, 3.9, -12.2], [-1.3, 3.45, -9.75], 38, -2, [-0.4, 3.85, -11.95], [-1.3, 3.45, -9.75], 36, -2), ease: ease.out,
    setup() { K.stage('ext', 'day'); },
    update(c, u, t) { zoeBox(c, t, { ...P.holdCard2, head: [24, 0, 0], elbow_R: [-75 - Math.abs(Math.sin(t * 9)) * 15, 0, 0] }); K.hold(Pr.card, zoeA, 'R', [0.1, -0.1, 0.1]); const n = Math.min(9, 1 + Math.floor(u * 10));
      Pr.card.scale.setScalar(1 - n * 0.04); K.expr(zoeA, { eyes: 'half', brows: 'worried', mouth: 'wavy', blush: 1 }); K.screenTag(c, 'fold', 0.35, 0.55, `FOLD ×${n}`, '', T('M026') + 0.1, 'warn', 4); },
  });

  // ---------------------------------------------------------------- the haunted hike (creek, night)
  const LX = OX.creek;
  const hike = (c, t) => {
    K.crowd('hike');
    K.put(theo, W(LX - 2.6, 0, 3.4), PI - 0.3, { shoulder_R: [-60, 0, -10], elbow_R: [-20, 0, 0] }, { t }); K.holdW(Pr.flash[0], theo, 'R', [0, 0.02, 0.05], [0, PI - 0.4, -1.2]);
    K.put(bandKid, W(LX + 2.4, 0, 3.6), PI + 0.4, { shoulder_R: [-60, 0, -10], elbow_R: [-20, 0, 0] }, { t }); K.holdW(Pr.flash[1], bandKid, 'R', [0, 0.02, 0.05], [0, PI + 0.4, -1.2]);
    K.put(grassGuy, W(LX - 3.8, 0, 4.4), PI - 0.6, { shoulder_R: [-55, 0, -10], elbow_R: [-20, 0, 0] }, { t }); K.holdW(Pr.flash[2], grassGuy, 'R', [0, 0.02, 0.05], [0, PI - 0.7, -1.1]);
    K.put(cheer1, W(LX + 3.6, 0, 4.6), PI + 0.5, { shoulder_R: [-55, 0, -10], elbow_R: [-20, 0, 0] }, { t }); K.holdW(Pr.flash[3], cheer1, 'R', [0, 0.02, 0.05], [0, PI + 0.6, -1.1]);
    K.put(mason, W(LX + 1.5, 0, 2.9), PI + 0.5, P.phoneUp, { t }); K.hold(Pr.phone, mason, 'R', [0, 0.08, 0.06]);
  };
  // M027 "That night is the Haunted Hike." wide: line of flashlights at the creek
  shot(T('M027'), { cam: K.cam([LX + 9, 4.8, 12], [LX, 0.8, 0], 42, -3, [LX + 7.5, 4.2, 10.5], [LX, 0.8, 0], 40, -2), ease: ease.lin,
    setup() { K.stage('creek', 'night'); }, update(c, u, t) { hike(c, t); K.put(zoeA, W(LX - 0.4, 0, 2.6), PI, P.stand, { t }); K.expr(zoeA, 'smile'); K.put(mc, W(LX - 1.4, 0, 5.2), PI, P.stand, { t }); K.screenTag(c, 'hh', 0, 0.6, 'THE HAUNTED HIKE 👻', '', T('M027') + 0.2, 'ghost'); } });
  // M028 "At the old log over the creek, Mason points his phone at Zoe." two-shot, phone up
  shot(T('M028'), { cam: K.cam([LX + 4.3, 2.6, 0.6], [LX + 0.8, 2.3, 2.5], 42, 2, [LX + 4.05, 2.6, 0.8], [LX + 0.8, 2.3, 2.5], 40, 2), ease: ease.lin,
    setup() { K.stage('creek', 'night'); }, update(c, u, t) { hike(c, t); K.put(zoeA, W(LX, 0, 2.0), 2.4, P.crossArms, { t }); K.look(mason, K.head(zoeA)); K.expr(zoeA, { eyes: 'half', brows: 'angry', mouth: 'flat' }); K.expr(mason, { eyes: 'half', brows: 'cocky', mouth: 'smugGrin' }); K.put(mc, W(LX - 1.4, 0, 5.2), PI, P.stand, { t }); } });
  // M029 "Dare you to cross it. No flashlight." medium on Mason filming (phone glow), lip sync
  shot(T('M029'), { cam: K.cam([LX + 0.3, 2.3, 0.0], [LX + 1.5, 2.6, 2.9], 36, -4, [LX + 0.4, 2.3, 0.3], [LX + 1.5, 2.6, 2.9], 34, -4), ease: ease.out,
    setup() { K.stage('creek', 'night'); }, update(c, u, t) { hike(c, t); K.put(zoeA, W(LX, 0, 2.0), 2.4, P.crossArms, { t }); K.expr(mason, { eyes: 'smug', brows: 'cocky', mouth: 'smugOpen' }); K.worldTag(c, 'rec', K.hand(mason).add(V(0, 0.35, 0)), '● REC', '', T('M029'), 'warn', 0); } });
  // M030 "She does." onto the log, arms out
  const onLog = (c, t, z, extra = {}, rollK = 0) => { cr.rollLog(rollK); K.put(zoeA, W(LX + rollK * 0.35, cr.logTop, z), PI, over({ shoulder_L: [0, 0, 80 + Math.sin(t * 5) * 8], shoulder_R: [0, 0, -80 - Math.sin(t * 5) * 8], head: [10, 0, 0] }, extra), { t, idle: 0 }); };
  shot(T('M030'), { cam: K.cam([LX + 5.6, 1.5, -2.4], [LX, 1.5, 0.9], 42, 0, [LX + 5.3, 1.5, -2.2], [LX, 1.5, 0.6], 42, 0), ease: ease.lin,
    setup() { K.stage('creek', 'night'); cr.rollLog(0); }, update(c, u, t) { hike(c, t); K.put(mc, W(LX - 1.4, 0, 5.2), PI, P.stand, { t }); onLog(c, t, 2.2 - u * 1.5); K.expr(zoeA, { eyes: 'half', brows: 'angry', mouth: 'flat' }); } });
  // M031 "Halfway across, the log rolls." she wobbles, the log turns, she drops into the creek (splash)
  const LIVE1 = [[0, 'tyler_k', 'is live 🔴'], [0.4, 'kayla.m', 'omg no flashlight 😭'], [0.9, 'brooke_b', 'ZOE NO'], [1.4, 'cheer_sam', "she's actually doing it"], [1.9, 'j.ortiz', '💀💀💀'], [2.4, 'kayla.m', 'WAIT'], [2.7, 'brooke_b', 'IS SHE OK??']];
  shot(T('M031'), { cam: K.cam([LX + 1.3, 1.75, 2.6], [LX + 0.1, 1.5, 0.9], 50, 1, [LX + 1.25, 1.7, 2.55], [LX + 0.2, 0.9, 0.6], 52, -2), ease: ease.lin, shake: (u, t) => u > 0.55 ? 0.03 : 0.012,
    setup() { K.stage('creek', 'night'); },
    update(c, u, t) { hike(c, t); mason.root.visible = false; O.liveSet(212 + Math.floor(u * 140), LIVE1, t, T('M031')); const r = sm(seg(u, 0.2, 0.55)), f = clamp01((u - 0.45) / 0.25);
      onLog(c, t, 0.7 - u * 0.4, { spine: [0, 0, -30 * r], shoulder_L: [-120 * r, 0, 80], shoulder_R: [-150 * r, 0, -80] }, r); zoeA.root.rotation.z = -r * 0.6 - f * 0.9; zoeA.rootY = cr.logTop - f * f * 3.2; zoeA.J.root.position.y = zoeA.rootY;
      zoeA.root.visible = f < 0.95; K.expr(zoeA, r > 0.2 ? { eyes: 'wide', brows: 'high', mouth: 'Obig' } : { eyes: 'half', brows: 'worried', mouth: 'wavy' }); cr.doSplash(LX + 0.6, 0.3, clamp01((u - 0.62) / 0.35)); } });
  // M032 "Everybody freezes." the kids, flashlights trembling, Mason still filming
  shot(T('M032'), { cam: K.cam([LX + 0.4, 1.3, 0.9], [LX + 0.2, 2.2, 4.2], 44, -4, [LX + 0.4, 1.3, 1.2], [LX + 0.2, 2.2, 4.2], 42, -5), ease: ease.lin,
    setup() { K.stage('creek', 'night'); cr.rollLog(1); K.crowds.hike.setExpr(() => 'shocked'); },
    update(c, u, t) { hike(c, t); [theo, bandKid, grassGuy, cheer1].forEach(ch => K.expr(ch, 'shocked')); K.expr(mason, { eyes: 'wide', brows: 'raised', mouth: 'o' }); K.put(mc, W(LX - 0.8, 0, 5.0), PI, P.stand, { t }); K.expr(mc, 'shocked'); } });
  // M033 "Except you." you push through, low angle, determined
  shot(T('M033'), { cam: K.cam([LX - 0.2, 0.6, 1.9], [LX - 0.5, 2.6, 4.2], 44, 6, [LX - 0.2, 0.6, 2.2], [LX - 0.5, 2.5, 3.6], 42, 7), ease: ease.out,
    setup() { K.stage('creek', 'night'); cr.rollLog(1); },
    update(c, u, t) { hike(c, t); K.walk(mc, W(LX - 0.8, 0, 5.0), W(LX - 0.4, 0, 2.6), T('M033'), T('M034'), t, { run: true, hz: 10 }); K.expr(mc, { eyes: 'angryEye', brows: 'angry', mouth: 'grit' }); } });
  // M034 "You go into the water and drag her to the bank." wide side: you waist-deep, pulling her
  const LIVE2 = [[0, 'brooke_b', 'SOMEONE HELP HER'], [0.3, 'j.ortiz', 'who is that'], [0.7, 'kayla.m', 'wait is that the hoodie kid'], [1.1, 'cheer_sam', 'PUMPKIN???'], [1.5, 'tyler_k', 'he just went IN'], [1.9, 'brooke_b', 'omg omg omg']];
  shot(T('M034'), { cam: K.cam([LX + 1.6, 1.7, 2.8], [LX + 3.4, 0.2, 0.0], 50, -2, [LX + 1.9, 1.65, 2.9], [LX + 3.5, 0.1, 0.6], 48, 1), ease: ease.lin, shake: () => 0.016,
    setup() { K.stage('creek', 'night'); cr.rollLog(1); },
    update(c, u, t) { hike(c, t); mason.root.visible = false; O.liveSet(380 + Math.floor(u * 260), LIVE2, t, T('M034')); const k = sm(u); K.put(mc, W(LX + 3.4, 0, -0.4 + k * 1.0), PI, { shoulder_R: [-60, 0, -10], elbow_R: [-20, 0, 0], shoulder_L: [-60, 0, 10], elbow_L: [-20, 0, 0], spine: [20, 0, 0], head: [10, 0, 0] }, { t, y: -1.75 + k * 0.3, idle: 0 });
      K.lie(zoeA, V(LX + 3.4, -0.7, -0.85 + k * 1.0), PI * 0.5, { head: [0, 0, 20] }); K.expr(zoeA, { eyes: 'closed', brows: 'worried', mouth: 'flat' }); K.expr(mc, { eyes: 'squint', brows: 'worried', mouth: 'grit' }); cr.doSplash(LX + 3.4, 0.2 + k, (u * 3) % 1); } });
  // M035 "She's breathing." top-down: her on the bank, you kneeling, flashlights on you both
  const bank = (c, t, mcE) => { hike(c, t); const zh = V(LX + 4.4, 0.15, 2.5); K.lie(zoeA, zh, PI * 0.5, { head: [0, 0, 18] }); K.expr(zoeA, { eyes: 'closed', brows: 'neutral', mouth: 'flat' }); K.put(mc, W(LX + 5.6, 0, 1.7), 0.2, over(P.kneel, { shoulder_L: [-60, 0, 10], elbow_L: [-20, 0, 0], shoulder_R: [-60, 0, -10], elbow_R: [-20, 0, 0], head: [20, 0, 0], spine: [16, 0, 0] }), { t, y: kneelY(mc), idle: 0 }); K.expr(mc, mcE); };
  shot(T('M035'), { cam: K.cam([LX + 5.2, 6.6, 4.6], [LX + 5.4, 0.2, 2.4], 40, 8, [LX + 5.2, 6.2, 4.4], [LX + 5.4, 0.2, 2.4], 38, 10), ease: ease.out,
    setup() { K.stage('creek', 'night'); cr.rollLog(1); }, update(c, u, t) { bank(c, t, { eyes: 'wide', brows: 'worried', mouth: 'o' }); } });
  // M036 "She's not waking up." medium on you over her, kids gathering behind
  shot(T('M036'), { cam: K.cam([LX + 4.4, 2.3, 5.8], [LX + 5.3, 0.8, 2.1], 44, -3, [LX + 4.5, 2.25, 5.5], [LX + 5.3, 0.8, 2.1], 42, -4), ease: ease.out,
    setup() { K.stage('creek', 'night'); cr.rollLog(1); }, update(c, u, t) { bank(c, t, { eyes: 'open', brows: 'worried', mouth: 'frown' }); } });
  // M037 "The doctors say she's stable." ambulance at camp, red/blue light sweep, Dana on the phone
  const amb = (c, t, drive = 0) => { const A = Pr.ambulance; A.visible = true; A.position.set(6 - drive * 14, 0, 6); A.rotation.y = -PI / 2; A.userData.lights[0].material.opacity = 0.5 + 0.5 * Math.sin(t * 12); A.userData.lights[1].material.opacity = 0.5 - 0.5 * Math.sin(t * 12);
    K.put(dana, W(2.4, 0, 8.2), 0.9, P.phoneUp, { t }); K.hold(Pr.phone, dana, 'R', [0, 0.08, 0.06]); K.expr(dana, { eyes: 'open', brows: 'worried', mouth: 'flat' }); };
  shot(T('M037'), { cam: K.cam([-1.6, 2.4, 14.5], [4, 1.8, 6], 42, 2, [-1.2, 2.4, 13.8], [4, 1.8, 6], 40, 2), ease: ease.lin,
    setup(c) { K.stage('ext', 'night'); }, update(c, u, t) { amb(c, t); K.put(mc, W(-1.4, 0, 9.8), 1.1, { head: [10, 0, 0], shoulder_L: [-40, 0, -10], elbow_L: [-90, 0, 0], shoulder_R: [-40, 0, 10], elbow_R: [-90, 0, 0] }, { t }); K.expr(mc, { eyes: 'half', brows: 'worried', mouth: 'frown' }); c.look.flash = 0.04 * Math.max(0, Math.sin(t * 12)); } });
  // M038 "She'll wake up when she's ready." from behind you, the ambulance pulls away
  shot(T('M038'), { cam: K.cam([-2.2, 2.6, 13.2], [3, 2.0, 4], 40, -2, [-2.0, 2.6, 13.0], [1, 2.0, 4], 40, -2), ease: ease.lin,
    setup() { K.stage('ext', 'night'); }, update(c, u, t) { amb(c, t, sm(u)); K.put(mc, W(0.6, 0, 9.4), 2.6, { head: [6, 0, 0], shoulder_L: [-40, 0, -10], elbow_L: [-90, 0, 0], shoulder_R: [-40, 0, 10], elbow_R: [-90, 0, 0] }, { t }); } });

  // ---------------------------------------------------------------- 2 a.m., your bunk
  const CX = OX.cabin, BUNK = { x: CX - 5.25, z: -1.2, top: 1.36 };
  const mcBed = (c, t, sitUp = 0) => {
    if (sitUp < 0.01) { K.lie(mc, V(BUNK.x, BUNK.top + 0.32, -2.9), 0, { head: [0, -20, 0] }); return; }
    K.put(mc, V(BUNK.x - 0.1, 0, -2.2), 0, { hip_L: [-86, 0, 4], hip_R: [-86, 0, -4], knee_L: [4, 0, 0], knee_R: [4, 0, 0], spine: [-14 + 10 * sitUp, 0, 0], shoulder_L: [-20, 0, -10], shoulder_R: [-20, 0, 10], elbow_L: [-30, 0, 0], elbow_R: [-30, 0, 0] }, { t, y: BUNK.top - K.legLen(mc) - mc.p.pelvisH + 0.08, idle: 0.5 });
  };
  const zoeBunk = (c, t, extra = {}) => { K.sit(zoe, V(BUNK.x + 0.55, 0, 0.3), PI / 2 + 0.9, BUNK.top, extra, t); K.ghost(zoe, t, 1, 0); };
  // M039 "And at 2 a.m., she's sitting on the end of your bunk." high wide, clock tag
  shot(T('M039'), { cam: K.cam([CX - 1.0, 2.9, 3.6], [CX - 5.0, 1.6, -1.2], 46, -3, [CX - 1.4, 2.85, 3.2], [CX - 5.0, 1.6, -1.2], 44, -3), ease: ease.lin,
    setup() { K.stage('cabin'); }, update(c, u, t) { mcBed(c, t, 0); K.expr(mc, { eyes: 'half', brows: 'neutral', mouth: 'flat' }); zoeBunk(c, t); K.look(zoe, K.head(mc)); K.expr(zoe, { eyes: 'open', brows: 'worried', mouth: 'smile', look: { x: -0.6, y: 0 } }); K.screenTag(c, 'clock', -0.62, 0.62, '2:00 AM', '', T('M039') + 0.4, ''); } });
  // M040 "Okay. Don't scream." you jolt up, she shows both palms
  shot(T('M040'), { cam: K.cam([CX - 0.5, 2.5, -0.9], [CX - 5.0, 2.0, -0.95], 42, 2, [CX - 0.8, 2.5, -0.9], [CX - 5.0, 2.0, -0.95], 40, 2), ease: ease.out,
    setup() { K.stage('cabin'); }, update(c, u, t) { mcBed(c, t, sm(seg(u, 0, 0.15))); K.expr(mc, { eyes: 'wide', brows: 'high', mouth: 'Obig' }); zoeBunk(c, t, { shoulder_L: [-80, 0, 20], elbow_L: [-60, 0, 0], shoulder_R: [-80, 0, -20], elbow_R: [-60, 0, 0], head: [0, -10, 0] }); K.look(zoe, K.head(mc)); K.expr(zoe, { eyes: 'squint', brows: 'worried', mouth: 'wavy' }); } });
  // M041 "I think I'm a ghost." medium on her, she holds up a see-through hand
  shot(T('M041'), { camF: () => K.med(zoe, { yaw: 30, pitch: 4, dist: 3.0, fov: 40, up: -0.45 }), ease: ease.out,
    setup() { K.stage('cabin'); }, update(c, u, t) { mcBed(c, t, 1); zoeBunk(c, t, { shoulder_R: [-100, 0, -10], elbow_R: [-70, 0, 0], head: [8, 10, 0] }); K.expr(zoe, { eyes: 'half', brows: 'worried', mouth: 'smile', look: { x: 0.4, y: 0.3 } }); K.expr(mc, 'dumbfounded'); } });
  // M042 "And I think it's your fault..." she points at you; two-shot
  shot(T('M042'), { cam: K.cam([CX - 1.7, 2.7, -4.5], [CX - 4.8, 2.0, -0.6], 44, -2, [CX - 1.85, 2.7, -4.3], [CX - 4.8, 2.0, -0.6], 42, -2), ease: ease.lin,
    setup() { K.stage('cabin'); }, update(c, u, t) { mcBed(c, t, 1); zoeBunk(c, t, { shoulder_R: [-80, 0, -6], elbow_R: [-4, 0, 0], head: [0, 0, 0] }); K.look(zoe, K.head(mc)); K.look(mc, K.head(zoe)); K.expr(zoe, { eyes: 'half', brows: 'angry', mouth: 'flat' }); K.expr(mc, u > 0.6 ? 'dumbfounded' : 'shocked'); } });
  // 2D game-rule explainers
  { const R2 = makeRules2D(H); for (const id of ['M013', 'M014', 'M015', 'M016', 'M020', 'M021', 'M022', 'M023', 'M024']) flat2D(K, shot, H, R2, id); }
}
