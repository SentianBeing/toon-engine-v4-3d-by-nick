// Camp Pinehollow: lakeside summer camp (day + night), bonfire clearing with a little stage, and the inside of
// your cabin at night (log walls, bunks, moonlit window, ghost-light FX, a long moon shadow on the floor).
// Same house style as the other sets: cel-shaded props with ink outlines + unlit painted walls/backdrops.
import * as THREE from 'three';
import { toonMat, toonMesh, canvasTex, inkPath, curve, rand, resetSeed, INK } from '../toon.js';
import { ball } from '../parts.js';
import { mk, box, cyl, at, plane, wallTex, room, rep, windowArt, glowSprite } from './sets.js';

const PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------------------------------------------------------------- props
// hand-drawn pine needles: scalloped tiers of needle clumps with ink undersides + light dashes (marker-drawing look)
const PINE_MATS = {};
function pineMat(variant) {
  if (PINE_MATS[variant]) return PINE_MATS[variant];
  const [base, dark, light] = [['#2f6e45', '#1f4e33', '#5aa06a'], ['#3a7d4f', '#24583a', '#6cb47a'], ['#2a6340', '#1a4430', '#4f9461']][variant];
  const tex = canvasTex(256, 256, (ctx, w, h) => {
    resetSeed(90 + variant);
    const g = ctx.createLinearGradient(0, h, 0, 0); g.addColorStop(0, dark); g.addColorStop(0.5, base); g.addColorStop(1, light); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    for (let row = 0; row < 7; row++) {
      const y = h - row * (h / 6.2) - 8;
      for (let x = -10; x < w + 20; x += 22 + rand() * 8) {
        const r = 14 + rand() * 6;
        ctx.fillStyle = row % 2 ? base : light; ctx.globalAlpha = 0.55; ctx.beginPath(); ctx.arc(x, y - r * 0.4, r, PI, 0); ctx.fill(); ctx.globalAlpha = 1;
        inkPath(ctx, curve(t => [x - r + t * 2 * r, y - r * 0.4 + Math.sin(t * PI) * r * 0.55], 8), { width: 2.5, color: 'rgba(15,40,25,0.75)', jitter: 1 });
        for (let k = 0; k < 3; k++) { const a = PI + 0.4 + rand() * 2.3; inkPath(ctx, [[x + Math.cos(a) * r * 0.3, y - r * 0.4 + Math.sin(a) * r * 0.3], [x + Math.cos(a) * r * 0.9, y - r * 0.4 + Math.sin(a) * r * 0.9]], { width: 1.6, color: 'rgba(200,240,190,0.45)', jitter: 0.6 }); }
      }
    }
  });
  tex.wrapS = THREE.RepeatWrapping;
  return (PINE_MATS[variant] = toonMat('#ffffff', { map: tex }));
}
let barkMat = null;
const BARK = () => toonMat('#ffffff', { map: canvasTex(64, 128, (ctx, w, h) => { ctx.fillStyle = '#6a4428'; ctx.fillRect(0, 0, w, h); for (let i = 0; i < 9; i++) { const x = (i / 9) * w + 2; inkPath(ctx, [[x, 0], [x + 3, h * 0.5], [x - 2, h]], { width: 2, color: 'rgba(40,24,12,0.7)', jitter: 1.5 }); } }) });
export function pine(h = 9, r = 2.4) {
  const g = new THREE.Group(); barkMat = barkMat || BARK();
  g.add(at(toonMesh(new THREE.CylinderGeometry(0.22, 0.32, h * 0.3, 8), barkMat, { outlineScale: 0.7 }), 0, h * 0.15, 0));
  const v = Math.floor(rand() * 3);
  for (let k = 0; k < 3; k++) {
    const rr = r * (1 - k * 0.26), hh = h * (0.42 - k * 0.06);
    const c = toonMesh(new THREE.ConeGeometry(rr, hh, 10), pineMat((v + k) % 3), { outlineScale: 0.9 });
    c.position.y = h * 0.28 + k * h * 0.22 + hh / 2; c.rotation.y = rand() * PI; g.add(c);
  }
  return g;
}
let _stone = null;
export function stoneMat() { return _stone || (_stone = toonMat('#ffffff', { map: canvasTex(128, 128, (ctx, w, h) => { resetSeed(3); ctx.fillStyle = '#9a9aa4'; ctx.fillRect(0, 0, w, h); for (let i = 0; i < 14; i++) { ctx.fillStyle = rand() < 0.5 ? 'rgba(70,70,82,0.45)' : 'rgba(200,200,210,0.45)'; ctx.beginPath(); ctx.ellipse(rand() * w, rand() * h, 8 + rand() * 14, 5 + rand() * 8, rand() * 3, 0, 7); ctx.fill(); } for (let i = 0; i < 6; i++) { const x = rand() * w, y = rand() * h; inkPath(ctx, [[x, y], [x + 14, y + 6], [x + 20, y + 2]], { width: 1.5, color: 'rgba(40,40,50,0.6)' }); } }) })); }
function logTex(w, h, base, dark, { rows = 10, night = false } = {}) {
  return canvasTex(w, h, (ctx) => {
    resetSeed(17); const rh = h / rows;
    for (let i = 0; i < rows; i++) {
      const y = i * rh, g = ctx.createLinearGradient(0, y, 0, y + rh);
      g.addColorStop(0, dark); g.addColorStop(0.25, base); g.addColorStop(0.7, base); g.addColorStop(1, dark);
      ctx.fillStyle = g; ctx.fillRect(0, y, w, rh);
      inkPath(ctx, [[0, y + 1], [w, y + 1]], { width: 4, color: night ? '#120c22' : '#3a2214', jitter: 1.5 });
      for (let k = 0; k < 4; k++) { const x = rand() * w; inkPath(ctx, [[x, y + rh * 0.4], [x + 30 + rand() * 50, y + rh * 0.45]], { width: 2, color: 'rgba(40,20,10,0.35)', jitter: 1 }); }
      if (rand() < 0.35) { const x = rand() * w; ctx.fillStyle = 'rgba(40,20,10,0.35)'; ctx.beginPath(); ctx.ellipse(x, y + rh / 2, 9, 6, 0, 0, 7); ctx.fill(); }
    }
  });
}
export function trophyProp() {
  const g = new THREE.Group(), gold = toonMat('#f2c23a');
  const pts = [V(0, 0, 0), V(0.22, 0, 0), V(0.22, 0.06, 0), V(0.08, 0.1, 0), V(0.06, 0.3, 0), V(0.1, 0.36, 0), V(0.3, 0.5, 0), V(0.34, 0.78, 0), V(0.32, 0.8, 0), V(0, 0.8, 0)].map(p => new THREE.Vector2(p.x, p.y));
  g.add(toonMesh(new THREE.LatheGeometry(pts, 20), gold, { outlineScale: 1.1 }));
  for (const s of [-1, 1]) { const hnd = toonMesh(new THREE.TorusGeometry(0.12, 0.03, 8, 16, PI), gold, { outlineScale: 1.1 }); hnd.position.set(s * 0.33, 0.6, 0); hnd.rotation.z = s * -PI / 2; g.add(hnd); }
  g.add(at(box(0.36, 0.14, 0.36, '#4a2c1c'), 0, -0.07, 0));
  return g;
}
export function crownProp() {
  const g = new THREE.Group(), gold = toonMat('#f5c84a');
  const band = toonMesh(new THREE.CylinderGeometry(0.2, 0.19, 0.1, 18, 1, true), gold, { outlineScale: 1.1 }); band.material.side = THREE.DoubleSide; g.add(band);
  for (let k = 0; k < 6; k++) { const a = k / 6 * PI * 2, sp = toonMesh(new THREE.ConeGeometry(0.05, 0.16, 4), gold, { outlineScale: 1.1 }); sp.position.set(Math.cos(a) * 0.19, 0.12, Math.sin(a) * 0.19); g.add(sp); const gem = ball(0.025, k % 2 ? '#e2493c' : '#3f7fd6'); gem.position.set(Math.cos(a) * 0.205, 0.0, Math.sin(a) * 0.205); g.add(gem); }
  return g;
}
export function cashProp(n = 5) {   // fanned bills
  const g = new THREE.Group();
  const tex = canvasTex(256, 112, (ctx, w, h) => { ctx.fillStyle = '#9fd38a'; ctx.fillRect(0, 0, w, h); ctx.strokeStyle = '#3f7a3c'; ctx.lineWidth = 6; ctx.strokeRect(6, 6, w - 12, h - 12); ctx.fillStyle = '#3f7a3c'; ctx.beginPath(); ctx.ellipse(w / 2, h / 2, 26, 32, 0, 0, 7); ctx.fill(); ctx.font = '900 44px Nunito, Arial'; ctx.fillText('100', 18, 50); ctx.fillText('100', w - 92, h - 18); });
  for (let i = 0; i < n; i++) { const b = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.22), new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide })); b.position.set(0, 0.11, i * 0.004); b.geometry.translate(0, 0.11, 0); b.rotation.z = (i - (n - 1) / 2) * 0.22; g.add(b); }
  g.userData.tex = tex;
  return g;
}
export function crossProp() {
  const tex = canvasTex(128, 512, (ctx, w, h) => { resetSeed(7); ctx.fillStyle = '#c87a34'; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 9; i++) { const x = 10 + rand() * (w - 20); inkPath(ctx, [[x, 0], [x + (rand() - 0.5) * 14, h]], { width: 2 + rand() * 3, color: 'rgba(120,60,20,0.55)', jitter: 3 }); }
    ctx.fillStyle = 'rgba(255,200,130,0.35)'; ctx.fillRect(w * 0.12, 0, w * 0.12, h); });
  const mat = toonMat('#ffffff', { map: tex });
  const g = new THREE.Group();
  g.add(at(toonMesh(new THREE.BoxGeometry(0.16, 1.15, 0.12), mat, { outlineScale: 1.2 }), 0, 0.2, 0));
  g.add(at(toonMesh(new THREE.BoxGeometry(0.62, 0.16, 0.12), mat, { outlineScale: 1.2 }), 0, 0.45, 0));
  return g;
}
export function duffelProp(color = '#2f4f8f') {
  const g = new THREE.Group();
  const b = toonMesh(new THREE.CapsuleGeometry(0.3, 0.75, 6, 12).rotateZ(PI / 2), toonMat(color), { outlineScale: 1 }); g.add(b);
  g.add(at(box(0.08, 0.62, 0.62, '#1b2142', { ol: 0.6 }), 0.28, 0, 0)); g.add(at(box(0.08, 0.62, 0.62, '#1b2142', { ol: 0.6 }), -0.28, 0, 0));
  const strap = toonMesh(new THREE.TorusGeometry(0.32, 0.03, 6, 16, PI), toonMat('#1b2142'), { outlineScale: 0.6 }); strap.position.y = 0.22; g.add(strap);
  return g;
}

