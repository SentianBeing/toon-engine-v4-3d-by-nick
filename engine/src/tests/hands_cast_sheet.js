// "2 AM Hands" series cast sheet (from src/episodes/hands_cast.js). Render it first when starting Part 2:
//   node tools/snap.mjs src/tests/hands_cast_sheet.js "../episodes/Felt Everything Your Crush Felt (Hands)/stills/HANDS_CAST_main.png" 1600 900 '{"view":"main"}'
//   ... '{"view":"looks"}'  (Ava's other outfits + Chloe)     ... '{"view":"support"}'  (Brad, prof, minor)
import '../classic.js';
import * as THREE from 'three';
import { addHands } from '../episodes/hands_cast.js';

const VIEWS = {
  main: [['nickNight', 'NICK - night (orange)', 'm_lidNeutral'], ['nickDay', 'NICK - day (blue)', 'm_lidSmile'], ['avaHoodie', "AVA - in Nick's hoodie", 'g_smile'], ['avaPink', 'AVA - pink', 'g_sly'], ['tyler', 'TYLER', 'smile']],
  looks: [['avaLab', 'AVA - lab', 'g_smile'], ['avaTee', 'AVA - tee', 'g_teaseWink'], ['avaBath', 'AVA - pink hoodie', 'g_shy'], ['chloe', 'CHLOE - 2 AM', 'smile'], ['chloeTeal', 'CHLOE - revealed', 'g_laugh']],
  support: [['brad', 'BRAD', 'smile'], ['prof', 'PROFESSOR', 'smile'], ['threader', 'THREADER', 'smile'], ['crossGuy', 'CLASSMATE', 'smile']],
};

export default async function (studio, a = {}) {
  const v = VIEWS[a.view] ? a.view : 'main', list = VIEWS[v];
  studio.clear(); if (a.bg !== false) studio.setBackground?.('warm'); if (studio.bg) studio.bg.visible = true;
  const gap = 1.75, cast = [];
  list.forEach(([key, label, expr], i) => {
    const ch = addHands(studio, key, { x: (i - (list.length - 1) / 2) * gap }); ch.anim = null; ch.noEmote = true; ch.root.rotation.y = -0.18;
    try { ch.setExpression?.(expr); } catch (err) {}
    cast.push({ ch, label });
  });
  studio.setCamera({ pos: [0, 2.0, 4.6 + list.length * 1.25], target: [0, 1.8, 0], fov: 34 });
  for (let i = 0; i < 4; i++) studio.render(1 / 24);
  /* name labels under each character */
  const cv = studio.renderer.domElement, out = document.createElement('canvas'); out.width = innerWidth; out.height = innerHeight;
  const o = out.getContext('2d'); o.drawImage(cv, 0, 0, out.width, out.height);
  o.font = '700 28px Arial'; o.textAlign = 'center';
  for (const { ch, label } of cast) {
    const p = new THREE.Vector3(); ch.root.getWorldPosition(p); p.project(studio.camera);
    const x = (p.x * 0.5 + 0.5) * out.width, y = out.height - 40;
    o.fillStyle = 'rgba(20,22,40,0.75)'; const w = o.measureText(label).width + 24; o.fillRect(x - w / 2, y - 32, w, 44);
    o.fillStyle = '#ffd34d'; o.fillText(label, x, y);
  }
  o.textAlign = 'left'; o.fillStyle = '#fff'; o.font = '700 34px Arial'; o.fillText('2 AM Hands - series cast (' + v + ')', 24, 48);
  out.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:300'; document.body.appendChild(out);
}
