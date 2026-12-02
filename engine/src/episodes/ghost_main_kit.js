// Scene kit for the main episode: builds every set + the cast once, and gives shots compact helpers
// (place/sit/lie/walk characters, head-tracking cameras, props, 2D overlays).
import * as THREE from 'three';
import * as SETS from '../env/sets.js';
import { buildEpisode as buildFuneral } from './ghost_hook.js';
import { makeGhost, setGhostOpacity } from '../fx/ghost.js';
import { POSES, blendPoses, applyPose, fitShins } from '../rig.js';
import { setExpr, walkCycle, over, ease, seg, clamp01 } from '../director.js';
import { toonMat, toonMesh, canvasTex, inkPath, curve, resetSeed, rand } from '../toon.js';
import { phoneProp, bookProp } from '../characters/person.js';
import { ball, limb, latheBody } from '../parts.js';

const PI = Math.PI, D = THREE.MathUtils.degToRad;
export const V = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------------------------------------------------------------- extra poses
export const P = {
  ...POSES,
  stand: { head: [3, 0, 2], neck: [2, 0, 0] },
  talkL: { shoulder_L: [-35, 0, 12], elbow_L: [-70, 0, 0], head: [2, 0, 4] },
  talkR: { shoulder_R: [-35, 0, -12], elbow_R: [-70, 0, 0], head: [2, 0, -4] },
  reach: { shoulder_R: [-80, 0, -4], elbow_R: [-8, 0, 0], chest: [8, 0, 0], spine: [6, 0, 0] },
  reachDown: { shoulder_R: [-62, 0, -6], elbow_R: [-5, 0, 0], chest: [14, 0, 0], spine: [10, 0, 0], head: [10, 0, 0] },
  poke: { shoulder_R: [-70, 20, -8], elbow_R: [-15, 0, 0], head: [6, 10, 0] },
  pointR: { shoulder_R: [-88, 0, -6], elbow_R: [-4, 0, 0], head: [0, -10, 0] },
  swat: { shoulder_L: [-60, 0, 50], elbow_L: [-60, 0, 0], head: [0, 20, 0] },
  phoneHold: { shoulder_R: [-38, 0, 14], elbow_R: [-100, 0, 0], shoulder_L: [-38, 0, -14], elbow_L: [-100, 0, 0], head: [16, 0, 0] },
  writeBoard: { shoulder_R: [-110, 0, -10], elbow_R: [-30, 0, 0], head: [-6, 0, 0], chest: [-3, 0, 0] },
  fly: { spine: [-20, 0, 0], chest: [-10, 0, 0], shoulder_L: [40, 0, 70], shoulder_R: [40, 0, -70], hip_L: [30, 0, 10], hip_R: [20, 0, -10], knee_L: [40, 0, 0], knee_R: [60, 0, 0], head: [-20, 0, 0] },
  slump: { head: [24, 0, 0], neck: [10, 0, 0], chest: [10, 0, 0], shoulder_L: [8, 0, -2], shoulder_R: [8, 0, 2] },
  proud: { head: [-6, 0, 0], chest: [-6, 0, 0], shoulder_L: [6, 0, 10], shoulder_R: [6, 0, -10] },
  danceLead: { shoulder_L: [-70, 0, 20], elbow_L: [-40, 0, 0], shoulder_R: [-60, 0, -10], elbow_R: [-70, 0, 0], head: [6, 0, 6] },
  danceFollow: { shoulder_L: [-100, 0, 25], elbow_L: [-50, 0, 0], shoulder_R: [-100, 0, -25], elbow_R: [-50, 0, 0], head: [12, 0, 10], chest: [6, 0, 0] },
  slideBook: { shoulder_R: [-60, 0, -6], elbow_R: [-25, 0, 0], chest: [10, 0, 0] },
  handMouthSob: { shoulder_R: [-58, 0, 16], elbow_R: [-128, 0, 0], head: [6, 0, 6], chest: [4, 0, 0] },
  mic: { shoulder_R: [-55, 0, 6], elbow_R: [-70, 0, 0], head: [2, 0, 0] },
  pocket: { shoulder_R: [8, 0, 14], elbow_R: [-25, 0, 0], head: [12, 0, 0] },
  bike: { hip_L: [-60, 0, 4], hip_R: [-30, 0, -4], knee_L: [70, 0, 0], knee_R: [40, 0, 0], shoulder_L: [-60, 0, 10], shoulder_R: [-60, 0, -10], elbow_L: [-20, 0, 0], elbow_R: [-20, 0, 0], spine: [12, 0, 0] },
  doorbellReach: { shoulder_R: [-80, 0, -14], elbow_R: [-10, 0, 0], head: [2, -8, 0] },
  fixHair: { shoulder_R: [-150, 0, -30], elbow_R: [-70, 0, 0], shoulder_L: [-140, 0, 30], elbow_L: [-70, 0, 0], head: [6, 0, 0] },
  holdLetter: { shoulder_R: [-55, 0, 8], elbow_R: [-75, 0, 0], shoulder_L: [-55, 0, -8], elbow_L: [-75, 0, 0], head: [20, 0, 0] },
  cheer: POSES.cheer, laughBend: { spine: [12, 0, 0], chest: [10, 0, 0], head: [-14, 0, 0], shoulder_L: [-20, 0, -4], shoulder_R: [-20, 0, 4], elbow_L: [-90, 0, 0], elbow_R: [-90, 0, 0] },
  armsUpFall: { shoulder_L: [-160, 0, 40], shoulder_R: [-160, 0, -40], head: [-20, 0, 0], spine: [-15, 0, 0] },
};

