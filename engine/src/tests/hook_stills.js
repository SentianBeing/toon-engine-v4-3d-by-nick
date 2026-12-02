// Fast still checker for the hook: steps the episode module from 0 to each requested time at 4 fps (keeps the
// physics / acting continuous), screenshots are taken by snap_list via window.__shot. a.times = [s,...]
export default async function (studio, a = {}) {
  const m = await import('../episodes/hands_hook.js');
  const times = a.times || [1.5]; const out = [];
  let f = 0;
  for (let t = 0; t <= Math.max(...times) + 1e-6; t += 0.25) { await m.default(studio, { t, frame: f++ }); }
}
