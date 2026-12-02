// Episode 1 hook: "472 people came to Zoe Park's funeral..."
// Cast: Zoe Park = cheerleader (cheer outfit, ghost), YOU = nerd (orange hoodie).
// Environment: chapel (reusable). Crowd: 2D instanced; named side characters: 2D cutouts.
import * as THREE from 'three';
import { buildChapel, seatPos, CHAPEL as K } from '../env/chapel.js';
import { Crowd, Cutout } from '../env/people2d.js';
import { makeGhost } from '../fx/ghost.js';
import { Director, ease, seg, setExpr, pose, walkCycle, over, clamp01 } from '../director.js';
import { POSES, blendPoses } from '../rig.js';
import { canvasTex, inkPath, rand, resetSeed } from '../toon.js';

const PI = Math.PI;
const smooth = x => x * x * (3 - 2 * x);

// ---------------------------------------------------------------- crowd specs
function makeSpecs() {
  resetSeed(1234);
  const hairs = ['#1d1a22', '#2b211c', '#4a3022', '#6b4428', '#c79a52', '#8c3a22', '#151318'];
  const adultTops = ['#22232c', '#2c2f3a', '#1b1d26', '#353844', '#2a2430', '#3a3a40'];
  const styles = ['short', 'long', 'bob', 'spiky', 'bun', 'short', 'long'];
  const specs = { student: [], adult: [], swim: [], elder: [] };
  for (let i = 0; i < 8; i++) specs.student.push({ hair: hairs[i % hairs.length], hairStyle: styles[(i * 3) % styles.length], top: '#26315c', collar: '#f4f4f2', tie: i % 2 ? '#b8323a' : null, lapels: true, part: i % 3 === 0 });
  for (let i = 0; i < 7; i++) specs.adult.push({ hair: hairs[(i * 2) % hairs.length], hairStyle: ['short', 'bob', 'bald', 'long', 'bun', 'short', 'spiky'][i], top: adultTops[i % adultTops.length], collar: i % 3 === 0 ? '#e8e8e6' : null, tie: i % 3 === 0 ? '#1b1d26' : null, lapels: i % 2 === 0, glasses: i === 4 });
  for (let i = 0; i < 4; i++) specs.swim.push({ hair: hairs[(i * 3 + 1) % hairs.length], hairStyle: ['long', 'short', 'bun', 'spiky'][i], top: '#178e9b', accent: '#ffffff', collar: '#0f5f68' });
  for (let i = 0; i < 3; i++) specs.elder.push({ hair: ['#c9c9cf', '#a9a9b2', '#dedede'][i], hairStyle: ['short', 'bob', 'bald'][i], top: ['#24252d', '#3a2e2a', '#2a3040'][i], glasses: i === 2, older: true, tie: i === 0 ? '#5a1f2a' : null, collar: i === 0 ? '#e8e8e6' : null });
  const list = [], index = {};
  for (const k in specs) { index[k] = []; specs[k].forEach(s => { index[k].push(list.length); list.push(s); }); }
  return { list, index };
}

