// Shared kit for "What If Your Bully Turned Into a Girl": world (sets at fixed X offsets), cast, poses, camera helper,
// the 2D doodle layer (impact bursts, sparkles, sweat, REC frames, speed lines) and DOM overlays (title, stamp, HUD).
// Style: 3D toon world + hand-drawn 2D accents. Fonts: Permanent Marker (titles/stamps), Fredoka (subs/tags/HUD).
import * as THREE from 'three';
import { POSES, applyPose, fitShins } from '../../rig.js';
import { makeUI } from './ui.js';
import { ball } from '../../parts.js';
import { ease, seg, clamp01, walkCycle as walkCycleK } from '../../director.js';
import { Crowd3D } from '../../env/crowd3d.js';
import { rand, resetSeed, toonMat, toonMesh } from '../../toon.js';
import { buildWBHallway, KIDS } from '../../env/westbrook.js';
import * as WR from '../../env/westbrook_rooms.js';
import * as WT from '../../env/westbrook_town.js';

export const PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z);
export const sm = x => x * x * (3 - 2 * x);
export const OX = { hall: 0, class: 200, cafe: 300, locker: 400, office: 500, campus: 600, porch: 700, kitchen: 800, bedroom: 900, thrift: 1000, bus: 1100, apt: 1200, walk: 1300 };
const BUILD = { hall: (ox) => buildWBHallway(ox, { crowd: false }), class: WR.buildWBClassroom, cafe: WR.buildWBCafeteria, locker: WR.buildWBLockerRoom, office: WR.buildWBOffice, campus: WR.buildWBCampus,
  porch: WT.buildPorch, kitchen: WT.buildKitchen, bedroom: WT.buildBedroom, thrift: WT.buildThrift, bus: WT.buildBusInterior, apt: WT.buildApartment, walk: WT.buildWalkHome };

// ---------------------------------------------------------------- poses (degrees, rig joint convention)
export const P = {
  ...POSES,
  stand: { head: [3, 0, 2], neck: [2, 0, 0] },
  // hand flat on the locker beside her head (MC faces the locker; right arm forward/up/out)
  slam: { spine: [15, 0, 0], chest: [8, 0, 0], neck: [-24, 0, 0], head: [4, 0, 0], shoulder_R: [-118, -4, -12], elbow_R: [-4, 0, 0], wrist_R: [-50, 0, 0], shoulder_L: [4, 0, 6], elbow_L: [-12, 0, 0] },
  slamWind: { spine: [2, 0, 0], shoulder_R: [-60, 0, -40], elbow_R: [-90, 0, 0], shoulder_L: [4, 0, 6], elbow_L: [-12, 0, 0] },
  // back to the locker, hands clutched at the chest, shoulders up (scared)
  // knees bent, sliding down the locker: keeps her head well below his (no overlapping faces in any angle)
  pinned: { hip_L: [-56, 0, 4], hip_R: [-56, 0, -4], knee_L: [98, 0, 0], knee_R: [98, 0, 0], ankle_L: [-40, 0, 0], ankle_R: [-40, 0, 0], spine: [-6, 0, 0], neck: [6, -12, 0], head: [8, -20, 4], shoulder_L: [-34, 22, 16], elbow_L: [-112, 0, 0], shoulder_R: [-34, -22, -16], elbow_R: [-112, 0, 0] },
  pinnedLook: { hip_L: [-56, 0, 4], hip_R: [-56, 0, -4], knee_L: [98, 0, 0], knee_R: [98, 0, 0], ankle_L: [-40, 0, 0], ankle_R: [-40, 0, 0], spine: [-8, 0, 0], neck: [-4, 0, 0], head: [-16, 0, 3], shoulder_L: [-34, 22, 16], elbow_L: [-112, 0, 0], shoulder_R: [-34, -22, -16], elbow_R: [-112, 0, 0] },
  yell: { spine: [-8, 0, 0], head: [-14, 0, 0], shoulder_R: [-120, 0, -30], elbow_R: [-120, 0, 0], shoulder_L: [-120, 0, 30], elbow_L: [-120, 0, 0] },
  phoneUp: { shoulder_R: [-80, 0, -12], elbow_R: [-60, 0, 0], head: [-4, 0, 0] },
  kneel: { hip_L: [-78, 0, 6], hip_R: [-20, 0, -6], knee_L: [150, 0, 0], knee_R: [110, 0, 0], ankle_L: [40, 0, 0], ankle_R: [20, 0, 0], spine: [16, 0, 0], neck: [-6, 0, 0] },
  fistOut: { shoulder_R: [-86, 0, -4], elbow_R: [-10, 0, 0], wrist_R: [0, 0, 0] },
  punchWind: { spine: [-4, -20, 0], chest: [0, -16, 0], shoulder_R: [-40, 30, -50], elbow_R: [-110, 0, 0], shoulder_L: [-50, 0, 20], elbow_L: [-80, 0, 0] },
  punch: { spine: [10, 20, 0], chest: [6, 14, 0], shoulder_R: [-92, -10, -6], elbow_R: [-6, 0, 0], shoulder_L: [-40, 0, 26], elbow_L: [-90, 0, 0] },
  cheer: { shoulder_L: [-165, 0, 22], elbow_L: [-10, 0, 0], shoulder_R: [-165, 0, -22], elbow_R: [-10, 0, 0], head: [-10, 0, 0] },
};

