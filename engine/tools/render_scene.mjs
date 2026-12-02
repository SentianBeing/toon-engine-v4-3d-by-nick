// Render a scene module to an mp4 (works on Windows and on Kaggle's Linux T4).
//   node tools/render_scene.mjs <module.js> <out.mp4> [--w 1920 --h 1080 --sec 8 --fps 24 --look ref --from 0 --to N]
// env: TOON_CHROME (chrome path), TOON_CHROME_FLAGS (space-separated), TOON_STRICT_GPU=1 (abort if WebGL runs on the CPU)
// The module's default export (studio, {t, frame, warm}) builds once and updates per frame. Frames -> <out>_frames/*.png -> ffmpeg x264.
import { chromePath } from './chrome.mjs';
import puppeteer from 'puppeteer-core';
import { spawn, execFileSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const [mod, out] = process.argv.slice(2);
const opt = (k, d) => { const i = process.argv.indexOf('--' + k); return i >= 0 ? process.argv[i + 1] : d; };
const W = +opt('w', 1920), H = +opt('h', 1080), FPS = +opt('fps', 24), N = Math.round(+opt('sec', 8) * FPS), LOOK = opt('look', 'ref');
const from = +opt('from', 0), to = +opt('to', N);
const ONLY = opt('only', null) ? opt('only').split(',').map((r) => r.split('-').map(Number)) : null;   // --only 0-87,344-412 : save just these frame ranges (re-render patches)
const FR = out.replace(/\.mp4$/, '') + '_frames'; fs.mkdirSync(FR, { recursive: true });
const PORT = opt('port', '5197');
const server = spawn(process.execPath, [path.resolve(__dirname, '../server.js')], { env: { ...process.env, PORT } });
await new Promise(r => setTimeout(r, 700));
const win = process.platform === 'win32';
const exe = chromePath();
const flags = (process.env.TOON_CHROME_FLAGS || (win ? '--use-angle=d3d11 --enable-gpu --ignore-gpu-blocklist --no-sandbox' : '--no-sandbox --use-gl=angle --use-angle=gl-egl --ignore-gpu-blocklist --enable-gpu')).split(/\s+/).filter(Boolean);
const browser = await puppeteer.launch({ executablePath: exe, headless: 'new', protocolTimeout: 900000, args: [...flags, '--disable-background-timer-throttling'] });
const page = await browser.newPage();
page.on('pageerror', e => console.log('[pageerror]', e.message));
await page.setViewport({ width: W, height: H });
await page.goto(`http://localhost:${PORT}/?capture&w=${W}&h=${H}&look=${LOOK}`, { waitUntil: 'networkidle0', timeout: 180000 });
await page.waitForFunction('window.__ready === true', { timeout: 180000 });
const gpu = await page.evaluate(() => { const gl = window.studio.renderer.getContext(); const e = gl.getExtension('WEBGL_debug_renderer_info'); return e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER); });
console.log('WebGL renderer:', gpu);
if (process.env.TOON_STRICT_GPU === '1' && /swiftshader|llvmpipe|software/i.test(gpu)) { console.log('STOPPED: WebGL is on the CPU'); await browser.close(); server.kill(); process.exit(3); }
await page.evaluate(async (m) => { window.__m = await import('/' + m.replace(/^[/]+/, '')); await document.fonts.ready; }, mod);
const t0 = Date.now();
for (let f = 0; f < to; f++) {   // every frame is stepped (hair physics / blinks need continuity); only [from,to) are saved
  await page.evaluate(async (a) => { await window.__m.default(window.studio, a); }, { t: f / FPS, frame: f, warm: f === 0 ? 8 : 1 });
  if (f >= from && (!ONLY || ONLY.some(([a, b]) => f >= a && f < b))) await page.screenshot({ path: path.join(FR, `f_${String(f).padStart(5, '0')}.png`) });
  if (f % 24 === 0) console.log(`frame ${f}/${to}  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
}
await browser.close(); server.kill();
if (!process.argv.includes('--no-encode')) {
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(FPS), '-start_number', String(from), '-i', path.join(FR, 'f_%05d.png'), '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], { stdio: 'inherit' });
  console.log('wrote', out);
}
