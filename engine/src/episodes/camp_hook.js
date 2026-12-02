// "What If Your Crush Became a Ghost But Only You Could See Her?" - HOOK (Camp Pinehollow)
// Cold open: best-trip montage (day camp -> bonfire: trophy, $800, crown) -> record scratch -> your cabin at night:
// ghost Zoe (cheer uniform) on her knees begging, you (orange hoodie) standing over her with a cross -> title -> rewind.
// Camera language from the reference: medium / medium-wide, low + high angles, slight Dutch, always drifting; one
// close-ish single for the punchline only.
import * as THREE from 'three';
import { buildCampExterior, buildCabinInterior, trophyProp, crownProp, cashProp, crossProp, duffelProp } from '../env/camp.js';
import { Crowd3D } from '../env/crowd3d.js';
import { makeGhost, setGhostOpacity } from '../fx/ghost.js';
import { Director, ease, seg, setExpr, walkCycle, over, clamp01 } from '../director.js';
import { POSES, applyPose } from '../rig.js';
import { rand, resetSeed } from '../toon.js';

const PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z);
const sm = x => x * x * (3 - 2 * x);
const OX = 0, CX = 300;                         // exterior at x=0, cabin interior at x=300

// ---------------------------------------------------------------- poses
const P = {
  ...POSES,
  stand: { head: [3, 0, 2], neck: [2, 0, 0] },
  kneel: { hip_L: [-78, 0, 6], hip_R: [-78, 0, -6], knee_L: [150, 0, 0], knee_R: [150, 0, 0], ankle_L: [40, 0, 0], ankle_R: [40, 0, 0], spine: [-4, 0, 0], chest: [4, 0, 0], neck: [-6, 0, 0], head: [-16, 0, 6],
    shoulder_L: [-52, -40, 22], elbow_L: [-118, 0, 0], shoulder_R: [-52, 40, -22], elbow_R: [-118, 0, 0] },
  crossUp: { shoulder_R: [-82, 0, -50], elbow_R: [-48, 0, 0], wrist_R: [10, 0, 0], shoulder_L: [6, 0, 8], elbow_L: [-20, 0, 0], chest: [-6, 0, 0], neck: [4, 0, 0], head: [12, 0, 0] },
  crossDown: { shoulder_R: [-20, 0, -10], elbow_R: [-35, 0, 0], shoulder_L: [6, 0, 8], elbow_L: [-20, 0, 0], head: [10, 0, 0] },
  lean: { spine: [20, 0, 0], chest: [16, 0, 0], neck: [0, 0, 0], head: [-6, 0, -6], shoulder_R: [-30, 0, -12], elbow_R: [-40, 0, 0], shoulder_L: [-10, 0, 10], elbow_L: [-60, 0, 0] },
  trophyUp: { shoulder_R: [-168, 0, -12], elbow_R: [-8, 0, 0], shoulder_L: [-30, 0, 30], elbow_L: [-100, 0, 0], head: [-10, 0, 0], chest: [-6, 0, 0] },
  cashFan: { shoulder_R: [-58, 0, -38], elbow_R: [-35, 0, 0], shoulder_L: [0, 0, 22], elbow_L: [-20, 0, -70], head: [2, 0, -6] },
  duffel: { shoulder_R: [4, 0, -6], elbow_R: [-6, 0, 0] },
};

