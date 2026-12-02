// SCENE DIRECTOR (2026-11-26): turns a beat script into shots, expressions, gestures and blocking, with the logic of the
// reference video's dialogue scenes (measured shot-by-shot, shots #176-205 of the reference):
//   R1 SPEAKER OWNS THE FRAME: a spoken line is on the speaker's face (clean close-up or "dirty" single with the listener's
//      shoulder at the edge). No cut inside a line; long lines change angle on the SAME speaker only.
//   R2 NARRATION FOLLOWS ITS SUBJECT: "She studies your face" -> her face. React beats = that character's close-up.
//   R3 TWO-SHOT for shared beats: both act / both laugh / silence / physical contact / scene opener, and to absorb
//      rapid ping-pong (lines < 1 s) instead of cutting every half second.
//   R4 180-DEGREE RULE: one side of the A-B line per scene; A always screen-left, B screen-right.
//   R5 EYELINES: talkers face each other; close-ups are framed ~35 deg off their line of sight so they look just past the lens.
//   R6 NO JUMP CUTS: same subject + same framing on consecutive beats = keep the shot running (no interruption).
//   R7 MIN SHOT 1.0 s, cuts land on beat boundaries; whips only at scene start/end (place/time changes), never in dialogue.
//   R8 CONTEXTUAL ACTING: expressions come from the line's emotion (tag or inferred from the words), the listener reacts in
//      kind; gestures need a reason AND must make physical sense (a wave only when the other person is > 2.5 m away).
// Usage: const D = new SceneDirector({ cast: { mc, girl }, A: 'mc', B: 'girl', beats }); each frame: D.apply(studio, t)
// beats: [{ t0, t1, type: 'say'|'react'|'act'|'establish'|'pause', who, text, emo?, gesture?, move?: { who, to: [x, z] }, both? }]
import * as THREE from 'three';
import { headPos } from './refcam.js';
import { motion } from '../motion.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const sm = (u) => u * u * (3 - 2 * u);
const drift = (u) => sm(u) * 0.35 + u * 0.65;

