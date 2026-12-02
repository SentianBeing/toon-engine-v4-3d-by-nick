// Coverage splits (2026-11-29): the reference cuts ~28x/min and lives on big FRONTAL faces. This lets any episode split a long
// hold into extra cuts without touching its blocking: inside shot `id`, from fraction f of the shot, the camera cuts to a
// frontal face close-up on a named cast member (computed from their HEAD's world facing, so it follows where they look),
// with the reference's slow push-in + a slight Dutch roll.
//   SPLITS = { mom1: [[0.4, 'nick'], [0.75, 'mia', { ang: -0.35 }]], ... }
//   coverSplits(studio, sh, t, SPLITS, cast)   -> call after the shot's own camera, before rendering
import * as THREE from 'three';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const Q = new THREE.Quaternion();
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

export function headPos(ch) { ch.root.updateMatrixWorld(true); return ch.J.head.localToWorld(V(0, ch.p.headR * 0.92, 0)); }
export function headFwd(ch) { ch.J.head.getWorldQuaternion(Q); const f = V(0, 0, 1).applyQuaternion(Q); f.y = 0; return f.lengthSq() < 1e-6 ? V(0, 0, 1) : f.normalize(); }

// frontal medium close-up: whole head + hair in frame, shoulders cropped; ang (rad) swings to a 3/4, + = toward their left
const RC = new THREE.Raycaster();
function camDir(ch, ang) { const f = headFwd(ch), c = Math.cos(ang), s = Math.sin(ang); ch.J.head.getWorldQuaternion(Q); const g = V(0, 0, 1).applyQuaternion(Q);
  return V(f.x * c + f.z * s, Math.max(-0.55, Math.min(0.35, g.y)) * 1.1, -f.x * s + f.z * c).normalize(); }   // full gaze incl. pitch: looking down -> camera drops to meet the face
