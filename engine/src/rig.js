// Generic puppet rig shared by every character (crowd included).
// Character faces +Z. "_L" = character's left = +X.
import * as THREE from 'three';

export const JOINTS = [
  'root', 'hips', 'spine', 'chest', 'neck', 'head',
  'shoulder_L', 'elbow_L', 'wrist_L', 'shoulder_R', 'elbow_R', 'wrist_R',
  'hip_L', 'knee_L', 'ankle_L', 'hip_R', 'knee_R', 'ankle_R',
];

// p = proportions (world units, head diameter ≈ 1.0)
export function buildRig(p) {
  const J = {};
  const mk = (name, parent, x, y, z) => {
    const g = new THREE.Group(); g.name = name; g.position.set(x, y, z);
    if (parent) J[parent].add(g);
    J[name] = g; return g;
  };
  const legLen = p.thigh + p.shin + p.ankleH;
  mk('root', null, 0, 0, 0);
  mk('hips', 'root', 0, legLen, 0);
  mk('spine', 'hips', 0, p.pelvisH, 0);
  mk('chest', 'spine', 0, p.torsoLen * 0.5, 0);
  mk('neck', 'chest', 0, p.torsoLen * 0.5, 0);
  mk('head', 'neck', 0, p.neckLen, 0);
  for (const [s, sx] of [['L', 1], ['R', -1]]) {
    mk('shoulder_' + s, 'chest', sx * p.shoulderX, p.torsoLen * 0.5 - p.shoulderDrop, 0);
    mk('elbow_' + s, 'shoulder_' + s, 0, -p.upperArm, 0);
    mk('wrist_' + s, 'elbow_' + s, 0, -p.foreArm, 0);
    mk('hip_' + s, 'hips', sx * p.hipX, 0, 0);
    mk('knee_' + s, 'hip_' + s, 0, -p.thigh, 0);
    mk('ankle_' + s, 'knee_' + s, 0, -p.shin, 0);
  }
  // rest pose: arms slightly out (A-pose), like the reference idle
  J.shoulder_L.rotation.z = THREE.MathUtils.degToRad(p.restArm ?? 7);
  J.shoulder_R.rotation.z = -THREE.MathUtils.degToRad(p.restArm ?? 7);
  J.root.userData.rest = snapshot(J);
  return J;
}

export function snapshot(J) {
  const s = {};
  for (const k in J) s[k] = J[k].rotation.clone();
  return s;
}

// pose: { joint: [xDeg, yDeg, zDeg] } applied on top of rest
const D = THREE.MathUtils.degToRad;
export function applyPose(J, pose = {}, weight = 1) {
  const rest = J.root.userData.rest;
  for (const k of JOINTS) {
    if (k === 'root' && !pose.root) continue; // root = placement, owned by the scene
    const r = rest[k]; const p = pose[k] || [0, 0, 0];
    J[k].rotation.set(r.x + D(p[0]) * weight, r.y + D(p[1]) * weight, r.z + D(p[2]) * weight);
  }
  if (pose.rootPos) J.root.position.set(...pose.rootPos);
}

export function blendPoses(a, b, t) {
  const out = {};
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  for (const k of keys) {
    if (k === 'rootPos') continue;
    const pa = a[k] || [0, 0, 0], pb = b[k] || [0, 0, 0];
    out[k] = pa.map((v, i) => v + (pb[i] - v) * t);
  }
  return out;
}

