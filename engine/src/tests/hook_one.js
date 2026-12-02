// one real frame (captions visible): '{"t":92.3}'
import P from '../episodes/yandere_hook.js';
export default async function (studio, a) { const t1 = a.t; let first = true; for (let t = t1 - 1.0; t <= t1 + 1e-6; t += 1 / 24) { await P(studio, { ...a, t: Math.max(0, t), frame: first ? 0 : 1, warm: first ? 6 : 1 }); first = false; } }
