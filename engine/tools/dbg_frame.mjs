// node tools/dbg_frame.mjs <episode> <time> [js-expression-to-print]
import { chromePath } from './chrome.mjs';
import puppeteer from 'puppeteer-core'; import { spawn } from 'child_process'; import path from 'path'; import fs from 'fs'; import { fileURLToPath } from 'url';
import { epDir } from './eppath.mjs';
const __dirname = path.dirname(fileURLToPath(import.meta.url)); const [ep, tt, expr = '1'] = process.argv.slice(2);
const timing = JSON.parse(fs.readFileSync(path.join(epDir(ep), 'timing.json'), 'utf8'));
const server = spawn(process.execPath, [path.resolve(__dirname, '../server.js')], { env: { ...process.env, PORT: '5197' } }); await new Promise(r => setTimeout(r, 500));
const browser = await puppeteer.launch({ executablePath: chromePath(), headless: 'new', args: ['--use-angle=d3d11', '--enable-gpu', '--no-sandbox'] });
const page = await browser.newPage(); page.on('pageerror', e => console.log('[pageerror]', e.message)); page.on('console', m => { if (m.type() === 'error') console.log('[console]', m.text().slice(0, 300)); });
await page.setViewport({ width: 480, height: 270 }); await page.goto('http://localhost:5197/?capture&w=480&h=270', { waitUntil: 'networkidle0' }); await page.waitForFunction('window.__ready === true');
const out = await page.evaluate(async ({ ep, timing, tt, expr }) => { const m = await import(`/src/episodes/${ep}.js`); window.studio.clear(); window.__dir = m.makeDirector(window.studio, timing); try { window.__dir.frame(Math.round(+tt * 24)); } catch (e) { return 'ERR ' + e.message + '\n' + e.stack.slice(0, 600); } return String(eval(expr)); }, { ep, timing, tt, expr });
console.log(out); await browser.close(); server.kill();