// flame sprite sheet: 4 hand-drawn flame frames
function flameTex(seed) {
  return canvasTex(128, 192, (ctx, w, h) => {
    resetSeed(seed);
    const layer = (sc, col) => { const pts = []; const n = 7; for (let k = 0; k <= n; k++) { const a = PI + k / n * PI; pts.push([w / 2 + Math.cos(a) * w * 0.38 * sc, h * 0.82 + Math.sin(a) * -h * 0.1 * sc]); } pts.push([w / 2 + w * 0.2 * sc, h * 0.5]); pts.push([w / 2 + (rand() - 0.5) * 30, h * (0.9 - 0.85 * sc)]); pts.push([w / 2 - w * 0.22 * sc, h * 0.45]); inkPath(ctx, pts, { width: 0.1, color: col, fill: col, close: true, jitter: 3 }); };
    layer(1, '#f2622a'); layer(0.72, '#f7a23a'); layer(0.45, '#ffe07a');
  });
}

// ================================================================= CAMP EXTERIOR (day / night)
// Layout (local): lake north (z < -12), cabins row at z = -2 facing +Z, lawn + dirt path south, bonfire clearing at
// (0,-8) with a little stage on its north side (lake + moon behind it), welcome arch at z = +16.
export function buildCampExterior(ox) {
  const S = mk('campExt', ox); S.bg.set('#9cc8ee');
  resetSeed(41);
  const grassTex = (night) => rep(canvasTex(512, 512, (ctx, w, h) => {
    resetSeed(8); const C = night ? { b: '#24402e', d: '#1a3022', l: '#335a40', t: '#14261b', f: null } : { b: '#62a252', d: '#4e8a42', l: '#7cbc63', t: '#3c7234', f: ['#fff6c8', '#f7d24a', '#f2a0b8'] };
    ctx.fillStyle = C.b; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 26; i++) { const x = rand() * w, y = rand() * h, r = 30 + rand() * 60, col = rand() < 0.5 ? C.d : C.l, rot = rand() * 3; for (const [dx, dy] of [[0, 0], [w, 0], [-w, 0], [0, h], [0, -h]]) { ctx.fillStyle = col; ctx.globalAlpha = 0.35; ctx.beginPath(); ctx.ellipse(x + dx, y + dy, r, r * 0.6, rot, 0, 7); ctx.fill(); } } ctx.globalAlpha = 1;
    for (let i = 0; i < 520; i++) { const x = rand() * w, y = rand() * h, s = 5 + rand() * 6; ctx.strokeStyle = rand() < 0.6 ? C.t : C.l; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(x - s * 0.5, y - s); ctx.lineTo(x, y); ctx.lineTo(x + s * 0.4, y - s * 1.1); ctx.stroke(); }
    if (C.f) for (let i = 0; i < 26; i++) { ctx.fillStyle = C.f[i % 3]; const x = rand() * w, y = rand() * h; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.arc(x + Math.cos(k * 1.26) * 3, y + Math.sin(k * 1.26) * 3, 2.2, 0, 7); ctx.fill(); } }
  }), 14, 10);
  S.grass = { day: grassTex(false), night: grassTex(true) };
  const ground = plane(180, 120, S.grass.day); ground.rotation.x = -PI / 2; ground.position.set(0, 0, 40); S.root.add(ground); S.ground = ground;
  // dirt path + clearing
  const dirtT = (night) => canvasTex(512, 512, (ctx, w, h) => { resetSeed(9); ctx.fillStyle = night ? '#4a3c3a' : '#c9a777'; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 30; i++) { ctx.fillStyle = night ? 'rgba(25,20,28,0.25)' : (rand() < 0.5 ? 'rgba(150,115,70,0.3)' : 'rgba(225,200,150,0.35)'); ctx.beginPath(); ctx.ellipse(rand() * w, rand() * h, 30 + rand() * 50, 14 + rand() * 20, rand() * 3, 0, 7); ctx.fill(); }
    for (let i = 0; i < 90; i++) { const x = rand() * w, y = rand() * h, r = 3 + rand() * 5; ctx.fillStyle = night ? '#5a4c4c' : '#e0c79a'; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.7, 0, 0, 7); ctx.fill(); ctx.strokeStyle = night ? 'rgba(15,10,18,0.7)' : 'rgba(110,80,45,0.7)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(x, y + 0.5, r, r * 0.7, 0, 0.2, PI - 0.2); ctx.stroke(); }
    for (let i = 0; i < 18; i++) { const x = rand() * w, y = rand() * h; inkPath(ctx, [[x, y], [x + 20 + rand() * 30, y + (rand() - 0.5) * 8]], { width: 1.6, color: night ? 'rgba(15,10,18,0.5)' : 'rgba(120,85,50,0.5)', jitter: 1 }); } });
  S.dirt = { day: dirtT(false), night: dirtT(true) };
  const path = plane(4.2, 46, rep(S.dirt.day.clone(), 1, 8)); path.material.map.needsUpdate = true; path.rotation.x = -PI / 2; path.position.set(0, 0.02, 18); S.root.add(path); S.path = path;
  const clear = new THREE.Mesh(new THREE.CircleGeometry(8.5, 40), new THREE.MeshBasicMaterial({ map: S.dirt.day })); clear.rotation.x = -PI / 2; clear.position.set(0, 0.025, -7); S.root.add(clear); S.clear = clear;
  // lake + shore
  const waterT = (night) => canvasTex(512, 512, (ctx, w, h) => { resetSeed(5); const g = ctx.createLinearGradient(0, 0, 0, h); if (night) { g.addColorStop(0, '#0e1a3e'); g.addColorStop(1, '#1d3264'); } else { g.addColorStop(0, '#3f86c8'); g.addColorStop(1, '#6fb2e0'); } ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { const x = rand() * w, y = rand() * h; inkPath(ctx, [[x, y], [x + 18 + rand() * 30, y]], { width: 3, color: night ? 'rgba(140,170,240,0.35)' : 'rgba(255,255,255,0.55)', jitter: 1 }); } });
  S.water = { day: waterT(false), night: waterT(true) };
  const lake = plane(220, 90, rep(S.water.day, 6, 3)); lake.rotation.x = -PI / 2; lake.position.set(0, 0.04, -58); S.root.add(lake); S.lake = lake;
  const shore = plane(220, 2.2, rep(canvasTex(128, 32, (ctx, w, h) => { ctx.fillStyle = '#d8c08a'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#b9a070'; for (let i = 0; i < 30; i++) ctx.fillRect(Math.random() * w, Math.random() * h, 3, 2); }), 40, 1)); shore.rotation.x = -PI / 2; shore.position.set(0, 0.03, -12.6); S.root.add(shore); S.shore = shore;
  // moon reflection streak (night)
  S.moonRefl = plane(5, 40, canvasTex(64, 512, (ctx, w, h) => { for (let y = 0; y < h; y += 10) { const a = 0.55 * (1 - y / h); ctx.fillStyle = `rgba(240,240,210,${a})`; const ww = w * (0.3 + Math.random() * 0.6); ctx.fillRect((w - ww) / 2, y, ww, 4); } }), { transparent: true, depthWrite: false });
  S.moonRefl.rotation.x = -PI / 2; S.moonRefl.position.set(-8, 0.06, -36); S.root.add(S.moonRefl);
  // dock
  const dock = new THREE.Group(); dock.position.set(9, 0, -13); S.root.add(dock);
  dock.add(at(box(2.6, 0.25, 14, '#a8784a'), 0, 0.55, -7));
  for (let z = 0; z > -14.1; z -= 3.5) for (const x of [-1.15, 1.15]) dock.add(at(cyl(0.14, 0.14, 1.6, '#6a4428', { seg: 8 }), x, 0.2, z));
  const canoe = toonMesh(new THREE.CapsuleGeometry(0.45, 3.4, 4, 10).rotateX(PI / 2), toonMat('#d0402e'), { outlineScale: 1 }); canoe.scale.y = 0.45; canoe.position.set(12.2, 0.18, -17); canoe.rotation.y = 0.15; S.root.add(canoe);
  // painted backdrop: mountains + treeline, day / night
  const back = (night) => canvasTex(2048, 512, (ctx, w, h) => {
    resetSeed(night ? 61 : 62);
    const sky = ctx.createLinearGradient(0, 0, 0, h); if (night) { sky.addColorStop(0, '#08102c'); sky.addColorStop(1, '#22346a'); } else { sky.addColorStop(0, '#8ec3ef'); sky.addColorStop(1, '#d8eeff'); }
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
    if (night) { for (let i = 0; i < 160; i++) { ctx.fillStyle = `rgba(255,255,255,${0.4 + rand() * 0.6})`; ctx.fillRect(rand() * w, rand() * h * 0.55, 2, 2); } ctx.save(); ctx.shadowColor = '#e8f0ff'; ctx.shadowBlur = 60; ctx.fillStyle = '#f6f4e2'; ctx.beginPath(); ctx.arc(w * 0.42, h * 0.2, 34, 0, 7); ctx.fill(); ctx.restore(); }
    else { ctx.fillStyle = 'rgba(255,255,255,0.9)'; for (let i = 0; i < 6; i++) { const cx = rand() * w, cy = h * (0.12 + rand() * 0.2); ctx.beginPath(); ctx.ellipse(cx, cy, 70, 22, 0, 0, 7); ctx.ellipse(cx + 40, cy - 14, 46, 22, 0, 0, 7); ctx.fill(); } }
    const mtn = (base, amp, col, step) => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, h); let y = base; for (let x = 0; x <= w; x += step) { y = base - amp * (0.5 + 0.5 * Math.sin(x * 0.004 + rand())) - rand() * amp * 0.3; ctx.lineTo(x, y); } ctx.lineTo(w, h); ctx.fill(); };
    mtn(h * 0.62, h * 0.32, night ? '#1a2550' : '#8aa6c8', 120); mtn(h * 0.72, h * 0.2, night ? '#152040' : '#6f8fb4', 90);
    for (let x = -10; x < w; x += 14 + rand() * 10) { const th = 50 + rand() * 60, b = h * 0.86 + rand() * 10; ctx.fillStyle = night ? '#0c1a20' : ['#2f6e45', '#3d7a50', '#285e3c'][Math.floor(rand() * 3)]; ctx.beginPath(); ctx.moveTo(x - 14, b); ctx.lineTo(x, b - th); ctx.lineTo(x + 14, b); ctx.fill(); }
    ctx.fillStyle = night ? '#0c1a20' : '#2f6e45'; ctx.fillRect(0, h * 0.86, w, h * 0.14);
  });
  S.backTex = { day: back(false), night: back(true) };
  S.backTex.dusk = canvasTex(2048, 512, (ctx, w, h) => { resetSeed(63); const sky = ctx.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#4a3a8a'); sky.addColorStop(0.5, '#e07a8a'); sky.addColorStop(0.8, '#f8b26a'); sky.addColorStop(1, '#ffd98a'); ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
    ctx.save(); ctx.shadowColor = '#ffe2a0'; ctx.shadowBlur = 90; ctx.fillStyle = '#fff2c8'; ctx.beginPath(); ctx.arc(w * 0.6, h * 0.62, 50, 0, 7); ctx.fill(); ctx.restore();
    for (let i = 0; i < 6; i++) { ctx.fillStyle = 'rgba(255,180,170,0.6)'; ctx.beginPath(); ctx.ellipse(rand() * w, h * (0.15 + rand() * 0.25), 90, 14, 0, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#5a4a7a'; ctx.beginPath(); ctx.moveTo(0, h); for (let x = 0; x <= w; x += 110) ctx.lineTo(x, h * 0.6 - Math.sin(x * 0.004) * h * 0.2 - rand() * 30); ctx.lineTo(w, h); ctx.fill();
    for (let x = -10; x < w; x += 14 + rand() * 10) { const th = 50 + rand() * 60, b = h * 0.86; ctx.fillStyle = '#2a2a48'; ctx.beginPath(); ctx.moveTo(x - 14, b); ctx.lineTo(x, b - th); ctx.lineTo(x + 14, b); ctx.fill(); }
    ctx.fillStyle = '#2a2a48'; ctx.fillRect(0, h * 0.86, w, h * 0.14); });
  const bk = plane(420, 105, S.backTex.day); bk.position.set(0, 30, -100); S.root.add(bk); S.back = bk;
  const bkS = plane(420, 105, S.backTex.day); bkS.position.set(0, 30, 130); bkS.rotation.y = PI; S.root.add(bkS); S.backS = bkS;
  // pines: ring of forest around camp + a few singles
  S.pines = [];
  const addPine = (x, z, s = 1) => { const p = pine(8 * s + rand() * 3, 2.2 * s + rand() * 0.6); p.position.set(x, 0, z); p.rotation.y = rand() * PI; S.root.add(p); S.pines.push(p); };
  for (let i = 0; i < 26; i++) addPine(-46 + rand() * 6, -10 + i * 3.2 + rand());
  for (let i = 0; i < 26; i++) addPine(42 + rand() * 6, -10 + i * 3.2 + rand());
  for (let i = 0; i < 30; i++) addPine(-44 + i * 3 + rand(), 9 + rand() * 4 + (Math.abs(-44 + i * 3) < 5 ? 40 : 0) + (Math.abs(-44 + i * 3) < 12 ? 6 : 0));
  for (const [x, z] of [[-14, -9], [24, -7], [-24, 4], [24, 5], [-8, 8], [11, 7]]) addPine(x, z, 1.1);
  // cabins
  const cabTex = logTex(512, 256, '#a8743f', '#6e4524', { rows: 8 });
  S.cabins = [];
  const cabin = (x, z, label, ry = 0) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; S.root.add(g);
    g.add(at(box(7, 4.2, 6, '#ffffff', { mat: toonMat('#ffffff', { map: cabTex }) }), 0, 2.1, 0));
    const rg = new THREE.CylinderGeometry(0.01, 4.9, 2.6, 4, 1); rg.rotateY(PI / 4); const roof = toonMesh(rg, toonMat('#3d5a3a')); roof.scale.set(1.08, 1, 0.92); roof.position.y = 5.5; g.add(roof);
    g.add(at(box(1.4, 2.5, 0.12, '#5a3420'), -1.2, 1.25, 3.02));
    const winMat = new THREE.MeshBasicMaterial({ color: '#2a3a5a' });
    const win = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.1), winMat); win.position.set(1.7, 2.4, 3.03); g.add(win);
    g.add(at(box(1.7, 0.12, 0.15, '#5a3420', { ol: 0.5 }), 1.7, 1.8, 3.08));
    g.add(at(box(7.6, 0.25, 1.6, '#8a5a34'), 0, 0.12, 3.6));
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.5), new THREE.MeshBasicMaterial({ map: canvasTex(256, 80, (ctx, w, h) => { ctx.fillStyle = '#e8d2a0'; ctx.fillRect(0, 0, w, h); ctx.strokeStyle = '#3a2214'; ctx.lineWidth = 6; ctx.strokeRect(3, 3, w - 6, h - 6); ctx.fillStyle = '#3a2214'; ctx.font = '900 46px Nunito, Arial'; ctx.textAlign = 'center'; ctx.fillText(label, w / 2, 57); }) }));
    sign.position.set(-1.2, 3.0, 3.05); g.add(sign);
    g.userData.win = win; S.cabins.push(g); return g;
  };
  cabin(-30, -1, 'OWL'); cabin(-19, -2, 'BEAR'); S.myCabin = cabin(-19 + 38, -2, 'FOX'); cabin(30, -1, 'ELK'); cabin(-8.5, 9.5, 'MESS', 0);
  S.myCabin.position.set(19, 0, -2);
  // dining hall (bigger, behind-left) to fill the wide
  const hall = cabin(-30, 36, 'DINING', 0); hall.scale.set(1.6, 1.3, 1.4);
  // welcome arch over the path
  const arch = new THREE.Group(); arch.position.set(0, 0, 30); S.root.add(arch); S.arch = arch;
  for (const x of [-2.8, 2.8]) arch.add(at(cyl(0.3, 0.34, 6.2, '#7a4a2a', { seg: 10 }), x, 3.1, 0));
  arch.add(at(box(7.2, 0.4, 0.4, '#7a4a2a'), 0, 6.0, 0));
  const archSign = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 1.3), new THREE.MeshBasicMaterial({ map: canvasTex(640, 130, (ctx, w, h) => { ctx.fillStyle = '#e8c890'; ctx.fillRect(0, 0, w, h); ctx.strokeStyle = '#3a2214'; ctx.lineWidth = 10; ctx.strokeRect(5, 5, w - 10, h - 10); ctx.fillStyle = '#2f4a2a'; ctx.font = '900 68px Nunito, Arial'; ctx.textAlign = 'center'; ctx.fillText('CAMP PINEHOLLOW', w / 2, 88); }), side: THREE.DoubleSide }));
  archSign.material.side = THREE.FrontSide; archSign.position.set(0, 5.2, 0.25); arch.add(archSign);
  { const bk = archSign.clone(); bk.rotation.y = Math.PI; bk.position.z = -0.25; arch.add(bk); }   // readable from both sides (no mirrored text)
  // banner "SENIOR TRIP" between pines
  // ---- bonfire clearing (0,-7): stone ring, logs, flames, sparks, benches, stage north of it
  const BF = V(0, 0, -6.5); S.bonfire = BF;
  const fire = new THREE.Group(); fire.position.copy(BF); S.root.add(fire); S.fire = fire;
  for (let k = 0; k < 12; k++) { const a = k / 12 * PI * 2, st = toonMesh(new THREE.IcosahedronGeometry(0.32, 0), stoneMat(), { outlineScale: 0.7 }); st.position.set(Math.cos(a) * 1.25, 0.18, Math.sin(a) * 1.25); st.rotation.set(rand(), rand(), rand()); fire.add(st); }
  for (let k = 0; k < 5; k++) { const lg = cyl(0.14, 0.14, 1.9, '#5a3420', { seg: 8 }); lg.position.set(0, 0.5, 0); lg.rotation.set(0.9, k / 5 * PI * 2, 0); const p = new THREE.Group(); p.add(lg); lg.position.set(0, 0.55, 0.4); p.rotation.y = k / 5 * PI * 2; fire.add(p); }
  S.flames = [];
  const fts = [flameTex(1), flameTex(2), flameTex(3), flameTex(4)];
  for (let k = 0; k < 5; k++) { const f = new THREE.Sprite(new THREE.SpriteMaterial({ map: fts[k % 4], transparent: true, depthWrite: false })); f.userData.k = k; fire.add(f); S.flames.push(f); }
  S.fireGlow = glowSprite('rgba(255,150,60,0.9)', 9); S.fireGlow.position.set(0, 1.4, 0); fire.add(S.fireGlow);
  const groundGlow = new THREE.Mesh(new THREE.CircleGeometry(7, 32), new THREE.MeshBasicMaterial({ map: canvasTex(128, 128, (ctx, w, h) => { const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,150,70,0.55)'); g.addColorStop(1, 'rgba(255,150,70,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); }), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  groundGlow.rotation.x = -PI / 2; groundGlow.position.y = 0.05; fire.add(groundGlow); S.groundGlow = groundGlow;
  S.sparks = []; const spk = glowSprite('rgba(255,200,90,1)', 0.18);
  for (let i = 0; i < 26; i++) { const s = spk.clone(); s.material = spk.material.clone(); s.userData = { o: rand() * 10, r: rand() * 0.8, a: rand() * PI * 2 }; fire.add(s); S.sparks.push(s); }
  // stage (north of fire, lake behind)
  const stage = new THREE.Group(); stage.position.set(0, 0, -11.2); S.root.add(stage); S.stage = stage; S.stageTop = 0.9;
  stage.add(at(box(6, 0.9, 2.6, '#8a5a34'), 0, 0.45, 0));
  stage.add(at(box(6.3, 0.12, 2.8, '#a8784a'), 0, 0.92, 0));
  for (const x of [-2.9, 2.9]) { stage.add(at(cyl(0.12, 0.12, 4.2, '#6a4428', { seg: 8 }), x, 2.1, -0.9)); const lan = glowSprite('rgba(255,220,150,1)', 1.6); lan.position.set(x, 4.1, -0.8); stage.add(lan); lan.userData.night = true; stage.add(at(ball(0.18, '#f2d27a'), x, 4.1, -0.8)); }
  const banner = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 1.0), new THREE.MeshBasicMaterial({ map: canvasTex(640, 120, (ctx, w, h) => { ctx.fillStyle = '#2f4a6a'; ctx.fillRect(0, 0, w, h); for (let k = 0; k < 16; k++) { ctx.fillStyle = ['#f2c94c', '#e2493c', '#43a85a', '#3f7fd6'][k % 4]; ctx.beginPath(); ctx.moveTo(k * 40, 0); ctx.lineTo(k * 40 + 40, 0); ctx.lineTo(k * 40 + 20, 22); ctx.fill(); } ctx.fillStyle = '#ffffff'; ctx.font = '900 54px Nunito, Arial'; ctx.textAlign = 'center'; ctx.fillText('SENIOR CUP', w / 2, 92); }), side: THREE.DoubleSide }));
  banner.position.set(0, 3.7, -0.9); stage.add(banner);
  // log benches around the fire (crowd stands among them)
  for (let k = 0; k < 6; k++) { const a = PI * 0.15 + k / 5 * PI * 0.7; const lg = cyl(0.32, 0.32, 3.2, '#6a4428', { seg: 10 }); lg.rotation.z = PI / 2; const p = new THREE.Group(); p.position.set(BF.x + Math.cos(a) * 4.2, 0.32, BF.z + Math.sin(a) * 4.2); p.rotation.y = -a + PI / 2; p.add(lg); S.root.add(p); }
  S.mark('stage', 0, -11.0, 0, S.stageTop); S.mark('pathMid', 0.3, 14, PI); S.mark('bonfire', BF.x, BF.z, 0);
  // anims: flames, sparks, water drift
  S.anims.push((t) => {
    S.flames.forEach((f, i) => { const k = f.userData.k, fl = 0.85 + 0.25 * Math.sin(t * (9 + k) + k * 2) + 0.1 * Math.sin(t * 23 + k); f.position.set(Math.sin(k * 2.4) * 0.35, 0.85 + fl * 0.75, Math.cos(k * 2.4) * 0.3); f.scale.set(1.3 * (0.9 + 0.15 * Math.sin(t * 13 + k)), 2.2 * fl, 1); f.material.map = fts[(Math.floor(t * 10) + k) % 4]; });
    S.fireGlow.material.opacity = 0.8 + 0.2 * Math.sin(t * 11) * Math.sin(t * 3.7);
    S.sparks.forEach(s => { const u = ((t * 0.55 + s.userData.o) % 1); s.position.set(Math.cos(s.userData.a + t) * s.userData.r * (0.4 + u), 1.0 + u * 5.5, Math.sin(s.userData.a + t) * s.userData.r * (0.4 + u)); s.material.opacity = (1 - u) * 0.95; });
    S.lake.material.map.offset.x = t * 0.004;
  });
  // ---- boathouse on the shore by the dock (door faces the lake, sign faces the camp)
  const bh = new THREE.Group(); bh.position.set(16, 0, -10.5); S.root.add(bh); S.boathouse = bh;
  bh.add(at(box(6, 3.6, 4.4, '#ffffff', { mat: toonMat('#ffffff', { map: cabTex }) }), 0, 1.8, 0));
  { const rg2 = new THREE.CylinderGeometry(0.01, 4.3, 2.0, 4, 1); rg2.rotateY(PI / 4); const rf = toonMesh(rg2, toonMat('#7a3a2a')); rf.scale.set(1.05, 1, 0.78); rf.position.y = 4.6; bh.add(rf); }
  bh.add(at(box(3.0, 2.6, 0.12, '#4a2c18'), 0, 1.3, -2.25));
  const bhSign = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.6), new THREE.MeshBasicMaterial({ map: canvasTex(320, 80, (ctx, w, h) => { ctx.fillStyle = '#e8d2a0'; ctx.fillRect(0, 0, w, h); ctx.strokeStyle = '#3a2214'; ctx.lineWidth = 6; ctx.strokeRect(3, 3, w - 6, h - 6); ctx.fillStyle = '#3a2214'; ctx.font = '900 46px Nunito, Arial'; ctx.textAlign = 'center'; ctx.fillText('BOATHOUSE', w / 2, 57); }) }));
  bhSign.position.set(0, 2.9, 2.23); bh.add(bhSign);
  for (const x of [-1.8, 1.8]) bh.add(at(box(0.6, 0.6, 0.6, '#d0402e', { ol: 0.6 }), x, 0.3, 2.6));
  // ---- archery range (south-west lawn): targets on easels facing +X, hay bales, shooting line
  const AR = V(-26, 0, 20); S.archery = AR;
  const tgtTex = canvasTex(256, 256, (ctx, w, h) => { const cols = ['#f4f4f2', '#1a1a20', '#3f7fd6', '#e2493c', '#f2c94c']; for (let k = 0; k < 5; k++) { ctx.fillStyle = cols[k]; ctx.beginPath(); ctx.arc(128, 128, 120 - k * 24, 0, 7); ctx.fill(); ctx.strokeStyle = '#1a1a20'; ctx.lineWidth = 3; ctx.stroke(); } });
  for (let k = 0; k < 4; k++) {
    const t = new THREE.Group(); t.position.set(AR.x - 4, 0, AR.z - 4.5 + k * 3); t.rotation.y = PI / 2; S.root.add(t);
    t.add(at(box(1.6, 1.2, 0.9, '#e8c870', { mat: toonMat('#ffffff', { map: canvasTex(128, 96, (ctx, w, h) => { ctx.fillStyle = '#e0c068'; ctx.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { ctx.strokeStyle = 'rgba(150,110,40,0.6)'; ctx.lineWidth = 1.5; const x = Math.random() * w, y = Math.random() * h; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 10, y + (Math.random() - 0.5) * 4); ctx.stroke(); } }) }) }), 0, 0.6, 0));
    const face = new THREE.Mesh(new THREE.CircleGeometry(0.62, 28), new THREE.MeshBasicMaterial({ map: tgtTex })); face.position.set(0, 1.85, 0.06); t.add(face);
    t.add(at(box(0.1, 2.6, 0.1, '#6a4428'), -0.5, 1.3, -0.1)); t.add(at(box(0.1, 2.6, 0.1, '#6a4428'), 0.5, 1.3, -0.1));
  }
  { const line = plane(0.2, 12, canvasTex(8, 8, (ctx) => { ctx.fillStyle = '#f4f4f2'; ctx.fillRect(0, 0, 8, 8); })); line.rotation.x = -PI / 2; line.position.set(AR.x + 6, 0.03, AR.z); S.root.add(line); }
  // ---- the hollow tree behind the archery range (big oak, dark hole in the trunk facing +X)
  const HT = V(-36, 0, 21); S.hollowTree = HT;
  { const t = new THREE.Group(); t.position.copy(HT); S.root.add(t);
    const bk = canvasTex(256, 256, (ctx, w, h) => { ctx.fillStyle = '#7a5232'; ctx.fillRect(0, 0, w, h); for (let i = 0; i < 22; i++) { const x = Math.random() * w; inkPath(ctx, [[x, 0], [x + 6, h * 0.5], [x - 4, h]], { width: 3, color: 'rgba(45,28,14,0.75)', jitter: 2 }); } ctx.fillStyle = '#1a0e08'; ctx.beginPath(); ctx.ellipse(w * 0.25, h * 0.55, 26, 40, 0, 0, 7); ctx.fill(); inkPath(ctx, curve(u => [w * 0.25 + Math.cos(u * 6.4) * 30, h * 0.55 + Math.sin(u * 6.4) * 44], 24), { width: 4, color: '#3a2214' }); });
    t.add(at(toonMesh(new THREE.CylinderGeometry(0.9, 1.25, 5.2, 14), toonMat('#ffffff', { map: bk }), { outlineScale: 1 }), 0, 2.6, 0));
    const leaf = canvasTex(256, 256, (ctx, w, h) => { ctx.fillStyle = '#4f9a4a'; ctx.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { const x = Math.random() * w, y = Math.random() * h, r = 10 + Math.random() * 14; ctx.fillStyle = Math.random() < 0.5 ? '#3f8a3e' : '#6ab35e'; ctx.beginPath(); ctx.arc(x, y, r, PI, 0); ctx.fill(); inkPath(ctx, curve(u => [x - r + u * 2 * r, y + Math.sin(u * PI) * r * 0.4], 6), { width: 2, color: 'rgba(25,60,25,0.7)' }); } });
    const lm = toonMat('#ffffff', { map: leaf });
    for (const [x, y, z, r] of [[0, 6.8, 0, 3.4], [2.2, 6.0, 0.8, 2.4], [-2.0, 6.2, -0.6, 2.5], [0.4, 8.3, 0.3, 2.3]]) { const c = toonMesh(new THREE.IcosahedronGeometry(r, 1), lm, { outlineScale: 1 }); c.position.set(x, y, z); t.add(c); }
    S.treeHole = V(HT.x + 0.95, 2.85, HT.z - 0.35);
  }
  // ---- field lights around the south lawn (capture the flag)
  S.fieldLights = [];
  for (const [x, z] of [[-18, 16], [-18, 27], [12, 16], [12, 27]]) { const l = new THREE.Group(); l.position.set(x, 0, z); S.root.add(l); l.add(at(cyl(0.16, 0.2, 10, '#5a5e6a', { seg: 8 }), 0, 5, 0)); l.add(at(box(1.6, 0.8, 0.5, '#3a3e4a'), 0, 10, 0)); const gl = glowSprite('rgba(255,245,210,1)', 5.5); gl.position.set(0, 10, 0.3); l.add(gl); l.userData.glow = gl; S.fieldLights.push(l); }
  S.setFieldLights = (k) => S.fieldLights.forEach(l => { l.userData.glow.visible = S.mode !== 'day'; l.userData.glow.material.opacity = k; });
  S.setMode = (m) => {
    const night = m === 'night' || m === 'dusk', dusk = m === 'dusk'; S.mode = m;
    S.ground.material.map = night ? S.grass.night : S.grass.day; S.clear.material.map = night ? S.dirt.night : S.dirt.day;
    S.path.material.color.set(night ? '#5a4c4c' : '#ffffff');
    S.lake.material.map = rep(night ? S.water.night : S.water.day, 6, 3); S.shore.material.color.set(night ? '#5a5560' : '#ffffff');
    S.back.material.map = dusk ? S.backTex.dusk : night ? S.backTex.night : S.backTex.day; S.backS.material.map = S.back.material.map;
    S.ground.material.map = dusk ? S.grass.day : S.ground.material.map; S.ground.material.color.set(dusk ? '#c8b8c8' : '#ffffff'); S.clear.material.map = dusk ? S.dirt.day : S.clear.material.map; S.clear.material.color.set(dusk ? '#c8b0b0' : '#ffffff');
    S.lake.material.color.set(dusk ? '#e8c0d0' : '#ffffff'); if (dusk) S.lake.material.map = rep(S.water.day, 6, 3); S.path.material.color.set(dusk ? '#d8c0c0' : night ? '#5a4c4c' : '#ffffff');
    [S.ground, S.clear, S.lake, S.back, S.backS].forEach(o => o.material.needsUpdate = true);
    S.moonRefl.visible = night && !dusk; S.fire.visible = night && !dusk; if (S.fieldLights) S.fieldLights.forEach(l => { l.userData.glow.visible = night; l.userData.glow.material.opacity = 1; });
    S.cabins.forEach(c => c.userData.win.material.color.set(night ? '#ffd98a' : '#2a3a5a'));
    S.root.traverse(o => { if (o.userData && o.userData.night) o.visible = night; });
    S.bg.set(dusk ? '#e89a7a' : night ? '#08102c' : '#8ec3ef');
  };
  S.setMode('day');
  return S;
}

