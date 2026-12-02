// Parallel GPU render: N headless-Chrome workers each render a contiguous frame range (with physics pre-roll),
// then one encode (AMD AMF hardware H.264, libx264 fallback) muxed with the mixed soundtrack, loudness-normalised.
// usage: node tools/render_parallel.mjs <episode> [--workers 3] [--scale 1] [--from s] [--to s] [--no-encode] [--encode-only]
import { spawn, execFileSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { epDir } from './eppath.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2), ep = args[0];
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const EP = epDir(ep);
const timing = JSON.parse(fs.readFileSync(path.join(EP, 'timing.json'), 'utf8'));
const FPS = timing.fps, total = Math.ceil(timing.duration * FPS);
const W = +opt('workers', 3), scale = opt('scale', '1');
const f0 = Math.round(+opt('from', 0) * FPS), f1 = Math.min(total, Math.round(+opt('to', timing.duration) * FPS));
const t0 = Date.now();

if (!args.includes('--encode-only')) {
  fs.mkdirSync(path.join(EP, 'frames'), { recursive: true });
  const per = Math.ceil((f1 - f0) / W);
  const jobs = [];
  for (let k = 0; k < W; k++) {
    const a = f0 + k * per, b = Math.min(f1, a + per); if (a >= b) continue;
    jobs.push(new Promise((res, rej) => {
      const p = spawn(process.execPath, [path.join(__dirname, 'render_episode.mjs'), ep, '--from', String(a / FPS), '--to', String(b / FPS), '--scale', scale,
        '--no-encode', '--port', String(5210 + k), '--preroll', String(k ? 24 : 0), '--quality', '95'], { stdio: ['ignore', 'pipe', 'pipe'] });
      p.stdout.on('data', d => String(d).split('\n').filter(l => /frame \d+/.test(l)).forEach(l => console.log(`[w${k}] ${l.trim()}`)));
      p.stderr.on('data', d => process.stderr.write(`[w${k}] ${d}`));
      p.on('exit', c => (c === 0 ? res() : rej(new Error(`worker ${k} exited ${c}`))));
    }));
  }
  await Promise.all(jobs);
  console.log(`rendered ${f1 - f0} frames with ${jobs.length} workers in ${((Date.now() - t0) / 1000).toFixed(0)} s (${((Date.now() - t0) / (f1 - f0)).toFixed(0)} ms/frame effective)`);
}

if (!args.includes('--no-encode')) {
  const out = path.join(EP, `${ep}.mp4`);
  const audio = fs.existsSync(path.join(EP, 'audio', 'mix.wav')) ? path.join(EP, 'audio', 'mix.wav') : path.join(EP, 'audio', 'narration.wav');
  const common = ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-start_number', String(f0), '-i', path.join(EP, 'frames', 'f_%05d.jpg'),
    '-ss', String(f0 / FPS), '-i', audio, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', '-c:a', 'aac', '-b:a', '256k', '-shortest', '-movflags', '+faststart', '-pix_fmt', 'yuv420p'];
  const te = Date.now();
  try {
    execFileSync('ffmpeg', [...common, '-c:v', 'h264_amf', '-quality', 'quality', '-rc', 'vbr_peak', '-b:v', '14M', '-maxrate', '20M', out], { stdio: 'inherit' });
    console.log('encoded (AMD AMF hardware)');
  } catch (e) {
    console.log('AMF failed, falling back to libx264');
    execFileSync('ffmpeg', [...common, '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', out], { stdio: 'inherit' });
  }
  console.log('wrote', out, `(${((Date.now() - te) / 1000).toFixed(0)} s encode)`);
}
