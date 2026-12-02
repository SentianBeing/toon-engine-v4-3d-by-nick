// CHAPTER 5 (M151-M219): the arts & crafts shed (two piles, "it's a recipe"), lunch (Mason + the livestream plan),
// game three: Mafia at the bonfire. The deal behind the dining hall, roles, eyes closed, your "reads", Kayla out,
// Tyler out, final five, Theo calls it, Mason sat on his card, champion, the cheer team, the coma joke, Zoe fades.
import * as THREE from 'three';
import { P, V, PI, OX, sm } from './kit.js';
import { flat2D } from './kit.js';
import { makeRules2D } from './rules2d.js';
import { ease, seg, clamp01, over } from '../../director.js';
import { cyl, at } from '../../env/sets.js';

export default function (K, ctx, shot, H) {
  const { C, Pr, sets, O } = K, { T, at: atL, word } = H;
  const { mc, zoe, theo, mason, tyler, kayla, brooke, cheer1, cheer2, bandKid, grassGuy, director, dana } = C;
  const W = (x, y, z) => V(x, y, z), SX = OX.shed, Ws = (x, y, z) => V(SX + x, y, z), DX = OX.dining, Wd = (x, y, z) => V(DX + x, y, z);
  const ext = sets.ext, shed = sets.shed, BF = ext.bonfire;
  const gameCard = (c, u, a, b) => { O.game.querySelector('.a').textContent = a; O.game.querySelector('.b').textContent = b; const k = sm(seg(u, 0.02, 0.2)); O.game.style.opacity = k; O.game.style.transform = `translate(-50%,-50%) scale(${0.9 + 0.1 * k})`; };

  // ---------------------------------------------------------------- the shed
  const shedOn = (c, lamp = 1) => { K.stage('shed'); shed.lamp(lamp); shed.piles.forEach(p => p.visible = true); };
  const danaSort = (c, t, look = false) => { K.sit(dana, Ws(-0.2, 0, 0.75), PI, 1.07, { shoulder_R: [-60, 0, -10], elbow_R: [-50 + Math.sin(t * 5) * 12, 0, 0], shoulder_L: [-50, 0, 10], elbow_L: [-60, 0, 0], head: look ? [-10, 0, 0] : [24, 0, 0] }, t); K.expr(dana, look ? { eyes: 'open', brows: 'raised', mouth: 'o' } : { eyes: 'half', brows: 'neutral', mouth: 'flat' }); };
  const zoeShed = (c, t, at = Ws(0.9, 0, 0.9), rot = -2.6, pose = P.stand) => { K.put(zoe, at, rot, pose, { t }); K.ghost(zoe, t, 1); };
  const mcBrowse = (c, t, pose = { shoulder_R: [-70, 0, -10], elbow_R: [-40, 0, 0], head: [-6, 0, 0] }) => { K.put(mc, Ws(3.5, 0, 0.6), -PI / 2 + 0.5, pose, { t }); };
  // M151 "Zoe follows Dana to the arts and crafts shed." exterior: Dana carries the box into the shed, Zoe drifting after
  shot(T('M151'), { cam: K.cam([-2.6, 2.6, 1.6], [-9.0, 2.2, 4.8], 42, 2, [-3.0, 2.6, 1.8], [-10.0, 2.2, 4.4], 40, 2), ease: ease.lin,
    setup() { K.stage('ext', 'day'); }, update(c, u, t) { const t0 = T('M151') - 0.2; K.walk(dana, W(-4.5, 0, 6.8), W(-11.0, 0, 3.4), t0, t0 + 3.2, t, { hz: 5, extra: P.holdCard2 }); K.hold(Pr.box, dana, 'R', [0.18, -0.35, 0.25]); Pr.box.scale.setScalar(0.6);
      K.walk(zoe, W(-2.8, 0, 7.6), W(-9.6, 0, 4.0), t0 + 0.3, t0 + 3.4, t, { hz: 4, extra: P.float }); zoe.rootY = 0.25; zoe.J.root.position.y = 0.25; K.ghost(zoe, t, 1); K.expr(zoe, { eyes: 'half', brows: 'raised', mouth: 'smugSmile' }); K.expr(dana, 'neutral'); } });
  // M152-M153 "Two piles of cards. OK, and NEEDS REVIEW." high over the table, labels
  shot(T('M152'), { cam: K.cam(Ws(1.8, 3.6, -2.9), Ws(0, 1.7, -0.3), 42, 2, Ws(1.7, 3.5, -2.7), Ws(0, 1.7, -0.3), 40, 2), ease: ease.lin,
    setup(c) { shedOn(c); }, update(c, u, t) { Pr.box.scale.setScalar(1); danaSort(c, t); zoeShed(c, t); K.expr(zoe, { eyes: 'open', brows: 'raised', mouth: 'o', look: { x: 0, y: -1 } }); mcBrowse(c, t); } });
  // M154 "Zoe's card isn't in either." she flips through, frantic
  shot(T('M154'), { camF: () => K.med(zoe, { yaw: 20, pitch: 6, dist: 3.2, fov: 40, up: -0.45 }), ease: ease.out,
    setup(c) { shedOn(c); }, update(c, u, t) { danaSort(c, t); zoeShed(c, t, Ws(0.8, 0, 0.5), -2.8, { spine: [24, 0, 0], shoulder_R: [-60 + Math.sin(t * 12) * 20, 0, -10], elbow_R: [-20, 0, 0], shoulder_L: [-60 - Math.sin(t * 12) * 20, 0, 10], elbow_L: [-20, 0, 0], head: [20, 0, 0] }); K.expr(zoe, { eyes: 'wide', brows: 'worried', mouth: 'wavy', sweat: true }); mcBrowse(c, t); } });
  // M155 '"Why would yours need review, Zoe?"' you whisper from the shelves, pretending to look at yarn
  shot(T('M155'), { cam: K.cam(Ws(0.6, 2.6, 2.2), Ws(3.5, 2.5, 0.6), 40, 0, Ws(0.8, 2.6, 2.1), Ws(3.5, 2.5, 0.6), 38, 0), ease: ease.out,
    setup(c) { shedOn(c); }, update(c, u, t) { danaSort(c, t); zoeShed(c, t, Ws(2.8, 0, -1.4), 0.2); mcBrowse(c, t, { shoulder_R: [-60, 0, -10], elbow_R: [-60, 0, 0], head: [0, -20, 0] }); K.expr(mc, { eyes: 'half', brows: 'skeptical', mouth: 'smugOpen', look: { x: -1, y: 0 } }); } });
  // M156 "The ceiling light flickers." the green pendant stutters, Dana looks up
  shot(T('M156'), { cam: K.cam(Ws(2.8, 2.3, 2.6), Ws(-0.4, 3.0, -0.6), 44, -3, Ws(2.6, 2.3, 2.4), Ws(-0.4, 3.0, -0.6), 42, -3), ease: ease.lin,
    setup(c) { shedOn(c); }, update(c, u, t) { const f = Math.sin(t * 33) * Math.sin(t * 10.7) > 0 ? 1 : 0.1; shed.lamp(f); c.look.exposure = 0.9 + 0.12 * f; danaSort(c, t, true); zoeShed(c, t, Ws(2.8, 0, -1.4), 0.2, P.shy); K.expr(zoe, { eyes: 'squint', brows: 'worried', mouth: 'wavy', blush: 1 }); mcBrowse(c, t); } });
  // M157 '"It's a recipe."' Zoe, pink, not looking at you
  shot(T('M157'), { camF: () => K.med(zoe, { yaw: 45, pitch: 0, dist: 3.2, fov: 40, up: -0.45 }), ease: ease.out,
    setup(c) { shedOn(c); }, update(c, u, t) { danaSort(c, t); zoeShed(c, t, Ws(2.8, 0, -1.4), 0.2, over(P.crossArms, { head: [0, 30, 0] })); K.expr(zoe, { eyes: 'half', brows: 'worried', mouth: 'wavy', blush: 1, sweat: true, look: { x: 1, y: 0 } }); mcBrowse(c, t); } });

  // ---------------------------------------------------------------- lunch
  const lunch = (c, t) => { K.crowd('dining'); K.crowds.dining.setHidden(['2,1,2', '2,1,3', '2,-1,2', '2,-1,3']); K.sit(mason, sets.dining.seat(2, 1, -1.3), -PI / 2, 0.95, { shoulder_R: [-60, 0, 10], elbow_R: [-80, 0, 0], head: [4, 0, 0] }, t); K.sit(tyler, sets.dining.seat(2, -1, -1.3), PI / 2, 0.95, {}, t); K.sit(kayla, sets.dining.seat(2, -1, 0.0), PI / 2, 0.95, {}, t); K.hold(Pr.phone, mason, 'R', [0.04, -0.06, 0.1], [-1.2, 0, 0]); };
  // M158 "At lunch, Zoe finds out why." she drifts down the aisle, ears open
  shot(T('M158'), { cam: K.cam(Wd(9.5, 3.6, 6.6), Wd(5.6, 2.0, 0.0), 44, 2, Wd(9.2, 3.5, 6.2), Wd(5.6, 2.0, 0.0), 42, 2), ease: ease.lin,
    setup() { K.stage('dining'); }, update(c, u, t) { lunch(c, t); K.walk(zoe, Wd(8.6, 0, 6.0), Wd(8.6, 0, 0.2), T('M158') - 0.2, T('M159'), t, { hz: 4, extra: P.float }); zoe.rootY = 0.2; zoe.J.root.position.y = 0.2; K.ghost(zoe, t, 1); K.expr(zoe, { eyes: 'half', brows: 'raised', mouth: 'flat' }); K.expr(mason, 'smugTalk'); } });
  // M159 "Mason offered to help Dana sort." Mason, fake-polite, carrying the cards for Dana
  shot(T('M159'), { cam: K.two(mason, dana, { side: 1, fov: 40, extra: 0.6 }), ease: ease.lin,
    setup() { K.stage('dining'); }, update(c, u, t, s) { K.crowd('dining'); K.put(mason, Wd(-1.5, 0, -5.2), 0.9, P.holdCard2, { t }); K.put(dana, Wd(0.2, 0, -5.0), -1.6, P.stand, { t }); K.hold(Pr.card, mason, 'R', [0.1, -0.1, 0.1]); Pr.card.scale.set(1, 6, 1); K.expr(mason, { eyes: 'happy', brows: 'raised', mouth: 'smile' }); K.expr(dana, 'smile');
      s.cam = K.two(mason, dana, { side: 1, fov: 40, extra: 0.6 }); K.tag(c, 'help', mason, '"I\'ll help you sort!"', '😇', T('M159') + 0.3, '', 0.35); } });
  // M160-M161 "If he wins... reading Zoe's card on a livestream right before he crowns her. Zoe's Secret Confession."
  shot(T('M160'), { camF: () => K.med(mason, { yaw: 25, pitch: -4, dist: 3.6, fov: 40, up: -0.45 }), ease: ease.out,
    setup() { K.stage('dining'); }, update(c, u, t) { lunch(c, t); K.expr(mason, { eyes: 'smug', brows: 'cocky', mouth: 'smugOpen' }); K.expr(tyler, 'laughXD'); K.sit(zoe, sets.dining.seat(2, 1, 0.0), -PI / 2, 0.95, { head: [0, -40, 0] }, t); K.ghost(zoe, t, 1, 0); K.expr(zoe, { eyes: 'shrink', brows: 'high', mouth: 'flat' });
      if (t > T('M161')) K.worldTag(c, 'live', K.hand(mason).add(V(0, 0.6, 0)), '🔴 LIVE', "ZOE'S SECRET CONFESSION", T('M161'), 'warn', -4); } });
  // M162 '"Do you know how many views that is?"' Mason, phone up, grin
  shot(T('M162'), { camF: () => K.med(mason, { yaw: -10, pitch: 0, dist: 3.0, fov: 38, up: -0.4, roll: 4 }), ease: ease.out,
    setup() { K.stage('dining'); }, update(c, u, t) { lunch(c, t); K.sit(mason, sets.dining.seat(2, 1, -1.3), -PI / 2, 0.95, { shoulder_R: [-110, 0, -10], elbow_R: [-70, 0, 0], head: [-4, 0, 0] }, t); K.hold(Pr.phone, mason, 'R', [0.04, 0.0, 0.1], [0, 0, 0]); K.expr(mason, { eyes: 'sparkle', brows: 'cocky', mouth: 'grin' }); K.worldTag(c, 'views', K.head(mason, 0.8), '👁 1,000,000', '', T('M162') + 0.6, '', 5); } });

  // ---------------------------------------------------------------- the Mafia circle
  const N = 10, R0 = 3.4, ord = [mc, theo, brooke, cheer1, tyler, mason, kayla, bandKid, grassGuy, cheer2];
  const seat = i => { const a = PI / 2 + i * 2 * PI / N; return { p: W(BF.x + Math.cos(a) * R0, 0, BF.z + Math.sin(a) * R0), rot: Math.atan2(-Math.cos(a), -Math.sin(a)), a }; };
  const stools = []; for (let i = 0; i < N; i++) { const s = seat(i), m = cyl(0.42, 0.46, 0.6, '#6a4428', { seg: 10 }); m.position.set(s.p.x, 0.3, s.p.z); ext.root.add(m); m.visible = false; stools.push(m); }
  const SEATY = 0.6;
  const out = new Set();
  const circle = (c, t, { gone = [], extra = {}, eyes = null } = {}) => {
    K.crowd('bonfire'); stools.forEach(m => m.visible = true);
    ord.forEach((ch, i) => { if (gone.includes(ch)) { ch.root.visible = false; return; } const s = seat(i); K.sit(ch, s.p, s.rot, SEATY, extra[ch.key] || { shoulder_L: [-30, 0, -6], shoulder_R: [-30, 0, 6], elbow_L: [-60, 0, 0], elbow_R: [-60, 0, 0] }, t); if (eyes) K.expr(ch, eyes(ch)); });
  };
  const offStools = () => stools.forEach(m => m.visible = false);
  // telephoto across the fire onto seat i (flames soft in the foreground, like the reference)
  let acrossHide = null;
  const across = (i, { fov = 26, up = 0.0, lat = 0.0, tUp = -0.35 } = {}) => { up += 1.5; lat = lat + 1.3; return across0(i, fov, up, lat, tUp); };
  const across0 = (i, fov, up, lat, tUp) => { const s = seat(i), o = seat((i + N / 2) % N); const f = s.p.clone().add(V(0, 2.4 + tUp, 0)); const right = new THREE.Vector3(Math.cos(o.a + PI / 2), 0, Math.sin(o.a + PI / 2)); const dir = s.p.clone().sub(o.p).normalize();
    const p0 = o.p.clone().add(V(0, 2.5 + up, 0)).addScaledVector(dir, -0.6).addScaledVector(right, lat); return K.cam(p0, f, fov, 0, p0.clone().addScaledVector(dir, 0.5), f, fov - 1, 0); };
  const hideOpp = i => { const ch = ord[(i + N / 2) % N]; ch.root.visible = false; };
  const cards = (list, held = true) => list.forEach((ch, j) => { const r = Pr.roles[j]; r.visible = true; K.hold(r, ch, 'R', [0.02, -0.1, 0.12], [-1.0, 0, 0]); });
  const mafiaFace = { eyes: 'half', brows: 'cocky', mouth: 'smugSmile' };
  // M163-M166 "Game three. The finale. Thursday night. Mafia, at the bonfire." big night wide + card
  shot(T('M163'), { cam: K.cam([9.5, 9.5, 6.5], [0, 1.2, -6.5], 42, -3, [8, 8.5, 5.5], [0, 1.2, -6.5], 40, -2), ease: ease.lin,
    setup() { K.stage('ext', 'night'); }, update(c, u, t) { circle(c, t, { eyes: ch => 'smile' }); K.put(director, W(BF.x + 1.4, 0, BF.z - 4.6), 0, P.stand, { t }); gameCard(c, u, t > T('M166') ? 'MAFIA · AT THE BONFIRE' : t > T('M165') ? 'THURSDAY NIGHT' : 'GAME THREE', 'THE FINALE'); } });
  // M167-M169 "Everyone gets a secret role. A few are the Mafia. Everyone else has to figure out who's lying." director hands out cards
  shot(T('M167'), { cam: K.cam([BF.x + 5.8, 5.6, BF.z + 1.4], [BF.x, 1.4, BF.z], 44, 2, [BF.x + 5.4, 5.3, BF.z + 1.2], [BF.x, 1.4, BF.z], 42, 2), ease: ease.lin,
    setup() { K.stage('ext', 'night'); }, update(c, u, t) { circle(c, t, { eyes: ch => ({ eyes: 'open', brows: 'raised', mouth: 'smile', look: { x: 0, y: -1 } }) }); const a = PI / 2 + 0.3 + u * 2.4; K.put(director, W(BF.x + Math.cos(a) * 2.5, 0, BF.z + Math.sin(a) * 2.5), a + PI / 2, P.holdCard, { t }); K.expr(director, 'smile');
      cards(ord.slice(0, Math.min(N, 1 + Math.floor(u * 10)))); if (t > T('M168')) K.screenTag(c, 'maf', -0.45, 0.6, 'MAFIA × 3', '', T('M168'), 'warn', -4); if (t > T('M169')) K.screenTag(c, 'liar', 0.45, 0.6, "WHO'S LYING?", '', T('M169'), '', 4); } });
  // M170 "Whoever wins Mafia wins the Senior Cup." the trophy on the stage behind the fire
  shot(T('M170'), { cam: K.cam([1.6, 1.5, -5.0], [0.2, 2.2, -11.0], 40, 3, [1.4, 1.5, -5.6], [0.2, 2.2, -11.0], 38, 3), ease: ease.out,
    setup() { K.stage('ext', 'night'); }, update(c, u, t) { offStools(); Pr.trophy.visible = true; Pr.trophy.position.set(0.2, 0.92, -10.6); Pr.trophy.scale.setScalar(1.5); K.worldTag(c, 'cup', V(0.2, 3.4, -10.6), 'SENIOR CUP 🏆', '+ $800', T('M170') + 0.3, 'warn', 3); } });
  // M171 "Before the game, you find Mason behind the dining hall." night, behind the mess cabin
  const BH = W(-13.0, 0, 5.2);
  const deal = (c, t, mP = P.crossArms, cP = P.stand) => { K.put(mc, BH.clone().add(V(0.9, 0, 0)), -PI / 2, cP, { t }); K.put(mason, BH.clone().add(V(-0.9, 0, 0)), PI / 2, mP, { t }); };
  shot(T('M171'), { cam: K.cam([-9.4, 2.6, 1.6], [-13.0, 2.2, 5.2], 42, 3, [-9.8, 2.6, 1.9], [-13.0, 2.2, 5.2], 40, 3), ease: ease.lin,
    setup() { K.stage('ext', 'night'); }, update(c, u, t) { offStools(); K.walk(mc, W(-9.0, 0, 3.0), BH.clone().add(V(0.9, 0, 0)), T('M171') - 0.2, T('M171') + 2.2, t, { hz: 5 }); K.put(mason, BH.clone().add(V(-0.9, 0, 0)), PI / 2, P.crossArms, { t }); K.expr(mason, { eyes: 'half', brows: 'cocky', mouth: 'smugSmile' }); K.expr(mc, { eyes: 'half', brows: 'flat', mouth: 'flat' }); } });
  // M172 '"You have Zoe's card," you say.'  M173 the deal offer   M174 "Deal"   M175 "Break it..."
  shot(T('M172'), { cam: K.cam(BH.clone().add(V(1.7, 2.5, -3.9)), BH.clone().add(V(0.3, 2.2, 0)), 40, 2, BH.clone().add(V(1.5, 2.5, -3.7)), BH.clone().add(V(0.3, 2.2, 0)), 38, 2), ease: ease.out,
    setup() { K.stage('ext', 'night'); }, update(c, u, t, s) { offStools(); deal(c, t); K.expr(mc, { eyes: 'half', brows: 'flat', mouth: 'flat' }); } });
  shot(T('M173'), { camF: () => K.med(mc, { yaw: 30, pitch: 0, dist: 3.4, fov: 40, up: -0.45 }), ease: ease.out,
    setup() { K.stage('ext', 'night'); }, update(c, u, t) { offStools(); deal(c, t, P.crossArms, over(P.talkR, { shoulder_R: [-50, 0, -10] })); K.expr(mc, { eyes: 'half', brows: 'skeptical', mouth: 'smugOpen' }); } });
  shot(T('M174'), { cam: K.cam(BH.clone().add(V(-1.7, 2.5, -3.9)), BH.clone().add(V(-0.3, 2.2, 0)), 40, -2, BH.clone().add(V(-1.5, 2.5, -3.7)), BH.clone().add(V(-0.3, 2.2, 0)), 38, -2), ease: ease.out,
    setup() { K.stage('ext', 'night'); }, update(c, u, t, s) { offStools(); deal(c, t, P.stand); K.expr(mason, { eyes: 'smug', brows: 'cocky', mouth: 'smugGrin' }); } });
  shot(T('M175'), { camF: () => K.med(mason, { yaw: 50, pitch: -6, dist: 3.4, fov: 40, up: -0.45, roll: -4 }), ease: ease.out,
    setup() { K.stage('ext', 'night'); }, update(c, u, t) { offStools(); deal(c, t, over(P.pointR, { shoulder_R: [-80, 0, -10] })); K.expr(mason, { eyes: 'angryEye', brows: 'angry', mouth: 'smugOpen' }); } });
  // M176-M177 "He hands it over. Nine folds." the folded card passes hand to hand, tag
  shot(T('M176'), { cam: K.cam(BH.clone().add(V(0.3, 2.7, 2.6)), BH.clone().add(V(0, 2.0, 0.2)), 38, 0, BH.clone().add(V(0.3, 2.65, 2.4)), BH.clone().add(V(0, 2.0, 0.2)), 36, 0), ease: ease.out,
    setup() { K.stage('ext', 'night'); }, update(c, u, t) { offStools(); const k = sm(seg(u, 0.1, 0.5)); deal(c, t, { shoulder_R: [-62, 0, 6], elbow_R: [-15, 0, 0] }, { shoulder_R: [-62 * k, 0, -6], elbow_R: [-15, 0, 0] }); K.hold(Pr.card, k < 0.6 ? mason : mc, 'R', [0, -0.12, 0.06]);
      K.expr(mc, { eyes: 'half', brows: 'neutral', mouth: 'flat' }); if (t > T('M177')) K.worldTag(c, 'nine', K.hand(mc).add(V(0, 0.45, 0)), 'NINE FOLDS', '', T('M177'), 'warn', 4); } });
  // M178 "Zoe watches every role card get handed out." Zoe behind the players, leaning in
  shot(T('M178'), { cam: across(7, { fov: 30, up: 0.6 }), ease: ease.lin,
    setup() { K.stage('ext', 'night'); }, update(c, u, t) { circle(c, t, { eyes: ch => ({ eyes: 'open', brows: 'neutral', mouth: 'flat', look: { x: 0, y: -1 } }) }); hideOpp(7); cards(ord); const s = seat(2); K.put(zoe, s.p.clone().add(V(Math.cos(s.a) * 1.4, 0, Math.sin(s.a) * 1.4)), s.rot, { spine: [20, 0, 0], head: [16, 0, 0] }, { t }); K.ghost(zoe, t, 1); K.expr(zoe, { eyes: 'half', brows: 'raised', mouth: 'smugSmile', look: { x: 0, y: -1 } }); } });
  // M179 "When everyone closes their eyes, she watches Mason, Tyler, and Kayla pick victims." heads down, three open
  shot(T('M179'), { cam: across(5, { fov: 32, up: 0.8 }), ease: ease.lin,
    setup() { K.stage('ext', 'night'); }, update(c, u, t) { const maf = [mason, tyler, kayla]; circle(c, t, { eyes: ch => maf.includes(ch) ? { eyes: 'smug', brows: 'cocky', mouth: 'smugSmile' } : { eyes: 'closed', brows: 'neutral', mouth: 'flat' }, extra: Object.fromEntries(ord.filter(ch => !maf.includes(ch)).map(ch => [ch.key, { head: [26, 0, 0], neck: [10, 0, 0], shoulder_L: [-30, 0, -6], shoulder_R: [-30, 0, 6], elbow_L: [-60, 0, 0], elbow_R: [-60, 0, 0] }])) }); hideOpp(5);
      K.sit(mason, seat(5).p, seat(5).rot, SEATY, { shoulder_R: [-80, 0, -10], elbow_R: [-5, 0, 0], head: [0, 0, 0] }, t); const s = seat(5); K.put(zoe, s.p.clone().add(V(Math.cos(s.a) * 1.3 + 0.8, 0, Math.sin(s.a) * 1.3)), s.rot, { head: [10, 20, 0] }, { t }); K.ghost(zoe, t, 1); K.expr(zoe, { eyes: 'wide', brows: 'raised', mouth: 'o' }); c.look.exposure = 0.85; } });
  // M180-M181 "You can't just say, 'I know.' So you perform." you, steepled fingers, detective mode
  shot(T('M180'), { cam: across(0, { fov: 26 }), ease: ease.out,
    setup() { K.stage('ext', 'night'); }, update(c, u, t) { circle(c, t, { eyes: ch => 'neutral' }); hideOpp(0); K.sit(mc, seat(0).p, seat(0).rot, SEATY, { shoulder_L: [-70, 0, -30], elbow_L: [-100, 0, 0], shoulder_R: [-70, 0, 30], elbow_R: [-100, 0, 0], head: [6, 0, 0] }, t); K.expr(mc, t > T('M181') ? { eyes: 'smug', brows: 'skeptical', mouth: 'smugSmile' } : { eyes: 'half', brows: 'flat', mouth: 'flat' }); if (t > T('M181')) K.tag(c, 'perf', mc, '🎭 PERFORMANCE MODE', '', T('M181'), '', 0.4); } });
  // M182-M183 your read on Kayla: she touches her ear twice (insert)
  shot(T('M182'), { cam: across(0, { fov: 26, lat: 0.3 }), ease: ease.out,
    setup() { K.stage('ext', 'night'); }, update(c, u, t) { circle(c, t, { eyes: ch => 'neutral' }); hideOpp(0); K.sit(mc, seat(0).p, seat(0).rot, SEATY, over(P.pointR, { shoulder_R: [-85, 25, -6] }), t); K.expr(mc, { eyes: 'half', brows: 'skeptical', mouth: 'smugOpen' }); } });
  shot(atL('M182', 0.45), { cam: across(6, { fov: 24 }), ease: ease.out,
    setup() { K.stage('ext', 'night'); }, update(c, u, t) { circle(c, t, { eyes: ch => 'neutral' }); hideOpp(6); const tap = Math.max(0, Math.sin((t - atL('M182', 0.45)) * 8)); K.sit(kayla, seat(6).p, seat(6).rot, SEATY, { shoulder_R: [-120, 0, -40], elbow_R: [-120 - tap * 10, 0, 0], head: [0, 0, -10 * tap] }, t); K.expr(kayla, { eyes: 'open', brows: 'worried', mouth: 'smile', sweat: true }); K.worldTag(c, 'ear', K.head(kayla, 0.75), 'EAR TOUCH ×2', '', atL('M182', 0.5), 'warn', 4); } });
  // M184-M185 "Kayla's Mafia. Out." she flips her card: MAFIA, stands up and leaves
  shot(T('M184'), { cam: across(6, { fov: 30, up: 0.4 }), ease: ease.out,
    setup() { K.stage('ext', 'night'); }, update(c, u, t) { circle(c, t, { eyes: ch => ch === kayla ? 'annoyed' : 'shocked' }); hideOpp(6); const r = Pr.roles[0]; K.sit(kayla, seat(6).p, seat(6).rot, SEATY, { shoulder_R: [-120, 0, -10], elbow_R: [-30, 0, 0] }, t); K.hold(r, kayla, 'R', [0, 0.12, 0.08], [0, 0, 0]); r.visible = true; if (t > T('M185')) K.worldTag(c, 'out1', K.head(kayla, 0.8), 'OUT', '', T('M185'), 'warn', -6); } });
  // M186 your read on Tyler: never looks at Mason (insert of Tyler looking anywhere but)
  shot(T('M186'), { cam: across(0, { fov: 26, lat: -0.3 }), ease: ease.out,
    setup() { K.stage('ext', 'night'); }, update(c, u, t) { circle(c, t, { gone: [kayla], eyes: ch => 'neutral' }); hideOpp(0); K.sit(mc, seat(0).p, seat(0).rot, SEATY, over(P.pointR, { shoulder_R: [-85, -10, -6] }), t); K.expr(mc, { eyes: 'half', brows: 'skeptical', mouth: 'smugOpen' }); } });
  shot(atL('M186', 0.5), { cam: across(4, { fov: 24 }), ease: ease.out,
    setup() { K.stage('ext', 'night'); }, update(c, u, t) { circle(c, t, { gone: [kayla], eyes: ch => 'neutral' }); hideOpp(4); K.sit(tyler, seat(4).p, seat(4).rot, SEATY, { head: [-10, -40, 0] }, t); K.expr(tyler, { eyes: 'half', brows: 'worried', mouth: 'wavy', sweat: true, look: { x: -1, y: 0.6 } }); K.worldTag(c, 'look', K.head(tyler, 0.8), '0 LOOKS AT MASON', '', atL('M186', 0.55), 'warn', 4); } });
  // M187-M188 "Tyler's Mafia. Out."
  shot(T('M187'), { cam: across(4, { fov: 30, up: 0.4 }), ease: ease.out,
    setup() { K.stage('ext', 'night'); }, update(c, u, t) { circle(c, t, { gone: [kayla], eyes: ch => ch === tyler ? 'annoyed' : 'shocked' }); hideOpp(4); const r = Pr.roles[1]; K.sit(tyler, seat(4).p, seat(4).rot, SEATY, { shoulder_R: [-120, 0, -10], elbow_R: [-30, 0, 0] }, t); K.hold(r, tyler, 'R', [0, 0.12, 0.08], [0, 0, 0]); r.visible = true; if (t > T('M188')) K.worldTag(c, 'out2', K.head(tyler, 0.8), 'OUT', '', T('M188'), 'warn', 6); } });
  // M189-M190 "People whisper. How is he doing that?" the spectators lean in
  shot(T('M189'), { cam: K.cam([BF.x - 3.0, 5.0, BF.z + 8.6], [BF.x - 0.6, 1.8, BF.z + 2.2], 42, -3, [BF.x - 2.8, 4.9, BF.z + 8.2], [BF.x - 0.6, 1.8, BF.z + 2.2], 40, -3), ease: ease.lin,
    setup() { K.stage('ext', 'night'); K.crowds.bonfire.setExpr(() => 'ooh'); }, update(c, u, t) { circle(c, t, { gone: [kayla, tyler], eyes: ch => ({ eyes: 'wide', brows: 'raised', mouth: 'o' }) }); K.expr(mc, { eyes: 'half', brows: 'neutral', mouth: 'smugSmile' }); if (t > T('M190')) K.screenTag(c, 'how', 0, 0.6, '"how is he DOING that?"', '', T('M190'), '', -3); } });
  // M191-M193 "Final round. Five players left. Mason is one of them." wide high, only five on stools
  const final5 = [kayla, tyler, cheer1, grassGuy, cheer2];
  shot(T('M191'), { cam: K.cam([BF.x + 3.2, 7.4, BF.z + 6.4], [BF.x, 1.0, BF.z], 42, 6, [BF.x + 2.8, 6.8, BF.z + 5.8], [BF.x, 1.0, BF.z], 40, 8), ease: ease.lin,
    setup() { K.stage('ext', 'night'); K.crowds.bonfire.setExpr(() => 'neutral'); }, update(c, u, t) { circle(c, t, { gone: final5, eyes: ch => ({ eyes: 'half', brows: 'neutral', mouth: 'flat' }) }); stools.forEach((m, i) => m.visible = !final5.includes(ord[i])); K.screenTag(c, 'fr', 0, 0.62, 'FINAL ROUND', t > T('M192') ? '5 players left' : '', T('M191'), 'warn'); if (t > T('M193')) K.tag(c, 'mas', mason, 'MASON', '', T('M193'), 'warn', 0.4); } });
  // M194-M196 "He smiles at you across the fire. You promised. You don't say a word."
  shot(T('M194'), { cam: across(5, { fov: 24 }), ease: ease.out,
    setup() { K.stage('ext', 'night'); }, update(c, u, t) { circle(c, t, { gone: final5 }); hideOpp(5); K.expr(mason, { eyes: 'smug', brows: 'cocky', mouth: 'smugGrin' }); K.expr(mc, 'deadpan'); if (t > T('M195')) K.worldTag(c, 'prom', K.head(mason, 0.8), '"you promised"', '', T('M195'), '', -4); } });
  shot(T('M196'), { cam: across(0, { fov: 24 }), ease: ease.out,
    setup() { K.stage('ext', 'night'); }, update(c, u, t) { circle(c, t, { gone: final5 }); hideOpp(0); K.expr(mc, { eyes: 'half', brows: 'flat', mouth: 'flat' }); } });
  // M197 "You just look at Theo." your eyes slide right
  shot(T('M197'), { camF: () => K.med(theo, { yaw: 25, pitch: -6, dist: 4.2, fov: 40, up: -0.35 }), ease: ease.out,
    setup() { K.stage('ext', 'night'); }, update(c, u, t) { circle(c, t, { gone: final5 }); K.sit(mc, seat(0).p, seat(0).rot, SEATY, { head: [0, -30 * sm(seg(u, 0.2, 0.5)), 0], shoulder_L: [-30, 0, -6], shoulder_R: [-30, 0, 6], elbow_L: [-60, 0, 0], elbow_R: [-60, 0, 0] }, t); K.expr(mc, { eyes: 'half', brows: 'neutral', mouth: 'flat', look: { x: 1, y: 0 } }); K.expr(theo, { eyes: 'open', brows: 'raised', mouth: 'flat' }); } });
  // M198 "Theo stands up. 'It's Mason. He's been sweating since round two. And he's sitting on his role card.'"
  const inward = (i, d) => seat(i).p.clone().add(V(-Math.cos(seat(i).a) * d, 0, -Math.sin(seat(i).a) * d));
  shot(T('M198'), { cam: K.cam(inward(1, 2.6).add(V(0.5, 1.2, 0)), seat(1).p.clone().add(V(0, 2.7, 0)), 40, 5, inward(1, 2.4).add(V(0.5, 1.2, 0)), seat(1).p.clone().add(V(0, 2.8, 0)), 38, 6), ease: ease.out,
    setup() { K.stage('ext', 'night'); }, update(c, u, t) { circle(c, t, { gone: [...final5, theo] }); const s = seat(1); K.put(theo, s.p, s.rot, over(P.pointR, { shoulder_R: [-88, 30, -6] }), { t }); K.expr(theo, { eyes: 'angryEye', brows: 'angry', mouth: 'grit', sweat: true }); } });
  shot(atL('M198', 0.55), { cam: across(5, { fov: 28, up: 0.3 }), ease: ease.out,
    setup() { K.stage('ext', 'night'); }, update(c, u, t) { circle(c, t, { gone: [...final5, theo] }); hideOpp(5); K.put(theo, seat(1).p, seat(1).rot, P.pointR, { t }); K.expr(mason, { eyes: 'wide', brows: 'worried', mouth: 'wavy', sweat: true }); } });
  // M199-M201 "Mason looks down. He's sitting on his role card. He's out." insert: the card under him
  shot(T('M199'), { cam: K.cam(seat(5).p.clone().add(V(1.6, 1.4, 1.6)), seat(5).p.clone().add(V(0, 0.9, 0)), 36, 4, seat(5).p.clone().add(V(1.4, 1.35, 1.4)), seat(5).p.clone().add(V(0, 0.8, 0)), 34, 4), ease: ease.out,
    setup() { K.stage('ext', 'night'); }, update(c, u, t) { circle(c, t, { gone: [...final5, theo] }); K.put(theo, seat(1).p, seat(1).rot, P.pointR, { t }); K.sit(mason, seat(5).p, seat(5).rot, SEATY, { head: [34, 0, 0], neck: [14, 0, 0], shoulder_L: [-20, 0, -6], shoulder_R: [-20, 0, 6] }, t); K.expr(mason, { eyes: 'shrink', brows: 'high', mouth: 'o', look: { x: 0, y: -1 } });
      const r = Pr.roles[2]; r.visible = true; r.position.copy(seat(5).p).add(V(0.25, 0.63, 0.1)); r.rotation.set(-PI / 2, 0, 0.4); K.worldTag(c, 'sat', r.position.clone().add(V(0, 0.5, 0)), 'MAFIA 🃏', 'under his butt', T('M200'), 'warn', 4); if (t > T('M201')) K.screenTag(c, 'out3', 0.3, 0.55, 'OUT', '', T('M201'), 'warn', -6); } });
  // M202 "Your team wins." the circle erupts
  shot(T('M202'), { cam: K.cam([BF.x - 4.5, 2.6, BF.z + 6.0], [BF.x - 0.4, 2.2, BF.z + 2.8], 42, -4, [BF.x - 4.2, 2.6, BF.z + 5.6], [BF.x - 0.4, 2.2, BF.z + 2.8], 40, -5), ease: ease.lin,
    setup() { K.stage('ext', 'night'); K.crowds.bonfire.people.forEach(p => { p.expr = 'laugh'; p.hop = 0.12; }); }, update(c, u, t) { K.crowd('bonfire'); offStools(); [[mc, 0], [theo, 1], [brooke, 2], [bandKid, 7]].forEach(([ch, i], j) => { K.put(ch, seat(i).p, seat(i).rot, P.cheer, { t, y: Math.max(0, Math.sin(t * 8 + j)) * 0.22 }); K.expr(ch, 'happy'); }); } });
  // M203 "Mason grabs your arm. 'You said you wouldn't accuse me.'"
  const grab = (c, t) => { K.crowd('bonfire'); const p = W(BF.x - 4.4, 0, BF.z - 1.4); K.put(mc, p, PI * 0.85, P.stand, { t }); K.put(mason, p.clone().add(V(0.9, 0, -0.9)), -PI * 0.25, P.grabArm, { t }); };
  shot(T('M203'), { cam: K.cam(W(BF.x - 1.9, 3.0, BF.z + 0.9), W(BF.x - 3.6, 2.6, BF.z - 2.2), 42, -3), ease: ease.out,
    setup() { K.stage('ext', 'night'); K.crowds.bonfire.people.forEach(p => { p.expr = 'smile'; p.hop = 0; }); }, update(c, u, t, s) { offStools(); grab(c, t); K.expr(mason, { eyes: 'angryEye', brows: 'angry', mouth: 'grit' }); } });
  // M204 '"I didn't."' you, deadpan, the smallest smirk
  shot(T('M204'), { cam: K.cam(W(BF.x - 5.2, 3.0, BF.z - 5.2), W(BF.x - 3.6, 2.7, BF.z - 2.2), 38, 3, W(BF.x - 5.05, 3.0, BF.z - 4.95), W(BF.x - 3.6, 2.7, BF.z - 2.2), 36, 3), ease: ease.out,
    setup() { K.stage('ext', 'night'); }, update(c, u, t) { offStools(); grab(c, t); K.expr(mc, { eyes: 'smug', brows: 'flat', mouth: 'smugSmile' }); } });
  // M205-M207 "Senior Cup champion. $800. And tomorrow night, a crown." the director hands you the trophy, cash, crown tag
  shot(T('M205'), { cam: K.cam([BF.x + 3.4, 1.6, BF.z + 6.4], [BF.x + 0.4, 2.8, BF.z + 3.4], 40, 5, [BF.x + 3.1, 1.6, BF.z + 6.0], [BF.x + 0.4, 2.9, BF.z + 3.4], 38, 6), ease: ease.out,
    setup() { K.stage('ext', 'night'); K.crowds.bonfire.people.forEach(p => { p.expr = 'laugh'; p.hop = 0.1; }); }, update(c, u, t) { K.crowd('bonfire'); offStools(); const p = seat(0).p; K.put(mc, p, PI, { shoulder_R: [-168, 0, -12], elbow_R: [-8, 0, 0], shoulder_L: [-60, 0, 20], elbow_L: [-60, 0, 0], head: [-8, 0, 0] }, { t }); K.holdW(Pr.trophy, mc, 'R', [0, 0.08, 0], [0, 0.3, 0]); Pr.trophy.scale.setScalar(1); K.expr(mc, { eyes: 'happy', brows: 'raised', mouth: 'grin' });
      if (t > T('M206')) { K.hold(Pr.cash, mc, 'L', [0, 0.02, 0.06]); K.screenTag(c, 'cash', -0.45, 0.6, '$800', '', T('M206'), 'warn', -4); } K.screenTag(c, 'champ', 0, 0.75, 'SENIOR CUP CHAMPION', '', T('M205'), ''); if (t > T('M207')) K.screenTag(c, 'crown', 0.45, 0.6, '👑 tomorrow night', '', T('M207'), '', 4); } });
  // M208-M209 "The cheer team surrounds you. Brooke plays with your hoodie string and asks who you're crowning."
  const CT = W(BF.x + 4.8, 0, BF.z - 1.6);
  const BRK = CT.clone().add(V(0.9, 0, -0.6));
  const cheerRing = (c, t) => { K.crowd('bonfire'); offStools(); K.put(mc, CT, PI / 2, P.stand, { t }); K.put(brooke, BRK, Math.atan2(-0.9, 0.6), { shoulder_R: [-70, 0, 10], elbow_R: [-80 + Math.sin(t * 4) * 15, 0, 0], head: [4, 0, 10] }, { t }); K.put(cheer1, CT.clone().add(V(-0.6, 0, -0.95)), 0.6, P.handsHips, { t }); K.put(cheer2, CT.clone().add(V(-0.4, 0, 0.95)), 2.4, P.shy, { t }); };
  shot(T('M208'), { cam: K.cam(CT.clone().add(V(3.6, 2.6, 0.9)), CT.clone().add(V(0.3, 2.3, -0.1)), 42, 3, CT.clone().add(V(3.3, 2.6, 0.8)), CT.clone().add(V(0.3, 2.3, -0.1)), 40, 3), ease: ease.lin,
    setup() { K.stage('ext', 'night'); K.crowds.bonfire.people.forEach(p => { p.expr = 'smile'; p.hop = 0; }); }, update(c, u, t) { cheerRing(c, t); [brooke, cheer1, cheer2].forEach(ch => K.expr(ch, { eyes: 'happy', brows: 'raised', mouth: 'smile', blush: 0.8 })); K.expr(mc, { eyes: 'shrink', brows: 'high', mouth: 'smile', blush: 0.6 }); if (t > T('M209')) K.tag(c, 'who', brooke, '"Sooo... who are you crowning?"', '', atL('M209', 0.4), '', 0.3); } });
  // M210-M211 "And you love it. Four years of being Pumpkin, and now girls are fighting over you."
  shot(T('M210'), { cam: K.cam(CT.clone().add(V(4.2, 3.0, 2.6)), CT.clone().add(V(0, 2.4, 0)), 40, 0, CT.clone().add(V(4.0, 3.0, 2.5)), CT.clone().add(V(0, 2.4, 0)), 38, 0), ease: ease.out,
    setup() { K.stage('ext', 'night'); }, update(c, u, t) { cheerRing(c, t); K.expr(mc, { eyes: 'sparkle', brows: 'cocky', mouth: 'smugGrin', blush: 0.6 }); if (t > T('M211')) { K.put(cheer1, CT.clone().add(V(-0.6, 0, -0.95)), 0.6, P.pointR, { t }); K.put(cheer2, CT.clone().add(V(-0.4, 0, 0.95)), 2.4, P.crossArms, { t }); K.expr(cheer1, 'annoyed'); K.expr(cheer2, 'annoyed'); K.tag(c, 'fight', mc, 'GIRLS. FIGHTING. OVER YOU.', '', T('M211') + 0.6, 'warn', 0.45, 4); } } });
  // M212 '"What about Zoe?" Brooke asks. "Everyone thought you'd pick Zoe."' (Zoe herself drifts in behind Brooke)
  shot(T('M212'), { cam: K.cam(CT.clone().add(V(3.0, 4.4, 2.4)), CT.clone().add(V(0.4, 2.2, -0.3)), 42, 0, CT.clone().add(V(2.8, 4.4, 2.2)), CT.clone().add(V(0.4, 2.2, -0.3)), 40, 0), ease: ease.out,
    setup() { K.stage('ext', 'night'); }, update(c, u, t) { cheerRing(c, t); K.expr(brooke, { eyes: 'open', brows: 'raised', mouth: 'smile', blush: 0.5 }); } });
  // M213-M214 "You should say something real. You go for the laugh." you hesitate, then the grin
  shot(T('M213'), { camF: () => K.med(mc, { yaw: 25, pitch: -4, dist: 4.4, fov: 40, up: -0.4 }), ease: ease.out,
    setup() { K.stage('ext', 'night'); }, update(c, u, t) { cheerRing(c, t); K.expr(mc, t > T('M214') ? { eyes: 'smug', brows: 'cocky', mouth: 'smugGrin' } : { eyes: 'half', brows: 'worried', mouth: 'flat' }); } });
  // M215 '"Zoe? She's in a coma. She's not exactly campaigning."'
  shot(T('M215'), { cam: K.cam(CT.clone().add(V(4.0, 3.0, 3.8)), CT.clone().add(V(0.3, 2.3, -0.1)), 40, 2, CT.clone().add(V(3.8, 3.0, 3.6)), CT.clone().add(V(0.3, 2.3, -0.1)), 38, 2), ease: ease.lin,
    setup() { K.stage('ext', 'night'); }, update(c, u, t) { cheerRing(c, t); K.put(mc, CT, PI / 2, over(P.shrug, { head: [0, 0, -6] }), { t }); K.expr(mc, { eyes: 'smug', brows: 'raised', mouth: 'smugOpen' }); [brooke, cheer1, cheer2].forEach(ch => K.expr(ch, { eyes: 'open', brows: 'raised', mouth: 'o' })); } });
  // M216 "Everyone laughs."
  shot(T('M216'), { cam: K.cam(CT.clone().add(V(3.0, 2.4, 1.8)), CT.clone().add(V(0.2, 2.2, -0.2)), 44, -4, CT.clone().add(V(2.8, 2.4, 1.6)), CT.clone().add(V(0.2, 2.2, -0.2)), 42, -5), ease: ease.lin, shake: () => 0.006,
    setup() { K.stage('ext', 'night'); K.crowds.bonfire.people.forEach(p => { p.expr = 'laugh'; p.hop = 0.06; }); }, update(c, u, t) { cheerRing(c, t); [brooke, cheer1, cheer2].forEach((ch, i) => { K.put(ch, ch.root.position, ch.root.rotation.y, P.laughBend, { t }); K.expr(ch, 'laughXD'); }); K.put(mc, CT, PI / 2, P.laughBend, { t }); K.expr(mc, 'laughXD'); } });
  // M217 "Behind Brooke, Zoe is standing very still." over your shoulder: laughing Brooke, Zoe behind her, still
  const ZB = CT.clone().add(V(3.0, 0, -2.0)), ZR = Math.atan2(-3.0, 2.0);
  shot(T('M217'), { cam: K.cam(CT.clone().add(V(-0.8, 3.0, -1.4)), ZB.clone().add(V(0, 2.4, 0)), 34, 0, CT.clone().add(V(-0.6, 3.0, -1.45)), ZB.clone().add(V(0, 2.5, 0)), 30, 0), ease: ease.inOutSine,
    setup() { K.stage('ext', 'night'); K.crowds.bonfire.people.forEach(p => { p.expr = 'smile'; p.hop = 0; }); }, update(c, u, t) { cheerRing(c, t); cheer1.root.visible = false; cheer2.root.visible = false; K.put(brooke, BRK, Math.atan2(-0.9, 0.6), P.laughBend, { t }); K.expr(brooke, 'laughXD'); K.put(zoe, ZB, ZR, P.stand, { t, idle: 0 }); K.ghost(zoe, t, 0.9); K.expr(zoe, { eyes: 'open', brows: 'flat', mouth: 'flat' }); c.look.sat = 0.85; } });
  // M218 '"Have fun, Pumpkin," she says.' close-ish on Zoe, a small hurt smile
  shot(T('M218'), { cam: K.cam(CT.clone().add(V(1.0, 2.7, 0.7)), ZB.clone().add(V(0, 2.55, 0)), 34, 0, CT.clone().add(V(1.1, 2.7, 0.5)), ZB.clone().add(V(0, 2.55, 0)), 32, 0), ease: ease.out,
    setup() { K.stage('ext', 'night'); }, update(c, u, t) { cheerRing(c, t); K.put(zoe, ZB, ZR, P.stand, { t, idle: 0 }); K.ghost(zoe, t, 0.85); K.expr(zoe, { eyes: 'sadEye', brows: 'worried', mouth: 'smile' }); c.look.sat = 0.75; } });
  // M219 "And she fades out." same frame, she dissolves into the dark; motes rise
  shot(T('M219'), { cam: K.cam(CT.clone().add(V(0.0, 2.6, 0.6)), ZB.clone().add(V(0, 2.3, 0)), 38, 0, CT.clone().add(V(0.4, 2.65, 0.3)), ZB.clone().add(V(0, 2.3, 0)), 36, 0), ease: ease.lin,
    setup() { K.stage('ext', 'night'); }, update(c, u, t) { K.crowd('bonfire'); K.put(zoe, ZB, ZR, { head: [14, 0, 0] }, { t, idle: 0 }); K.ghost(zoe, t, 0.85 * (1 - sm(seg(u, 0.1, 0.8)))); K.expr(zoe, { eyes: 'closed', brows: 'worried', mouth: 'flat' }); c.look.sat = 0.65; } });
  // 2D game-rule explainers
  { const R2 = makeRules2D(H); for (const id of ['M167', 'M168', 'M169', 'M170', 'M179']) flat2D(K, shot, H, R2, id); }
}
