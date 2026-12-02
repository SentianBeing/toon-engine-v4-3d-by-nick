// DIRECTION ENGINE (ported from Toon Engine V5, 2026-11-26) - scenes directed by STORY BEATS (see ../DIRECTION_RULES.md).
//
// A directed shot is a camera path written as BEATS: keyframes anchored to WORDS of the narration/dialogue (or to times),
// each saying where the camera is, what it looks at, the lens (or fov), the roll and the focus. Between beats the camera
// eases smoothly (default), snaps, drifts linearly, or holds. Typical uses:
//   - one continuous move that follows a character's feeling ("she's watching -> he peeks -> push in on her far away ->
//     pan back to his nervous profile") instead of three cuts
//   - a long-lens push toward a far character (distance = threat), a slow creep on a silence beat, a snap on the punchline
//
// Use it in a shot (episodes/*.js, inside the Director's shot list):
//   import { directed } from '../direct.js';
//   { t0: L.H05.start, ...directed([
//       { w: ['looks'],            pos: [0, 1.6, 4],  target: [0, 1.5, 0], lens: 35 },                 // on the word "looks"
//       { w: ['looks'], d: 0.6,    pos: [0, 1.6, 2.6], target: [0, 1.55, 0], lens: 85, ease: 'linear' },  // 0.6 s later: slow creep
//       { w: ['dumpling', 1],      pos: [1.2, 1.5, 2], target: [0.2, 1.4, 0], lens: 50, ease: 'snap', arc: [0, 1.5, 0] },
//     ]), update(ctx, u, t) { ... } }
//
// Keys:
//   w: ['word', nth?] | [who, 'word', nth?]   anchor to a spoken word (searched from the shot's start; nth = which repeat, 0 = first)
//   t: seconds (absolute)  - or neither: the key follows the previous one;   d: seconds added to the anchor
//   pos, target: [x, y, z] three.js world (y up);  lens (mm, 35-mm equivalent) or fov (vertical degrees);  roll (deg);  focus (m, optional)
//   ease: 'smooth' | 'snap' | 'linear' | 'hold' - belongs to the segment ARRIVING at the key
//   arc: [x, y, z] - swing AROUND this pivot (in the ground plane) instead of cutting a straight line through it
// Plain (non-directed) shots keep the Director's normal { cam: [{u, pos, target, fov, roll}] } behaviour untouched.

const smooth = (t) => t * t * t * (t * (t * 6 - 15) + 10);                        // zero speed at both ends
const snapE = (t) => { const u = Math.pow(t, 0.8); return u * u * u * (u * (u * 6 - 15) + 10); };
export const EASE = { smooth, snap: snapE, linear: (t) => t, hold: () => 0 };
const lerp = (a, b, t) => a + (b - a) * t;
const lerp3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
export const lensToFov = (mm) => 2 * Math.atan(24 / (2 * mm)) * 180 / Math.PI;      // vertical fov of a 35-mm frame

/** a directed camera for a shot: spread it into the shot object  { t0, ...directed(keys), update } */
export function directed(keys, o = {}) {
  return { directed: keys, drift: o.drift ?? 0.006 };      // a whisper of handheld life (the plain shots use 0.018)
}

const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9']/g, '');
/** time (s) of the nth occurrence of `word` at or after `from`, optionally only in lines spoken by `who` */
export function wordTime(timing, who, word, nth = 0, from = 0) {
  const want = norm(word);
  let n = 0;
  for (const l of timing.lines) {
    if (who && (l.who || 'narrator') !== who) continue;
    for (const w of l.words || []) {
      if (w.s < from - 0.05) continue;
      if (norm(w.w) === want || norm(w.w).startsWith(want)) { if (n === nth) return w.s; n++; }
    }
  }
  return null;
}

function resolve(timing, keys, t0) {
  let last = t0;
  return keys.map((k) => {
    let T = k.t;
    if (k.w) {
      const [who, word, nth] = k.w.length >= 2 && typeof k.w[1] === 'string' ? [k.w[0], k.w[1], k.w[2] || 0] : [null, k.w[0], k.w[1] || 0];
      const wt = wordTime(timing, who, word, nth, t0 - 0.5);
      T = wt ?? last;
    }
    if (T == null) T = last;
    T += k.d || 0;
    last = T;
    return { ...k, T };
  });
}

const CACHE = new Map();
/** camera state of a directed shot at absolute time t: { pos, target, fov, roll, focus } */
export function directedState(timing, shot, t) {
  let R = CACHE.get(shot);
  if (!R || R.t0 !== shot.t0) { R = { t0: shot.t0, keys: resolve(timing, shot.directed, shot.t0) }; CACHE.set(shot, R); }
  const K = R.keys;
  const fovOf = (k) => (k.fov ?? (k.lens ? lensToFov(k.lens) : 30));
  let i = 0;
  while (i < K.length - 1 && K[i + 1].T <= t) i++;
  const p = K[i], q = K[Math.min(K.length - 1, i + 1)];
  if (p === q || t <= p.T) return { pos: p.pos, target: p.target, fov: fovOf(p), roll: p.roll ?? 0, focus: p.focus };
  const u = Math.min(1, (t - p.T) / Math.max(1e-3, q.T - p.T));
  const e = (EASE[q.ease || 'smooth'] || smooth)(u);
  let pos = lerp3(p.pos, q.pos, e);
  if (q.arc) {                     // swing around a pivot in the ground plane (x, z), height eased separately
    const P = q.arc, a0 = Math.atan2(p.pos[2] - P[2], p.pos[0] - P[0]), a1 = Math.atan2(q.pos[2] - P[2], q.pos[0] - P[0]);
    let da = a1 - a0; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
    const r0 = Math.hypot(p.pos[0] - P[0], p.pos[2] - P[2]), r1 = Math.hypot(q.pos[0] - P[0], q.pos[2] - P[2]);
    const ang = a0 + da * e, r = lerp(r0, r1, e);
    pos = [P[0] + Math.cos(ang) * r, lerp(p.pos[1], q.pos[1], e), P[2] + Math.sin(ang) * r];
  }
  const focus = p.focus != null || q.focus != null ? lerp(p.focus ?? q.focus, q.focus ?? p.focus, e) : undefined;
  return { pos, target: lerp3(p.target, q.target, e), fov: lerp(fovOf(p), fovOf(q), e), roll: lerp(p.roll ?? 0, q.roll ?? 0, e), focus };
}

/** for checks: the resolved beat times of a directed shot */
export function beatTimes(timing, shot) { return resolve(timing, shot.directed, shot.t0).map((k) => +k.T.toFixed(3)); }
