// Audit: for every quoted (spoken) line, is a mouth moving, and is that speaker's face on screen, facing camera, unblocked?
import { chromePath } from './chrome.mjs';
import puppeteer from 'puppeteer-core'; import { spawn } from 'child_process'; import fs from 'fs'; import path from 'path';
import { epDir } from './eppath.mjs';
const ep = process.argv[2] || 'bully_main';
const EP = epDir(ep); const timing = JSON.parse(fs.readFileSync(path.join(EP, 'timing.json'), 'utf8'));
const server = spawn(process.execPath, ['server.js'], { env: { ...process.env, PORT: '5198' } }); await new Promise(r => setTimeout(r, 600));
const browser = await puppeteer.launch({ executablePath: chromePath(), headless: 'new', protocolTimeout: 900000, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--no-sandbox'] });
const page = await browser.newPage(); page.on('pageerror', e => console.log('ERR', e.message));
await page.goto('http://localhost:5198/?capture&w=640&h=360', { waitUntil: 'networkidle0' }); await page.waitForFunction('window.__ready === true');
const res = await page.evaluate(async ({ ep, timing }) => {
  const THREE = await import('three'); const m = await import(`/src/episodes/${ep}.js`); window.studio.clear(); const d = m.makeDirector(window.studio, timing);
  const W = window.__W, C = W.C, cam = window.studio.camera, rc = new THREE.Raycaster(), out = [];
  for (const L of timing.lines) for (const [a, b] of (L.quotes || [])) {
    for (const tt of [a + (b - a) * 0.3, a + (b - a) * 0.75]) {
      d.frame(Math.round(tt * timing.fps));
      const sp = Object.entries(C).filter(([k, ch]) => ch.root.visible && ch.lipSync != null);
      const rec = { id: L.id, t: +tt.toFixed(2), text: L.text.slice(0, 48), who: sp.map(s => s[0]).join(',') || '-' };
      if (sp.length) { const ch = sp[0][1]; ch.root.updateMatrixWorld(true);
        const hp = new THREE.Vector3(); ch.J.head.getWorldPosition(hp); hp.y += ch.p.headR * 0.9;
        const fw = new THREE.Vector3(); ch.J.head.getWorldDirection(fw); const toCam = cam.position.clone().sub(hp).normalize();
        rec.facing = +fw.dot(toCam).toFixed(2); const pr = hp.clone().project(cam); rec.onscreen = Math.abs(pr.x) < 0.95 && Math.abs(pr.y) < 0.95 && pr.z < 1;
        rc.set(cam.position, hp.clone().sub(cam.position).normalize()); const dist = hp.distanceTo(cam.position);
        const hits = []; window.studio.scene.traverseVisible(o => { if (!o.isMesh || o.isInstancedMesh) return; try { rc.intersectObject(o, false, hits); } catch (e) {} }); hits.sort((x, y) => x.distance - y.distance); hits.splice(0, hits.length, ...hits.filter(h => h.object.visible && h.distance < dist - ch.p.headR * 1.3 && !(h.object.material && (h.object.material.isShaderMaterial || h.object.material.transparent))));
        let blocker = null; for (const h of hits) { let o = h.object, own = false; while (o) { if (o === ch.root) { own = true; break; } o = o.parent; } if (!own) { blocker = h.object.name || h.object.type; break; } }
        rec.blocked = blocker; }
      out.push(rec);
    }
  }
  return out;
}, { ep, timing });
const bad = res.filter(r => r.who === '-' || r.facing < 0.15 || r.onscreen === false || r.blocked);
fs.writeFileSync(path.join(EP, 'audit_speakers.json'), JSON.stringify(res, null, 1));
console.log('samples', res.length, 'flagged', bad.length);
for (const r of bad) console.log(r.id, r.t, '|', r.who, '| facing', r.facing, '| on', r.onscreen, '| blk', r.blocked, '|', r.text);
await browser.close(); server.kill();
