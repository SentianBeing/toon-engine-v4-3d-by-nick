// CHAPTER 6 (M220-M253): she doesn't come back; breakfast news; "you heard everyone laugh"; searching all day;
// sunset at the creek log, barely there: the apology, the card, "Don't.", "the one thing that isn't", put it back,
// being brave; the card goes back in Dana's pile; "Ohhh. Okay."   (No music here: ambience only.)
import * as THREE from 'three';
import { P, V, PI, OX, sm } from './kit.js';
import { ease, seg, clamp01, over } from '../../director.js';

export default function (K, ctx, shot, H) {
  const { C, Pr, sets, O } = K, { T, at: atL, word } = H;
  const { mc, zoe, theo, brooke, cheer1, cheer2, dana } = C;
  const W = (x, y, z) => V(x, y, z), CX = OX.cabin, Wc = (x, y, z) => V(CX + x, y, z), DX = OX.dining, Wd = (x, y, z) => V(DX + x, y, z), SX = OX.shed, Ws = (x, y, z) => V(SX + x, y, z), LX = OX.creek;
  const cr = sets.creek;

  // M220 "She doesn't come back that night." your cabin, the windowsill empty, you awake in bed
  shot(T('M220'), { cam: K.cam(Wc(4.2, 3.6, 3.2), Wc(-0.6, 2.6, -3.4), 44, 0, Wc(4.0, 3.6, 3.0), Wc(-0.6, 2.6, -3.4), 44, 0), ease: ease.lin,
    setup(c) { K.stage('cabin'); }, update(c, u, t) { c.look.vig = 0.6; c.look.exposure = 0.85; K.lie(mc, Wc(-5.25, 1.68, -2.9), 0, { head: [0, 40, 0] }); K.expr(mc, { eyes: 'open', brows: 'worried', mouth: 'flat', look: { x: 1, y: 0 } }); } });
  // M221 "Friday at breakfast, Dana announces Zoe had a rough night." Dana at the front of the mess hall
  shot(T('M221'), { cam: K.cam(Wd(2.6, 3.2, 5.6), Wd(0, 2.4, -5.0), 42, 0, Wd(2.3, 3.1, 5.0), Wd(0, 2.4, -5.0), 40, 0), ease: ease.lin,
    setup() { K.stage('dining'); K.crowds.dining.setExpr(() => 'sad'); }, update(c, u, t) { K.crowd('dining'); K.crowds.dining.setHidden(['1,-1,3']); K.put(dana, Wd(0, 0, -5.6), 0, { shoulder_L: [-30, 0, 10], elbow_L: [-60, 0, 0], head: [8, 0, 0] }, { t }); K.expr(dana, 'sadSoft'); K.sit(mc, sets.dining.seat(1, -1, 0.0), PI / 2, 0.95, {}, t); K.expr(mc, { eyes: 'open', brows: 'worried', mouth: 'flat' }); c.look.sat = 0.85; } });
  // M222 "She got worse." you, at the table, it lands
  shot(T('M222'), { cam: K.cam(Wd(1.4, 2.6, 0.1), Wd(-1.55, 2.4, 0.5), 38, 0, Wd(1.2, 2.6, 0.15), Wd(-1.55, 2.4, 0.5), 36, 0), ease: ease.out,
    setup() { K.stage('dining'); }, update(c, u, t) { K.crowd('dining'); K.crowds.dining.setHidden(['1,-1,3']); K.sit(mc, sets.dining.seat(1, -1, 0.0), PI / 2, 0.95, { head: [14, 0, 0] }, t); K.expr(mc, { eyes: 'sadEye', brows: 'worried', mouth: 'frown' }); c.look.sat = 0.8; } });
  // M223-M224 "You know exactly when it happened. You heard everyone laugh." flash of the bonfire laugh, drained
  shot(T('M223'), { cam: K.cam(Wd(1.2, 2.6, 0.4), Wd(-1.55, 2.4, 0.5), 34, 0, Wd(1.1, 2.6, 0.45), Wd(-1.55, 2.4, 0.5), 30, 0), ease: ease.out,
    setup() { K.stage('dining'); }, update(c, u, t) { K.crowd('dining'); K.crowds.dining.setHidden(['1,-1,3']); K.sit(mc, sets.dining.seat(1, -1, 0.0), PI / 2, 0.95, { head: [18, 0, 0] }, t); K.expr(mc, { eyes: 'closed', brows: 'worried', mouth: 'frown' }); c.look.sat = 0.7; } });
  shot(T('M224'), { cam: K.cam([8.2, 2.5, -7.2], [4.8, 2.3, -8.6], 40, 6, [8.0, 2.5, -7.3], [4.8, 2.3, -8.6], 38, 8), ease: ease.lin, shake: () => 0.008,
    setup() { K.stage('ext', 'night'); }, update(c, u, t) { const CT = W(4.8, 0, -8.1); [[brooke, V(0.9, 0, -0.6)], [cheer1, V(-0.6, 0, -0.95)], [cheer2, V(-0.4, 0, 0.95)]].forEach(([ch, d], i) => { K.put(ch, CT.clone().add(d), Math.atan2(-d.x, -d.z), P.laughBend, { t }); K.expr(ch, 'laughXD'); });
      c.look.sat = 0.15; c.look.vig = 0.7; c.look.rewind = 0.25; } });
  // M225 "You look for her all day." you, calling out across the lake shore (day)
  shot(T('M225'), { cam: K.cam([4, 2.2, -9.5], [9, 2.4, -14], 42, 2, [5, 2.2, -9.8], [10, 2.4, -14], 40, 2), ease: ease.lin,
    setup() { K.stage('ext', 'day'); }, update(c, u, t) { K.walk(mc, W(6, 0, -11.2), W(12.5, 0, -11.8), T('M225') - 0.3, T('M226') + 0.3, t, { hz: 5, extra: { head: [-6, 30, 0] } }); K.expr(mc, { eyes: 'open', brows: 'worried', mouth: 'O' }); K.tag(c, 'call', mc, '"Zoe?"', '', T('M225') + 0.3, '', 0.3); } });
  // M226 "Nothing." the empty dock, you small at the end of it
  shot(T('M226'), { cam: K.cam([4.0, 5.5, -9.0], [9, 0.8, -22], 40, 0), ease: ease.lin,
    setup() { K.stage('ext', 'day'); }, update(c, u, t) { K.put(mc, W(9, 0.675, -25.4), PI, { head: [10, 0, 0] }, { t }); c.look.sat = 0.85; } });

  // ---------------------------------------------------------------- sunset, the log
  const ZL = W(LX, 0, -0.2), MCB = W(LX + 0.3, 0, 2.7), MCS = W(LX, 0, 1.6);
  const fadeZ = 0.52;
  const zoeLog = (c, t, extra = {}, k = fadeZ) => { K.sit(zoe, ZL, PI / 2, 0.62, { hip_L: [-110, 0, 6], hip_R: [-110, 0, -6], knee_L: [120, 0, 0], knee_R: [120, 0, 0], shoulder_L: [-60, 0, -20], elbow_L: [-80, 0, 0], shoulder_R: [-60, 0, 20], elbow_R: [-80, 0, 0], spine: [14, 0, 0], head: [10, 0, 0], ...extra }, t); K.ghost(zoe, t, k, -0.6); };
  const mcLog = (c, t, extra = {}) => K.sit(mc, MCS, PI / 2 + 0.25, 0.62, { head: [8, -20, 0], shoulder_L: [-30, 0, -6], shoulder_R: [-30, 0, 6], elbow_L: [-60, 0, 0], elbow_R: [-60, 0, 0], ...extra }, t);
  const sunset = (c) => { K.stage('creek', 'sunset'); cr.rollLog(0); c.look.vig = 0.48; };
  // M227 "At sunset, you find her on the creek log." wide: the sun low, her on the log, you stepping onto the bank
  shot(T('M227'), { cam: K.cam([LX + 9, 2.2, 6.5], [LX, 1.2, 0.4], 40, -2, [LX + 8.4, 2.1, 6.0], [LX, 1.2, 0.4], 38, -2), ease: ease.lin,
    setup(c) { sunset(c); }, update(c, u, t) { zoeLog(c, t); K.expr(zoe, { eyes: 'half', brows: 'worried', mouth: 'flat' }); K.walk(mc, W(LX + 2.8, 0, 7.0), MCB, T('M227') - 0.3, T('M228'), t, { hz: 4.5 }); K.expr(mc, { eyes: 'open', brows: 'worried', mouth: 'o' }); } });
  // M228 "Barely there." medium: almost nothing of her left
  shot(T('M228'), { cam: K.cam([LX + 3.2, 1.6, -0.6], [LX, 1.6, -0.2], 38, 0, [LX + 3.0, 1.6, -0.6], [LX, 1.6, -0.2], 36, 0), ease: ease.out,
    setup(c) { sunset(c); }, update(c, u, t) { zoeLog(c, t, {}, 0.3); K.expr(zoe, { eyes: 'half', brows: 'worried', mouth: 'flat' }); } });
  // M229 "Just the outline of a red bow." slow push on her head and the bow
  shot(T('M229'), { cam: K.cam([LX + 2.9, 1.7, -0.5], [LX, 1.7, -0.2], 36, 0, [LX + 2.6, 1.7, -0.5], [LX, 1.75, -0.2], 32, 0), ease: ease.out,
    setup(c) { sunset(c); }, update(c, u, t) { zoeLog(c, t, {}, 0.42); K.expr(zoe, { eyes: 'closed', brows: 'worried', mouth: 'flat' }); } });
  // M230-M232 the apology: you on the bank, head down
  shot(T('M230'), { cam: K.cam([LX + 1.4, 2.4, 0.4], [LX + 0.3, 2.55, 2.7], 38, 0, [LX + 1.35, 2.4, 0.6], [LX + 0.3, 2.55, 2.7], 36, 0), ease: ease.out,
    setup(c) { sunset(c); }, update(c, u, t) { zoeLog(c, t); K.put(mc, MCB, PI, { head: [18, 0, 0], shoulder_L: [6, 0, 6], shoulder_R: [6, 0, -6] }, { t }); K.expr(mc, { eyes: 'sadEye', brows: 'worried', mouth: 'frown' }); } });
  shot(T('M231'), { cam: K.cam([LX - 1.3, 2.2, 0.5], [LX + 0.3, 2.55, 2.7], 36, 0, [LX - 1.2, 2.2, 0.7], [LX + 0.3, 2.55, 2.7], 34, 0), ease: ease.lin,
    setup(c) { sunset(c); }, update(c, u, t) { zoeLog(c, t); K.put(mc, MCB, PI, { head: [10, 0, 0], shoulder_L: [6, 0, 6], shoulder_R: [6, 0, -6] }, { t }); K.expr(mc, { eyes: 'sadEye', brows: 'worried', mouth: 'flat' }); } });
  shot(T('M232'), { cam: K.cam([LX + 2.3, 1.7, 0.9], [LX + 0.3, 2.45, 2.7], 40, 0, [LX + 2.2, 1.7, 1.0], [LX + 0.3, 2.45, 2.7], 38, 0), ease: ease.lin,
    setup(c) { sunset(c); }, update(c, u, t) { zoeLog(c, t); K.put(mc, MCB, PI, { head: [20, 0, 0] }, { t }); K.expr(mc, { eyes: 'closed', brows: 'worried', mouth: 'frown' }); } });
  // M233-M234 "She doesn't look at you. She doesn't leave either." two-shot from across the creek: you sit down on the log
  shot(T('M233'), { cam: K.cam([LX + 5.2, 1.5, 0.8], [LX + 0.1, 1.6, 0.7], 38, 0, [LX + 5.0, 1.5, 0.8], [LX + 0.1, 1.6, 0.7], 37, 0), ease: ease.lin,
    setup(c) { sunset(c); }, update(c, u, t) { zoeLog(c, t, { head: [10, -40, 0] }); K.expr(zoe, { eyes: 'half', brows: 'worried', mouth: 'flat', look: { x: -1, y: 0 } }); if (t < T('M234')) { K.put(mc, MCB, PI, { head: [10, 0, 0] }, { t }); } else { mcLog(c, t); } K.expr(mc, { eyes: 'half', brows: 'worried', mouth: 'flat' }); } });
  // M235-M236 "You take out the card. Nine folds." insert on your hands
  const cardIn = (c, t, k = 0) => { mcLog(c, t, { shoulder_R: [-55, 0, 8], elbow_R: [-80, 0, 0], shoulder_L: [-55, 0, -8], elbow_L: [-80, 0, 0], head: [26, 0, 0] }); K.hold(Pr.card, mc, 'R', [0.1, -0.08, 0.1], [k * 1.2, 0, 0]); Pr.card.scale.set(1 + k * 0.6, 1 - k * 0.5, 1 + k * 0.6); };
  shot(T('M235'), { cam: K.cam([LX + 2.4, 2.1, 1.0], [LX + 0.35, 1.8, 1.55], 38, 0, [LX + 2.3, 2.1, 1.05], [LX + 0.35, 1.7, 1.55], 34, 0), ease: ease.out,
    setup(c) { sunset(c); }, update(c, u, t) { zoeLog(c, t); cardIn(c, t); K.expr(mc, { eyes: 'half', brows: 'worried', mouth: 'flat', look: { x: 0, y: -1 } }); } });
  // M237-M239 "You could read it. She can't stop you. She can't even touch it." her hand hovers near, passes through nothing
  shot(T('M237'), { cam: K.cam([LX + 3.6, 1.7, 0.4], [LX + 0.1, 1.7, 0.8], 38, 0, [LX + 3.4, 1.7, 0.45], [LX + 0.1, 1.7, 0.8], 36, 0), ease: ease.lin,
    setup(c) { sunset(c); }, update(c, u, t) { zoeLog(c, t, t > T('M239') ? { shoulder_L: [-70, 0, -40], elbow_L: [-20, 0, 0], head: [16, 30, 0] } : { head: [10, 20, 0] }); K.expr(zoe, { eyes: 'half', brows: 'worried', mouth: 'flat', look: { x: 0.6, y: -0.6 } }); cardIn(c, t); } });
  // M240 "You open the first fold." the card begins to open
  shot(T('M240'), { cam: K.cam([LX + 2.4, 2.1, 1.0], [LX + 0.35, 1.8, 1.55], 36, 0, [LX + 2.3, 2.1, 1.05], [LX + 0.35, 1.7, 1.55], 30, 0), ease: ease.out,
    setup(c) { sunset(c); }, update(c, u, t) { zoeLog(c, t); cardIn(c, t, sm(seg(u, 0.3, 0.9))); K.expr(mc, { eyes: 'half', brows: 'neutral', mouth: 'flat', look: { x: 0, y: -1 } }); } });
  // M241 '"Don't," she says. Quietly.' she turns to you, finally
  shot(T('M241'), { cam: K.cam([LX + 3.3, 1.9, -2.1], [LX, 1.8, -0.2], 34, 0, [LX + 3.2, 1.9, -2.0], [LX, 1.8, -0.2], 32, 0), ease: ease.out,
    setup(c) { sunset(c); }, update(c, u, t) { zoeLog(c, t, { head: [8, 50 * sm(seg(u, 0, 0.3)), 0] }); K.expr(zoe, { eyes: 'sadEye', brows: 'worried', mouth: 'flat' }); cardIn(c, t, 0.4); } });
  // M242 "You stop." your hands freeze
  shot(T('M242'), { cam: K.cam([LX + 2.4, 2.1, 1.0], [LX + 0.35, 1.8, 1.55], 36, 0), ease: ease.lin,
    setup(c) { sunset(c); }, update(c, u, t) { zoeLog(c, t, { head: [8, 50, 0] }); cardIn(c, t, 0.4); K.expr(mc, { eyes: 'open', brows: 'worried', mouth: 'flat', look: { x: 0, y: -1 } }); } });
  // M243 '"You said anything."' (soft, not a joke this time)
  shot(T('M243'), { cam: K.cam([LX + 2.8, 1.9, 3.0], [LX, 2.3, 1.6], 34, 0, [LX + 2.6, 1.9, 2.8], [LX, 2.3, 1.6], 32, 0), ease: ease.out,
    setup(c) { sunset(c); }, update(c, u, t) { zoeLog(c, t, { head: [8, 50, 0] }); mcLog(c, t, { head: [6, -40, 0], shoulder_R: [-40, 0, 8], elbow_R: [-60, 0, 0] }); K.hold(Pr.card, mc, 'R', [0.1, -0.08, 0.1]); K.expr(mc, { eyes: 'half', brows: 'worried', mouth: 'smile' }); } });
  // M244 '"I know." She looks at the card. "This is the one thing that isn't."'
  shot(T('M244'), { cam: K.cam([LX + 3.3, 1.9, -2.1], [LX, 1.8, -0.2], 34, 0, [LX + 3.2, 1.9, -2.0], [LX, 1.8, -0.2], 32, 0), ease: ease.out,
    setup(c) { sunset(c); }, update(c, u, t) { const look = t > word('M244', 'she'); zoeLog(c, t, { head: [look ? 18 : 8, 50, 0] }); K.expr(zoe, look ? { eyes: 'half', brows: 'worried', mouth: 'smile', look: { x: 0.4, y: -0.8 } } : { eyes: 'sadEye', brows: 'worried', mouth: 'smile' }); mcLog(c, t); } });
  // M245 "So you fold it back." the card closes in your hands
  shot(T('M245'), { cam: K.cam([LX + 2.4, 2.1, 1.0], [LX + 0.35, 1.8, 1.55], 36, 0, [LX + 2.35, 2.1, 1.02], [LX + 0.35, 1.7, 1.55], 31, 0), ease: ease.lin,
    setup(c) { sunset(c); }, update(c, u, t) { zoeLog(c, t, { head: [8, 50, 0] }); cardIn(c, t, 0.4 * (1 - sm(u))); } });
  // M246 '"Put it back in the box."'
  shot(T('M246'), { cam: K.cam([LX + 3.3, 1.9, -2.1], [LX, 1.8, -0.2], 34, 0, [LX + 3.2, 1.9, -2.0], [LX, 1.8, -0.2], 32, 0), ease: ease.out,
    setup(c) { sunset(c); }, update(c, u, t) { zoeLog(c, t, { head: [8, 50, 0] }); K.expr(zoe, { eyes: 'open', brows: 'worried', mouth: 'smile' }); mcLog(c, t); } });
  // M247 '"We did two heists and a mafia scam for this card."' a tired little grin
  shot(T('M247'), { cam: K.cam([LX + 3.0, 1.9, 3.0], [LX, 2.3, 1.6], 34, 0, [LX + 2.8, 1.9, 2.8], [LX, 2.3, 1.6], 32, 0), ease: ease.out,
    setup(c) { sunset(c); }, update(c, u, t) { zoeLog(c, t, { head: [8, 50, 0] }); mcLog(c, t, { head: [6, -40, 0], shoulder_R: [-40, 0, 8], elbow_R: [-60, 0, 0] }); K.hold(Pr.card, mc, 'R', [0.1, -0.08, 0.1]); K.expr(mc, { eyes: 'half', brows: 'raised', mouth: 'smugSmile' }); } });
  // M248-M250 being brave: her close, then the wide two-shot against the sun
  shot(T('M248'), { cam: K.cam([LX + 3.3, 1.9, -2.1], [LX, 1.8, -0.2], 34, 0, [LX + 3.2, 1.9, -2.0], [LX, 1.8, -0.2], 32, 0), ease: ease.lin,
    setup(c) { sunset(c); }, update(c, u, t) { zoeLog(c, t, { head: [4, 30, 0] }); K.expr(zoe, t > T('M249') ? { eyes: 'flat', brows: 'worried', mouth: 'smile' } : { eyes: 'open', brows: 'worried', mouth: 'flat' }); mcLog(c, t); } });
  shot(T('M250'), { cam: K.cam([LX - 6.5, 1.2, 0.8], [LX, 1.5, 0.7], 34, 0, [LX - 6.0, 1.2, 0.8], [LX, 1.5, 0.7], 33, 0), ease: ease.lin,
    setup(c) { sunset(c); }, update(c, u, t) { zoeLog(c, t, { head: [4, 40, 0] }, 0.42); K.expr(zoe, { eyes: 'half', brows: 'worried', mouth: 'smile' }); mcLog(c, t, { head: [4, -30, 0] }); K.expr(mc, { eyes: 'half', brows: 'worried', mouth: 'smile' }); } });
  // M251 "So an hour before the bonfire, you drop it back in Dana's pile." (shed, evening)
  shot(T('M251'), { cam: K.cam(Ws(1.8, 2.9, -2.5), Ws(0.9, 1.9, 0.1), 40, 2, Ws(1.7, 2.85, -2.3), Ws(0.9, 1.9, 0.1), 38, 2), ease: ease.lin,
    setup() { K.stage('shed'); sets.shed.lamp(1); sets.shed.piles.forEach(p => p.visible = true); }, update(c, u, t) { c.look.exposure = 0.92; const k = sm(seg(u, 0.25, 0.7)); K.put(mc, Ws(1.2, 0, 0.9), PI - 0.3, { shoulder_R: [-50 - 20 * k, 0, 6], elbow_R: [-20, 0, 0], head: [18, 0, 0] }, { t }); if (u < 0.7) K.hold(Pr.card, mc, 'R', [0, -0.1, 0.06]); else { Pr.card.visible = true; Pr.card.position.copy(Ws(0.7, 1.72, -0.5)); Pr.card.rotation.set(0, 0.3, 0); }
      K.put(dana, Ws(-1.6, 0, -2.6), 0.6, P.stand, { t }); K.expr(dana, 'neutral'); K.expr(mc, { eyes: 'half', brows: 'neutral', mouth: 'flat' }); } });
  // M252 "Dana reads it. Looks at you. Smiles in a very suspicious way."
  shot(T('M252'), { cam: K.cam(Ws(0.9, 2.9, 2.6), Ws(0.2, 2.75, -0.1), 40, 0, Ws(0.85, 2.9, 2.4), Ws(0.2, 2.75, -0.1), 38, 0), ease: ease.out,
    setup() { K.stage('shed'); sets.shed.lamp(1); sets.shed.piles.forEach(p => p.visible = true); }, update(c, u, t) { const look = t > word('M252', 'looks'), smile = t > word('M252', 'smiles'); K.put(dana, Ws(0.2, 0, -0.1), PI * 0.1, look ? { shoulder_R: [-40, 0, 8], elbow_R: [-60, 0, 0], head: [0, 30, 0] } : P.holdCard2, { t }); K.hold(Pr.card, dana, 'R', [0.1, -0.1, 0.1], [1.2, 0, 0]); Pr.card.scale.set(1.6, 0.4, 1.6);
      K.expr(dana, smile ? { eyes: 'smug', brows: 'cocky', mouth: 'smugSmile', blush: 0.4 } : look ? { eyes: 'open', brows: 'raised', mouth: 'flat', look: { x: 1, y: 0 } } : { eyes: 'half', brows: 'raised', mouth: 'o', look: { x: 0, y: -1 } }); K.put(mc, Ws(2.8, 0, 1.6), -PI * 0.7, P.stand, { t }); } });
  // M253 '"Ohhh. Okay."' Dana, eyebrows waggling; you, pink
  shot(T('M253'), { cam: K.two(dana, mc, { side: 1, fov: 40, extra: 0.4 }), ease: ease.out,
    setup() { K.stage('shed'); sets.shed.lamp(1); sets.shed.piles.forEach(p => p.visible = true); }, update(c, u, t, s) { K.put(dana, Ws(0.2, 0, -0.1), 0.9, { shoulder_R: [-40, 0, 8], elbow_R: [-60, 0, 0], head: [-4, 0, Math.sin(t * 6) * 6] }, { t }); K.hold(Pr.card, dana, 'R', [0.1, -0.1, 0.1], [1.2, 0, 0]); K.expr(dana, { eyes: 'smug', brows: 'cocky', mouth: 'smugOpen', blush: 0.4 });
      K.put(mc, Ws(1.8, 0, 1.2), -PI * 0.75, P.shy, { t }); K.expr(mc, { eyes: 'squint', brows: 'worried', mouth: 'wavy', blush: 1 }); s.cam = K.two(dana, mc, { side: 1, fov: 40, extra: 0.4 }); } });
}
