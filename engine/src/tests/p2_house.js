// Stills of Part 2 hand fixes + a self-collision check (red flag if any hand/elbow of a visible character is inside its torso).
//   LOOK=ref node tools/snap.mjs src/tests/p2_fix.js ../previews/P2_FIX.png 1920 1080
import P2 from '../episodes/yandere_p2.js';
import { insideBody, handPos } from '../ik.js';
import * as THREE from 'three';
const RUNS = [[18.7, [19.2, 19.7, 20.3, 21.0]]];
export default async function (studio) {
  const VW = innerWidth, VH = innerHeight, cols = 5, cw = Math.floor(VW / cols), ch = Math.floor(cw * 9 / 16);
  const out = document.createElement('canvas'); out.width = VW; out.height = VH; const o = out.getContext('2d'); o.fillStyle = '#14162a'; o.fillRect(0, 0, VW, VH);
  let first = true, i = 0;
  for (const [start, times] of RUNS) {
    let t = start;
    for (const tt of times) {
      for (; t <= tt + 1e-6; t += 1 / 24) { await P2(studio, { t, frame: first ? 0 : 1, warm: first ? 6 : 1 }); first = false; }
      const cv = studio.renderer.domElement, x = (i % cols) * cw, y = Math.floor(i / cols) * (ch + 26);
      o.drawImage(cv, x + 2, y + 2, cw - 4, ch - 4);
      const cap = document.getElementById('cap')?.textContent || '';
      o.font = '700 14px Fredoka, sans-serif'; o.textAlign = 'center'; o.lineWidth = 4; o.strokeStyle = '#11142a'; o.fillStyle = '#ffffff'; o.strokeText(cap, x + cw / 2, y + ch - 12); o.fillText(cap, x + cw / 2, y + ch - 12);
      const bad = [];
      for (const [cid, c] of Object.entries(studio.characters || {})) { if (!c.root.visible || c.isExtra) continue; c.root.updateMatrixWorld(true); for (const sd of ['L', 'R']) { const e = new THREE.Vector3(); c.J['elbow_' + sd].getWorldPosition(e); const h = handPos(c, sd); if (insideBody(c, h) > 0.05 || insideBody(c, e) > 0.05) bad.push(cid + sd); } }
      o.textAlign = 'left'; if (bad.length) { o.fillStyle = '#ff4a4a'; o.font = '700 13px Arial'; o.fillText('IN BODY: ' + bad.join(' '), x + 6, y + 16); }
      o.fillStyle = '#ffd34d'; o.font = '700 14px Arial'; o.fillText(`t=${tt.toFixed(1)}`, x + 6, y + ch + 16);
      i++;
    }
  }
  for (const id of ['yov', 'cap']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; }
  out.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:300'; document.body.appendChild(out);
}
