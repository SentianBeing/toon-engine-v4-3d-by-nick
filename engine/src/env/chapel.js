// Reusable environment: big chapel / funeral hall.
// 3D: floor, stage, pews, pillars, coffin, easel, lectern, candle stands (cel shaded + ink)
// 2D: painted walls, stained glass, ceiling, light shafts, flowers, candle flames, dust motes
// Congregation faces -Z (toward the stage). Aisle runs along Z at x = 0.
//
//   const env = buildChapel(studio, { crowd: true, memorial: { name, portraitDraw } })
//   env.seat(side, row, k)  -> world position of a pew seat (sitting hips)
//   env.update(t, dt)       -> flicker, dust, crowd
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { toonMat, toonMesh, canvasTex, inkPath, curve, rand, resetSeed } from '../toon.js';
import { Crowd, Cutout, drawPerson } from './people2d.js';

export const CHAPEL = {
  rows: 18, seats: 8, seatDX: 1.2, rowDZ: 1.75, aisle: 1.6, seatY: 0.95,
  stageZ: -2.2, stageY: 0.55, wallZ: -10, backZ: 38, sideX: 14.5, ceilY: 15,
  coffin: { x: 0, z: -5.2, top: 2.05 }, easel: { x: 3.6, z: -4.8 }, lectern: { x: -5.4, z: -5.8 },
};
const K = CHAPEL;
const INK = '#1b2142';

export function seatPos(side, row, k) {   // side: -1 left (x<0), +1 right; k = 0 aisle seat
  return new THREE.Vector3(side * (K.aisle + 0.6 + k * K.seatDX), K.seatY, row * K.rowDZ);
}

// ------------------------------------------------------------------ painted textures
function stoneWall(w, h, { windows = [], seed = 1, base = '#8a7466', dark = '#5e4b42', light = '#a88f7f' } = {}) {
  return canvasTex(w, h, (ctx) => {
    resetSeed(seed);
    const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#4c3c36'); g.addColorStop(0.5, base); g.addColorStop(1, '#6d5a50');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    // big hand-drawn blocks
    const bh = 64;
    for (let y = 0, r = 0; y < h; y += bh, r++) {
      inkPath(ctx, [[0, y], [w, y]], { width: 3, color: dark, jitter: 2 });
      for (let x = (r % 2) * 70; x < w; x += 140) inkPath(ctx, [[x, y], [x + 2, y + bh]], { width: 3, color: dark, jitter: 1.5 });
    }
    for (let i = 0; i < 160; i++) { ctx.fillStyle = rand() < 0.5 ? light : dark; ctx.globalAlpha = 0.18; ctx.fillRect(rand() * w, rand() * h, 30 + rand() * 60, 8 + rand() * 14); }
    ctx.globalAlpha = 1;
    for (const win of windows) stainedGlass(ctx, win);
  });
}
function stainedGlass(ctx, { x, y, w, h, round = false, palette = ['#e2504a', '#f2b33d', '#3f8fd8', '#5bbf6a', '#9b5bd6'] }) {
  ctx.save();
  // frame + glow
  ctx.shadowColor = 'rgba(255,220,160,0.9)'; ctx.shadowBlur = 40;
  ctx.beginPath();
  if (round) ctx.arc(x + w / 2, y + h / 2, w / 2, 0, Math.PI * 2);
  else { ctx.moveTo(x, y + h); ctx.lineTo(x, y + w / 2); ctx.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0); ctx.lineTo(x + w, y + h); ctx.closePath(); }
  ctx.fillStyle = '#ffe9b8'; ctx.fill(); ctx.shadowBlur = 0;
  ctx.clip();
  // glass shards
  const cells = round ? 14 : 22;
  for (let i = 0; i < cells * 3; i++) {
    const px = x + rand() * w, py = y + rand() * h, r = (round ? w : w) * (0.12 + rand() * 0.16);
    ctx.fillStyle = palette[Math.floor(rand() * palette.length)]; ctx.globalAlpha = 0.85;
    ctx.beginPath(); for (let k = 0; k < 5; k++) { const a = k / 5 * 6.28 + rand(); ctx.lineTo(px + Math.cos(a) * r, py + Math.sin(a) * r); } ctx.fill();
  }
  ctx.globalAlpha = 1;
  // lead lines
  for (let i = 0; i < cells; i++) inkPath(ctx, [[x + rand() * w, y + rand() * h], [x + rand() * w, y + rand() * h]], { width: 4, color: '#2a2230', jitter: 2 });
  if (round) for (let k = 0; k < 12; k++) { const a = k / 12 * 6.28; inkPath(ctx, [[x + w / 2, y + h / 2], [x + w / 2 + Math.cos(a) * w / 2, y + h / 2 + Math.sin(a) * w / 2]], { width: 5, color: '#2a2230' }); }
  // soft white bloom in the middle
  const rg = ctx.createRadialGradient(x + w / 2, y + h * 0.45, 0, x + w / 2, y + h * 0.45, w * 0.7);
  rg.addColorStop(0, 'rgba(255,250,230,0.55)'); rg.addColorStop(1, 'rgba(255,250,230,0)'); ctx.fillStyle = rg; ctx.fillRect(x, y, w, h);
  ctx.restore();
  ctx.save(); ctx.beginPath();
  if (round) ctx.arc(x + w / 2, y + h / 2, w / 2, 0, Math.PI * 2);
  else { ctx.moveTo(x, y + h); ctx.lineTo(x, y + w / 2); ctx.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0); ctx.lineTo(x + w, y + h); ctx.closePath(); }
  ctx.lineWidth = 12; ctx.strokeStyle = '#3a2c28'; ctx.stroke(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore();
}