function isMine(o, ch) { for (let p = o; p; p = p.parent) if (p === ch.root) return true; return false; }
function visibleAll(o) { for (let p = o; p; p = p.parent) if (p.visible === false) return false; return true; }
// line of sight: a ray from the face to the camera must not hit anything (another character, a wall, a lamp) before the camera
export function clearView(studio, ch, ang, dist) {
  const H = headPos(ch), d = camDir(ch, ang), P = H.clone().addScaledVector(d, dist); P.y = Math.max(P.y, 0.6);
  const dir = P.clone().sub(H), L = dir.length(); RC.set(H.clone().add(V(0, -0.05, 0)), dir.normalize()); RC.far = L + 0.3; RC.camera = studio.camera;
  // walls are single-sided: seen from inside the room the ray meets their BACK face -> count both sides (else the camera ends up outside the set)
  const flipped = []; studio.scene.traverse((o) => { const m = o.isMesh && o.material; if (m && !Array.isArray(m) && m.side === THREE.FrontSide) { m.side = THREE.DoubleSide; flipped.push(m); } });
  let hits; try { hits = RC.intersectObjects(studio.scene.children, true).filter((h) => h.object.isMesh && !h.object.userData.isOutline && h.object.name !== 'outline' && !isMine(h.object, ch) && visibleAll(h.object) && !(h.object.material?.transparent && h.object.material.opacity < 0.5)); }
  finally { for (const m of flipped) m.side = THREE.FrontSide; }
  if (hits.length) return false;
  // no other cast member crowding the lens: any other cast head within 1.9 m of the camera and inside the view cone -> reject
  const fwd = H.clone().sub(P).normalize();
  for (const c of Object.values(studio.characters || {})) { if (c === ch || c.isExtra || !visibleAll(c.root)) continue;
    const o = headPos(c), v = o.clone().sub(P), dd = v.length(); if (dd > 2.7 || dd > P.distanceTo(H)) continue;
    if (v.normalize().dot(fwd) > 0.6) return false; }
  // the lens never sits inside / against anyone's body (start of the push and its end)
  const P2 = H.clone().addScaledVector(d, dist * 0.88); P2.y = Math.max(P2.y, 0.6);
  for (const c of Object.values(studio.characters || {})) { if (c === ch || !visibleAll(c.root)) continue; c.root.updateMatrixWorld(true);
    for (const j of ['head', 'neck', 'chest', 'spine', 'hips', 'shoulder_L', 'shoulder_R', 'elbow_L', 'elbow_R', 'hip_L', 'hip_R', 'knee_L', 'knee_R']) { const J = c.J[j]; if (!J) continue;
      const w = J.getWorldPosition(V()); if (w.distanceTo(P) < 0.7 || w.distanceTo(P2) < 0.7) return false; } }
  return true;
}
const CACHE = new WeakMap();
export function faceShot(studio, ch, u, { ang = 0.28, dist = 3.5, dy = 0.08, tdy = -0.32, fov = 34, push = 0.1, roll = 1.4, rollEnd = 0.4, key = null } = {}) {
  // pick (once per split) the first angle/distance with a clear line of sight: requested -> mirrored -> wider swings -> closer
  let cache = CACHE.get(studio); if (!cache) CACHE.set(studio, cache = new Map());
  if (key && !cache.has(key)) { let pick = null;
    for (const dd of [dist, dist * 0.85, dist * 0.7]) { for (const a of [ang, -ang, 0, ang * 2, -ang * 2].filter((x) => Math.abs(x) <= 1.05)) if (clearView(studio, ch, a, dd)) { pick = [a, dd]; break; } if (pick) break; }
    cache.set(key, pick); }   // null = no clear FRONTAL view: keep the scene's own camera (never the back of a head)
  if (key) { const pk = cache.get(key); if (!pk) return false; [ang, dist] = pk; }
  const H = headPos(ch), d = camDir(ch, ang);
  const k = 0.62 * u + 0.38 * u * u, dd = dist * (1 - push * k);   // the reference: moves speed up into the cut
  const P = H.clone().addScaledVector(d, dd).add(V(0, dy, 0)); P.y = Math.max(P.y, 0.6);
  studio.setCamera({ pos: P.toArray(), target: H.clone().add(V(0, tdy, 0)).toArray(), fov, roll: roll + (rollEnd - roll) * k });
  if ('dofAmt' in studio) studio.dofAmt = 0.35;   // soft background: the face pops (reference)
  return true;
}

