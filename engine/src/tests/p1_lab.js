// Stills of the re-directed Part 1 moments (cafeteria parting, wave -> "cousin", interrupted confession), stepped continuously.
//   LOOK=ref node tools/snap.mjs src/tests/p1_fix.js ../previews/P1_FIX.png 1920 1080
import P1 from '../episodes/yandere_p1.js';
import { spacingReport } from '../fx/spacing.js';
const RUNS = [[12.3, [12.9, 13.9, 15.0, 16.0, 17.2, 18.4, 19.3, 19.9, 20.5, 21.2]], [25.6, [26.4, 27.4]], [63.5, [64.6, 66.0, 68.4, 70.0, 71.5, 72.8, 74.0, 75.2]]];
export default async function (studio) {
  const VW = innerWidth, VH = innerHeight, cols = 5, cw = Math.floor(VW / cols), ch = Math.floor(cw * 9 / 16);
  const out = document.createElement('canvas'); out.width = VW; out.height = VH; const o = out.getContext('2d'); o.fillStyle = '#14162a'; o.fillRect(0, 0, VW, VH);
  let first = true, i = 0;
  for (const [start, times] of RUNS) {
    let t = start;
    for (const tt of times) {
      for (; t <= tt + 1e-6; t += 1 / 24) { await P1(studio, { t, frame: first ? 0 : 1, warm: first ? 6 : 1 }); first = false; }
      const cv = studio.renderer.domElement, x = (i % cols) * cw, y = Math.floor(i / cols) * (ch + 26);
      o.drawImage(cv, x + 2, y + 2, cw - 4, ch - 4);
      const cap = document.getElementById('cap')?.textContent || '';
      o.font = '700 14px Fredoka, sans-serif'; o.textAlign = 'center'; o.lineWidth = 4; o.strokeStyle = '#11142a'; o.fillStyle = '#ffffff'; o.strokeText(cap, x + cw / 2, y + ch - 12); o.fillText(cap, x + cw / 2, y + ch - 12);
      const bad = spacingReport(studio); if (bad.length) { o.fillStyle = '#ff4a4a'; o.font = '700 13px Arial'; o.textAlign = 'left'; o.fillText('TOO CLOSE: ' + bad.slice(0, 2).map((b) => b.join('-')).join(', '), x + 6, y + 16); }
      o.textAlign = 'left'; o.fillStyle = '#ffd34d'; o.font = '700 14px Arial'; o.fillText(`t=${tt.toFixed(1)}`, x + 6, y + ch + 16);
      i++;
    }
  }
  for (const id of ['yov', 'cap']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; }
  out.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:300'; document.body.appendChild(out);
}