// flowers: lilies + roses painted on a transparent card
export function flowerCard(w = 512, h = 384, seed = 3, { pink = '#f39ab4', white = '#fbf8f2', leaf = '#4f8f46' } = {}) {
  return canvasTex(w, h, (ctx) => {
    resetSeed(seed);
    for (let i = 0; i < 26; i++) {   // leaves
      const x = w * (0.1 + rand() * 0.8), y = h * (0.35 + rand() * 0.55), a = rand() * 6.28, L = 40 + rand() * 40;
      inkPath(ctx, [[x, y], [x + Math.cos(a) * L * 0.5 + 10, y + Math.sin(a) * L * 0.5], [x + Math.cos(a) * L, y + Math.sin(a) * L], [x + Math.cos(a) * L * 0.5 - 10, y + Math.sin(a) * L * 0.5]], { width: 3, color: INK, close: true, fill: rand() < 0.5 ? leaf : '#3b7136' });
    }
    for (let i = 0; i < 16; i++) {   // blooms
      const x = w * (0.12 + rand() * 0.76), y = h * (0.15 + rand() * 0.6), r = 22 + rand() * 18, lily = rand() < 0.5;
      if (lily) for (let k = 0; k < 6; k++) { const a = k / 6 * 6.28 + rand() * 0.3; inkPath(ctx, [[x, y], [x + Math.cos(a - 0.25) * r * 0.7, y + Math.sin(a - 0.25) * r * 0.7], [x + Math.cos(a) * r * 1.3, y + Math.sin(a) * r * 1.3], [x + Math.cos(a + 0.25) * r * 0.7, y + Math.sin(a + 0.25) * r * 0.7]], { width: 3, color: INK, close: true, fill: white }); }
      else { inkPath(ctx, curve(t => [x + Math.cos(t * 6.28) * r, y + Math.sin(t * 6.28) * r], 18), { width: 3, color: INK, close: true, fill: pink });
        inkPath(ctx, curve(t => [x + Math.cos(t * 9) * r * 0.55 * (1 - t * 0.6), y + Math.sin(t * 9) * r * 0.55 * (1 - t * 0.6)], 24), { width: 2.5, color: '#b8466a' }); }
      if (lily) { ctx.fillStyle = '#e8b33a'; ctx.beginPath(); ctx.arc(x, y, 5, 0, 7); ctx.fill(); }
    }
  });
}

