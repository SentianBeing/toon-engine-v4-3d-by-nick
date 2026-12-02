// girl hair turnaround (front, 3/4, side, back) + face close-up
export default async function (studio, a = {}) {
  studio.setBackground('warm'); const f = studio.final?.uniforms; if (f?.uGrain) f.uGrain.value = 0;
  const ry = [0, -0.7, -Math.PI / 2, Math.PI];
  ry.forEach((r, i) => { const ch = studio.add('girl', { id: 'g' + i, hair: a.hair || 'refWavy', colors: { hair: '#2e2346', top: '#e8dcc0', ...(a.colors || {}) } }); ch.anim = null; ch.root.position.x = (i - 1.5) * 1.9; ch.root.rotation.y = r; ch.setExpression('g_smile'); ch.face.tick?.(0, true); });
  studio.setCamera({ pos: [0, 2.6, 10.5], target: [0, 2.3, 0], fov: 34 });
  for (let i = 0; i < 2; i++) studio.render(0);
}
