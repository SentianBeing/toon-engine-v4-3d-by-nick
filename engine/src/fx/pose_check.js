// Automatic frame checker (2026-11-29): finds the mistakes the user kept catching, BEFORE any still or render goes out.
//   const flags = checkFrame(studio, { speaker: ch | null, hands: Hands | null })
// Per visible main character (extras skipped unless opts.extras):
//   IN_BODY    hand / elbow / mid-forearm inside its own torso
//   IN_HEAD    hand / forearm inside its own head (+hair margin)
//   CROSSED    a hand (or elbow) on the wrong side of the body's mid-plane
//   FLOATING   a hand given a target (acting.Hands) ended > 8 cm away from it (= holding nothing)
//   OVERLAP    two characters' heads or torsos intersect
//   CAM_IN     the camera is inside a character's head or torso
//   NO_FACE    the current speaker's face is off-frame or turned away from the camera
import * as THREE from 'three';
import { insideBody, handPos } from '../ik.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const hc = (ch) => ch.J.head.localToWorld(V(0, ch.p.headR * 0.92, 0));
const tc = (ch) => ch.J.chest.localToWorld(V(0, 0, 0));
export function checkFrame(studio, { speaker = null, hands = null, extras = false, allow = [] } = {}) {   // allow: intended exceptions this frame, e.g. 'CROSSED miaD.R' (writing on her own other arm)
  const flags = [], cam = studio.camera, cp = cam.position;
  const chars = Object.entries(studio.characters || {}).filter(([, c]) => c.root.visible && (extras || !c.isExtra));
  for (const [id, ch] of chars) {
    ch.root.updateMatrixWorld(true);
    const R = ch.p.headR, H = hc(ch);
    for (const sd of ['L', 'R']) {
      const e = V(); ch.J['elbow_' + sd].getWorldPosition(e); const h = handPos(ch, sd), m = e.clone().lerp(h, 0.5);
      if (insideBody(ch, h) > 0.08 || insideBody(ch, e) > 0.08) flags.push(`IN_BODY ${id}.${sd}`);
      if (h.distanceTo(H) < R * 0.85 || m.distanceTo(H) < R * 0.9) flags.push(`IN_HEAD ${id}.${sd}`);
      const sg = sd === 'R' ? -1 : 1, lh = ch.J.chest.worldToLocal(h.clone()), le = ch.J.chest.worldToLocal(e.clone());
      if (lh.x * sg < -0.06 || le.x * sg < -0.06) flags.push(`CROSSED ${id}.${sd}`);
    }
    if (H.distanceTo(cp) < R * 1.05 || tc(ch).distanceTo(cp) < ch.p.shoulderX * 1.0) flags.push(`CAM_IN ${id}`);
  }
  if (hands) for (const [key, tg] of hands.entries()) {
    const ch = chars.find(([, c]) => key.startsWith(c.root.uuid)); if (!ch) continue;
    const sd = key.slice(-1), d = handPos(ch[1], sd).distanceTo(tg); if (d > 0.08) flags.push(`FLOATING ${ch[0]}.${sd} ${d.toFixed(2)}m`);
  }
  for (let i = 0; i < chars.length; i++) for (let j = i + 1; j < chars.length; j++) {
    const [ia, a] = chars[i], [ib, b] = chars[j];
    if (hc(a).distanceTo(hc(b)) < (a.p.headR + b.p.headR) * 0.95 || tc(a).distanceTo(tc(b)) < (a.p.shoulderX + b.p.shoulderX) * 0.9) flags.push(`OVERLAP ${ia}+${ib}`);
  }
  if (speaker && speaker.root.visible) {
    const H = hc(speaker), p = H.clone().project(cam), fwdH = speaker.J.head.localToWorld(V(0, speaker.p.headR * 0.92, 1)).sub(H).normalize();
    const toCam = cp.clone().sub(H).normalize();
    if (Math.abs(p.x) > 1 || Math.abs(p.y) > 1 || p.z > 1 || fwdH.dot(toCam) < -0.15) flags.push('NO_FACE speaker');
  }
  return allow.length ? flags.filter((f) => !allow.some((x) => f.startsWith(x))) : flags;
}
