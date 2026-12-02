// HQ campus dining hall (2026-11-29) for s83 Part 1's opening: a properly LIT 3D room (the old cafeteria was flat unlit
// textures). Same table layout as buildWBCafeteria (tables at x -9/0/9, z -4/3/9; benches +/-1.65, seat 0.95, top 1.75; the
// main aisle at z = 6, cross aisles at x = +/-4.5) so scene blocking carries over.
//   left wall (x = -15): the entrance - tall double doors (open) onto a bright corridor, on the aisle line
//   right wall (x = +15): floor-to-ceiling windows, a sunny campus outside, sun shafts across the floor
//   back wall (z = -12): the serving line - steel counters, sneeze-guard glass, food pans, lit menu boards, a dining sign
//   ceiling: wood slats + rows of warm pendant lamps; columns; plants; polished floor
import * as THREE from 'three';
import { canvasTex, resetSeed, rand } from '../toon.js';
import { lowPolyTree } from './outdoor.js';

const PI = Math.PI;
const tex = (w, h, draw, rep) => { const t = canvasTex(w, h, draw); t.colorSpace = THREE.SRGBColorSpace; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } t.anisotropy = 8; return t; };
const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: o.r ?? 0.7, metalness: o.m ?? 0, map: o.map || null, emissive: o.e || '#000000', emissiveIntensity: o.ei ?? 1, transparent: !!o.t, opacity: o.o ?? 1 });
function box(g, w, h, d, mat, x, y, z, cast = true) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; g.add(m); return m; }

