// Acting toolkit (2026-11-29). ONE place for hands + body placement so episodes never hand-type arm angles or work out
// left/right themselves (the cause of the crossed arms, floating hands and arms-in-the-body we kept shipping).
//
//   import { Hands, side, fwd, jw, spot, both, setRoot } from '../acting.js';
//   const H = new Hands();                 // one per episode
//   H.cut();                               // call on EVERY shot change (fresh IK solve, no carried-over twisted arms)
//   H.to(ch, basePose, { L: spot.hang(ch, 'L'), R: spot.pocket(ch, 'R') })   // hands ON real things, solved by IK
//   H.to(ch, base, both(ch, center, 0.32))  // two hands on a prop (a stick, a plate, a steering wheel), correct sides
//   H.miss(ch, 'R')                        // how far the hand ended from its target (m): > 0.08 = floating -> flagged
//   setRoot(ch, x, y, z, ry)               // ALWAYS use this (keeps root.position.y == rootY; a mismatch moved a phone 1 m)
//
// Sides come from the RIG (chest-local +X is the character's LEFT for every rig), never from world axes.
import * as THREE from 'three';
import { emoteTarget } from './fx/emote.js';
import { reach, handPos } from './ik.js';
import { motion, ACT } from './motion.js';
import { applyPose } from './rig.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export function jw(ch, joint, off = [0, 0, 0]) { ch.root.updateMatrixWorld(true); return ch.J[joint].localToWorld(V(...off)); }
// world direction of the character's own LEFT / RIGHT and FORWARD, read off the chest bone (works sitting, lying, turned)
export function side(ch, sd = 'L') { const o = jw(ch, 'chest'), x = jw(ch, 'chest', [1, 0, 0]).sub(o).normalize(); return sd === 'L' ? x : x.negate(); }
export function fwd(ch) { const o = jw(ch, 'chest'), up = jw(ch, 'chest', [0, 1, 0]).sub(o).normalize(); return side(ch, 'L').cross(up).normalize(); }   // forward = left x up (independent of the bone's z axis)
export function setRoot(ch, x, y, z, ry = 0, rx = 0) { ch.rootY = y; ch.root.position.set(x, y, z); ch.root.rotation.set(rx, ry, 0); }
export function sitRoot(ch, x, seat, z, ry = 0) { const Lg = ch.p.thigh + ch.p.shin + ch.p.ankleH; setRoot(ch, x, seat - Lg, z, ry); }
export function headCenter(ch) { return jw(ch, 'head', [0, ch.p.headR * 0.92, 0]); }

// named places a hand can rest - all on the character's own body, correct side by construction
// 2026-11-29: a target the arm can't reach would leave the hand hovering in the air - hang it naturally instead
export function reachable(ch, sd, tg, slack = 1.06) { ch.root.updateMatrixWorld(true); const sh = ch.J['shoulder_' + sd].getWorldPosition(new THREE.Vector3()), L = (ch.p.upperArm + ch.p.foreArm) * slack;
  const base = sh.distanceTo(tg) > L ? spot.hang(ch, sd) : tg, em = emoteTarget(ch, sd, base);   // resting hands act the emotion (fx/emote.js)
  return em !== base && sh.distanceTo(em) <= L ? em : base; }
