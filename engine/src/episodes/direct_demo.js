// Direction-engine demo/check (2026-11-26): the bully hook with its FIRST shot replaced by a directed move -
// a push-in that lands on the word "hand." and then swings round the subject on "Slamming" (src/direct.js).
//   node tools/render_episode.mjs direct_demo --stills 2.0,2.9,3.6,4.2 --scale 0.5
import { makeDirector as base } from './bully_hook.js';
import { directed } from '../direct.js';

export function makeDirector(studio, timing) {
  const d = base(studio, timing);
  const s = d.shots.find((x) => x.cam && x.t0 <= 2.2 && x.t1 > 3.9) || d.shots[0];
  const k = s.cam[0], P = k.pos, Tg = k.target, mid = [(P[0] + Tg[0]) / 2, P[1], (P[2] + Tg[2]) / 2];
  const r = Math.hypot(P[0] - Tg[0], P[2] - Tg[2]) * 0.55, a = Math.atan2(mid[2] - Tg[2], mid[0] - Tg[0]) + 0.9;
  Object.assign(s, directed([
    { w: ['your'], pos: P, target: Tg, fov: k.fov ?? 30 },
    { w: ['hand.'], pos: mid, target: Tg, fov: (k.fov ?? 30) * 0.7, ease: 'smooth' },
    { w: ['Slamming'], pos: [Tg[0] + Math.cos(a) * r, P[1], Tg[2] + Math.sin(a) * r], target: Tg, fov: (k.fov ?? 30) * 0.7, ease: 'snap', arc: Tg },
  ]));
  return d;
}
