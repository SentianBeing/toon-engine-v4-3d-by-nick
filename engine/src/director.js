// Director: deterministic frame-by-frame playback of a shot list against narration timing.
//   const d = new Director(studio, timing, buildShots)  -> d.frame(i) renders frame i
// Shots: { t0, cam: [{u, pos, target, fov, roll}], ease, shake, setup(ctx), update(ctx, u, t, shot) }
// Timing (from tools/tts_kokoro.py): lines[{id,start,end,zoe,chunks[]}], envelope[] at fps.
import * as THREE from 'three';
import { blendPoses, applyPose, POSES } from './rig.js';
import { directedState } from './direct.js';      // the direction engine (beat-anchored camera moves), ported from V5

export const ease = {
  lin: t => t,
  inOut: t => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2),
  out: t => 1 - (1 - t) ** 3,
  in: t => t * t * t,
  outQuint: t => 1 - (1 - t) ** 5,
  inOutSine: t => -(Math.cos(Math.PI * t) - 1) / 2,
};
export const clamp01 = x => Math.min(1, Math.max(0, x));
export const seg = (u, a, b) => clamp01((u - a) / (b - a));       // remap u in [a,b] -> 0..1

const V = new THREE.Vector3(), Tg = new THREE.Vector3();
function noise(t, s) { return Math.sin(t * 1.7 + s) * 0.6 + Math.sin(t * 3.1 + s * 2.3) * 0.3 + Math.sin(t * 7.3 + s * 5.1) * 0.1; }

export class Director {
  constructor(studio, timing, shotsFn, { fps = 24 } = {}) {
    this.studio = studio; this.timing = timing; this.fps = fps;
    this.L = Object.fromEntries(timing.lines.map(l => [l.id, l]));
    this.ctx = { studio, director: this, L: this.L, poses: POSES, blend: blendPoses, ease, seg, exprCache: new Map(), fx: studio.final.uniforms };
    this.shots = shotsFn(this.ctx);
    this.shots.forEach((s, i) => { s.t1 = i + 1 < this.shots.length ? this.shots[i + 1].t0 : timing.duration; s.index = i; });
    this.current = null;
    this.sub = document.getElementById('sub'); this.card = document.getElementById('card');
    this.lastChunk = null; this.chunkT = 0;
    this.chunks = timing.lines.flatMap(l => l.chunks.map(c => ({ ...c, line: l.id })));
    this.frames = Math.ceil(timing.duration * fps);
  }
  shotAt(t) { for (let i = this.shots.length - 1; i >= 0; i--) if (t >= this.shots[i].t0) return this.shots[i]; return this.shots[0]; }

  frame(i) {
    const t = i / this.fps, dt = 1 / this.fps, ctx = this.ctx;
    ctx.t = t; ctx.frame = i;
    const shot = this.shotAt(t);
    if (shot !== this.current) {
      // reset per-shot post FX to defaults, then let the shot set its look
      Object.assign(ctx.look = {}, { sat: 1, exposure: 1, frost: 0, fade: 0, rewind: 0, flash: 0, vig: 0.38, ca: 1.3, grain: 0 },
        this.studio.refLook ? { sat: 1.1, exposure: 1.04, vig: 0.18, ca: 0, grade: 0 } : {});   // REF (HD toon) preset defaults; shots can still override
      this.current = shot; shot.setup && shot.setup(ctx, shot);
    }
    ctx.labels = [];
    const u = clamp01((t - shot.t0) / (shot.t1 - shot.t0));
    shot.update && shot.update(ctx, u, t, shot);
    this.camera(shot, u, t); if (ctx.postCam) { this.studio.camera.updateMatrixWorld(); ctx.postCam(); }
    // look
    const f = ctx.fx, lk = ctx.look;
    f.uSat.value = lk.sat; if (f.uGrade) f.uGrade.value = lk.grade ?? (+new URLSearchParams(location.search).get('grade') || 0); f.uExposure.value = lk.exposure; f.uFrost.value = lk.frost; f.uFade.value = lk.fade; f.uRewind.value = lk.rewind;
    f.uFlash.value = lk.flash; f.uVig.value = lk.vig; f.uCA.value = lk.ca; f.uGrain.value = lk.grain;
    // lip sync for quoted lines
    const env = this.timing.envelope[Math.min(i, this.timing.envelope.length - 1)] || 0;
    const zl = this.timing.lines.find(l => l.quotes && l.quotes.length ? l.quotes.some(([a, b]) => t >= a && t <= b) : (l.zoe && t >= l.start && t <= l.start + (l.end - l.start) * (ctx.lipEnd?.[l.id] ?? 1)));
    if (ctx.speakers) {   // per-line speaker: ctx.speakers(who) -> character
      const sp = zl && zl.who ? ctx.speakers(zl.who) : null;
      for (const ch of ctx.talkers || []) ch.lipSync = ch === sp ? env : null;
    } else if (ctx.lipTarget) ctx.lipTarget.lipSync = zl ? env : null;
    this.subtitles(t);
    ctx.env && ctx.env.update(t, dt);
    this.studio.render(dt);
    this.drawLabels(t);
  }

