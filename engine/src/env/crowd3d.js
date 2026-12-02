// 3D crowd: hundreds of real 3D people (same construction as the named cast) drawn with instancing.
// Every body variant is baked once from createPerson() into three rigid parts:
//   lower (hips+legs, static), upper (torso+arms, can twist round the spine), head (sphere, hair, face).
// Faces come from an expression atlas (drawn with the same Face system); heads/torsos turn to glare.
//   const crowd = new Crowd3D(people, { posture: 'sit' })   people: [{ x, y, z, variant, hair, face, facing, cry }]
//   scene.add(crowd.group); crowd.glareAt(vec3, t0); crowd.update(t)
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { createPerson, buildHair, CAST } from '../characters/person.js';
import { Face, FACE_STYLES, faceShell } from '../face.js';
import { toonMat, outlineMat, rand, resetSeed, canvasTex, DETAIL } from '../toon.js';
import { POSES, applyPose, fitShins } from '../rig.js';

// ---------------------------------------------------------------- crowd body variants (funeral clothes)
export const CROWD_VARIANTS = {
  suitTie:    { build: 'male',   outfit: 'suit', colors: { top: '#262a38', shirt: '#f2f2f0', tie: '#1b1d26', pants: '#262a38', shoe: '#141418' }, hair: ['short', 'spiky', 'buzz', 'curly', 'short'], faces: ['m', 'm', 'ring'] },
  suitRed:    { build: 'male',   outfit: 'suit', colors: { top: '#2e3242', shirt: '#f2f2f0', tie: '#8c2b3a', pants: '#2e3242', shoe: '#141418' }, hair: ['short', 'spiky', 'curly'], faces: ['m', 'ring'] },
  suitTall:   { build: 'tall',   outfit: 'suit', colors: { top: '#1f2230', shirt: '#e8eef4', tie: null, pants: '#1f2230', shoe: '#141418', open: true }, hair: ['short', 'buzz', 'baldRing'], faces: ['m'] },
  bigSuit:    { build: 'big',    outfit: 'suit', colors: { top: '#2b2b33', shirt: '#f2f2f0', tie: '#3a3a48', pants: '#2b2b33', shoe: '#141418' }, hair: ['buzz', 'baldRing', 'short'], faces: ['m', 'old'] },
  dress:      { build: 'female', outfit: 'dress', skirtLen: 0.6, colors: { top: '#1d1c24', shoe: '#14141a' }, hair: ['long', 'bob', 'longPart', 'ponytail', 'lowBun'], faces: ['f', 'fa', 'fa2'] },
  dressNavy:  { build: 'mother', outfit: 'dress', skirtLen: 0.65, colors: { top: '#262d44', shoe: '#14141a', necklace: '#f4f1ea' }, hair: ['bob', 'lowBun', 'longPart', 'bun'], faces: ['f', 'fa'] },
  cardigan:   { build: 'female', outfit: 'cardigan', skirtLen: 0.62, colors: { top: '#3a3442', shirt: '#e6e2ea', skirt: '#24222a', shoe: '#14141a' }, hair: ['long', 'bob', 'ponytail'], faces: ['fa', 'fa2', 'f'] },
  elderF:     { build: 'elder',  outfit: 'cardigan', skirtLen: 0.85, colors: { top: '#2e2a34', shirt: '#e8e2ea', skirt: '#24222a', shoe: '#14141a' }, hair: ['perm', 'bun'], faces: ['old', 'oldG'] },
  elderM:     { build: 'elder',  outfit: 'suit', colors: { top: '#2f2b2a', shirt: '#eeeeea', tie: '#5a1f2a', pants: '#2f2b2a', shoe: '#141418' }, hair: ['baldRing', 'buzz'], faces: ['old', 'oldG'] },
  swimM:      { build: 'male',   outfit: 'jacket', colors: { top: '#178e9b', accent: '#ffffff', pants: '#1d2a44', shoe: '#f2f2f4', print: 'SWIM' }, hair: ['short', 'buzz', 'spiky'], faces: ['m', 'ring'] },
  swimF:      { build: 'female', outfit: 'jacket', colors: { top: '#178e9b', accent: '#ffffff', pants: '#1d2a44', shoe: '#f2f2f4', print: 'SWIM' }, hair: ['ponytail', 'bob', 'long'], faces: ['fa', 'fa2'] },
  studentM:   { build: 'male',   outfit: 'tee', colors: { top: '#1f2029', pants: '#2a2c38', shoe: '#1a1a20' }, hair: ['spiky', 'curly', 'short', 'buzz'], faces: ['ring', 'm'] },
  studentHood:{ build: 'stocky', outfit: 'hoodie', colors: { top: '#2b2e3a', pants: '#2a3348', shoe: '#e8e8ee' }, hair: ['curly', 'spiky', 'short'], faces: ['ring', 'm'] },
  // school crowd: clothes baked white, coloured per person (p.top / p.bottom), like the reference's rainbow crowd
  kidTeeM:    { build: 'male',   outfit: 'tee', tint: true, colors: { top: '#ffffff', pants: '#ffffff', shoe: '#eeeeee' }, hair: ['spiky', 'curly', 'short', 'buzz', 'short'], faces: ['ring', 'm'] },
  kidHoodM:   { build: 'stocky', outfit: 'hoodie', tint: true, colors: { top: '#ffffff', topDark: '#d9d9d9', pants: '#ffffff', shoe: '#eeeeee' }, hair: ['curly', 'spiky', 'short'], faces: ['ring', 'm'] },
  kidTeeF:    { build: 'female', outfit: 'tee', tint: true, colors: { top: '#ffffff', pants: '#ffffff', shoe: '#eeeeee' }, hair: ['ponytail', 'bob', 'long', 'longPart'], faces: ['fa', 'fa2', 'f'] },
  kidSkirtF:  { build: 'female', outfit: 'teeSkirt', skirtLen: 0.55, tint: true, colors: { top: '#ffffff', skirt: '#ffffff', shoe: '#eeeeee' }, hair: ['ponytail', 'bob', 'long', 'bun'], faces: ['fa', 'fa2', 'f'] },
  kidJacketF: { build: 'femaleTall', outfit: 'jacket', tint: true, colors: { top: '#ffffff', accent: '#ffffff', pants: '#ffffff', shoe: '#eeeeee' }, hair: ['long', 'ponytail', 'bob'], faces: ['fa', 'f'] },
};
export const SCHOOL_TOPS = ['#e2493c', '#f28a2e', '#f2c94c', '#43a85a', '#2fb3a3', '#3f7fd6', '#7b5cc4', '#f4f4f2', '#e86aa0', '#2b2e3a'];
export const SCHOOL_BOTTOMS = ['#2f4f8f', '#253055', '#3a3a44', '#5f86d4', '#2b2b33', '#6b5a48'];

