// Outdoor quality kit (2026-11-28, user: "our skies and environment look way too flat compared to the reference").
// What the reference's exteriors have and we didn't: a soft gradient sky with real clouds and a glowing sun, aerial haze
// (distance gets lighter), a FIXED sun throwing shadows across facades and grass, faceted low-poly trees with leaf
// cut-outs on the silhouette, chunky bushes, 3D grass tufts along every edge, and building fronts with real depth.
//   const sky = makeSky(studio, 'day' | 'golden' | 'sunset' | 'night' | 'rain')  -> sky.update(camera, t) each frame, sky.set(preset)
//   lowPolyTree({ h, r, seed, colors })   bushLP({ r, seed })   grassTufts([[x0, z0, x1, z1], ...], { count, seed })
//   facade({ w, h, floors, cols, wall, trim, glass, seed })  -> a 3D building front (windows inset, frames, sills, cornices)
// Sun: studio.sunDir = Vector3 (toward the sun) makes the key light FIXED in direction (consistent shadows across cuts).
import * as THREE from 'three';
import { toonMat, toonMesh, canvasTex, resetSeed, rand } from '../toon.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const SKY = {
  day:    { zen: '#78b2ea', hor: '#eef4f6', gnd: '#cfe0b8', sun: '#fff6dc', sunDir: [-0.78, 0.55, 0.3], halo: 0.35, cloud: '#ffffff', cloudShade: '#c8d2ec', fog: '#e6ecf0', fogNear: 45, fogFar: 230, clouds: 14 },
  golden: { zen: '#7a96d8', hor: '#ffc98a', gnd: '#e8c9a0', sun: '#ffd28a', sunDir: [-0.7, 0.22, 0.45], halo: 0.75, cloud: '#ffe8cc', cloudShade: '#d89a8a', fog: '#f4c9a0', fogNear: 35, fogFar: 200, clouds: 10 },
  sunset: { zen: '#e88a5a', hor: '#ffc06a', gnd: '#d8905a', sun: '#fff0b0', sunDir: [0.0, 0.06, -1], halo: 1.1, cloud: '#ffd0a0', cloudShade: '#c86a6a', fog: '#f0a870', fogNear: 25, fogFar: 170, clouds: 6 },
  night:  { zen: '#0a1030', hor: '#2a3570', gnd: '#141a36', sun: '#dfe8ff', sunDir: [0.4, 0.5, -0.75], halo: 0.25, cloud: '#3a4680', cloudShade: '#1a2048', fog: '#1c2450', fogNear: 25, fogFar: 140, clouds: 8, stars: true, moon: true },
  rain:   { zen: '#1a2034', hor: '#3a4462', gnd: '#20263a', sun: '#9aa8c8', sunDir: [0.3, 0.6, -0.7], halo: 0.0, cloud: '#3a4258', cloudShade: '#20263a', fog: '#2a3248', fogNear: 12, fogFar: 90, clouds: 16 },
};

