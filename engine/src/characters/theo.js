// Theo (2026-11-27): big spiky black anime hair bursting out from under a ribbed green beanie,
// drawn hair shadow on the face + dark spike undersides, shiny photo-real blue jacket over a dark tee.
//   studio.add('theoS74', { id: 'theo' })     colors: { beanie, beanieRib, outer, top, pants, shoe }
import * as THREE from 'three';
import { toonMat, toonMesh, canvasTex, inkPath, resetSeed, rand } from '../toon.js';
import { latheBody, ribTexture } from '../parts.js';
import { createPerson } from './person.js';
import { buildAnimeHair, bangShadowOutline, bladeTex, blade, sph } from './animehair.js';
import { NORMALS } from '../outfits/real.js';

export const THEO_COLORS = {
  hair: '#1d1c26', hairDark: '#07070b', hairLight: '#56608a', hairLine: '#000000',   // black with a cool blue sheen
  beanie: '#2e9e68', beanieRib: '#1c6e47',
  top: '#2a2a33', outer: '#2348c4', outerSleeve: '#e4e6ec', letter: 'T', pants: '#2d3446', shoe: '#f2f2f4',
};

export function createTheo(o = {}) {
  const C = { ...THEO_COLORS, ...(o.colors || {}) };
  const ch = createPerson({
    id: o.id || 'theo', build: 'male', buildOverride: { T: 1.0, th: 0.8, sh: 0.78, ua: 0.52, fa: 0.48, ...(o.buildOverride || {}) },
    hair: 'buzz', outfit: 'teeCrew', over: 'varsity', jeans: false, shoe: 'sneaker', ...o,
    colors: { top: C.top, outer: C.outer, outerSleeve: C.outerSleeve, letter: C.letter, pants: C.pants, shoe: C.shoe, hair: C.hair, ...(o.colors || {}) },
  });
  ch.name = 'theo';
  // swap the generic hair for the spiky anime hair
  const old = ch.root.getObjectByName('hair'), head = old.parent, R = ch.p.headR;
  head.remove(old);
  const hairC = { hair: C.hair, hairDark: C.hairDark, hairLight: C.hairLight, hairLine: C.hairLine };
  const hair = buildAnimeHair(head, R, hairC, { beanie: true });
  // big spikes flaring out and up from under the beanie cuff (sides + back), dark undersides = shadow beneath
  const mats = (seed) => [toonMat('#ffffff', { map: bladeTex(hairC, seed), soft: true }), toonMat(C.hairDark), toonMat(C.hair)];
  const mA = mats(13), mB = mats(17);
  resetSeed(5);
  // spikes live in the beanie's frame so they always burst out from UNDER the cuff (cuff bottom ~5 deg up, r ~1.1)
  const sp = new THREE.Group(); sp.rotation.x = -0.52; sp.scale.setScalar(1.06); sp.position.set(0, R * 0.04, -R * 0.06); hair.add(sp);
  const spikes = [   // [az, tip el, tip r, width, lift]
    [58, 12, 1.62, 0.36, 10], [78, 4, 1.78, 0.44, 4], [98, 18, 1.74, 0.42, 14], [116, -2, 1.82, 0.46, 2],
    [134, 14, 1.76, 0.44, 12], [152, -4, 1.72, 0.46, 0], [170, 8, 1.66, 0.42, 8], [180, -10, 1.6, 0.44, -4],
  ];
  for (const s of [-1, 1]) spikes.forEach(([az, e1, r1, w, lift], i) => {
    if (s > 0 && az >= 180) return;
    const a1 = az + s * 0 + 10;
    const p0 = sph(-2, s * az, R * 1.02), p1 = sph(2 + lift * 0.4, s * (az + 5), R * (1.02 + r1) / 2 + R * 0.04), p2 = sph(e1, s * a1, R * r1);
    sp.add(blade([p0, p1, p2], w * R, i % 2 ? mA : mB, { cup: 0.32, thick: 0.06, bend: s * (rand() - 0.5) * 0.08 * R }));
  });
  // drawn hair shadow on the face under the bangs (like Nick's)
  ch.face.style = { ...ch.face.style, hairShadow: { outline: bangShadowOutline(0.12, 0.03) } }; ch.face.redraw();
  // ribbed beanie, pushed back so the bangs show; knit relief so the ribs catch the light
  const beanie = new THREE.Group(); beanie.name = 'beanie';
  const knit = (m) => { m.normalMap = NORMALS.knit(); m.normalScale = new THREE.Vector2(0.6, 0.6); m.needsUpdate = true; return m; };
  const dome = toonMesh(new THREE.SphereGeometry(R * 1.075, 48, 24, 0, Math.PI * 2, 0, Math.PI * 0.42), knit(toonMat('#ffffff', { map: ribTexture(C.beanie, C.beanieRib, { ribs: 30 }), soft: true })));
  dome.scale.y = 1.12; beanie.add(dome);
  const cuff = latheBody([[1.06, -0.17], [1.11, -0.15], [1.135, -0.08], [1.14, 0.0], [1.13, 0.08], [1.1, 0.15], [1.05, 0.17]].map(([r, y]) => [r * R, y * R]),
    knit(toonMat('#ffffff', { map: ribTexture(C.beanie, C.beanieRib, { ribs: 44 }), soft: true })), { zScale: 1.0 });
  cuff.position.y = R * 0.27; beanie.add(cuff);
  // small woven tag on the cuff
  const tag = toonMesh(new THREE.BoxGeometry(R * 0.16, R * 0.1, 0.012), toonMat('#f1efe8'), { outlineScale: 0.5 }); tag.position.set(R * 0.42, R * 0.28, R * 1.07); tag.rotation.y = 0.38; beanie.add(tag);
  beanie.rotation.x = -0.52; beanie.scale.setScalar(1.06); beanie.position.set(0, R * 0.04, -R * 0.06);
  head.add(beanie); ch.beanie = beanie;
  return ch;
}
