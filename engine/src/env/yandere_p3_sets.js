// s83 Part 3 sets (2026-11-29): Nick's dorm room (night / 2 AM / 7 AM) with a real window + a door onto the dorm corridor,
// and the rainy lawn below his window (dorm facade with HIS window as a real opening + a little room box behind it).
// Clean soft 3D (cleanEnv), real practical lights. Scale: characters ~3.8 tall.
import * as THREE from 'three';
import { rand, resetSeed } from '../toon.js';
import { glowSprite } from './sets.js';
import { clockProp } from './dorm.js';
import { lowPolyTree, bushLP, cleanEnv } from './outdoor.js';
import { std, glow, B, C, P, tex, mkSet, bricksTex, bumpBricks, planksTex, font, wishBox } from './yandere_p2_sets.js';

const PI = Math.PI, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const BED = { x: -3.4, z: -3.6, top: 0.725 };   // mattress: 1.6 wide, 4.3 long, head toward -z

function rainStreaksTex() {
  const t = tex(256, 512, (ctx, w, h) => { ctx.clearRect(0, 0, w, h); for (let i = 0; i < 110; i++) { const x = Math.random() * w, y = Math.random() * h, l = 20 + Math.random() * 90; ctx.strokeStyle = `rgba(200,220,255,${0.15 + Math.random() * 0.35})`; ctx.lineWidth = 1 + Math.random() * 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (Math.random() - 0.5) * 4, y + l); ctx.stroke(); ctx.fillStyle = 'rgba(220,235,255,0.55)'; ctx.beginPath(); ctx.arc(x, y + l, 2.2, 0, 7); ctx.fill(); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
function lamp(color = '#f2c87a') {
  const g = new THREE.Group(); C(g, 0.16, 0.2, 0.08, std('#3a3a46', { metal: 0.4, rough: 0.4 }), 0, 0.04, 0); C(g, 0.03, 0.03, 0.55, std('#3a3a46', { metal: 0.5 }), 0, 0.33, 0, 8);
  const shadeM = std(color, { rough: 0.8, side: THREE.DoubleSide, emissive: color, ei: 0 }); const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.32, 0.34, 20, 1, true), shadeM); sh.position.y = 0.72; g.add(sh);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), glow('#fff2d0')); bulb.position.y = 0.66; g.add(bulb);
  const gl = glowSprite('rgba(255,214,150,1)', 1.4); gl.position.y = 0.68; g.add(gl);
  const L = new THREE.PointLight('#ffc98a', 0, 11, 1.6); L.position.y = 0.95; L.castShadow = true; L.shadow.mapSize.set(1024, 1024); L.shadow.bias = -0.002; g.add(L);
  g.setOn = (k) => { L.intensity = 9 * k; gl.material.opacity = 0.4 * k; bulb.visible = k > 0.05; shadeM.emissiveIntensity = 0.5 * k; };
  g.setOn(1); return g;
}