export function buildEpisode(studio, timing) {
  const env = buildChapel(studio);
  const { list, index } = makeSpecs();

  // ---- named characters (hi-res 2D cutouts) ----
  const brandonPhone = (c, w, h, st) => { if (st !== 'phone') return; const g = c.createRadialGradient(w / 2, h * 0.42, 0, w / 2, h * 0.42, w * 0.35); g.addColorStop(0, 'rgba(140,200,255,0.28)'); g.addColorStop(1, 'rgba(140,200,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); };
  const named = {
    mom: [new Cutout({ hair: '#141218', hairStyle: 'long', top: '#1b1b22', tissue: true }, { height: 2.3, state: 'cry' }), seatPos(-1, 0, 0)],
    grandma: [new Cutout({ hair: '#d4d4da', hairStyle: 'bun', top: '#22222a', glasses: true, older: true, collar: '#ffffff' }, { height: 2.2, state: 'sad' }), seatPos(-1, 0, 1)],
    brandon: [new Cutout({ hair: '#5a3a24', hairStyle: 'spiky', top: '#1d1f29', collar: '#ffffff', tie: '#1a1a22', lapels: true }, { height: 2.35, state: 'phone', draw: brandonPhone }), seatPos(1, 2, 0)],
    priya: [new Cutout({ hair: '#0f0d12', hairStyle: 'long', top: '#3a2a4a' }, { height: 2.3, state: 'phone' }), seatPos(-1, 4, 0)],
    pizza: [new Cutout({ hair: '#3a2a20', hairStyle: 'short', top: '#c8352b', collar: '#ffffff', cap: true, capColor: '#c8352b', capLogo: true }, { height: 2.4, state: 'sob' }), seatPos(1, 17, 1)],
    priest: [new Cutout({ hair: '#9a9aa2', hairStyle: 'short', top: '#16161c', collar: '#ffffff', accent: '#6b3fa0', older: true }, { height: 2.3, state: 'talk' }), new THREE.Vector3(K.lectern.x - 0.15, K.stageY + 1.2, K.lectern.z - 0.65)],
  };
  for (const k in named) { const [c, p] = named[k]; env.addCutout(k, c, new THREE.Vector3(p.x, p.y, p.z), k === 'priest' ? Math.PI : 0); }
  const C = env.cutouts;

  // ---- MC + Zoe (3D) ----
  const mcSeat = seatPos(-1, 10, 0);
  const reserved = new Set(['-1,0,0', '-1,0,1', '1,2,0', '-1,4,0', '1,17,1', '-1,10,0', '-1,10,1']);
  // ---- crowd: seated (pews) + standing (back and side aisles) = 472 with the cast ----
  const seated = [], standing = [];
  resetSeed(99);
  const pick = (arr) => arr[Math.floor(rand() * arr.length)];
  for (let r = 0; r < K.rows; r++) for (const s of [-1, 1]) for (let k = 0; k < K.seats; k++) {
    if (reserved.has(`${s},${r},${k}`)) continue;
    const p = seatPos(s, r, k);
    let v;
    if (s === 1 && r >= 3 && r <= 5 && k >= 1) v = pick(index.swim);
    else if (r <= 1 && rand() < 0.6) v = pick(index.elder.concat(index.adult));
    else if (r >= 2 && r <= 13 && rand() < 0.72) v = pick(index.student);
    else v = pick(index.adult.concat(index.student));
    seated.push({ x: p.x + (rand() - 0.5) * 0.08, y: K.seatY - 0.02, z: p.z + (rand() - 0.5) * 0.05, v });
  }
  for (let row = 0; row < 4; row++) for (let i = 0; i < 22; i++) {
    const x = -12 + i * (24 / 21); if (Math.abs(x) < 1.3) continue;
    standing.push({ x: x + (rand() - 0.5) * 0.3, y: -0.1, z: 32.6 + row * 1.25 + (rand() - 0.5) * 0.3, v: pick(index.adult.concat(index.student)) });
  }
  for (const s of [-1, 1]) for (const xo of [10.9, 13.4]) for (let z = 1; z < 31.5; z += 1.45) {
    if (standing.length + seated.length >= 466) break;
    standing.push({ x: s * xo + (rand() - 0.5) * 0.2, y: -0.1, z: z + (rand() - 0.5) * 0.3, v: pick(index.adult.concat(index.student)), facing: s * 0.25 });
  }
  const crowd = env.addCrowd(new Crowd(list, seated, { height: 2.3 }));
  const crowdStand = env.addCrowd(new Crowd(list, standing, { full: true, height: 3.6 }));
  console.log('crowd', seated.length + standing.length + Object.keys(named).length + 2);

  const mc = studio.add('nerd', { id: 'mc' });
  const zoe = studio.add('cheerleader', { id: 'zoe', pompoms: false });
  makeGhost(zoe, { opacity: 0.86 });
  zoe.root.children.forEach(o => { if (o.material === studio.shadowMat) o.visible = false; });
  mc.root.children.forEach(o => { if (o.material === studio.shadowMat) o.visible = false; });
  for (const ch of [mc, zoe]) { ch.anim = null; }

  // Priya's phone (3D card with the group chat drawn on it)
  const phoneTex = canvasTex(360, 640, (ctx, w, h) => {
    ctx.fillStyle = '#14161f'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#f3f4f8'; ctx.fillRect(14, 40, w - 28, h - 70);
    ctx.fillStyle = '#20232f'; ctx.font = 'bold 24px Segoe UI, Arial'; ctx.fillText('the girls 🖤', 30, 80);
    const msgs = [['Mia', 'i literally cant stop crying', 0], ['Priya', 'me neither', 1], ['Mia', 'her mom picked THAT photo??', 0], ['Mia', 'she looks like shes buffering', 0], ['Priya', 'zoe would be so mad lol', 1], ['Priya', '😭😭😭', 1]];
    let y = 120;
    for (const [who, t, me] of msgs) {
      ctx.font = '20px Segoe UI, Arial, sans-serif'; const tw = Math.min(250, ctx.measureText(t).width + 30);
      const x = me ? w - 30 - tw : 30;
      ctx.fillStyle = me ? '#4b7bf0' : '#e2e4ec'; ctx.beginPath(); ctx.roundRect(x, y, tw, 46, 20); ctx.fill();
      ctx.fillStyle = me ? '#fff' : '#20232f'; ctx.fillText(t, x + 15, y + 30);
      if (!me) { ctx.fillStyle = '#7a7f90'; ctx.font = '14px Segoe UI, Arial'; ctx.fillText(who, x + 6, y - 4); }
      y += 70;
    }
  });
  const phone = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.56, 0.03), [0, 0, 0, 0, 1, 0].map(i => i ? new THREE.MeshBasicMaterial({ map: phoneTex }) : new THREE.MeshBasicMaterial({ color: '#14161f' })));
  const pp = seatPos(-1, 4, 0); phone.position.set(pp.x + 0.02, 1.62, pp.z - 0.42); phone.rotation.set(-1.0, 0, 0); phone.rotation.order = 'YXZ'; phone.rotation.y = PI;
  phone.rotation.set(-0.95, 0, 0);
  env.root.add(phone);

  // breath puff + frost crystals (2D)
  const puffTex = canvasTex(256, 256, (ctx, w, h) => { const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); g.addColorStop(0, 'rgba(235,245,255,0.85)'); g.addColorStop(1, 'rgba(235,245,255,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); });
  const puff = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, transparent: true, depthWrite: false, opacity: 0 })); env.root.add(puff);
  const flakeTex = canvasTex(128, 128, (ctx, w, h) => { for (let k = 0; k < 6; k++) { const a = k / 6 * PI * 2; inkPath(ctx, [[64, 64], [64 + Math.cos(a) * 54, 64 + Math.sin(a) * 54]], { width: 7, color: '#dff2ff' }); inkPath(ctx, [[64 + Math.cos(a) * 30, 64 + Math.sin(a) * 30], [64 + Math.cos(a + 0.5) * 44, 64 + Math.sin(a + 0.5) * 44]], { width: 5, color: '#dff2ff' }); } });
  const flakes = [];
  resetSeed(5);
  for (let i = 0; i < 14; i++) { const f = new THREE.Sprite(new THREE.SpriteMaterial({ map: flakeTex, transparent: true, depthWrite: false, opacity: 0 })); f.userData.o = new THREE.Vector3((rand() - 0.5) * 0.9, (rand() - 0.3) * 0.7, (rand() - 0.5) * 0.6); f.userData.s = 0.06 + rand() * 0.08; env.root.add(f); flakes.push(f); }

  const ctxExtra = { env, crowd, crowdStand, C, mc, zoe, mcSeat, phone, puff, flakes };
  return { env, ctxExtra };
}

