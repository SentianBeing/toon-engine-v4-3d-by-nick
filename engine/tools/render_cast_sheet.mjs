// Character sheet: renders every cast member (front, 3/4, back + face close-ups) on the GPU,
// then tools/make_cast_sheet.py lays them out with names/roles and a height chart.
// usage: node tools/render_cast_sheet.mjs [id,id,...]
import { chromePath } from './chrome.mjs';
import puppeteer from 'puppeteer-core';
import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(__dirname, '../../previews/cast'); fs.mkdirSync(OUT, { recursive: true });
const only = process.argv[2] ? process.argv[2].split(',') : null;
const server = spawn(process.execPath, [path.resolve(__dirname, '../server.js')], { env: { ...process.env, PORT: '5197' } });
await new Promise(r => setTimeout(r, 600));
const browser = await puppeteer.launch({ executablePath: chromePath(), headless: 'new',
  args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--no-sandbox'] });
const page = await browser.newPage();
page.on('pageerror', e => console.log('[pageerror]', e.message));
page.on('console', m => { if (m.type() === 'error') console.log('[page]', m.text()); });
await page.setViewport({ width: 700, height: 1100 });
await page.goto('http://localhost:5197/?capture&w=700&h=1100', { waitUntil: 'networkidle0' });
await page.waitForFunction('window.__ready === true');

const ids = await page.evaluate(async () => { const m = await import('/src/characters/person.js'); return ['nerd', 'cheerleader_casual', 'priya', ...Object.keys(m.CAST)]; });
const meta = {};
for (const id of ids) {
  if (only && !only.includes(id)) continue;
  for (const [view, deg] of [['front', 0], ['q34', 35], ['back', 180]]) {
    const info = await page.evaluate(async ({ id, deg }) => {
      const s = window.studio; s.clear(); s.setBackground('studio');
      const ch = s.add(id, { id }); ch.anim = null; ch.setPose('rest'); ch.update(0.016);
      const box = new (await import('three')).Box3().setFromObject(ch.root);
      const h = box.max.y, mid = h * 0.5, a = deg * Math.PI / 180, dist = 15.5;
      s.setCamera({ pos: [Math.sin(a) * dist, 2.3, Math.cos(a) * dist], target: [0, 2.3, 0], fov: 21 });
      for (let i = 0; i < 3; i++) s.render(0.016);
      return { height: +h.toFixed(2), name: ch.spec?.name, role: ch.spec?.role };
    }, { id, deg });
    meta[id] = info;
    await page.screenshot({ path: path.join(OUT, `${id}_${view}.png`) });
  }
  // face close-ups: neutral + 3 story expressions
  for (const e of ['neutral', 'sad', 'angry', 'shocked']) {
    await page.evaluate(async ({ id, e }) => {
      const s = window.studio; const ch = s.characters[id];
      ch.setPose('rest'); ch.face.blinkOverride = false; ch.setExpression(e); ch.update(0.016);
      const p = new (await import('three')).Vector3(); ch.J.head.getWorldPosition(p); p.y += ch.p.headR * 0.85;
      s.setCamera({ pos: [p.x + 0.5, p.y + 0.15, p.z + 3.3], target: [p.x, p.y, p.z], fov: 24 });
      s.render(0.016);
    }, { id, e });
    await page.screenshot({ path: path.join(OUT, `${id}_face_${e}.png`), clip: { x: 0, y: 200, width: 700, height: 700 } });
  }
  console.log(id, meta[id]);
}
fs.writeFileSync(path.join(OUT, 'meta.json'), JSON.stringify({ ...(fs.existsSync(path.join(OUT, 'meta.json')) ? JSON.parse(fs.readFileSync(path.join(OUT, 'meta.json'))) : {}), ...meta }, null, 1));
await browser.close(); server.kill();
