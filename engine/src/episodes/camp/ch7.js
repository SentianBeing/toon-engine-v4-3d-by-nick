// CHAPTER 7 (M254-M304): Friday night at the bonfire. The crown goes to Zoe Carter (an empty chair), the Confession
// Box (frog, recipe, toilet paper), the nine-fold card read out loud (+ the ninth-grade bus stop flashback in the rain),
// the whole camp turns to the orange hoodie, every light blows out, the fire shoots up, she's gone, and the texts.
import * as THREE from 'three';
import { P, V, PI, OX, sm } from './kit.js';
import { ease, seg, clamp01, over } from '../../director.js';
import { box, cyl, at, glowSprite } from '../../env/sets.js';

export default function (K, ctx, shot, H) {
  const { C, Pr, sets, O } = K, { T, at: atL, word } = H;
  const { mc, zoe, zoeC, theo, mason, brooke, cheer1, cheer2, bandKid, dana, director } = C;
  const W = (x, y, z) => V(x, y, z), ext = sets.ext, BF = ext.bonfire, ST = 0.9, BX = OX.bus;
  // ---- stage blocking
  const S_DIR = W(0.0, ST, -11.35), S_BOX = W(0.95, ST, -10.75), S_MC = W(-1.15, ST, -10.65), S_ZOE = W(-2.75, ST, -10.35), S_CHAIR = W(2.15, ST, -11.2);
  const FR = { brooke: W(0.6, 0, -3.4), cheer1: W(-0.7, 0, -3.3), cheer2: W(1.8, 0, -3.5), theo: W(-2.0, 0, -3.6), mason: W(3.1, 0, -3.8), bandKid: W(-3.2, 0, -3.9), dana: W(-4.3, 0, -4.6) };
  const faceStage = p => Math.atan2(0 - p.x, -11 - p.z);
  const frontRow = (c, t, { flick = 1, pose = null, exprs = {} } = {}) => {
    const people = { brooke, cheer1, cheer2, theo, mason, bandKid, dana };
    for (const k in people) { const ch = people[k], p = FR[k]; K.put(ch, p, faceStage(p), pose?.[k] || (['brooke', 'cheer1', 'theo', 'bandKid'].includes(k) ? { shoulder_R: [-60, 0, -10], elbow_R: [-20, 0, 0] } : P.stand), { t }); K.expr(ch, exprs[k] || 'smile'); }
    [brooke, cheer1, theo, bandKid].forEach((ch, i) => { const f = Pr.flash[i]; K.holdW(f, ch, 'R', [0, 0.02, 0.05], [0.5, ch.root.rotation.y, 0]); f.userData.beam.material.opacity = 0.45 * flick; f.userData.lens.material.opacity = flick; });
  };
  const stageOn = (c, t, { mcPose = P.stand, zoeK = 1, zoePose = P.stand, dirPose = P.stand, crownIn = 'mc', chair = true } = {}) => {
    K.crowd('bonfire'); K.put(director, S_DIR, 0, dirPose, { t }); Pr.box.visible = true; Pr.box.position.copy(S_BOX); Pr.box.rotation.y = -0.3;
    K.put(mc, S_MC, 0.1, mcPose, { t }); if (zoeK > 0.01) { K.put(zoe, S_ZOE, 0.9, zoePose, { t }); K.ghost(zoe, t, zoeK, ST); }
    if (chair) { Pr.chair.visible = true; Pr.chair.position.copy(S_CHAIR); Pr.chair.rotation.y = -0.3; }
    if (crownIn === 'chair') { Pr.crown.visible = true; Pr.crown.position.copy(S_CHAIR).add(V(0, 1.12, 0.05)); Pr.crown.rotation.set(0, 0, 0); }
  };
  const night = () => K.stage('ext', 'night');
  // stage pieces that change: lanterns + fire size + cabin windows
  const lights = (k) => { ext.stage.traverse(o => { if (o.userData.night) o.material.opacity = k; }); ext.cabins.forEach(cb => cb.userData.win.material.color.set(k > 0.5 ? '#ffd98a' : '#22283a')); };
  const fireScale = (k) => { ext.fire.scale.set(1 + k * 1.2, 1 + k * 3.2, 1 + k * 1.2); };
  const dirRead = (c, t, card = true) => { K.put(director, S_DIR, 0, { ...P.holdCard2, head: [14, 0, 0] }, { t }); if (card) { K.hold(Pr.card2, director, 'R', [0.12, -0.1, 0.1], [1.2, 0, 0]); Pr.card2.scale.set(1.8, 0.5, 1.8); } K.expr(director, { eyes: 'half', brows: 'raised', mouth: 'flat' }); };
  const cleanup = () => { lights(1); fireScale(0); };

  // M254-M255 "Friday night. The bonfire." high crane over the whole camp at the fire
  shot(T('M254'), { cam: K.cam([10, 14, 16], [0, 1.5, -7], 42, -3, [7, 9, 10], [0, 1.8, -8], 40, -2), ease: ease.out,
    setup() { night(); cleanup(); }, update(c, u, t) { stageOn(c, t, { zoeK: 0 }); frontRow(c, t); mc.root.visible = false; K.screenTag(c, 'fri', 0, 0.6, 'FRIDAY NIGHT', 'the bonfire', T('M254') + 0.3, ''); } });
  // M256 "First, the crown." the crown in your hand, low, fire behind
  shot(T('M256'), { cam: K.cam([0.4, 3.5, -7.4], [-1.15, 2.9, -10.6], 38, 3, [0.3, 3.5, -7.7], [-1.15, 2.9, -10.6], 36, 3), ease: ease.out,
    setup() { night(); cleanup(); }, update(c, u, t) { stageOn(c, t, { zoeK: 0, mcPose: { shoulder_R: [-60, 0, 8], elbow_R: [-70, 0, 0], head: [20, 0, 0] } }); K.holdW(Pr.crown, mc, 'R', [0, 0.1, 0.05], [0.2, 0, 0]); K.expr(mc, { eyes: 'half', brows: 'neutral', mouth: 'flat', look: { x: 0, y: -1 } }); } });
  // M257 "You walk up in front of the whole camp." from the crowd: you cross the stage
  shot(T('M257'), { cam: K.cam([1.6, 5.6, -1.8], [-0.2, 2.8, -10.8], 34, 0, [1.4, 5.6, -2.2], [-0.6, 2.8, -10.8], 32, 0), ease: ease.lin,
    setup() { night(); cleanup(); }, update(c, u, t) { stageOn(c, t, { zoeK: 0 }); frontRow(c, t); K.walk(mc, W(3.4, ST, -10.65), S_MC, T('M257') - 0.2, T('M258'), t, { hz: 5, extra: { shoulder_R: [-40, 0, 8], elbow_R: [-60, 0, 0] } }); K.hold(Pr.crown, mc, 'R', [0, -0.05, 0.1]); K.expr(mc, { eyes: 'half', brows: 'neutral', mouth: 'flat' }); } });
  // M258-M259 "Brooke is in the front row, smiling. She thinks it's her."
  shot(T('M258'), { cam: K.cam([1.2, 3.1, -7.4], [0.5, 2.4, -3.4], 40, 3, [1.15, 3.05, -7.1], [0.5, 2.4, -3.4], 38, 3), ease: ease.out,
    setup() { night(); cleanup(); }, update(c, u, t) { frontRow(c, t, { pose: { brooke: { shoulder_L: [-60, 0, -30], elbow_L: [-90, 0, 0], shoulder_R: [-60, 0, 30], elbow_R: [-90, 0, 0], head: [-6, 0, 8] } }, exprs: { brooke: { eyes: 'happy', brows: 'raised', mouth: 'D', blush: 1 } } }); Pr.flash[0].visible = false;
      if (t > T('M259')) K.tag(c, 'her', brooke, 'thinks it\'s her 👑', '', T('M259'), '', 0.35); } });
  // M260 "You hold up the crown." low angle, crown high against the night
  shot(T('M260'), { cam: K.cam([-0.2, 1.9, -7.4], [-1.15, 4.2, -10.6], 40, 6, [-0.3, 1.9, -7.8], [-1.15, 4.3, -10.6], 38, 7), ease: ease.out,
    setup() { night(); cleanup(); }, update(c, u, t) { const k = sm(seg(u, 0, 0.4)); stageOn(c, t, { zoeK: 0, mcPose: { shoulder_R: [-40 - 128 * k, 0, -12], elbow_R: [-60 * (1 - k), 0, 0], head: [-6, 0, 0] } }); K.holdW(Pr.crown, mc, 'R', [0, 0.14, 0], [0.2, 0, 0]); K.expr(mc, { eyes: 'open', brows: 'neutral', mouth: 'flat' }); } });
  // M261 '"This year's Camp Queen," you say, "is Zoe Carter."'
  shot(T('M261'), { camF: () => K.med(mc, { yaw: 15, pitch: -8, dist: 3.8, fov: 40, up: -0.4 }), ease: ease.out,
    setup() { night(); cleanup(); }, update(c, u, t) { stageOn(c, t, { zoeK: 0, mcPose: { shoulder_R: [-168, 0, -12], elbow_R: [0, 0, 0], head: [-4, 0, 0] } }); K.holdW(Pr.crown, mc, 'R', [0, 0.14, 0], [0.2, 0, 0]); K.expr(mc, { eyes: 'open', brows: 'raised', mouth: 'smile' }); if (t > word('M261', 'zoe')) K.screenTag(c, 'zc', 0, 0.62, 'ZOE CARTER 👑', '', word('M261', 'zoe'), 'ghost'); } });
  // M262 "Silence." the front row, frozen; Brooke's smile drops
  shot(T('M262'), { cam: K.cam([0.2, 3.4, -9.4], [0.2, 2.2, -3.4], 42, 0, [0.2, 3.4, -9.2], [0.2, 2.2, -3.4], 42, 0), ease: ease.lin,
    setup() { night(); cleanup(); K.crowds.bonfire.setExpr(() => 'shocked'); }, update(c, u, t) { frontRow(c, t, { exprs: { brooke: { eyes: 'shrink', brows: 'high', mouth: 'flat' }, cheer1: 'dumbfounded', cheer2: 'dumbfounded', theo: 'shocked', mason: { eyes: 'wide', brows: 'angry', mouth: 'o' }, bandKid: 'shocked', dana: { eyes: 'open', brows: 'raised', mouth: 'smugSmile' } } }); } });
  // M263 "Whispers." crowd 'ooh', whisper tags
  shot(T('M263'), { cam: K.cam([-3.0, 3.4, -9.2], [0.4, 2.0, -2.4], 42, -3, [-2.8, 3.4, -9.0], [0.4, 2.0, -2.4], 42, -3), ease: ease.lin,
    setup() { night(); cleanup(); K.crowds.bonfire.setExpr(() => 'ooh'); }, update(c, u, t) { frontRow(c, t, { exprs: { cheer1: 'shocked', cheer2: 'shocked', brooke: 'dumbfounded' } }); K.put(cheer1, FR.cheer1, faceStage(FR.cheer1) + 0.9, P.handMouth, { t }); K.screenTag(c, 'w1', -0.5, 0.45, '"...Zoe?"', '', T('M263'), '', -4); K.screenTag(c, 'w2', 0.45, 0.5, '"the coma girl?"', '', T('M263') + 0.3, '', 4); } });
  // M264 "The director shrugs. 'Winner chooses.'"
  shot(T('M264'), { camF: () => K.med(director, { yaw: -20, pitch: -6, dist: 3.8, fov: 40, up: -0.45 }), ease: ease.out,
    setup() { night(); cleanup(); }, update(c, u, t) { stageOn(c, t, { zoeK: 0, dirPose: P.shrug }); K.expr(director, { eyes: 'half', brows: 'raised', mouth: 'smugSmile' }); } });
  // M265 "You put the crown on an empty chair."
  shot(T('M265'), { cam: K.cam([3.8, 2.6, -8.0], [1.6, 2.2, -11.0], 38, 2, [3.6, 2.6, -8.3], [1.8, 2.1, -11.1], 36, 2), ease: ease.out,
    setup() { night(); cleanup(); }, update(c, u, t) { const k = sm(seg(u, 0, 0.6)); stageOn(c, t, { zoeK: 0 }); const p = S_MC.clone().lerp(S_CHAIR.clone().add(V(-0.8, 0, 0.4)), sm(seg(u, 0, 0.35))); K.put(mc, p, 1.2, { shoulder_R: [-70, 0, 0], elbow_R: [-10, 0, 0], spine: [12 * k, 0, 0], head: [16, 0, 0] }, { t });
      if (u < 0.65) K.holdW(Pr.crown, mc, 'R', [0, 0.06, 0.05], [0.2, 0, 0]); else { Pr.crown.visible = true; Pr.crown.position.copy(S_CHAIR).add(V(0, 1.12, 0.05)); Pr.crown.rotation.set(0, 0, 0); } K.expr(mc, { eyes: 'half', brows: 'neutral', mouth: 'smile' }); } });
  // M266 "Next to you, Zoe stares at you, mouth open." she's there on the stage, glowing, stunned
  shot(T('M266'), { camF: () => K.med(zoe, { yaw: 20, pitch: -4, dist: 3.4, fov: 40, up: -0.45 }), ease: ease.out,
    setup() { night(); cleanup(); }, update(c, u, t) { stageOn(c, t, { crownIn: 'chair', zoeK: 1, zoePose: { shoulder_L: [-40, 0, 10], elbow_L: [-100, 0, 0], shoulder_R: [-40, 0, -10], elbow_R: [-100, 0, 0] } }); K.look(zoe, K.head(mc)); K.expr(zoe, { eyes: 'wide', brows: 'high', mouth: 'Obig', blush: 1 }); } });
  // M267 "Every flashlight in the front row flickers." from the stage over the front row
  shot(T('M267'), { cam: K.cam([-0.6, 3.4, -9.8], [0.0, 2.0, -3.4], 42, 2, [-0.5, 3.4, -9.6], [0.0, 2.0, -3.4], 40, 2), ease: ease.lin,
    setup() { night(); cleanup(); }, update(c, u, t) { const f = Math.sin(t * 34) * Math.sin(t * 9.1) > 0 ? 1 : 0.05; frontRow(c, t, { flick: f, exprs: { brooke: 'shocked', cheer1: 'shocked', theo: 'shocked', bandKid: 'shocked' } }); } });
  // M268 "Then the director opens the Confession Box." the lid comes off
  shot(T('M268'), { cam: K.cam([3.3, 4.3, -6.6], [0.6, 3.3, -11.0], 40, -2, [3.1, 4.3, -6.9], [0.6, 3.3, -11.0], 38, -2), ease: ease.out,
    setup() { night(); cleanup(); }, update(c, u, t) { stageOn(c, t, { crownIn: 'chair', zoeK: 1, dirPose: { shoulder_L: [-60, 0, 10], elbow_L: [-30, 0, 0], head: [16, 0, 0] } }); K.put(director, S_DIR.clone().add(V(0.5, 0, 0.2)), 0, { shoulder_L: [-70, 0, 10], elbow_L: [-20, 0, 0], spine: [12, 0, 0], head: [16, 0, 0] }, { t }); K.expr(director, { eyes: 'open', brows: 'raised', mouth: 'smile' }); } });
  // M269-M270 the frog card; laughter (Dana not amused)
  shot(T('M269'), { camF: () => K.med(director, { yaw: 20, pitch: -6, dist: 3.6, fov: 40, up: -0.4 }), ease: ease.out,
    setup() { night(); cleanup(); K.crowds.bonfire.setExpr(() => 'smile'); }, update(c, u, t) { stageOn(c, t, { crownIn: 'chair', zoeK: 1 }); dirRead(c, t); } });
  shot(T('M270'), { cam: K.cam([-5.6, 2.8, -6.4], [-3.0, 2.2, -3.8], 40, 3, [-5.4, 2.8, -6.2], [-3.0, 2.2, -3.8], 38, 3), ease: ease.out,
    setup() { night(); cleanup(); K.crowds.bonfire.people.forEach(p => { p.expr = 'laugh'; p.hop = 0.05; }); }, update(c, u, t) { K.crowd('bonfire'); frontRow(c, t, { exprs: { theo: 'laughXD', bandKid: 'laughXD', cheer1: 'laughXD' }, pose: { dana: P.facepalm } }); K.expr(dana, { eyes: 'closed', brows: 'angry', mouth: 'grit' }); K.tag(c, 'frog', dana, '🐸 (counselor)', '', T('M270'), 'warn', 0.3); } });
  // M271-M273 the recipe card; silence; "somebody actually wrote a recipe"
  shot(T('M271'), { camF: () => K.med(director, { yaw: 30, pitch: -4, dist: 5.2, fov: 40, up: -0.15 }), ease: ease.out,
    setup() { night(); cleanup(); K.crowds.bonfire.people.forEach(p => { p.expr = 'neutral'; p.hop = 0; }); }, update(c, u, t) { stageOn(c, t, { crownIn: 'chair', zoeK: 1 }); dirRead(c, t); K.expr(director, t > T('M272') ? { eyes: 'lidded', brows: 'skeptical', mouth: 'flat' } : { eyes: 'half', brows: 'raised', mouth: 'flat' }); if (t > T('M273')) K.worldTag(c, 'rec', K.hand(director).add(V(0, 0.6, 0)), '🍪 an actual recipe', '', T('M273'), 'warn', 4); } });
  // M274 'Zoe, next to you: "See? It happens."' smug little shrug
  shot(T('M274'), { cam: K.cam([-1.9, 3.9, -6.2], [-1.95, 3.3, -10.6], 44, 0, [-1.9, 3.9, -6.5], [-1.95, 3.3, -10.6], 42, 0), ease: ease.out,
    setup() { night(); cleanup(); }, update(c, u, t, s) { stageOn(c, t, { crownIn: 'chair', zoeK: 1, zoePose: P.shrug }); K.look(zoe, K.head(mc), 0.5); K.look(mc, K.head(zoe)); K.expr(zoe, { eyes: 'smug', brows: 'raised', mouth: 'smugOpen' }); K.expr(mc, { eyes: 'flat', brows: 'raised', mouth: 'smile' }); } });
  // M275-M277 toilet paper; everyone turns to Theo; Theo looks at the ground
  shot(T('M275'), { camF: () => K.med(director, { yaw: 30, pitch: -4, dist: 5.2, fov: 40, up: -0.15 }), ease: ease.out,
    setup() { night(); cleanup(); K.crowds.bonfire.resetGlare(); }, update(c, u, t) { stageOn(c, t, { crownIn: 'chair', zoeK: 1 }); dirRead(c, t); } });
  shot(T('M276'), { cam: K.cam([-1.0, 3.6, -9.6], [-1.6, 2.0, -3.4], 42, -3, [-0.9, 3.6, -9.4], [-1.8, 2.0, -3.6], 40, -4), ease: ease.lin,
    setup() { night(); cleanup(); K.crowds.bonfire.glareAt(FR.theo.clone().add(V(0, 2.5, 0)), T('M276') + 0.1, { speed: 0.02, expr: 'stare' }); }, update(c, u, t) { frontRow(c, t, { exprs: { theo: { eyes: 'shrink', brows: 'high', mouth: 'flat', sweat: true } } }); const tg = K.head(theo); [brooke, cheer1, cheer2, mason, bandKid, dana].forEach(ch => K.look(ch, tg, sm(seg(u, 0.1, 0.4)))); } });
  shot(T('M277'), { camF: () => K.med(theo, { yaw: 15, pitch: 6, dist: 3.2, fov: 40, up: -0.4 }), ease: ease.out,
    setup() { night(); cleanup(); }, update(c, u, t) { frontRow(c, t, { pose: { theo: { head: [30, 0, 0], neck: [10, 0, 0], shoulder_R: [-40, 0, -10], elbow_R: [-20, 0, 0] } }, exprs: { theo: { eyes: 'closed', brows: 'worried', mouth: 'wavy', sweat: true, blush: 0.6 } } }); } });
  // M278 "Then the director unfolds a card that's been folded nine times." insert on his hands, fold by fold
  shot(T('M278'), { cam: K.cam([0.9, 3.7, -8.3], [0.0, 3.0, -11.1], 36, 0, [0.85, 3.65, -8.55], [0.0, 3.0, -11.1], 34, 0), ease: ease.lin,
    setup() { night(); cleanup(); K.crowds.bonfire.resetGlare(); K.crowds.bonfire.setExpr(() => 'neutral'); }, update(c, u, t) { stageOn(c, t, { crownIn: 'chair', zoeK: 1 }); dirRead(c, t, false); K.hold(Pr.card2, director, 'R', [0.12, -0.1, 0.1], [1.2, 0, 0]); const n = Math.min(9, Math.floor(u * 10)); Pr.card2.scale.set(0.8 + n * 0.13, 1, 0.8 + n * 0.1); K.worldTag(c, 'unf', K.hand(director).add(V(0, 0.5, 0)), `UNFOLD ${n}/9`, '', T('M278') + 0.2, 'warn', 3); } });
  // M279-M280 "Zoe grabs your sleeve. Her hand actually holds it." close on the sleeve: her hand closes and the fabric bunches
  shot(T('M279'), { cam: K.cam([-1.4, 3.9, -7.4], [-1.6, 3.2, -10.8], 40, 0, [-1.4, 3.9, -7.6], [-1.6, 3.2, -10.8], 38, 0), ease: ease.out,
    setup() { night(); cleanup(); }, update(c, u, t) { stageOn(c, t, { crownIn: 'chair', zoeK: 1, zoePose: { shoulder_L: [-30, -40, 30], elbow_L: [-40, 0, 0], head: [10, 20, 0] } }); K.put(zoe, S_ZOE.clone().add(V(0.25, 0, 0.1)), 0.5, { shoulder_L: [-35, -40, 34], elbow_L: [-30, 0, 0], head: [10, 20, 0] }, { t }); K.ghost(zoe, t, 1, ST);
      K.expr(zoe, t > T('M280') ? { eyes: 'wide', brows: 'raised', mouth: 'o', blush: 1, look: { x: 0.5, y: -0.6 } } : { eyes: 'closed', brows: 'worried', mouth: 'flat', blush: 0.6 }); if (t > T('M280')) K.worldTag(c, 'hold', K.hand(zoe, 'L').add(V(0, 0.4, 0)), 'IT HOLDS', '', T('M280') + 0.2, 'ghost', -3); } });
  // M281 '"I like a boy at this camp," he reads.'
  shot(T('M281'), { camF: () => K.med(director, { yaw: 30, pitch: -4, dist: 5.2, fov: 40, up: -0.15 }), ease: ease.out,
    setup() { night(); cleanup(); }, update(c, u, t) { stageOn(c, t, { crownIn: 'chair', zoeK: 1 }); dirRead(c, t); K.expr(director, { eyes: 'half', brows: 'raised', mouth: 'o' }); } });

  // ---------------------------------------------------------------- ninth grade: the bus stop in the rain (flashback)
  const bus = sets.bus;
  const stop = new THREE.Group(); stop.position.set(BX + 6.5, 0, 3.0); bus.root.add(stop);
  stop.add(at(box(3.4, 0.14, 1.4, '#5a6a8a'), 0, 3.2, 0)); for (const x of [-1.6, 1.6]) stop.add(at(cyl(0.06, 0.06, 3.2, '#3a3e4a', { seg: 6 }), x, 1.6, -0.6)); stop.add(at(box(3.2, 2.4, 0.06, '#9fc4e6', { ol: 0.4 }), 0, 1.7, -0.68));
  stop.add(at(box(2.4, 0.12, 0.6, '#7a5232'), 0, 0.95, -0.25)); for (const x of [-1.0, 1.0]) stop.add(at(box(0.1, 0.95, 0.5, '#4a4a52'), x, 0.47, -0.25));
  const sign = cyl(0.04, 0.04, 3.4, '#3a3e4a', { seg: 6 }); sign.position.set(2.2, 1.7, 0.4); stop.add(sign); stop.add(at(box(0.6, 0.6, 0.06, '#2f6ec8'), 2.2, 3.3, 0.4)); stop.visible = false;
  const N = 1800, pos = new Float32Array(N * 6); for (let i = 0; i < N; i++) { const x = (Math.random() - 0.5) * 30, y = Math.random() * 12, z = -10 + Math.random() * 24; pos.set([x, y, z, x - 0.04, y + 0.5, z], i * 6); }
  const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const rain = new THREE.LineSegments(rg, new THREE.LineBasicMaterial({ color: '#c9d6ee', transparent: true, opacity: 0.6 })); rain.frustumCulled = false; rain.position.x = BX; rain.visible = false; bus.root.add(rain);
  const rainAt = (t) => { const a = rain.geometry.attributes.position.array; for (let i = 0; i < a.length; i += 6) { const y0 = (pos[i + 1] - t * 14) % 12; const y = y0 < 0 ? y0 + 12 : y0; a[i + 1] = y; a[i + 4] = y + 0.5; } rain.geometry.attributes.position.needsUpdate = true; };
  const mcTorso = []; [mc.J.spine, mc.J.chest, mc.J.shoulder_L, mc.J.shoulder_R, mc.J.elbow_L, mc.J.elbow_R].forEach(j => j && j.children.forEach(o => o.traverse(m => { if (m.isMesh && m.material && !Array.isArray(m.material) && m.material.map && !mcTorso.includes(m) && !(m.parent && (m.parent === mc.J.neck || m.parent === mc.J.head))) mcTorso.push(m); })));
  const hoodieOff = (k) => mcTorso.forEach(m => { if (!m.userData.c0) m.userData.c0 = m.material.color.clone(); m.material.color.copy(m.userData.c0).lerp(new THREE.Color('#9aa0b0'), k); });
  const flash = (c) => { K.stage('bus'); stop.visible = true; rain.visible = true; bus.bg.set('#3a4258'); c.look.sat = 0.35; c.look.vig = 0.65; c.look.exposure = 0.82; c.look.fade = 0; };
  const unflash = () => { stop.visible = false; rain.visible = false; bus.bg.set('#9cc8ee'); hoodieOff(0); zoeC.hood.visible = true; zoeC.band.visible = true; };
  const STOP = V(BX + 6.5, 0, 2.75);
  // M282 "In ninth grade, I was crying at the bus stop because my parents were fighting, and he didn't say anything."
  shot(T('M282'), { cam: K.cam([BX + 9.6, 2.6, 8.4], [BX + 6.3, 1.8, 2.6], 40, 2, [BX + 9.2, 2.6, 7.8], [BX + 6.3, 1.8, 2.6], 38, 2), ease: ease.lin,
    setup(c) { flash(c); zoeC.hood.visible = false; zoeC.band.visible = false; }, update(c, u, t) { rainAt(t); K.sit(zoeC, STOP, 0, 0.95, { head: [24, 0, 0], shoulder_L: [-60, 0, -20], elbow_L: [-110, 0, 0], shoulder_R: [-60, 0, 20], elbow_R: [-110, 0, 0], spine: [12, 0, 0] }, t); K.expr(zoeC, { eyes: 'closed', brows: 'worried', mouth: 'frown', tears: true });
      K.walk(mc, W(BX + 10.5, 0, 4.8), W(BX + 7.6, 0, 4.0), T('M282') + 0.5, T('M282') + 3.5, t, { hz: 4.5 }); K.expr(mc, { eyes: 'open', brows: 'worried', mouth: 'flat' }); hoodieOff(0); c.look.sat = 0.35; c.look.vig = 0.65; c.look.exposure = 0.82; } });
  // M283 "He just took off his hoodie, gave it to me, and got on the bus in the rain."
  shot(T('M283'), { cam: K.cam([BX + 5.0, 2.4, 6.6], [BX + 6.8, 2.0, 3.2], 38, -2, [BX + 5.2, 2.4, 6.3], [BX + 6.8, 2.0, 3.2], 36, -2), ease: ease.lin,
    setup(c) { flash(c); }, update(c, u, t) { rainAt(t); const give = u > 0.35; zoeC.hood.visible = give; zoeC.band.visible = false; hoodieOff(give ? 1 : 0);
      K.sit(zoeC, STOP, 0, 0.95, give ? { head: [-10, 30, 0], shoulder_L: [-40, 0, -20], elbow_L: [-90, 0, 0], shoulder_R: [-40, 0, 20], elbow_R: [-90, 0, 0] } : { head: [10, 30, 0], spine: [8, 0, 0] }, t); K.expr(zoeC, give ? { eyes: 'wide', brows: 'worried', mouth: 'o', tears: 0.4 } : { eyes: 'open', brows: 'worried', mouth: 'frown', tears: true });
      if (u < 0.6) { K.put(mc, W(BX + 7.5, 0, 3.9), -2.2, { shoulder_R: [-70 * sm(seg(u, 0.1, 0.35)), 0, 6], elbow_R: [-10, 0, 0] }, { t }); if (!give) { Pr.duffel.visible = false; } } else K.walk(mc, W(BX + 7.5, 0, 3.9), W(BX + 3.2, 0, 1.6), atL('M283', 0.6), atL('M283', 1.05), t, { hz: 5 });
      K.expr(mc, { eyes: 'half', brows: 'neutral', mouth: 'flat' }); c.look.sat = 0.35; c.look.vig = 0.65; c.look.exposure = 0.82; } });

  // M284 '"I still have it. I sleep in it."' back to now: Zoe on the stage, hiding in her hands
  shot(T('M284'), { camF: () => K.med(zoe, { yaw: 25, pitch: -4, dist: 3.4, fov: 40, up: -0.45 }), ease: ease.out,
    setup(c) { unflash(); night(); cleanup(); }, update(c, u, t) { stageOn(c, t, { crownIn: 'chair', zoeK: 1, zoePose: P.bothHandsMouth }); K.expr(zoe, { eyes: 'squint', brows: 'worried', mouth: 'wavy', blush: 1 }); } });
  // M285 '"I'm going to tell him this week."' crowd 'ooh'
  shot(T('M285'), { cam: K.cam([2.2, 4.6, -1.6], [0.0, 2.8, -11.0], 36, 2, [2.0, 4.6, -2.0], [0.0, 2.8, -11.0], 34, 2), ease: ease.lin,
    setup(c) { unflash(); night(); cleanup(); K.crowds.bonfire.setExpr(() => 'ooh'); }, update(c, u, t) { stageOn(c, t, { crownIn: 'chair', zoeK: 1, zoePose: P.bothHandsMouth }); dirRead(c, t); frontRow(c, t, { exprs: { brooke: 'shocked', cheer1: 'shocked', cheer2: 'shocked' } }); } });
  // M286 "I've been calling him Pumpkin for four years..." Zoe glowing brighter and brighter, the lanterns stutter
  shot(T('M286'), { camF: () => K.med(zoe, { yaw: -15, pitch: -4, dist: 3.2, fov: 40, up: -0.45 }), ease: ease.lin,
    setup(c) { unflash(); night(); cleanup(); }, update(c, u, t) { stageOn(c, t, { crownIn: 'chair', zoeK: 1, zoePose: P.shy }); const f = Math.sin(t * 30) * Math.sin(t * 7) > 0.2 ? 1 : 0.25; lights(u > 0.5 ? f : 1); K.expr(zoe, { eyes: 'squint', brows: 'worried', mouth: 'wavy', blush: 1, sweat: true }); if (t > word('M286', 'pumpkin')) K.tag(c, 'pk', zoe, '"PUMPKIN"', '', word('M286', 'pumpkin'), 'warn', 0.3, -4); } });
  // M287-M289 "The whole camp turns around. All at once. To the only person here in an orange hoodie."
  shot(T('M287'), { cam: K.cam([-3.2, 3.8, -11.4], [0.2, 2.0, -3.4], 44, 3, [-3.0, 3.8, -11.2], [0.2, 2.0, -3.4], 42, 3), ease: ease.lin,
    setup(c) { unflash(); night(); cleanup(); K.crowds.bonfire.glareAt(S_MC.clone().add(V(0, 2.5, 0)), T('M287') + 0.1, { speed: 0.012, expr: 'stare' }); }, update(c, u, t) { stageOn(c, t, { crownIn: 'chair', zoeK: 1 }); frontRow(c, t, { exprs: { brooke: 'dumbfounded', cheer1: 'dumbfounded', theo: 'shocked', mason: 'dumbfounded', bandKid: 'shocked', dana: { eyes: 'smug', brows: 'cocky', mouth: 'smugSmile' } } }); const tg = K.head(mc); [brooke, cheer1, cheer2, theo, mason, bandKid].forEach(ch => K.look(ch, tg)); } });
  shot(T('M289'), { camF: () => K.med(mc, { yaw: 10, pitch: -8, dist: 4.0, fov: 40, up: -0.6 }), ease: ease.out,
    setup(c) { unflash(); night(); cleanup(); }, update(c, u, t) { stageOn(c, t, { crownIn: 'chair', zoeK: 1 }); K.expr(mc, { eyes: 'shrink', brows: 'high', mouth: 'flat' }); K.worldTag(c, 'oh', K.chest(mc).add(V(0, 0, 0.5)), '🎃 THE ONLY ORANGE HOODIE', '', T('M289') + 0.4, 'warn', 3); } });
  // M290 "You turn to Zoe." two-shot, slow
  shot(T('M290'), { cam: K.cam([-1.9, 3.9, -6.2], [-1.95, 3.3, -10.6], 44, 0, [-1.9, 3.9, -6.5], [-1.95, 3.3, -10.6], 42, 0), ease: ease.out,
    setup(c) { unflash(); night(); cleanup(); }, update(c, u, t) { stageOn(c, t, { crownIn: 'chair', zoeK: 1, zoePose: P.shy }); K.look(mc, K.head(zoe), sm(seg(u, 0.1, 0.6))); K.look(zoe, K.head(mc), 0.5); K.expr(mc, { eyes: 'open', brows: 'raised', mouth: 'flat' }); K.expr(zoe, { eyes: 'wide', brows: 'worried', mouth: 'tiny', blush: 1 }); } });
  // M291 "She's so embarrassed every light in camp blows out." wide: lanterns, windows, flashlights all go dark
  shot(T('M291'), { cam: K.cam([7.5, 6.0, 6.5], [0, 2.0, -8.0], 42, -3, [7.0, 5.8, 6.0], [0, 2.0, -8.0], 40, -3), ease: ease.lin,
    setup(c) { unflash(); night(); cleanup(); }, update(c, u, t) { const out = u > 0.3; stageOn(c, t, { crownIn: 'chair', zoeK: 1 }); frontRow(c, t, { flick: out ? 0 : 1 }); lights(out ? 0 : 1); c.look.exposure = out ? 0.6 : 1; c.look.flash = u > 0.3 && u < 0.36 ? 0.5 : 0; } });
  // M292 "The bonfire shoots up ten feet." low, the fire roaring up into a column
  shot(T('M292'), { cam: K.cam([2.6, 1.4, -1.0], [0, 4.5, -6.5], 44, 4, [2.8, 1.4, -0.6], [0, 6.0, -6.5], 46, 5), ease: ease.out, shake: (u) => 0.02 * (1 - u),
    setup(c) { unflash(); night(); }, update(c, u, t) { lights(0); stageOn(c, t, { crownIn: 'chair', zoeK: 1 }); frontRow(c, t, { flick: 0, exprs: { brooke: 'scream', theo: 'scream', cheer1: 'scream', bandKid: 'scream' } }); fireScale(sm(seg(u, 0, 0.3))); c.look.exposure = 0.75 + 0.3 * sm(seg(u, 0, 0.3)); c.look.flash = u < 0.12 ? 0.6 : 0; } });
  // M293 "Every phone turns to static." front row holding up phones, all static
  shot(T('M293'), { cam: K.cam([3.4, 3.1, -6.2], [0.3, 2.4, -3.4], 42, 3, [3.2, 3.1, -6.0], [0.3, 2.4, -3.4], 40, 3), ease: ease.lin,
    setup(c) { unflash(); night(); }, update(c, u, t) { lights(0); fireScale(1); frontRow(c, t, { flick: 0, pose: { brooke: P.phoneUp, cheer1: P.phoneUp, cheer2: P.phoneUp, theo: P.phoneUp }, exprs: { brooke: 'shocked', cheer1: 'shocked', cheer2: 'shocked', theo: 'shocked' } }); [0, 1, 2, 3].forEach(i => Pr.flash[i].visible = false);
      K.hold(Pr.phone, brooke, 'R', [0, 0.08, 0.06]); Pr.phone.userData.screen.material.color.setHSL(0, 0, 0.3 + Math.random() * 0.6); K.screenTag(c, 'st', 0, 0.62, '📱 STATIC', '', T('M293') + 0.2, 'warn', -3); c.look.exposure = 0.85; } });
  // M294 '"Oh no," she says. "Oh no, no, no."' Zoe glowing white-hot, hands on her cheeks
  shot(T('M294'), { camF: () => K.med(zoe, { yaw: 15, pitch: -4, dist: 3.2, fov: 40, up: -0.45 }), ease: ease.out, shake: () => 0.008,
    setup(c) { unflash(); night(); }, update(c, u, t) { lights(0); fireScale(1); stageOn(c, t, { crownIn: 'chair', zoeK: 1, zoePose: { shoulder_L: [-130, 0, 30], elbow_L: [-130, 0, 0], shoulder_R: [-130, 0, -30], elbow_R: [-130, 0, 0], head: [0, 0, Math.sin(t * 9) * 8] } }); K.expr(zoe, { eyes: 'squint', brows: 'worried', mouth: 'Obig', blush: 1, sweat: true }); c.look.exposure = 0.85 + 0.1 * u; } });
  // M295 "And she's gone." white flash, then empty stage, motes drifting up
  shot(T('M295'), { cam: K.cam([-1.9, 3.9, -6.2], [-1.95, 3.3, -10.6], 44, 0, [-1.9, 3.9, -6.4], [-1.95, 3.3, -10.6], 43, 0), ease: ease.lin,
    setup(c) { unflash(); night(); }, update(c, u, t) { lights(0); fireScale(1 - sm(u)); const k = 1 - sm(seg(u, 0.05, 0.25)); stageOn(c, t, { crownIn: 'chair', zoeK: k }); c.look.flash = u < 0.12 ? 0.9 * (1 - u / 0.12) : 0; K.look(mc, K.head(zoe)); K.expr(mc, { eyes: 'wide', brows: 'worried', mouth: 'o' }); } });
  // M296-M297 "Then your phone buzzes. A number you don't know." your phone in hand, buzzing
  shot(T('M296'), { cam: K.cam([0.2, 3.7, -7.4], [-1.15, 3.1, -10.6], 40, 0, [0.15, 3.65, -7.65], [-1.15, 3.1, -10.6], 38, 0), ease: ease.out, shake: (u, t) => t < T('M297') ? 0.006 : 0.002,
    setup(c) { unflash(); night(); }, update(c, u, t) { lights(0.3); stageOn(c, t, { crownIn: 'chair', zoeK: 0, mcPose: { ...P.phoneHold, head: [20, 0, 0] } }); K.hold(Pr.phone, mc, 'R', [0.04, -0.06, 0.1], [-1.2, 0, 0]); Pr.phone.userData.screen.material.color.set('#8ec3ef'); K.expr(mc, { eyes: 'open', brows: 'raised', mouth: 'flat', look: { x: 0, y: -1 } }); K.worldTag(c, 'bz', K.hand(mc).add(V(0, 0.4, 0)), 'bzzt bzzt', '', T('M296') + 0.1, '', -5);
      if (t > T('M297')) { O.setMsgs([], 0); O.phone.querySelector('.bar').textContent = 'Unknown number'; O.phone.style.opacity = sm(clamp01((t - T('M297')) / 0.3)); } } });
  // M298-M304 the texts, one bubble at a time (phone overlay over a slow push on you, smiling)
  const MSG = [['in', 'hi. it\'s zoe. i\'m awake.'], ['in', 'the nurse says I sat straight up and yelled "OH NO" so loud she dropped her coffee.'], ['in', 'did they read it.'], ['out', 'Yeah. Also you\'re Camp Queen.'], ['in', 'okay. well. that\'s my confession.'], ['in', 'what\'s yours.']];
  const msgT = () => [T('M298'), T('M299'), T('M300'), word('M302', 'yeah'), T('M303'), T('M304')];
  shot(T('M298'), { cam: K.cam([0.5, 3.5, -7.0], [-1.0, 3.35, -10.6], 38, 0, [0.35, 3.5, -7.5], [-1.0, 3.35, -10.6], 36, 0), ease: ease.lin,
    setup(c) { unflash(); night(); }, update(c, u, t) { lights(0.6); stageOn(c, t, { crownIn: 'chair', zoeK: 0, mcPose: { ...P.phoneHold, head: [20, 0, 0] } }); K.hold(Pr.phone, mc, 'R', [0.04, -0.06, 0.1], [-1.2, 0, 0]); const n = msgT().filter(x => t >= x).length;
      K.expr(mc, n >= 4 ? { eyes: 'happy', brows: 'raised', mouth: 'smile', blush: 0.6 } : { eyes: 'open', brows: 'raised', mouth: 'o', look: { x: 0, y: -1 } }); O.phone.querySelector('.bar').textContent = 'Unknown number'; O.setMsgs(MSG, n); O.phone.style.opacity = 1; O.phone.style.left = '72%'; } });
}