// face atlas: styles x expressions
const FACE_SET = {
  m:    { eyeType: 'dot', eyeR: 0.09, eyeX: 0.26, browLen: 0.13, mouthW: 0.11 },
  ring: { eyeType: 'ring', eyeR: 0.11, eyeX: 0.25, mouthW: 0.1 },
  f:    { eyeType: 'dot', eyeR: 0.095, eyeX: 0.27, lashes: true, blushDefault: 0.3 },
  fa:   { eyeType: 'anime', irisDark: '#2a1d1a', irisLight: '#7a5440', lashes: true, eyeR: 0.088, eyeX: 0.28, blushDefault: 0.35 },
  fa2:  { eyeType: 'anime', irisDark: '#1a2a3a', irisLight: '#4a7ab0', lashes: true, eyeR: 0.088, eyeX: 0.28, blushDefault: 0.35 },
  old:  { eyeType: 'dot', eyeR: 0.075, eyeX: 0.26, wrinkles: true, mouthW: 0.09 },
  oldG: { eyeType: 'dot', eyeR: 0.075, eyeX: 0.26, wrinkles: true, mouthW: 0.09, glasses: '#4a4450' },
};
export const CROWD_EXPR = {
  sad:     { eyes: 'open', brows: 'worried', mouth: 'frown' },
  cry:     { eyes: 'closed', brows: 'worried', mouth: 'frown', tears: true },
  neutral: { eyes: 'half', brows: 'worried', mouth: 'flat' },
  glare:   { eyes: 'half', brows: 'angry', mouth: 'flat' },
  stare:   { eyes: 'wide', brows: 'angry', mouth: 'frown' },
  shocked: { eyes: 'wide', brows: 'raised', mouth: 'o' },
  blink:   { eyes: 'closed', brows: 'worried', mouth: 'frown' },
  laugh:   { eyes: 'happy', brows: 'raised', mouth: 'laugh' },
  ooh:     { eyes: 'wide', brows: 'raised', mouth: 'O' },
  smile:   { eyes: 'open', brows: 'raised', mouth: 'smile' },
  happyBlink: { eyes: 'closed', brows: 'raised', mouth: 'smile' },
};
const FACE_KEYS = Object.keys(FACE_SET), EXPR_KEYS = Object.keys(CROWD_EXPR);
const HAIR_STYLES = ['short', 'spiky', 'buzz', 'curly', 'baldRing', 'long', 'bob', 'longPart', 'ponytail', 'lowBun', 'bun', 'perm'];
export const CROWD_HAIR_COLORS = ['#1d1a22', '#2b211c', '#4a3022', '#6b4428', '#c79a52', '#8c3a22', '#151318', '#3a2a24', '#e0c27a'];
export const CROWD_GREY_HAIR = ['#c9c9cf', '#a9a9b2', '#dedede'];