// ---------------------------------------------------------------- build everything
export function buildWorld(studio) {
  const fun = buildFuneral(studio);                     // chapel at the origin (+ its crowd + the funeral cast)
  const env = fun.env;
  const sets = {
    chapel: { name: 'chapel', root: env.root, bg: new THREE.Color('#2a1f1c'), crowds: [fun.crowd, fun.crowdStand], update: () => {}, marks: {} },
    bedroom: SETS.buildBedroom(400), kitchen: SETS.buildKitchen(500), exterior: SETS.buildExterior(600), parking: SETS.buildParking(800),
    hallway: SETS.buildHallway(1000), artroom: SETS.buildArtRoom(1150), cafeteria: SETS.buildCafeteria(1300), gym: SETS.buildGym(1500),
    barber: SETS.buildBarber(1700), street: SETS.buildStreet(1900), stall: SETS.buildStall(2100), parlour: SETS.buildParlour(2200),
  };
  for (const k in sets) { const S = sets[k]; if (k !== 'chapel') studio.scene.add(S.root); for (const c of S.crowds) if (k !== 'chapel') studio.scene.add(c.group); }
  // cast
  const C = { ...fun.cast, zoe: fun.zoe };
  for (const id of ['mcGlow', 'theo', 'nina', 'gupta', 'sister', 'barber', 'lunchLady', 'franklin', 'rival', 'girlBlonde', 'girlVend', 'girlLocker']) C[id] = studio.add(id, { id });
  C.zoeAlive = studio.add('cheerleader_casual', { id: 'zoeAlive' });
  C.zoeKid = studio.add('cheerleader_casual', { id: 'zoeKid' }); C.zoeKid.root.scale.setScalar(0.74);
  for (const k in C) { C[k].anim = null; C[k].key = k; }
  // props
  const Pr = {};
  Pr.pencil = makePencil(); studio.scene.add(Pr.pencil);
  Pr.pencilBig = makePencil(true); studio.scene.add(Pr.pencilBig);
  Pr.sketch = makeSketchbook(); studio.scene.add(Pr.sketch);
  Pr.sandwich = ball(0.16, '#e8c88a'); Pr.sandwich.scale.set(1.4, 0.6, 1); studio.scene.add(Pr.sandwich);
  Pr.phone = phoneProp(); Pr.phone.scale.setScalar(1.3); studio.scene.add(Pr.phone);
  Pr.marker = toonMesh(new THREE.CylinderGeometry(0.04, 0.04, 0.35, 10), toonMat('#1b2142')); studio.scene.add(Pr.marker);
  Pr.envelope = toonMesh(new THREE.BoxGeometry(0.62, 0.42, 0.03), toonMat('#5a9ad8'), { outlineScale: 0.5 }); studio.scene.add(Pr.envelope);
  Pr.letter = makeLetter(); studio.scene.add(Pr.letter.mesh);
  Pr.cape = latheBody([[0, 0.0], [0.16, 0.0], [0.42, -0.5], [0.7, -1.3], [0, -1.3]], toonMat('#f4f4f2'), { zScale: 0.9 }); studio.scene.add(Pr.cape);
  Pr.camcorder = toonMesh(new THREE.BoxGeometry(0.42, 0.26, 0.22), toonMat('#2a2a32'), { outlineScale: 0.5 }); studio.scene.add(Pr.camcorder);
  Pr.book = bookProp('#7a2a2a'); Pr.book.scale.setScalar(1.3); studio.scene.add(Pr.book);
  Pr.bigPhone = makeBigPhone(); studio.scene.add(Pr.bigPhone.g);
  Pr.mailEnvelope = sets.exterior.envelope;
  for (const k in Pr) if (Pr[k].visible !== undefined) Pr[k].visible = false; Pr.bigPhone.g.visible = false; Pr.letter.mesh.visible = false;
  // overlays (2D, DOM)
  const O = makeOverlays();
  return { fun, env, sets, C, Pr, O };
}

