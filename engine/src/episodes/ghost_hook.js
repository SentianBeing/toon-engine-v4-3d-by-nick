// "What If Your Crush Became a Ghost Only You Could See?" - HOOK (funeral -> "let's go back four days")
// Everyone the camera can actually see is 3D: named cast = createPerson()/bestie/nerd rigs, the 472 mourners = Crowd3D.
// 2D is only used for text: subtitles, name tags over heads, counters, the title card.
import * as THREE from 'three';
import { buildChapel, seatPos, CHAPEL as K } from '../env/chapel.js';
import { Crowd3D } from '../env/crowd3d.js';
import { makeGhost } from '../fx/ghost.js';
import { Director, ease, seg, setExpr, pose, walkCycle, over, clamp01 } from '../director.js';
import { POSES, blendPoses, fitShins } from '../rig.js';
import { canvasTex, inkPath, curve, rand, resetSeed } from '../toon.js';
import { phoneProp } from '../characters/person.js';

const PI = Math.PI, D = THREE.MathUtils.degToRad;
const smooth = x => x * x * (3 - 2 * x);
const v3 = (a) => new THREE.Vector3(...a);

// Memorial photo matching the 3D Zoe (casual outfit): red hair, ahoge, navy headband, white blouse + blue bow,
// caught mid-blink with an awkward half smile ("I look like I'm being held hostage").
function zoePhoto(ctx, w, h) {
  const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#d7e2ef'); g.addColorStop(1, '#9fb2cc'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  const INK = '#1b2142', hair = '#f2621f', dark = '#c42a1c';
  const cx = w / 2, cy = h * 0.42, R = w * 0.29;
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  // hair behind the shoulders
  inkPath(ctx, [[cx - R * 1.2, cy - R * 0.3], [cx - R * 1.35, h * 0.95], [cx + R * 1.35, h * 0.95], [cx + R * 1.2, cy - R * 0.3]], { width: 6, color: INK, fill: dark, close: true });
  // blouse + bow
  inkPath(ctx, [[cx - R * 1.05, h], [cx - R * 0.85, cy + R * 1.15], [cx + R * 0.85, cy + R * 1.15], [cx + R * 1.05, h]], { width: 6, color: INK, fill: '#f8f8f4', close: true });
  inkPath(ctx, [[cx, cy + R * 1.3], [cx - R * 0.32, cy + R * 1.15], [cx - R * 0.32, cy + R * 1.5]], { width: 5, color: INK, fill: '#3a5bd8', close: true });
  inkPath(ctx, [[cx, cy + R * 1.3], [cx + R * 0.32, cy + R * 1.15], [cx + R * 0.32, cy + R * 1.5]], { width: 5, color: INK, fill: '#3a5bd8', close: true });
  inkPath(ctx, [[cx - R * 0.08, cy + R * 1.35], [cx - R * 0.2, cy + R * 2.0]], { width: 9, color: '#3a5bd8' });
  inkPath(ctx, [[cx + R * 0.08, cy + R * 1.35], [cx + R * 0.2, cy + R * 2.0]], { width: 9, color: '#3a5bd8' });
  // head
  ctx.fillStyle = '#f2f2ef'; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  // side locks framing the face
  for (const s of [-1, 1]) inkPath(ctx, [[cx + s * R * 0.78, cy - R * 0.55], [cx + s * R * 1.12, cy - R * 0.1], [cx + s * R * 1.2, cy + R * 1.2], [cx + s * R * 0.9, cy + R * 1.1], [cx + s * R * 0.82, cy + R * 0.2]], { width: 5, color: INK, fill: hair, close: true });
  // crown + spiky bangs
  ctx.fillStyle = hair; ctx.beginPath(); ctx.arc(cx, cy, R * 1.07, Math.PI * 1.0, Math.PI * 2.0); ctx.closePath(); ctx.fill(); ctx.stroke();
  for (let k = 0; k < 6; k++) { const x = cx - R * 0.85 + k * R * 1.7 / 5; inkPath(ctx, [[x - R * 0.2, cy - R * 0.3], [x, cy + R * 0.02 + (k % 2) * R * 0.06], [x + R * 0.2, cy - R * 0.3]], { width: 5, color: INK, fill: hair, close: true }); }
  ctx.fillStyle = hair; ctx.fillRect(cx - R * 0.95, cy - R * 0.45, R * 1.9, R * 0.2);
  // headband + ahoge
  ctx.strokeStyle = '#2a3157'; ctx.lineWidth = 11; ctx.beginPath(); ctx.arc(cx, cy + 4, R * 1.08, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
  inkPath(ctx, [[cx, cy - R * 1.05], [cx + R * 0.05, cy - R * 1.35], [cx + R * 0.22, cy - R * 1.4], [cx + R * 0.2, cy - R * 1.25]], { width: 7, color: dark });
  // mid-blink eyes (the problem) + one brow up
  for (const s of [-1, 1]) {
    const ex = cx + s * R * 0.32, ey = cy + R * 0.2;
    ctx.fillStyle = '#3a2d56'; ctx.beginPath(); ctx.ellipse(ex, ey + R * 0.03, R * 0.1, R * 0.05, 0, 0, Math.PI); ctx.fill();
    inkPath(ctx, [[ex - R * 0.16, ey], [ex + R * 0.16, ey + R * 0.01]], { width: 8, color: INK });
    inkPath(ctx, [[ex - R * 0.12, ey - R * (s > 0 ? 0.2 : 0.11)], [ex + R * 0.12, ey - R * (s > 0 ? 0.16 : 0.12)]], { width: 4, color: INK });
  }
  // forced, crooked smile
  inkPath(ctx, curve(t => [cx - R * 0.18 + t * R * 0.36, cy + R * 0.58 + Math.sin(t * 3.14) * R * 0.05 - t * R * 0.06], 10), { width: 6, color: INK, fill: '#8b1e2b', close: true });
  ctx.fillStyle = 'rgba(255,140,150,0.35)'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(cx + s * R * 0.55, cy + R * 0.42, R * 0.13, R * 0.07, 0, 0, 7); ctx.fill(); }
}

