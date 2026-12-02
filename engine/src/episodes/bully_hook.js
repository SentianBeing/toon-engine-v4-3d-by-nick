// "What If Your Bully Turned Into a Girl" - HOOK (≈69 s). Westbrook hallway, Friday.
// BANG -> the hallway freezes -> who she is (tags) -> flashback (Jake slamming YOU) -> 40 phones -> "HE'S GONNA SAY IT"
// -> something under your arm -> title -> rewind. Camera: medium / medium-wide, Dutch on tension beats, every shot moves.
import * as THREE from 'three';
import { Director, ease, seg, setExpr, clamp01 } from '../director.js';
import { blendPoses, applyPose } from '../rig.js';
import { Crowd3D } from '../env/crowd3d.js';
import { rand, resetSeed, toonMat, toonMesh } from '../toon.js';
import { KIDS } from '../env/westbrook.js';
import { buildWorld, makeKit, P, V, PI, sm } from './bully/kit.js';

// blocking (hallway-local; the hallway sits at x = 0)
const LOCK_X = -5.0;                         // locker face
const JP = V(-4.6, 0, 0), JROT = PI / 2;     // Jackie / the one pinned, back to the locker
const MP = V(-3.66, 0, -0.30), MROT = -PI / 2 + 0.32; // the one doing the slamming
const PAIR = V(-4.15, 2.9, 0);

