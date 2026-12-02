// Render an animated sequence of a scene module: node tools/snap_seq.mjs <module.js> <outDir> <w> <h> <frames> <fps> [json-args]
// Calls the module's default export with { ...args, t, warm } per frame and screenshots each frame.
import { chromePath } from './chrome.mjs';
import puppeteer from 'puppeteer-core';
import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const [mod, outDir, w = 960, h = 540, frames = 36, fps = 12, args = '{}'] = process.argv.slice(2);
fs.mkdirSync(outDir, { recursive: true });
const server = spawn(process.execPath, [path.resolve(__dirname, '../server.js')], { env: { ...process.env, PORT: '5199' } });
await new Promise(r => setTimeout(r, 500));
const browser = await puppeteer.launch({ executablePath: chromePath(), headless: 'new', protocolTimeout: 600000,
  args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--no-sandbox'] });
const page = await browser.newPage();
page.on('pageerror', e => console.log('[pageerror]', e.message));
await page.setViewport({ width: +w, height: +h });
await page.goto(`http://localhost:5199/?capture&w=${w}&h=${h}`, { waitUntil: 'networkidle0' });
await page.waitForFunction('window.__ready === true');
const A = JSON.parse(args);
await page.evaluate(async ({ mod }) => { window.__m = await import('/' + mod.replace(/^[/]+/, '')); window.studio.clear(); }, { mod });
for (let i = -6; i < +frames; i++) {   // 6 warm-up frames settle hair physics
  const t = (i / +fps);
  await page.evaluate(async ({ a }) => { await window.__m.default(window.studio, a); }, { a: { ...A, t: ((t % (+frames / +fps)) + +frames / +fps) % (+frames / +fps), warm: 2 } });
  if (i >= 0) await page.screenshot({ path: path.join(outDir, `f_${String(i).padStart(3, '0')}.png`) });
}
await browser.close(); server.kill();
console.log('frames', frames);
