// s91 "Stuck in an Elevator With Your Crush" - cast sheet (2026-12-02). Classic rules, old proportions.
//   a.view = 'main' (Nick + Emma in both looks + Ryan) | 'support' (moms)
globalThis.__propTweak = 0; globalThis.__classic = true; globalThis.__noemote = true; globalThis.__noreact = true; globalThis.__noao = true;
import * as THREE from 'three';

/* Emma = the Hands-episode FMC (Ava): black/indigo hair #2e2346, default girl hair + face */
export const EMMA_HAIR = '#2e2346';
export const EMMA_HOODIE = { outfit: 'zipHoodie', colors: { hair: EMMA_HAIR, top: '#f2a7c3', pants: '#3a4a6e', skirt: '#3a4a6e', accent: '#ffffff' } };
export const EMMA_TANK = { outfit: 'tank', colors: { hair: EMMA_HAIR, top: '#e9eef7', topDark: '#aeb7c9', hem: '#aeb7c9', pants: '#3a4a6e', skirt: '#3a4a6e', accent: '#ffffff' } };
export const NICK_MOM = { hair: 'bob', colors: { hair: '#7a4b2a', top: '#8fb6d8', shirt: '#f6e7b0', skirt: '#4a5a7a', shoe: '#e8a0b0' } };   /* bMom, shirt no longer skin-coloured */
export const EMMA_MOM = { hair: 'sideBun', outfit: 'cardigan', colors: { hair: '#2a2236', top: '#c98fb0', shirt: '#cfe3d8', skirt: '#3e3550', shoe: '#2a2236' } };

export default async function (studio, a = {}) {
  const v = a.view || 'main';
  studio.clear(); if (a.bg !== false) studio.setBackground?.('warm'); if (studio.bg) studio.bg.visible = true;
  const list = v === 'main'
    ? [['mc2NoHat', { id: 'nick' }, 'm_lidNeutral', 'NICK (MC, narrator voice)'], ['girl', { id: 'emmaH', ...EMMA_HOODIE }, 'g_smile', 'EMMA - hoodie'], ['girl', { id: 'emmaT', ...EMMA_TANK }, 'g_laugh', 'EMMA - tank (hour 14)'], ['theoS74', { id: 'ryan' }, 'smug', 'RYAN (Theo model)']]
    : [['bMom', { id: 'nmom', ...NICK_MOM }, 'smile', "NICK'S MOM"], ['bMom', { id: 'emom', ...EMMA_MOM }, 'smile', "EMMA'S MOM"]];
  const gap = v === 'main' ? 1.7 : 1.8, cast = [];
  list.forEach(([f, o, e, label], i) => {
    const ch = studio.add(f, { ...o, x: (i - (list.length - 1) / 2) * gap }); ch.anim = null; ch.noEmote = true; ch.root.rotation.y = -0.18;
    try { ch.setExpression?.(e); } catch (err) {}
    cast.push({ ch, label });
  });
  studio.setCamera(v === 'main' ? { pos: [0, 2.0, 9.6], target: [0, 1.8, 0], fov: 34 } : { pos: [0, 1.9, 7.2], target: [0, 1.7, 0], fov: 34 });
  for (let i = 0; i < 4; i++) studio.render(1 / 24);
  /* name labels under each character */
  const cv = studio.renderer.domElement, out = document.createElement('canvas'); out.width = innerWidth; out.height = innerHeight;
  const o = out.getContext('2d'); o.drawImage(cv, 0, 0, out.width, out.height);
  o.font = '700 30px Arial'; o.textAlign = 'center';
  for (const { ch, label } of cast) {
    const p = new THREE.Vector3(); ch.root.getWorldPosition(p); p.project(studio.camera);
    const x = (p.x * 0.5 + 0.5) * out.width, y = out.height - 40;
    o.fillStyle = 'rgba(20,22,40,0.75)'; const w = o.measureText(label).width + 24; o.fillRect(x - w / 2, y - 32, w, 44);
    o.fillStyle = '#ffd34d'; o.fillText(label, x, y);
  }
  o.textAlign = 'left'; o.fillStyle = '#fff'; o.font = '700 34px Arial'; o.fillText('s91 Stuck in an Elevator - cast (' + v + ')', 24, 48);
  out.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:300'; document.body.appendChild(out);
}