  camera(shot, u, t) {
    if (shot.directed) {            // a DIRECTED shot (src/direct.js): beats anchored to words, eased per segment
      const st = directedState(this.timing, shot, t), amp = shot.drift ?? 0.006;
      const pos = [st.pos[0] + noise(t, 1) * amp, st.pos[1] + noise(t, 2) * amp, st.pos[2]], target = [st.target[0] + noise(t, 3) * amp * 0.6, st.target[1] + noise(t, 4) * amp * 0.6, st.target[2]];
      this.studio.setCamera({ pos, target, fov: st.fov, roll: st.roll + (shot.shake ? shot.shake(u, t) * 40 : 0) });
      if (st.focus != null && this.studio.dof) this.studio.dof.focus = st.focus;
      return;
    }
    const keys = shot.cam; if (!keys) return;
    const e = (shot.ease || ease.inOut)(u);
    let a = keys[0], b = keys[keys.length - 1];
    for (let k = 0; k < keys.length - 1; k++) if (e >= keys[k].u && e <= keys[k + 1].u) { a = keys[k]; b = keys[k + 1]; break; }
    const k = b.u > a.u ? (e - a.u) / (b.u - a.u) : 0;
    const lerp = (x, y) => x + (y - x) * k;
    V.set(...a.pos).lerp(Tg.set(...b.pos), k);
    const pos = V.clone(), target = Tg.set(...a.target).lerp(new THREE.Vector3(...b.target), k).clone();
    // never locked off: gentle handheld drift + optional shake
    const amp = 0.018 + (shot.shake ? shot.shake(u, t) : 0);
    pos.x += noise(t, 1) * amp; pos.y += noise(t, 2) * amp; target.x += noise(t, 3) * amp * 0.6; target.y += noise(t, 4) * amp * 0.6;
    const roll = lerp(a.roll ?? 0, b.roll ?? 0) + noise(t, 5) * (shot.shake ? shot.shake(u, t) * 40 : 0.15);
    this.studio.setCamera({ pos: pos.toArray(), target: target.toArray(), fov: lerp(a.fov ?? 30, b.fov ?? 30), roll });
  }

  // 2D labels pinned to 3D points: ctx.labels.push({ key, at: Vector3 | ()=>Vector3, text, sub, t0, color, side })
  drawLabels(t) {
    const layer = this.labelLayer || (this.labelLayer = document.getElementById('labels'));
    if (!layer) return;
    const want = new Set();
    const cam = this.studio.camera, W = this.studio.w, H = this.studio.h;
    for (const L of this.ctx.labels || []) {
      want.add(L.key);
      let el = layer.querySelector(`[data-k="${L.key}"]`);
      if (!el) { el = document.createElement('div'); el.className = 'tag ' + (L.cls || ''); el.dataset.k = L.key; el.innerHTML = `<div class="pill"><b></b><i></i></div><div class="stem"></div>`; layer.appendChild(el); }
      el.querySelector('b').textContent = L.text; el.querySelector('i').textContent = L.sub || ''; el.querySelector('i').style.display = L.sub ? '' : 'none';
      if (L.color) el.querySelector('.pill').style.background = L.color;
      const p = (typeof L.at === 'function' ? L.at() : L.at).clone().project(cam);
      const x = (p.x * 0.5 + 0.5) * W, y = (-p.y * 0.5 + 0.5) * H;
      const k = clamp01((t - (L.t0 ?? 0)) / 0.25), pop = ease.out(k) + 0.12 * Math.sin(k * Math.PI);
      el.style.left = x + 'px'; el.style.top = y + 'px'; el.style.opacity = p.z < 1 ? k : 0;
      el.style.transform = `translate(-50%, -100%) scale(${0.6 + 0.4 * pop}) rotate(${L.rot ?? 0}deg)`;
    }
    for (const el of [...layer.children]) if (!want.has(el.dataset.k)) el.remove();
  }

  subtitles(t) {
    // current chunk; hold the last one through short pauses
    let c = null;
    for (const ch of this.chunks) { if (t >= ch.start - 0.05 && t < ch.end + 0.35) c = ch; }
    const text = c ? c.text : '';
    if (c !== this.lastChunk) { this.lastChunk = c; this.chunkT = t; this.sub.textContent = text; this.sub.className = c && c.line === 'L01' ? 'big' : ''; }
    const k = clamp01((t - this.chunkT) / 0.12);
    this.sub.style.transform = `scale(${0.82 + 0.18 * ease.out(k) + 0.05 * Math.sin(k * Math.PI)})`;
    this.sub.style.opacity = c ? 1 : 0;
    if (this.ctx.subText != null) { this.sub.textContent = this.ctx.subText; this.sub.style.opacity = 1; this.ctx.subText = null; }
  }
}

// helpers for shots --------------------------------------------------------------
export function setExpr(ctx, ch, e) {
  const key = typeof e === 'string' ? e : JSON.stringify(e);
  if (ctx.exprCache.get(ch) === key) return;
  ctx.exprCache.set(ch, key); ch.expression = typeof e === 'string' ? e : 'custom'; ch.face.set(e);
}
export function pose(ch, p) { ch.anim = null; ch.basePose = p; applyPose(ch.J, p); }
export function walkCycle(t, hz = 6) { return blendPoses(POSES.walkA, POSES.walkB, (Math.sin(t * hz) + 1) / 2); }
export function over(p, extra) { return { ...p, ...extra }; }
