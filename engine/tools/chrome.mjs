// Finds a Chrome/Edge binary for puppeteer-core. Override with env TOON_CHROME="<full path to chrome.exe>".
import fs from 'fs';
export function chromePath() {
  if (process.env.TOON_CHROME) return process.env.TOON_CHROME;
  const L = process.env.LOCALAPPDATA || '';
  const c = process.platform === 'win32'
    ? ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', L + '/Google/Chrome/Application/chrome.exe',
       'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe']
    : process.platform === 'darwin' ? ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome']
    : ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser'];
  const hit = c.find((p) => p && fs.existsSync(p));
  if (!hit) throw new Error('Chrome not found. Install Google Chrome or set TOON_CHROME to its full path.');
  return hit;
}
