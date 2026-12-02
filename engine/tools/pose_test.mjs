// quick pose check: node tools/pose_test.mjs nerd,cheerleader sit,crossArms,...
import { chromePath } from './chrome.mjs';
import puppeteer from 'puppeteer-core'; import { spawn } from 'child_process'; import path from 'path'; import { fileURLToPath } from 'url'; import fs from 'fs';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(__dirname, '../../previews/raw/posetest'); fs.mkdirSync(OUT, { recursive: true });
const [chars, poses, cam] = [process.argv[2].split(','), process.argv[3].split(','), process.argv[4] || '25'];
const server = spawn(process.execPath, [path.resolve(__dirname, '../server.js')], { env: { ...process.env, PORT: '5197' } });
await new Promise(r => setTimeout(r, 600));
const b = await puppeteer.launch({ executablePath: chromePath(), headless: 'new', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--no-sandbox'] });
const page = await b.newPage(); await page.setViewport({ width: 600, height: 800 });
page.on('pageerror', e => console.log('[pageerror]', e.message));
await page.goto('http://localhost:5197/?capture&w=600&h=800', { waitUntil: 'networkidle0' }); await page.waitForFunction('window.__ready === true');
await page.evaluate(async (cy) => { window.__THREE = await import('three'); window.__camY = cy; }, process.env.CAMY || 2.2);
for (const c of chars) for (const p of poses) {
  await page.evaluate(({ c, p, cam }) => { const s = window.studio; s.clear(); s.setBackground('studio'); const ch = s.add(c); ch.anim = null; ch.setPose(p);
    if (p.startsWith('sit')) { ch.rootY = 0.95 - (ch.p.thigh + ch.p.shin + ch.p.ankleH);
      const T = window.__THREE; if (T) { const b = new T.Mesh(new T.BoxGeometry(2.2, 0.95 - 0.08, 0.75), new T.MeshToonMaterial({ color: '#8a5c3d' })); b.position.set(0, (0.95 - 0.08) / 2, -0.12); s.bg.add(b); } }
    const a = +cam * Math.PI / 180; const cy = +(window.__camY || 2.2); s.setCamera({ pos: [Math.sin(a) * 9, cy, Math.cos(a) * 9], target: [0, 1.7, 0], fov: 28 }); s.render(0); s.render(0); }, { c, p, cam });
  await (await page.$('canvas')).screenshot({ path: path.join(OUT, `${c}_${p}.png`) });
}
await b.close(); server.kill();
