// Background life (2026-11-28, user rule): extras are NEVER mannequins. Every background person is a real 3D character
// (same rig + animated face as the cast) doing their own thing, and nobody ever overlaps anybody.
//   const ex = new Extras(studio, { seed: 7, keepOut: [[x0, z0, x1, z1], ...] })
//   ex.group([x, z], 3)                 2-3 friends talking: turn-taking speaker (lip-sync + gestures), listeners nod/react, shared laughs
//   ex.phone([x, z], ry)                scrolling a phone: head down, thumb swipes, smiles/laughs at the screen, glances up now and then
//   ex.lean([x, z], ry, { phone })      leaning on the lockers: arms crossed, looking around (or on the phone)
//   ex.walk([x0, z0], [x1, z1], { speed, pair })   walking a lane (looping); pair = two friends walking + talking side by side
//   ex.dance([x, z], n)                2-4 friends dancing together (party): bounce on the beat, arm swings, hip sway, laughs
//   ex.cup(ch)                         give someone a red party cup (held at the chest, one hand)
//   ex.diner([x, z], ry, { table, mode })   seated at a table (cafeteria / restaurant): hands REALLY on the table (IK, cached),
//                                       mode 'eat' (fork to the mouth, chew, chat between bites) | 'talk' (turn-taking with the
//                                       nearest diner, a hand gesture now and then) | 'drink' (cup sips) | 'phone' (scroll, elbows down)
//                                       table = { y: top height, out: distance from the hips to where the hands rest }
//   ex.react(() => vec3, t0, t1)        everyone within range turns to look at a moving target (Mia walking past), whispers, reacts
//   ex.update(t, dt)                    call every frame BEFORE studio.render
// Spacing: every placement is checked against everyone already placed (min 0.95 m between bodies; group partners ~1.35 m) and
// against keepOut rectangles (the main action lane); a placement that would overlap is nudged, or dropped if it can't fit.
import * as THREE from 'three';
import { motion, ACT } from '../motion.js';
import { PhoneHold } from '../characters/phonehold.js';
import { POSES, applyPose } from '../rig.js';
import { reach } from '../ik.js';
import { toonMat, toonMesh } from '../toon.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const GUY_HAIR = ['short', 'quiff', 'spiky', 'curly', 'buzz', 'short', 'quiff'];
const GIRL_HAIR = ['ponytail', 'bob', 'longStraight', 'wavyLong', 'sideBun', 'softBangs', 'twinTails', 'hime'];
const TOPS = ['#e86a5a', '#4a7ac8', '#5ab08a', '#f2c94c', '#9a6ad0', '#e88ab0', '#3a3f4e', '#f4f1ea', '#2fb3a3', '#f28a2e', '#c8dcea', '#7a5236'];
const OUTERS = ['#9c3b34', '#5b7cab', '#2f7f6f', '#c9b6e4', '#3a3f4e', '#7a1f2b'];
const PANTS = ['#2b3350', '#3a5a8a', '#4a4a52', '#2a2236', '#6a5a4a', '#1d2a44'];
const HAIRC = ['#1d1a22', '#3a2420', '#6b4428', '#c8643a', '#2a1e1a', '#e8c87a', '#4a2a22', '#8a5a3a'];
const OUT_GIRL = ['hoodie', 'knit', 'flannelTee', 'cardiSkirt', 'zipHoodie', 'jacket', 'hoodie'];
const OUT_GUY = ['hoodie', 'teeCrew', 'henley', 'zipHoodie', 'flannelHoodie', 'shirt', 'denimHoodie'];
const PHONE_POSE = { shoulder_R: [-40, 0, 10], elbow_R: [-100, 0, 0], shoulder_L: [-34, 0, -12], elbow_L: [-96, 0, 0], head: [22, 0, 0], neck: [10, 0, 0] };