export function makeDirector(studio, timing) {
  const W = buildWorld(studio, ['hall']);
  const { sets, C, O, D } = W;
  const hall = sets.hall;
  const yeller = studio.add('theo', { id: 'yeller' }); yeller.anim = null; yeller.root.visible = false; yeller.key = 'yel';
  // onlookers: an arc of students in front of the pair, all facing them; phones held up (shown from "Forty phones")
  resetSeed(91); const people = [], phones = [];
  const phoneMat = toonMat('#2a2e3a'), scrMat = new THREE.MeshBasicMaterial({ color: '#9fd0ff' });
  const add = (x, z) => {
    if (Math.hypot(x - PAIR.x, z - PAIR.z) < 2.6 || x < -4.4 || x > 4.6 || (x < 1.6 && z > 1.2 && z < 6.5)) return;   // keep the over-the-shoulder lane clear
    const facing = Math.atan2(PAIR.x - x, PAIR.z - z) + PI;   // Crowd3D facing = rotY + PI
    people.push({ x, z, variant: KIDS[Math.floor(rand() * KIDS.length)], facing, expr: rand() < 0.5 ? 'ooh' : 'neutral' });
    const ph = new THREE.Group(); ph.add(toonMesh(new THREE.BoxGeometry(0.16, 0.3, 0.03), phoneMat, { outlineScale: 0.4 }));
    const s = new THREE.Mesh(new THREE.PlaneGeometry(0.13, 0.25), scrMat); s.position.z = -0.02; s.rotation.y = PI; ph.add(s);
    const d = V(PAIR.x - x, 0, PAIR.z - z).normalize(); ph.position.set(x + d.x * 0.42 + (rand() - 0.5) * 0.2, 2.55 + rand() * 0.35, z + d.z * 0.42); ph.lookAt(PAIR.x, ph.position.y, PAIR.z);
    hall.root.add(ph); phones.push(ph);
  };
  for (let z = -15; z <= 15; z += 1.35) for (const x of [-0.9, 1.0, 2.9, 4.2]) if (rand() < 0.72) add(x + (rand() - 0.5) * 0.6, z + (rand() - 0.5) * 0.5);
  for (const z of [-7, -5.6, -8.6, -10]) add(-3.6 + (rand() - 0.5) * 0.5, z);
  const crowd = new Crowd3D(people, { posture: 'stand', seed: 92 }); hall.root.add(crowd.group);
  const fwd = new THREE.Vector3(), tmp = new THREE.Vector3();
  crowd.visibleIf = (p) => {   // floor-plane test: hide anyone right next to / in front of the lens (between camera and action)
    const cam = studio.camera; cam.getWorldDirection(fwd); const fl = Math.hypot(fwd.x, fwd.z) || 1, fx = fwd.x / fl, fz = fwd.z / fl;
    const dx = p.x - cam.position.x, dz = p.z - cam.position.z;
    if (Math.hypot(dx, dz) < 2.4) return false;
    if (yeller.root.visible && Math.hypot(p.x - yeller.root.position.x, p.z - yeller.root.position.z) < 1.3) return false;
    const along = dx * fx + dz * fz, lat = Math.abs(dx * fz - dz * fx);
    return !(along > 0 && along < 4.6 && lat < 1.0 + along * 0.28); };
  const showPhones = (on) => phones.forEach(p => p.visible = on && studio.camera.position.distanceTo(p.position) > 1.8);

  return new Director(studio, timing, (ctx) => {
    const K = makeKit(studio, W, ctx); K.camOX = 0;
    const { T, at, word, put, tag, cam } = K; const L = ctx.L;
    const { mc, jackie, jake } = C;
    ctx.env = { update(t) { const tt = ctx.freezeT ?? t; hall.update(tt); crowd.update(tt); D.draw(t); } };

    // ---- reusable blocking
    const hitT = L.H01.start + 0.04;
    const slamPose = (k) => blendPoses(P.slamWind, P.slam, sm(clamp01(k)));
    const scared = (t, amp = 1) => { const j = Math.sin(t * 38) * 1.4 * amp, j2 = Math.cos(t * 31) * 1.0 * amp; const p = { ...P.pinned }; p.head = [p.head[0] + j, p.head[1] + j2, p.head[2]]; p.chest = [j2 * 0.6, 0, 0]; return p; };
    const pair = (c, t, { k = 1, jex = 'scared', mex = 'tense', amp = 1, look = false } = {}) => {
      put(jackie, JP, JROT, look ? { ...P.pinnedLook, head: [P.pinnedLook.head[0] + Math.sin(t * 38) * amp, 0, 3] } : scared(t, amp), { idle: 0, y: -0.5 });
      put(mc, MP, MROT, slamPose(k), { idle: 0.4, t });
      setExpr(c, jackie, { scared: { eyes: 'wide', brows: 'worried', mouth: 'wavy', blush: 0.5 }, up: { eyes: 'wide', brows: 'worried', mouth: 'o', blush: 0.6, look: { x: 0, y: 0.5 } }, tingle: { eyes: 'wide', brows: 'raised', mouth: 'o', blush: 0.6, sweat: true } }[jex] || jex);
      setExpr(c, mc, { tense: { eyes: 'wide', brows: 'worried', mouth: 'grit', sweat: true }, firm: { eyes: 'half', brows: 'angry', mouth: 'flat' }, shock: { eyes: 'wide', brows: 'raised', mouth: 'o', sweat: true } }[mex] || mex);
    };
    const flashPair = (c, t, k = 1) => {      // 3 years ago: YOU pinned, Jake slamming
      put(mc, V(-4.55, 0, 0), JROT, scared(t, 0.8), { idle: 0, y: -0.5 }); put(jake, V(-3.56, 0, -0.30), MROT, slamPose(k), { idle: 0.4, t });
      setExpr(c, mc, { eyes: 'wide', brows: 'worried', mouth: 'wavy', sweat: true }); setExpr(c, jake, { eyes: 'half', brows: 'angry', mouth: 'smugGrin' });
    };
    const burstAt = (pos, t, t0, r = 0.12) => { const k = (t - t0) / 0.45; if (k > 0 && k < 1) { const p = D.proj(pos); D.add(D.burst(p.x, p.y, r, k, { seed: 7 })); } };

    const S = []; const shot = (t0, o) => S.push({ t0, ...o });

    // ===== H1  BANG. low, beside the locker: the hand slaps the metal next to her head (her face hidden by your arm)
    shot(0, { cam: cam([-0.4, 2.3, -3.6], [-4.4, 2.95, -0.2], 40, 9, [-0.8, 2.3, -3.3], [-4.4, 2.95, -0.2], 38, 10), ease: ease.out,
      shake: (u, t) => (t > hitT && t < hitT + 0.35 ? 0.05 * (1 - (t - hitT) / 0.35) : 0),
      update(c, u, t) { pair(c, t, { k: (t - (hitT - 0.28)) / 0.28 }); crowd.resetGlare();
        if (t > hitT) { const hp = K.hand(mc).add(V(-0.1, 0.05, 0)); burstAt(hp, t, hitT, 0.16); const p = D.proj(hp); D.add(D.bang(p.x + 140, p.y - 110, 0.1, (t - hitT) / 0.9)); } } });
    // ===== H2  "That's your hand. Slamming flat against a locker, right next to her head." behind your shoulder, push in
    shot(T('H02'), { cam: cam([0.2, 4.4, 4.6], [-4.3, 2.8, -0.2], 38, -7, [-0.4, 4.3, 4.0], [-4.3, 2.85, -0.2], 36, -8), ease: ease.lin,
      update(c, u, t) { pair(c, t); } });
    // ===== H3  "The whole hallway stops." wide, high: heads snap toward the pair, sound drops, slow crane down
    shot(T('H04'), { cam: cam([3.4, 7.6, 16.5], [-3.4, 2.4, 0], 42, 3, [2.8, 6.4, 13.5], [-3.6, 2.5, 0], 42, 2), ease: ease.inOutSine,
      setup(c) { crowd.glareAt(PAIR, T('H04') + 0.1, { speed: 0.02, jitter: 0.25, expr: 'ooh' }); },
      update(c, u, t) { pair(c, t); } });
    // ===== H4  "She's pinned against the metal. Five foot two. Messy blonde hair. A thrift-store sweater with a duck on it. And she's shaking."
    //            clean side profile two-shot along the lockers, push in; tags pop on the words
    shot(T('H05'), { cam: cam([-1.4, 3.1, 7.2], [-4.3, 2.5, 0], 36, -6, [-1.8, 3.1, 6.2], [-4.3, 2.55, 0], 35, -6), ease: ease.lin,
      update(c, u, t) { pair(c, t, { amp: t > word('H09', 'shaking') ? 1.8 : 1 });
        tag(c, 'h52', jackie, '5\'2"', '', word('H06', 'five'), 'blue', 0.55, -4);
        tag(c, 'hair', jackie, 'messy blonde hair', '', word('H07', 'messy'), 'yel', 1.05, 3);
        if (t > word('H08', 'thrift')) c.labels.push({ key: 'duck', at: () => K.head(jackie, -1.25).add(V(0.4, 0, 0.2)), text: 'thrift-store duck sweater 🦆', sub: '', t0: word('H08', 'duck'), cls: 'duck', rot: -3 });
        if (t > word('H09', 'shaking')) { const p = D.proj(K.head(jackie, 0.1)); D.add(D.mark(p.x + 70, p.y - 60, 0.07, '!!', (t - word('H09', 'shaking')) / 0.3)); } } });
    // ===== H5  "You've never done anything like this in your life." 3/4 medium on you (over her shoulder), slow orbit
    shot(T('H10'), { cam: cam([-4.9, 3.55, 2.9], [-4.0, 3.2, 0], 34, 6, [-4.9, 3.55, 2.5], [-4.0, 3.2, 0], 33, 7), ease: ease.lin,
      update(c, u, t) { pair(c, t, { mex: 'tense' }); const p = D.proj(K.head(mc, 0.05)); D.add(D.sweat(p.x - 55, p.y + 20, 0.035, clamp01((t - T('H10')) / 0.4))); } });
    // ===== H6  FLASHBACK "For three years, it's always been the other way around. Same hallway. Your back against the metal."
    shot(T('H11'), { cam: cam([-2.9, 3.0, 8.4], [-4.15, 2.65, 0], 36, 6, [-3.1, 3.0, 7.2], [-4.15, 2.7, 0], 35, 6), ease: ease.lin,
      setup(c) { crowd.resetGlare(); }, update(c, u, t) { K.flashback(c); flashPair(c, t, 1); if (t < T('H11') + 0.25) c.look.flash = 0.6 * (1 - (t - T('H11')) / 0.25);
        K.worldTag(c, 'yrs', V(-4.2, 4.6, 0), '3 YEARS AGO', '', T('H11') + 0.2, 'blue', -3); } });
    // ===== H7a "And Jake's hand slamming next to your head." low beside the locker: Jake's slam (same angle as H1)
    const jHit = word('H14', 'slamming') + 0.05;
    shot(T('H14'), { cam: cam([-0.4, 2.3, -3.6], [-4.3, 3.0, -0.2], 40, -9, [-0.8, 2.3, -3.3], [-4.3, 3.0, -0.2], 38, -10), ease: ease.out,
      shake: (u, t) => (t > jHit && t < jHit + 0.35 ? 0.05 * (1 - (t - jHit) / 0.35) : 0),
      update(c, u, t) { K.flashback(c); flashPair(c, t, (t - (jHit - 0.28)) / 0.28); if (t > jHit) burstAt(K.hand(jake).add(V(-0.1, 0.05, 0)), t, jHit, 0.16); } });
    // ===== H7b "Six foot two. Wrestling team. The biggest bully at Westbrook High." low angle on Jake looming, slow push; tags stack up
    shot(T('H15'), { cam: cam([-2.9, 1.6, 6.4], [-3.75, 3.35, 0], 40, 7, [-3.05, 1.65, 5.6], [-3.75, 3.4, 0], 38, 8), ease: ease.lin,
      update(c, u, t) { K.flashback(c); flashPair(c, t, 1);
        tag(c, 'j1', jake, 'JAKE', '6\'2"', word('H15', 'six'), 'red', 0.5, -3);
        K.worldTag(c, 'j2', V(-2.3, 4.5, 1.2), 'Wrestling team', '', word('H16', 'wrestling'), 'yel', 4);
        K.worldTag(c, 'j3', V(-2.5, 2.4, 1.6), 'Biggest bully at Westbrook', '', word('H17', 'biggest'), '', -3); } });
    // ===== H8  "Now Jake is the one against the locker." match cut: same side profile as H6, colour snaps back, Jackie in your old spot
    shot(T('H18'), { cam: cam([-2.9, 3.0, 8.4], [-4.2, 2.6, 0], 36, 6, [-3.05, 3.0, 7.5], [-4.2, 2.6, 0], 35, 6), ease: ease.lin,
      setup() { crowd.glareAt(PAIR, -10, { speed: 0, jitter: 0, expr: 'ooh' }); },
      update(c, u, t) { pair(c, t); if (t < T('H18') + 0.25) c.look.flash = 0.5 * (1 - (t - T('H18')) / 0.25); tag(c, 'jk', jackie, 'JAKE', '(yes, really)', T('H18') + 0.6, 'red', 0.55, -4); } });
    // ===== H9  "Because six days ago, Jake woke up as a girl." over your shoulder onto her face looking up; stamp
    shot(T('H19'), { cam: cam([-2.3, 3.9, 3.0], [-4.6, 2.55, 0.1], 34, -5, [-2.6, 3.85, 2.6], [-4.6, 2.55, 0.1], 33, -6), ease: ease.lin,
      update(c, u, t) { pair(c, t, { jex: 'up', look: true, amp: 0.6 }); const k = clamp01((t - word('H19', 'woke')) / 0.25); K.stamp('6 DAYS AGO<small>Jake woke up as a girl</small>', k); } });
    // ===== H10 "Forty phones are pointed at you." orbit across the crowd: phones up, REC frames
    shot(T('H20'), { cam: cam([4.3, 5.4, 8.5], [-4.2, 2.6, 0], 46, -4, [4.6, 5.6, -6.5], [-4.2, 2.6, 0], 46, 5), ease: ease.inOutSine,
      setup(c) { showPhones(true); crowd.glareAt(PAIR, -10, { speed: 0, jitter: 0, expr: 'ooh' }); },
      update(c, u, t) { pair(c, t); let nr = 0; phones.forEach((p, i) => { if (nr >= 2) return; const q = D.proj(p.position.clone()); if (q.ok && q.x > studio.w * 0.1 && q.x < studio.w * 0.9 && q.y > studio.h * 0.12 && q.y < studio.h * 0.75 && Math.abs(q.x - studio.w / 2) > studio.w * 0.16) { nr++; D.add(D.rec(q.x, q.y, 0.05, 0.08, t + i)); } });
        K.worldTag(c, 'p40', V(0.5, 5.0, 0), '📱 x 40', 'all recording', word('H20', 'forty'), 'yel', -4); } });
    // ===== H11 "Somebody in the back yells, OH MY GOD. HE'S GONNA SAY IT!" the yeller, medium, strong Dutch
    const YP = V(1.6, 0, 6.4), yRot = Math.atan2(PAIR.x - YP.x, PAIR.z - YP.z);
    shot(T('H21'), { cam: cam([-1.4, 3.5, 3.0], [1.6, 3.1, 6.4], 36, 12, [-1.2, 3.45, 3.3], [1.6, 3.15, 6.4], 34, 13), ease: ease.out, shake: () => 0.006,
      update(c, u, t) { pair(c, t); put(yeller, YP, yRot, P.yell, { idle: 0 }); setExpr(c, yeller, { eyes: 'wide', brows: 'raised', mouth: 'Obig' });
        const p = D.proj(K.head(yeller, 0.3)); D.add(D.mark(p.x - 110, p.y - 40, 0.09, '!!', (t - T('H21')) / 0.2, '#ff5a4a')); } });
    // ===== H12 "You're not going to say anything." medium on you, jaw tight, slow push
    shot(T('H23'), { cam: cam([-4.9, 2.45, 2.7], [-4.0, 3.25, 0], 36, -8, [-4.9, 2.5, 2.3], [-4.0, 3.25, 0], 34, -9), ease: ease.lin,
      update(c, u, t) { pair(c, t, { mex: 'firm' }); } });
    // ===== H13 "Because under your arm, where nobody else can see, something is happening to her." high, looking down into the gap: sparkles
    shot(T('H24'), { cam: cam([-2.2, 6.2, 2.6], [-4.45, 2.8, 0.05], 38, 3, [-2.5, 5.9, 2.2], [-4.45, 2.8, 0.05], 36, 4), ease: ease.lin,
      update(c, u, t) { pair(c, t, { jex: 'tingle', look: true, amp: 1.2 }); const ks = clamp01((t - word('H24', 'something')) / 0.5);
        if (ks > 0) { const p = D.proj(K.head(jackie, -0.2)); D.add((g, w, h) => { g.globalAlpha = ks; D.sparkles(p.x, p.y, 0.09, t, { n: 9 })(g, w, h); }); } } });
    // ===== H14 "And if you move, everyone will see it." wide over the frozen crowd, slow push toward the pair, Dutch
    shot(T('H25'), { cam: cam([4.2, 5.6, 11.5], [-4.1, 2.6, 0], 44, -10, [3.0, 5.1, 8.2], [-4.1, 2.65, 0], 42, -11), ease: ease.inOutSine,
      update(c, u, t) { pair(c, t, { mex: 'firm' }); } });
    // ===== H15 title "So, what if your bully turned into a girl?" straight onto a bank of blue lockers, marker title
    shot(T('H26') - 0.15, { cam: cam([0.6, 2.45, -26], [-5.0, 2.4, -26], 44, -2, [0.0, 2.45, -26], [-5.0, 2.4, -26], 42, -3), ease: ease.out,
      setup() { showPhones(false); },
      update(c, u, t) { c.subText = ' '; const k = sm(seg(u, 0.02, 0.18)); O.title.innerHTML = '<div class="l1">WHAT IF YOUR</div><div class="l2">BULLY</div><div class="l3">TURNED INTO A GIRL?</div>';
        O.title.style.opacity = k; O.title.style.transform = `scale(${0.85 + 0.15 * ease.out(k)}) rotate(${(1 - k) * -4}deg)`; } });
    // ===== H16 "Let's go back to that morning." rewind: fast reverse dolly down the hallway, VHS lines, fade
    shot(T('H27') - 0.1, { cam: cam([0, 5.4, 8], [-1, 3.0, -10], 50, 0, [0, 5.8, 28], [-1, 3.0, 0], 54, 4), ease: ease.inOut,
      update(c, u, t) { pair(c, t); c.look.rewind = 0.4 + 0.6 * Math.min(1, u * 2); c.look.sat = 0.6; D.add(D.vhs(t, Math.min(1, u * 3))); c.look.fade = seg(t, timing.duration - 0.9, timing.duration - 0.05); } });

    // defaults on every shot: hallway on, overlays off, doodles cleared each frame, phones per shot
    S.forEach(s => {
      const su = s.setup, up = s.update;
      s.setup = (c, sh) => { c.freezeT = null; K.stage('hall'); K.flashback(c, false); O.hideAll(); yeller.root.visible = false; if (sh.t0 < T('H20')) showPhones(false); su && su(c, sh); K.resolveCam(sh); };
      s.update = (c, u, t, sh) => { D.clear(); jake.root.visible = false; if (!(sh.t0 >= T('H20') && sh.t0 < T('H26') - 0.2)) showPhones(false); else showPhones(true); K.now = t; up && up(c, u, t, sh);
        for (const ch of Object.values(C)) { if (!ch.root.visible || !ch.face) continue; const ph = ch._ph ?? 1.3, per = 2.6 + (ph % 2.0), x = (t + ph * 3.1) % per, e = ch.face.state.eyes;
          const want = x < 0.13 && e !== 'closed' && e !== 'happy' && e !== 'laugh'; if (ch.face.blinkOverride !== want) { ch.face.blinkOverride = want; ch.face.redraw(); } } };
    });
    return S;
  });
}
