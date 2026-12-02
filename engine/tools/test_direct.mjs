// Check the direction engine (src/direct.js) against a real episode timing:  node tools/test_direct.mjs [episode]
// - beats anchor to the right words, snap/linear/hold/smooth interpolate, the arc keeps its radius round the pivot
import fs from 'node:fs';
import { directed, directedState, beatTimes, wordTime, lensToFov } from '../src/direct.js';
import path from 'path';
import { epDir } from './eppath.mjs';

const ep = process.argv[2] || 'bully_hook';
const timing = JSON.parse(fs.readFileSync(path.join(epDir(ep), 'timing.json')));
const words = timing.lines.flatMap((l) => (l.words || []).map((w) => ({ ...w, who: l.who })));
const pick = words.filter((w) => w.w.replace(/[^a-z]/gi, '').length > 3).slice(2, 5);       // three real words from the episode
let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } else console.log('ok  ', m); };

const shot = { t0: pick[0].s - 0.4, ...directed([
  { w: [pick[0].w], pos: [0, 1.6, 4], target: [0, 1.5, 0], lens: 35 },
  { w: [pick[1].w], pos: [0, 1.6, 2], target: [0, 1.5, 0], lens: 85, ease: 'linear' },
  { w: [pick[2].w], pos: [2, 1.6, 0], target: [0, 1.5, 0], fov: 30, ease: 'snap', arc: [0, 1.5, 0] },
  { w: [pick[2].w], d: 0.5, pos: [2, 1.6, 0], target: [0, 1.5, 0], fov: 30, ease: 'hold' },
]) };
const T = beatTimes(timing, shot);
ok(Math.abs(T[0] - pick[0].s) < 1e-6 && Math.abs(T[1] - pick[1].s) < 1e-6 && Math.abs(T[2] - pick[2].s) < 1e-6, `beats on the words "${pick.map((w) => w.w).join('", "')}" -> ${T.join(', ')}`);
ok(Math.abs(T[3] - pick[2].s - 0.5) < 1e-6, 'a d offset adds to its anchor');
const s0 = directedState(timing, shot, T[0] - 0.2);
ok(s0.pos[2] === 4 && Math.abs(s0.fov - lensToFov(35)) < 1e-9, 'before the first beat: holds the first key');
const mid = directedState(timing, shot, (T[0] + T[1]) / 2);
ok(Math.abs(mid.pos[2] - 3) < 1e-6, `linear segment halfway: z = ${mid.pos[2].toFixed(3)} (3)`);
for (const k of [0.25, 0.5, 0.75]) {
  const st = directedState(timing, shot, T[1] + (T[2] - T[1]) * k), r = Math.hypot(st.pos[0], st.pos[2]);
  ok(Math.abs(r - 2) < 1e-6, `arc keeps radius 2 round the pivot at ${k}: r = ${r.toFixed(4)}`);
}
ok(directedState(timing, shot, T[3] + 1).pos[0] === 2, 'after the last beat: holds');
ok(wordTime(timing, null, 'zzzznotaword') === null, 'a missing word resolves to null (the key then follows the previous one)');
console.log(fail ? `${fail} FAILED` : 'ALL PASS');
process.exit(fail ? 1 : 0);