// ---------------------------------------------------------------- overlays (DOM) + episode CSS
function makeOverlays() {
  const css = document.createElement('style'); css.id = 'bullyCss'; css.textContent = `
    #sub { font-family: 'Fredoka', 'Arial Rounded MT Bold', sans-serif !important; font-weight: 700 !important; letter-spacing: 0 !important;
      font-size: calc(100vh * 0.06) !important; -webkit-text-stroke: calc(100vh * 0.010) #10142a !important; }
    /* minimal callouts: straight dark capsule, thin light border, glowing accent dot, hairline stem (no tilt, no paper boxes) */
    .tag .pill { font-family: 'Fredoka', sans-serif !important; background: rgba(28,18,44,.80) !important; color: #f6e6c8 !important;
      border: .22vh solid rgba(246,230,200,.32) !important; border-radius: 99vh !important; padding: 1.2vh 3vh !important;
      box-shadow: 0 .6vh 2.6vh rgba(10,6,20,.35) !important; display: flex !important; align-items: center; gap: 1.2vh; white-space: nowrap; }
    .tag .pill::before { content: ''; flex: none; width: 1.4vh; height: 1.4vh; border-radius: 50%; background: var(--ac, #f6e6c8); box-shadow: 0 0 1.4vh var(--ac, #f6e6c8); }
    .tag .pill b { display: inline !important; font-weight: 600 !important; font-size: 4.3vh !important; letter-spacing: .02em; color: #f6e6c8 !important; }
    .tag .pill i { display: inline; font-weight: 500 !important; font-size: 3vh !important; color: rgba(246,230,200,.72) !important; }
    .tag .stem { width: .22vh !important; height: 4.2vh !important; background: linear-gradient(rgba(246,230,200,.75), rgba(246,230,200,0)) !important; }
    .tag.red { --ac: #f2756a; } .tag.blue { --ac: #7fb2ff; } .tag.yel { --ac: #f7c34e; } .tag.duck { --ac: #7fe0c0; }
    #doodle { position:absolute; inset:0; pointer-events:none; }
    #bTitle { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; justify-content:center; pointer-events:none; opacity:0;
      font-family:'Permanent Marker', cursive; color:#fff; text-align:center; line-height:0.98; transform-origin:50% 50%; }
    #bTitle .l1 { font-size: 9vh; color:#fff; -webkit-text-stroke: .45vh #10142a; paint-order: stroke fill; text-shadow: 0 1.2vh 0 #10142a; transform: rotate(-3deg); }
    #bTitle .l2 { font-size: 15vh; color:#ffd23f; -webkit-text-stroke: .6vh #10142a; paint-order: stroke fill; text-shadow: 0 1.4vh 0 #10142a; transform: rotate(-3deg); margin-top: 1vh; }
    #bTitle .l3 { font-size: 12vh; color:#ff5a4a; -webkit-text-stroke: .55vh #10142a; paint-order: stroke fill; text-shadow: 0 1.3vh 0 #10142a; transform: rotate(-2deg); }
    #bStamp { position:absolute; left:50%; top:18%; transform:translate(-50%,-50%); pointer-events:none; opacity:0; text-align:center;
      font-family:'Fredoka', sans-serif; font-weight:700; color:#f7c34e; font-size: 6vh; letter-spacing:.06em; line-height:1.1; padding: 1.6vh 4vh;
      background: rgba(28,18,44,.82); border: .22vh solid rgba(246,230,200,.32); border-radius: 99vh; text-shadow: 0 0 2.2vh rgba(247,195,78,.7); box-shadow: 0 .8vh 3vh rgba(10,6,20,.4); }
    #bStamp small { display:block; font-size: 2.4vh; font-weight:500; letter-spacing:.02em; color: rgba(246,230,200,.75); text-shadow:none; }
    #bChapter { position:absolute; left:4vh; top:5vh; pointer-events:none; opacity:0; font-family:'Permanent Marker', cursive; font-size: 7vh; color:#fff;
      -webkit-text-stroke: .4vh #10142a; paint-order: stroke fill; text-shadow: 0 .9vh 0 #10142a; transform: rotate(-4deg); transform-origin: 0 50%; }
    #bChapter small { display:block; font-family:'Fredoka', sans-serif; font-weight:700; font-size: 3.2vh; color:#ffd23f; -webkit-text-stroke: .25vh #10142a; }`;
  document.head.appendChild(css);
  const el = (id, tag = 'div') => { let e = document.getElementById(id); if (!e) { e = document.createElement(tag); e.id = id; const sub = document.getElementById('sub'); document.body.insertBefore(e, sub); } return e; };
  const doodle = el('doodle', 'canvas');
  const title = el('bTitle'), stamp = el('bStamp'), chapter = el('bChapter');
  return { doodle, title, stamp, chapter, hideAll() { title.style.opacity = 0; stamp.style.opacity = 0; chapter.style.opacity = 0; } };
}

