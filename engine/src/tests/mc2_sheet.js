// MC redesign stills. a.view = 'turn' (beanie turnaround) | 'turnNoHat' | 'line' (height vs old MC, Jackie, Jake) | 'faces' | 'head'
// node tools/snap.mjs src/tests/mc2_sheet.js ../previews/_mc2_turn.png 1600 900 '{"view":"turn"}'
export default async function (studio, a) {
  const v = a.view || 'turn';
  if (a.bg) studio.setBackground(a.bg);
  const f = studio.final?.uniforms; if (f?.uGrain) f.uGrain.value = 0;
  const row = (list, gap) => list.forEach(([fac, o, e, ry], i) => { const ch = studio.add(fac, { id: 'c' + i, x: (i - (list.length - 1) / 2) * gap, ...o }); ch.anim = null; ch.root.rotation.y = ry ?? 0; ch.autoBlink = false; if (e) ch.setExpression(e); });
  const turn = (fac) => row([[fac, {}, 'neutral', 0], [fac, {}, 'smirk', -0.7], [fac, {}, 'neutral', -Math.PI / 2], [fac, {}, 'neutral', Math.PI]], 2.1);
  if (v === 'turn') { turn('mc2'); studio.setCamera({ pos: [0, 2.35, 12.5], target: [0, 2.2, 0], fov: 32 }); }
  if (v === 'turnNoHat') { turn('mc2NoHat'); studio.setCamera({ pos: [0, 2.35, 12.5], target: [0, 2.2, 0], fov: 32 }); }
  if (v === 'line') { row([['mcTall', {}, 'neutral'], ['mc2', {}, 'smirk'], ['mc2NoHat', {}, 'smile'], ['jackie', {}, 'smile'], ['jake', {}, 'smug']], 1.9); studio.setCamera({ pos: [0, 2.35, 13], target: [0, 2.2, 0], fov: 34 }); }
  if (v === 'back') { row([['mc2NoHat', {}, 'neutral', Math.PI], ['mc2NoHat', {}, 'neutral', -Math.PI / 2], ['mc2', {}, 'neutral', Math.PI * 0.75]], 1.35); studio.setCamera({ pos: [0, 3.6, 4.4], target: [0, 3.5, 0], fov: 34 }); }
  if (v === 'face') { row([['mc2', {}, a.e || 'smirk', -0.35]], 1); if (a.nohat) studio.characters.c0.beanie.visible = false; studio.setCamera({ pos: [0.3, 3.55, 2.6], target: [0, 3.5, 0], fov: 30 }); }
  if (v === 'head') { row([['mc2', {}, a.e || 'neutral', -0.3], ['mc2NoHat', {}, a.e || 'neutral', -0.3]], 1.35); studio.setCamera({ pos: [0, 3.6, 4.4], target: [0, 3.5, 0], fov: 34 }); }
  for (let i = 0; i < 3; i++) studio.render(0.04);
}