export const spot = {
  // relaxed at the side: hung from the SHOULDER by the real arm length (the old hip-based spot was out of reach on long-legged rigs)
  // = where the rig's OWN relaxed standing pose puts the hand (measured once per character, in root space): reachable on every rig
  hang: (ch, sd) => { const k = '_hang' + sd; if (!ch[k]) ch[k] = restHand(ch, sd); ch.root.updateMatrixWorld(true); return ch.root.localToWorld(ch[k].clone()); },
  pocket: (ch, sd) => jw(ch, 'spine', [(sd === 'L' ? 1 : -1) * 0.13, ch.p.pelvisH * 0.3, ch.p.shoulderX * 0.95]),   // hoodie front pocket
  hip: (ch, sd) => jw(ch, 'hip_' + sd, [(sd === 'L' ? 1 : -1) * ch.p.shoulderX * 1.15, 0.18, 0]),                 // hand on hip
  knee: (ch, sd) => jw(ch, 'knee_' + sd, [0, ch.p.legR * 1.6 + 0.08, 0.05]),                                    // resting on the knee (seated)
  belly: (ch, sd) => jw(ch, 'spine', [(sd === 'L' ? 1 : -1) * 0.22, 0.03, ch.p.shoulderX * 1.0]),                // folded on the belly (lying / waiting)
  chest: (ch, sd) => jw(ch, 'chest', [(sd === 'L' ? 1 : -1) * 0.15, 0.1, ch.p.shoulderX * 1.15]),               // hand to the chest
  neckBack: (ch, sd) => jw(ch, 'head', [(sd === 'L' ? 1 : -1) * ch.p.headR * 0.5, -ch.p.headR * 0.55, -ch.p.headR * 0.55]),   // rubbing the back of the neck
  headScratch: (ch, sd) => jw(ch, 'head', [(sd === 'L' ? 1 : -1) * ch.p.headR * 0.55, ch.p.headR * 0.35, -ch.p.headR * 0.55]),
  hairSide: (ch, sd) => jw(ch, 'head', [(sd === 'L' ? 1 : -1) * ch.p.headR * 0.78, ch.p.headR * 0.75, ch.p.headR * 0.3]),
  // a real wave: arm raised out to the side, elbow bent, forearm up, the hand swinging side to side.  phase = time * speed (rad)
  wave: (ch, sd, phase = 0, amp = 0.24) => { const sh = jw(ch, 'shoulder_' + sd), S = side(ch, sd), U = new THREE.Vector3(0, 1, 0), F = fwd(ch), L = ch.p.upperArm + ch.p.foreArm;
    return sh.addScaledVector(S, L * 0.72 + (ch.p.headR > 0.45 ? 0.12 : 0)).addScaledVector(U, L * 0.5).addScaledVector(F, L * 0.22).addScaledVector(S, Math.sin(phase) * amp).addScaledVector(U, Math.abs(Math.cos(phase)) * amp * 0.25); },   // well clear of a big head + hair
};
function restHand(ch, sd) {   // measure the hand in the relaxed stand pose (then put the joints back exactly as they were)
  const saved = new Map(); for (const k in ch.J) saved.set(k, ch.J[k].quaternion.clone());
  applyPose(ch.J, { ...ACT.stand, ...ACT.relaxed }); ch.root.updateMatrixWorld(true);
  const p = ch.root.worldToLocal(handPos(ch, sd)); p.x += (sd === 'L' ? 1 : -1) * 0.03;   // a hair outward: never brushing the thigh
  for (const [k, q] of saved) ch.J[k].quaternion.copy(q); ch.root.updateMatrixWorld(true);
  return p;
}
// a resting hand drifts a centimetre or two (never welded to a point): slow organic noise per character + side
export function fidget(ch, sd, tg, amp = 0.018) { if (ch.isExtra || ch.noFidget || globalThis.__classic) return tg.clone();   /* classic: no hand drift */ const t = performance.now() * 0, m = motion(ch), T = m.t || 0, o = (sd === 'L' ? 1.3 : 2.9) + (ch.root.id % 7);
  const n = (f, k) => Math.sin(T * f + o * k) * 0.65 + Math.sin(T * f * 2.37 + o * k * 1.9) * 0.35; void t; return tg.clone().add(new THREE.Vector3(n(0.6, 1) * amp, n(0.47, 2) * amp * 0.6, n(0.53, 3) * amp)); }
// both hands on a held thing: left hand on the character's left of the centre, right on the right
export function both(ch, center, halfWidth = 0.3, { up = 0, out = 0 } = {}) {
  const L = side(ch, 'L'), F = fwd(ch);
  return { L: center.clone().addScaledVector(L, halfWidth).addScaledVector(F, out).add(V(0, up, 0)), R: center.clone().addScaledVector(L, -halfWidth).addScaledVector(F, out).add(V(0, up, 0)) };
}
// a point in front of the chest at a comfortable holding height (clear of the big chibi head)
export function holdPoint(ch, dist = 0.42, drop = 0) { const c = jw(ch, 'chest', [0, 0.05, ch.p.shoulderX * 1.15]).addScaledVector(fwd(ch), dist).add(V(0, -drop, 0)); const hc = headCenter(ch); if (c.y > hc.y - ch.p.headR * 1.4) c.y = hc.y - ch.p.headR * 1.4; return c; }

export class Hands {
  constructor() { this.cache = new Map(); this.targets = new Map(); }
  cut() { this.cache.clear(); }
  forget(ch) { this.cache.delete(ch); }
  to(ch, base, targets, { iters } = {}) {
    const prev = this.cache.get(ch), pose = { ...base }, ex = motion(ch).extra;
    // solve with the torso as it will really be drawn (base + breathing/look-at turn from last frame), then hand motion the base torso back
    if (ex) for (const k of ['spine', 'chest']) pose[k] = (base[k] || [0, 0, 0]).map((v, i) => v + ex[k][i]);
    for (const sd of Object.keys(targets)) if (prev?.['shoulder_' + sd]) { pose['shoulder_' + sd] = [...prev['shoulder_' + sd]]; pose['elbow_' + sd] = [...prev['elbow_' + sd]]; }
    for (const [sd, tg0] of Object.entries(targets)) { const tg = fidget(ch, sd, tg0); reach(ch, sd, tg, pose, { iters: iters ?? (prev ? 45 : 220) }); this.targets.set(ch.root.uuid + sd, tg.clone()); }
    for (const k of ['spine', 'chest']) pose[k] = base[k] ? [...base[k]] : undefined; for (const k of ['spine', 'chest']) if (pose[k] === undefined) delete pose[k];
    const m = motion(ch); m.holding = { ...(m.holding || {}) }; for (const sd of Object.keys(targets)) m.holding[sd] = true;   // reset each frame by the scene (m.holding = {})
    if (m.walkSpeed > 0.05) { m.postReach = { ...(m.postReach || {}) }; for (const [sd, tg] of Object.entries(targets)) m.postReach[sd] = tg.clone(); }
    this.cache.set(ch, pose); motion(ch).pose(pose); return pose;
  }
  miss(ch, sd) { const tg = this.targets.get(ch.root.uuid + sd); return tg ? handPos(ch, sd).distanceTo(tg) : 0; }
  // the frame checker reads this: every (character, side) that was given a target this frame
  entries() { return [...this.targets.entries()]; }
  frame() { this.targets.clear(); }   // call at the start of each frame
}
