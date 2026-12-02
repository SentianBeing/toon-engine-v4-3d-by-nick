// s83 Part 9 (2026-11-29, v2): the outro exterior at NIGHT - Theo's apartment building on a city street (NYC-style, the
// "Spider-Man neighbourhood" look): brick walk-ups with fire escapes, rooftop water towers, window AC units, warm lit windows,
// a corner store with an awning, neighbouring buildings of different heights, a skyline beyond, street lamps, parked cars,
// a deep night sky with stars + a moon, city glow on the horizon.
import * as THREE from 'three';
import { lowPolyTree } from './outdoor.js';
import { canvasTex, resetSeed, rand } from '../toon.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const PI = Math.PI;
function tex(w, h, draw, rep) { const t = canvasTex(w, h, draw); t.colorSpace = THREE.SRGBColorSpace; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } t.anisotropy = 8; return t; }
function box(g, w, h, d, mat, x, y, z) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = false; m.receiveShadow = true; g.add(m); return m; }

function brickMat(base, rw, rh, seed) {
  const draw = (ctx, w, h, bump) => { resetSeed(seed); ctx.fillStyle = bump ? '#202020' : '#6a625a'; ctx.fillRect(0, 0, w, h);
    const bw = 64, bh = 22; for (let r = 0, y = 0; y < h; y += bh, r++) for (let x = (r % 2) * -bw / 2; x < w; x += bw) {
      if (bump) { ctx.fillStyle = '#e0e0e0'; ctx.fillRect(x + 2, y + 2, bw - 4, bh - 4); continue; }
      const c = new THREE.Color(base).offsetHSL((rand() - 0.5) * 0.03, (rand() - 0.5) * 0.12, (rand() - 0.5) * 0.14); ctx.fillStyle = '#' + c.getHexString(); ctx.fillRect(x + 2, y + 2, bw - 4, bh - 4);
      ctx.fillStyle = 'rgba(0,0,0,0.1)'; ctx.fillRect(x + 2, y + bh - 6, bw - 4, 4); } };
  const map = tex(512, 264, (c, w, h) => draw(c, w, h, false), [rw, rh]), bump = tex(512, 264, (c, w, h) => draw(c, w, h, true), [rw, rh]); bump.colorSpace = THREE.NoColorSpace;
  return new THREE.MeshStandardMaterial({ color: '#ffffff', map, bumpMap: bump, bumpScale: 1.3, roughness: 0.92 });
}
// warm interiors: lamp-lit rooms, curtains, blinds, a TV-blue room, dim + dark rooms
const ROOM_LOOKS = (() => {
  const mk = (top, bot, extra) => { const t = tex(64, 96, (ctx, w, h) => { const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, top); g.addColorStop(1, bot); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); extra?.(ctx, w, h); }); return new THREE.MeshBasicMaterial({ map: t }); };
  return {
    warm: mk('#ffd89a', '#c8823e'), warm2: mk('#ffe6b8', '#d89a56', (c, w, h) => { c.fillStyle = 'rgba(120,40,30,0.75)'; c.fillRect(0, 0, w * 0.28, h); c.fillRect(w * 0.72, 0, w * 0.28, h); }),
    tv: mk('#9ab8ff', '#3a4a8a'), dim: mk('#2a2e44', '#14161e'), dark: mk('#12141c', '#0a0b10'),
    blind: mk('#ffd08a', '#b87a3a', (c, w, h) => { c.fillStyle = 'rgba(60,40,20,0.45)'; for (let y = 0; y < h; y += 8) c.fillRect(0, y, w, 3); }),
  };
})();
const pickRoom = (p) => { const r = rand(); if (r > p) return r > 0.93 ? ROOM_LOOKS.dim : ROOM_LOOKS.dark; const k = rand(); return k < 0.35 ? ROOM_LOOKS.warm : k < 0.6 ? ROOM_LOOKS.warm2 : k < 0.8 ? ROOM_LOOKS.blind : ROOM_LOOKS.tv; };

