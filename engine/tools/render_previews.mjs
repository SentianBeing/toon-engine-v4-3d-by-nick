// Renders preview shots of the characters via headless Chrome.
// usage: node tools/render_previews.mjs [shotNameFilter]
import { chromePath } from './chrome.mjs';
import puppeteer from 'puppeteer-core';
import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(__dirname, '../../previews/raw');
fs.mkdirSync(OUT, { recursive: true });
const filter = process.argv[2] || '';

const server = spawn(process.execPath, [path.resolve(__dirname, '../server.js')], { env: { ...process.env, PORT: '5199' } });
await new Promise(r => setTimeout(r, 600));

const browser = await puppeteer.launch({
  executablePath: chromePath(),
  headless: 'new',
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'],
});

// Shot list. Each shot: characters + camera + optional time advance (animation phase).
const turnCam = (deg, h = 1.75, dist = 9.5) => { const a = deg * Math.PI / 180; return { pos: [Math.sin(a) * dist, h + 0.25, Math.cos(a) * dist], target: [0, h, 0], fov: 26 }; };
const SHOTS = [];
for (const ch of (process.env.CHARS ? process.env.CHARS.split(',') : ['nerd', 'cheerleader'])) {
  for (const [label, deg] of [['front', 0], ['three_quarter', 35], ['side', 90], ['back', 180]]) {
    SHOTS.push({ name: `${ch}_turn_${label}`, w: 900, h: 1350, chars: [{ name: ch, pose: 'rest', expr: 'neutral' }], cam: turnCam(deg) });
  }
  SHOTS.push({ name: `${ch}_skeleton_front`, w: 900, h: 1350, chars: [{ name: ch, pose: 'rest', expr: 'neutral', skeleton: true }], cam: turnCam(0) });
  SHOTS.push({ name: `${ch}_skeleton_side`, w: 900, h: 1350, chars: [{ name: ch, pose: 'walkA', expr: 'neutral', skeleton: true }], cam: turnCam(90) });
  SHOTS.push({ name: `${ch}_head_front`, w: 900, h: 900, chars: [{ name: ch, pose: 'rest', expr: 'neutral' }], cam: { pos: [0, 3.0, 3.6], target: [0, 2.95, 0], fov: 24 } });
  SHOTS.push({ name: `${ch}_head_34`, w: 900, h: 900, chars: [{ name: ch, pose: 'rest', expr: 'neutral' }], cam: { pos: [2.3, 3.1, 2.8], target: [0, 2.9, 0], fov: 24 } });
  SHOTS.push({ name: `${ch}_head_back34`, w: 900, h: 900, chars: [{ name: ch, pose: 'rest', expr: 'neutral' }], cam: { pos: [-2.4, 3.2, -2.7], target: [0, 2.8, 0], fov: 26 } });
  for (const e of ['neutral', 'happy', 'nervous', 'shocked', 'scream', 'sad', 'angry', 'smug', 'blush', 'kiss', 'sweat', 'smile']) {
    SHOTS.push({ name: `${ch}_expr_${e}`, w: 600, h: 600, chars: [{ name: ch, pose: 'idle', expr: e }], cam: { pos: [0.5, 3.0, 3.4], target: [0, 2.95, 0], fov: 24 } });
  }
  for (const pz of ['wave', 'cheer', 'shy', 'shrug', 'point', 'hug', 'walkA', 'facepalm']) {
    SHOTS.push({ name: `${ch}_pose_${pz}`, w: 700, h: 1000, chars: [{ name: ch, pose: pz, expr: pz === 'cheer' ? 'happy' : pz === 'shy' ? 'blush' : pz === 'facepalm' ? 'sad' : 'smile', pompoms: pz === 'cheer' }], cam: turnCam(20, 1.85, 11) });
  }
}
// hero shots (night stadium look, Dutch tilt like the reference)
SHOTS.push({ name: 'hero_duo_night', w: 1920, h: 1080, bg: 'night', chars: [
  { name: 'nerd', x: -0.8, rotY: 0.35, pose: 'shy', expr: 'nervous' },
  { name: 'cheerleader', x: 0.8, rotY: -0.4, pose: 'idle', expr: 'happy', pompoms: true },
], cam: { pos: [0.4, 2.6, 6.4], target: [0, 2.05, 0], fov: 32, roll: -7 } });
SHOTS.push({ name: 'hero_cheer_closeup_night', w: 1920, h: 1080, bg: 'night', chars: [
  { name: 'cheerleader', x: 0, rotY: -0.25, pose: 'pomsOut', expr: 'happy', pompoms: true },
], cam: { pos: [0.6, 2.9, 3.6], target: [0, 2.45, 0], fov: 34, roll: 6 } });
SHOTS.push({ name: 'hero_nerd_closeup_night', w: 1920, h: 1080, bg: 'night', chars: [
  { name: 'nerd', x: 0, rotY: 0.15, pose: 'shy', expr: 'nervous' },
], cam: { pos: [-0.3, 3.1, 3.4], target: [0, 2.55, 0], fov: 34, roll: -9 } });
SHOTS.push({ name: 'hero_kiss_night', w: 1920, h: 1080, bg: 'night', chars: [
  { name: 'nerd', x: -0.5, rotY: 1.2, pose: 'shy', expr: 'blush' },
  { name: 'cheerleader', x: 0.48, rotY: -1.2, pose: 'hug', expr: 'kiss' },
], cam: { pos: [-0.3, 3.0, 4.3], target: [0, 2.55, 0], fov: 34, roll: 5 } });

