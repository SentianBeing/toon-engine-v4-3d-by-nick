// Scene-director demo: the director picks every shot, face and gesture from the script (src/cam/scene_director.js).
// Captions are burned in (speaker: line) so the direction can be checked against the words.
import * as THREE from 'three';
import * as WB from '../env/westbrook.js';
import { SceneDirector, autoTime } from '../cam/scene_director.js';
export const BEATS = autoTime([
  { type: 'establish', text: 'Monday morning, the hallway is packed.', dur: 2.4 },
  { type: 'say', who: 'mia', text: 'Hey, Kai!' },                                   // she is ~6 m away -> a real wave
  { type: 'act', who: 'mia', text: 'Mia jogs over.', move: { who: 'mia', to: [0.75, 4.0] }, dur: 2.0 },
  { type: 'say', who: 'kai', text: 'Hi.' , dur: 1.1 },                              // now 1.5 m apart: "hi" must NOT be a big wave
  { type: 'say', who: 'mia', text: 'You were staring at me in class, admit it.' },
  { type: 'react', who: 'kai', text: 'Kai freezes.', emo: 'stunned', dur: 1.3 },
  { type: 'say', who: 'kai', text: 'Wait, what?! I was looking at the board!' },
  { type: 'say', who: 'mia', text: 'The board?', dur: 0.9 },
  { type: 'say', who: 'kai', text: 'Yes!', dur: 0.8 },
  { type: 'say', who: 'mia', text: 'Hahaha, you are so bad at lying.', emo: 'laugh' },
  { type: 'say', who: 'kai', text: 'Um... it is not like I was trying to look at you or anything, I just happened to see you.', emo: 'flustered' },
  { type: 'pause', text: 'For a moment, neither of them speaks.', dur: 1.8, both: true },
  { type: 'say', who: 'mia', text: 'You are cute when you are nervous.', hearFace: 'r_flustered' },
]);
let W = null, cap = null;
function build(studio) {
  studio.clear(); if (studio.bg) studio.bg.visible = false;
  const S = WB.buildWBHallway(0); S.root.visible = true; studio.scene.add(S.root);
  const kai = studio.add('mc2', { id: 'kai' });
  const mia = studio.add('girl', { id: 'mia', hair: 'softBangs', colors: { hair: '#2e2346', top: '#e8dcc0' } });
  kai.root.position.set(-0.75, 0, 4.0); mia.root.position.set(1.6, 0, -1.6);
  const D = new SceneDirector({ cast: { kai, mia }, A: 'kai', B: 'mia', beats: BEATS, bounds: { x: [-3.3, 3.3], z: [-30, 30], y: [0.5, 6.5] } });
  window.__plan = D.table();
  cap = document.getElementById('cap') || Object.assign(document.body.appendChild(document.createElement('div')), { id: 'cap' });
  cap.style.cssText = 'position:fixed;left:0;right:0;bottom:6%;text-align:center;z-index:200;font:600 4.2vh Fredoka,sans-serif;color:#fff;text-shadow:0 0 6px #000,0 3px 0 #000';
  W = { S, D, last: 0 };
}
export const TOTAL = BEATS[BEATS.length - 1].t1 + 0.4;
export default async function (studio, a = {}) {
  const t = a.t || 0;
  if (!W || (a.frame === 0 && W.last > t)) build(studio);
  const dt = Math.max(0, Math.min(0.1, t - W.last)) || 1 / 24; W.last = t;
  const { beat } = W.D.apply(studio, t, { crowds: W.S.crowds });
  const on = t >= beat.t0 && t <= beat.t1 && beat.text;
  cap.textContent = on ? (beat.type === 'say' ? `${beat.who.toUpperCase()}: ${beat.text}` : beat.text) : '';
  for (let k = 0; k < (a.warm || 1); k++) { W.S.update(t); studio.render(k ? 0 : dt); }
}
