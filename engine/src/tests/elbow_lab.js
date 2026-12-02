// ELBOW LAB (2026-12-01): shows WHY bent elbows bulge. Arms are two rigid capsules (upper arm on the shoulder joint, forearm
// on the elbow joint): bending makes their round end-caps stick out behind the elbow (the bulge) and push into each other in the
// crease (each capsule draws its own outline -> a line across the inner elbow). Tiles: t in [k, k+1) = one setup:
//   k 0-3  Nick, elbow 0/45/90/135      k 4-7  same, X-RAY (upper arm red, forearm blue, see-through)
//   k 8-11 Mia (cardigan sleeves)        k 12-15 Mia X-RAY
globalThis.__propTweak = 0; globalThis.__classic = true; globalThis.__noemote = true; globalThis.__noreact = true; globalThis.__noao = true;
import * as THREE from 'three';
import { motion, ACT } from '../motion.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const ANG = [0, 45, 90, 135];
const MIA = { hair: 'goldCurls', hoops: '#f2b630', outfit: 'blouseCardi', collarBow: '#e0306e', skirtLen: 0.5,
  colors: { hair: '#ffd23a', hairDark: '#e0961a', hairLight: '#fff6b8', hairLine: '#b4680e', top: '#fbf6f2', outer: '#f4a6c6', skirt: '#4a2a5a', pants: '#4a2a5a', accent: '#ffffff', shoe: '#2a1a2e' },
  face: { sultry: 0.62, colorIris: true, irisDark: '#5a1a7a', irisLight: '#e070d8' } };
let X = null;

function xray(ch) {   /* recolour: every mesh hanging off the shoulder (but not the elbow) red, off the elbow blue; see-through */
  const red = new THREE.MeshBasicMaterial({ color: '#ff3355', transparent: true, opacity: 0.55, depthWrite: false });
  const blue = new THREE.MeshBasicMaterial({ color: '#3388ff', transparent: true, opacity: 0.55, depthWrite: false });
  for (const s of ['L', 'R']) {
    const sh = ch.J['shoulder_' + s], el = ch.J['elbow_' + s];
    el.traverse((o) => { if (o.isMesh) o.material = blue; });
    sh.traverse((o) => { if (o.isMesh && o.material !== blue) { let p = o, under = false; while (p && p !== sh) { if (p === el) under = true; p = p.parent; } if (!under) o.material = red; } });
  }
}

export const TOTAL = 16;
export const SHOT_LIST = Array.from({ length: 16 }, (_, k) => ({ id: 'k' + k, t0: k, t1: k + 1 }));

export default async function (studio, a = {}) {
  const t = a.t || 0;
  if (!X) {
    if (a.oldElbow) globalThis.__oldElbowSink = true;   /* test-only: the pre-fix full shoulder sink, for the before image */
    studio.clear(); if (studio.bg) studio.bg.visible = true;
    const nick = studio.add('mc2NoHat', { id: 'nick' }), nickX = studio.add('mc2NoHat', { id: 'nickX' }), mia = studio.add('girl', { id: 'mia', ...MIA }), miaX = studio.add('girl', { id: 'miaX', ...MIA });
    for (const c of [nick, nickX, mia, miaX]) { c.anim = null; c.noEmote = true; }   /* no idle animation: the test pose must hold */
    xray(nickX); xray(miaX);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ color: '#d8d4cc' })); floor.rotation.x = -Math.PI / 2; studio.scene.add(floor);
    X = { cast: [nick, nickX, mia, miaX], last: 0 };
  }
  const dt = Math.max(0, Math.min(0.1, t - X.last)) || 1 / 24; X.last = t;
  const k = Math.min(15, Math.floor(t)), who = X.cast[Math.floor(k / 4)], ang = ANG[k % 4];
  for (const c of X.cast) { c.root.visible = c === who; c.root.position.set(0, 0, 0); c.root.rotation.set(0, 0, 0); c.rootY = 0; motion(c).lookAt(null); }
  /* right arm: upper arm hangs a little forward + out, elbow bent by ang (forearm swings forward) */
  motion(who).pose({ ...ACT.stand, shoulder_R: [-25, 0, -12], elbow_R: [-ang, 0, 0], shoulder_L: [0, 0, 8], elbow_L: [-10, 0, 0] });
  who.root.updateMatrixWorld(true); const E = V(); who.J.elbow_R.getWorldPosition(E);
  /* camera: from his/her right side, slightly in front + above, close on the elbow */
  const girl = k >= 8; studio.setCamera({ pos: E.clone().add(girl ? V(-1.3, 0.25, 1.7) : V(-1.7, 0.35, 0.9)).toArray(), target: E.clone().add(V(0, -0.12, 0.2)).toArray(), fov: 34 });
  for (let i = 0; i < (a.warm || 1); i++) studio.render(i ? 0 : dt);
}
