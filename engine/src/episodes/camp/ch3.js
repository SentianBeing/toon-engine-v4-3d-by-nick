// CHAPTER 3 (M087-M120): game one, the scavenger hunt (team, "Recycling Bin", horn, the map, Zoe scouting through
// walls + the boathouse boot, the one-line route, 38 minutes), Mason's 11 clues, "he used a map", dinner, ego,
// Zoe scouting the counselors' cabin, Dana took the cards, 3 a.m. on the windowsill: "Everybody else was filming."
import * as THREE from 'three';
import { P, V, PI, OX, sm } from './kit.js';
import { flat2D } from './kit.js';
import { makeRules2D } from './rules2d.js';
import { ease, seg, clamp01, over } from '../../director.js';
import { box, at } from '../../env/sets.js';

export default function (K, ctx, shot, H) {
  const { C, Pr, sets, O } = K, { T, at: atL, word } = H;
  const { mc, zoe, theo, mason, tyler, kayla, cheer1, cheer2, brooke, bandKid, grassGuy, director, dana } = C;
  const W = (x, y, z) => V(x, y, z), CX = OX.cabin, Wc = (x, y, z) => V(CX + x, y, z), DX = OX.dining, Wd = (x, y, z) => V(DX + x, y, z), SX = OX.shed, Ws = (x, y, z) => V(SX + x, y, z);
  const sitY = ch => -(K.legLen(ch)) + 0.16;   // sitting on the ground
  // windowsill ledge under the cabin's painted window (built once)
  const sill = box(2.8, 0.18, 0.7, '#3a2a20'); sill.position.set(2.08, 2.8, -5.15); sets.cabin.root.add(sill);
  const gameCard = (c, u, a, b) => { O.game.querySelector('.a').textContent = a; O.game.querySelector('.b').textContent = b; const k = sm(seg(u, 0.02, 0.2)); O.game.style.opacity = k; O.game.style.transform = `translate(-50%,-50%) scale(${0.9 + 0.1 * k})`; };

  // ---- the team line-up on the lawn (in front of the stage), Mason's crew across from you
  const TEAM = { mc: W(1.0, 0, -3.2), theo: W(-0.2, 0, -3.0), band: W(2.2, 0, -3.1), grass: W(3.3, 0, -2.9) };
  const team = (c, t, sneeze = 0) => {
    K.put(mc, TEAM.mc, PI * 0.95, P.stand, { t }); K.put(theo, TEAM.theo, PI * 0.9, P.stand, { t }); K.put(bandKid, TEAM.band, PI, P.stand, { t });
    K.put(grassGuy, TEAM.grass, PI * 1.05, sneeze > 0 ? { head: [30 * sneeze, 0, 0], spine: [14 * sneeze, 0, 0], shoulder_R: [-90, 0, 10], elbow_R: [-110, 0, 0] } : P.stand, { t });
    K.expr(grassGuy, sneeze > 0.5 ? { eyes: 'squint', brows: 'worried', mouth: 'O' } : { eyes: 'half', brows: 'worried', mouth: 'wavy' });
  };
  const crew = (c, t, mPose = P.crossArms) => { K.put(mason, W(-2.0, 0, -6.4), 0.3, mPose, { t }); K.put(tyler, W(-3.1, 0, -6.9), 0.5, P.crossArms, { t }); K.put(kayla, W(-0.9, 0, -6.8), 0.1, P.handsHips, { t }); K.expr(tyler, 'smirk'); K.expr(kayla, 'smirk'); };
  const dirOn = (c, t, pose = P.stand) => { K.put(director, W(0.9, 0.9, -11.0), 0, pose, { t }); K.expr(director, { eyes: 'open', brows: 'raised', mouth: 'smile' }); };

  // M087-M088 "Game one. The scavenger hunt." wide over the lawn, game card
  shot(T('M087'), { cam: K.cam([6, 7, 7], [0, 1.5, -6], 42, -3, [5, 6, 5.5], [0, 1.6, -6], 40, -2), ease: ease.lin,
    setup() { K.stage('ext', 'day'); }, update(c, u, t) { K.crowd('assembly'); team(c, t); crew(c, t); dirOn(c, t, { shoulder_R: [-120, 0, -20], elbow_R: [-30, 0, 0] }); gameCard(c, u, 'GAME ONE', 'THE SCAVENGER HUNT'); } });
  // M089 "Twenty clues hidden all over camp." paper map insert (2D), clue dots pop in
  shot(T('M089'), { cam: K.cam([0.6, 3.3, -0.6], [1.0, 2.2, -3.2], 40, 0), ease: ease.lin,
    setup() { K.stage('ext', 'day'); }, update(c, u, t) { team(c, t); O.mapDraw(0, 0); O.map.style.opacity = sm(seg(u, 0, 0.12)); O.map.style.transform = `scale(${0.94 + 0.06 * sm(seg(u, 0, 0.2))})`; K.screenTag(c, 'n20', 0.0, 0.78, '20 CLUES', '', T('M089') + 0.2, 'warn'); } });
  // M090 "Your team: you, Theo, a band kid, and a guy who's allergic to grass." slow truck along the line-up, name tags
  shot(T('M090'), { cam: K.cam([-1.2, 2.7, -7.4], [0.2, 2.3, -3.0], 42, 2, [4.0, 2.7, -7.6], [2.8, 2.3, -3.0], 42, 2), ease: ease.inOutSine,
    setup() { K.stage('ext', 'day'); }, update(c, u, t) { const sn = t > word('M090', 'allergic') + 0.3 ? Math.max(0, Math.sin((t - word('M090', 'allergic') - 0.3) * 5)) : 0; team(c, t, sn);
      K.expr(mc, { eyes: 'half', brows: 'neutral', mouth: 'smile' }); K.expr(theo, { eyes: 'open', brows: 'raised', mouth: 'D' }); K.expr(bandKid, 'smile');
      K.tag(c, 't1', mc, 'YOU', '', word('M090', 'you'), '', 0.35); K.tag(c, 't2', theo, 'THEO', '', word('M090', 'theo'), '', 0.35); K.tag(c, 't3', bandKid, 'BAND KID', '🎺', word('M090', 'band'), '', 0.35); K.tag(c, 't4', grassGuy, 'ALLERGIC TO GRASS', '🤧', word('M090', 'allergic'), 'warn', 0.35); } });
  // M091 '"The Recycling Bin," Mason calls you' Mason points + laughs, crew laughs
  shot(T('M091'), { cam: K.cam([-1.3, 2.5, -3.9], [-2.0, 2.7, -6.4], 40, 4, [-1.35, 2.5, -4.1], [-2.0, 2.7, -6.4], 38, 4), ease: ease.out,
    setup() { K.stage('ext', 'day'); }, update(c, u, t) { team(c, t); crew(c, t, over(P.pointR, { head: [-6, 0, 0] })); K.look(mason, K.head(mc)); K.expr(mason, { eyes: 'smug', brows: 'cocky', mouth: 'smugOpen' }); K.put(tyler, W(-0.9, 0, -7.7), 0.2, P.laughBend, { t }); K.expr(tyler, 'laughXD'); kayla.root.visible = false; } });
  shot(atL('M091', 0.55), { camF: () => K.med(mc, { yaw: -20, pitch: 2, dist: 3.6, fov: 40, up: -0.45 }), ease: ease.out,
    setup() { K.stage('ext', 'day'); }, update(c, u, t) { team(c, t); crew(c, t, P.pointR); K.expr(mc, 'unimpressed'); K.tag(c, 'rb', mc, '"THE RECYCLING BIN"', '♻', atL('M091', 0.58), 'warn', 0.4, -4); } });
  // M092 "The horn goes off." director, air horn
  shot(T('M092'), { camF: () => K.med(director, { yaw: 15, pitch: -10, dist: 3.8, fov: 40, up: -0.45 }), ease: ease.out, shake: (u) => u < 0.5 ? 0.012 : 0.004,
    setup() { K.stage('ext', 'day'); }, update(c, u, t) { K.crowd('assembly'); dirOn(c, t, { shoulder_R: [-150, 0, -10], elbow_R: [-20, 0, 0], head: [-8, 0, 0] }); K.holdW(Pr.bottle, director, 'R', [0, 0.1, 0], [0, 0, 0]); K.expr(director, { eyes: 'squint', brows: 'raised', mouth: 'D' }); K.worldTag(c, 'honk', K.head(director, 1.0), 'HOOOONK 📯', '', T('M092'), 'warn', 6); } });
  // M093 "Every team sprints off screaming." everyone running past, you stay put
  shot(T('M093'), { cam: K.cam([6.5, 3.6, 5.2], [0.4, 1.8, -3.0], 44, -4, [6.2, 3.6, 4.8], [0.4, 1.8, -3.0], 42, -5), ease: ease.lin,
    setup() { K.stage('ext', 'day'); }, update(c, u, t) { const t0 = T('M093') - 0.3;
      const runs = [[mason, W(-2, 0, -6.4), W(-14, 0, 6)], [tyler, W(-3.1, 0, -6.9), W(-12, 0, 10)], [kayla, W(-0.9, 0, -6.8), W(10, 0, 9)], [cheer1, W(2.5, 0, -6.5), W(14, 0, 2)], [cheer2, W(3.5, 0, -6.0), W(12, 0, 8)], [brooke, W(1.5, 0, -5.8), W(-10, 0, 12)], [theo, TEAM.theo, W(-6, 0, 9)], [bandKid, TEAM.band, W(8, 0, 10)]];
      runs.forEach(([ch, a, b], i) => { K.walk(ch, a, b, t0 + i * 0.08, t0 + 3.4, t, { run: true, hz: 11, extra: { head: [-8, 0, 0] } }); K.expr(ch, i < 6 ? { eyes: 'squint', brows: 'raised', mouth: 'Obig' } : { eyes: 'wide', brows: 'raised', mouth: 'O' }); });
      K.put(mc, TEAM.mc, PI * 0.95, P.stand, { t }); K.expr(mc, { eyes: 'flat', brows: 'flat', mouth: 'flat' }); team(c, t); theo.root.visible = true; } });
  // M094 "You sit under a tree and open the camp map." you, sitting against the pine, map open
  const underTree = (c, t, mapK = 1) => { K.put(mc, W(11.0, 0, 8.9), PI * 0.08, over(P.sitGround, { ...P.mapHold, head: [24, 0, 0] }), { t, y: sitY(mc), idle: 0.4 }); const h = K.hand(mc, 'L').add(K.hand(mc, 'R')).multiplyScalar(0.5); Pr.mapProp.visible = mapK > 0; Pr.mapProp.position.copy(h).add(V(0, 0.12, 0.12)); Pr.mapProp.rotation.set(-1.0, PI * 0.08, 0); };
  shot(T('M094'), { cam: K.cam([9.3, 1.9, 11.7], [11.0, 1.1, 8.9], 40, 3, [9.5, 1.9, 11.4], [11.0, 1.1, 8.9], 38, 3), ease: ease.out,
    setup() { K.stage('ext', 'day'); }, update(c, u, t) { K.crowd('field'); underTree(c, t); K.expr(mc, { eyes: 'half', brows: 'neutral', mouth: 'smugSmile', look: { x: 0, y: -1 } }); } });
  // M095 "Zoe floats off through walls and comes back with locations." she glides through the mess cabin's wall
  shot(T('M095'), { cam: K.cam([-12.6, 2.9, 6.0], [-18.6, 2.4, -0.8], 42, 2, [-12.9, 2.9, 5.6], [-18.6, 2.6, -0.8], 40, 2), ease: ease.lin,
    setup() { K.stage('ext', 'day'); }, update(c, u, t) { const t0 = T('M095'); K.walk(zoe, W(-11.8, 0, 6.6), W(-19.6, 0, -1.4), t0, t0 + 3.6, t, { hz: 4, extra: P.float }); zoe.rootY = 0.3 + Math.sin(t * 2) * 0.08; zoe.J.root.position.y = zoe.rootY; K.ghost(zoe, t, 1); K.expr(zoe, { eyes: 'happy', brows: 'raised', mouth: 'D' }); } });
  // M096 "Clue nine's in the boathouse. Inside a boot. A gross boot." her head + shoulders poking out of the boathouse wall
  shot(T('M096'), { cam: K.cam([18.6, 2.7, -5.4], [16.6, 2.5, -8.3], 40, -3, [18.4, 2.7, -5.7], [16.6, 2.5, -8.3], 38, -3), ease: ease.out,
    setup() { K.stage('ext', 'day'); }, update(c, u, t) { K.put(zoe, W(16.6, 0, -8.5), 0, u > 0.55 ? { shoulder_R: [-120, 0, -20], elbow_R: [-120, 0, 0], head: [6, 0, 10] } : { shoulder_R: [-80, 0, -10], elbow_R: [-90, 0, 0], head: [0, 0, 0] }, { t, y: 0.15 }); K.ghost(zoe, t, 1, 0);
      K.expr(zoe, u > 0.55 ? { eyes: 'squint', brows: 'worried', mouth: 'grit' } : { eyes: 'open', brows: 'raised', mouth: 'D' }); K.worldTag(c, 'c9', W(16.6, 4.6, -8.3), 'CLUE #9 🥾', 'a gross boot', T('M096') + 0.4, '', 4); } });
  // M097 "You don't run." you, calm
  shot(T('M097'), { camF: () => K.med(mc, { yaw: 10, pitch: 10, dist: 3.4, fov: 40, up: -0.2 }), ease: ease.out,
    setup() { K.stage('ext', 'day'); }, update(c, u, t) { underTree(c, t); K.expr(mc, { eyes: 'half', brows: 'flat', mouth: 'flat', look: { x: 0, y: -1 } }); } });
  // M098 "You draw one line on the map that hits all twenty clues in the shortest possible loop." 2D map, route draws itself
  shot(T('M098'), { cam: K.cam([11.6, 2.3, 10.4], [11.0, 1.2, 9.0], 36, 0), ease: ease.lin,
    setup() { K.stage('ext', 'day'); }, update(c, u, t) { underTree(c, t); O.mapDraw(sm(seg(u, 0.1, 0.92)), 0); O.map.style.opacity = sm(seg(u, 0, 0.08)); } });
  // M099 "Then you walk it." you stroll the dotted route, hands in pockets, past the lake
  shot(T('M099'), { cam: K.cam([4, 2.4, 6.5], [6, 2.0, 1.5], 40, 2, [5, 2.4, 6.5], [7, 2.0, 1.5], 40, 2), ease: ease.lin,
    setup() { K.stage('ext', 'day'); }, update(c, u, t) { K.walk(mc, W(3.5, 0, 2.6), W(9, 0, 2.2), T('M099') - 0.2, T('M100') + 0.4, t, { hz: 5.5, extra: { shoulder_L: [8, 0, 14], elbow_L: [-25, 0, 0], shoulder_R: [8, 0, -14], elbow_R: [-25, 0, 0] } }); K.hold(Pr.mapProp, mc, 'R', [0, -0.15, 0.08], [0.3, 0, 0]); K.expr(mc, { eyes: 'half', brows: 'raised', mouth: 'smugSmile' }); } });
  // M100-M101 "You finish in 38 minutes. The camp record is three hours." you hand the clues to Dana, stopwatch tags
  shot(T('M100'), { cam: K.cam([2.6, 2.2, -1.6], [0.6, 2.2, -5.4], 40, -3, [2.4, 2.2, -1.9], [0.6, 2.2, -5.4], 38, -3), ease: ease.out,
    setup() { K.stage('ext', 'day'); }, update(c, u, t) { K.put(mc, W(1.2, 0, -5.0), -2.4, { shoulder_R: [-70, 0, -6], elbow_R: [-20, 0, 0] }, { t }); K.put(dana, W(-0.4, 0, -6.2), 0.9, P.holdCard, { t }); K.hold(Pr.card, mc, 'R', [0, -0.1, 0.1]);
      K.expr(dana, t > T('M101') ? { eyes: 'wide', brows: 'high', mouth: 'O' } : { eyes: 'open', brows: 'raised', mouth: 'o' }); K.expr(mc, { eyes: 'half', brows: 'neutral', mouth: 'smugSmile' });
      K.screenTag(c, 'time', -0.42, 0.6, '⏱ 38 MIN', '', word('M100', 'thirty'), 'warn', -4); } });
  // M102 "Mason's team comes back an hour later with eleven clues." them trudging in, wrecked
  shot(T('M102'), { cam: K.cam([-1.0, 2.9, 8.2], [-7.0, 2.2, 3.0], 44, 3, [-1.3, 2.9, 7.8], [-6.4, 2.2, 2.2], 42, 3), ease: ease.lin,
    setup() { K.stage('ext', 'day'); }, update(c, u, t) { const t0 = T('M102') - 0.4, t1 = T('M103') + 0.6;
      [[mason, -0.0], [tyler, -0.9], [kayla, 0.9]].forEach(([ch, dx]) => { K.walk(ch, W(-11 + dx, 0, 6.5), W(-5.5 + dx, 0, -1.0), t0, t1, t, { hz: 4, extra: P.slump, bob: 0.02 }); K.expr(ch, { eyes: 'lidded', brows: 'worried', mouth: 'frown', sweat: true }); });
      K.tag(c, 'n11', mason, '11 / 20', 'an hour later', T('M102') + 0.6, 'warn', 0.4); } });
  // M103 '"He cheated," Mason says.' close on Mason, pointing
  shot(T('M103'), { camF: () => K.med(mason, { yaw: -15, pitch: 0, dist: 3.6, fov: 40, up: -0.45, roll: -4 }), ease: ease.out,
    setup() { K.stage('ext', 'day'); }, update(c, u, t) { K.put(mason, W(-5.5, 0, -1.0), 0.9, P.pointR, { t }); K.expr(mason, { eyes: 'angryEye', brows: 'angry', mouth: 'grit', sweat: true }); K.put(tyler, W(-6.4, 0, -1.4), 0.9, P.slump, { t }); K.put(kayla, W(-4.8, 0, -1.8), 0.9, P.slump, { t }); } });
  // M104 "A girl from the cheer team rolls her eyes. 'He used a map, Mason.'"
  shot(T('M104'), { cam: K.cam([-6.2, 2.8, 2.2], [-3.4, 2.6, -0.2], 40, 2, [-6.0, 2.8, 2.0], [-3.4, 2.6, -0.2], 38, 2), ease: ease.out,
    setup() { K.stage('ext', 'day'); }, update(c, u, t) { K.put(cheer1, W(-3.4, 0, -0.2), -1.2, P.crossArms, { t }); K.put(mason, W(-5.5, 0, -1.0), 0.9, P.stand, { t }); K.expr(cheer1, u < 0.45 ? { eyes: 'lidded', brows: 'flat', mouth: 'flat', look: { x: 0, y: 1 } } : { eyes: 'half', brows: 'skeptical', mouth: 'smugOpen' });
      K.put(cheer2, W(-2.4, 0, 0.3), -2.4, P.stand, { t }); K.expr(cheer2, 'smirk'); } });
  // M105-M106 "That's the first time you hear people say it. 'That's the guy who jumped in the creek.'" kids whisper, pointing at you
  shot(T('M105'), { cam: K.cam([4.0, 2.4, 3.8], [1.4, 2.1, -1.2], 42, 2, [3.7, 2.4, 3.4], [1.4, 2.1, -1.2], 40, 2), ease: ease.lin,
    setup() { K.stage('ext', 'day'); }, update(c, u, t) { K.crowd('field'); K.put(mc, W(1.2, 0, -2.0), 0.6, P.stand, { t }); K.expr(mc, { eyes: 'open', brows: 'raised', mouth: 'flat' });
      K.put(bandKid, W(3.2, 0, -0.6), -2.0, P.handMouth, { t }); K.put(cheer2, W(3.9, 0, -1.4), -1.8, P.pointR, { t }); K.put(grassGuy, W(-0.4, 0, -0.2), 2.4, P.stand, { t }); [bandKid, cheer2, grassGuy].forEach(ch => K.expr(ch, { eyes: 'wide', brows: 'raised', mouth: 'o' }));
      if (t > T('M106')) K.tag(c, 'creek', mc, '"the guy who jumped in the creek"', '', T('M106'), '', 0.4); } });
  // M107 "At dinner, three people you've never talked to say hi." mess hall, three hellos
  const dinner = (c, t) => { K.crowd('dining'); K.crowds.dining.setHidden(['1,-1,3', '1,-1,4', '1,1,3', '1,1,4']); K.sit(mc, sets.dining.seat(1, -1, 0.0), PI / 2, 0.95, { shoulder_R: [-40, 0, 0], elbow_R: [-70, 0, 0] }, t); K.sit(theo, sets.dining.seat(1, -1, 1.3), PI / 2, 0.95, {}, t); K.expr(theo, 'smile'); };
  shot(T('M107'), { cam: K.cam(Wd(-0.2, 4.3, 5.2), Wd(-1.6, 2.0, 0.4), 44, 2, Wd(-0.3, 4.2, 4.9), Wd(-1.6, 2.0, 0.4), 42, 2), ease: ease.lin,
    setup() { K.stage('dining'); }, update(c, u, t) { dinner(c, t); const t0 = T('M107'); K.walk(bandKid, Wd(-3.5, 0, -2.2), Wd(-2.6, 0, 0.6), t0 - 0.4, t0 + 0.9, t, { extra: P.wave }); K.walk(cheer2, Wd(-3.8, 0, 3.6), Wd(-2.6, 0, 1.8), t0 - 0.2, t0 + 1.4, t, { extra: P.wave }); K.walk(grassGuy, Wd(1.2, 0, -3.5), Wd(0.4, 0, -1.6), t0 + 0.2, t0 + 1.8, t, { extra: P.wave });
      [bandKid, cheer2, grassGuy].forEach(ch => K.expr(ch, 'smile')); K.expr(mc, t > t0 + 1.5 ? { eyes: 'shrink', brows: 'high', mouth: 'smile' } : { eyes: 'open', brows: 'raised', mouth: 'flat' });
      K.tag(c, 'h1', bandKid, '"hi!"', '', t0 + 0.5, '', 0.3); K.tag(c, 'h2', cheer2, '"hey!"', '', t0 + 1.1, '', 0.3); K.tag(c, 'h3', grassGuy, '"sup"', '', t0 + 1.7, '', 0.3); } });
  // M108 "Zoe grins. 'Don't let it go to your head, Pumpkin.'" she's sitting on the table, grinning
  shot(T('M108'), { camF: () => K.med(zoe, { yaw: -30, pitch: 0, dist: 3.4, fov: 40, up: -0.4 }), ease: ease.out,
    setup() { K.stage('dining'); }, update(c, u, t) { dinner(c, t); K.sit(zoe, Wd(0.3, 0, 0.3), -PI / 2, 1.55, { head: [6, 0, 8] }, t); K.ghost(zoe, t, 1, 0); K.expr(zoe, { eyes: 'half', brows: 'cocky', mouth: 'smugOpen' }); } });
  // M109 "It goes straight to your head." you, proud pose, sparkles, ego meter
  shot(T('M109'), { cam: K.cam(Wd(1.6, 2.7, 0.0), Wd(-1.55, 2.5, 0.5), 40, 4, Wd(1.4, 2.7, 0.1), Wd(-1.55, 2.5, 0.5), 38, 4), ease: ease.out,
    setup() { K.stage('dining'); }, update(c, u, t) { dinner(c, t); K.sit(mc, sets.dining.seat(1, -1, 0.0), PI / 2, 0.95, { ...P.proud, shoulder_R: [-20, 0, 20], elbow_R: [-20, 0, -80], shoulder_L: [-20, 0, -20], elbow_L: [-20, 0, 80] }, t); K.expr(mc, { eyes: 'sparkle', brows: 'cocky', mouth: 'smugGrin' }); K.tag(c, 'ego', mc, 'EGO +1000', '', T('M109') + 0.4, 'warn', 0.4, 5); } });

  // M110 "That night, Zoe scouts the counselors' cabin." she phases through the wall into the dark office (shed set)
  shot(T('M110'), { cam: K.cam(Ws(3.4, 2.6, 2.4), Ws(-0.4, 2.0, -0.8), 44, 3, Ws(3.1, 2.6, 2.1), Ws(-0.4, 2.0, -0.8), 42, 3), ease: ease.lin,
    setup() { K.stage('shed'); sets.shed.lamp(0); sets.shed.piles.forEach(p => p.visible = false); }, update(c, u, t) { c.look.exposure = 0.62; c.look.sat = 0.8; const t0 = T('M110'); K.walk(zoe, Ws(-5.6, 0, 0.8), Ws(-1.4, 0, 0.6), t0, t0 + 2.6, t, { hz: 4 }); K.ghost(zoe, t, 1); K.expr(zoe, { eyes: 'half', brows: 'raised', mouth: 'smugSmile' });
      Pr.box.visible = true; Pr.box.position.copy(Ws(0, 1.58, -0.6)); Pr.box.rotation.y = 0.3; } });
  // M111 "The Confession Box is empty." she peers into the open box: nothing
  shot(T('M111'), { cam: K.cam(Ws(0.9, 3.0, 0.9), Ws(0, 2.0, -0.6), 40, -2, Ws(0.8, 3.0, 0.75), Ws(0, 2.0, -0.6), 38, -2), ease: ease.out,
    setup() { K.stage('shed'); sets.shed.lamp(0); sets.shed.piles.forEach(p => p.visible = false); }, update(c, u, t) { c.look.exposure = 0.62; c.look.sat = 0.8; K.put(zoe, Ws(-0.9, 0, -0.2), 2.4, { spine: [30, 0, 0], chest: [10, 0, 0], head: [20, 0, 0], shoulder_L: [-40, 0, 10], elbow_L: [-30, 0, 0] }, { t }); K.ghost(zoe, t, 1);
      K.expr(zoe, { eyes: 'shrink', brows: 'high', mouth: 'o' }); Pr.box.visible = true; Pr.box.position.copy(Ws(0, 1.58, -0.6)); Pr.box.rotation.y = 0.3; K.worldTag(c, 'empty', Ws(0, 2.9, -0.6), 'EMPTY', '', T('M111') + 0.4, 'warn', 3); } });
  // M112 "Counselor Dana took the cards to read them early." Dana walking across camp at night, flashlight + stack of cards
  shot(T('M112'), { cam: K.cam([4.6, 2.4, 10.6], [0, 2.3, 7.2], 42, 2, [4.4, 2.4, 10.2], [1, 2.3, 7.0], 40, 2), ease: ease.lin,
    setup() { K.stage('ext', 'night'); }, update(c, u, t) { K.walk(dana, W(-5, 0, 7.8), W(3, 0, 6.6), T('M112') - 0.3, T('M113'), t, { hz: 5, extra: { shoulder_L: [-55, 0, -10], elbow_L: [-80, 0, 0], shoulder_R: [-40, 0, -10], elbow_R: [-30, 0, 0] } }); K.holdW(Pr.flash[0], dana, 'R', [0, 0.02, 0.05], [0, dana.root.rotation.y, -1.2]); K.hold(Pr.card, dana, 'L', [0.05, -0.08, 0.1]); Pr.card.scale.set(1, 6, 1);
      K.expr(dana, { eyes: 'half', brows: 'raised', mouth: 'smugSmile' }); K.tag(c, 'dana', dana, 'COUNSELOR DANA', 'took the cards', T('M112') + 0.3, '', 0.4); },
  });
  // M113-M114 "At 3 a.m., she's sitting on your windowsill. The moon goes right through her."
  const sillZoe = (c, t, extra = {}) => { K.sit(zoe, Wc(2.0, 0, -4.95), 0, 2.98, { head: [8, 0, 0], ...extra }, t); K.ghost(zoe, t, 1, 0); };
  const bed = (c, t, sit = false) => { if (!sit) { K.lie(mc, Wc(-5.25, 1.68, -2.9), 0, { head: [0, 40, 0] }); return; } K.put(mc, Wc(-5.35, 0, -2.2), 0.6, { hip_L: [-86, 0, 4], hip_R: [-86, 0, -4], knee_L: [4, 0, 0], knee_R: [4, 0, 0], spine: [-4, 0, 0], shoulder_L: [-20, 0, -10], shoulder_R: [-20, 0, 10], elbow_L: [-30, 0, 0], elbow_R: [-30, 0, 0], head: [0, 20, 0] }, { t, y: 1.36 - K.legLen(mc) - mc.p.pelvisH + 0.08, idle: 0.5 }); };
  shot(T('M113'), { cam: K.cam(Wc(1.6, 3.0, 2.6), Wc(2.0, 3.6, -4.8), 42, -2, Wc(1.7, 3.1, 2.0), Wc(2.0, 3.7, -4.8), 40, -2), ease: ease.out,
    setup(c) { K.stage('cabin'); }, update(c, u, t) { c.look.vig = 0.5; sillZoe(c, t); K.expr(zoe, { eyes: 'half', brows: 'neutral', mouth: 'flat', look: { x: 0, y: -0.3 } }); bed(c, t); K.screenTag(c, 'clock', -0.62, 0.62, '3:00 AM', '', T('M113') + 0.3, ''); } });
  // M115 '"Why'd you jump in the creek?" she asks. "Everyone else froze."' (from your bed, across the room)
  shot(T('M115'), { cam: K.cam(Wc(-3.6, 2.6, -1.8), Wc(2.0, 3.5, -4.8), 40, 2, Wc(-3.3, 2.6, -1.9), Wc(2.0, 3.5, -4.8), 38, 2), ease: ease.out,
    setup(c) { K.stage('cabin'); }, update(c, u, t) { c.look.vig = 0.5; sillZoe(c, t, { head: [8, -30, 0] }); K.expr(zoe, { eyes: 'open', brows: 'worried', mouth: 'smile', look: { x: -0.6, y: -0.3 } }); bed(c, t, true); } });
  // M116 '"Everybody else was filming."' you, sitting up in the dark, quiet
  shot(T('M116'), { camF: () => K.med(mc, { yaw: 30, pitch: 4, dist: 3.4, fov: 40, up: -0.35 }), ease: ease.out,
    setup(c) { K.stage('cabin'); }, update(c, u, t) { c.look.vig = 0.55; bed(c, t, true); K.expr(mc, { eyes: 'half', brows: 'neutral', mouth: 'flat' }); sillZoe(c, t); } });
  // M117-M118 "She's quiet for a second. 'Do you remember ninth grade? The bus stop, when it was...'"
  shot(T('M117'), { camF: () => K.med(zoe, { yaw: 15, pitch: -6, dist: 3.6, fov: 40, up: -0.35 }), ease: ease.out,
    setup(c) { K.stage('cabin'); }, update(c, u, t) { c.look.vig = 0.55; sillZoe(c, t, { head: [16, -20, 0], shoulder_L: [-30, 0, -6], elbow_L: [-60, 0, 0], shoulder_R: [-30, 0, 6], elbow_R: [-60, 0, 0] }); K.expr(zoe, t > T('M118') ? { eyes: 'open', brows: 'worried', mouth: 'smile', blush: 0.6, look: { x: -0.5, y: 0 } } : { eyes: 'half', brows: 'worried', mouth: 'flat', look: { x: 0, y: -1 } }); bed(c, t, true); } });
  // M119 '"When it was what?"' you lean forward
  shot(T('M119'), { camF: () => K.med(mc, { yaw: 15, pitch: 2, dist: 3.2, fov: 40, up: -0.35 }), ease: ease.out,
    setup(c) { K.stage('cabin'); }, update(c, u, t) { c.look.vig = 0.55; bed(c, t, true); K.expr(mc, { eyes: 'open', brows: 'raised', mouth: 'o' }); sillZoe(c, t); } });
  // M120 'She looks away. "Nothing. Go to sleep, Pumpkin."' wide, she turns to the moon
  shot(T('M120'), { cam: K.cam(Wc(4.2, 3.6, 3.2), Wc(-0.8, 2.6, -3.2), 44, 0, Wc(4.0, 3.8, 3.0), Wc(-0.8, 2.6, -3.2), 44, 0), ease: ease.lin,
    setup(c) { K.stage('cabin'); }, update(c, u, t) { c.look.vig = 0.55; sillZoe(c, t, { head: [4, 50 * sm(seg(u, 0, 0.3)), 0] }); K.expr(zoe, { eyes: 'half', brows: 'worried', mouth: 'smile', blush: 0.5 }); bed(c, t, u < 0.6); K.expr(mc, { eyes: 'half', brows: 'worried', mouth: 'flat' }); } });
  // 2D game-rule explainers
  { const R2 = makeRules2D(H); for (const id of ['M089']) flat2D(K, shot, H, R2, id); }
}
