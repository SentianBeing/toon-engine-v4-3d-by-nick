// generic still grid: '{"ep":"yandere_p7","at":[["mom1",0.5],["mom2",0.8]]}' (shot id + fraction) or '{"ep":..,"ts":[..]}'
export default async function (studio, a) {
  if (a.prop !== undefined) globalThis.__propTweak = a.prop; if (a.noao) globalThis.__noao = true; if (a.noemote) globalThis.__noemote = true; if (a.aodbg) globalThis.__aoDbg = true;
  const E = await import(`../episodes/${a.ep}.js`), P = E.default, S = E.SHOT_LIST;
  if (a.n) a.ts = Array.from({ length: a.n }, (_, i) => (E.TOTAL * (i + 0.5)) / a.n);
  const ts = a.ts || a.at.map(([id, f]) => { const i = S.findIndex((s) => s.id === id), s = S[i], t1 = s.t1 ?? S[i + 1]?.t0 ?? E.TOTAL; return s.t0 + f * (t1 - s.t0); });
  const labels = a.at ? a.at.map(([id, f]) => `${id} ${f}`) : ts.map((t) => t.toFixed(2) + 's');
  const n = ts.length, cols = Math.ceil(Math.sqrt(n)), rows = Math.ceil(n / cols), VW = innerWidth, VH = innerHeight, cw = Math.floor(VW / cols), chh = Math.floor(VH / rows);
  const out = document.createElement('canvas'); out.width = VW; out.height = VH; const o = out.getContext('2d'); o.fillStyle = '#000'; o.fillRect(0, 0, VW, VH); let first = true;
  for (let i = 0; i < n; i++) {
    for (let t = ts[i] - 1.0; t <= ts[i] + 1e-6; t += 1 / 24) { await P(studio, { ...a, t: Math.max(0, t), frame: first ? 0 : 1, warm: first ? 6 : 1 }); first = false; }
    const x = (i % cols) * cw, y = Math.floor(i / cols) * chh;
    o.drawImage(studio.renderer.domElement, x, y, cw, chh); const ov = document.getElementById('yov'); if (ov) o.drawImage(ov, x, y, cw, chh); const fx = document.getElementById('fxov'); if (fx) o.drawImage(fx, x, y, cw, chh);
    o.fillStyle = '#ffd34d'; o.font = '700 22px Arial'; o.fillText(labels[i], x + 8, y + 26);
  }
  for (const id of ['yov', 'fxov', 'cap']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; }
  out.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:300'; document.body.appendChild(out);
}