// ================================================================= CABIN INTERIOR (night)
// Room 13 x 11 x 6.5. Back wall (z=-5.5) has the moonlit window; bunks on the left wall; footlocker, hooks,
// pennant, the pale outline on the wall where the cross used to hang. You stand by the window, she kneels in front.
export function buildCabinInterior(ox) {
  const S = mk('cabin', ox); S.bg.set('#0b0f22');
  const W = 13, D = 11, H = 6.5;
  const walls = logTex(2048, 1024, '#5a4a78', '#2e2448', { rows: 14, night: true });   // moonlit (cool) logs
  const shade = (tex, draw) => canvasTex(2048, 1024, (ctx, w, h) => { ctx.drawImage(tex.image, 0, 0, w, h); draw && draw(ctx, w, h); const vg = ctx.createRadialGradient(w * 0.5, h * 0.4, h * 0.2, w * 0.5, h * 0.45, w * 0.7); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(6,4,20,0.55)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, w, h); });
  const WX = 0.56, WY = 0.14, WW = 0.2, WH = 0.42;   // window rect (fractions of back wall)
  const back = shade(walls, (ctx, w, h) => {
    resetSeed(55);
    const wx = w * WX, wy = h * WY, ww = w * WW, wh = h * WH;
    windowArt(ctx, wx, wy, ww, wh, ['#0c1850', '#24409e', '#4a64c8'], { frame: '#3a2a20', bars: true, night: false, extra: (c) => {
      for (let i = 0; i < 40; i++) { c.fillStyle = 'rgba(255,255,255,0.75)'; c.fillRect(wx + rand() * ww, wy + rand() * wh * 0.55, 2, 2); }
      c.save(); c.shadowColor = '#dfe8ff'; c.shadowBlur = 80; c.fillStyle = '#f6f6ec'; c.beginPath(); c.arc(wx + ww * 0.36, wy + wh * 0.27, ww * 0.15, 0, 7); c.fill(); c.restore();
      c.fillStyle = 'rgba(190,195,220,0.5)'; c.beginPath(); c.arc(wx + ww * 0.31, wy + wh * 0.24, ww * 0.03, 0, 7); c.fill(); c.beginPath(); c.arc(wx + ww * 0.4, wy + wh * 0.31, ww * 0.022, 0, 7); c.fill();
      for (let x = wx - 10; x < wx + ww + 10; x += 16 + rand() * 12) { const th = wh * (0.18 + rand() * 0.22), b = wy + wh; c.fillStyle = '#081420'; c.beginPath(); c.moveTo(x - 16, b); c.lineTo(x, b - th); c.lineTo(x + 16, b); c.fill(); }
    } });
    // gingham curtains
    const cur = (x0, x1) => { const pts = [[x0, wy - 34], [x1, wy - 34], [x1 - (x1 - x0) * 0.25, wy + wh * 0.6], [x1 - (x1 - x0) * 0.1, wy + wh + 40], [x0, wy + wh + 40]]; ctx.save(); inkPath(ctx, pts, { width: 5, color: '#140c22', fill: '#7a3a4a', close: true }); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,0.12)'; for (let x = x0; x < x1; x += 22) ctx.fillRect(x, 0, 11, h); for (let y = 0; y < h; y += 22) ctx.fillRect(0, y, w, 11); ctx.restore(); };
    cur(wx - ww * 0.28, wx + ww * 0.06); cur(wx + ww * 1.28, wx + ww * 0.94);
    inkPath(ctx, [[wx - ww * 0.35, wy - 40], [wx + ww * 1.35, wy - 40]], { width: 10, color: '#2a1a12' });
    // pennant + the pale cross outline (where the decoration hung) + nail
    ctx.save(); ctx.translate(w * 0.2, h * 0.2); ctx.rotate(-0.06); inkPath(ctx, [[0, 0], [360, 50], [0, 110]], { width: 5, color: '#140c22', fill: '#2f6e5a', close: true }); ctx.fillStyle = '#f2e6c8'; ctx.font = '900 34px Nunito, Arial'; ctx.fillText('PINEHOLLOW', 22, 66); ctx.restore();
    ctx.fillStyle = 'rgba(150,140,190,0.55)'; ctx.fillRect(w * 0.355, h * 0.38, 26, 120); ctx.fillRect(w * 0.355 - 30, h * 0.38 + 26, 86, 24);
    ctx.fillStyle = '#1a1420'; ctx.beginPath(); ctx.arc(w * 0.355 + 13, h * 0.38 + 8, 5, 0, 7); ctx.fill();
  });
  const side = shade(walls, (ctx, w, h) => { resetSeed(56); for (const x of [0.62, 0.7, 0.78]) { ctx.fillStyle = '#2a1a12'; ctx.fillRect(w * x, h * 0.34, 12, 22); } ctx.save(); ctx.translate(w * 0.6, h * 0.37); inkPath(ctx, [[0, 0], [90, 0], [110, 160], [-20, 160]], { width: 5, color: '#140c22', fill: '#5a6a3a', close: true }); ctx.restore(); });
  const planks = rep(wallTex(256, 256, '#3e3050', (ctx, w, h) => {
    for (let y = 0; y < h; y += 32) { ctx.fillStyle = (y / 32) % 2 ? '#3a2c4a' : '#45365a'; ctx.fillRect(0, y, w, 32); inkPath(ctx, [[0, y], [w, y]], { width: 3, color: '#1c1428' }); const x = (y * 37) % w; inkPath(ctx, [[x, y], [x, y + 32]], { width: 3, color: '#1c1428' }); }
  }), 3, 5);
  room(S, { w: W, d: D, h: H, floor: planks, walls: { back, left: side, right: side }, ceil: '#1c1530' });
  // rafters
  for (const x of [-4.5, 0, 4.5]) S.root.add(at(box(0.35, 0.4, D, '#3a2c3e', { ol: 0.6 }), x, H - 0.25, 0));
  // bunk bed (left wall)
  const wood = '#6a4a3a', woodD = '#4a3228';
  const bunk = new THREE.Group(); bunk.position.set(-W / 2 + 1.25, 0, -1.2); S.root.add(bunk);
  // tall + long so the MC (big head) can sit up on the lower bunk without touching the top one
  for (const z of [-2.5, 2.5]) for (const x of [-1.0, 1.0]) bunk.add(at(box(0.22, 5.4, 0.22, woodD), x, 2.7, z));
  for (const y of [0.9, 4.0]) { bunk.add(at(box(2.1, 0.22, 5.2, wood), 0, y, 0)); bunk.add(at(box(1.9, 0.35, 4.9, '#c9c4d8', { ol: 0.6 }), 0, y + 0.28, 0)); bunk.add(at(box(1.95, 0.18, 3.3, y > 2 ? '#3f5a8a' : '#8a3a3a', { ol: 0.6 }), 0, y + 0.52, 0.75)); bunk.add(at(box(1.2, 0.3, 0.8, '#e8e4f0', { ol: 0.6 }), 0, y + 0.6, -1.9)); }
  bunk.add(at(box(0.1, 0.1, 5.0, woodD, { ol: 0.5 }), 1.05, 5.0, 0));
  // second bunk (right wall, partially seen)
  // right wall: coat hooks + a hoodie and a little shelf (kept low so cameras have room)
  S.root.add(at(box(0.5, 0.12, 2.4, woodD, { ol: 0.5 }), W / 2 - 0.3, 3.4, 2.4));
  S.root.add(at(box(0.36, 0.5, 0.36, '#c9a24a', { ol: 0.5 }), W / 2 - 0.35, 3.71, 1.8));
  // footlocker + duffel + sneakers
  S.root.add(at(box(2.0, 0.9, 1.0, '#3a5a7a'), -3.0, 0.45, -4.6));
  S.root.add(at(box(2.1, 0.1, 1.1, '#2a4a6a', { ol: 0.5 }), -3.0, 0.92, -4.6));
  const duf = duffelProp('#e07a2a'); duf.position.set(3.6, 0.32, -4.3); duf.rotation.y = 0.4; S.root.add(duf);
  // hanging bulb (off) on a cord
  S.root.add(at(cyl(0.015, 0.015, 1.6, '#151018', { seg: 4, outline: false }), 0.6, H - 0.8, 0.5));
  S.bulb = ball(0.16, '#d8d4c0'); S.bulb.position.set(0.6, H - 1.68, 0.5); S.root.add(S.bulb);
  // moonlight: shaft from the window + window-shaped patch on the floor
  const wxW = -W / 2 + W * (WX + WW / 2), wyW = H * (1 - (WY + WH / 2));
  S.windowPos = V(ox + wxW, wyW, -D / 2 + 0.05);
  const patchTex = canvasTex(256, 256, (ctx, w, h) => { const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(170,190,255,0.5)'); g.addColorStop(1, 'rgba(170,190,255,0.22)'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); ctx.fillStyle = 'rgba(0,0,0,1)'; ctx.globalCompositeOperation = 'destination-out'; ctx.fillRect(w / 2 - 7, 0, 14, h); ctx.fillRect(0, h * 0.45, w, 14); });
  S.moonPatch = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 9.5), new THREE.MeshBasicMaterial({ map: patchTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  S.moonPatch.rotation.x = -PI / 2; S.moonPatch.position.set(wxW - 0.4, 0.03, -D / 2 + 5.4); S.moonPatch.renderOrder = 1; S.root.add(S.moonPatch);
  const shaftTex = canvasTex(64, 256, (ctx, w, h) => { const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(180,200,255,0.22)'); g.addColorStop(1, 'rgba(180,200,255,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); });
  S.shafts = [];
  for (const dx of [-0.6, 0, 0.6]) { const sh = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 5.5), new THREE.MeshBasicMaterial({ map: shaftTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); sh.position.set(wxW + dx, wyW - 1.6, -D / 2 + 1.6); sh.rotation.x = -0.75; S.root.add(sh); S.shafts.push(sh); }
  // long moon shadow (your silhouette) on the floor: S.placeShadow(feetWorld, dirXZ, len, opacity)
  const shTex = canvasTex(128, 512, (ctx, w, h) => {
    ctx.fillStyle = 'rgba(2,1,10,0.95)';
    ctx.beginPath(); ctx.ellipse(w / 2, h * 0.1, w * 0.16, h * 0.08, 0, 0, 7); ctx.fill();                          // legs/feet end
    ctx.beginPath(); ctx.moveTo(w * 0.36, h * 0.06); ctx.lineTo(w * 0.64, h * 0.06); ctx.lineTo(w * 0.7, h * 0.45); ctx.lineTo(w * 0.3, h * 0.45); ctx.fill();
    ctx.beginPath(); ctx.moveTo(w * 0.2, h * 0.45); ctx.lineTo(w * 0.8, h * 0.45); ctx.lineTo(w * 0.78, h * 0.72); ctx.lineTo(w * 0.22, h * 0.72); ctx.fill();
    ctx.beginPath(); ctx.ellipse(w / 2, h * 0.84, w * 0.3, h * 0.13, 0, 0, 7); ctx.fill();                          // head
    ctx.fillRect(w * 0.78, h * 0.5, w * 0.12, h * 0.34); ctx.fillRect(w * 0.7, h * 0.74, w * 0.3, h * 0.05);     // arm + the cross
  });
  S.shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).translate(0, -0.5, 0), new THREE.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false, opacity: 0 }));
  S.shadow.rotation.x = -PI / 2; S.shadow.renderOrder = 4; S.root.add(S.shadow);
  S.placeShadow = (feet, ang, len, op, wid = 1.6) => { S.shadow.position.set(feet.x - ox, 0.04, feet.z); S.shadow.rotation.set(-PI / 2, 0, ang); S.shadow.scale.set(wid, len, 1); S.shadow.material.opacity = op; };
  // ghost light: floor puddle, aura glows, motes (placeGhostFx(worldPos, t, k))
  const ringTex = canvasTex(256, 256, (ctx, w, h) => { const g = ctx.createRadialGradient(128, 128, 20, 128, 128, 128); g.addColorStop(0, 'rgba(150,200,255,0.55)'); g.addColorStop(0.6, 'rgba(120,180,255,0.25)'); g.addColorStop(1, 'rgba(120,180,255,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); });
  S.puddle = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4), new THREE.MeshBasicMaterial({ map: ringTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); S.puddle.rotation.x = -PI / 2; S.puddle.renderOrder = 2; S.root.add(S.puddle);
  S.ghostGlow = [glowSprite('rgba(150,200,255,0.34)', 4.2), glowSprite('rgba(190,220,255,0.3)', 2.6)]; S.ghostGlow.forEach(g => S.root.add(g));
  S.motes = []; resetSeed(77); const mt = glowSprite('rgba(200,230,255,1)', 0.14);
  for (let i = 0; i < 24; i++) { const m = mt.clone(); m.material = mt.material.clone(); m.userData = { a: rand() * PI * 2, r: 0.5 + rand() * 1.1, o: rand(), s: 0.08 + rand() * 0.1 }; S.root.add(m); S.motes.push(m); }
  S.placeGhostFx = (p, t, k = 1) => {
    const lx = p.x - ox;
    S.puddle.position.set(lx, 0.05, p.z); S.puddle.material.opacity = k * (0.85 + 0.15 * Math.sin(t * 2.2));
    S.ghostGlow[0].position.set(lx, 1.6, p.z); S.ghostGlow[1].position.set(lx, 2.4, p.z);
    S.ghostGlow.forEach((g, i) => g.material.opacity = k * (0.75 + 0.25 * Math.sin(t * 1.7 + i)));
    S.motes.forEach(m => { const u = (t * 0.12 + m.userData.o) % 1; m.position.set(lx + Math.cos(m.userData.a + t * 0.4) * m.userData.r, 0.3 + u * 3.6, p.z + Math.sin(m.userData.a + t * 0.4) * m.userData.r); m.scale.setScalar(m.userData.s); m.material.opacity = k * Math.sin(u * PI) * 0.9; });
  };
  S.mark('mc', 0.9, -1.6, PI); S.mark('zoe', 0.6, 1.5, 0);
  return S;
}

// small exterior of your cabin at night for the title / rewind (uses the exterior set's FOX cabin)
