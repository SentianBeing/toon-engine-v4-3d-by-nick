// Animated-face test: one character close-up, a timed list of expressions; rendered with tools/render_scene.mjs at 24 fps.
const SEQ = [[0, 'r_noWay'], [0.6, 'r_ringO'], [1.6, 'r_giggle'], [2.4, 'r_sweet'], [3.4, 'r_wink'], [4.0, 'r_happyTalk'], [4.8, 'r_content']];
let ch = null, last = 0;
export default async function (studio, a = {}) {
  const t = a.t || 0;
  if (!ch || (a.frame === 0 && last > t)) {
    studio.clear(); studio.setBackground('warm');
    ch = studio.add(a.who || 'girl', { id: 'f', hair: 'softBangs', colors: { hair: '#2e2346', top: '#e8dcc0' } });
    ch.anim = null; ch.root.rotation.y = -0.15;
    const f = studio.final?.uniforms; if (f?.uGrain) f.uGrain.value = 0;
  }
  const dt = Math.max(0, Math.min(0.1, t - last)) || 1 / 24; last = t;
  let e = SEQ[0][1]; for (const [t0, n] of SEQ) if (t >= t0) e = n;
  if (ch.expression !== e) ch.setExpression(e);
  ch.root.updateMatrixWorld(true); const h = new (await import('three')).Vector3(); ch.J.head.getWorldPosition(h); h.y += 0.42;
  studio.setCamera({ pos: [h.x + 0.35, h.y - 0.05, h.z + 2.2], target: [h.x, h.y - 0.1, h.z], fov: 28 });
  studio.render(dt);
}