// ===================================================================================== NICK'S ROOM
export function buildNickRoom(ox, { bedWide = 1 } = {}) {   // bedWide > 1: a wider bed (grows toward the left wall; the nightstand side stays put)
  const S = mkSet('room', ox), g = S.root; resetSeed(71);
  const W = 16, D = 13, H = 7.2;
  P(g, W, D, std('#ffffff', { map: planksTex('#7a5a44', '#83634c', '#3e2a20', [4, 3]), rough: 0.5 }), 0, 0, 0, 0, -PI / 2);
  const plaster = tex(512, 512, (ctx, w, h) => { ctx.fillStyle = '#6a7aa8'; ctx.fillRect(0, 0, w, h); for (let i = 0; i < 500; i++) { ctx.fillStyle = `rgba(${rand() < 0.5 ? '255,255,255' : '0,0,0'},0.03)`; ctx.fillRect(rand() * w, rand() * h, 4, 4); } ctx.fillStyle = '#e8e2d6'; ctx.fillRect(0, h - 22, w, 22); }, [3, 1]);
  const wallM = std('#ffffff', { map: plaster, rough: 0.92 });
  // back wall with a real window opening (x 0.5..3.5, y 2.3..5.5)
  const WX0 = 0.5, WX1 = 3.5, WY0 = 2.3, WY1 = 5.5, ZB = -D / 2;
  B(g, WX0 + W / 2, H, 0.3, wallM, (-W / 2 + WX0) / 2, H / 2, ZB, { cast: false }); B(g, W / 2 - WX1, H, 0.3, wallM, (WX1 + W / 2) / 2, H / 2, ZB, { cast: false });
  B(g, WX1 - WX0, WY0, 0.3, wallM, (WX0 + WX1) / 2, WY0 / 2, ZB, { cast: false }); B(g, WX1 - WX0, H - WY1, 0.3, wallM, (WX0 + WX1) / 2, (H + WY1) / 2, ZB, { cast: false });
  const trim = std('#e8e2d6', { rough: 0.5 });
  for (const [w, h, x, y] of [[3.4, 0.2, 2, WY1 + 0.1], [3.6, 0.28, 2, WY0 - 0.1], [0.2, 3.4, WX0 - 0.1, 3.9], [0.2, 3.4, WX1 + 0.1, 3.9], [0.1, 3.2, 2, 3.9], [3.0, 0.1, 2, 4.4]]) B(g, w, h, 0.36, trim, x, y, ZB + 0.05, { cast: false });
  B(g, 3.8, 0.12, 0.7, trim, 2, WY0 - 0.2, ZB + 0.35);   // sill
  // outside: rainy night - the lawn, a sodium lamp, other dorm windows (painted backdrop at depth) + rain on the glass
  const outT = tex(1024, 1024, (ctx, w, h) => { const gr = ctx.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#141a30'); gr.addColorStop(0.55, '#26304e'); gr.addColorStop(1, '#141a22'); ctx.fillStyle = gr; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 4; i++) { ctx.fillStyle = '#1a1e2c'; ctx.fillRect(i * 280 - 40, h * 0.18, 220, h * 0.5); for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) { ctx.fillStyle = rand() < 0.3 ? '#d8a060' : '#262c40'; ctx.fillRect(i * 280 - 20 + c * 66, h * 0.22 + r * 100, 40, 56); } }
    const lg = ctx.createRadialGradient(w * 0.7, h * 0.6, 4, w * 0.7, h * 0.6, 200); lg.addColorStop(0, 'rgba(255,190,110,0.95)'); lg.addColorStop(1, 'rgba(255,190,110,0)'); ctx.fillStyle = lg; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#0c120e'; ctx.fillRect(0, h * 0.72, w, h * 0.28); ctx.fillStyle = 'rgba(255,190,110,0.25)'; ctx.beginPath(); ctx.ellipse(w * 0.7, h * 0.8, 160, 30, 0, 0, 7); ctx.fill(); });
  P(g, 9, 9, new THREE.MeshBasicMaterial({ map: outT }), 2, 3.9, ZB - 3.5);
  const rs = rainStreaksTex(); const glass = P(g, 3.0, 3.2, new THREE.MeshBasicMaterial({ map: rs, transparent: true, depthWrite: false, opacity: 0.9 }), 2, 3.9, ZB + 0.02); S.anims.push((t) => { rs.offset.y = t * 0.12; });
  const coolWin = new THREE.SpotLight('#8aa8ff', 14, 16, 0.6, 0.6, 1.4); coolWin.position.set(2, 4.2, ZB - 1.5); coolWin.target.position.set(-2.5, 0.5, -2); coolWin.castShadow = true; coolWin.shadow.mapSize.set(1024, 1024); g.add(coolWin, coolWin.target); S.coolWin = coolWin;
  S.window = V(ox + 2, 3.9, ZB);
  // curtains (folded cloth planes), the right one can be pushed aside
  const curtM = std('#2c3a66', { rough: 0.9, side: THREE.DoubleSide });
  const curtain = (x) => { const geo = new THREE.PlaneGeometry(1.4, 4.2, 14, 1); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 11) * 0.07); geo.computeVertexNormals(); const m = new THREE.Mesh(geo, curtM); m.position.set(x, 3.9, ZB + 0.3); m.castShadow = true; g.add(m); return m; };
  S.curtL = curtain(0.3); S.curtR = curtain(3.7); B(g, 4.6, 0.08, 0.08, std('#c8c8d0', { metal: 0.8 }), 2, 6.05, ZB + 0.3, { cast: false });
  S.pushCurtain = (k) => { S.curtR.position.x = 3.7 + 0.9 * k; S.curtR.scale.x = 1 - 0.35 * k; };
  // left wall with the door opening (z 2.4..4.6) onto the corridor
  const XL = -W / 2, DZ0 = 2.4, DZ1 = 4.6, DH = 4.8;
  B(g, 0.3, H, DZ0 + D / 2, wallM, XL, H / 2, (-D / 2 + DZ0) / 2, { cast: false }); B(g, 0.3, H, D / 2 - DZ1, wallM, XL, H / 2, (DZ1 + D / 2) / 2, { cast: false }); B(g, 0.3, H - DH, DZ1 - DZ0, wallM, XL, (H + DH) / 2, (DZ0 + DZ1) / 2, { cast: false });
  for (const [h, z, y, d] of [[DH, DZ0 - 0.1, DH / 2, 0.2], [DH, DZ1 + 0.1, DH / 2, 0.2], [0.2, 3.5, DH + 0.1, 2.6]]) B(g, 0.4, h, d, trim, XL, y, z, { cast: false });
  const doorPiv = new THREE.Group(); doorPiv.position.set(XL + 0.15, 0, DZ0); g.add(doorPiv);
  const doorT = tex(256, 512, (ctx, w, h) => { ctx.fillStyle = '#9a6a42'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(30, 30, 196, 200); ctx.fillRect(30, 270, 196, 210); ctx.fillStyle = '#f4efe2'; ctx.fillRect(90, 120, 76, 40); ctx.fillStyle = '#3a2a20'; ctx.font = font(26); ctx.textAlign = 'center'; ctx.fillText('214', 128, 150); });
  const door = B(doorPiv, 0.14, DH - 0.1, 2.2, std('#ffffff', { map: doorT, rough: 0.55 }), 0, (DH - 0.1) / 2, 1.1);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), std('#d8c070', { metal: 0.9, rough: 0.25 })); knob.position.set(0.12, 2.2, 1.95); doorPiv.add(knob); S.knob = knob;
  S.setDoor = (k) => { doorPiv.rotation.y = k * 1.65; }; S.setDoor(0);
  S.doorPos = V(ox + XL, 0, 3.5);
  // ---- the corridor beyond the door (morning): carpet, the opposite wall with doors + a notice board, a window with sun
  const cg = new THREE.Group(); cg.position.set(XL, 0, 0); g.add(cg); S.corridor = cg;
  P(cg, 7, 18, std('#ffffff', { map: tex(256, 256, (ctx, w, h) => { ctx.fillStyle = '#7a4a4a'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = 'rgba(255,255,255,0.05)'; for (let y = 0; y < h; y += 16) ctx.fillRect(0, y, w, 6); }, [2, 6]), rough: 0.95 }), -3.5, 0.01, 3, 0, -PI / 2);
  B(cg, 0.3, H, 18, std('#e6dcc8', { rough: 0.85 }), -7, H / 2, 3, { cast: false });
  P(cg, 7, 18, std('#f0ece4'), -3.5, H, 3, 0, PI / 2);
  for (const z of [-3.5, 9.5]) { B(cg, 0.2, 4.6, 2.0, std('#8a6a4a', { rough: 0.55 }), -6.8, 2.3, z); const n = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.3), std('#f4efe2')); n.position.set(-6.68, 3.6, z); n.rotation.y = PI / 2; cg.add(n); }
  const nb = tex(256, 192, (ctx, w, h) => { ctx.fillStyle = '#b8864a'; ctx.fillRect(0, 0, w, h); for (let i = 0; i < 6; i++) { ctx.fillStyle = ['#fff6a0', '#ffd0e0', '#d0f0ff', '#ffffff'][i % 4]; ctx.save(); ctx.translate(30 + (i % 3) * 75, 40 + Math.floor(i / 3) * 80); ctx.rotate((i - 3) * 0.05); ctx.fillRect(-28, -28, 56, 56); ctx.restore(); } });
  { const m = P(cg, 2.4, 1.8, std('#ffffff', { map: nb }), -6.82, 3.6, 3.5, PI / 2); }
  const sunWin = P(cg, 0.1, 0.1, glow('#fff4d8'), -3.5, 4, 11.9, PI); sunWin.scale.set(40, 30, 1);
  const sun = new THREE.SpotLight('#ffe8c0', 0, 26, 0.5, 0.6, 1.2); sun.position.set(-3.5, 5.5, 11.5); sun.target.position.set(-2, 0, 3.5); sun.castShadow = true; cg.add(sun, sun.target); S.sun = sun;
  const corrFill = new THREE.PointLight('#fff0dc', 0, 10, 1.8); corrFill.position.set(-3.5, 6, 3.5); cg.add(corrFill); S.corrFill = corrFill;
  // ---- the bed (head to the back wall), duvet, pillow
  const bed = new THREE.Group(); bed.position.set(BED.x - 1.9 * (bedWide - 1) / 2, 0, BED.z); bed.scale.x = bedWide; g.add(bed); S.bedX = ox + BED.x - 1.9 * (bedWide - 1) / 2; S.bedW = 1.9 * bedWide; const frame = std('#5a3a28', { rough: 0.55 });
  B(bed, 1.9, 0.4, 4.5, frame, 0, 0.2, 0); B(bed, 1.7, 0.35, 4.3, std('#e8ecf4', { rough: 0.9 }), 0, 0.55, 0); B(bed, 2.0, 1.7, 0.16, frame, 0, 0.85, -2.28);
  const pillow = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 10), std('#f6f6fa', { rough: 0.9 })); pillow.scale.set(1.1, 0.32, 0.6); pillow.position.set(0, 0.86, -1.72); pillow.castShadow = true; bed.add(pillow);
  const duvet = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.32, 2.6, 6, 1, 6), std('#e8873a', { rough: 0.9 })); { const p = duvet.geometry.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) p.setY(i, p.getY(i) + Math.sin(p.getX(i) * 3 + p.getZ(i) * 2) * 0.04); duvet.geometry.computeVertexNormals(); }
  duvet.position.set(0, 0.86, 0.75); duvet.castShadow = true; bed.add(duvet); S.duvet = duvet;
  S.setDuvetOver = (k) => { duvet.position.set(0, 0.86 + 0.25 * k, 0.75 - 0.75 * k); duvet.scale.set(1, 1 + 0.4 * k, 1 + 0.45 * k); };   // pulled up over him when he lies down
  // nightstand + lamp + clock + phone spot + the wish box
  B(g, 1.1, 1.0, 1.0, std('#6a4a32', { rough: 0.55 }), BED.x + 1.75, 0.5, -5.6);
  const lp = lamp(); lp.position.set(BED.x + 1.55, 1.0, -5.85); g.add(lp); S.lamp = lp;
  const clk = clockProp(); clk.position.set(BED.x + 1.95, 1.0, -5.35); clk.rotation.y = -0.5; g.add(clk); S.clock = clk;
  S.phoneSpot = V(ox + BED.x + 1.75, 1.02, -5.25);
  const box = wishBox(); box.scale.setScalar(0.62); box.position.set(BED.x + 1.3, 1.0, -5.4); box.rotation.y = 0.5; g.add(box); S.box = box;
  // desk (right) with a laptop glow, mug, books, a chair; shelf; posters; the trash bin; laundry; backpack
  const desk = new THREE.Group(); desk.position.set(5.6, 0, -2.2); desk.rotation.y = -PI / 2; g.add(desk); const dw = std('#c99a62', { rough: 0.5 });
  B(desk, 3.6, 0.12, 1.5, dw, 0, 1.75, 0); for (const [x, z] of [[-1.7, -0.65], [1.7, -0.65], [-1.7, 0.65], [1.7, 0.65]]) B(desk, 0.1, 1.75, 0.1, std('#4a3a2a'), x, 0.87, z);
  const lap = new THREE.Group(); lap.position.set(-0.3, 1.81, 0.1); desk.add(lap); B(lap, 1.1, 0.04, 0.75, std('#2a2c34', { metal: 0.5, rough: 0.3 }), 0, 0.02, 0); const scr = B(lap, 1.1, 0.7, 0.04, std('#2a2c34', { metal: 0.5 }), 0, 0.37, -0.36); scr.rotation.x = -0.2;
  const scrG = P(lap, 1.0, 0.6, glow('#6a8ad8'), 0, 0.38, -0.33); scrG.rotation.x = -0.2; S.laptop = scrG;
  for (let i = 0; i < 5; i++) B(desk, 0.18, 0.55 + rand() * 0.2, 0.6, std(['#8a2a2a', '#2a5a8a', '#d8b050', '#3a6a4a', '#5a3a6a'][i]), 1.2 + i * 0.19, 2.1, -0.4);
  C(desk, 0.11, 0.1, 0.24, std('#e8e8ee', { rough: 0.4 }), 0.7, 1.93, 0.35);
  const chair = new THREE.Group(); chair.position.set(4.4, 0, -2.4); chair.rotation.y = PI / 2 + 0.3; g.add(chair); B(chair, 1.1, 0.14, 1.1, std('#2a2c34'), 0, 1.2, 0); B(chair, 1.1, 1.2, 0.14, std('#2a2c34'), 0, 1.9, -0.5); C(chair, 0.06, 0.06, 1.1, std('#888', { metal: 0.7 }), 0, 0.6, 0, 6);
  const bin = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.34, 0.9, 20, 1, true), std('#4a5a7a', { rough: 0.5, side: THREE.DoubleSide })); bin.position.set(3.9, 0.45, 0.4); bin.castShadow = true; g.add(bin); S.bin = V(ox + 3.9, 0.9, 0.4);
  for (let i = 0; i < 3; i++) { const p = new THREE.Mesh(new THREE.IcosahedronGeometry(0.17, 0), std('#f4f0e6', { rough: 0.9 })); p.position.set(3.9 + (rand() - 0.5) * 0.3, 0.55 + i * 0.08, 0.4 + (rand() - 0.5) * 0.3); g.add(p); }
  const shelf = new THREE.Group(); shelf.position.set(7.75, 0, 1.5); shelf.rotation.y = -PI / 2; g.add(shelf); for (let i = 0; i < 3; i++) B(shelf, 3, 0.1, 0.8, dw, 0, 3.2 + i * 1.0, 0); for (let i = 0; i < 14; i++) B(shelf, 0.16, 0.6, 0.55, std(['#8a2a2a', '#2a5a8a', '#d8b050', '#3a6a4a', '#5a3a6a', '#e86a5a'][i % 6]), -1.3 + (i % 7) * 0.22, 3.55 + Math.floor(i / 7) * 1.0, 0);
  const plant = new THREE.Group(); plant.position.set(7.4, 4.25, 0.6); g.add(plant); C(plant, 0.22, 0.18, 0.4, std('#c8583a'), 0, 0.2, 0); for (let i = 0; i < 6; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), std('#3a8a4a')); l.scale.set(0.6, 1.4, 0.3); l.position.set(Math.cos(i) * 0.15, 0.55, Math.sin(i) * 0.15); l.rotation.z = Math.cos(i) * 0.5; plant.add(l); }
  const poster = (w, h, draw, x, y, z, ry) => P(g, w, h, std('#ffffff', { map: tex(256, Math.round(256 * h / w), draw), rough: 0.7 }), x, y, z, ry);
  poster(1.6, 2.2, (ctx, w, h) => { ctx.fillStyle = '#1b2142'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#f2a03a'; ctx.beginPath(); ctx.arc(w / 2, h * 0.4, 70, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = font(30); ctx.textAlign = 'center'; ctx.fillText('HOOPS', w / 2, h * 0.85); }, -6.0, 4.2, ZB + 0.17, 0);
  poster(1.4, 1.9, (ctx, w, h) => { ctx.fillStyle = '#e86aa0'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#fff'; ctx.font = font(36); ctx.textAlign = 'center'; ctx.fillText('LOFI', w / 2, h * 0.4); ctx.fillText('BEATS', w / 2, h * 0.6); }, 5.8, 4.4, ZB + 0.17, 0);
  poster(2.0, 1.4, (ctx, w, h) => { ctx.fillStyle = '#3f9a92'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#fff'; ctx.font = font(28); ctx.textAlign = 'center'; ctx.fillText('WESTBROOK', w / 2, h * 0.45); ctx.font = font(20); ctx.fillText('UNIVERSITY', w / 2, h * 0.7); }, 7.83, 5.6, -3.6, -PI / 2);
  const rug = new THREE.Mesh(new THREE.CircleGeometry(2.3, 40), std('#4a5a8a', { rough: 1 })); rug.rotation.x = -PI / 2; rug.position.set(0.6, 0.01, -0.6); rug.scale.set(1, 0.7, 1); g.add(rug);
  for (let i = 0; i < 4; i++) { const c = new THREE.Mesh(new THREE.SphereGeometry(0.35, 10, 8), std(['#3a3f4e', '#e86a5a', '#f4f1ea', '#2b3350'][i], { rough: 0.95 })); c.scale.set(1.3, 0.4, 1); c.position.set(-6.3 + i * 0.35, 0.12 + (i % 2) * 0.12, 0.6 + (i % 3) * 0.3); g.add(c); }
  const bp = new THREE.Group(); bp.position.set(-1.2, 0, 1.8); bp.rotation.y = 0.6; g.add(bp); B(bp, 0.9, 1.1, 0.5, std('#2a4a7a', { rough: 0.8 }), 0, 0.55, 0);
  P(g, W, D, std('#2a3050', { rough: 1 }), 0, H, 0, 0, PI / 2);
  // fairy lights along the top of the back wall (warm, low)
  for (let i = 0; i <= 26; i++) { const k = i / 26, b = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 5), glow(i % 3 ? '#ffd9a0' : '#ffb0d0')); b.position.set(-7.6 + k * 7.2, 6.4 - Math.sin(k * PI * 2) * 0.25, ZB + 0.25); g.add(b); }
  // morning light through the window (set by the episode)
  S.morning = new THREE.DirectionalLight('#ffe2c0', 0); S.morning.position.set(2, 6, ZB - 6); S.morning.target.position.set(-2, 0, 2); g.add(S.morning, S.morning.target);
  roomClutter(g, W, D, ZB);   // (2026-11-30) lived-in dressing - appended LAST so the baked-AO mesh order stays valid
  cleanEnv(g); return S;
}

// LIVED-IN DRESSING (2026-11-30, reference sets are full): wall + corner pieces only, out of every blocking path.
function roomClutter(g, W, D, ZB) {
  const XL = -W / 2, XR = W / 2, wood = std('#8a6040', { rough: 0.6 }), dark = std('#2a2c34', { rough: 0.6 });
  // cork board over the empty back-left wall: photos, sticky notes, a ticket, string
  const cork = tex(512, 352, (ctx, w, h) => {
    ctx.fillStyle = '#b8864a'; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) { ctx.fillStyle = rand() < 0.5 ? 'rgba(90,50,20,0.18)' : 'rgba(255,230,180,0.14)'; ctx.fillRect(rand() * w, rand() * h, 3, 3); }
    ctx.strokeStyle = '#6a4424'; ctx.lineWidth = 14; ctx.strokeRect(7, 7, w - 14, h - 14);
    const card = (x, y, cw, chh, col, rot, draw) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(-cw / 2 + 4, -chh / 2 + 5, cw, chh); ctx.fillStyle = col; ctx.fillRect(-cw / 2, -chh / 2, cw, chh); if (draw) draw(cw, chh); ctx.fillStyle = '#d83a3a'; ctx.beginPath(); ctx.arc(0, -chh / 2 + 8, 6, 0, 7); ctx.fill(); ctx.restore(); };
    const photo = (cw, chh, c1, c2) => () => { const gr = ctx.createLinearGradient(0, -chh / 2, 0, chh / 2); gr.addColorStop(0, c1); gr.addColorStop(1, c2); ctx.fillStyle = gr; ctx.fillRect(-cw / 2 + 8, -chh / 2 + 8, cw - 16, chh - 30); ctx.fillStyle = '#f4d8b0'; ctx.beginPath(); ctx.arc(0, 4, 14, 0, 7); ctx.fill(); };
    const words = (lines, color, px) => () => { ctx.fillStyle = color; ctx.font = font(px, 800); ctx.textAlign = 'center'; lines.forEach((t, i) => ctx.fillText(t, 0, (i - (lines.length - 1) / 2) * (px + 4) + px * 0.35)); };
    card(90, 110, 110, 130, '#ffffff', -0.12, photo(110, 130, '#6ab0e8', '#3a8a4a'));
    card(230, 95, 110, 130, '#ffffff', 0.08, photo(110, 130, '#f2a03a', '#e86a8a'));
    card(380, 120, 120, 90, '#fff27a', -0.05, words(['CHEM QUIZ', 'FRI!!'], '#333', 18));
    card(120, 265, 100, 80, '#ffb0d0', 0.1, words(['call mom'], '#333', 16));
    card(270, 255, 150, 70, '#e8f4ff', -0.06, words(['ADMIT ONE'], '#2a5a8a', 18));
    card(420, 260, 90, 110, '#ffffff', 0.14, photo(90, 110, '#8a6ad8', '#2a2c44'));
    ctx.strokeStyle = 'rgba(240,240,240,0.8)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(30, 40); ctx.quadraticCurveTo(w / 2, 90, w - 30, 40); ctx.stroke();
  });
  P(g, 2.4, 1.65, std('#ffffff', { map: cork, rough: 0.9 }), -3.4, 4.3, ZB + 0.17);   // above the headboard (HOOPS poster is at x -6)
  // a felt pennant above it
  const pen = tex(512, 160, (ctx, w, h) => { ctx.fillStyle = '#7a1f2e'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(w, h / 2); ctx.lineTo(0, h); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#f4e6c8'; ctx.font = font(54, 800); ctx.fillText('WESTBROOK', 24, h / 2 + 18); });
  { const m = P(g, 2.4, 0.75, std('#ffffff', { map: pen, transparent: true, alphaTest: 0.4, rough: 0.9 }), XL + 0.18, 4.6, -3.9, PI / 2); m.rotation.z = -0.06; }   // left wall
  // two small frames on the left wall by the bed
  for (const [y, z, c1, c2] of [[2.35, -4.6, '#e8b86a', '#5a8ad8'], [3.25, -4.05, '#f2d8e8', '#3a8a6a']]) {
    B(g, 0.08, 0.75, 0.6, wood, XL + 0.2, y, z, { cast: false });
    const ft = tex(96, 128, (ctx, w, h) => { const gr = ctx.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, c1); gr.addColorStop(1, c2); ctx.fillStyle = gr; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#f4d8b0'; ctx.beginPath(); ctx.arc(w / 2, h * 0.55, 18, 0, 7); ctx.fill(); });
    P(g, 0.48, 0.62, std('#ffffff', { map: ft }), XL + 0.25, y, z, PI / 2);
  }
  // left wall: a music-fest poster + a floating shelf (sneakers, a little trophy, a speaker)
  const fest = tex(256, 352, (ctx, w, h) => {
    const gr = ctx.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ff8a5a'); gr.addColorStop(1, '#5a2a8a'); ctx.fillStyle = gr; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#ffe28a'; ctx.beginPath(); ctx.arc(w / 2, h * 0.42, 62, 0, 7); ctx.fill();
    ctx.fillStyle = '#2a1440'; for (let i = 0; i < 9; i++) ctx.fillRect(i * 30, h * 0.6 - (i % 3) * 14, 26, 60);
    ctx.fillStyle = '#fff'; ctx.font = font(30, 800); ctx.textAlign = 'center'; ctx.fillText('LAKESIDE', w / 2, 50); ctx.font = font(22, 700); ctx.fillText('MUSIC FEST', w / 2, 80); ctx.font = font(16, 700); ctx.fillText('JUNE 14-16', w / 2, h - 24);
  });
  P(g, 1.5, 2.06, std('#ffffff', { map: fest, rough: 0.75 }), XL + 0.17, 4.3, -1.6, PI / 2);
  B(g, 0.7, 0.1, 2.4, wood, XL + 0.45, 2.9, -1.6);
  for (const [z, col] of [[-2.4, '#f4f4f8'], [-2.0, '#e84a4a']]) { const sh = new THREE.Group(); sh.position.set(XL + 0.45, 2.95, z); g.add(sh); B(sh, 0.5, 0.2, 0.22, std(col, { rough: 0.6 }), 0, 0.1, 0); B(sh, 0.52, 0.05, 0.24, std('#ffffff'), 0, 0.02, 0); }
  { const tr = new THREE.Group(); tr.position.set(XL + 0.45, 2.95, -1.3); g.add(tr); const gold = std('#d8b040', { metal: 0.7, rough: 0.3 }); C(tr, 0.12, 0.12, 0.1, dark, 0, 0.05, 0); C(tr, 0.03, 0.03, 0.22, gold, 0, 0.2, 0); C(tr, 0.14, 0.06, 0.18, gold, 0, 0.38, 0); }
  B(g, 0.32, 0.45, 0.32, dark, XL + 0.45, 3.17, -0.75);
  // guitar leaning in the back-left corner
  { const gu = new THREE.Group(); gu.position.set(XL + 0.6, 0, ZB + 0.6); gu.rotation.set(0, 0.7, 0.16); g.add(gu); const bodyM = std('#c8742a', { rough: 0.35 });
    const b1 = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.16, 24), bodyM); b1.rotation.x = PI / 2; b1.position.set(0, 0.55, 0); gu.add(b1);
    const b2 = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.16, 24), bodyM); b2.rotation.x = PI / 2; b2.position.set(0, 1.05, 0); gu.add(b2);
    const hole = new THREE.Mesh(new THREE.CircleGeometry(0.11, 18), dark); hole.position.set(0, 0.82, 0.085); gu.add(hole);
    B(gu, 0.12, 1.3, 0.06, std('#4a2a18'), 0, 1.75, 0.02); B(gu, 0.16, 0.26, 0.06, std('#2a1a10'), 0, 2.5, 0.02); }
  // mini fridge in the back-right corner (snacks on top)
  { const fr = new THREE.Group(); fr.position.set(XR - 0.65, 0, ZB + 0.75); g.add(fr); B(fr, 1.0, 1.4, 0.95, std('#e8eaee', { rough: 0.35 }), 0, 0.7, 0); B(fr, 0.06, 0.5, 0.06, std('#9aa0aa', { metal: 0.6 }), -0.38, 0.9, 0.5);
    B(fr, 0.5, 0.32, 0.36, std('#e83a3a'), -0.15, 1.56, 0); C(fr, 0.09, 0.09, 0.28, std('#3a6ad8'), 0.25, 1.54, 0.1); C(fr, 0.09, 0.09, 0.28, std('#f2c23a'), 0.3, 1.54, -0.15); }
  // laundry basket by the clothes pile
  { const bk = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.45, 0.75, 18, 1, true), std('#d8c8a8', { rough: 0.9, side: THREE.DoubleSide })); bk.position.set(XL + 0.8, 0.38, -0.6); g.add(bk);
    for (let i = 0; i < 3; i++) { const c = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), std(['#3a4a6a', '#f4f1ea', '#e8873a'][i], { rough: 0.95 })); c.scale.set(1.2, 0.5, 1); c.position.set(XL + 0.7 + i * 0.12, 0.75 + i * 0.07, -0.6 + (i - 1) * 0.15); g.add(c); } }
}

