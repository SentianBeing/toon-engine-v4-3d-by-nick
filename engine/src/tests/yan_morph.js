// Expression-morph test clip for the gold-curls girl (2026-11-28): cycles sultry -> yandere expressions on a close-up so the
// spring transitions (overshoot/settle, fading effects, heart pupils growing, dead eyes cross-fading, blink-through swaps) can be judged.
//   node tools/render_scene.mjs src/tests/yan_morph.js ../previews/yan_morph.mp4 --w 960 --h 960 --sec 14 --fps 24 --look ref
import * as THREE from 'three';
const SPEC = { hair: 'goldCurls', hoops: '#f2b630', outfit: 'blouseCardi', collarBow: '#e0306e', skirtLen: 0.5,
  colors: { hair: '#ffd23a', hairDark: '#e0961a', hairLight: '#fff6b8', hairLine: '#b4680e', top: '#fbf6f2', outer: '#f4a6c6', skirt: '#4a2a5a', pants: '#4a2a5a', accent: '#ffffff', shoe: '#2a1a2e' },
  face: { sultry: 0.48, colorIris: true, irisDark: '#5a1a7a', irisLight: '#e070d8' } };
// [time, expression, head tilt (rad, + = toward her left shoulder), label]
const TL = [[0, 'g_sultry', 0.0], [1.4, 'g_sultrySmile', 0.08], [2.8, 'g_yanSweet', 0.14], [4.2, 'g_yanLove', -0.06], [5.8, 'g_yanStare', 0.0],
  [7.2, 'g_yanCreepy', 0.32], [8.8, 'g_yanSnap', 0.0], [10.2, 'g_yanGiggle', 0.18], [11.6, 'g_sultry', 0.0], [12.6, 'g_yanStare', 0.3]];
let X = null;
function build(studio) {
  for (const id of Object.keys(studio.characters || {})) studio.remove?.(id);
  studio.setBackground?.('#2a2140');
  const f = studio.final?.uniforms; if (f?.uGrain) f.uGrain.value = 0;
  const ch = studio.add('girl', { id: 'yan', ...SPEC, x: 0 }); ch.anim = null; ch.root.rotation.y = 0.18;
  X = { ch, last: 0, tilt: 0, tv: 0, cur: null };
}
export default async function (studio, a = {}) {
  const t = a.t || 0;
  if (!X || a.frame === 0) build(studio);
  const dt = Math.max(1 / 240, Math.min(0.1, t - X.last)) || 1 / 24; X.last = t;
  const { ch } = X;
  const cue = [...TL].reverse().find(c => t >= c[0]);
  if (cue[1] !== X.cur) { ch.setExpression(cue[1]); X.cur = cue[1]; }
  // head tilt on a spring too (the creepy yandere head-tilt): overshoots slightly and settles
  for (let i = 0; i < 4; i++) { const h = dt / 4; X.tv += (160 * (cue[2] - X.tilt) - 2 * 0.55 * Math.sqrt(160) * X.tv) * h; X.tilt += X.tv * h; }
  ch.J.head.rotation.z = X.tilt; ch.J.head.rotation.x = -0.04 + 0.015 * Math.sin(t * 1.3);   // + a faint idle drift
  ch.root.updateMatrixWorld(true);
  const hp = ch.J.head.getWorldPosition(new THREE.Vector3());
  studio.setCamera({ pos: [hp.x + 0.25, hp.y + 0.5, hp.z + 3.2], target: [hp.x, hp.y + 0.32, hp.z], fov: 26 });
  for (let w = 0; w < (a.warm || 1); w++) studio.render(w ? 0 : dt);
}