export function makeSky(studio, preset = 'day') {
  const uni = { uZen: { value: new THREE.Color() }, uHor: { value: new THREE.Color() }, uGnd: { value: new THREE.Color() }, uSun: { value: new THREE.Color() }, uSunDir: { value: V() }, uHalo: { value: 0 }, uStars: { value: 0 }, uTime: { value: 0 } };
  const mat = new THREE.ShaderMaterial({ uniforms: uni, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform vec3 uZen, uHor, uGnd, uSun, uSunDir; uniform float uHalo, uStars, uTime; varying vec3 vD;
      float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
      void main(){
        float y = vD.y;
        vec3 c = mix(uHor, uZen, pow(clamp(y, 0.0, 1.0), 0.55));              // soft gradient, warm cream horizon
        c = mix(c, uGnd, smoothstep(0.0, -0.12, y));
        float s = max(dot(normalize(vD), normalize(uSunDir)), 0.0);
        c += uSun * (pow(s, 900.0) * 1.6 + pow(s, 24.0) * 0.45 * uHalo + pow(s, 4.0) * 0.18 * uHalo);   // sun disc + glow + broad warm halo
        if (uStars > 0.0 && y > 0.05) { vec2 g = floor(vD.xz / (vD.y + 0.3) * 260.0); float st = step(0.9965, h(g)); c += st * uStars * (0.6 + 0.4 * sin(uTime * 2.0 + h(g + 7.0) * 30.0)); }
        gl_FragColor = vec4(c, 1.0);
      }` });
  const SR = Math.min(450, (studio.camera.far || 500) * 0.85), dome = new THREE.Mesh(new THREE.SphereGeometry(SR, 48, 24), mat); dome.renderOrder = -10; dome.frustumCulled = false; dome.userData.noInk = true;
  const grp = new THREE.Group(); grp.add(dome); studio.scene.add(grp);
  // clouds: soft painted puffs on billboards far away (lit side + shaded underside), drifting
  const cloudTex = (lit, shade, seed) => canvasTex(512, 256, (ctx, w, h) => {
    resetSeed(seed); ctx.clearRect(0, 0, w, h);
    const blobs = []; for (let i = 0; i < 9; i++) blobs.push([w * (0.18 + rand() * 0.64), h * (0.42 + rand() * 0.25), 40 + rand() * 60]);
    for (const [x, y, r] of blobs) { const g = ctx.createRadialGradient(x, y + r * 0.35, r * 0.2, x, y, r * 1.1); g.addColorStop(0, shade); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y + r * 0.25, r * 1.1, 0, 7); ctx.fill(); }
    for (const [x, y, r] of blobs) { const g = ctx.createRadialGradient(x - r * 0.25, y - r * 0.35, r * 0.1, x, y, r); g.addColorStop(0, lit); g.addColorStop(0.75, lit); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y - r * 0.1, r, 0, 7); ctx.fill(); }
  });
  let clouds = [], moon = null;
  const api = {
    group: grp,
    set(name) {
      const P = SKY[name] || SKY.day; this.preset = name;
      uni.uZen.value.set(P.zen); uni.uHor.value.set(P.hor); uni.uGnd.value.set(P.gnd); uni.uSun.value.set(P.sun); uni.uSunDir.value.set(...P.sunDir).normalize(); uni.uHalo.value = P.halo; uni.uStars.value = P.stars ? 1 : 0;
      studio.scene.fog = new THREE.Fog(P.fog, P.fogNear, P.fogFar);
      studio.sunDir = V(...P.sunDir).normalize();
      skyEnvironment(studio, name);   // paving / glass reflect this sky
      for (const c of clouds) grp.remove(c); clouds = [];
      resetSeed(91);
      for (let i = 0; i < P.clouds; i++) {
        const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudTex(P.cloud, P.cloudShade, 10 + i), transparent: true, depthWrite: false, fog: false, opacity: name === 'rain' ? 0.95 : 0.9 }));
        const a = rand() * Math.PI * 2, el = 0.1 + rand() * 0.5, R = SR * 0.8;
        sp.position.set(Math.cos(a) * R * Math.cos(el), R * Math.sin(el), Math.sin(a) * R * Math.cos(el)); sp.scale.set((170 + rand() * 120) * R / 380, (70 + rand() * 40) * R / 380, 1);
        sp.userData.a = a; sp.userData.el = el; sp.renderOrder = -9; grp.add(sp); clouds.push(sp);
      }
      if (moon) { grp.remove(moon); moon = null; }
      if (P.moon) { moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(256, 256, (ctx, w, h) => { const g = ctx.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, 128); g.addColorStop(0, '#fffbe8'); g.addColorStop(0.32, '#f4f0dc'); g.addColorStop(0.36, 'rgba(200,210,255,0.35)'); g.addColorStop(1, 'rgba(120,140,255,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); }), transparent: true, depthWrite: false, fog: false }));
        moon.position.copy(V(...P.sunDir).normalize().multiplyScalar(SR * 0.85)); moon.scale.set(SR * 0.13, SR * 0.13, 1); grp.add(moon); }
      return this;
    },
    update(camera, t = 0) {
      grp.position.copy(camera.position); uni.uTime.value = t;
      for (const c of clouds) { const a = c.userData.a + t * 0.004; c.position.x = Math.cos(a) * SR * 0.8 * Math.cos(c.userData.el); c.position.z = Math.sin(a) * SR * 0.8 * Math.cos(c.userData.el); }
    },
    dispose() { studio.scene.remove(grp); studio.scene.fog = null; studio.sunDir = null; studio.scene.environment = null; },
  };
  return api.set(preset);
}

// faceted low-poly tree (reference): flat-shaded jittered icosphere clumps + leaf cut-outs on the silhouette + a real trunk
const leafTex = (() => { let t = null; return () => t || (t = canvasTex(64, 64, (ctx, w, h) => { ctx.clearRect(0, 0, w, h); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(w / 2, 4); ctx.quadraticCurveTo(w - 6, h / 2, w / 2, h - 4); ctx.quadraticCurveTo(6, h / 2, w / 2, 4); ctx.fill(); })); })();
export function lowPolyTree({ h = 8, r = 2.6, seed = 1, colors = ['#2f6e2c', '#3c8034', '#285f27', '#467f36'], trunk = '#5a3e28', leaves = true } = {}) {
  const g = new THREE.Group(); resetSeed(seed);
  const bark = canvasTex(128, 256, (ctx, W, H) => { ctx.fillStyle = trunk; ctx.fillRect(0, 0, W, H); for (let i = 0; i < 26; i++) { const x = rand() * W; ctx.strokeStyle = rand() < 0.5 ? 'rgba(30,18,10,0.45)' : 'rgba(150,110,80,0.35)'; ctx.lineWidth = 2 + rand() * 3; ctx.beginPath(); ctx.moveTo(x, 0); ctx.bezierCurveTo(x + (rand() - 0.5) * 20, H * 0.3, x + (rand() - 0.5) * 20, H * 0.7, x + (rand() - 0.5) * 14, H); ctx.stroke(); } });
  const tr = toonMesh(new THREE.CylinderGeometry(0.22 * h / 8, 0.36 * h / 8, h * 0.55, 9), toonMat('#ffffff', { map: bark, soft: true }), { outlineScale: 0.7 }); tr.position.y = h * 0.275; tr.userData.forceCast = true; g.add(tr);
  for (const s of [-1, 1]) { const b = toonMesh(new THREE.CylinderGeometry(0.07, 0.13, h * 0.22, 6), toonMat(trunk, { soft: true }), { outlineScale: 0.6 }); b.position.set(s * 0.35, h * 0.5, 0.1); b.rotation.z = -s * 0.7; g.add(b); }
  const crown = new THREE.Group(); crown.position.y = h * 0.66; g.add(crown); g.crown = crown;
  const n = 8 + Math.floor(rand() * 4);
  for (let i = 0; i < n; i++) {
    const geo = new THREE.IcosahedronGeometry(r * (0.55 + rand() * 0.35), 1), p = geo.attributes.position;
    for (let k = 0; k < p.count; k++) { const v = V(p.getX(k), p.getY(k), p.getZ(k)); v.multiplyScalar(1 + (Math.sin(v.x * 7.1 + v.y * 3.7 + seed) * 0.5) * 0.18); p.setXYZ(k, v.x, v.y, v.z); }
    geo.computeVertexNormals();
    const m = toonMat(colors[i % colors.length], { soft: true }); m.flatShading = true;   // faceted like the reference
    const cl = toonMesh(geo, m, { outlineScale: 0.55 }); cl.userData.forceCast = true; const a = i / n * Math.PI * 2;
    const rr = i ? r * (0.55 + rand() * 0.3) : 0; cl.position.set(Math.cos(a) * rr, (i ? r * 0.25 + rand() * r * 0.45 : r * 0.6), Math.sin(a) * rr); crown.add(cl);   // a broad round canopy, not a stack
  }
  if (leaves) {   // leaf cut-outs sprinkled on the outside of the crown (the reference's fringe detail)
    const lm = new THREE.MeshToonMaterial({ color: '#ffffff', map: leafTex(), alphaTest: 0.5, side: THREE.DoubleSide });
    const lg = new THREE.PlaneGeometry(0.42, 0.42), cnt = 420, inst = new THREE.InstancedMesh(lg, lm, cnt), d = new THREE.Object3D(), lc = new THREE.Color();
    for (let i = 0; i < cnt; i++) { const u = rand() * 2 - 1, a = rand() * Math.PI * 2, s = Math.sqrt(1 - u * u), R = r * (1.0 + rand() * 0.25);
      d.position.set(Math.cos(a) * s * R * 1.05, u * R * 0.8 + r * 0.45, Math.sin(a) * s * R * 1.05); d.rotation.set(rand() * 3, rand() * 3, rand() * 3); d.scale.setScalar(0.7 + rand() * 0.8); d.updateMatrix(); inst.setMatrixAt(i, d.matrix); inst.setColorAt(i, lc.set(colors[i % colors.length]).offsetHSL(0, 0, (rand() - 0.5) * 0.1)); }
    inst.userData.noInk = true; crown.add(inst);
  }
  g.userData.sway = rand() * 10; return g;
}
export function bushLP({ r = 0.9, seed = 2, colors = ['#2f6b2c', '#3a7a33'] } = {}) {
  const g = new THREE.Group(); resetSeed(seed);
  for (let i = 0; i < 4; i++) { const geo = new THREE.IcosahedronGeometry(r * (0.55 + rand() * 0.35), 0); const m = toonMat(colors[i % 2], { soft: true }); m.flatShading = true;
    const b = toonMesh(geo, m, { outlineScale: 0.55 }); b.position.set((rand() - 0.5) * r * 1.6, r * 0.45 + rand() * r * 0.3, (rand() - 0.5) * r); b.rotation.set(rand(), rand(), rand()); g.add(b); }
  return g;
}
// 3D grass tufts (instanced crossed blade cards), scattered in rectangles
export function grassTufts(rects, { count = 900, seed = 5, color = '#2f5f22', tip = '#6fa848', size = 0.5 } = {}) {
  const tex = canvasTex(128, 128, (ctx, w, h) => { ctx.clearRect(0, 0, w, h); resetSeed(seed);
    for (let i = 0; i < 9; i++) { const x = 20 + rand() * 88, lean = (rand() - 0.5) * 30, ht = 60 + rand() * 60; const g = ctx.createLinearGradient(0, h, 0, h - ht); g.addColorStop(0, color); g.addColorStop(1, tip); ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(x - 5, h); ctx.quadraticCurveTo(x + lean * 0.3, h - ht * 0.5, x + lean, h - ht); ctx.quadraticCurveTo(x + lean * 0.4 + 3, h - ht * 0.5, x + 5, h); ctx.fill(); } });
  const geoA = new THREE.PlaneGeometry(size, size), geoB = geoA.clone().rotateY(Math.PI / 2); geoA.translate(0, size / 2, 0); geoB.translate(0, size / 2, 0);
  const mat = new THREE.MeshToonMaterial({ color: '#ffffff', map: tex, alphaTest: 0.5, side: THREE.DoubleSide }); tex.colorSpace = THREE.SRGBColorSpace;
  const grp = new THREE.Group(); resetSeed(seed + 1);
  for (const geo of [geoA, geoB]) { const inst = new THREE.InstancedMesh(geo, mat, count), d = new THREE.Object3D(); let k = 0;
    for (let i = 0; i < count; i++) { const [x0, z0, x1, z1] = rects[i % rects.length]; d.position.set(x0 + rand() * (x1 - x0), 0, z0 + rand() * (z1 - z0)); d.rotation.y = rand() * 3; d.scale.setScalar(0.6 + rand() * 0.9); d.updateMatrix(); inst.setMatrixAt(k++, d.matrix); }
    inst.userData.noInk = true; inst.receiveShadow = true; grp.add(inst); }
  return grp;
}
// a building front with REAL depth (reference): brick with relief (bump map) that the sun rakes across, deep windows -
// thick frames standing out from the wall, glass set BACK so the frame throws a shadow inside, stone header + projecting
// sill, mullions, soft dark AO around each opening, stone quoins on the corners, projecting floor bands + cornice.
export function facade({ w = 30, h = 12, floors = 3, cols = 8, wall = '#b8533a', trim = '#f2ece0', glass = '#8fc6ee', brick = true, seed = 3, lit = 0 } = {}) {
  const g = new THREE.Group(); resetSeed(seed);
  const BW = 1024, BH = 512, rx = w / 8, ry = h / 6;
  const wtex = canvasTex(BW, BH, (ctx, W, H) => { ctx.fillStyle = wall; ctx.fillRect(0, 0, W, H); if (!brick) return; const c0 = new THREE.Color(wall);
    for (let y = 0, r = 0; y < H; y += 16, r++) for (let x = (r % 2) * -24; x < W; x += 48) { const c = c0.clone().offsetHSL((rand() - 0.5) * 0.02, (rand() - 0.5) * 0.06, (rand() - 0.5) * 0.08); ctx.fillStyle = '#' + c.getHexString(); ctx.fillRect(x + 1.5, y + 1.5, 45, 13); }
    ctx.fillStyle = 'rgba(235,220,200,0.55)'; for (let y = 0; y < H; y += 16) ctx.fillRect(0, y, W, 1.5); for (let y = 0, r = 0; y < H; y += 16, r++) for (let x = (r % 2) * -24; x < W; x += 48) ctx.fillRect(x, y, 1.5, 16); });
  const bump = canvasTex(BW, BH, (ctx, W, H) => { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#fff'; for (let y = 0, r = 0; y < H; y += 16, r++) for (let x = (r % 2) * -24; x < W; x += 48) { ctx.fillRect(x + 2, y + 2, 44, 12); } ctx.filter = 'blur(1px)'; ctx.drawImage(ctx.canvas, 0, 0); });
  for (const t of [wtex, bump]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); }
  const wallM = new THREE.MeshStandardMaterial({ map: wtex, bumpMap: bump, bumpScale: 2.2, roughness: 0.88, metalness: 0 });
  const slab = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.6), wallM); slab.position.y = h / 2; slab.receiveShadow = true; g.add(slab);
  const stoneM = new THREE.MeshStandardMaterial({ color: trim, roughness: 0.7, metalness: 0 });
  const glassTex = canvasTex(128, 192, (ctx, W, H) => { const gr = ctx.createLinearGradient(0, 0, W * 0.4, H); gr.addColorStop(0, '#d4ecfb'); gr.addColorStop(0.45, glass); gr.addColorStop(1, '#2f5f9a'); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H); ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.moveTo(W * 0.1, H); ctx.lineTo(W * 0.38, H); ctx.lineTo(W * 0.9, 0); ctx.lineTo(W * 0.62, 0); ctx.fill(); });
  const litTex = canvasTex(128, 192, (ctx, W, H) => { const gr = ctx.createRadialGradient(W * 0.5, H * 0.35, 8, W * 0.5, H * 0.5, H * 0.75); gr.addColorStop(0, '#fff3cc'); gr.addColorStop(0.5, '#ffc070'); gr.addColorStop(1, '#b8602e'); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H); ctx.fillStyle = 'rgba(80,40,20,0.35)'; ctx.fillRect(0, H * 0.72, W, H * 0.28); });
  const glassM = new THREE.MeshStandardMaterial({ map: glassTex, roughness: 0.08, metalness: 0.35, envMapIntensity: 1.2 });
  const litM = new THREE.MeshBasicMaterial({ map: litTex });
  const aoTex = canvasTex(128, 128, (ctx, W, H) => { const gr = ctx.createRadialGradient(W / 2, H / 2, W * 0.28, W / 2, H / 2, W * 0.5); gr.addColorStop(0, 'rgba(20,8,4,0.55)'); gr.addColorStop(1, 'rgba(20,8,4,0)'); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H); });
  const aoM = new THREE.MeshBasicMaterial({ map: aoTex, transparent: true, depthWrite: false });
  const box = (W, H, D, m, x, y, z, cast = true) => { const b = new THREE.Mesh(new THREE.BoxGeometry(W, H, D), m); b.position.set(x, y, z); b.castShadow = cast; b.receiveShadow = true; b.userData.forceCast = cast; g.add(b); return b; };
  const fh = h / (floors + 0.4), ww = Math.min(2.2, w / cols * 0.6), wh = fh * 0.62, FD = 0.42, FT = 0.2;   // frame depth (out from the wall) + thickness
  for (let f = 0; f < floors; f++) for (let c = 0; c < cols; c++) {
    const x = -w / 2 + (c + 0.5) * w / cols, y = fh * (f + 0.55), z0 = 0.3;
    const ao = new THREE.Mesh(new THREE.PlaneGeometry(ww * 1.7, wh * 1.5), aoM); ao.position.set(x, y, z0 + 0.005); g.add(ao);   // soft darkening round the opening
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(ww, wh), lit && rand() < lit ? litM : glassM); gl.position.set(x, y, z0 + 0.02); gl.receiveShadow = true; g.add(gl);   // glass sits BACK in the opening
    box(ww + FT * 2, FT, FD, stoneM, x, y + wh / 2 + FT / 2, z0 + FD / 2); box(ww + FT * 2, FT, FD, stoneM, x, y - wh / 2 - FT / 2, z0 + FD / 2);   // thick frame: top / bottom
    box(FT, wh, FD, stoneM, x - ww / 2 - FT / 2, y, z0 + FD / 2); box(FT, wh, FD, stoneM, x + ww / 2 + FT / 2, y, z0 + FD / 2);                   // sides (their inner faces = the reveal)
    box(0.08, wh, 0.1, stoneM, x, y, z0 + 0.07, false); box(ww, 0.08, 0.1, stoneM, x, y + wh * 0.12, z0 + 0.07, false);                           // mullions (inside)
    box(ww + 0.9, 0.34, 0.5, stoneM, x, y + wh / 2 + FT + 0.17, z0 + 0.22);                                                                        // stone header
    box(ww + 0.7, 0.16, 0.62, stoneM, x, y - wh / 2 - FT - 0.08, z0 + 0.31);                                                                       // projecting sill
  }
  for (const sx of [-1, 1]) for (let k = 0; k < Math.floor(h / 0.9); k++) box(k % 2 ? 0.9 : 1.3, 0.78, 0.7, stoneM, sx * (w / 2 - (k % 2 ? 0.45 : 0.65)), 0.45 + k * 0.9, 0.05);   // quoins
  box(w + 0.5, 0.55, 1.0, stoneM, 0, fh * 0.08, 0.25); box(w + 0.8, 0.7, 1.2, stoneM, 0, h - 0.25, 0.25);                                         // base + cornice
  box(w + 0.8, 0.22, 1.35, stoneM, 0, h + 0.1, 0.25);
  for (let f = 1; f < floors; f++) box(w + 0.2, 0.24, 0.62, stoneM, 0, fh * f + 0.02, 0.32);                                                         // projecting floor bands
  return g;
}

// the university's grand entrance (reference: Maple Ridge College): a cream stone centre block taller than the brick wings,
// a raised podium with a wide sweep of steps, six big columns, an entablature carrying the name, an attic with a clock,
// a pediment, tall arched windows behind the columns, glass double doors, banners hanging between the columns.
export function grandEntrance({ name = 'WESTBROOK UNIVERSITY', motto = 'EST. 1891', w = 20, h = 22, stone = '#efe4c8', trim = '#fbf6ea', banner = '#7a1f2b', cols = 6, pediment = true } = {}) {
  const g = new THREE.Group(), sm = toonMat(stone, { soft: true }), tm = toonMat(trim, { soft: true });
  const B = (W, H, D, m, x, y, z, ol = 0.7) => { const b = toonMesh(new THREE.BoxGeometry(W, H, D), m, { outlineScale: ol }); b.position.set(x, y, z); g.add(b); return b; };
  B(w, h, 3, sm, 0, h / 2, -1.2);                                                                  // the block
  for (let i = 0; i < 5; i++) B(w + 3 - i * 0.9, 0.45, 9 - i * 1.2, tm, 0, 0.225 + i * 0.45, 3.2 - i * 0.6, 0.5);   // podium + wide steps
  const colH = 12.5, top = 2.25 + colH;
  for (let i = 0; i < cols; i++) { const x = -w / 2 + 2.2 + i * (w - 4.4) / (cols - 1);
    const cg = new THREE.CylinderGeometry(cols <= 4 ? 0.95 : 0.62, cols <= 4 ? 1.05 : 0.72, colH, 48, 1); { const pp = cg.attributes.position; for (let k = 0; k < pp.count; k++) { const a = Math.atan2(pp.getZ(k), pp.getX(k)), f = 1 - 0.045 * Math.pow(Math.abs(Math.cos(a * 8)), 0.6); pp.setX(k, pp.getX(k) * f); pp.setZ(k, pp.getZ(k) * f); } cg.computeVertexNormals(); }   // fluted shaft
    const c = new THREE.Mesh(cg, new THREE.MeshStandardMaterial({ color: trim, roughness: 0.6 })); c.position.set(x, 2.25 + colH / 2, 2.4); g.add(c);
    B(1.8, 0.5, 1.8, tm, x, 2.5, 2.4, 0.5); B(1.8, 0.5, 1.8, tm, x, top - 0.25, 2.4, 0.5);             // base + capital
    if (cols <= 4 ? (i === 0 || i === 3) : (i === 1 || i === 4)) {   // banners on the columns
      const bt = canvasTex(128, 384, (ctx, W, H) => { ctx.fillStyle = banner; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#f2c94c'; ctx.font = 'bold 84px Georgia, serif'; ctx.textAlign = 'center'; ctx.fillText('W', W / 2, H * 0.42); ctx.font = 'bold 26px Georgia, serif'; ctx.fillText('1891', W / 2, H * 0.62); ctx.fillStyle = '#f2c94c'; ctx.fillRect(0, H - 22, W, 8); });
      const bn = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 4.2), new THREE.MeshToonMaterial({ map: bt, side: THREE.DoubleSide })); bt.colorSpace = THREE.SRGBColorSpace; bn.position.set(cols <= 4 ? x : x + (i === 1 ? 1.1 : -1.1), top - 3.2, cols <= 4 ? 3.5 : 2.55); if (cols <= 4) bn.material.color.set(i === 0 ? '#9fb4ff' : '#ffffff'); g.add(bn);
    } }
  // entablature with the name, attic, clock, pediment
  B(w + 1.2, 1.8, 3.4, tm, 0, top + 0.9, 2.0);
  const nameTex = canvasTex(2048, 180, (ctx, W, H) => { ctx.fillStyle = trim; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#2a2f4a'; ctx.font = 'bold 120px Georgia, serif'; ctx.textAlign = 'center'; ctx.fillText(name, W / 2, H * 0.72); });
  const nm = new THREE.Mesh(new THREE.PlaneGeometry(w - 1, 1.3), new THREE.MeshToonMaterial({ map: nameTex })); nameTex.colorSpace = THREE.SRGBColorSpace; nm.position.set(0, top + 0.9, 3.72); g.add(nm);
  B(w * 0.62, 2.4, 2.4, sm, 0, top + 3.0, 1.2);
  const ck = canvasTex(256, 256, (ctx, W, H) => { ctx.fillStyle = '#fbf6ea'; ctx.beginPath(); ctx.arc(W / 2, H / 2, 118, 0, 7); ctx.fill(); ctx.lineWidth = 12; ctx.strokeStyle = '#2a2f4a'; ctx.stroke(); ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(W / 2, H / 2); ctx.lineTo(W / 2, 40); ctx.moveTo(W / 2, H / 2); ctx.lineTo(W / 2 + 55, H / 2 + 20); ctx.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; ctx.fillStyle = '#2a2f4a'; ctx.fillRect(W / 2 + Math.cos(a) * 95 - 4, H / 2 + Math.sin(a) * 95 - 4, 8, 8); } });
  const clock = new THREE.Mesh(new THREE.CircleGeometry(1.0, 40), new THREE.MeshToonMaterial({ map: ck })); ck.colorSpace = THREE.SRGBColorSpace; clock.position.set(0, top + 3.0, 2.42); g.add(clock);
  const ped = new THREE.Shape(); ped.moveTo(-w * 0.36, 0); ped.lineTo(w * 0.36, 0); ped.lineTo(0, 2.6); ped.closePath();
  if (pediment) { const pg = toonMesh(new THREE.ExtrudeGeometry(ped, { depth: 2.2, bevelEnabled: false }), tm, { outlineScale: 0.7 }); pg.position.set(0, top + 4.2, 0.2); g.add(pg); }
  // tall arched windows + glass double doors behind the columns
  const arch = canvasTex(256, 512, (ctx, W, H) => { const gr = ctx.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#cfe8fb'); gr.addColorStop(1, '#3c6ea8'); ctx.fillStyle = '#2a2f4a'; ctx.beginPath(); ctx.moveTo(0, H); ctx.lineTo(0, W / 2); ctx.arc(W / 2, W / 2, W / 2, Math.PI, 0); ctx.lineTo(W, H); ctx.fill();
    ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(14, H - 10); ctx.lineTo(14, W / 2); ctx.arc(W / 2, W / 2, W / 2 - 14, Math.PI, 0); ctx.lineTo(W - 14, H - 10); ctx.fill(); ctx.fillStyle = '#fbf6ea'; ctx.fillRect(W / 2 - 5, W / 2 - 60, 10, H); ctx.fillRect(0, H * 0.55, W, 10); ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.beginPath(); ctx.moveTo(40, H); ctx.lineTo(90, H); ctx.lineTo(200, 80); ctx.lineTo(150, 80); ctx.fill(); });
  arch.colorSpace = THREE.SRGBColorSpace;
  for (const x of [-6.2, 6.2]) { const a = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 6.2), new THREE.MeshBasicMaterial({ map: arch, transparent: true })); a.position.set(x, 9.2, 0.32); g.add(a); }
  for (const x of [-2.1, 0, 2.1]) { const d = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 4.6), new THREE.MeshBasicMaterial({ map: arch, transparent: true })); d.position.set(x, 4.55, 0.32); g.add(d); }
  for (const sx of [-1, 1]) { const lt = new THREE.Mesh(new THREE.SphereGeometry(0.35, 14, 10), new THREE.MeshBasicMaterial({ color: '#fff2cc' })); lt.position.set(sx * 3.6, 6.0, 0.6); g.add(lt); }   // lanterns
  return g;
}

// clean, slightly glossy stone paving (reference): big pale slabs, fine grout, per-slab tint, physically lit + sky reflections
export function stonePaving(w, l, { slab = 1.6, color = '#cbbd9f', grout = '#a89a7e', rough = 0.7, seed = 4 } = {}) {
  const px = 64, nx = Math.max(1, Math.round(w / slab)), nz = Math.max(1, Math.round(l / slab));
  const tex = canvasTex(Math.min(2048, nx * px), Math.min(2048, nz * px), (ctx, W, H) => { resetSeed(seed); const sx = W / nx, sz = H / nz; const base = new THREE.Color(color);
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const c = base.clone().offsetHSL(0, (rand() - 0.5) * 0.04, (rand() - 0.5) * 0.05); ctx.fillStyle = '#' + c.getHexString(); ctx.fillRect(i * sx, j * sz, sx, sz);
      ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fillRect(i * sx + 3, j * sz + 3, sx * 0.5, 3); }
    ctx.strokeStyle = grout; ctx.lineWidth = 2.5; for (let i = 0; i <= nx; i++) { ctx.beginPath(); ctx.moveTo(i * sx, 0); ctx.lineTo(i * sx, H); ctx.stroke(); } for (let j = 0; j <= nz; j++) { ctx.beginPath(); ctx.moveTo(0, j * sz); ctx.lineTo(W, j * sz); ctx.stroke(); } });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, l), new THREE.MeshStandardMaterial({ map: tex, roughness: rough, metalness: 0, envMapIntensity: 0.2 }));
  m.rotation.x = -Math.PI / 2; m.receiveShadow = true; m.userData.noInk = true; return m;
}
export function hedge(len, { h = 0.9, d = 0.9, color = '#2e6a2b', seed = 6 } = {}) {   // clipped box hedge with a faceted, slightly lumpy top
  const g = new THREE.Group(), m = toonMat(color, { soft: true }); m.flatShading = true;
  const geo = new THREE.BoxGeometry(len, h, d, Math.max(2, Math.round(len * 2)), 3, 2), p = geo.attributes.position; resetSeed(seed);
  for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) p.setY(i, p.getY(i) + (rand() - 0.5) * 0.12);
  geo.computeVertexNormals(); const b = toonMesh(geo, m, { outlineScale: 0.6 }); b.position.y = h / 2; g.add(b); return g;
}
export function benchWood() {
  const g = new THREE.Group(), wood = toonMat('#c8844a', { soft: true }), metal = toonMat('#2a2e3a');
  for (let i = 0; i < 3; i++) { const s = toonMesh(new THREE.BoxGeometry(2.4, 0.07, 0.18), wood, { outlineScale: 0.55 }); s.position.set(0, 0.95, -0.2 + i * 0.2); g.add(s); }
  for (let i = 0; i < 2; i++) { const s = toonMesh(new THREE.BoxGeometry(2.4, 0.18, 0.06), wood, { outlineScale: 0.55 }); s.position.set(0, 1.25 + i * 0.24, -0.34); s.rotation.x = -0.12; g.add(s); }
  for (const x of [-1.0, 1.0]) { const l = toonMesh(new THREE.BoxGeometry(0.08, 0.95, 0.55), metal, { outlineScale: 0.55 }); l.position.set(x, 0.47, -0.05); g.add(l); }
  return g;
}
// sky reflections for physically lit surfaces (paving, glass): a tiny copy of the sky gradient baked to a PMREM env map
export function skyEnvironment(studio, preset = 'day') {
  const P = SKY[preset] || SKY.day, sc = new THREE.Scene();
  const m = new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { a: { value: new THREE.Color(P.zen) }, b: { value: new THREE.Color(P.hor) }, c: { value: new THREE.Color(P.gnd) } },
    vertexShader: 'varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 a,b,c; varying vec3 d; void main(){ vec3 col = mix(b, a, pow(clamp(d.y,0.0,1.0),0.55)); col = mix(col, c, smoothstep(0.0,-0.15,d.y)); gl_FragColor = vec4(col,1.0); }' }));
  sc.add(m); const pm = new THREE.PMREMGenerator(studio.renderer); const env = pm.fromScene(sc, 0.02).texture; pm.dispose();
  studio.scene.environment = env; return env;
}

export function cleanEnv(root) {   // reference look: scenery is clean soft 3D - no outline hulls, no ink-pass contours
  root.traverse((o) => { if (o.userData?.isOutline) o.visible = false; else if (o.isMesh || o.isInstancedMesh) o.userData.scenery = true; });   // scenery: occludes the ink pass but is never inked   // (scenery still writes depth for the ink pass, so it hides characters' contours behind it)
  return root;
}

// a detailed lawn texture: deep natural green, soft mowing stripes, patches, fine blade strokes, a few clover / daisy specks
export function lawnTex(seed = 3) {
  const t = canvasTex(1024, 1024, (ctx, W, H) => { resetSeed(seed); ctx.fillStyle = '#4a7f36'; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 8; i++) { ctx.fillStyle = i % 2 ? 'rgba(255,255,220,0.05)' : 'rgba(0,30,0,0.06)'; ctx.fillRect(0, i * H / 8, W, H / 8); }
    for (let i = 0; i < 60; i++) { const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1); ctx.save(); ctx.translate(rand() * W, rand() * H); ctx.scale(60 + rand() * 120, 40 + rand() * 80); g.addColorStop(0, rand() < 0.5 ? 'rgba(90,140,50,0.25)' : 'rgba(30,60,20,0.25)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 1, 0, 7); ctx.fill(); ctx.restore(); }
    for (let i = 0; i < 9000; i++) { const x = rand() * W, y = rand() * H, l = 4 + rand() * 7; ctx.strokeStyle = rand() < 0.55 ? 'rgba(40,80,25,0.55)' : 'rgba(130,180,80,0.45)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (rand() - 0.5) * 3, y - l); ctx.stroke(); }
    for (let i = 0; i < 90; i++) { ctx.fillStyle = rand() < 0.7 ? 'rgba(255,255,255,0.8)' : 'rgba(250,220,90,0.8)'; ctx.beginPath(); ctx.arc(rand() * W, rand() * H, 1.6, 0, 7); ctx.fill(); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(24, 24); return t;
}
// a landscaped entrance sign: polished stone plinth, glossy navy face with gold lettering, a planter bed of flowers + low shrubs
export function monumentSign({ name = 'WESTBROOK', sub = 'UNIVERSITY', motto = 'EST. 1891' } = {}) {
  const g = new THREE.Group();
  const stone = new THREE.MeshStandardMaterial({ color: '#d8d0c0', roughness: 0.45, metalness: 0, envMapIntensity: 0.6 });
  const face = canvasTex(1024, 360, (ctx, W, H) => { const gr = ctx.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#24306a'); gr.addColorStop(1, '#141c48'); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#d8b04a'; ctx.lineWidth = 8; ctx.strokeRect(18, 18, W - 36, H - 36); ctx.fillStyle = '#e8c25a'; ctx.textAlign = 'center'; ctx.font = 'bold 120px Georgia, serif'; ctx.fillText(name, W / 2, H * 0.46); ctx.font = 'bold 52px Georgia, serif'; ctx.fillText(sub, W / 2, H * 0.68); ctx.font = '36px Georgia, serif'; ctx.fillText(motto, W / 2, H * 0.86); });
  face.colorSpace = THREE.SRGBColorSpace;
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.6, 1.3), stone); plinth.position.y = 0.3; g.add(plinth);
  const body = new THREE.Mesh(new THREE.BoxGeometry(6.0, 2.2, 0.9), stone); body.position.y = 1.7; g.add(body);
  const cap = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.22, 1.1), stone); cap.position.y = 2.9; g.add(cap);
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 1.9), new THREE.MeshStandardMaterial({ map: face, roughness: 0.18, metalness: 0.1, envMapIntensity: 1.0 })); panel.position.set(0, 1.72, 0.456); g.add(panel);
  const bed = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 4.6, 0.28, 40, 1), new THREE.MeshStandardMaterial({ color: '#5a3e2a', roughness: 0.9 })); bed.scale.z = 0.5; bed.position.set(0, 0.14, 0.6); g.add(bed);
  const curb = new THREE.Mesh(new THREE.TorusGeometry(4.5, 0.14, 8, 48), stone); curb.rotation.x = Math.PI / 2; curb.scale.y = 0.5; curb.position.set(0, 0.28, 0.6); g.add(curb);
  resetSeed(14);
  for (let i = 0; i < 46; i++) { const a = rand() * Math.PI * 2, rr = 1.2 + rand() * 3.0, x = Math.cos(a) * rr, z = 0.6 + Math.sin(a) * rr * 0.5; if (Math.abs(x) < 3.3 && z > 0 && z < 1.2) continue;
    const f = new THREE.Mesh(new THREE.SphereGeometry(0.13 + rand() * 0.06, 8, 6), new THREE.MeshToonMaterial({ color: ['#f2c94c', '#e86aa0', '#ffffff', '#9a6ad0', '#e85a4a'][i % 5] })); f.position.set(x, 0.4 + rand() * 0.15, z); g.add(f); }
  for (const x of [-3.6, 3.6]) { const b = bushLP({ r: 0.7, seed: x > 0 ? 71 : 72 }); b.position.set(x, 0.2, 0.9); g.add(b); }
  g.traverse((o) => { if (o.isMesh) { o.userData.forceCast = true; o.receiveShadow = true; } });
  return g;
}
// outdoor key: always the SUN (from where it sits in the sky), a bit stronger against a softer fill so forms + shadows read
export function sunLight(studio, preset = 'day') {
  const P = SKY[preset] || SKY.day;
  if (studio._k0 === undefined && studio.dusk) studio._k0 = studio.dusk.key.intensity;
  if (studio._a0 === undefined) studio._a0 = studio.ambient.intensity;
  if (studio.dusk) { studio.dusk.key.intensity = studio._k0 * (preset === 'golden' ? 1.25 : 1.35); studio.dusk.key.color.set(P.sun).lerp(new THREE.Color('#ffffff'), 0.55); }
  studio.ambient.intensity = studio._a0 * 0.72;
  if (studio.hemi) { studio.hemi.color.set(P.zen).lerp(new THREE.Color('#ffffff'), 0.6); studio.hemi.groundColor.set('#4a5a3a'); }
}