let ATLAS = null;
function faceAtlas() {
  if (ATLAS) return ATLAS;
  const cell = 256, cols = EXPR_KEYS.length, rows = FACE_KEYS.length;
  const tex = canvasTex(cell * cols, cell * rows, (ctx) => {
    FACE_KEYS.forEach((fk, r) => {
      const st = { eyeX: 0.27, eyeY: -0.16, eyeR: 0.1, browY: 0.08, browLen: 0.12, mouthY: -0.46, mouthW: 0.11, blushX: 0.48, blushY: -0.36, blushDefault: 0, lashes: false, skin: '#f1f1ee', ...FACE_SET[fk] };
      const f = new Face(st);
      EXPR_KEYS.forEach((ek, c) => { f.set(CROWD_EXPR[ek]); ctx.drawImage(f.canvas, c * cell, r * cell, cell, cell); });
    });
  });
  tex.generateMipmaps = true; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.anisotropy = 8;
  ATLAS = { tex, cols, rows };
  return ATLAS;
}

// ---------------------------------------------------------------- baking
const tmpM = new THREE.Matrix4();
function piecesOf(mesh, rel) {
  // one geometry per material group, transformed into `rel` space, non-indexed with position/normal/uv
  const out = [];
  const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
  const base = mesh.geometry;
  const m = tmpM.copy(rel).multiply(mesh.matrixWorld);
  const groups = Array.isArray(mesh.material) && base.groups.length ? base.groups : [{ start: 0, count: base.index ? base.index.count : base.attributes.position.count, materialIndex: 0 }];
  for (const gr of groups) {
    let g = base.clone();
    if (g.index && Array.isArray(mesh.material)) g.setIndex(Array.from(base.index.array.slice(gr.start, gr.start + gr.count)));
    g = g.index ? g.toNonIndexed() : g;
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    if (!g.attributes.normal) g.computeVertexNormals();
    g.clearGroups(); g.applyMatrix4(m);
    out.push({ geo: g, mat: mats[gr.materialIndex] || mats[0] });
  }
  return out;
}
const matKey = (m) => `${m.type}|${m.color?.getHexString()}|${m.map?.uuid || ''}|${m.side}|${m.gradientMap?.uuid || ''}`;
function bake(root, rel, skip) {
  const buckets = new Map();
  root.traverse(o => {
    if (!o.isMesh || o.userData.isOutline || skip(o)) return;
    if (o.material && (o.material.transparent || o.material.opacity < 1)) return;
    for (const p of piecesOf(o, rel)) {
      const k = matKey(p.mat); if (!buckets.has(k)) buckets.set(k, { mat: p.mat, geos: [] });
      buckets.get(k).geos.push(p.geo);
    }
  });
  return [...buckets.values()].map(b => {
    const geo = mergeGeometries(b.geos, false);
    let hull = geo.clone(); hull.deleteAttribute('uv'); hull.deleteAttribute('normal'); hull = mergeVertices(hull, 1e-4); hull.computeVertexNormals();
    const mat = b.mat.clone(); if (mat.map) mat.map = b.mat.map;
    return { geo, hull, mat };
  });
}
const isUnder = (o, anc) => { for (let p = o; p; p = p.parent) if (p === anc) return true; return false; };