// ---------------------------------------------------------------- shots
export function makeDirector(studio, timing) {
  const { env, ctxExtra } = buildEpisode(studio, timing);
  return new Director(studio, timing, (ctx) => {
    Object.assign(ctx, ctxExtra);
    ctx.env = env; ctx.lipTarget = ctxExtra.zoe;
    ctx.lipEnd = { L09: 0.74, L35: 0.58 };
    const { L, mc, zoe, crowd, crowdStand, C, mcSeat, puff, flakes } = ctx;
    const T = id => L[id].start - 0.08, E = id => L[id].end;
    const at = (id, f) => L[id].start + (L[id].end - L[id].start) * f;
    const legLenZ = zoe.p.thigh + zoe.p.shin + zoe.p.ankleH, legLenM = mc.p.thigh + mc.p.shin + mc.p.ankleH;
    const D = THREE.MathUtils.degToRad;

    // -------- reusable character states
    const mcSit = (extra = {}) => {
      mc.root.position.set(mcSeat.x, 0, mcSeat.z + 0.05); mc.root.rotation.y = PI; mc.rootY = K.seatY - legLenM; mc.root.visible = true;
      pose(mc, over(POSES.sit, extra));
    };
    const ZS = { x: 0.35, z: -4.78 };            // sitting spot on the coffin edge
    const zoeSit = (extra = {}, swing = 0, t = 0) => {
      zoe.root.visible = true; zoe.root.position.set(ZS.x, 0, ZS.z); zoe.root.rotation.y = 0.1; zoe.rootY = K.coffin.top - legLenZ;
      const sw = Math.sin(t * 5.2) * 22 * swing;
      pose(zoe, over(POSES.sit, { knee_L: [70 + sw, 0, 0], knee_R: [70 - sw, 0, 0], shoulder_L: [-8, 0, 14], shoulder_R: [-8, 0, -14], elbow_L: [-20, 0, 0], elbow_R: [-20, 0, 0], ...extra }));
    };
    const ZP = { x: 2.5, z: -3.3 }, ZROT = 2.45; // standing by the coffin, facing the portrait
    const zoeByPhoto = (extra = {}, rot = ZROT) => {
      zoe.root.visible = true; zoe.root.position.set(ZP.x, 0, ZP.z); zoe.root.rotation.y = rot; zoe.rootY = K.stageY;
      pose(zoe, over(POSES.crossArms, extra));
    };
    const zoeAnnoyed = { eyes: 'half', brows: 'angry', mouth: 'flat' };
    const zoeBored = { eyes: 'half', brows: 'neutral', mouth: 'flat' };
    const sadCrowd = () => { crowd.resetGlare(); crowdStand.resetGlare(); for (const k of ['grandma', 'priya']) C[k].set(k === 'priya' ? 'phone' : 'sad'); C.mom.set('cry'); C.brandon.set('phone'); C.pizza.set('sob'); };
    const glare = (t0) => {
      const p = new THREE.Vector3(mcSeat.x, 0, mcSeat.z);
      crowd.glareAt(p, t0, { speed: 0.03 }); crowdStand.glareAt(p, t0, { speed: 0.03 });
    };
    const namedGlare = (t, t0) => {
      if (t > t0 + 0.25) C.grandma.set('stare'); if (t > t0 + 0.2) C.mom.set('stare'); if (t > t0 + 0.15) C.priya.set('stare');
      if (t > t0 + 0.35) C.brandon.set('stare'); if (t > t0 + 0.5) C.pizza.set('stare'); if (t > t0 + 0.1) C.priest.set('stare');
    };
    const hideZoe = () => { zoe.root.visible = false; };
    const base = (c) => { c.look.vig = 0.4; };

    // shake helpers
    const sobShake = (u, t) => 0.01 + 0.012 * Math.max(0, Math.sin(t * 18));
    const S = [];
    const shot = (t0, o) => { S.push({ t0, ...o }); };

    // ===== L01 "472." — high crane over the whole congregation
    shot(0, { cam: [{ u: 0, pos: [-2, 13.5, 41], target: [0, 1.5, -2], fov: 40, roll: -5 }, { u: 1, pos: [0, 10.5, 28], target: [0, 2.0, -4], fov: 38, roll: -2 }], ease: ease.out,
      setup(c) { hideZoe(); mcSit(); sadCrowd(); setExpr(c, mc, 'sad'); c.look.sat = 0.95; } });
    // ===== L02 dolly down the aisle toward the coffin
    shot(T('L02'), { cam: [{ u: 0, pos: [0.15, 2.9, 31], target: [0, 2.3, -4], fov: 34, roll: 3 }, { u: 1, pos: [0.1, 3.0, 20.5], target: [0, 2.3, -5], fov: 31, roll: 1.5 }], ease: ease.lin,
      setup(c) { hideZoe(); mcSit(); } });
    // ===== L03 her whole school: telephoto truck across student rows (front view)
    shot(T('L03'), { cam: [{ u: 0, pos: [-9.0, 4.6, -6.5], target: [-7.0, 2.2, 10], fov: 19, roll: -3 }, { u: 1, pos: [-4.0, 4.6, -6.5], target: [-4.2, 2.2, 10], fov: 19, roll: -1 }], ease: ease.lin,
      setup(c) { hideZoe(); } });
    // ===== L04 her swim team
    shot(T('L04'), { cam: [{ u: 0, pos: [7.4, 4.2, -5.5], target: [6.3, 2.4, 7.5], fov: 17, roll: 4 }, { u: 1, pos: [6.0, 4.0, -4.6], target: [6.0, 2.4, 7.5], fov: 17, roll: 2 }], ease: ease.lin });
    // framing helper: camera looks at `tg` from compass yaw/pitch (deg), distance chosen so `size` units fill the frame height
    const cv = (u, tg, yaw, pitch, size, fov = 28, roll = 0) => {
      const d = size / 2 / Math.tan(D(fov) / 2), y = D(yaw), p = D(pitch);
      return { u, pos: [tg[0] + d * Math.sin(y) * Math.cos(p), tg[1] + d * Math.sin(p), tg[2] + d * Math.cos(y) * Math.cos(p)], target: tg, fov, roll };
    };
    const HEAD = { stage: K.stageY + 3.09, floor: 3.09, coffin: K.coffin.top + 1.3, mc: 2.52, cut: 2.4 };
    const ZH = [ZP.x, HEAD.stage, ZP.z];                 // Zoe's head by the photo
    const ZC = [ZS.x, HEAD.coffin, ZS.z];                // Zoe's head sitting on the coffin
    const MH = [mcSeat.x, HEAD.mc, mcSeat.z + 0.05];     // MC's head
    const PORT = [K.easel.x - 0.11, K.stageY + 2.6, K.easel.z + 0.3];
    const front = 180;                                   // crowd faces -Z: their front is compass 180

    // ===== L05 grandma flew in from Seoul
    shot(T('L05'), { cam: [cv(0, [-3.4, 2.4, 0], front - 25, 4, 2.2, 26, 6), cv(1, [-3.4, 2.4, 0], front - 18, 2, 1.8, 26, 3)] });
    // ===== L06a back rows pan to the pizza guy
    shot(T('L06'), { cam: [{ u: 0, pos: [8.5, 3.9, 21.5], target: [-3, 2.4, 29.5], fov: 30, roll: -2 }, { u: 1, pos: [7.8, 3.6, 23.2], target: [3.4, 2.5, 29.8], fov: 26, roll: -5 }], ease: ease.inOutSine });
    // ===== L06b crying harder than anyone
    shot(at('L06', 0.6), { cam: [cv(0, [3.4, 2.4, 29.75], front + 15, 16, 2.3, 28, -7), cv(1, [3.4, 2.4, 29.75], front + 10, 14, 1.9, 26, -4)], shake: sobShake });

    // ===== L07 reveal: start on the portrait, pull back past Zoe (arms crossed, looking at it)
    shot(T('L07'), { cam: [cv(0, PORT, 25, 0, 2.6, 26, 2), cv(0.5, [PORT[0] - 0.3, 3.3, PORT[2] + 0.4], 0, 6, 3.8, 28, 3), cv(1, [(ZP.x + PORT[0]) / 2, 3.3, (ZP.z + PORT[2]) / 2], -40, 8, 5.2, 30, 4)], ease: ease.inOutSine,
      setup(c) { zoeByPhoto(); setExpr(c, zoe, zoeBored); mcSit(); },
      update(c, u, t) { zoeByPhoto({ head: [4 + Math.sin(t) * 2, 0, 6] }); } });
    // ===== L08 "...is Zoe Park." low-angle hero, she turns her head to us
    shot(T('L08') - 0.25, { cam: [cv(0, [ZP.x, 3.2, ZP.z], 92, -10, 4.4, 30, -8), cv(1, [ZP.x, 3.35, ZP.z], 96, -8, 3.6, 30, -5)], ease: ease.out,
      setup(c) { zoeByPhoto(); setExpr(c, zoe, zoeBored); },
      update(c, u) { const k = ease.inOut(seg(u, 0.25, 0.75)); zoeByPhoto({ head: [0, -10 * k, 4] }, ZROT - 1.05 * k); } });

    // ===== L09 insert: the photo (bad photo), then Zoe complaining
    shot(T('L09'), { cam: [cv(0, [PORT[0], PORT[1] + 0.2, PORT[2]], 22, 2, 1.5, 26, 5), cv(1, [PORT[0], PORT[1] + 0.25, PORT[2]], 18, 2, 1.15, 26, 3)], ease: ease.out,
      setup(c) { zoeByPhoto(); setExpr(c, zoe, zoeAnnoyed); } });
    shot(at('L09', 0.42), { cam: [cv(0, [ZP.x + 0.2, 3.25, ZP.z - 0.2], 70, 4, 3.4, 30, -5), cv(1, [ZP.x + 0.2, 3.3, ZP.z - 0.2], 62, 4, 3.0, 30, -3)],
      setup(c) { setExpr(c, zoe, zoeAnnoyed); },
      update(c, u, t) { const k = ease.out(seg(u, 0.1, 0.4)); zoeByPhoto(blendPoses(POSES.crossArms, over(POSES.presentPhoto, { head: [0, -25, 0] }), k), 1.5); } });
    // ===== L10 close-up: "half closed... buffering" (head stutter gag)
    shot(T('L10'), { cam: [cv(0, ZH, 55, 3, 2.0, 28, 6), cv(1, ZH, 50, 3, 1.8, 28, 4)],
      setup(c) { setExpr(c, zoe, { eyes: 'half', brows: 'worried', mouth: 'flat' }); },
      update(c, u, t) {
        const buff = u > 0.55 ? Math.floor(t * 8) % 3 : -1;           // stutter like a frozen video
        zoeByPhoto(over(POSES.shrug, { head: buff >= 0 ? [buff * 4, -10 + buff * 3, -8 + buff * 5] : [2, -10, 6] }), 1.05);
        if (u > 0.55) setExpr(c, zoe, { eyes: 'half', brows: 'raised', mouth: 'flat' });
      } });
    // ===== L11 "My mom picked this?" over Zoe's shoulder down to mom sobbing
    shot(T('L11'), { cam: [{ u: 0, pos: [0.15, 4.9, -5.2], target: [-2.2, 2.3, 0.2], fov: 30, roll: -6 }, { u: 1, pos: [0.0, 4.75, -4.8], target: [-2.2, 2.3, 0.2], fov: 27, roll: -4 }],
      setup(c) { C.mom.set('sob'); setExpr(c, zoe, { eyes: 'wide', brows: 'raised', mouth: 'o' }); },
      update(c, u) { zoe.root.visible = true; zoe.root.position.set(1.0, 0, -2.9); zoe.root.rotation.y = -0.83; zoe.rootY = K.stageY; pose(zoe, over(POSES.handsHips, { head: [10, 0, -8] })); } });

    // ===== L12 "Nobody reacts." high wide from behind the coffin
    shot(T('L12'), { cam: [{ u: 0, pos: [-1.8, 6.4, -9.2], target: [0.5, 2.0, 8], fov: 42, roll: 3 }, { u: 1, pos: [-1.2, 6.0, -8.4], target: [0.5, 2.0, 8], fov: 40, roll: 2 }],
      setup(c) { C.mom.set('cry'); setExpr(c, zoe, zoeAnnoyed); zoe.root.visible = true; zoe.root.position.set(2.0, 0, -3.3); zoe.root.rotation.y = 0.2; zoe.rootY = K.stageY; pose(zoe, POSES.handsHips); } });
    // ===== L13 the priest keeps talking
    shot(T('L13'), { cam: [cv(0, [K.lectern.x - 0.15, 3.15, K.lectern.z - 0.65], 25, -8, 2.6, 28, -7), cv(1, [K.lectern.x - 0.15, 3.15, K.lectern.z - 0.65], 15, -6, 2.2, 28, -5)],
      setup() { hideZoe(); C.priest.set('talk'); } });
    // ===== L14 her mom keeps crying
    shot(T('L14'), { cam: [cv(0, [-2.2, 2.4, 0], front + 22, 2, 1.9, 26, 6), cv(1, [-2.2, 2.4, 0], front + 15, 2, 1.6, 26, 4)], shake: sobShake,
      setup() { C.mom.set('sob'); } });
    // ===== L15 Brandon keeps checking his phone
    shot(T('L15'), { cam: [cv(0, [2.2, 2.1, 3.5], 212, 24, 2.8, 26, -9), cv(1, [2.2, 2.15, 3.5], 207, 22, 2.4, 26, -6)],
      setup() { C.brandon.set('phone'); } });

    // ===== L16 Zoe walks down the aisle, waving in front of faces (camera dollies backwards ahead of her)
    const walkZ = (t, t0, z0, speed) => z0 + (t - t0) * speed;
    shot(T('L16'), {
      setup(c) { setExpr(c, zoe, { eyes: 'open', brows: 'raised', mouth: 'smile' }); C.mom.set('cry'); },
      update(c, u, t, s) {
        const z = walkZ(t, s.t0, -1.2, 1.35);
        zoe.root.visible = true; zoe.root.position.set(0.15, 0, z); zoe.root.rotation.y = 0.0; zoe.rootY = Math.abs(Math.cos(t * 6)) * 0.035;
        const wv = Math.sin(t * 11);
        pose(zoe, over(walkCycle(t), { shoulder_L: [-78, 0, 38 + wv * 18], elbow_L: [-15, 0, wv * 20], head: [0, 28, 0] }));
        s.cam = [cv(0, [0.2, 2.7, z], -8, 6, 4.4, 33, 4), cv(1, [0.2, 2.7, z], -8, 6, 4.4, 33, 4)];
      } });
    // ===== L17 "Nothing." hand waving in front of Brandon's face, he keeps scrolling
    shot(T('L17') - 0.15, { cam: [cv(0, [1.6, 2.7, 3.35], 217, 12, 3.0, 30, 5), cv(1, [1.6, 2.7, 3.35], 212, 11, 2.7, 30, 4)],
      setup(c) { setExpr(c, zoe, { eyes: 'half', brows: 'raised', mouth: 'flat' }); C.brandon.set('phone'); },
      update(c, u, t) { zoe.root.visible = true; zoe.root.position.set(0.95, 0, 3.15); zoe.root.rotation.y = PI / 2 + 0.2; zoe.rootY = 0; const wv = Math.sin(t * 12);
        pose(zoe, { shoulder_R: [-84, 0, 6 + wv * 14], elbow_R: [-10, 0, wv * 22], head: [6, 0, 0], shoulder_L: [0, 0, 6] }); } });
    // ===== L18 leaning over Priya's shoulder, then the phone insert
    const zoeLean = (u) => { zoe.root.visible = true; zoe.root.position.set(-1.05, 0, 7.95); zoe.root.rotation.y = -2.25; zoe.rootY = 0; pose(zoe, blendPoses(POSES.rest, POSES.leanOver, ease.out(seg(u, 0, 0.35)))); };
    shot(T('L18'), { cam: [cv(0, [-1.6, 2.7, 7.4], front - 32, 7, 3.4, 30, 4), cv(1, [-1.6, 2.7, 7.4], front - 26, 6, 3.0, 30, 3)],
      setup(c) { setExpr(c, zoe, { eyes: 'open', brows: 'neutral', mouth: 'o' }); C.priya.set('phone'); C.priya.hidden = false; },
      update(c, u) { zoeLean(u); } });
    shot(at('L18', 0.6), { cam: [{ u: 0, pos: [-1.25, 3.15, 7.55], target: [-2.18, 1.62, 6.58], fov: 24, roll: -3 }, { u: 1, pos: [-1.35, 2.95, 7.4], target: [-2.18, 1.62, 6.58], fov: 22, roll: -2 }],
      setup() { C.priya.hidden = true; },
      update(c) { zoeLean(1); } });
    // ===== L19 "Nothing." Priya unaware, Zoe straightens up and shrugs
    shot(T('L19') - 0.1, { cam: [cv(0, [-1.6, 2.8, 7.4], front - 28, 5, 3.0, 30, -4), cv(1, [-1.6, 2.8, 7.4], front - 25, 5, 2.8, 30, -3)],
      setup(c) { setExpr(c, zoe, { eyes: 'half', brows: 'worried', mouth: 'flat' }); C.priya.set('sad'); C.priya.hidden = false; },
      update(c, u) { zoe.root.visible = true; zoe.root.position.set(-1.05, 0, 7.95); zoe.root.rotation.y = -2.6; zoe.rootY = 0; pose(zoe, blendPoses(POSES.leanOver, POSES.shrug, ease.out(seg(u, 0, 0.5)))); } });

    // ===== L20 sits on her own coffin, swinging her legs
    const LEGS = [ZS.x, 1.55, ZS.z + 0.6];
    shot(T('L20'), { cam: [cv(0, [ZS.x, 2.7, ZS.z], 12, 9, 5.6, 30, -3), cv(1, [ZS.x, 2.75, ZS.z], 6, 8, 4.6, 30, -1)],
      setup(c) { setExpr(c, zoe, { eyes: 'half', brows: 'neutral', mouth: 'o' }); C.priya.set('phone'); },
      update(c, u, t) { zoeSit({ head: [0, 0, 6 + Math.sin(t * 2.6) * 5] }, smooth(seg(u, 0, 0.3)), t); } });
    shot(at('L20', 0.58), { cam: [cv(0, LEGS, 32, 6, 2.2, 32, 7), cv(1, LEGS, 26, 6, 2.0, 32, 5)],
      update(c, u, t) { zoeSit({ head: [0, 0, 6 + Math.sin(t * 2.6) * 5] }, 1, t); } });

    // ===== L21 "And you laugh."
    const mcLaugh = (t, k) => mcSit({ chest: [6 * k + Math.sin(t * 22) * 3 * k, 0, 0], head: [-6 * k + Math.sin(t * 22) * 3 * k, 0, 0], shoulder_L: [-12, 0, -2 + Math.sin(t * 22) * 3 * k], shoulder_R: [-12, 0, 2 - Math.sin(t * 22) * 3 * k] });
    shot(T('L21'), { cam: [cv(0, MH, front - 28, 7, 2.4, 28, 4), cv(1, MH, front - 28, 7, 2.1, 28, 3)],
      setup(c) { zoeSit({}, 1, c.t); setExpr(c, mc, 'smile'); },
      update(c, u, t) { zoeSit({}, 1, t); const k = seg(u, 0.3, 0.5); if (k > 0) setExpr(c, mc, 'happy'); mcLaugh(t, k); } });
    // ===== L22 "Not a small laugh. A full snort." punch-in + shake, hands slam over mouth
    const snortT = () => at('L22', 0.5);
    shot(T('L22'), {
      cam: [cv(0, MH, front - 30, 5, 1.9, 28, 3), cv(0.49, MH, front - 30, 5, 1.75, 28, 4), cv(0.56, [MH[0], MH[1] + 0.05, MH[2]], front - 30, 4, 1.25, 26, 9), cv(1, [MH[0], MH[1] + 0.05, MH[2]], front - 30, 4, 1.15, 26, 8)], ease: ease.lin,
      shake: (u, t) => (t > snortT() && t < snortT() + 0.45 ? 0.05 * (1 - (t - snortT()) / 0.45) : 0),
      update(c, u, t) {
        zoeSit({}, 1, t);
        if (t < snortT()) { setExpr(c, mc, 'happy'); mcLaugh(t, 1); }
        else { setExpr(c, mc, { eyes: 'wide', brows: 'raised', mouth: 'O' }); const k = ease.outQuint(clamp01((t - snortT()) / 0.18)); mcSit(blendPoses({}, POSES.bothHandsMouth, k)); c.look.flash = Math.max(0, 0.12 - (t - snortT()) * 0.5); }
      } });
    // ===== L23 "At a funeral. In the silent part." frozen wide, colour drains
    shot(T('L23'), { cam: [{ u: 0, pos: [-9.5, 6.6, 11.2], target: [-2.2, 2.2, 17.5], fov: 33, roll: -3 }, { u: 1, pos: [-8.7, 6.1, 12.6], target: [-2.2, 2.3, 17.5], fov: 31, roll: -2 }],
      setup(c) { setExpr(c, mc, { eyes: 'wide', brows: 'worried', mouth: 'O' }); mcSit(POSES.bothHandsMouth); },
      update(c, u) { c.look.sat = 1 - 0.3 * u; zoeSit({}, 1, c.t); } });

    // ===== L24 471 heads turn: MC's POV of the rows in front turning round, then the reverse wide
    shot(T('L24'), { cam: [{ u: 0, pos: [-2.15, 2.65, 17.85], target: [-1.2, 2.35, 8], fov: 42, roll: 2 }, { u: 1, pos: [-2.15, 2.6, 17.75], target: [-1.3, 2.4, 8], fov: 38, roll: 4 }],
      setup(c) { glare(L.L24.start + 0.25); mc.root.visible = false; c.look.sat = 0.8; },
      update(c, u, t) { namedGlare(t, L.L24.start + 0.3); c.look.sat = 0.8; zoeSit({}, 1, t); } });
    shot(at('L24', 0.55), { cam: [{ u: 0, pos: [0.3, 4.6, -1.8], target: [-1.6, 2.4, 14], fov: 34, roll: 5 }, { u: 1, pos: [0.2, 4.4, -0.6], target: [-1.6, 2.4, 14], fov: 30, roll: 3 }],
      setup(c) { mcSit(POSES.bothHandsMouth); c.look.sat = 0.85; },
      update(c, u, t) { namedGlare(t, L.L24.start + 0.3); zoeSit({}, 1, t); } });
    // ===== L25 "...and so does the 472nd." Zoe's head turns to you
    shot(T('L25'), { cam: [cv(0, ZC, 40, -8, 2.8, 30, -9), cv(1, ZC, 34, -6, 2.3, 30, -6)],
      setup(c) { setExpr(c, zoe, zoeBored); },
      update(c, u, t) { const k = ease.inOut(seg(u, 0.35, 0.7)); zoeSit({ head: [0, -22 * k, 6 - 6 * k], neck: [0, -8 * k, 0] }, 1, t); if (k > 0.8) setExpr(c, zoe, { eyes: 'half', brows: 'angry', mouth: 'flat' }); } });
    // ===== L26 she stops swinging her legs
    shot(T('L26'), { cam: [cv(0, LEGS, 30, 6, 2.1, 32, 6), cv(1, LEGS, 28, 6, 2.0, 32, 5)],
      update(c, u, t) { zoeSit({}, 1 - ease.out(seg(u, 0.2, 0.55)), t); } });
    // ===== L27 her mouth falls open
    shot(T('L27'), { cam: [cv(0, ZC, 15, 2, 1.9, 27, 5), cv(1, ZC, 12, 1, 1.5, 27, 7)],
      setup(c) { setExpr(c, zoe, { eyes: 'half', brows: 'neutral', mouth: 'flat' }); },
      update(c, u, t) { zoeSit({ head: [0, -22, 0], neck: [0, -8, 0] }, 0, t); if (u > 0.35) setExpr(c, zoe, { eyes: 'wide', brows: 'raised', mouth: 'O' }); } });
    // ===== L28 "...You can see me?" long lens from your seat
    shot(T('L28') - 0.2, { cam: [{ u: 0, pos: [-1.6, 3.55, 15], target: [ZC[0], ZC[1] - 0.3, ZC[2]], fov: 9, roll: -4 }, { u: 1, pos: [-1.5, 3.55, 14], target: [ZC[0], ZC[1] - 0.25, ZC[2]], fov: 8, roll: -3 }],
      setup(c) { setExpr(c, zoe, { eyes: 'wide', brows: 'raised', mouth: 'O' }); },
      update(c, u, t) { zoeSit({ chest: [12, -15, 0], head: [0, -10, 0], shoulder_R: [-75, -10, 0], elbow_R: [-10, 0, 0] }, 0, t); } });
    // ===== L29 "You can't answer."
    shot(T('L29') - 0.1, { cam: [cv(0, MH, front - 30, 4, 1.7, 26, -6), cv(1, MH, front - 30, 4, 1.6, 26, -5)],
      setup(c) { mc.root.visible = true; setExpr(c, mc, { eyes: 'wide', brows: 'worried', mouth: 'wavy', sweat: true }); },
      update(c, u, t) { mcSit({ head: [4, Math.sin(t * 9) * 6, 0], ...{ shoulder_R: [-40, 0, 16], elbow_R: [-100, 0, 0] } }); zoeSit({ head: [0, -22, 0] }, 0, t); } });
    // ===== L30 grandma (turned round) staring like she wants to bury you next
    shot(T('L30'), { cam: [{ u: 0, pos: [-0.35, 3.5, 2.75], target: [-3.4, 2.45, 0], fov: 26, roll: 8 }, { u: 1, pos: [-0.75, 3.35, 2.35], target: [-3.4, 2.45, 0], fov: 24, roll: 6 }], ease: ease.inOutSine,
      setup(c) { C.grandma.set('stare'); c.look.sat = 0.85; },
      update(c, u, t) { namedGlare(t, 0); zoeSit({ head: [0, -22, 0] }, 0, t); } });

    // ===== L31 hops off the coffin -> strides down the aisle -> grabs your shoulders
    const hopEnd = at('L31', 0.24), walkEnd = at('L31', 0.62);
    shot(T('L31'), { cam: [cv(0, [ZS.x, 2.9, ZS.z + 0.5], 35, 6, 5.0, 30, 4), cv(1, [ZS.x, 2.9, ZS.z + 0.9], 30, 6, 5.0, 30, 3)],
      setup(c) { setExpr(c, zoe, { eyes: 'open', brows: 'angry', mouth: 'flat' }); },
      update(c, u) {
        const k = seg(u, 0.15, 0.85), e = ease.inOut(k);
        const sitY = K.coffin.top - legLenZ;
        zoe.root.position.set(ZS.x, 0, ZS.z + e * 1.25); zoe.root.rotation.y = 0.1;
        zoe.rootY = THREE.MathUtils.lerp(sitY, K.stageY, e) + Math.sin(k * PI) * 0.45;
        pose(zoe, blendPoses(POSES.sit, { shoulder_L: [20, 0, 40], shoulder_R: [20, 0, -40], knee_L: [25, 0, 0], knee_R: [25, 0, 0] }, ease.out(seg(u, 0.1, 0.6))));
        if (u > 0.85) pose(zoe, blendPoses({ knee_L: [25, 0, 0], knee_R: [25, 0, 0], hip_L: [-20, 0, 0], hip_R: [-20, 0, 0] }, POSES.rest, seg(u, 0.85, 1)));
      } });
    shot(hopEnd, {
      update(c, u, t, s) {
        const z = 9 + (t - s.t0) * 3.0;
        zoe.root.position.set(-0.35, 0, z); zoe.root.rotation.y = 0; zoe.rootY = Math.abs(Math.cos(t * 9)) * 0.05;
        pose(zoe, over(walkCycle(t, 9), { chest: [6, 0, 0], head: [-4, 0, 0] }));
        s.cam = [{ u: 0, pos: [0.3, 1.8, z + 5.6], target: [-0.3, 2.6, z], fov: 36, roll: -6 }, { u: 1, pos: [0.3, 1.8, z + 5.6], target: [-0.3, 2.6, z], fov: 36, roll: -6 }];
      } });
    shot(walkEnd, { cam: [{ u: 0, pos: [-0.5, 3.7, 24.5], target: [-1.6, 2.5, 17.5], fov: 30, roll: 5 }, { u: 1, pos: [-0.6, 3.55, 23.4], target: [-1.65, 2.5, 17.5], fov: 29, roll: 4 }],
      setup(c) { mc.root.visible = true; setExpr(c, mc, { eyes: 'wide', brows: 'worried', mouth: 'wavy', sweat: true }); },
      update(c, u, t) {
        const k = ease.out(seg(u, 0, 0.45));
        zoe.root.position.set(THREE.MathUtils.lerp(-0.4, -1.12, k), 0, THREE.MathUtils.lerp(16.6, 17.55, k)); zoe.root.rotation.y = THREE.MathUtils.lerp(0, -PI / 2, k); zoe.rootY = 0;
        pose(zoe, blendPoses(walkCycle(t, 9), POSES.grabShoulders, k));
        const hk = ease.inOut(seg(u, 0.2, 0.6));
        mcSit({ head: [0, -50 * hk, 0], chest: [0, -10 * hk, 0] });
      } });

    // ===== L32-34 the cold
    const frostIn = (c, a) => { c.look.frost = a; c.look.sat = 1 - a * 0.25; };
    const mcCold = (t, amt) => mcSit({ head: [0, -40, Math.sin(t * 40) * 2.5 * amt], chest: [0, -8, Math.sin(t * 37) * 1.5 * amt], ...(amt > 0.5 ? { shoulder_L: [-30, 0, -8], shoulder_R: [-30, 0, 8], elbow_L: [-90, 0, 0], elbow_R: [-90, 0, 0] } : {}) });
    const zoeGrab = () => { zoe.root.position.set(-1.12, 0, 17.55); zoe.root.rotation.y = -PI / 2; zoe.rootY = 0; pose(zoe, POSES.grabShoulders); };
    const breath = (t, t0, amt) => {
      const k = ((t - t0) % 1.4) / 1.4, head = new THREE.Vector3(); mc.J.head.getWorldPosition(head);
      puff.position.set(head.x + 0.35 + k * 0.35, head.y + 0.25 + k * 0.15, head.z - 0.35 - k * 0.3); puff.scale.setScalar(0.3 + k * 0.7); puff.material.opacity = amt * (1 - k) * 0.85;
    };
    const showFlakes = (amt, t) => { const sh = new THREE.Vector3(); mc.J.chest.getWorldPosition(sh); flakes.forEach((f, i) => { f.position.copy(sh).add(f.userData.o).add(new THREE.Vector3(0, 0.45, 0)); f.scale.setScalar(f.userData.s * (0.6 + amt)); f.material.opacity = amt * (0.6 + 0.4 * Math.sin(t * 3 + i)); f.material.rotation = t * 0.5 + i; }); };
    const coldOff = () => { puff.material.opacity = 0; flakes.forEach(f => f.material.opacity = 0); };
    shot(T('L32'), { cam: [cv(0, MH, front + 32, 4, 1.45, 26, -3), cv(1, MH, front + 32, 4, 1.2, 26, -5)],
      setup(c) { mc.root.visible = true; setExpr(c, mc, { eyes: 'wide', brows: 'raised', mouth: 'o' }); zoeGrab(); },
      update(c, u, t) { zoeGrab(); mcCold(t, 0); frostIn(c, 0.35 * u); coldOff(); } });
    shot(T('L33'), { cam: [cv(0, MH, front + 26, 4, 1.35, 26, 4), cv(1, MH, front + 26, 4, 1.2, 26, 6)],
      shake: () => 0.012,
      setup(c) { setExpr(c, mc, { eyes: 'wide', brows: 'worried', mouth: 'wavy' }); },
      update(c, u, t) { zoeGrab(); mcCold(t, 1); frostIn(c, 0.35 + 0.45 * ease.out(u)); breath(t, c.L.L33.start, 1); showFlakes(0, t); } });
    shot(T('L34'), { cam: [cv(0, [-1.65, 2.6, 17.5], front - 20, 6, 3.6, 30, -5), cv(1, [-1.65, 2.6, 17.5], front - 24, 6, 3.2, 30, -3)],
      shake: () => 0.006,
      update(c, u, t) { zoeGrab(); mcCold(t, 1); frostIn(c, 0.6 - 0.2 * u); breath(t, c.L.L34.start, 0.8); showFlakes(ease.out(seg(u, 0, 0.3)), t); } });
    // ===== L35 "Oh, thank God," she whispers (over your shoulder)
    shot(T('L35'), { cam: [{ u: 0, pos: [-3.5, 3.75, 18.7], target: [-1.3, 3.05, 17.55], fov: 32, roll: 4 }, { u: 1, pos: [-3.4, 3.7, 18.55], target: [-1.3, 3.08, 17.55], fov: 30, roll: 3 }],
      setup(c) { mc.root.visible = true; setExpr(c, zoe, { eyes: 'closed', brows: 'worried', mouth: 'smile' }); coldOff(); },
      update(c, u, t) { zoeGrab(); pose(zoe, over(POSES.grabShoulders, { head: [-26, 0, 6], chest: [6, 0, 0] })); mcCold(t, 0.4); c.look.frost = 0.25; if (u > 0.45) setExpr(c, zoe, { eyes: 'open', brows: 'worried', mouth: 'smile' }); } });
    // ===== L36 "Because I need you to find out who killed me." your POV, slow ominous push, lights dim
    shot(T('L36'), { cam: [{ u: 0, pos: [-3.4, 2.75, 17.6], target: [-1.12, 3.0, 17.55], fov: 30, roll: 2 }, { u: 1, pos: [-2.7, 2.8, 17.58], target: [-1.12, 3.02, 17.55], fov: 26, roll: 9 }], ease: ease.inOutSine,
      setup(c) { mc.root.visible = false; setExpr(c, zoe, { eyes: 'open', brows: 'angry', mouth: 'flat' }); },
      update(c, u, t) { zoeGrab(); pose(zoe, over(POSES.grabShoulders, { head: [-28, 0, 0], chest: [6, 0, 0] })); mcCold(t, 0.3); mc.root.visible = false;
        c.look.exposure = 1 - 0.3 * u; c.look.sat = 0.85 - 0.2 * u; c.look.vig = 0.4 + 0.35 * u; c.look.frost = 0.2; crowd.material.uniforms.uDim.value = 1 - 0.4 * u; } });
    // ===== L37 "Okay. Something is seriously wrong here." whoosh out and up
    shot(T('L37'), { cam: [{ u: 0, pos: [-0.6, 3.6, 21.5], target: [-1.6, 2.6, 17.5], fov: 30, roll: 4 }, { u: 1, pos: [3.5, 12.5, 33], target: [-1.5, 2.0, 15], fov: 38, roll: -6 }], ease: ease.outQuint,
      setup(c) { mc.root.visible = true; setExpr(c, mc, { eyes: 'wide', brows: 'worried', mouth: 'wavy', sweat: true }); crowd.material.uniforms.uDim.value = 0.85; },
      update(c, u, t) { zoeGrab(); mcCold(t, 0.2); c.look.exposure = 0.85; c.look.sat = 0.8; } });
    // ===== L38 "Let's go back four days..." VHS rewind: everything plays backwards, title card, fade out
    shot(T('L38'), { cam: [{ u: 0, pos: [3.5, 12.5, 33], target: [-1.5, 2.0, 15], fov: 38, roll: -6 }, { u: 1, pos: [0, 9.5, 24], target: [0, 2.2, -2], fov: 40, roll: -3 }], ease: ease.inOut,
      setup(c) { crowd.material.uniforms.uDim.value = 1; },
      update(c, u, t, s) {
        c.look.rewind = 0.4 + 0.6 * Math.min(1, u * 2); c.look.sat = 0.5; c.look.exposure = 0.95;
        const z = 17.0 - u * 18;
        zoe.root.position.set(-0.4, 0, z); zoe.root.rotation.y = 0; zoe.rootY = 0; pose(zoe, walkCycle(-t * 1.6, 9));
        if (u > 0.3) { crowd.resetGlare(); crowdStand.resetGlare(); sadCrowd(); }
        mcSit({});
        const card = document.getElementById('card'); const k = seg(u, 0.35, 0.55); card.textContent = '4 DAYS EARLIER'; card.style.opacity = k; card.style.transform = `scale(${0.9 + 0.1 * ease.out(k)})`;
        c.look.fade = seg(t, timing.duration - 0.75, timing.duration - 0.05);
      } });

    // default look on every shot
    S.forEach(s => { const su = s.setup; s.setup = (c, sh) => { base(c); document.getElementById('card').style.opacity = 0; su && su(c, sh); }; });
    return S;
  });
}
