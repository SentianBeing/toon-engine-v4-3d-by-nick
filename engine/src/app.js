import { Studio, POSES } from './studio.js';
import { EXPRESSIONS } from './face.js';

const params = new URLSearchParams(location.search);
const capture = params.has('capture');
if (capture) document.body.classList.add('capture');
const view = document.getElementById('view');
const studio = new Studio(view, capture ? { width: +params.get('w') || 1920, height: +params.get('h') || 1080, interactive: false } : {});
window.studio = studio;

if (!capture) {
  const state = { char: 'both', skeleton: false, bg: 'studio' };
  const spawn = () => {
    studio.clear();
    if (state.char === 'both' || state.char === 'nerd') studio.add('nerd', { x: state.char === 'both' ? -0.85 : 0 });
    if (state.char === 'both' || state.char === 'cheerleader') studio.add('cheerleader', { x: state.char === 'both' ? 0.85 : 0, pompoms: true });
    if (state.char === 'bestie' || state.char === 'bestie_bride') studio.add(state.char, { id: 'bestie' });
    for (const k in studio.characters) studio.characters[k].play('idle');
    if (state.skeleton) for (const k in studio.characters) studio.characters[k].setSkeletonView(true, studio.scene);
  };
  const btns = (el, items, fn) => items.forEach(n => { const b = document.createElement('button'); b.textContent = n; b.onclick = () => fn(n, b); document.getElementById(el).appendChild(b); });
  const each = (f) => { for (const k in studio.characters) f(studio.characters[k]); };
  btns('chars', ['both', 'nerd', 'cheerleader', 'bestie', 'bestie_bride'], n => { state.char = n; spawn(); });
  btns('exprs', Object.keys(EXPRESSIONS), n => each(c => c.setExpression(n)));
  btns('anims', ['idle', 'talk', 'walk', 'wave', 'cheer', 'nervous', 'excited'], n => each(c => c.play(n)));
  btns('poses', Object.keys(POSES), n => each(c => c.setPose(n)));
  const OUTFITS = { bestie: ['tee', 'wedding'], cheerleader: ['cheer', 'casual', 'wedding'] };
  btns('outfits', ['tee', 'cheer', 'casual', 'wedding'], n => { for (const id in OUTFITS) if (studio.characters[id] && OUTFITS[id].includes(n)) studio.setOutfit(id, n); });
  btns('views', ['skeleton', 'studio bg', 'night bg', 'storm bg'], (n, b) => {
    if (n === 'skeleton') { state.skeleton = !state.skeleton; b.classList.toggle('on', state.skeleton); each(c => c.setSkeletonView(state.skeleton, studio.scene)); }
    else studio.setBackground(n.split(' ')[0]);
  });
  studio.setCamera({ pos: [0, 2.0, 8.5], target: [0, 1.75, 0], fov: 30 });
  spawn();
  studio.loop();
  addEventListener('resize', () => location.reload());
}
window.__ready = true;