const BAKED = new Map();
function bakeVariant(key, posture) {
  const id = key + '|' + posture;
  if (BAKED.has(id)) return BAKED.get(id);
  const V = CROWD_VARIANTS[key];
  DETAIL.k = 0.4;
  const ch = createPerson({ id: 'crowd_' + key, ...V, hair: 'none' });
  ch.anim = null; ch.basePose = posture === 'sit' ? { ...POSES.sit, shoulder_L: [-30, 0, -4], shoulder_R: [-30, 0, 4], elbow_L: [-50, 0, 0], elbow_R: [-50, 0, 0] } : POSES.idle;
  ch.rootY = 0; if (posture === 'sit') fitShins(ch, 0.95);   // bleacher/stool seats are built 0.95 above the feet applyPose(ch.J, ch.basePose); ch.update(0.016); ch.update(0.016);
  ch.root.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(ch.root.matrixWorld).invert();
  const J = ch.J;
  // articulated bake (2026-11-26): legs and arms are separate rigid parts that swing on their joints,
  // so crowd members can walk and gesture (was: one rigid lower + one rigid upper -> nobody could move)
  const lower = bake(ch.root, inv, o => isUnder(o, J.spine) || isUnder(o, J.hip_L) || isUnder(o, J.hip_R) || o.name === 'faceShell');
  const legL = bake(J.hip_L, inv, o => o.name === 'faceShell'), legR = bake(J.hip_R, inv, o => o.name === 'faceShell');
  const upper = bake(J.spine, inv, o => isUnder(o, J.head) || isUnder(o, J.shoulder_L) || isUnder(o, J.shoulder_R) || o.name === 'faceShell');
  const armL = bake(J.shoulder_L, inv, o => o.name === 'faceShell'), armR = bake(J.shoulder_R, inv, o => o.name === 'faceShell');
  const jp = (j) => { const v = new THREE.Vector3(); j.getWorldPosition(v); return v; };
  const piv = { legL: jp(J.hip_L), legR: jp(J.hip_R), armL: jp(J.shoulder_L), armR: jp(J.shoulder_R) };
  const pivot = new THREE.Vector3(); J.spine.getWorldPosition(pivot);
  const headM = J.head.matrixWorld.clone();       // head joint in root space (root is at origin)
  const legLen = ch.p.thigh + ch.p.shin + ch.p.ankleH;
  DETAIL.k = 1;
  const v = { lower, upper, legL, legR, armL, armR, piv, pivot, headM, legLen, headR: ch.p.headR, spec: V };
  BAKED.set(id, v);
  return v;
}
let HEADS = null;
function bakeHeads() {
  if (HEADS) return HEADS;
  DETAIL.k = 0.45;
  const ch = createPerson({ id: 'crowd_head', build: 'male', outfit: 'tee', hair: 'none', colors: { top: '#888' } });
  ch.root.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(ch.J.head.matrixWorld).invert();
  const head = bake(ch.J.head, inv, o => o.name === 'faceShell');
  const shellMesh = ch.J.head.getObjectByName('faceShell');
  const shell = piecesOf(shellMesh, inv)[0].geo;
  const R = ch.p.headR;
  const ballMesh = ch.J.head.children.find(c => c.isMesh);
  // hair: build each style once in white so instance colours tint it (ink lines stay dark)
  const hair = {};
  for (const st of HAIR_STYLES) {
    const g = new THREE.Group(); const holder = new THREE.Group(); holder.position.copy(ballMesh.position); g.add(holder);
    buildHair(holder, R, st, { hair: '#ffffff', hairDark: '#b9b9c2', hairLight: '#ffffff', hairLine: '#00000066', skin: '#f1f1ee', accent: '#e8507a' });
    g.updateMatrixWorld(true);
    hair[st] = bake(g, new THREE.Matrix4(), () => false);
  }
  DETAIL.k = 1;
  HEADS = { head, shell, hair, R };
  return HEADS;
}

