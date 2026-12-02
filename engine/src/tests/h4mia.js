// where does Mia actually face in the hook4 sit? 4 views around her at t (default 24)
export default async function (studio, a = {}) {
  const E = await import('../episodes/yandere_hook4.js');
  let first = true; for (let t = (a.t || 24) - 0.6; t <= (a.t || 24); t += 1 / 24) { await E.default(studio, { t, frame: first ? 0 : 1, warm: first ? 6 : 1 }); first = false; }
  const m = studio.characters.mia; m.root.updateMatrixWorld(true);
  const H = m.J.head.getWorldPosition(new (m.root.position.constructor)()); const f = m.J.chest.localToWorld(new (m.root.position.constructor)(0, 0, 1)).sub(m.J.chest.getWorldPosition(new (m.root.position.constructor)()));
  console.log('CHECK mia root ry', m.root.rotation.y.toFixed(2), 'chest fwd', f.x.toFixed(2), f.y.toFixed(2), f.z.toFixed(2), 'head', H.x.toFixed(2), H.y.toFixed(2), H.z.toFixed(2));
  const out = document.createElement('canvas'); out.width = innerWidth; out.height = innerHeight; const o = out.getContext('2d');
  const views = [[3, 0], [-3, 0], [0, 3], [0, -3]], cw = innerWidth / 2, ch = innerHeight / 2;
  for (let i = 0; i < 4; i++) { const [dx, dz] = views[i]; studio.setCamera({ pos: [H.x + dx, H.y + 0.3, H.z + dz], target: [H.x, H.y - 0.4, H.z], fov: 50 }); studio.render(0);
    o.drawImage(studio.renderer.domElement, (i % 2) * cw, Math.floor(i / 2) * ch, cw, ch); o.fillStyle = '#ff0'; o.font = '28px Arial'; o.fillText(['+x', '-x', '+z', '-z'][i], (i % 2) * cw + 10, Math.floor(i / 2) * ch + 34); }
  document.body.appendChild(out); out.style.cssText = 'position:fixed;inset:0;z-index:999';
}
