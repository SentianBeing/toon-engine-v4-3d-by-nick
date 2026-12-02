// Character wrapper: rig + face + procedural animation + debug views.
import * as THREE from 'three';
import { applyPose, blendPoses, POSES, skeletonHelper, JOINTS } from './rig.js';
import { EXPRESSIONS, VISEMES } from './face.js';
import { pompom } from './parts.js';

export class Character {
  constructor(name, J, face, proportions, opts = {}) {
    this.name = name; this.J = J; this.face = face; this.p = proportions;
    this.root = J.root;
    this.root.userData.character = this;
    J.head.traverse(o => { o.userData.noRecv = true; });   // see studio.duskUpdate
    this.anim = 'idle'; this.time = 0;
    this.basePose = 'idle';
    this.expression = 'neutral';
    this.talking = false;
    this.autoBlink = true;
    this.nextBlink = 1.5; this.blinkT = -1;
    this.skeleton = skeletonHelper(J);
    this.props = {};
    this.dynamics = [];
    this.rootY = 0;        // vertical offset of the root (sitting, hopping) when no walk/cheer anim drives it
    this.lipSync = null;   // 0..1 loudness -> mouth shapes (overrides expression mouth while set)   // secondary motion (hair physics etc.), updated after the pose
    this.setExpression(opts.expression || 'neutral');
    applyPose(J, POSES.idle);
  }
  setExpression(name) { this._baseExpr = name; if (this._ovr) return; this._applyExpr(name); }
  _applyExpr(name) { if (name !== this.expression) this._exprAt = this.motion?.t ?? 0; this.expression = name; this.face.set(name); }
  // a short reaction face on top of the scene's chosen one (fx/beats.js listener reactions); null = back to the scene's face
  setFaceOverride(name) { if (name) { if (this._ovr === name) return; this._ovr = name; this._applyExpr(name); } else if (this._ovr) { this._ovr = null; this._applyExpr(this._baseExpr ?? this.expression); } }
  setPose(nameOrPose) { this.anim = null; this.basePose = nameOrPose; applyPose(this.J, typeof nameOrPose === 'string' ? POSES[nameOrPose] : nameOrPose); }
  play(anim) { this.anim = anim; this.time = 0; }
  attach(propName, joint) {
    let obj;
    if (propName === 'pompom') { obj = pompom(); obj.position.y = -0.1; }
    this.J[joint].add(obj); this.props[joint] = obj; return obj;
  }
  // Shows joint balls/bones and turns body ghosted
  setSkeletonView(on, scene) {
    if (on) scene.add(this.skeleton); else scene.remove(this.skeleton);
    this.root.traverse(o => {
      if (!o.isMesh) return;
      if (o.userData.isOutline) { o.visible = !on; return; }
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      mats.forEach(m => {
        if (m.userData.origOpacity === undefined) m.userData.origOpacity = { o: m.opacity, t: m.transparent, d: m.depthWrite };
        m.transparent = on ? true : m.userData.origOpacity.t;
        m.opacity = on ? 0.28 : m.userData.origOpacity.o;
        m.depthWrite = on ? false : m.userData.origOpacity.d;
        m.needsUpdate = true;
      });
    });
    this.skeletonOn = on;
  }

  update(dt) {
    this.time += dt;
    const t = this.time;
    // ---- body animation ----
    let pose = typeof this.basePose === 'string' ? POSES[this.basePose] : this.basePose;
    const S = Math.sin;
    if (this.anim === 'idle' || this.anim === 'talk') {
      pose = blendPoses(POSES.idle, {
        chest: [S(t * 1.6) * 1.5, 0, 0],
        head: [4 + S(t * 0.9) * 2, S(t * 0.5) * 6, 3 + S(t * 0.7) * 3],
        shoulder_L: [S(t * 1.6) * 2, 0, S(t * 1.6) * 1.5],
        shoulder_R: [-S(t * 1.6) * 2, 0, -S(t * 1.6) * 1.5],
      }, 1);
      if (this.anim === 'talk') pose.head[0] += S(t * 7) * 2.5;
    } else if (this.anim === 'walk') {
      const w = (S(t * 6) + 1) / 2;
      pose = blendPoses(POSES.walkA, POSES.walkB, w);
      this.J.root.position.y = Math.abs(Math.cos(t * 6)) * 0.035;
    } else if (this.anim === 'wave') {
      pose = { ...POSES.wave, elbow_R: [0, 0, -25 + S(t * 9) * 25], head: [0, 0, -6 + S(t * 2) * 3] };
    } else if (this.anim === 'cheer') {
      const k = (S(t * 7) + 1) / 2;
      pose = blendPoses(POSES.pomsOut, POSES.cheer, k);
      this.J.root.position.y = Math.max(0, S(t * 7)) * 0.08;
    } else if (this.anim === 'excited') {
      // little hops + quick head turns: shows off hair physics
      const hop = Math.max(0, S(t * 8));
      pose = blendPoses(POSES.idle, {
        chest: [-4 * hop, S(t * 2.2) * 12, 0], spine: [0, S(t * 2.2) * 8, 0],
        head: [-6 * hop, S(t * 2.2) * 28, S(t * 4.4) * 6],
        shoulder_L: [20, 0, 25 + hop * 20], shoulder_R: [20, 0, -25 - hop * 20],
        elbow_L: [-70, 0, 0], elbow_R: [-70, 0, 0],
        knee_L: [hop * 12, 0, 0], knee_R: [hop * 12, 0, 0], hip_L: [-hop * 8, 0, 0], hip_R: [-hop * 8, 0, 0],
      }, 1);
      this.J.root.position.y = hop * 0.09;
    } else if (this.anim === 'nervous') {
      pose = blendPoses(POSES.shy, { head: [14 + S(t * 3) * 2, -10 + S(t * 1.3) * 8, 8] }, 1);
    }
    if (this.anim) applyPose(this.J, pose);
    if (this.anim !== 'walk' && this.anim !== 'cheer' && this.anim !== 'excited') this.J.root.position.y = this.rootY;
    if (this.dynamics.length) { this.root.updateMatrixWorld(true); for (const d of this.dynamics) d.update(dt, t); }

    // ---- blink ----
    if (this.face.style.anim) this.face.tick(dt);
    else if (this.autoBlink && !['happy', 'kiss', 'blink'].includes(this.expression)) {
      this.nextBlink -= dt;
      if (this.nextBlink <= 0 && this.blinkT < 0) { this.blinkT = 0; }
      if (this.blinkT >= 0) {
        this.blinkT += dt;
        const closed = this.blinkT < 0.11;
        if (closed !== this.face.blinkOverride) { this.face.blinkOverride = closed; this.face.redraw(); }
        if (!closed) { this.blinkT = -1; this.nextBlink = 2 + Math.random() * 3; }
      }
    }
    // ---- talk visemes (replace with audio-driven values later) ----
    if (this.lipSync != null) {
      const a = this.lipSync, v = a < 0.07 ? null : a < 0.22 ? 'E' : a < 0.45 ? 'A' : 'O';
      if (v !== this.face.mouthOverride) { this.face.mouthOverride = v; this.face.redraw(); }
    } else if (this.anim === 'talk') {
      const v = VISEMES[Math.floor(t * 9) % VISEMES.length];
      if (v !== this.face.mouthOverride) { this.face.mouthOverride = v; this.face.redraw(); }
    } else if (this.face.mouthOverride) { this.face.mouthOverride = null; this.face.redraw(); }
    if (this.skeletonOn) this.skeleton.userData.update();
  }
}
