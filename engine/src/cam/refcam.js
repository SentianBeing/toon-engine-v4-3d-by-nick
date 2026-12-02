// Reference-style camera + editing grammar (from the "crush can feel everything" reference, 2026-11-26):
//   - hard cut every narration phrase, ~2 s per shot (median 1.97 s, 28 cuts/min)
//   - every shot has ONE slow move: push-in ~5 %, slow truck, gentle orbit, or crane on wides; never locked, never big
//   - framing mix: close-ups (head fills frame, slightly low angle), over-the-shoulder, two-shots, establishing wides, prop inserts
//   - whip-pan transitions (fast horizontal swish + motion blur) when cutting to the other character / location
// Every shot builder returns cam(u) -> { pos, target, fov } for u = 0..1 across the shot. Subjects are Characters.
import * as THREE from 'three';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const ease = (u) => 0.62 * u + 0.38 * u * u;   // measured from the reference: moves SPEED UP into the cut (thirds 1.13/0.97/1.68 px/f)
export function headPos(ch, up = 0.42) { ch.root.updateMatrixWorld(true); const p = V(); ch.J.head.getWorldPosition(p); p.y += up; return p; }
function facing(ch) { const f = V(0, 0, 1).applyQuaternion(ch.root.getWorldQuaternion(new THREE.Quaternion())); f.y = 0; return f.normalize(); }
function side(f) { return V(f.z, 0, -f.x); }   // the subject's left, seen from the front

// close-up: head + shoulders fill the frame, camera a touch below eye level looking slightly up, slow push-in
export function closeUp(ch, { dist = 2.5, angle = 0.35, low = 0.12, push = 0.06, drift = 0.08, fov = 30 } = {}) {
  return (u) => {
    const h = headPos(ch), f = facing(ch), s = side(f), k = ease(u);
    const d = dist * (1 - push * k);
    const dir = f.clone().multiplyScalar(Math.cos(angle)).addScaledVector(s, Math.sin(angle));
    const pos = h.clone().addScaledVector(dir, d).add(V(0, -low, 0)).addScaledVector(s, drift * (k - 0.5));
    return { pos, target: h.clone().add(V(0, -0.12, 0)), fov };
  };
}
// extreme close-up for shock beats: tighter, lower, faster push
export const bigCloseUp = (ch, o = {}) => closeUp(ch, { dist: 2.05, low: 0.15, push: 0.09, angle: 0.15, fov: 28, ...o });
// over-the-shoulder: camera behind `fg`'s shoulder looking at `bg`'s face; fg's head/shoulder frames one side of the shot
export function overShoulder(fg, bg, { back = 2.4, out = 1.4, up = -0.2, push = 0.05, drift = 0.06, fov = 32 } = {}) {
  return (u) => {
    const a = headPos(fg), b = headPos(bg), k = ease(u);
    const ab = b.clone().sub(a).setY(0).normalize(), s = side(ab);
    const pos = a.clone().addScaledVector(ab, -back * (1 - push * k)).addScaledVector(s, out + drift * (k - 0.5)).add(V(0, up, 0));
    return { pos, target: b.clone().add(V(0, -0.2, 0)).addScaledVector(s, out * 0.1), fov };   // fg's head sits in the near third, bg's face in the far third
  };
}
// two-shot: both characters, camera on the open side of the pair, slow truck sideways
export function twoShot(a, b, { dist = 4.6, up = 0.25, truck = 0.35, push = 0.04, fov = 34, flip = 1 } = {}) {
  return (u) => {
    const pa = headPos(a), pb = headPos(b), mid = pa.clone().lerp(pb, 0.5), k = ease(u);
    const ab = pb.clone().sub(pa).setY(0).normalize(), n = V(-ab.z, 0, ab.x).multiplyScalar(flip);
    const pos = mid.clone().addScaledVector(n, dist * (1 - push * k)).addScaledVector(ab, truck * (k - 0.5)).add(V(0, up, 0));
    return { pos, target: mid.clone().add(V(0, -0.35, 0)), fov };
  };
}
// establishing wide: high, far, slow crane down + truck (location intro)
export function wide(center, { dist = 13, height = 4.5, yaw = 0, crane = 0.8, truck = 1.2, fov = 40 } = {}) {
  return (u) => {
    const k = ease(u), d = V(Math.sin(yaw), 0, Math.cos(yaw)), s = V(d.z, 0, -d.x);
    const pos = center.clone().addScaledVector(d, dist).addScaledVector(s, truck * (k - 0.5)).add(V(0, height + crane * (1 - k), 0));
    return { pos, target: center.clone().add(V(0, 1.6, 0)), fov };
  };
}
// insert: a close look at a prop / hand (world point), tiny push
export function insert(point, { from = V(0.3, 0.5, 1.2), push = 0.08, fov = 30 } = {}) {
  return (u) => ({ pos: point.clone().add(from.clone().multiplyScalar(1 - push * ease(u))), target: point.clone(), fov });
}

// ---- editing: a shot list [{ dur, cam, whipIn, whipOut, update(t, u) }] -> per-frame camera + whip blur
// whipIn / whipOut: the shot starts / ends with a swish (0.18 s of fast yaw + blur), direction +1 / -1
export const WHIP = 0.18;
export function cutList(shots) {
  let t0 = 0; const S = shots.map((s) => { const o = { ...s, t0, t1: t0 + s.dur }; t0 += s.dur; return o; });
  const total = t0;
  return {
    total, shots: S,
    at(t) {
      const s = S.find((x) => t < x.t1) || S[S.length - 1], lt = t - s.t0, u = Math.min(1, Math.max(0, lt / s.dur));
      const c = s.cam(u); let whip = 0, yaw = 0;
      if (s.whipIn && lt < WHIP) { const w = 1 - lt / WHIP; whip = s.whipIn * w * 0.22; yaw = -s.whipIn * w * w * 0.5; }
      if (s.whipOut && s.t1 - t < WHIP) { const w = 1 - (s.t1 - t) / WHIP; whip = s.whipOut * w * 0.22; yaw = s.whipOut * w * w * 0.5; }
      if (yaw) {   // swing the look direction around the camera position
        const d = c.target.clone().sub(c.pos); d.applyAxisAngle(V(0, 1, 0), yaw); c.target = c.pos.clone().add(d);
      }
      return { shot: s, index: S.indexOf(s), u, lt, cam: c, whip };
    },
  };
}
// apply one frame to the studio (camera + whip blur)
export function applyCut(studio, frame, crowds = []) {
  const c = frame.cam; for (const cr of crowds) cr.setCamera?.(c.pos); studio.setCamera({ pos: c.pos.toArray(), target: c.target.toArray(), fov: c.fov });
  const f = studio.final?.uniforms; if (f?.uWhip) f.uWhip.value = frame.whip;
}
