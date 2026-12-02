// Demo of the reference camera/editing grammar (src/cam/refcam.js): 7 shots, ~2 s each, slow moves, whip transitions,
// expressions flipping mid-shot. Rendered by tools/render_scene.mjs (pass --sec to match CUT.total).
import * as THREE from 'three';
import * as WB from '../env/westbrook.js';
import { closeUp, bigCloseUp, overShoulder, twoShot, wide, cutList, applyCut } from '../cam/refcam.js';
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
let W = null;
function build(studio) {
  studio.clear(); if (studio.bg) studio.bg.visible = false;
  const S = WB.buildWBHallway(0); S.root.visible = true; studio.scene.add(S.root);
  const mc = studio.add('mc2', { id: 'mc' });
  const girl = studio.add('girl', { id: 'girl', hair: 'longStraight', colors: { hair: '#2e2346', top: '#e8dcc0' }, face: { irisDark: '#2a1d4a', irisLight: '#8a6ad8' } });
  girl.root.position.set(0.7, 0, 4); girl.root.rotation.y = -1.0;
  const C = cutList([
    { dur: 2.6, cam: wide(new THREE.Vector3(0, 0, 3), { dist: 12, height: 3.2, crane: 0.9, truck: 1.0 }) },        // establishing: MC walks in
    { dur: 2.0, cam: closeUp(mc, { angle: -0.6 }), whipOut: 1 },                                                     // CU MC, notices her -> whip
    { dur: 1.8, cam: closeUp(girl, { angle: 0.6 }), whipIn: 1 },                                                      // whip into her CU, she waves
    { dur: 2.2, cam: overShoulder(mc, girl, { out: -1.4 }) },                                                        // OTS: she talks
    { dur: 1.6, cam: bigCloseUp(mc, { angle: -0.45 }) },                                                              // big CU: shock -> flustered
    { dur: 2.4, cam: twoShot(mc, girl, { dist: 4.4 }) },                                                              // two-shot: both talk
    { dur: 1.8, cam: closeUp(girl, { angle: 0.5, push: 0.08 }), whipOut: -1 },                                        // CU her teasing smile -> whip out
  ]);
  W = { S, mc, girl, C, last: 0, ex: {} };
}
const setE = (ch, e) => { if (W.ex[ch.root.uuid] !== e) { W.ex[ch.root.uuid] = e; ch.setExpression(e); } };
export const TOTAL = 14.4;
export default async function (studio, a = {}) {
  const t = a.t || 0;
  if (!W || (a.frame === 0 && W.last > t)) build(studio);
  const dt = Math.max(0, Math.min(0.1, t - W.last)) || 1 / 24; W.last = t;
  const { S, mc, girl, C } = W, fr = C.at(t), i = fr.index;
  // --- blocking: MC walks in during shot 0, then turns to her
  const walk = Math.min(1, t / 2.5);
  mc.root.position.set(-0.7, 0, THREE.MathUtils.lerp(-2.5, 4.0, walk));
  mc.root.rotation.y = THREE.MathUtils.lerp(0, 1.0, sm(2.3, 3.0, t));
  mc.anim = t < 2.5 ? 'walk' : (i === 5 ? 'talk' : 'idle');
  girl.anim = i === 2 ? 'wave' : (i === 3 || i === 5 ? 'talk' : 'idle');
  // --- expressions flip inside shots, like the reference
  const E = [   // reference presets (face.js REF_EXPRESSIONS)
    ['r_smile', 'r_neutral'], [fr.u < 0.55 ? 'r_neutral' : 'r_ringO', 'r_neutral'], ['r_shock', 'r_wink'], ['r_worried', 'r_happyTalk'],
    [fr.u < 0.45 ? 'r_stunned' : 'r_bashful', 'r_smile'], [fr.u < 0.5 ? 'r_worried' : 'r_cheerful', 'r_laugh'], ['r_flustered', 'r_teaseWink'],
][i];
  setE(mc, E[0]); setE(girl, E[1]);
  applyCut(studio, fr, S.crowds);
  for (let k = 0; k < (a.warm || 1); k++) { S.update(t); studio.render(k ? 0 : dt); }
}
