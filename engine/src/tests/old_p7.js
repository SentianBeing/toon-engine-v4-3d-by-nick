// Nov 29 "old format" wrapper for Part 7 (2026-12-01): old proportions, no auto-cuts / beats / impact frames / emote / reaction faces / AO bake
globalThis.__propTweak = 0; globalThis.__noautocut = true; globalThis.__noemote = true; globalThis.__noreact = true; globalThis.__nocampunch = true; globalThis.__oldfmt = true;
const M = await import('../episodes/yandere_p7.js');
export const TOTAL = M.TOTAL; export const SHOT_LIST = M.SHOT_LIST;
export default function (studio, a) { return M.default(studio, a); }
