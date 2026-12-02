import * as THREE from 'three';
// s74-style cast in outfits, for the clothing upgrade (2026-11-27).
//   LOOK=ref node tools/snap.mjs src/tests/outfit_sheet.js ../previews/_outfits.png 1600 900 '{"view":"cast"}'
// a.view = 'cast' (full body row) | 'chest' (torso close-ups) | 'back'
const AVA = { hair: '#2e2346', pants: '#2b3350', skirt: '#2b3350', accent: '#ffffff' };
const SETS = {
  // current s74 looks (the "before")
  old: [
    ['mc2NoHat', {}],
    ['girl', { outfit: 'hoodie', colors: { ...AVA, top: '#f28a2e' } }],
    ['girl', { colors: { ...AVA, top: '#f0b8cc', skirt: '#d88aa8', pants: '#d88aa8' } }],
    ['girl', { hair: 'ponytail', colors: { hair: '#3a2a26', top: '#2fb3a3', skirt: '#2a3a4a', pants: '#2a3a4a' } }],
    ['tanner', { colors: { hair: '#2a2024', top: '#5a6a86', topDark: '#465570', print: '', pants: '#3a3f4e', shoe: '#1d1d24' } }],
    ['gupta', {}],
  ],
  theo: [
    ['theoS74', {}],
    ['mc2NoHat', {}],
  ],
  shoulders: [
    ['mc2NoHat', {}],
    ['theoS74', {}],
    ['gupta', { outfit: 'turtle', over: 'leatherBrown', beard2d: true, colors: { top: '#c8dcea', outer: '#5b3d27', pants: '#2b2d38', shoe: '#1d1d22' } }],
    ['tanner', { outfit: 'henley', over: 'flannel', colors: { hair: '#2a2024', top: '#8a8f99', print: '', outer: '#9c3b34', pants: '#3d5a86' } }],
    ['girl', { outfit: 'knit', colors: { hair: '#2e2346', top: '#efe3c8', skirt: '#4a3a6a', pants: '#4a3a6a' } }],
  ],
  blonde: [   // sweptLong: long pale-blonde hair, side-swept fringe over one eye, big pink bow
    ['girl', { hair: 'sweptLong', outfit: 'knit', colors: { hair: '#f6e8d2', hairDark: '#dcbd9f', hairLight: '#fffcf4', hairLine: '#a98a74', top: '#f6eef0', skirt: '#3a3f63', pants: '#3a3f63', accent: '#ffffff' }, face: { irisDark: '#6a2a2a', irisLight: '#e08a7a' } }],
    ['girl', { hair: 'sweptLong', outfit: 'knit', colors: { hair: '#f6e8d2', hairDark: '#dcbd9f', hairLight: '#fffcf4', hairLine: '#a98a74', top: '#f6eef0', skirt: '#3a3f63', pants: '#3a3f63', accent: '#ffffff' }, face: { irisDark: '#6a2a2a', irisLight: '#e08a7a' } }],
  ],
  curls: [   // goldCurls girl: big golden waves, gold hoops, sultry lids + yandere set, blouse + open cardigan + skirt
    ['girl', { hair: 'goldCurls', hoops: '#f2b630', outfit: 'blouseCardi', collarBow: '#e0306e', skirtLen: 0.5, colors: { hair: '#ffd23a', hairDark: '#e0961a', hairLight: '#fff6b8', hairLine: '#b4680e', top: '#fbf6f2', outer: '#f4a6c6', skirt: '#4a2a5a', pants: '#4a2a5a', accent: '#ffffff', shoe: '#2a1a2e' }, face: { sultry: 0.48, colorIris: true, irisDark: '#5a1a7a', irisLight: '#e070d8' } }],
    ['girl', { hair: 'goldCurls', hoops: '#f2b630', outfit: 'blouseCardi', collarBow: '#e0306e', skirtLen: 0.5, colors: { hair: '#ffd23a', hairDark: '#e0961a', hairLight: '#fff6b8', hairLine: '#b4680e', top: '#fbf6f2', outer: '#f4a6c6', skirt: '#4a2a5a', pants: '#4a2a5a', accent: '#ffffff', shoe: '#2a1a2e' }, face: { sultry: 0.48, colorIris: true, irisDark: '#5a1a7a', irisLight: '#e070d8' } }],
  ],
  brad: [
    ['bradS74', {}],
  ],
  clash: [
    ['mc2NoHat', {}],
    ['girl', { outfit: 'cardiSkirt', colors: { hair: '#2e2346', top: '#f4f1ea', stripes: '#2e3560', outer: '#c9b6e4', skirt: '#3a3f63', pants: '#3a3f63' } }],
  ],
  dbg: [
    ['jake', { outfit: 'teeCrew', colors: { top: '#b9bdc6' } }],
    ['jake', { outfit: 'teeCrew', over: 'denim', colors: { top: '#b9bdc6' } }],
    ['jake', { outfit: 'teeCrew', dbgNoShell: true, over: 'denim', colors: { top: '#b9bdc6' } }],
  ],
  cast: [   // s74 main cast, style v2 (labels in CAST_LABELS)
    ['mc2NoHat', {}],
    ['girl', { outfit: 'cardiSkirt', colors: { hair: '#2e2346', top: '#f4f1ea', stripes: '#2e3560', outer: '#c9b6e4', skirt: '#3a3f63', pants: '#3a3f63', accent: '#ffffff' } }],
    ['theoS74', {}],
    ['tanner', { outfit: 'henley', over: 'flannel', jeans: true, colors: { hair: '#2a2024', top: '#8a8f99', print: '', outer: '#9c3b34', pants: '#3d5a86', shoe: '#1d1d24' } }],
    ['girl', { hair: 'ponytail', outfit: 'flannelTee', colors: { hair: '#3a2a26', top: '#2a2a34', graphic: '#f2c94c', outer: '#2f7f6f', pants: '#3a5a8a' } }],
    ['bradS74', {}],
    ['gupta', { outfit: 'turtle', over: 'leatherBrown', beard2d: true, colors: { top: '#c8dcea', outer: '#5b3d27', pants: '#2b2d38', shoe: '#1d1d22' } }],
  ],
  layers: [
    ['gupta', { outfit: 'turtle', over: 'leatherBrown', beard2d: true, colors: { top: '#c8dcea', outer: '#5b3d27', pants: '#2b2d38', shoe: '#1d1d22' } }],
    ['tanner', { outfit: 'henley', over: 'flannel', jeans: true, colors: { hair: '#2a2024', top: '#8a8f99', print: '', outer: '#9c3b34', pants: '#3d5a86', shoe: '#1d1d24' } }],
    ['jake', { outfit: 'teeCrew', over: 'leather', sunglasses: true, hair: 'quiff', jeans: true, colors: { hair: '#3a2a20', top: '#b9bdc6', graphic: '', pants: '#2b2f3a', shoe: '#1a1a1e' } }],
    ['jake', { outfit: 'turtle', over: 'denim', hair: 'curly', colors: { top: '#e9e1cf', outer: '#5b7cab', pants: '#2b2b33', hair: '#1d1a22' } }],
    ['tanner', { outfit: 'shirt', over: 'bomber', hair: 'short', colors: { hair: '#4a3020', top: '#dfe8f2', check: '#6a8ab8', outer: '#7a1f2b', outerSleeve: '#ece6d6', letter: 'W', pants: '#3a3f4e' } }],
    ['girl', { outfit: 'cardiSkirt', colors: { ...AVA, top: '#f4f1ea', stripes: '#2e3560', outer: '#c9b6e4', skirt: '#3a3f63', pants: '#3a3f63' } }],
    ['girl', { hair: 'ponytail', outfit: 'flannelTee', colors: { hair: '#3a2a26', top: '#2a2a34', graphic: '#f2c94c', outer: '#2f7f6f', pants: '#3a5a8a' } }],
  ],
  // the upgrade
  new: [
    ['mc2NoHat', {}],
    ['girl', { outfit: 'hoodie', colors: { ...AVA, top: '#f28a2e' } }],
    ['girl', { outfit: 'knit', skirtLen: 0.62, colors: { ...AVA, top: '#efe3c8', skirt: '#4a3a6a', pants: '#4a3a6a' } }],
    ['girl', { outfit: 'pajama', colors: { ...AVA, top: '#f3a9c4', pants: '#f3a9c4', skirt: '#f3a9c4' } }],
    ['girl', { hair: 'ponytail', outfit: 'zipHoodie', colors: { hair: '#3a2a26', top: '#2fb3a3', shirt: '#f4f1ea', skirt: '#2a3a4a', pants: '#2a3a4a' } }],
    ['tanner', { outfit: 'puffer', colors: { hair: '#2a2024', top: '#23232b', shirt: '#f2c33a', print: '', pants: '#3a3f4e', shoe: '#1d1d24' } }],
    ['gupta', { outfit: 'coat', colors: { top: '#7a5236', shirt: '#cfe0ee', scarf: '#8fb0c8' } }],
  ],
};
const CAST_LABELS = [['Nick', 'hoodie - main character'], ['Ava', 'cardigan over striped tee'], ['Theo', 'varsity + green beanie'], ['Tyler', 'flannel over henley'], ['Chloe', 'flannel over graphic tee'], ['Brad', 'black leather + shades'], ['Professor', 'brown leather + beard']];
export default async function (studio, a) {
  const v = a.view || 'cast', list = SETS[a.set || 'new'];
  studio.setBackground?.(a.bg || '#3a3f63');
  const f = studio.final?.uniforms; if (f?.uGrain) f.uGrain.value = 0;
  const gap = 1.75, ry = v === 'back' ? Math.PI : -0.3;
  list.forEach(([fac, o], i) => { const ch = studio.add(fac, { id: 'c' + i, ...o, x: (i - (list.length - 1) / 2) * gap }); ch.anim = null; ch.autoBlink = false; ch.root.rotation.y = ry; ch.setExpression?.('neutral'); });
  const W = (list.length - 1) * gap;
  if (a.bloom !== undefined && studio.bloom) studio.bloom.strength = a.bloom;
  if (a.inkdbg && studio.ink) studio.ink.pass.uniforms.uDbg.value = 1;
  if (v === 'faces') {   // expression grid: rows = characters, cols = expressions (guys m_*, girls g_*)
    const EX = a.exList ? a.exList.map(e => [e.replace(/^g_/, ''), e]) : [['neutral', 'neutral'], ['smile', 'smile'], ['laugh', 'laugh'], ['smug', 'smug'], ['shocked', 'panic'], ['grumpy', 'skeptical'], ['blush', 'bashful']];
    const VW = innerWidth, VH = innerHeight, n = list.length, left = 150, top = 60, cw = Math.floor((VW - left) / EX.length), rh = Math.floor((VH - top) / n);
    const out = document.createElement('canvas'); out.width = VW; out.height = VH; const o = out.getContext('2d'); o.fillStyle = '#1d2140'; o.fillRect(0, 0, VW, VH);
    o.fillStyle = '#ffd34d'; o.font = '700 22px Arial'; o.textAlign = 'center'; EX.forEach(([lbl], j) => o.fillText(lbl, left + j * cw + cw / 2, 40));
    for (const ch of Object.values(studio.characters)) { ch.root.rotation.y = -0.15; ch.autoBlink = false; }
    list.forEach((_, i) => {
      const ch = studio.characters['c' + i]; for (const c2 of Object.values(studio.characters)) c2.root.visible = c2 === ch;
      const girl = list[i][0] === 'girl', pre = girl ? 'g_' : 'm_';
      o.textAlign = 'left'; o.fillStyle = '#ffffff'; o.font = '700 22px Arial'; o.fillText((CAST_LABELS[i] || [''])[0], 14, top + i * rh + rh / 2);
      EX.forEach(([, e], j) => {
        let name = a.exList ? e : pre + e; if (!a.exList && girl && e === 'panic') name = 'g_shocked'; if (girl && e === 'bashful') name = 'g_flustered'; if (girl && e === 'neutral') name = 'g_neutral';
        ch.setExpression(name); for (let k = 0; k < 12; k++) studio.render(1 / 24);
        ch.root.updateMatrixWorld(true); const h = ch.J.head.getWorldPosition(new THREE.Vector3()); const R = ch.p.headR;
        studio.setCamera({ pos: [h.x - 0.3, h.y + R * 0.95, h.z + 3.1], target: [h.x, h.y + R * 0.85, h.z], fov: 22 }); studio.render(0); studio.render(0);
        const cv = studio.renderer.domElement, sw = cv.height * cw / rh; o.drawImage(cv, (cv.width - sw) / 2, 0, sw, cv.height, left + j * cw + 3, top + i * rh + 3, cw - 6, rh - 6);
      });
    });
    for (const c2 of Object.values(studio.characters)) c2.root.visible = true;
    out.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:100'; document.body.appendChild(out); return;
  }
  if (v === 'clash') {   // collision demo: too close + Nick's arm reaching through Ava. a.col: 0 off | 1 on | 2 on + hitboxes
    const A = studio.characters.c0, B = studio.characters.c1;
    A.root.position.set(-0.32, 0, 0); A.root.rotation.y = Math.PI / 2; B.root.position.set(0.32, 0, 0); B.root.rotation.y = -Math.PI / 2;
    A.J.shoulder_R.rotation.set(-1.45, 0, 0.15); A.J.elbow_R.rotation.set(-0.1, 0, 0);   // reaching straight ahead into her
    studio.collisions.on = a.col !== 0; studio.collisions.debug = a.col === 2;
    studio.setCamera({ pos: [0.2, 2.9, 5.6], target: [0, 2.3, 0], fov: 34 }); for (let i = 0; i < 3; i++) studio.render(0.04); return;
  }
  if (v === 'pair') {   // ref-style medium two-shot: c0 and c1 turned toward each other, waist-up
    const A = studio.characters.c0, B = studio.characters.c1; A.root.position.set(-0.95, 0, 0); B.root.position.set(0.95, 0, -0.2); A.root.rotation.y = 0.55; B.root.rotation.y = -0.75;
    for (let i = 0; i < 4; i++) studio.render(0.04);
    studio.setCamera({ pos: [0.1, 3.3, 3.9], target: [0.05, 2.65, 0], fov: 34 }); for (let i = 0; i < 3; i++) studio.render(0.04); return;
  }
  if (v === 'head') {   // head close-up of character a.i (front + 3/4)
    const ch = studio.characters['c' + (a.i ?? 1)]; ch.root.rotation.y = a.ry ?? 0; if (a.ex) ch.setExpression(a.ex); for (let i = 0; i < 4; i++) studio.render(0.04);
    ch.root.updateMatrixWorld(true); const h = ch.J.head.getWorldPosition(new THREE.Vector3());
    if (a.bust) studio.setCamera({ pos: [h.x, h.y - 0.15, h.z + 4.6], target: [h.x, h.y - 0.45, h.z], fov: 30 }); else
    studio.setCamera({ pos: [h.x, h.y + 0.5 + (a.up || 0), h.z + 3.2], target: [h.x, h.y + 0.25 + (a.up || 0), h.z], fov: 24 }); for (let i = 0; i < 3; i++) studio.render(0.04); return;
  }
  if (v === 'sheet') {   // labelled full-body cast sheet: one framed tile per character
    const VW = innerWidth, VH = innerHeight, n = list.length, top = 96, tw = Math.floor(VW / n), th = VH - top - 70;
    const out = document.createElement('canvas'); out.width = VW; out.height = VH; const o = out.getContext('2d');
    const g = o.createLinearGradient(0, 0, 0, VH); g.addColorStop(0, '#1d2140'); g.addColorStop(1, '#2c2f55'); o.fillStyle = g; o.fillRect(0, 0, VW, VH);
    o.fillStyle = '#ffffff'; o.font = '800 46px Arial'; o.fillText('What If You Felt Everything - CAST  (style v2)', 28, 62);
    for (const ch of Object.values(studio.characters)) ch.root.rotation.y = -0.32;
    for (let i = 0; i < 6; i++) studio.render(0.04);
    list.forEach((_, i) => {
      const ch = studio.characters['c' + i]; for (const c2 of Object.values(studio.characters)) c2.root.visible = c2 === ch;
      ch.root.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(ch.root), c = bb.getCenter(new THREE.Vector3()), hgt = bb.max.y - bb.min.y;
      const dist = hgt * 0.5 / Math.tan(15 * Math.PI / 180) * 1.12;
      studio.setCamera({ pos: [c.x, c.y + 0.35, c.z + dist], target: [c.x, c.y, c.z], fov: 30 }); studio.render(0.04); studio.render(0.04);
      const cv = studio.renderer.domElement, sw = cv.height * tw / th, x = i * tw;
      o.save(); o.beginPath(); o.roundRect(x + 8, top, tw - 16, th, 18); o.clip(); o.drawImage(cv, (cv.width - sw) / 2, 0, sw, cv.height, x + 8, top, tw - 16, th); o.restore();
      const [nm, sub] = CAST_LABELS[i] || ['', '']; o.fillStyle = '#ffd34d'; o.font = '800 30px Arial'; o.textAlign = 'center'; o.fillText(nm, x + tw / 2, top + th + 34); o.fillStyle = '#c9cde6'; o.font = '18px Arial'; o.fillText(sub, x + tw / 2, top + th + 58); o.textAlign = 'left';
    });
    for (const c2 of Object.values(studio.characters)) c2.root.visible = true;
    out.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:100'; document.body.appendChild(out); return;
  }
  if (v === 'tiles') {   // per-character chest close-ups composited into one image (a.ry = turn)
    for (const ch of Object.values(studio.characters)) ch.root.rotation.y = a.ry ?? -0.35;
    const VW = innerWidth, VH = innerHeight, n = list.length, tw = Math.floor(VW / n), th = VH;
    const out = document.createElement('canvas'); out.width = VW; out.height = VH; const o = out.getContext('2d');
    for (let i = 0; i < 6; i++) studio.render(0.04);
    list.forEach((_, i) => {
      const ch = studio.characters['c' + i]; ch.root.updateMatrixWorld(true); const c = ch.J.chest.getWorldPosition(new THREE.Vector3());
      studio.setCamera({ pos: [c.x, c.y + 0.45, c.z + 3.3], target: [c.x, c.y + 0.12, c.z], fov: 30 }); studio.render(0.04); studio.render(0.04);
      const cv = studio.renderer.domElement, sw = cv.height * tw / th; o.drawImage(cv, (cv.width - sw) / 2, 0, sw, cv.height, i * tw, 0, tw, th);
    });
    out.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:100'; document.body.appendChild(out); return;
  }
  if (v === 'chest') studio.setCamera({ pos: [0, 2.9, 7.2], target: [0, 2.75, 0], fov: 2 * Math.atan((W / 2 + 1) / 7.2) * 57.3 * 0.62 });
  else studio.setCamera({ pos: [0, 2.3, 13.5], target: [0, 2.0, 0], fov: 2 * Math.atan((W / 2 + 1.2) / 13.5) * 57.3 * 0.62 });
  for (let i = 0; i < 4; i++) studio.render(0.04);
}
