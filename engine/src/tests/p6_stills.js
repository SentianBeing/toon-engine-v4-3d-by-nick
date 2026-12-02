// Contact sheet of every Part 6 shot (mid-shot still, overlays + captions composited), 15 shots per sheet.
//   LOOK=ref node tools/snap.mjs src/tests/p1_stills.js ../previews/P1_STILLS_a.png 1920 1080 '{"half":0}'
import P1, { SHOT_LIST } from '../episodes/yandere_p6.js';
import { spacingReport } from '../fx/spacing.js';
export default async function (studio, a) {
  const half = a.half || 0, list = a.ids ? SHOT_LIST.filter((s) => a.ids.includes(s.id)) : SHOT_LIST.slice(half * 15, half * 15 + 15);
  const VW = innerWidth, VH = innerHeight, cols = 5, cw = Math.floor(VW / cols), ch = Math.floor(cw * 9 / 16);
  const out = document.createElement('canvas'); out.width = VW; out.height = VH; const o = out.getContext('2d'); o.fillStyle = '#14162a'; o.fillRect(0, 0, VW, VH);
  let first = true;
  // step continuously from the first shot's start so springs/walks are in a natural state at each still
  for (let i = 0; i < list.length; i++) {
    const s = list[i], mid = s.t0 + (s.t1 - s.t0) * 0.55, t0 = Math.max(0, mid - 0.45);
    for (let t = t0, k = 0; t <= mid + 1e-6; t += 1 / 24, k++) await P1(studio, { t, frame: first ? 0 : 1, warm: first ? 6 : 1 }), first = false;
    const cv = studio.renderer.domElement, x = (i % cols) * cw, y = Math.floor(i / cols) * (ch + 34);
    o.drawImage(cv, x + 2, y + 2, cw - 4, ch - 4);
    const ov = document.getElementById('yov'); if (ov) o.drawImage(ov, x + 2, y + 2, cw - 4, ch - 4);
    const cap = document.getElementById('cap')?.textContent || '';
    o.font = '700 15px Fredoka, sans-serif'; o.textAlign = 'center'; o.lineWidth = 4; o.strokeStyle = '#11142a'; o.fillStyle = '#ffffff'; o.strokeText(cap, x + cw / 2, y + ch - 14); o.fillText(cap, x + cw / 2, y + ch - 14);
    const bad = spacingReport(studio); if (bad.length) { o.fillStyle = '#ff4a4a'; o.font = '700 14px Arial'; o.fillText('TOO CLOSE: ' + bad.slice(0, 2).map((b) => b.join('-')).join(', '), x + 6, y + 18); }
    o.textAlign = 'left'; o.fillStyle = '#ffd34d'; o.font = '700 15px Arial'; o.fillText(`${half * 15 + i + 1}. ${s.id}  ${s.t0.toFixed(1)}-${s.t1.toFixed(1)}s`, x + 6, y + ch + 20);
  }
  for (const id of ['yov', 'cap']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; }
  out.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:300'; document.body.appendChild(out);
}
