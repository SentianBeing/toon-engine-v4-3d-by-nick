// One full-resolution Part 2 frame at a.t (stepped from a.from so motion/springs settle), overlays + captions on.
//   LOOK=ref node tools/snap.mjs src/tests/p2_frame.js out.png 1920 1080 '{"t":1.2,"from":0}'
import P2 from '../episodes/yandere_p2.js';
export default async function (studio, a = {}) {
  const t1 = a.t ?? 1, t0 = a.from ?? Math.max(0, t1 - 0.6);
  let first = true;
  for (let t = t0; t <= t1 + 1e-6; t += 1 / 24) { await P2(studio, { t, frame: first ? 0 : 1, warm: first ? 6 : 1 }); first = false; }
}