export function buildEpisode(studio) {
  const ext = buildCampExterior(OX), cab = buildCabinInterior(CX);
  studio.scene.add(ext.root, cab.root); if (studio.bg) studio.bg.visible = false;
  const mc = studio.add('nerd', { id: 'mc' });
  const zoe = studio.add('cheerleader', { id: 'zoe', pompoms: false, headband: false });
  makeGhost(zoe, { opacity: 0.8, tint: '#d4e4ff', aura: 0 });
  for (const ch of [mc, zoe]) { ch.anim = null; ch.root.children.forEach(o => { if (o.material === studio.shadowMat) o.visible = false; }); }
  const Pr = { cross: crossProp(), trophy: trophyProp(), crown: crownProp(), cash: cashProp(5), duffel: duffelProp('#2f4f8f') };
  for (const k in Pr) studio.scene.add(Pr[k]);
  // money rain (bills fluttering down around the stage)
  const bills = []; resetSeed(21);
  for (let i = 0; i < 46; i++) { const b = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.22), new THREE.MeshBasicMaterial({ map: Pr.cash.userData.tex, side: THREE.DoubleSide })); b.userData = { x: (rand() - 0.5) * 7, z: (rand() - 0.5) * 4, o: rand(), s: 0.6 + rand() * 0.6, r: rand() * 6 }; ext.root.add(b); bills.push(b); }

  // ---- senior class around the bonfire (3D crowd), facing the stage
  const pick = a => a[Math.floor(rand() * a.length)], kids = ['kidTeeM', 'kidHoodM', 'kidTeeF', 'kidSkirtF', 'kidJacketF', 'kidTeeM', 'kidTeeF'];
  const BF = ext.bonfire, STAGE = V(0, 0, -11.0);
  resetSeed(12); const bfPeople = [];
  for (let ring = 0; ring < 4; ring++) {
    const r = 4.9 + ring * 1.3, n = 13 + ring * 4;
    for (let i = 0; i < n; i++) {
      const a = PI * 0.08 + (i / (n - 1)) * PI * 0.84 + (ring % 2) * 0.04;
      const x = BF.x + Math.cos(a) * r * 1.2 + (rand() - 0.5) * 0.35, z = BF.z + Math.sin(a) * r + (rand() - 0.5) * 0.35;
      bfPeople.push({ x, z, variant: pick(kids), facing: Math.atan2(STAGE.x - x, STAGE.z - z) - PI, expr: rand() < 0.6 ? 'laugh' : 'ooh', hop: 0.05 + rand() * 0.09 });
    }
  }
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const x = s * (3.8 + i * 0.75 + rand() * 0.3), z = -9.2 + (i % 2) * 0.9; bfPeople.push({ x, z, variant: pick(kids), facing: Math.atan2(STAGE.x - x, STAGE.z - z) - PI, expr: 'laugh', hop: 0.06 + rand() * 0.06 }); }
  const crowdBF = new Crowd3D(bfPeople, { posture: 'stand', seed: 4 }); ext.root.add(crowdBF.group);
  // ---- campers around in the day
  resetSeed(13); const dayPeople = [];
  for (const [x, z, f] of [[-6, 4, 0.6], [-5, 5.2, 2.6], [7, 3, -1.2], [8.2, 3.8, 1.9], [-12, 1.5, 0.3], [13, 6, -2], [4.5, -7.5, 3.1], [-3.5, -9.5, 0.2], [-2.6, -8.6, 2.8], [10, -11.5, 1.0], [-17, 6.5, 1.4], [16, 1, -0.4]])
    dayPeople.push({ x, z, variant: pick(kids), facing: f, expr: 'smile' });
  const crowdDay = new Crowd3D(dayPeople, { posture: 'stand', seed: 6 }); ext.root.add(crowdDay.group);

  // title overlay
  let ttl = document.getElementById('ttl');
  if (!ttl) { ttl = document.createElement('div'); ttl.id = 'ttl'; document.body.appendChild(ttl); }
  ttl.innerHTML = '<div class="a">WHAT IF YOUR CRUSH</div><div class="b">BECAME A GHOST</div><div class="c">but only you could see her?</div>';
  const css = document.createElement('style'); css.textContent = `
    #ttl { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; justify-content:center; pointer-events:none; opacity:0;
      font-family:'Nunito','Arial Black',sans-serif; font-weight:900; color:#fff; text-align:center; line-height:1.0; letter-spacing:.02em;
      text-shadow: 0 .9vh 0 #141a3a, 0 0 4vh rgba(120,180,255,.55); -webkit-text-stroke: .35vh #141a3a; }
    #ttl .a { font-size: 8.5vh; } #ttl .b { font-size: 14vh; color:#bfe0ff; } #ttl .c { font-size: 6vh; margin-top: 1.5vh; color:#ffd98a; }`;
  document.head.appendChild(css);
  return { ext, cab, mc, zoe, Pr, bills, crowdBF, crowdDay, BF, STAGE };
}

