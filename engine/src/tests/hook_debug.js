// step the hook to a.t, then look from a.cam = [pos, target]
export default async function (studio, a = {}) {
  const m = await import('../episodes/hands_hook.js');
  let f = 0; for (let t = 0; t <= a.t + 1e-6; t += 0.25) await m.default(studio, { t, frame: f++ });
  if (a.cam) { studio.setCamera({ pos: a.cam[0], target: a.cam[1], fov: a.fov || 40 }); studio.render(0); }
}
