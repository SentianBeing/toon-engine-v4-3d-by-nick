// 24 fps strip of the hook: step to a.t0 (4 fps), then a.n frames at 24 fps, tiled into one canvas
export default async function (studio, a = {}) {
  const m = await import('../episodes/hands_hook.js');
  let f = 0, t = 0; for (; t < a.t0 - 1e-6; t += 0.25) await m.default(studio, { t, frame: f++ });
  const n = a.n || 18, cols = a.cols || 6, W = innerWidth / cols, H = W * 9 / 16;
  const out = document.createElement('canvas'); out.width = innerWidth; out.height = Math.ceil(n / cols) * H; const o = out.getContext('2d');
  for (let i = 0; i < n; i++) { await m.default(studio, { t: a.t0 + i / 24, frame: f++ });
    const c = studio.renderer.domElement; o.drawImage(c, 0, 0, c.width, c.height, (i % cols) * W, Math.floor(i / cols) * H, W, H);
    o.fillStyle = '#ffd23f'; o.font = 'bold 16px Arial'; o.fillText('f' + i, (i % cols) * W + 6, Math.floor(i / cols) * H + 18); }
  out.style.cssText = 'position:fixed;left:0;top:0;z-index:300'; document.body.appendChild(out);
}