// ---------------------------------------------------------------- 2D doodle layer (drawn every frame over the 3D)
export function makeDoodles(studio, canvas) {
  const g = canvas.getContext('2d'); let W = 0, H = 0;
  const INK = '#10142a';
  const list = [];
  const D = {
    clear() { list.length = 0; },
    add(fn) { list.push(fn); },
    proj(v) { const p = v.clone().project(studio.camera); return { x: (p.x * 0.5 + 0.5) * W, y: (-p.y * 0.5 + 0.5) * H, ok: p.z < 1 }; },
    draw(t) {
      if (canvas.width !== studio.w || canvas.height !== studio.h) { canvas.width = studio.w; canvas.height = studio.h; }
      W = canvas.width; H = canvas.height; g.clearRect(0, 0, W, H);
      for (const fn of list) { g.save(); fn(g, W, H, t); g.restore(); }
    },
    // ---- primitives (sizes in units of screen height)
    burst(x, y, r, k, { color = '#ffd23f', spikes = 12, seed = 1 } = {}) {   // comic impact star, k = 0..1 life
      return (c, w, h) => { if (k <= 0 || k >= 1) return; const R = r * h * (0.6 + 0.6 * ease.out(Math.min(1, k * 3))), a = 1 - sm(clamp01((k - 0.55) / 0.45));
        c.globalAlpha = a; c.translate(x, y); c.beginPath(); resetSeed(seed);
        for (let i = 0; i <= spikes * 2; i++) { const ang = i / (spikes * 2) * PI * 2, rr = i % 2 ? R * (0.45 + rand() * 0.15) : R * (0.9 + rand() * 0.2); c.lineTo(Math.cos(ang) * rr, Math.sin(ang) * rr); }
        c.closePath(); c.fillStyle = color; c.fill(); c.lineWidth = h * 0.006; c.strokeStyle = INK; c.stroke();
        c.beginPath(); for (let i = 0; i < 8; i++) { const ang = i / 8 * PI * 2 + 0.2; c.moveTo(Math.cos(ang) * R * 1.15, Math.sin(ang) * R * 1.15); c.lineTo(Math.cos(ang) * R * 1.5, Math.sin(ang) * R * 1.5); } c.stroke(); };
    },
    sparkles(x, y, r, t, { n = 7, color = '#fff6b0', seed = 3 } = {}) {   // twinkling 4-point stars around a point
      return (c, w, h) => { resetSeed(seed); for (let i = 0; i < n; i++) { const a = rand() * PI * 2, d = r * h * (0.5 + rand() * 0.6), ph = rand() * 6, s = h * 0.016 * (0.6 + 0.6 * Math.max(0, Math.sin(t * 7 + ph)));
        const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d * 0.8; c.fillStyle = color; c.strokeStyle = INK; c.lineWidth = h * 0.0025; c.beginPath();
        for (let k = 0; k < 8; k++) { const ang = k / 8 * PI * 2, rr = k % 2 ? s * 0.28 : s; c.lineTo(px + Math.cos(ang) * rr, py + Math.sin(ang) * rr); } c.closePath(); c.fill(); c.stroke(); } };
    },
    sweat(x, y, s, k = 1) { return (c, w, h) => { const S = s * h, yy = y + (1 - k) * -S * 0.4; c.globalAlpha = Math.min(1, k * 2); c.fillStyle = '#bfe6ff'; c.strokeStyle = INK; c.lineWidth = h * 0.004;
      c.beginPath(); c.moveTo(x, yy - S); c.quadraticCurveTo(x + S * 0.7, yy, x, yy + S * 0.45); c.quadraticCurveTo(x - S * 0.7, yy, x, yy - S); c.fill(); c.stroke(); }; },
    bang(x, y, s, k) { return (c, w, h) => { if (k <= 0 || k >= 1) return; const S = s * h, a = 1 - sm(clamp01((k - 0.6) / 0.4)); c.globalAlpha = a; c.translate(x, y); c.rotate(-0.12); c.scale(0.7 + 0.4 * ease.out(Math.min(1, k * 4)), 0.7 + 0.4 * ease.out(Math.min(1, k * 4)));
      c.font = `${S}px "Permanent Marker"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = h * 0.014; c.strokeStyle = INK; c.strokeText('BANG!', 0, 0); c.fillStyle = '#ffffff'; c.fillText('BANG!', 0, 0); }; },
    mark(x, y, s, txt = '!', k = 1, color = '#ffd23f') { return (c, w, h) => { const S = s * h * (0.7 + 0.3 * ease.out(clamp01(k))); c.globalAlpha = clamp01(k * 3); c.font = `${S}px "Permanent Marker"`; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.lineWidth = h * 0.01; c.strokeStyle = INK; c.strokeText(txt, x, y); c.fillStyle = color; c.fillText(txt, x, y); }; },
    rec(x, y, ww, hh, t) { return (c, w, h) => { const W2 = ww * h, H2 = hh * h, L = Math.min(W2, H2) * 0.28; c.strokeStyle = '#ffffff'; c.lineWidth = h * 0.004; c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 4;
      for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { c.beginPath(); c.moveTo(x + sx * W2 / 2, y + sy * (H2 / 2 - L)); c.lineTo(x + sx * W2 / 2, y + sy * H2 / 2); c.lineTo(x + sx * (W2 / 2 - L), y + sy * H2 / 2); c.stroke(); }
      if (Math.sin(t * 6) > -0.3) { c.fillStyle = '#ff3b30'; c.beginPath(); c.arc(x - W2 / 2 + h * 0.012, y - H2 / 2 + h * 0.012, h * 0.006, 0, 7); c.fill(); } }; },
    speedLines(cx, cy, k, { n = 26, color = 'rgba(255,255,255,0.85)', seed = 5 } = {}) { return (c, w, h) => { resetSeed(seed); c.strokeStyle = color; c.lineCap = 'round';
      for (let i = 0; i < n; i++) { const a = rand() * PI * 2, r0 = h * (0.45 + rand() * 0.25), r1 = r0 + h * (0.12 + rand() * 0.25) * k; c.lineWidth = h * (0.003 + rand() * 0.004); c.beginPath(); c.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); c.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); c.stroke(); } }; },
    vhs(t, k) { return (c, w, h) => { if (k <= 0) return; c.globalAlpha = 0.55 * k; resetSeed(Math.floor(t * 24)); for (let i = 0; i < 9; i++) { const y = rand() * h; c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(0, y, w, h * (0.004 + rand() * 0.01)); }
      c.globalAlpha = k; c.font = `${h * 0.06}px "Permanent Marker"`; c.fillStyle = '#ffffff'; c.strokeStyle = INK; c.lineWidth = h * 0.008; c.strokeText('◀◀ REWIND', w * 0.06, h * 0.12); c.fillText('◀◀ REWIND', w * 0.06, h * 0.12); }; },
  };
  return D;
}

// ---------------------------------------------------------------- hand props
function makeProps(studio) {
  const g = (...m) => { const o = new THREE.Group(); m.forEach(x => o.add(x)); studio.scene.add(o); o.visible = false; return o; };
  const bx = (w, h, d, c, o = 0.5) => toonMesh(new THREE.BoxGeometry(w, h, d), toonMat(c), { outlineScale: o });
  const phone = () => { const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.13, 0.25), new THREE.MeshBasicMaterial({ color: '#9fd0ff' })); sc.position.z = 0.017; return g(bx(0.16, 0.3, 0.03, '#22242e', 0.4), sc); };
  const Pr = {
    phone: phone(), phone2: phone(),
    wallet: g(bx(0.34, 0.24, 0.06, '#6a4a2a')),
    cash: g(bx(0.32, 0.03, 0.15, '#7ab86a', 0.35)),
    xxl: (() => { const o = g(bx(0.12, 1.9, 1.7, '#c8302a', 0.6)); return o; })(),
    hood: (() => {   // MC's orange hoodie thrown over Jackie's head: a drape over head + shoulders
      const m = toonMat('#f28a2e'); const o = new THREE.Group();
      const dome = toonMesh(new THREE.SphereGeometry(0.62, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.62), m); o.add(dome);
      const skirt = toonMesh(new THREE.CylinderGeometry(0.56, 0.78, 1.1, 24, 1, true), toonMat('#f28a2e', { side: THREE.DoubleSide })); skirt.position.y = -0.62; o.add(skirt);
      for (const s of [-1, 1]) { const sl = toonMesh(new THREE.CylinderGeometry(0.12, 0.13, 0.9, 10), m); sl.position.set(s * 0.62, -0.75, 0.1); sl.rotation.z = s * 0.25; o.add(sl); }
      studio.scene.add(o); o.visible = false; return o; })(),
    sweater: (() => { const t = canvasTexLocal(); const m = toonMesh(new THREE.BoxGeometry(0.1, 1.2, 1.0), [toonMat('#3f9a92'), toonMat('#3f9a92'), toonMat('#3f9a92'), toonMat('#3f9a92'), toonMat('#ffffff', { map: t }), toonMat('#ffffff', { map: t })], { outlineScale: 0.5 }); return g(m); })(),
  };
  return Pr;
}
import { canvasTex, inkPath } from '../../toon.js';
function canvasTexLocal() { return canvasTex(128, 128, (ctx, w, h) => { ctx.fillStyle = '#3f9a92'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#f7cc3a'; ctx.beginPath(); ctx.ellipse(60, 74, 30, 18, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(84, 52, 14, 0, 7); ctx.fill(); ctx.fillStyle = '#f08a24'; ctx.beginPath(); ctx.moveTo(96, 50); ctx.lineTo(110, 54); ctx.lineTo(96, 58); ctx.fill(); }); }

// ---------------------------------------------------------------- world
export function buildWorld(studio, which = Object.keys(OX), extraCast = false) {
  const sets = {};
  for (const k of which) { sets[k] = BUILD[k](OX[k]); studio.scene.add(sets[k].root); }
  if (studio.bg) studio.bg.visible = false;
  const C = {
    mc: studio.add('mcTall', { id: 'mc' }),
    jackie: studio.add('jackie', { id: 'jackie', outfit: 'duck' }),
    jake: studio.add('jake', { id: 'jake' }),
  };
  if (extraCast) {   // the main episode: Jackie's other outfits + supporting cast
    C.jackieH = studio.add('jackie', { id: 'jackieH', outfit: 'hoodie' });
    C.jackieJ = studio.add('jackie', { id: 'jackieJ', outfit: 'duckJacket' });
    for (const k of ['bMom', 'brooke', 'tanner', 'freshman', 'senior', 'jakeDuck', 'brody']) C[k] = studio.add(k, { id: k });
    C.mcTee = studio.add('mcTee', { id: 'mcTee' });
    C.mate1 = studio.add('senior', { id: 'mate1', colors: { top: '#c8302a', topDark: '#9e221e', accent: '#ffffff', hair: '#2a2024' } });
    C.mate2 = studio.add('tanner', { id: 'mate2', colors: { top: '#c8302a', topDark: '#9e221e', hair: '#8a5a3a', print: '' } });
  }
  for (const ch of Object.values(C)) { ch.anim = null; ch.root.visible = false; ch.key = ch.key || Math.random().toString(36).slice(2); }
  const O = makeOverlays();
  const D = makeDoodles(studio, O.doodle);
  const U = makeUI();
  const Pr = makeProps(studio);
  return { sets, C, O, D, U, Pr, crowds: {} };
}

// room limits for cameras (half-width x, half-depth z, ceiling y) in set-local coords
const BOUNDS = { hall: [5.3, 31, 7.0], class: [9.6, 8.6, 7.0], cafe: [14.5, 11.5, 7.8], locker: [6.6, 6.6, 6.8], office: [6.6, 5.2, 6.8], bedroom: [7.2, 5.7, 6.8], apt: [5.7, 4.7, 6.8], kitchen: [7.7, 5.7, 7.0], thrift: [9.6, 7.6, 7.3], bus: [3.6, 14.6, 5.4] };
// ---------------------------------------------------------------- helpers used by every chapter
export function makeKit(studio, W, ctx) {
  const { sets, C, O, D } = W;
  const all = Object.values(C);
  const blob = (ch) => ch.root.children.find(o => o.material === studio.shadowMat);
  const L = ctx.L;
  // every room crowd hides students next to / in front of the lens (never block a shot, never put the camera inside a head)
  const fwd = new THREE.Vector3();
  const nearHide = (p) => { const cam = studio.camera; cam.getWorldDirection(fwd); const fl = Math.hypot(fwd.x, fwd.z) || 1, fx = fwd.x / fl, fz = fwd.z / fl;
    const dx = p.x - cam.position.x, dz = p.z - cam.position.z; if (Math.hypot(dx, dz) < 2.4) return false; const al = dx * fx + dz * fz, lat = Math.abs(dx * fz - dz * fx); return !(al > 0 && al < 4.6 && lat < 1.0 + al * 0.28); };
  for (const k in sets) for (const cr of sets[k].crowds || []) { const ox = sets[k].origin.x; cr.visibleIf = (p) => nearHide({ x: p.x + (cr.group.parent === sets[k].root ? ox : 0), z: p.z }); }
  const K = {
    nearHide,
    ...W, P, V, props: Object.values(W.Pr || {}),
    T: id => L[id].start - 0.06,
    at: (id, f) => L[id].start + (L[id].end - L[id].start) * f,
    word(id, w) { const x = L[id].words.find(o => o.w.toLowerCase().replace(/[^a-z$0-9]/g, '').startsWith(w)); return x ? x.s : L[id].start; },
    stage(name) {
      for (const k in sets) sets[k].root.visible = k === name;
      K.bedLie(false);
      const S = sets[name]; studio.scene.background = S.bg; K.cur = S; K.curName = name; K.camOX = S.origin.x;
      for (const ch of all) ch.root.visible = false;
      for (const o of K.props || []) o.visible = false;
      for (const k in W.crowds) W.crowds[k].group.visible = false;
      return S;
    },
    // place a character: at = mark | Vector3 | [x,z] in set-local coords
    put(ch, at, rot = null, pose = P.stand, { y = 0, idle = 1, t = 0, dx = 0, dz = 0 } = {}) {
      let p; if (Array.isArray(at)) p = V(K.cur.origin.x + at[0], 0, at[1]); else if (at.p) { p = at.p; if (rot == null) rot = at.rot; } else p = at;
      ch.root.visible = true; ch.root.position.set(p.x + dx, 0, p.z + dz); ch.root.rotation.set(0, rot || 0, 0);
      ch.rootY = y + (p.y || 0); const b = blob(ch); if (b) b.visible = Math.abs(ch.rootY) < 0.05;
      const out = idle ? K.life(ch, pose, t || K.now || 0, idle) : { ...pose };
      ch.basePose = out; applyPose(ch.J, out); ch.J.root.position.y = ch.rootY; return ch;
    },
    head(ch, up = 0) { const v = new THREE.Vector3(); ch.root.updateMatrixWorld(true); ch.J.head.getWorldPosition(v); v.y += ch.p.headR * 0.92 + up; return v; },
    hand(ch, s = 'R') { const v = new THREE.Vector3(); ch.root.updateMatrixWorld(true); ch.J['wrist_' + s].getWorldPosition(v); return v; },
    // camera keys in SET-LOCAL coords (x is offset by the current set's origin)
    cam(p, tg, fov = 40, roll = 0, p2 = null, tg2 = null, fov2 = null, roll2 = null) {
      // set-local keys: resolved against the active set's origin when the shot starts (K.resolveCam)
      return [{ u: 0, pos: p, target: tg, fov, roll, local: true }, { u: 1, pos: p2 || p, target: tg2 || tg, fov: fov2 ?? fov, roll: roll2 ?? roll, local: true }];
    },
    // a camera that always finds the speaker's face: 3/4 front, slightly above eye line, gentle push. Reads the
    // character's live position/facing (use as shot.camF). side = angle off their nose (rad, + = their left), dist from the head.
    // a camera that always finds the speaker's face: tries angles/distances around their nose until the line of sight is clear
    // of every other character and the camera is inside the room; the choice is made once per shot (no flipping).
    faceCamF(ch, { dist = 4.2, side = 0.45, up = 0.25, fov = 36, roll = 6, push = 0.4, tx = 0, ty = -0.1, tz = 0, front = false } = {}) {
      // front: true -> strongly prefer the speaker's front; people behind the lens don't count (hideNearLens removes them)
      let pick = null;
      const score = (pos, hd) => {
        const B = BOUNDS[K.curName]; if (B) { const lx = pos.x - K.cur.origin.x; if (Math.abs(lx) > B[0] || Math.abs(pos.z) > B[1] || pos.y > B[2]) return -99; }
        const seg = hd.clone().sub(pos), L = seg.length(); seg.normalize(); let clr = 2, near = 0;
        for (const o of Object.values(C)) { if (o === ch || !o.root.visible) continue;
          for (const up2 of [0, -0.9, -1.8]) { const q = K.head(o, up2), d = q.clone().sub(pos), al = d.dot(seg); if (d.length() < 2.4 && (!front || al > 0.3)) near = Math.max(near, 2.4 - d.length());
            if (al > 0.2 && al < L - 0.3) clr = Math.min(clr, d.clone().sub(seg.clone().multiplyScalar(al)).length()); } }
        return Math.min(clr, 1.4) - near * 0.8; };
      return (c, u) => { const hd = K.head(ch);
        if (!pick) { let best = -1e9;
          for (const ds of [1, 0.82, 0.66]) for (const sd of [0, 0.25, -0.25, 0.5, -0.5, 0.8, -0.8, 1.1, -1.1, 1.4, -1.4]) { const a = ch.root.rotation.y + side + sd * Math.sign(side || 1), d = dist * ds;
            const pos = new THREE.Vector3(hd.x + Math.sin(a) * d, hd.y + up, hd.z + Math.cos(a) * d); const sc = score(pos, hd) - Math.abs(sd) * (front ? 0.5 : 0.12) - (1 - ds) * 0.5;
            if (sc > best) { best = sc; pick = { a, d }; } } }
        const d = pick.d - push * ease.inOut(u) * (pick.d / dist);
        const pos = [hd.x + Math.sin(pick.a) * d, hd.y + up, hd.z + Math.cos(pick.a) * d], tg = [hd.x + tx, hd.y + ty, hd.z + tz];
        return [{ u: 0, pos, target: tg, fov, roll }, { u: 1, pos, target: tg, fov, roll }]; };
    },
    // hide any character whose head is right at the lens (never a giant beanie in the foreground)
    hideNearLens(keep) { const cam = studio.camera.position; for (const o of Object.values(C)) if (o !== keep && o.root.visible && K.head(o, -0.4).distanceTo(cam) < 2.0) o.root.visible = false; },
    run(t, hz = 11) { const p = walkCycleK(t, hz); for (const k of ['hip_L', 'hip_R', 'knee_L', 'knee_R', 'shoulder_L', 'shoulder_R', 'elbow_L', 'elbow_R']) if (p[k]) p[k] = p[k].map(v => v * 1.8); p.spine = [12, 0, 0]; return p; },
    // fall forward onto the face, pivoting over the feet (k = 0 standing .. 1 flat on the floor)
    faceplant(ch, k) { ch.root.rotation.order = 'YXZ'; ch.root.rotation.x = (PI / 2 - 0.08) * sm(clamp01(k)); ch.root.position.y = 0.32 * sm(clamp01(k)); },
    // students in a ring holding phones up (REC frames drawn by K.recFrames). focus = world point they watch.
    addPhoneCrowd(name, setName, people, focus) {
      const cr = K.addCrowd(name, new Crowd3D(people, { posture: 'stand', seed: 300 + people.length }), setName); cr.visibleIf = (p) => nearHide({ x: p.x + sets[setName].origin.x, z: p.z });
      const phoneMat = toonMat('#2a2e3a'), scr = new THREE.MeshBasicMaterial({ color: '#9fd0ff' }); cr.phones = [];
      for (const p of people) { if (rand() < 0.35) continue; const ph = new THREE.Group(); ph.add(toonMesh(new THREE.BoxGeometry(0.16, 0.3, 0.03), phoneMat, { outlineScale: 0.4 })); const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.13, 0.25), scr); sc.position.z = -0.02; sc.rotation.y = PI; ph.add(sc);
        const d = V(focus.x - p.x, 0, focus.z - p.z).normalize(); ph.position.set(p.x + d.x * 0.42, 2.55 + rand() * 0.35, p.z + d.z * 0.42); ph.lookAt(focus.x, ph.position.y, focus.z); ph.userData.p = p; cr.group.add(ph); cr.phones.push(ph); }
      cr.showPhones = (on) => cr.phones.forEach(ph => { const w = ph.getWorldPosition(new THREE.Vector3()); ph.visible = on && studio.camera.position.distanceTo(w) > 2.2 && nearHide({ x: ph.userData.p.x + sets[setName].origin.x, z: ph.userData.p.z }); });
      // REC frames only on at most 2 phones that are clearly on screen, mid-distance, away from the centre subject (no spam over faces)
      cr.recFrames = (t, every = 3) => { const cam = studio.camera.position, W2 = studio.w, H2 = studio.h, cand = [];
        cr.phones.forEach((ph, i) => { if (!ph.visible) return; const wp = ph.getWorldPosition(new THREE.Vector3()), d = wp.distanceTo(cam); if (d < 3.5 || d > 13) return;
          const q = D.proj(wp); if (!q.ok || q.x < W2 * 0.1 || q.x > W2 * 0.9 || q.y < H2 * 0.12 || q.y > H2 * 0.75 || Math.abs(q.x - W2 / 2) < W2 * 0.16) return; cand.push({ q, d, i }); });
        cand.sort((a, b) => a.d - b.d); cand.slice(0, 2).forEach(({ q, d, i }) => D.add(D.rec(q.x, q.y, 0.05 * 6 / d, 0.08 * 6 / d, t + i))); };
      cr.hop = (h) => cr.people.forEach((p, i) => { p.hop = h * (0.6 + (i % 5) * 0.12); });
      return cr;
    },
    resolveCam(sh) { if (!sh.cam || sh._camDone) return; const ox = K.camOX ?? 0; sh.cam = sh.cam.map(k => k.local ? { ...k, local: false, pos: [k.pos[0] + ox, k.pos[1], k.pos[2]], target: [k.target[0] + ox, k.target[1], k.target[2]] } : k); sh._camDone = true; },
    tag(c, key, ch, text, sub, t0, cls = '', up = 0.75, rot = 0) { c.labels.push({ key, at: () => K.head(ch, ch.p.headR + up), text, sub, t0, cls, rot: 0 }); },
    worldTag(c, key, pos, text, sub, t0, cls = '', rot = 0) { c.labels.push({ key, at: () => pos, text, sub, t0, cls, rot: 0 }); },
    sit(ch, at, rot, seatY = 0.95, extra = {}, t = 0) {
      let p; if (Array.isArray(at)) p = V(K.cur.origin.x + at[0], 0, at[1]); else if (at.p) { p = at.p; if (rot == null) rot = at.rot; } else p = at;
      ch.root.visible = true; ch.root.position.set(p.x, 0, p.z); ch.root.rotation.set(0, rot || 0, 0);
      const legLen = ch.p.thigh + ch.p.shin + ch.p.ankleH;
      if (ch._fit !== seatY) { fitShins(ch, seatY, 1); ch._fit = seatY; }
      ch.rootY = seatY - legLen; const b = blob(ch); if (b) b.visible = false;
      const pose = K.life(ch, { ...P.sit, head: [2, 0, 0], ...extra }, t || K.now || 0, 0.8);
      ch.basePose = pose; applyPose(ch.J, pose); ch.J.root.position.y = ch.rootY; return ch;
    },
    // crowds registered per set (shown per shot): K.addCrowd('monday', crowd, 'hall'); K.crowd('monday')
    // idle life layered on any pose: breathing (chest + shoulders), slow weight shift, head drift/tilt. Per-character phase.
    life(ch, pose, t, amt = 1) {
      const ph = ch._ph ?? (ch._ph = [...ch.key].reduce((a, c) => a + c.charCodeAt(0), 0) * 0.37), b = Math.sin(t * 1.7 + ph);
      const add = { chest: [b * 1.6, 0, Math.sin(t * 0.43 + ph) * 1.4], spine: [0, Math.sin(t * 0.31 + ph) * 2.0, Math.sin(t * 0.43 + ph) * -1.0],
        head: [Math.sin(t * 0.9 + ph) * 2.2, Math.sin(t * 0.52 + ph * 1.3) * 4.5, Math.sin(t * 0.37 + ph) * 2.0],
        shoulder_L: [0, 0, b * 1.8], shoulder_R: [0, 0, -b * 1.8], elbow_L: [Math.sin(t * 0.6 + ph) * 3, 0, 0], elbow_R: [Math.sin(t * 0.6 + ph + 1) * 3, 0, 0] };
      const out = { ...pose }; for (const k in add) out[k] = (pose[k] || [0, 0, 0]).map((v, i) => v + add[k][i] * amt); return out;
    },
    studioCam() { return studio.camera; },
    studioScene() { return studio.scene; },
    addCrowd(name, crowd, setName) { sets[setName].root.add(crowd.group); W.crowds[name] = crowd; crowd.group.visible = false; return crowd; },
    crowd(name, on = true) { const c = W.crowds[name]; c.group.visible = on; return c; },
    unsit(ch) { if (ch._fit != null) { fitShins(ch, 0, 0); ch._fit = null; } },
    // lying shots only: thin pillow under the head + puffier blanket up to the chest (other bedroom shots keep the original bed)
    bedLie(on) { const bed = sets.bedroom && sets.bedroom.bed; if (!bed) return; const bl = bed.children[2], pl = bed.children[3];
      if (!bl.userData.o) { bl.userData.o = [bl.position.clone(), bl.scale.clone()]; pl.userData.o = [pl.position.clone(), pl.scale.clone()]; }
      if (on) { bl.position.set(0, 2.03, 1.1); bl.scale.set(1, 1.0, 1); pl.position.set(0, 1.81, -2.6); pl.scale.set(1, 0.44, 1); }
      else { for (const m of [bl, pl]) { m.position.copy(m.userData.o[0]); m.scale.copy(m.userData.o[1]); } } },
    lie(ch, head, yaw, pose = {}) {
      ch.root.visible = true; const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-PI / 2, yaw, 0, 'YXZ'));
      ch.root.quaternion.copy(q); const hh = ch.p.thigh + ch.p.shin + ch.p.ankleH + ch.p.pelvisH + ch.p.torsoLen + ch.p.neckLen + ch.p.headR * 0.92;
      const dir = new THREE.Vector3(0, 0, 1).applyAxisAngle(V(0, 1, 0), yaw); ch.root.position.set(head.x + dir.x * hh, 0, head.z + dir.z * hh);
      const b = blob(ch); if (b) b.visible = false;
      const ps = { hip_L: [-6, 0, 4], hip_R: [-4, 0, -4], shoulder_L: [-10, 0, 10], shoulder_R: [-10, 0, -10], ...pose };
      ch.rootY = head.y; ch.basePose = ps; applyPose(ch.J, ps); ch.root.position.y = ch.rootY; return ch;
    },
    hold(prop, ch, s = 'R', off = [0, -0.1, 0.05], rot = null) { ch.root.updateMatrixWorld(true); prop.visible = true; ch.J['wrist_' + s].getWorldPosition(prop.position);
      const q = new THREE.Quaternion(); ch.J['wrist_' + s].getWorldQuaternion(q); prop.position.add(V(...off).applyQuaternion(q)); if (rot) prop.rotation.set(...rot); else prop.quaternion.copy(q); return prop; },
    chapter(c, title, sub, t, t0, dur = 2.6) { const k = clamp01((t - t0) / 0.3), ko = clamp01((t - t0 - dur) / 0.35), el = O.chapter; el.innerHTML = `${title}${sub ? `<small>${sub}</small>` : ''}`; el.style.opacity = k * (1 - ko); el.style.transform = `rotate(-4deg) scale(${0.7 + 0.3 * ease.out(k)})`; },
    flashback(c, on = true) { const f = c.fx; if (on) { c.look.sat = 0.28; c.look.vig = 0.62; f.uTint.value.setRGB(0.86, 0.95, 1.12); } else f.uTint.value.setRGB(1, 1, 1); },
    stamp(html, k) { O.stamp.innerHTML = html; O.stamp.style.opacity = k; O.stamp.style.transform = `translate(-50%,-50%) scale(${0.85 + 0.15 * ease.out(clamp01(k))})`; },
  };
  return K;
}
