// Cast lineup for "What If Your Bully Turned Into a Girl". a.view = 'main' | 'jackie' | 'support' | 'face'
export default async function (studio, a) {
  const v = a.view || 'main';
  const row = (list, gap, rot = -0.3) => list.forEach(([f, o, e], i) => { const ch = studio.add(f, { id: 'c' + i, x: (i - (list.length - 1) / 2) * gap, ...o }); ch.root.rotation.y = o.rotY ?? rot; if (e && ch.setExpression) ch.setExpression(e); });
  if (v === 'main') { row([['mcTall', {}, 'neutral'], ['jackie', {}, 'smile'], ['jake', {}, 'smug']], 2.0, 0); studio.setCamera({ pos: [0, 2.1, 10.5], target: [0, 2.0, 0], fov: 32 }); }
  if (v === 'jackie') { row([['jackie', { outfit: 'hoodie' }, 'shocked'], ['jackie', { outfit: 'duck' }, 'smile'], ['jackie', { outfit: 'duckJacket' }, 'happy'], ['jackie', { outfit: 'duck', rotY: Math.PI }, 'neutral']], 1.6, -0.2); studio.setCamera({ pos: [0, 2.0, 10.2], target: [0, 1.85, 0], fov: 32 }); }
  if (v === 'support') { row([['brooke', {}, 'smug'], ['bMom', {}, 'happy'], ['tanner', {}, 'smug'], ['freshman', {}, 'shocked'], ['senior', {}, 'smug'], ['brody', {}, 'shocked']], 1.55, -0.2); studio.setCamera({ pos: [0, 2.1, 11.5], target: [0, 1.9, 0], fov: 34 }); }
  if (v === 'face') { row([['mcTall', {}, 'neutral'], ['jackie', {}, 'smile']], 1.25, -0.15); studio.setCamera({ pos: [0, 3.2, 4.6], target: [0, 3.0, 0], fov: 34 }); }
  for (let i = 0; i < 3; i++) studio.render(0.04);
}
