// 2026-12-01 CLASSIC preview wrapper for yandere_photos: old proportions + none of the rules added after the "feel everything your crush felt" video
// (no alive sway / busy hands / fidget / emote / word beats / reaction faces / auto cuts / impact zooms / frame guard / AO bake). Framing untouched.
globalThis.__propTweak = 0; globalThis.__noautocut = true; globalThis.__noemote = true; globalThis.__noreact = true; globalThis.__nocampunch = true; globalThis.__oldfmt = true; globalThis.__classic = true; globalThis.__noao = true;
const M = await import('../episodes/yandere_photos.js');
export const TOTAL = M.TOTAL; export const SHOT_LIST = M.SHOT_LIST;
export default function (studio, a) { return M.default(studio, a); }