// ---------------------------------------------------------------- scene
export function buildEpisode(studio) {
  const env = buildChapel(studio, { portraitDraw: zoePhoto });

  // ---- named 3D cast (seat = [side,row,k]) ----
  const SEATS = { mom: [-1, 0, 0], grandma: [-1, 0, 1], brandon: [1, 2, 0], priya: [-1, 4, 0], chloe: [1, 4, 0], pizza: [1, 17, 0], mc: [-1, 10, 0], mcMom: [-1, 10, 1] };
  const cast = {};
  for (const id of ['mom', 'grandma', 'brandon', 'priya', 'chloe', 'pizza', 'mcMom', 'priest']) cast[id] = studio.add(id, { id });
  cast.mc = studio.add('nerd', { id: 'mc' });
  const zoe = studio.add('cheerleader_casual', { id: 'zoe' });
  makeGhost(zoe, { opacity: 0.86 });
  for (const ch of [...Object.values(cast), zoe]) { ch.anim = null; ch.root.children.forEach(o => { if (o.material === studio.shadowMat) o.visible = false; }); }
  // Priya holds her phone; seated cast gets shins that reach the floor
  let pph = cast.priya.props.R; if (!pph) { pph = phoneProp(); cast.priya.J.wrist_R.add(pph); cast.priya.props.R = pph; } pph.position.set(0, -0.12, 0.05); pph.rotation.x = -0.4;
  for (const id in SEATS) fitShins(cast[id], K.seatY);

  // ---- 3D crowd: every pew seat that isn't a named character + standing mourners at the back and sides ----
  const reserved = new Set(Object.values(SEATS).map(s => s.join(',')));
  resetSeed(99);
  const pick = (a) => a[Math.floor(rand() * a.length)];
  const seated = [];
  for (let r = 0; r < K.rows; r++) for (const s of [-1, 1]) for (let k = 0; k < K.seats; k++) {
    if (reserved.has(`${s},${r},${k}`)) continue;
    const p = seatPos(s, r, k);
    let v;
    if (s === 1 && r >= 3 && r <= 5) v = pick(['swimF', 'swimM', 'swimF']);
    else if (r <= 1) v = pick(['elderF', 'elderM', 'dressNavy', 'suitTall', 'bigSuit', 'cardigan']);
    else if (r <= 13) v = pick(['studentM', 'studentHood', 'dress', 'cardigan', 'suitTie', 'suitRed', 'dress']);
    else v = pick(['suitTie', 'dressNavy', 'bigSuit', 'studentM', 'dress', 'elderM', 'suitTall']);
    seated.push({ key: `${s},${r},${k}`, x: p.x + (rand() - 0.5) * 0.06, z: p.z + (rand() - 0.5) * 0.04, variant: v, cry: rand() < 0.14 });
  }
  const standing = [];
  for (let row = 0; row < 5; row++) for (let i = 0; i < 22; i++) {
    const x = -12 + i * (24 / 21); if (Math.abs(x) < 1.4) continue;
    standing.push({ x: x + (rand() - 0.5) * 0.3, z: 32.8 + row * 1.25 + (rand() - 0.5) * 0.3, variant: pick(['suitTie', 'dress', 'studentM', 'dressNavy', 'studentHood', 'suitRed', 'cardigan']), cry: rand() < 0.1 });
  }
  const NAMED = Object.keys(cast).length;
  for (const s of [-1, 1]) for (const xo of [11.0, 13.3]) for (let z = 1; z < 31.5; z += 1.5) {
    if (standing.length + seated.length + NAMED >= 471) break;
    standing.push({ x: s * xo + (rand() - 0.5) * 0.2, z: z + (rand() - 0.5) * 0.3, variant: pick(['suitTie', 'dress', 'studentM', 'cardigan', 'suitTall']), facing: s * 0.35 });
  }
  const crowd = new Crowd3D(seated, { posture: 'sit', seatY: K.seatY, seed: 3 });
  const crowdStand = new Crowd3D(standing, { posture: 'stand', seed: 5 });
  env.root.add(crowd.group, crowdStand.group);
  console.log('people in the chapel:', seated.length + standing.length + NAMED, '+ Zoe');

  // Priya's phone screen (the group chat) for the insert
  const phoneTex = canvasTex(360, 640, (ctx, w, h) => {
    ctx.fillStyle = '#14161f'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#f3f4f8'; ctx.fillRect(14, 40, w - 28, h - 70);
    ctx.fillStyle = '#20232f'; ctx.font = 'bold 24px Segoe UI, Arial'; ctx.fillText('the girls 🖤', 30, 80);
    const msgs = [['Mia', 'i literally cant stop crying', 0], ['Priya', 'me neither', 1], ['Mia', 'her mom picked THAT photo??', 0], ['Mia', 'she looks like a hostage', 0], ['Priya', 'zoe would be SO mad lol', 1], ['Priya', '😭😭😭', 1]];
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
  pph.userData.screen.material = new THREE.MeshBasicMaterial({ map: phoneTex });
  // Brandon's phone glows
  const bScreen = cast.brandon.props.R.userData.screen; bScreen.material = new THREE.MeshBasicMaterial({ map: canvasTex(180, 320, (ctx, w, h) => { ctx.fillStyle = '#0f1420'; ctx.fillRect(0, 0, w, h); for (let i = 0; i < 6; i++) { ctx.fillStyle = ['#e9455a', '#4b7bf0', '#f2b33d'][i % 3]; ctx.fillRect(14, 20 + i * 50, w - 28, 38); } }) });

  // breath puff + frost crystals (2D sprites)
  const puffTex = canvasTex(256, 256, (ctx, w, h) => { const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); g.addColorStop(0, 'rgba(235,245,255,0.85)'); g.addColorStop(1, 'rgba(235,245,255,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); });
  const puff = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, transparent: true, depthWrite: false, opacity: 0 })); env.root.add(puff);
  const flakeTex = canvasTex(128, 128, (ctx) => { for (let k = 0; k < 6; k++) { const a = k / 6 * PI * 2; inkPath(ctx, [[64, 64], [64 + Math.cos(a) * 54, 64 + Math.sin(a) * 54]], { width: 7, color: '#dff2ff' }); inkPath(ctx, [[64 + Math.cos(a) * 30, 64 + Math.sin(a) * 30], [64 + Math.cos(a + 0.5) * 44, 64 + Math.sin(a + 0.5) * 44]], { width: 5, color: '#dff2ff' }); } });
  const flakes = [];
  resetSeed(5);
  for (let i = 0; i < 14; i++) { const f = new THREE.Sprite(new THREE.SpriteMaterial({ map: flakeTex, transparent: true, depthWrite: false, opacity: 0 })); f.userData.o = new THREE.Vector3((rand() - 0.5) * 0.9, (rand() - 0.3) * 0.7, (rand() - 0.5) * 0.6); f.userData.s = 0.06 + rand() * 0.08; env.root.add(f); flakes.push(f); }

  let ph = document.getElementById('phone');
  if (!ph) { ph = document.createElement('img'); ph.id = 'phone'; document.body.appendChild(ph); }
  ph.src = phoneTex.userData.canvas.toDataURL();
  Object.assign(ph.style, { position: 'absolute', left: '70%', top: '12%', height: '70%', borderRadius: '3.5vh', border: '1.2vh solid #0b0b12', boxShadow: '0 1.5vh 0 rgba(0,0,0,.45)', opacity: 0, pointerEvents: 'none' });
  return { env, cast, zoe, crowd, crowdStand, SEATS, puff, flakes };
}

// ---------------------------------------------------------------- shots
export function makeDirector(studio, timing) {
  const X = buildEpisode(studio);
  const { env, cast, zoe, crowd, crowdStand, SEATS, puff, flakes } = X;
  env.addCrowd({ mesh: new THREE.Group(), update: (t) => { crowd.update(t); crowdStand.update(t); } });
  const { mc, mom, grandma, brandon, priya, pizza, mcMom, priest, chloe } = cast;

  return new Director(studio, timing, (ctx) => {
    ctx.env = env; ctx.lipTarget = zoe;
    const { L } = ctx;
    const phoneEl = () => document.getElementById('phone');
    const T = id => L[id].start - 0.08, E = id => L[id].end;
    const at = (id, f) => L[id].start + (L[id].end - L[id].start) * f;
    const legLen = ch => ch.p.thigh + ch.p.shin + ch.p.ankleH;
    const legLenZ = legLen(zoe);

    // ---------- seated cast
    const seatV = id => seatPos(...SEATS[id]);
    const sit = (ch, id, extra = {}) => {
      const s = seatV(id); ch.root.visible = true;
      ch.root.position.set(s.x, 0, s.z + 0.05); ch.root.rotation.y = PI; ch.rootY = K.seatY - legLen(ch);
      pose(ch, over(POSES.sit, extra));
    };
    const MCPOS = () => { const p = seatV('mc'); return new THREE.Vector3(p.x, 2.5, p.z); };
    // twist a seated character's spine/neck/head to look at a world point (k = 0..1)
    const lookAt = (ch, target, k = 1) => {
      const p = ch.root.position, dx = target.x - p.x, dz = target.z - p.z;
      const ry = ch.root.rotation.y, lx = dx * Math.cos(-ry) + dz * Math.sin(-ry), lz = -dx * Math.sin(-ry) + dz * Math.cos(-ry);
      let a = THREE.MathUtils.radToDeg(Math.atan2(lx, lz)) * k;
      return { spine: [-4, a * 0.18, 0], chest: [0, a * 0.22, 0], neck: [0, a * 0.2, 0], head: [-4, a * 0.4, 0] };
    };
    const headPos = (ch, up = 0) => { const v = new THREE.Vector3(); ch.J.head.getWorldPosition(v); v.y += ch.p.headR * 0.92 + up; return v; };
    const tag = (c, key, ch, text, sub, t0, cls = '', up = 0.75) => c.labels.push({ key, at: () => headPos(ch, ch.p.headR + up), text, sub, t0, cls });
    const screenTag = (c, key, nx, ny, text, sub, t0, cls = '') => c.labels.push({ key, at: () => new THREE.Vector3(nx, ny, 0.5).unproject(studio.camera), text, sub, t0, cls });

    // character states ------------------------------------------------
    const momCry = (c, t, k = 1) => { sit(mom, 'mom', { ...POSES.bothHandsMouth, head: [10 + Math.sin(t * 9) * 3 * k, 0, 4], chest: [6 + Math.sin(t * 9) * 2 * k, 0, 0], shoulder_L: [-62, 0, -18 + Math.sin(t * 9) * 2], shoulder_R: [-62, 0, 18 - Math.sin(t * 9) * 2] }); setExpr(c, mom, { eyes: 'closed', brows: 'worried', mouth: 'frown', tears: true }); };
    const grandmaSad = (c, t) => { sit(grandma, 'grandma', { shoulder_L: [-30, 0, -6], shoulder_R: [-30, 0, 6], elbow_L: [-60, 0, 0], elbow_R: [-60, 0, 0], head: [5 + Math.sin(t * 0.8) * 2, 6, 0] }); setExpr(c, grandma, { eyes: 'open', brows: 'worried', mouth: 'frown', tears: 0.5 }); };
    const pizzaSob = (c, t) => { const sh = Math.sin(t * 13); sit(pizza, 'pizza', { shoulder_R: [-70, 0, 20], elbow_R: [-120 + sh * 8, 0, 0], shoulder_L: [-20, 0, -10], elbow_L: [-50, 0, 0], head: [-18 + sh * 4, 0, sh * 3], chest: [-6 + sh * 3, 0, 0] }); setExpr(c, pizza, { eyes: 'closed', brows: 'worried', mouth: 'O', tears: true }); };
    const brandonPhone = (c, t) => { sit(brandon, 'brandon', { shoulder_R: [-52, 0, 14], elbow_R: [-100 + Math.sin(t * 2) * 2, 0, 0], shoulder_L: [-28, 0, -8], elbow_L: [-70, 0, 0], head: [9, 0, 0], wrist_R: [10, 0, 0] }); setExpr(c, brandon, { eyes: 'half', brows: 'neutral', mouth: 'flat', look: { x: 0, y: -1 } }); };
    const priyaPhone = (c, t) => { sit(priya, 'priya', { shoulder_R: [-48, 0, 12], elbow_R: [-100, 0, 0], shoulder_L: [-30, 0, -8], elbow_L: [-70, 0, 0], head: [4, 0, 4] }); setExpr(c, priya, { eyes: 'open', brows: 'worried', mouth: 'frown', look: { x: 0, y: -1 } }); };
    const chloeSad = (c) => { sit(chloe, 'chloe', { head: [4, 0, -4], shoulder_L: [-30, 0, -4], shoulder_R: [-30, 0, 4], elbow_L: [-55, 0, 0], elbow_R: [-55, 0, 0] }); setExpr(c, chloe, { eyes: 'closed', brows: 'worried', mouth: 'frown', tears: 0.6 }); };
    const mcMomIdle = (c) => { sit(mcMom, 'mcMom', { head: [4, 0, 0], shoulder_L: [-30, 0, -4], shoulder_R: [-30, 0, 4], elbow_L: [-55, 0, 0], elbow_R: [-55, 0, 0] }); setExpr(c, mcMom, 'sad'); };
    const priestTalk = (c, t, talk = true) => {
      priest.root.visible = true; priest.root.position.set(K.lectern.x - 0.05, 0, K.lectern.z - 0.85); priest.root.rotation.y = 0.35; priest.rootY = K.stageY;
      const g = Math.sin(t * 1.7);
      pose(priest, { shoulder_L: [-48, 0, -6], elbow_L: [-40, 0, 0], shoulder_R: [-30 - 25 * Math.max(0, g), 0, 10], elbow_R: [-60 - 30 * Math.max(0, g), 0, 0], head: [6 + Math.sin(t * 3.1) * 3, Math.sin(t * 0.7) * 10, 0] });
      setExpr(c, priest, { eyes: 'half', brows: 'worried', mouth: 'flat' });
      priest.lipSync = talk ? 0.3 + 0.3 * Math.max(0, Math.sin(t * 11) * Math.sin(t * 3.3)) : null;
    };
    const mcSit = (extra = {}) => sit(mc, 'mc', extra);
    // everyone in their default funeral state
    const funeral = (c, t) => { momCry(c, t); grandmaSad(c, t); pizzaSob(c, t); brandonPhone(c, t); priyaPhone(c, t); chloeSad(c); mcMomIdle(c); priestTalk(c, t); };
    // glare: crowd wave + the named cast turning round to stare at you
    const glareStart = () => L.L24.start + 0.25;
    const ensureGlare = () => { if (crowd._g === glareStart()) return; resetSeed(777); crowd.glareAt(MCPOS(), glareStart()); crowdStand.glareAt(MCPOS(), glareStart()); crowd._g = glareStart(); };
    const noGlare = () => { if (crowd._g == null) return; crowd.resetGlare(); crowdStand.resetGlare(); crowd._g = null; };
    const castGlare = (c, t, t0) => {
      ensureGlare();
      const tg = MCPOS();
      const turn = (ch, id, delay, extraFace = {}) => { const k = smooth(clamp01((t - t0 - delay) / 0.35)); sit(ch, id, lookAt(ch, tg, k)); if (k > 0.3) setExpr(c, ch, { eyes: 'half', brows: 'angry', mouth: 'flat', ...extraFace }); };
      turn(mom, 'mom', 0.25, { tears: true }); turn(grandma, 'grandma', 0.3, { eyes: 'wide', mouth: 'frown' }); turn(brandon, 'brandon', 0.45); turn(priya, 'priya', 0.2, { eyes: 'wide', mouth: 'o' });
      turn(chloe, 'chloe', 0.15); turn(pizza, 'pizza', 0.6, { tears: true }); turn(mcMom, 'mcMom', 0.05, { eyes: 'wide', brows: 'angry', mouth: 'O' });
      const pk = smooth(clamp01((t - t0 - 0.1) / 0.3)); priestTalk(c, t, t < t0); if (pk > 0) { priest.basePose = { ...priest.basePose, head: [4, -24 * pk, 0] }; pose(priest, priest.basePose); setExpr(c, priest, { eyes: 'wide', brows: 'angry', mouth: 'flat' }); }
    };

    // ---------- Zoe (ghost)
    const ZS = { x: 0.35, z: -4.78 };            // sitting spot on the coffin edge
    const zoeSit = (extra = {}, swing = 0, t = 0) => {
      zoe.root.visible = true; zoe.root.position.set(ZS.x, 0, ZS.z); zoe.root.rotation.y = 0.1; zoe.rootY = K.coffin.top - legLenZ;
      const sw = Math.sin(t * 5.2) * 22 * swing;
      pose(zoe, over(POSES.sit, { knee_L: [70 + sw, 0, 0], knee_R: [70 - sw, 0, 0], shoulder_L: [-8, 0, 14], shoulder_R: [-8, 0, -14], elbow_L: [-20, 0, 0], elbow_R: [-20, 0, 0], ...extra }));
    };
    const ZP = { x: 2.5, z: -3.3 }, ZROT = 2.45;  // by the coffin, facing the portrait
    const zoeByPhoto = (extra = {}, rot = ZROT) => { zoe.root.visible = true; zoe.root.position.set(ZP.x, 0, ZP.z); zoe.root.rotation.y = rot; zoe.rootY = K.stageY; pose(zoe, over(POSES.crossArms, extra)); };
    const zoeAnnoyed = { eyes: 'half', brows: 'angry', mouth: 'flat' }, zoeBored = { eyes: 'half', brows: 'neutral', mouth: 'flat' };
    const hideZoe = () => { zoe.root.visible = false; };

    const cv = (u, tg, yaw, pitch, size, fov = 28, roll = 0) => {
      const d = size / 2 / Math.tan(D(fov) / 2), y = D(yaw), p = D(pitch);
      return { u, pos: [tg[0] + d * Math.sin(y) * Math.cos(p), tg[1] + d * Math.sin(p), tg[2] + d * Math.cos(y) * Math.cos(p)], target: tg, fov, roll };
    };
    const HP = (ch) => headPos(ch).toArray();
    const HEAD = { stage: K.stageY + 3.09, coffin: K.coffin.top + 1.3 };
    const ZH = [ZP.x, HEAD.stage, ZP.z], ZC = [ZS.x, HEAD.coffin, ZS.z];
    const PORT = [K.easel.x - 0.11, K.stageY + 2.6, K.easel.z + 0.3];
    const front = 180;
    // pre-pose everybody once so head positions are known for framing
    const c0 = { ...ctx, exprCache: new Map(), labels: [] }; funeral(c0, 0); mcSit(); studio.scene.updateMatrixWorld(true);
    const MH = HP(mc);
    const H = { mom: HP(mom), grandma: HP(grandma), brandon: HP(brandon), priya: HP(priya), pizza: HP(pizza), chloe: HP(chloe), mcMom: HP(mcMom), priest: HP(priest) };

    // camera in the gap in front of a seated character's row (nothing between lens and face).
    // dir = -1: character faces the stage (-Z); +1: turned round toward the back.
    const faceCam = (h, dir, { d = 1.6, side = 0.45, up = -0.02, tUp = -0.1, tSide = 0.15, fov = 36, roll = 0, push = 0.18, rollEnd = null } = {}) => [
      { u: 0, pos: [h[0] + side, h[1] + up, h[2] + dir * d], target: [h[0] + side * tSide, h[1] + tUp - 0.28, h[2]], fov: fov + 16, roll },
      { u: 1, pos: [h[0] + side * 0.9, h[1] + up, h[2] + dir * (d - push)], target: [h[0] + side * tSide, h[1] + tUp - 0.28, h[2]], fov: fov + 14, roll: rollEnd ?? roll }];
    const front2 = (id, n = 3) => { const [sd, r, k] = SEATS[id]; const out = []; for (let j = Math.max(0, k - 1); j <= k + n - 2; j++) out.push(`${sd},${r - 1},${j}`); return out; };
    const S = [];
    const shot = (t0, o) => { S.push({ t0, ...o }); };
    const sobShake = (u, t) => 0.008 + 0.01 * Math.max(0, Math.sin(t * 13));

    // ===== L01 "472." high crane over the congregation, number counts up
    shot(0, { cam: [{ u: 0, pos: [-2, 14.5, 42], target: [0, 1.5, -2], fov: 40, roll: -3 }, { u: 1, pos: [0, 10.5, 28], target: [0, 2.0, -4], fov: 38, roll: -1 }], ease: ease.out,
      setup(c) { hideZoe(); }, update(c, u, t) { funeral(c, t); mcSit(); setExpr(c, mc, 'sad');
        const k = clamp01((t - 0.55) / 1.3); if (t > 0.5) c.subText = String(Math.round(472 * (1 - (1 - k) ** 3))) + (k >= 1 ? '.' : ''); } });
    // ===== L02 dolly down the aisle toward the coffin
    shot(T('L02'), { cam: [{ u: 0, pos: [0.15, 2.9, 31], target: [0, 2.3, -4], fov: 34, roll: 1.5 }, { u: 1, pos: [0.1, 3.0, 20.5], target: [0, 2.3, -5], fov: 31, roll: 0.5 }], ease: ease.lin,
      update(c, u, t) { funeral(c, t); mcSit(); } });
    // ===== L03 her whole school: telephoto truck across the student rows (3D faces)
    shot(T('L03'), { cam: [{ u: 0, pos: [-9.0, 4.4, -6.5], target: [-7.0, 2.3, 10], fov: 19 }, { u: 1, pos: [-4.0, 4.4, -6.5], target: [-4.2, 2.3, 10], fov: 19 }], ease: ease.lin,
      update(c, u, t) { funeral(c, t); mcSit(); } });
    // ===== L04 her swim team (Chloe among them)
    shot(T('L04'), { hide: front2('chloe', 4), cam: faceCam([H.chloe[0] + 0.6, H.chloe[1] - 0.1, H.chloe[2]], -1, { d: 1.7, side: -0.5, up: 0.13, tUp: -0.2, tSide: 0, fov: 48, roll: 1.5 }), ease: ease.lin,
      update(c, u, t) { funeral(c, t); screenTag(c, 'swim', 0.0, 0.62, 'SWIM TEAM', '', T('L04') + 0.1); } });
    // ===== L05 grandma flew in from Seoul
    shot(T('L05'), { cam: faceCam([H.grandma[0] + 0.5, H.grandma[1], H.grandma[2]], -1, { d: 2.3, side: 0.2, up: -0.12, tSide: 0, fov: 34, roll: 2 }),
      update(c, u, t) { funeral(c, t); screenTag(c, 'gma', -0.45, 0.55, 'GRANDMA', 'flew in from Seoul ✈', T('L05') + 0.35); } });
    // ===== L06a back rows pan to the pizza guy
    shot(T('L06'), { cam: [{ u: 0, pos: [8.5, 3.9, 21.5], target: [-3, 2.4, 29.5], fov: 30, roll: -1 }, { u: 1, pos: [H.pizza[0] + 2.4, 4.4, H.pizza[2] - 3.2], target: [H.pizza[0], H.pizza[1] - 0.2, H.pizza[2]], fov: 30, roll: -3 }], ease: ease.inOutSine,
      update(c, u, t) { funeral(c, t); } });
    // ===== L06b crying harder than anyone (wailing, tissue, shake) + name tag
    shot(at('L06', 0.5), { hide: front2('pizza'), cam: faceCam(H.pizza, -1, { up: -0.02, side: -0.5, fov: 36, roll: -5, rollEnd: -3 }), shake: sobShake,
      update(c, u, t) { funeral(c, t); screenTag(c, 'sal', 0.5, 0.5, 'SAL', 'pizza guy · every Friday 🍕', at('L06', 0.55), 'warn'); } });

    // ===== L07 reveal: start on the portrait, pull back past Zoe (arms crossed, studying it)
    shot(T('L07'), { cam: [cv(0, PORT, 25, 0, 2.6, 26, 1), cv(0.5, [PORT[0] - 0.3, 3.3, PORT[2] + 0.4], 0, 6, 3.8, 28, 1), cv(1, [(ZP.x + PORT[0]) / 2, 3.3, (ZP.z + PORT[2]) / 2], -40, 8, 5.2, 30, 2)], ease: ease.inOutSine,
      setup(c) { setExpr(c, zoe, zoeBored); }, update(c, u, t) { funeral(c, t); zoeByPhoto({ head: [4 + Math.sin(t) * 2, 0, 6] }); } });
    // ===== L08 "...is Zoe Park." low angle, she turns her head to us + ghost name tag
    shot(T('L08') - 0.25, { cam: [cv(0, [ZP.x, 3.2, ZP.z], 92, -10, 4.4, 30, -6), cv(1, [ZP.x, 3.35, ZP.z], 96, -8, 3.6, 30, -4)], ease: ease.out,
      setup(c) { setExpr(c, zoe, zoeBored); },
      update(c, u, t) { funeral(c, t); const k = ease.inOut(seg(u, 0.25, 0.75)); zoeByPhoto({ head: [0, -10 * k, 4] }, ZROT - 1.05 * k); tag(c, 'zoe', zoe, 'ZOE PARK', '(deceased)', T('L08') + 0.25, 'ghost', 0.4); } });

    // ===== L09 insert on the bad photo, then Zoe complaining
    shot(T('L09'), { cam: [cv(0, [PORT[0], PORT[1] + 0.2, PORT[2]], 22, 2, 1.5, 26, 2), cv(1, [PORT[0], PORT[1] + 0.25, PORT[2]], 18, 2, 1.15, 26, 1)], ease: ease.out,
      setup(c) { setExpr(c, zoe, zoeAnnoyed); }, update(c, u, t) { funeral(c, t); zoeByPhoto(); } });
    shot(at('L09', 0.42), { cam: [cv(0, [ZP.x + 0.2, 3.25, ZP.z - 0.2], 70, 4, 3.4, 30, -2), cv(1, [ZP.x + 0.2, 3.3, ZP.z - 0.2], 62, 4, 3.0, 30, -1)],
      setup(c) { setExpr(c, zoe, zoeAnnoyed); },
      update(c, u, t) { funeral(c, t); const k = ease.out(seg(u, 0.1, 0.4)); zoeByPhoto(blendPoses(POSES.crossArms, over(POSES.presentPhoto, { head: [0, -25, 0] }), k), 1.5); } });
    // ===== L10 "half closed... held hostage": close-up, then the photo with a tag
    shot(T('L10'), { cam: [cv(0, ZH, 55, 3, 2.0, 28, 3), cv(1, ZH, 50, 3, 1.8, 28, 2)],
      setup(c) { setExpr(c, zoe, { eyes: 'half', brows: 'worried', mouth: 'flat' }); },
      update(c, u, t) { funeral(c, t); zoeByPhoto(over(POSES.shrug, { head: [2, -10, 6] }), 1.05); } });
    shot(at('L10', 0.55), { cam: [cv(0, [PORT[0], PORT[1] + 0.25, PORT[2]], 15, 1, 1.25, 26, -4), cv(1, [PORT[0], PORT[1] + 0.25, PORT[2]], 12, 1, 1.0, 26, -6)], ease: ease.out,
      update(c, u, t) { funeral(c, t); zoeByPhoto(); c.labels.push({ key: 'hostage', at: () => new THREE.Vector3(PORT[0] + 0.15, PORT[1] - 0.55, PORT[2] + 0.3), text: 'HOSTAGE ENERGY', sub: '', t0: at('L10', 0.6), cls: 'warn', rot: -6 }); } });
    // ===== L11 "My mom picked this?" over Zoe's shoulder down to mom sobbing (3D)
    shot(T('L11'), { cam: [{ u: 0, pos: [2.6, 5.0, -5.4], target: [H.mom[0] + 0.4, H.mom[1] - 0.2, H.mom[2]], fov: 34, roll: -3 }, { u: 1, pos: [2.5, 4.9, -5.1], target: [H.mom[0] + 0.4, H.mom[1] - 0.2, H.mom[2]], fov: 32, roll: -2 }],
      setup(c) { setExpr(c, zoe, { eyes: 'wide', brows: 'raised', mouth: 'o' }); },
      update(c, u, t) { funeral(c, t); zoe.root.visible = true; zoe.root.position.set(1.0, 0, -2.9); zoe.root.rotation.y = -0.83; zoe.rootY = K.stageY; pose(zoe, over(POSES.handsHips, { head: [10, 0, -8] })); } });

    // ===== L12 "Nobody reacts." high wide from behind the coffin
    shot(T('L12'), { cam: [{ u: 0, pos: [-1.8, 6.4, -9.2], target: [0.5, 2.0, 8], fov: 42, roll: 1 }, { u: 1, pos: [-1.2, 6.0, -8.4], target: [0.5, 2.0, 8], fov: 40, roll: 0.5 }],
      setup(c) { setExpr(c, zoe, zoeAnnoyed); },
      update(c, u, t) { funeral(c, t); zoe.root.visible = true; zoe.root.position.set(2.0, 0, -3.3); zoe.root.rotation.y = 0.2; zoe.rootY = K.stageY; pose(zoe, POSES.handsHips); } });
    // ===== L13 the priest keeps talking (3D, gesturing)
    shot(T('L13'), { cam: [cv(0, [H.priest[0], H.priest[1] - 0.5, H.priest[2]], 30, -6, 3.0, 28, -2), cv(1, [H.priest[0], H.priest[1] - 0.4, H.priest[2]], 20, -5, 2.5, 28, -1)],
      setup() { hideZoe(); }, update(c, u, t) { funeral(c, t); } });
    // ===== L14 her mom keeps crying
    shot(T('L14'), { cam: faceCam(H.mom, -1, { d: 1.8, side: 0.5, up: -0.32, tUp: -0.2, fov: 34, roll: 2 }), shake: sobShake,
      update(c, u, t) { funeral(c, t); screenTag(c, 'mom', -0.5, 0.55, 'MRS. PARK', "Zoe's mom", T('L14') + 0.2); } });
    // ===== L15 Brandon keeps checking his phone
    shot(T('L15'), { hide: front2('brandon'), cam: faceCam([H.brandon[0], H.brandon[1] - 0.25, H.brandon[2]], -1, { side: -0.5, up: 0.18, tUp: -0.2, fov: 40, roll: -3 }),
      update(c, u, t) { funeral(c, t); screenTag(c, 'brandon', 0.45, 0.55, 'BRANDON', 'the ex · still scrolling', at('L15', 0.25)); } });

    // ===== L16 Zoe walks down the aisle waving in faces (camera dollies backwards ahead of her)
    const walkZ = (t, t0, z0, speed) => z0 + (t - t0) * speed;
    shot(T('L16'), {
      setup(c) { setExpr(c, zoe, { eyes: 'open', brows: 'raised', mouth: 'smile' }); },
      update(c, u, t, s) {
        funeral(c, t); mcSit();
        const z = walkZ(t, s.t0, -1.2, 1.35);
        zoe.root.visible = true; zoe.root.position.set(0.15, 0, z); zoe.root.rotation.y = 0.0; zoe.rootY = Math.abs(Math.cos(t * 6)) * 0.035;
        const wv = Math.sin(t * 11);
        pose(zoe, over(walkCycle(t), { shoulder_L: [-78, 0, 38 + wv * 18], elbow_L: [-15, 0, wv * 20], head: [0, 28, 0] }));
        s.cam = [cv(0, [0.2, 2.7, z], -8, 6, 4.4, 33, 2), cv(1, [0.2, 2.7, z], -8, 6, 4.4, 33, 2)];
      } });
    // ===== L17 "Nothing." hand waving in front of Brandon's face, he keeps scrolling
    shot(T('L17') - 0.15, { hide: front2('brandon'), cam: faceCam([H.brandon[0] - 0.5, H.brandon[1] - 0.15, H.brandon[2]], -1, { d: 2.0, side: 0.8, up: 0.03, tUp: -0.1, tSide: 0, fov: 44, roll: 3 }),
      setup(c) { setExpr(c, zoe, { eyes: 'half', brows: 'raised', mouth: 'flat' }); },
      update(c, u, t) { funeral(c, t); const b = seatV('brandon'); zoe.root.visible = true; zoe.root.position.set(b.x - 1.15, 0, b.z - 0.45); zoe.root.rotation.y = PI / 2 + 0.25; zoe.rootY = 0; const wv = Math.sin(t * 12);
        pose(zoe, { shoulder_R: [-84, 0, 6 + wv * 14], elbow_R: [-10, 0, wv * 22], head: [6, 0, 0], shoulder_L: [0, 0, 6] }); } });
    // ===== L18 leaning over Priya's shoulder, then the phone insert
    const pz = seatV('priya');
    const zoeLean = (u) => { zoe.root.visible = true; zoe.root.position.set(pz.x + 1.15, 0, pz.z + 0.95); zoe.root.rotation.y = -2.25; zoe.rootY = 0; pose(zoe, blendPoses(POSES.rest, POSES.leanOver, ease.out(seg(u, 0, 0.35)))); };
    shot(T('L18'), { hide: front2('priya'), cam: faceCam([H.priya[0] + 0.5, H.priya[1], H.priya[2] + 0.2], -1, { d: 2.5, side: -0.7, up: -0.72, tUp: -0.1, tSide: 0, fov: 44, roll: 2 }),
      setup(c) { setExpr(c, zoe, { eyes: 'open', brows: 'neutral', mouth: 'o' }); },
      update(c, u, t) { funeral(c, t); zoeLean(u); screenTag(c, 'priya', -0.5, 0.55, 'PRIYA', "Zoe's best friend", T('L18') + 0.6); } });
    shot(at('L18', 0.6), { hide: front2('priya'), cam: faceCam([H.priya[0] + 0.5, H.priya[1], H.priya[2] + 0.2], -1, { d: 2.3, side: -0.7, up: -1.0, tSide: 0, fov: 42, roll: 2 }),
      update(c, u, t, s) {
        funeral(c, t); zoeLean(1);
        const ph = phoneEl(); const k = clamp01((t - s.t0) / 0.25), out = clamp01((t - (at('L19', 0) - 0.15)) / 0.2);
        ph.style.opacity = k * (1 - out); ph.style.transform = `translate(-50%, ${(1 - ease.out(k)) * 40}%) rotate(${-4 + 2 * Math.sin(t)}deg)`;
        if (false) {
        // Zoe's POV over Priya's shoulder, looking down at the phone
        const sp = new THREE.Vector3(); priya.props.R.userData.screen.getWorldPosition(sp);
        const hp = headPos(priya);
        const cam = new THREE.Vector3(hp.x + 0.35, hp.y + 0.55, hp.z + 0.75);
        s.cam = [{ u: 0, pos: cam.toArray(), target: sp.toArray(), fov: 30, roll: -2 }, { u: 1, pos: cam.clone().lerp(sp, 0.12).toArray(), target: sp.toArray(), fov: 28, roll: -1 }]; }
      } });
    // ===== L19 "Nothing." Priya unaware, Zoe straightens and shrugs
    shot(T('L19') - 0.1, { hide: front2('priya'), cam: faceCam([H.priya[0] + 0.5, H.priya[1], H.priya[2] + 0.2], -1, { d: 2.4, side: -0.2, up: -0.77, tUp: -0.05, tSide: 0, fov: 44, roll: -2 }),
      setup(c) { setExpr(c, zoe, { eyes: 'half', brows: 'worried', mouth: 'flat' }); },
      update(c, u, t) { funeral(c, t); zoe.root.visible = true; zoe.root.position.set(pz.x + 1.15, 0, pz.z + 0.95); zoe.root.rotation.y = -2.6; zoe.rootY = 0; pose(zoe, blendPoses(POSES.leanOver, POSES.shrug, ease.out(seg(u, 0, 0.5)))); } });

    // ===== L20 sits on her own coffin, swinging her legs
    const LEGS = [ZS.x, 1.55, ZS.z + 0.6];
    shot(T('L20'), { cam: [cv(0, [ZS.x, 2.7, ZS.z], 12, 9, 5.6, 30, -1), cv(1, [ZS.x, 2.75, ZS.z], 6, 8, 4.6, 30, 0)],
      setup(c) { setExpr(c, zoe, { eyes: 'half', brows: 'neutral', mouth: 'o' }); },
      update(c, u, t) { funeral(c, t); zoeSit({ head: [0, 0, 6 + Math.sin(t * 2.6) * 5] }, smooth(seg(u, 0, 0.3)), t); } });
    shot(at('L20', 0.58), { cam: [cv(0, LEGS, 32, 6, 2.2, 32, 4), cv(1, LEGS, 26, 6, 2.0, 32, 3)],
      update(c, u, t) { funeral(c, t); zoeSit({ head: [0, 0, 6 + Math.sin(t * 2.6) * 5] }, 1, t); } });

    // ===== L21 "And you laugh." (you, grey hoodie, mom beside you)
    const mcLaugh = (t, k) => mcSit({ chest: [6 * k + Math.sin(t * 22) * 3 * k, 0, 0], head: [-6 * k + Math.sin(t * 22) * 3 * k, 0, 0], shoulder_L: [-12, 0, -2 + Math.sin(t * 22) * 3 * k], shoulder_R: [-12, 0, 2 - Math.sin(t * 22) * 3 * k] });
    shot(T('L21'), { hide: front2('mc'), cam: faceCam([MH[0] - 0.55, MH[1] - 0.1, MH[2]], -1, { d: 2.1, side: 0.6, up: -0.02, tSide: 0, fov: 40, roll: 1 }),
      setup(c) { setExpr(c, mc, 'smile'); },
      update(c, u, t) { funeral(c, t); zoeSit({}, 1, t); const k = seg(u, 0.3, 0.5); if (k > 0) setExpr(c, mc, 'happy'); mcLaugh(t, k); } });
    // ===== L22 "Not a small laugh. A full snort." punch-in + shake, hands slam over mouth
    const snortT = () => at('L22', 0.5);
    shot(T('L22'), { hide: front2('mc'),
      cam: [{ u: 0, pos: [MH[0] + 0.6, MH[1] - 0.05, MH[2] - 1.75], target: [MH[0] + 0.05, MH[1] - 0.4, MH[2]], fov: 52, roll: 2 }, { u: 0.49, pos: [MH[0] + 0.58, MH[1] - 0.05, MH[2] - 1.7], target: [MH[0] + 0.05, MH[1] - 0.4, MH[2]], fov: 51, roll: 3 },
             { u: 0.56, pos: [MH[0] + 0.45, MH[1] - 0.2, MH[2] - 1.65], target: [MH[0], MH[1] - 0.3, MH[2]], fov: 44, roll: 8 }, { u: 1, pos: [MH[0] + 0.43, MH[1] - 0.2, MH[2] - 1.6], target: [MH[0], MH[1] - 0.3, MH[2]], fov: 43, roll: 7 }], ease: ease.lin,
      shake: (u, t) => (t > snortT() && t < snortT() + 0.45 ? 0.05 * (1 - (t - snortT()) / 0.45) : 0),
      update(c, u, t) {
        funeral(c, t); zoeSit({}, 1, t);
        if (t < snortT()) { setExpr(c, mc, 'happy'); mcLaugh(t, 1); }
        else { setExpr(c, mc, { eyes: 'wide', brows: 'raised', mouth: 'O' }); const k = ease.outQuint(clamp01((t - snortT()) / 0.18)); mcSit(blendPoses({}, POSES.bothHandsMouth, k)); c.look.flash = Math.max(0, 0.12 - (t - snortT()) * 0.5);
          screenTag(c, 'snort', 0.32, 0.45, '*SNORT*', '', snortT(), 'warn'); }
      } });
    // ===== L23 "At a funeral. In the silent part." frozen wide, colour drains; your mom turns slowly
    shot(T('L23'), { cam: [{ u: 0, pos: [-9.5, 6.6, 11.2], target: [MH[0], 2.2, MH[2]], fov: 33, roll: -2 }, { u: 1, pos: [-8.7, 6.1, 12.6], target: [MH[0], 2.3, MH[2]], fov: 31, roll: -1 }],
      setup(c) { setExpr(c, mc, { eyes: 'wide', brows: 'worried', mouth: 'O' }); mcSit(POSES.bothHandsMouth); },
      update(c, u, t) { c.look.sat = 1 - 0.3 * u; funeral(c, t); mcSit(POSES.bothHandsMouth); zoeSit({}, 1, c.t);
        const k = smooth(seg(u, 0.4, 0.9)); sit(mcMom, 'mcMom', lookAt(mcMom, MCPOS(), k)); if (k > 0.5) setExpr(c, mcMom, { eyes: 'wide', brows: 'raised', mouth: 'o' }); } });

    // ===== L24 471 heads turn: your POV of the rows in front turning round, then the reverse wide
    shot(T('L24'), { cam: [{ u: 0, pos: [MH[0] + 0.05, 2.65, MH[2] - 0.1], target: [-1.2, 2.35, 8], fov: 42, roll: 1 }, { u: 1, pos: [MH[0] + 0.05, 2.6, MH[2] - 0.2], target: [-1.3, 2.4, 8], fov: 38, roll: 3 }],
      setup(c) { mc.root.visible = false; c.look.sat = 0.8; },
      update(c, u, t) { castGlare(c, t, glareStart()); c.look.sat = 0.8; zoeSit({}, 1, t); mc.root.visible = false;
        const k = clamp01((t - glareStart()) / 2.6); c.labels.push({ key: 'count', at: () => new THREE.Vector3(0, 0.5, 0.5).unproject(studio.camera), text: `${Math.round(471 * (1 - (1 - k) ** 2))} 👀`, sub: 'heads turned', t0: glareStart(), cls: 'big warn' }); } });
    shot(at('L24', 0.55), { cam: [{ u: 0, pos: [MH[0] + 0.75, MH[1] + 0.45, MH[2] + 1.6], target: [-2.6, 2.3, 8], fov: 46, roll: 3 }, { u: 1, pos: [MH[0] + 0.7, MH[1] + 0.4, MH[2] + 1.35], target: [-2.6, 2.3, 8], fov: 42, roll: 2 }],
      setup(c) { mc.root.visible = true; c.look.sat = 0.85; },
      update(c, u, t) { castGlare(c, t, glareStart()); mcSit(POSES.bothHandsMouth); zoeSit({}, 1, t);
        c.labels.push({ key: 'count', at: () => new THREE.Vector3(0, 0.5, 0.5).unproject(studio.camera), text: '471 👀', sub: 'heads turned', t0: glareStart(), cls: 'big warn' }); } });
    // ===== L25 "...and so does the 472nd." Zoe's head turns to you
    shot(T('L25'), { cam: [cv(0, ZC, 40, -8, 2.8, 30, -6), cv(1, ZC, 34, -6, 2.3, 30, -4)],
      setup(c) { setExpr(c, zoe, zoeBored); },
      update(c, u, t) { castGlare(c, t, glareStart()); mcSit(POSES.bothHandsMouth); const k = ease.inOut(seg(u, 0.35, 0.7)); zoeSit({ head: [0, -22 * k, 6 - 6 * k], neck: [0, -8 * k, 0] }, 1, t);
        if (k > 0.8) { setExpr(c, zoe, { eyes: 'half', brows: 'angry', mouth: 'flat' }); tag(c, 'n472', zoe, '#472', '', at('L25', 0.72), 'ghost big', 0.3); } } });
    // ===== L26 she stops swinging her legs
    shot(T('L26'), { cam: [cv(0, LEGS, 30, 6, 2.1, 32, 3), cv(1, LEGS, 28, 6, 2.0, 32, 2)],
      update(c, u, t) { castGlare(c, t, glareStart()); zoeSit({}, 1 - ease.out(seg(u, 0.2, 0.55)), t); } });
    // ===== L27 her mouth falls open
    shot(T('L27'), { cam: [cv(0, ZC, 15, 2, 1.9, 27, 3), cv(1, ZC, 12, 1, 1.5, 27, 4)],
      setup(c) { setExpr(c, zoe, { eyes: 'half', brows: 'neutral', mouth: 'flat' }); },
      update(c, u, t) { castGlare(c, t, glareStart()); zoeSit({ head: [0, -22, 0], neck: [0, -8, 0] }, 0, t); if (u > 0.35) setExpr(c, zoe, { eyes: 'wide', brows: 'raised', mouth: 'O' }); } });
    // ===== L28 "...You can see me?" long lens from your seat
    shot(T('L28') - 0.2, { cam: [{ u: 0, pos: [MH[0] + 0.6, 3.55, MH[2] - 2.5], target: [ZC[0], ZC[1] - 0.3, ZC[2]], fov: 9, roll: -2 }, { u: 1, pos: [MH[0] + 0.7, 3.55, MH[2] - 3.5], target: [ZC[0], ZC[1] - 0.25, ZC[2]], fov: 8, roll: -2 }],
      setup(c) { setExpr(c, zoe, { eyes: 'wide', brows: 'raised', mouth: 'O' }); },
      update(c, u, t) { castGlare(c, t, glareStart()); zoeSit({ chest: [12, -15, 0], head: [0, -10, 0], shoulder_R: [-75, -10, 0], elbow_R: [-10, 0, 0] }, 0, t); } });
    // ===== L29 "You can't answer."
    shot(T('L29') - 0.1, { hide: front2('mc'), cam: faceCam(MH, -1, { side: 0.45, up: -0.17, fov: 32, roll: -4, rollEnd: -3 }),
      setup(c) { mc.root.visible = true; setExpr(c, mc, { eyes: 'wide', brows: 'worried', mouth: 'wavy', sweat: true }); },
      update(c, u, t) { castGlare(c, t, glareStart()); mcSit({ head: [4, Math.sin(t * 9) * 6, 0], shoulder_R: [-40, 0, 16], elbow_R: [-100, 0, 0] }); zoeSit({ head: [0, -22, 0] }, 0, t); } });
    // ===== L30 grandma, turned round in her pew, staring like she wants to bury you next
    shot(T('L30'), { hide: ['-1,1,0', '-1,1,1', '-1,1,2'], cam: faceCam(H.grandma, 1, { d: 1.6, side: 0.45, up: -0.27, tUp: -0.05, fov: 32, roll: 6, push: 0.35 }), ease: ease.inOutSine,
      setup(c) { c.look.sat = 0.85; },
      update(c, u, t) { castGlare(c, t, glareStart()); zoeSit({ head: [0, -22, 0] }, 0, t); setExpr(c, grandma, { eyes: 'half', brows: 'angry', mouth: 'flat' });
        c.labels.push({ key: 'bury', at: () => new THREE.Vector3(-0.5, 0.45, 0.5).unproject(studio.camera), text: 'PLOT RESERVED', sub: 'for you ⚰', t0: at('L30', 0.55), cls: 'warn', rot: 5 }); } });

    // ===== L31 hops off the coffin -> strides down the aisle -> grabs your shoulders
    const hopEnd = at('L31', 0.24), walkEnd = at('L31', 0.62);
    const mcS = seatV('mc');
    const GRAB = { x: mcS.x + 1.08, z: mcS.z + 0.05 };
    shot(T('L31'), { cam: [cv(0, [ZS.x, 2.9, ZS.z + 0.5], 35, 6, 5.0, 30, 2), cv(1, [ZS.x, 2.9, ZS.z + 0.9], 30, 6, 5.0, 30, 1)],
      setup(c) { setExpr(c, zoe, { eyes: 'open', brows: 'angry', mouth: 'flat' }); },
      update(c, u, t) {
        castGlare(c, t, glareStart());
        const k = seg(u, 0.15, 0.85), e = ease.inOut(k), sitY = K.coffin.top - legLenZ;
        zoe.root.position.set(ZS.x, 0, ZS.z + e * 1.25); zoe.root.rotation.y = 0.1;
        zoe.rootY = THREE.MathUtils.lerp(sitY, K.stageY, e) + Math.sin(k * PI) * 0.45;
        pose(zoe, blendPoses(POSES.sit, { shoulder_L: [20, 0, 40], shoulder_R: [20, 0, -40], knee_L: [25, 0, 0], knee_R: [25, 0, 0] }, ease.out(seg(u, 0.1, 0.6))));
        if (u > 0.85) pose(zoe, blendPoses({ knee_L: [25, 0, 0], knee_R: [25, 0, 0], hip_L: [-20, 0, 0], hip_R: [-20, 0, 0] }, POSES.rest, seg(u, 0.85, 1)));
      } });
    shot(hopEnd, {
      update(c, u, t, s) {
        castGlare(c, t, glareStart());
        const z = 9 + (t - s.t0) * 3.0;
        zoe.root.position.set(-0.35, 0, z); zoe.root.rotation.y = 0; zoe.rootY = Math.abs(Math.cos(t * 9)) * 0.05;
        pose(zoe, over(walkCycle(t, 9), { chest: [6, 0, 0], head: [-4, 0, 0] }));
        s.cam = [{ u: 0, pos: [0.3, 1.8, z + 5.6], target: [-0.3, 2.6, z], fov: 36, roll: -4 }, { u: 1, pos: [0.3, 1.8, z + 5.6], target: [-0.3, 2.6, z], fov: 36, roll: -4 }];
      } });
    shot(walkEnd, { cam: [{ u: 0, pos: [mcS.x + 1.6, 3.7, mcS.z + 7], target: [mcS.x + 0.5, 2.5, mcS.z], fov: 30, roll: 3 }, { u: 1, pos: [mcS.x + 1.5, 3.55, mcS.z + 5.9], target: [mcS.x + 0.45, 2.5, mcS.z], fov: 29, roll: 2 }],
      setup(c) { mc.root.visible = true; setExpr(c, mc, { eyes: 'wide', brows: 'worried', mouth: 'wavy', sweat: true }); },
      update(c, u, t) {
        castGlare(c, t, glareStart());
        const k = ease.out(seg(u, 0, 0.45));
        zoe.root.position.set(THREE.MathUtils.lerp(-0.4, GRAB.x, k), 0, THREE.MathUtils.lerp(mcS.z - 1, GRAB.z, k)); zoe.root.rotation.y = THREE.MathUtils.lerp(0, -PI / 2, k); zoe.rootY = 0;
        pose(zoe, blendPoses(walkCycle(t, 9), POSES.grabShoulders, k));
        const hk = ease.inOut(seg(u, 0.2, 0.6));
        mcSit({ head: [0, -50 * hk, 0], chest: [0, -10 * hk, 0] });
      } });

    // ===== L32-34 the cold
    const frostIn = (c, a) => { c.look.frost = a; c.look.sat = 1 - a * 0.25; };
    const mcCold = (t, amt) => mcSit({ head: [0, -40, Math.sin(t * 40) * 2.5 * amt], chest: [0, -8, Math.sin(t * 37) * 1.5 * amt], ...(amt > 0.5 ? { shoulder_L: [-30, 0, -8], shoulder_R: [-30, 0, 8], elbow_L: [-90, 0, 0], elbow_R: [-90, 0, 0] } : {}) });
    const zoeGrab = (extra = {}) => { zoe.root.visible = true; zoe.root.position.set(GRAB.x, 0, GRAB.z); zoe.root.rotation.y = -PI / 2; zoe.rootY = 0; pose(zoe, over(POSES.grabShoulders, extra)); };
    const breath = (t, t0, amt) => { const k = ((t - t0) % 1.4) / 1.4, head = new THREE.Vector3(); mc.J.head.getWorldPosition(head); puff.position.set(head.x + 0.35 + k * 0.35, head.y + 0.25 + k * 0.15, head.z - 0.35 - k * 0.3); puff.scale.setScalar(0.3 + k * 0.7); puff.material.opacity = amt * (1 - k) * 0.85; };
    const showFlakes = (amt, t) => { const sh = new THREE.Vector3(); mc.J.chest.getWorldPosition(sh); flakes.forEach((f, i) => { f.position.copy(sh).add(f.userData.o).add(new THREE.Vector3(0, 0.45, 0)); f.scale.setScalar(f.userData.s * (0.6 + amt)); f.material.opacity = amt * (0.6 + 0.4 * Math.sin(t * 3 + i)); f.material.rotation = t * 0.5 + i; }); };
    const coldOff = () => { puff.material.opacity = 0; flakes.forEach(f => f.material.opacity = 0); };
    shot(T('L32'), { hide: front2('mc'), cam: faceCam(MH, -1, { side: -0.35, up: -0.17, fov: 36, roll: -2, rollEnd: -3 }),
      setup(c) { mc.root.visible = true; setExpr(c, mc, { eyes: 'wide', brows: 'raised', mouth: 'o' }); },
      update(c, u, t) { castGlare(c, t, glareStart()); zoeGrab(); mcCold(t, 0); frostIn(c, 0.35 * u); coldOff(); } });
    shot(T('L33'), { hide: front2('mc'), cam: faceCam(MH, -1, { d: 1.4, side: 0.3, up: -0.22, fov: 30, roll: 3, rollEnd: 5 }), shake: () => 0.012,
      setup(c) { setExpr(c, mc, { eyes: 'wide', brows: 'worried', mouth: 'wavy' }); },
      update(c, u, t) { castGlare(c, t, glareStart()); zoeGrab(); mcCold(t, 1); frostIn(c, 0.35 + 0.45 * ease.out(u)); breath(t, c.L.L33.start, 1); showFlakes(0, t); } });
    shot(T('L34'), { hide: front2('mc', 4), cam: faceCam([MH[0] + 0.45, MH[1] - 0.2, MH[2]], -1, { d: 2.3, side: -0.5, up: 0.13, tSide: 0, fov: 44, roll: -3, rollEnd: -2 }), shake: () => 0.006,
      update(c, u, t) { castGlare(c, t, glareStart()); zoeGrab(); mcCold(t, 1); frostIn(c, 0.6 - 0.2 * u); breath(t, c.L.L34.start, 0.8); showFlakes(ease.out(seg(u, 0, 0.3)), t); } });
    // ===== L35 "Oh, thank God," she whispers (over your shoulder)
    shot(T('L35'), { cam: [{ u: 0, pos: [mcS.x - 1.3, 3.75, mcS.z + 1.15], target: [GRAB.x - 0.2, 3.05, GRAB.z], fov: 32, roll: 2 }, { u: 1, pos: [mcS.x - 1.2, 3.7, mcS.z + 1.0], target: [GRAB.x - 0.2, 3.08, GRAB.z], fov: 30, roll: 2 }],
      setup(c) { mc.root.visible = true; setExpr(c, zoe, { eyes: 'closed', brows: 'worried', mouth: 'smile' }); coldOff(); },
      update(c, u, t) { castGlare(c, t, glareStart()); zoeGrab({ head: [-26, 0, 6], chest: [6, 0, 0] }); mcCold(t, 0.4); c.look.frost = 0.25; if (u > 0.45) setExpr(c, zoe, { eyes: 'open', brows: 'worried', mouth: 'smile' }); } });
    // ===== L36 "Because I need you to find out who killed me." your POV, slow ominous push, lights dim
    shot(T('L36'), { cam: [{ u: 0, pos: [mcS.x - 1.2, 2.75, mcS.z + 0.05], target: [GRAB.x, 3.0, GRAB.z], fov: 30, roll: 1 }, { u: 1, pos: [mcS.x - 0.5, 2.8, mcS.z + 0.05], target: [GRAB.x, 3.02, GRAB.z], fov: 26, roll: 7 }], ease: ease.inOutSine,
      setup(c) { mc.root.visible = false; setExpr(c, zoe, { eyes: 'open', brows: 'angry', mouth: 'flat' }); },
      update(c, u, t) { castGlare(c, t, glareStart()); zoeGrab({ head: [-28, 0, 0], chest: [6, 0, 0] }); mcCold(t, 0.3); mc.root.visible = false;
        c.look.exposure = 1 - 0.3 * u; c.look.sat = 0.85 - 0.2 * u; c.look.vig = 0.4 + 0.35 * u; c.look.frost = 0.2; } });
    // ===== L37 "Okay. Something is seriously wrong here." whoosh out and up
    shot(T('L37'), { cam: [{ u: 0, pos: [mcS.x + 1.6, 3.6, mcS.z + 4], target: [mcS.x + 0.6, 2.6, mcS.z], fov: 30, roll: 3 }, { u: 1, pos: [3.5, 12.5, 33], target: [mcS.x + 0.5, 2.0, mcS.z - 2.5], fov: 38, roll: -4 }], ease: ease.outQuint,
      setup(c) { mc.root.visible = true; setExpr(c, mc, { eyes: 'wide', brows: 'worried', mouth: 'wavy', sweat: true }); },
      update(c, u, t) { castGlare(c, t, glareStart()); zoeGrab(); mcCold(t, 0.2); c.look.exposure = 0.85; c.look.sat = 0.8; } });
    // ===== L38 "Let's go back four days." VHS rewind: Zoe walks backwards up the aisle, heads un-turn, title card, fade
    shot(T('L38'), { cam: [{ u: 0, pos: [3.5, 12.5, 33], target: [mcS.x + 0.5, 2.0, mcS.z - 2.5], fov: 38, roll: -4 }, { u: 1, pos: [0, 9.5, 24], target: [0, 2.2, -2], fov: 40, roll: -2 }], ease: ease.inOut,
      update(c, u, t) {
        c.look.rewind = 0.4 + 0.6 * Math.min(1, u * 2); c.look.sat = 0.5; c.look.exposure = 0.95;
        const z = 17.0 - u * 18;
        zoe.root.position.set(-0.4, 0, z); zoe.root.rotation.y = 0; zoe.rootY = 0; pose(zoe, walkCycle(-t * 1.6, 9));
        if (u < 0.3) castGlare(c, t, glareStart()); else { noGlare(); funeral(c, t); }
        mcSit({});
        const card = document.getElementById('card'); const k = seg(u, 0.35, 0.55); card.textContent = '4 DAYS EARLIER'; card.style.opacity = k; card.style.transform = `scale(${0.9 + 0.1 * ease.out(k)})`;
        c.look.fade = seg(t, timing.duration - 0.9, timing.duration - 0.05);
      } });

    // defaults on every shot
    S.forEach(s => { const su = s.setup; s.setup = (c, sh) => { c.look.vig = 0.4; crowd.setHidden(sh.hide || []); document.getElementById('card').style.opacity = 0; phoneEl().style.opacity = 0; puff.material.opacity = 0; flakes.forEach(f => f.material.opacity = 0); if (sh.t0 < glareStart() - 0.5) noGlare(); su && su(c, sh); }; });
    return S;
  });
}
