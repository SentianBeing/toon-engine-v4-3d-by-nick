// Dorm sets for "What If You Felt Everything Your Crush Felt? (2 AM Hands)" (2026-11-26).
//   buildDorm(ox): Nate + Tyler's room at night. Two beds (Nate left / Tyler right, heads to the back wall), nightstand
//     with a switchable lamp (real warm point light) + digital clock, a door with a deadbolt (left wall), moonlit window.
//     S.setLamp(on 0..1) turns the lamp on (light + bulb + shade glow); S.clock.set('2:00').
//   buildAvaRoom(ox): Ava's room - warm and cosy at night: fairy lights, lamp on, pink duvet, bed edge mark for her.
// Every surface is a lit toon material, so the lamp / moonlight actually light the room.
import * as THREE from 'three';
import { toonMat, toonMesh, canvasTex, inkPath, rand, resetSeed, INK } from '../toon.js';
import { mk, box, cyl, at, rep, windowArt, poster, glowSprite } from './sets.js';

const PI = Math.PI;
const lit = (tex, o = {}) => toonMat('#ffffff', { map: tex, soft: true, ...o });
function wallPaper(base, draw, seed = 1, w = 2048, h = 1024) {
  return canvasTex(w, h, (ctx) => {
    resetSeed(seed); ctx.fillStyle = base; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(0,0,0,0.04)'; for (let i = 0; i < 500; i++) ctx.fillRect(rand() * w, rand() * h, 3, 3);
    ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fillRect(0, h - 60, w, 60); inkPath(ctx, [[0, h - 60], [w, h - 60]], { width: 4, color: 'rgba(0,0,0,0.25)' });   // skirting
    draw && draw(ctx, w, h);
  });
}
const planks = (a, b, line) => rep(canvasTex(512, 512, (ctx, w, h) => { for (let y = 0; y < h; y += 64) { ctx.fillStyle = (y / 64) % 2 ? a : b; ctx.fillRect(0, y, w, 64); inkPath(ctx, [[0, y], [w, y]], { width: 3, color: line }); const x = (y * 53) % w; inkPath(ctx, [[x, y], [x, y + 64]], { width: 3, color: line }); } }), 4, 4);
function room(S, W, D, H, { floor, back, front, left, right, ceil }) {
  const f = new THREE.Mesh(new THREE.PlaneGeometry(W, D), lit(floor)); f.rotation.x = -PI / 2; S.root.add(f);
  const wall = (tex, w, x, z, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, H), lit(tex)); m.position.set(x, H / 2, z); m.rotation.y = ry; S.root.add(m); return m; };
  S.walls = { back: wall(back, W, 0, -D / 2, 0), front: wall(front, W, 0, D / 2, PI), left: wall(left, D, -W / 2, 0, PI / 2), right: wall(right, D, W / 2, 0, -PI / 2) };
  const c = new THREE.Mesh(new THREE.PlaneGeometry(W, D), toonMat(ceil, { soft: true })); c.rotation.x = PI / 2; c.position.y = H; S.root.add(c);
}
// a bed whose mattress top sits at y = 0.725, length 4.3 along z, head toward -z (matches the cloth-sim blanket setup)
export function dormBed(frameColor = '#6b4428', sheet = '#eef0f6', pillowC = '#ffffff') {
  const g = new THREE.Group();
  g.add(at(box(1.8, 0.4, 4.5, frameColor), 0, 0.2, 0));
  g.add(at(box(1.6, 0.35, 4.3, sheet), 0, 0.55, 0));
  g.add(at(box(1.1, 0.2, 0.6, pillowC), 0, 0.83, -1.75));
  g.add(at(box(1.9, 1.6, 0.14, frameColor), 0, 0.8, -2.28));      // headboard
  g.userData.mattress = { w: 1.6, l: 4.3, top: 0.725 };
  return g;
}
function lampProp(color = '#f2d27a', glowSize = 1.6) {
  const g = new THREE.Group();
  g.add(at(cyl(0.16, 0.2, 0.08, '#3a3a46'), 0, 0.04, 0));
  g.add(at(cyl(0.03, 0.03, 0.55, '#3a3a46'), 0, 0.33, 0));
  const shadeMat = toonMat(color, { soft: true }); const shade = at(cyl(0.2, 0.32, 0.34, color, { mat: shadeMat }), 0, 0.72, 0); g.add(shade);
  const bulbMat = new THREE.MeshBasicMaterial({ color: '#4a4030' }); const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 8), bulbMat); bulb.position.y = 0.62; g.add(bulb);
  const glow = glowSprite('rgba(255,214,150,1)', glowSize); glow.position.y = 0.66; glow.material.opacity = 0; g.add(glow);
  const light = new THREE.PointLight('#ffc98a', 0, 9, 1.6); light.position.y = 0.95; g.add(light);
  g.setOn = (k) => { light.intensity = 6.5 * k; glow.material.opacity = 0.32 * k; bulbMat.color.set(k > 0.5 ? '#fff4d6' : '#4a4030'); shadeMat.emissive = new THREE.Color(color).multiplyScalar(0.55 * k); };
  g.setOn(0); return g;
}
export function clockProp() {
  const g = new THREE.Group();
  g.add(at(box(0.5, 0.24, 0.22, '#22242e'), 0, 0.12, 0));
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 112; const ctx = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.19), new THREE.MeshBasicMaterial({ map: tex })); face.position.set(0, 0.12, 0.111); g.add(face);
  g.set = (txt, colon = true) => { ctx.fillStyle = '#120a0a'; ctx.fillRect(0, 0, 256, 112); ctx.fillStyle = '#ff3b30'; ctx.shadowColor = '#ff3b30'; ctx.shadowBlur = 14; ctx.font = 'bold 84px "Courier New", monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(colon ? txt : txt.replace(':', ' '), 128, 60); tex.needsUpdate = true; };
  g.set('2:00'); const glow = glowSprite('rgba(255,60,48,1)', 0.9); glow.position.set(0, 0.12, 0.16); glow.material.opacity = 0.35; g.add(glow);
  return g;
}
function doorProp() {
  const g = new THREE.Group();
  const tex = canvasTex(256, 512, (ctx, w, h) => { ctx.fillStyle = '#b07a4a'; ctx.fillRect(0, 0, w, h); for (const [x, y, ww, hh] of [[30, 30, 196, 200], [30, 270, 196, 210]]) { ctx.fillStyle = 'rgba(0,0,0,0.1)'; ctx.fillRect(x, y, ww, hh); inkPath(ctx, [[x, y], [x + ww, y], [x + ww, y + hh], [x, y + hh]], { width: 5, color: '#6a4426', close: true }); } });
  const door = toonMesh(new THREE.BoxGeometry(2.0, 4.6, 0.14), [toonMat('#a06a3a'), toonMat('#a06a3a'), toonMat('#a06a3a'), toonMat('#a06a3a'), lit(tex), lit(tex)], { outlineScale: 0.8 });
  door.position.y = 2.3; g.add(door);
  g.add(at(box(2.4, 0.2, 0.2, '#e8e2d2'), 0, 4.7, 0));
  const knob = toonMesh(new THREE.SphereGeometry(0.11, 16, 12), toonMat('#d8c070'), { outlineScale: 0.6 }); knob.position.set(0.72, 2.2, 0.16); g.add(knob);
  const plate = at(box(0.12, 0.3, 0.04, '#d8c070'), 0.72, 2.2, 0.08); g.add(plate);
  const bolt = new THREE.Group(); bolt.position.set(0.72, 2.95, 0.1); g.add(bolt);                 // deadbolt thumb-turn
  bolt.add(toonMesh(new THREE.CylinderGeometry(0.1, 0.1, 0.05, 20), toonMat('#d8c070'), { outlineScale: 0.6 }).rotateX(PI / 2));
  const thumb = at(box(0.05, 0.17, 0.06, '#c4aa5a'), 0, 0, 0.05); bolt.add(thumb); g.bolt = bolt; g.thumb = thumb; g.knob = knob;
  g.setLocked = (k) => { thumb.rotation.z = (1 - k) * PI / 2; };
  g.setLocked(1); return g;
}

