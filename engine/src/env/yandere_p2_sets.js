// s83 Part 2 sets (2026-11-28): the house party (exterior + living room), the rainy shop street, the thrift shop, Brad's boat.
// Built to the reference look: clean soft 3D scenery (cleanEnv: no outline hulls), real lights with shadows, motivated colour.
// Scale: characters ~3.8 tall (head ~1). Every set returns { root, update(t), lights..., spots... } and starts hidden.
import * as THREE from 'three';
import { canvasTex, rand, resetSeed } from '../toon.js';
import { glowSprite } from './sets.js';
import { lowPolyTree, bushLP, cleanEnv, lawnTex } from './outdoor.js';

const PI = Math.PI, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: o.rough ?? 0.8, metalness: o.metal ?? 0, map: o.map || null, emissive: o.emissive || '#000000', emissiveIntensity: o.ei ?? 1, emissiveMap: o.emap || null, transparent: !!o.transparent, opacity: o.opacity ?? 1, side: o.side ?? THREE.FrontSide });
const glow = (color) => new THREE.MeshBasicMaterial({ color, toneMapped: false });
function B(g, w, h, d, mat, x, y, z, { cast = true, ry = 0 } = {}) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = cast; m.receiveShadow = true; m.userData.forceCast = cast; g.add(m); return m; }
function C(g, r1, r2, h, mat, x, y, z, seg = 18) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; g.add(m); return m; }
function P(g, w, h, mat, x, y, z, ry = 0, rx = 0) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); m.receiveShadow = true; g.add(m); return m; }
function tex(w, h, draw, rep) { const t = canvasTex(w, h, draw); t.colorSpace = THREE.SRGBColorSpace; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } t.anisotropy = 8; return t; }
function mkSet(name, ox) { const root = new THREE.Group(); root.name = name; root.position.x = ox; root.visible = false; return { name, root, ox, anims: [], update(t) { for (const a of this.anims) a(t); } }; }
const planksTex = (a, b, line, rep) => tex(512, 512, (ctx, w, h) => { resetSeed(7); for (let y = 0; y < h; y += 64) { const c = new THREE.Color((y / 64) % 2 ? a : b).offsetHSL(0, 0, (rand() - 0.5) * 0.04); ctx.fillStyle = '#' + c.getHexString(); ctx.fillRect(0, y, w, 64); ctx.fillStyle = line; ctx.fillRect(0, y, w, 2); const x = (y * 53) % w; ctx.fillRect(x, y, 2, 64); for (let i = 0; i < 14; i++) { ctx.fillStyle = 'rgba(0,0,0,0.05)'; ctx.fillRect(rand() * w, y + rand() * 60, 40 + rand() * 90, 1.5); } } }, rep);
const bricksTex = (base, rep, mortar = 'rgba(60,50,45,0.6)') => tex(512, 256, (ctx, w, h) => { resetSeed(11); ctx.fillStyle = mortar; ctx.fillRect(0, 0, w, h); const c0 = new THREE.Color(base); for (let y = 0, r = 0; y < h; y += 16, r++) for (let x = (r % 2) * -24; x < w; x += 48) { const c = c0.clone().offsetHSL((rand() - 0.5) * 0.02, (rand() - 0.5) * 0.08, (rand() - 0.5) * 0.1); ctx.fillStyle = '#' + c.getHexString(); ctx.fillRect(x + 1.5, y + 1.5, 45, 13); } }, rep);
const bumpBricks = (rep) => tex(512, 256, (ctx, w, h) => { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#fff'; for (let y = 0, r = 0; y < h; y += 16, r++) for (let x = (r % 2) * -24; x < w; x += 48) ctx.fillRect(x + 2, y + 2, 44, 12); }, rep);
const font = (px, w = 800) => `${w} ${px}px Fredoka, Arial, sans-serif`;

// ===================================================================================== HOUSE PARTY - living room (night)
// Dark plum room, glossy wood floor catching magenta/cyan uplights, warm string lights, a sweeping party beam, kitchen island
// (Mia + Brad) at the back right, sofa left, speaker stack, front door on the left wall (Nick comes in), window with the moon.
export function buildParty(ox) {
  const S = mkSet('party', ox), g = S.root; resetSeed(5);
  const W = 26, D = 20, H = 11;
  const floor = P(g, W, D, std('#ffffff', { map: planksTex('#5a3a2a', '#634030', '#2a1a12', [5, 4]), rough: 0.32, metal: 0.05 }), 0, 0, 0, 0, -PI / 2);
  const wallT = tex(512, 512, (ctx, w, h) => { ctx.fillStyle = '#3a2848'; ctx.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 32) { ctx.fillStyle = 'rgba(255,255,255,0.035)'; ctx.fillRect(x, 0, 12, h); } ctx.fillStyle = '#2a1c34'; ctx.fillRect(0, h * 0.72, w, h * 0.28); ctx.fillStyle = '#4a3658'; ctx.fillRect(0, h * 0.71, w, 8); }, [6, 1]);
  const wallM = std('#ffffff', { map: wallT, rough: 0.9 });
  P(g, W, H, wallM, 0, H / 2, -D / 2); P(g, D, H, wallM, -W / 2, H / 2, 0, PI / 2); P(g, D, H, wallM, W / 2, H / 2, 0, -PI / 2); P(g, W, H, wallM, 0, H / 2, D / 2, PI);
  P(g, W, D, std('#1c1424', { rough: 1 }), 0, H, 0, 0, PI / 2);
  // window (back wall, left) with the night + moon
  const winT = tex(512, 512, (ctx, w, h) => { const gr = ctx.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0b1230'); gr.addColorStop(1, '#2a3a70'); ctx.fillStyle = gr; ctx.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { ctx.fillStyle = `rgba(255,255,255,${0.3 + rand() * 0.6})`; ctx.fillRect(rand() * w, rand() * h * 0.7, 2, 2); } const mg = ctx.createRadialGradient(w * 0.66, h * 0.3, 10, w * 0.66, h * 0.3, 110); mg.addColorStop(0, 'rgba(220,230,255,0.55)'); mg.addColorStop(1, 'rgba(220,230,255,0)'); ctx.fillStyle = mg; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#f4f2e6'; ctx.beginPath(); ctx.arc(w * 0.66, h * 0.3, 46, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(200,195,180,0.6)'; ctx.beginPath(); ctx.arc(w * 0.62, h * 0.28, 9, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(w * 0.69, h * 0.34, 6, 0, 7); ctx.fill(); ctx.fillStyle = '#0a0f1e'; ctx.fillRect(0, h * 0.82, w, h * 0.18); for (let x = 0; x < w; x += 70) { ctx.beginPath(); ctx.arc(x + 30, h * 0.84, 40, PI, 0); ctx.fill(); } });
  P(g, 4.2, 4.2, new THREE.MeshBasicMaterial({ map: winT }), -7, 4.6, -D / 2 + 0.03);
  const frameM = std('#e8dccb', { rough: 0.6 });
  for (const [w, h, x, y] of [[4.6, 0.22, -7, 6.8], [4.6, 0.3, -7, 2.4], [0.22, 4.4, -9.2, 4.6], [0.22, 4.4, -4.8, 4.6], [0.12, 4.2, -7, 4.6], [4.2, 0.12, -7, 4.6]]) B(g, w, h, 0.25, frameM, x, y, -D / 2 + 0.12, { cast: false });
  S.moonWin = V(ox - 7, 4.6, -D / 2);
  // front door (left wall) + warm hall light behind it
  B(g, 0.3, 6.0, 3.0, std('#1a1220'), -W / 2 + 0.05, 3.0, 6.0, { cast: false });
  const doorHall = P(g, 2.6, 5.6, glow('#ffb46a'), -W / 2 + 0.1, 2.8, 6.0, PI / 2); doorHall.material.color.multiplyScalar(0.8);
  B(g, 0.25, 6.2, 0.3, frameM, -W / 2 + 0.15, 3.1, 4.55); B(g, 0.25, 6.2, 0.3, frameM, -W / 2 + 0.15, 3.1, 7.45); B(g, 0.25, 0.3, 3.2, frameM, -W / 2 + 0.15, 6.1, 6.0);
  const door = B(g, 0.15, 5.6, 2.7, std('#7a4a30', { rough: 0.55 }), -W / 2 + 1.4, 2.8, 4.9, { ry: -1.2 });
  S.door = door; S.doorPos = V(ox - W / 2 + 0.6, 0, 6.0);
  // kitchen island (back right) - glossy white top
  const IS = V(6.2, 0, -5.6); S.island = V(ox + IS.x, 2.0, IS.z);
  B(g, 5.6, 1.9, 1.9, std('#2e2438', { rough: 0.6 }), IS.x, 0.95, IS.z); B(g, 6.0, 0.14, 2.3, std('#f4f0ea', { rough: 0.12, metal: 0.05 }), IS.x, 1.97, IS.z);
  const cupM = std('#d8262e', { rough: 0.35 }), rimM = std('#f4f4f4');
  for (let i = 0; i < 9; i++) { const x = IS.x - 2.4 + rand() * 4.8, z = IS.z - 0.8 + rand() * 1.6; C(g, 0.11, 0.08, 0.24, cupM, x, 2.16, z); C(g, 0.112, 0.112, 0.03, rimM, x, 2.27, z); }
  for (let i = 0; i < 4; i++) { const x = IS.x - 2.0 + i * 1.3; C(g, 0.09, 0.09, 0.5, std(['#2a7a4a', '#6a3a1a', '#2a4a8a', '#8a2a3a'][i], { rough: 0.15, metal: 0.2 }), x, 2.29, IS.z - 0.6); C(g, 0.035, 0.05, 0.18, std('#2a2a2a'), x, 2.62, IS.z - 0.6); }
  const bowl = C(g, 0.45, 0.3, 0.25, std('#f2f2f2', { rough: 0.3 }), IS.x + 1.6, 2.16, IS.z + 0.3); bowl.scale.y = 0.8;
  for (let i = 0; i < 10; i++) { const c = C(g, 0.08, 0.08, 0.02, std('#f2c24a'), IS.x + 1.6 + (rand() - 0.5) * 0.5, 2.3, IS.z + 0.3 + (rand() - 0.5) * 0.5, 8); c.rotation.set(rand(), rand(), rand()); }
  // back cabinets + fridge behind the island
  B(g, 9, 3.0, 1.2, std('#2a2032', { rough: 0.7 }), 7.5, 1.5, -D / 2 + 0.6); B(g, 9.2, 0.15, 1.4, std('#ece6de', { rough: 0.2 }), 7.5, 3.05, -D / 2 + 0.6);
  B(g, 9, 2.0, 0.8, std('#2a2032', { rough: 0.7 }), 7.5, 6.2, -D / 2 + 0.4);
  B(g, 2.2, 6.5, 1.5, std('#b8bcc6', { rough: 0.25, metal: 0.6 }), 11.6, 3.25, -D / 2 + 0.8);
  // pendant lamps over the island (warm, the key on Mia + Brad)
  for (const dx of [-1.8, 0, 1.8]) { C(g, 0.02, 0.02, H - 6.3, std('#111'), IS.x + dx, (H + 6.3) / 2, IS.z, 6); const sh = C(g, 0.12, 0.45, 0.45, std('#1a1a1a', { rough: 0.4, metal: 0.5 }), IS.x + dx, 6.3, IS.z); sh.material.side = THREE.DoubleSide; const b = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), glow('#ffd9a0')); b.position.set(IS.x + dx, 6.08, IS.z); g.add(b); const gs = glowSprite('rgba(255,200,140,1)', 1.6); gs.position.copy(b.position); g.add(gs); }
  const pend = new THREE.SpotLight('#ffc89a', 34, 18, 0.95, 0.6, 1.6); pend.position.set(IS.x, 6.2, IS.z + 0.8); pend.target.position.set(IS.x, 1.0, IS.z + 2.4); pend.castShadow = true; pend.shadow.mapSize.set(1024, 1024); g.add(pend, pend.target);
  // sofa + coffee table (left)
  const sofaM = std('#1f5a62', { rough: 0.85 });
  B(g, 6.0, 1.0, 2.2, sofaM, -8.5, 0.9, -5.6); B(g, 6.0, 1.6, 0.6, sofaM, -8.5, 1.9, -6.5); B(g, 0.6, 1.4, 2.2, sofaM, -11.5, 1.2, -5.6); B(g, 0.6, 1.4, 2.2, sofaM, -5.5, 1.2, -5.6);
  for (let i = 0; i < 3; i++) B(g, 1.7, 0.35, 1.8, std('#2a6c74', { rough: 0.9 }), -10.3 + i * 1.8, 1.55, -5.4, { cast: false });
  B(g, 3.0, 0.15, 1.5, std('#c8a070', { rough: 0.3 }), -8.5, 1.05, -3.0); for (const sx of [-1.3, 1.3]) for (const sz of [-0.6, 0.6]) B(g, 0.12, 1.0, 0.12, std('#3a2a1a'), -8.5 + sx, 0.5, -3.0 + sz);
  // speaker stack (back left corner) with pulsing cones
  const spk = new THREE.Group(); spk.position.set(-11.2, 0, -8.6); g.add(spk);
  B(spk, 1.8, 3.6, 1.4, std('#141418', { rough: 0.5 }), 0, 1.8, 0); const cones = [];
  for (const y of [0.9, 2.3]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.62, 0.15, 24), std('#2a2a30', { rough: 0.4 })); c.rotation.x = PI / 2; c.position.set(0, y, 0.72); spk.add(c); cones.push(c); const ring = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.04, 6, 32), glow('#ff3fa8')); ring.position.set(0, y, 0.75); spk.add(ring); }
  S.anims.push((t) => { const k = Math.pow(Math.max(0, Math.sin(t * PI * 118 / 60)), 6); for (const c of cones) c.scale.set(1, 1 + k * 0.6, 1); });
  // string lights along the top of the walls + a few hanging across the room
  const bulbs = []; const bulbM = ['#ffe2a8', '#ffb0d8', '#a8f0ff', '#ffe2a8'];
  const strand = (a, b, sag, n) => { for (let i = 0; i <= n; i++) { const k = i / n, p = a.clone().lerp(b, k); p.y -= Math.sin(k * PI) * sag; const m = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), glow(bulbM[i % 4])); m.position.copy(p); g.add(m); bulbs.push(m); if (i % 3 === 0) { const s = glowSprite(i % 2 ? 'rgba(255,190,220,1)' : 'rgba(255,220,160,1)', 0.9); s.position.copy(p); g.add(s); } } };
  strand(V(-12.8, 10.4, -9.8), V(12.8, 10.4, -9.8), 0.8, 46); strand(V(-12.8, 7.6, -9.8), V(-12.8, 7.6, 9.8), 0.7, 36); strand(V(12.8, 7.6, -9.8), V(12.8, 7.6, 9.8), 0.7, 36);
  strand(V(-12.8, 7.8, -2), V(12.8, 7.8, 2), 1.4, 50); strand(V(-12.8, 7.8, 4), V(12.8, 7.8, -4), 1.2, 50);
  // a mezzanine balcony along the back wall (glass rail, LED strip under it) + stairs up the right wall + a crystal chandelier
  B(g, W, 0.35, 2.8, std('#2a2030', { rough: 0.5 }), 0, 7.6, -D / 2 + 1.4);
  B(g, W, 1.15, 0.06, std('#bfe6ff', { rough: 0.05, metal: 0.3, transparent: true, opacity: 0.3 }), 0, 8.35, -D / 2 + 2.8, { cast: false });
  B(g, W, 0.06, 0.06, std('#e8e8ee', { metal: 0.9, rough: 0.2 }), 0, 8.95, -D / 2 + 2.8, { cast: false });
  const ledB = new THREE.Mesh(new THREE.BoxGeometry(W, 0.06, 0.06), glow('#7a4aff')); ledB.position.set(0, 7.4, -D / 2 + 2.82); g.add(ledB);
  for (let i = 0; i < 14; i++) B(g, 1.8, 0.25, 0.9, std('#3a2a22', { rough: 0.45 }), 11.8, 0.4 + i * 0.52, 1.2 - i * 0.62, { cast: false });
  B(g, 0.06, 1.1, 9.5, std('#bfe6ff', { rough: 0.05, metal: 0.3, transparent: true, opacity: 0.3 }), 10.85, 4.6, -3.0, { cast: false }).rotation.x = -0.69;
  { const ch = new THREE.Group(); ch.position.set(-2, H - 1.6, 1.0); g.add(ch); C(ch, 0.02, 0.02, 1.4, std('#222'), 0, 0.9, 0, 4);
    for (let r = 0; r < 3; r++) for (let i = 0; i < 10 + r * 4; i++) { const a = i / (10 + r * 4) * PI * 2, rr = 0.5 + r * 0.35; const cr = new THREE.Mesh(new THREE.OctahedronGeometry(0.08), std('#ffffff', { rough: 0.02, metal: 0.9, emissive: '#ffe8c8', ei: 0.6 })); cr.position.set(Math.cos(a) * rr, -r * 0.35 - Math.sin(i) * 0.05, Math.sin(a) * rr); ch.add(cr); }
    const cg = glowSprite('rgba(255,230,190,1)', 3.0); ch.add(cg); const cl = new THREE.PointLight('#ffe2b8', 14, 16, 1.6); ch.add(cl); }
  // coloured uplights (practical sources visible as small floor cans)
  S.ups = [];
  for (const [x, z, c] of [[-12.2, -9.2, '#ff2fa0'], [12.2, -9.2, '#2fd8ff'], [-12.2, 9.2, '#2fd8ff'], [12.2, 9.2, '#ff2fa0'], [0, -9.4, '#9a4aff']]) {
    const can = C(g, 0.25, 0.3, 0.4, std('#111'), x, 0.2, z); const L = new THREE.PointLight(c, 18, 22, 1.7); L.position.set(x * 0.95, 0.8, z * 0.95); g.add(L); S.ups.push(L);
    const s = glowSprite(c === '#ff2fa0' ? 'rgba(255,60,170,1)' : c === '#2fd8ff' ? 'rgba(60,220,255,1)' : 'rgba(160,90,255,1)', 3.2); s.position.set(x * 0.97, 1.2, z * 0.97); g.add(s);
  }
  // sweeping party beam (moving head on the ceiling)
  const beam = new THREE.SpotLight('#ff4ac0', 30, 30, 0.32, 0.5, 1.2); beam.position.set(0, H - 0.3, 0); beam.target.position.set(0, 0, 0); g.add(beam, beam.target); S.beam = beam;
  const coneT = tex(64, 256, (ctx, w, h) => { const gr = ctx.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = gr; ctx.fillRect(0, 0, w, h); });
  const beamCone = new THREE.Mesh(new THREE.ConeGeometry(2.0, 8, 24, 1, true), new THREE.MeshBasicMaterial({ map: coneT, color: '#ff4ac0', transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  beamCone.geometry.translate(0, -4, 0); beamCone.geometry.rotateX(PI); g.add(beamCone);
  const disco = new THREE.Mesh(new THREE.IcosahedronGeometry(0.45, 1), std('#d8dce8', { rough: 0.05, metal: 1 })); disco.position.set(0, H - 0.8, 0.5); g.add(disco); C(g, 0.015, 0.015, 0.4, std('#222'), 0, H - 0.2, 0.5, 4);
  S.anims.push((t) => {
    const a = t * 0.9, hue = (t * 0.07) % 1, col = new THREE.Color().setHSL(0.86 + 0.25 * Math.sin(hue * PI * 2) * 0.5, 0.9, 0.6);
    beam.target.position.set(Math.sin(a) * 8, 0, Math.cos(a * 0.7) * 6); beam.color.copy(col); beamCone.material.color.copy(col);
    beamCone.position.copy(beam.position); beamCone.lookAt(g.localToWorld(beam.target.position.clone())); beamCone.rotateX(PI / 2);
    disco.rotation.y = t * 0.8;
    for (let i = 0; i < S.ups.length; i++) S.ups[i].intensity = 14 + 8 * Math.pow(Math.max(0, Math.sin(t * PI * 118 / 60 + i)), 3);
    for (let i = 0; i < bulbs.length; i += 1) bulbs[i].material.color.setScalar(0.75 + 0.25 * Math.sin(t * 2 + i * 0.7)).multiply(new THREE.Color(bulbM[i % 4]));
  });
  // haze dust in the air
  const N = 500, pos = new Float32Array(N * 3); for (let i = 0; i < N; i++) { pos[i * 3] = (rand() - 0.5) * W; pos[i * 3 + 1] = rand() * H; pos[i * 3 + 2] = (rand() - 0.5) * D; }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const dust = new THREE.Points(pg, new THREE.PointsMaterial({ color: '#ffd8f0', size: 0.05, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending })); g.add(dust);
  S.anims.push((t) => { dust.rotation.y = t * 0.01; dust.position.y = Math.sin(t * 0.3) * 0.1; });
  // a few posters on the walls
  const poster = (txt, c1, c2) => tex(256, 360, (ctx, w, h) => { ctx.fillStyle = c1; ctx.fillRect(0, 0, w, h); ctx.fillStyle = c2; ctx.beginPath(); ctx.arc(w / 2, h * 0.42, 80, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = font(36); ctx.textAlign = 'center'; ctx.fillText(txt, w / 2, h * 0.86); });
  P(g, 2.0, 2.8, std('#ffffff', { map: poster('VIBES', '#2a1a4a', '#ff4ab0') }), -12.95, 4.6, -1.5, PI / 2); P(g, 2.0, 2.8, std('#ffffff', { map: poster('SUMMER', '#1a3a4a', '#ffb84a') }), 12.95, 4.6, 2.5, -PI / 2);
  P(g, 2.0, 2.8, std('#ffffff', { map: poster('NEON', '#3a1a2a', '#4ae0ff') }), 2.5, 4.8, -D / 2 + 0.04);
  S.lights = { pend, beam };
  cleanEnv(g); return S;
}

// ===================================================================================== BRAD'S MANSION (exterior, night)
// Rich-kid modern villa: two stacked white-render blocks with floor-to-ceiling glass (the party glowing + pulsing inside, dancing
// silhouettes), dark-wood cladding, stone side wings, a tall pivot door under a cantilevered canopy, uplights washing the facade,
// roof terrace with string lights; out front a glowing pool with loungers, a fountain turnaround, palms, a lamp-lined glossy
// drive, two sports cars, gate pillars. Lots of layered depth for the crane down.
function palm(h = 9, seed = 1) {
  const g = new THREE.Group(); resetSeed(seed); const tm = std('#6a5238', { rough: 0.8 }); const lean = (rand() - 0.5) * 0.5;
  for (let i = 0; i < 8; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.22 - i * 0.012, 0.26 - i * 0.012, h / 8 + 0.05, 8), tm); c.position.set(lean * (i / 8) * 2, h / 8 * (i + 0.5), 0); c.castShadow = true; g.add(c); }
  const fm = std('#1f4a2a', { rough: 0.6, side: THREE.DoubleSide });
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * PI * 2 + rand() * 0.3, f = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 4.2, 1, 6), fm), pa = f.geometry.attributes.position;
    for (let k = 0; k < pa.count; k++) { const y = pa.getY(k) + 2.1; pa.setZ(k, -0.12 * y * y); pa.setX(k, pa.getX(k) * (1 - y / 5)); }
    f.geometry.computeVertexNormals(); f.geometry.translate(0, 2.1, 0); f.position.set(lean * 2, h, 0); f.rotation.set(-1.0 - rand() * 0.3, a, 0, 'YXZ'); f.castShadow = true; g.add(f);
  }
  return g;
}
function sportsCar(color) {
  const g = new THREE.Group(), paint = std(color, { rough: 0.18, metal: 0.65 });
  const sh = new THREE.Shape(); sh.moveTo(-4.4, 0.5); sh.lineTo(4.3, 0.5); sh.quadraticCurveTo(4.6, 0.7, 4.4, 1.2); sh.lineTo(2.2, 1.55); sh.quadraticCurveTo(0.6, 2.5, -1.2, 2.45); sh.quadraticCurveTo(-3.0, 2.2, -4.3, 1.6); sh.closePath();
  const body = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 3.4, bevelEnabled: true, bevelSize: 0.2, bevelThickness: 0.25, bevelSegments: 3 }), paint); body.geometry.translate(0, 0, -1.7); body.castShadow = true; g.add(body);
  const gl = new THREE.Shape(); gl.moveTo(1.9, 1.7); gl.quadraticCurveTo(0.6, 2.55, -1.1, 2.52); gl.quadraticCurveTo(-2.3, 2.35, -2.9, 1.95); gl.closePath();
  const glass = new THREE.Mesh(new THREE.ExtrudeGeometry(gl, { depth: 3.0, bevelEnabled: false }), std('#0c1018', { rough: 0.05, metal: 0.8 })); glass.geometry.translate(0, 0.04, -1.5); g.add(glass);
  for (const [x, z] of [[2.8, 1.75], [-2.9, 1.75], [2.8, -1.75], [-2.9, -1.75]]) {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.5, 22).rotateX(PI / 2), std('#141418', { rough: 0.6 })); w.position.set(x, 0.75, z); g.add(w);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.52, 10).rotateX(PI / 2), std('#c8ccd4', { rough: 0.2, metal: 1 })); rim.position.set(x, 0.75, z); g.add(rim);
  }
  for (const z of [-1.2, 1.2]) { const hl = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.18, 0.7), glow('#e8f4ff')); hl.position.set(4.5, 1.15, z); g.add(hl); const tl = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.16, 0.9), glow('#ff2030')); tl.position.set(-4.45, 1.4, z); g.add(tl); }
  return g;
}
export function buildHouse(ox) {
  const S = mkSet('house', ox), g = S.root; resetSeed(9);
  const lawn = lawnTex(4); lawn.repeat.set(10, 10); lawn.wrapS = lawn.wrapT = THREE.RepeatWrapping;
  P(g, 220, 200, std('#ffffff', { map: lawn, rough: 0.95 }), 0, 0, 20, 0, -PI / 2).material.color.set('#4a5a72');
  const stone = tex(256, 256, (ctx, w, h) => { ctx.fillStyle = '#c8c2b6'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = 'rgba(0,0,0,0.18)'; for (let x = 0; x < w; x += 64) ctx.fillRect(x, 0, 2, h); for (let y = 0; y < h; y += 32) ctx.fillRect(0, y, w, 2); }, [6, 18]);
  P(g, 10, 70, std('#ffffff', { map: stone, rough: 0.22, metal: 0.25 }), 0, 0.02, 40, 0, -PI / 2);
  const court = new THREE.Mesh(new THREE.CircleGeometry(15, 48), std('#ffffff', { map: stone, rough: 0.22, metal: 0.25 })); court.rotation.x = -PI / 2; court.position.set(0, 0.025, 15); court.receiveShadow = true; g.add(court);
  P(g, 46, 6, std('#d8d2c6', { rough: 0.3, metal: 0.1 }), 0, 0.03, 3.2, 0, -PI / 2);
  // fountain in the turnaround
  { const f = new THREE.Group(); f.position.set(0, 0, 15); g.add(f); const st2 = std('#e8e4dc', { rough: 0.35 });
    const basin = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.4, 0.9, 40, 1, true), st2); basin.position.y = 0.45; f.add(basin);
    const rimT = new THREE.Mesh(new THREE.TorusGeometry(4.3, 0.22, 8, 48), st2); rimT.rotation.x = PI / 2; rimT.position.y = 0.92; f.add(rimT);
    const water = new THREE.Mesh(new THREE.CircleGeometry(4.15, 40), std('#2a8ab8', { rough: 0.05, metal: 0.3, emissive: '#1a6a9a', ei: 0.8 })); water.rotation.x = -PI / 2; water.position.y = 0.75; f.add(water);
    C(f, 0.5, 0.8, 2.6, st2, 0, 1.3, 0); const bowl = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 0.4, 0.5, 24), st2); bowl.position.y = 2.7; f.add(bowl);
    const jet = glowSprite('rgba(200,240,255,0.8)', 2.4); jet.position.y = 3.4; f.add(jet); const fl = new THREE.PointLight('#5ac8ff', 10, 10, 1.8); fl.position.y = 1.2; f.add(fl);
    S.anims.push((t) => { jet.scale.setScalar(2.2 + 0.25 * Math.sin(t * 6)); water.material.emissiveIntensity = 0.7 + 0.15 * Math.sin(t * 2.3); }); }
  // ---- the villa
  const white = std('#eef0f2', { rough: 0.45 }), wood = std('#3a2a20', { rough: 0.6 }), slab = std('#f8f8f8', { rough: 0.35 }), dark = std('#1a1c22', { rough: 0.5 });
  const partyT = (seed) => tex(512, 256, (ctx, w, h) => { resetSeed(seed); const gr = ctx.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#ff5ab8'); gr.addColorStop(0.5, '#ffb070'); gr.addColorStop(1, '#5ad8ff'); ctx.fillStyle = gr; ctx.fillRect(0, 0, w, h); ctx.fillStyle = 'rgba(255,240,210,0.35)'; ctx.fillRect(0, 0, w, h * 0.15);
    for (let i = 0; i < 22; i++) { ctx.fillStyle = 'rgba(28,12,38,0.88)'; const x = rand() * w, y = h * (0.42 + rand() * 0.18), s = 0.55 + rand() * 0.45;   // people: head, neck gap, shoulders tapering to the hips, arms (up / out / holding a cup)
      ctx.beginPath(); ctx.arc(x, y, 11 * s, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x - 15 * s, y + 16 * s); ctx.lineTo(x + 15 * s, y + 16 * s); ctx.lineTo(x + 9 * s, y + 60 * s); ctx.lineTo(x + 10 * s, y + 120 * s); ctx.lineTo(x - 10 * s, y + 120 * s); ctx.lineTo(x - 9 * s, y + 60 * s); ctx.closePath(); ctx.fill();
      const pose = rand(); ctx.lineWidth = 6 * s; ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(28,12,38,0.88)';
      for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + sd * 14 * s, y + 20 * s); if (pose < 0.35) { ctx.lineTo(x + sd * 22 * s, y - 2 * s); ctx.lineTo(x + sd * 18 * s, y - 26 * s); } else if (pose < 0.7 && sd > 0) { ctx.lineTo(x + 24 * s, y + 40 * s); ctx.lineTo(x + 18 * s, y + 26 * s); } else { ctx.lineTo(x + sd * 19 * s, y + 46 * s); ctx.lineTo(x + sd * 18 * s, y + 66 * s); } ctx.stroke(); }
      if (pose >= 0.35 && pose < 0.7) { ctx.fillStyle = 'rgba(200,30,40,0.9)'; ctx.fillRect(x + 14 * s, y + 14 * s, 8 * s, 10 * s); } }
    for (let i = 0; i < 14; i++) { ctx.fillStyle = `rgba(255,255,220,${0.5 + rand() * 0.5})`; ctx.beginPath(); ctx.arc(rand() * w, 8 + rand() * 20, 3, 0, 7); ctx.fill(); } });
  S.glass = [];
  const glassWall = (w, h, x, y, z, seed) => { const m = P(g, w, h, new THREE.MeshBasicMaterial({ map: partyT(seed), toneMapped: false }), x, y, z); S.glass.push(m); const n = Math.round(w / 3); for (let i = 0; i <= n; i++) B(g, 0.14, h, 0.2, dark, x - w / 2 + i * (w / n), y, z + 0.1, { cast: false }); return m; };
  B(g, 44, 0.6, 18, slab, 0, 0.3, -9);
  glassWall(30, 6.6, 0, 3.9, -0.4, 3);
  for (const x of [-21, 21]) B(g, 2, 7.2, 18, white, x, 4.2, -9);
  for (const x of [-16, 16]) B(g, 10, 7.2, 1.0, white, x, 4.2, -0.6);
  B(g, 44, 0.9, 18, slab, 0, 8.05, -9);
  B(g, 50, 7.0, 16, white, 0, 12.0, -6.5);
  glassWall(38, 5.6, -2, 12.0, 1.55, 7);
  B(g, 10, 7.0, 0.5, std('#ffffff', { map: tex(256, 256, (ctx, w, h) => { ctx.fillStyle = '#8a5a3a'; ctx.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 16) { ctx.fillStyle = `rgba(${x % 32 ? '60,30,15' : '170,110,70'},0.35)`; ctx.fillRect(x, 0, 6, h); } }, [3, 1]), rough: 0.55 }), 20, 12.0, 1.6);
  B(g, 52, 0.7, 17.5, slab, 0, 15.85, -6.5);
  const led = new THREE.Mesh(new THREE.BoxGeometry(52, 0.08, 0.08), glow('#fff2d8')); led.position.set(0, 15.45, 2.3); g.add(led);
  const led2 = new THREE.Mesh(new THREE.BoxGeometry(44, 0.08, 0.08), glow('#fff2d8')); led2.position.set(0, 7.55, 0.05); g.add(led2);
  B(g, 30, 1.2, 0.1, std('#bfe6ff', { rough: 0.05, metal: 0.4, transparent: true, opacity: 0.35 }), -6, 16.8, 1.9, { cast: false });
  for (let i = 0; i <= 30; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.1, 6, 5), glow(i % 2 ? '#ffd8a0' : '#ffb0e0')); b.position.set(-21 + i, 17.9 - Math.sin(i / 30 * PI * 3) * 0.3, 1.9); g.add(b); }
  const stoneW = std('#ffffff', { map: bricksTex('#8a8478', [6, 3], 'rgba(40,36,30,0.5)'), bumpMap: bumpBricks([6, 3]), bumpScale: 1.2, rough: 0.8 });
  for (const sx of [-1, 1]) { B(g, 16, 8, 14, stoneW, sx * 32, 4, -11); B(g, 17, 0.5, 15, slab, sx * 32, 8.2, -11); for (let i = 0; i < 3; i++) P(g, 3, 4, glow(i === 1 ? '#ffd29a' : '#c88a50'), sx * 32 - 5 + i * 5, 4.2, -3.95); }
  // the entrance: tall pivot door (open, warm light) + canopy + steps
  P(g, 4.2, 7.0, glow('#ffc88a'), 0, 3.6, -0.25); B(g, 4.8, 7.6, 0.3, dark, 0, 3.8, -0.45, { cast: false });
  B(g, 0.2, 6.8, 4.0, std('#2a1a12', { rough: 0.35, metal: 0.2 }), 1.6, 3.6, 0.9, { ry: 0.9 });
  B(g, 12, 0.5, 6, slab, 0, 8.0, 3.0); for (const x of [-5.5, 5.5]) C(g, 0.18, 0.18, 7.6, std('#d8dce2', { metal: 0.8, rough: 0.2 }), x, 3.9, 5.6);
  for (let i = 0; i < 3; i++) B(g, 10 - i * 1.2, 0.2, 1.2, slab, 0, 0.1 + i * 0.2, 6.4 - i * 1.0, { cast: false });
  for (const x of [-3.2, 3.2]) { const dl = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 6), glow('#fff0d0')); dl.position.set(x, 7.7, 3.0); g.add(dl); }
  const entry = new THREE.SpotLight('#ffd2a0', 30, 16, 0.9, 0.6, 1.5); entry.position.set(0, 7.6, 3.0); entry.target.position.set(0, 0, 4.5); g.add(entry, entry.target);
  for (const x of [-19, -10, 10, 19]) { const u = new THREE.SpotLight('#ffcf9a', 26, 18, 0.45, 0.7, 1.4); u.position.set(x, 0.4, 1.4); u.target.position.set(x, 9, -0.5); g.add(u, u.target); const c = glowSprite('rgba(255,210,150,1)', 1.2); c.position.set(x, 0.4, 1.6); g.add(c); }
  const spillA = new THREE.PointLight('#ff3fa8', 16, 22, 1.6); spillA.position.set(-8, 4, 2.5); g.add(spillA);
  const spillB = new THREE.PointLight('#3fd8ff', 16, 22, 1.6); spillB.position.set(8, 4, 2.5); g.add(spillB);
  S.anims.push((t) => { const b = Math.pow(Math.max(0, Math.sin(t * PI * 118 / 60)), 3); S.glass.forEach((m, i) => { const h = (0.92 + 0.12 * Math.sin(t * 0.6 + i * 2)) % 1; m.material.color.setHSL(h, 0.35, 0.72 + 0.18 * b); m.material.map.offset.x = Math.sin(t * 0.7 + i) * 0.01; });
    spillA.intensity = 10 + 8 * b; spillB.intensity = 10 + 8 * Math.pow(Math.max(0, Math.sin(t * PI * 118 / 60 + 1.2)), 3); });
  // the pool: glowing cyan water with moving caustics, stone coping, loungers, umbrellas
  { const pg = new THREE.Group(); pg.position.set(-22, 0, 14); g.add(pg);
    const caus = tex(256, 256, (ctx, w, h) => { ctx.fillStyle = '#1aa8d8'; ctx.fillRect(0, 0, w, h); ctx.strokeStyle = 'rgba(220,250,255,0.55)'; ctx.lineWidth = 3; for (let i = 0; i < 40; i++) { ctx.beginPath(); const x = Math.random() * w, y = Math.random() * h; ctx.moveTo(x, y); ctx.bezierCurveTo(x + 20, y - 15, x + 40, y + 15, x + 60, y); ctx.stroke(); } }, [3, 2]);
    const water = P(pg, 18, 9, new THREE.MeshBasicMaterial({ map: caus, toneMapped: false }), 0, 0.12, 0, 0, -PI / 2); water.material.color.set('#9ae8ff');
    for (const [w, d, x, z] of [[19.6, 0.8, 0, -4.9], [19.6, 0.8, 0, 4.9], [0.8, 10.6, -9.8, 0], [0.8, 10.6, 9.8, 0]]) B(pg, w, 0.3, d, std('#e8e2d6', { rough: 0.4 }), x, 0.15, z, { cast: false });
    const pl = new THREE.PointLight('#4ad8ff', 24, 20, 1.6); pl.position.set(0, 1.0, 0); pg.add(pl);
    S.anims.push((t) => { caus.offset.set(Math.sin(t * 0.3) * 0.05, t * 0.03); pl.intensity = 20 + 4 * Math.sin(t * 1.7); });
    for (let i = 0; i < 4; i++) { const lg = new THREE.Group(); lg.position.set(-7 + i * 4.5, 0, 6.8); pg.add(lg); B(lg, 1.4, 0.3, 3.6, std('#f4f4f4', { rough: 0.5 }), 0, 0.7, 0); const bk = B(lg, 1.4, 0.3, 1.4, std('#f4f4f4', { rough: 0.5 }), 0, 1.2, -1.6); bk.rotation.x = -0.9; B(lg, 1.3, 0.12, 3.2, std(['#2a6aa8', '#e8e0d0'][i % 2], { rough: 0.9 }), 0, 0.9, 0.1, { cast: false }); }
    for (const x of [-4.8, 4.2]) { C(pg, 0.06, 0.06, 4.2, std('#d8d8d8', { metal: 0.6 }), x, 2.1, 8.4, 6); const um = new THREE.Mesh(new THREE.ConeGeometry(2.4, 1.0, 16, 1, true), std('#f2ece2', { rough: 0.8, side: THREE.DoubleSide })); um.position.set(x, 4.3, 8.4); um.castShadow = true; pg.add(um); }
  }
  for (const [x, z, h] of [[-12, 4, 11], [12, 4, 12], [-34, 8, 10], [30, 6, 11], [-9, 30, 9], [9, 30, 10], [-36, 24, 12], [32, 26, 9]]) { const p = palm(h, Math.round(x * 3 + z)); p.position.set(x, 0, z); g.add(p); }
  for (let i = 0; i < 6; i++) for (const sx of [-1, 1]) { const hg = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.3, 4.2), std('#1e3a26', { rough: 0.9 })); hg.position.set(sx * 6.8, 0.65, 34 + i * 6); hg.castShadow = true; g.add(hg); }
  for (let i = 0; i < 6; i++) for (const sx of [-1, 1]) { const x = sx * 5.9, z = 31 + i * 6; C(g, 0.08, 0.1, 3.2, std('#1a1a1e', { metal: 0.6, rough: 0.4 }), x, 1.6, z, 8); const b = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.5, 0.4), glow('#ffd9a0')); b.position.set(x, 3.3, z); g.add(b); if (i % 2 === 0) { const l = new THREE.PointLight('#ffc888', 6, 8, 1.8); l.position.set(x, 3.2, z); g.add(l); } const s2 = glowSprite('rgba(255,210,150,1)', 1.3); s2.position.set(x, 3.3, z); g.add(s2); }
  for (const sx of [-1, 1]) { B(g, 1.8, 5, 1.8, stoneW, sx * 7.5, 2.5, 68); const cap = new THREE.Mesh(new THREE.SphereGeometry(0.4, 10, 8), glow('#ffe2b0')); cap.position.set(sx * 7.5, 5.4, 68); g.add(cap); }
  const c1 = sportsCar('#c81e2a'); c1.position.set(10.5, 0, 11); c1.rotation.y = 0.5; g.add(c1);
  const c2 = sportsCar('#15171c'); c2.position.set(13.5, 0, 18.5); c2.rotation.y = 0.25; g.add(c2);
  S.door = V(ox, 0, 6);
  cleanEnv(g); return S;
}