const page = await browser.newPage();
page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.log('[page]', m.text()); });
page.on('pageerror', e => console.log('[pageerror]', e.message));

const mode = filter === 'faces' || filter === 'anim' ? filter : 'shots';

if (mode === 'faces') {
  // Export the raw 2D face textures (what gets projected onto the head sphere)
  await page.setViewport({ width: 600, height: 600 });
  await page.goto(`http://localhost:5199/?capture&w=600&h=600`, { waitUntil: 'networkidle0' });
  await page.waitForFunction('window.__ready === true');
  const FD = path.join(OUT, 'faces'); fs.mkdirSync(FD, { recursive: true });
  const data = await page.evaluate(async () => {
    const m = await import('/src/face.js');
    const names = [...Object.keys(m.EXPRESSIONS), ...m.VISEMES.map(v => 'talk_' + v)];
    const out = {};
    for (const style of ['nerd', 'cheerleader', 'bestie']) {
      const f = new m.Face(style);
      for (const n of names) {
        if (n.startsWith('talk_')) { f.set('neutral'); f.mouthOverride = n.slice(5); f.redraw(); f.mouthOverride = null; }
        else f.set(n);
        out[`${style}_${n}`] = f.canvas.toDataURL('image/png');
      }
    }
    return out;
  });
  for (const [k, v] of Object.entries(data)) fs.writeFileSync(path.join(FD, k + '.png'), Buffer.from(v.split(',')[1], 'base64'));
  console.log('faces exported', Object.keys(data).length);
}

