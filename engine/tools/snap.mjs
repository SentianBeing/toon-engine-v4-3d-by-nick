// Quick GPU snapshot of an arbitrary scene module: node tools/snap.mjs <module.js> <out.png> [w] [h] [json-args]
// The module's default export (studio, args) builds the scene and sets the camera; may return a Promise.
import { chromePath } from './chrome.mjs';
import puppeteer from 'puppeteer-core';
import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const [mod, out, w = 1280, h = 720, args = '{}'] = process.argv.slice(2);
const server = spawn(process.execPath, [path.resolve(__dirname, '../server.js')], { env: { ...process.env, PORT: process.env.SNAP_PORT || '5198' } });
await new Promise(r => setTimeout(r, 500));
const browser = await puppeteer.launch({ executablePath: chromePath(), headless: 'new', protocolTimeout: 600000,
  args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--no-sandbox'] });
const page = await browser.newPage();
page.on('pageerror', e => console.log('[pageerror]', e.message));
page.on('console', m => console.log('[page]', m.text().slice(0, 400)));
await page.setViewport({ width: +w, height: +h });
await page.goto(`http://localhost:${process.env.SNAP_PORT || 5198}/?capture&w=${w}&h=${h}&look=${process.env.LOOK || ''}&grade=${process.env.GRADE || 0}${process.env.MOTES ? '&motes=' + process.env.MOTES : ''}`, { waitUntil: 'networkidle0' });
await page.waitForFunction('window.__ready === true');
const t0 = Date.now();
await page.evaluate(async ({ mod, args }) => { const m = await import('/' + mod.replace(/^[/]+/, '')); window.studio.clear(); await m.default(window.studio, JSON.parse(args)); }, { mod, args });
console.log('build ms', Date.now() - t0);
await page.screenshot({ path: out });
await browser.close(); server.kill();