// ===================================================================================== THE LAWN (2 AM, rain)
// The dorm facade (brick, 4 floors, a few lit windows) with HIS window on the 2nd floor as a real opening + a small dark room
// behind it (Nick stands there); a wet glossy lawn, a path, a sodium lamp with its light cone full of rain, trees, a bench.
export function buildLawn(ox) {
  const S = mkSet('lawn', ox), g = S.root; resetSeed(81);
  const grass = tex(512, 512, (ctx, w, h) => { ctx.fillStyle = '#1e3020'; ctx.fillRect(0, 0, w, h); for (let i = 0; i < 6000; i++) { ctx.strokeStyle = rand() < 0.5 ? 'rgba(60,100,50,0.5)' : 'rgba(10,20,10,0.5)'; ctx.beginPath(); const x = rand() * w, y = rand() * h; ctx.moveTo(x, y); ctx.lineTo(x + (rand() - 0.5) * 3, y - 6); ctx.stroke(); } }, [12, 12]);
  P(g, 120, 90, std('#ffffff', { map: grass, rough: 0.35, metal: 0.15 }), 0, 0, 25, 0, -PI / 2);
  P(g, 3.2, 60, std('#4a4a52', { rough: 0.15, metal: 0.4 }), -5, 0.02, 20, 0, -PI / 2);
  for (let i = 0; i < 10; i++) { const p = new THREE.Mesh(new THREE.CircleGeometry(0.6 + rand(), 20), std('#0a0e14', { rough: 0.02, metal: 0.9 })); p.rotation.x = -PI / 2; p.position.set(-8 + rand() * 16, 0.015, 2 + rand() * 14); p.scale.x = 1.6; g.add(p); }
  // the facade: 4 floors; his window = an opening on floor 2 at x 0
  const FZ = -6, FL = 3.6, bt = bricksTex('#6a4038', [10, 6]), bb = bumpBricks([10, 6]), brick = std('#ffffff', { map: bt, bumpMap: bb, bumpScale: 1.4, rough: 0.85 });
  const OX0 = -1.5, OX1 = 1.5, OY0 = FL * 2 + 1.2, OY1 = OY0 + 3.2, WW = 60, HH = FL * 4 + 1;
  B(g, (WW / 2 + OX0), HH, 1, brick, (-WW / 2 + OX0) / 2, HH / 2, FZ, { cast: false }); B(g, (WW / 2 - OX1), HH, 1, brick, (OX1 + WW / 2) / 2, HH / 2, FZ, { cast: false });
  B(g, OX1 - OX0, OY0, 1, brick, 0, OY0 / 2, FZ, { cast: false }); B(g, OX1 - OX0, HH - OY1, 1, brick, 0, (HH + OY1) / 2, FZ, { cast: false });
  const trim = std('#d8d0c0', { rough: 0.5 });
  for (let f = 0; f < 4; f++) for (let c = -6; c <= 6; c++) { if (c === 0 && f === 2) continue; const x = c * 4.2, y = f * FL + 2.6; const lit = rand() < 0.22; P(g, 2.4, 2.6, lit ? glow(rand() < 0.5 ? '#d8a060' : '#b8c8e8') : std('#10141e', { rough: 0.1, metal: 0.6 }), x, y, FZ + 0.52); B(g, 2.8, 0.2, 0.4, trim, x, y - 1.4, FZ + 0.6, { cast: false }); }
  B(g, WW, 0.4, 1.4, trim, 0, HH, FZ + 0.1);
  for (const [w, h, x, y] of [[3.4, 0.2, 0, OY1 + 0.1], [3.6, 0.3, 0, OY0 - 0.15], [0.2, 3.4, OX0 - 0.1, (OY0 + OY1) / 2], [0.2, 3.4, OX1 + 0.1, (OY0 + OY1) / 2]]) B(g, w, h, 0.4, trim, x, y, FZ + 0.55, { cast: false });
  // the little room behind his window (dark, phone-lit) - Nick stands on its floor
  const rb = std('#2a3456', { rough: 0.9 }), RH = 6.2; B(g, 7, 0.2, 5, rb, 0, FL * 2, FZ - 3); B(g, 7, RH, 0.2, rb, 0, FL * 2 + RH / 2, FZ - 5.5); B(g, 0.2, RH, 5, rb, -3.5, FL * 2 + RH / 2, FZ - 3); B(g, 0.2, RH, 5, rb, 3.5, FL * 2 + RH / 2, FZ - 3); B(g, 7, 0.2, 5, rb, 0, FL * 2 + RH, FZ - 3);
  const curtM = std('#2c3a66', { rough: 0.9, side: THREE.DoubleSide }); P(g, 1.2, 3.6, curtM, OX1 - 0.4, (OY0 + OY1) / 2, FZ - 0.6);
  S.roomFloorY = FL * 2; S.nickSpot = V(ox, FL * 2, FZ - 1.4);
  const rs = rainStreaksTex(); P(g, 3.0, 3.2, new THREE.MeshBasicMaterial({ map: rs, transparent: true, depthWrite: false }), 0, (OY0 + OY1) / 2, FZ + 0.45); S.anims.push((t) => { rs.offset.y = t * 0.12; });
  const phoneGlow = new THREE.PointLight('#b8d0ff', 1.6, 4, 2); phoneGlow.position.set(0, FL * 2 + 2.6, FZ - 0.9); g.add(phoneGlow); S.phoneGlow = phoneGlow;
  S.window = V(ox, (OY0 + OY1) / 2, FZ + 0.5);
  // the lamp: sodium spot with a visible cone full of rain; Mia stands in its pool
  const LX = 1.2, LZ = 6.4;
  C(g, 0.13, 0.2, 9, std('#24262e', { metal: 0.5, rough: 0.4 }), LX + 2.2, 4.5, LZ); B(g, 2.4, 0.15, 0.2, std('#24262e'), LX + 1.1, 8.95, LZ, { cast: false });
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), glow('#ffcf80')); bulb.position.set(LX, 8.7, LZ); g.add(bulb); const bg2 = glowSprite('rgba(255,190,110,1)', 3); bg2.position.copy(bulb.position); g.add(bg2);
  const sp = new THREE.SpotLight('#ffb060', 90, 20, 0.5, 0.5, 1.5); sp.position.set(LX, 8.6, LZ); sp.target.position.set(LX - 0.4, 0, LZ + 0.3); sp.castShadow = true; sp.shadow.mapSize.set(1024, 1024); g.add(sp, sp.target); S.lampLight = sp;
  const coneT = tex(64, 256, (ctx, w, h) => { const gr = ctx.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,0.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = gr; ctx.fillRect(0, 0, w, h); });
  const cone = new THREE.Mesh(new THREE.ConeGeometry(3.6, 8.6, 28, 1, true), new THREE.MeshBasicMaterial({ map: coneT, color: '#ffb060', transparent: true, opacity: 0.13, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); cone.position.set(LX, 4.3, LZ); g.add(cone);
  S.miaSpot = V(ox + LX - 0.4, 0, LZ + 0.4);
  // rain (camera-following box) + splashes in the light pool
  const NR = 2400, rp = new Float32Array(NR * 6), seeds = []; for (let i = 0; i < NR; i++) seeds.push([rand(), rand(), rand()]);
  const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.BufferAttribute(rp, 3));
  const rain = new THREE.LineSegments(rg, new THREE.LineBasicMaterial({ color: '#b8c8e8', transparent: true, opacity: 0.4, depthWrite: false })); rain.frustumCulled = false; g.add(rain);
  S.updateRain = (t, cam) => { const lc = g.worldToLocal(cam.clone()); for (let i = 0; i < NR; i++) { const [a, b, c] = seeds[i]; const x = lc.x + (a - 0.5) * 26, z = lc.z + (b - 0.5) * 26 - 6, y = Math.max(0, lc.y - 4) + 18 - ((t * 15 + c * 18) % 18); rp.set([x, y, z, x - 0.04, y + 0.75, z], i * 6); } rg.attributes.position.needsUpdate = true; };
  const spl = []; for (let i = 0; i < 30; i++) { const r = new THREE.Mesh(new THREE.RingGeometry(0.05, 0.09, 16), new THREE.MeshBasicMaterial({ color: '#d8e0f0', transparent: true, depthWrite: false })); r.rotation.x = -PI / 2; r.userData = { x: LX - 3 + rand() * 6, z: LZ - 3 + rand() * 6, o: rand() }; g.add(r); spl.push(r); }
  S.anims.push((t) => { for (const r of spl) { const k = (t * 1.6 + r.userData.o) % 1; r.position.set(r.userData.x, 0.03, r.userData.z); r.scale.setScalar(1 + k * 5); r.material.opacity = 0.5 * (1 - k); } });
  // trees, hedges, a bench, a bike rack
  for (const [x, z, h] of [[-12, 4, 10], [11, 2, 11], [-20, 14, 9], [18, 16, 10], [-7, 22, 8]]) { const tr = lowPolyTree({ h, r: 3, seed: Math.round(x + z), colors: ['#18301e', '#1e3a24', '#142a1a', '#22402a'] }); tr.position.set(x, 0, z); g.add(tr); }
  for (let i = 0; i < 10; i++) { const b = bushLP({ r: 0.9, seed: i, colors: ['#18301e', '#1e3a24'] }); b.position.set(-14 + i * 3.1, 0, FZ + 1.4); g.add(b); }
  const bench = new THREE.Group(); bench.position.set(-6.8, 0, 9); bench.rotation.y = PI / 2; g.add(bench); for (let i = 0; i < 3; i++) B(bench, 2.6, 0.06, 0.16, std('#5a4030', { rough: 0.3, metal: 0.1 }), 0, 0.92, -0.2 + i * 0.19); B(bench, 2.6, 0.5, 0.06, std('#5a4030', { rough: 0.3 }), 0, 1.3, -0.32);
  S.flashLight = new THREE.DirectionalLight('#c8d8ff', 0); S.flashLight.position.set(-10, 30, 20); g.add(S.flashLight); S.flash = (k) => { S.flashLight.intensity = k * 6; };
  cleanEnv(g); return S;
}