if (mode === 'anim') {
  // Animation clips: both characters side by side, 24 fps
  const W = 1280, H = 900, FPS = 24, SECS = 2.5;
  await page.setViewport({ width: W, height: H });
  await page.goto(`http://localhost:5199/?capture&w=${W}&h=${H}`, { waitUntil: 'networkidle0' });
  await page.waitForFunction('window.__ready === true');
  if (process.env.SOLO) await page.evaluate((r) => { window.__solo = r; }, +process.env.SOLO);
  if (process.env.EXPR) await page.evaluate((e) => { window.__expr = e; }, process.env.EXPR);
  if (process.env.BG) await page.evaluate((b) => { window.__bg = b; }, process.env.BG);
  const AD = path.join(OUT, 'anim'); fs.mkdirSync(AD, { recursive: true });
  for (const anim of (process.argv[3] ? process.argv[3].split(',') : ['idle', 'talk', 'walk', 'wave', 'cheer', 'nervous', 'skeleton_walk'])) {
    const dir = path.join(AD, (process.env.CHAR2 ? process.env.CHAR2 + '_' : '') + anim); fs.mkdirSync(dir, { recursive: true });
    await page.evaluate(({ anim, second }) => {
      const s = window.studio; s.clear(); s.setBackground('studio');
      const real = anim === 'skeleton_walk' ? 'walk' : anim;
      const exprs = window.__expr ? [window.__expr, window.__expr] : { excited: ['happy', 'happy'], idle: ['neutral', 'smile'], talk: ['neutral', 'smile'], walk: ['neutral', 'smile'], wave: ['smile', 'happy'], cheer: ['happy', 'happy'], nervous: ['nervous', 'blush'] }[real];
      const solo = !!window.__solo;
      if (window.__bg) s.setBackground(window.__bg);
      const a = solo ? null : s.add('nerd', { x: -0.9, id: 'n' }); const b = s.add(second, { x: solo ? 0 : 0.9, id: 'c', pompoms: real === 'cheer' });
      if (solo) b.root.rotation.y = window.__solo;
      [a, b].filter(Boolean).forEach((c, i) => { c.setExpression(exprs[i]); c.play(real); c.time = i * 0.37; c.nextBlink = 0.6 + i * 0.9; if (anim === 'skeleton_walk') c.setSkeletonView(true, s.scene); });
      if (!solo && (anim === 'skeleton_walk' || real === 'walk')) { a.root.rotation.y = b.root.rotation.y = 0.9; }
      s.setCamera(solo ? { pos: [0, 2.2, 8.4], target: [0, 1.9, 0], fov: 28 } : { pos: [0, 2.05, 10.5], target: [0, 1.85, 0], fov: 28 });
      s.render(0);
    }, { anim, second: process.env.CHAR2 || 'cheerleader' });
    // warm up physics so the clip starts mid-motion, not from a frozen rest shape
    for (let k = 0; k < 12; k++) await page.evaluate((dt) => window.studio.render(dt), 1 / FPS);
    const el = await page.$('canvas');
    for (let i = 0; i < FPS * SECS; i++) {
      await page.evaluate((dt) => window.studio.render(dt), 1 / FPS);
      await el.screenshot({ path: path.join(dir, `f_${String(i).padStart(4, '0')}.png`) });
    }
    console.log('anim', anim);
  }
}

let currentSize = '';
for (const shot of SHOTS.filter(s => mode === 'shots' && s.name.includes(filter))) {
  const size = `${shot.w}x${shot.h}`;
  if (size !== currentSize) {
    await page.setViewport({ width: shot.w, height: shot.h });
    await page.goto(`http://localhost:5199/?capture&w=${shot.w}&h=${shot.h}`, { waitUntil: 'networkidle0' });
    await page.waitForFunction('window.__ready === true', { timeout: 60000 });
    currentSize = size;
  }
  await page.evaluate((shot) => {
    const s = window.studio;
    s.clear();
    s.setBackground(shot.bg || 'studio');
    for (const c of shot.chars) {
      const ch = s.add(c.name, { x: c.x || 0, rotY: c.rotY || 0, pompoms: c.pompoms, id: c.name + (c.x || 0) });
      ch.anim = null; ch.autoBlink = false;
      ch.setPose(c.pose || 'rest');
      ch.setExpression(c.expr || 'neutral');
      if (c.skeleton) ch.setSkeletonView(true, s.scene);
    }
    s.setCamera(shot.cam);
    s.final.uniforms.uCA.value = shot.bg === 'night' ? 1.8 : 1.0;
    s.render(0); s.render(0);
  }, shot);
  const el = await page.$('canvas');
  await el.screenshot({ path: path.join(OUT, shot.name + '.png') });
  console.log('rendered', shot.name);
}
await browser.close();
server.kill();
