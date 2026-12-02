// CHAPTER 2 (M043-M086): the rules (only you, Theo walks through her, no touching, walls, flicker, fade + the
// hospital beep), the "recipe" confession, then back to the cross scene from the hook: "Does that matter?",
// scout not cheat, the bulb pops, "I HATE YOU", the pillow x5, the handshake, days until the bonfire: 4.
import * as THREE from 'three';
import { P, V, PI, OX, sm } from './kit.js';
import { ease, seg, clamp01, over } from '../../director.js';
import { glowSprite } from '../../env/sets.js';
import { bottleProp } from '../../env/camp2.js';
import { makeRules2D } from './rules2d.js';

export default function (K, ctx, shot, H) {
  const { C, Pr, sets, O } = K, { T, at, word } = H;
  const { mc, zoe, theo } = C;
  const cab = sets.cabin, CX = OX.cabin, Wc = (x, y, z) => V(CX + x, y, z);
  // ---- extras built once: the bulb's glow (on/off/flicker), glass burst, a cup on the footlocker, EKG overlay
  const bulbGlow = glowSprite('rgba(255,225,160,1)', 5.5); bulbGlow.position.set(0.6, 6.5 - 1.68, 0.5); cab.root.add(bulbGlow);
  const glass = []; for (let i = 0; i < 16; i++) { const g = glowSprite('rgba(255,240,200,1)', 0.12); g.userData = { a: i * 2.4, v: 0.8 + (i % 5) * 0.3 }; cab.root.add(g); glass.push(g); }
  const cup = bottleProp(); cup.position.set(-3.0, 1.16, -4.6); cab.root.add(cup);
  const setBulb = (k, t = 0) => { bulbGlow.visible = k > 0.01; bulbGlow.material.opacity = k; cab.bulb.material.color && cab.bulb.material.color.set(k > 0.3 ? '#fff4c8' : '#8a8678'); };
  const flick = (t, rate = 1) => (Math.sin(t * 37 * rate) * Math.sin(t * 11.3 * rate) > 0.05 ? 1 : 0.08);
  const burst = (k) => glass.forEach(g => { g.visible = k > 0 && k < 1; const tt = k * 0.9; g.position.set(0.6 + Math.cos(g.userData.a) * g.userData.v * tt, 6.5 - 1.68 - 3.5 * tt * tt, 0.5 + Math.sin(g.userData.a) * g.userData.v * tt); g.material.opacity = 1 - k; });
  const ov = document.getElementById('ov');
  const ekg = document.createElement('div'); ekg.style.cssText = 'position:absolute;right:5%;top:8%;width:34vh;height:20vh;background:#06140c;border:1vh solid #2a2e36;border-radius:1.5vh;opacity:0;pointer-events:none;box-shadow:0 1vh 0 rgba(0,0,0,.4)';
  ekg.innerHTML = '<canvas width="400" height="230" style="width:100%;height:100%"></canvas>'; ov.appendChild(ekg);
  const drawEkg = (t, beepAt) => { const c = ekg.querySelector('canvas'), x = c.getContext('2d'); x.fillStyle = '#06140c'; x.fillRect(0, 0, 400, 230); x.strokeStyle = 'rgba(80,255,140,0.15)'; x.lineWidth = 1; for (let i = 0; i < 400; i += 25) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 230); x.stroke(); }
    x.strokeStyle = '#5aff8a'; x.lineWidth = 4; x.beginPath(); for (let i = 0; i <= 400; i += 4) { const tt = t - (400 - i) / 160, ph = ((tt - beepAt) % 1.1 + 1.1) % 1.1, y = 140 - (ph < 0.06 ? ph / 0.06 * 90 : ph < 0.12 ? 90 - (ph - 0.06) / 0.06 * 130 : ph < 0.16 ? -40 + (ph - 0.12) / 0.04 * 40 : 0); i ? x.lineTo(i, y) : x.moveTo(i, y); } x.stroke();
    x.fillStyle = '#5aff8a'; x.font = '900 34px Nunito, Arial'; x.fillText('♥ 62', 280, 46); };

  // ---- blocking
  const SIT = Wc(-4.45, 0, -1.0), ZC = Wc(0.4, 0, 0.6), LOCK = Wc(-3.0, 0, -3.6);
  const mcSit = (c, t, extra = {}) => { K.sit(mc, SIT, PI / 2, 1.36, extra, t); };
  const zoeAt = (c, t, at = ZC, rot = -1.8, pose = P.stand, k = 1) => { K.put(zoe, at, rot, pose, { t, idle: 0.7 }); K.ghost(zoe, t, k); };
  const theoLock = (c, t, extra = {}) => { K.sit(theo, LOCK, PI * 0.15, 0.97, { shoulder_R: [-40, 0, 10], elbow_R: [-100, 0, 0], shoulder_L: [-40, 0, -10], elbow_L: [-100, 0, 0], head: [22, 0, 0], ...extra }, t); K.hold(Pr.phone, theo, 'R', [0.04, -0.06, 0.1], [-1.2, 0, 0]); };
  const cabin = (c) => { K.stage('cabin'); c.look.vig = 0.5; setBulb(0); burst(0); ekg.style.opacity = 0; };
  const R2 = makeRules2D(H);
  // 2D explainer beat: the canvas covers the 3D view; subtitles stay on top
  const flat = (id) => shot(T(id) + 0.0005, { flat: id, cam: K.cam(Wc(4.4, 4.2, 4.6), Wc(-1.6, 1.4, -1.0), 46, 0), ease: ease.lin, setup(c) { cabin(c); R2.show(true); }, update(c, u, t) { R2.draw(id, t); } });

  for (const id of ['M043', 'M044']) flat(id);
  // M045 "Theo walks right through her... strawberry shampoo." side wide, Theo crosses the room through her, sniffing
  shot(T('M045'), { cam: K.cam(Wc(0.6, 2.5, 5.2), Wc(0.2, 2.0, 0.4), 44, -2, Wc(0.2, 2.5, 4.9), Wc(0.2, 2.0, 0.4), 44, -2), ease: ease.lin,
    setup(c) { cabin(c); }, update(c, u, t) { mcSit(c, t); K.expr(mc, { eyes: 'wide', brows: 'raised', mouth: 'o' });
      const t0 = T('M045'); const k = K.walk(theo, Wc(-3.6, 0, 0.6), Wc(4.6, 0, 0.6), t0 + 0.2, t0 + 3.6, t, { extra: { head: [-10, 0, 0] } }); K.expr(theo, k > 0.45 ? { eyes: 'closed', brows: 'raised', mouth: 'cat' } : { eyes: 'half', brows: 'neutral', mouth: 'flat' });
      const through = Math.abs(theo.root.position.x - ZC.x) < 0.6; zoeAt(c, t, ZC, -0.2, over(P.stand, { shoulder_L: [-30, 0, 30], shoulder_R: [-30, 0, -30], head: [16, 0, 0] })); K.expr(zoe, through ? { eyes: 'wide', brows: 'high', mouth: 'Obig' } : { eyes: 'wide', brows: 'worried', mouth: 'o' });
      if (t > t0 + 2.4) K.tag(c, 'straw', theo, '"...strawberry shampoo?"', '🍓', t0 + 2.4, '', 0.35); } });
  for (const id of ['M046', 'M047', 'M048', 'M052']) flat(id);
  // ---- back in 3D for the actual scene beats (the pee question, the flicker, "Don't", the fade, the hospital beep)
  // M049 "...if ghosts have to pee." slow Dutch push on you, innocent; she freezes in the background
  shot(T('M049'), { camF: (c, u) => K.med(mc, { yaw: 32 - 10 * u, pitch: 3, dist: 3.6 - 0.7 * u, fov: 40, up: -0.4, roll: 7 }), ease: ease.lin,
    setup(c) { cabin(c); setBulb(1); }, update(c, u, t) { setBulb(1); mcSit(c, t, { head: [0, 0, 10], shoulder_R: [-40, 0, -6], elbow_R: [-80, 0, 0] }); K.expr(mc, { eyes: 'open', brows: 'raised', mouth: 'smile', look: { x: 1, y: 0 } });
      zoeAt(c, t, ZC, -1.6, P.stand); K.expr(zoe, t > word('M049', 'ghosts') ? { eyes: 'shrink', brows: 'high', mouth: 'o', blush: 0.6 } : { eyes: 'open', brows: 'neutral', mouth: 'smile' });
      if (t > word('M049', 'ghosts')) K.tag(c, 'pee', mc, '"do ghosts... have to pee?"', '', word('M049', 'ghosts'), '', 0.35); } });
  // M050 "Every bulb in the cabin flickers at once." low, hard Dutch wide; strobing bulb, shake, flash, she glows pink
  shot(T('M050'), { cam: K.cam(Wc(-1.6, 1.5, 5.0), Wc(-1.3, 2.1, -0.4), 46, -9, Wc(-1.65, 1.55, 4.7), Wc(-1.3, 2.1, -0.4), 44, -12), ease: ease.out, shake: () => 0.02,
    setup(c) { cabin(c); }, update(c, u, t) { const f = flick(t, 1.6); setBulb(f); c.look.exposure = 0.7 + 0.45 * f; c.look.flash = f > 0.5 ? 0.06 : 0; c.look.ca = 3.2; c.look.vig = 0.6;
      mcSit(c, t, { shoulder_L: [-100, 0, 20], elbow_L: [-90, 0, 0], shoulder_R: [-100, 0, -20], elbow_R: [-90, 0, 0], spine: [-10, 0, 0] }); K.expr(mc, { eyes: 'shrink', brows: 'high', mouth: 'D' });
      zoeAt(c, t, ZC, -1.6, over(P.stand, { shoulder_L: [-20, 0, 30], shoulder_R: [-20, 0, -30], elbow_L: [-90, 0, 0], elbow_R: [-90, 0, 0], head: [10, 0, 0] })); K.expr(zoe, { eyes: 'squint', brows: 'angry', mouth: 'grit', blush: 1 });
      K.screenTag(c, 'flk', 0.5, 0.5, 'FLICKER', '', T('M050') + 0.2, 'warn', 8); } });
  // M051 "Don't," she says. low-angle Dutch close on her, bulb still stuttering behind
  shot(T('M051'), { camF: (c, u) => K.med(zoe, { yaw: -18, pitch: -12, dist: 2.9 - 0.3 * u, fov: 40, up: -0.4, roll: 11 }), ease: ease.out,
    setup(c) { cabin(c); }, update(c, u, t) { const f = flick(t, 0.7); setBulb(f); c.look.exposure = 0.8 + 0.25 * f; c.look.vig = 0.55;
      zoeAt(c, t, ZC, -1.6, over(P.stand, { shoulder_R: [-80, 0, -10], elbow_R: [-30, 0, 0], head: [-6, 0, 0] })); K.expr(zoe, { eyes: 'angryEye', brows: 'angry', mouth: 'flat', blush: 1 }); mcSit(c, t); } });
  // M053 "She can feel it when it happens." on the footlocker, see-through, looking at her hands; slow push
  shot(T('M053'), { cam: K.cam(Wc(0.6, 2.3, -0.8), Wc(-2.9, 1.7, -3.6), 40, 3, Wc(0.1, 2.25, -1.3), Wc(-2.9, 1.7, -3.6), 36, 4), ease: ease.lin,
    setup(c) { cabin(c); }, update(c, u, t) { K.sit(zoe, LOCK, 0.6, 0.97, { shoulder_L: [-50, 0, -10], elbow_L: [-90, 0, 0], shoulder_R: [-50, 0, 10], elbow_R: [-90, 0, 0], head: [24, 0, 0] }, t); K.ghost(zoe, t, 0.55 - 0.15 * u); K.expr(zoe, { eyes: 'half', brows: 'worried', mouth: 'frown', look: { x: 0, y: -1 } }); } });
  // M054 "Somewhere in that hospital... a machine just beeped." medium on her, EKG pops in on the beep
  shot(T('M054'), { camF: () => K.med(zoe, { yaw: 15, pitch: 4, dist: 3.4, fov: 38, up: -0.35, roll: -4 }), ease: ease.out,
    setup(c) { cabin(c); }, update(c, u, t) { K.sit(zoe, LOCK, 0.6, 0.97, { head: [10, -10, 0] }, t); K.ghost(zoe, t, 0.4); K.expr(zoe, { eyes: 'half', brows: 'worried', mouth: 'flat' });
      const k = sm(seg(u, 0.3, 0.45)); ekg.style.opacity = k; drawEkg(t, word('M054', 'machine')); } });
  // M055 "My confession. It's in the box." two-shot, panic
  shot(T('M055'), { cam: K.cam(Wc(-2.4, 2.4, 4.6), Wc(-3.0, 2.0, -0.4), 42, 2, Wc(-2.5, 2.4, 4.3), Wc(-3.0, 2.0, -0.4), 40, 2), ease: ease.lin,
    setup(c) { cabin(c); }, update(c, u, t) { mcSit(c, t); K.expr(mc, { eyes: 'open', brows: 'raised', mouth: 'flat' }); zoeAt(c, t, Wc(-1.6, 0, 0.4), -1.3, { shoulder_L: [-140, 0, 30], elbow_L: [-70, 0, 0], shoulder_R: [-140, 0, -30], elbow_R: [-70, 0, 0], head: [6, 0, 0] }); K.expr(zoe, { eyes: 'wide', brows: 'worried', mouth: 'wavy' }); } });
  // M056 "On Friday... I'll actually die." she paces, hands in hair
  shot(T('M056'), { cam: K.cam(Wc(4.2, 2.8, 2.2), Wc(-0.6, 2.0, -0.4), 44, 3, Wc(3.9, 2.8, 2.0), Wc(-0.6, 2.0, -0.4), 42, 3), ease: ease.lin,
    setup(c) { cabin(c); }, update(c, u, t) { mcSit(c, t); K.expr(mc, { eyes: 'half', brows: 'raised', mouth: 'flat' }); const t0 = T('M056'), ph = ((t - t0) / 1.6) % 2, a = ph < 1 ? ph : 2 - ph;
      K.put(zoe, Wc(-2.6 + a * 4.0, 0, 0.4), ph < 1 ? PI / 2 : -PI / 2, over(P.walkA, { shoulder_L: [-150, 0, 40], elbow_L: [-90, 0, 0], shoulder_R: [-150, 0, -40], elbow_R: [-90, 0, 0] }), { t, idle: 0 }); K.ghost(zoe, t, 1); K.expr(zoe, { eyes: 'squint', brows: 'worried', mouth: 'Obig' }); } });
  // M057 "Like, again." she stops dead, deadpan
  shot(T('M057'), { camF: () => K.med(zoe, { yaw: 0, pitch: 0, dist: 3.0, fov: 38, up: -0.45 }), ease: ease.out,
    setup(c) { cabin(c); }, update(c, u, t) { zoeAt(c, t, Wc(0.2, 0, 0.4), 0.3, P.stand); K.expr(zoe, { eyes: 'lidded', brows: 'flat', mouth: 'flat' }); } });
  // M058 "What does it say?" you, medium
  shot(T('M058'), { camF: () => K.med(mc, { yaw: 30, pitch: 0, dist: 3.4, fov: 40, up: -0.4 }), ease: ease.out,
    setup(c) { cabin(c); }, update(c, u, t) { mcSit(c, t, { head: [0, 0, -6] }); K.expr(mc, { eyes: 'open', brows: 'skeptical', mouth: 'smile' }); zoeAt(c, t, Wc(-1.4, 0, 0.6), -1.8); } });
  // M059 "Nothing." she spins away, arms crossed
  shot(T('M059'), { camF: () => K.med(zoe, { yaw: 40, pitch: 0, dist: 3.2, fov: 40, up: -0.45 }), ease: ease.out,
    setup(c) { cabin(c); }, update(c, u, t) { zoeAt(c, t, Wc(-1.4, 0, 0.6), -1.8 + 2.4 * sm(seg(u, 0, 0.3)), P.crossArms); K.expr(zoe, { eyes: 'closed', brows: 'raised', mouth: 'flat' }); } });
  // M060 '"Zoe."' you, flat
  shot(T('M060'), { camF: () => K.med(mc, { yaw: -10, pitch: 0, dist: 3.0, fov: 38, up: -0.4 }), ease: ease.out,
    setup(c) { cabin(c); }, update(c, u, t) { mcSit(c, t); K.expr(mc, 'unimpressed'); zoeAt(c, t, Wc(-1.4, 0, 0.6), 0.6, P.crossArms); } });
  // M061 "It's a recipe." she peeks back, sweating, pink: a terrible lie
  shot(T('M061'), { camF: () => K.med(zoe, { yaw: -30, pitch: 0, dist: 3.0, fov: 40, up: -0.45, roll: -4 }), ease: ease.out,
    setup(c) { cabin(c); }, update(c, u, t) { zoeAt(c, t, Wc(-1.4, 0, 0.6), 0.6, over(P.crossArms, { head: [0, -30, 0] })); K.expr(zoe, { eyes: 'half', brows: 'worried', mouth: 'wavy', blush: 1, sweat: true, look: { x: -1, y: 0 } }); K.worldTag(c, 'lie', K.head(zoe, 0.9), 'LIE DETECTED', '', T('M061') + 0.5, 'warn', 6); } });
  // M062 "So she needs someone to get it out before Friday." she slowly turns to look at you
  shot(T('M062'), { cam: K.cam(Wc(-2.4, 2.4, 4.6), Wc(-3.0, 2.0, -0.4), 42, -2, Wc(-2.5, 2.4, 4.3), Wc(-3.0, 2.0, -0.4), 40, -2), ease: ease.lin,
    setup(c) { cabin(c); }, update(c, u, t) { mcSit(c, t); K.expr(mc, { eyes: 'open', brows: 'raised', mouth: 'flat' }); zoeAt(c, t, Wc(-1.4, 0, 0.6), 0.6 - 1.9 * sm(seg(u, 0.2, 0.6)), P.handsHips); K.expr(zoe, u > 0.6 ? { eyes: 'smug', brows: 'cocky', mouth: 'smugSmile' } : { eyes: 'half', brows: 'neutral', mouth: 'flat' }); } });
  // M063 "Someone alive." she points at you
  shot(T('M063'), { cam: K.cam(Wc(-1.6, 2.7, 3.8), Wc(-2.6, 2.0, -0.4), 44, 2, Wc(-1.7, 2.7, 3.5), Wc(-2.6, 2.0, -0.4), 42, 2), ease: ease.out,
    setup(c) { cabin(c); }, update(c, u, t, s) { mcSit(c, t); K.expr(mc, { eyes: 'wide', brows: 'raised', mouth: 'o' }); zoeAt(c, t, Wc(-1.4, 0, 0.6), PI - 0.4 - PI / 2 + 0.2, P.pointR); K.look(zoe, K.head(mc)); K.tag(c, 'alive', mc, 'ALIVE ✓', '', T('M063') + 0.2, '', 0.4); } });
  // M064 "With hands." you hold up both hands
  shot(T('M064'), { camF: () => K.med(mc, { yaw: 20, pitch: 0, dist: 3.4, fov: 40, up: -0.35 }), ease: ease.out,
    setup(c) { cabin(c); }, update(c, u, t) { mcSit(c, t, { shoulder_L: [-100, 0, 20], elbow_L: [-90, 0, 0], shoulder_R: [-100, 0, -20], elbow_R: [-90, 0, 0] }); K.expr(mc, { eyes: 'shrink', brows: 'high', mouth: 'flat' }); zoeAt(c, t, Wc(-1.4, 0, 0.6), -1.6); K.tag(c, 'hands', mc, 'HANDS ✓', '', T('M064') + 0.15, '', 0.4); } });

  // ---------------------------------------------------------------- back to the hook: the cross
  const MCP = Wc(1.7, 0, -1.9), MCP2 = Wc(1.7, 0, -1.25), ZP = Wc(1.5, 0, 0.8), MROT = 0.3, ZROT = PI - 0.15;
  const crossRot = () => [0.06, MROT + 0.25, -0.08];
  const mcCross = (c, t, pose = P.crossUp, p = MCP) => { K.put(mc, p, MROT, pose, { t }); if (pose.shoulder_R && pose.shoulder_R[0] < -60) K.holdW(Pr.cross, mc, 'R', [0, -0.04, 0.02], crossRot()); else K.holdW(Pr.cross, mc, 'R', [0, -0.08, 0.04], [0.15, 0.3, -0.5]); };
  const zKneel = (c, t, extra = {}, sob = 0.5) => { const s = Math.sin(t * 9) * 1.6 * sob, ps = over(P.kneel, extra); ps.head = [ps.head[0] + s, ps.head[1], ps.head[2]]; K.put(zoe, ZP, ZROT, ps, { t, y: -1.3 + Math.sin(t * 2.1) * 0.035, idle: 0 }); K.ghost(zoe, t, 1); };
  const handsLow = { shoulder_L: [-40, -30, 18], shoulder_R: [-40, 30, -18], elbow_L: [-110, 0, 0], elbow_R: [-110, 0, 0] };
  const lean = { spine: [20, 0, 0], chest: [16, 0, 0], neck: [0, 0, 0], head: [-6, 0, -6], shoulder_R: [-30, 0, -12], elbow_R: [-40, 0, 0], shoulder_L: [-10, 0, 10], elbow_L: [-60, 0, 0] };
  // M065 "This is where you came in." tape-rewind into the cross scene
  shot(T('M065'), { cam: K.cam(Wc(5.1, 2.8, 3.7), Wc(1.6, 2.15, -0.5), 42, 0, Wc(4.8, 2.75, 3.35), Wc(1.6, 2.15, -0.5), 42, 1), ease: ease.lin,
    setup(c) { cabin(c); }, update(c, u, t) { c.look.rewind = 1 - sm(u); c.look.sat = 0.6 + 0.4 * u; zKneel(c, t, { head: [-18, -8, 8] }, 1); mcCross(c, t); K.expr(zoe, { eyes: 'wide', brows: 'worried', mouth: 'Obig', tears: true, blush: 0.6, look: { x: 0, y: 0.6 } }); K.expr(mc, { eyes: 'half', brows: 'neutral', mouth: 'flat', look: { x: 0, y: -0.6 } }); } });
  // M066 "The cross is a wall decoration you grabbed to look serious." the pale cross shape on the wall, pan to you
  shot(T('M066'), { cam: K.cam(Wc(-1.6, 3.4, -1.6), Wc(-1.9, 3.3, -5.5), 40, 2, Wc(0.4, 3.0, -0.2), Wc(1.7, 3.1, -1.9), 40, 2), ease: ease.inOutSine,
    setup(c) { cabin(c); }, update(c, u, t) { zKneel(c, t); mcCross(c, t); K.expr(mc, { eyes: 'half', brows: 'neutral', mouth: 'flat', look: { x: 0, y: -0.6 } }); if (u < 0.45) K.worldTag(c, 'wall', Wc(-1.9, 4.6, -5.4), 'WALL DECORATION', '(was)', T('M066') + 0.3, '', -3); else K.worldTag(c, 'cross', K.hand(mc).add(V(0, 0.9, 0)), 'TO LOOK SERIOUS', '', at('M066', 0.5), '', 4); } });
  // M067 "It does not work." she glances at the cross, totally unbothered
  shot(T('M067'), { cam: K.cam(Wc(3.3, 2.3, -1.4), Wc(1.5, 1.7, 0.8), 42, 0, Wc(3.2, 2.3, -1.3), Wc(1.5, 1.7, 0.8), 40, 0), ease: ease.out,
    setup(c) { cabin(c); }, update(c, u, t) { zKneel(c, t, handsLow, 0); mcCross(c, t); K.expr(zoe, { eyes: 'lidded', brows: 'flat', mouth: 'flat', look: { x: 0.3, y: 0.6 } }); K.worldTag(c, 'eff', K.hand(mc).add(V(0, 0.8, 0)), '0% EFFECTIVE', '', T('M067') + 0.2, 'warn', -4); } });
  // M068 '"Does that matter?" you say.' you lean in (from her POV)
  const mcLean = (c, t, k) => { const ps = {}; for (const j of new Set([...Object.keys(P.crossUp), ...Object.keys(lean)])) { const a = P.crossUp[j] || [0, 0, 0], b = lean[j] || [0, 0, 0]; ps[j] = a.map((v, i) => v + (b[i] - v) * k); } K.put(mc, MCP2, MROT, ps, { t }); K.holdW(Pr.cross, mc, 'R', [0, -0.06, 0.04], [0.15 + 0.5 * k, 0.3, -0.5 * k]); };
  shot(T('M068'), { cam: K.cam(Wc(1.45, 1.7, 1.9), Wc(1.75, 2.55, -1.0), 44, -3, Wc(1.48, 1.75, 1.6), Wc(1.75, 2.55, -1.0), 42, -4), ease: ease.out,
    setup(c) { cabin(c); }, update(c, u, t) { zKneel(c, t, handsLow, 0); zoe.root.visible = false; mcLean(c, t, sm(seg(u, 0, 0.4))); K.expr(mc, { eyes: 'smug', brows: 'cocky', mouth: 'smugSmile' }); cab.placeShadow(MCP2, 0, 5.6, 0.6, 1.9); c.look.exposure = 0.88; } });
  // M069-M070 "She's frozen. Bright pink." her face: frozen, then blush floods
  shot(T('M069'), { cam: K.cam(Wc(3.3, 2.3, -1.3), Wc(1.5, 1.7, 0.8), 42, 0, Wc(3.2, 2.3, -1.2), Wc(1.5, 1.7, 0.8), 40, 0), ease: ease.out,
    setup(c) { cabin(c); }, update(c, u, t) { zKneel(c, t, handsLow, 0); mcLean(c, t, 1); const pk = Math.round(sm(clamp01((t - T('M070')) / 0.6)) * 10) / 10; K.expr(zoe, { eyes: 'shrink', brows: 'high', mouth: 'flat', blush: 0.3 + 0.7 * pk, look: { x: 0, y: 0.6 } }); if (t > T('M070')) K.worldTag(c, 'pink', K.head(zoe, 0.8), 'BRIGHT PINK', '', T('M070'), 'warn', 5); } });
  // M071 "The lights are going crazy." wide two-shot, flicker
  shot(T('M071'), { cam: K.cam(Wc(6.0, 2.4, 0.2), Wc(1.6, 2.0, -0.4), 44, 0, Wc(5.7, 2.4, 0.0), Wc(1.6, 2.0, -0.4), 42, 0), ease: ease.lin, shake: () => 0.008,
    setup(c) { cabin(c); }, update(c, u, t) { const f = flick(t, 2); setBulb(f); c.look.exposure = 0.82 + 0.3 * f; zKneel(c, t, handsLow, 0); mcLean(c, t, 1); K.expr(zoe, { eyes: 'shrink', brows: 'high', mouth: 'wavy', blush: 1 }); K.expr(mc, { eyes: 'smug', brows: 'cocky', mouth: 'smugSmile' }); } });
  // M072 '"...Because ghosts can walk through walls," you say.' you straighten up, finger raised, explaining
  shot(T('M072'), { camF: () => K.med(mc, { yaw: 25, pitch: -6, dist: 3.6, fov: 40, up: -0.45 }), ease: ease.out,
    setup(c) { cabin(c); }, update(c, u, t) { setBulb(0.6); zKneel(c, t, handsLow, 0); K.put(mc, MCP2, MROT, { shoulder_L: [-120, 0, 10], elbow_L: [-70, 0, 0], shoulder_R: [-20, 0, -10], elbow_R: [-35, 0, 0], head: [6, 0, -4] }, { t }); K.holdW(Pr.cross, mc, 'R', [0, -0.08, 0.04], [0.15, 0.3, -0.5]); K.expr(mc, { eyes: 'half', brows: 'raised', mouth: 'smugOpen' }); } });
  // M073 "And the Senior Cup starts tomorrow." grin
  shot(T('M073'), { camF: () => K.med(mc, { yaw: 45, pitch: -4, dist: 3.4, fov: 40, up: -0.4 }), ease: ease.out,
    setup(c) { cabin(c); }, update(c, u, t) { setBulb(0.6); zKneel(c, t, handsLow, 0); K.put(mc, MCP2, MROT, { shoulder_L: [-30, 0, 20], elbow_L: [-20, 0, -70], shoulder_R: [-20, 0, -10], elbow_R: [-35, 0, 0], head: [8, 0, -4] }, { t }); K.holdW(Pr.cross, mc, 'R', [0, -0.08, 0.04], [0.15, 0.3, -0.5]); K.expr(mc, { eyes: 'smug', brows: 'cocky', mouth: 'smugGrin' }); K.worldTag(c, 'cup', K.head(mc, 0.9), 'SENIOR CUP 🏆', 'starts tomorrow', T('M073') + 0.4, '', -3); } });
  // M074 "Silence." locked-ish wide, crickets
  shot(T('M074'), { cam: K.cam(Wc(4.8, 3.2, 4.6), Wc(1.6, 1.8, -0.5), 44, 0, Wc(4.7, 3.2, 4.5), Wc(1.6, 1.8, -0.5), 44, 0), ease: ease.lin,
    setup(c) { cabin(c); }, update(c, u, t) { setBulb(0.6); zKneel(c, t, handsLow, 0); K.put(mc, MCP2, MROT, { shoulder_R: [-20, 0, -10], elbow_R: [-35, 0, 0] }, { t, idle: 0 }); K.holdW(Pr.cross, mc, 'R', [0, -0.08, 0.04], [0.15, 0.3, -0.5]); K.expr(mc, { eyes: 'smug', brows: 'cocky', mouth: 'smugSmile' }); K.expr(zoe, { eyes: 'lidded', brows: 'flat', mouth: 'flat', blush: 1 }); } });
  // M075 '"You want me to cheat?"' she springs up
  const zoeUp = (c, t, pose = P.handsHips) => { K.put(zoe, ZP, ZROT, pose, { t }); K.ghost(zoe, t, 1); };
  shot(T('M075'), { camF: () => K.med(zoe, { yaw: 40, pitch: -4, dist: 3.4, fov: 40, up: -0.45, roll: 5 }), ease: ease.out,
    setup(c) { cabin(c); }, update(c, u, t) { setBulb(0.6); zoeUp(c, t, over(P.handsHips, { head: [-6, 0, 0] })); K.expr(zoe, { eyes: 'wide', brows: 'angry', mouth: 'O', blush: 0.6 }); K.put(mc, MCP2, MROT, P.stand, { t }); } });
  // M076 '"I want you to scout."' you, smirk, over her shoulder
  shot(T('M076'), { cam: K.cam(Wc(3.6, 3.0, 1.0), Wc(1.7, 2.9, -1.25), 38, 2, Wc(3.5, 3.0, 0.8), Wc(1.7, 2.9, -1.25), 36, 2), ease: ease.out,
    setup(c) { cabin(c); }, update(c, u, t) { setBulb(0.6); zoeUp(c, t); K.put(mc, MCP2, MROT, { shoulder_R: [-20, 0, -10], elbow_R: [-35, 0, 0], head: [6, 0, -6] }, { t }); K.holdW(Pr.cross, mc, 'R', [0, -0.08, 0.04], [0.15, 0.3, -0.5]); K.expr(mc, { eyes: 'half', brows: 'cocky', mouth: 'smugOpen' }); } });
  // M077 "The bulb above her head pops." flash + glass sparks, dark
  shot(T('M077'), { cam: K.cam(Wc(3.6, 2.2, 3.6), Wc(1.2, 3.4, 0.4), 44, -4, Wc(3.4, 2.2, 3.4), Wc(1.2, 3.4, 0.4), 44, -4), ease: ease.lin, shake: (u) => u > 0.2 && u < 0.4 ? 0.03 : 0.004,
    setup(c) { cabin(c); }, update(c, u, t) { const pop = u > 0.25; setBulb(pop ? 0 : 0.9); burst(clamp01((u - 0.25) / 0.5)); c.look.flash = u > 0.25 && u < 0.32 ? 0.8 : 0; c.look.exposure = pop ? 0.82 : 1.0; zoeUp(c, t, pop ? over(P.shiver, { head: [14, 0, 0] }) : P.handsHips); K.expr(zoe, pop ? { eyes: 'squint', brows: 'worried', mouth: 'grit', blush: 1 } : { eyes: 'wide', brows: 'angry', mouth: 'flat', blush: 0.8 }); K.put(mc, MCP2, MROT, P.stand, { t }); } });
  // M078 "You grin. 'Why? What did you think I meant?'" you lean in again, grin
  shot(T('M078'), { camF: () => K.med(mc, { yaw: 25, pitch: 0, dist: 3.2, fov: 40, up: -0.5 }), ease: ease.out,
    setup(c) { cabin(c); }, update(c, u, t) { zoeUp(c, t, P.crossArms); K.put(mc, MCP2, MROT, over(lean, { spine: [10, 0, 0], chest: [8, 0, 0], head: [-4, 0, -8] }), { t }); K.holdW(Pr.cross, mc, 'R', [0, -0.08, 0.04], [0.5, 0.3, -0.4]); K.expr(mc, { eyes: 'smug', brows: 'cocky', mouth: 'smugGrin' }); c.look.exposure = 0.85; } });
  // M079 '"I HATE YOU," she says.' fists down, shouting, shake
  shot(T('M079'), { camF: () => K.med(zoe, { yaw: 40, pitch: -6, dist: 3.6, fov: 42, up: -0.5, roll: -7 }), ease: ease.out, shake: () => 0.016,
    setup(c) { cabin(c); }, update(c, u, t) { zoeUp(c, t, { shoulder_L: [10, 0, 14], shoulder_R: [10, 0, -14], elbow_L: [-10, 0, 0], elbow_R: [-10, 0, 0], head: [-10, 0, 0], spine: [-6, 0, 0] }); K.expr(zoe, { eyes: 'squint', brows: 'angry', mouth: 'Obig', blush: 1 }); K.put(mc, MCP2, MROT, P.stand, { t }); c.look.exposure = 0.85; } });
  // M080-M084 the pillow: she grabs, her hand goes through, again, again, five times (counter); you laugh on the bunk
  const PIL = Wc(-5.25, 1.9, -2.8);
  const pillowShot = (c, u, t, n) => { setBulb(0); c.look.exposure = 0.85; Pr.pillow.visible = true; Pr.pillow.position.copy(PIL); Pr.pillow.rotation.set(0, 0, 0);
    const sw = Math.sin((t - T('M080')) * 11); K.put(zoe, Wc(-3.7, 0, -2.6), -PI / 2 - 0.2, { spine: [22, 0, 0], chest: [8, 0, 0], shoulder_R: [-70 + sw * 25, 0, -6], elbow_R: [-10, 0, 0], shoulder_L: [-40, 0, 10], elbow_L: [-30, 0, 0], head: [16, 0, 0] }, { t }); K.ghost(zoe, t, 1);
    K.expr(zoe, n > 2 ? { eyes: 'squint', brows: 'angry', mouth: 'grit', blush: 1 } : { eyes: 'angryEye', brows: 'angry', mouth: 'flat', blush: 1 }); };
  const PILCAM = K.cam(Wc(-5.4, 3.0, -5.0), Wc(-3.2, 1.9, -2.0), 50, 2, Wc(-5.3, 3.0, -4.85), Wc(-3.2, 1.9, -2.0), 48, 2);
  shot(T('M080'), { cam: PILCAM, ease: ease.lin,
    setup(c) { cabin(c); }, update(c, u, t) { const n = t > T('M084') ? 5 : t > T('M083') ? 4 : t > T('M082') ? 3 : t > T('M081') + 0.4 ? 2 : 1; pillowShot(c, u, t, n);
      const laugh = t > T('M082'); K.put(mc, Wc(-1.3, 0, -3.3), -0.95, laugh ? P.laughBend : P.stand, { t }); K.expr(mc, laugh ? 'laughXD' : { eyes: 'smug', brows: 'raised', mouth: 'smile' }); } });
  // M085 "But she shakes on it." handshake (her hand glows where it meets yours)
  shot(T('M085'), { cam: K.cam(Wc(5.4, 2.4, -0.5), Wc(1.3, 2.0, -0.5), 44, 0, Wc(5.2, 2.4, -0.5), Wc(1.3, 2.0, -0.5), 42, 0), ease: ease.out,
    setup(c) { cabin(c); }, update(c, u, t) { c.look.exposure = 0.88; const sh = Math.sin(t * 12) * 6; K.put(mc, Wc(1.4, 0, -1.6), 0, { shoulder_R: [-62 + sh, 0, 4], elbow_R: [-10, 0, 0] }, { t }); K.put(zoe, Wc(1.2, 0, 0.6), PI, { shoulder_R: [-62 - sh, 0, 4], elbow_R: [-10, 0, 0] }, { t }); K.ghost(zoe, t, 1);
      K.expr(mc, { eyes: 'smug', brows: 'cocky', mouth: 'smugSmile' }); K.expr(zoe, { eyes: 'angryEye', brows: 'angry', mouth: 'flat', blush: 0.6 }); } });
  // M086 "Days until the bonfire: four." wide cabin, big counter
  shot(T('M086'), { cam: K.cam(Wc(4.6, 4.4, 4.8), Wc(-0.4, 1.6, -1.2), 46, 0, Wc(4.4, 4.6, 4.6), Wc(-0.4, 1.6, -1.2), 46, 0), ease: ease.lin,
    setup(c) { cabin(c); }, update(c, u, t) { c.look.exposure = 0.85; K.lie(mc, Wc(-5.25, 1.68, -2.9), 0, { head: [0, -20, 0] }); K.expr(mc, { eyes: 'closed', brows: 'neutral', mouth: 'smile' }); K.sit(zoe, Wc(-3.0, 0, -4.2), 0.3, 0.97, { head: [10, 0, 0] }, t); K.ghost(zoe, t, 1); K.expr(zoe, { eyes: 'half', brows: 'neutral', mouth: 'smile' });
      O.days.querySelector('.b').textContent = '4'; const k = sm(seg(u, 0.05, 0.25)); O.days.style.opacity = k; O.days.style.transform = `translate(-50%,-50%) scale(${0.85 + 0.15 * k})`; } });
}