// Library of reusable poses (degrees). Mirror-friendly naming.
export const POSES = {
  rest: {},
  idle: { head: [4, 0, 3], neck: [3, 0, 0] },
  shy: { head: [14, -10, 8], neck: [6, 0, 0], shoulder_L: [0, 0, -4], shoulder_R: [0, 0, 4], chest: [4, 0, 0] },
  wave: { shoulder_R: [30, 0, -140], elbow_R: [0, 0, -25], head: [0, 0, -6] },
  cheer: { shoulder_L: [35, 0, 140], shoulder_R: [35, 0, -140], elbow_L: [0, 0, 10], elbow_R: [0, 0, -10], head: [-10, 0, 0] },
  pomsOut: { shoulder_L: [-20, 0, 30], shoulder_R: [-20, 0, -30], elbow_L: [-30, 0, 0], elbow_R: [-30, 0, 0] },
  hug: { shoulder_L: [-95, 0, 18], shoulder_R: [-95, 0, -18], elbow_L: [-15, 0, -55], elbow_R: [-15, 0, 55], head: [8, 0, 14], chest: [6, 0, 0] },
  shrug: { shoulder_L: [0, 0, 35], shoulder_R: [0, 0, -35], elbow_L: [-90, 0, 0], elbow_R: [-90, 0, 0], head: [0, 0, 10] },
  point: { shoulder_R: [-85, 0, -5], head: [0, -15, 0] },
  facepalm: { shoulder_R: [-65, 0, 18], elbow_R: [-125, 0, 0], head: [22, 0, 0] },
  // ---- story poses ----
  sit: { hip_L: [-88, 0, 4], hip_R: [-88, 0, -4], knee_L: [84, 0, 0], knee_R: [84, 0, 0], spine: [-4, 0, 0], shoulder_L: [-12, 0, -2], shoulder_R: [-12, 0, 2], elbow_L: [-35, 0, 0], elbow_R: [-35, 0, 0] },
  crossArms: { shoulder_L: [-45, -90, 0], shoulder_R: [-52, 90, 0], elbow_L: [-100, 0, 0], elbow_R: [-100, 0, 0], head: [-4, 0, 4], chest: [-3, 0, 0] },
  leanOver: { spine: [16, 0, 0], chest: [14, 0, 0], head: [16, 0, 0], shoulder_L: [10, 0, 6], shoulder_R: [10, 0, -6], elbow_L: [-20, 0, 0], elbow_R: [-20, 0, 0] },
  grabShoulders: { spine: [14, 0, 0], chest: [12, 0, 0], head: [6, 0, 0], shoulder_L: [-78, 0, -8], shoulder_R: [-78, 0, 8], elbow_L: [-25, 0, 0], elbow_R: [-25, 0, 0] },
  handMouth: { shoulder_R: [-58, 0, 16], elbow_R: [-128, 0, 0], head: [4, 0, 0], chest: [4, 0, 0] },
  bothHandsMouth: { shoulder_R: [-58, 0, 16], elbow_R: [-128, 0, 0], shoulder_L: [-58, 0, -16], elbow_L: [-128, 0, 0], head: [6, 0, 0], chest: [6, 0, 0] },
  waveFace: { shoulder_L: [-80, 0, 10], elbow_L: [-20, 0, 0] },
  presentPhoto: { shoulder_L: [-40, 0, 40], elbow_L: [-30, 0, 0], shoulder_R: [-10, 0, -10], head: [0, 20, 0] },
  handsHips: { shoulder_L: [0, 0, 22], shoulder_R: [0, 0, -22], elbow_L: [-20, 0, -70], elbow_R: [-20, 0, 70] },
  shiver: { shoulder_L: [-30, 0, -8], shoulder_R: [-30, 0, 8], elbow_L: [-90, 0, 0], elbow_R: [-90, 0, 0], head: [6, 0, 0], chest: [5, 0, 0] },
  walkA: { hip_L: [-24, 0, 0], knee_L: [8, 0, 0], hip_R: [22, 0, 0], knee_R: [18, 0, 0], shoulder_L: [16, 0, 0], shoulder_R: [-16, 0, 0], spine: [3, 0, 0] },
  walkB: { hip_R: [-24, 0, 0], knee_R: [8, 0, 0], hip_L: [22, 0, 0], knee_L: [18, 0, 0], shoulder_R: [16, 0, 0], shoulder_L: [-16, 0, 0], spine: [3, 0, 0] },
};

// ---- debug skeleton overlay ----
export function skeletonHelper(J) {
  const group = new THREE.Group(); group.name = 'skeletonView';
  const jointMat = new THREE.MeshBasicMaterial({ color: '#ffcc00', depthTest: false });
  const rootMat = new THREE.MeshBasicMaterial({ color: '#ff3b6b', depthTest: false });
  const boneMat = new THREE.LineBasicMaterial({ color: '#00e0ff', depthTest: false });
  const balls = [];
  for (const k of JOINTS) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(k === 'root' ? 0.05 : 0.035, 16, 12), k === 'root' || k === 'hips' ? rootMat : jointMat);
    b.renderOrder = 999; b.userData.joint = k;
    group.add(b); balls.push(b);
  }
  const lineGeo = new THREE.BufferGeometry();
  const pairs = [];
  for (const k of JOINTS) { const par = J[k].parent; if (par && JOINTS.includes(par.name)) pairs.push([par.name, k]); }
  lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(pairs.length * 6), 3));
  const lines = new THREE.LineSegments(lineGeo, boneMat); lines.renderOrder = 998;
  group.add(lines);
  const v = new THREE.Vector3();
  group.userData.update = () => {
    balls.forEach(b => { J[b.userData.joint].getWorldPosition(v); b.position.copy(v); });
    const a = lineGeo.attributes.position;
    pairs.forEach(([p, c], i) => {
      J[p].getWorldPosition(v); a.setXYZ(i * 2, v.x, v.y, v.z);
      J[c].getWorldPosition(v); a.setXYZ(i * 2 + 1, v.x, v.y, v.z);
    });
    a.needsUpdate = true;
  };
  return group;
}

// Seated on a bench of height seatY with thighs level: stretch the shins so the feet reach the floor
// (puppet legs are shorter than a pew is tall). k = 0 restores the original shins.
export function fitShins(ch, seatY, k = 1) {
  const p = ch.p, need = seatY - p.ankleH - 0.06;
  const s = k ? Math.max(1, need / p.shin) : 1;
  for (const side of ['L', 'R']) {
    const knee = ch.J['knee_' + side], ankle = ch.J['ankle_' + side];
    knee.children.forEach(c => { if (c !== ankle && c.isMesh) c.scale.y = s; });
    ankle.position.y = -p.shin * s;
  }
}
