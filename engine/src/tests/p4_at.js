// stills at exact times: '{"ts":[65.6,65.9]}'  (steps continuously from 1 s before each time so motion is settled)
import P from '../episodes/yandere_p4.js';
export default async function (studio, a) {
  const ts = a.ts, VW = innerWidth, VH = innerHeight, n = ts.length, cw = Math.floor(VW / n), ch = Math.floor(cw * 9 / 16);
  const out = document.createElement('canvas'); out.width = VW; out.height = ch; const o = out.getContext('2d'); let first = true;
  for (let i = 0; i < n; i++) {
    for (let t = ts[i] - 1.0; t <= ts[i] + 1e-6; t += 1 / 24) { await P(studio, { ...a, t: Math.max(0, t), frame: first ? 0 : 1, warm: first ? 6 : 1 }); first = false; }
    o.drawImage(studio.renderer.domElement, i * cw, 0, cw, ch); const ov = document.getElementById('yov'); if (ov) o.drawImage(ov, i * cw, 0, cw, ch);
    o.fillStyle = '#ffd34d'; o.font = '700 16px Arial'; o.fillText(ts[i].toFixed(2) + 's', i * cw + 6, 20);
  }
  for (const id of ['yov', 'cap']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; }
  out.style.cssText = 'position:fixed;left:0;top:0;width:100vw;z-index:300'; document.body.appendChild(out);
}
