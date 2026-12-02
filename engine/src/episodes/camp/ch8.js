// CHAPTER 8 (M305-M328): two days later, the buses. Zoe arrives (alive: bandage, your faded orange hoodie), walks past
// everyone to you, the crown, her card for you, your one line, her face goes red, every bus horn, "That wasn't me",
// Theo at the bus window, she says your real name. Then the outro question + subscribe.
import * as THREE from 'three';
import { P, V, PI, OX, sm } from './kit.js';
import { ease, seg, clamp01, over } from '../../director.js';
import { box, at } from '../../env/sets.js';

export default function (K, ctx, shot, H) {
  const { C, Pr, sets, O } = K, { T, at: atL, word } = H;
  const { mc, zoeC: zoe, theo, mason, brooke, cheer1, cheer2, bandKid, grassGuy, dana } = C;
  const BX = OX.bus, W = (x, y, z) => V(BX + x, y, z);
  // a crate by the bus door where you sit, crown beside you
  const B = (x, y, z) => W(-1 + x, y, 4 + z);
  const crate = box(1.6, 0.95, 0.9, '#8a5a34'); crate.position.copy(B(0.2, 0.47, 0)); sets.bus.root.add(crate);
  const MC = B(0, 0, 0), CROWN = B(0.7, 1.0, 0), ZF = B(0, 0, 2.2);
  const lot = (c, t) => { K.stage('bus'); K.crowd('bus'); };
  const mcSit = (c, t, extra = {}) => K.sit(mc, MC, 0.15, 0.95, extra, t);
  const crownOn = (where) => { Pr.crown.visible = true; if (where === 'seat') { Pr.crown.position.copy(CROWN); Pr.crown.rotation.set(0, 0, 0); } else { const h = K.head(zoe, 0.42); Pr.crown.position.copy(h); Pr.crown.rotation.set(0.15, 0, 0); } };
  const zoeAt = (c, t, p, rot, pose = P.stand) => K.put(zoe, p, rot, pose, { t });
  const car = (k) => { const cr = Pr.car; cr.visible = true; cr.position.copy(W(14 - 8 * k, 0, 4.2)); cr.rotation.y = PI; };
  const theoWin = (c, t, pose = {}) => { K.put(theo, W(-4.4, 0, -1.6), -PI / 2, { shoulder_R: [-70, 0, -30], elbow_R: [-90, 0, 0], ...pose }, { t, y: 1.25 }); };

  // M305 "Two days later, the buses are lined up to go home." wide morning establishing
  shot(T('M305'), { cam: K.cam(W(14, 7, 18), W(-3, 1.5, -5), 42, -3, W(12, 5.5, 15), W(-3, 1.5, -5), 40, -2), ease: ease.out,
    setup() { lot(); }, update(c, u, t) { mcSit(c, t); K.expr(mc, { eyes: 'half', brows: 'neutral', mouth: 'flat' }); crownOn('seat'); K.screenTag(c, 'td', 0, 0.62, 'TWO DAYS LATER', '', T('M305') + 0.2, ''); } });
  // M306 "A car pulls in."
  shot(T('M306'), { cam: K.cam(W(1.5, 3.2, 15), W(8, 1.6, 4.2), 44, 2, W(1.8, 3.2, 14.6), W(7, 1.6, 4.2), 42, 2), ease: ease.lin,
    setup() { lot(); }, update(c, u, t) { car(sm(u)); } });
  // M307 "Zoe gets out." (alive: no glow, warm colours)
  shot(T('M307'), { cam: K.cam(W(5.0, 2.6, 11.5), W(6.2, 2.2, 7.0), 40, 0, W(5.1, 2.6, 11.2), W(6.2, 2.2, 7.0), 38, 0), ease: ease.out,
    setup() { lot(); }, update(c, u, t) { car(1); zoeAt(c, t, W(6.2, 0, 7.0), 0.3, { head: [-6, 0, 0] }); K.expr(zoe, { eyes: 'open', brows: 'neutral', mouth: 'flat' }); } });
  // M308 "Bandage on her forehead."  M309 "...a very old, faded orange hoodie."
  shot(T('M308'), { camF: () => K.med(zoe, { yaw: 15, pitch: 0, dist: 3.0, fov: 38, up: -0.35 }), ease: ease.out,
    setup() { lot(); }, update(c, u, t) { car(1); zoeAt(c, t, W(6.2, 0, 7.0), 0.3); K.expr(zoe, { eyes: 'open', brows: 'neutral', mouth: 'smile' }); K.worldTag(c, 'band', K.head(zoe, 0.55), 'BANDAGE', '', T('M308') + 0.2, '', -4);
      if (t > T('M309')) K.worldTag(c, 'hood', K.chest(zoe).add(V(0.5, 0.2, 0.3)), '🎃 YOUR HOODIE', 'from 9th grade', word('M309', 'faded'), 'warn', 4); } });
  // M310-M311 "Your hoodie. From ninth grade." you, on the crate, staring
  shot(T('M310'), { cam: K.cam(B(1.6, 2.4, 3.0), B(0, 2.1, 0), 40, 0, B(1.5, 2.4, 2.8), B(0, 2.1, 0), 38, 0), ease: ease.out,
    setup() { lot(); }, update(c, u, t) { mcSit(c, t, { head: [0, 0, 0] }); crownOn('seat'); K.expr(mc, { eyes: 'shrink', brows: 'high', mouth: 'o' }); } });
  // M312 "She walks past Mason, past everyone, all the way to you." tracking her through the crowd
  shot(T('M312'), { cam: K.cam(W(6.0, 2.8, 12.5), W(3.0, 2.2, 7.0), 42, 2, W(1.6, 2.8, 10.8), W(-1.0, 2.2, 5.6), 42, 2), ease: ease.inOutSine,
    setup() { lot(); }, update(c, u, t) { mcSit(c, t); crownOn('seat'); car(1); K.walk(zoe, W(6.2, 0, 7.0), ZF, T('M312') - 0.2, T('M313') - 0.2, t, { hz: 5 }); K.expr(zoe, { eyes: 'open', brows: 'neutral', mouth: 'smile' });
      K.put(mason, W(3.2, 0, 4.6), -0.6, P.crossArms, { t }); K.look(mason, K.head(zoe)); K.expr(mason, 'dumbfounded'); K.put(brooke, W(1.4, 0, 8.6), 2.4, P.handMouth, { t }); K.expr(brooke, 'shocked'); K.put(cheer1, W(0.2, 0, 8.0), 2.8, P.stand, { t }); K.expr(cheer1, 'shocked'); } });
  // M313 "You pick up the crown off the bus seat next to you and put it on her head."
  shot(T('M313'), { cam: K.cam(B(5.6, 2.8, 1.15), B(0, 2.4, 1.1), 40, 2, B(5.4, 2.8, 1.15), B(0, 2.4, 1.1), 38, 2), ease: ease.lin,
    setup() { lot(); }, update(c, u, t) { const up = u > 0.25; const k = sm(seg(u, 0.25, 0.7));
      if (!up) { mcSit(c, t, { shoulder_R: [-60, 0, -20], elbow_R: [-20, 0, 0] }); crownOn('seat'); } else { K.put(mc, MC.clone().add(V(0, 0, 0.6)), 0.0, { shoulder_R: [-60 - 70 * k, 0, -10], elbow_R: [-40, 0, 0], shoulder_L: [-60 - 70 * k, 0, 10], elbow_L: [-40, 0, 0] }, { t }); }
      zoeAt(c, t, ZF, PI, { head: [-6 + 10 * k, 0, 0] }); K.expr(zoe, k > 0.9 ? { eyes: 'happy', brows: 'raised', mouth: 'smile', blush: 0.8 } : { eyes: 'open', brows: 'raised', mouth: 'o' }); K.expr(mc, { eyes: 'half', brows: 'neutral', mouth: 'smile' });
      if (up && u < 0.7) { Pr.crown.visible = true; Pr.crown.position.copy(K.hand(mc, 'R').add(K.hand(mc, 'L')).multiplyScalar(0.5).add(V(0, 0.1, 0))); } else if (up) crownOn('head'); } });
  // M314 "She holds out a folded card."
  const standing = (c, t, mcPose = P.stand, zPose = P.stand) => { K.put(mc, MC.clone().add(V(0, 0, 0.6)), 0.0, mcPose, { t }); zoeAt(c, t, ZF, PI, zPose); crownOn('head'); };
  shot(T('M314'), { cam: K.cam(B(5.2, 2.7, 1.40), B(0, 2.3, 1.4), 38, 0, B(5.1, 2.7, 1.40), B(0, 2.3, 1.4), 36, 0), ease: ease.out,
    setup() { lot(); }, update(c, u, t) { standing(c, t, P.stand, { shoulder_R: [-62, 0, 4], elbow_R: [-10, 0, 0] }); K.hold(Pr.card, zoe, 'R', [0, -0.12, 0.06]); K.expr(zoe, { eyes: 'half', brows: 'raised', mouth: 'smile', blush: 0.6 }); } });
  // M315 '"Your turn," she says. "Confession Box rules."' over your shoulder onto her
  shot(T('M315'), { cam: K.cam(B(2.6, 3.1, -2.6), B(0, 2.4, 2.2), 38, 0, B(2.5, 3.1, -2.4), B(0, 2.4, 2.2), 36, 0), ease: ease.out,
    setup() { lot(); }, update(c, u, t, s) { standing(c, t, P.stand, { shoulder_R: [-62, 0, 4], elbow_R: [-10, 0, 0] }); K.hold(Pr.card, zoe, 'R', [0, -0.12, 0.06]); K.expr(zoe, { eyes: 'smug', brows: 'raised', mouth: 'smugOpen', blush: 0.6 }); } });
  // M316 "You write one line on it, fold it nine times, and hand it back." you write on your knee, folding
  shot(T('M316'), { cam: K.cam(B(2.8, 2.7, 1.6), B(0, 2.3, 0.6), 40, 0, B(2.7, 2.7, 1.5), B(0, 2.3, 0.6), 38, 0), ease: ease.lin,
    setup() { lot(); }, update(c, u, t) { const back = u > 0.75; standing(c, t, back ? { shoulder_R: [-62, 0, 4], elbow_R: [-10, 0, 0] } : { ...P.holdCard2, elbow_R: [-75 - Math.abs(Math.sin(t * 10)) * 12, 0, 0], head: [22, 0, 0] }); K.hold(Pr.card, mc, 'R', [0.1, -0.1, 0.1]); const n = Math.min(9, Math.floor(seg(u, 0.25, 0.75) * 10));
      if (u > 0.25 && !back) K.worldTag(c, 'f9', K.hand(mc).add(V(0, 0.45, 0)), `FOLD ×${n}`, '', atL('M316', 0.3), 'warn', 4); K.expr(mc, { eyes: 'half', brows: 'neutral', mouth: 'smile', look: { x: 0, y: -1 } }); } });
  // M317-M318 "She reads it. Her face goes red." (we never see the line)
  shot(T('M317'), { cam: K.cam(B(-2.8, 3.0, -1.6), B(0, 2.4, 2.2), 38, 0, B(-2.7, 3.0, -1.4), B(0, 2.4, 2.2), 36, 0), ease: ease.out,
    setup() { lot(); }, update(c, u, t) { standing(c, t, P.stand, { ...P.holdCard2, head: [18, 0, 0] }); K.hold(Pr.card, zoe, 'R', [0.1, -0.1, 0.1], [1.2, 0, 0]); Pr.card.scale.set(1.6, 0.4, 1.6); const red = Math.round(sm(clamp01((t - T('M318')) / 0.7)) * 10) / 10;
      K.expr(zoe, red > 0.2 ? { eyes: 'shrink', brows: 'high', mouth: 'tiny', blush: 0.4 + 0.6 * red, sweat: red > 0.8 } : { eyes: 'half', brows: 'raised', mouth: 'flat', look: { x: 0, y: -1 } }); } });
  // M319 "Behind you, every bus horn in the parking lot goes off at once." wide, the buses, honk tags, shake
  shot(T('M319'), { cam: K.cam(B(3.0, 2.4, 6.0), W(-3, 2.6, -3), 44, -3, B(2.8, 2.4, 5.6), W(-3, 2.6, -3), 42, -4), ease: ease.lin, shake: () => 0.012,
    setup() { lot(); }, update(c, u, t) { standing(c, t, P.stand, P.shy); K.expr(zoe, { eyes: 'squint', brows: 'worried', mouth: 'wavy', blush: 1 }); K.expr(mc, 'shocked'); [-9, -3, 3].forEach((x, i) => K.worldTag(c, 'h' + i, W(x, 5.2, 0.2), 'HOOONK', '', T('M319') + 0.15 * i, 'warn', i % 2 ? 5 : -5)); } });
  // M320 '"That wasn't me," she says. "I'm not a ghost anymore."' two-shot, she's flustered
  shot(T('M320'), { cam: K.cam(B(-5.8, 2.9, 1.45), B(0, 2.4, 1.4), 40, 0, B(-5.6, 2.9, 1.45), B(0, 2.4, 1.4), 38, 0), ease: ease.out,
    setup() { lot(); }, update(c, u, t) { standing(c, t, P.stand, over(P.bothOut, { head: [0, 0, 8] })); K.expr(zoe, { eyes: 'squint', brows: 'worried', mouth: 'wavy', blush: 1 }); K.expr(mc, { eyes: 'smug', brows: 'raised', mouth: 'smugSmile' }); } });
  // M321 'Theo, from the bus window: "Dude. It was absolutely her."'
  shot(T('M321'), { cam: K.cam(W(-6.8, 3.4, 1.2), W(-4.4, 3.3, -1.6), 40, 4, W(-6.7, 3.4, 1.0), W(-4.4, 3.3, -1.6), 38, 4), ease: ease.out,
    setup() { lot(); }, update(c, u, t) { standing(c, t); theoWin(c, t); K.expr(theo, { eyes: 'half', brows: 'skeptical', mouth: 'smugOpen' }); } });
  // M322-M323 "And then she says your real name for the first time in four years. Her voice does something weird."
  shot(T('M322'), { cam: K.cam(B(-6.0, 2.6, 1.55), B(0, 2.5, 1.4), 36, 0, B(-5.6, 2.6, 1.50), B(0, 2.5, 1.4), 32, 0), ease: ease.inOutSine,
    setup() { lot(); }, update(c, u, t) { standing(c, t, P.stand, P.shy); K.look(zoe, K.head(mc)); K.look(mc, K.head(zoe)); K.expr(zoe, t > T('M323') ? { eyes: 'squint', brows: 'worried', mouth: 'wavy', blush: 1 } : { eyes: 'open', brows: 'worried', mouth: 'smile', blush: 1 }); K.expr(mc, { eyes: 'open', brows: 'raised', mouth: 'smile', blush: 0.6 }); } });
  // M324-M328 outro: crane up and away over the buses, subscribe button on the last line
  shot(T('M324'), { cam: K.cam(B(-5.8, 2.9, 1.65), B(0, 2.3, 1.0), 40, 0, W(10, 16, 24), W(-3, 1.0, -2), 44, -3), ease: ease.inOut,
    setup() { lot(); }, update(c, u, t) { standing(c, t, P.stand, P.shy); K.expr(zoe, { eyes: 'happy', brows: 'raised', mouth: 'smile', blush: 1 }); K.expr(mc, { eyes: 'happy', brows: 'raised', mouth: 'smile' }); theoWin(c, t, { shoulder_R: [30, 0, -140], elbow_R: [0, 0, -25] }); K.expr(theo, 'happy');
      const k = sm(seg(t, T('M328'), T('M328') + 0.5)); O.cta.style.opacity = k; O.cta.style.transform = `translateX(-50%) scale(${0.8 + 0.2 * k})`; c.look.fade = seg(t, H.timing.duration - 1.2, H.timing.duration - 0.1); } });
}
