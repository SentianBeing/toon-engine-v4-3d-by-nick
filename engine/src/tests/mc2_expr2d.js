// MC redesign: 2D dynamic expression sheet. a.beanie = true draws the beanie version.
// node tools/snap.mjs src/tests/mc2_expr2d.js ../previews/20_mc2_expressions_2d.png 1920 1620 '{}'
import { drawMCBust, MC2_EXPR, panelFX, INK } from '../explainer2d/mc2d_face.js';
export default async function (studio, a = {}) {
  await document.fonts.load('40px "Permanent Marker"'); await document.fonts.load('600 30px Fredoka');
  const VW = innerWidth, VH = innerHeight, cols = a.cols || 5, pad = 18, top = 120;
  const names = a.list || Object.keys(MC2_EXPR);
  const rows = Math.ceil(names.length / cols);
  const tw = Math.floor((VW - pad * (cols + 1)) / cols), th = Math.floor((VH - top - pad * (rows + 1)) / rows);
  const out = document.createElement('canvas'); out.width = VW; out.height = VH; const o = out.getContext('2d');
  o.fillStyle = '#151a2e'; o.fillRect(0, 0, VW, VH);
  o.font = '60px "Permanent Marker"'; o.fillStyle = '#ffd23f'; o.fillText('MC - 2D EXPRESSION SHEET', pad + 6, 72);
  o.font = '600 26px Fredoka'; o.fillStyle = '#c8d2e6'; o.fillText(`redesign: brown spiky anime hair${a.beanie ? ' + orange beanie pushed back' : ''} · plum bean eyes · ${names.length} dynamic reactions`, pad + 8, 106);
  names.forEach((n, i) => {
    const x = pad + (i % cols) * (tw + pad), y = top + pad + Math.floor(i / cols) * (th + pad);
    const p = document.createElement('canvas'); p.width = tw; p.height = th; const g = p.getContext('2d');
    const e = MC2_EXPR[n];
    panelFX(g, tw, th, e.bg, i * 0.3);
    drawMCBust(g, { x: tw / 2, y: th * 0.56, r: th * 0.24, expr: n, beanie: !!a.beanie, t: i });
    // label tag
    g.font = '600 26px Fredoka'; const lw = g.measureText(e.label).width + 28;
    g.fillStyle = INK; g.beginPath(); g.roundRect(12, th - 50, lw, 38, 19); g.fill(); g.fillStyle = '#fff'; g.fillText(e.label, 26, th - 22);
    o.save(); o.beginPath(); o.roundRect(x, y, tw, th, 18); o.clip(); o.drawImage(p, x, y); o.restore();
    o.lineWidth = 5; o.strokeStyle = INK; o.beginPath(); o.roundRect(x, y, tw, th, 18); o.stroke();
  });
  out.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:100';
  document.body.appendChild(out);
}