// ================================================================= Nate + Tyler's dorm (night)
export function buildDorm(ox = 0) {
  const S = mk('dorm', ox); S.bg.set('#0e1226');
  const W = 16, D = 13, H = 7.2;
  const wp = (draw, seed) => wallPaper('#5a6aa0', draw, seed);
  const back = wp((ctx, w, h) => {
    windowArt(ctx, w * 0.42, h * 0.12, w * 0.16, h * 0.42, ['#0b1030', '#1a2a5a', '#30407a'], { night: true, frame: '#d8d2c2', curtains: '#33406a' });
    poster(ctx, w * 0.08, h * 0.16, w * 0.12, h * 0.34, '#1b2142', 'BASKETBALL', { color: '#f2a03a', size: 26 });
    poster(ctx, w * 0.72, h * 0.18, w * 0.13, h * 0.3, '#e86aa0', 'LOFI\nBEATS', { color: '#ffffff', size: 30, rot: 0.04 });
  }, 41);
  const side = wp((ctx, w, h) => { poster(ctx, w * 0.6, h * 0.2, w * 0.14, h * 0.3, '#3f9a92', 'CHEM\nLAB\nRULES', { size: 26 }); }, 42);
  room(S, W, D, H, { floor: planks('#6a4e3e', '#74574a', '#3e2a20'), back, front: side, left: side, right: side, ceil: '#2a3050' });
  // beds
  const nateBed = dormBed('#6b4428', '#eef0f6'); nateBed.position.set(-2.4, 0, -3.95); S.root.add(nateBed); S.nateBed = nateBed;
  const tylerBed = dormBed('#4a5a7a', '#e6e8ee'); tylerBed.position.set(2.8, 0, -3.95); S.root.add(tylerBed); S.tylerBed = tylerBed;
  // Tyler's blanket: a static lumpy duvet (he is under it until he sits up)
  const tb = toonMesh(new THREE.BoxGeometry(1.75, 0.32, 2.0), toonMat('#4a7a5a', { soft: true })); tb.position.set(2.8, 0.86, -3.95 + 1.15);   // over his legs only (he sits up later) S.root.add(tb); S.tylerBlanket = tb;
  // nightstand between the beds + lamp + clock + phone
  const ns = at(box(1.0, 1.0, 0.9, '#8a5a3a'), -0.95, 0.5, -5.05); S.root.add(ns);
  const lamp = lampProp(); lamp.position.set(-1.12, 1.0, -5.2); S.root.add(lamp); S.lamp = lamp;
  const clock = clockProp(); clock.position.set(-0.72, 1.0, -4.85); clock.rotation.y = -0.35; S.root.add(clock); S.clock = clock;
  // door + deadbolt on the left wall
  const door = doorProp(); door.position.set(-W / 2 + 0.08, 0, 2.4); door.rotation.y = PI / 2; S.root.add(door); S.door = door;
  // desk + chair (right front), rug
  S.root.add(at(box(3.2, 0.12, 1.4, '#c99a62'), 5.6, 1.6, 2.6)); for (const [x, z] of [[4.1, 2.0], [7.1, 2.0], [4.1, 3.2], [7.1, 3.2]]) S.root.add(at(box(0.12, 1.6, 0.12, '#8a6a4a'), x, 0.8, z));
  S.root.add(at(box(0.9, 0.6, 0.06, '#22242e'), 5.6, 2.0, 2.1));
  const rug = new THREE.Mesh(new THREE.CircleGeometry(2.2, 40), toonMat('#7a5aa0', { soft: true })); rug.rotation.x = -PI / 2; rug.position.set(0, 0.01, -1.2); rug.scale.set(1, 0.7, 1); S.root.add(rug);
  // moonlight: cool directional through the window (the studio's key is dimmed for night shots)
  const moon = new THREE.DirectionalLight('#8fa8ff', 0.0); moon.position.set(0, 6, -9); moon.target.position.set(0, 0, 0); S.root.add(moon, moon.target); S.moon = moon;
  const winGlow = glowSprite('rgba(140,170,255,1)', 4.5); winGlow.position.set(0, 4.3, -6.3); winGlow.material.opacity = 0.35; S.root.add(winGlow);
  S.setLamp = (k) => lamp.setOn(k);
  S.mark = (k, x, z, rot = 0) => { S.marks[k] = { p: new THREE.Vector3(ox + x, 0, z), rot }; };
  S.mark('nateBed', -2.4, -3.95); S.mark('tylerBed', 2.8, -3.95); S.mark('door', -W / 2 + 0.08, 2.4, PI / 2);
  S.update = () => {};
  return S;
}