// ---------------------------------------------------------------- the crowd
export class Crowd3D {
  constructor(people, { posture = 'sit', seatY = 0.95, seed = 7, minGap = null } = {}) {
    // spacing (2026-11-28): never let two crowd members stand inside each other's personal space (sitters on a bench may be closer)
    const gap = minGap ?? (posture === 'sit' ? 1.0 : 1.5), keep = [];
    for (const p of people) { if (p.walk) { keep.push(p); continue; } if (keep.every((q) => q.walk || Math.hypot(q.x - p.x, q.z - p.z) >= gap)) keep.push(p); }
    people.length = 0; people.push(...keep);
    this.people = people; this.posture = posture; this.seatY = seatY;
    this.group = new THREE.Group(); this.group.name = 'crowd3d';
    this.meshes = [];
    const H = bakeHeads(), atlas = faceAtlas();
    resetSeed(seed);
    // resolve per-person choices
    people.forEach((p, i) => {
      const V = CROWD_VARIANTS[p.variant];
      p.hair = p.hair || V.hair[Math.floor(rand() * V.hair.length)];
      p.face = p.face || V.faces[Math.floor(rand() * V.faces.length)];
      const elder = p.variant.startsWith('elder');
      p.hairColor = p.hairColor || (elder ? CROWD_GREY_HAIR : CROWD_HAIR_COLORS)[Math.floor(rand() * (elder ? 3 : CROWD_HAIR_COLORS.length))];
      p.expr = p.expr || (p.cry ? 'cry' : rand() < 0.55 ? 'sad' : 'neutral');
      p.seed = rand() * 100; p.turnT = 1e9; p.yawTarget = 0; p.idx = i; p.visible = p.visible ?? true;
      p.tone = 0.88 + rand() * 0.14;
      p.top = p.top || SCHOOL_TOPS[Math.floor(rand() * SCHOOL_TOPS.length)]; p.bottom = p.bottom || SCHOOL_BOTTOMS[Math.floor(rand() * SCHOOL_BOTTOMS.length)];
    });
    // instanced parts per variant
    this.parts = [];                       // { kind: 'lower'|'upper'|'head'|'hair'|'face', mesh, list: [person], ... }
    const byVariant = {};
    people.forEach(p => (byVariant[p.variant] ||= []).push(p));
    const mkInst = (geo, mat, list, outline = true) => {
      const m = new THREE.InstancedMesh(geo, mat, list.length); m.frustumCulled = false; this.group.add(m);
      let o = null;
      if (outline) { o = new THREE.InstancedMesh(geo.userData.hull || geo, outlineMat(1), list.length); o.frustumCulled = false; o.renderOrder = -1; this.group.add(o); }
      return { m, o };
    };
    for (const vk in byVariant) {
      const list = byVariant[vk], B = bakeVariant(vk, posture);
      list.forEach(p => { p.B = B; });
      for (const kind of ['lower', 'upper', 'legL', 'legR', 'armL', 'armR']) for (const part of B[kind]) {
        part.geo.userData.hull = part.hull;
        const { m, o } = mkInst(part.geo, part.mat, list);
        const white = part.mat.color && part.mat.color.getHex() === 0xffffff && B.spec.tint;
        const topish = kind === 'upper' || kind === 'armL' || kind === 'armR';
        list.forEach((p, k) => m.setColorAt(k, white ? new THREE.Color(topish ? p.top : p.bottom).multiplyScalar(p.tone) : new THREE.Color(p.tone, p.tone, p.tone)));
        this.parts.push({ kind, m, o, list });
      }
    }
    // heads (shared), hair per style, faces
    for (const part of H.head) { part.geo.userData.hull = part.hull; const { m, o } = mkInst(part.geo, part.mat, people); this.parts.push({ kind: 'head', m, o, list: people }); }
    const byHair = {}; people.forEach(p => (byHair[p.hair] ||= []).push(p));
    for (const st in byHair) for (const part of H.hair[st]) {
      part.geo.userData.hull = part.hull;
      const mat = part.mat.clone(); mat.color.set('#ffffff');
      const { m, o } = mkInst(part.geo, mat, byHair[st]);
      const base = part.mat.color;   // white / light grey in the bake -> keep the shading ratio
      byHair[st].forEach((p, k) => m.setColorAt(k, new THREE.Color(p.hairColor).multiply(base)));
      this.parts.push({ kind: 'head', m, o, list: byHair[st] });
    }
    // face shell with atlas lookup
    const shellGeo = H.shell.clone();
    const cell = new THREE.InstancedBufferAttribute(new Float32Array(people.length * 2), 2); shellGeo.setAttribute('aCell', cell);
    const faceMat = new THREE.ShaderMaterial({
      uniforms: { map: { value: atlas.tex }, uGrid: { value: new THREE.Vector2(atlas.cols, atlas.rows) } },
      transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2,
      vertexShader: `attribute vec2 aCell; uniform vec2 uGrid; varying vec2 vUv;
        void main(){ vUv = vec2((aCell.x + uv.x) / uGrid.x, 1.0 - (aCell.y + 1.0 - uv.y) / uGrid.y);
          gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }`,
      fragmentShader: `uniform sampler2D map; varying vec2 vUv; void main(){ vec4 c = texture2D(map, vUv); if (c.a < 0.02) discard; gl_FragColor = c; }`,
    });
    this.face = new THREE.InstancedMesh(shellGeo, faceMat, people.length); this.face.frustumCulled = false; this.face.renderOrder = 2; this.group.add(this.face);
    this.cellAttr = cell;
    this.parts.push({ kind: 'head', m: this.face, o: null, list: people });
    for (const pt of this.parts) { if (pt.m.instanceColor) pt.m.instanceColor.needsUpdate = true; }
    this.update(0);
  }

