// More Camp Pinehollow locations, same hand-drawn-texture-on-3D style as camp.js:
//   buildCreek(ox)      the old log over the creek (night hike / sunset)
//   buildDiningHall(ox) log dining hall interior (breakfast / lunch / dinner)
//   buildShed(ox)       arts & crafts shed (Dana's card piles)
//   buildBusLot(ox)     parking lot with the buses (last day)
// + props: confessionBox, cardProp, flashlight, schoolBus, ambulance, pillow, flagProp, bottleProp, roleCard, chairProp, boot
import * as THREE from 'three';
import { toonMat, toonMesh, canvasTex, inkPath, curve, rand, resetSeed, INK } from '../toon.js';
import { ball } from '../parts.js';
import { mk, box, cyl, at, plane, wallTex, room, rep, windowArt, glowSprite } from './sets.js';
import { pine, stoneMat } from './camp.js';

const PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z);
const texMat = (w, h, draw) => toonMat('#ffffff', { map: canvasTex(w, h, draw) });

// ---------------------------------------------------------------- props
export function confessionBox() {
  const g = new THREE.Group();
  const side = canvasTex(256, 200, (ctx, w, h) => { ctx.fillStyle = '#8a5a34'; ctx.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 40) inkPath(ctx, [[0, y], [w, y]], { width: 3, color: '#4a2c18' }); ctx.fillStyle = '#f2e6c8'; ctx.font = '900 30px Nunito, Arial'; ctx.textAlign = 'center'; ctx.fillText('CONFESSIONS', w / 2, h * 0.58); ctx.font = '700 18px Nunito, Arial'; ctx.fillText('anonymous · no names', w / 2, h * 0.78); });
  const top = canvasTex(256, 256, (ctx, w, h) => { ctx.fillStyle = '#8a5a34'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#1a1010'; ctx.fillRect(w * 0.2, h * 0.45, w * 0.6, h * 0.1); inkPath(ctx, [[w * 0.2, h * 0.45], [w * 0.8, h * 0.45], [w * 0.8, h * 0.55], [w * 0.2, h * 0.55]], { width: 3, color: '#2a1a10', close: true }); });
  const m = [toonMat('#8a5a34'), toonMat('#8a5a34'), toonMat('#ffffff', { map: top }), toonMat('#6a4428'), toonMat('#ffffff', { map: side }), toonMat('#ffffff', { map: side })];
  g.add(toonMesh(new THREE.BoxGeometry(0.9, 0.7, 0.7), m, { outlineScale: 1 })); g.children[0].position.y = 0.35;
  g.userData.lid = top; return g;
}
export function cardProp(folded = true) {   // a small card folded into a thick little square
  const g = new THREE.Group();
  const t = canvasTex(128, 128, (ctx, w, h) => { ctx.fillStyle = '#fbf6e8'; ctx.fillRect(0, 0, w, h); for (let k = 1; k < 4; k++) inkPath(ctx, [[0, k * h / 4], [w, k * h / 4]], { width: 2, color: 'rgba(120,110,90,0.5)' }); inkPath(ctx, [[w / 2, 0], [w / 2, h]], { width: 2, color: 'rgba(120,110,90,0.5)' }); });
  const b = toonMesh(new THREE.BoxGeometry(0.18, folded ? 0.06 : 0.01, 0.14), [toonMat('#e8e0cc'), toonMat('#e8e0cc'), toonMat('#ffffff', { map: t }), toonMat('#ffffff', { map: t }), toonMat('#e8e0cc'), toonMat('#e8e0cc')], { outlineScale: 0.5 });
  g.add(b); return g;
}
export function openCard(lines = [], w = 0.6, h = 0.42) {   // unfolded card with handwriting (for inserts)
  const tex = canvasTex(600, 420, (ctx, W, H) => { ctx.fillStyle = '#fbf6e8'; ctx.fillRect(0, 0, W, H); for (let k = 1; k < 4; k++) inkPath(ctx, [[0, k * H / 4], [W, k * H / 4]], { width: 2, color: 'rgba(150,140,110,0.5)' }); inkPath(ctx, [[W / 2, 0], [W / 2, H]], { width: 2, color: 'rgba(150,140,110,0.5)' }); ctx.fillStyle = '#2a3a8a'; ctx.font = 'italic 700 34px "Segoe Print", "Comic Sans MS", cursive'; lines.forEach((l, i) => ctx.fillText(l, 30, 70 + i * 52)); });
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide }));
}
export function flashlight() {
  const g = new THREE.Group();
  g.add(at(toonMesh(new THREE.CylinderGeometry(0.05, 0.05, 0.3, 10), toonMat('#2a2a32'), { outlineScale: 0.5 }), 0, 0, 0));
  g.add(at(toonMesh(new THREE.CylinderGeometry(0.075, 0.055, 0.1, 10), toonMat('#3a3a44'), { outlineScale: 0.5 }), 0, 0.18, 0));
  const lens = glowSprite('rgba(255,250,215,1)', 0.35); lens.position.y = 0.24; g.add(lens);
  const beamT = canvasTex(64, 256, (ctx, w, h) => { const gr = ctx.createLinearGradient(0, h, 0, 0); gr.addColorStop(0, 'rgba(255,248,215,0.5)'); gr.addColorStop(1, 'rgba(255,248,215,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(w * 0.45, h); ctx.lineTo(0, 0); ctx.lineTo(w, 0); ctx.lineTo(w * 0.55, h); ctx.fill(); });
  const beam = new THREE.Mesh(new THREE.ConeGeometry(0.9, 4.5, 16, 1, true), new THREE.MeshBasicMaterial({ map: beamT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, opacity: 0.55 }));
  beam.geometry.translate(0, -2.25, 0); beam.rotation.x = PI; beam.position.y = 0.24; g.add(beam);
  g.userData = { lens, beam };
  return g;
}
export function pillowProp() { const p = toonMesh(new THREE.BoxGeometry(1.1, 0.28, 0.7), toonMat('#e8e4f0'), { outlineScale: 0.7 }); p.geometry.attributes.position.array.forEach((v, i, a) => { if (i % 3 === 1) a[i] = v * (1 - Math.abs(a[i - 1]) * 0.5); }); p.geometry.computeVertexNormals(); return p; }
export function flagProp(color = '#e2493c') {
  const g = new THREE.Group(); g.add(at(cyl(0.035, 0.035, 2.0, '#d8d4c8', { seg: 6, ol: 0.5 }), 0, 1.0, 0));
  const cloth = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.6, 8, 1), new THREE.MeshBasicMaterial({ map: canvasTex(128, 90, (ctx, w, h) => { ctx.fillStyle = color; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(w * 0.3, h * 0.25); for (let k = 0; k < 10; k++) { const a = -PI / 2 + k * PI / 5, r = k % 2 ? 10 : 24; ctx.lineTo(w * 0.45 + Math.cos(a) * r, h * 0.5 + Math.sin(a) * r); } ctx.fill(); inkPath(ctx, [[1, 1], [w - 1, 1], [w - 1, h - 1], [1, h - 1]], { width: 4, color: INK, close: true }); }), side: THREE.DoubleSide }));
  cloth.geometry.translate(0.45, 0, 0); cloth.position.y = 1.7; g.add(cloth); g.userData.cloth = cloth;
  return g;
}
export function bottleProp() { const g = new THREE.Group(); g.add(at(toonMesh(new THREE.CylinderGeometry(0.07, 0.07, 0.32, 12), toonMat('#5ab4e8'), { outlineScale: 0.5 }), 0, 0, 0)); g.add(at(toonMesh(new THREE.CylinderGeometry(0.045, 0.045, 0.06, 10), toonMat('#f2f2f4'), { outlineScale: 0.5 }), 0, 0.19, 0)); return g; }
export function roleCard(label = '?', color = '#2a3157') {
  const t = canvasTex(140, 200, (ctx, w, h) => { ctx.fillStyle = '#fbf6e8'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = color; ctx.fillRect(8, 8, w - 16, h - 16); ctx.fillStyle = '#fff'; ctx.font = '900 30px Nunito, Arial'; ctx.textAlign = 'center'; ctx.fillText(label, w / 2, h * 0.56); });
  return new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.28), new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide }));
}
export function chairProp(color = '#a8784a') {
  const g = new THREE.Group();
  g.add(at(box(1.1, 0.12, 1.0, color), 0, 0.95, 0));
  for (const [x, z] of [[-0.45, -0.4], [0.45, -0.4], [-0.45, 0.4], [0.45, 0.4]]) g.add(at(cyl(0.05, 0.05, 0.95, color, { seg: 6 }), x, 0.47, z));
  g.add(at(box(1.1, 1.2, 0.1, color), 0, 1.6, -0.45));
  return g;
}
export function bootProp() { const g = new THREE.Group(); g.add(at(box(0.3, 0.55, 0.3, '#5a4a3a'), 0, 0.27, 0)); g.add(at(box(0.3, 0.2, 0.55, '#5a4a3a'), 0, 0.1, 0.12)); const fly = ball(0.03, '#1a1a20'); fly.position.set(0.1, 0.75, 0); g.add(fly); return g; }
// bus: long yellow box with painted windows / stripes, black bumpers, wheels; front faces +Z
export function schoolBus(num = '07') {
  const g = new THREE.Group();
  const side = canvasTex(1024, 256, (ctx, w, h) => {
    ctx.fillStyle = '#f2b72a'; ctx.fillRect(0, 0, w, h);
    for (let k = 0; k < 8; k++) { const x = 70 + k * 112; ctx.fillStyle = '#1c2a44'; ctx.fillRect(x, 34, 90, 82); ctx.fillStyle = 'rgba(160,200,240,0.35)'; ctx.fillRect(x + 6, 40, 30, 70); inkPath(ctx, [[x, 34], [x + 90, 34], [x + 90, 116], [x, 116]], { width: 5, color: INK, close: true }); }
    ctx.fillStyle = '#1a1a1a'; ctx.fillRect(0, 140, w, 10); ctx.fillRect(0, 175, w, 10);
    ctx.fillStyle = '#1a1a1a'; ctx.font = '900 40px Nunito, Arial'; ctx.fillText('PINEHOLLOW SCHOOL DISTRICT', 90, 232);
  });
  const front = canvasTex(256, 256, (ctx, w, h) => { ctx.fillStyle = '#f2b72a'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#1c2a44'; ctx.fillRect(18, 30, w - 36, 90); inkPath(ctx, [[18, 30], [w - 18, 30], [w - 18, 120], [18, 120]], { width: 5, color: INK, close: true }); ctx.fillStyle = '#1a1a1a'; ctx.font = '900 46px Nunito, Arial'; ctx.textAlign = 'center'; ctx.fillText(num, w / 2, 190); ctx.fillStyle = '#fff6c8'; ctx.beginPath(); ctx.arc(40, 210, 16, 0, 7); ctx.arc(w - 40, 210, 16, 0, 7); ctx.fill(); });
  const yel = toonMat('#f2b72a');
  const body = toonMesh(new THREE.BoxGeometry(3.0, 3.0, 11), [toonMat('#ffffff', { map: side }), toonMat('#ffffff', { map: side }), yel, yel, toonMat('#ffffff', { map: front }), yel], { outlineScale: 1 });
  body.position.y = 2.2; g.add(body);
  const hood = toonMesh(new THREE.BoxGeometry(2.8, 1.5, 1.8), [yel, yel, yel, yel, toonMat('#ffffff', { map: front }), yel], { outlineScale: 1 }); hood.position.set(0, 1.45, 6.3); g.add(hood);
  for (const z of [-3.6, 4.2]) for (const x of [-1.45, 1.45]) { const wh = toonMesh(new THREE.CylinderGeometry(0.62, 0.62, 0.45, 18).rotateZ(PI / 2), toonMat('#1b1d26'), { outlineScale: 0.6 }); wh.position.set(x, 0.62, z); g.add(wh); }
  g.add(at(box(3.1, 0.3, 0.3, '#1a1a1a'), 0, 0.75, 7.25)); g.add(at(box(3.1, 0.3, 0.3, '#1a1a1a'), 0, 0.75, -5.6));
  // window opening at the 3rd window (left side, x<0) for Theo
  g.userData.windowSeat = V(-1.55, 2.9, 1.0);
  return g;
}
export function ambulance() {
  const g = new THREE.Group();
  const side = canvasTex(512, 256, (ctx, w, h) => { ctx.fillStyle = '#f4f4f2'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#d0302a'; ctx.fillRect(0, h * 0.55, w, 26); ctx.fillStyle = '#d0302a'; ctx.fillRect(w * 0.42, h * 0.18, 26, 80); ctx.fillRect(w * 0.42 - 27, h * 0.18 + 27, 80, 26); ctx.font = '900 34px Nunito, Arial'; ctx.fillText('AMBULANCE', 40, h * 0.9); });
  const w = toonMat('#f4f4f2');
  g.add(at(toonMesh(new THREE.BoxGeometry(2.6, 2.8, 6), [toonMat('#ffffff', { map: side }), toonMat('#ffffff', { map: side }), w, w, w, w], { outlineScale: 1 }), 0, 1.9, 0));
  g.add(at(box(2.5, 1.8, 1.8, '#f4f4f2'), 0, 1.4, 3.8));
  for (const z of [-2, 3.8]) for (const x of [-1.25, 1.25]) { const wh = toonMesh(new THREE.CylinderGeometry(0.5, 0.5, 0.4, 16).rotateZ(PI / 2), toonMat('#1b1d26'), { outlineScale: 0.6 }); wh.position.set(x, 0.5, z); g.add(wh); }
  const red = glowSprite('rgba(255,60,60,1)', 3), blue = glowSprite('rgba(70,120,255,1)', 3); red.position.set(-0.7, 3.5, 2.9); blue.position.set(0.7, 3.5, 2.9); g.add(red, blue); g.userData.lights = [red, blue];
  g.add(at(box(2.0, 0.25, 0.4, '#3a3a44'), 0, 3.4, 2.9));
  return g;
}

// ================================================================= CREEK + OLD LOG (night hike / sunset)
// Creek runs along X at z=0 (water y=-0.9 in a trench); banks at z<-1.6 (north) and z>1.6 (south).
// The log spans the creek along Z at x=0, top at y=0.55.  S.setMode('night'|'sunset'), S.rollLog(k)
export function buildCreek(ox) {
  const S = mk('creek', ox); S.bg.set('#0b1430');
  resetSeed(71);
  const bankT = (night, sunset) => rep(canvasTex(512, 512, (ctx, w, h) => { resetSeed(72); ctx.fillStyle = night ? '#1e3a2a' : sunset ? '#4a6a3a' : '#5f9e4f'; ctx.fillRect(0, 0, w, h); for (let i = 0; i < 24; i++) { ctx.fillStyle = night ? 'rgba(10,25,18,0.4)' : 'rgba(40,60,30,0.3)'; ctx.beginPath(); ctx.ellipse(rand() * w, rand() * h, 30 + rand() * 50, 18 + rand() * 30, rand() * 3, 0, 7); ctx.fill(); } for (let i = 0; i < 480; i++) { const x = rand() * w, y = rand() * h, s = 5 + rand() * 6; ctx.strokeStyle = night ? 'rgba(8,20,14,0.9)' : sunset ? 'rgba(40,55,25,0.9)' : '#3c7234'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(x - s * 0.5, y - s); ctx.lineTo(x, y); ctx.lineTo(x + s * 0.4, y - s * 1.1); ctx.stroke(); } }), 10, 6);
  S.bankTex = { night: bankT(true, false), sunset: bankT(false, true) };
  for (const s of [-1, 1]) { const b = toonMesh(new THREE.BoxGeometry(70, 1.0, 26), toonMat('#ffffff', { map: S.bankTex.night }), { outline: false }); b.position.set(0, -0.5, s * (1.6 + 13)); S.root.add(b); (S.banks ||= []).push(b); }
  // muddy slopes into the water
  const mud = toonMat('#ffffff', { map: rep(canvasTex(256, 64, (ctx, w, h) => { ctx.fillStyle = '#4a3a2a'; ctx.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { ctx.fillStyle = Math.random() < 0.5 ? '#3a2c20' : '#5a4834'; ctx.beginPath(); ctx.ellipse(Math.random() * w, Math.random() * h, 8, 3, 0, 0, 7); ctx.fill(); } inkPath(ctx, [[0, 3], [w, 3]], { width: 3, color: '#2a1e14' }); }), 20, 1) });
  for (const s of [-1, 1]) { const wl = toonMesh(new THREE.BoxGeometry(70, 1.0, 0.1), mud, { outline: false }); wl.position.set(0, -0.5, s * 1.55); S.root.add(wl); }
  const waterT = (mode) => canvasTex(512, 256, (ctx, w, h) => { resetSeed(74); const g = ctx.createLinearGradient(0, 0, 0, h); if (mode === 'night') { g.addColorStop(0, '#0d1a3a'); g.addColorStop(1, '#1d3264'); } else { g.addColorStop(0, '#7a5a8a'); g.addColorStop(0.5, '#e08a6a'); g.addColorStop(1, '#5a6aa0'); } ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); for (let i = 0; i < 70; i++) { const x = rand() * w, y = rand() * h; inkPath(ctx, [[x, y], [x + 16 + rand() * 30, y]], { width: 3, color: mode === 'night' ? 'rgba(150,180,240,0.45)' : 'rgba(255,230,190,0.6)', jitter: 1 }); } });
  S.waterTex = { night: rep(waterT('night'), 8, 1), sunset: rep(waterT('sunset'), 8, 1) };
  S.water = plane(70, 3.1, S.waterTex.night); S.water.rotation.x = -PI / 2; S.water.position.set(0, -0.62, 0); S.root.add(S.water);
  for (let i = 0; i < 16; i++) { const st = toonMesh(new THREE.IcosahedronGeometry(0.25 + rand() * 0.35, 0), stoneMat(), { outlineScale: 0.7 }); st.position.set(-14 + rand() * 28, -0.55 + rand() * 0.15, (rand() < 0.5 ? -1 : 1) * (1.05 + rand() * 0.35)); st.rotation.set(rand(), rand(), rand()); S.root.add(st); }
  // the old log (rolls about its own axis): drawn bark + rings at the ends
  const bark = canvasTex(512, 128, (ctx, w, h) => { ctx.fillStyle = '#6a4a30'; ctx.fillRect(0, 0, w, h); for (let i = 0; i < 26; i++) { const y = rand() * h; inkPath(ctx, [[0, y], [w * 0.3, y + 4], [w * 0.7, y - 3], [w, y + 2]], { width: 2 + rand() * 2, color: 'rgba(40,24,12,0.75)', jitter: 2 }); } for (let i = 0; i < 8; i++) { ctx.fillStyle = 'rgba(90,120,60,0.6)'; ctx.beginPath(); ctx.ellipse(rand() * w, rand() * h, 20, 8, 0, 0, 7); ctx.fill(); } });
  const rings = canvasTex(128, 128, (ctx, w, h) => { ctx.fillStyle = '#c99a6a'; ctx.fillRect(0, 0, w, h); for (let r = 8; r < 64; r += 8) { ctx.strokeStyle = '#8a6040'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(64, 64, r, 0, 7); ctx.stroke(); } });
  const logGeo = new THREE.CylinderGeometry(0.42, 0.46, 7.0, 18).rotateX(PI / 2);
  S.log = toonMesh(logGeo, [toonMat('#ffffff', { map: bark }), toonMat('#ffffff', { map: rings }), toonMat('#ffffff', { map: rings })], { outlineScale: 1 });
  S.logPivot = new THREE.Group(); S.logPivot.position.set(0, 0.12, 0); S.logPivot.add(S.log); S.root.add(S.logPivot); S.logTop = 0.56;
  S.rollLog = (k) => { S.log.rotation.z = k * 2.2; S.logPivot.position.x = k * 0.35; };
  // pines + painted backdrop all around (night / sunset)
  for (let i = 0; i < 46; i++) { const s = rand() < 0.5 ? -1 : 1, x = -32 + rand() * 64, z = s * (5 + rand() * 18); if (Math.abs(x) < 4 && Math.abs(z) < 7) continue; const p = pine(7 + rand() * 4, 2 + rand() * 0.8); p.position.set(x, 0, z); S.root.add(p); }
  const back = (mode) => canvasTex(2048, 512, (ctx, w, h) => { resetSeed(75); const sky = ctx.createLinearGradient(0, 0, 0, h);
    if (mode === 'night') { sky.addColorStop(0, '#060c24'); sky.addColorStop(1, '#1d2c5c'); } else { sky.addColorStop(0, '#3a3a7a'); sky.addColorStop(0.45, '#d8708a'); sky.addColorStop(0.75, '#f6a65a'); sky.addColorStop(1, '#ffd98a'); }
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
    if (mode === 'night') { for (let i = 0; i < 180; i++) { ctx.fillStyle = `rgba(255,255,255,${0.4 + rand() * 0.6})`; ctx.fillRect(rand() * w, rand() * h * 0.6, 2, 2); } ctx.save(); ctx.shadowColor = '#e8f0ff'; ctx.shadowBlur = 60; ctx.fillStyle = '#f6f4e2'; ctx.beginPath(); ctx.arc(w * 0.7, h * 0.18, 30, 0, 7); ctx.fill(); ctx.restore(); }
    else { ctx.save(); ctx.shadowColor = '#ffe2a0'; ctx.shadowBlur = 90; ctx.fillStyle = '#fff2c8'; ctx.beginPath(); ctx.arc(w * 0.5, h * 0.74, 60, 0, 7); ctx.fill(); ctx.restore(); for (let i = 0; i < 7; i++) { ctx.fillStyle = 'rgba(255,190,170,0.6)'; ctx.beginPath(); ctx.ellipse(rand() * w, h * (0.2 + rand() * 0.3), 90, 14, 0, 0, 7); ctx.fill(); } }
    for (let x = -10; x < w; x += 12 + rand() * 9) { const th = 60 + rand() * 90, b = h * 0.92; ctx.fillStyle = mode === 'night' ? '#08141a' : '#2a2a40'; ctx.beginPath(); ctx.moveTo(x - 16, b); ctx.lineTo(x, b - th); ctx.lineTo(x + 16, b); ctx.fill(); }
    ctx.fillStyle = mode === 'night' ? '#08141a' : '#2a2a40'; ctx.fillRect(0, h * 0.92, w, h * 0.08); });
  S.backTex = { night: back('night'), sunset: back('sunset') };
  S.backs = [];
  for (const [z, ry] of [[-40, 0], [40, PI]]) { const b = plane(260, 65, S.backTex.night); b.position.set(0, 20, z); b.rotation.y = ry; S.root.add(b); S.backs.push(b); }
  for (const [x, ry] of [[-60, PI / 2], [60, -PI / 2]]) { const b = plane(260, 65, S.backTex.night); b.position.set(x, 20, 0); b.rotation.y = ry; S.root.add(b); S.backs.push(b); }
  // fireflies (sunset/night) + splash burst
  S.flies = []; const ff = glowSprite('rgba(230,255,140,1)', 0.18);
  for (let i = 0; i < 22; i++) { const f = ff.clone(); f.material = ff.material.clone(); f.userData = { x: -6 + rand() * 12, z: -4 + rand() * 8, y: 0.6 + rand() * 2, o: rand() * 10 }; S.root.add(f); S.flies.push(f); }
  S.splash = []; const sp = glowSprite('rgba(220,240,255,1)', 0.22);
  for (let i = 0; i < 30; i++) { const d = sp.clone(); d.material = sp.material.clone(); d.userData = { a: rand() * PI * 2, v: 1.5 + rand() * 2.5, u: 2 + rand() * 3 }; d.visible = false; S.root.add(d); S.splash.push(d); }
  S.doSplash = (lx, lz, k) => S.splash.forEach(d => { d.visible = k > 0 && k < 1; const tt = k * 1.1; d.position.set(lx + Math.cos(d.userData.a) * d.userData.v * tt, -0.8 + d.userData.u * tt - 5 * tt * tt, lz + Math.sin(d.userData.a) * d.userData.v * tt * 0.6); d.material.opacity = 1 - k; });
  S.anims.push((t) => { S.water.material.map.offset.x = -t * 0.05; S.flies.forEach(f => { f.position.set(f.userData.x + Math.sin(t * 0.6 + f.userData.o) * 0.6, f.userData.y + Math.sin(t * 1.3 + f.userData.o) * 0.3, f.userData.z + Math.cos(t * 0.5 + f.userData.o) * 0.6); f.material.opacity = 0.5 + 0.5 * Math.sin(t * 3 + f.userData.o); }); });
  S.setMode = (m) => {
    S.mode = m; const night = m === 'night';
    S.banks.forEach(b => { b.material.map = night ? S.bankTex.night : S.bankTex.sunset; b.material.needsUpdate = true; });
    S.water.material.map = night ? S.waterTex.night : S.waterTex.sunset; S.water.material.needsUpdate = true;
    S.backs.forEach(b => { b.material.map = night ? S.backTex.night : S.backTex.sunset; b.material.needsUpdate = true; });
    S.flies.forEach(f => f.visible = !night);
    S.bg.set(night ? '#060c24' : '#d8708a');
  };
  S.setMode('night');
  S.mark('logN', 0, -2.4, PI); S.mark('logS', 0, 2.4, 0); S.mark('bankN', 0.5, -3.2, PI); S.mark('bankS', 0.5, 3.4, 0);
  return S;
}

// ================================================================= DINING HALL (interior, day)
// Room 22 x 16 x 7.5, long tables along Z at x = -6, 0, 6 with benches either side (seat y 0.95).
export function buildDiningHall(ox) {
  const S = mk('dining', ox); S.bg.set('#e8d8b8');
  const W = 22, D = 16, H = 7.5;
  const logs = canvasTex(2048, 1024, (ctx, w, h) => { resetSeed(81); const rows = 12, rh = h / rows; for (let i = 0; i < rows; i++) { const y = i * rh, g = ctx.createLinearGradient(0, y, 0, y + rh); g.addColorStop(0, '#9a6a3e'); g.addColorStop(0.3, '#c99566'); g.addColorStop(0.75, '#c08a58'); g.addColorStop(1, '#8a5a32'); ctx.fillStyle = g; ctx.fillRect(0, y, w, rh); inkPath(ctx, [[0, y + 1], [w, y + 1]], { width: 4, color: '#5a3418', jitter: 1.5 }); for (let k = 0; k < 6; k++) { const x = rand() * w; inkPath(ctx, [[x, y + rh * 0.45], [x + 40 + rand() * 60, y + rh * 0.5]], { width: 2, color: 'rgba(80,45,20,0.4)' }); } } });
  const withWin = (draw) => canvasTex(2048, 1024, (ctx, w, h) => { ctx.drawImage(logs.image, 0, 0, w, h); draw(ctx, w, h); });
  const winDay = (ctx, x, y, ww, wh) => windowArt(ctx, x, y, ww, wh, ['#8ec3ef', '#cfe8ff'], { frame: '#5a3418', bars: true, extra: (c) => { resetSeed(83); for (let xx = x; xx < x + ww; xx += 18 + rand() * 10) { const th = wh * (0.3 + rand() * 0.3), b = y + wh; c.fillStyle = ['#2f6e45', '#3d7a50'][Math.floor(rand() * 2)]; c.beginPath(); c.moveTo(xx - 18, b); c.lineTo(xx, b - th); c.lineTo(xx + 18, b); c.fill(); } } });
  const back = withWin((ctx, w, h) => { for (const fx of [0.12, 0.72]) winDay(ctx, w * fx, h * 0.18, w * 0.16, h * 0.4); ctx.save(); ctx.translate(w * 0.5, h * 0.12); inkPath(ctx, [[-260, 0], [260, 0], [240, 90], [-240, 90]], { width: 6, color: '#3a2214', fill: '#2f4a2a', close: true }); ctx.fillStyle = '#f2e6c8'; ctx.font = '900 64px Nunito, Arial'; ctx.textAlign = 'center'; ctx.fillText('MESS HALL', 0, 68); ctx.restore(); ctx.fillStyle = '#d8c8a0'; ctx.fillRect(w * 0.36, h * 0.55, w * 0.28, h * 0.45); inkPath(ctx, [[w * 0.36, h], [w * 0.36, h * 0.55], [w * 0.64, h * 0.55], [w * 0.64, h]], { width: 6, color: '#3a2214' }); ctx.fillStyle = '#b8a070'; ctx.fillRect(w * 0.36, h * 0.72, w * 0.28, h * 0.06); });
  const side = withWin((ctx, w, h) => { for (const fx of [0.1, 0.42, 0.74]) winDay(ctx, w * fx, h * 0.2, w * 0.15, h * 0.38); for (let k = 0; k < 8; k++) { ctx.fillStyle = ['#e2493c', '#f2c94c', '#43a85a', '#3f7fd6'][k % 4]; ctx.beginPath(); ctx.moveTo(w * 0.05 + k * w * 0.11, h * 0.08); ctx.lineTo(w * 0.05 + k * w * 0.11 + 70, h * 0.08); ctx.lineTo(w * 0.05 + k * w * 0.11 + 35, h * 0.15); ctx.fill(); } });
  const planks = rep(wallTex(256, 256, '#a8784a', (ctx, w, h) => { for (let y = 0; y < h; y += 32) { ctx.fillStyle = (y / 32) % 2 ? '#a07040' : '#b08050'; ctx.fillRect(0, y, w, 32); inkPath(ctx, [[0, y], [w, y]], { width: 3, color: '#5a3418' }); const x = (y * 37) % w; inkPath(ctx, [[x, y], [x, y + 32]], { width: 3, color: '#5a3418' }); } }), 4, 6);
  room(S, { w: W, d: D, h: H, floor: planks, walls: { back, left: side, right: side, front: side }, ceil: '#8a5a32' });
  for (const x of [-7, 0, 7]) S.root.add(at(box(0.45, 0.5, D, '#6a4428', { ol: 0.6 }), x, H - 0.3, 0));
  // wagon-wheel chandeliers
  for (const z of [-3, 3]) { const wh = toonMesh(new THREE.TorusGeometry(1.0, 0.08, 6, 24).rotateX(PI / 2), toonMat('#4a2c18'), { outlineScale: 0.6 }); wh.position.set(0, H - 1.4, z); S.root.add(wh); for (let k = 0; k < 6; k++) { const a = k / 6 * PI * 2; const bl = ball(0.12, '#ffe9a8'); bl.position.set(Math.cos(a), H - 1.3, z + Math.sin(a)); S.root.add(bl); } }
  S.tables = [];
  const wood = '#b8834e';
  for (const x of [-6, 0, 6]) {
    const t = new THREE.Group(); t.position.set(x, 0, 0.5); S.root.add(t); S.tables.push(t);
    t.add(at(box(2.0, 0.16, 10, wood), 0, 1.45, 0)); for (const z of [-4.4, 4.4]) for (const sx of [-0.8, 0.8]) t.add(at(box(0.16, 1.4, 0.16, '#6a4428'), sx, 0.7, z));
    for (const s of [-1, 1]) { t.add(at(box(0.7, 0.14, 10, '#9a6a3e'), s * 1.55, 0.88, 0)); for (const z of [-4.4, 4.4]) t.add(at(box(0.12, 0.88, 0.12, '#6a4428'), s * 1.55, 0.44, z)); }
    resetSeed(90 + x);
    for (let z = -4; z <= 4; z += 1.3) for (const s of [-1, 1]) { const tr = box(0.7, 0.05, 0.5, '#d8dce4', { ol: 0.4 }); tr.position.set(s * 0.55, 1.56, z + (rand() - 0.5) * 0.3); t.add(tr); if (rand() < 0.6) { const ap = ball(0.1, '#d8342a'); ap.position.set(s * 0.55 + 0.15, 1.66, z); t.add(ap); } if (rand() < 0.7) { const cup = toonMesh(new THREE.CylinderGeometry(0.07, 0.06, 0.2, 10), toonMat('#f4f4f2'), { outlineScale: 0.4 }); cup.position.set(s * 0.25, 1.64, z + 0.2); t.add(cup); } }
  }
  S.seat = (table, side, z) => V(ox + [-6, 0, 6][table] + side * 1.55, 0, 0.5 + z);   // world seat spot (seat height 0.95)
  S.seatY = 0.95;
  S.mark('door', 0, 7.2, PI); S.mark('front', 0, -6.2, 0);
  return S;
}

// ================================================================= ARTS & CRAFTS SHED (interior)
export function buildShed(ox) {
  const S = mk('shed', ox); S.bg.set('#3a3048');
  const W = 10, D = 8, H = 5.6;
  const wall = canvasTex(2048, 1024, (ctx, w, h) => { resetSeed(91); for (let x = 0; x < w; x += 96) { ctx.fillStyle = (x / 96) % 2 ? '#c9a77a' : '#d4b386'; ctx.fillRect(x, 0, 96, h); inkPath(ctx, [[x, 0], [x, h]], { width: 4, color: '#7a5a3a', jitter: 1.2 }); }
    // pegboard with craft supplies, shelves with jars, kid paintings
    ctx.fillStyle = '#e8dcc0'; ctx.fillRect(w * 0.06, h * 0.18, w * 0.34, h * 0.36); inkPath(ctx, [[w * 0.06, h * 0.18], [w * 0.4, h * 0.18], [w * 0.4, h * 0.54], [w * 0.06, h * 0.54]], { width: 5, color: '#5a3a20', close: true });
    for (let k = 0; k < 9; k++) { const x = w * 0.08 + (k % 3) * w * 0.11, y = h * 0.22 + Math.floor(k / 3) * h * 0.11; ctx.fillStyle = ['#e2493c', '#f2c94c', '#43a85a', '#3f7fd6', '#e86aa0', '#7b5cc4'][k % 6]; ctx.beginPath(); ctx.arc(x + 40, y + 30, 26, 0, 7); ctx.fill(); inkPath(ctx, curve(t => [x + 40 + Math.cos(t * 7) * 26, y + 30 + Math.sin(t * 7) * 26], 20), { width: 3, color: '#3a2a1a' }); }
    for (const sy of [0.6, 0.78]) { ctx.fillStyle = '#7a5232'; ctx.fillRect(w * 0.55, h * sy, w * 0.38, 16); for (let k = 0; k < 8; k++) { const x = w * 0.56 + k * w * 0.045; ctx.fillStyle = ['#e2493c', '#f2c94c', '#43a85a', '#3f7fd6'][k % 4]; ctx.fillRect(x, h * sy - 60, 50, 60); ctx.fillStyle = '#f4f4f2'; ctx.fillRect(x - 3, h * sy - 72, 56, 14); inkPath(ctx, [[x, h * sy - 60], [x + 50, h * sy - 60], [x + 50, h * sy], [x, h * sy]], { width: 3, color: '#3a2a1a', close: true }); } }
    for (let k = 0; k < 3; k++) { ctx.save(); ctx.translate(w * (0.56 + k * 0.13), h * 0.2); ctx.rotate((k - 1) * 0.06); ctx.fillStyle = '#fbf6e8'; ctx.fillRect(0, 0, 180, 140); ctx.fillStyle = ['#43a85a', '#3f7fd6', '#f2c94c'][k]; ctx.beginPath(); ctx.arc(90, 70, 40, 0, 7); ctx.fill(); inkPath(ctx, [[0, 0], [180, 0], [180, 140], [0, 140]], { width: 4, color: '#3a2a1a', close: true }); ctx.restore(); }
  });
  const side = canvasTex(2048, 1024, (ctx, w, h) => { for (let x = 0; x < w; x += 96) { ctx.fillStyle = (x / 96) % 2 ? '#c9a77a' : '#d4b386'; ctx.fillRect(x, 0, 96, h); inkPath(ctx, [[x, 0], [x, h]], { width: 4, color: '#7a5a3a', jitter: 1.2 }); } windowArt(ctx, w * 0.4, h * 0.18, w * 0.22, h * 0.36, ['#8ec3ef', '#cfe8ff'], { frame: '#5a3418', bars: true }); });
  const floor = rep(wallTex(256, 256, '#8a6a4a', (ctx, w, h) => { for (let y = 0; y < h; y += 32) { ctx.fillStyle = (y / 32) % 2 ? '#8a6a4a' : '#96765a'; ctx.fillRect(0, y, w, 32); inkPath(ctx, [[0, y], [w, y]], { width: 3, color: '#4a3020' }); } for (let i = 0; i < 12; i++) { ctx.fillStyle = ['#e2493c', '#3f7fd6', '#f2c94c'][i % 3]; ctx.beginPath(); ctx.arc(Math.random() * w, Math.random() * h, 4, 0, 7); ctx.fill(); } }), 3, 3);
  room(S, { w: W, d: D, h: H, floor, walls: { back: wall, left: side, right: side }, ceil: '#5a4030' });
  // work table + stools + the two card piles with labels
  const tbl = new THREE.Group(); tbl.position.set(0, 0, -0.6); S.root.add(tbl);
  tbl.add(at(box(4.2, 0.16, 2.0, '#b8834e'), 0, 1.5, 0)); for (const x of [-1.9, 1.9]) for (const z of [-0.8, 0.8]) tbl.add(at(box(0.16, 1.45, 0.16, '#6a4428'), x, 0.72, z));
  S.piles = [];
  for (const [x, label] of [[-0.7, 'OK'], [0.7, 'NEEDS REVIEW']]) {
    const pile = new THREE.Group(); pile.position.set(x, 1.58, 0.1); tbl.add(pile);
    for (let k = 0; k < (label === 'OK' ? 9 : 4); k++) { const c = box(0.42, 0.025, 0.3, '#fbf6e8', { ol: 0.3 }); c.position.set((Math.random() - 0.5) * 0.06, k * 0.03, (Math.random() - 0.5) * 0.05); c.rotation.y = (Math.random() - 0.5) * 0.3; pile.add(c); }
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.22), new THREE.MeshBasicMaterial({ map: canvasTex(256, 90, (ctx, w, h) => { ctx.fillStyle = label === 'OK' ? '#c8f0c0' : '#ffd0c0'; ctx.fillRect(0, 0, w, h); ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 6; ctx.strokeRect(3, 3, w - 6, h - 6); ctx.fillStyle = '#3a2a1a'; ctx.font = `900 ${label === 'OK' ? 56 : 34}px Nunito, Arial`; ctx.textAlign = 'center'; ctx.fillText(label, w / 2, label === 'OK' ? 66 : 58); }) }));
    sign.position.set(0, 0.04, 0.32); sign.rotation.x = -1.1; pile.add(sign); S.piles.push(pile);
  }
  S.root.add(at(box(0.9, 0.12, 0.9, '#8a5a34'), -1.0, 0.95, 0.8)); S.root.add(at(cyl(0.08, 0.08, 0.95, '#6a4428', { seg: 6 }), -1.0, 0.47, 0.8));
  // pendant lamp (flickers): S.lamp(k) sets glow 0..1
  S.root.add(at(cyl(0.015, 0.015, 1.2, '#151018', { seg: 4, outline: false }), 0, H - 0.6, -0.6));
  const shade = toonMesh(new THREE.ConeGeometry(0.5, 0.4, 16, 1, true), toonMat('#2f6e45'), { outlineScale: 0.6 }); shade.material.side = THREE.DoubleSide; shade.position.set(0, H - 1.3, -0.6); S.root.add(shade);
  S.bulbGlow = glowSprite('rgba(255,230,170,1)', 3.5); S.bulbGlow.position.set(0, H - 1.5, -0.6); S.root.add(S.bulbGlow);
  S.lamp = (k) => { S.bulbGlow.material.opacity = k; };
  S.mark('dana', -1.0, 0.8, PI); S.mark('mc', 1.6, 1.8, -2.4);
  return S;
}

// ================================================================= BUS LOT (last day)
export function buildBusLot(ox) {
  const S = mk('buslot', ox); S.bg.set('#9cc8ee');
  const asph = rep(canvasTex(512, 512, (ctx, w, h) => { resetSeed(95); ctx.fillStyle = '#6a6c74'; ctx.fillRect(0, 0, w, h); for (let i = 0; i < 700; i++) { ctx.fillStyle = rand() < 0.5 ? 'rgba(80,82,90,0.7)' : 'rgba(120,122,130,0.7)'; ctx.fillRect(rand() * w, rand() * h, 3, 3); } for (let i = 0; i < 6; i++) { const x = rand() * w, y = rand() * h; inkPath(ctx, [[x, y], [x + 30, y + 10], [x + 50, y + 4]], { width: 2, color: 'rgba(40,40,46,0.6)' }); } }), 12, 10);
  const g = plane(120, 90, asph); g.rotation.x = -PI / 2; g.position.z = 5; S.root.add(g);
  for (let x = -24; x <= 24; x += 6) { const l = plane(0.25, 12, canvasTex(8, 8, (ctx) => { ctx.fillStyle = '#f2f2ea'; ctx.fillRect(0, 0, 8, 8); })); l.rotation.x = -PI / 2; l.position.set(x, 0.02, -6); S.root.add(l); }
  S.buses = [];
  for (const [x, n] of [[-9, '07'], [-3, '12'], [3, '03']]) { const b = schoolBus(n); b.position.set(x, 0, -6); S.root.add(b); S.buses.push(b); }
  const grass = rep(canvasTex(256, 256, (ctx, w, h) => { resetSeed(96); ctx.fillStyle = '#62a252'; ctx.fillRect(0, 0, w, h); for (let i = 0; i < 300; i++) { const x = rand() * w, y = rand() * h, s = 6; ctx.strokeStyle = rand() < 0.6 ? '#3c7234' : '#7cbc63'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(x - 3, y - s); ctx.lineTo(x, y); ctx.lineTo(x + 2, y - s); ctx.stroke(); } }), 20, 4);
  const verge = plane(120, 14, grass); verge.rotation.x = -PI / 2; verge.position.set(0, 0.01, -20); S.root.add(verge);
  resetSeed(97); for (let i = 0; i < 40; i++) { const p = pine(8 + rand() * 4, 2.2 + rand() * 0.6); p.position.set(-50 + i * 2.5 + rand(), 0, -18 - rand() * 8); S.root.add(p); }
  for (const [x, z] of [[-30, 10], [30, 8], [-34, 20], [34, 18]]) { const p = pine(9, 2.6); p.position.set(x, 0, z); S.root.add(p); }
  const back = plane(320, 80, canvasTex(2048, 512, (ctx, w, h) => { resetSeed(98); const sky = ctx.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#8ec3ef'); sky.addColorStop(1, '#d8eeff'); ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h); ctx.fillStyle = 'rgba(255,255,255,0.9)'; for (let i = 0; i < 6; i++) { const cx = rand() * w, cy = h * (0.12 + rand() * 0.2); ctx.beginPath(); ctx.ellipse(cx, cy, 70, 22, 0, 0, 7); ctx.ellipse(cx + 40, cy - 14, 46, 22, 0, 0, 7); ctx.fill(); } ctx.fillStyle = '#8aa6c8'; ctx.beginPath(); ctx.moveTo(0, h); for (let x = 0; x <= w; x += 110) ctx.lineTo(x, h * 0.55 - Math.sin(x * 0.004) * h * 0.18 - rand() * 30); ctx.lineTo(w, h); ctx.fill(); ctx.fillStyle = '#2f6e45'; for (let x = 0; x < w; x += 14) { ctx.beginPath(); ctx.moveTo(x - 14, h * 0.9); ctx.lineTo(x, h * 0.9 - 50 - rand() * 50); ctx.lineTo(x + 14, h * 0.9); ctx.fill(); } ctx.fillRect(0, h * 0.9, w, h * 0.1); }));
  back.position.set(0, 25, -70); S.root.add(back);
  const back2 = back.clone(); back2.position.set(0, 25, 70); back2.rotation.y = PI; S.root.add(back2);
  S.mark('mcSeat', -3, -0.2, 0); S.mark('carStop', 12, 6, -PI / 2);
  return S;
}
