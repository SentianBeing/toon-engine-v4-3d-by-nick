// Anime cel hair for girls. a.view = 'front' | 'q34' | 'back' | 'heads' ; a.bg = 'warm'
// LOOK=dusk GRADE=1 node tools/snap.mjs src/tests/girl_hair.js ../previews/22_girl_hair_front.png 1920 1000 '{"view":"front","bg":"warm"}'
import { createPerson } from '../characters/person.js';
export const GIRLS = [
  ['longStraight', '#2e2b4e', '#e86aa0', 'teeSkirt', { irisDark: '#2a1d4a', irisLight: '#8a6ad8' }],
  ['twinTails', '#f08ab8', '#5aa0e8', 'tee', { irisDark: '#2a3a6a', irisLight: '#4aa0f0' }],
  ['ponytail', '#c8602a', '#2a4a8a', 'jacket', { irisDark: '#3a1a10', irisLight: '#c07a3a' }],
  ['bob', '#4a2c22', '#f2c94c', 'cardigan', { irisDark: '#2a1a14', irisLight: '#8a5a3a' }],
  ['wavyLong', '#f3c63f', '#3f9a92', 'dress', { irisDark: '#173a4a', irisLight: '#2f9a8f' }],
  ['sideBun', '#b9b4dc', '#7a5cc4', 'teeSkirt', { irisDark: '#3a1d5c', irisLight: '#b08ae8' }],
  ['hime', '#1d1a26', '#c8302a', 'dress', { irisDark: '#5a0e1a', irisLight: '#d84a5a' }],
];
export default async function (studio, a = {}) {
  const v = a.view || 'front';
  if (a.bg) studio.setBackground(a.bg);
  const f = studio.final?.uniforms; if (f?.uGrain) f.uGrain.value = 0;
  const list = a.only ? GIRLS.filter(g => a.only.includes(g[0])) : GIRLS;
  const gap = v === 'heads' ? 1.45 : 1.7;
  list.forEach(([hair, col, top, outfit, eyes], i) => {
    const ch = createPerson({ id: 'g_' + hair, build: 'female', hair, outfit, shoe: 'sneaker', skirtLen: 0.6,
      colors: { hair: col, top, accent: '#ffffff', pants: '#2b3350', skirt: '#2b3350', shoe: '#ffffff', ribbon: '#ff4f8a', print: '' },
      face: { eyeType: 'anime', lashes: true, eyeR: 0.095, eyeX: 0.29, eyeY: -0.17, browY: 0.06, blushDefault: 0.5, ...eyes } });
    studio.scene.add(ch.root); studio.characters['g' + i] = ch; ch.anim = null; ch.autoBlink = false;
    ch.root.position.x = (i - (list.length - 1) / 2) * gap;
    ch.root.rotation.y = a.ry ?? (v === 'back' ? Math.PI : v === 'q34' ? -0.75 : v === 'heads' ? -0.3 : 0);
    ch.setExpression(['smile', 'happy', 'smirk', 'neutral', 'smile', 'cute', 'neutral'][i % 7] || 'smile');
  });
  if (v === 'heads') studio.setCamera({ pos: [0, a.cy ?? 3.1, a.cz ?? 8.6], target: [0, a.cy ?? 3.0, 0], fov: 32 });
  else studio.setCamera({ pos: [0, 2.0, 15.5], target: [0, 1.9, 0], fov: 32 });
  for (let i = 0; i < 3; i++) studio.render(0.04);
}