// ===================================================================================== RAINY STREET (night)
// Wet glossy road with smeared light reflections, sodium street lamps with visible light cones, falling rain, three shopfronts:
// LAUNDROMAT (cyan fluorescent, machines), ODDS & ENDS thrift (warm amber, cluttered window), a closed-down sandwich shop
// (papered windows, CLOSED). Lightning: S.flash(k).
export function buildStreet(ox) {
  const S = mkSet('street', ox), g = S.root; resetSeed(21);
  const asphalt = tex(512, 512, (ctx, w, h) => { ctx.fillStyle = '#1a1c22'; ctx.fillRect(0, 0, w, h); for (let i = 0; i < 4000; i++) { ctx.fillStyle = `rgba(${rand() < 0.5 ? '255,255,255' : '0,0,0'},${0.03 + rand() * 0.05})`; ctx.fillRect(rand() * w, rand() * h, 2, 2); } }, [10, 3]);
  P(g, 140, 16, std('#ffffff', { map: asphalt, rough: 0.12, metal: 0.55 }), 0, 0, 4, 0, -PI / 2);
  for (let x = -66; x < 66; x += 6) P(g, 2.6, 0.22, std('#c8c0a0', { rough: 0.3 }), x, 0.01, 4, 0, -PI / 2);   // centre dashes
  const pave = tex(256, 256, (ctx, w, h) => { ctx.fillStyle = '#4a4a52'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = 'rgba(0,0,0,0.35)'; for (let x = 0; x < w; x += 64) ctx.fillRect(x, 0, 2, h); for (let y = 0; y < h; y += 64) ctx.fillRect(0, y, w, 2); }, [35, 2]);
  B(g, 140, 0.3, 6.5, std('#ffffff', { map: pave, rough: 0.2, metal: 0.35 }), 0, 0.15, -7.25, { cast: false });
  B(g, 140, 0.32, 0.3, std('#6a6a72', { rough: 0.4 }), 0, 0.16, -4.0, { cast: false });
  // shopfront builder
  const SH = (x, w, { brick, sign, signCol, signBg, window: winMap, glowCol, lightCol, lightI, awning, door = true }) => {
    const sg = new THREE.Group(); sg.position.set(x, 0, -10.5); g.add(sg);
    const bt = bricksTex(brick, [w / 3, 4]), bb = bumpBricks([w / 3, 4]);
    B(sg, w, 14, 1, std('#ffffff', { map: bt, bumpMap: bb, bumpScale: 1.5, rough: 0.85 }), 0, 7, 0);
    B(sg, w + 0.2, 0.5, 1.4, std('#2a2a30', { rough: 0.5 }), 0, 14.2, 0.2);
    // upper windows (mostly dark, one lit)
    for (let i = 0; i < 3; i++) { const lit = (x + i) % 3 === 0; P(sg, 1.8, 2.4, lit ? glow('#c89a60') : std('#0e1220', { rough: 0.1, metal: 0.6 }), -w / 2 + w * (i + 0.5) / 3, 10.5, 0.52); B(sg, 2.2, 0.25, 0.5, std('#5a5a60'), -w / 2 + w * (i + 0.5) / 3, 9.15, 0.6, { cast: false }); }
    // sign board
    const st = tex(1024, 192, (ctx, W2, H2) => { ctx.fillStyle = signBg; ctx.fillRect(0, 0, W2, H2); ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 6; ctx.strokeRect(10, 10, W2 - 20, H2 - 20); ctx.font = font(108); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.shadowColor = signCol; ctx.shadowBlur = 26; ctx.fillStyle = signCol; ctx.fillText(sign, W2 / 2, H2 / 2 + 6); });
    P(sg, w * 0.8, w * 0.8 * 0.1875, new THREE.MeshBasicMaterial({ map: st }), 0, 7.6, 0.55);
    // shop window + door
    const ww = w * (door ? 0.58 : 0.8), wx = door ? -w * 0.17 : 0;
    P(sg, ww, 4.6, new THREE.MeshBasicMaterial({ map: winMap }), wx, 3.5, 0.53);
    B(sg, ww + 0.4, 0.3, 0.6, std('#3a3a40', { rough: 0.4 }), wx, 1.05, 0.7); B(sg, ww + 0.4, 0.25, 0.4, std('#3a3a40'), wx, 5.9, 0.6, { cast: false });
    if (door) { P(sg, 2.2, 4.8, new THREE.MeshBasicMaterial({ color: glowCol }), w * 0.32, 2.5, 0.53); B(sg, 2.6, 0.25, 0.5, std('#3a3a40'), w * 0.32, 5.0, 0.6, { cast: false }); }
    if (awning) { const at = tex(256, 64, (ctx, W2, H2) => { for (let i = 0; i < 16; i++) { ctx.fillStyle = i % 2 ? awning[0] : awning[1]; ctx.fillRect(i * W2 / 16, 0, W2 / 16, H2); } }); const a = P(sg, w * 0.9, 2.2, std('#ffffff', { map: at, rough: 0.7, side: THREE.DoubleSide }), 0, 6.9, 1.5, 0, -1.0); a.castShadow = true; }
    if (lightI) { const L = new THREE.PointLight(lightCol, lightI, 16, 1.6); L.position.set(wx, 3.5, 2.2); sg.add(L); sg.light = L; }
    return sg;
  };
  const laundry = tex(512, 320, (ctx, w, h) => { ctx.fillStyle = '#dff8ff'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#bfe8f2'; ctx.fillRect(0, h * 0.75, w, h * 0.25); for (let i = 0; i < 5; i++) { const x = 30 + i * 96; ctx.fillStyle = '#f4fbff'; ctx.fillRect(x, h * 0.3, 80, 120); ctx.strokeStyle = '#7aa8b8'; ctx.lineWidth = 4; ctx.strokeRect(x, h * 0.3, 80, 120); ctx.fillStyle = '#4a6a7a'; ctx.beginPath(); ctx.arc(x + 40, h * 0.3 + 70, 28, 0, 7); ctx.fill(); ctx.fillStyle = ['#e86a5a', '#4a7ac8', '#f2c94c', '#5ab08a', '#9a6ad0'][i]; ctx.beginPath(); ctx.arc(x + 40, h * 0.3 + 74, 20, 0, PI); ctx.fill(); } ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fillRect(0, 0, w, 22); ctx.fillStyle = '#2a4a5a'; ctx.font = font(26); ctx.fillText('OPEN 24 HRS', 20, h - 18); });
  const thrift = tex(512, 320, (ctx, w, h) => { const gr = ctx.createRadialGradient(w / 2, h * 0.3, 10, w / 2, h / 2, w * 0.6); gr.addColorStop(0, '#ffd890'); gr.addColorStop(0.5, '#e09040'); gr.addColorStop(1, '#5a2a14'); ctx.fillStyle = gr; ctx.fillRect(0, 0, w, h); ctx.fillStyle = 'rgba(40,18,8,0.85)';
    ctx.beginPath(); ctx.arc(90, 110, 42, 0, 7); ctx.fill(); ctx.fillStyle = '#f4e6c8'; ctx.beginPath(); ctx.arc(90, 110, 34, 0, 7); ctx.fill(); ctx.strokeStyle = '#2a1408'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(90, 110); ctx.lineTo(90, 84); ctx.moveTo(90, 110); ctx.lineTo(108, 118); ctx.stroke();
    ctx.fillStyle = 'rgba(40,18,8,0.85)'; ctx.beginPath(); ctx.moveTo(220, 60); ctx.lineTo(280, 60); ctx.lineTo(300, 120); ctx.lineTo(200, 120); ctx.fill(); ctx.fillRect(245, 120, 10, 120); ctx.fillRect(215, 236, 70, 10);
    ctx.beginPath(); ctx.ellipse(400, 90, 26, 32, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(372, 130); ctx.lineTo(428, 130); ctx.lineTo(440, 280); ctx.lineTo(360, 280); ctx.fill();
    for (let i = 0; i < 5; i++) { ctx.fillRect(30 + i * 34, 240 - i * 6, 28, 80); } ctx.fillStyle = 'rgba(255,240,200,0.18)'; ctx.fillRect(0, 0, w, h); });
  const papered = tex(512, 320, (ctx, w, h) => { ctx.fillStyle = '#8a7458'; ctx.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { ctx.fillStyle = `rgba(${rand() < 0.5 ? '60,40,20' : '200,180,140'},0.15)`; ctx.fillRect(rand() * w, rand() * h, 60 + rand() * 120, 30 + rand() * 60); } ctx.fillStyle = '#f2ece0'; ctx.fillRect(w * 0.3, h * 0.3, w * 0.4, h * 0.3); ctx.fillStyle = '#b8282a'; ctx.font = font(64); ctx.textAlign = 'center'; ctx.fillText('CLOSED', w / 2, h * 0.5); ctx.font = font(20, 600); ctx.fillStyle = '#3a2a1a'; ctx.fillText('FOR LEASE', w / 2, h * 0.57); });
  const L1 = SH(-11, 10, { brick: '#7a5a52', sign: 'LAUNDROMAT', signCol: '#7ff0ff', signBg: '#0e1a24', window: laundry, glowCol: '#cff4ff', lightCol: '#9aeaff', lightI: 22, awning: null });
  const T1 = SH(0, 10, { brick: '#6a3a2e', sign: 'ODDS & ENDS', signCol: '#ffd27a', signBg: '#1f2a1e', window: thrift, glowCol: '#ffc070', lightCol: '#ffb060', lightI: 26, awning: ['#7a1f2b', '#e8dcc8'] });
  const Z1 = SH(11, 10, { brick: '#5a4e4a', sign: 'SANDWICHES', signCol: '#6a6a6a', signBg: '#1a1a1a', window: papered, glowCol: '#141418', lightCol: '#000', lightI: 0, awning: null });
  S.thriftDoor = V(ox + 3.2, 0, -9.6); S.shops = { laundry: V(ox - 11, 3.5, -10), thrift: V(ox, 3.5, -10), closed: V(ox + 11, 3.5, -10) };
  for (const x of [-30, -19, 22, 33]) { B(g, 11, 12 + (x % 3), 1, std('#2a2a34', { rough: 0.9 }), x, 6, -10.5); P(g, 1.6, 2.0, glow(x % 2 ? '#c89a60' : '#2a3044'), x + 2, 9, -9.95); }
  // street lamps: sodium pools + visible cones
  const coneT = tex(64, 256, (ctx, w, h) => { const gr = ctx.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,0.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = gr; ctx.fillRect(0, 0, w, h); });
  S.lamps = [];
  for (const x of [-18, -2.5, 15]) {
    C(g, 0.15, 0.22, 10, std('#24262e', { metal: 0.5, rough: 0.4 }), x, 5, -4.6); B(g, 1.8, 0.15, 0.2, std('#24262e'), x, 9.9, -4.0, { cast: false }); B(g, 0.9, 0.3, 0.6, std('#24262e'), x, 9.8, -3.2, { cast: false });
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), glow('#ffcf80')); bulb.position.set(x, 9.6, -3.2); g.add(bulb);
    const sp = new THREE.SpotLight('#ffa850', 120, 22, 0.62, 0.55, 1.5); sp.position.set(x, 9.5, -3.2); sp.target.position.set(x, 0, -2.6); sp.castShadow = true; sp.shadow.mapSize.set(1024, 1024); g.add(sp, sp.target); S.lamps.push(sp);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(4.6, 9.4, 28, 1, true), new THREE.MeshBasicMaterial({ map: coneT, color: '#ffb060', transparent: true, opacity: 0.14, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); cone.position.set(x, 4.8, -3.0); g.add(cone);
    const gs = glowSprite('rgba(255,190,110,1)', 3.4); gs.position.set(x, 9.6, -3.2); g.add(gs);
    // smeared reflection on the wet road
    const rt = tex(64, 256, (ctx, w, h) => { const gr = ctx.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,170,80,0.9)'); gr.addColorStop(1, 'rgba(255,170,80,0)'); ctx.fillStyle = gr; ctx.fillRect(w * 0.3, 0, w * 0.4, h); });
    const rf = P(g, 1.4, 9, new THREE.MeshBasicMaterial({ map: rt, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), x, 0.02, 1.0, 0, -PI / 2); rf.renderOrder = 2;
  }
  // window spill reflections on the wet pavement/road
  for (const [x, c] of [[-11, 'rgba(120,230,255,0.7)'], [-1.7, 'rgba(255,180,90,0.75)'], [3.2, 'rgba(255,180,90,0.6)']]) { const rt = tex(64, 256, (ctx, w, h) => { const gr = ctx.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, c); gr.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = gr; ctx.fillRect(0, 0, w, h); }); const rf = P(g, x === -11 ? 5.5 : 3.5, 8, new THREE.MeshBasicMaterial({ map: rt, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), x, 0.32, -6.0, 0, -PI / 2); rf.position.z = -6.0 + 4; rf.position.y = 0.025; rf.renderOrder = 2; }
  // puddles (glossier, darker discs)
  for (let i = 0; i < 9; i++) { const p = new THREE.Mesh(new THREE.CircleGeometry(0.8 + rand() * 1.2, 20), std('#0a0c12', { rough: 0.02, metal: 0.9 })); p.rotation.x = -PI / 2; p.position.set(-20 + rand() * 40, 0.015, -1 + rand() * 9); p.scale.x = 1.6; g.add(p); }
  // rain: streaks in a box that follows the camera (set S.rainCenter each frame)
  const NR = 2600, rp = new Float32Array(NR * 6), seeds = new Float32Array(NR * 3);
  for (let i = 0; i < NR; i++) { seeds[i * 3] = rand(); seeds[i * 3 + 1] = rand(); seeds[i * 3 + 2] = rand(); }
  const rgeo = new THREE.BufferGeometry(); rgeo.setAttribute('position', new THREE.BufferAttribute(rp, 3));
  const rain = new THREE.LineSegments(rgeo, new THREE.LineBasicMaterial({ color: '#b8c8e8', transparent: true, opacity: 0.38, depthWrite: false })); rain.frustumCulled = false; g.add(rain); S.rain = rain;
  S.rainCenter = V(0, 0, 0);
  S.updateRain = (t, c) => { const lc = g.worldToLocal(c.clone()); for (let i = 0; i < NR; i++) { const x = lc.x + (seeds[i * 3] - 0.5) * 26, z = lc.z + (seeds[i * 3 + 1] - 0.5) * 26 - 6, y = 16 - ((t * 15 + seeds[i * 3 + 2] * 16) % 16); rp.set([x, y, z, x - 0.04, y + 0.75, z], i * 6); } rgeo.attributes.position.needsUpdate = true; };
  // splash rings on the road
  const splashes = []; for (let i = 0; i < 40; i++) { const r = new THREE.Mesh(new THREE.RingGeometry(0.05, 0.09, 16), new THREE.MeshBasicMaterial({ color: '#b8c8e8', transparent: true, opacity: 0.5, depthWrite: false })); r.rotation.x = -PI / 2; r.userData = { x: -14 + rand() * 28, z: -3 + rand() * 12, o: rand() }; g.add(r); splashes.push(r); }
  S.anims.push((t) => { for (const r of splashes) { const k = (t * 1.6 + r.userData.o) % 1; r.position.set(r.userData.x, 0.03, r.userData.z); r.scale.setScalar(1 + k * 5); r.material.opacity = 0.5 * (1 - k); } });
  S.flashLight = new THREE.DirectionalLight('#c8d8ff', 0); S.flashLight.position.set(-10, 30, 20); g.add(S.flashLight);
  S.flash = (k) => { S.flashLight.intensity = k * 6; };
  cleanEnv(g); return S;
}

// ===================================================================================== THRIFT SHOP (interior, night)
// One bare bulb over the counter = the key (warm, hard shadows), deep dark corners, dust motes drifting in the light, clutter
// everywhere (clocks ticking, lamps, porcelain dolls, a mannequin, stacked boxes, an old radio), rain running down the front
// window with cool street light behind it, a brass bell over the door. The old man stands behind the counter.
export function buildThrift(ox) {
  const S = mkSet('thrift', ox), g = S.root; resetSeed(33);
  const W = 18, D = 14, H = 7.8;
  P(g, W, D, std('#ffffff', { map: planksTex('#4a3424', '#523a28', '#1e140c', [4, 3]), rough: 0.55 }), 0, 0, 0, 0, -PI / 2);
  const wp = tex(512, 512, (ctx, w, h) => { ctx.fillStyle = '#3a4232'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = 'rgba(200,180,120,0.07)'; for (let y = 0; y < h; y += 40) for (let x = (y / 40 % 2) * 20; x < w; x += 40) { ctx.beginPath(); ctx.moveTo(x, y - 8); ctx.lineTo(x + 8, y); ctx.lineTo(x, y + 8); ctx.lineTo(x - 8, y); ctx.fill(); } ctx.fillStyle = 'rgba(0,0,0,0.25)'; for (let i = 0; i < 30; i++) ctx.fillRect(Math.random() * w, Math.random() * h, 30, 80); ctx.fillStyle = '#2a2018'; ctx.fillRect(0, h * 0.76, w, h * 0.24); }, [4, 1]);
  const wallM = std('#ffffff', { map: wp, rough: 0.95 });
  P(g, W, H, wallM, 0, H / 2, -D / 2); P(g, D, H, wallM, -W / 2, H / 2, 0, PI / 2); P(g, D, H, wallM, W / 2, H / 2, 0, -PI / 2);
  // front wall with the rainy window + door
  const front = new THREE.Group(); front.position.z = D / 2; g.add(front);
  B(front, 4.2, H, 0.3, wallM, -6.9, H / 2, 0); B(front, 6.4, 1.6, 0.3, wallM, -1.6, 0.8, 0); B(front, 6.4, 1.4, 0.3, wallM, -1.6, H - 0.7, 0); B(front, 3.8, 2.2, 0.3, wallM, 4.6, H - 1.1, 0); B(front, 3.4, H, 0.3, wallM, 7.3, H / 2, 0);
  const rainWin = tex(512, 512, (ctx, w, h) => { const gr = ctx.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1a2a4a'); gr.addColorStop(1, '#2a3a5a'); ctx.fillStyle = gr; ctx.fillRect(0, 0, w, h); ctx.fillStyle = 'rgba(255,180,100,0.5)'; ctx.beginPath(); ctx.arc(w * 0.75, h * 0.25, 40, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(140,230,255,0.35)'; ctx.fillRect(0, h * 0.45, w * 0.3, h * 0.3); });
  rainWin.wrapT = THREE.RepeatWrapping;
  const streaks = tex(256, 512, (ctx, w, h) => { ctx.clearRect(0, 0, w, h); for (let i = 0; i < 90; i++) { const x = Math.random() * w, y = Math.random() * h, l = 20 + Math.random() * 90; ctx.strokeStyle = `rgba(200,220,255,${0.15 + Math.random() * 0.35})`; ctx.lineWidth = 1 + Math.random() * 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (Math.random() - 0.5) * 4, y + l); ctx.stroke(); ctx.fillStyle = 'rgba(220,235,255,0.5)'; ctx.beginPath(); ctx.arc(x, y + l, 2, 0, 7); ctx.fill(); } }); streaks.wrapS = streaks.wrapT = THREE.RepeatWrapping;
  P(front, 6.4, 4.8, new THREE.MeshBasicMaterial({ map: rainWin }), -1.6, 4.0, 0.02, PI);
  const sm = P(front, 6.4, 4.8, new THREE.MeshBasicMaterial({ map: streaks, transparent: true, depthWrite: false }), -1.6, 4.0, -0.02, PI);
  S.anims.push((t) => { streaks.offset.y = t * 0.12; });
  P(front, 2.8, 5.6, new THREE.MeshBasicMaterial({ color: '#1a2438' }), 4.6, 2.8, 0.03, PI);   // door glass
  B(front, 0.2, 5.8, 0.4, std('#3a2a1a'), 3.1, 2.9, 0); B(front, 0.2, 5.8, 0.4, std('#3a2a1a'), 6.1, 2.9, 0);
  const bell = new THREE.Group(); bell.position.set(4.6, 5.9, -0.35); front.add(bell); const bm = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.3, 14, 1, true), std('#c8a040', { rough: 0.25, metal: 0.9, side: THREE.DoubleSide })); bm.position.y = -0.2; bell.add(bm); S.bell = bell;
  const cool = new THREE.SpotLight('#7aa0ff', 22, 20, 0.7, 0.6, 1.5); cool.position.set(-1.6, 4.5, D / 2 + 1); cool.target.position.set(0, 0, 0); g.add(cool, cool.target);
  S.flashLight = new THREE.SpotLight('#dfe8ff', 0, 24, 0.9, 0.5, 1.2); S.flashLight.position.set(-1.6, 5, D / 2 + 2); S.flashLight.target.position.set(0, 2, -2); g.add(S.flashLight, S.flashLight.target);
  S.flash = (k) => { S.flashLight.intensity = k * 260; };
  P(g, W, D, std('#141010', { rough: 1 }), 0, H, 0, 0, PI / 2);
  // the counter (centre back) - old wood with a glass display top
  const CT = V(0, 0, -2.0); S.counter = V(ox + CT.x, 2.25, CT.z);
  B(g, 7, 2.1, 1.7, std('#4a3020', { rough: 0.6 }), CT.x, 1.05, CT.z); B(g, 7.3, 0.12, 1.9, std('#6a4a30', { rough: 0.35 }), CT.x, 2.16, CT.z);
  for (let i = 0; i < 4; i++) B(g, 1.4, 1.2, 0.05, std('#1a1410', { rough: 0.1, metal: 0.4 }), CT.x - 2.6 + i * 1.75, 1.15, CT.z + 0.86, { cast: false });
  // register
  const reg = new THREE.Group(); reg.position.set(CT.x - 2.4, 2.22, CT.z - 0.1); g.add(reg); B(reg, 1.0, 0.6, 0.8, std('#8a7040', { rough: 0.3, metal: 0.7 }), 0, 0.3, 0); B(reg, 0.9, 0.3, 0.2, std('#6a5030', { metal: 0.6, rough: 0.3 }), 0, 0.75, -0.2);
  // the bulb: cord + bare bulb + glow + the key (a spot pointing down, hard shadows) + a fill point
  C(g, 0.015, 0.015, 2.6, std('#111'), CT.x + 0.4, H - 1.3, CT.z - 0.4, 6);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), glow('#ffe0a8')); bulb.position.set(CT.x + 0.4, H - 2.7, CT.z - 0.4); g.add(bulb);
  const bg = glowSprite('rgba(255,210,140,1)', 1.6); bg.position.copy(bulb.position); g.add(bg); S.bulb = bulb; S.bulbGlow = bg;
  const key = new THREE.SpotLight('#ffc278', 55, 18, 1.15, 0.75, 1.6); key.position.copy(bulb.position).add(V(0, -0.1, 0)); key.target.position.set(CT.x, 0, CT.z + 0.3); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0008; g.add(key, key.target); S.key = key;
  const fill = new THREE.PointLight('#ffb060', 6, 12, 2); fill.position.copy(bulb.position); g.add(fill);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(3.6, 5.2, 28, 1, true), new THREE.MeshBasicMaterial({ color: '#ffc880', transparent: true, opacity: 0.06, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); cone.position.set(bulb.position.x, bulb.position.y - 2.6, bulb.position.z); cone.visible = false;
  S.anims.push((t) => { const f = 0.94 + 0.06 * Math.sin(t * 23) * Math.sin(t * 7.3); key.intensity = 55 * f; bulb.material.color.setRGB(1, 0.88 * f, 0.66 * f); });
  // dust motes in the bulb's cone
  const N = 360, dp = new Float32Array(N * 3), dseed = []; for (let i = 0; i < N; i++) dseed.push([rand(), rand(), rand()]);
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(dp, 3));
  const dust = new THREE.Points(dg, new THREE.PointsMaterial({ color: '#ffe8c0', size: 0.045, transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending })); dust.frustumCulled = false; g.add(dust);
  S.anims.push((t) => { for (let i = 0; i < N; i++) { const [a, b, c] = dseed[i], y = H - 2.8 - ((b * 5.5 + t * 0.06 * (0.5 + c)) % 5.5), r = (1 - (y / (H - 2.8))) * 3.2 * Math.sqrt(a); const an = c * 40 + t * 0.1 * (b - 0.5); dp.set([bulb.position.x + Math.cos(an) * r + Math.sin(t * 0.4 + i) * 0.06, y, bulb.position.z + Math.sin(an) * r], i * 3); } dg.attributes.position.needsUpdate = true; });
  // shelves of junk along the back + side walls
  const shelfM = std('#3a2818', { rough: 0.7 });
  const clocks = [];
  const clock = (x, y, z, r, ry) => { const cg = new THREE.Group(); cg.position.set(x, y, z); cg.rotation.y = ry; g.add(cg); const face = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.1, 24), std('#efe2c4', { rough: 0.5 })); face.rotation.x = PI / 2; cg.add(face); const rim = new THREE.Mesh(new THREE.TorusGeometry(r, r * 0.12, 8, 24), std('#8a6a30', { metal: 0.8, rough: 0.3 })); cg.add(rim); rim.position.z = 0.02; const hm = std('#1a1208'); const hh = new THREE.Mesh(new THREE.BoxGeometry(r * 0.08, r * 0.55, 0.02), hm); hh.geometry.translate(0, r * 0.27, 0); hh.position.z = 0.07; const mh = new THREE.Mesh(new THREE.BoxGeometry(r * 0.06, r * 0.8, 0.02), hm); mh.geometry.translate(0, r * 0.4, 0); mh.position.z = 0.08; cg.add(hh, mh); clocks.push({ hh, mh, o: rand() * 12 }); return cg; };
  S.anims.push((t) => { for (const c of clocks) { const s = Math.floor(t + c.o); c.mh.rotation.z = -s * PI / 30; c.hh.rotation.z = -(s / 720) * PI * 2 - c.o; } });
  const shelfUnit = (x, z, ry, w = 5) => { const sg = new THREE.Group(); sg.position.set(x, 0, z); sg.rotation.y = ry; g.add(sg); for (let i = 0; i < 4; i++) B(sg, w, 0.12, 1.0, shelfM, 0, 0.9 + i * 1.45, 0); B(sg, 0.15, 5.6, 1.0, shelfM, -w / 2, 2.8, 0); B(sg, 0.15, 5.6, 1.0, shelfM, w / 2, 2.8, 0); B(sg, w, 5.6, 0.1, std('#2a1c10'), 0, 2.8, -0.48, { cast: false }); return sg; };
  const junk = (sg, w, seed) => { resetSeed(seed); for (let i = 0; i < 4; i++) { let x = -w / 2 + 0.4; while (x < w / 2 - 0.5) { const k = rand(), y = 0.96 + i * 1.45; let dx = 0.6;
    if (k < 0.18) { const v = new THREE.Mesh(new THREE.LatheGeometry([V(0.0, 0), V(0.18, 0.02), V(0.22, 0.25), V(0.1, 0.5), V(0.13, 0.62)].map((p) => new THREE.Vector2(p.x, p.y)), 14), std(['#3a6a8a', '#8a3a3a', '#c8b070', '#4a7a5a'][Math.floor(rand() * 4)], { rough: 0.2, metal: 0.1 })); v.position.set(x, y, 0); v.castShadow = true; sg.add(v); dx = 0.55; }
    else if (k < 0.34) { const books = Math.floor(3 + rand() * 4); for (let b = 0; b < books; b++) B(sg, 0.12, 0.5 + rand() * 0.2, 0.6, std(['#6a2a2a', '#2a4a6a', '#5a5a2a', '#3a2a4a', '#7a5a3a'][b % 5], { rough: 0.8 }), x + b * 0.13, y + 0.3, 0); dx = books * 0.13 + 0.2; }
    else if (k < 0.48) { const cg = clock(x + 0.3, y + 0.4, 0.1, 0.32, 0); cg.removeFromParent(); sg.add(cg); dx = 0.75; }
    else if (k < 0.62) { // porcelain doll
      const d = new THREE.Group(); d.position.set(x + 0.15, y, 0); sg.add(d); const dr = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.4, 12), std(['#e8c8d8', '#c8d8e8', '#f0e6d0'][Math.floor(rand() * 3)], { rough: 0.5 })); dr.position.y = 0.2; d.add(dr); const hd = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), std('#f4ece4', { rough: 0.15 })); hd.position.y = 0.5; d.add(hd); const hr = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10, 0, PI * 2, 0, PI * 0.55), std('#4a2a1a')); hr.position.y = 0.52; d.add(hr);
      for (const ex of [-0.04, 0.04]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 6), std('#111')); e.position.set(ex, 0.51, 0.11); d.add(e); } dx = 0.45; }
    else if (k < 0.76) { B(sg, 0.6, 0.4 + rand() * 0.3, 0.6, std('#8a6a48', { rough: 0.9 }), x + 0.3, y + 0.3, 0); dx = 0.7; }
    else if (k < 0.88) { const lp = new THREE.Group(); lp.position.set(x + 0.25, y, 0); sg.add(lp); C(lp, 0.12, 0.15, 0.08, std('#6a5a3a', { metal: 0.6, rough: 0.4 }), 0, 0.04, 0); C(lp, 0.025, 0.025, 0.55, std('#6a5a3a', { metal: 0.6 }), 0, 0.33, 0, 6); const sh = C(lp, 0.12, 0.25, 0.3, std(['#d8b878', '#b85a4a', '#5a8a6a'][Math.floor(rand() * 3)], { rough: 0.8, side: THREE.DoubleSide }), 0, 0.7, 0); dx = 0.6; }
    else { const r = new THREE.Group(); r.position.set(x + 0.35, y, 0); sg.add(r); B(r, 0.7, 0.45, 0.35, std('#6a4428', { rough: 0.4 }), 0, 0.23, 0); P(r, 0.5, 0.25, std('#d8c8a0', { rough: 0.8 }), -0.05, 0.25, 0.18); dx = 0.8; }
    x += dx; } } };
  const s1 = shelfUnit(-5.5, -D / 2 + 0.55, 0, 6); junk(s1, 6, 41); const s2 = shelfUnit(5.5, -D / 2 + 0.55, 0, 6); junk(s2, 6, 42);
  const s3 = shelfUnit(-W / 2 + 0.55, -1.5, PI / 2, 6); junk(s3, 6, 43); const s4 = shelfUnit(W / 2 - 0.55, -1.0, -PI / 2, 7); junk(s4, 7, 44);
  // wall clocks above the counter (ticking) + a grandfather clock
  for (const [x, y, r] of [[-2.6, 6.2, 0.45], [-1.2, 6.6, 0.3], [1.6, 6.3, 0.5], [3.0, 6.0, 0.32], [-0.2, 6.9, 0.25]]) clock(x, y, -D / 2 + 0.12, r, 0);
  const gf = new THREE.Group(); gf.position.set(-8.0, 0, 3.5); gf.rotation.y = PI / 2; g.add(gf); B(gf, 1.2, 5.6, 0.8, std('#3a2214', { rough: 0.45 }), 0, 2.8, 0); const gfc = clock(0, 0, 0, 0.42, 0); gfc.removeFromParent(); gfc.position.set(0, 4.6, 0.45); gf.add(gfc);
  const pend = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.04, 16), std('#c8a040', { metal: 0.9, rough: 0.25 })); pend.rotation.x = PI / 2; pend.position.set(0, 2.2, 0.42); gf.add(pend); S.anims.push((t) => { pend.position.x = Math.sin(t * PI) * 0.25; });
  // mannequin by the window, coat rack, stacked boxes, an armchair, a rug
  const mq = new THREE.Group(); mq.position.set(-5.4, 0, 4.6); mq.rotation.y = 0.6; g.add(mq); const mqm = std('#e8e0d4', { rough: 0.35 });
  C(mq, 0.05, 0.3, 0.06, std('#2a2a2a'), 0, 0.03, 0); C(mq, 0.04, 0.04, 1.6, std('#2a2a2a', { metal: 0.6 }), 0, 0.8, 0, 6); const tor = new THREE.Mesh(new THREE.CapsuleGeometry(0.45, 1.3, 6, 12), mqm); tor.position.y = 2.4; tor.scale.z = 0.6; mq.add(tor); const hd = new THREE.Mesh(new THREE.SphereGeometry(0.34, 14, 12), mqm); hd.position.y = 3.6; mq.add(hd);
  const hat = C(mq, 0.36, 0.36, 0.3, std('#2a2a3a'), 0, 3.95, 0); C(mq, 0.6, 0.6, 0.04, std('#2a2a3a'), 0, 3.82, 0);
  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.1, 8, 20), std('#8a2a3a', { rough: 0.9 })); scarf.rotation.x = PI / 2; scarf.position.y = 3.15; mq.add(scarf);
  for (let i = 0; i < 6; i++) B(g, 1.1 + rand() * 0.4, 0.8 + rand() * 0.3, 1.0, std(['#8a6a48', '#7a5a3a', '#9a7a58'][i % 3], { rough: 0.9 }), 6.6 + (i % 2) * 0.3, 0.45 + Math.floor(i / 2) * 0.85, 4.8 + (i % 3) * 0.1);
  const chair = new THREE.Group(); chair.position.set(6.4, 0, 1.6); chair.rotation.y = -2.2; g.add(chair); const cm = std('#6a2a2a', { rough: 0.85 }); B(chair, 1.8, 0.9, 1.6, cm, 0, 0.9, 0); B(chair, 1.8, 1.8, 0.4, cm, 0, 2.0, -0.6); B(chair, 0.35, 1.2, 1.6, cm, -0.9, 1.3, 0); B(chair, 0.35, 1.2, 1.6, cm, 0.9, 1.3, 0);
  const rug = P(g, 6, 4, std('#ffffff', { map: tex(256, 180, (ctx, w, h) => { ctx.fillStyle = '#5a1e22'; ctx.fillRect(0, 0, w, h); ctx.strokeStyle = '#c8a050'; ctx.lineWidth = 6; ctx.strokeRect(12, 12, w - 24, h - 24); ctx.strokeStyle = '#2a3a5a'; ctx.lineWidth = 4; ctx.strokeRect(28, 28, w - 56, h - 56); ctx.fillStyle = '#c8a050'; ctx.beginPath(); ctx.ellipse(w / 2, h / 2, 40, 26, 0, 0, 7); ctx.fill(); }), rough: 1 }), 0, 0.01, 3.2, 0, -PI / 2);
  // hanging junk from the ceiling (lamps, a birdcage)
  for (const [x, z] of [[-3.5, 2], [3.8, 3], [-6, -3.5]]) { C(g, 0.01, 0.01, 1.5, std('#111'), x, H - 0.75, z, 4); const sh = C(g, 0.2, 0.55, 0.5, std(['#8a6a3a', '#3a5a4a', '#6a3a4a'][Math.floor(rand() * 3)], { rough: 0.6, side: THREE.DoubleSide }), x, H - 1.6, z); }
  for (const [x, y, z, c, i] of [[-6.8, 3.4, -6.4, '#ffb46a', 3.5], [5.2, 4.9, -6.4, '#ffcf8a', 3], [-8.4, 2.0, -2.6, '#ff9a5a', 2.5], [8.3, 3.3, 1.0, '#ffc07a', 3]]) {
    const L = new THREE.PointLight(c, i, 6, 2); L.position.set(x, y, z); g.add(L); const s = glowSprite('rgba(255,190,120,1)', 0.9); s.position.set(x, y, z); g.add(s); const b = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), glow('#ffe0b0')); b.position.set(x, y, z); g.add(b);
  }
  { const bk = new THREE.Group(); bk.position.set(-3.4, 2.22, -2.3); g.add(bk); C(bk, 0.16, 0.2, 0.06, std('#6a5a30', { metal: 0.7, rough: 0.3 }), 0, 0.03, 0); C(bk, 0.02, 0.02, 0.5, std('#6a5a30', { metal: 0.7 }), 0, 0.28, 0, 6);
    const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.6, 16, 1, false, 0, PI), std('#1e7a4a', { rough: 0.2, metal: 0.3, side: THREE.DoubleSide })); sh.rotation.z = PI / 2; sh.position.set(0, 0.55, 0); bk.add(sh);
    const bl = new THREE.PointLight('#9affc0', 2.5, 4, 2); bl.position.set(0, 0.45, 0.1); bk.add(bl); }
  { const ot = tex(256, 96, (ctx, w, h) => { ctx.fillStyle = '#0a0606'; ctx.fillRect(0, 0, w, h); ctx.font = font(72); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.shadowColor = '#ff2a3a'; ctx.shadowBlur = 24; ctx.fillStyle = '#ff5a5a'; ctx.fillText('OPEN', w / 2, h / 2 + 4); });
    P(g, 1.8, 0.68, new THREE.MeshBasicMaterial({ map: ot, toneMapped: false }), -3.0, 5.2, D / 2 - 0.2, PI); const rl = new THREE.PointLight('#ff3a4a', 4, 7, 2); rl.position.set(-3.0, 5.2, D / 2 - 0.8); g.add(rl);
    S.anims.push((t) => { rl.intensity = 3.5 + (Math.sin(t * 31) > 0.96 ? -2 : 0); }); }
  { B(g, 2.6, 5.4, 0.2, std('#1a120c'), 2.2, 2.7, -D / 2 + 0.15, { cast: false }); P(g, 2.2, 5.0, glow('#7a4a22'), 2.2, 2.5, -D / 2 + 0.27); const dl = new THREE.PointLight('#ffa860', 4, 6, 2); dl.position.set(2.2, 3.0, -D / 2 + 1); g.add(dl); }
  // his tall wooden stool behind the counter (seat 1.6, footrest ring) + a mug of tea and a little radio beside him
  { const st = new THREE.Group(); st.position.set(CT.x, 0, CT.z - 1.65); g.add(st); const wd = std('#6a4428', { rough: 0.55 });
    C(st, 0.42, 0.4, 0.1, wd, 0, 1.55, 0, 20); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4, l = C(st, 0.04, 0.05, 1.55, wd, Math.cos(a) * 0.3, 0.77, Math.sin(a) * 0.3, 6); l.rotation.set(Math.sin(a) * 0.08, 0, -Math.cos(a) * 0.08); }
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.025, 6, 20), wd); ring.rotation.x = PI / 2; ring.position.y = 0.55; st.add(ring); S.stoolSeat = V(ox + CT.x, 1.6, CT.z - 1.65); }
  { const mug = new THREE.Group(); mug.position.set(CT.x - 1.3, 2.22, CT.z - 0.35); g.add(mug); C(mug, 0.11, 0.1, 0.22, std('#c8583a', { rough: 0.4 }), 0, 0.11, 0); const hd = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.018, 6, 12), std('#c8583a')); hd.position.set(0.13, 0.12, 0); mug.add(hd);
    const steam = []; for (let i = 0; i < 3; i++) { const s = glowSprite('rgba(255,240,220,0.5)', 0.18); mug.add(s); steam.push(s); } S.anims.push((t) => steam.forEach((s, i) => { const k = (t * 0.4 + i / 3) % 1; s.position.set(Math.sin(t + i) * 0.04, 0.25 + k * 0.5, 0); s.material.opacity = 0.35 * (1 - k); s.scale.setScalar(0.12 + k * 0.25); })); }
  S.door = V(ox + 4.6, 0, D / 2 - 1.2); S.oldMan = V(ox + CT.x, 0, CT.z - 1.65); S.customer = V(ox + CT.x + 0.1, 0, CT.z + 1.65);
  cleanEnv(g); return S;
}