export function buildCafeHQ(ox) {
  const root = new THREE.Group(); root.position.x = ox; root.visible = false; resetSeed(61);
  const S = { root, marks: {}, crowd: { people: [], update() {} }, anims: [], update(t) { for (const a of this.anims) a(t); } };
  const W = 30, D = 24, H = 9;
  // ---- floor: polished terrazzo-like tiles (low roughness -> soft light reflections)
  const floorT = tex(512, 512, (c, w, h) => { c.fillStyle = '#d8d0c2'; c.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { c.fillStyle = ['rgba(120,110,100,0.25)', 'rgba(255,255,255,0.35)', 'rgba(170,150,130,0.25)'][i % 3]; c.fillRect(rand() * w, rand() * h, 2 + rand() * 3, 2 + rand() * 3); }
    c.strokeStyle = 'rgba(110,100,90,0.35)'; c.lineWidth = 3; for (let k = 0; k <= 2; k++) { c.beginPath(); c.moveTo(k * w / 2, 0); c.lineTo(k * w / 2, h); c.stroke(); c.beginPath(); c.moveTo(0, k * h / 2); c.lineTo(w, k * h / 2); c.stroke(); } }, [W / 4, D / 4]);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), M('#ffffff', { map: floorT, r: 0.32, m: 0.05 })); floor.rotation.x = -PI / 2; floor.receiveShadow = true; root.add(floor);
  // ---- walls (lit plaster with a wood wainscot + a navy stripe)
  const plaster = M('#efe6d6', { r: 0.9 }), wains = M('#a8784e', { r: 0.6 }), stripe = M('#2a3a6a', { r: 0.6 }), trim = M('#f6f1e6', { r: 0.6 });
  const wallZ = (z, ry) => { const g = new THREE.Group(); g.position.z = z; g.rotation.y = ry; root.add(g); box(g, W, H, 0.3, plaster, 0, H / 2, 0, false); box(g, W, 1.6, 0.36, wains, 0, 0.8, 0.04, false); box(g, W, 0.16, 0.4, stripe, 0, 1.68, 0.05, false); return g; };
  const back = wallZ(-D / 2, 0), front = wallZ(D / 2, PI);
  // left wall with the entrance on the aisle line (z 4.4..7.6, 5 m tall), doors swung open, a bright corridor beyond
  const LX = -W / 2, DZ0 = 4.4, DZ1 = 7.6, DH = 5.0;
  const wallX = (x, z0, z1, y0, y1) => box(root, 0.3, y1 - y0, z1 - z0, plaster, x, (y0 + y1) / 2, (z0 + z1) / 2, false);
  wallX(LX, -D / 2, DZ0, 0, H); wallX(LX, DZ1, D / 2, 0, H); wallX(LX, DZ0, DZ1, DH, H);
  box(root, 0.36, 1.6, DZ0 + D / 2, wains, LX + 0.04, 0.8, (-D / 2 + DZ0) / 2, false); box(root, 0.36, 1.6, D / 2 - DZ1, wains, LX + 0.04, 0.8, (DZ1 + D / 2) / 2, false);
  for (const z of [DZ0, DZ1]) box(root, 0.5, DH, 0.3, trim, LX + 0.1, DH / 2, z);
  box(root, 0.5, 0.35, DZ1 - DZ0 + 0.6, trim, LX + 0.1, DH + 0.17, (DZ0 + DZ1) / 2);
  const doorM = M('#7a4e30', { r: 0.45 }), glassM = M('#cfe6ff', { r: 0.05, m: 0.3, t: true, o: 0.35 });
  for (const s of [-1, 1]) { const piv = new THREE.Group(); piv.position.set(LX - 0.1, 0, s < 0 ? DZ0 : DZ1); piv.rotation.y = s < 0 ? -1.25 : 1.25; root.add(piv);
    box(piv, 0.12, DH - 0.4, 1.55, doorM, -0.06, (DH - 0.4) / 2, -s * 0.78); const gl = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 2.6), glassM); gl.position.set(0.01, 2.6, -s * 0.78); gl.rotation.y = -PI / 2; piv.add(gl); }
  const corr = new THREE.Group(); corr.position.set(LX - 4, 0, (DZ0 + DZ1) / 2); root.add(corr);
  box(corr, 8, 0.1, 6, M('#e8dcc8', { r: 0.4 }), 0, 0.05, 0, false); const corrBack = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), new THREE.MeshBasicMaterial({ color: '#fff4de' })); corrBack.position.set(-3.9, 3, 0); corrBack.rotation.y = PI / 2; corr.add(corrBack);
  for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(8, 6), M('#f2e8d4', { r: 0.9 })); w.position.set(0, 3, s * 3); w.rotation.y = s < 0 ? 0 : PI; corr.add(w); }
  const doorLight = new THREE.PointLight('#fff0d0', 7, 10, 1.8); doorLight.position.set(LX - 2.5, 3.6, (DZ0 + DZ1) / 2); root.add(doorLight);   // backlight: she steps out of the light
  S.door = new THREE.Vector3(ox + LX, 0, (DZ0 + DZ1) / 2);
  // right wall: big windows (4 bays), mullions, sills, a sunny campus beyond, sun shafts
  const RX = W / 2, bays = [[-9.6, -3.6], [-2.4, 3.6], [4.8, 10.8]];
  const piers = [-D / 2, ...bays.flat(), D / 2]; for (let i = 0; i < piers.length; i += 2) box(root, 0.3, H, piers[i + 1] - piers[i], plaster, RX, H / 2, (piers[i] + piers[i + 1]) / 2, false);
  for (const [z0, z1] of bays) { box(root, 0.3, 1.2, z1 - z0, plaster, RX, 0.6, (z0 + z1) / 2, false); box(root, 0.3, 1.0, z1 - z0, plaster, RX, H - 0.5, (z0 + z1) / 2, false);
    box(root, 0.6, 0.12, z1 - z0 + 0.2, trim, RX - 0.15, 1.24, (z0 + z1) / 2); for (let k = 0; k <= 3; k++) box(root, 0.12, H - 2.2, 0.12, trim, RX - 0.05, 1.2 + (H - 2.2) / 2, z0 + (z1 - z0) * k / 3);
    box(root, 0.12, 0.12, z1 - z0, trim, RX - 0.05, 5.4, (z0 + z1) / 2); }
  const outT = tex(1024, 512, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#7ab4ec'); g.addColorStop(0.55, '#d6ecfb'); g.addColorStop(0.6, '#a8c898'); g.addColorStop(1, '#6a9a5a'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = '#b8533a'; c.fillRect(w * 0.08, h * 0.28, w * 0.36, h * 0.32); c.fillStyle = '#efe6d6'; for (let x = 0; x < 9; x++) for (let y = 0; y < 3; y++) c.fillRect(w * 0.1 + x * w * 0.037, h * 0.32 + y * h * 0.085, w * 0.022, h * 0.05);
    c.fillStyle = '#a84a34'; c.fillRect(w * 0.62, h * 0.22, w * 0.3, h * 0.38); c.fillStyle = '#efe6d6'; for (let x = 0; x < 7; x++) for (let y = 0; y < 4; y++) c.fillRect(w * 0.64 + x * w * 0.04, h * 0.25 + y * h * 0.08, w * 0.022, h * 0.045);
    c.fillStyle = 'rgba(255,255,255,0.85)'; for (let i = 0; i < 6; i++) { const x = rand() * w, y = h * (0.05 + rand() * 0.15); for (let k = 0; k < 4; k++) { c.beginPath(); c.ellipse(x + k * 28, y - (k % 2) * 9, 40, 16, 0, 0, 7); c.fill(); } } });
  const outside = new THREE.Mesh(new THREE.PlaneGeometry(70, 26), new THREE.MeshBasicMaterial({ map: outT, fog: false })); outside.position.set(RX + 16, 8, 0); outside.rotation.y = -PI / 2; root.add(outside);
  for (const [z, h] of [[-8, 7], [-1, 8], [6, 6.5], [12, 7.5]]) { const t = lowPolyTree({ h, r: h * 0.32, seed: Math.round(z * 3 + 50) }); t.position.set(RX + 6 + (z % 3), 0, z); root.add(t); }
  const lawn = new THREE.Mesh(new THREE.PlaneGeometry(30, 40), M('#7ab06a', { r: 0.95 })); lawn.rotation.x = -PI / 2; lawn.position.set(RX + 15, -0.02, 0); root.add(lawn);
  const sun = new THREE.DirectionalLight('#fff0d6', 1.1); sun.position.set(RX + 22, 20, 8); sun.target.position.set(0, 0, 0); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 16, bottom: -16, near: 1, far: 70 }); sun.shadow.bias = -0.0004; root.add(sun, sun.target); S.sun = sun;
  const shaftM = new THREE.MeshBasicMaterial({ color: '#fff1cc', transparent: true, opacity: 0.045, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  for (const [z0, z1] of bays) { const sh = new THREE.Mesh(new THREE.PlaneGeometry(z1 - z0, 16), shaftM); sh.position.set(RX - 6, 4.4, (z0 + z1) / 2 - 1.6); sh.rotation.set(-0.2, PI / 2, 0.62); root.add(sh); }
  // back wall: the serving line
  const steel = M('#c8ccd2', { r: 0.28, m: 0.85 }), counterTop = M('#e4e6ea', { r: 0.2, m: 0.6 });
  box(root, 18, 1.9, 1.4, steel, 0, 0.95, -D / 2 + 1.2); box(root, 18.2, 0.08, 1.6, counterTop, 0, 1.94, -D / 2 + 1.2);
  const sneeze = new THREE.Mesh(new THREE.BoxGeometry(18, 0.9, 0.04), M('#e6f4ff', { r: 0.05, t: true, o: 0.28 })); sneeze.position.set(0, 2.55, -D / 2 + 0.75); sneeze.rotation.x = -0.25; root.add(sneeze);
  const foods = ['#f2c94c', '#c8642a', '#5aa04a', '#e86a4a', '#f4e4c8', '#8a5a3a', '#d84a3a', '#f0d070'];
  for (let i = 0; i < 12; i++) { const x = -8.2 + i * 1.5; box(root, 1.2, 0.14, 0.7, M('#8a8e96', { r: 0.3, m: 0.8 }), x, 2.0, -D / 2 + 1.25, false); box(root, 1.05, 0.1, 0.55, M(foods[i % foods.length], { r: 0.6 }), x, 2.08, -D / 2 + 1.25, false); }
  for (const x of [-6, 0, 6]) { const lamp = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.1, 0.5), M('#ffffff', { e: '#fff4d8', ei: 1.4 })); lamp.position.set(x, 3.2, -D / 2 + 1.1); root.add(lamp); }
  const menuT = tex(2048, 512, (c, w, h) => { c.fillStyle = '#1e2430'; c.fillRect(0, 0, w, h); c.fillStyle = '#f2c94c'; c.font = '800 70px Arial'; c.textAlign = 'center'; c.fillText('WESTBROOK DINING HALL', w / 2, 90);
    c.font = '600 40px Arial'; c.fillStyle = '#ffffff'; [['GRILL', 'Burgers · Fries · Wraps'], ['GREENS', 'Salads · Bowls'], ['PASTA', 'Daily Special'], ['CAFE', 'Coffee · Smoothies']].forEach(([a, b], i) => { const x = w * (0.13 + i * 0.25); c.fillStyle = '#f2c94c'; c.fillText(a, x, 220); c.fillStyle = '#e8e8ee'; c.fillText(b, x, 290); }); });
  const menu = new THREE.Mesh(new THREE.PlaneGeometry(18, 4.5), new THREE.MeshBasicMaterial({ map: menuT })); menu.position.set(0, 5.6, -D / 2 + 0.2); root.add(menu);
  // front wall: vending machines + a banner (seen in reverse shots)
  for (const [x, col] of [[-10, '#c8302a'], [-8.4, '#2a6ad0'], [8.6, '#2a9a5a']]) { box(root, 1.4, 3.4, 1.0, M(col, { r: 0.35, m: 0.2 }), x, 1.7, D / 2 - 0.8); const gl = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 2.3), M('#ffffff', { e: '#e8f2ff', ei: 0.9 })); gl.position.set(x - 0.15, 2.0, D / 2 - 1.31); gl.rotation.y = PI; root.add(gl); }
  const banT = tex(1024, 256, (c, w, h) => { c.fillStyle = '#2a3a6a'; c.fillRect(0, 0, w, h); c.fillStyle = '#f2c94c'; c.font = '800 96px Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('GO WOLVES!', w / 2, h / 2); });
  const ban = new THREE.Mesh(new THREE.PlaneGeometry(9, 2.2), new THREE.MeshBasicMaterial({ map: banT })); ban.position.set(0, 6.2, D / 2 - 0.2); ban.rotation.y = PI; root.add(ban);
  // ceiling: wood slats + beams; rows of warm pendant lamps; a few real lights
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(W, D), M('#e8dcc4', { r: 0.9 })); ceil.rotation.x = PI / 2; ceil.position.y = H; root.add(ceil);
  const wood = M('#b07a4e', { r: 0.6 }); for (let x = -W / 2 + 1.5; x < W / 2; x += 3) box(root, 0.35, 0.5, D, wood, x, H - 0.25, 0, false);
  const shade = M('#1e2a3a', { r: 0.5, m: 0.4 }), bulbM = new THREE.MeshBasicMaterial({ color: '#fff0c8' });
  for (const x of [-9, 0, 9]) for (const z of [-4, 3, 9]) { const cord = box(root, 0.03, 2.6, 0.03, shade, x, H - 1.3, z, false);
    const sh = new THREE.Mesh(new THREE.ConeGeometry(0.75, 0.7, 20, 1, true), shade); sh.position.set(x, H - 2.9, z); root.add(sh);
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 8), bulbM); b.position.set(x, H - 3.2, z); root.add(b); }
  for (const [x, z] of [[-9, 3], [0, -4], [9, 3], [0, 9]]) { const pl = new THREE.PointLight('#ffd8a0', 2.2, 11, 1.6); pl.position.set(x, H - 3.4, z); root.add(pl); }
  // columns + plants
  const colM = M('#f4efe4', { r: 0.6 }); for (const [x, z] of [[-13, -1], [13, -1], [-13, 12 - 0.4], [13, 12 - 0.4]]) { box(root, 0.9, H, 0.9, colM, x, H / 2, z); }
  for (const [x, z] of [[13.6, -10.5], [13.6, 11], [-13.6, 9.5], [13.6, 0.5]]) { const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.35, 0.9, 14), M('#d8d2c6', { r: 0.6 })); pot.position.set(x, 0.45, z); root.add(pot); const t = lowPolyTree({ h: 2.6, r: 0.9, seed: Math.round(x + z * 5) }); t.position.set(x, 0.8, z); t.scale.setScalar(0.8); root.add(t); }
  // tables: warm oak tops on black steel frames, benches to match (same layout as the old room)
  const oak = M('#c08a5a', { r: 0.45 }), frame = M('#2a2c30', { r: 0.4, m: 0.6 }), benchM = M('#9a6a44', { r: 0.5 });
  const T = [[-9, -4], [0, -4], [9, -4], [-9, 3], [0, 3], [9, 3], [-9, 9], [0, 9], [9, 9]]; S.tables = [];
  T.forEach(([tx, tz]) => { box(root, 7, 0.12, 2.2, oak, tx, 1.69, tz); for (const sx of [-3.1, 3.1]) { box(root, 0.12, 1.63, 1.8, frame, tx + sx, 0.82, tz); }
    for (const s of [-1, 1]) { box(root, 7, 0.14, 0.8, benchM, tx, 0.88, tz + s * 1.65); for (const sx of [-3, 3]) box(root, 0.1, 0.82, 0.6, frame, tx + sx, 0.41, tz + s * 1.65); }
    for (let i = 0; i < 4; i++) { if (rand() < 0.35) continue; const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.06, 0.22, 10), M(['#ffffff', '#f4a6c6', '#7fd0e8', '#f2c94c'][i], { r: 0.4 })); cup.position.set(tx - 2.6 + i * 1.7 + rand() * 0.4, 1.86, tz + (rand() < 0.5 ? -0.5 : 0.5)); root.add(cup); }
    S.tables.push(new THREE.Vector3(ox + tx, 1.75, tz)); });
  // backpacks on the floor by some benches
  for (let i = 0; i < 8; i++) { const [tx, tz] = T[Math.floor(rand() * 9)]; if (Math.abs(tz - 6) < 4 && rand() < 0.5) continue; box(root, 0.5, 0.6, 0.3, M(['#2a6ad0', '#c8302a', '#2a2a30', '#5aa04a', '#e8a030'][i % 5], { r: 0.8 }), tx - 3 + rand() * 6, 0.3, tz + (rand() < 0.5 ? -2.3 : 2.3)); }
  return S;
}
