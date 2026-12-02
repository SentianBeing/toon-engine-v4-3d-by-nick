// MAIN episode (after the hook): "Your name doesn't really matter..." -> "Zoe would want you to."
import * as THREE from 'three';
import { Director, ease, seg, clamp01, over } from '../director.js';
import { buildWorld, makeKit, P, V, LETTER } from './ghost_main_kit.js';
import { resetSeed, rand } from '../toon.js';
import { seatPos, CHAPEL as KC } from '../env/chapel.js';

const PI = Math.PI;
const sm = x => x * x * (3 - 2 * x);
const lerp = THREE.MathUtils.lerp;

export function makeDirector(studio, timing) {
  const W = buildWorld(studio);
  const K = makeKit(studio, W);
  const { sets, C, Pr, O } = W;
  const { mc, mcGlow, zoe, zoeAlive, zoeKid, theo, nina, priya, brandon, chloe, gupta, mcMom, sister, barber, lunchLady, franklin, rival, girlBlonde, girlVend, girlLocker, mom, grandma } = C;
  const SB = sets.bedroom, SK = sets.kitchen, SX = sets.exterior, SP = sets.parking, SH = sets.hallway, SA = sets.artroom, SC = sets.cafeteria, SG = sets.gym, SBa = sets.barber, SS = sets.street, SSt = sets.stall, SPa = sets.parlour;
  sets.chapel.update = (t) => { W.env.update(t, 1 / 24); W.fun.crowd.update(t); W.fun.crowdStand.update(t); };
  for (const s of ['bedroom', 'kitchen', 'exterior', 'parking', 'hallway', 'artroom', 'cafeteria', 'gym', 'barber', 'street', 'stall', 'parlour']) sets[s].crowds.forEach(c => c.setHidden([]));

  return new Director(studio, timing, (ctx) => {
    ctx.env = { update: (t) => { if (K.current) K.current.update(t); } };
    ctx.talkers = K.allChars;
    ctx.speakers = (who) => who === 'zoe' ? (zoeAlive.root.visible ? zoeAlive : zoe) : who === 'mc' ? (mcGlow.root.visible ? mcGlow : mc) : C[who] || null;
    const L = ctx.L;
    const T = id => L[id].start - 0.06, E = id => L[id].end;
    const at = (id, f) => L[id].start + (L[id].end - L[id].start) * f;
    const word = (id, w, n = 0) => { const ws = L[id].words.filter(x => x.w.toLowerCase().replace(/[^a-z0-9']/g, '') === w); return (ws[n] || ws[0] || { s: L[id].start }).s; };
    const S = [];
    const shot = (t0, o) => S.push({ t0, ...o });
    const Z = (c, ch, e) => K.expr(c, ch, e);
    const mcSad = { eyes: 'open', brows: 'worried', mouth: 'flat' };
    const happy = 'happy', smile = 'smile';

    // ===================================================================== TITLE + "nobody uses your name" (hallway)
    const hw = (x, a, b) => b === undefined ? K.w('hallway', x, 0, a) : K.w('hallway', x, a, b);
    shot(0, { setup() { SH.crowd.resetGlare(); },
      update(c, u, t, s) { K.stage('hallway', c); K.walk(mc, hw(-1.5, 24), hw(-1.0, 14), 0, 4, t, { extra: P.slump }); Z(c, mc, mcSad);
        s.cam = K.camAt(hw(2.5, 3.2, 31), hw(-0.5, 2.6, 14), 46, 0, hw(2.0, 3.0, 28), hw(-0.6, 2.6, 13), 44, 0);
        O.title.innerHTML = 'WHAT IF YOUR CRUSH BECAME A GHOST<br>ONLY YOU COULD SEE?'; const k = seg(t, 0.2, 0.7) * (1 - seg(t, T('M001') - 0.5, T('M001'))); O.title.style.opacity = k; O.title.style.transform = `scale(${0.92 + 0.08 * ease.out(seg(t, 0.2, 0.9))})`; } });
    shot(T('M001'), { setup() { SH.crowd.glareAt(hw(-1, 2.6, 8), 1e8); },
      update(c, u, t, s) { K.stage('hallway', c); const k = K.walk(mc, hw(-1.0, 16), hw(-0.6, 4), s.t0, E('M001') + 0.4, t, { extra: P.slump }); Z(c, mc, mcSad);
        s.cam = K.camAt(K.head(mc).add(V(1.2, 0.2, -4.2)), K.face(mc).add(V(0, -0.3, 0)), 42, 0);
        K.tag(c, 'noname', mc, 'NAME: ???', 'nobody uses it', at('M001', 0.45), 'warn', 0.45); } });
    shot(T('M002'), { update(c, u, t, s) { K.stage('hallway', c); K.put(mc, hw(-0.6, 4), PI, P.slump, { t }); Z(c, mc, mcSad);
        s.cam = K.close(mc, { d: 2.4, yaw: 20, fov: 42 }); K.screenTag(c, 'day', -0.55, 0.55, 'DAY 214', 'same orange hoodie', at('M002', 0.3)); } });
    // art room, lunch alone
    const ar = (x, a, b) => b === undefined ? K.w('artroom', x, 0, a) : K.w('artroom', x, a, b);
    shot(T('M003'), { update(c, u, t, s) { K.stage('artroom', c); SA.setBoard('art'); SA.crowd.group.visible = false;
        K.sit(mc, SA.marks.t0L_bS, PI, 0.95, { shoulder_R: [-60, 0, 12], elbow_R: [-110 + Math.sin(t * 3) * 10, 0, 0], head: [6, 0, 0] }, t); Z(c, mc, mcSad);
        K.hold(Pr.sandwich, mc, 'R', [0, -0.12, 0.08]);
        s.cam = K.camAt(ar(1.2, 3.6, 2.6), ar(-3.6, 2.3, -2.0), 44, 0, ar(0.6, 3.5, 2.2), ar(-3.6, 2.3, -2.0), 40, 0); } });
    shot(T('M004'), { update(c, u, t, s) { K.stage('artroom', c); SA.crowd.group.visible = false;
        K.sit(mc, SA.marks.t0L_bS, PI, 0.95, { shoulder_R: [-55, 0, 8], elbow_R: [-85, 0, 0], head: [16, 0, 0] }, t); Z(c, mc, { eyes: 'open', brows: 'neutral', mouth: 'flat', look: { x: 0, y: -1 } });
        K.hold(Pr.pencil, mc, 'R', [0, -0.12, 0.06], [1.2, 0, 0.3]);
        s.cam = K.close(mc, { d: 2.2, yaw: -30, h: 0.5, fov: 44, tY: -0.6 });
        K.screenTag(c, 'gf', 0.5, 0.55, 'CLOSEST TO A GIRLFRIEND:', '"can I borrow a pencil?"', at('M004', 0.55)); } });

    // ===================================================================== FLASHBACK: the pencil (art class, 8 months ago)
    const flash = (c) => { c.look.sat = 0.78; c.look.vig = 0.55; };
    const artHide = ['t0L_aS', 't0L_bS', 't0L_aN', 't0L_bN'];
    const classSeat = (c, t, zoeExtra = {}, mcExtra = {}) => {
      K.stage('artroom', c); SA.setBoard('art'); SA.crowd.setHidden(artHide); flash(c);
      K.sit(mc, SA.marks.t0L_bS, PI, 0.95, { shoulder_R: [-50, 0, 8], elbow_R: [-80, 0, 0], head: [10, 0, 0], ...mcExtra }, t);
      K.sit(zoeAlive, SA.marks.t0L_aS, PI, 0.95, { shoulder_R: [-40, 0, 8], elbow_R: [-70, 0, 0], ...zoeExtra }, t);
    };
    shot(T('M005'), { update(c, u, t, s) { classSeat(c, t, { head: [4, -25, 0] }); Z(c, zoeAlive, smile); Z(c, mc, { eyes: 'open', brows: 'raised', mouth: 'flat' });
        s.cam = K.close(zoeAlive, { d: 2.6, yaw: -20, fov: 40 }); K.tag(c, 'zoeA', zoeAlive, 'ZOE PARK', 'homecoming queen · swim captain', at('M005', 0.3), '', 0.35); } });
    shot(T('M006'), { update(c, u, t, s) { const k = sm(seg(u, 0.25, 0.6));
        classSeat(c, t, { spine: [0, 0, 18 * k], chest: [0, -20 * k, 10 * k], head: [6, -35 * k, 0], shoulder_R: [-40, 0, 8] }); Z(c, zoeAlive, smile); Z(c, mc, { eyes: 'wide', brows: 'raised', mouth: 'flat' });
        s.cam = K.two(zoeAlive, mc, { side: -1, fov: 40, extra: 0.6, h: 0.5 }); K.screenTag(c, 'ago', -0.62, 0.62, '8 MONTHS AGO', 'art class', T('M006') + 0.1); } });
    shot(T('M007'), { update(c, u, t, s) { const k = sm(seg(u, 0.1, 0.5));
        classSeat(c, t, { spine: [0, 0, 18], chest: [0, -20, 10], head: [6, -35, 0], shoulder_L: [-70 * k, 0, 0], elbow_L: [-20 * k, 0, 0] }, { shoulder_L: [-60 * k, 0, -20 * k], elbow_L: [-20, 0, 0] });
        Z(c, mc, { eyes: 'open', brows: 'raised', mouth: 'smile' }); Z(c, zoeAlive, smile);
        K.hold(Pr.pencil, k < 0.95 ? mc : zoeAlive, 'L', [0, -0.12, 0.06], [1.4, 0, 0]);
        s.cam = K.close(mc, { d: 2.3, yaw: 30, fov: 42 }); } });
    shot(T('M008'), { update(c, u, t, s) { classSeat(c, t, { head: [6, 0, 0] }, { head: [8, -10, 0] }); Z(c, mc, { eyes: 'wide', brows: 'raised', mouth: 'flat' }); Z(c, zoeAlive, smile);
        K.hold(Pr.pencil, zoeAlive, 'R', [0, -0.12, 0.06], [1.4, 0, 0]);
        s.cam = K.camAt(ar(-5.2, 3.0, 2.4), ar(-5.2, 2.2, -1.75), 42, 0, ar(-5.2, 2.9, 1.8), ar(-5.2, 2.2, -1.75), 40, 0);
        K.screenTag(c, 'conv', 0, 0.62, 'LONGEST CONVERSATION', 'total: 1 word', at('M008', 0.35), 'warn'); } });
    shot(T('M009'), { update(c, u, t, s) { classSeat(c, t); zoeAlive.root.visible = false; SA.crowd.setHidden(['t0L_bS']);
        const k = K.walk(zoeAlive, ar(-6.6, -0.2), ar(6.5, 6.5), s.t0, E('M009') + 0.2, t, { extra: { shoulder_R: [-60, 0, 0], elbow_R: [-60, 0, 0] } }); Z(c, zoeAlive, happy);
        K.hold(Pr.pencil, zoeAlive, 'R', [0, -0.12, 0.06], [1.4 + t * 6, 0, 0]);
        K.look(mc, K.head(zoeAlive), 1); Z(c, mc, { eyes: 'open', brows: 'worried', mouth: 'flat' });
        s.cam = K.camAt(ar(-1.0, 4.6, 6.0), K.head(mc).lerp(K.head(zoeAlive), 0.4).add(V(0, -0.6, 0)), 54, 0);
        K.screenTag(c, 'gave', -0.5, 0.55, 'PENCIL RETURNED:', 'never', at('M009', 0.15)); } });

    // ===================================================================== THEO (hallway lockers)
    const theoLaugh = (t) => ({ chest: [6 + Math.sin(t * 18) * 4, 0, 0], head: [-10 + Math.sin(t * 18) * 3, 0, 0], shoulder_L: [-20, 0, -6], elbow_L: [-90, 0, 0], shoulder_R: [-30, 0, 6], elbow_R: [-100, 0, 0] });
    shot(T('M010'), { setup() { SH.crowd.resetGlare(); }, update(c, u, t, s) { K.stage('hallway', c);
        K.put(mc, hw(3.4, -10), -PI / 2 + 0.3, P.stand, { t }); K.put(theo, hw(3.2, -12.2), -PI / 2 + 0.9, theoLaugh(t), { t, idle: 0 }); Z(c, theo, happy); Z(c, mc, { eyes: 'half', brows: 'neutral', mouth: 'flat' });
        s.cam = K.two(theo, mc, { side: 1, fov: 40, extra: 0.5 }); K.tag(c, 'theo', theo, 'THEO', 'best friend', at('M010', 0.3), '', 0.3); } });
    shot(T('M011'), { update(c, u, t, s) { K.stage('hallway', c);
        K.put(mc, hw(3.4, -10), -PI / 2 + 0.3, P.stand, { t }); K.put(theo, hw(3.2, -12.2), -PI / 2 + 0.9, u < 0.7 ? P.talkR : theoLaugh(t), { t }); K.look(theo, K.head(mc)); Z(c, theo, u < 0.7 ? { eyes: 'open', brows: 'raised', mouth: 'smile' } : happy);
        s.cam = K.close(theo, { d: 3.0, yaw: -25, fov: 42 });
        K.screenTag(c, 'q', -0.55, 0.55, 'HOMECOMING QUEEN 👑', '', word('M011', 'homecoming'), 'warn', -4); K.screenTag(c, 's', 0.55, 0.5, 'SWIM CAPTAIN 🏊', '', word('M011', 'swim'), 'warn', 4); K.screenTag(c, 'p', 0, 0.68, 'RELATIONSHIP: 1 PENCIL', '', word('M011', 'pencil'), 'big'); } });
    shot(T('M012'), { update(c, u, t, s) { K.stage('hallway', c); K.put(mc, hw(3.4, -10), -PI / 2 + 0.3, P.stand, { t }); K.put(theo, hw(3.2, -12.2), -PI / 2 + 0.9, theoLaugh(t), { t, idle: 0 }); Z(c, theo, happy);
        Z(c, mc, { eyes: 'half', brows: 'neutral', mouth: 'flat' }); s.cam = K.close(mc, { d: 2.2, yaw: 15, fov: 38, push: 0.1 }); } });

    // ===================================================================== SATURDAY NIGHT: the group chats (bedroom, night)
    const bd = (x, y, z) => K.w('bedroom', x, y, z);
    const mcOnBedSit = (t, extra = {}) => K.sit(mc, bd(-1.4, 0, -2.6), -PI / 2, 1.15, { ...P.phoneHold, ...extra }, t);
    shot(T('M013'), { update(c, u, t, s) { K.stage('bedroom', c); SB.wb.visible = false; SB.setNight(true); SB.lampOn = true; c.look.exposure = 0.9;
        mcOnBedSit(t); Z(c, mc, { eyes: 'open', brows: 'neutral', mouth: 'flat', look: { x: 0, y: -1 } }); K.hold(Pr.phone, mc, 'R', [0.05, -0.12, 0.1], [-0.5, 0, 0]);
        s.cam = K.close(mc, { d: 3.0, yaw: -40, h: 0.6, fov: 44, tY: -0.4 });
        const n = Math.min(6, Math.floor(seg(t, s.t0 + 0.3, E('M013')) * 7)); const chats = [['swim team 🏊', 'omg did you see'], ['class of 2026', 'is this real??'], ['the girls 🖤', '…'], ['art club', 'wait what happened'], ['bio lab group', 'call me'], ['theo', 'BRO check the group chat']];
        O.phone.style.opacity = 1; O.phone.style.transform = 'translateX(-50%) rotate(-2deg)'; O.phone.style.left = '74%'; O.phoneScr.innerHTML = chats.slice(0, n).map(([a, b]) => `<div class="note"><b>${a}</b>${b}</div>`).join(''); } });
    shot(T('M014'), { update(c, u, t, s) { K.stage('bedroom', c); SB.wb.visible = false; SB.setNight(true); c.look.exposure = 0.9; mcOnBedSit(t); Z(c, mc, { eyes: 'wide', brows: 'raised', mouth: 'o' }); K.hold(Pr.phone, mc, 'R', [0.05, -0.12, 0.1], [-0.5, 0, 0]);
        s.cam = K.close(mc, { d: 2.2, yaw: -20, h: 0.2, fov: 38, push: 0.35 });
        O.phone.style.opacity = 1; O.phone.style.left = '74%'; O.phoneScr.innerHTML = `<div class="note big"><b>BREAKING · local news</b>Zoe Park. Found on Maple Street. 11:52 PM.</div><div class="note"><b>class of 2026</b>no no no no</div><div class="note"><b>swim team 🏊</b>😭😭😭</div>`; } });
    const ex = (x, y, z) => K.w('exterior', x, y, z);
    shot(T('M015'), { update(c, u, t, s) { K.stage('exterior', c); SX.bike.visible = false; SX.setMode('night'); c.look.exposure = 0.9;
        s.cam = K.camAt(ex(-14, 5, 34), ex(0, 4, 0), 46, 0, ex(-11, 4.6, 31), ex(0, 4, 0), 44, 0);
        K.worldTag(c, 'maple', ex(-16, 9.5, 23.2), 'MAPLE ST', 'your street', at('M015', 0.0)); K.worldTag(c, 'heard', ex(-7, 9.5, -4), 'YOU HEARD:', 'nothing', at('M015', 0.55), 'warn'); } });

    // ===================================================================== BACK AT THE FUNERAL (chapel recap)
    shot(T('M016'), { setup() { W.fun.crowd.glareAt(V(seatPos(-1, 10, 0).x, 2.5, seatPos(-1, 10, 0).z), -10); W.fun.crowdStand.glareAt(V(seatPos(-1, 10, 0).x, 2.5, seatPos(-1, 10, 0).z), -10); },
      update(c, u, t, s) { K.stage('chapel', c); c.look.rewind = Math.max(0, 0.7 - u * 3); c.look.sat = 0.85;
        const ms = seatPos(-1, 10, 0); K.sit(mc, V(ms.x, 0, ms.z + 0.05), PI, KC.seatY, { head: [0, -40, Math.sin(t * 40) * 2], chest: [0, -8, 0] }, t); Z(c, mc, { eyes: 'wide', brows: 'worried', mouth: 'wavy', sweat: true });
        K.put(zoe, V(ms.x + 1.08, 0, ms.z + 0.05), -PI / 2, over(P.grabShoulders, { head: [-26, 0, 6], chest: [6, 0, 0] }), { idle: 0 }); Z(c, zoe, { eyes: 'open', brows: 'worried', mouth: 'flat' });
        const hz = K.head(zoe); s.cam = K.camAt(V(ms.x - 1.3, 3.7, ms.z + 1.1), hz.clone().add(V(-0.2, -0.35, 0)), 34, 2, V(ms.x - 1.15, 3.65, ms.z + 0.9), hz.clone().add(V(-0.2, -0.35, 0)), 32, 2);
        W.fun.crowd.setHidden(['-1,9,0', '-1,9,1', '-1,9,2']); } });

    // ===================================================================== PARKING LOT: the leash
    const pk = (x, y, z) => K.w('parking', x, y, z);
    const carPos = (t) => { const t0 = at('M018', 0.05), t1 = at('M018', 0.62); const k = clamp01((t - t0) / (t1 - t0)); return pk(-4 + sm(k) * 42, 0, 12); };
    const placeCar = (t) => { const p = carPos(t); SP.car.g.position.copy(p); SP.car.g.rotation.y = 0; return p; };
    const inCar = (ch, seat, t, extra = {}) => { const g = SP.car.g; g.updateMatrixWorld(true); const p = SP.car.seats[seat].clone().applyMatrix4(g.matrixWorld); K.sit(ch, V(p.x, 0, p.z), PI / 2, 0, extra, t); ch.rootY = p.y - (ch.p.thigh + ch.p.shin + ch.p.ankleH); ch.J.root.position.y = ch.rootY; };
    shot(T('M017'), { update(c, u, t, s) { K.stage('parking', c); placeCar(t);
        K.put(mom, pk(-6, 0, -11), 0.3, P.handMouthSob, { t }); Z(c, mom, { eyes: 'closed', brows: 'worried', mouth: 'frown', tears: true }); K.put(grandma, pk(-8.2, 0, -11.5), 0.5, P.stand, { t }); Z(c, grandma, 'sad');
        K.put(zoe, pk(-4.6, 0, -10.6), -0.9, over(P.hug, { head: [8, 0, 10] }), { t }); Z(c, zoe, { eyes: 'closed', brows: 'worried', mouth: 'frown' });
        inCar(mc, 'backR', t); inCar(mcMom, 'driver', t, { shoulder_L: [-60, 0, 0], shoulder_R: [-60, 0, 0], elbow_L: [-40, 0, 0], elbow_R: [-40, 0, 0] });
        s.cam = K.two(mom, zoe, { side: 1, fov: 40, extra: 1.2 }); K.tag(c, 'mom', mom, 'HER MOM', '', at('M017', 0.4), '', 0.3); } });
    shot(T('M018'), { update(c, u, t, s) { K.stage('parking', c); const cp = placeCar(t);
        K.put(mom, pk(-6, 0, -11), 0.3, P.handMouthSob, { t }); K.put(grandma, pk(-8.2, 0, -11.5), 0.5, P.stand, { t });
        inCar(mc, 'backR', t, { head: [0, 60, 0] }); inCar(mcMom, 'driver', t, { shoulder_L: [-60, 0, 0], shoulder_R: [-60, 0, 0], elbow_L: [-40, 0, 0], elbow_R: [-40, 0, 0] }); Z(c, mc, { eyes: 'wide', brows: 'worried', mouth: 'wavy' });
        const tYank = at('M018', 0.5), tLand = at('M018', 0.8);
        if (t < tYank) { K.put(zoe, pk(-4.6, 0, -10.6), -0.9, over(P.hug, { head: [8, 0, 10] }), { t }); Z(c, zoe, { eyes: 'closed', brows: 'worried', mouth: 'frown' }); }
        else { const k = clamp01((t - tYank) / (tLand - tYank)), e = ease.inOut(k); const from = pk(-4.6, 0, -10.6), to = cp.clone().add(V(-1.6, 0, 3.0)); const p = from.clone().lerp(to, e);
          K.put(zoe, p, Math.atan2(from.x - to.x, from.z - to.z), P.fly, { y: 1.2 + Math.sin(k * PI) * 2.5, idle: 0 }); zoe.root.rotateX(-1.1 * Math.sin(k * PI)); Z(c, zoe, { eyes: 'wide', brows: 'raised', mouth: 'O' }); }
        if (t < tYank - 0.3) s.cam = K.camAt(pk(18, 7, 34), pk(6, 2, 4), 48, 0, pk(20, 7, 33), pk(14, 2, 6), 48, 0);
        else s.cam = K.camAt(cp.clone().add(V(-10, 6, 18)), K.head(zoe).lerp(cp.clone().add(V(0, 2, 0)), 0.5), 50, -6, cp.clone().add(V(-9, 5.5, 17)), K.head(zoe).lerp(cp.clone().add(V(0, 2, 0)), 0.6), 50, -4);
        if (t > tYank) K.screenTag(c, 'yank', 0, 0.6, 'YANK!', '10 m limit', tYank, 'big warn', -6);
        K.worldTag(c, 'gate', pk(SP.gateX, 7.5, 12), 'THE GATE', '', at('M018', 0.3)); } });
    shot(T('M019'), { update(c, u, t, s) { K.stage('parking', c); const cp = placeCar(1e9);
        inCar(mc, 'backR', t, { head: [0, -60, 0] }); inCar(mcMom, 'driver', t, { shoulder_L: [-60, 0, 0], shoulder_R: [-60, 0, 0], elbow_L: [-40, 0, 0], elbow_R: [-40, 0, 0] });
        const k = sm(seg(u, 0.0, 0.25));
        inCar(zoe, 'backL', t, { spine: [-20 * (1 - k), 0, 25 * (1 - k)], head: [-10, -30, 8], shoulder_L: [30 * (1 - k), 0, 60 * (1 - k)] }); Z(c, zoe, u < 0.45 ? { eyes: 'closed', brows: 'angry', mouth: 'O' } : { eyes: 'half', brows: 'angry', mouth: 'flat' });
        Z(c, mc, { eyes: 'wide', brows: 'worried', mouth: 'wavy', sweat: true });
        const mid = K.head(mc).lerp(K.head(zoe), 0.5); s.cam = K.camAt(mid.clone().add(V(0.4, 0.15, 5.2)), mid.clone().add(V(0, -0.35, 0)), 40, u < 0.3 ? 6 : 0, mid.clone().add(V(0.4, 0.15, 4.8)), mid.clone().add(V(0, -0.35, 0)), 38, 0);
        if (u < 0.4) K.screenTag(c, 'ow', 0, 0.6, 'OW.', '', s.t0 + 0.2, 'big'); } });

    // ===================================================================== DINNER
    const kt = (x, y, z) => K.w('kitchen', x, y, z);
    const dinner = (c, t, zoePose = P.stand, mcExtra = {}) => {
      K.stage('kitchen', c);
      K.sit(mc, SK.marks.seat_mc, PI, 1.0, { shoulder_R: [-45, 0, 8], elbow_R: [-70, 0, 0], ...mcExtra }, t);
      K.sit(sister, SK.marks.seat_sister, PI, 1.0, { shoulder_R: [-50, 0, 8], elbow_R: [-90 + Math.sin(t * 4) * 15, 0, 0], head: [12, 0, 0] }, t); K.expr(c, sister, { eyes: 'happy', brows: 'raised', mouth: 'smile' });
      K.sit(mcMom, SK.marks.seat_mom, 0, 1.0, { shoulder_R: [-45, 0, 8], elbow_R: [-70, 0, 0] }, t);
      K.put(zoe, SK.marks.zoeByMC, PI * 0.82, zoePose, { t, idle: 0.5 });
    };
    shot(T('M020'), { update(c, u, t, s) { const k = sm(seg(u, 0.2, 0.8)); dinner(c, t, blendP(P.stand, P.reachDown, k)); Z(c, zoe, { eyes: 'half', brows: 'raised', mouth: 'smirk' }); Z(c, mc, 'neutral'); Z(c, mcMom, 'smile');
        s.cam = K.camAt(kt(-5.4, 4.3, -2.2), kt(-1.9, 2.3, 1.5), 42, 0, kt(-5.0, 4.1, -1.9), kt(-1.9, 2.3, 1.5), 40, 0); K.screenTag(c, 'dump', 0.5, 0.6, 'TARGET: 1 DUMPLING', '', at('M020', 0.5)); } });
    shot(T('M021'), { update(c, u, t, s) { // hand through dumpling -> plate -> sister's head
        const k1 = sm(seg(u, 0, 0.3)), k3 = sm(seg(u, 0.55, 0.9));
        dinner(c, t, over(blendP(P.reachDown, { ...P.reach, chest: [10, 40 * k3, 0], spine: [6, 30 * k3, 0] }, k3), { shoulder_R: [-62 + 30 * k1 - 20 * k3, 0, -6], elbow_R: [-5, 0, 0] }));
        Z(c, zoe, k3 > 0.5 ? { eyes: 'wide', brows: 'raised', mouth: 'o' } : { eyes: 'open', brows: 'worried', mouth: 'flat' }); Z(c, mc, { eyes: 'wide', brows: 'raised', mouth: 'flat' });
        s.cam = u < 0.5 ? K.camAt(kt(-1.8, 3.4, -2.2), kt(-1.4, 2.1, 1.0), 40, 0) : K.camAt(kt(0.6, 3.4, -2.4), kt(0.2, 2.6, 1.6), 44, 0);
        K.screenTag(c, 't1', -0.5, 0.6, 'THROUGH IT', '', word('M021', 'through', 0), 'warn'); K.screenTag(c, 't2', 0, 0.68, 'THROUGH THE PLATE', '', word('M021', 'plate'), 'warn'); if (u > 0.55) K.screenTag(c, 't3', 0.5, 0.6, "THROUGH SIS'S HEAD", '', word('M021', 'head'), 'warn'); } });
    shot(T('M022'), { update(c, u, t, s) { const k = sm(seg(u, 0.2, 0.55)); dinner(c, t, blendP(P.stand, P.poke, k), { shoulder_L: [-20, 0, -10 - 15 * k] }); Z(c, zoe, k > 0.9 ? { eyes: 'wide', brows: 'raised', mouth: 'O' } : { eyes: 'open', brows: 'neutral', mouth: 'flat' });
        Z(c, mc, k > 0.9 ? { eyes: 'wide', brows: 'raised', mouth: 'O' } : 'neutral'); s.cam = K.camAt(kt(-2.6, 3.3, -1.6), kt(-1.8, 2.7, 1.7), 40, 0);
        if (k > 0.9) K.screenTag(c, 'boop', 0, 0.55, '*BOOP*', 'she can touch YOU', at('M022', 0.55), 'ghost'); } });
    shot(T('M023'), { update(c, u, t, s) { const sw = Math.sin(t * 14) * 30; dinner(c, t, P.stand, { shoulder_L: [-70, 0, 40 + sw], elbow_L: [-40, 0, 0], head: [0, 25, 0] }); Z(c, mc, { eyes: 'wide', brows: 'angry', mouth: 'wavy' }); Z(c, mcMom, { eyes: 'half', brows: 'raised', mouth: 'flat' }); Z(c, zoe, happy);
        s.cam = K.camAt(kt(1.1, 3.7, -4.4), kt(-1.3, 2.4, 1.6), 44, 0); } });
    shot(T('M024'), { update(c, u, t, s) { dinner(c, t); Z(c, mc, { eyes: 'open', brows: 'worried', mouth: 'wavy', sweat: true }); Z(c, zoe, happy); s.cam = K.close(mc, { d: 2.4, yaw: 10, fov: 40 }); } });
    shot(T('M025'), { update(c, u, t, s) { dinner(c, t); Z(c, mcMom, { eyes: 'half', brows: 'raised', mouth: 'flat' }); s.cam = K.camAt(kt(0.9, 3.9, 2.6), kt(0, 2.85, -2.0), 36, 0); K.worldTag(c, 'march', kt(7, 4.4, -7), 'MARCH', '(no mosquitoes)', at('M025', 0.3), 'warn'); } });
    shot(T('M026'), { update(c, u, t, s) { dinner(c, t, P.laughBend); Z(c, mc, { eyes: 'half', brows: 'worried', mouth: 'smile' }); Z(c, zoe, happy); s.cam = K.two(mc, zoe, { side: 1, fov: 40, extra: 0.5 }); } });

    // ===================================================================== THE WALL AT THE SIDEWALK (exterior night)
    const mcDoor = ex(0.5, 0, -1.4);
    const night = (c) => { K.stage('exterior', c); SX.bike.visible = false; SX.setMode('night'); c.look.exposure = 0.92; SX.ring.material.opacity = 0; SX.ripple.material.opacity = 0; };
    shot(T('M027'), { update(c, u, t, s) { night(c); K.put(mc, mcDoor, 0, P.stand, { t }); K.put(zoe, ex(1.8, 0, 1.2), PI + 0.3, P.talkL, { t }); Z(c, zoe, 'sad'); Z(c, mc, mcSad);
        s.cam = K.two(mc, zoe, { side: -1, fov: 40, extra: 0.6 }); } });
    const wallZ = 19.6;
    shot(T('M028'), { update(c, u, t, s) { night(c); K.put(mc, mcDoor, 0, P.stand, { t });
        const tHit = word('M028', 'stops'); const k = K.walk(zoe, ex(1.8, 0, 1.2), ex(2.2, 0, wallZ), s.t0, tHit, t);
        if (t > tHit) { const b = sm(clamp01((t - tHit) / 0.25)); K.put(zoe, ex(2.2, 0, wallZ - 0.4 * Math.sin(b * PI)), 0, over(P.stand, { head: [-15 * Math.sin(b * PI), 0, 0], chest: [-8 * Math.sin(b * PI), 0, 0] }), { idle: 0 });
          SX.ripple.material.opacity = Math.max(0, 1 - (t - tHit) * 1.5); SX.ripple.position.set(2.2, 2.6, wallZ + 0.3); SX.ripple.scale.setScalar(1 + (t - tHit) * 2); Z(c, zoe, { eyes: 'wide', brows: 'raised', mouth: 'O' }); }
        else Z(c, zoe, 'sad');
        s.cam = t < tHit ? K.camAt(ex(10, 5, 26), K.head(zoe), 40, 0) : K.camAt(ex(7, 3.6, 25), ex(2.2, 2.6, wallZ), 34, -4);
        if (t > tHit) K.screenTag(c, 'wall', 0.35, 0.55, 'INVISIBLE WALL', '', tHit + 0.05, 'ghost', 5); } });
    shot(T('M029'), { update(c, u, t, s) { night(c); const k = K.walk(mc, mcDoor, ex(0.6, 0, 6), s.t0, at('M029', 0.6), t);
        SX.ring.position.copy(K.head(mc).sub(SX.origin).setY(0.06)); SX.ring.material.opacity = sm(seg(u, 0.2, 0.5)) * 0.9;
        K.put(zoe, ex(2.2, 0, wallZ + (K.head(mc).z - mcDoor.z)), PI, P.stand, { t }); Z(c, zoe, { eyes: 'wide', brows: 'raised', mouth: 'o' }); Z(c, mc, { eyes: 'open', brows: 'raised', mouth: 'flat' });
        s.cam = K.camAt(ex(-22, 26, 10), ex(0.6, 0, 9), 50, 0, ex(-20, 24, 11), ex(0.6, 0, 10), 50, 0);
        K.worldTag(c, 'ten', K.head(mc).clone().setY(0).add(V(0, 1.2, 21)), '10 m', 'ghost leash', at('M029', 0.55), 'ghost'); } });
    shot(T('M030'), { update(c, u, t, s) { night(c); const ph = Math.sin((t - s.t0) * 1.6);
        const mp = ex(0.6 + ph * 8, 0, 6), zp = ex(2.2 + ph * 8, 0, wallZ + 6 - 0.4);
        K.put(mc, mp, PI / 2 * Math.sign(Math.cos((t - s.t0) * 1.6)), over(P.walkA, {}), { t }); K.put(zoe, zp, PI, over(P.fly, { hip_L: [0, 0, 0], hip_R: [0, 0, 0] }), { t, idle: 0 }); zoe.root.rotateX(0.35);
        SX.ring.position.copy(mp.clone().sub(SX.origin).setY(0.06)); SX.ring.material.opacity = 0.9; Z(c, zoe, { eyes: 'half', brows: 'angry', mouth: 'flat' });
        s.cam = K.camAt(ex(-22, 26, 10), ex(0.6, 0, 12), 52, 0); } });
    const lawnTalk = (c, t) => { night(c); K.put(mc, ex(0.6, 0, 16.5), 0, P.stand, { t }); K.put(zoe, ex(1.6, 0, 19.0), PI + 0.4, P.crossArms, { t }); };
    shot(T('M031'), { update(c, u, t, s) { lawnTalk(c, t); Z(c, zoe, { eyes: 'half', brows: 'worried', mouth: 'flat' }); Z(c, mc, mcSad); s.cam = K.ots(mc, zoe, { fov: 36 }); } });
    shot(T('M032'), { update(c, u, t, s) { lawnTalk(c, t); Z(c, mc, { eyes: 'open', brows: 'worried', mouth: 'smile' }); s.cam = K.ots(zoe, mc, { fov: 36 }); } });
    shot(T('M033'), { update(c, u, t, s) { lawnTalk(c, t); Z(c, zoe, { eyes: 'half', brows: 'raised', mouth: 'smirk' }); s.cam = K.close(zoe, { d: 2.6, yaw: 20, fov: 40 }); K.screenTag(c, 'pg', -0.5, 0.55, 'HAUNTING:', 'the pencil guy ✏', word('M033', 'pencil'), 'ghost'); } });
    shot(T('M034'), { update(c, u, t, s) { lawnTalk(c, t); Z(c, mc, { eyes: 'wide', brows: 'raised', mouth: 'o' }); s.cam = K.close(mc, { d: 2.1, yaw: -15, fov: 36, push: 0.4 }); } });
    shot(T('M035'), { update(c, u, t, s) { lawnTalk(c, t); Z(c, zoe, { eyes: 'half', brows: 'raised', mouth: 'smile', blush: 1 }); s.cam = K.two(mc, zoe, { side: 1, fov: 38, extra: 0.6 }); } });

    // ===================================================================== SAME PILLOW (bedroom night)
    const pillowY = 1.64 + 0.47;
    const mcHead = bd(-3.15, pillowY - 0.1, -5.0), zoeHead = bd(-1.65, pillowY - 0.1, -5.0);
    const UP = V(0, 1, 0), FEET = V(0, 0, 1);
    const bedLie = (ch, h, turn, extra = {}) => K.lie(ch, h, FEET, UP, { head: [0, turn, 0], neck: [0, turn * 0.4, 0], shoulder_L: [-10, 0, 20], shoulder_R: [-10, 0, -20], elbow_L: [-30, 0, 0], elbow_R: [-30, 0, 0], hip_L: [-8, 0, 0], hip_R: [-8, 0, 0], knee_L: [10, 0, 0], knee_R: [10, 0, 0], ...extra });
    const overBed = (h, d = 2.6, fov = 44, roll = 0) => K.camAt(h.clone().add(V(0, d, 0.5)), h.clone().add(V(0, 0, 0.1)), fov, roll, h.clone().add(V(0, d - 0.25, 0.45)), h.clone().add(V(0, 0, 0.1)), fov - 2, roll);
    shot(T('M036'), { update(c, u, t, s) { K.stage('bedroom', c); SB.wb.visible = false; SB.setNight(true); const off = t > word('M036', 'light'); SB.lamp.visible = !off; c.look.exposure = off ? 0.68 : 0.9;
        const k = sm(seg(u, 0.5, 0.95)); bedLie(mc, mcHead, -28 * k); Z(c, mc, { eyes: 'half', brows: 'neutral', mouth: 'flat' });
        s.cam = K.camAt(bd(1.0, 5.4, 1.5), bd(-2.4, 1.6, -3.6), 46, 0); } });
    shot(T('M037'), { update(c, u, t, s) { K.stage('bedroom', c); SB.wb.visible = false; SB.setNight(true); SB.lamp.visible = false; c.look.exposure = 0.7;
        bedLie(mc, mcHead, -28); bedLie(zoe, zoeHead, 30); Z(c, zoe, { eyes: 'open', brows: 'neutral', mouth: 'flat' }); Z(c, mc, { eyes: 'half', brows: 'neutral', mouth: 'flat' });
        s.cam = overBed(mcHead.clone().lerp(zoeHead, 0.5), 3.4, 46); } });
    shot(T('M038'), { update(c, u, t, s) { K.stage('bedroom', c); SB.wb.visible = false; SB.setNight(true); SB.lamp.visible = false; c.look.exposure = 0.7; const k = sm(seg(u, 0.05, 0.4));
        K.lie(mc, mcHead.clone().add(V(-0.95 * k, -0.25 * k, 0)), FEET, UP.clone().applyAxisAngle(FEET, 0.7 * k).normalize(), { head: [0, -40, 0], shoulder_L: [-90 * k, 0, 70 * k], shoulder_R: [-90 * k, 0, -70 * k] }); bedLie(zoe, zoeHead, 30);
        Z(c, mc, { eyes: 'wide', brows: 'raised', mouth: 'O' }); Z(c, zoe, { eyes: 'open', brows: 'raised', mouth: 'flat' });
        s.cam = K.camAt(bd(-1.0, 4.2, -0.6), bd(-2.9, 1.7, -4.6), 46, 7); } });
    shot(T('M039'), { update(c, u, t, s) { K.stage('bedroom', c); SB.wb.visible = false; SB.setNight(true); SB.lamp.visible = false; c.look.exposure = 0.7;
        bedLie(mc, mcHead.clone().add(V(-0.2, 0, 0)), -28); bedLie(zoe, zoeHead, 30); Z(c, zoe, { eyes: 'half', brows: 'raised', mouth: 'smile' }); Z(c, mc, { eyes: 'wide', brows: 'worried', mouth: 'wavy' });
        s.cam = overBed(zoeHead, 2.2, 40); K.screenTag(c, 'comfy', 0.45, 0.55, 'ONLY COMFY SPOT', 'in a 10 m radius', word('M039', 'comfy'), 'ghost'); } });
    shot(T('M040'), { update(c, u, t, s) { K.stage('bedroom', c); SB.wb.visible = false; SB.setNight(true); SB.lamp.visible = false; c.look.exposure = 0.7;
        bedLie(mc, mcHead, -28); bedLie(zoe, zoeHead, 30); Z(c, mc, { eyes: 'wide', brows: 'raised', mouth: 'flat', blush: 1 }); Z(c, zoe, { eyes: 'half', brows: 'neutral', mouth: 'smile' });
        s.cam = overBed(mcHead, 2.2, 40);
        K.screenTag(c, 'sent', -0.5, 0.6, '2 YEARS:', '0 full sentences', at('M040', 0.1)); } });
    shot(T('M041'), { update(c, u, t, s) { K.stage('bedroom', c); SB.wb.visible = false; SB.setNight(true); SB.lamp.visible = false; c.look.exposure = 0.7;
        bedLie(mc, mcHead, 0); bedLie(zoe, zoeHead, 40); Z(c, mc, { eyes: 'wide', brows: 'worried', mouth: 'flat' }); Z(c, zoe, { eyes: 'closed', brows: 'neutral', mouth: 'smile' });
        s.cam = overBed(mcHead.clone().lerp(zoeHead, 0.5), 4.2, 48); const hrs = ['1:07', '2:31', '3:48', '4:52', '5:59'][Math.min(4, Math.floor(u * 5))]; K.screenTag(c, 'clock', 0.5, 0.6, hrs + ' AM', 'still awake', s.t0 + 0.1, 'warn'); } });

    // ===================================================================== WHITEBOARD INVESTIGATION (bedroom, morning)
    const wbLines = [];
    const board = (lines, extra = null) => { const key = JSON.stringify(lines) + (extra ? 'x' : ''); if (SB._wbKey === key) return; SB._wbKey = key; const cv = SB.wbCanvas.userData.canvas, g = cv.getContext('2d'); g.fillStyle = '#fbfbf8'; g.fillRect(0, 0, cv.width, cv.height);
      lines.forEach(([txt, x, y, size, col, strike]) => { g.fillStyle = col || '#1b2142'; g.font = `700 ${size || 56}px Caveat, 'Segoe Print', cursive`; g.fillText(txt, x, y); if (strike) { g.strokeStyle = '#d0402e'; g.lineWidth = 6; g.beginPath(); g.moveTo(x - 6, y - size * 0.3); g.lineTo(x + g.measureText(txt).width + 6, y - size * 0.3); g.stroke(); } });
      extra && extra(g); SB.wbCanvas.needsUpdate = true; };
    const WB = { title: ['WHO KILLED ZOE PARK?', 60, 90, 76, '#d0402e'], b: ['1. Brandon (the ex, dumped)', 70, 190, 52], c: ['2. Chloe (swim rival)', 70, 270, 52], g: ['3. Mr. Gupta (gave me a B+ !!)', 70, 350, 52], alibi: ['ALIBIS: ✓ ✓ ✓', 70, 450, 56, '#2a8a4a'], zero: ['= 0 MURDERERS', 520, 450, 60, '#d0402e'] };
    const wbPanel = () => { SB.root.updateMatrixWorld(true); return SB.wbPanel.getWorldPosition(new THREE.Vector3()); };
    const wbFront = () => { const n = new THREE.Vector3(0, 0, 1).applyQuaternion(SB.wbPanel.getWorldQuaternion(new THREE.Quaternion())); return n; };
    const morning = (c, t, mcPose = P.stand, zoePose = P.crossArms) => { K.stage('bedroom', c); SB.wb.visible = false; SB.setNight(false); SB.wb.visible = true; c.look.exposure = 1;
      const p = wbPanel(), n = wbFront(); const side = new THREE.Vector3().crossVectors(V(0, 1, 0), n).normalize();
      const writing = mcPose === P.writeBoard; const yawBoard = Math.atan2(-n.x, -n.z), yawOut = Math.atan2(n.x, n.z);
      const mp = p.clone().addScaledVector(n, writing ? 1.25 : 2.2).addScaledVector(side, -0.9).setY(0), zp = p.clone().addScaledVector(n, 1.6).addScaledVector(side, 2.6).setY(0);
      const toZ = Math.atan2(zp.x - mp.x, zp.z - mp.z), toM = Math.atan2(mp.x - zp.x, mp.z - zp.z);
      K.put(mc, mp, writing ? yawBoard + 0.5 : (toZ + yawOut) / 2 + (Math.abs(toZ - yawOut) > PI ? PI : 0), mcPose, { t });
      K.put(zoe, zp, (toM + yawOut) / 2 + (Math.abs(toM - yawOut) > PI ? PI : 0), zoePose, { t }); return { p, n, side }; };
    const boardCam = (o = {}) => { const p = wbPanel(), n = wbFront(), side = new THREE.Vector3().crossVectors(V(0, 1, 0), n).normalize(); const pos = p.clone().addScaledVector(n, (o.d ?? 5.2) + 1.2).addScaledVector(side, (o.s ?? 1.0) + 0.8).add(V(0, o.h ?? -0.3, 0)); return K.camAt(pos, p.clone().add(V(o.tx ?? 0.4, -0.6, 0)).addScaledVector(side, o.ts ?? 0.6), o.fov ?? 46, o.roll ?? 0, pos.clone().addScaledVector(n, -0.3), p.clone().add(V(0.4, -0.6, 0)).addScaledVector(side, o.ts ?? 0.6), (o.fov ?? 46) - 2, o.roll ?? 0); };
    shot(T('M042'), { update(c, u, t, s) { morning(c, t, P.writeBoard, P.pointR); board(u > 0.55 ? [WB.title] : []); K.hold(Pr.marker, mc, 'R', [0, -0.12, 0.05], [1.2, 0, 0]); Z(c, mc, { eyes: 'half', brows: 'worried', mouth: 'flat' }); Z(c, zoe, { eyes: 'open', brows: 'angry', mouth: 'flat' }); s.cam = boardCam(); } });
    shot(T('M043'), { update(c, u, t, s) { morning(c, t, P.stand, P.talkL); board([WB.title]); Z(c, zoe, { eyes: 'half', brows: 'angry', mouth: 'flat' }); Z(c, mc, { eyes: 'half', brows: 'raised', mouth: 'flat' }); s.cam = K.close(zoe, { d: 2.8, yaw: 25, fov: 40 }); K.screenTag(c, 'mem', -0.5, 0.6, 'LAST DAY:', 'no memory', at('M043', 0.1), 'ghost'); } });
    // suspects: board + quick cutaways
    const M044b = word('M044', 'brandon'), M044c = word('M044', 'chloe'), M044g = word('M044', 'gupta');
    shot(T('M044'), { update(c, u, t, s) { morning(c, t, P.writeBoard, P.pointR); board([WB.title, WB.b]); K.hold(Pr.marker, mc, 'R', [0, -0.12, 0.05], [1.2, 0, 0]); s.cam = boardCam({ d: 4.0, s: 0.2 }); } });
    shot(M044b - 0.1, { update(c, u, t, s) { K.stage('hallway', c); K.put(brandon, hw(-3.0, -14), PI * 0.85, P.phoneHold, { t }); Z(c, brandon, { eyes: 'half', brows: 'neutral', mouth: 'smirk' }); s.cam = K.close(brandon, { d: 3.2, yaw: 20, fov: 42 }); K.tag(c, 'sb', brandon, 'SUSPECT #1', 'Brandon · the ex', M044b, 'warn', 0.3); } });
    shot(M044c - 0.1, { update(c, u, t, s) { K.stage('hallway', c); K.put(chloe, hw(3.4, 6), -PI / 2 + 0.4, P.crossArms, { t }); Z(c, chloe, { eyes: 'half', brows: 'angry', mouth: 'flat' }); s.cam = K.close(chloe, { d: 3.2, yaw: -20, fov: 42 }); K.tag(c, 'sc', chloe, 'SUSPECT #2', 'Chloe · swim rival', M044c, 'warn', 0.3); } });
    shot(M044g - 0.1, { update(c, u, t, s) { K.stage('artroom', c); SA.setBoard('math'); SA.crowd.setHidden([]); K.put(gupta, ar(-1, -6.4), 0, P.talkR, { t }); Z(c, gupta, { eyes: 'half', brows: 'raised', mouth: 'flat' }); s.cam = K.close(gupta, { d: 3.4, yaw: 20, fov: 42 }); K.tag(c, 'sg', gupta, 'SUSPECT #3', 'Mr. Gupta · B+', M044g, 'warn', 0.3); } });
    shot(T('M045'), { update(c, u, t, s) { morning(c, t, P.stand, P.handsHips); board([WB.title, WB.b, WB.c, WB.g]); Z(c, zoe, { eyes: 'half', brows: 'angry', mouth: 'flat' }); s.cam = K.close(zoe, { d: 2.6, yaw: -20, fov: 38 }); } });
    shot(T('M046'), { update(c, u, t, s) { morning(c, t, P.writeBoard, P.shrug); const z = t > word('M046', 'zero'); const strike = a => [a[0], a[1], a[2], a[3], null, true]; board([WB.title, strike(WB.b), strike(WB.c), strike(WB.g), WB.alibi, ...(z ? [WB.zero] : [])]);
        K.hold(Pr.marker, mc, 'R', [0, -0.12, 0.05], [1.2, 0, 0]); Z(c, zoe, { eyes: 'half', brows: 'worried', mouth: 'flat' }); s.cam = boardCam({ d: 4.4, s: 0.6, fov: 44 }); } });
    // nobody knows your name
    shot(T('M047'), { update(c, u, t, s) { morning(c, t, P.stand, P.talkL); Z(c, zoe, { eyes: 'open', brows: 'worried', mouth: 'flat' }); Z(c, mc, mcSad); s.cam = K.two(zoe, mc, { side: -1, fov: 40, extra: 0.6 }); } });
    shot(T('M048'), { update(c, u, t, s) { K.stage('artroom', c); SA.setBoard('math'); SA.crowd.setHidden(['t0L_bS']); K.put(gupta, ar(-1, -6.4), 0.2, P.pointR, { t }); K.look(gupta, K.w('artroom', -3.6, 2.6, -1.75)); Z(c, gupta, { eyes: 'half', brows: 'raised', mouth: 'smile' });
        K.sit(mcGlow.root.visible ? mc : mc, SA.marks.t0L_bS, PI, 0.95, {}, t); Z(c, mc, { eyes: 'open', brows: 'worried', mouth: 'flat' });
        s.cam = K.ots(mc, gupta, { fov: 40 }); K.tag(c, 'kyle', gupta, '"…KYLE?"', '', word('M048', 'kyle'), 'warn', 0.3); K.tag(c, 'notkyle', mc, 'NOT KYLE', '', word('M048', 'kyle') + 0.4, '', 0.35); } });
    shot(T('M049'), { update(c, u, t, s) { morning(c, t, P.stand, P.talkL); Z(c, zoe, { eyes: 'open', brows: 'raised', mouth: 'flat' }); s.cam = K.ots(mc, zoe, { fov: 38 }); } });
    shot(T('M050'), { update(c, u, t, s) { morning(c, t, P.shrug, P.crossArms); Z(c, mc, { eyes: 'half', brows: 'worried', mouth: 'flat' }); s.cam = K.ots(zoe, mc, { fov: 38 }); } });
    shot(word('M050', 'lunch') - 0.15, { update(c, u, t, s) { K.stage('cafeteria', c); K.put(lunchLady, SC.marks.lunchLady, null, P.wave, { t }); Z(c, lunchLady, { eyes: 'happy', brows: 'raised', mouth: 'laugh' }); s.cam = K.close(lunchLady, { d: 3.4, yaw: 10, fov: 42 }); K.tag(c, 'll', lunchLady, 'THE LUNCH LADY', 'knows your name ✓', word('M050', 'lunch'), '', 0.3); } });
    shot(T('M051'), { update(c, u, t, s) { morning(c, t, P.stand, P.laughBend); Z(c, zoe, happy); Z(c, mc, mcSad); s.cam = K.two(zoe, mc, { side: -1, fov: 40, extra: 0.4 }); } });
    shot(T('M052'), { update(c, u, t, s) { morning(c, t, P.writeBoard, P.laughBend); const k2 = t > word('M052', 'mine');
        board([['YOUR FUNERAL:', 70, 140, 62], ['472 people', 110, 230, 70, '#2a8a4a'], ...(k2 ? [['MINE:', 560, 140, 62], ['Theo', 600, 230, 70, '#d0402e'], ['(late)', 640, 310, 52, '#d0402e']] : [])]);
        K.hold(Pr.marker, mc, 'R', [0, -0.12, 0.05], [1.2, 0, 0]); Z(c, zoe, happy); Z(c, mc, mcSad); s.cam = boardCam({ d: 4.6, s: 0.4, fov: 46 }); } });
    shot(T('M053'), { update(c, u, t, s) { morning(c, t, P.stand, P.stand); Z(c, zoe, { eyes: 'open', brows: 'worried', mouth: 'flat' }); s.cam = K.close(zoe, { d: 2.4, yaw: -15, fov: 36, push: 0.35 }); } });
    shot(T('M054'), { update(c, u, t, s) { morning(c, t, P.stand, P.stand); K.look(mc, K.head(zoe)); Z(c, mc, { eyes: 'open', brows: 'worried', mouth: 'frown' }); s.cam = K.close(mc, { d: 2.2, yaw: 20, fov: 36, push: 0.3 }); } });
    shot(T('M055'), { update(c, u, t, s) { const k = sm(seg(u, 0.45, 0.8)); morning(c, t, P.stand, blendP(P.stand, P.poke, k)); Z(c, zoe, { eyes: 'half', brows: 'angry', mouth: 'flat' }); Z(c, mc, k > 0.9 ? { eyes: 'wide', brows: 'raised', mouth: 'o' } : mcSad); s.cam = K.two(zoe, mc, { side: -1, fov: 36, extra: 0.2 }); } });
    shot(T('M056'), { update(c, u, t, s) { morning(c, t, P.stand, P.talkL); board([['SPRING DANCE', 80, 150, 80, '#e86aa0'], ['in 10 days', 140, 250, 64], ['goal: everyone knows your name', 80, 360, 50]]); Z(c, zoe, { eyes: 'open', brows: 'raised', mouth: 'smile' });
        s.cam = u < 0.5 ? K.close(zoe, { d: 2.8, yaw: 20, fov: 40 }) : boardCam({ d: 4.6, s: -0.6, fov: 46 }); } });
    shot(T('M057'), { update(c, u, t, s) { morning(c, t, P.shrug, P.handsHips); Z(c, mc, mcSad); s.cam = K.ots(zoe, mc, { fov: 38 }); } });
    shot(T('M058'), { update(c, u, t, s) { morning(c, t, P.stand, P.proud); Z(c, zoe, { eyes: 'half', brows: 'raised', mouth: 'smirk' }); s.cam = K.ots(mc, zoe, { fov: 38 }); } });
    shot(T('M059'), { update(c, u, t, s) { morning(c, t, P.stand, P.proud); Z(c, mc, { eyes: 'wide', brows: 'raised', mouth: 'o' }); s.cam = K.close(mc, { d: 2.3, yaw: 10, fov: 38 }); } });
    shot(T('M060'), { update(c, u, t, s) { morning(c, t, P.stand, P.handsHips); Z(c, zoe, { eyes: 'happy', brows: 'raised', mouth: 'smile' }); s.cam = K.close(zoe, { d: 2.5, yaw: -20, fov: 38 }); K.tag(c, 'mess', mc, 'A MESS', '(respectfully)', word('M060', 'mess'), 'warn', 0.3); } });
    shot(T('M061'), { update(c, u, t, s) { morning(c, t, P.stand, P.handsHips); Z(c, mc, { eyes: 'open', brows: 'raised', mouth: 'smile' }); s.cam = K.two(mc, zoe, { side: 1, fov: 40, extra: 0.5 }); } });
    shot(T('M062'), { update(c, u, t, s) { morning(c, t, P.stand, P.proud); Z(c, zoe, { eyes: 'happy', brows: 'raised', mouth: 'laugh' }); s.cam = K.close(zoe, { d: 2.6, yaw: 15, fov: 40 }); K.tag(c, 'proj', mc, 'PROJECT: YOU', 'deadline: spring dance', word('M062', 'last'), 'ghost', 0.3); } });

    // ===================================================================== GLOW-UP MONTAGE
    const clos = () => { SB.root.updateMatrixWorld(true); return SB.closet.getWorldPosition(new THREE.Vector3()); };
    shot(T('M063'), { update(c, u, t, s) { K.stage('bedroom', c); SB.wb.visible = false; SB.setNight(false); const cp = clos();
        K.put(zoe, cp.clone().add(V(2.2, 0, 0.6)), -PI / 2, P.reach, { t }); K.put(mc, cp.clone().add(V(4.2, 0, 2.2)), -PI / 2 - 0.4, P.stand, { t }); Z(c, zoe, { eyes: 'half', brows: 'angry', mouth: 'flat' }); Z(c, mc, mcSad);
        const n = Math.floor(seg(t, s.t0 + 0.6, E('M063')) * 3.5); SB.hoodies.forEach((h, i) => { h.rotation.x = i < n ? -0.25 + Math.sin(t * 6 + i) * 0.08 : 0; });
        s.cam = K.camAt(cp.clone().add(V(5.5, 3.6, 3.2)), cp.clone().add(V(0.4, 3.6, 0)), 44, 0);
        K.screenTag(c, 'st1', -0.6, 0.62, 'STEP 1:', 'the closet', s.t0 + 0.1); ['HOODIE', 'HOODIE', 'MATH CAMP 2021 HOODIE'].forEach((h, i) => { if (i < n) K.screenTag(c, 'h' + i, -0.1 + i * 0.25, 0.25 + i * 0.1, h, '', s.t0 + 0.6 + i * 0.5, i === 2 ? 'warn' : ''); }); } });
    shot(T('M064'), { update(c, u, t, s) { K.stage('bedroom', c); SB.wb.visible = false; SB.setNight(false); const cp = clos(); const k = sm(seg(u, 0.4, 0.8));
        K.put(zoe, cp.clone().add(V(2.0, 0, 0.6)), -PI / 2 + 0.6 * k, blendP(P.reach, P.proud, k), { t }); Z(c, zoe, k > 0.5 ? { eyes: 'wide', brows: 'raised', mouth: 'O' } : { eyes: 'open', brows: 'neutral', mouth: 'flat' });
        SB.jacket.position.z = -0.6 + k * 1.2; SB.jacket.position.y = 5.2 + k * 0.1;
        s.cam = K.camAt(cp.clone().add(V(3.6, 3.8, 1.2)), cp.clone().add(V(0.6, 4.2, 0.4)), 40, 0); if (k > 0.3) K.worldTag(c, 'jk', cp.clone().add(V(0.8, 6.5, 0.6)), 'BLACK JACKET', 'worn once · to a wedding', at('M064', 0.55), 'warn'); } });
    shot(T('M065'), { update(c, u, t, s) { K.stage('bedroom', c); SB.wb.visible = false; SB.setNight(false); const cp = clos(); SB.jacket.position.z = 0.6;
        K.put(zoe, cp.clone().add(V(2.4, 0, 1.2)), PI / 2 + 0.4, P.handsHips, { t }); K.put(mc, cp.clone().add(V(4.2, 0, 2.2)), -PI / 2 - 0.4, P.shrug, { t }); Z(c, zoe, { eyes: 'wide', brows: 'angry', mouth: 'O' }); Z(c, mc, { eyes: 'half', brows: 'worried', mouth: 'wavy' });
        s.cam = K.ots(mc, zoe, { fov: 40 }); } });
    // barber
    const cape = () => { K.hold(Pr.cape, mcGlow, 'R', [0, 0, 0]); mcGlow.root.updateMatrixWorld(true); const n = new THREE.Vector3(); mcGlow.J.neck.getWorldPosition(n); Pr.cape.position.copy(n).add(V(0, 0.05, 0)); Pr.cape.quaternion.copy(mcGlow.root.quaternion); Pr.cape.visible = true; };
    const shop = (c, t, bPose = P.crossArms) => { K.stage('barber', c); K.sit(mcGlow, SBa.marks.chair, 0, 1.33, {}, t); cape(); K.put(barber, SBa.marks.barber, -0.4, bPose, { t }); K.put(zoe, SBa.marks.zoeLean, 0.5, P.crossArms, { t }); };
    shot(T('M066'), { update(c, u, t, s) { shop(c, t); Z(c, barber, { eyes: 'half', brows: 'angry', mouth: 'flat' }); Z(c, mcGlow, { eyes: 'open', brows: 'worried', mouth: 'flat' }); Z(c, zoe, smile);
        s.cam = K.two(mcGlow, barber, { side: 1, fov: 42, extra: 1.0, h: 0.6 }); K.screenTag(c, 'st2', -0.6, 0.62, 'STEP 2:', 'her barber', s.t0 + 0.1); } });
    shot(T('M067'), { update(c, u, t, s) { shop(c, t, P.talkR); K.look(barber, K.head(mcGlow)); Z(c, barber, u < 0.5 ? { eyes: 'half', brows: 'angry', mouth: 'flat' } : { eyes: 'open', brows: 'raised', mouth: 'smile' }); Z(c, mcGlow, { eyes: 'open', brows: 'raised', mouth: 'smile' });
        s.cam = u < 0.5 ? K.close(barber, { d: 3.0, yaw: -10, fov: 40 }) : K.close(mcGlow, { d: 2.6, yaw: 15, fov: 40 }); if (u > 0.5) K.screenTag(c, 'hair', 0.5, 0.55, 'NEW HAIR ✓', '', at('M067', 0.55), 'warn'); } });
    // the walk (street, day)
    const st = (x, y, z) => K.w('street', x, y, z);
    shot(T('M068'), { update(c, u, t, s) { K.stage('street', c); SS.setMode('day'); const k = K.walk(mcGlow, st(-14, 0, 0), st(2, 0, 0), s.t0, E('M068') + 1.5, t, { extra: P.slump }); K.walk(zoe, st(-15.5, 0, 1.4), st(0.5, 0, 1.4), s.t0, E('M068') + 1.5, t);
        Z(c, mcGlow, mcSad); Z(c, zoe, { eyes: 'half', brows: 'angry', mouth: 'flat' }); s.cam = K.camAt(K.head(mcGlow).add(V(2, 0.4, 8)), K.head(mcGlow).add(V(0.5, -0.8, 0)), 44, 0);
        K.screenTag(c, 'st3', -0.6, 0.62, 'STEP 3:', 'the walk', s.t0 + 0.1); } });
    shot(T('M069'), { update(c, u, t, s) { K.stage('street', c); SS.setMode('day'); const k = sm(seg(u, 0.35, 0.65)); K.walk(mcGlow, st(-6, 0, 0), st(14, 0, 0), s.t0, E('M069') + 1, t, { extra: blendP(P.slump, P.proud, k) }); K.walk(zoe, st(-7.5, 0, 1.4), st(12.5, 0, 1.4), s.t0, E('M069') + 1, t, { extra: P.talkL });
        Z(c, zoe, { eyes: 'open', brows: 'angry', mouth: 'smile' }); Z(c, mcGlow, k > 0.5 ? { eyes: 'open', brows: 'raised', mouth: 'smile' } : mcSad);
        s.cam = K.camAt(K.head(mcGlow).add(V(-1.5, 0.3, 7)), K.head(mcGlow).add(V(0.8, -0.6, 0)), 44, 0); if (k > 0.5) K.tag(c, 'look', mcGlow, 'LOOK AT THE ROOM', '', at('M069', 0.55), 'ghost', 0.3); } });

    // ===================================================================== MONDAY: the hallway
    const hallSetup = (c) => { K.stage('hallway', c); };
    shot(T('M070'), { setup() { resetSeed(5); SH.crowd.glareAt(V(1000, 2.6, 0), T('M070') + 0.4, { expr: 'smile' }); },
      update(c, u, t, s) { hallSetup(c); K.walk(mcGlow, hw(0, 26), hw(0, 12), s.t0, E('M070') + 1.0, t, { hz: 4, extra: P.proud }); K.walk(zoe, hw(1.6, 27), hw(1.6, 13), s.t0, E('M070') + 1.0, t, { hz: 4 });
        Z(c, mcGlow, { eyes: 'open', brows: 'neutral', mouth: 'smile' }); Z(c, zoe, happy);
        s.cam = K.camAt(K.head(mcGlow).add(V(0.3, -1.6, -4.5)), K.head(mcGlow).add(V(0, -0.2, 0)), 52, -3); } });
    shot(T('M071'), { update(c, u, t, s) { hallSetup(c); K.walk(mcGlow, hw(0, 18), hw(0, 8), s.t0 - 1, E('M071') + 1, t, { hz: 4, extra: P.proud }); K.walk(zoe, hw(1.6, 19), hw(1.6, 9), s.t0 - 1, E('M071') + 1, t, { hz: 4 });
        Z(c, zoe, { eyes: 'open', brows: 'raised', mouth: 'smile' }); s.cam = K.two(mcGlow, zoe, { side: -1, fov: 44, extra: 1.2 }); K.tag(c, 'wing', zoe, 'GHOST WINGMAN', 'hears everything 👂', at('M071', 0.4), 'ghost', 0.3); } });
    const vend = SH.marks.vending.p;
    const girls = (c, t) => { K.put(girlBlonde, vend.clone().add(V(0.6, 0, -1.0)), PI / 2 + 0.6, P.talkR, { t }); K.put(girlVend, vend.clone().add(V(0.4, 0, 1.2)), PI / 2 - 0.4, P.crossArms, { t }); Z(c, girlBlonde, { eyes: 'open', brows: 'raised', mouth: 'o' }); Z(c, girlVend, smile); };
    shot(T('M072'), { update(c, u, t, s) { hallSetup(c); girls(c, t); K.put(mcGlow, hw(2.2, 7.2), -PI / 2 - 0.5, P.stand, { t });
        const go = sm(seg(u, 0.05, 0.45)), back = sm(seg(u, 0.6, 0.95)); const zp = hw(1.6, 8.0).lerp(vend.clone().add(V(1.4, 0, 0)), go * (1 - back));
        K.put(zoe, zp, -PI / 2 + (back > 0 ? PI : 0), over(P.stand, { head: [0, 20, 0] }), { t, y: 0.15 + Math.sin(t * 3) * 0.08 }); Z(c, zoe, { eyes: 'open', brows: 'raised', mouth: 'smile' });
        s.cam = K.camAt(hw(4.5, 4.2, 14), hw(-1.5, 2.6, 7.5), 46, 0); SH.ring && 0; } });
    shot(T('M073'), { update(c, u, t, s) { hallSetup(c); girls(c, t); K.put(mcGlow, hw(2.2, 7.2), -PI / 2 - 0.5, P.stand, { t }); K.put(zoe, hw(1.4, 6.0), 0.4, P.talkL, { t, y: 0.12 }); Z(c, zoe, { eyes: 'happy', brows: 'raised', mouth: 'smile' });
        s.cam = K.two(zoe, mcGlow, { side: 1, fov: 40, extra: 0.5 }); K.tag(c, 'who', girlBlonde, '"WAIT, WHO IS THAT?"', '', at('M073', 0.4), 'warn', 0.3); } });
    const lk = SH.marks.lockerGirl.p;
    shot(T('M074'), { update(c, u, t, s) { hallSetup(c); K.put(girlLocker, lk, -PI / 2, P.stand, { t }); K.put(mcGlow, hw(0.5, -3.0), 0.3, P.proud, { t });
        const l1 = word('M074', 'looks', 0), l2 = word('M074', 'away'), l3 = word('M074', 'back'); const target = K.head(mcGlow);
        const k = t < l1 ? 0 : t < l2 ? sm(clamp01((t - l1) / 0.2)) : t < l3 ? 1 - sm(clamp01((t - l2) / 0.15)) : sm(clamp01((t - l3) / 0.12)) * 1.1;
        K.look(girlLocker, target, k, 80); Z(c, girlLocker, t > l3 ? { eyes: 'wide', brows: 'raised', mouth: 'o', blush: 1 } : { eyes: 'open', brows: 'neutral', mouth: 'smile' });
        s.cam = K.close(girlLocker, { d: 3.2, yaw: 30, fov: 42 }); } });
    shot(T('M075'), { update(c, u, t, s) { hallSetup(c); K.put(mcGlow, hw(0.5, -3.0), 0.3, P.proud, { t }); K.put(zoe, hw(1.2, -2.3), -0.5, over(P.talkL, { head: [6, -30, 10] }), { t }); Z(c, zoe, { eyes: 'half', brows: 'raised', mouth: 'smirk' });
        s.cam = K.two(zoe, mcGlow, { side: -1, fov: 36, extra: 0.1 }); K.screenTag(c, 'dt', 0.5, 0.6, 'DOUBLE TAKE ✓', "those don't lie", word('M075', 'double'), 'ghost'); } });
    shot(T('M076'), { update(c, u, t, s) { hallSetup(c); const tHit = word('M076', 'trash'); const trash = SH.trash;
        const k = clamp01((t - tHit) / 0.5); trash.rotation.z = -1.4 * sm(k); trash.position.x = K.w('hallway', 3.8).x + 0.6 * sm(k);
        if (t < tHit) { K.walk(theo, hw(5.5, -10), hw(4.0, -4.6), s.t0 - 0.5, tHit, t); K.look(theo, K.head(mcGlow), 1, 90); }
        else K.put(theo, hw(4.0, -4.6).add(V(0.2 * k, 0, 0.3 * k)), Math.PI * 0, blendP(P.stand, P.armsUpFall, sm(k)), { idle: 0, y: 0 });
        if (t >= tHit) theo.root.rotateX(-1.2 * sm(k));
        K.put(mcGlow, hw(0.5, -3.0), PI * 0.6, P.proud, { t }); Z(c, theo, t < tHit ? { eyes: 'wide', brows: 'raised', mouth: 'O' } : { eyes: 'closed', brows: 'worried', mouth: 'O' });
        s.cam = K.camAt(hw(-1.5, 3.4, -10), hw(3.8, 1.8, -4.4), 44, 0); if (t > tHit) K.screenTag(c, 'clang', 0.4, 0.4, 'CLANG!', '', tHit, 'big warn', 8); } });
    shot(T('M077'), { update(c, u, t, s) { hallSetup(c); SH.trash.rotation.z = -1.4; K.put(theo, hw(3.4, -3.6), -PI * 0.62, P.talkR, { t }); K.look(theo, K.head(mcGlow)); K.put(mcGlow, hw(0.5, -2.0), PI * 0.6, P.stand, { t });
        Z(c, theo, { eyes: 'wide', brows: 'raised', mouth: 'O' }); s.cam = K.close(theo, { d: 2.8, yaw: -20, fov: 40 }); } });
    shot(T('M078'), { update(c, u, t, s) { hallSetup(c); K.put(theo, hw(3.8, -4.0), PI * 0.85, P.stand, { t }); K.put(mcGlow, hw(0.5, -2.0), PI * 0.6, P.shrug, { t }); K.put(zoe, hw(-0.6, -1.4), PI * 0.7, P.handsHips, { t }); Z(c, mcGlow, { eyes: 'open', brows: 'worried', mouth: 'wavy', sweat: true }); Z(c, zoe, happy);
        s.cam = K.close(mcGlow, { d: 2.6, yaw: 10, fov: 40 }); K.screenTag(c, 'cant', -0.5, 0.6, 'CANNOT SAY:', '"a dead girl"', at('M078', 0.3)); } });

    // ===================================================================== CAFETERIA: Nina
    const cf = (x, y, z) => K.w('cafeteria', x, y, z);
    const ninaSeat = SC.marks.ninaSeat; const ninaHide = ['c9_3_2_1'];
    const ninaSit = (c, t, extra = {}) => { K.sit(nina, ninaSeat, PI, 0.95, { shoulder_R: [-40, 0, 8], elbow_R: [-80, 0, 0], ...extra }, t); K.hold(Pr.camcorder, nina, 'R', [0, -0.08, 0.15]); };
    shot(T('M079'), { update(c, u, t, s) { K.stage('cafeteria', c); SC.crowd.setHidden(ninaHide); ninaSit(c, t); K.put(mcGlow, cf(-12, 0, 10), PI * 0.78, P.stand, { t }); K.put(zoe, cf(-10.6, 0, 10.6), PI * 0.72, P.pointR, { t }); Z(c, zoe, { eyes: 'open', brows: 'raised', mouth: 'smile' });
        s.cam = K.ots(zoe, nina, { back: 1.8, side: -0.9, fov: 30, h: 1.3 }); K.tag(c, 'nina', nina, 'NINA ALVAREZ', '', word('M079', 'nina'), '', 0.3); } });
    shot(T('M080'), { update(c, u, t, s) { K.stage('cafeteria', c); SC.crowd.setHidden(ninaHide); ninaSit(c, t); Z(c, nina, { eyes: 'open', brows: 'raised', mouth: 'smile' });
        const n = ninaSeat.p; s.cam = u < 0.5 ? K.close(nina, { d: 2.4, yaw: 20, fov: 40 }) : K.camAt(n.clone().add(V(-1.2, 1.0, -2.0)), n.clone().add(V(0, 0.15, -0.9)), 40, 0);
        K.screenTag(c, 'film', -0.5, 0.6, 'FILM CLUB 🎬', '', at('M080', 0.1)); if (u > 0.5) K.screenTag(c, 'paint', 0.4, 0.4, 'PAINT ON HER CONVERSE 🎨', '', at('M080', 0.5), 'warn'); } });
    shot(T('M081'), { setup() { }, update(c, u, t, s) { K.stage('cafeteria', c); SC.crowd.setHidden(ninaHide); const tl = at('M081', 0.25);
        SC.crowd.setExpr(p => p.z > 1 && p.z < 6 && p.x > K.w('cafeteria', 5).x ? (t > tl ? 'laugh' : 'smile') : null);
        ninaSit(c, t, t > tl + 1 ? P.laughBend : {}); Z(c, nina, t > tl + 1 ? happy : { eyes: 'open', brows: 'neutral', mouth: 'smile' });
        s.cam = K.camAt(cf(9, 3.8, -1.0), cf(9, 2.0, 4.0), 46, 0); if (t > tl + 1) K.tag(c, 'late', nina, '+1 SECOND', 'she was listening', tl + 1, 'warn', 0.3); } });
    shot(T('M082'), { update(c, u, t, s) { K.stage('cafeteria', c); K.put(mcGlow, cf(-12, 0, 10), PI * 0.78, P.stand, { t }); K.put(zoe, cf(-10.6, 0, 10.6), PI * 1.2, P.talkL, { t }); K.look(zoe, K.head(mcGlow)); Z(c, zoe, { eyes: 'open', brows: 'raised', mouth: 'smile' }); Z(c, mcGlow, { eyes: 'open', brows: 'raised', mouth: 'flat' });
        s.cam = K.two(zoe, mcGlow, { side: 1, fov: 40, extra: 0.6 }); K.screenTag(c, 'match', 0, 0.62, 'NOT YOUR TYPE.', 'your MATCH.', word('M082', 'match'), 'ghost'); } });
    shot(T('M083'), { update(c, u, t, s) { K.stage('cafeteria', c); K.put(mcGlow, cf(-12, 0, 10), PI * 0.78, P.shrug, { t }); K.put(zoe, cf(-10.6, 0, 10.6), PI * 1.2, P.stand, { t }); Z(c, mcGlow, { eyes: 'open', brows: 'worried', mouth: 'wavy' }); s.cam = K.ots(zoe, mcGlow, { fov: 38 }); } });
    shot(T('M084'), { update(c, u, t, s) { K.stage('cafeteria', c); K.put(mcGlow, cf(-12, 0, 10), PI * 0.78, P.stand, { t }); K.put(zoe, cf(-10.6, 0, 10.6), PI * 1.2, P.talkL, { t }); K.look(zoe, K.head(mcGlow)); Z(c, zoe, { eyes: 'half', brows: 'raised', mouth: 'smirk' }); s.cam = K.ots(mcGlow, zoe, { fov: 38 }); } });
    // Ben Franklin explainer
    const pa = (x, y, z) => K.w('parlour', x, y, z);
    const parlour = (c, t, fPose = P.talkR, rPose = P.crossArms) => { K.stage('parlour', c); c.look.sat = 0.7; c.look.vig = 0.6; K.put(franklin, SPa.marks.franklin, null, fPose, { t }); K.put(rival, SPa.marks.rival, null, rPose, { t }); };
    shot(T('M085'), { update(c, u, t, s) { parlour(c, t); Z(c, franklin, smile); Z(c, rival, { eyes: 'half', brows: 'angry', mouth: 'flat' }); s.cam = K.two(franklin, rival, { side: 1, fov: 42, extra: 1.6 });
        K.screenTag(c, 'bfe', 0, 0.66, 'THE BEN FRANKLIN EFFECT', 'Philadelphia, 1730s', s.t0 + 0.1, 'big'); } });
    shot(T('M086'), { update(c, u, t, s) { const k = sm(seg(u, 0.55, 0.85)); parlour(c, t, P.talkR, blendP(P.crossArms, P.reach, k)); Z(c, franklin, { eyes: 'open', brows: 'worried', mouth: 'smile' }); Z(c, rival, { eyes: 'half', brows: 'raised', mouth: 'flat' });
        if (k > 0.2) K.hold(Pr.book, k > 0.9 ? franklin : rival, k > 0.9 ? 'L' : 'R', [0, -0.15, 0.12]);
        s.cam = K.two(franklin, rival, { side: 1, fov: 40, extra: 0.8 }); K.screenTag(c, 'ask', -0.5, 0.6, '1. ASK A FAVOR', '"may I borrow your rare book?"', at('M086', 0.4)); } });
    shot(T('M087'), { update(c, u, t, s) { parlour(c, t, P.stand, P.stand); K.hold(Pr.book, franklin, 'L', [0, -0.15, 0.12]); Z(c, rival, u > 0.5 ? { eyes: 'happy', brows: 'raised', mouth: 'smile', blush: 0.8 } : { eyes: 'open', brows: 'raised', mouth: 'flat' }); Z(c, franklin, smile);
        s.cam = K.close(rival, { d: 3.0, yaw: -20, fov: 40 }); K.screenTag(c, 'do', -0.55, 0.6, '2. THEY DO IT', '', at('M087', 0.1)); K.tag(c, 'brain', rival, '3. BRAIN: "I must like him"', '', at('M087', 0.55), 'warn', 0.35); } });

    // ===================================================================== ART ROOM: the sketchbook
    const ninaArt = SA.marks.t0L_bN, mcArt = SA.marks.t0L_bS;
    const artNina = (c, t, mcExtra = {}, ninaExtra = {}, zoePose = P.stand) => { K.stage('artroom', c); SA.setBoard('art'); SA.crowd.setHidden(['t0L_bS', 't0L_bN', 't0L_aS']);
      K.sit(mcGlow, mcArt, PI, 0.95, { shoulder_R: [-40, 0, 8], elbow_R: [-70, 0, 0], ...mcExtra }, t); K.sit(nina, ninaArt, 0, 0.95, { shoulder_R: [-40, 0, 8], elbow_R: [-70, 0, 0], ...ninaExtra }, t);
      K.put(zoe, ar(-5.6, 0, 0.4), PI - 0.6, zoePose, { t }); };
    const sketchAt = (k) => { const a = mcArt.p.clone().add(V(0, 1.85, -1.0)), b = ninaArt.p.clone().add(V(0, 1.85, 1.0)); Pr.sketch.visible = true; Pr.sketch.position.copy(a.lerp(b, k)); Pr.sketch.rotation.set(0, PI * (1 - k), 0); };
    shot(T('M088'), { update(c, u, t, s) { const k = sm(seg(u, 0.1, 0.55)); artNina(c, t, blendP({}, P.slideBook, Math.sin(k * PI)), { head: [10, 0, 0] }, over(P.talkL, { head: [10, -20, 0] })); sketchAt(k * 0.95);
        Z(c, mcGlow, { eyes: 'open', brows: 'worried', mouth: 'smile' }); Z(c, nina, { eyes: 'open', brows: 'raised', mouth: 'o' }); s.cam = K.camAt(ar(-1.2, 3.4, -3.5), ar(-3.6, 1.9, -3.5), 46, 0); } });
    shot(T('M089'), { update(c, u, t, s) { artNina(c, t, {}, { head: [24, 0, 0], shoulder_L: [-40, 0, -8], elbow_L: [-70, 0, 0] }); sketchAt(0.95); Z(c, nina, u < 0.6 ? { eyes: 'half', brows: 'neutral', mouth: 'flat', look: { x: 0, y: -1 } } : { eyes: 'open', brows: 'raised', mouth: 'flat' });
        s.cam = u < 0.55 ? K.close(nina, { d: 2.3, yaw: 15, h: 0.4, fov: 40, tY: -0.4 }) : K.camAt(Pr.sketch.position.clone().add(V(0.3, 1.2, 0.6)), Pr.sketch.position, 36, 0);
        if (u > 0.55) K.worldTag(c, 'hands', Pr.sketch.position.clone().add(V(0.3, 0.5, 0)), 'HANDS: BAD', '', at('M089', 0.6), 'warn'); } });
    shot(T('M090'), { update(c, u, t, s) { artNina(c, t, { shoulder_R: [-20, 0, 10], elbow_R: [-120, 0, 0], head: [8, 0, 0] }); sketchAt(0.95); Z(c, mcGlow, { eyes: 'half', brows: 'worried', mouth: 'smile' }); s.cam = K.ots(nina, mcGlow, { fov: 38 }); } });
    shot(T('M091'), { update(c, u, t, s) { artNina(c, t); sketchAt(0.95); Z(c, nina, { eyes: 'open', brows: 'raised', mouth: 'smile' }); s.cam = K.ots(mcGlow, nina, { fov: 38 }); } });
    shot(T('M092'), { update(c, u, t, s) { const k = sm(seg(u, 0.4, 0.75)); artNina(c, t, P.talkR, {}, blendP(over(P.talkL, { head: [16, -25, 10], spine: [10, 0, 0] }), P.proud, k)); sketchAt(0.95);
        Z(c, zoe, k > 0.5 ? happy : { eyes: 'open', brows: 'raised', mouth: 'smile' }); Z(c, mcGlow, { eyes: 'open', brows: 'raised', mouth: 'smile' }); Z(c, nina, happy);
        s.cam = K.camAt(ar(-1.0, 3.6, 1.8), ar(-4.6, 2.3, -2.6), 48, 0); if (k > 0.5) K.tag(c, 'own', zoe, "SHE DOESN'T NEED TO", '', at('M092', 0.6), 'ghost', 0.3); } });
    shot(T('M093'), { update(c, u, t, s) { artNina(c, t, P.talkR, P.talkL); SA.crowd.group.visible = u < 0.4; sketchAt(0.95); Z(c, mcGlow, happy); Z(c, nina, happy); zoe.root.visible = false;
        s.cam = K.camAt(ar(4, 5.5, 7), ar(-3.6, 2.0, -3.5), 44, 0); c.look.exposure = 1 - 0.15 * u;
        const bells = Math.min(3, Math.floor(u * 4)); K.screenTag(c, 'b1', -0.6, 0.62, '🔔 BELL 1', '', s.t0 + 0.2); if (bells >= 1) K.screenTag(c, 'b2', -0.1, 0.62, '🔔 BELL 2', '', at('M093', 0.3)); if (bells >= 2) K.screenTag(c, 'det', 0.45, 0.62, 'DETENTION', '(worth it)', at('M093', 0.6), 'warn'); } });
    shot(T('M094'), { update(c, u, t, s) { artNina(c, t, {}, { head: [0, 0, 10] }); SA.crowd.group.visible = false; sketchAt(0.95); zoe.root.visible = false; c.look.exposure = 0.88;
        Z(c, nina, u < 0.5 ? { eyes: 'half', brows: 'raised', mouth: 'smirk' } : { eyes: 'happy', brows: 'raised', mouth: 'smile', blush: 0.8 }); Z(c, mcGlow, { eyes: 'open', brows: 'raised', mouth: 'smile' });
        s.cam = K.close(nina, { d: 2.6, yaw: 20, fov: 40 }); if (u > 0.5) K.screenTag(c, 'weird', 0.5, 0.6, 'NOT BAD WEIRD', '9/10 from Nina', word('M094', 'bad'), 'warn'); } });

    // ===================================================================== WALKING HOME
    const walkHome = (c, t, s, zoePose = P.stand, mcPose = P.proud) => { K.stage('street', c); SS.setMode('day'); K.walk(mcGlow, st(-30, 0, 0), st(30, 0, 0), s.t0 - 4, s.t0 + 40, t, { extra: mcPose }); K.walk(zoe, st(-31, 0, 1.5), st(29, 0, 1.5), s.t0 - 4, s.t0 + 40, t, { extra: zoePose }); };
    const tHome = T('M095');
    shot(T('M095'), { update(c, u, t, s) { walkHome(c, t, { t0: tHome }, P.talkL); Z(c, zoe, happy); Z(c, mcGlow, smile); s.cam = K.two(mcGlow, zoe, { side: 1, fov: 42, extra: 1.0 }); K.tag(c, 'nine', zoe, '9/10', '"I\'m a genius"', word('M095', 'nine'), 'ghost', 0.3); } });
    shot(T('M096'), { update(c, u, t, s) { walkHome(c, t, { t0: tHome }); Z(c, mcGlow, { eyes: 'open', brows: 'neutral', mouth: 'smile' }); s.cam = K.close(mcGlow, { d: 3.0, yaw: -30, fov: 40 }); } });
    shot(T('M097'), { update(c, u, t, s) { walkHome(c, t, { t0: tHome }, P.talkL); Z(c, zoe, { eyes: 'open', brows: 'raised', mouth: 'smile' }); s.cam = K.close(zoe, { d: 3.0, yaw: 30, fov: 40 }); } });
    shot(T('M098'), { update(c, u, t, s) { walkHome(c, t, { t0: tHome }); Z(c, mcGlow, { eyes: 'open', brows: 'neutral', mouth: 'flat' }); s.cam = K.close(mcGlow, { d: 3.0, yaw: -30, fov: 40 }); } });
    shot(T('M099'), { update(c, u, t, s) { walkHome(c, t, { t0: tHome }, P.crossArms); Z(c, zoe, { eyes: 'half', brows: 'angry', mouth: 'flat' }); s.cam = K.two(mcGlow, zoe, { side: 1, fov: 42, extra: 1.6 }); K.screenTag(c, 'pause', 0, 0.62, '…A LONG PAUSE…', '', at('M099', 0.0)); } });

    // ===================================================================== BEST WEEK (montage)
    shot(T('M100'), { update(c, u, t, s) { K.stage('cafeteria', c); SC.crowd.setHidden(['c9_3_1_1', 'c9_3_2_1', 'c9_3_0_1']); const a = SC.marks['c9_3_1_1'], b = SC.marks['c9_3_2_1'];
        K.sit(mcGlow, a, PI, 0.95, P.talkR, t); K.sit(nina, b, PI, 0.95, u > 0.5 ? P.laughBend : {}, t); Z(c, nina, happy); Z(c, mcGlow, happy);
        s.cam = K.camAt(cf(10.9, 3.5, 0.4), cf(10.9, 2.5, 4.7), 42, 0, cf(10.9, 3.4, 0.9), cf(10.9, 2.5, 4.7), 40, 0); K.screenTag(c, 'week', -0.5, 0.62, 'BEST WEEK', 'of your life', s.t0 + 0.15, 'warn'); } });
    shot(T('M101'), { update(c, u, t, s) { K.stage('bedroom', c); SB.wb.visible = false; SB.setNight(true); SB.lamp.visible = true; c.look.exposure = 0.82;
        bedLie(mc, mcHead, -28); bedLie(zoe, zoeHead, 30); Z(c, mc, happy); Z(c, zoe, { eyes: 'open', brows: 'raised', mouth: 'laugh' });
        s.cam = overBed(mcHead.clone().lerp(zoeHead, 0.5), 3.4, 46); K.screenTag(c, '3am', 0.55, 0.6, '3:00 AM', 'about everything', word('M101', 'three'), 'warn'); } });
    shot(T('M102'), { update(c, u, t, s) { K.stage('bedroom', c); SB.wb.visible = false; SB.setNight(true); SB.lamp.visible = true; c.look.exposure = 0.82;
        bedLie(mc, mcHead, -28); bedLie(zoe, zoeHead, 30, { chest: [Math.sin(t * 16) * 4, 0, 0] }); Z(c, zoe, { eyes: 'happy', brows: 'raised', mouth: 'laugh' }); Z(c, mc, { eyes: 'wide', brows: 'raised', mouth: 'smile', blush: 1 });
        s.cam = overBed(zoeHead, 2.2, 40); K.screenTag(c, 'snort', 0.4, 0.55, '*SNORT*', 'nobody at school knows', at('M102', 0.1), 'ghost'); } });
    shot(T('M103'), { update(c, u, t, s) { K.stage('hallway', c); K.put(brandon, hw(-2.5, -6), PI * 0.92, P.crossArms, { t }); K.put(mcGlow, hw(1.2, -20), 0.2, P.talkR, { t }); K.put(nina, hw(2.4, -19.4), -0.4, P.laughBend, { t }); Z(c, brandon, { eyes: 'half', brows: 'angry', mouth: 'frown' }); Z(c, nina, happy);
        s.cam = K.camAt(hw(-3.6, 4.0, -2.4), K.head(mcGlow).lerp(K.head(nina), 0.5).add(V(0, -0.6, 0)), 34, 0, hw(-3.4, 3.9, -3.0), K.head(mcGlow).lerp(K.head(nina), 0.5).add(V(0, -0.6, 0)), 32, 0); K.tag(c, 'bh', brandon, 'NOT HAPPY', 'Brandon', at('M103', 0.45), 'warn', 0.3); } });

    // ===================================================================== PEP RALLY (gym)
    const gs = (s_, row, z) => SG.seat(s_, row, z);
    const zk = z => Math.round(z * 4);
    const SEAT = { mc: [1, 0, -0.5], nina: [1, 0, 0.75], zoe: [1, 0, -1.75], theo: [1, 1, -1.75], priya: [1, 4, -0.5], chloe: [-1, 1, 2.0] };
    const rallyHide = Object.values(SEAT).map(([a, b, z]) => `${a},${b},${zk(z)}`);
    const gymX = (x) => K.w('gym', x).x;
    const rally = (c, t, o = {}) => {
      K.stage('gym', c); SG.setMode('rally'); SG.crowd.setHidden(rallyHide); SG.crowdStand.setHidden(rallyHide); SG.dancers.group.visible = false;
      const seat = (ch, k, extra = {}) => { const [a, b, z] = SEAT[k]; const p = gs(a, b, z); K.sit(ch, V(p.x, p.y - 0.95, p.z), a > 0 ? -PI / 2 : PI / 2, 0.95, extra, t); };
      if (!o.mcStand) seat(mcGlow, 'mc', o.mcExtra || {}); seat(nina, 'nina', o.ninaExtra || {}); if (!o.zoeFree) seat(zoe, 'zoe', o.zoeExtra || {});
      if (!o.theoFree) seat(theo, 'theo', o.theoExtra || {}); seat(priya, 'priya', o.priyaExtra || {}); seat(chloe, 'chloe', o.chloeExtra || {});
      if (!o.brandonFree) K.put(brandon, K.w('gym', -0.9, 0, 0), PI / 2, o.bPose || P.phoneHold, { t }); K.hold(Pr.phone, brandon, 'R', [0.05, -0.12, 0.1], [-0.5, 0, 0]);
      K.put(gupta, K.w('gym', 3, 0, -13.5), 0, o.guptaPose || P.crossArms, { t });
    };
    const brandonCam = (o = {}) => K.close(brandon, { d: 3.4, yaw: o.yaw ?? 20, fov: o.fov ?? 40, h: 0.3, ...o });
    shot(T('M104'), { setup() { SG.crowd.people.forEach(p => { p.standT = 1e9; p.hop = 0; p.expr = 'neutral'; }); SG.crowd.resetGlare(); },
      update(c, u, t, s) { rally(c, t); Z(c, brandon, { eyes: 'half', brows: 'neutral', mouth: 'flat' });
        s.cam = K.camAt(K.w('gym', -19, 9, 15), K.w('gym', 4, 2, -2), 56, 0, K.w('gym', -17, 8, 13), K.w('gym', 4, 2, -2), 54, 0);
        const k = clamp01((t - word('M104', 'nine')) / 1.2); K.screenTag(c, 'n900', 0, 0.62, Math.round(900 * (1 - (1 - k) ** 3)) + ' STUDENTS', 'pep rally', word('M104', 'nine') - 0.1, 'big warn'); } });
    shot(T('M105'), { update(c, u, t, s) { rally(c, t); Z(c, brandon, { eyes: 'half', brows: 'neutral', mouth: 'flat', look: { x: 0, y: -1 } }); s.cam = brandonCam({ yaw: 30 }); K.tag(c, 'reading', brandon, 'READING OFF HIS PHONE', '', at('M105', 0.6), 'warn', 0.3); } });
    shot(T('M106'), { update(c, u, t, s) { rally(c, t); Z(c, brandon, { eyes: 'half', brows: 'raised', mouth: 'flat', look: { x: 0, y: -1 } }); s.cam = brandonCam({ yaw: 15, fov: 36 }); } });
    shot(T('M107'), { update(c, u, t, s) { rally(c, t, { zoeExtra: P.crossArms }); Z(c, zoe, { eyes: 'half', brows: 'angry', mouth: 'flat' }); Z(c, mcGlow, { eyes: 'open', brows: 'raised', mouth: 'smile' }); s.cam = K.two(zoe, mcGlow, { side: 1, fov: 40, extra: 0.4, h: 0.3 }); K.tag(c, 'ins', zoe, 'MAXIMUM INSULTED', 'and dead', word('M107', 'dead'), 'ghost', 0.3); } });
    shot(T('M108'), { update(c, u, t, s) { rally(c, t, { ninaExtra: u > 0.6 ? P.laughBend : {}, mcExtra: P.talkR, bPose: P.stand }); K.look(brandon, K.head(mcGlow), sm(seg(u, 0, 0.2))); Z(c, brandon, { eyes: 'open', brows: 'raised', mouth: 'flat' }); Z(c, nina, u > 0.6 ? happy : smile);
        s.cam = u < 0.3 ? brandonCam({ yaw: 10, fov: 36 }) : K.two(mcGlow, nina, { side: 1, fov: 42, extra: 0.8, h: 0.4 });
        if (u > 0.3) { K.screenTag(c, 'fr', -0.6, 0.62, 'FRONT ROW', '', word('M108', 'front'), ''); K.screenTag(c, 'nj', -0.15, 0.68, 'NEW JACKET', '', word('M108', 'jacket'), ''); K.screenTag(c, 'nn', 0.45, 0.62, 'NINA (laughing)', '', word('M108', 'nina'), 'warn'); } } });
    shot(T('M109'), { update(c, u, t, s) { rally(c, t, { bPose: P.mic }); Z(c, brandon, { eyes: 'half', brows: 'angry', mouth: 'smirk' }); s.cam = brandonCam({ yaw: -10, fov: 34, h: -0.4, roll: -5 }); K.screenTag(c, 'off', 0, 0.62, 'OFF-SCRIPT', '', at('M109', 0.3), 'warn', -4); } });
    shot(T('M110'), { update(c, u, t, s) { rally(c, t, { bPose: u < 0.5 ? P.mic : P.pointR }); K.look(brandon, K.head(mcGlow)); Z(c, brandon, { eyes: 'half', brows: 'raised', mouth: 'smirk' });
        s.cam = u < 0.45 ? brandonCam({ yaw: 0, fov: 38 }) : K.close(mcGlow, { d: 3.0, yaw: 10, fov: 40 });
        if (u > 0.3) K.tag(c, 'npc', mcGlow, 'NPC 🎮', 'face not loaded', word('M110', 'npc'), 'warn', 0.3); if (u > 0.7) K.tag(c, 'mce', mcGlow, 'MAIN-CHARACTER ERA', '', word('M110', 'main'), 'big', 0.6); } });
    shot(T('M111'), { setup() { SG.crowd.people.forEach(p => { p.expr = 'laugh'; p.hop = 0.05; }); }, update(c, u, t, s) { rally(c, t, { theoExtra: P.laughBend }); Z(c, theo, happy);
        s.cam = K.camAt(K.w('gym', -4, 4.5, 8), K.w('gym', 13, 3, 0), 50, 3); } });
    shot(T('M112'), { setup() { SG.crowd.people.forEach(p => { p.expr = 'neutral'; p.hop = 0; }); }, update(c, u, t, s) { rally(c, t, { bPose: P.mic }); Z(c, brandon, { eyes: 'half', brows: 'raised', mouth: 'smirk' }); s.cam = brandonCam({ yaw: 20, fov: 36 }); if (u > 0.6) K.screenTag(c, 'arc', 0, 0.62, 'GLOW-UP ARC ✨', '', word('M112', 'arc'), 'warn'); } });
    shot(T('M113'), { setup() { SG.crowd.people.forEach(p => { p.expr = 'ooh'; }); }, update(c, u, t, s) { rally(c, t); s.cam = K.camAt(K.w('gym', 2, 3.4, 6), K.w('gym', 14, 3.2, -4), 52, 0, K.w('gym', 3, 3.4, 5), K.w('gym', 14, 3.2, -4), 48, 0); K.screenTag(c, 'oooh', 0, 0.6, 'OOOOOH', '', at('M113', 0.4), 'big'); } });
    shot(T('M114'), { update(c, u, t, s) { rally(c, t, { mcExtra: { head: [8, 0, 0] } }); Z(c, mcGlow, { eyes: 'half', brows: 'worried', mouth: 'flat' }); s.cam = K.close(mcGlow, { d: 2.6, yaw: 20, fov: 38, push: 0.3 });
        K.screenTag(c, 'mean', -0.5, 0.6, 'MEAN ✓', '', word('M114', 'mean'), ''); K.screenTag(c, 'clever', 0.5, 0.6, 'CLEVER ✓', '(worse)', word('M114', 'clever'), 'warn'); } });
    shot(T('M115'), { setup() { SG.crowd.people.forEach(p => { p.expr = 'neutral'; }); }, update(c, u, t, s) { rally(c, t, { zoeExtra: { spine: [0, 0, -15], chest: [0, 25, -10], head: [4, 40, -10] } }); Z(c, zoe, { eyes: 'half', brows: 'angry', mouth: 'smirk' }); Z(c, mcGlow, { eyes: 'wide', brows: 'raised', mouth: 'flat' });
        s.cam = K.two(zoe, mcGlow, { side: 1, fov: 34, extra: 0.0, h: 0.2 }); K.screenTag(c, 'secret', 0, 0.62, '🤫 A SECRET', '', at('M115', 0.5), 'ghost'); } });
    const tStand = word('M116', 'stand');
    const mcRise = (t) => { const k = sm(clamp01((t - tStand) / 0.6)); return k; };
    const mcStanding = (c, t, pose = P.talkR) => { const [a, b, z] = SEAT.mc; const p = gs(a, b, z); const k = mcRise(t);
      if (k < 1) { K.sit(mcGlow, V(p.x, p.y - 0.95, p.z), -PI / 2, 0.95, blendP({}, { hip_L: [88, 0, 0], hip_R: [88, 0, 0], knee_L: [-84, 0, 0], knee_R: [-84, 0, 0] }, k), t); mcGlow.rootY += k * mcGlow.p.thigh * 0.9; mcGlow.J.root.position.y = mcGlow.rootY; } else K.put(mcGlow, V(p.x - 1.3, 0, p.z), -PI / 2, pose, { t }); };
    shot(T('M116'), { setup() { SG.crowd.people.forEach(p => { p.expr = 'neutral'; p.hop = 0; }); }, update(c, u, t, s) { rally(c, t, { mcStand: true, bPose: P.stand }); mcStanding(c, t); Z(c, mcGlow, { eyes: 'half', brows: 'angry', mouth: 'flat' }); K.look(brandon, K.head(mcGlow));
        s.cam = u < 0.3 ? K.close(mcGlow, { d: 3.4, yaw: 10, fov: 42, h: -0.5 }) : K.ots(brandon, mcGlow, { fov: 38 }); K.screenTag(c, 'gpt', 0, 0.62, 'ASKED ChatGPT', 'how to get her back', word('M116', 'chatgpt'), 'warn'); } });
    shot(T('M117'), { setup() { SG.crowd.people.forEach(p => { p.expr = 'shocked'; }); }, update(c, u, t, s) { rally(c, t, { mcStand: true, bPose: P.stand }); mcStanding(c, 1e9); Z(c, brandon, { eyes: 'wide', brows: 'raised', mouth: 'flat' });
        s.cam = K.camAt(K.w('gym', -12, 7, 10), K.w('gym', 6, 2.5, -1), 54, 0); K.screenTag(c, 'sil', 0, 0.62, '…', 'silence', at('M117', 0.1), 'big'); } });
    shot(T('M118'), { update(c, u, t, s) { rally(c, t, { mcStand: true, bPose: P.stand }); mcStanding(c, 1e9, P.pointR); Z(c, mcGlow, { eyes: 'half', brows: 'raised', mouth: 'smirk' }); Z(c, brandon, { eyes: 'wide', brows: 'worried', mouth: 'wavy', sweat: true });
        s.cam = u < 0.35 ? K.close(mcGlow, { d: 3.0, yaw: -15, fov: 40 }) : brandonCam({ yaw: 10, fov: 38 });
        const k = seg(t, word('M118', 'certainly'), E('M118')); if (u > 0.35) { O.phone.style.opacity = 1; O.phone.style.left = '74%'; O.phone.style.transform = 'translateX(-50%) rotate(3deg)';
          O.phoneScr.innerHTML = `<div class="note"><b>to: Zoe 💔</b></div><div class="bubble me">${'Certainly! Here’s a heartfelt message to win back your ex that doesn’t sound desperate:'.slice(0, Math.floor(10 + k * 110))}</div><div class="bubble me">Zoe, I’ve been thinking about us…</div>`; } } });
    shot(T('M119'), { update(c, u, t, s) { const k = sm(seg(u, 0.4, 0.7)); rally(c, t, { mcStand: true, bPose: P.stand, priyaExtra: k > 0 ? blendP(P.sit, {}, 0) : {} }); mcStanding(c, 1e9, P.stand);
        if (k > 0.05) { const [a, b, z] = SEAT.priya; const p = gs(a, b, z); K.put(priya, V(p.x, 0, p.z), -PI / 2, P.pointR, { t, y: p.y }); }
        Z(c, priya, k > 0.05 ? { eyes: 'open', brows: 'angry', mouth: 'flat' } : 'neutral'); s.cam = u < 0.4 ? K.camAt(K.w('gym', 2, 4.5, 3), K.head(priya), 40, 0) : K.close(priya, { d: 3.2, yaw: 15, fov: 40 });
        K.tag(c, 'pr', priya, 'PRIYA', 'best friend · 4 rows back', at('M119', 0.3), '', 0.3); if (u > 0.7) K.screenTag(c, 'true', 0, 0.62, '"IT\'S TRUE."', '', word('M119', 'true'), 'warn'); } });
    const tBoom = T('M120');
    shot(T('M120'), { setup() { resetSeed(9); SG.crowd.people.forEach(p => { p.expr = 'laugh'; p.hop = 0.12 + rand() * 0.1; }); }, update(c, u, t, s) { rally(c, t, { mcStand: true, bPose: P.facepalm, guptaPose: P.laughBend, theoExtra: P.laughBend, ninaExtra: P.laughBend }); mcStanding(c, 1e9, P.stand);
        Z(c, gupta, happy); Z(c, nina, happy); Z(c, theo, happy); s.cam = K.camAt(K.w('gym', -6, 5, 12), K.w('gym', 10, 3, -2), 58, 4, K.w('gym', -5, 4.6, 11), K.w('gym', 10, 3, -2), 56, -2); K.screenTag(c, 'boom', 0, 0.6, '💥', 'the gym explodes', s.t0 + 0.1, 'big'); } });
    shot(T('M121'), { update(c, u, t, s) { rally(c, t, { mcStand: true, bPose: P.facepalm, theoExtra: P.laughBend }); mcStanding(c, 1e9, P.stand); s.cam = K.camAt(K.w('gym', 0, 6, 0), K.w('gym', 15, 6, 4), 46, -6, K.w('gym', 1, 6, 0), K.w('gym', 15, 6.5, 4), 44, -4); K.screenTag(c, 'prompt', 0, 0.55, 'BRO LEFT THE PROMPT IN!', '', word('M121', 'bro'), 'big warn', -3); } });
    shot(T('M122'), { update(c, u, t, s) { const tF = at('M122', 0.05), k = clamp01((t - tF) / 0.7); rally(c, t, { mcStand: true, bPose: P.facepalm, theoFree: true, guptaPose: P.laughBend }); mcStanding(c, 1e9, P.stand);
        const [a, b, z] = SEAT.theo; const p0 = gs(a, b, z); const p1 = V(p0.x - 3.2, 0, p0.z); const p = p0.clone().lerp(p1, ease.in(k)); K.put(theo, V(p.x, 0, p.z), -PI / 2, blendP(P.sit, P.armsUpFall, k), { idle: 0, y: Math.max(0, lerp(p0.y - (theo.p.thigh + theo.p.shin + theo.p.ankleH), 0, ease.in(k)) + Math.sin(k * PI) * 0.8) }); theo.root.rotateX(-1.4 * ease.in(k));
        Z(c, theo, happy); Z(c, gupta, happy); s.cam = u < 0.55 ? K.camAt(V(p0.x - 6, 3.0, p0.z + 4.5), V(p0.x - 1.5, 1.6, p0.z), 46, 6) : K.close(gupta, { d: 3.4, yaw: 0, fov: 44 });
        if (u > 0.55) K.tag(c, 'teach', gupta, 'TEACHERS: LOSING IT', '', at('M122', 0.6), 'warn', 0.3); } });
    shot(T('M123'), { update(c, u, t, s) { const k = sm(seg(u, 0.1, 0.9)); rally(c, t, { mcStand: true, bPose: blendP(P.phoneHold, P.pocket, k) }); mcStanding(c, 1e9, P.stand); if (k > 0.9) Pr.phone.visible = false;
        Z(c, brandon, { eyes: 'half', brows: 'worried', mouth: 'wavy' }); s.cam = brandonCam({ yaw: 25, fov: 38, push: 0.6 }); K.tag(c, 'pg', brandon, 'THE PROMPT GUY', 'until graduation', at('M123', 0.7), 'warn', 0.3); } });
    // the speech
    const mic = K.w('gym', -0.9, 0, 0);
    shot(T('M124'), { update(c, u, t, s) { rally(c, t, { mcStand: true, brandonFree: true }); const [a, b, z] = SEAT.mc; const p = gs(a, b, z);
        const bk = sm(seg(u, 0.0, 0.4)); K.put(brandon, K.w('gym', -0.9, 0, 0).add(V(0, 0, -2.4 * bk)), PI / 2 + 0.6 * bk, P.pocket, { t }); K.walk(mcGlow, V(p.x - 1.3, 0, p.z), mic.clone().add(V(0, 0, 0.01)), s.t0, at('M124', 0.85), t, { extra: P.proud }); Z(c, brandon, mcSad); Z(c, mcGlow, { eyes: 'open', brows: 'neutral', mouth: 'flat' });
        s.cam = K.camAt(K.w('gym', -5, 3.6, 7), K.head(mcGlow).lerp(K.w('gym', 0, 2.5, 0), 0.3), 48, 0); } });
    const atMic = (c, t, o = {}) => { rally(c, t, { mcStand: true, brandonFree: true, zoeFree: true, ...o }); K.put(mcGlow, mic, PI / 2, o.mcPose || P.mic, { t }); K.put(brandon, K.w('gym', -0.9, 0, -2.4), PI / 2 + 0.6, P.pocket, { t });
      K.put(zoe, mic.clone().add(V(-0.3, 0, 1.4)), PI / 2 - 0.3, o.zoePose || P.stand, { t }); };
    shot(T('M125'), { update(c, u, t, s) { atMic(c, t); Z(c, mcGlow, { eyes: 'open', brows: 'raised', mouth: 'flat' }); s.cam = K.close(mcGlow, { d: 3.2, yaw: 20, fov: 40 }); } });
    shot(T('M126'), { update(c, u, t, s) { atMic(c, t); Z(c, mcGlow, { eyes: 'open', brows: 'worried', mouth: 'smile' }); Z(c, zoe, { eyes: 'half', brows: 'raised', mouth: 'flat' }); s.cam = K.two(mcGlow, zoe, { side: -1, fov: 40, extra: 0.8 }); K.screenTag(c, 'hst', 0.5, 0.6, 'HOSTAGE PHOTO', '(she hated it)', word('M126', 'hostage'), 'warn'); } });
    shot(T('M127'), { update(c, u, t, s) { atMic(c, t); Z(c, mcGlow, { eyes: 'happy', brows: 'raised', mouth: 'smile' }); s.cam = K.close(mcGlow, { d: 3.0, yaw: -15, fov: 40 }); K.screenTag(c, '003', 0, 0.62, '0.03 s', 'never stopped bringing it up', word('M127', 'zero'), 'big warn'); } });
    shot(T('M128'), { update(c, u, t, s) { atMic(c, t, { chloeExtra: P.handMouthSob }); Z(c, chloe, { eyes: 'happy', brows: 'worried', mouth: 'laugh', tears: true }); s.cam = K.close(chloe, { d: 3.0, yaw: 0, fov: 40 }); K.tag(c, 'cl', chloe, 'CHLOE', 'laughing through tears', at('M128', 0.3), '', 0.3); } });
    shot(T('M129'), { setup() { SG.crowd.people.forEach(p => { p.expr = 'sad'; p.hop = 0; }); }, update(c, u, t, s) { atMic(c, t); Z(c, mcGlow, { eyes: 'open', brows: 'worried', mouth: 'smile' });
        const p = K.head(mcGlow); s.cam = u < 0.5 ? K.camAt(p.clone().add(V(4.5, -0.2, 1.5)), p.clone().add(V(0, -0.35, 0)), 40, 0, p.clone().add(V(3.4, -0.2, 1.1)), p.clone().add(V(0, -0.35, 0)), 36, 0) : K.camAt(K.w('gym', 14, 6, 9), K.w('gym', 0, 2.5, 0), 44, 0, K.w('gym', 12, 5.5, 8), K.w('gym', 0, 2.5, 0), 40, 0); } });
    shot(T('M130'), { update(c, u, t, s) { atMic(c, t, { zoePose: P.handMouthSob }); Z(c, zoe, { eyes: 'closed', brows: 'worried', mouth: 'smile', tears: true }); s.cam = K.close(zoe, { d: 3.0, yaw: -20, fov: 38, push: 0.5 }); K.tag(c, 'inv', zoe, 'INVISIBLE TO 900', 'hearing her own eulogy', at('M130', 0.4), 'ghost', 0.3); } });
    shot(T('M131'), { setup() { const t0 = T('M131') + 0.3; SG.crowd.people.forEach(p => { p.standT = t0 + (6 - p.row) * 0.08 + Math.abs(p.zz) * 0.03 + Math.random() * 0.2; p.expr = 'sad'; }); SG.crowdStand.people.forEach((p, i) => { p.standT = SG.crowd.people[i].standT; p.expr = 'smile'; }); },
      update(c, u, t, s) { atMic(c, t); Z(c, mcGlow, { eyes: 'open', brows: 'worried', mouth: 'smile' }); s.cam = K.camAt(K.w('gym', -2.6, 2.2, -6.6), K.w('gym', 14, 4.5, 0), 60, 0, K.w('gym', -3.2, 2.0, -7.0), K.w('gym', 14, 5.0, 0), 58, 0);
        K.screenTag(c, 'stand', 0, 0.62, '900 STAND UP', '', at('M131', 0.4), 'big'); } });

    // ===================================================================== VIRAL (bedroom evening) + SUBSCRIBE gag
    shot(T('M132'), { setup() { SG.crowd.people.forEach(p => { p.standT = 1e9; }); }, update(c, u, t, s) { K.stage('bedroom', c); SB.wb.visible = false; SB.setNight(true); SB.lamp.visible = true; c.look.exposure = 0.9;
        K.sit(mcGlow, bd(-1.4, 0, -2.6), -PI / 2, 1.15, P.phoneHold, t); K.hold(Pr.phone, mcGlow, 'R', [0.05, -0.12, 0.1], [-0.5, 0, 0]); Z(c, mcGlow, { eyes: 'wide', brows: 'raised', mouth: 'smile' });
        s.cam = K.close(mcGlow, { d: 3.2, yaw: -35, h: 0.5, fov: 44, tY: -0.4 }); const v = Math.round(1000 + 2400000 * sm(u));
        O.phone.style.opacity = 1; O.phone.style.left = '74%'; O.phone.style.transform = 'translateX(-50%)'; O.phoneScr.innerHTML = `<div class="note big"><b>trending #1</b>"BRO LEFT THE PROMPT IN" 💀</div><div class="note"><b>views</b>${v.toLocaleString()}</div><div class="note"><b>top comment</b>"Certainly! Here's a heartfelt…" 😭</div><div class="note"><b>new nickname</b>Brandon → the prompt guy</div>`;
        if (u > 0.7) K.screenTag(c, 'kyle0', -0.5, 0.6, '"KYLE" COUNT:', '0', word('M132', 'kyle'), 'warn'); } });
    shot(T('M133'), { update(c, u, t, s) { K.stage('bedroom', c); SB.wb.visible = false; SB.setNight(true); c.look.exposure = 0.9; K.sit(mcGlow, bd(-1.4, 0, -2.6), -PI / 2, 1.15, { shoulder_R: [-20, 0, 20], elbow_R: [-140, 0, 0], head: [0, 0, 10] }, t); K.hold(Pr.phone, mcGlow, 'R', [0, -0.05, 0.12], [0, 0.3, 1.4]); Z(c, mcGlow, happy);
        s.cam = K.close(mcGlow, { d: 2.8, yaw: 20, fov: 40 }); O.phone.style.opacity = 1; O.phone.style.left = '24%'; O.phoneScr.innerHTML = `<div class="note big" style="text-align:center;font-size:3vh">📞 THEO</div><div class="bubble them">Bro. You ended a man in 4K</div><div class="bubble them">and then gave a TED talk.</div>`; } });
    shot(T('M134'), { update(c, u, t, s) { K.stage('bedroom', c); SB.wb.visible = false; SB.setNight(true); SB.lamp.visible = true; c.look.exposure = 0.95;
        const ph = bd(1.5, 3.2, 0.5); Pr.bigPhone.g.visible = true; Pr.bigPhone.g.position.copy(ph); Pr.bigPhone.g.rotation.set(0, 0.2, 0);
        const tPoke = word('M134', 'zoe') + 0.4; const k = clamp01((t - tPoke) / 0.8);
        K.put(zoe, ph.clone().add(V(1.6, -3.2, 1.0)), -PI / 2 - 0.3, over(P.poke, { shoulder_R: [-70 - 10 * k, 20, -8], elbow_R: [-15 + 10 * k, 0, 0] }), { t }); zoe.root.position.addScaledVector(V(-1, 0, -0.2), 0.7 * sm(k));
        Z(c, zoe, k > 0.6 ? { eyes: 'wide', brows: 'raised', mouth: 'O' } : { eyes: 'open', brows: 'raised', mouth: 'smile' }); Pr.bigPhone.btnGlow.material.opacity = t > word('M134', 'subscribe') && t < word('M134', 'subscribe') + 0.6 ? 0.7 : 0;
        s.cam = K.camAt(ph.clone().add(V(-0.6, 0.1, 3.4)), ph.clone().add(V(0.15, -0.05, 0)), 40, 0, ph.clone().add(V(-0.5, 0.1, 3.0)), ph.clone().add(V(0.2, -0.05, 0)), 38, 0);
        if (k > 0.6) K.screenTag(c, 'thru', 0.45, 0.6, 'FINGER WENT THROUGH', 'subscribe for her ✓', tPoke + 0.5, 'ghost', 4); } });

    // ===================================================================== NINA WALK + "You are." + storm off (street)
    const tNina = T('M135');
    const ninaWalk = (c, t, mode = 'day') => { K.stage('street', c); SS.setMode(mode); };
    shot(T('M135'), { update(c, u, t, s) { ninaWalk(c, t); K.walk(mcGlow, st(-12, 0, 0.4), st(4, 0, 0.4), tNina, tNina + 9, t); K.walk(nina, st(-13, 0, 1.8), st(3, 0, 1.8), tNina, tNina + 9, t, { extra: P.talkL }); K.walk(zoe, st(-16, 0, 0.8), st(0, 0, 0.8), tNina, tNina + 9, t);
        Z(c, nina, { eyes: 'open', brows: 'raised', mouth: 'smile' }); Z(c, mcGlow, { eyes: 'open', brows: 'neutral', mouth: 'flat' }); s.cam = K.two(mcGlow, nina, { side: 1, fov: 40, extra: 0.8 }); if (u > 0.6) K.tag(c, 'lov', mcGlow, '"YOU\'RE IN LOVE WITH HER."', '', word('M135', 'love'), 'warn', 0.3); } });
    const posterSpot = st(6.2, 0, -0.9);
    const stopped = (c, t) => { ninaWalk(c, t); K.put(mcGlow, st(3.4, 0, 0.6), -PI / 2 + 0.6, P.stand, { t }); K.put(nina, st(2.0, 0, 1.9), PI / 2 + 0.3, P.stand, { t }); K.put(zoe, posterSpot, PI, over(P.crossArms, { head: [-6, 0, 0] }), { t }); };
    shot(T('M136'), { update(c, u, t, s) { stopped(c, t); Z(c, zoe, { eyes: 'wide', brows: 'raised', mouth: 'flat' }); s.cam = K.camAt(st(9, 4.6, 4.2), st(6, 4.0, -1.8), 40, 0, st(8.4, 4.5, 3.6), st(6, 4.0, -1.8), 38, 0); K.screenTag(c, 'hard', -0.5, 0.6, 'READING', 'very, very hard', at('M136', 0.4), 'ghost'); } });
    shot(T('M137'), { update(c, u, t, s) { stopped(c, t); Z(c, mcGlow, { eyes: 'open', brows: 'worried', mouth: 'smile' }); s.cam = K.ots(nina, mcGlow, { fov: 36 }); } });
    shot(T('M138'), { update(c, u, t, s) { stopped(c, t); Z(c, nina, { eyes: 'open', brows: 'worried', mouth: 'flat' }); s.cam = K.ots(mcGlow, nina, { fov: 36 }); } });
    shot(T('M139'), { update(c, u, t, s) { stopped(c, t); Z(c, mcGlow, mcSad); s.cam = K.two(mcGlow, nina, { side: 1, fov: 38, extra: 0.4 }); } });
    shot(T('M140'), { update(c, u, t, s) { stopped(c, t); Z(c, nina, { eyes: 'happy', brows: 'raised', mouth: 'smile' }); s.cam = K.close(nina, { d: 2.6, yaw: -20, fov: 40 }); K.screenTag(c, 'fr', 0.5, 0.6, 'FRIENDS ✓', '', word('M140', 'friends'), ''); } });
    const tLeave = T('M141');
    shot(T('M141'), { update(c, u, t, s) { ninaWalk(c, t, 'dusk'); K.put(mcGlow, st(3.4, 0, 0.6), -PI / 2 + 0.6 + 0.8 * u, P.stand, { t }); K.walk(nina, st(2.0, 0, 1.9), st(-14, 0, 1.9), tLeave, tLeave + 5, t); K.put(zoe, posterSpot, PI + 0.6, P.crossArms, { t });
        Z(c, zoe, { eyes: 'half', brows: 'worried', mouth: 'flat' }); s.cam = K.camAt(st(1, 3.0, 8), st(4.5, 2.4, 0), 44, 0); } });
    const argue = (c, t, zp = P.crossArms, mp = P.stand) => { ninaWalk(c, t, 'dusk'); K.put(mcGlow, st(3.4, 0, 0.6), 0.9, mp, { t }); K.put(zoe, st(5.4, 0, 0.0), -PI / 2 - 0.3, zp, { t }); };
    shot(T('M142'), { update(c, u, t, s) { argue(c, t); Z(c, zoe, { eyes: 'half', brows: 'worried', mouth: 'flat' }); s.cam = K.ots(mcGlow, zoe, { fov: 36 }); } });
    shot(T('M143'), { update(c, u, t, s) { argue(c, t); Z(c, mcGlow, mcSad); s.cam = K.ots(zoe, mcGlow, { fov: 36 }); } });
    shot(T('M144'), { update(c, u, t, s) { argue(c, t, P.talkL); Z(c, zoe, { eyes: 'open', brows: 'angry', mouth: 'flat' }); s.cam = K.ots(mcGlow, zoe, { fov: 34 }); } });
    shot(T('M145'), { update(c, u, t, s) { argue(c, t); Z(c, mcGlow, mcSad); s.cam = K.ots(zoe, mcGlow, { fov: 34 }); } });
    shot(T('M146'), { update(c, u, t, s) { argue(c, t, P.handsHips); Z(c, zoe, { eyes: 'open', brows: 'angry', mouth: 'O' }); s.cam = K.close(zoe, { d: 2.6, yaw: 15, fov: 38 }); } });
    shot(T('M147'), { update(c, u, t, s) { argue(c, t, P.handsHips); Z(c, mcGlow, { eyes: 'open', brows: 'worried', mouth: 'flat', blush: 1 }); s.cam = K.close(mcGlow, { d: 2.0, yaw: -10, fov: 34, push: 0.3 }); } });
    const tStorm = word('M148', 'turns'), tYank2 = L.M149.start + 0.25;
    shot(T('M148'), { update(c, u, t, s) { ninaWalk(c, t, 'dusk'); K.put(mcGlow, st(3.4, 0, 0.6), PI / 2, P.stand, { t });
        if (t < tStorm) { K.put(zoe, st(5.4, 0, 0.0), -PI / 2 - 0.3, P.stand, { t }); Z(c, zoe, { eyes: 'wide', brows: 'raised', mouth: 'flat', blush: 1 }); }
        else { K.walk(zoe, st(5.4, 0, 0.0), st(24.4, 0, 0.0), tStorm, tYank2, t, { hz: 9, extra: { shoulder_L: [20, 0, 0], shoulder_R: [20, 0, 0], head: [-8, 0, 0] } }); Z(c, zoe, { eyes: 'half', brows: 'angry', mouth: 'flat' }); }
        s.cam = t < tStorm ? K.close(zoe, { d: 2.8, yaw: 10, fov: 38 }) : K.camAt(st(10, 3.4, 12), K.head(zoe).lerp(st(4, 2.6, 0), 0.4), 50, 0);
        if (t > tStorm) { const n = Math.min(10, Math.floor((t - tStorm) / (tYank2 - tStorm) * 11)); K.tag(c, 'steps', zoe, n + ' STEPS', '', tStorm + 0.2, 'ghost', 0.3); } } });
    shot(T('M149'), { update(c, u, t, s) { ninaWalk(c, t, 'dusk'); K.put(mcGlow, st(3.4, 0, 0.6), PI / 2, P.stand, { t }); const k = clamp01((t - tYank2) / 0.7); const p = st(24.4, 0, 0).lerp(st(5.4, 0, 0), ease.inOut(k));
        K.put(zoe, p, -PI / 2, P.fly, { idle: 0, y: Math.sin(k * PI) * 1.4 }); zoe.root.rotateX(0.9 * Math.sin(k * PI)); Z(c, zoe, { eyes: 'wide', brows: 'raised', mouth: 'O' });
        s.cam = K.camAt(st(12, 3.4, 13), st(12, 2.5, 0), 56, 0); if (t > tYank2) K.screenTag(c, 'yk', 0, 0.62, 'YANK!', '', tYank2, 'big warn', 6); } });
    shot(T('M150'), { update(c, u, t, s) { argue(c, t, P.crossArms); Z(c, zoe, { eyes: 'half', brows: 'angry', mouth: 'frown', blush: 1 }); s.cam = K.two(zoe, mcGlow, { side: 1, fov: 40, extra: 0.6 }); K.tag(c, 'storm', zoe, "CAN'T EVEN STORM OFF", '', word('M150', 'storm'), 'ghost', 0.3); } });
    shot(T('M151'), { update(c, u, t, s) { argue(c, t, u < 0.5 ? P.laughBend : P.stand, u < 0.5 ? P.laughBend : P.stand); Z(c, zoe, u < 0.5 ? happy : { eyes: 'open', brows: 'worried', mouth: 'flat' }); Z(c, mcGlow, u < 0.6 ? happy : smile); s.cam = K.two(zoe, mcGlow, { side: 1, fov: 40, extra: 0.8 }); } });
    // the bathroom stall
    shot(T('M152'), { update(c, u, t, s) { if (u < 0.22) { argue(c, t); Z(c, zoe, { eyes: 'half', brows: 'worried', mouth: 'flat' }); s.cam = K.close(zoe, { d: 2.6, yaw: 15, fov: 38 }); return; }
        K.stage('stall', c); c.look.sat = 0.4; c.look.vig = 0.65; K.sit(zoeKid, SSt.marks.toilet, 0, 1.31, { shoulder_R: [-60, 0, 10], elbow_R: [-110 + Math.sin(t * 2) * 8, 0, 0], head: [16, 0, 0] }, t); K.hold(Pr.sandwich, zoeKid, 'R', [0, -0.1, 0.08]); Z(c, zoeKid, { eyes: 'open', brows: 'worried', mouth: 'frown' });
        s.cam = K.camAt(K.w('stall', 0, 3.2, 1.2), K.w('stall', 0, 1.9, -3.6), 48, 0, K.w('stall', 0, 3.0, 0.4), K.w('stall', 0, 1.9, -3.6), 46, 0); SSt.stallDoor.visible = false;
        K.screenTag(c, '6th', -0.55, 0.62, '6TH GRADE', 'lunch: here. every day.', at('M152', 0.25)); } });
    shot(T('M153'), { update(c, u, t, s) { if (u < 0.5) { K.stage('stall', c); c.look.sat = 0.4; c.look.vig = 0.65; SSt.stallDoor.visible = false; zoeKid.root.visible = true; K.sit(zoeKid, SSt.marks.toilet, 0, 1.31, { head: [10, 0, 0], shoulder_R: [-90, 0, 10], elbow_R: [-90, 0, 0] }, t);
          K.hold(Pr.book, zoeKid, 'R', [0, -0.1, 0.1]); Z(c, zoeKid, { eyes: 'open', brows: 'neutral', mouth: 'flat' }); s.cam = K.close(zoeKid, { d: 2.0, yaw: 25, fov: 40 }); K.screenTag(c, 'hw', 0.5, 0.6, 'POPULARITY 101', '(self-taught)', at('M153', 0.15), 'warn'); return; }
        argue(c, t, P.stand); Z(c, zoe, { eyes: 'open', brows: 'worried', mouth: 'smile' }); s.cam = K.close(zoe, { d: 2.4, yaw: 20, fov: 38, push: 0.4 }); K.tag(c, 'char', zoe, '"PERFECT ZOE PARK"', 'a character', word('M153', 'character'), 'ghost', 0.3); } });
    shot(T('M154'), { update(c, u, t, s) { argue(c, t, P.stand); K.look(mcGlow, K.head(zoe)); Z(c, mcGlow, { eyes: 'open', brows: 'raised', mouth: 'smile' }); s.cam = K.ots(zoe, mcGlow, { fov: 34 }); } });
    shot(T('M155'), { update(c, u, t, s) { argue(c, t, P.stand); Z(c, zoe, { eyes: 'open', brows: 'worried', mouth: 'smile', blush: 1, tears: 0.4 }); s.cam = K.close(zoe, { d: 2.2, yaw: -10, fov: 34, push: 0.4 }); } });
    shot(T('M156'), { update(c, u, t, s) { argue(c, t, P.stand); Z(c, mcGlow, mcSad); Z(c, zoe, smile); s.cam = K.camAt(st(-6, 2.6, 10), st(4.4, 2.6, 0.3), 30, 0, st(-5, 2.6, 9), st(4.4, 2.6, 0.3), 26, 0); c.look.exposure = 0.95; } });
    shot(T('M157'), { update(c, u, t, s) { argue(c, t, P.stand); Z(c, zoe, { eyes: u > 0.3 ? 'happy' : 'open', brows: 'raised', mouth: 'laugh' }); s.cam = K.close(zoe, { d: 2.6, yaw: 15, fov: 36, push: 0.6 });
        K.screenTag(c, 'snorts', -0.55, 0.62, 'WHO SNORTS', '', word('M157', 'snorts'), 'ghost'); K.screenTag(c, 'storm2', 0, 0.68, "CAN'T STORM OFF", '', word('M157', 'storm'), 'ghost'); K.screenTag(c, 'keep', 0.55, 0.62, "YOU CAN'T KEEP", '', word('M157', 'keep'), 'warn'); } });

    // ===================================================================== FADING (bedroom morning)
    shot(T('M158'), { update(c, u, t, s) { K.stage('bedroom', c); SB.wb.visible = false; SB.setNight(false); c.look.exposure = 1; K.put(zoe, bd(0.0, 0, -3.8), 0.3, P.stand, { t }); K.ghostFade(zoe, lerp(1, 0.4, sm(u))); K.put(mc, bd(1.5, 0, 1.5), PI + 0.4, P.stand, { t }); Z(c, zoe, { eyes: 'open', brows: 'worried', mouth: 'flat' });
        s.cam = K.close(zoe, { d: 3.4, yaw: 0, fov: 42 }); K.screenTag(c, 'see', 0.5, 0.6, 'SEE-THROUGH', '', at('M158', 0.6), 'ghost'); } });
    shot(T('M159'), { update(c, u, t, s) { K.stage('bedroom', c); SB.wb.visible = false; SB.setNight(false); K.sit(mc, bd(-1.4, 0, -2.6), -PI / 2, 1.15, P.phoneHold, t); K.hold(Pr.phone, mc, 'R', [0.05, -0.12, 0.1], [-0.5, 0, 0]); K.put(zoe, bd(-0.4, 0, -0.8), PI + 0.2, P.crossArms, { t }); K.ghostFade(zoe, 0.4); Z(c, mc, mcSad);
        s.cam = K.close(mc, { d: 3.0, yaw: -40, h: 0.6, fov: 44, tY: -0.4 }); O.phone.style.opacity = 1; O.phone.style.left = '74%'; O.phone.style.transform = 'translateX(-50%)';
        O.phoneScr.innerHTML = `<div class="note big"><b>search</b>how long do ghosts stay</div><div class="note"><b>forum · 2.1k replies</b>2 weeks to finish whatever brought you back.</div><div class="note"><b>forum</b>then you fade. every time.</div>`; } });
    shot(T('M160'), { update(c, u, t, s) { K.stage('bedroom', c); SB.wb.visible = false; SB.setNight(false); K.put(zoe, bd(0.0, 0, -3.8), 0.3, P.stand, { t }); K.ghostFade(zoe, 0.4); Z(c, zoe, mcSad); s.cam = K.close(zoe, { d: 3.0, yaw: 20, fov: 40 }); K.screenTag(c, 'tn', 0, 0.62, '2 WEEKS', 'tonight', at('M160', 0.3), 'warn'); } });
    shot(T('M161'), { update(c, u, t, s) { K.stage('bedroom', c); SB.wb.visible = false; SB.setNight(false); K.put(zoe, bd(0.0, 0, -3.8), 0.3, P.talkL, { t }); K.ghostFade(zoe, 0.4); K.put(mc, bd(1.5, 0, 1.5), PI + 0.4, P.stand, { t }); Z(c, zoe, { eyes: 'open', brows: 'worried', mouth: 'frown' }); s.cam = K.ots(mc, zoe, { fov: 36 }); } });

    // ===================================================================== THE DOORBELL CAMERA
    shot(T('M162'), { update(c, u, t, s) { K.stage('bedroom', c); SB.wb.visible = false; SB.setNight(false); K.sit(mc, bd(-1.4, 0, -2.6), -PI / 2, 1.15, P.phoneHold, t); K.hold(Pr.phone, mc, 'R', [0.05, -0.12, 0.1], [-0.5, 0, 0]); K.put(zoe, bd(-0.6, 0, -1.4), PI, P.leanOver, { t }); K.ghostFade(zoe, 0.45);
        Z(c, mc, { eyes: 'wide', brows: 'raised', mouth: 'o' }); s.cam = K.two(mc, zoe, { side: 1, fov: 42, extra: 0.6 }); O.phone.style.opacity = 1; O.phone.style.left = '74%'; O.phoneScr.innerHTML = `<div class="note big" style="text-align:center">🔔 DOORBELL</div><div class="note"><b>Front Door</b>Motion · Sat 11:46 PM</div><div class="note"><b>Front Door</b>Motion · Sat 11:47 PM</div>`; } });
    const camLook = (c, t) => { K.stage('exterior', c); SX.bike.visible = true; SX.setMode('rain'); c.look.sat = 0.18; c.look.exposure = 1.05; c.look.vig = 0.7; c.look.ca = 2.4; O.cam.style.opacity = 1; const sec = Math.floor((t - T('M163')) + 6 * 0); const base = 46 * 60 + 2 + Math.max(0, Math.floor(t - T('M163')));
      O.camTs.textContent = `SAT 23:${String(Math.floor(base / 60)).padStart(2, '0')}:${String(base % 60).padStart(2, '0')}`; };
    const camView = () => K.camAt(ex(1.55, 5.6, -3.4), ex(0.4, 0.8, 4.5), 98, 0);
    const porch = ex(0.9, 0.6, -2.6);
    shot(T('M163'), { update(c, u, t, s) { camLook(c, t); s.cam = camView(); c.look.rewind = Math.max(0, 1 - u * 1.4) * 0.8; } });
    const zoeWet = (c) => { Z(c, zoeAlive, { eyes: 'open', brows: 'worried', mouth: 'smile', blush: 1 }); };
    shot(T('M164'), { update(c, u, t, s) { camLook(c, t); s.cam = camView(); K.walk(zoeAlive, ex(1.0, 0, 7), porch, s.t0 - 1, at('M164', 0.6), t, { extra: { shoulder_R: [-40, 0, 8], elbow_R: [-80, 0, 0] } }); zoeAlive.rootY += 0.6 * clamp01((7 - (zoeAlive.root.position.z)) / 3) * 0; zoeWet(c);
        K.hold(Pr.envelope, zoeAlive, 'R', [0, -0.1, 0.1]); } });
    shot(T('M165'), { update(c, u, t, s) { camLook(c, t); s.cam = camView(); const w = L.M165.words.map(x => x.s); const ph = u * 5;
        const pose = [P.doorbellReach, P.stand, P.fixHair, P.doorbellReach, P.stand][Math.min(4, Math.floor(ph))]; K.put(zoeAlive, porch, PI, pose, { t, y: 0.6 }); zoeWet(c); K.hold(Pr.envelope, zoeAlive, 'L', [0, -0.1, 0.1]); } });
    shot(T('M166'), { update(c, u, t, s) { camLook(c, t); s.cam = camView(); K.put(zoeAlive, porch, PI, over(P.stand, { head: [14, 0, 0] }), { t, y: 0.6 }); Z(c, zoeAlive, { eyes: 'open', brows: 'worried', mouth: 'wavy', blush: 1 }); K.hold(Pr.envelope, zoeAlive, 'L', [0, -0.1, 0.1]); } });
    shot(T('M167'), { update(c, u, t, s) { camLook(c, t); const mb = SX.mailbox.position.clone().add(SX.origin); const k = K.walk(zoeAlive, porch.clone().setY(0), mb.clone().add(V(-0.9, 0, -0.6)), s.t0, at('M167', 0.45), t);
        if (u < 0.5) K.hold(Pr.envelope, zoeAlive, 'R', [0, -0.1, 0.1]); else { K.walk(zoeAlive, mb.clone().add(V(-0.9, 0, -0.6)), ex(-5.2, 0, 21), at('M167', 0.5), E('M167'), t); }
        Z(c, zoeAlive, u > 0.4 ? { eyes: 'happy', brows: 'raised', mouth: 'smile', blush: 1 } : { eyes: 'open', brows: 'worried', mouth: 'smile', blush: 1 }); s.cam = K.camAt(ex(1.55, 5.6, -3.4), K.head(zoeAlive).setY(1.2), 98, 0); } });
    const rideT0 = T('M168');
    shot(T('M168'), { update(c, u, t, s) { camLook(c, t); const k = clamp01((t - rideT0) / 3.2); const bp = ex(-5.2 - 22 * ease.in(k), 0, 21.1); SX.bike.position.copy(bp.clone().sub(SX.origin)); SX.bike.rotation.y = PI; K.sit(zoeAlive, bp.clone().add(V(0.2, 0, 0)), -PI / 2, 2.0, P.bike, t);
        const tl = at('M168', 0.55); const hk = clamp01((t - tl) / 0.9); SX.headlights.forEach((h, i) => { h.material.opacity = Math.sin(hk * PI); h.position.set(-30 + hk * 50, 2.0, 25.5 + i * 1.5); h.scale.setScalar(6 + 10 * Math.sin(hk * PI)); });
        c.look.flash = Math.max(0, Math.sin(hk * PI) - 0.6) * 1.6; s.cam = K.camAt(ex(1.55, 5.6, -3.4), ex(-2, 1.2, 14), 98, 0); } });
    shot(T('M169'), { update(c, u, t, s) { camLook(c, t); SX.headlights.forEach(h => h.material.opacity = 0); SX.bike.position.set(-60, 0, 21); s.cam = camView(); K.screenTag(c, 'empty', 0, 0.55, '', '', 1e9); } });
    shot(T('M170'), { update(c, u, t, s) { K.stage('bedroom', c); SB.wb.visible = false; SB.setNight(false); c.look.sat = 0.85; K.sit(mc, bd(-1.4, 0, -2.6), -PI / 2, 1.15, P.phoneHold, t); K.hold(Pr.phone, mc, 'R', [0.05, -0.12, 0.1], [-0.5, 0, 0]); K.put(zoe, bd(-0.6, 0, -1.4), PI, over(P.handMouthSob, {}), { t }); K.ghostFade(zoe, 0.45);
        Z(c, zoe, { eyes: 'open', brows: 'worried', mouth: 'o', tears: true }); s.cam = K.close(zoe, { d: 2.6, yaw: -10, fov: 38, push: 0.4 }); } });
    shot(T('M171'), { update(c, u, t, s) { K.stage('exterior', c); SX.setMode('rain'); c.look.sat = 0.5; c.look.exposure = 0.8; s.cam = K.camAt(ex(-20, 6, 34), ex(-6, 1.5, 24), 40, 0, ex(-19, 5.6, 33), ex(-6, 1.5, 24), 38, 0);
        K.screenTag(c, 'nob', 0, 0.62, 'NOBODY KILLED ZOE PARK', '', at('M171', 0.0)); } });

    // ===================================================================== THE MAILBOX + THE LETTER
    const mbW = () => SX.mailbox.position.clone().add(SX.origin);
    shot(T('M172'), { update(c, u, t, s) { K.stage('exterior', c); SX.bike.visible = false; SX.setMode('day'); c.look.exposure = 1; const mb = mbW();
        if (u < 0.5) K.walk(mc, ex(0.3, 0, 0), mb.clone().add(V(0, 0, -1.6)), s.t0, at('M172', 0.45), t, { hz: 10 }); else K.put(mc, mb.clone().add(V(0, 0, -1.6)), 0, P.reach, { t });
        const dk = sm(seg(u, 0.55, 0.8)); SX.mailDoor.rotation.x = 1.5 * dk; SX.web.material.opacity = 1 - dk; SX.envelope.visible = true;
        K.put(zoe, mb.clone().add(V(-2.0, 0, -2.4)), 0.5, P.stand, { t }); K.ghostFade(zoe, 0.42); Z(c, mc, { eyes: 'wide', brows: 'worried', mouth: 'o' });
        s.cam = u < 0.5 ? K.camAt(ex(8, 4, 26), K.head(mc), 48, 0) : K.camAt(mb.clone().add(V(1.6, 3.6, 2.2)), mb.clone().add(V(0, 2.6, 0.4)), 40, 0);
        if (u > 0.55) K.worldTag(c, 'since', mb.clone().add(V(0, 4.4, 0.6)), 'LAST OPENED: 2019', '', at('M172', 0.6), 'warn'); } });
    shot(T('M173'), { update(c, u, t, s) { K.stage('exterior', c); SX.bike.visible = false; SX.setMode('day'); const mb = mbW(); SX.mailDoor.rotation.x = 1.5; SX.web.material.opacity = 0; SX.envelope.visible = false;
        K.put(mc, mb.clone().add(V(0, 0, -1.6)), PI, P.holdLetter, { t }); K.hold(Pr.envelope, mc, 'R', [0.25, -0.1, 0.12], [0, 0, PI / 2]); Z(c, mc, { eyes: 'wide', brows: 'raised', mouth: 'flat' });
        s.cam = K.close(mc, { d: 2.4, yaw: 10, h: 0.4, fov: 42, tY: -0.7 }); K.worldTag(c, 'yn', K.hand(mc).add(V(0, 0.5, 0.2)), 'TO: you', 'in her handwriting', at('M173', 0.4), 'ghost'); } });
    const letterShot = (id) => shot(T(id), { update(c, u, t, s) { K.stage('exterior', c); SX.bike.visible = false; SX.setMode('day'); c.look.vig = 0.55; const mb = mbW(); K.put(mc, mb.clone().add(V(0, 0, -1.6)), PI, P.holdLetter, { t });
        const h = K.hand(mc).lerp(K.hand(mc, 'L'), 0.5).add(V(0, 0.55, -0.25)); Pr.letter.mesh.visible = true; Pr.letter.mesh.position.copy(h); Pr.letter.mesh.rotation.set(0.25, PI, 0);
        const lineIdx = { M174: [0, 3], M175: [3, 6], M176: [6, 10] }[id]; const n = Math.round(lerp(lineIdx[0], lineIdx[1], seg(u, 0.0, 0.9))); if (Pr.letter.n !== n) { Pr.letter.n = n; Pr.letter.draw(n); }
        s.cam = K.camAt(h.clone().add(V(0.1, 0.25, -2.3)), h.clone().add(V(0, -0.05, 0)), 40, 0, h.clone().add(V(0.05, 0.22, -2.0)), h.clone().add(V(0, -0.05, 0)), 38, 0); } });
    letterShot('M174'); letterShot('M175'); letterShot('M176');
    shot(T('M177'), { update(c, u, t, s) { K.stage('exterior', c); SX.bike.visible = false; SX.setMode('day'); const mb = mbW(); K.put(mc, mb.clone().add(V(0, 0, -1.6)), PI, P.holdLetter, { t }); K.put(zoe, mb.clone().add(V(-1.4, 0, -4.2)), 0.5, P.stand, { t }); K.ghostFade(zoe, 0.4);
        Z(c, mc, { eyes: 'wide', brows: 'worried', mouth: 'flat' }); Z(c, zoe, { eyes: 'open', brows: 'worried', mouth: 'smile', blush: 1 }); s.cam = K.close(mc, { d: 2.2, yaw: -10, fov: 36, push: 0.4 });
        K.screenTag(c, 'first', 0.5, 0.6, 'SHE LIKED YOU FIRST', '', word('M177', 'first'), 'warn'); } });
    shot(T('M178'), { update(c, u, t, s) { K.stage('exterior', c); SX.bike.visible = false; SX.setMode('day'); const mb = mbW(); K.put(mc, mb.clone().add(V(0, 0, -1.6)), PI, P.stand, { t }); K.put(zoe, mb.clone().add(V(-1.4, 0, -4.2)), 0.5, P.stand, { t }); K.ghostFade(zoe, 0.4); Z(c, zoe, { eyes: 'open', brows: 'worried', mouth: 'flat' }); s.cam = K.two(zoe, mc, { side: 1, fov: 40, extra: 0.6 }); } });
    shot(T('M179'), { update(c, u, t, s) { K.stage('exterior', c); SX.bike.visible = false; SX.setMode('day'); const mb = mbW(); K.put(mc, mb.clone().add(V(0, 0, -1.6)), PI, P.stand, { t }); K.put(zoe, mb.clone().add(V(-1.4, 0, -4.2)), 0.5, P.stand, { t }); K.ghostFade(zoe, 0.4); Z(c, mc, mcSad); s.cam = K.two(mc, zoe, { side: 1, fov: 40, extra: 0.8 });
        K.screenTag(c, 'ans', 0, 0.62, 'ANSWER = GOODBYE', '', word('M179', 'gone'), 'ghost'); } });
    shot(T('M180'), { update(c, u, t, s) { K.stage('artroom', c); SA.setBoard('art'); SA.crowd.setHidden(['t0L_bS', 't0L_aS']); K.sit(mcGlow, SA.marks.t0L_bS, PI, 0.95, { shoulder_R: [-20, 0, 6], elbow_R: [-20, 0, 0], shoulder_L: [-20, 0, -6], elbow_L: [-20, 0, 0] }, t); K.put(zoe, ar(-6.8, 0, -0.4), PI - 0.4, P.stand, { t }); K.ghostFade(zoe, 0.42);
        Z(c, mcGlow, mcSad); Z(c, zoe, { eyes: 'open', brows: 'worried', mouth: 'smile' }); s.cam = K.camAt(ar(-5.0, 3.8, -6.0), ar(-5.2, 2.4, -1.2), 44, 0, ar(-4.8, 3.7, -5.6), ar(-5.2, 2.4, -1.2), 42, 0); const hr = ['9:00', '11:30', '1:15', '3:00'][Math.min(3, Math.floor(u * 4))]; K.screenTag(c, 'nowave', 0.5, 0.6, 'WAVES: 0', hr, s.t0 + 0.1, 'warn'); } });

    // ===================================================================== THE DANCE
    let DM = null;
    const dance = (c, t) => { if (!DM) DM = danceMotion(tCircleD()); SG.dancers.motion = DM; K.stage('gym', c); SG.setMode('dance'); SG.crowd.group.visible = false; SG.crowdStand.group.visible = false; SG.dancers.group.visible = true; c.look.exposure = 0.88; c.look.vig = 0.55; };
    const DC = K.w('gym', 0, 0, 0);
    const tCircleD = () => word('M184', 'nina');
    const ringR = (t) => lerp(4.5, 8.5, sm(clamp01((t - word('M184', 'nina')) / ((L.M185.end) - word('M184', 'nina')))));
    const danceMotion = (t0Circle) => (p, t) => { const k = sm(clamp01((t - t0Circle) / 6)); const a = p.a0, r = lerp(p.r0, 8.4 + (p.r0 % 3) * 0.9, k); p.x = DC.x + Math.cos(a) * r * lerp(1.2, 1, k); p.z = Math.sin(a) * r * lerp(0.9, 1, k); p.facing = lerp(p.facing0 ?? (p.facing0 = p.facing), Math.atan2(Math.cos(a), Math.sin(a)) - PI, k); };
    const slow = (c, t, extra = {}) => { const sw = Math.sin(t * 1.2) * 0.12; const yaw = t * 0.25;
      const pm = DC.clone().add(V(Math.sin(yaw) * 0.55, 0, Math.cos(yaw) * 0.55)), pz = DC.clone().add(V(-Math.sin(yaw) * 0.55, 0, -Math.cos(yaw) * 0.55));
      K.put(mcGlow, pm, yaw + PI, over(P.danceLead, { chest: [0, 0, sw * 20] }), { t, idle: 0 }); if (!extra.noZoe) K.put(zoe, pz, yaw, over(P.danceFollow, { chest: [0, 0, -sw * 20] }), { t, idle: 0 }); };
    shot(T('M181'), { setup() { SG.dancers.people.forEach(p => { p.expr = 'smile'; }); SG.dancers.resetGlare(); },
      update(c, u, t, s) { dance(c, t); K.walk(mcGlow, K.w('gym', 0, 0, 15), K.w('gym', 0, 0, 3), s.t0, E('M181') + 0.5, t, { hz: 4, extra: P.proud }); K.walk(zoe, K.w('gym', 1.4, 0, 15.5), K.w('gym', 1.2, 0, 3.4), s.t0, E('M181') + 0.5, t, { hz: 4 }); Z(c, mcGlow, smile); Z(c, zoe, { eyes: 'open', brows: 'raised', mouth: 'smile', blush: 1 }); K.ghostFade(zoe, 0.55);
        s.cam = K.camAt(K.head(mcGlow).add(V(1.6, 1.4, -6.5)), K.head(mcGlow).add(V(0, -0.5, 0)), 46, 0); K.screenTag(c, 'sd', -0.55, 0.62, 'SPRING DANCE', 'the black jacket ✓', s.t0 + 0.2); } });
    shot(T('M182'), { update(c, u, t, s) { dance(c, t); slow(c, t); Z(c, mcGlow, { eyes: 'closed', brows: 'raised', mouth: 'smile' }); Z(c, zoe, { eyes: 'closed', brows: 'raised', mouth: 'smile', blush: 1 }); K.ghostFade(zoe, 0.55);
        s.cam = K.camAt(K.w('gym', 9, 5, 9), K.w('gym', 0, 2.4, 0), 40, 0, K.w('gym', 7.5, 4.4, 7.5), K.w('gym', 0, 2.4, 0), 38, 0); K.screenTag(c, 'nth', 0.5, 0.62, 'DANCING WITH:', '"nothing"', at('M182', 0.6), 'ghost'); } });
    shot(T('M183'), { setup() { resetSeed(3); SG.dancers.people.forEach(p => { p.expr = rand() < 0.4 ? 'laugh' : 'smile'; }); }, update(c, u, t, s) { dance(c, t); slow(c, t); K.ghostFade(zoe, 0.55);
        if (t > word('M183', 'whispers')) SG.dancers.people.forEach(p => { p.expr = 'sad'; }); s.cam = K.camAt(K.w('gym', -9, 6.5, 9), K.w('gym', 0, 2.3, 0), 44, 0); K.screenTag(c, 'zp', 0, 0.62, '"…Zoe."', '', word('M183', 'whispers') + 0.3, 'ghost'); } });
    const tCircle = word('M184', 'nina');
    const namedRing = (c, t) => { const ks = ['nina', 'theo', 'priya', 'chloe'], who = [nina, theo, priya, chloe]; who.forEach((ch, i) => { const tw = word('M184', ks[i]); const k = sm(clamp01((t - tw) / 0.9)); const a = PI * 0.62 + i * 0.32; const r = lerp(3.0, 7.4, k); K.put(ch, DC.clone().add(V(Math.cos(a) * r, 0, Math.sin(a) * r)), Math.atan2(-Math.cos(a), -Math.sin(a)), k > 0.95 ? P.stand : over(P.walkA, {}), { t }); K.expr(c, ch, { eyes: 'open', brows: 'worried', mouth: 'smile' }); }); };
    shot(T('M184'), { update(c, u, t, s) { dance(c, t); slow(c, t); namedRing(c, t); K.ghostFade(zoe, 0.55);
        s.cam = K.camAt(K.w('gym', -5, 6, 11), K.w('gym', 0, 2, 0), 50, 0, K.w('gym', -4, 7, 10), K.w('gym', 0, 2, 0), 50, 0);
        ['nina', 'theo', 'priya', 'chloe'].forEach((k, i) => K.tag(c, 'step' + k, C[k], k.toUpperCase(), i === 0 ? 'steps back first' : '', word('M184', k), '', 0.3)); } });
    shot(T('M185'), { update(c, u, t, s) { dance(c, t); slow(c, t); namedRing(c, 1e9); K.ghostFade(zoe, 0.55); s.cam = K.camAt(K.w('gym', 7, 15, 7), K.w('gym', 0, 0, 0), 50, 0, K.w('gym', 6, 12.5, 6), K.w('gym', 0, 0, 0), 50, 0);
        K.screenTag(c, 'room', 0, 0.62, 'KEEPING ROOM', 'for someone', at('M185', 0.5), 'ghost'); } });
    const closeDance = (c, t, zoeHead = {}) => { dance(c, t); slow(c, t); namedRing(c, 1e9); K.ghostFade(zoe, 0.6); };
    shot(T('M186'), { update(c, u, t, s) { closeDance(c, t); Z(c, zoe, { eyes: 'closed', brows: 'raised', mouth: 'smile', blush: 1 }); s.cam = K.close(mcGlow, { d: 3.2, yaw: 40, fov: 40 }); } });
    shot(T('M187'), { update(c, u, t, s) { closeDance(c, t); Z(c, mcGlow, { eyes: 'closed', brows: 'raised', mouth: 'smile' }); s.cam = K.close(mcGlow, { d: 2.8, yaw: -35, fov: 40 }); } });
    shot(T('M188'), { update(c, u, t, s) { closeDance(c, t); Z(c, zoe, { eyes: 'closed', brows: 'raised', mouth: 'smile', blush: 1, tears: 0.4 }); s.cam = K.close(zoe, { d: 3.0, yaw: 40, fov: 40, push: 0.4 }); } });
    // 11:52
    const apart = (c, t, zPose = P.stand, mPose = P.stand) => { dance(c, t); namedRing(c, 1e9); K.put(mcGlow, DC.clone().add(V(0, 0, 1.3)), PI, mPose, { t }); K.put(zoe, DC.clone().add(V(0, 0, -1.3)), 0, zPose, { t }); };
    shot(T('M189'), { update(c, u, t, s) { closeDance(c, t); c.look.exposure = 0.85; s.cam = K.camAt(K.w('gym', 6, 7, 7), K.w('gym', 0, 2.4, 0), 44, 0); K.screenTag(c, 't1152', 0, 0.62, '11:52 PM', '', at('M189', 0.4), 'big'); } });
    shot(T('M190'), { update(c, u, t, s) { apart(c, t, P.talkL); K.ghostFade(zoe, 0.55); Z(c, zoe, { eyes: 'open', brows: 'worried', mouth: 'smile', tears: 0.5 }); s.cam = K.close(zoe, { d: 3.2, yaw: 55, fov: 40 }); } });
    shot(T('M191'), { update(c, u, t, s) { const k = sm(seg(u, 0.5, 0.75)); apart(c, t, P.stand, k > 0 ? over(P.wave, { elbow_R: [0, 0, -25 + Math.sin(t * 6) * 20] }) : P.stand); K.ghostFade(zoe, 0.5); Z(c, mcGlow, { eyes: 'open', brows: 'worried', mouth: 'smile' }); s.cam = K.ots(zoe, mcGlow, { fov: 36 }); if (k > 0.5) K.tag(c, 'wv', mcGlow, '👋', '', at('M191', 0.6), 'big', 0.3); } });
    shot(T('M192'), { update(c, u, t, s) { apart(c, t, P.laughBend); K.ghostFade(zoe, 0.45); Z(c, zoe, { eyes: 'happy', brows: 'raised', mouth: 'laugh', tears: 0.5 }); s.cam = K.close(zoe, { d: 2.6, yaw: 50, fov: 40 }); K.screenTag(c, 'sn2', -0.5, 0.6, '*SNORT*', 'the real one', at('M192', 0.15), 'ghost'); } });
    shot(T('M193'), { update(c, u, t, s) { apart(c, t); K.ghostFade(zoe, 0.45); Z(c, mcGlow, { eyes: 'open', brows: 'worried', mouth: 'smile' }); s.cam = K.close(mcGlow, { d: 2.4, yaw: -50, fov: 38 }); } });
    shot(T('M194'), { update(c, u, t, s) { apart(c, t, P.crossArms); K.ghostFade(zoe, 0.4); Z(c, zoe, { eyes: 'half', brows: 'raised', mouth: 'smirk', tears: 0.5 }); s.cam = K.close(zoe, { d: 2.4, yaw: 50, fov: 38 }); } });
    shot(T('M195'), { update(c, u, t, s) { apart(c, t); K.ghostFade(zoe, 0.4); Z(c, mcGlow, { eyes: 'open', brows: 'worried', mouth: 'smile', tears: 0.4 }); s.cam = K.close(mcGlow, { d: 2.4, yaw: -50, fov: 36, push: 0.3 }); } });
    shot(T('M196'), { update(c, u, t, s) { apart(c, t, over(P.wave, { elbow_R: [0, 0, -25 + Math.sin(t * 6) * 20] })); K.ghostFade(zoe, 0.38); Z(c, zoe, { eyes: 'happy', brows: 'raised', mouth: 'smile', tears: 0.5 }); s.cam = K.two(mcGlow, zoe, { side: 1, fov: 40, extra: 0.8 }); } });
    shot(T('M197'), { setup() { SG.dancers.glareAt(DC.clone().add(V(0, 2.5, -0.9)), T('M197') + 0.6, { speed: 0.01, expr: 'shocked' }); },
      update(c, u, t, s) { apart(c, t, P.stand); K.ghostFade(zoe, 0.32 + 0.2 * Math.max(0, Math.sin(t * 30))); const fl = Math.sin(t * 23) > 0.3 && u < 0.5; c.look.exposure = fl ? 0.55 : 0.88;
        s.cam = K.camAt(K.w('gym', 0, 9, 13), K.w('gym', 0, 2.2, 0), 50, 0, K.w('gym', 0, 8, 11.5), K.w('gym', 0, 2.2, 0), 48, 0); K.screenTag(c, 'almost', 0, 0.62, 'THEY ALMOST SAW', '', at('M197', 0.5), 'ghost'); } });
    shot(T('M198'), { update(c, u, t, s) { apart(c, t, P.wave); const k = sm(seg(u, 0.05, 0.6)); K.ghostFade(zoe, 0.32 * (1 - k)); zoe.root.visible = k < 0.98; Z(c, mcGlow, { eyes: 'open', brows: 'worried', mouth: 'smile', tears: true });
        s.cam = K.close(mcGlow, { d: 3.4, yaw: -30, fov: 40, push: 0.6 }); c.look.fade = seg(t, E('M198') + 0.6, E('M198') + 1.5); } });

    // ===================================================================== MONDAY: THE PENCIL
    const pencilOnDesk = () => { const p = SA.marks.t0L_bS.p.clone().add(V(0.0, 1.79, -0.95)); Pr.pencilBig.visible = true; Pr.pencilBig.position.copy(p); Pr.pencilBig.rotation.set(0, 0.5, -PI / 2); return p; };
    shot(T('M199'), { update(c, u, t, s) { K.stage('artroom', c); SA.setBoard('ack'); SA.crowd.setHidden(['t0L_bS']); c.look.fade = 1 - seg(t, s.t0, s.t0 + 0.6); const k = K.walk(mcGlow, ar(6, 0, 8), SA.marks.t0L_bS.p.clone().add(V(0.4, 0, 1.2)), s.t0, at('M199', 0.6), t);
        const pp = pencilOnDesk(); if (u > 0.65) K.look(mcGlow, pp); Z(c, mcGlow, u > 0.65 ? { eyes: 'wide', brows: 'raised', mouth: 'o' } : mcSad);
        s.cam = u < 0.6 ? K.camAt(ar(-2, 3.6, 6), K.head(mcGlow), 46, 0) : K.camAt(pp.clone().add(V(0.6, 1.2, 1.4)), pp, 40, 0); } });
    shot(T('M200'), { update(c, u, t, s) { K.stage('artroom', c); SA.setBoard('ack'); const pp = pencilOnDesk(); s.cam = K.camAt(pp.clone().add(V(0.5, 0.35, 0.65)), pp.clone().add(V(-0.1, 0, 0)), 34, 0, pp.clone().add(V(0.35, 0.3, 0.5)), pp.clone().add(V(-0.15, 0, 0)), 30, 0);
        K.worldTag(c, 'y', pp.clone().add(V(0.3, 0.35, 0)), 'YELLOW', '', word('M200', 'yellow')); K.worldTag(c, 'ch', pp.clone().add(V(-0.35, 0.3, 0)), 'CHEWED', '', word('M200', 'chewed'), 'warn'); K.worldTag(c, 'mo', pp.clone().add(V(0, 0.55, 0)), '8 MONTHS MISSING', '', word('M200', 'months'), 'ghost'); } });
    shot(T('M201'), { update(c, u, t, s) { K.stage('artroom', c); SA.setBoard('ack'); SA.crowd.setHidden(['t0L_bS']); const pp = pencilOnDesk(); K.sit(mcGlow, SA.marks.t0L_bS, PI, 0.95, { shoulder_R: [-60, 0, 8], elbow_R: [-60, 0, 0], head: [16, 0, 0] }, t); Z(c, mcGlow, { eyes: 'open', brows: 'worried', mouth: 'smile', tears: 0.4 });
        s.cam = K.close(mcGlow, { d: 2.4, yaw: 25, h: 0.4, fov: 40, tY: -0.3 }); } });
    shot(T('M202'), { update(c, u, t, s) { K.stage('artroom', c); SA.setBoard('ack'); const pp = pencilOnDesk(); Pr.pencilBig.rotation.set(0, 0, -PI / 2); s.cam = K.camAt(pp.clone().add(V(0.32, 0.05, 0.6)), pp.clone().add(V(0.32, 0, 0)), 26, 0, pp.clone().add(V(-0.32, 0.05, 0.6)), pp.clone().add(V(-0.32, 0, 0)), 26, 0); } });
    shot(T('M203'), { update(c, u, t, s) { K.stage('artroom', c); SA.setBoard('ack'); SA.crowd.setHidden(['t0L_bS']); K.sit(mcGlow, SA.marks.t0L_bS, PI, 0.95, { shoulder_R: [-50, 0, 8], elbow_R: [-80 + Math.sin(t * 5) * 6, 0, 0], head: [14, 0, 0] }, t); K.hold(Pr.pencil, mcGlow, 'R', [0, -0.12, 0.06], [1.2, 0, 0.3]); Z(c, mcGlow, { eyes: 'open', brows: 'raised', mouth: 'smile' });
        Pr.sketch.visible = true; Pr.sketch.position.copy(SA.marks.t0L_bS.p.clone().add(V(0, 1.82, -0.9))); s.cam = K.camAt(ar(1.5, 4.2, 4), K.head(mcGlow).add(V(0, -0.8, -0.4)), 44, 0, ar(0.8, 4.0, 3.2), K.head(mcGlow).add(V(0, -0.8, -0.4)), 42, 0); } });
    shot(T('M204'), { update(c, u, t, s) { K.stage('exterior', c); SX.setMode('night'); c.look.sat = 0.4; c.look.vig = 0.6; K.put(zoeAlive, porch, PI, P.doorbellReach, { t, y: 0.6 }); Z(c, zoeAlive, { eyes: 'open', brows: 'worried', mouth: 'smile', blush: 1 }); K.hold(Pr.envelope, zoeAlive, 'L', [0, -0.1, 0.1]);
        s.cam = K.camAt(ex(4.2, 3.4, 3.2), K.head(zoeAlive).add(V(0, -0.3, 0)), 36, 0, ex(3.8, 3.3, 2.6), K.head(zoeAlive).add(V(0, -0.3, 0)), 32, 0); K.screenTag(c, 'firstn', 0, 0.62, 'SHE NOTICED YOU FIRST', '', word('M204', 'first'), 'warn'); } });
    shot(T('M205'), { update(c, u, t, s) { K.stage('artroom', c); SA.setBoard('ack'); SA.crowd.setHidden(['t0L_bS', 't0L_aS']); K.sit(mcGlow, SA.marks.t0L_bS, PI, 0.95, { shoulder_R: [-50, 0, 8], elbow_R: [-80, 0, 0] }, t); K.put(zoe, ar(-6.8, 0, -0.6), PI - 0.4, P.stand, { t }); K.ghostFade(zoe, 0.25 * sm(seg(u, 0.4, 0.8)));
        Z(c, mcGlow, { eyes: 'open', brows: 'raised', mouth: 'smile' }); Z(c, zoe, smile); s.cam = K.camAt(ar(-5.0, 3.8, -6.0), ar(-5.2, 2.4, -1.4), 44, 0, ar(-4.8, 3.7, -5.6), ar(-5.2, 2.4, -1.4), 42, 0);
        K.screenTag(c, 'q1', -0.5, 0.62, 'WAVE? 👋', '', word('M205', 'wave'), 'warn'); K.screenTag(c, 'q2', 0.5, 0.62, 'OR KEEP HER? 👻', '', word('M205', 'keep'), 'ghost'); } });
    shot(T('M206'), { update(c, u, t, s) { K.stage('artroom', c); SA.setBoard('ack'); SA.crowd.setHidden(['t0L_bS']); K.sit(mcGlow, SA.marks.t0L_bS, PI, 0.95, over(P.wave, { elbow_R: [0, 0, -25 + Math.sin(t * 6) * 20] }), t); Z(c, mcGlow, happy);
        s.cam = K.camAt(ar(-1.5, 3.6, 3.5), K.head(mcGlow).add(V(0, -0.3, 0)), 46, 0); K.screenTag(c, 'cm', 0, 0.62, 'TELL US IN THE COMMENTS', 'and subscribe — Zoe would want you to', at('M206', 0.05), 'big');
        c.look.fade = seg(t, timing.duration - 1.6, timing.duration - 0.1); } });

    // defaults on every shot
    S.forEach(s => { const su = s.setup; s.setup = (c, sh) => { c.look.vig = 0.4; O.reset(); document.getElementById('card').style.opacity = 0; for (const k of ['zoe']) K.ghostFade(C[k], 1); SX.headlights.forEach(h => h.material.opacity = 0); su && su(c, sh); }; });
    S.sort((a, b) => a.t0 - b.t0);
    return S;
  });
}

function blendP(a, b, k) { const out = {}; const keys = new Set([...Object.keys(a), ...Object.keys(b)]); for (const j of keys) { const pa = a[j] || [0, 0, 0], pb = b[j] || [0, 0, 0]; out[j] = pa.map((v, i) => v + (pb[i] - v) * k); } return out; }