// ===================================================================================== BRAD'S BOAT (sunset cutaway)
export function buildBoat(ox) {
  const S = mkSet('boat', ox), g = S.root; resetSeed(51);
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(400, 400, 80, 80), std('#2a5a8a', { rough: 0.12, metal: 0.35 })); sea.rotation.x = -PI / 2; sea.receiveShadow = true; g.add(sea);
  const sp = sea.geometry.attributes.position, base = sp.array.slice();
  S.anims.push((t) => { for (let i = 0; i < sp.count; i++) { const x = base[i * 3], y = base[i * 3 + 1]; sp.array[i * 3 + 2] = Math.sin(x * 0.12 + t * 1.4) * 0.25 + Math.sin(y * 0.18 - t * 1.1) * 0.2; } sp.needsUpdate = true; sea.geometry.computeVertexNormals(); });
  // sun glitter path toward the horizon
  const gt = tex(128, 512, (ctx, w, h) => { for (let i = 0; i < 400; i++) { const y = Math.random() * h, s = 1 - y / h; ctx.fillStyle = `rgba(255,${200 + Math.random() * 40},${120 + Math.random() * 60},${0.2 + Math.random() * 0.6 * (1 - s * 0.5)})`; ctx.fillRect(w / 2 + (Math.random() - 0.5) * w * (0.2 + 0.8 * (y / h)), y, 6 + Math.random() * 10, 2); } });
  const glit = P(g, 30, 160, new THREE.MeshBasicMaterial({ map: gt, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), 0, 0.4, -90, 0, -PI / 2);
  // the speedboat: white hull (extruded), red stripe, windshield, chrome rail
  const boat = new THREE.Group(); g.add(boat); S.boat = boat;
  const hs = new THREE.Shape(); hs.moveTo(-2.4, -6); hs.lineTo(2.4, -6); hs.lineTo(2.6, 1.5); hs.quadraticCurveTo(2.2, 5.5, 0, 8); hs.quadraticCurveTo(-2.2, 5.5, -2.6, 1.5); hs.closePath();
  const hull = new THREE.Mesh(new THREE.ExtrudeGeometry(hs, { depth: 2.0, bevelEnabled: true, bevelSize: 0.25, bevelThickness: 0.25, bevelSegments: 3 }), std('#f6f6f4', { rough: 0.2, metal: 0.1 }));
  hull.rotation.x = -PI / 2; hull.position.y = -0.8; hull.castShadow = true; boat.add(hull);
  const stripe = new THREE.Mesh(new THREE.ExtrudeGeometry(hs, { depth: 0.3, bevelEnabled: false }), std('#c8202a', { rough: 0.3 })); stripe.rotation.x = -PI / 2; stripe.position.y = 0.55; stripe.scale.set(1.02, 1.02, 1); boat.add(stripe);
  const deck = new THREE.Mesh(new THREE.ShapeGeometry(hs), std('#d8b88a', { rough: 0.5 })); deck.rotation.x = -PI / 2; deck.position.y = 1.47; deck.scale.set(0.92, 0.92, 1); boat.add(deck);
  const ws = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.2, 0.1), std('#a8d0f0', { rough: 0.05, metal: 0.5, transparent: true, opacity: 0.55 })); ws.position.set(0, 2.1, 0.6); ws.rotation.x = -0.5; boat.add(ws);
  for (const sx of [-1, 1]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 6, 8), std('#e8e8ee', { metal: 1, rough: 0.15 })); r.rotation.x = PI / 2; r.position.set(sx * 2.0, 2.1, 4.0); boat.add(r); }
  B(boat, 3.6, 0.9, 2.4, std('#f0ece4', { rough: 0.6 }), 0, 1.9, -3.2); B(boat, 3.6, 1.2, 0.5, std('#f0ece4'), 0, 2.4, -4.4);
  // wake + spray
  const wakeT = tex(128, 256, (ctx, w, h) => { for (let i = 0; i < 300; i++) { ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.6})`; ctx.beginPath(); ctx.arc(w / 2 + (Math.random() - 0.5) * w * (i / 300), Math.random() * h, 2 + Math.random() * 4, 0, 7); ctx.fill(); } });
  const wake = P(g, 8, 26, new THREE.MeshBasicMaterial({ map: wakeT, transparent: true, depthWrite: false }), 0, 0.3, 18, 0, -PI / 2);
  S.anims.push((t) => { boat.position.y = Math.sin(t * 2.2) * 0.12; boat.rotation.z = Math.sin(t * 1.7) * 0.03; boat.rotation.x = -0.04 + Math.sin(t * 2.2) * 0.02; wakeT.offset.y = -t * 0.8; });
  S.bow = V(ox, 1.47, 5.0);
  cleanEnv(g); return S;
}

// ===================================================================================== the WISH BOX (prop): cardboard box, front label
// drawn on a canvas (cartoon willow stick, rainbow "ONE WISH WILLOW!", tagline, the tiny print strip at the bottom), stick inside.
export function wishBox() {
  const g = new THREE.Group();
  const lab = canvasTex(1024, 768, (ctx, w, h) => {
    const gr = ctx.createRadialGradient(w / 2, h * 0.42, 20, w / 2, h * 0.42, w * 0.6); gr.addColorStop(0, '#fff6a0'); gr.addColorStop(1, '#ffb83a'); ctx.fillStyle = gr; ctx.fillRect(0, 0, w, h);
    ctx.save(); ctx.translate(w / 2, h * 0.42); for (let i = 0; i < 24; i++) { ctx.rotate(PI / 12); ctx.fillStyle = i % 2 ? 'rgba(255,255,255,0.22)' : 'rgba(255,140,60,0.12)'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-60, -700); ctx.lineTo(60, -700); ctx.fill(); } ctx.restore();
    const cols = ['#e8304a', '#f28a2e', '#3fa84a', '#2f7fd6', '#9a4ad0'], words = 'ONE WISH WILLOW!'; ctx.font = font(104, 800); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    let x = w / 2 - ctx.measureText(words).width / 2;
    for (let i = 0; i < words.length; i++) { const ch = words[i], cw = ctx.measureText(ch).width; ctx.save(); ctx.translate(x + cw / 2, h * 0.2 + Math.sin(i * 0.9) * 8); ctx.rotate(Math.sin(i * 1.7) * 0.06); ctx.lineWidth = 16; ctx.strokeStyle = '#2a1a4a'; ctx.strokeText(ch, 0, 0); ctx.fillStyle = cols[i % 5]; ctx.fillText(ch, 0, 0); ctx.restore(); x += cw; }
    // the cartoon stick with a face
    ctx.save(); ctx.translate(w / 2, h * 0.47); ctx.rotate(-0.35); ctx.fillStyle = '#a8743a'; ctx.strokeStyle = '#4a2a10'; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(-150, -26, 300, 52, 26); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#5ab04a'; ctx.beginPath(); ctx.ellipse(150, -30, 36, 18, -0.6, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#2a1a10'; ctx.beginPath(); ctx.arc(-30, -4, 7, 0, 7); ctx.arc(10, -4, 7, 0, 7); ctx.fill(); ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(-10, 4, 14, 0.2, PI - 0.2); ctx.stroke(); ctx.restore();
    for (const [sx, sy, s] of [[200, 330, 40], [820, 300, 34], [760, 420, 24], [260, 440, 22]]) { ctx.fillStyle = '#ffffff'; ctx.save(); ctx.translate(sx, sy); ctx.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? s * 0.3 : s, a = i * PI / 4; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.fill(); ctx.restore(); }
    ctx.font = font(58, 700); ctx.fillStyle = '#2a1a4a'; ctx.fillText('Snap it. Wish it. Get it!', w / 2, h * 0.7);
    ctx.fillStyle = '#f4ead0'; ctx.fillRect(0, h * 0.86, w, h * 0.14); ctx.fillStyle = '#5a4a3a'; ctx.font = '600 21px Arial, sans-serif'; ctx.fillText('One wish per customer. No refunds. No takebacks. No exceptions.', w / 2, h * 0.93);
  });
  lab.colorSpace = THREE.SRGBColorSpace; lab.anisotropy = 8;
  const cb = std('#c89a62', { rough: 0.9 }), BW = 0.72, BH = 0.54, BD = 0.4;
  const mats = [cb, cb, cb, cb, std('#ffffff', { map: lab, rough: 0.7 }), cb];
  const box = new THREE.Mesh(new THREE.BoxGeometry(BW, BH, BD), mats); box.position.y = BH / 2; box.castShadow = true; box.receiveShadow = true; g.add(box);
  // open flaps + the stick poking out
  for (const s of [-1, 1]) { const f = new THREE.Mesh(new THREE.BoxGeometry(BW, 0.01, BD * 0.5), cb); f.position.set(0, BH + 0.08, s * (BD / 2 + 0.06)); f.rotation.x = s * 0.9; g.add(f); }
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.75, 8), std('#a8743a', { rough: 0.8 })); stick.position.set(0.1, BH + 0.1, 0); stick.rotation.z = -0.35; stick.castShadow = true; g.add(stick);
  const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), std('#5ab04a')); leaf.scale.set(1.6, 0.6, 1); leaf.position.set(0.22, BH + 0.43, 0); g.add(leaf);
  g.label = V(0, BH / 2, BD / 2); g.size = { w: BW, h: BH, d: BD };
  cleanEnv(g); return g;
}
export { std, glow, B, C, P, tex, mkSet, bricksTex, bumpBricks, planksTex, font };
