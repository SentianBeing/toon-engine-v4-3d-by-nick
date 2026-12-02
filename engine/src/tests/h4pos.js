export default async function (studio, a = {}) {
  const E = await import('../episodes/yandere_hook4.js');
  let first = true; for (let t = 23.4; t <= 24; t += 1 / 24) { await E.default(studio, { t, frame: first ? 0 : 1, warm: first ? 6 : 1 }); first = false; }
  const f = (v) => v.x.toFixed(2) + ',' + v.y.toFixed(2) + ',' + v.z.toFixed(2), P = (ch, j) => ch.J[j].getWorldPosition(new (ch.root.position.constructor)());
  const n = studio.characters.nick, m = studio.characters.mia; n.root.updateMatrixWorld(true); m.root.updateMatrixWorld(true);
  console.log('CHECK nick head', f(P(n, 'head')), 'hips', f(P(n, 'hips')), 'ankleL', f(P(n, 'ankle_L') || P(n, 'knee_L')));
  console.log('CHECK mia head', f(P(m, 'head')), 'hips', f(P(m, 'hips')), 'knee_L', f(P(m, 'knee_L')), 'ankle_L', f(P(m, 'ankle_L') || P(m, 'knee_L')));
  let b = null; studio.scene.traverse((o) => { if (!b && o.isGroup && o.children.length === 7 && o.visible) b = o; }); if (b) console.log('CHECK burrito', f(b.position));
}