// ---- one apartment building (front face at z + d/2), detailed or cheap windows
function building(root, { x, z = 0, w, d = 12, floors, base = '#8a3e2a', seed = 1, lit = 0.45, detail = false, fireEscape = null, waterTower = true, shop = null, theo = null }) {
  resetSeed(seed); const g = new THREE.Group(); g.position.set(x, 0, z); root.add(g);
  const FL = 3.2, GF = 4.0, H = GF + floors * FL, fz = d / 2;
  const brick = brickMat(base, w / 2.4, H / 1.3, seed);
  const stone = new THREE.MeshStandardMaterial({ color: '#cfc6b4', roughness: 0.85 }), dark = new THREE.MeshStandardMaterial({ color: '#2a2a2e', roughness: 0.6, metalness: 0.4 });
  const frameM = new THREE.MeshStandardMaterial({ color: '#e8e2d4', roughness: 0.6 });
  box(g, w, H, d, brick, 0, H / 2, 0);
  const cols = Math.max(2, Math.round(w / 3.4)), cw = w / cols, ww = 1.35, wh = 2.0;
  const S = { g, H, fz: z + fz, x };
  for (let f = 0; f < floors; f++) for (let i = 0; i < cols; i++) {
    const wx = -w / 2 + cw * (i + 0.5), wy = GF + f * FL + FL * 0.52, isTheo = theo && f === theo.floor && i === theo.col;
    const room = isTheo ? ROOM_LOOKS.warm2 : pickRoom(lit);
    if (detail) {   // recessed: dark reveal, the room, frame + mullion, stone lintel + sill, the odd AC unit
      box(g, ww + 0.16, wh + 0.16, 0.3, new THREE.MeshBasicMaterial({ color: '#0c0c10' }), wx, wy, fz - 0.1);
      const rm = new THREE.Mesh(new THREE.PlaneGeometry(ww, wh), room); rm.position.set(wx, wy, fz + 0.06); g.add(rm);
      box(g, ww + 0.2, 0.08, 0.1, frameM, wx, wy + wh / 2, fz + 0.08); box(g, ww + 0.2, 0.08, 0.1, frameM, wx, wy - wh / 2, fz + 0.08); box(g, 0.07, wh, 0.1, frameM, wx, wy, fz + 0.08);
      for (const sx of [-1, 1]) box(g, 0.08, wh, 0.1, frameM, wx + sx * ww / 2, wy, fz + 0.08);
      box(g, ww + 0.5, 0.26, 0.24, stone, wx, wy + wh / 2 + 0.16, fz + 0.12); box(g, ww + 0.4, 0.12, 0.34, stone, wx, wy - wh / 2 - 0.08, fz + 0.17);
      if (rand() < 0.22 && !isTheo) box(g, 0.7, 0.42, 0.5, new THREE.MeshStandardMaterial({ color: '#b8bcc0', roughness: 0.5, metalness: 0.3 }), wx + 0.2, wy - wh / 2 + 0.25, fz + 0.3);
      if (isTheo) S.theoWindow = V(x + wx, wy, z + fz);
    } else {
      const rm = new THREE.Mesh(new THREE.PlaneGeometry(ww, wh), room); rm.position.set(wx, wy, fz + 0.02); g.add(rm);
      box(g, ww + 0.3, 0.12, 0.25, stone, wx, wy - wh / 2 - 0.06, fz + 0.1);
    }
  }
  // ground floor: stone base; an apartment entrance (canopy, lit door, number, stoop) or a shop front with an awning
  box(g, w + 0.1, GF, d + 0.1, new THREE.MeshStandardMaterial({ color: '#5a524a', roughness: 0.9 }), 0, GF / 2, 0);
  if (shop) {
    const sw = Math.min(w - 2, 9), glow = new THREE.Mesh(new THREE.PlaneGeometry(sw, 2.6), new THREE.MeshBasicMaterial({ color: shop.glow })); glow.position.set(0, 1.7, fz + 0.06); g.add(glow);
    const aw = box(g, sw + 0.6, 0.2, 1.6, new THREE.MeshStandardMaterial({ color: shop.awning, roughness: 0.8 }), 0, 3.35, fz + 0.75); aw.rotation.x = 0.22;
    const sign = tex(512, 96, (c, W, Hh) => { c.fillStyle = '#141418'; c.fillRect(0, 0, W, Hh); c.fillStyle = shop.text; c.font = '800 58px Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(shop.name, W / 2, Hh / 2 + 2); });
    const sm = new THREE.Mesh(new THREE.PlaneGeometry(sw * 0.8, 0.6), new THREE.MeshBasicMaterial({ map: sign })); sm.position.set(0, 3.75, fz + 0.06); g.add(sm);
  } else {
    const door = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 2.6), new THREE.MeshBasicMaterial({ color: '#f2c888' })); door.position.set(0, 1.5, fz + 0.07); g.add(door);
    box(g, 2.6, 0.18, 1.8, new THREE.MeshStandardMaterial({ color: '#1e3a2a', roughness: 0.7 }), 0, 3.15, fz + 0.9);
    for (const sx of [-1.15, 1.15]) box(g, 0.08, 3.1, 0.08, dark, sx, 1.55, fz + 1.75);
    const num = tex(256, 96, (c, W, Hh) => { c.fillStyle = '#1e3a2a'; c.fillRect(0, 0, W, Hh); c.fillStyle = '#f2e2b0'; c.font = '700 64px Georgia'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(211 + seed), W / 2, Hh / 2 + 4); });
    const nm = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.5), new THREE.MeshBasicMaterial({ map: num })); nm.position.set(0, 3.15, fz + 1.81); g.add(nm);
    for (let i = 0; i < 3; i++) box(g, 3.0 - i * 0.3, 0.18, 0.5, stone, 0, 0.09 + i * 0.18, fz + 2.2 - i * 0.3);
    const pl = new THREE.PointLight('#ffc070', 3.5, 7, 1.6); pl.position.set(0, 2.9, fz + 1.4); g.add(pl);
  }
  // cornice + parapet; rooftop water tower + stair bulkhead
  box(g, w + 0.5, 0.45, d + 0.5, stone, 0, H + 0.1, 0); box(g, w + 0.3, 0.2, d + 0.3, stone, 0, H - 0.25, 0);
  box(g, w, 0.9, 0.3, brick, 0, H + 0.75, fz - 0.15);
  if (waterTower) { const tw = new THREE.Group(); tw.position.set(w * 0.22 * (rand() < 0.5 ? -1 : 1), H + 0.3, -d * 0.15); g.add(tw); const wood = new THREE.MeshStandardMaterial({ color: '#5a4434', roughness: 0.9 });
    for (const [lx, lz] of [[-0.9, -0.9], [0.9, -0.9], [-0.9, 0.9], [0.9, 0.9]]) box(tw, 0.12, 2.4, 0.12, dark, lx, 1.2, lz);
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 2.6, 16), wood); tank.position.y = 3.7; tw.add(tank);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(1.45, 1.1, 16), new THREE.MeshStandardMaterial({ color: '#3a3a3e', roughness: 0.7 })); cap.position.y = 5.55; tw.add(cap); }
  box(g, 2.4, 1.8, 2.0, brick, -w * 0.3, H + 0.9, d * 0.1);
  // fire escape over cols a..b: platforms, railings + balusters, zig-zag stairs, the drop ladder
  if (fireEscape) {
    const [a, b] = fireEscape, x0 = -w / 2 + cw * a, x1 = -w / 2 + cw * (b + 1), fw = x1 - x0 - 0.3, fx = (x0 + x1) / 2, ex = fz + 0.7;
    for (let f = 0; f < floors; f++) { const y = GF + f * FL;
      box(g, fw, 0.06, 1.2, dark, fx, y, ex);
      box(g, fw, 0.05, 0.05, dark, fx, y + 1.0, ex + 0.58); box(g, fw, 0.04, 0.04, dark, fx, y + 0.5, ex + 0.58);
      for (let k = 0; k <= 6; k++) box(g, 0.035, 1.0, 0.035, dark, fx - fw / 2 + (fw * k) / 6, y + 0.5, ex + 0.58);
      for (const sx of [-1, 1]) box(g, 0.05, 1.0, 1.2, dark, fx + sx * fw / 2, y + 0.5, ex);
      if (f < floors - 1) { const st = box(g, Math.hypot(FL, fw * 0.6), 0.06, 0.7, dark, fx, y + FL / 2, ex + 0.1); st.rotation.z = Math.atan2(FL, fw * 0.6) * (f % 2 ? -1 : 1); }
    }
    for (const sx of [-0.25, 0.25]) box(g, 0.04, 2.4, 0.04, dark, fx + fw * 0.3 + sx, GF - 1.2, ex + 0.3);
    for (let k = 0; k < 7; k++) box(g, 0.5, 0.03, 0.03, dark, fx + fw * 0.3, GF - 2.3 + k * 0.33, ex + 0.3);
  }
  return S;
}

