// MOTION ENGINE (2026-11-26) - acting that never feels stiff. Built from the 24 fps study of the user's reference:
//   * gestures SNAP: rest -> hand-on-head took 4 frames (0.17 s) with a fast start and an ease-out settle (+ tiny
//     overshoot). Ours used to blend over 0.5-1 s and then freeze. Here every joint chases its target through a
//     critically-damped-ish spring (zeta 0.7, rise ~0.15 s) -> snappy, overshoot-free-looking, never linear.
//   * holds are NEVER frozen: in the reference the per-frame change of a held pose never dropped to 0 (0.65-1.5 vs
//     10-18 during the move). Layered on top: breathing, weight shift, head drift, and "busy hands" (a hand on the
//     head keeps rubbing, an arm at rest sways).
//   * talking = head nods/tilts driven by the speech envelope, plus small accent beats on stressed words.
//   * look-at with a lead: eyes first (face engine), then head 2-3 frames later, then chest.
// Usage: const m = motion(ch); m.pose('crossArms'); m.gesture('scratchHead', { hold: 1.2 }); m.talk(level); m.lookAt(vec3)
// The character's `anim` must be null while Motion drives it (walk/run still use the Character anims; Motion resumes after).
import * as THREE from 'three';
import { emoteTorso, emoCat } from './fx/emote.js';
import { POSES, JOINTS, applyPose } from './rig.js';
let reachFn = null; export function setReach(fn) { reachFn = fn; }   // ik.js registers reach() (no import cycle)

const D2R = Math.PI / 180;
// extra everyday poses the reference uses constantly (degrees, same conventions as rig.js POSES)
export const ACT = {
  stand: { ...POSES.idle },
  relaxed: { shoulder_L: [4, 0, 6], shoulder_R: [4, 0, -6], elbow_L: [-14, 0, 0], elbow_R: [-14, 0, 0], head: [4, 0, 3] },
  handsFront: { shoulder_L: [-28, 0, -10], shoulder_R: [-28, 0, 10], elbow_L: [-62, 0, 0], elbow_R: [-62, 0, 0] },          // fidgety hands together
  explain: { shoulder_R: [-42, 0, -12], elbow_R: [-70, 0, 0], shoulder_L: [-20, 0, 8], elbow_L: [-35, 0, 0] },              // talking hand out
  explain2: { shoulder_L: [-42, 0, 12], elbow_L: [-70, 0, 0], shoulder_R: [-20, 0, -8], elbow_R: [-35, 0, 0] },
  scratchHead: { shoulder_R: [-150, 0, -35], elbow_R: [-110, 0, 0], head: [6, 0, -8], chest: [0, 0, 4] },
  handChin: { shoulder_R: [-55, 0, 10], elbow_R: [-135, 0, 0], shoulder_L: [-30, -60, 0], elbow_L: [-95, 0, 0], head: [-6, 0, 10] },
  crossArms: { ...POSES.crossArms },
  shrug: { ...POSES.shrug },
  facepalm: { ...POSES.facepalm },
  point: { shoulder_R: [-88, 0, -6], elbow_R: [-4, 0, 0], head: [0, -6, 0] },
  wave: { shoulder_R: [30, 0, -140], elbow_R: [0, 0, -25], head: [0, 0, -6] },
  handsUp: { shoulder_L: [-20, 0, 70], shoulder_R: [-20, 0, -70], elbow_L: [-80, 0, 0], elbow_R: [-80, 0, 0], head: [-6, 0, 0] },   // "whoa"
  flinch: { chest: [-8, 0, 0], head: [-14, 0, 0], shoulder_L: [-30, 0, 30], shoulder_R: [-30, 0, -30], elbow_L: [-100, 0, 0], elbow_R: [-100, 0, 0] },
  shiver: { ...POSES.shiver },
  // in bed (lying on the back; arms by the sides / gripping the blanket edge on the chest)
  lieRest: { shoulder_L: [0, 0, 8], shoulder_R: [0, 0, -8] },
  lieGrip: { shoulder_L: [-28, 0, -4], shoulder_R: [-28, 0, 4], elbow_L: [-62, 0, 0], elbow_R: [-62, 0, 0], head: [6, 0, 0] },   // fists on the chest, not the chin
  lieTense: { shoulder_L: [-30, 0, -6], shoulder_R: [-30, 0, 6], elbow_L: [-75, 0, 0], elbow_R: [-75, 0, 0], chest: [-8, 0, 0], head: [-10, 0, 0], hip_L: [-10, 0, 0], hip_R: [-10, 0, 0], knee_L: [18, 0, 0], knee_R: [18, 0, 0] },
  sitUpBed: { hip_L: [-88, 0, 4], hip_R: [-88, 0, -4], spine: [-6, 0, 0], shoulder_L: [-10, 0, 12], shoulder_R: [-10, 0, -12], elbow_L: [-20, 0, 0], elbow_R: [-20, 0, 0] },
  sitUpTired: { hip_L: [-88, 0, 4], hip_R: [-88, 0, -4], spine: [14, 0, 0], chest: [8, 0, 0], head: [12, 0, 6], shoulder_L: [-6, 0, 8], shoulder_R: [-30, 0, -10], elbow_R: [-60, 0, 0] },
};