// ------------------------------------------------------------------ emotion: tag or inferred from the words
const LEX = [
  ['shock', /\b(what\?!|no way|wait,? what|how did|you('| a)re kidding|seriously\?!|whoa)\b|\?!/i],
  ['tease', /\b(admit it|blushing|cute|kidding|you like|jealous|caught you|told you so|too bad)\b/i],
  ['laugh', /\b(ha(ha)+|lol|that'?s hilarious|so funny)\b/i],
  ['annoyed', /\b(ugh|stop it|whatever|fine\.|seriously\.|not funny|leave me)\b/i],
  ['sad', /\b(sorry|i miss|alone|never mind|forget it)\b/i],
  ['nervous', /\b(um+|uh+|i mean|it'?s not like|w-|n-no)\b|\.\.\./i],
  ['greet', /^(hey|hi|hello|morning|yo)\b/i],
  ['question', /\?$/],
  ['happy', /!$/],
];
export function inferEmotion(text = '') { for (const [e, re] of LEX) if (re.test(text.trim())) return e; return 'calm'; }
// emotion -> speaker face, listener face, gesture pool, does it pull to a two-shot (shared), reaction worth a cut
const EMO = {
  calm:     { say: 'r_happyTalk', hear: 'r_neutral',   gest: [] },
  greet:    { say: 'r_happyTalk', hear: 'r_smile',     gest: ['wave'] },
  question: { say: 'r_curious',   hear: 'r_pondering', gest: [] },
  happy:    { say: 'r_cheerful',  hear: 'r_smile',     gest: [] },
  shock:    { say: 'r_shock',     hear: 'r_startled',  gest: ['handMouth'], react: true },
  tease:    { say: 'r_teaseWink', hear: 'r_bashful',   gest: ['handsHips'], react: true },
  laugh:    { say: 'r_laugh',     hear: 'r_cheerful',  gest: [], shared: true },
  annoyed:  { say: 'r_unimpressed', hear: 'r_worried', gest: ['crossArms'] },
  sad:      { say: 'r_sad',       hear: 'r_concerned', gest: [] },
  nervous:  { say: 'r_worried',   hear: 'r_pondering', gest: ['shrug'] },
  flustered:{ say: 'r_flustered', hear: 'r_smugTease', gest: ['facepalm'], react: true },
  stunned:  { say: 'r_stunned',   hear: 'r_ringO',     gest: [], react: true },
};
// gesture poses (rig degrees). 'wave' uses the Character's own wave anim.
const GEST = {
  handMouth: { shoulder_R: [-58, 0, 16], elbow_R: [-128, 0, 0], head: [4, 0, 0] },
  handsHips: { shoulder_L: [0, 0, 22], shoulder_R: [0, 0, -22], elbow_L: [-20, 0, -70], elbow_R: [-20, 0, 70] },
  crossArms: { shoulder_L: [-45, -90, 0], shoulder_R: [-52, 90, 0], elbow_L: [-100, 0, 0], elbow_R: [-100, 0, 0], head: [-4, 0, 4] },
  shrug: { shoulder_L: [0, 0, 35], shoulder_R: [0, 0, -35], elbow_L: [-90, 0, 0], elbow_R: [-90, 0, 0], head: [0, 0, 10] },
  facepalm: { shoulder_R: [-65, 0, 18], elbow_R: [-125, 0, 0], head: [22, 0, 0] },
  smallWave: { shoulder_R: [-28, 0, -22], elbow_R: [-118, 0, 0], head: [0, 0, -4] },   // close-range "hi": hand up by the face
};

const OCCLUDE = new Set(['handMouth', 'facepalm']);   // hands over the face: never in a close shot

export class SceneDirector {
  constructor({ cast, A, B, beats, side = 1, log = true, bounds = null }) {
    this.bounds = bounds;   // { x: [min,max], z: [min,max], y: [min,max] } world box the camera must stay in (walls, glass)
    this.cast = cast; this.A = A; this.B = B; this.side = side; this.beats = beats.map((b) => ({ ...b }));
    this.other = (k) => (k === A ? B : A);
    this.pos0 = {}; for (const k in cast) this.pos0[k] = cast[k].root.position.clone();
    // eyeline: every character turns head + eyes toward their partner each frame, after the body pose is applied
    for (const k in cast) { const ch = cast[k]; if (!ch._aimInstalled) { ch._aimInstalled = true; ch.dynamics.push({ update: () => this.aim(ch, k) }); } }
    this.plan();
    if (log) for (const l of this.table().split(String.fromCharCode(10))) console.log(l);
  }
  // ---------------------------------------------------------------- 1) acting decisions per beat
  plan() {
    const posAt = (k, i) => { let p = this.pos0[k].clone(); for (let j = 0; j <= i; j++) { const m = this.beats[j].move; if (m && m.who === k) p = V(m.to[0], 0, m.to[1]); } return p; };
    this.beats.forEach((b, i) => {
      b.emo = b.emo || (b.type === 'say' ? inferEmotion(b.text) : 'calm');
      const E = EMO[b.emo] || EMO.calm;
      b.faces = {};
      if (b.who && this.cast[b.who]) {
        const o = this.other(b.who);
        b.faces[b.who] = b.face || (b.type === 'say' ? E.say : b.type === 'react' ? E.say : 'r_smile');   // act beats: no talking mouth
        b.faces[o] = b.hearFace || E.hear;
      }
      // gesture: explicit, or from the emotion pool - then the PHYSICAL CHECK (R8)
      let g = b.gesture ?? (b.type === 'say' && E.gest.length ? E.gest[i % E.gest.length] : null);
      const dist = b.who ? posAt(b.who, i - 1).distanceTo(posAt(this.other(b.who), i - 1)) : 0;
      b.why = [];
      if (g === 'wave' && dist <= 2.5) { b.why.push(`wave->smallWave (only ${dist.toFixed(1)} m apart)`); g = 'smallWave'; }
      if (g === 'wave') b.why.push(`wave ok (${dist.toFixed(1)} m apart)`);
      b.gest = g; b.dist = dist;
    });
    this.shots = this.coverage();
  }
  // ---------------------------------------------------------------- 2) coverage: which shot for each beat (R1-R7)
  coverage() {
    const raw = [];
    this.beats.forEach((b, i) => {
      const dur = b.t1 - b.t0, E = EMO[b.emo] || EMO.calm;
      let kind, who = b.who;
      if (b.type === 'establish') kind = 'wide';
      else if (b.type === 'pause' || b.both || E.shared || b.type === 'act' && !who) kind = 'two';
      else if (b.type === 'act' && b.move) kind = 'two';
      else if (b.type === 'react') kind = 'cu';
      else if (b.type === 'say') {
        // ping-pong: this and the neighbouring line both very short -> hold a two-shot (R3)
        const prev = this.beats[i - 1], next = this.beats[i + 1];
        const short = (x) => x && x.type === 'say' && x.t1 - x.t0 < 1.0;
        kind = short(b) && (short(prev) || short(next)) ? 'two' : null;
        if (!kind) {
          // alternate clean CU / dirty single per speaker so repeated lines don't feel identical; strong emotions go tight
          const n = this.beats.slice(0, i).filter((x) => x.type === 'say' && x.who === who).length;
          kind = E.react ? 'cu' : (n % 2 ? 'cu' : 'dirty');
          if (kind === 'dirty' && b.dist > 2.5) kind = 'cu';   // over-the-shoulder only works when they're close
        }
      } else kind = 'two';
      if (kind === 'two' || kind === 'wide') who = null;
      raw.push({ t0: b.t0, t1: b.t1, kind, who, beat: i, reason: '' });
      // long line: split into two angles on the SAME speaker (R1)
      const last = raw[raw.length - 1];
      if (b.type === 'say' && dur > 3.4 && kind !== 'two') {
        const mid = b.t0 + dur * 0.5; last.t1 = mid;
        raw.push({ t0: mid, t1: b.t1, kind: kind === 'cu' ? 'dirty' : 'cu', who, beat: i, reason: 'long line: 2nd angle, same speaker' });
      }
    });
    // merge: same subject+framing back to back (R6), and swallow shots < 1.0 s into a neighbour (R7)
    const out = [];
    for (const s of raw) {
      const p = out[out.length - 1];
      if (p && p.kind === s.kind && p.who === s.who) { p.t1 = s.t1; p.reason ||= 'continues (no jump cut)'; continue; }
      const sb = this.beats[s.beat];
      // a tiny non-dialogue beat (pause/act) may fold into the previous shot; a LINE never folds into someone else's shot (R1)
      if (p && s.t1 - s.t0 < 1.0 && sb.type !== 'say' && sb.type !== 'react') { p.t1 = s.t1; p.reason ||= 'absorbed a <1 s beat'; continue; }
      out.push({ ...s });
    }
    // a tiny head shot that survived: give it to the previous shot unless it's a reaction (reactions may be short, >= 0.8 s)
    for (let i = out.length - 1; i > 0; i--) {
      const sh = out[i], tb = this.beats[sh.beat];
      if (sh.t1 - sh.t0 >= 0.8) continue;
      if (tb.type === 'say' && tb.who) { sh.kind = 'two'; sh.who = null; sh.reason = 'line too short for a single: two-shot keeps the speaker on screen'; }
      else { out[i - 1].t1 = sh.t1; out.splice(i, 1); }
    }
    // continuity (R4/R5): never cut wide->wide of the same pair; the scene's edges get whips
    out[0].whipIn = 1; out[out.length - 1].whipOut = -1;
    return out;
  }
  // ---------------------------------------------------------------- 3) camera for a shot (180 line + eyelines)
  axis() { // A -> B line, and the camera side normal
    const a = headPos(this.cast[this.A]), b = headPos(this.cast[this.B]);
    const ab = b.clone().sub(a).setY(0).normalize();
    const n = V(-ab.z, 0, ab.x).multiplyScalar(this.side);   // camera half-space: A screen-left, B screen-right when side=1
    return { a, b, ab, n };
  }
  // keep the camera inside the set: swing it round the pivot (staying on the camera side of the 180 line), then move it closer
  fit(c, pivot, n) {
    const B = this.bounds; if (!B) return c;
    const inside = (p) => p.x > B.x[0] && p.x < B.x[1] && p.z > B.z[0] && p.z < B.z[1] && (!B.y || (p.y > B.y[0] && p.y < B.y[1]));
    if (inside(c.pos)) return c;
    const off = c.pos.clone().sub(pivot);
    for (const shrink of [1, 0.85, 0.7, 0.55]) for (let k = 1; k <= 16; k++) {
      const ang = (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.17;
      const o = off.clone().applyAxisAngle(V(0, 1, 0), ang).multiplyScalar(shrink);
      if (o.clone().setY(0).dot(n) < -0.05) continue;   // never cross the line
      const p = pivot.clone().add(o); if (inside(p)) { const d = p.clone().sub(c.pos); return { ...c, pos: p, target: c.target.clone().add(d.multiplyScalar(0)) }; }
    }
    return c;
  }
  cam(s, u) { const r = this.cam0(s, u), ax = this.axis(); return this.fit(r, s.who ? headPos(this.cast[s.who]) : ax.a.clone().lerp(ax.b, 0.5), ax.n); }
  cam0(s, u) {
    const { a, b, ab, n } = this.axis(), k = drift(u);
    if (s.kind === 'wide' || s.kind === 'two') {
      const mid = a.clone().lerp(b, 0.5), d = a.distanceTo(b);
      const dist = s.kind === 'wide' ? 7.5 + d : 3.4 + d * 0.9;
      const pos = mid.clone().addScaledVector(n, dist * (1 - 0.04 * k)).addScaledVector(ab, 0.3 * (k - 0.5)).add(V(0, s.kind === 'wide' ? 1.4 : 0.15, 0));
      return { pos, target: mid.add(V(0, s.kind === 'wide' ? -0.9 : -0.35, 0)), fov: s.kind === 'wide' ? 38 : 34 };
    }
    const spk = s.who === this.A ? a : b, lis = s.who === this.A ? b : a;
    const toLis = lis.clone().sub(spk).setY(0).normalize();
    if (s.kind === 'cu') {
      // camera ~35 deg off the speaker's sightline, on the camera side: the speaker looks just past the lens toward the listener
      const dir = toLis.clone().multiplyScalar(Math.cos(0.62)).addScaledVector(n, Math.sin(0.62)).normalize();
      const pos = spk.clone().addScaledVector(dir, 2.35 * (1 - 0.06 * k)).add(V(0, -0.1, 0)).addScaledVector(toLis, -0.05 * (k - 0.5));
      return { pos, target: spk.clone().add(V(0, -0.14, 0)), fov: 30 };
    }
    // dirty single: from behind the listener's shoulder (camera side), listener's head/shoulder soft at the frame edge
    // listener's head at the frame edge, never over the speaker's face (heads are big: 1.6 m to the side, 1.4 m behind)
    const pos = lis.clone().addScaledVector(toLis, 1.4 * (1 - 0.05 * k)).addScaledVector(n, 1.6).add(V(0, -0.05, 0));
    return { pos, target: spk.clone().add(V(0, -0.15, 0)).addScaledVector(n, 0.12), fov: 30 };
  }
  // ---------------------------------------------------------------- eyeline aim (runs after the character's pose each frame)
  aim(ch, k) {
    const o = this.cast[this.other(k)]; if (!o || ch.anim === 'walk') { if (ch.face.lookOverride) { ch.face.lookOverride = null; ch.face.redraw(); } return; }
    const me = headPos(ch, 0.3), them = headPos(o, 0.3), d3 = them.clone().sub(me);
    let yaw = Math.atan2(d3.x, d3.z) - ch.root.rotation.y; yaw = Math.atan2(Math.sin(yaw), Math.cos(yaw));
    const pitch = Math.atan2(-d3.y, Math.hypot(d3.x, d3.z));                 // + = look down (partner shorter)
    const wideish = this._kind === 'two' || this._kind === 'wide';
    const hy = THREE.MathUtils.clamp(yaw, -1.05, 1.05) * (wideish ? 0.3 : 0.9);   // close shots: head turns fully; wide: partly, eyes do the rest
    let hyC = hy;
    if (!wideish && this._camPos) {   // close shots: keep the face within ~30 deg of the lens (3/4 view, eyes just past camera)
      const tc = this._camPos.clone().sub(me); let yc = Math.atan2(tc.x, tc.z) - ch.root.rotation.y; yc = Math.atan2(Math.sin(yc), Math.cos(yc));
      const lim = 0.52; hyC = THREE.MathUtils.clamp(hy, yc - lim, yc + lim);
    }
    ch._hy = ch._hy == null || this._cut ? hyC : ch._hy + (hyC - ch._hy) * 0.35;           // smooth head turns
    ch.J.neck.rotation.y += ch._hy * 0.35; ch.J.head.rotation.y += ch._hy * 0.65;
    ch.J.head.rotation.x += THREE.MathUtils.clamp(pitch, -0.5, 0.5) * 0.7;
    // eyes take the rest (+x on the face = toward the head's local +x = the side the partner is on when yaw > 0)
    const rest = yaw - ch._hy, lx = Math.round(THREE.MathUtils.clamp(rest / 0.3 + Math.sign(yaw) * 0.35, -1, 1) * 10) / 10;
    const ly = Math.round(THREE.MathUtils.clamp(-pitch * 1.5, -0.6, 0.6) * 10) / 10;
    const L = ch.face.lookOverride;
    if (!L || L.x !== lx || L.y !== ly) { ch.face.lookOverride = { x: lx, y: ly }; ch.face.redraw(); }
  }
  // ---------------------------------------------------------------- 4) per frame
  shotAt(t) { return this.shots.find((s) => t < s.t1) || this.shots[this.shots.length - 1]; }
  beatAt(t) { return this.beats.find((b) => t < b.t1) || this.beats[this.beats.length - 1]; }
  apply(studio, t, { crowds = [] } = {}) {
    this._n = this.axis().n;
    { const sh = this.shotAt(t); this._cut = sh !== this._lastShot; this._lastShot = sh; this._kind = sh.kind; }
    const b = this.beatAt(t), bi = this.beats.indexOf(b), s = this.shotAt(t), u = Math.min(1, Math.max(0, (t - s.t0) / (s.t1 - s.t0)));
    // blocking: moves interpolate over their beat; talkers face each other (R5), movers face where they walk
    for (const k in this.cast) {
      const ch = this.cast[k]; let p = this.pos0[k].clone(), walking = false;
      for (let j = 0; j <= bi; j++) { const m = this.beats[j].move; if (!m || m.who !== k) continue;
        const to = V(m.to[0], 0, m.to[1]), from = p.clone(), bj = this.beats[j];
        if (j === bi) { const w = sm(Math.min(1, (t - bj.t0) / Math.max(0.3, bj.t1 - bj.t0 - 0.2))); p = from.lerp(to, w); walking = w < 1; if (walking) ch._walkDir = to.clone().sub(from); } else p = to; }
      ch.root.position.copy(p);
      const o = this.cast[this.other(k)] || null;
      // stage "cheat": talkers face each other but open ~40 deg toward the camera side, like the reference (a pure profile of
      // these round heads reads as the back of the head)
      let look = walking ? ch._walkDir : o ? o.root.position.clone().sub(p) : null;
      const wideish = this._kind === 'two' || this._kind === 'wide';
      if (!walking && look && this._n) look = look.setY(0).normalize().addScaledVector(this._n, wideish ? 1.6 : 0.45);   // wider shots: open more to camera   // bodies open only ~24 deg; the HEAD + EYES do the looking (aim())
      if (look && look.lengthSq() > 1e-4) { const want = Math.atan2(look.x, look.z); if (ch._yaw == null || this._cut) ch._yaw = want; let d = want - ch._yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); ch._yaw += d * 0.25; ch.root.rotation.y = ch._yaw; }   // re-stage instantly on a cut (hidden by the cut)
      // anim + gesture
      const speaking = b.type === 'say' && b.who === k;
      // acting through the motion engine (snappy gestures, never-frozen holds); walking keeps the Character walk cycle
      if (walking) ch.anim = 'walk';
      else if (this.useMotion !== false) {
        ch.anim = null; const m = motion(ch); m.pose('relaxed');
        const key = bi + ':' + k;
        if (speaking && b.gest && ch._gestKey !== key && !(OCCLUDE.has(b.gest) && s.kind !== 'two' && s.kind !== 'wide')) { ch._gestKey = key; m.gesture(b.gest === 'wave' ? 'wave' : GEST[b.gest] || b.gest, { hold: Math.min(1.6, b.t1 - t) }); }
        m.talk(speaking ? 0.55 : 0);
        ch.lipSync = speaking ? 0.35 + 0.3 * Math.max(0, Math.sin(t * 13 + k.length)) : null;
      }
      else if (speaking && b.gest === 'wave') ch.anim = 'wave';
      else if (speaking && b.gest && GEST[b.gest] && !(OCCLUDE.has(b.gest) && s.kind !== 'two' && s.kind !== 'wide')) { ch.anim = null; ch.setPose({ ...GEST[b.gest], head: [...(GEST[b.gest].head || [4, 0, 3])] }); }
      else ch.anim = speaking ? 'talk' : 'idle';
      const f = b.faces[k] || (speaking ? 'r_happyTalk' : null);
      if (f && ch._face !== f) { ch._face = f; ch.setExpression(f); }
    }
    const c = this.cam(s, u); this._camPos = c.pos.clone();
    for (const cr of crowds) cr.setCamera?.(c.pos);
    let whip = 0;
    const W = 0.18;
    if (s.whipIn && t - s.t0 < W) { whip = s.whipIn * (1 - (t - s.t0) / W) * 0.22; }
    if (s.whipOut && s.t1 - t < W) { whip = s.whipOut * (1 - (s.t1 - t) / W) * 0.22; }
    studio.setCamera({ pos: c.pos.toArray(), target: c.target.toArray(), fov: c.fov });
    const fu = studio.final?.uniforms; if (fu?.uWhip) fu.uWhip.value = whip;
    return { beat: b, shot: s };
  }
  // ---------------------------------------------------------------- the plan, readable (why each decision was made)
  table() {
    const L = ['SHOT PLAN', ...this.shots.map((s, i) => `${String(i + 1).padStart(2)} ${s.t0.toFixed(1).padStart(5)}-${s.t1.toFixed(1).padEnd(5)} ${s.kind.padEnd(5)} ${(s.who || 'both').padEnd(5)} ${s.reason}`), 'BEATS'];
    this.beats.forEach((b, i) => L.push(`${String(i).padStart(2)} ${b.type.padEnd(9)} ${(b.who || '-').padEnd(5)} emo=${b.emo.padEnd(9)} faces=${JSON.stringify(b.faces)} gest=${b.gest || '-'} ${b.why.join('; ')}  "${(b.text || '').slice(0, 40)}"`));
    return L.join('\n');
  }
}
// timing helper for scripts without TTS yet: ~2.7 words/s, 0.25 s gaps; returns beats with t0/t1
export function autoTime(beats, { wps = 2.7, gap = 0.25, start = 0 } = {}) {
  let t = start;
  return beats.map((b) => { const words = (b.text || '').split(/\s+/).filter(Boolean).length; const d = b.dur ?? Math.max(1.0, words / wps + (b.type === 'say' ? 0.35 : 0.2)); const o = { ...b, t0: t, t1: t + d }; t += d + gap; return o; });
}
