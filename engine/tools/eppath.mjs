// Episode data folders live in episodes/<Concept>/<episode>/ (organized 2026-11-30); old flat episodes/<episode>/ still works.
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
export const EP_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../episodes');
export function epDir(name) {
  const d = path.join(EP_ROOT, name); if (fs.existsSync(d)) return d;
  for (const c of fs.readdirSync(EP_ROOT).sort()) { const p = path.join(EP_ROOT, c, name); if (fs.existsSync(p)) return p; }
  return d;
}