export function makeDirector(studio, timing) {
  const X = buildEpisode(studio);
  const { ext, cab, mc, zoe, Pr, bills, crowdBF, crowdDay } = X;

  return new Director(studio, timing, (ctx) => {
    const { L } = ctx;
    ctx.speakers = who => who === 'zoe' ? zoe : who === 'mc' ? mc : null; ctx.talkers = [zoe, mc];
    ctx.env = { update(t) { const tt = ctx.freezeT ?? t; ext.update(tt); cab.update(tt); crowdBF.update(tt); crowdDay.update(tt); } };
    const T = id => L[id].start - 0.06, at = (id, f) => L[id].start + (L[id].end - L[id].start) * f;
    const word = (id, w) => { const x = L[id].words.find(o => o.w.toLowerCase().replace(/[^a-z$0-9]/g, '').startsWith(w)); return x ? x.s : L[id].start; };

    // ---------- helpers
    const put = (ch, p, rot, pose, { y = 0, t = 0, idle = 1 } = {}) => {
      ch.root.visible = true; ch.root.position.set(p.x, 0, p.z); ch.root.rotation.set(0, rot, 0); ch.rootY = y + (p.y || 0);
      const sway = idle ? { chest: [Math.sin(t * 1.6) * 1.2 * idle, 0, 0], head: [Math.sin(t * 0.9) * 1.5 * idle, Math.sin(t * 0.5 + 1) * 3 * idle, 0] } : {};
      const out = { ...pose }; for (const k in sway) out[k] = (pose[k] || [0, 0, 0]).map((v, i) => v + sway[k][i]);
      ch.basePose = out; applyPose(ch.J, out); ch.J.root.position.y = ch.rootY; return ch;
    };
    const hold = (prop, ch, s = 'R', off = [0, 0, 0], rotW = null) => { ch.root.updateMatrixWorld(true); prop.visible = true; ch.J['wrist_' + s].getWorldPosition(prop.position); prop.position.add(V(...off)); if (rotW) prop.rotation.set(rotW[0], rotW[1], rotW[2], 'YXZ'); };
    const head = (ch, up = 0) => { const v = new THREE.Vector3(); ch.root.updateMatrixWorld(true); ch.J.head.getWorldPosition(v); v.y += ch.p.headR * 0.92 + up; return v; };
    const cam = (p, tg, fov = 40, roll = 0, p2 = null, tg2 = null, fov2 = null, roll2 = null) => [{ u: 0, pos: p, target: tg, fov, roll }, { u: 1, pos: p2 || p, target: tg2 || tg, fov: fov2 ?? fov, roll: roll2 ?? roll }];
    const C = (x, y, z) => [CX + x, y, z];                // cabin-local -> world
    const tag = (c, key, ch, text, sub, t0, cls = '', up = 0.75, rot = 0) => c.labels.push({ key, at: () => head(ch, ch.p.headR + up), text, sub, t0, cls, rot });
    const worldTag = (c, key, pos, text, sub, t0, cls = '', rot = 0) => c.labels.push({ key, at: () => pos, text, sub, t0, cls, rot });
    const stage = (name) => {
      const inExt = name !== 'cabin'; ext.root.visible = inExt; cab.root.visible = !inExt;
      if (inExt) ext.setMode(name); crowdBF.group.visible = name === 'night'; crowdDay.group.visible = name === 'day';
      studio.scene.background = inExt ? ext.bg : cab.bg;
      mc.root.visible = false; zoe.root.visible = false; for (const k in Pr) Pr[k].visible = false; bills.forEach(b => b.visible = false);
    };

    // ---------- cabin blocking
    const MCP = V(CX + 1.7, 0, -1.9), MCP2 = V(CX + 1.7, 0, -1.25), ZP = V(CX + 1.5, 0, 0.8);
    const crossRot = (ch, tilt = 0.06, roll = -0.08) => [tilt, ch.root.rotation.y + 0.25, roll];
    const MROT = 0.3, ZROT = PI - 0.15;
    const mcStand = (c, t, pose = P.crossUp, p = MCP) => { put(mc, p, MROT, pose, { t }); if (pose === P.crossUp || pose.shoulder_R?.[0] < -80) hold(Pr.cross, mc, 'R', [0, -0.04, 0.02], crossRot(mc)); else hold(Pr.cross, mc, 'R', [0, -0.08, 0.04], [0.15, 0.3, -0.5]); };
    const zoeKneel = (c, t, extra = {}, sob = 1) => {
      const bob = Math.sin(t * 2.1) * 0.035, s = Math.sin(t * 9) * 1.6 * sob;
      const ps = over(P.kneel, extra); ps.head = [(ps.head[0]) + s, ps.head[1], ps.head[2]]; ps.chest = [(ps.chest?.[0] || 0) + s * 0.4, 0, 0];
      put(zoe, ZP, ZROT, ps, { y: -1.3 + bob, idle: 0 }); cab.placeGhostFx(ZP, t);
    };
    const shadowOff = () => cab.placeShadow(MCP, 0, 0.1, 0);
    const beg = { eyes: 'wide', brows: 'worried', mouth: 'Obig', tears: true, blush: 0.6, look: { x: 0, y: 0.6 } };

    const S = [];
    const shot = (t0, o) => S.push({ t0, ...o });

    // ===================== H01  day camp establishing: crane down over the lake + cabins, then you walking in
    shot(0, { cam: cam([-8, 27, 60], [0, 0, -14], 40, -2, [-3, 12, 38], [0, 1.2, -2], 38, -1), ease: ease.out,
      setup() { stage('day'); },
      update(c, u, t) { const z = 4 + t * 2.2; put(mc, V(0.3, 0, z), 0, over(walkCycle(t, 7), P.duffel), { idle: 0 }); mc.rootY = Math.abs(Math.cos(t * 7)) * 0.035; mc.J.root.position.y = mc.rootY; hold(Pr.duffel, mc, 'R', [0.05, -0.3, 0.05], [0, 0, 0]); setExpr(c, mc, 'excited'); } });
    shot(at('H01', 0.5), { cam: cam([1.6, 2.7, 15.6], [0.2, 2.3, 9.5], 42, 2, [1.4, 2.6, 17.6], [0.2, 2.3, 11.5], 42, 3), ease: ease.lin,
      setup() { stage('day'); },
      update(c, u, t, s) { const z = 9.2 + (t - s.t0) * 1.6; put(mc, V(0.3, 0, z), 0, over(walkCycle(t, 7), P.duffel), { idle: 0 }); mc.rootY = Math.abs(Math.cos(t * 7)) * 0.035; mc.J.root.position.y = mc.rootY; hold(Pr.duffel, mc, 'R', [0.05, -0.3, 0.05], [0, 0, 0]); setExpr(c, mc, { eyes: 'happy', brows: 'raised', mouth: 'D' }); } });

    // ===================== H02  "undefeated": low angle, trophy up on the stage, sparks
    const onStage = (c, t, pose, e) => { put(mc, V(0, 0.9, -11.0), 0, pose, { t }); setExpr(c, mc, e); };
    const rain = (t, k = 1) => bills.forEach(b => { const u = (t * 0.32 * b.userData.s + b.userData.o) % 1; b.visible = k > 0; b.position.set(b.userData.x + Math.sin(t * 2 + b.userData.r) * 0.3, 7 - u * 7, -11 + b.userData.z); b.rotation.set(t * 3 + b.userData.r, t * 2 + b.userData.r, Math.sin(t * 4 + b.userData.r)); });
    shot(T('H02'), { cam: cam([3.6, 1.8, -3.9], [0, 3.2, -11], 40, 6, [3.3, 1.7, -4.5], [0, 3.3, -11], 38, 7), ease: ease.out,
      setup() { stage('night'); },
      update(c, u, t) { const k = sm(seg(u, 0, 0.3)); onStage(c, t, { ...P.trophyUp, shoulder_R: [-168 * k - 20 * (1 - k), 0, -12], elbow_R: [-8 * k - 70 * (1 - k), 0, 0] }, { eyes: 'squint', brows: 'raised', mouth: 'grin' });
        hold(Pr.trophy, mc, 'R', [0, 0.08, 0], [0, 0.3, 0]); worldTag(c, 'und', V(2.0, 5.3, -11), 'UNDEFEATED', '3 - 0', word('H02', 'undefeated'), 'warn', -4); } });
    // ===================== H03  "$800 richer": cash fan + money rain
    shot(T('H03'), { cam: cam([-2.8, 3.2, -6.6], [0, 3.1, -11], 38, -4, [-2.5, 3.2, -7.2], [0, 3.1, -11], 36, -5), ease: ease.out,
      setup() { stage('night'); },
      update(c, u, t) { onStage(c, t, P.cashFan, { eyes: 'half', brows: 'cocky', mouth: 'smugGrin' }); hold(Pr.cash, mc, 'R', [0, 0.02, 0.06], [0, 0.4, 0]); rain(t); worldTag(c, 'cash', V(-1.7, 4.7, -11), '$800', 'senior fund', word('H03', 'eight'), 'warn', 5); } });
    // ===================== H04  "crowning the Camp Queen in front of the whole senior class": big crane wide
    shot(T('H04'), { cam: cam([6.5, 6.8, 5.0], [0, 2.6, -10], 40, -3, [4, 13, 15], [0, 1.0, -8], 42, -1), ease: ease.inOutSine,
      setup() { stage('night'); },
      update(c, u, t) { const k = sm(seg(u, 0.05, 0.35)); onStage(c, t, { ...P.trophyUp, shoulder_R: [-168 * k - 20 * (1 - k), 0, -12], elbow_R: [-8 * k - 60 * (1 - k), 0, 0] }, { eyes: 'happy', brows: 'raised', mouth: 'grin' }); hold(Pr.crown, mc, 'R', [0, 0.14, 0], [0.2, 0, 0]); rain(t, 1);
        worldTag(c, 'queen', V(0, 6.0, -11), 'CAMP QUEEN 👑', '', word('H04', 'camp'), '', 0); } });
    // ===================== H05  "There's just one problem." record scratch -> freeze frame, colour drains
    shot(T('H05') - 0.1, { cam: cam([0.8, 3.0, -6.2], [0, 3.3, -11], 36, 0, [0.7, 3.1, -7.2], [0, 3.4, -11], 32, 0), ease: ease.out,
      setup(c, s) { stage('night'); c.freezeT = s.t0; },
      update(c, u, t, s) { const tf = s.t0; onStage(c, tf, { ...P.trophyUp }, { eyes: 'happy', brows: 'raised', mouth: 'grin' }); hold(Pr.crown, mc, 'R', [0, 0.14, 0], [0.2, 0, 0]); rain(tf, 1);
        c.look.sat = 1 - 0.85 * sm(seg(u, 0, 0.25)); c.look.vig = 0.55; } });

    // ===================== H06  "Your crush is on the floor of your cabin." high wide, slow push
    const cabinOn = (c) => { stage('cabin'); c.look.vig = 0.5; };
    shot(T('H06'), { cam: cam(C(-3.6, 5.6, 4.7), C(1.3, 1.1, -0.5), 46, -2, C(-3.1, 5.2, 4.1), C(1.3, 1.1, -0.5), 44, -2), ease: ease.lin,
      setup(c) { cabinOn(c); },
      update(c, u, t) { zoeKneel(c, t); mcStand(c, t); setExpr(c, zoe, beg); setExpr(c, mc, { eyes: 'half', brows: 'neutral', mouth: 'flat' }); shadowOff(); } });
    // ===================== H07  "On her knees." low side profile, full body
    shot(T('H07'), { cam: cam(C(4.8, 1.0, -0.9), C(1.4, 1.2, 0.7), 44, 1, C(4.5, 0.95, -0.7), C(1.4, 1.2, 0.7), 44, 2), ease: ease.lin,
      setup(c) { cabinOn(c); },
      update(c, u, t) { zoeKneel(c, t); mcStand(c, t); setExpr(c, zoe, beg); shadowOff(); } });
    // ===================== H08  "Begging." medium on her from above (your side), push in
    shot(T('H08'), { cam: cam(C(-0.1, 1.7, -1.9), C(1.5, 1.45, 0.8), 50, 3, C(0.05, 1.68, -1.65), C(1.5, 1.5, 0.8), 48, 3), ease: ease.out,
      setup(c) { cabinOn(c); },
      update(c, u, t) { zoeKneel(c, t, {}, 1.4); mcStand(c, t); setExpr(c, zoe, { ...beg, eyes: 'squint' }); shadowOff(); } });
    // ===================== H09  "...standing over her, holding a cross." low angle behind her, up at you + the moon window
    shot(T('H09'), { cam: cam(C(3.7, 1.25, 3.3), C(1.6, 2.9, -1.9), 44, -5, C(3.55, 1.2, 2.95), C(1.6, 2.95, -1.9), 42, -7), ease: ease.inOutSine,
      setup(c) { cabinOn(c); },
      update(c, u, t) { zoeKneel(c, t); const k = sm(seg(u, 0.25, 0.6)); const ps = { ...P.crossUp, shoulder_R: [-20 + (-76) * k, 0, -10 - 8 * k], elbow_R: [-35 - 3 * k, 0, 0] };
        mcStand(c, t, ps); hold(Pr.cross, mc, 'R', [0, -0.04, 0.02], k > 0.5 ? crossRot(mc) : [0.15 + (0.06 - 0.15) * k * 2, 0.3, -0.5 * (1 - k * 2)]);
        setExpr(c, mc, { eyes: 'half', brows: 'neutral', mouth: 'flat', look: { x: 0, y: -0.6 } }); setExpr(c, zoe, beg); shadowOff(); } });
    // ===================== H10  "Please... I'll do anything." 3/4 two-shot (the thumbnail composition)
    shot(T('H10'), { cam: cam(C(3.3, 3.7, -4.2), C(1.3, 1.5, 0.9), 42, 2, C(3.1, 3.6, -3.9), C(1.3, 1.55, 0.9), 41, 2), ease: ease.lin,
      setup(c) { cabinOn(c); },
      update(c, u, t) { zoeKneel(c, t, { head: [-18, -8, 8] }, 1.2); mcStand(c, t); setExpr(c, zoe, beg); setExpr(c, mc, { eyes: 'half', brows: 'neutral', mouth: 'flat', look: { x: 0, y: -0.6 } }); shadowOff(); } });
    // ===================== H11  "You raise an eyebrow." her POV, low, up at you: the brow goes up
    shot(T('H11'), { cam: cam(C(1.45, 1.95, 0.55), C(1.7, 2.8, -1.9), 40, 2, C(1.48, 2.0, 0.2), C(1.7, 2.85, -1.9), 38, 3), ease: ease.out,
      setup(c) { cabinOn(c); },
      update(c, u, t) { zoeKneel(c, t); zoe.root.visible = false; mcStand(c, t, over(P.crossUp, { head: [14, 0, u > 0.45 ? -7 : 0] }));
        setExpr(c, mc, u < 0.45 ? { eyes: 'half', brows: 'neutral', mouth: 'flat', look: { x: 0, y: -0.6 } } : { eyes: 'half', brows: 'cocky', mouth: 'smugSmile', look: { x: 0, y: -0.6 } }); shadowOff(); } });
    // ===================== H12  "...Anything, huh?" over her shoulder, 3/4 on you
    shot(T('H12') - 0.25, { cam: cam(C(3.0, 2.15, 2.1), C(1.7, 2.8, -1.9), 38, -2, C(2.85, 2.15, 1.85), C(1.7, 2.82, -1.9), 37, -2), ease: ease.lin,
      setup(c) { cabinOn(c); },
      update(c, u, t) { zoeKneel(c, t, {}, 0.5); mcStand(c, t, over(P.crossUp, { head: [14, 0, -7] })); setExpr(c, mc, { eyes: 'smug', brows: 'cocky', mouth: 'smugOpen', look: { x: 0, y: -0.6 } }); setExpr(c, zoe, { eyes: 'wide', brows: 'worried', mouth: 'o', blush: 0.6, look: { x: 0, y: 0.6 } }); shadowOff(); } });
    // ===================== H13  "She blinks. Her cheeks go pink." medium on her, blink, blush ramps
    shot(T('H13'), { cam: cam(C(3.1, 3.0, -1.5), C(1.5, 1.6, 0.8), 42, -3, C(2.95, 2.95, -1.25), C(1.5, 1.65, 0.8), 41, -3), ease: ease.out,
      setup(c) { cabinOn(c); },
      update(c, u, t) { zoeKneel(c, t, { shoulder_L: [-40, -30, 18], shoulder_R: [-40, 30, -18], elbow_L: [-110, 0, 0], elbow_R: [-110, 0, 0], head: [-14, 0, 0] }, 0); mcStand(c, t);
        const tb = word('H13', 'blinks'), blink = t > tb && t < tb + 0.16, pk = Math.round(sm(clamp01((t - word('H13', 'cheeks')) / 0.8)) * 10) / 10;
        setExpr(c, zoe, { eyes: blink ? 'closed' : 'wide', brows: pk > 0.3 ? 'worried' : 'raised', mouth: pk > 0.3 ? 'tiny' : 'o', blush: 0.4 + 0.6 * pk, look: { x: 0, y: 0.6 } }); shadowOff(); } });
    // ===================== H14  "Which is impressive, because she's see-through." profile two-shot, trucking so the bunk slides behind her
    shot(T('H14'), { cam: cam(C(6.0, 2.2, 0.2), C(1.5, 1.9, -0.2), 44, 0, C(6.0, 2.2, -1.4), C(1.5, 1.9, -0.7), 44, 0), ease: ease.lin,
      setup(c) { cabinOn(c); },
      update(c, u, t) { zoeKneel(c, t, { shoulder_L: [-40, -30, 18], shoulder_R: [-40, 30, -18], elbow_L: [-110, 0, 0], elbow_R: [-110, 0, 0], head: [-12, 0, 0] }, 0); mcStand(c, t, over(P.crossUp, { head: [14, 0, -7] }));
        setExpr(c, zoe, { eyes: 'wide', brows: 'worried', mouth: 'tiny', blush: 1, look: { x: 0, y: 0.5 } }); setExpr(c, mc, { eyes: 'smug', brows: 'cocky', mouth: 'smugSmile' });
        tag(c, 'see', zoe, 'SEE-THROUGH', '(still blushing)', word('H14', 'see'), 'ghost', 0.15); shadowOff(); } });
    // ===================== H15  "Wait. Wait, wait, wait. Not like—" front medium, hands up waving, flustered (Dutch)
    shot(T('H15'), { cam: cam(C(2.7, 2.5, -1.7), C(1.5, 1.85, 0.8), 48, 7, C(2.6, 2.45, -1.5), C(1.5, 1.85, 0.8), 47, 8), ease: ease.out, shake: () => 0.006,
      setup(c) { cabinOn(c); },
      update(c, u, t) { const w = Math.sin(t * 16) * 14; zoeKneel(c, t, { shoulder_L: [-105, 0, 22 + w], elbow_L: [-55, 0, 0], shoulder_R: [-105, 0, -22 - w], elbow_R: [-55, 0, 0], head: [-10, 0, Math.sin(t * 8) * 5] }, 0);
        mcStand(c, t); setExpr(c, zoe, { eyes: 'squint', brows: 'worried', mouth: 'wavy', blush: 1, sweat: true }); shadowOff(); } });
    // ===================== H16  "You take one step closer." floor level, side: your sneaker steps in, floor creaks
    shot(T('H16'), { cam: cam(C(4.6, 0.55, -0.4), C(1.6, 0.75, -0.9), 40, 0, C(4.4, 0.55, -0.5), C(1.6, 0.75, -0.9), 40, 0), ease: ease.lin,
      setup(c) { cabinOn(c); },
      update(c, u, t) { zoeKneel(c, t, {}, 0.6); setExpr(c, zoe, { eyes: 'wide', brows: 'worried', mouth: 'o', blush: 1 });
        const t0 = L.H16.start + 0.25, k = clamp01((t - t0) / 0.7), pos = MCP.clone().lerp(MCP2, sm(k));
        const ps = k > 0 && k < 1 ? over(P.crossUp, { hip_L: [-28 * Math.sin(k * PI), 0, 0], knee_L: [30 * Math.sin(k * PI), 0, 0], hip_R: [10 * Math.sin(k * PI), 0, 0] }) : P.crossUp;
        mcStand(c, t, ps, pos); shadowOff(); } });
    // ===================== H17  "The moonlight throws your shadow right over her." high, behind you, long shadow grows across her
    shot(T('H17'), { cam: cam(C(4.6, 5.6, -3.6), C(1.2, 0.3, 1.3), 46, 2, C(4.4, 5.8, -3.9), C(1.2, 0.3, 1.5), 46, 2), ease: ease.lin,
      setup(c) { cabinOn(c); },
      update(c, u, t) { zoeKneel(c, t, {}, 0.6); mcStand(c, t, P.crossUp, MCP2); setExpr(c, zoe, { eyes: 'wide', brows: 'worried', mouth: 'o', blush: 1, look: { x: 0, y: 0.7 } });
        const k = sm(seg(u, 0.05, 0.55)); cab.placeShadow(MCP2, 0, 1 + 4.6 * k, 0.75 * k, 1.9); c.look.exposure = 1 - 0.14 * k; c.look.vig = 0.5 + 0.2 * k; } });
    // ===================== H18  "WAIT! I'm a ghost, you know!" arms flailing up, shake, Dutch
    shot(T('H18'), { cam: cam(C(2.4, 1.9, -1.2), C(1.5, 2.2, 0.8), 54, -8, C(2.35, 1.85, -1.05), C(1.5, 2.25, 0.8), 54, -9), ease: ease.out, shake: (u, t) => t < at('H18', 0.25) ? 0.02 : 0.008,
      setup(c) { cabinOn(c); },
      update(c, u, t) { const w = Math.sin(t * 18) * 18; zoeKneel(c, t, { shoulder_L: [-160, 0, 40 + w], shoulder_R: [-160, 0, -40 - w], elbow_L: [-20, 0, 0], elbow_R: [-20, 0, 0], head: [-18, 0, 0], spine: [-10, 0, 0] }, 0);
        mcStand(c, t, P.crossUp, MCP2); cab.placeShadow(MCP2, 0, 5.6, 0.75, 1.9); c.look.exposure = 0.86;
        setExpr(c, zoe, t < at('H18', 0.3) ? { eyes: 'squint', brows: 'worried', mouth: 'Obig', blush: 1, sweat: true } : { eyes: 'wide', brows: 'high', mouth: 'O', blush: 1, sweat: true }); } });
    // ===================== H19  "You lean down." profile two-shot from the bunk side, slow push
    const leanK = (t) => sm(clamp01((t - L.H19.start - 0.1) / 0.9));
    const mcLean = (c, t) => { const k = leanK(t), ps = {}; for (const j of new Set([...Object.keys(P.crossUp), ...Object.keys(P.lean)])) { const a = P.crossUp[j] || [0, 0, 0], b = P.lean[j] || [0, 0, 0]; ps[j] = a.map((v, i) => v + (b[i] - v) * k); }
      put(mc, MCP2, MROT, ps, { t }); hold(Pr.cross, mc, 'R', [0, -0.06, 0.04], [0.15 + 0.5 * k, 0.3, -0.5 * k]); };
    shot(T('H19'), { cam: cam(C(6.2, 2.5, -0.1), C(1.6, 2.1, -0.3), 42, 2, C(5.7, 2.45, -0.1), C(1.6, 2.05, -0.3), 41, 3), ease: ease.lin,
      setup(c) { cabinOn(c); },
      update(c, u, t) { zoeKneel(c, t, { shoulder_L: [-40, -30, 18], shoulder_R: [-40, 30, -18], elbow_L: [-110, 0, 0], elbow_R: [-110, 0, 0], head: [-18, 0, 0], spine: [-8, 0, 0] }, 0); mcLean(c, t);
        cab.placeShadow(MCP2, 0, 5.6, 0.6, 1.9); c.look.exposure = 0.88; setExpr(c, mc, { eyes: 'smug', brows: 'cocky', mouth: 'smugSmile' }); setExpr(c, zoe, { eyes: 'wide', brows: 'worried', mouth: 'wavy', blush: 1, sweat: true, look: { x: 0, y: 0.5 } }); } });
    // ===================== H20  "Does that matter?" her POV over her shoulder, up at you leaning in (the one close single)
    shot(T('H20') - 0.2, { cam: cam(C(1.45, 1.7, 1.9), C(1.75, 2.55, -1.0), 44, -3, C(1.48, 1.75, 1.6), C(1.75, 2.55, -1.0), 42, -4), ease: ease.out,
      setup(c) { cabinOn(c); },
      update(c, u, t) { zoeKneel(c, t, { shoulder_L: [-40, -30, 18], shoulder_R: [-40, 30, -18], elbow_L: [-110, 0, 0], elbow_R: [-110, 0, 0], head: [-18, 0, 0], spine: [-8, 0, 0] }, 0); zoe.root.visible = false; mcLean(c, 1e9);
        cab.placeShadow(MCP2, 0, 5.6, 0.6, 1.9); c.look.exposure = 0.88; c.look.vig = 0.62; setExpr(c, mc, t > L.H20.end + 0.1 ? { eyes: 'smug', brows: 'cocky', mouth: 'smugGrin' } : { eyes: 'smug', brows: 'raised', mouth: 'smugSmile' }); setExpr(c, zoe, { eyes: 'wide', brows: 'worried', mouth: 'wavy', blush: 1 }); } });

    // ===================== H21  title: your cabin from outside at night, window glowing ghost-blue, crane up
    const foxWin = () => { const g = ext.myCabin; g.userData.win.material.color.set('#9fd0ff'); };
    shot(T('H21') - 0.35, { cam: cam([17.0, 2.8, 7.2], [19, 3.0, -2], 42, -3, [13.5, 8.5, 8.2], [19, 3.4, -2], 44, -2), ease: ease.inOutSine,
      setup(c) { stage('night'); },
      update(c, u, t) { foxWin(); c.subText = ' '; const k = sm(seg(u, 0.05, 0.25)); const el = document.getElementById('ttl'); el.style.opacity = k; el.style.transform = `scale(${0.92 + 0.08 * ease.out(k)})`; c.look.vig = 0.5; } });
    // ===================== H22  "Let's go back a few hours." rewind: camera retraces, colour flattens, card, fade
    shot(T('H22') - 0.1, { cam: cam([13.5, 8.5, 8.2], [19, 3.4, -2], 44, -2, [4, 21, 32], [0, 2, -6], 44, 3), ease: ease.inOut,
      setup(c) { stage('night'); },
      update(c, u, t) { foxWin(); document.getElementById('ttl').style.opacity = 0; c.look.rewind = 0.4 + 0.6 * Math.min(1, u * 2); c.look.sat = 0.55; c.look.exposure = 0.95;
        const card = document.getElementById('card'), k = seg(u, 0.3, 0.5); card.textContent = 'A FEW HOURS EARLIER'; card.style.opacity = k; card.style.transform = `scale(${0.9 + 0.1 * ease.out(k)})`;
        c.look.fade = seg(t, timing.duration - 0.8, timing.duration - 0.05); } });

    // defaults on every shot
    S.forEach(s => { const su = s.setup; s.setup = (c, sh) => { c.freezeT = null; c.look.vig = 0.42; document.getElementById('card').style.opacity = 0; const tl = document.getElementById('ttl'); if (tl) tl.style.opacity = 0; ext.myCabin.userData.win.material.color.set(ext.mode === 'night' ? '#ffd98a' : '#2a3a5a'); su && su(c, sh); }; });
    return S;
  });
}