// ---------------------------------------------------------------- props
function makePencil(big = false) {
  const g = new THREE.Group();
  const hex = toonMesh(new THREE.CylinderGeometry(0.035, 0.035, 0.8, 6), toonMat('#f6c43a'), { outlineScale: 0.5 }); hex.rotation.y = PI / 6; g.add(hex);
  const wood = toonMesh(new THREE.ConeGeometry(0.035, 0.12, 6), toonMat('#f2d8a8'), { outlineScale: 0.5 }); wood.position.y = 0.46; g.add(wood);
  const lead = toonMesh(new THREE.ConeGeometry(0.012, 0.04, 6), toonMat('#2a2a32'), { outline: false }); lead.position.y = 0.53; g.add(lead);
  const band = toonMesh(new THREE.CylinderGeometry(0.038, 0.038, 0.06, 10), toonMat('#c9ced8'), { outlineScale: 0.5 }); band.position.y = -0.43; g.add(band);
  const er = toonMesh(new THREE.CylinderGeometry(0.036, 0.036, 0.08, 10), toonMat('#f28aa0'), { outlineScale: 0.5 }); er.position.y = -0.5; g.add(er);
  // chew marks near the end (little dents drawn as dark rings)
  for (const y of [-0.3, -0.34]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.006, 4, 12), new THREE.MeshBasicMaterial({ color: '#b88a2a' })); r.rotation.x = PI / 2; r.position.y = y; g.add(r); }
  if (big) {   // carved message panel on one face (readable in the close-up)
    const t = canvasTex(1024, 96, (ctx, w, h) => { ctx.fillStyle = '#f6c43a'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#7a5a10'; ctx.font = '600 40px Caveat, Arial'; ctx.fillText('okay. fine. you can have it back. now go draw something. everyone’s looking.', 14, 60); });
    const face = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.034), new THREE.MeshBasicMaterial({ map: t })); face.rotation.z = PI / 2; face.position.set(0, 0, 0.0305); g.add(face);
  }
  return g;
}
function makeSketchbook() {
  const g = new THREE.Group();
  const t = canvasTex(512, 380, (ctx, w, h) => { ctx.fillStyle = '#fbf8ee'; ctx.fillRect(0, 0, w, h);
    // a pencil drawing of a girl's portrait with clumsy hands
    inkPath(ctx, curve(t => [w * 0.5 + Math.cos(t * 6.3) * 70, h * 0.36 + Math.sin(t * 6.3) * 78], 40), { width: 3, color: '#4a4a52' });
    inkPath(ctx, curve(t => [w * 0.5 - 75 + t * 150, h * 0.3 - Math.sin(t * PI) * 60], 20), { width: 3, color: '#4a4a52' });
    inkPath(ctx, [[w * 0.42, h * 0.62], [w * 0.36, h * 0.95]], { width: 3, color: '#4a4a52' }); inkPath(ctx, [[w * 0.58, h * 0.62], [w * 0.64, h * 0.95]], { width: 3, color: '#4a4a52' });
    for (const s of [-1, 1]) { const hx = w * 0.5 + s * 120, hy = h * 0.8; for (let k = 0; k < 6; k++) inkPath(ctx, [[hx, hy], [hx + s * (10 + k * 4), hy - 30 - k * 3]], { width: 3, color: '#4a4a52' }); }
    for (const s of [-1, 1]) { ctx.fillStyle = '#4a4a52'; ctx.beginPath(); ctx.arc(w * 0.5 + s * 26, h * 0.36, 5, 0, 7); ctx.fill(); }
    inkPath(ctx, curve(t => [w * 0.47 + t * 30, h * 0.47 + Math.sin(t * PI) * 6], 8), { width: 3, color: '#4a4a52' }); });
  const cover = toonMesh(new THREE.BoxGeometry(1.2, 0.05, 0.9), [toonMat('#2a4a7a'), toonMat('#2a4a7a'), new THREE.MeshBasicMaterial({ map: t }), toonMat('#2a4a7a'), toonMat('#2a4a7a'), toonMat('#2a4a7a')], { outlineScale: 0.5 }); g.add(cover);
  return g;
}
function makeLetter() {
  const lines = [];
  const tex = canvasTex(900, 1100, () => {});
  const draw = (n) => { const ctx = tex.userData.canvas.getContext('2d'), w = 900, h = 1100; ctx.fillStyle = '#fdfaf0'; ctx.fillRect(0, 0, w, h); ctx.strokeStyle = '#b8c8e8'; ctx.lineWidth = 2; for (let y = 140; y < h; y += 70) { ctx.beginPath(); ctx.moveTo(40, y); ctx.lineTo(w - 40, y); ctx.stroke(); }
    ctx.fillStyle = '#2a3a8a'; ctx.font = '700 58px Caveat, "Segoe Print", cursive'; const all = LETTER.slice(0, n); let y = 125; for (const l of all) { ctx.fillText(l, 60, y); y += 70; } tex.needsUpdate = true; };
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.85), new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide }));
  draw(0);
  return { mesh, draw, n: -1 };
}
export const LETTER = ['Hey. It’s Zoe. From art.', 'I still have your pencil.', 'It’s mine now. That’s the rule.', 'I’ve seen you drawing when you', 'think no one’s looking.', 'Someone’s looking.', 'Will you go to the spring dance', 'with me? If yes, wave at me in', 'art on Monday. If no, also wave.', 'But sadder.   — Z ♡'];
function makeBigPhone() {
  const g = new THREE.Group();
  const body = toonMesh(new THREE.BoxGeometry(1.0, 1.9, 0.08), toonMat('#1c1d26'), { outlineScale: 0.7 }); g.add(body);
  const tex = canvasTex(500, 950, (ctx, w, h) => {
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#20232f'; ctx.fillRect(0, 0, w, 320);
    ctx.fillStyle = '#f2f2ef'; ctx.beginPath(); ctx.arc(w / 2, 150, 70, 0, 7); ctx.fill(); ctx.fillStyle = '#f28a2e'; ctx.beginPath(); ctx.arc(w / 2, 115, 72, PI, 0); ctx.fill();
    ctx.fillStyle = '#20232f'; ctx.font = '900 42px Nunito, Arial'; ctx.textAlign = 'center'; ctx.fillText('What If…', w / 2, 400); ctx.font = '600 26px Nunito, Arial'; ctx.fillStyle = '#6a6f80'; ctx.fillText('the channel you are watching', w / 2, 440);
    ctx.fillStyle = '#e2493c'; ctx.beginPath(); ctx.roundRect(70, 500, w - 140, 110, 55); ctx.fill(); ctx.fillStyle = '#ffffff'; ctx.font = '900 52px Nunito, Arial'; ctx.fillText('SUBSCRIBE', w / 2, 575);
    ctx.fillStyle = '#c9ced8'; for (let i = 0; i < 3; i++) { ctx.fillRect(40, 680 + i * 80, w - 80, 50); }
  });
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.72), new THREE.MeshBasicMaterial({ map: tex })); scr.position.z = 0.045; g.add(scr);
  const btnGlow = new THREE.Mesh(new THREE.PlaneGeometry(0.65, 0.2), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); btnGlow.position.set(0, 0.29, 0.05); g.add(btnGlow);
  return { g, btnGlow };
}

