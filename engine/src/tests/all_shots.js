// contact sheet of EVERY shot of an episode at fraction f (default 0.75): '{"ep":"yandere_p4","f":0.25}'
import grid from './ep_at.js';
export default async function (studio, a) {
  const E = await import(`../episodes/${a.ep}.js`); const S = E.SHOT_LIST.filter((s, i) => ((s.t1 ?? E.SHOT_LIST[i + 1]?.t0 ?? E.TOTAL) - s.t0) > 0.25);
  return grid(studio, { ...a, at: S.map((s) => [s.id, a.f ?? 0.75]) });
}