// AUTO COVERAGE (2026-11-30): the reference cuts every ~2 s. Any shot longer than 3.4 s with no planned split gets one cut at
// its middle (two for > 6.5 s): to the OTHER on-screen character's reaction if they have a clear frontal view, else a new
// angle on the same person. Inserts (no cast face on screen) and deliberate holds (AUTO_SKIP) are left alone.
const AUTO_SKIP = /^(hug|kiss|lower|guy|transfer|shadesOn|glasses|again|pillar|bradWalk|d_daze|d_dazeB|d_couple|d_out1|d_out2|d_wide|d_ext|d_black|d_tag|d_tagB|board\d|logo|tag|tiny|disc|clock|knock|moon)$/;
const AUTO = new WeakMap(), _p = new THREE.Vector3();
function screenCast(studio, cast) {
  const cam = studio.camera; cam.updateMatrixWorld(true); const out = [];
  for (const [k, c] of Object.entries(cast)) { if (!c?.J?.head || c.isExtra || /^(t\d|w\d|team\d*)$/.test(k) || !visibleAll(c.root)) continue; const H = headPos(c), n = H.clone().project(cam);   // named cast only (never cut to background team members) if (n.z > 1 || Math.abs(n.x) > 1 || Math.abs(n.y) > 1) continue;
    out.push({ k, s: c.p.headR / Math.max(0.3, H.distanceTo(cam.position)), H }); }
  return out.sort((a, b) => b.s - a.s);
}
function autoSplits(studio, sh, t, cast) {
  if (globalThis.__noautocut || sh.t1 == null || AUTO_SKIP.test(sh.id) || globalThis.__autoSkip?.test(sh.id)) return null;
  const dur = sh.t1 - sh.t0, MIN = globalThis.__autoCutMin || 3.4; if (dur < MIN) return null;
  let st = AUTO.get(studio); if (!st) AUTO.set(studio, st = new Map()); const key = sh.id + '@' + sh.t0.toFixed(2);
  const marks = dur > MIN * 1.9 ? [0.36, 0.7] : [0.5]; const ts = marks.map((m) => sh.t0 + m * dur);
  if (t < ts[0]) { if (!st.has(key)) { const on = screenCast(studio, cast); if (on.length) st.set(key, { subj: on[0].k, others: on.slice(1).map((o) => o.k) }); } return null; }
  const s = st.get(key); if (!s) return null;
  const i = t >= (ts[1] ?? 1e9) ? 1 : 0, start = ts[i], end = ts[i + 1] ?? sh.t1, u = clamp((t - start) / Math.max(0.01, end - start));
  const talking = [s.subj, ...s.others].find((k) => cast[k]?.lipSync != null);   // dialogue rule: the camera stays on whoever is speaking
  const order = talking ? [talking] : i === 0 ? [...s.others, s.subj] : [s.subj, ...s.others];
  s.pick ||= {}; if (s.pick[i] === null) return null; const tryList = s.pick[i] ? [s.pick[i]] : order;   // latched per cut: never hops mid-shot
  for (const k of tryList) { const ch = cast[k]; if (!ch || !visibleAll(ch.root)) continue;
    const hv = [...sh.id].reduce((h, c) => h + c.charCodeAt(0), 0), va = [0.22, 0.4, 0.55][hv % 3] * (hv % 2 ? 1 : -1), vd = [3.0, 3.5, 2.7][(hv >> 1) % 3];   // vary angle + size per shot so cuts never repeat
    if (faceShot(studio, ch, u, { ang: k === s.subj || k === talking ? (i ? -va : va) : va * 0.8, dist: vd, key: key + ':auto' + i + ':' + k })) { s.pick[i] = k; return [marks[i], k]; } }
  if (!s.pick[i]) s.pick[i] = null; return null;
}

export function coverSplits(studio, sh, t, splits, cast) {
  if (globalThis.__classic) return null;   /* __classic (2026-12-01, user: kill the rules added after the 'feel everything your crush felt' video; keep the framing) */
  const list = splits && splits[sh.id]; if (!cast) return null; if (!list) return autoSplits(studio, sh, t, cast);
  const t1 = sh.t1, dur = t1 - sh.t0; let cur = null, start = sh.t0, end = t1;
  for (let i = 0; i < list.length; i++) { const ts = sh.t0 + list[i][0] * dur; if (t >= ts) { cur = list[i]; start = ts; end = i + 1 < list.length ? sh.t0 + list[i + 1][0] * dur : t1; } }
  if (!cur) return null;
  const ch = cast[cur[1]]; if (!ch || !ch.root.visible) return null;
  faceShot(studio, ch, clamp((t - start) / Math.max(0.01, end - start)), { ...(cur[2] || {}), key: sh.id + ':' + list.indexOf(cur) });
  return cur;
}

