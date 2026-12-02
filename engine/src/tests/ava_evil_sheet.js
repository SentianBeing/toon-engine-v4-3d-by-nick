// Ava evil-expression candidates, front-on (2026-11-27, part 6 "What face?" / loom).
//   node tools/snap.mjs src/tests/ava_evil_sheet.js ../previews/ava_evil_sheet.png 1920 1080 '{}'
import * as THREE from 'three';

const LIST = [['g_evilA', 'A  shadow band + open grin (ref 1)'], ['g_evilB', 'B  thin eyes + teeth crescent (ref 2)'], ['g_evilC', 'C  B + brow up + flush (tilt)'], ['g_evilD', 'D  max menace (band + gloom)'],
  ['g_evilE', 'E  sweet-evil "what face?"'], ['g_evilF', 'F  between A and B'], ['g_evilGrin', 'current: evilGrin'], ['g_evil', 'current: evil']];

export default async function (studio, a = {}) {
  const VW = innerWidth, VH = innerHeight, cols = 4, pad = 16, top = 70;
  const tw = Math.floor((VW - pad * (cols + 1)) / cols), th = Math.floor((VH - top - 2 * (pad + 34)) / 2);
  const out = document.createElement('canvas'); out.width = VW; out.height = VH; const o = out.getContext('2d');
  o.fillStyle = '#181c2c'; o.fillRect(0, 0, VW, VH); o.fillStyle = '#fff'; o.font = 'bold 36px Arial'; o.fillText('Ava - evil expression candidates (front)', pad, 48);
  if (studio.bg) studio.bg.visible = true; studio.setBackground?.('#3a3f63');
  const ava = studio.add('girl', { id: 'ava', outfit: 'hoodie', colors: { hair: '#2e2346', top: '#f28a2e', pants: '#2b3350', skirt: '#2b3350', accent: '#ffffff' } });
  ava.anim = null; ava.autoBlink = false;
  const f = studio.final?.uniforms; if (f?.uGrain) f.uGrain.value = 0;
  for (let i = 0; i < LIST.length; i++) {
    const [name, label] = LIST[i];
    const x = pad + (i % cols) * (tw + pad), y = top + Math.floor(i / cols) * (th + pad + 34);
    ava.root.rotation.set(0, 0, 0); ava.J.head.rotation.set(0, 0, name === 'g_evilC' ? -0.22 : name === 'g_evilB' ? -0.1 : 0);   // C: the reference's head tilt
    ava.setExpression(name);
    for (let k = 0; k < 40; k++) studio.render(1 / 24);
    ava.root.updateMatrixWorld(true); const hp = new THREE.Vector3(); ava.J.head.getWorldPosition(hp); hp.y += 0.46;
    studio.setCamera({ pos: [hp.x, hp.y - 0.05, hp.z + 3.0], target: [hp.x, hp.y - 0.2, hp.z], fov: 28 });
    for (let k = 0; k < 2; k++) studio.render(1 / 24);
    const c = studio.renderer.domElement, sw = Math.min(c.width, c.height * tw / th) * 0.9, sh = sw * th / tw;
    o.drawImage(c, (c.width - sw) / 2, (c.height - sh) / 2, sw, sh, x, y, tw, th);
    o.fillStyle = '#ffcc50'; o.font = 'bold 22px Arial'; o.fillText(label, x + 4, y + th + 26);
  }
  out.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:100'; document.body.appendChild(out);
}
