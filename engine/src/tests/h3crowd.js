// debug: run hook3 up to t and print the crowd faces
export default async function (studio, a = {}) {
  const E = await import('../episodes/yandere_hook3.js'); globalThis.__dbgCrowd = true;
  for (let t = a.t - 0.5, f = 0; t <= a.t; t += 1 / 24, f++) await E.default(studio, { t, frame: f });
  studio.render?.();
}
