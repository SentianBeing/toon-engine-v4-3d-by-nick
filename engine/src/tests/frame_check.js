// FRAMING AUDIT (2026-11-30): reference-style framing rules, checked on every sampled frame of an episode.
//   LOOK=ref node tools/snap.mjs src/tests/frame_check.js out.png 640 360 '{"ep":"yandere_p4","step":6}'
// Subject = the largest on-screen cast head (not extras). Flags per shot:
//   BACK      the subject's face is turned away from camera (> ~100 deg)
//   BLOCKED   something (another body, a wall, a prop) sits between the camera and the subject's face
//   FG        a big foreground body part crowds the lens (any head/body within 1.6 m covering lots of frame)
//   CUT       the subject's head runs off the top / side of frame
//   NOFACE    no cast face readable at all (every cast head tiny, turned away or off-screen) - only for non-insert shots
import * as THREE from 'three';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q = new THREE.Quaternion(), RC = new THREE.Raycaster();
function mine(o, ch) { for (let p = o; p; p = p.parent) if (p === ch.root) return true; return false; }
function vis(o) { for (let p = o; p; p = p.parent) if (p.visible === false) return false; return true; }
function rootOf(o, chars) { for (let p = o; p; p = p.parent) { const c = chars.find((c) => c.root === p); if (c) return c; } return null; }
export function frameFlags(studio) {
  const cam = studio.camera, chars = Object.values(studio.characters), cast = chars.filter((c) => vis(c.root));
  for (const [k, c] of Object.entries(studio.characters)) c._fid = c.isExtra ? 'extra' : k;
  cam.updateMatrixWorld(true); const cp = cam.getWorldPosition(V()), heads = [];
  for (const c of cast) { c.root.updateMatrixWorld(true); const H = c.J.head.localToWorld(V(0, c.p.headR * 0.92, 0)), R = c.p.headR * 1.25;
    const top = H.clone().add(V(0, R, 0)).project(cam), cen = H.clone().project(cam), d = H.distanceTo(cp);
    if (cen.z > 1 || d < 0.2) continue;
    const size = Math.abs(top.y - cen.y) * 2;   // head height as fraction of frame height (NDC span 2)
    const on = Math.abs(cen.x) < 1.05 && Math.abs(cen.y) < 1.1;
    c.J.head.getWorldQuaternion(Q); const fwd = V(0, 0, 1).applyQuaternion(Q), toCam = cp.clone().sub(H).normalize(), facing = fwd.dot(toCam);
    heads.push({ c, H, cen, top, size, on, facing, d }); }
  const flags = []; if (studio._dbgFrame) console.log('HEADS', heads.filter((h) => h.size > 0.2).map((h) => `${h.c._fid} size=${h.size.toFixed(2)} d=${h.d.toFixed(1)} x=${h.cen.x.toFixed(2)} y=${h.cen.y.toFixed(2)} z=${h.cen.z.toFixed(3)}`).join(' | '));
  const onH = heads.filter((h) => h.on && h.size > 0.06 && !h.c.isExtra).sort((a, b) => b.size - a.size);
  // foreground crowding: a cast head right in front of the lens (OTS shoulders are fine if small/edge)
  for (const h of heads) if ((h.c.isExtra ? h.d < 3.2 && h.size > 0.35 : h.d < 1.7 && h.size > 0.55) && Math.abs(h.cen.x) < 0.85 && (h.c.isExtra ? true : true)) flags.push(`FG ${h.c._fid}`);
  const subj = onH.find((h) => !(h.d < 1.7 && h.size > 0.55)) || null;
  if (!subj) { if (!onH.length) flags.push('NOFACE'); return flags; }
  if (subj.facing < -0.15 && !onH.some((h) => h !== subj && h.facing > 0.25 && h.size > 0.12)) flags.push(`BACK ${subj.c._fid}`);   // OTS (a back + a readable face) is fine
  if (subj.top.y > 1.02 && subj.size < 1.2) flags.push(`CUT ${subj.c._fid}`);
  // line of sight camera -> subject face
  const dir = subj.H.clone().add(V(0, -0.1, 0)).sub(cp), L = dir.length(); RC.set(cp, dir.normalize()); RC.far = L - subj.c.p.headR * 1.2; RC.camera = cam;
  const hit = RC.intersectObjects(studio.scene.children, true).find((x) => x.object.isMesh && vis(x.object) && !mine(x.object, subj.c) && !(x.object.material?.transparent && x.object.material.opacity < 0.5) && x.distance > 0.15);
  if (hit) { const who = rootOf(hit.object, chars); flags.push(`BLOCKED ${subj.c._fid} by ${who ? (who.isExtra ? 'extra' : who.id) : 'set'}`); }
  return flags;
}
export default async function (studio, a = {}) {
  if (a.dbg) { studio._dbgFrame = true; const E = await import(`../episodes/${a.ep}.js`); let f = true; for (let t = a.dbg - 1; t <= a.dbg; t += 1 / 24) { await E.default(studio, { t, frame: f ? 0 : 1, warm: 1 }); f = false; } console.log('FLAGS', frameFlags(studio).join(', ')); return; }
  const E = await import(`../episodes/${a.ep}.js`), run = E.default, shots = E.SHOT_LIST || [], total = E.TOTAL || 60, step = (a.step || 6) / 24;
  const per = new Map(); let first = true, n = 0;
  for (let t = a.from || 0; t < (a.to ?? total); t += step) {
    await run(studio, { t, frame: first ? 0 : 1, warm: 1 }); first = false;
    const shot = shots.find((s) => t >= s.t0 && t < (s.t1 ?? 1e9)), sh = shot?.id || '?'; if (shot && t - shot.t0 < 0.12) continue;
    const f = frameFlags(studio); n++;
    if (!per.has(sh)) per.set(sh, { n: 0, f: new Map() }); const p = per.get(sh); p.n++; for (const x of f) p.f.set(x, (p.f.get(x) || 0) + 1);
  }
  let bad = 0; const lines = [];
  for (const [sh, p] of per) { const fl = [...p.f].filter(([, k]) => k / p.n >= 0.5).map(([x, k]) => `${x}`); if (fl.length) { bad++; lines.push(`FRAME ${sh}: ${fl.join(', ')}`); } }
  console.log(`FRAMESUM ${a.ep}: ${bad}/${per.size} shots flagged`); for (const l of lines) console.log(l);
}