  // glare: a wave of heads (and torsos) turning to look at `target`, spreading from it
  glareAt(target, t0, { speed = 0.035, jitter = 0.35, expr = 'glare' } = {}) {
    for (const p of this.people) {
      const d = Math.hypot(p.x - target.x, p.z - target.z);
      p.turnT = t0 + d * speed + rand() * jitter; p.glareExpr = rand() < 0.2 ? 'stare' : expr;
      p.target = target.clone();
    }
  }
  resetGlare() { for (const p of this.people) { p.turnT = 1e9; p.target = null; } }
  // hide people by seat key ('side,row,k') for one shot (camera cheats)
  setHidden(keys = []) { this.hidden = new Set(keys); }
  setExpr(fn) { for (const p of this.people) { const e = fn(p); if (e) p.expr = e; } }

  // walkers never pass through the lens: call with the camera's world position each frame (refcam.applyCut does)
  setCamera(worldPos) { this.camLocal = this.group.worldToLocal(worldPos.clone()); }
  update(t) {
    if (this.motion) for (const p of this.people) this.motion(p, t);
    const M = new THREE.Matrix4(), U = new THREE.Matrix4(), Hm = new THREE.Matrix4(), R = new THREE.Matrix4(), T1 = new THREE.Matrix4(), T2 = new THREE.Matrix4(), S = new THREE.Matrix4();
    const zero = new THREE.Matrix4().makeScale(0, 0, 0);
    const per = new Map();
    for (const p of this.people) {
      const B = p.B;
      const baseYaw = Math.PI + (p.facing || 0);            // crowd faces -Z by default
      const y = (p.y ?? (this.posture === 'sit' ? (p.seatY ?? this.seatY) - B.legLen : (p.floorY ?? 0))) + (p.hop ? Math.max(0, Math.sin(t * 9 + p.seed)) * p.hop : 0);
      // walk cycle / chat gestures: p.walk = { speed (m/s) } is set by a motion fn that also moves p.x/p.z; p.chat = true -> talking hands
      const wph = p.walk ? (p.walkDist ?? t * (p.walk.speed || 1.1)) * 4.2 + p.seed : 0, sw = p.walk ? Math.sin(wph) : 0;
      const bob = p.walk ? Math.abs(Math.cos(wph)) * 0.035 : 0;
      M.makeRotationY(baseYaw).setPosition(p.x, y + bob, p.z);
      // turning: total yaw towards the target, split between torso (<=55deg) and head
      let yaw = 0, k = 0;
      if (p.target && t > p.turnT) {
        k = Math.min(1, (t - p.turnT) / 0.35); k = k * k * (3 - 2 * k);
        let want = Math.atan2(p.target.x - p.x, p.target.z - p.z) - baseYaw;
        want = Math.atan2(Math.sin(want), Math.cos(want));
        yaw = want * k;
      }
      const torsoYaw = THREE.MathUtils.clamp(yaw * 0.45, -0.95, 0.95), headYaw = THREE.MathUtils.clamp(yaw - torsoYaw, -1.75, 1.75);
      const breath = Math.sin(t * 1.4 + p.seed) * 0.012, sob = p.expr === 'cry' && !p.target ? Math.max(0, Math.sin(t * 9 + p.seed)) * 0.02 : 0;
      T1.makeTranslation(B.pivot.x, B.pivot.y, B.pivot.z); T2.makeTranslation(-B.pivot.x, -B.pivot.y, -B.pivot.z);
      R.makeRotationY(torsoYaw);
      S.makeScale(1, 1 + breath * 0.5 + sob, 1);
      U.copy(M).multiply(T1).multiply(R).multiply(S).multiply(T2);
      const hs = B.headR / 0.5;
      const nod = (p.expr === 'cry' && !p.target ? 0.22 : 0.02) + Math.sin(t * 0.7 + p.seed) * 0.025 + sob * 2;
      Hm.copy(U).multiply(B.headM).multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(nod * (1 - k) - 0.05 * k, headYaw, Math.sin(t * 0.5 + p.seed) * 0.05))).multiply(new THREE.Matrix4().makeScale(hs, hs, hs));
      const vis = p.visible && !(this.hidden && this.hidden.has(p.key)) && (!this.visibleIf || this.visibleIf(p, t));
      if (vis && p.walk && this.camLocal && Math.hypot(p.x - this.camLocal.x, p.z - this.camLocal.z) < (this.camHideR || 2.2)) { per.set(p, null); }
      const swing = (piv, ang, base, roll = 0) => base.clone().multiply(new THREE.Matrix4().makeTranslation(piv.x, piv.y, piv.z)).multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(ang, 0, roll))).multiply(new THREE.Matrix4().makeTranslation(-piv.x, -piv.y, -piv.z));
      const legA = sw * 0.55, armA = -sw * 0.45;
      let armLA = armA, armRA = -armA, armRZ = 0;
      if (p.chat && !p.walk) { const c = Math.sin(t * 2.3 + p.seed * 3); armRA = -0.5 - 0.35 * Math.max(0, c); armRZ = 0.15 * Math.sin(t * 3.1 + p.seed); armLA = -0.12 * Math.max(0, -c); }
      if (per.has(p)) { per.set(p, { lower: zero, upper: zero, head: zero, legL: zero, legR: zero, armL: zero, armR: zero }); continue; }
      per.set(p, vis ? { lower: M.clone(), upper: U.clone(), head: Hm.clone(),
        legL: swing(B.piv.legL, legA, M), legR: swing(B.piv.legR, -legA, M), armL: swing(B.piv.armL, armLA, U), armR: swing(B.piv.armR, armRA, U, armRZ) }
        : { lower: zero, upper: zero, head: zero, legL: zero, legR: zero, armL: zero, armR: zero });
      // face cell
      let e = p.target && t > p.turnT + 0.12 ? p.glareExpr : p.expr;
      if (p.chat && !p.target) e = Math.sin(t * 6 + p.seed * 5) > 0.2 ? 'laugh' : 'smile';
      if (!p.target && e !== 'cry' && ((t * 0.37 + p.seed) % 4.1) < 0.12) e = 'blink';
      this.cellAttr.setXY(p.idx, EXPR_KEYS.indexOf(e), FACE_KEYS.indexOf(p.face));
    }
    for (const pt of this.parts) {
      pt.list.forEach((p, k) => { const mm = per.get(p)[pt.kind]; pt.m.setMatrixAt(k, mm); if (pt.o) pt.o.setMatrixAt(k, mm); });
      pt.m.instanceMatrix.needsUpdate = true; if (pt.o) pt.o.instanceMatrix.needsUpdate = true;
    }
    this.cellAttr.needsUpdate = true;
  }
}
