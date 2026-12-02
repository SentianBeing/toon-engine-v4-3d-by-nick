// Turnaround for the new blonde rig: front, 3/4, side, back, plus a bigger 3/4 copy for the face/hair detail.
// a.view = 'turn' (default) | 'face' | 'expr'
export default async function (studio, a) {
  const view = a.view || 'turn';
  if (view === 'turn') {
    const rots = [0, -0.7, -Math.PI / 2, Math.PI];
    rots.forEach((r, i) => { const ch = studio.add('blonde', { id: 'b' + i, x: (i - 1.5) * 1.75 }); ch.root.rotation.y = r; if (ch.setExpression) ch.setExpression(i === 1 ? 'smile' : 'neutral'); });
    studio.setCamera({ pos: [0, 2.0, 11.5], target: [0, 1.95, 0], fov: 32 });
  } else if (view === 'face') {
    const ch = studio.add('blonde', { id: 'bf' }); ch.root.rotation.y = -0.45;
    studio.setCamera({ pos: [0.5, 3.6, 3.4], target: [0, 3.45, 0], fov: 32 });
  } else {
    const ex = a.list || ['neutral', 'smile', 'happy', 'angry', 'shocked', 'smug'];
    ex.forEach((e, i) => { const ch = studio.add('blonde', { id: 'e' + i, x: (i - (ex.length - 1) / 2) * 1.5 }); ch.root.rotation.y = -0.25; try { ch.setExpression(e); } catch (err) { console.log('no expr', e); } });
    studio.setCamera({ pos: [0, 3.5, 7.2], target: [0, 3.35, 0], fov: 38 });
  }
  for (let i = 0; i < 3; i++) studio.render(0.04);
}