export function buildDormExterior(ox) {
  const root = new THREE.Group(); root.position.x = ox; root.visible = false;
  const S = { root, anims: [], update(t) { for (const a of this.anims) a(t); } };
  // the street: Theo's building in the middle, neighbours of different heights shoulder to shoulder
  const main = building(root, { x: 0, w: 20, floors: 5, base: '#8a3e2a', seed: 3, lit: 0.5, detail: true, fireEscape: [3, 4], theo: { floor: 1, col: 1 } });
  building(root, { x: -17.5, w: 15, floors: 7, base: '#6e4a38', seed: 7, lit: 0.42, detail: true, fireEscape: [1, 2], shop: { name: 'DELI · GROCERY', glow: '#ffe4a8', awning: '#2a6a3a', text: '#ffe27a' } });
  building(root, { x: 16.5, w: 13, floors: 4, base: '#a85a3a', seed: 11, lit: 0.5, detail: true, shop: { name: 'LAUNDROMAT', glow: '#cfe8ff', awning: '#8a2a2a', text: '#ffffff' } });
  building(root, { x: 30.5, z: -1, w: 15, floors: 6, base: '#5a3a30', seed: 13, lit: 0.4, fireEscape: [1, 2] });
  building(root, { x: -33, z: -1, w: 16, floors: 5, base: '#9a6a4a', seed: 17, lit: 0.45 });
  // the next block back: taller, cheap windows, staggered in depth
  for (const [x, z, w, f, c, sd] of [[-24, -26, 18, 10, '#4a3a38', 21], [-2, -30, 20, 14, '#3e3a40', 23], [20, -27, 16, 11, '#4a3e36', 25], [42, -34, 22, 16, '#3a3842', 27], [-46, -32, 20, 12, '#423a3a', 29]])
    building(root, { x, z, w, d: 14, floors: f, base: c, seed: sd, lit: 0.3, waterTower: sd % 2 === 1 });
  // the skyline backdrop: far towers with lit window dots
  const sky2 = tex(2048, 512, (ctx, w, h) => { resetSeed(31); { const gr = ctx.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0a1030'); gr.addColorStop(0.75, '#2a2440'); gr.addColorStop(1, '#3a2a38'); ctx.fillStyle = gr; ctx.fillRect(0, 0, w, h); } for (let i = 0; i < 60; i++) { const bw = 30 + rand() * 90, bh = 80 + rand() * 330, x = rand() * w; ctx.fillStyle = `rgb(${18 + rand() * 12},${20 + rand() * 12},${34 + rand() * 16})`; ctx.fillRect(x, h - bh, bw, bh);
    for (let yy = h - bh + 8; yy < h - 6; yy += 12) for (let xx = x + 5; xx < x + bw - 5; xx += 10) if (rand() < 0.28) { ctx.fillStyle = rand() < 0.8 ? 'rgba(255,210,140,0.85)' : 'rgba(170,200,255,0.8)'; ctx.fillRect(xx, yy, 4, 5); } } });
  const back = new THREE.Mesh(new THREE.PlaneGeometry(260, 65), new THREE.MeshBasicMaterial({ map: sky2, fog: false })); back.position.set(0, 30, -95); root.add(back);
  // street: sidewalk + curb, asphalt with lane marks + a crosswalk, lamps with warm pools, parked cars, street trees
  const pave = new THREE.MeshStandardMaterial({ color: '#7a7670', roughness: 0.9 }), asph = new THREE.MeshStandardMaterial({ color: '#24242a', roughness: 0.55, metalness: 0.1 });
  box(root, 140, 0.2, 5, pave, 0, 0.1, 8.5); box(root, 140, 0.25, 0.25, new THREE.MeshStandardMaterial({ color: '#9a968e' }), 0, 0.12, 11.1);
  box(root, 140, 0.05, 14, asph, 0, 0.02, 18.2); box(root, 140, 0.2, 5, pave, 0, 0.1, 27.5);
  for (let x = -60; x <= 60; x += 6) box(root, 3, 0.02, 0.18, new THREE.MeshBasicMaterial({ color: '#d8c890' }), x, 0.06, 18.2);
  for (let k = 0; k < 8; k++) box(root, 0.7, 0.02, 4.6, new THREE.MeshBasicMaterial({ color: '#c8c8c0' }), 8.5 + k * 1.2, 0.06, 15.6);
  const poleM = new THREE.MeshStandardMaterial({ color: '#1e2024', metalness: 0.6, roughness: 0.4 });
  for (const lx of [-24, -8, 8, 24]) { const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 5.6, 10), poleM); pole.position.set(lx, 2.8, 10.4); root.add(pole);
    box(root, 0.08, 0.08, 1.2, poleM, lx, 5.55, 10.9); const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 8), new THREE.MeshBasicMaterial({ color: '#ffd28a' })); head.position.set(lx, 5.4, 11.4); root.add(head);
    const pl = new THREE.PointLight('#ffb060', 12, 16, 1.6); pl.position.set(lx, 5.2, 11.4); root.add(pl);
    const pool = new THREE.Mesh(new THREE.CircleGeometry(3.2, 24), new THREE.MeshBasicMaterial({ color: '#ffb060', transparent: true, opacity: 0.12, depthWrite: false })); pool.rotation.x = -PI / 2; pool.position.set(lx, 0.09, 12); root.add(pool); }
  const car = (x, z, col, ry) => { const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = ry; root.add(c); const body = new THREE.MeshStandardMaterial({ color: col, roughness: 0.25, metalness: 0.6 });
    box(c, 4.2, 0.8, 1.8, body, 0, 0.75, 0); box(c, 2.4, 0.7, 1.6, body, -0.2, 1.45, 0); box(c, 2.3, 0.55, 1.62, new THREE.MeshStandardMaterial({ color: '#1a2230', roughness: 0.1, metalness: 0.8 }), -0.2, 1.45, 0);
    for (const [wx, wz] of [[-1.35, 0.9], [1.35, 0.9], [-1.35, -0.9], [1.35, -0.9]]) { const wl = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.3, 14), new THREE.MeshStandardMaterial({ color: '#141416' })); wl.rotation.x = PI / 2; wl.position.set(wx, 0.38, wz); c.add(wl); }
    const tl = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.16), new THREE.MeshBasicMaterial({ color: '#ff3a3a' })); tl.position.set(-2.11, 0.85, 0.6); tl.rotation.y = -PI / 2; c.add(tl); };
  car(-12, 12.6, '#c8a030', 0); car(5.5, 12.6, '#3a4a6a', 0); car(19, 12.6, '#8a2a2a', 0); car(-30, 12.6, '#d8d8dc', 0); car(-4, 23.6, '#2a2a30', PI);
  for (const [tx, h] of [[-27, 6], [12.5, 5.5], [-3.5, 5]]) { const t = lowPolyTree({ h, r: h * 0.3, seed: Math.round(Math.abs(tx) * 7) }); t.position.set(tx, 0.2, 10.2); root.add(t); }
  // night sky: deep navy -> warm city glow at the horizon, stars, a moon
  const skyT = tex(16, 512, (ctx, w, h) => { const gr = ctx.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#02030a'); gr.addColorStop(0.42, '#0a1030'); gr.addColorStop(0.5, '#2a2a4a'); gr.addColorStop(0.54, '#5a3a40'); gr.addColorStop(0.6, '#1a1420'); gr.addColorStop(1, '#0a0a10'); ctx.fillStyle = gr; ctx.fillRect(0, 0, w, h); });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(180, 32, 16), new THREE.MeshBasicMaterial({ side: THREE.BackSide, map: skyT, fog: false })); root.add(sky);
  { const n = 700, p = new Float32Array(n * 3); resetSeed(41); for (let i = 0; i < n; i++) { const th = rand() * PI * 2, ph = 0.08 + rand() * 0.9, r = 170; p[i * 3] = Math.cos(th) * Math.cos(ph) * r; p[i * 3 + 1] = Math.sin(ph) * r; p[i * 3 + 2] = Math.sin(th) * Math.cos(ph) * r; }
    const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.BufferAttribute(p, 3)); root.add(new THREE.Points(gg, new THREE.PointsMaterial({ color: '#dfe6ff', size: 0.9, sizeAttenuation: true, fog: false, transparent: true, opacity: 0.85 }))); }
  const moonT = tex(128, 128, (ctx, w, h) => { const g = ctx.createRadialGradient(64, 64, 18, 64, 64, 64); g.addColorStop(0, 'rgba(255,250,235,1)'); g.addColorStop(0.32, 'rgba(255,245,220,0.95)'); g.addColorStop(0.36, 'rgba(200,210,255,0.35)'); g.addColorStop(1, 'rgba(160,180,255,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); });
  const moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: moonT, fog: false, depthWrite: false })); moon.scale.setScalar(22); moon.position.set(-60, 85, -140); root.add(moon);
  const moonL = new THREE.DirectionalLight('#9ab0ff', 0.45); moonL.position.set(-40, 60, 30); moonL.target.position.set(0, 5, 0); root.add(moonL, moonL.target);
  S.theoWindow = main.theoWindow.clone().add(V(ox, 0, 0)); S.front = V(ox, 0, main.fz); S.height = main.H; S.window = S.theoWindow;
  S.fog = new THREE.Fog('#121628', 40, 170);
  return S;
}