export class Extras {
  constructor(studio, { seed = 1, keepOut = [], minGap = 1.7, cast = [] } = {}) {
    this.studio = studio; this.s = seed * 9301 + 49297; this.keepOut = keepOut; this.minGap = minGap;
    this.cast = cast;   // main characters: extras keep their distance from them too (placement + walker steering)
    this.people = []; this.groups = []; this.walkers = []; this.reacts = []; this.n = 0;
  }
  rnd() { this.s = (this.s * 16807) % 2147483647; return this.s / 2147483647; }
  pick(a) { return a[Math.floor(this.rnd() * a.length)]; }
  // ---- placement with spacing
  blocked(x, z, r = this.minGap) {
    for (const [x0, z0, x1, z1] of this.keepOut) if (x > x0 - 0.4 && x < x1 + 0.4 && z > z0 - 0.4 && z < z1 + 0.4) return true;
    for (const p of this.people) { if (p.walker) continue; const d = Math.hypot(p.x - x, p.z - z); if (d < (p.kind === 'group' ? Math.max(r, this.minGap) : r)) return true; }
    for (const c of this.cast) { if (!c.root.visible) continue; const d = Math.hypot(c.root.position.x - x, c.root.position.z - z); if (d < this.minGap + 0.3) return true; }
    return false;
  }
  spot(x, z, r) {   // nudge in a small spiral until it fits (or give up)
    for (let k = 0; k < 14; k++) { const a = k * 2.4, d = k * 0.18, xx = x + Math.cos(a) * d, zz = z + Math.sin(a) * d; if (!this.blocked(xx, zz, r)) return [xx, zz]; }
    return null;
  }
  // ---- a random student
  make(girl = this.rnd() < 0.5) {
    let id = 'ex' + (this.n++); while (this.studio.characters?.[id]) id = 'ex' + (this.n++);   /* 2+ Extras in one episode used to reuse ex0.. and freeze the earlier group (2026-12-02 fix) */
    const colors = { hair: this.pick(HAIRC), top: this.pick(TOPS), outer: this.pick(OUTERS), pants: this.pick(PANTS), skirt: this.pick(PANTS), shoe: this.rnd() < 0.5 ? '#f2f2f4' : '#2a2a32', print: '', graphic: this.rnd() < 0.3 ? this.pick(TOPS) : '' };
    const ch = girl ? this.studio.add('girl', { id, hair: this.pick(GIRL_HAIR), outfit: this.pick(OUT_GIRL), colors })
      : this.studio.add('tanner', { id, hair: this.pick(GUY_HAIR), outfit: this.pick(OUT_GUY), colors, buildOverride: { r: 0.36 + this.rnd() * 0.1 } });
    ch.anim = null; ch.autoBlink = false; ch.isExtra = true; ch.girl = girl;
    ch.root.traverse((o) => { if (o.isMesh) o.userData.noCast = true; });   // extras never render into the shadow map (speed; the reference keeps shadows on the cast)
    const m = motion(ch); m.life = 1;
    return ch;
  }
  place(ch, x, z, ry) { ch.rootY = 0; ch.root.position.set(x, 0, z); ch.root.rotation.set(0, ry, 0); }
  ex(ch, name) { const e = (ch.girl ? 'g_' : 'm_') + name; if (ch._e !== e) { ch._e = e; ch.setExpression(e); } }
  // ---- activities
  group([x, z], n = 2) {
    const r = n === 2 ? 0.72 : 0.85, pos = this.spot(x, z, r + this.minGap); if (!pos) return null;   // partners ~1.45 m apart (heads ~1 m wide)
    const g = { members: [], x: pos[0], z: pos[1], speaker: 0, next: 1 + this.rnd() * 2, laughT: -9, seed: this.rnd() * 100 };
    const a0 = this.rnd() * Math.PI * 2;
    for (let i = 0; i < n; i++) {
      const a = a0 + i * Math.PI * 2 / n, ch = this.make(), px = g.x + Math.cos(a) * r, pz = g.z + Math.sin(a) * r;
      this.place(ch, px, pz, Math.atan2(g.x - px, g.z - pz));   // face the group centre
      motion(ch).pose(this.rnd() < 0.5 ? 'relaxed' : 'stand', { snap: true });
      g.members.push(ch); this.people.push({ ch, x: px, z: pz, kind: 'group', g });
    }
    this.groups.push(g); return g;
  }
  phone([x, z], ry = 0) {
    const pos = this.spot(x, z); if (!pos) return null;
    const ch = this.make(); this.place(ch, pos[0], pos[1], ry);
    motion(ch).pose('stand', { snap: true });
    const hold = new PhoneHold(ch, { mode: this.rnd() < 0.75 ? 'scroll' : 'text' });   // mostly one-handed scrolling
    const p = { ch, x: pos[0], z: pos[1], kind: 'phone', hold, seed: this.rnd() * 100 }; this.people.push(p); return p;
  }
  lean([x, z], ry = 0, { phone = false } = {}) {
    const pos = this.spot(x, z); if (!pos) return null;
    const ch = this.make(); this.place(ch, pos[0], pos[1], ry);
    motion(ch).pose(phone ? { ...ACT.stand, spine: [-6, 0, 0] } : { ...ACT.crossArms, spine: [-7, 0, 0], head: [-4, 0, 4] }, { snap: true });
    const hold = phone ? new PhoneHold(ch, { mode: 'scroll' }) : null;
    const p = { ch, x: pos[0], z: pos[1], kind: phone ? 'phone' : 'lean', hold, ry, seed: this.rnd() * 100 }; this.people.push(p); return p;
  }
  // sitting properly on a seat (bench / cafeteria bench / steps): sit pose at the seat height, chatting with a neighbour or on the phone
  sit([x, z], ry = 0, { seat = 0.95, phone = false } = {}) {
    const pos = this.spot(x, z, 1.0); if (!pos) return null;   // side by side on a bench: 1 m
    const ch = this.make(), Lg = ch.p.thigh + ch.p.shin + ch.p.ankleH;
    ch.rootY = seat - Lg; ch.root.position.set(pos[0], ch.rootY, pos[1]); ch.root.rotation.set(0, ry, 0);
    motion(ch).pose({ ...POSES.sit, shoulder_L: [-30, 0, 4], elbow_L: [-50, 0, 0], shoulder_R: [-30, 0, -4], elbow_R: [-50, 0, 0] }, { snap: true });
    const hold = phone ? new PhoneHold(ch, { mode: this.rnd() < 0.6 ? 'scroll' : 'text' }) : null;
    const p = { ch, x: pos[0], z: pos[1], kind: phone ? 'phone' : 'sitChat', hold, ry, seed: this.rnd() * 100 }; this.people.push(p); return p;
  }
  walk(a, b, { speed = 1.05, pair = false, phase = this.rnd() } = {}) {
    const n = pair ? 2 : 1, w = { members: [], a: V(a[0], 0, a[1]), b: V(b[0], 0, b[1]), speed: speed * (0.9 + this.rnd() * 0.2), phase, pair };
    for (let i = 0; i < n; i++) { const ch = this.make(); w.members.push(ch); this.people.push({ ch, walker: true, kind: 'walk', w }); }
    this.walkers.push(w); return w;
  }
  dance([x, z], n = 3, { bpm = 118 } = {}) {
    const r = n === 2 ? 0.75 : 0.9, pos = this.spot(x, z, r + this.minGap); if (!pos) return null;
    const g = { members: [], x: pos[0], z: pos[1], bpm, seed: this.rnd() * 100, styles: [] };
    const a0 = this.rnd() * Math.PI * 2;
    for (let i = 0; i < n; i++) {
      const a = a0 + i * Math.PI * 2 / n, ch = this.make(), px = g.x + Math.cos(a) * r, pz = g.z + Math.sin(a) * r;
      this.place(ch, px, pz, Math.atan2(g.x - px, g.z - pz)); motion(ch).pose('stand', { snap: true });
      g.members.push(ch); g.styles.push(Math.floor(this.rnd() * 4)); this.people.push({ ch, x: px, z: pz, kind: 'dance', g, i, ry: Math.atan2(g.x - px, g.z - pz) });
    }
    this.dancers = this.dancers || []; this.dancers.push(g); return g;
  }
  cup(ch, color = '#d8262e') {
    const g = new THREE.Group(), m = new THREE.MeshToonMaterial({ color });
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.07, 0.22, 14), m); c.position.y = 0.11; g.add(c);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.102, 0.102, 0.03, 14), new THREE.MeshToonMaterial({ color: '#f4f4f4' })); rim.position.y = 0.205; g.add(rim);
    ch.J.wrist_R.add(g); g.position.set(0, -0.12, 0.07); ch.cupProp = g;
    const m2 = motion(ch); m2.pose({ ...(m2.base || ACT.stand), shoulder_R: [-26, 0, -8], elbow_R: [-92, 0, 0] }, { snap: true }); m2.handsFree = false;
    return g;
  }
  diner([x, z], ry = 0, { seat = 0.95, table = { y: 1.75, out: 0.5 }, mode = null } = {}) {
    const ch = this.make(), Lg = ch.p.thigh + ch.p.shin + ch.p.ankleH;
    ch.rootY = seat - Lg; ch.root.position.set(x, ch.rootY, z); ch.root.rotation.set(0, ry, 0);
    mode = mode || this.pick(['eat', 'eat', 'talk', 'talk', 'drink', 'phone']);
    const base = { ...POSES.sit, spine: [6, 0, 0] };
    motion(ch).pose(base, { snap: true });
    const p = { ch, x, z, kind: 'diner', mode, ry, table, base, seed: this.rnd() * 100, hold: mode === 'phone' ? new PhoneHold(ch, { mode: this.rnd() < 0.6 ? 'scroll' : 'text' }) : null };
    // the plate / cup in front of them (props are part of the person: they move with the scene)
    const f = V(Math.sin(ry), 0, Math.cos(ry)), front = V(x, table.y + 0.01, z).addScaledVector(f, table.out + 0.25);
    if (mode === 'write') { const nb = toonMesh(new THREE.BoxGeometry(0.62, 0.03, 0.44), toonMat(this.pick(['#f6f4ee', '#fdf3c8', '#e8f0fa'])), { outlineScale: 0.4 }); nb.position.copy(front).add(V(0, 0.01, 0)).addScaledVector(f, -0.12); nb.rotation.y = ry + (this.rnd() - 0.5) * 0.3; this.studio.scene.add(nb); p.props = [nb];
      const pen = toonMesh(new THREE.CylinderGeometry(0.012, 0.012, 0.18, 6), toonMat('#2a4ad0'), { outlineScale: 0.3 }); ch.J.wrist_R.add(pen); pen.position.set(0, -0.1, 0.06); pen.rotation.x = 1.2; }
    else if (mode !== 'phone') { const tr = toonMesh(new THREE.BoxGeometry(0.8, 0.05, 0.55), toonMat(this.pick(['#e86a4a', '#4a7ac8', '#5ab08a', '#f2c94c'])), { outlineScale: 0.4 }); tr.position.copy(front); tr.rotation.y = ry; this.studio.scene.add(tr);
      const food = toonMesh(new THREE.SphereGeometry(0.13, 10, 8), toonMat(this.pick(['#8a5a3a', '#e8c48a', '#6ab84a', '#d8584a'])), { outlineScale: 0.4 }); food.scale.y = 0.6; food.position.copy(front).add(V(0, 0.08, 0)); this.studio.scene.add(food); p.props = [tr, food]; }
    if (mode === 'eat') { const fk = toonMesh(new THREE.BoxGeometry(0.025, 0.22, 0.012), toonMat('#d8dde4'), { outlineScale: 0.3 }); ch.J.wrist_R.add(fk); fk.position.set(0, -0.12, 0.05); fk.rotation.x = 1.2; }
    if (mode === 'drink') { const c = toonMesh(new THREE.CylinderGeometry(0.08, 0.065, 0.22, 12), toonMat(this.pick(['#f4f1ea', '#e86a5a', '#7fd0e8'])), { outlineScale: 0.4 }); ch.J.wrist_R.add(c); c.position.set(0, -0.14, 0.06); }
    this.people.push(p); return p;
  }
  // solve (once) the IK poses a diner cycles between - hands ON the table, a hand at the mouth, a small gesture
  _dinerPoses(p) {
    const ch = p.ch; ch.root.updateMatrixWorld(true);
    const f = V(Math.sin(p.ry), 0, Math.cos(p.ry)), L = V(f.z, 0, -f.x), hip = V(p.x, 0, p.z);
    const on = (sd, out = p.table.out, wide = 0.3) => hip.clone().addScaledVector(f, out).addScaledVector(L, sd === 'L' ? wide : -wide).setY(p.table.y + 0.04);
    const solve = (tg) => { const pose = JSON.parse(JSON.stringify(p.base)); for (const [sd, v] of Object.entries(tg)) reach(ch, sd, v, pose, { iters: 260 }); applyPose(ch.J, p.base); return pose; };
    const hd = head(ch), R = ch.p.headR, mouth = hd.clone().add(V(0, -R * 0.62, 0)).addScaledVector(f, R * 1.05).addScaledVector(L, -R * 0.15);
    p.P = { rest: solve({ L: on('L'), R: on('R') }), bite: solve({ L: on('L'), R: mouth }), gest: solve({ L: on('L'), R: hip.clone().addScaledVector(f, p.table.out * 0.9).addScaledVector(L, -0.38).setY(p.table.y + 0.38) }) };
  }
  react(target, t0, t1, { range = 7, exprG = 'starry', exprM = 'stunned' } = {}) { this.reacts.push({ target, t0, t1, range, exprG, exprM }); }

  // ---- per frame
  // speed (2026-11-29): only draw extras the camera can actually see (+ never in the shadow pass). Call right before render.
  cull(camera, { margin = 2.4 } = {}) {
    camera.updateMatrixWorld(); const fr = new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    const sp = new THREE.Sphere();
    for (const p of this.people) { const ch = p.ch; if (p.forceHidden) { ch.root.visible = false; if (p.hold) p.hold.visible = false; if (p.props) for (const pr of p.props) pr.visible = false; continue; }
      sp.center.copy(ch.root.position).add(V(0, 2.2, 0)); sp.radius = margin; const vis = fr.intersectsSphere(sp); ch.root.visible = vis; if (p.hold) p.hold.visible = vis;   /* the phone goes with its owner (hidden phones fell to the world origin) */
      if (p.props) for (const pr of p.props) pr.visible = vis || fr.intersectsSphere(new THREE.Sphere(pr.position, 0.6)); }
  }
  update(t, dt = 1 / 24) {
    // conversations: turn-taking, nods, gestures, shared laughs
    for (const g of this.groups) {
      if (t > g.next) { g.speaker = (g.speaker + 1 + Math.floor(this.rnd() * (g.members.length - 1))) % g.members.length; g.next = t + 1.6 + this.rnd() * 2.4; if (this.rnd() < 0.3) g.laughT = t; }
      const laughing = t - g.laughT < 1.3;
      g.members.forEach((ch, i) => {
        const m = motion(ch), talking = i === g.speaker && !laughing, sp = g.members[g.speaker];
        m.talk(talking ? 0.7 : 0.12); m.lookAt(talking ? null : head(sp));
        ch.lipSync = talking ? Math.max(0, Math.sin(t * 11 + i) * 0.5 + Math.sin(t * 17.3 + i * 2) * 0.35) : null;
        if (talking && ((t * 0.6 + i) % 3) < 0.05) m.gesture(this.rnd() < 0.5 ? 'explain' : 'explain2', { hold: 0.9 });
        if (laughing && ((t * 2 + i) % 1) < 0.05) m.gesture({ chest: [10, 0, 0], head: [8, 0, i % 2 ? 6 : -6] }, { hold: 0.3 });
        this.ex(ch, laughing ? 'laugh' : talking ? 'talk' : ((t * 0.3 + i + g.seed) % 3 < 1.2 ? 'smile' : 'neutral'));
      });
    }
    // phone scrollers / leaners
    for (const p of this.people) {
      const ch = p.ch, m = motion(ch);
      if (p.kind === 'phone') {
        const cyc = (t * 0.23 + p.seed) % 1, look = cyc > 0.82;                     // every few seconds: glance up from the phone
        p.hold.look = !look; p.hold.update(t, dt); if (look) m.lookAt(null);
        const fun = Math.sin(t * 0.5 + p.seed * 3);
        this.ex(ch, look ? 'neutral' : fun > 0.75 ? 'laugh' : fun > 0.3 ? 'smile' : 'neutral');
      } else if (p.kind === 'diner') {
        if (!p.P) this._dinerPoses(p);
        const mate = p.mate ?? (p.mate = (() => { let best = null, bd = 2.2; for (const q of this.people) { if (q === p || q.kind !== 'diner') continue; const d = Math.hypot(q.x - p.x, q.z - p.z); if (d < bd) { bd = d; best = q; } } return best; })());
        const mix = (a, b, w) => { const o = {}; for (const k in a) o[k] = a[k].map((v, i) => v + ((b[k] || a[k])[i] - v) * w); return o; };
        const sm = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
        let pose = p.P.rest, talking = false, look = mate ? head(mate.ch) : null;
        if (p.mode === 'eat' || p.mode === 'drink') {   // bite / sip every ~5 s, chew, chat in between
          const per = p.mode === 'eat' ? 4.6 : 6.0, k = ((t + p.seed) % per) / per, up = sm(k / 0.12) * (1 - sm((k - 0.22) / 0.12));
          pose = mix(p.P.rest, p.P.bite, up);
          if (k < 0.3) look = V(p.x, p.table.y, p.z).addScaledVector(V(Math.sin(p.ry), 0, Math.cos(p.ry)), p.table.out + 0.25);
          const chew = k > 0.22 && k < 0.42; ch.lipSync = chew ? Math.max(0, Math.sin(t * 9 + p.seed)) * 0.25 : null;
          talking = k > 0.5 && Math.floor((t + p.seed) / per) % 2 === 0;
        } else if (p.mode === 'talk') {
          talking = Math.floor(t / 2.3 + p.seed) % 2 === 0;
          const g = talking ? Math.max(0, Math.sin((t + p.seed) * 1.3)) : 0; pose = mix(p.P.rest, p.P.gest, sm(g * 1.4) * 0.8);
        } else if (p.mode === 'write') {   // taking notes: the pen hand scribbles, eyes down at the notebook, glances up at the front now and then
          const up = Math.sin((t + p.seed) * 0.31) > 0.75; pose = { ...p.P.rest, elbow_R: p.P.rest.elbow_R.map((v, i) => v + (i === 0 && !up ? Math.sin(t * 9 + p.seed) * 4 : 0)), shoulder_R: p.P.rest.shoulder_R.map((v, i) => v + (i === 2 && !up ? Math.sin(t * 4.5 + p.seed) * 3 : 0)) };
          look = up ? (p.lookFront || null) : V(p.x, p.table.y, p.z).addScaledVector(V(Math.sin(p.ry), 0, Math.cos(p.ry)), p.table.out);
        } else if (p.mode === 'phone') { p.hold.update(t, dt); look = null; }
        if (p.mode !== 'phone') m.pose(pose);
        if (talking) { m.talk(0.5); ch.lipSync = Math.max(0, Math.sin(t * 11 + p.seed) * 0.5 + Math.sin(t * 17.3 + p.seed) * 0.3); } else m.talk(0.05);
        if (p.mode !== 'phone') m.lookAt(look);
        const fun = Math.sin(t * 0.55 + p.seed);
        this.ex(ch, p.mode === 'phone' ? (fun > 0.6 ? 'laugh' : 'smile') : fun > 0.75 ? 'laugh' : talking ? 'talk' : fun > 0 ? 'smile' : 'neutral');
      } else if (p.kind === 'sitChat') {   // seated: talks to whoever sits nearest, laughs now and then
        if (!p.mate) { let best = null, bd = 9; for (const q of this.people) { if (q === p || q.walker) continue; const d = Math.hypot(q.ch.root.position.x - ch.root.position.x, q.ch.root.position.z - ch.root.position.z); if (d < bd) { bd = d; best = q; } } p.mate = best && bd < 2.2 ? best.ch : null; }
        const talking = Math.floor(t / 2.3 + p.seed) % 2 === 0; m.talk(talking ? 0.6 : 0.1); ch.lipSync = talking ? Math.max(0, Math.sin(t * 11 + p.seed) * 0.5) : null;
        m.lookAt(p.mate ? head(p.mate) : null); this.ex(ch, Math.sin(t * 0.6 + p.seed) > 0.7 ? 'laugh' : talking ? 'talk' : 'smile');
      } else if (p.kind === 'lean') {
        const cyc = Math.floor(t / 2.3 + p.seed);
        if (cyc !== p.cyc) { p.cyc = cyc; const a = p.ry + (this.rnd() - 0.5) * 2.2; p.look = V(ch.root.position.x + Math.sin(a) * 4, 2.4, ch.root.position.z + Math.cos(a) * 4); }
        m.lookAt(p.look); this.ex(ch, Math.sin(t * 0.4 + p.seed) > 0.6 ? 'smile' : 'neutral');
      }
    }
    // dancers: on the beat - knees bounce, hips sway, arms swing / pump / sway overhead, friends face each other and laugh
    for (const g of this.dancers || []) {
      const beat = t * g.bpm / 60;
      g.members.forEach((ch, i) => {
        const m = motion(ch), st = g.styles[i], b = beat + i * 0.13 + g.seed, ph = b * Math.PI * 2, sw = Math.sin(ph / 2), bo = Math.abs(Math.sin(ph / 2));
        ch.rootY = -0.07 * bo;
        const A = st === 0 ? { shoulder_L: [-40 - 25 * sw, 0, 20], elbow_L: [-90, 0, 0], shoulder_R: [-40 + 25 * sw, 0, -20], elbow_R: [-90, 0, 0] }         // arms swinging at the chest
          : st === 1 ? { shoulder_L: [-150 + 12 * sw, 0, 30], elbow_L: [-20, 0, 0], shoulder_R: [-30, 0, -10], elbow_R: [-80, 0, 0] }                        // one hand up, waving
          : st === 2 ? { shoulder_L: [-30, 0, 12 + 10 * bo], elbow_L: [-70, 0, 0], shoulder_R: [-30, 0, -12 - 10 * bo], elbow_R: [-70, 0, 0] }               // groove, elbows out
          : { shoulder_L: [-120 + 30 * bo, 0, 40], elbow_L: [-40, 0, 0], shoulder_R: [-120 + 30 * bo, 0, -40], elbow_R: [-40, 0, 0] };                       // both hands up on the drop
        m.pose({ ...A, spine: [0, 8 * sw, 4 * sw], chest: [4 * bo, 0, -3 * sw], head: [-6 * bo + 3, 6 * Math.sin(ph / 4), 0], hip_L: [-12 * bo, 0, 0], hip_R: [-12 * bo, 0, 0], knee_L: [22 * bo, 0, 0], knee_R: [22 * bo, 0, 0] });
        m.lookAt(head(g.members[(i + 1) % g.members.length])); ch.lipSync = null; m.talk(0);
        this.ex(ch, Math.sin(t * 0.7 + i * 2 + g.seed) > 0.4 ? 'laugh' : 'happy');
      });
    }
    // walkers: back and forth along their lane, gait from motion.walk
    for (const w of this.walkers) {
      const L = w.a.distanceTo(w.b), per = 2 * L / w.speed, ph = ((t / per + w.phase) % 1), fwd = ph < 0.5, k = fwd ? ph * 2 : 2 - ph * 2;
      const pos = w.a.clone().lerp(w.b, k), dir = (fwd ? w.b.clone().sub(w.a) : w.a.clone().sub(w.b)).normalize(), side = V(dir.z, 0, -dir.x);
      // local avoidance: anyone within 1.5 m ahead pushes the walker sideways (smoothly), like people stepping round each other
      let push = 0;
      const obst = [...this.people.filter((q) => !q.walker).map((q) => q.ch), ...this.cast.filter((c) => c.root.visible), ...this.walkers.filter((o) => o !== w).flatMap((o) => o.members)];
      for (const o of obst) { const op = o.root.position, rel = V(op.x - pos.x, 0, op.z - pos.z), ahead = rel.dot(dir), lat = rel.dot(side);
        if (ahead > -0.8 && ahead < 2.4 && Math.abs(lat) < 1.6) push += (lat >= 0 ? -1 : 1) * (1.6 - Math.abs(lat)) * (1 - Math.max(0, ahead) / 2.4); }
      w.off = (w.off || 0) + (THREE.MathUtils.clamp(push, -1.6, 1.6) - (w.off || 0)) * Math.min(1, dt * 3);
      pos.addScaledVector(side, w.off);
      w.members.forEach((ch, i) => {
        const p = pos.clone().addScaledVector(side, w.pair ? (i ? 0.68 : -0.68) : 0);   // friends walking side by side ~1.35 m apart
        ch.rootY = 0; ch.root.position.set(p.x, 0, p.z); ch.root.rotation.set(0, Math.atan2(dir.x, dir.z), 0);
        const m = motion(ch); m.walk(w.speed);
        if (w.pair) { const talking = Math.floor(t / 2.1 + i) % 2 === 0; m.talk(talking ? 0.6 : 0.1); ch.lipSync = talking ? Math.max(0, Math.sin(t * 12 + i) * 0.6) : null; m.lookAt(head(w.members[1 - i])); this.ex(ch, talking ? 'talk' : 'smile'); }
        else { m.lookAt(null); this.ex(ch, 'neutral'); }
      });
    }
    // reactions to a passing main character: heads turn, faces react, neighbours whisper
    for (const r of this.reacts) {
      if (t < r.t0 || t > r.t1) continue;
      const tg = r.target();
      for (const p of this.people) {
        if (p.walker) continue;
        const d = Math.hypot(p.ch.root.position.x - tg.x, p.ch.root.position.z - tg.z);
        if (d < r.range) { motion(p.ch).lookAt(tg); motion(p.ch).talk(0); p.ch.lipSync = null; this.ex(p.ch, p.ch.girl ? r.exprG : r.exprM); }
      }
    }
  }
}
function head(ch) { ch.root.updateMatrixWorld(true); return ch.J.head.localToWorld(V(0, ch.p.headR * 0.92, 0)); }