// default memorial portrait: the unfortunate "buffering" photo (half-closed eyes, mid-blink)
export function zoePortrait(ctx, w, h) {
  const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#c9d8ea'); g.addColorStop(1, '#8fa6c4'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  const cx = w / 2, cy = h * 0.45, R = w * 0.3;
  const hair = '#f2621f', dark = '#c42a1c';
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.fillStyle = dark; ctx.fillRect(cx - R * 1.25, cy - R * 0.2, R * 2.5, h);                         // hair behind
  inkPath(ctx, [[cx - R * 1.25, cy - R * 0.2], [cx - R * 1.25, h], [cx + R * 1.25, h], [cx + R * 1.25, cy - R * 0.2]], { width: 6, color: INK, fill: hair });
  inkPath(ctx, [[cx - R * 0.9, h], [cx - R * 0.6, cy + R * 1.1], [cx + R * 0.6, cy + R * 1.1], [cx + R * 0.9, h]], { width: 6, color: INK, fill: '#f6f4ef', close: true }); // uniform
  inkPath(ctx, [[cx - R * 0.35, cy + R * 1.15], [cx, cy + R * 1.5], [cx + R * 0.35, cy + R * 1.15]], { width: 12, color: '#e63b2b' });
  ctx.fillStyle = '#f2f2ef'; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = hair; ctx.beginPath(); ctx.arc(cx, cy, R * 1.08, Math.PI * 1.02, Math.PI * 1.98); ctx.closePath(); ctx.fill(); ctx.stroke();
  for (let k = 0; k < 7; k++) { const x = cx - R + k * R * 2 / 6; inkPath(ctx, [[x - R * 0.15, cy - R * 0.55], [x, cy - R * 0.2], [x + R * 0.15, cy - R * 0.55]], { width: 5, color: INK, fill: hair, close: true }); }
  ctx.strokeStyle = '#2a3157'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(cx, cy + 6, R * 1.1, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
  // half-closed sleepy eyes (the problem)
  for (const s of [-1, 1]) {
    const ex = cx + s * R * 0.32, ey = cy + R * 0.18;
    ctx.fillStyle = '#3a2d56'; ctx.beginPath(); ctx.ellipse(ex, ey + R * 0.04, R * 0.1, R * 0.06, 0, 0, Math.PI); ctx.fill();
    inkPath(ctx, [[ex - R * 0.16, ey], [ex + R * 0.16, ey + R * 0.01]], { width: 8, color: INK });
    inkPath(ctx, [[ex - R * 0.12, ey - R * 0.1], [ex + R * 0.12, ey - R * 0.12]], { width: 4, color: INK });
  }
  // awkward mid-word mouth
  inkPath(ctx, curve(t => [cx - R * 0.14 + t * R * 0.28, cy + R * 0.55 + Math.sin(t * 3.14) * R * 0.06 - t * R * 0.05], 10), { width: 6, color: INK, fill: '#8b1e2b', close: true });
  ctx.fillStyle = 'rgba(255,140,150,0.35)'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(cx + s * R * 0.55, cy + R * 0.42, R * 0.13, R * 0.07, 0, 0, 7); ctx.fill(); }
}