// ---------------------------------------------------------------- 2D overlays (phone screens, UI) — text only
function makeOverlays() {
  const root = document.createElement('div'); root.id = 'ov'; document.body.appendChild(root);
  Object.assign(root.style, { position: 'absolute', inset: 0, pointerEvents: 'none', fontFamily: "'Nunito', 'Segoe UI', sans-serif" });
  const css = document.createElement('style'); css.textContent = `
    #ov .phone { position:absolute; left:50%; top:8%; width:30vh; height:58vh; transform:translateX(-50%); background:#14161f; border-radius:3.2vh; border:1.1vh solid #0b0b12; box-shadow:0 1.6vh 0 rgba(0,0,0,.45); overflow:hidden; opacity:0 }
    #ov .scr { position:absolute; inset:1.2vh .9vh; background:#f3f4f8; border-radius:2vh; overflow:hidden; padding:1.4vh 1.2vh; box-sizing:border-box }
    #ov .note { background:#ffffff; border-radius:1.4vh; padding:1vh 1.2vh; margin-bottom:1vh; box-shadow:0 .3vh .8vh rgba(0,0,0,.18); font-size:1.7vh; color:#20232f; transform-origin:50% 0 }
    #ov .note b { display:block; font-size:1.4vh; color:#6a6f80; font-weight:800 } #ov .note.big { background:#20232f; color:#fff; font-size:2.2vh; font-weight:900 }
    #ov .bubble { max-width:80%; border-radius:1.8vh; padding:.9vh 1.2vh; margin:.8vh 0; font-size:1.7vh; line-height:1.25 } #ov .me { background:#4b7bf0; color:#fff; margin-left:auto } #ov .them { background:#e2e4ec; color:#20232f }
    #ov .cam { position:absolute; inset:0; opacity:0; color:#e8f0e8; font-weight:800; text-shadow:0 0 .4vh #000 } #ov .cam .ts { position:absolute; left:3vh; bottom:3vh; font-size:3vh; font-family:Consolas, monospace }
    #ov .cam .rec { position:absolute; left:3vh; top:3vh; font-size:2.6vh } #ov .cam .rec i { display:inline-block; width:1.8vh; height:1.8vh; border-radius:50%; background:#e2493c; margin-right:1vh; vertical-align:middle }
    #ov .cam .lbl { position:absolute; right:3vh; top:3vh; font-size:2.4vh } #ov .cam .frame { position:absolute; inset:1.5vh; border:.4vh solid rgba(230,240,230,.6); border-radius:2vh }
    #ov .title { position:absolute; left:0; right:0; top:30%; text-align:center; color:#fff; font-weight:900; font-size:7.2vh; line-height:1.05; -webkit-text-stroke:1.2vh #0b0b12; paint-order:stroke fill; opacity:0 }
    #ov .title small { display:block; font-size:3.4vh; -webkit-text-stroke:.7vh #0b0b12; margin-top:1.2vh }`;
  document.head.appendChild(css);
  const el = (cls, html) => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; root.appendChild(d); return d; };
  const O = {
    phone: el('phone', '<div class="scr"></div>'),
    cam: el('cam', '<div class="frame"></div><div class="rec"><i></i>LIVE · FRONT DOOR</div><div class="lbl">DOORBELL CAM</div><div class="ts"></div>'),
    title: el('title', ''),
  };
  O.phoneScr = O.phone.querySelector('.scr'); O.camTs = O.cam.querySelector('.ts');
  O.reset = () => { O.phone.style.opacity = 0; O.cam.style.opacity = 0; O.title.style.opacity = 0; };
  return O;
}