// ---------------------------------------------------------------------------------------------------------------
// FRAME GUARD (2026-11-30): applied every frame, after the shot's camera, before rendering (reference framing rules):
//   1. a background extra crowding the lens or blocking the main face is hidden for that frame (never the point of a shot)
//   2. a cast head running off the top of frame -> the camera eases back along its view until the head fits with headroom
const _hidden = new Set();
function _vis(o) { for (let p = o; p; p = p.parent) if (p.visible === false) return false; return true; }
export function frameGuard(studio, { skip = false } = {}) {
  if (globalThis.__classic) return;   /* __classic (2026-12-01, user: kill the rules added after the 'feel everything your crush felt' video; keep the framing) */
  for (const c of _hidden) c.root.visible = true; _hidden.clear();
  if (skip) return;
  const cam = studio.camera; cam.updateMatrixWorld(true); const cp = cam.getWorldPosition(V());
  const chars = Object.values(studio.characters || {}), cast = [], extras = [];
  for (const c of chars) { if (!_vis(c.root)) continue; (c.isExtra ? extras : cast).push(c); }
  const head = (c) => headPos(c), proj = (p) => p.clone().project(cam);
  // main subject = biggest on-screen cast head
  let subj = null, best = 0;
  for (const c of cast) { const H = head(c), n = proj(H); if (n.z > 1 || Math.abs(n.x) > 1 || Math.abs(n.y) > 1.1) continue; const s = Math.abs(proj(H.clone().add(V(0, c.p.headR, 0))).y - n.y); if (s > best) { best = s; subj = c; } }
  // 1) extras: crowding the lens, or on the line of sight to the subject's face
  for (const e of extras) { if (e.noGuard) continue; const H = head(e), d = H.distanceTo(cp), n = proj(H); if (n.z > 1) continue;   // noGuard = this extra IS the shot's subject
    const s = Math.abs(proj(H.clone().add(V(0, e.p.headR, 0))).y - n.y) * 2.5;
    // any extra whose head (or the body under it) pokes into frame from close range: edges count too (heads half below / beside the frame)
    if (((d < 3.2 && s > 0.35) || (d < 4.4 && s > 0.2)) && Math.abs(n.x) < 1.0 + s * 0.6 && n.y < 1.25 + s * 0.6 && n.y > -1.0 - s * 0.7) { e.root.visible = false; _hidden.add(e); }
    else if (d < 2.8 && Math.abs(n.x) < 1.6 && n.y > -2.6 && n.y < 2.2) { e.root.visible = false; _hidden.add(e); } }   // incl. crowns poking up from below the frame
  if (subj) { const S = head(subj), dir = S.clone().sub(cp), L = dir.length(); RC.set(cp, dir.normalize()); RC.far = L - subj.p.headR; RC.camera = cam;
    for (const h of RC.intersectObjects(extras.filter((e) => e.root.visible).map((e) => e.root), true)) { const e = extras.find((x) => isMine(h.object, x)); if (e && !_hidden.has(e)) { e.root.visible = false; _hidden.add(e); } } }
  // 2) headroom: subject head top above the frame -> dolly back (max 6 steps of 8%)
  if (subj) { const top = () => proj(head(subj).add(V(0, subj.p.headR * 1.2, 0))).y;
    const tgt = new THREE.Vector3(); cam.getWorldDirection(tgt);
    // never back through a wall / shelf / stall: measure the free space behind the camera first (both faces count)
    let room = 99; { const flipped = []; studio.scene.traverse((o) => { const m = o.isMesh && o.material; if (m && !Array.isArray(m) && m.side === THREE.FrontSide) { m.side = THREE.DoubleSide; flipped.push(m); } });
      try { RC.set(cam.position.clone(), tgt.clone().negate()); RC.far = 6; RC.camera = cam; const h = RC.intersectObjects(studio.scene.children, true).find((x) => x.object.isMesh && _vis(x.object) && !x.object.userData.isOutline && !chars.some((c) => isMine(x.object, c)) && !(x.object.material?.transparent && x.object.material.opacity < 0.5)); if (h) room = h.distance - 0.35; }
      finally { for (const m of flipped) m.side = THREE.FrontSide; } }
    let moved = 0; const step = cp.distanceTo(head(subj)) * 0.08;
    for (let i = 0; i < 6 && top() > 0.92 && top() < 3 && moved + step <= room; i++) { cam.position.addScaledVector(tgt, -step); moved += step; cam.updateMatrixWorld(true); }
  }
}