export class Motion {
  constructor(ch, { stiff = 26, damp = 0.7, life = 1 } = {}) {
    this.ch = ch; this.J = ch.J; this.stiff = stiff; this.damp = damp; this.life = life;
    this.cur = {}; this.vel = {}; this.target = {}; this.base = { ...ACT.stand };
    this.keys = JOINTS.filter((k) => k !== 'root');   // root = placement, owned by the scene
    for (const k of this.keys) { this.cur[k] = [0, 0, 0]; this.vel[k] = [0, 0, 0]; }
    this.layers = [];             // timed gestures { pose, t0, t1, ramp }
    this.t = 0; this.talkLvl = 0; this.talkPhase = 0; this.look = null; this.headLook = [0, 0];
    this.ph = Math.random() * 10;
    this.busy = 1;                // secondary "busy hands" amount
    this.breath = 1; this.breathRate = 1;   // heavy breathing: raise both
    this.snapNext = true;         // first frame: no spring-in from the T pose
    this.listenLvl = 0; this.handsFree = true; this.beatT = 0.6 + Math.random(); this.nodT = 1 + Math.random() * 2; this.beatSide = Math.random() < 0.5 ? 'R' : 'L';
    ch.motion = this;
    ch.dynamics.push({ update: (dt) => { if (this.ch.anim == null) this.update(dt); } });
  }
  // ---- API
  pose(p, { snap = false } = {}) { this.base = typeof p === 'string' ? ACT[p] || POSES[p] : p; if (snap) this.snapNext = true; return this; }
  gesture(p, { hold = 1.0, at = this.t } = {}) { const pose = typeof p === 'string' ? ACT[p] || POSES[p] : p; this.layers.push({ pose, t0: at, t1: at + hold }); return this; }
  clearGestures() { this.layers.length = 0; return this; }
  talk(level) { this.talkLvl = level; return this; }
  listen(level = 0.6) { this.listenLvl = level; return this; }   // the other person is talking: small nods / tilts
  lookAt(v) {   /* accepts a Vector3 or [x,y,z]; a NaN/undefined target used to turn the whole skeleton NaN (character vanished) - now ignored with a warning */
    if (Array.isArray(v)) v = new THREE.Vector3(...v);
    if (v && !(Number.isFinite(v.x) && Number.isFinite(v.y) && Number.isFinite(v.z))) { if (!this._badLook) console.warn('motion.lookAt: bad target ignored for', this.ch?.id, v); this._badLook = true; v = null; }
    this.look = v ? v.clone() : null; return this;
  }
  // walking gait (2026-11-26): the scene moves the root; this layers a stride cycle ON TOP of the sprung pose (never lagged),
  // eased in/out over ~0.25 s so starts/stops never pop. speed in m/s (0 = stop). Root bob + counter-swinging arms + hip sway.
  walk(speed = 1.2) { this.walkSpeed = speed; return this; }
  // ---- per frame
  update(dt) {
    if (!(dt > 0)) dt = 1 / 24;
    this.t += dt;
    const t = this.t, S = Math.sin, ph = this.ph;
    // 1) target = base + active gesture layers (latest wins, per joint)
    const tgt = {};
    for (const k of this.keys) tgt[k] = (this.base[k] || [0, 0, 0]).slice();
    this.layers = this.layers.filter((L) => t < L.t1 + 0.5);
    for (const L of this.layers) if (t >= L.t0 && t < L.t1) for (const k in L.pose) if (tgt[k]) tgt[k] = L.pose[k].slice();
    const base0 = { spine: tgt.spine.slice(), chest: tgt.chest.slice() };   // (to report what life/talk/look add on top - see this.extra)
    // 2) life: breathing, weight shift, idle drift, busy hands (never a frozen frame)
    const a = this.life; this.brPh = (this.brPh || 0) + dt * 1.9 * this.breathRate; const br = S(this.brPh + ph) * this.breath;
    const add = (k, x, y, z) => { tgt[k][0] += x * a; tgt[k][1] += y * a; tgt[k][2] += z * a; };
    add('chest', br * 1.4, 0, S(t * 0.47 + ph) * 1.2);
    add('spine', 0, S(t * 0.33 + ph) * 1.6, S(t * 0.41 + ph) * 0.8);
    add('head', S(t * 0.83 + ph) * 1.6, S(t * 0.52 + ph * 1.3) * 3.2, S(t * 0.37 + ph) * 1.6);
    add('shoulder_L', br * 1.2, 0, br * 1.3); add('shoulder_R', br * 1.2, 0, -br * 1.3);
    // ALIVE layer (2026-11-29, user: "no stiffness, ever"): a person is never frozen - an organic weight shift onto one leg and
    // back every few seconds (hips roll + the torso counters), slow head tilts / settles, a fuller breath in the chest + shoulders.
    // Layered noise (3 incommensurate sines per channel) so it never loops visibly. this.alive scales it (1 = cast, 0 = off).
    const al = globalThis.__classic ? 0 : (this.alive ?? 1) * a,   /* __classic (2026-12-01, user: kill the rules added after the 'feel everything your crush felt' video; keep the framing) */
     _al = 0, N = (f, o) => S(t * f + ph * o) * 0.6 + S(t * f * 2.31 + ph * o * 1.7 + 1.3) * 0.28 + S(t * f * 4.7 + ph * o * 2.9 + 2.1) * 0.12;
    if (al > 0.01) {
      const ws = N(0.19, 1.0), seated = (tgt.hip_L?.[0] ?? 0) < -45;   // seated: no hip roll, a gentler lean
      add('spine', N(0.13, 2.2) * 2.2 * al, N(0.17, 2.7) * 3.0 * al, (seated ? 1.2 : 3.4) * ws * al);
      add('chest', br * 1.4 * al, N(0.21, 3.1) * 2.2 * al, -(seated ? 0.8 : 2.2) * ws * al);
      add('head', N(0.29, 1.4) * 3.2 * al, N(0.23, 4.3) * 4.5 * al, (N(0.27, 5.1) * 3.6 + ws * 2.0) * al);
      add('neck', N(0.31, 2.6) * 1.5 * al, N(0.26, 3.3) * 1.8 * al, 0);
      add('shoulder_L', br * 1.4 * al, 0, 0); add('shoulder_R', br * 1.4 * al, 0, 0);
      if (!seated && tgt.hip_L && tgt.hip_R) { add('hip_L', 0, 0, -2.2 * ws * al); add('hip_R', 0, 0, -2.2 * ws * al); add('knee_L', Math.max(0, ws) * 5 * al, 0, 0); add('knee_R', Math.max(0, -ws) * 5 * al, 0, 0); }
    }
    // 2b) BEATS (2026-11-30): word-timed acting gestures (fx/beats.js) - head/neck/torso only, so IK'd hands stay put (torso is compensated via this.extra)
    if (this.beat) for (const k in this.beat) if (tgt[k]) { const g = this.beat[k]; tgt[k][0] += g[0]; tgt[k][1] += g[1]; tgt[k][2] += g[2]; }
    // 2c) EMOTE (2026-11-30): the body acts the face (fx/emote.js) - laugh rocks + bounces, nervous hunches, sad slumps, shy dips...
    if (this.emote !== false && !globalThis.__noemote && this.ch.expression) { const ch = this.ch; if (ch._emoName !== ch.expression) { ch._emoName = ch.expression; ch._emoCat = emoCat(ch.expression); }
      const E = emoteTorso(ch._emoCat, t, t - (ch._exprAt ?? -9), ph), s = (this.emoteAmt ?? 1) * (this.alive ?? 1) > 0 ? (this.emoteAmt ?? 1) : 0;
      if (E && s) for (const k in E) if (tgt[k]) { tgt[k][0] += E[k][0] * s; tgt[k][1] += E[k][1] * s; tgt[k][2] += E[k][2] * s; } }
    const handUp = (s) => (tgt['shoulder_' + s][0] < -100);                 // a hand up at the head keeps rubbing
    if (!globalThis.__classic) for (const s of ['L', 'R']) {   /* classic: no busy-hand rub / idle elbow sway */
      const sg = s === 'L' ? 1 : -1;
      if (handUp(s)) { add('elbow_' + s, S(t * 9 + ph) * 6 * this.busy, 0, 0); add('shoulder_' + s, 0, 0, sg * S(t * 9 + ph) * 3 * this.busy); }
      else add('elbow_' + s, S(t * 0.7 + ph + sg) * 2.5, 0, 0);
    }
    // 3) talking: nods on the envelope + accents
    if (this.talkLvl > 0.02) {
      this.talkPhase += dt * (6 + this.talkLvl * 5);
      const n = this.talkLvl;
      add('head', S(this.talkPhase) * 4 * n, S(this.talkPhase * 0.5) * 3 * n, S(this.talkPhase * 0.7) * 2.5 * n);
      add('chest', S(this.talkPhase * 0.5) * 1.5 * n + 2.5 * n, 0, 0);   // + a slight lean in while talking
      add('spine', 0, S(this.talkPhase * 0.23) * 2.2 * n, 0);            // weight shift / turn into the words
      // hand beats (reference: a palm-up, a hand to the chest, an open hand) every ~1.4-2.6 s, alternating hands, small + snappy
      this.beatT -= dt;
      if (this.beatT <= 0 && this.handsFree && !this.layers.some((L) => t < L.t1 && !L.beat)) {
        this.beatT = 1.4 + Math.random() * 1.2; const sd = this.beatSide = this.beatSide === 'R' ? 'L' : 'R', g = sd === 'R' ? -1 : 1, kind = Math.floor(Math.random() * 4);
        const P = kind === 0 ? { ['shoulder_' + sd]: [-34, 0, g * 8], ['elbow_' + sd]: [-78, 0, 0] }                          // palm-up at the chest
          : kind === 1 ? { ['shoulder_' + sd]: [-42, 0, g * -6], ['elbow_' + sd]: [-104, 0, 0] }                                 // hand to own chest
          : kind === 2 ? { shoulder_L: [-26, 0, 14], elbow_L: [-58, 0, 0], shoulder_R: [-26, 0, -14], elbow_R: [-58, 0, 0] }     // both hands open a little
          : { ['shoulder_' + sd]: [-48, 0, g * 4], ['elbow_' + sd]: [-40, 0, 0], head: [-3, 0, g * 3] };                        // small point / gesture toward them
        this.layers.push({ pose: P, t0: t, t1: t + 0.55 + Math.random() * 0.5, beat: true });
      }
    }
    if (this.listenLvl > 0.02 && this.talkLvl < 0.15) {   // listening: an occasional nod (2 dips) or a small head tilt
      this.nodT -= dt;
      if (this.nodT <= 0) { this.nodT = 1.8 + Math.random() * 2.2; this.nodAt = t; this.nodKind = Math.random() < 0.7 ? 'nod' : 'tilt'; }
      const k = t - (this.nodAt ?? -9);
      if (k < 0.6) { const env = Math.sin(Math.min(1, k / 0.6) * Math.PI); if (this.nodKind === 'nod') add('head', 6 * this.listenLvl * Math.abs(Math.sin(k * 10.5)) * env, 0, 0); else add('head', 0, 0, 5 * this.listenLvl * env); }
    }
    // 4) look-at: head leads the chest (the face engine moves the eyes first)
    if (this.look) {
      this.ch.root.updateMatrixWorld(true);
      const hp = new THREE.Vector3(); this.J.neck.getWorldPosition(hp);
      const d = this.look.clone().sub(hp); let yaw = Math.atan2(d.x, d.z) - this.ch.root.rotation.y; yaw = Math.atan2(Math.sin(yaw), Math.cos(yaw));
      const pitch = Math.atan2(-d.y, Math.hypot(d.x, d.z));
      const yd = THREE.MathUtils.clamp(yaw / D2R, -70, 70), pd = THREE.MathUtils.clamp(pitch / D2R, -30, 35);
      tgt.head[1] += yd * 0.6; tgt.neck[1] = (tgt.neck[1] || 0) + yd * 0.25; tgt.chest[1] += yd * 0.15; tgt.head[0] += pd * 0.7;
    }
    // what this frame added to the torso on top of the base pose (breathing, talk lean, look-at chest turn). acting.js / handsTo
    // fold this into the IK solve so a hand put ON the table stays on it when the character turns to look at someone (2026-11-29)
    /* 4b) LOCKED ARMS (2026-12-01, user: 'his elbow is shaking - some rule is interfering'): an arm holding a phone at the ear / in
       front of the face keeps the exact angles it was solved to - breathing, the busy-hand rub, the idle elbow sway, talk beats and
       gestures all skip it (they were stacking up = the shiver). this.lockArm = { R: { sh: [x,y,z], el: [x,y,z] } } */
    if (this.lockArm) for (const s in this.lockArm) { const L = this.lockArm[s]; if (L && tgt['shoulder_' + s]) { tgt['shoulder_' + s] = L.sh.slice(); tgt['elbow_' + s] = L.el.slice(); } }
    this.extra = { spine: tgt.spine.map((v, i) => v - base0.spine[i]), chest: tgt.chest.map((v, i) => v - base0.chest[i]) };
    // 5) spring every joint toward its target (snappy, ~0.15 s rise, slight overshoot)
    const w = this.stiff, z = this.damp, k2 = w * w, c = 2 * z * w;
    const sub = Math.max(1, Math.ceil(dt / (1 / 120)));
    for (const k of this.keys) {
      const cu = this.cur[k], ve = this.vel[k], tg = tgt[k];
      if (this.snapNext) { cu[0] = tg[0]; cu[1] = tg[1]; cu[2] = tg[2]; ve[0] = ve[1] = ve[2] = 0; continue; }
      const h = dt / sub;
      for (let s = 0; s < sub; s++) for (let i = 0; i < 3; i++) { const acc = k2 * (tg[i] - cu[i]) - c * ve[i]; ve[i] += acc * h; cu[i] += ve[i] * h; }
    }
    this.snapNext = false;
    // 6) gait layer (post-spring)
    const ws = this.walkSpeed || 0; this.gait = (this.gait || 0) + ((ws > 0.05 ? 1 : 0) - (this.gait || 0)) * Math.min(1, dt * 9);
    let bob = 0, out = this.cur;
    if (this.gait > 0.01) {
      const ga = this.gait, stride = 0.62;                                   // metres per step
      this.gPh = (this.gPh || 0) + dt * Math.max(ws, 0.6) / stride * Math.PI;
      const s1 = S(this.gPh), c1 = Math.cos(this.gPh);
      out = {}; for (const k of this.keys) out[k] = this.cur[k].slice();
      const A = (k, x, y, z) => { out[k][0] += x * ga; out[k][1] += y * ga; out[k][2] += z * ga; };
      A('hip_L', -26 * s1, 0, 0); A('hip_R', 26 * s1, 0, 0);
      A('knee_L', 6 + 34 * Math.max(0, c1) ** 1.5, 0, 0); A('knee_R', 6 + 34 * Math.max(0, -c1) ** 1.5, 0, 0);   // bend mid-swing (leg moving forward)
      A('ankle_L', 10 * s1, 0, 0); A('ankle_R', -10 * s1, 0, 0);
      // a hand that HOLDS something (this.holding.L/R, set by acting.Hands / handsTo each frame) does not swing - it stays on the
      // tray / strap / phone; and the torso twist calms down so the held thing doesn't swim (2026-11-29)
      const hL = this.holding?.L || this.lockArm?.L, hR = this.holding?.R || this.lockArm?.R, tw = hL || hR ? 0.3 : 1;
      if (!hL) { A('shoulder_L', 18 * s1, 0, 0); A('elbow_L', -14 - 6 * Math.max(0, -s1), 0, 0); }
      if (!hR) { A('shoulder_R', -18 * s1, 0, 0); A('elbow_R', -14 - 6 * Math.max(0, s1), 0, 0); }
      A('spine', 3, 7 * s1 * tw, 0); A('chest', 0, -9 * s1 * tw, 2 * c1 * tw); A('head', -2, 5 * s1, -1.5 * c1);
      bob = Math.abs(c1) * 0.045 * ga - 0.02 * ga;
    }
    applyPose(this.J, out);
    this.J.root.position.y = this.ch.rootY + bob;
    // a hand HOLDING something while walking (hand-in-hand, a tray): re-touch it to its world target AFTER the gait moved the body
    // (acting / handsTo fill this.postReach = { L: vec3, R: vec3 } each frame; cleared by the scene)  (2026-11-29)
    if ((this.gait > 0.01 || this.postReachAlways) && this.postReach && reachFn) {   /* postReachAlways (2026-12-01, user: 'he is not holding the phone'): breathing / alive sway / spring overshoot move the body AFTER the IK - re-grab the held thing as the very last step, standing too */
      if (out === this.cur) { out = {}; for (const k of this.keys) out[k] = this.cur[k].slice(); }
      for (const [sd, tg] of Object.entries(this.postReach)) if (tg && !this.lockArm?.[sd]) reachFn(this.ch, sd, tg, out, { iters: 40, step0: 3 });
      applyPose(this.J, out); this.J.root.position.y = this.ch.rootY + bob;
    }
  }
}
export const motion = (ch, o) => ch.motion || new Motion(ch, o);
