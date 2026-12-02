// Hand-drawn fluffy beard (2026-11-27, after the ref professor): a drawn texture on a shell that hugs the lower face.
// Grey fill + scribbled curly loops (dark + light) + flecks, wavy inked top edge under the eyes, sideburns,
// and a white oval around the mouth with an inked rim.   person spec: beard2d: true | { color, dark, light, line, top, mouth }
import * as THREE from 'three';
import { toonMat, resetSeed, rand } from '../toon.js';

const TH0 = 1.36, TH1 = 2.98, PH = 2.7;   // shell: theta (from the top of the head) range, phi span centred on the face (+z)
export function beard2d(head, R, fs, o = {}) {
  const color = o.color || '#8d8c89', dark = o.dark || '#5a5957', light = o.light || '#d2d0cb', line = o.line || '#1b2142';
  const W = 1024, H = 1024, c = document.createElement('canvas'); c.width = W; c.height = H; const ctx = c.getContext('2d');
  const fy = (yOverR) => (Math.acos(THREE.MathUtils.clamp(yOverR, -1, 1)) - TH0) / (TH1 - TH0) * H;   // face height (in R) -> canvas y
  const ux = (xOverR, yOverR) => { const s = Math.sqrt(Math.max(0.05, 1 - yOverR * yOverR)); return (0.5 + Math.asin(THREE.MathUtils.clamp(xOverR / s, -1, 1)) / PH) * W; };
  const ar = (PH * 0.88) / (TH1 - TH0);   // canvas px are this much wider on the face than tall -> pre-squash circles
  resetSeed(o.seed || 77);
  // silhouette: sideburns up to the eye line, wavy cheek line dipping under the eyes, full chin
  const topY = o.top ?? -0.36, mY = fs.mouthY ?? -0.46;
  const edge = [];
  const ctrl = [[-1.0, 0.12], [-0.86, 0.1], [-0.8, -0.02], [-0.72, -0.2], [-0.55, topY - 0.02], [-0.32, topY], [-0.14, topY + 0.03], [0, topY + 0.01], [0.14, topY + 0.03], [0.32, topY], [0.55, topY - 0.02], [0.72, -0.2], [0.8, -0.02], [0.86, 0.1], [1.0, 0.12]];
  for (let i = 0; i < ctrl.length - 1; i++) for (let k = 0; k < 6; k++) {
    const t = k / 6, x = ctrl[i][0] + (ctrl[i + 1][0] - ctrl[i][0]) * t, y = ctrl[i][1] + (ctrl[i + 1][1] - ctrl[i][1]) * t;
    edge.push([ux(x * 0.98, y), fy(y) + Math.sin(i * 6 + k) * 6 + (rand() - 0.5) * 10]);
  }
  const path = () => { ctx.beginPath(); ctx.moveTo(0, -5); ctx.lineTo(edge[0][0], -5); edge.forEach(p => ctx.lineTo(...p)); ctx.lineTo(W, -5); ctx.lineTo(W, H + 5); ctx.lineTo(0, H + 5); ctx.closePath(); };
  ctx.save(); path(); ctx.clip();
  ctx.fillStyle = color; ctx.fillRect(0, 0, W, H);
  const sh = ctx.createLinearGradient(0, 0, 0, H); sh.addColorStop(0, 'rgba(255,255,255,0.08)'); sh.addColorStop(1, 'rgba(30,25,20,0.22)'); ctx.fillStyle = sh; ctx.fillRect(0, 0, W, H);
  // curls: loose hand-drawn loops, clustered, a few bright ones
  for (let i = 0; i < 900; i++) {
    const x = rand() * W, y = rand() * H, r = 14 + rand() * 16, br = rand();
    ctx.strokeStyle = br < 0.7 ? dark : light; ctx.globalAlpha = br < 0.7 ? 0.55 : 0.75; ctx.lineWidth = 1.8 + rand() * 1.0;
    ctx.beginPath(); const a0 = rand() * 6.28, turns = 1.1 + rand() * 0.7;
    for (let k = 0; k <= 26; k++) { const a = a0 + k / 26 * turns * 6.28, rr = r * (0.75 + 0.25 * Math.sin(a * 1.7)); const px = x + Math.cos(a) * rr / ar, py = y + Math.sin(a) * rr + k * 0.35; k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
    ctx.stroke();
  }
  ctx.globalAlpha = 0.35; for (let i = 0; i < 700; i++) { ctx.fillStyle = rand() < 0.6 ? dark : light; ctx.beginPath(); ctx.ellipse(rand() * W, rand() * H, 2.2 / ar, 2.2, 0, 0, 7); ctx.fill(); }
  ctx.globalAlpha = 1;
  // darker underside so the chin reads as a rounded mass
  const ug = ctx.createLinearGradient(0, H * 0.7, 0, H); ug.addColorStop(0, 'rgba(40,35,30,0)'); ug.addColorStop(1, 'rgba(40,35,30,0.35)'); ctx.fillStyle = ug; ctx.fillRect(0, H * 0.7, W, H * 0.3);
  ctx.restore();
  // inked top edge (slightly uneven weight like a pen line)
  ctx.strokeStyle = line; ctx.lineJoin = ctx.lineCap = 'round';
  for (let i = 1; i < edge.length; i++) { ctx.lineWidth = 5 + Math.sin(i * 0.7) * 1.5; ctx.beginPath(); ctx.moveTo(...edge[i - 1]); ctx.lineTo(...edge[i]); ctx.stroke(); }
  // mouth window: white oval cut out of the beard, inked rim
  const mx = W / 2, my = fy(mY + 0.02), rx = (o.mouth ?? 0.17) / (PH * 0.88) * W * 0.5 * 2, ry = (o.mouth ?? 0.17) * 0.85 / (TH1 - TH0) * H;
  ctx.save(); ctx.globalCompositeOperation = 'destination-out'; ctx.beginPath(); ctx.ellipse(mx, my, rx, ry, 0, 0, 7); ctx.fill(); ctx.restore();
  ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(mx, my, rx, ry, 0, 0, 7); ctx.stroke();
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  // shell: slightly off the face, a little fuller toward the chin
  const g = new THREE.SphereGeometry(1, 72, 48, Math.PI / 2 - PH / 2, PH, TH0, TH1 - TH0);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = R * (1.035 + 0.05 * THREE.MathUtils.smoothstep(-y, 0.45, 0.95)); p.setXYZ(i, p.getX(i) * k, y * k, p.getZ(i) * k); }
  g.computeVertexNormals();
  // three's sphere maps phi to x = -cos(phi): flip u so the drawing isn't mirrored (it's symmetric, but the seed noise isn't)
  const m = new THREE.Mesh(g, toonMat('#ffffff', { map: tex, soft: true, alphaTest: 0.5 }));
  m.name = 'beard2d'; m.renderOrder = 1; m.userData.noInk = true; head.add(m);   // noInk: the shell is mostly transparent - its drawn edge is the ink
  return m;
}
