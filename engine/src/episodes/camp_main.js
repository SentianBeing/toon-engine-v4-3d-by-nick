// "What If Your Crush Became a Ghost But Only You Could See Her?" - MAIN (everything after the hook).
// World + cast + helpers live in camp/kit.js; the shots are split into chapter files (camp/ch1.js ...).
import { Director } from '../director.js';
import { buildWorld, makeKit } from './camp/kit.js';
import { makeHud } from './camp/hud.js';
import ch1 from './camp/ch1.js';
import ch2 from './camp/ch2.js';
import ch3 from './camp/ch3.js';
import ch4 from './camp/ch4.js';
import ch5 from './camp/ch5.js';
import ch6 from './camp/ch6.js';
import ch7 from './camp/ch7.js';
import ch8 from './camp/ch8.js';

export function makeDirector(studio, timing) {
  const W = buildWorld(studio);
  return new Director(studio, timing, (ctx) => {
    const K = makeKit(studio, W, ctx);
    const { L } = ctx, C = W.C;
    ctx.speakers = who => ({ zoe: C.zoe.root.visible ? C.zoe : C.zoeA.root.visible ? C.zoeA : C.zoeC, mc: C.mc, mason: C.mason, theo: C.theo, cheer: C.cheer1, brooke: C.brooke, dana: C.dana, director: C.director })[who] || null;
    ctx.talkers = [C.zoe, C.zoeA, C.zoeC, C.mc, C.mason, C.theo, C.cheer1, C.brooke, C.dana, C.director];
    ctx.env = { update(t) { const tt = ctx.freezeT ?? t; for (const k in W.sets) if (W.sets[k].root.visible) W.sets[k].update(tt); for (const k in W.crowds) if (W.crowds[k].group.visible) W.crowds[k].update(tt); } };
    const H = {
      T: id => L[id].start - 0.06, E: id => L[id].end, at: (id, f) => L[id].start + (L[id].end - L[id].start) * f,
      word: (id, w) => { const x = L[id].words.find(o => o.w.toLowerCase().replace(/[^a-z$0-9]/g, '').startsWith(w)); return x ? x.s : L[id].start; },
      timing,
    };
    const S = [];
    const shot = (t0, o) => S.push({ t0, ...o });
    for (const ch of [ch1, ch2, ch3, ch4, ch5, ch6, ch7, ch8]) ch(K, ctx, shot, H);
    S.sort((a, b) => a.t0 - b.t0);
    // a 2D explainer beat owns its whole line: drop 3D shots that would start inside it
    { const fl = S.filter(s => s.flat); for (let i = S.length - 1; i >= 0; i--) { const s = S[i]; if (!s.flat && fl.some(f => s.t0 >= f.t0 - 0.002 && s.t0 < L[f.flat].end + 0.05)) S.splice(i, 1); } }
    // defaults on every shot
    const HUD = makeHud(W.O, H);
    S.forEach(s => { const up = s.update; s.update = (c, u, t, sh) => { up && up(c, u, t, sh); if (sh.camF) sh.cam = sh.camF(c, u, t, sh); HUD.update(t); }; const su = s.setup; s.setup = (c, sh) => { c.freezeT = null; c.look.vig = 0.42; W.O.hideAll(); document.getElementById('card').style.opacity = 0; const r2 = document.getElementById('rules2d'); if (r2) r2.style.display = 'none'; su && su(c, sh); }; });
    return S;
  });
}
