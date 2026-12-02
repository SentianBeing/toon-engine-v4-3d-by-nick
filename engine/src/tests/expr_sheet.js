// MC expression sheet. Renders every face preset on the 3D head (mode '3d') or as raw 2D textures (mode 'flat'),
// tiles them into one canvas laid over the viewport so tools/snap.mjs can screenshot it.
//   node tools/snap.mjs src/tests/expr_sheet.js ../previews/15_mc_expressions.png 1920 1500 '{"mode":"3d"}'
import * as THREE from 'three';
import { Face, EXPRESSIONS } from '../face.js';

export const LIST = [
  ['neutral', 'neutral'], ['smile', 'smile'], ['happy', 'happy'], ['grin', 'grin'], ['laughXD', 'laugh XD'], ['excited', 'excited'], ['cute', 'cute :3'],
  ['smug', 'smug'], ['smirk', 'smirk'], ['smugTalk', 'smug talk'], ['cocky', 'cocky'], ['wink', 'wink'], ['sideEye', 'side-eye'], ['unimpressed', 'unimpressed'],
  ['bored', 'bored'], ['deadpan', 'deadpan'], ['sleepy', 'sleepy'], ['content', 'content'], ['nervous', 'nervous'], ['sweat', 'sweat'], ['flustered', 'flustered'],
  ['shy', 'shy'], ['blush', 'blush'], ['lovestruck', 'love-struck'], ['kiss', 'kiss'], ['shocked', 'shocked'], ['dumbfounded', 'dumbfounded'], ['scream', 'scream'],
  ['sad', 'sad'], ['sadSoft', 'sad (soft)'], ['cry', 'cry'], ['angry', 'angry'], ['annoyed', 'annoyed'], ['determined', 'determined'], ['blink', 'blink'],
];

export default async function (studio, a = {}) {
  const VW = innerWidth, VH = innerHeight, cols = a.cols || 7, pad = 14, top = 96;
  const tw = Math.floor((VW - pad * (cols + 1)) / cols), th = a.mode === 'flat' ? Math.round(tw * 0.7) : tw;
  const out = document.createElement('canvas'); out.width = VW; out.height = VH;
  const o = out.getContext('2d');
  o.fillStyle = '#181c2c'; o.fillRect(0, 0, VW, VH);
  o.fillStyle = '#fff'; o.font = 'bold 44px Arial'; o.fillText(a.title || (a.mode === 'flat' ? 'MC face textures (2D layers)' : 'MC expression sheet (2D face on the 3D head)'), pad + 4, 58);
  o.fillStyle = '#ffcc50'; o.font = 'bold 22px Arial'; o.fillText(a.sub || 'small plum bean eyes + lid line by default; white ring eyes only for shock / shy', pad + 4, 86);
  let mc = null, face;
  if (a.mode === 'flat') face = new Face('nerd');
  else {
    if (a.bg) studio.setBackground(a.bg); if (studio.bg) studio.bg.visible = true;
    mc = studio.add(a.factory || 'nerd', { id: 'mc', ...(a.opts || {}) }); mc.anim = null; face = mc.face;
    mc.root.rotation.y = a.ry ?? 0.28;
    const f = studio.final.uniforms; if (f.uGrain) f.uGrain.value = 0; if (f.uVig) f.uVig.value = 0.15;
  }
  const L = a.list || LIST;
  for (let i = 0; i < L.length; i++) {
    const [name, label] = L[i];
    const x = pad + (i % cols) * (tw + pad), y = top + Math.floor(i / cols) * (th + pad + 34);
    face.set(name); face.tick?.(0, true);
    if (a.mode === 'flat') {
      o.fillStyle = '#fff'; o.fillRect(x, y, tw, th);
      o.drawImage(face.canvas, 170, 330, 684, 684 * th / tw, x, y, tw, th);
    } else {
      mc.root.updateMatrixWorld(true);
      const hp = new THREE.Vector3(); mc.J.head.getWorldPosition(hp); hp.y += 0.46;
      studio.setCamera({ pos: [hp.x + 0.5 * (a.dist ?? 2.05) / 2.05, hp.y - 0.02 + (a.up ?? 0), hp.z + (a.dist ?? 2.05)], target: [hp.x, hp.y - 0.14 + (a.up ?? 0), hp.z], fov: 28 });
      for (let k = 0; k < 2; k++) studio.render(1 / 24);
      const c = studio.renderer.domElement, s = Math.min(c.width, c.height) * 0.92;
      o.drawImage(c, (c.width - s) / 2, (c.height - s) / 2, s, s, x, y, tw, th);
    }
    o.fillStyle = '#c8d2e6'; o.font = 'bold 21px Arial'; o.fillText(label, x + 4, y + th + 25);
  }
  out.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:100';
  document.body.appendChild(out);
}
