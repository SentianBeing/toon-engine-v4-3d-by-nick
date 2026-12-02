export default async function (studio, a = {}) {
  const E = await import('../episodes/yandere_hook4.js');
  await E.default(studio, { t: 24, frame: 0, warm: 6 });
  const R = studio.scene.children; let rooms = 0, meshes = 0, vis = 0;
  studio.scene.traverse((o) => { if (o.isMesh) { meshes++; let v = true; for (let p = o; p; p = p.parent) if (!p.visible) v = false; if (v) vis++; } });
  console.log('CHECK scene children', R.length, 'meshes', meshes, 'visible', vis);
  for (const c of R) console.log('CHECK child', c.type, c.name || '', 'pos', c.position.x.toFixed(1), c.position.z.toFixed(1), 'vis', c.visible, 'kids', c.children.length);
  const m = studio.characters.mia; console.log('CHECK mia pos', m.root.position.toArray().map((v) => v.toFixed(2)).join(','), 'rot', m.root.rotation.y.toFixed(2));
}
