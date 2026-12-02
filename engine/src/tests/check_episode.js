// Whole-episode check pass (fast, low-res, every 4th frame): runs checkFrame on each sampled frame and prints a per-shot report.
//   LOOK=ref node tools/snap.mjs src/tests/check_episode.js ../previews/CHECK.png 640 360 '{"ep":"yandere_p3","step":4}'
// The episode may export `checkInfo(t) -> { speaker, hands }` so the checker knows who is speaking + which hands had targets.
import { checkFrame } from '../fx/pose_check.js';
export default async function (studio, a = {}) {
  if (a.noemote) globalThis.__noemote = true;
  const E = await import(`../episodes/${a.ep}.js`), run = E.default, shots = E.SHOT_LIST || [], total = E.TOTAL || 60, step = (a.step || 4) / 24;
  const per = new Map(); let first = true, prevF = new Set(), prevShot = null;
  // optional window: '{"from":0,"to":20,"step":1}' (step 1 = every frame, sampled every `every` frames)
  const t0 = a.from || 0, t1 = a.to ?? total, every = a.every || 1; let fi = 0;
  for (let t = t0; t < t1; t += step) {
    await run(studio, { t, frame: first ? 0 : 1, warm: 1 }); first = false; if ((fi++ % every) !== 0) continue;
    const shot = shots.find((s) => t >= s.t0 && t < s.t1), sh = shot?.id || '?';
    if (shot && t - shot.t0 < 0.09) continue;   // the 1-2 frames right on a cut: IK is re-seeding (invisible at 24 fps) - judged from frame 3 on
    const info = E.checkInfo ? E.checkInfo(t) : {}, flags = checkFrame(studio, info);
    // FLOATING must persist across two samples (~1/3 s): a hand travelling from one spot to the next is motion, not floating
    const fk = (f) => f.split(' ').slice(0, 2).join(' '), now = new Set(flags.filter((f) => f.startsWith('FLOATING')).map(fk));
    const kept = flags.filter((f) => !f.startsWith('FLOATING') || (prevF.has(fk(f)) && prevShot === sh)); prevF = now; prevShot = sh;
    flags.length = 0; flags.push(...kept);
    if (flags.length) { if (!per.has(sh)) per.set(sh, new Map()); const m = per.get(sh); for (const f of flags) m.set(f, (m.get(f) || 0) + 1); }
  }
  const lines = []; for (const [sh, m] of per) lines.push(`${sh}: ` + [...m.entries()].map(([f, n]) => `${f} x${n}`).join(', '));
  console.log('CHECK ' + a.ep + ' ' + (lines.length ? lines.length + ' shots flagged' : 'CLEAN'));
  for (const l of lines) console.log('CHECK  ' + l);
  const out = document.createElement('div'); out.style.cssText = 'position:fixed;inset:0;background:#14162a;color:#fff;font:14px monospace;padding:12px;z-index:999;white-space:pre-wrap';
  out.textContent = lines.join('\n') || 'CLEAN'; document.body.appendChild(out);
}