// ------------------------------------------------------------------ builder
export function buildChapel(studio, opts = {}) {
  const scene = studio.scene;
  studio.setBackground('none');
  scene.background = new THREE.Color('#2a1f1c');
  studio.ambient.color.set('#ffffff'); studio.ambient.intensity = 2.2;
  // fill from the stage side so faces turned toward the altar aren't in shadow
  const fill = new THREE.DirectionalLight('#ffffff', 0.6); fill.position.set(2, 6, -6); scene.add(fill);
  const root = new THREE.Group(); root.name = 'chapel'; scene.add(root);
  const anim = [];   // per-frame callbacks
  const W = K.sideX * 2, Lz = K.backZ - K.wallZ;

  // ---- floor: stone flags + red runner ----
  const floorTex = canvasTex(1024, 1024, (ctx, w, h) => {
    resetSeed(2); ctx.fillStyle = '#7d6a5f'; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { ctx.fillStyle = `hsl(${20 + rand() * 8},${12 + rand() * 6}%,${40 + rand() * 7}%)`; ctx.fillRect(i * 256 + 4, j * 256 + 4, 248, 248); }
    for (let i = 0; i <= 4; i++) { inkPath(ctx, [[i * 256, 0], [i * 256, h]], { width: 5, color: '#4d3d36' }); inkPath(ctx, [[0, i * 256], [w, i * 256]], { width: 5, color: '#4d3d36' }); }
  });
  floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(W / 4, Lz / 4);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, Lz), new THREE.MeshBasicMaterial({ map: floorTex }));
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, (K.wallZ + K.backZ) / 2); root.add(floor);
  const runTex = canvasTex(256, 1024, (ctx, w, h) => {
    ctx.fillStyle = '#9b1f2a'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#d8a945'; ctx.fillRect(12, 0, 10, h); ctx.fillRect(w - 22, 0, 10, h);
    resetSeed(5); for (let i = 0; i < 60; i++) { ctx.fillStyle = 'rgba(70,10,20,0.25)'; ctx.fillRect(30 + rand() * (w - 60), rand() * h, 3, 30); }
  });
  runTex.wrapT = THREE.RepeatWrapping; runTex.repeat.set(1, 8);
  const runner = new THREE.Mesh(new THREE.PlaneGeometry(2.3, K.backZ - K.stageZ), new THREE.MeshBasicMaterial({ map: runTex }));
  runner.rotation.x = -Math.PI / 2; runner.position.set(0, 0.012, (K.stageZ + K.backZ) / 2); root.add(runner);

  // ---- walls (painted) ----
  const front = new THREE.Mesh(new THREE.PlaneGeometry(W, K.ceilY), new THREE.MeshBasicMaterial({ map: stoneWall(2048, 1024, { seed: 7,
    windows: [{ x: 864, y: 60, w: 320, h: 320, round: true }, { x: 330, y: 230, w: 170, h: 520 }, { x: 1548, y: 230, w: 170, h: 520 }, { x: 600, y: 300, w: 120, h: 420 }, { x: 1328, y: 300, w: 120, h: 420 }] }) }));
  front.position.set(0, K.ceilY / 2, K.wallZ); root.add(front);
  const sideTex = stoneWall(2048, 512, { seed: 9, windows: [0, 1, 2, 3, 4, 5].map(i => ({ x: 110 + i * 340, y: 60, w: 110, h: 300, palette: ['#e2504a', '#f2b33d', '#3f8fd8', '#5bbf6a'] })) });
  for (const s of [-1, 1]) {
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(Lz, K.ceilY), new THREE.MeshBasicMaterial({ map: sideTex }));
    wall.rotation.y = -s * Math.PI / 2; wall.position.set(s * K.sideX, K.ceilY / 2, (K.wallZ + K.backZ) / 2); root.add(wall);
  }
  const backTex = canvasTex(1024, 512, (ctx, w, h) => {
    const t = stoneWall(1024, 512, { seed: 13 }).userData.canvas; ctx.drawImage(t, 0, 0);
    ctx.fillStyle = '#4a2f22'; ctx.fillRect(w * 0.38, h * 0.45, w * 0.24, h * 0.55);
    inkPath(ctx, [[w * 0.38, h], [w * 0.38, h * 0.45], [w * 0.62, h * 0.45], [w * 0.62, h]], { width: 8, color: INK });
    inkPath(ctx, [[w * 0.5, h * 0.45], [w * 0.5, h]], { width: 5, color: INK });
  });
  const back = new THREE.Mesh(new THREE.PlaneGeometry(W, K.ceilY), new THREE.MeshBasicMaterial({ map: backTex }));
  back.rotation.y = Math.PI; back.position.set(0, K.ceilY / 2, K.backZ); root.add(back);
  const ceilTex = canvasTex(512, 1024, (ctx, w, h) => {
    ctx.fillStyle = '#2b1d18'; ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 96) { ctx.fillStyle = '#4a3226'; ctx.fillRect(0, y, w, 26); inkPath(ctx, [[0, y], [w, y]], { width: 4, color: '#140d0b' }); }
  });
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(W, Lz), new THREE.MeshBasicMaterial({ map: ceilTex }));
  ceil.rotation.x = Math.PI / 2; ceil.position.set(0, K.ceilY, (K.wallZ + K.backZ) / 2); root.add(ceil);

  // ---- light shafts from the left windows + the rose window (2D, additive) ----
  const shaftTex = canvasTex(128, 512, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,226,170,0.55)'); g.addColorStop(1, 'rgba(255,226,170,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    const g2 = ctx.createLinearGradient(0, 0, w, 0); g2.addColorStop(0, 'rgba(0,0,0,1)'); g2.addColorStop(0.5, 'rgba(0,0,0,0)'); g2.addColorStop(1, 'rgba(0,0,0,1)');
    ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = g2; ctx.fillRect(0, 0, w, h);
  });
  const shaftMat = new THREE.MeshBasicMaterial({ map: shaftTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, opacity: 0.55 });
  const shafts = [];
  for (let i = 0; i < 6; i++) {
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 17).translate(0, -8.5, 0), shaftMat);
    sh.position.set(-K.sideX + 0.2, 12.5, K.wallZ + 4.9 + i * 7.55);
    sh.rotation.set(0, Math.PI / 2, 0.75); sh.rotateY(0.25);
    root.add(sh); shafts.push(sh);
  }
  const rose = new THREE.Mesh(new THREE.PlaneGeometry(5, 18).translate(0, -9, 0), shaftMat.clone()); rose.material.opacity = 0.35;
  rose.position.set(0, 13, K.wallZ + 0.3); rose.rotation.x = 0.55; root.add(rose);

  // ---- pillars (3D, parallax) ----
  const stone = toonMat('#9a8576');
  for (const s of [-1, 1]) for (let z = K.wallZ + 3; z < K.backZ - 2; z += 6) {
    const col = toonMesh(new THREE.CylinderGeometry(0.55, 0.62, K.ceilY, 20), stone); col.position.set(s * 12.3, K.ceilY / 2, z); root.add(col);
    const cap = toonMesh(new THREE.BoxGeometry(1.6, 0.5, 1.6), toonMat('#86705f')); cap.position.set(s * 12.3, 0.25, z); root.add(cap);
  }

  // ---- stage + steps ----
  const wood = toonMat('#6b4630'), woodDark = toonMat('#4f3222'), woodLight = toonMat('#8a5c3d');
  const stage = toonMesh(new THREE.BoxGeometry(22, K.stageY, K.stageZ - K.wallZ), woodDark);
  stage.position.set(0, K.stageY / 2, (K.stageZ + K.wallZ) / 2); root.add(stage);
  const step = toonMesh(new THREE.BoxGeometry(8, K.stageY / 2, 0.6), woodDark); step.position.set(0, K.stageY / 4, K.stageZ + 0.3); root.add(step);
  const stageCarpet = new THREE.Mesh(new THREE.PlaneGeometry(10, 6.5), new THREE.MeshBasicMaterial({ map: runTex.clone() }));
  stageCarpet.material.map.repeat.set(3, 2); stageCarpet.rotation.x = -Math.PI / 2; stageCarpet.position.set(0, K.stageY + 0.01, -6.0); root.add(stageCarpet);

  // ---- pews (merged: 2 draw calls + hull) ----
  const seatGeos = [], backGeos = [], endGeos = [];
  const pewLen = K.seats * K.seatDX + 0.3;
  for (let r = 0; r < K.rows; r++) for (const s of [-1, 1]) {
    const cx = s * (K.aisle + 0.6 + (K.seats - 1) * K.seatDX / 2), z = r * K.rowDZ;
    seatGeos.push(new THREE.BoxGeometry(pewLen, 0.14, 0.75).translate(cx, K.seatY - 0.07, z + 0.05));
    backGeos.push(new THREE.BoxGeometry(pewLen, 0.95, 0.14).translate(cx, K.seatY + 0.45, z + 0.5));
    for (const e of [-1, 1]) endGeos.push(new THREE.BoxGeometry(0.16, 1.55, 1.05).translate(cx + e * pewLen / 2, 0.78, z + 0.15));
    if (r === 0) backGeos.push(new THREE.BoxGeometry(pewLen, 1.3, 0.12).translate(cx, 0.65, z - 1.32));   // front modesty panel (clear of the front row's knees)
  }
  root.add(toonMesh(mergeGeometries(seatGeos), woodLight, { outlineScale: 0.7 }));
  root.add(toonMesh(mergeGeometries(backGeos), wood, { outlineScale: 0.8 }));
  root.add(toonMesh(mergeGeometries(endGeos), woodDark, { outlineScale: 0.8 }));

  // ---- coffin on a draped stand, flower spray on top ----
  const C0 = K.coffin;
  const coffin = new THREE.Group(); coffin.position.set(C0.x, K.stageY, C0.z); root.add(coffin);
  const drape = toonMesh(new THREE.BoxGeometry(3.6, 0.5, 1.4), toonMat('#3b2a4a')); drape.position.y = 0.25; coffin.add(drape);
  const box = toonMesh(new THREE.BoxGeometry(3.3, 0.85, 1.15), toonMat('#f4f1ea')); box.position.y = 0.5 + 0.425; coffin.add(box);
  const lid = toonMesh(new THREE.CylinderGeometry(0.62, 0.62, 3.35, 24, 1, false, -Math.PI / 2, Math.PI).rotateZ(Math.PI / 2), toonMat('#fbf9f4')); lid.scale.set(1, 0.32, 0.95); lid.position.y = 1.35; coffin.add(lid);
  const trim = toonMesh(new THREE.BoxGeometry(3.36, 0.06, 1.2), toonMat('#d4b25a'), { outlineScale: 0.5 }); trim.position.y = 1.33; coffin.add(trim);
  for (const x of [-1.1, 0, 1.1]) { const h = toonMesh(new THREE.CylinderGeometry(0.035, 0.035, 0.4, 8).rotateZ(Math.PI / 2), toonMat('#d4b25a'), { outlineScale: 0.5 }); h.position.set(x, 0.85, 0.62); coffin.add(h); }
  const flowerMat = new THREE.MeshBasicMaterial({ map: flowerCard(512, 384, 3), alphaTest: 0.5, side: THREE.DoubleSide });
  for (const [x, z, s, ry] of [[-0.35, 0.05, 1.1, 0.2], [0.35, -0.05, 1.0, -0.3], [0, 0.12, 1.25, 0]]) {
    const f = new THREE.Mesh(new THREE.PlaneGeometry(1.5 * s, 1.12 * s).translate(0, 0.45 * s, 0), flowerMat); f.position.set(x, 1.45, z); f.rotation.y = ry; coffin.add(f);
  }
  // standing wreaths and big floral arrangements left/right of the coffin
  const bigFlower = new THREE.MeshBasicMaterial({ map: flowerCard(768, 768, 11), alphaTest: 0.5, side: THREE.DoubleSide });
  for (const [x, z] of [[-2.8, -5.6], [2.6, -6.4], [-7.5, -7.5], [7.5, -7.5]]) {
    const stand = toonMesh(new THREE.CylinderGeometry(0.06, 0.12, 2.2, 8), toonMat('#d4b25a'), { outlineScale: 0.6 }); stand.position.set(x, K.stageY + 1.1, z); root.add(stand);
    const f = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.2), bigFlower); f.position.set(x, K.stageY + 2.6, z); root.add(f);
  }

  // ---- memorial portrait on an easel ----
  const E = K.easel;
  const easel = new THREE.Group(); easel.position.set(E.x, K.stageY, E.z); easel.rotation.y = -0.35; root.add(easel);
  for (const [x, z, rz, rx] of [[-0.6, 0.15, -0.08, 0.1], [0.6, 0.15, 0.08, 0.1], [0, -0.5, 0, -0.32]]) {
    const leg = toonMesh(new THREE.CylinderGeometry(0.05, 0.06, 3.6, 8), woodLight, { outlineScale: 0.6 }); leg.position.set(x, 1.75, z); leg.rotation.set(rx, 0, rz); easel.add(leg);
  }
  const frame = toonMesh(new THREE.BoxGeometry(1.75, 2.15, 0.1), toonMat('#1e1a20')); frame.position.set(0, 2.55, 0.32); frame.rotation.x = -0.1; easel.add(frame);
  const portraitTex = canvasTex(512, 640, opts.portraitDraw || zoePortrait);
  const portrait = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.9), new THREE.MeshBasicMaterial({ map: portraitTex }));
  portrait.position.set(0, 0, 0.056); frame.add(portrait);
  const ribbon = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), new THREE.MeshBasicMaterial({ map: canvasTex(128, 128, (ctx) => { inkPath(ctx, [[20, 20], [64, 64], [108, 20]], { width: 22, color: '#151218' }); inkPath(ctx, [[64, 64], [40, 120]], { width: 16, color: '#151218' }); inkPath(ctx, [[64, 64], [88, 120]], { width: 16, color: '#151218' }); }), transparent: true }));
  ribbon.position.set(0.62, 0.78, 0.06); frame.add(ribbon);
  const smallFlowers = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 1.2), flowerMat); smallFlowers.position.set(0, 1.25, 0.6); easel.add(smallFlowers);

  // ---- lectern ----
  const Lc = K.lectern;
  const lectern = new THREE.Group(); lectern.position.set(Lc.x, K.stageY, Lc.z); lectern.rotation.y = 0.35; root.add(lectern);
  const lecTex = canvasTex(256, 512, (ctx, w, h) => { ctx.fillStyle = '#6b4630'; ctx.fillRect(0, 0, w, h); inkPath(ctx, [[20, 20], [w - 20, 20], [w - 20, h - 20], [20, h - 20]], { width: 6, color: '#3c2518', close: true }); ctx.fillStyle = '#d4b25a'; ctx.fillRect(w / 2 - 8, 120, 16, 160); ctx.fillRect(w / 2 - 50, 170, 100, 16); });
  const lec = toonMesh(new THREE.BoxGeometry(1.2, 1.75, 0.8), [wood, wood, wood, wood, toonMat('#ffffff', { map: lecTex }), wood]); lec.position.y = 0.875; lectern.add(lec);
  const lecTop = toonMesh(new THREE.BoxGeometry(1.4, 0.1, 1.0), woodDark); lecTop.position.set(0, 1.78, 0); lecTop.rotation.x = 0.2; lectern.add(lecTop);

  // ---- candle stands with 2D flames ----
  const flameTex = canvasTex(128, 256, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h * 0.62, 2, w / 2, h * 0.62, w * 0.5); g.addColorStop(0, 'rgba(255,240,190,1)'); g.addColorStop(0.35, 'rgba(255,190,90,0.55)'); g.addColorStop(1, 'rgba(255,150,60,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    inkPath(ctx, [[w / 2, h * 0.3], [w * 0.62, h * 0.55], [w / 2, h * 0.7], [w * 0.38, h * 0.55]], { width: 3, color: '#a8501a', close: true, fill: '#ffd36b' });
  });
  const flames = [];
  for (const [x, z] of [[-1.9, -4.3], [1.9, -4.3], [-1.9, -6.3], [1.9, -6.3], [-5.5, -8.4], [5.5, -8.4]]) {
    const st = toonMesh(new THREE.CylinderGeometry(0.06, 0.18, 2.0, 10), toonMat('#d4b25a'), { outlineScale: 0.6 }); st.position.set(x, K.stageY + 1.0, z); root.add(st);
    const c = toonMesh(new THREE.CylinderGeometry(0.08, 0.08, 0.45, 12), toonMat('#fbf6e8'), { outlineScale: 0.6 }); c.position.set(x, K.stageY + 2.22, z); root.add(c);
    const f = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
    f.scale.set(0.45, 0.9, 1); f.position.set(x, K.stageY + 2.72, z); root.add(f); flames.push(f);
  }
  anim.push((t) => flames.forEach((f, i) => { const k = 1 + 0.12 * Math.sin(t * 13 + i * 2) + 0.08 * Math.sin(t * 29 + i); f.scale.set(0.45 * k, 0.9 * (2 - k), 1); }));

  // ---- dust motes drifting in the light ----
  const N = 700, dp = new Float32Array(N * 3);
  resetSeed(77); for (let i = 0; i < N; i++) dp.set([(rand() - 0.6) * 24, 0.5 + rand() * 12, K.wallZ + rand() * (Lz - 6)], i * 3);
  const dustGeo = new THREE.BufferGeometry(); dustGeo.setAttribute('position', new THREE.BufferAttribute(dp, 3));
  const dustTex = canvasTex(32, 32, (ctx) => { const g = ctx.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, 'rgba(255,240,210,1)'); g.addColorStop(1, 'rgba(255,240,210,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 32, 32); });
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ map: dustTex, size: 0.07, transparent: true, opacity: 0.7, depthWrite: false, blending: THREE.AdditiveBlending }));
  dust.frustumCulled = false; root.add(dust);
  anim.push((t, dt) => { const a = dustGeo.attributes.position.array; for (let i = 0; i < N; i++) { a[i * 3] += Math.sin(t * 0.3 + i) * dt * 0.05; a[i * 3 + 1] += (Math.sin(t * 0.5 + i * 1.7) * 0.04 - 0.02) * dt; if (a[i * 3 + 1] < 0.3) a[i * 3 + 1] = 12; } dustGeo.attributes.position.needsUpdate = true; });

  const env = { root, anim, K, seatPos, flames, coffin, easel, lectern, portrait, cutouts: {}, crowds: [] };
  env.update = (t, dt) => {
    for (const f of anim) f(t, dt);
    for (const c of env.crowds) c.update(t, studio.camera);
    for (const k in env.cutouts) env.cutouts[k].update(dt, studio.camera);
  };
  env.addCutout = (name, cut, pos, facing = 0) => { cut.mesh.position.copy(pos); cut.facing = facing; root.add(cut.mesh); env.cutouts[name] = cut; return cut; };
  env.addCrowd = (crowd) => { root.add(crowd.mesh); env.crowds.push(crowd); return crowd; };
  return env;
}
