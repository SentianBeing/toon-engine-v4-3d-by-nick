// Render an episode to video (GPU headless Chrome -> JPEG frames -> ffmpeg + narration).
// usage: node tools/render_episode.mjs <episode> [--from s] [--to s] [--step n] [--scale 0.5] [--stills a,b,c] [--no-encode]
//   episode = folder in ../episodes and module src/episodes/<episode>.js (exports makeDirector)
//   --stills 12.5,30  renders single test frames at those times into <ep>/stills/
import { chromePath } from './chrome.mjs';
import puppeteer from 'puppeteer-core';
import { spawn, execFileSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { epDir } from './eppath.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const ep = args[0];
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const EP = epDir(ep);
const timing = JSON.parse(fs.readFileSync(path.join(EP, 'timing.json'), 'utf8'));
const FPS = timing.fps, scale = +opt('scale', 1), W = Math.round(1920 * scale), H = Math.round(1080 * scale);
const stills = opt('stills', null);
const FR = path.join(EP, stills ? 'stills' : 'frames'); fs.mkdirSync(FR, { recursive: true });

const PORT = opt('port', '5196');
const server = spawn(process.execPath, [path.resolve(__dirname, '../server.js')], { env: { ...process.env, PORT } });
await new Promise(r => setTimeout(r, 600));
const browser = await puppeteer.launch({ executablePath: chromePath(), headless: 'new', protocolTimeout: 600000,
  args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--no-sandbox', '--disable-background-timer-throttling'] });
const page = await browser.newPage();
page.on('console', m => { console.log('[page]', m.type(), m.text().slice(0, 600)); });
page.on('pageerror', e => console.log('[pageerror]', e.message));
await page.setViewport({ width: W, height: H });
await page.goto(`http://localhost:${PORT}/?capture&w=${W}&h=${H}&grade=${opt('grade', process.env.GRADE || 0)}&look=${opt('look', process.env.LOOK || '')}&cine=${opt('cine', process.env.CINE || 0)}&bars=${opt('bars', process.env.BARS || 0)}${process.env.DBG ? '&dbg=1' : ''}${process.env.SOLO ? '&solo=' + process.env.SOLO : ''}${process.env.NOSH ? '&nosh=1' : ''}`, { waitUntil: 'networkidle0' });
await page.waitForFunction('window.__ready === true');
await page.evaluate(async () => { try { await document.fonts.load('900 64px Nunito'); await document.fonts.load('700 64px Fredoka'); await document.fonts.load('600 64px Fredoka'); await document.fonts.load('400 64px "Permanent Marker"'); } catch (e) {} await document.fonts.ready; });
await page.evaluate(async ({ ep, timing }) => {
  const m = await import(`/src/episodes/${ep}.js`);
  window.studio.clear();
  window.__dir = m.makeDirector(window.studio, timing);
}, { ep, timing });

const total = Math.ceil(timing.duration * FPS);
const list = stills ? stills.split(',').map(s => Math.round(+s * FPS))
  : (() => { const a = [], f0 = Math.round(+opt('from', 0) * FPS), f1 = Math.min(total, Math.round(+opt('to', timing.duration) * FPS)), st = +opt('step', 1); for (let i = f0; i < f1; i += st) a.push(i); return a; })();
// pre-roll: run the frames before the range (no capture) so hair/cloth physics are settled
const pre = +opt('preroll', 0);
for (let i = Math.max(0, list[0] - pre); i < list[0]; i++) await page.evaluate((i) => window.__dir.frame(i), i);
const q = +opt('quality', 93);
const t0 = Date.now();
for (const [n, i] of list.entries()) {
  await page.evaluate((i) => window.__dir.frame(i), i);
  const name = stills ? `still_${(i / FPS).toFixed(2)}s.jpg` : `f_${String(i).padStart(5, '0')}.jpg`;
  await page.screenshot({ path: path.join(FR, name), type: 'jpeg', quality: q, optimizeForSpeed: true });
  if (n % 48 === 0 && !args.includes('--quiet')) console.log(`frame ${i}/${total}  ${((Date.now() - t0) / (n + 1)).toFixed(0)} ms/frame`);
}
await browser.close(); server.kill();

if (!stills && !args.includes('--no-encode') && !args.includes('--step')) {
  const out = path.join(EP, `${ep}.mp4`);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-start_number', String(list[0]), '-i', path.join(FR, 'f_%05d.jpg'),
    '-ss', String(list[0] / FPS), '-i', path.join(EP, 'audio', 'narration.wav'),
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out], { stdio: 'inherit' });
  console.log('wrote', out);
}
