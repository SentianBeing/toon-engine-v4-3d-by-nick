// stills at exact times in a 16:9 grid: '{"ts":[50.2,51.0,51.6,52.4]}' (render the snap at 1920x1080)
import P, { SHOT_LIST } from '../episodes/yandere_p1.js';
export default async function (studio, a) {
  const ts = a.ts || SHOT_LIST.slice(a.a, a.b).map((s) => s.t0 + (s.t1 - s.t0) * 0.6), ids = SHOT_LIST.slice(a.a ?? 0, a.b).map((s) => s.id), n = ts.length, cols = Math.ceil(Math.sqrt(n)), rows = Math.ceil(n / cols), VW = innerWidth, VH = innerHeight, cw = Math.floor(VW / cols), chh = Math.floor(VH / rows);
  const out = document.createElement('canvas'); out.width = VW; out.height = VH; const o = out.getContext('2d'); o.fillStyle = '#000'; o.fillRect(0, 0, VW, VH); let first = true;
  for (let i = 0; i < n; i++) {
    for (let t = ts[i] - 1.0; t <= ts[i] + 1e-6; t += 1 / 24) { await P(studio, { ...a, t: Math.max(0, t), frame: first ? 0 : 1, warm: first ? 6 : 1 }); first = false; }
    const x = (i % cols) * cw, y = Math.floor(i / cols) * chh;
    o.drawImage(studio.renderer.domElement, x, y, cw, chh); const ov = document.getElementById('yov'); if (ov) o.drawImage(ov, x, y, cw, chh);
    o.fillStyle = '#ffd34d'; o.font = '700 22px Arial'; o.fillText(ts[i].toFixed(2) + 's ' + (a.ts ? '' : ids[i]), x + 8, y + 26);
  }
  for (const id of ['yov', 'cap']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; }
  out.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:300'; document.body.appendChild(out);
}
