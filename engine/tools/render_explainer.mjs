// Render a 2D explainer: node tools/render_explainer.mjs <ep> [--stills 1,5,9] [--fps 24] [--w 1280]
// -> previews/explainer/<ep>/ frames, <ep>.mp4 and a high-quality <ep>.gif
import { chromePath } from './chrome.mjs';
import puppeteer from 'puppeteer-core'; import { spawn, execFileSync } from 'child_process'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2), ep = args[0] || 'schrodinger', opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const W = +opt('w', 1280), H = Math.round(W * 9 / 16), FPS = +opt('fps', 24), stills = opt('stills', null);
const OUT = path.resolve(__dirname, '../../previews/explainer', ep), FR = path.join(OUT, stills ? 'stills' : 'frames'); fs.mkdirSync(FR, { recursive: true });
const server = spawn(process.execPath, [path.resolve(__dirname, '../server.js')], { env: { ...process.env, PORT: '5192' } }); await new Promise(r => setTimeout(r, 600));
const b = await puppeteer.launch({ executablePath: chromePath(), headless: 'new', args: ['--use-angle=d3d11', '--enable-gpu', '--no-sandbox'] });
const page = await b.newPage(); page.on('pageerror', e => console.log('[pageerror]', e.message)); page.on('console', m => m.type() === 'error' && console.log('[console]', m.text()));
await page.setViewport({ width: W, height: H });
await page.goto(`http://localhost:5192/explainer.html?capture&ep=${ep}&w=${W}&h=${H}`, { waitUntil: 'networkidle0' }); await page.waitForFunction('window.__ready === true');
const dur = await page.evaluate(() => window.__ex.duration);
const times = stills ? stills.split(',').map(Number) : Array.from({ length: Math.ceil(dur * FPS) }, (_, i) => i / FPS);
for (const [i, t] of times.entries()) {
  const data = await page.evaluate((t) => { window.__ex.frame(t); return document.getElementById('c').toDataURL('image/png'); }, t);
  fs.writeFileSync(path.join(FR, stills ? `s_${t}.png` : `f_${String(i).padStart(5, '0')}.png`), Buffer.from(data.split(',')[1], 'base64'));
}
await b.close(); server.kill();
if (!stills) {
  const f = path.join(FR, 'f_%05d.png');
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', f, '-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p', path.join(OUT, ep + '.mp4')]);
  const gw = +opt('gifw', 960), gf = +opt('giffps', 20);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', f, '-vf',
    `fps=${gf},scale=${gw}:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=256:stats_mode=full[p];[b][p]paletteuse=dither=sierra2_4a`, '-loop', '0', path.join(OUT, ep + '.gif')]);
  console.log('wrote', path.join(OUT, ep + '.gif'));
}
