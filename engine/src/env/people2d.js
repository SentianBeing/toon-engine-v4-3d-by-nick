// 2D drawn people (same look as the 3D cast: white round heads, ink outlines, flat
// clothes) for crowds and side characters. Rendered as billboards in 3D scenes.
//  - drawPerson(ctx, spec, state, opts): one figure into a cell
//  - Crowd: hundreds of figures in ONE draw call (instanced billboards + atlas),
//           per-person head-turn times, front/back view picked from the camera
//  - Cutout: a single hi-res animated 2D character (named side characters)
import * as THREE from 'three';
import { inkPath, curve, canvasTex, rand, resetSeed } from '../toon.js';

const INK = '#1b2142';
export const SKIN = '#f2f2ef';

// ------------------------------------------------------------------ drawing
// spec: { hair, hairStyle, top, accent, collar, glasses, cap, capColor, tie, older, full }
// state: 'sad' | 'neutral' | 'glareL' | 'glareR' | 'back' | 'backGlare' | 'cry' | 'sob' | 'phone' | 'talk' | 'blank' | 'stare'
export function drawPerson(ctx, spec, state = 'sad', { w = 200, h = 250, x0 = 0, y0 = 0, t = 0 } = {}) {
  ctx.save(); ctx.translate(x0, y0);
  ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.clip();   // never bleed into the neighbouring atlas cell
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const full = !!spec.full;
  const S = full ? h / 470 : h / 250;                // design units -> px
  const cx = w / 2;
  const headR = 52 * S, headY = (full ? 70 : 92) * S;
  const back = state === 'back' || state === 'backGlare';
  const L = (pts, o = {}) => inkPath(ctx, pts, { width: 4.2 * S, color: INK, jitter: 0.6, ...o });
  const bob = state === 'sob' ? Math.sin(t * 18) * 2.5 * S : 0;
  ctx.translate(0, bob);

  // ---- body ----
  const shY = headY + headR * 0.95, shW = 62 * S, botY = full ? 300 * S : h + 4;
  const body = [[cx - shW * 0.55, shY - 4 * S], [cx - shW, shY + 16 * S], [cx - shW * 1.05, botY], [cx + shW * 1.05, botY], [cx + shW, shY + 16 * S], [cx + shW * 0.55, shY - 4 * S]];
  L(body, { close: true, fill: spec.top });
  if (!back) {
    if (spec.collar) L([[cx - 18 * S, shY - 2 * S], [cx, shY + 22 * S], [cx + 18 * S, shY - 2 * S]], { fill: spec.collar, close: true });
    if (spec.tie) L([[cx, shY + 14 * S], [cx - 7 * S, shY + 60 * S], [cx, shY + 72 * S], [cx + 7 * S, shY + 60 * S]], { fill: spec.tie, close: true });
    if (spec.accent) { inkPath(ctx, [[cx - shW * 0.95, shY + 60 * S], [cx + shW * 0.95, shY + 60 * S]], { width: 9 * S, color: spec.accent }); }
    if (spec.lapels) for (const s of [-1, 1]) L([[cx + s * 16 * S, shY], [cx + s * 30 * S, shY + 60 * S]], { width: 3 * S });
  } else if (spec.accent) inkPath(ctx, [[cx - shW * 0.95, shY + 40 * S], [cx + shW * 0.95, shY + 40 * S]], { width: 9 * S, color: spec.accent });
  // arms (seated: hands in lap)
  for (const s of [-1, 1]) L([[cx + s * shW * 0.98, shY + 18 * S], [cx + s * shW * 1.02, shY + 110 * S]], { width: 3 * S });
  if (full) {
    for (const s of [-1, 1]) L([[cx + s * 22 * S, botY - 4], [cx + s * 26 * S, 440 * S], [cx + s * 46 * S, 452 * S], [cx + s * 6 * S, 452 * S], [cx + s * 6 * S, botY - 4]], { close: true, fill: spec.pants || '#2a2c38' });
  }
  // phone in hands
  if (state === 'phone') {
    L([[cx - 16 * S, shY + 70 * S], [cx + 16 * S, shY + 70 * S], [cx + 16 * S, shY + 116 * S], [cx - 16 * S, shY + 116 * S]], { close: true, fill: '#1d2030' });
    ctx.fillStyle = '#9fd7ff'; ctx.fillRect(cx - 12 * S, shY + 74 * S, 24 * S, 38 * S);
    for (const s of [-1, 1]) { ctx.fillStyle = SKIN; ctx.beginPath(); ctx.ellipse(cx + s * 20 * S, shY + 100 * S, 10 * S, 12 * S, 0, 0, 7); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3 * S; ctx.stroke(); }
  }
  if (spec.tissue && !back) {   // tissue at the face
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(cx + 34 * S, headY + 30 * S, 16 * S, 13 * S, 0.4, 0, 7); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3 * S; ctx.stroke();
  }

  // ---- head ----
  const hairBack = () => {
    ctx.fillStyle = spec.hair; ctx.strokeStyle = INK; ctx.lineWidth = 4.2 * S;
    const st = spec.hairStyle;
    if (st === 'long' || st === 'bob') {
      const len = st === 'long' ? 95 : 45;
      ctx.beginPath(); ctx.moveTo(cx - headR * 1.12, headY - 10 * S);
      ctx.lineTo(cx - headR * 1.18, headY + len * S); ctx.lineTo(cx + headR * 1.18, headY + len * S); ctx.lineTo(cx + headR * 1.12, headY - 10 * S);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    if (st === 'bun') { ctx.beginPath(); ctx.arc(cx, headY - headR * 1.05, headR * 0.42, 0, 7); ctx.fill(); ctx.stroke(); }
  };
  hairBack();
  ctx.fillStyle = SKIN; ctx.strokeStyle = INK; ctx.lineWidth = 4.5 * S;
  ctx.beginPath(); ctx.arc(cx, headY, headR, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  // hair front / cap
  const st = spec.hairStyle;
  ctx.fillStyle = spec.hair;
  const cap = (a0, a1, drop) => { ctx.beginPath(); ctx.arc(cx, headY, headR * 1.06, a0, a1); ctx.lineTo(cx + headR * 1.0, headY - drop * S); ctx.quadraticCurveTo(cx, headY - (drop + 26) * S, cx - headR * 1.0, headY - drop * S); ctx.closePath(); ctx.fill(); ctx.stroke(); };
  if (back) {
    if (st !== 'bald') { ctx.beginPath(); ctx.arc(cx, headY, headR * 1.06, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      inkPath(ctx, [[cx - 10 * S, headY - headR], [cx - 6 * S, headY + headR * 0.8]], { width: 2.5 * S, color: 'rgba(27,33,66,0.5)' }); }
    if (st === 'bun') { ctx.beginPath(); ctx.arc(cx, headY - headR * 0.6, headR * 0.42, 0, 7); ctx.fill(); ctx.stroke(); }
  } else if (st === 'bald') {
    ctx.fillStyle = spec.hair; ctx.beginPath(); ctx.arc(cx - headR * 0.9, headY - 4 * S, 12 * S, 0, 7); ctx.arc(cx + headR * 0.9, headY - 4 * S, 12 * S, 0, 7); ctx.fill();
  } else if (st === 'spiky') {
    ctx.beginPath(); ctx.moveTo(cx - headR * 1.05, headY - 6 * S);
    for (let k = 0; k <= 8; k++) { const a = Math.PI + k / 8 * Math.PI; const r = headR * (k % 2 ? 1.32 : 1.05); ctx.lineTo(cx + Math.cos(a) * r, headY - 10 * S + Math.sin(a) * r); }
    ctx.lineTo(cx + headR * 1.05, headY - 6 * S); ctx.quadraticCurveTo(cx, headY - 40 * S, cx - headR * 1.05, headY - 6 * S); ctx.fill(); ctx.stroke();
  } else {
    cap(Math.PI, 0, st === 'long' || st === 'bob' ? 6 : 14);
    if (st === 'long' || st === 'bob') for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx + s * headR * 1.06, headY - 4 * S); ctx.lineTo(cx + s * headR * 1.16, headY + (st === 'long' ? 70 : 40) * S); ctx.lineTo(cx + s * headR * 0.82, headY + (st === 'long' ? 60 : 34) * S); ctx.lineTo(cx + s * headR * 0.86, headY - 6 * S); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    if (st === 'bun') { ctx.beginPath(); ctx.arc(cx, headY - headR * 1.05, headR * 0.42, 0, 7); ctx.fill(); ctx.stroke(); }
    if (spec.part) inkPath(ctx, [[cx + 10 * S, headY - headR * 1.02], [cx + 22 * S, headY - 16 * S]], { width: 2.5 * S, color: INK });
  }
  if (spec.cap) {   // baseball cap
    ctx.fillStyle = spec.capColor || '#d23a2c';
    ctx.beginPath(); ctx.arc(cx, headY - 6 * S, headR * 1.08, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    if (!back) { ctx.beginPath(); ctx.ellipse(cx + 8 * S, headY - 8 * S, headR * 1.1, 10 * S, 0, 0, Math.PI); ctx.fill(); ctx.stroke(); }
    if (spec.capLogo && !back) { ctx.fillStyle = '#ffd34a'; ctx.beginPath(); ctx.moveTo(cx - 12 * S, headY - 46 * S); ctx.lineTo(cx + 12 * S, headY - 46 * S); ctx.lineTo(cx, headY - 24 * S); ctx.closePath(); ctx.fill(); ctx.lineWidth = 2.5 * S; ctx.stroke(); }
  }

  // ---- face ----
  if (state !== 'back') face(ctx, cx, headY, headR, S, state, spec, t);
  ctx.restore();
}

function face(ctx, cx, cy, R, S, state, spec, t) {
  const L = (pts, o = {}) => inkPath(ctx, pts, { width: 4.5 * S, color: INK, jitter: 0.5, ...o });
  const ex = 0.3 * R, ey = cy + 0.12 * R;
  const look = state === 'glareL' ? -1 : state === 'glareR' ? 1 : 0;
  const glare = state.startsWith('glare') || state === 'backGlare' || state === 'stare';
  const sad = state === 'sad' || state === 'cry' || state === 'sob';
  for (const s of [-1, 1]) {
    const x = cx + s * ex;
    if (state === 'sob') { L(curve(k => [x - 9 * S + k * 18 * S, ey - Math.sin(k * Math.PI) * 6 * S], 8)); }
    else if (state === 'phone' || state === 'blank') {
      ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(x, ey + (state === 'phone' ? 5 * S : 0), 5.5 * S, 6.5 * S, 0, 0, 7); ctx.fill();
      if (state === 'phone') L([[x - 9 * S, ey - 1 * S], [x + 9 * S, ey - 1 * S]], { width: 3.5 * S });
    } else {
      ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(x + look * 4 * S, ey, glare ? 6 * S : 5.5 * S, glare ? 5 * S : 6.5 * S, 0, 0, 7); ctx.fill();
      if (glare) L([[x - 10 * S, ey - 5 * S], [x + 10 * S, ey - 5 * S]], { width: 4 * S });   // heavy lid
    }
    // brows
    if (glare) L([[x - s * 11 * S, ey - 11 * S], [x + s * 9 * S, ey - 21 * S]], { width: 4.5 * S });          // angry: inner low
    else if (sad) L([[x - s * 10 * S, ey - 23 * S], [x + s * 9 * S, ey - 15 * S]], { width: 3.5 * S });       // worried: inner high
    else L([[x - 9 * S, ey - 18 * S], [x + 9 * S, ey - 18 * S]], { width: 3.5 * S });
    if (spec.glasses) { ctx.strokeStyle = INK; ctx.lineWidth = 3 * S; ctx.beginPath(); ctx.arc(x, ey, 13 * S, 0, 7); ctx.stroke(); }
  }
  if (spec.glasses) L([[cx - ex + 13 * S, ey], [cx + ex - 13 * S, ey]], { width: 3 * S });
  if (spec.older) for (const s of [-1, 1]) L([[cx + s * 0.42 * R, cy + 0.42 * R], [cx + s * 0.32 * R, cy + 0.5 * R]], { width: 2.2 * S, color: 'rgba(27,33,66,0.6)' });
  // mouth
  const my = cy + 0.5 * R;
  if (state === 'sob') { L(curve(k => [cx - 13 * S + k * 26 * S, my + 6 * S - Math.sin(k * Math.PI) * 14 * S], 10), { fill: '#8b1e2b', close: true }); }
  else if (state === 'talk') { const o = (Math.sin(t * 13) * 0.5 + 0.5) * Math.abs(Math.sin(t * 5.3)); ctx.fillStyle = '#8b1e2b'; ctx.beginPath(); ctx.ellipse(cx, my, 8 * S, (2 + o * 8) * S, 0, 0, 7); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3.5 * S; ctx.stroke(); }
  else if (glare) L([[cx - 10 * S, my + 2 * S], [cx, my - 1 * S], [cx + 10 * S, my + 2 * S]]);
  else if (sad) L(curve(k => [cx - 9 * S + k * 18 * S, my + 2 * S - Math.sin(k * Math.PI) * 5 * S], 8));
  else L([[cx - 8 * S, my], [cx + 8 * S, my]]);
  // tears
  if (state === 'cry' || state === 'sob') {
    for (const s of [-1, 1]) {
      const ph = (t * (state === 'sob' ? 2.2 : 1.1) + (s > 0 ? 0.5 : 0)) % 1;
      inkPath(ctx, [[cx + s * ex, ey + 8 * S], [cx + s * (ex + 2 * S), ey + (14 + (state === 'sob' ? 60 : 30)) * S]], { width: 6 * S, color: 'rgba(120,190,255,0.85)' });
      ctx.fillStyle = 'rgba(140,200,255,0.95)'; ctx.beginPath(); ctx.ellipse(cx + s * (ex + 4 * S), ey + (14 + ph * 70) * S, 4.5 * S, 6 * S, 0, 0, 7); ctx.fill();
    }
  }
}

// ------------------------------------------------------------------ Crowd (instanced)
const STATES = ['sad', 'glareL', 'glareR', 'back', 'backGlare'];
export class Crowd {
  /**
   * specs: array of person specs (atlas columns); people: [{ x, y, z, v (spec index), facing (radians, 0 = -Z) }]
   * opts.full = standing figures (taller cells)
   */
  constructor(specs, people, { full = false, height = 1.95, fog = '#3b2c2a', fogNear = 14, fogFar = 46 } = {}) {
    const cw = 200, chh = full ? 376 : 250;
    const cols = specs.length;
    this.atlas = canvasTex(cw * cols, chh * STATES.length, (ctx) => {
      specs.forEach((sp, i) => STATES.forEach((st, j) => { resetSeed(i * 31 + j); drawPerson(ctx, { ...sp, full }, st, { w: cw, h: chh, x0: i * cw, y0: j * chh }); }));
    });
    this.atlas.anisotropy = 8; this.atlas.generateMipmaps = true;
    const aspect = cw / chh, H = height, W = H * aspect;
    const geo = new THREE.InstancedBufferGeometry();
    const base = new THREE.PlaneGeometry(W, H).translate(0, H / 2, 0);
    geo.index = base.index; geo.attributes.position = base.attributes.position; geo.attributes.uv = base.attributes.uv;
    const n = people.length;
    const off = new Float32Array(n * 3), v = new Float32Array(n), turn = new Float32Array(n), dir = new Float32Array(n), seed = new Float32Array(n), face = new Float32Array(n);
    people.forEach((p, i) => { off.set([p.x, p.y, p.z], i * 3); v[i] = p.v; turn[i] = 1e6; dir[i] = 0; seed[i] = rand() * 6.28; face[i] = p.facing || 0; });
    geo.setAttribute('aOff', new THREE.InstancedBufferAttribute(off, 3));
    geo.setAttribute('aVar', new THREE.InstancedBufferAttribute(v, 1));
    geo.setAttribute('aTurn', new THREE.InstancedBufferAttribute(turn, 1));
    geo.setAttribute('aDir', new THREE.InstancedBufferAttribute(dir, 1));
    geo.setAttribute('aSeed', new THREE.InstancedBufferAttribute(seed, 1));
    geo.setAttribute('aFace', new THREE.InstancedBufferAttribute(face, 1));
    geo.instanceCount = n;
    this.people = people;
    this.material = new THREE.ShaderMaterial({
      uniforms: { map: { value: this.atlas }, uCols: { value: cols }, uRows: { value: STATES.length }, uTime: { value: 0 },
        uCam: { value: new THREE.Vector3() }, uFog: { value: new THREE.Color(fog) }, uFogNear: { value: fogNear }, uFogFar: { value: fogFar }, uDim: { value: 1 } },
      vertexShader: /* glsl */`
        attribute vec3 aOff; attribute float aVar, aTurn, aDir, aSeed, aFace;
        uniform vec3 uCam; uniform float uTime, uCols, uRows;
        varying vec2 vUv; varying float vDist;
        void main(){
          if (distance(uCam, aOff + vec3(0.0, 1.3, 0.0)) < 1.6) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
          vec2 toCam = normalize(uCam.xz - aOff.xz);
          vec3 right = vec3(toCam.y, 0.0, -toCam.x);
          vec3 p = aOff + right * position.x + vec3(0.0, position.y + sin(uTime * 1.3 + aSeed) * 0.012, 0.0);
          vec2 fwd = vec2(-sin(aFace), -cos(aFace));           // facing direction (default -Z)
          bool front = dot(toCam, fwd) > 0.0;
          bool turned = uTime > aTurn;
          float row = front ? (turned ? (aDir < 0.5 ? 1.0 : 2.0) : 0.0) : (turned ? 4.0 : 3.0);
          vec2 cuv = clamp(uv, vec2(0.012), vec2(0.988));
          vUv = vec2((aVar + cuv.x) / uCols, 1.0 - (row + 1.0 - cuv.y) / uRows);
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          vDist = -mv.z;
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */`
        uniform sampler2D map; uniform vec3 uFog; uniform float uFogNear, uFogFar, uDim;
        varying vec2 vUv; varying float vDist;
        void main(){
          vec4 c = texture2D(map, vUv);
          if (c.a < 0.5) discard;
          vec3 col = c.rgb * uDim;
          col = mix(col, uFog, smoothstep(uFogNear, uFogFar, vDist) * 0.55);
          gl_FragColor = vec4(col, 1.0);
        }`,
    });
    this.mesh = new THREE.Mesh(geo, this.material);
    this.mesh.frustumCulled = false;
    this.geo = geo;
  }
  // heads turn to glare at a world point, a wave spreading out from it
  glareAt(target, t0, { speed = 0.045, jitter = 0.35, viewFrom = null } = {}) {
    const turn = this.geo.attributes.aTurn, dir = this.geo.attributes.aDir;
    this.people.forEach((p, i) => {
      const d = Math.hypot(p.x - target.x, p.z - target.z);
      turn.array[i] = t0 + d * speed + rand() * jitter;
      dir.array[i] = target.x < p.x ? 1 : 0;   // seen from the front: screen-right = -X
    });
    turn.needsUpdate = dir.needsUpdate = true;
  }
  resetGlare() { this.geo.attributes.aTurn.array.fill(1e6); this.geo.attributes.aTurn.needsUpdate = true; }
  update(time, camera) { this.material.uniforms.uTime.value = time; this.material.uniforms.uCam.value.copy(camera.position); }
}

// ------------------------------------------------------------------ Cutout (hi-res named 2D character)
export class Cutout {
  constructor(spec, { height = 1.95, state = 'sad', res = 512, full = false, draw = null } = {}) {
    this.spec = { ...spec, full }; this.state = state; this.t = 0; this.extra = draw;
    this.w = res; this.h = Math.round(res * (full ? 1.88 : 1.25));
    this.tex = canvasTex(this.w, this.h, () => {});
    this.canvas = this.tex.userData.canvas; this.ctx = this.canvas.getContext('2d');
    const H = height, W = H * this.w / this.h;
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(W, H).translate(0, H / 2, 0), new THREE.MeshBasicMaterial({ map: this.tex, alphaTest: 0.5, side: THREE.DoubleSide }));
    this.mesh.userData.cutout = this;
    this.animated = ['cry', 'sob', 'talk', 'phone'].includes(state);
    this.facing = 0; this.drawn = null;
    this.redraw();
  }
  set(state) { if (state !== this.state) { this.state = state; this.animated = ['cry', 'sob', 'talk', 'phone'].includes(state); this.drawn = null; } }
  redraw(state = this.state) {
    const c = this.ctx; c.clearRect(0, 0, this.w, this.h);
    drawPerson(c, this.spec, state, { w: this.w, h: this.h, t: this.t });
    if (this.extra) this.extra(c, this.w, this.h, state, this.t);
    this.tex.needsUpdate = true;
  }
  update(dt, camera) {
    this.t += dt;
    const p = this.mesh.getWorldPosition(new THREE.Vector3());
    const dx = camera.position.x - p.x, dz = camera.position.z - p.z;
    this.mesh.visible = this.hidden ? false : Math.hypot(dx, camera.position.y - p.y - 1.3, dz) > 1.6;
    this.mesh.rotation.y = Math.atan2(dx, dz);
    // seen from behind -> back view (keeps a glare if the state is one)
    const fy = this.facing || 0, behind = (dx * -Math.sin(fy) + dz * -Math.cos(fy)) < 0;
    const eff = behind ? (/glare|stare/i.test(this.state) ? 'backGlare' : 'back') : this.state;
    if (eff !== this.drawn || (this.animated && !behind)) { this.drawn = eff; this.redraw(eff); }
  }
}
