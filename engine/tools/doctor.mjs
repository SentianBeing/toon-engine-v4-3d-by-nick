// Setup check: node tools/doctor.mjs   - verifies everything the pipeline needs and that WebGL runs on the GPU.
import { execFileSync } from 'child_process';
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
import { chromePath } from './chrome.mjs';
const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let bad = 0; const ok = (m) => console.log('  OK   ' + m), no = (m) => { bad++; console.log('  FIX  ' + m); };
const run = (c, a) => { try { return execFileSync(c, a, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim(); } catch { return null; } };
console.log('Toon Engine v4 - doctor');
+process.versions.node.split('.')[0] >= 18 ? ok('node ' + process.versions.node) : no('node 18+ needed (have ' + process.versions.node + ')');
fs.existsSync(path.join(ENG, 'node_modules/three')) && fs.existsSync(path.join(ENG, 'node_modules/puppeteer-core')) ? ok('npm packages') : no('run: cd engine && npm install');
run('ffmpeg', ['-version']) ? ok('ffmpeg') : no('ffmpeg not on PATH (winget install Gyan.FFmpeg)');
const py = run('python', ['-c', 'import numpy, scipy, soundfile, PIL; print("ok")']);
py === 'ok' ? ok('python + numpy/scipy/soundfile/pillow') : no('python packages: pip install -r requirements.txt');
const keyOk = process.env.ELEVENLABS_API_KEY || ['elevenlabs_key.txt', 'Elevenlabs_new_key.txt'].some((f) => fs.existsSync(path.join(ENG, f)));
keyOk ? ok('ElevenLabs key present (then run: python tools/el_add_daniel.py)') : no('ElevenLabs key: put YOUR key in engine/elevenlabs_key.txt');
fs.existsSync(path.join(ENG, 'models/sf2/GeneralUser-GS.sf2')) ? ok('soundfont') : no('models/sf2/GeneralUser-GS.sf2 missing');
let exe; try { exe = chromePath(); ok('chrome: ' + exe); } catch (e) { no(e.message); }
if (exe && !process.argv.includes('--no-gpu')) {
  const { spawn } = await import('child_process'); const puppeteer = (await import('puppeteer-core')).default;
  const PORT = '5191'; const srv = spawn(process.execPath, [path.join(ENG, 'server.js')], { env: { ...process.env, PORT } });
  await new Promise((r) => setTimeout(r, 600));
  try {
    const b = await puppeteer.launch({ executablePath: exe, headless: 'new', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--no-sandbox'] });
    const p = await b.newPage(); await p.goto(`http://localhost:${PORT}/?capture&w=320&h=180`, { waitUntil: 'networkidle0', timeout: 120000 });
    await p.waitForFunction('window.__ready === true', { timeout: 120000 });
    const g = await p.evaluate(() => { const gl = window.studio.renderer.getContext(); const e = gl.getExtension('WEBGL_debug_renderer_info'); return e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER); });
    /swiftshader|llvmpipe|software/i.test(g) ? no('WebGL is on the CPU (' + g + ') - renders will be very slow') : ok('WebGL GPU: ' + g);
    await b.close();
  } catch (e) { no('engine page failed to load: ' + e.message); }
  srv.kill();
}
console.log(bad ? `\n${bad} thing(s) to fix.` : '\nAll good.'); process.exit(bad ? 1 : 0);
