// Export a set built by the engine to GLB (for baking in Blender): node tools/export_set.mjs <module.js> <out.glb> [json-args]
// The module's default export (studio, args) must return a THREE.Object3D (the set root) to export.
import { chromePath } from './chrome.mjs';
import puppeteer from 'puppeteer-core'; import { spawn } from 'child_process'; import path from 'path'; import fs from 'fs'; import { fileURLToPath } from 'url';
const __dirname = path.dirname(fileURLToPath(import.meta.url)); const [mod, out, args = '{}'] = process.argv.slice(2);
const server = spawn(process.execPath, [path.resolve(__dirname, '../server.js')], { env: { ...process.env, PORT: '5199' } }); await new Promise(r => setTimeout(r, 500));
const browser = await puppeteer.launch({ executablePath: chromePath(), headless: 'new', protocolTimeout: 600000, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--no-sandbox'] });
const page = await browser.newPage(); page.on('pageerror', e => console.log('[pageerror]', e.message)); page.on('console', m => console.log('[page]', m.text().slice(0, 300)));
await page.goto(`http://localhost:5199/?capture&w=640&h=360&look=ref`, { waitUntil: 'networkidle0' }); await page.waitForFunction('window.__ready === true');
const b64 = await page.evaluate(async ({ mod, args }) => {
  const m = await import('/' + mod.replace(/^[/]+/, '')); window.studio.clear(); const root = await m.default(window.studio, JSON.parse(args));
  const { GLTFExporter } = await import('three/addons/exporters/GLTFExporter.js');
  const buf = await new Promise((res, rej) => new GLTFExporter().parse(root, res, rej, { binary: true, onlyVisible: true, maxTextureSize: 2048 }));
  let s = ''; const u = new Uint8Array(buf); for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s);
}, { mod, args });
fs.writeFileSync(out, Buffer.from(b64, 'base64')); console.log('wrote', out, (fs.statSync(out).size / 1024 / 1024).toFixed(1), 'MB');
await browser.close(); server.kill();