// ================================================================= Ava's room (night, warm)
export function buildAvaRoom(ox = 0) {
  const S = mk('avaRoom', ox); S.bg.set('#2a1a2a');
  const W = 14, D = 12, H = 7.0;
  const wp = (draw, seed) => wallPaper('#c4a0c8', draw, seed);
  const back = wp((ctx, w, h) => {
    windowArt(ctx, w * 0.62, h * 0.12, w * 0.18, h * 0.42, ['#0b1030', '#1a2a5a', '#30407a'], { night: true, frame: '#f4eee6', curtains: '#e8a0b8' });
    for (let i = 0; i < 6; i++) poster(ctx, w * (0.1 + (i % 3) * 0.08), h * (0.16 + Math.floor(i / 3) * 0.2), w * 0.065, h * 0.16, ['#f7d6e0', '#d6e6f7', '#f6e8b0'][i % 3], '', { rot: (i % 2 ? -1 : 1) * 0.06 });   // photo wall
  }, 51);
  const side = wp(null, 52);
  room(S, W, D, H, { floor: planks('#8a6a5a', '#94735f', '#5a4030'), back, front: side, left: side, right: side, ceil: '#3a2a40' });
  const bed = dormBed('#f2f2f4', '#f6e8ee', '#ffffff'); bed.position.set(0, 0, -3.4); S.root.add(bed); S.bed = bed;
  const duvet = toonMesh(new THREE.BoxGeometry(1.75, 0.22, 1.5), toonMat('#e88aa8', { soft: true })); duvet.position.set(0, 0.84, -4.0); S.root.add(duvet);   // folded back toward the pillow: the foot of the bed is bare to sit on
  const lamp = lampProp('#f4c8a8', 1.0); lamp.position.set(1.6, 1.0, -5.3); S.root.add(lamp); lamp.setOn(0.45); S.lamp = lamp;
  S.root.add(at(box(1.0, 1.0, 0.8, '#d8c0b0'), 1.6, 0.5, -5.3));
  // fairy lights along the back wall + their glow
  S.fairy = [];
  for (let i = 0; i < 18; i++) { const x = -5.5 + i * 0.65, y = 5.6 - Math.sin(i / 17 * PI) * 0.6; const g = glowSprite('rgba(255,220,150,1)', 0.55); g.position.set(x, y, -5.92); S.root.add(g); const b = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), new THREE.MeshBasicMaterial({ color: '#fff2c8' })); b.position.copy(g.position); S.root.add(b); S.fairy.push(g); }
  const warm = new THREE.PointLight('#ffb070', 3, 12, 1.6); warm.position.set(-2, 5.2, -4.5); S.root.add(warm);
  S.mark = (k, x, z, rot = 0) => { S.marks[k] = { p: new THREE.Vector3(ox + x, 0, z), rot }; };
  S.mark('bedEdge', 0, -1.4, 0);
  S.update = (t) => { S.fairy.forEach((g, i) => { g.material.opacity = 0.65 + 0.3 * Math.sin(t * 2 + i * 1.7); }); };
  return S;
}