// ---------------------------------------------------------------- helpers bound to a director context
export function makeKit(studio, W) {
  const { sets, C, Pr, O } = W;
  const allChars = Object.values(C);
  const blob = (ch) => ch.root.children.find(o => o.material === studio.shadowMat);
  const legLen = ch => ch.p.thigh + ch.p.shin + ch.p.ankleH;
  const headH = ch => legLen(ch) + ch.p.pelvisH + ch.p.torsoLen + ch.p.neckLen + ch.p.headR * 0.92;
  const K = {
    sets, C, Pr, O, V,
    current: null,
    stage(name, c) {
      for (const k in sets) { const S = sets[k], on = k === name; S.root.visible = on; for (const cr of S.crowds) cr.group.visible = on; }
      const S = sets[name]; studio.scene.background = S.bg; K.current = S;
      for (const ch of allChars) { ch.root.visible = false; ch.lipSync = ch.lipSync; }
      for (const k in Pr) { const o = Pr[k]; if (o && o.isObject3D) o.visible = false; } Pr.bigPhone.g.visible = false; Pr.letter.mesh.visible = false;
      return S;
    },
    mk: (name, k) => sets[name].marks[k],
    w: (name, x, y, z) => sets[name].w(x, y, z),
    // place a standing character: at = Vector3 or mark, rot = yaw (character faces +Z at 0)
    put(ch, at, rot = 0, pose = P.stand, { y = 0, idle = 1, t = 0 } = {}) {
      const p = at.p ? at.p : at; ch.root.visible = true; ch.root.position.set(p.x, 0, p.z); ch.root.rotation.set(0, at.p && rot === null ? at.rot : rot, 0);
      ch.rootY = y + (p.y || 0); const b = blob(ch); if (b) b.visible = ch.rootY < 0.05;
      const sway = idle ? { chest: [Math.sin(t * 1.6 + ch.key.length) * 1.2 * idle, 0, 0], head: [Math.sin(t * 0.9) * 1.5 * idle, Math.sin(t * 0.5 + ch.key.length) * 4 * idle, 0] } : {};
      const ps = typeof pose === 'string' ? P[pose] : pose;
      const out = { ...ps }; for (const k in sway) out[k] = (ps[k] || [0, 0, 0]).map((v, i) => v + sway[k][i]);
      ch.basePose = out; applyPose(ch.J, out); ch.J.root.position.y = ch.rootY;
      return ch;
    },
    // seated on a seat of height seatY (feet on the floor)
    sit(ch, at, rot, seatY = 0.95, extra = {}, t = 0) {
      const p = at.p ? at.p : at; ch.root.visible = true; ch.root.position.set(p.x, 0, p.z); ch.root.rotation.set(0, rot, 0);
      const sc = ch.root.scale.y;
      if (ch._fit !== seatY) { fitShins(ch, seatY / sc); ch._fit = seatY; }
      ch.rootY = (p.y || 0) + seatY - legLen(ch) * sc; const b = blob(ch); if (b) b.visible = false;
      const pose = over(P.sit, { head: [2 + Math.sin(t * 0.9) * 1.5, Math.sin(t * 0.5) * 3, 0], ...extra });
      ch.basePose = pose; applyPose(ch.J, pose); ch.J.root.position.y = ch.rootY; return ch;
    },
    unfit(ch) { if (ch._fit) { fitShins(ch, 0, 0); ch._fit = null; } },
    // lying on a side: head centre at `head`, body toward `feetDir`, facing `faceDir` (horizontal unit vectors)
    lie(ch, head, feetDir, faceDir, pose = {}) {
      const Y = feetDir.clone().multiplyScalar(-1).normalize(), Z = faceDir.clone().normalize(), X = new THREE.Vector3().crossVectors(Y, Z).normalize();
      const m = new THREE.Matrix4().makeBasis(X, Y, Z); ch.root.visible = true; ch.root.quaternion.setFromRotationMatrix(m);
      const pos = head.clone().addScaledVector(Y, -headH(ch)); ch.root.position.copy(pos); ch.rootY = pos.y; ch.root.position.y = 0;
      const b = blob(ch); if (b) b.visible = false;
      const ps = over({ hip_L: [-25, 0, 0], hip_R: [-35, 0, 0], knee_L: [40, 0, 0], knee_R: [50, 0, 0], shoulder_L: [-60, 0, 10], shoulder_R: [-40, 0, -20], elbow_L: [-60, 0, 0], elbow_R: [-50, 0, 0] }, pose);
      ch.basePose = ps; applyPose(ch.J, ps); ch.J.root.position.y = ch.rootY; return ch;
    },
    // walk from a to b between t0 and t1 (rot faces the direction of travel)
    walk(ch, a, b, t0, t1, t, { hz = 6, extra = {}, rot = null, bob = 0.035 } = {}) {
      const k = clamp01((t - t0) / (t1 - t0)), A = a.p || a, B = b.p || b;
      const pos = A.clone().lerp(B, k), dir = B.clone().sub(A);
      ch.root.visible = true; ch.root.position.set(pos.x, 0, pos.z); ch.root.rotation.set(0, rot ?? Math.atan2(dir.x, dir.z), 0);
      const moving = k > 0 && k < 1;
      ch.rootY = moving ? Math.abs(Math.cos(t * hz)) * bob : 0; const bl = blob(ch); if (bl) bl.visible = true;
      const pose = moving ? over(walkCycle(t, hz), extra) : over(P.stand, extra);
      ch.basePose = pose; applyPose(ch.J, pose); ch.J.root.position.y = ch.rootY; return k;
    },
    // add a head turn toward a world point onto the current pose (k = 0..1)
    look(ch, target, k = 1, limit = 70) {
      const p = ch.root.position, d = (target.p || target).clone().sub(p);
      const q = ch.root.quaternion.clone().invert(); d.applyQuaternion(q);
      let a = THREE.MathUtils.radToDeg(Math.atan2(d.x, d.z)) * k; a = THREE.MathUtils.clamp(a, -limit, limit);
      const pose = { ...ch.basePose }; pose.neck = [(pose.neck || [0, 0, 0])[0], (pose.neck || [0, 0, 0])[1] + a * 0.35, (pose.neck || [0, 0, 0])[2]]; pose.head = [(pose.head || [0, 0, 0])[0], (pose.head || [0, 0, 0])[1] + a * 0.65, (pose.head || [0, 0, 0])[2]];
      ch.basePose = pose; applyPose(ch.J, pose); ch.J.root.position.y = ch.rootY;
    },
    expr: (c, ch, e) => setExpr(c, ch, e),
    head(ch, up = 0) { const v = new THREE.Vector3(); ch.root.updateMatrixWorld(true); ch.J.head.getWorldPosition(v); v.y += ch.p.headR * 0.92 + up; return v; },
    face(ch) { return K.head(ch, -0.22); },
    fwd(ch) { return new THREE.Vector3(0, 0, 1).applyQuaternion(ch.root.quaternion).setY(0).normalize(); },
    hand(ch, s = 'R') { const v = new THREE.Vector3(); ch.root.updateMatrixWorld(true); ch.J['wrist_' + s].getWorldPosition(v); return v; },
    // attach a prop to a hand this frame
    hold(prop, ch, s = 'R', off = [0, -0.1, 0.06], rot = [0, 0, 0]) { const w = ch.J['wrist_' + s]; ch.root.updateMatrixWorld(true); prop.visible = true; const m = w.matrixWorld.clone().multiply(new THREE.Matrix4().compose(V(...off), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), V(1, 1, 1))); m.decompose(prop.position, prop.quaternion, new THREE.Vector3()); },
    // ---------------- cameras (return Director key pairs; call every frame inside update) ----------------
    camAt: (pos, target, fov = 40, roll = 0, pos2 = null, target2 = null, fov2 = null, roll2 = null) => [{ u: 0, pos: pos.toArray ? pos.toArray() : pos, target: target.toArray ? target.toArray() : target, fov, roll }, { u: 1, pos: (pos2 || pos).toArray ? (pos2 || pos).toArray() : (pos2 || pos), target: (target2 || target).toArray ? (target2 || target).toArray() : (target2 || target), fov: fov2 ?? fov, roll: roll2 ?? roll }],
    close(ch, { d = 2.6, yaw = 25, h = 0.15, fov = 40, tY = -0.12, push = 0.25, roll = 0, side = 0 } = {}) {
      const f = K.face(ch), fw = K.fwd(ch).applyAxisAngle(V(0, 1, 0), D(yaw)), right = new THREE.Vector3().crossVectors(V(0, 1, 0), fw).normalize();
      const tg = f.clone().add(V(0, tY, 0)).addScaledVector(right, side);
      return K.camAt(f.clone().addScaledVector(fw, d).add(V(0, h, 0)), tg, fov, roll, f.clone().addScaledVector(fw, d - push).add(V(0, h, 0)), tg, fov, roll);
    },
    two(a, b, { side = 1, extra = 1.0, h = 0.4, fov = 40, tY = -0.3, push = 0.3, roll = 0, bias = 0.5, swing = 0 } = {}) {
      const fa = K.face(a), fb = K.face(b), mid = fa.clone().lerp(fb, bias), ab = fb.clone().sub(fa); ab.y = 0;
      const sep = Math.max(1.2, ab.length()), n = new THREE.Vector3(-ab.z, 0, ab.x).normalize().multiplyScalar(side).applyAxisAngle(V(0, 1, 0), D(swing));
      const d = (sep * 0.5 + 1.1) / Math.tan(D(fov) / 2) * 0.62 + extra;
      const tg = mid.clone().add(V(0, tY, 0));
      return K.camAt(mid.clone().addScaledVector(n, d).add(V(0, h, 0)), tg, fov, roll, mid.clone().addScaledVector(n, d - push).add(V(0, h, 0)), tg, fov, roll);
    },
    ots(a, b, { d = 2.7, fov = 40, h = 0.15, push = 0.18, roll = 0 } = {}) {   // single of b from between the two, offset away from a
      const fb = K.face(b), fa = K.face(a), fw = K.fwd(b), toA = fa.clone().sub(fb).setY(0);
      const dist = toA.length(); toA.normalize();
      const ang = THREE.MathUtils.radToDeg(Math.atan2(new THREE.Vector3().crossVectors(fw, toA).y, fw.dot(toA)));
      const away = Math.abs(ang) < 80 ? (ang >= 0 ? -62 : 62) : ang * 0.5;
      return K.close(b, { d, yaw: away, fov, h, push, roll, side: away > 0 ? -0.25 : 0.25 });
    },
    // ---------------- labels / text ----------------
    tag(c, key, ch, text, sub, t0, cls = '', up = 0.75, rot = 0) { c.labels.push({ key, at: () => K.head(ch, ch.p.headR + up), text, sub, t0, cls, rot }); },
    screenTag(c, key, nx, ny, text, sub, t0, cls = '', rot = 0) { c.labels.push({ key, at: () => new THREE.Vector3(nx, ny, 0.5).unproject(studio.camera), text, sub, t0, cls, rot }); },
    worldTag(c, key, pos, text, sub, t0, cls = '', rot = 0) { c.labels.push({ key, at: () => pos, text, sub, t0, cls, rot }); },
    ghostFade: (ch, k) => setGhostOpacity(ch, k),
    allChars,
  };
  return K;
}
