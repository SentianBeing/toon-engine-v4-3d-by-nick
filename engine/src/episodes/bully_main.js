import * as THREE from 'three';
// "What If Your Bully Turned Into a Girl" - MAIN (everything after the hook).
// World + cast + helpers: bully/kit.js; 2D UI: bully/ui.js; shots split into chapter files.
import { Director } from '../director.js';
import { buildWorld, makeKit } from './bully/kit.js';
import ch1 from './bully/ch1.js';
import ch2 from './bully/ch2.js';
import ch3 from './bully/ch3.js';
import ch4 from './bully/ch4.js';
import ch5 from './bully/ch5.js';
import ch6 from './bully/ch6.js';
import ch7 from './bully/ch7.js';
import ch8 from './bully/ch8.js';
import ch9 from './bully/ch9.js';
import ch10 from './bully/ch10.js';

export function makeDirector(studio, timing) {
  const W = buildWorld(studio, undefined, true); window.__W = W;
  return new Director(studio, timing, (ctx) => {
    const K = makeKit(studio, W, ctx);
    const { L } = ctx;
    ctx.env = { update(t) { const tt = ctx.freezeT ?? t; for (const k in W.sets) if (W.sets[k].root.visible) W.sets[k].update(tt); for (const k in W.crowds) if (W.crowds[k].group.visible) W.crowds[k].update(tt); W.D.draw(t); } };
    const H = { T: id => L[id].start - 0.06, E: id => L[id].end, at: (id, f) => L[id].start + (L[id].end - L[id].start) * f,
      word: (id, w) => { const x = L[id].words.find(o => o.w.toLowerCase().replace(/[^a-z$0-9]/g, '').startsWith(w)); return x ? x.s : L[id].start; }, timing };
    const S = []; const shot = (t0, o) => S.push({ t0, ...o });
    for (const ch of [ch1, ch2, ch3, ch4, ch5, ch6, ch7, ch8, ch9, ch10]) ch(K, ctx, shot, H);
    S.sort((a, b) => a.t0 - b.t0);
    // defaults on every shot: reset overlays/look, clear doodles every frame, characters' lip sync handled per shot
    const all = Object.values(W.C);
    // no static frames: gentle slide (alternating direction per shot) + slight push-in + handheld breathing on top of every camera
    const _r = new THREE.Vector3(), _f = new THREE.Vector3();
    const drift = (u, t, sh) => { const cam = studio.camera, len = (sh.t1 ?? sh.t0 + 3) - sh.t0, A = Math.min(0.28, 0.07 * len) * (sh.index % 2 ? 1 : -1);
      cam.getWorldDirection(_f); _r.crossVectors(_f, cam.up).normalize();
      cam.position.addScaledVector(_r, A * (u - 0.5) * 2).addScaledVector(_f, Math.min(0.12, 0.025 * len) * u);
      cam.position.y += Math.sin(t * 1.1 + sh.index) * 0.012; cam.position.x += Math.sin(t * 0.8 + sh.index * 2) * 0.01; cam.updateMatrixWorld(); };
    // automatic blinks: every 2.6-4.6 s per character (skipped when the eyes are already closed / happy arcs)
    const blinks = (t) => { for (const ch of all) { if (!ch.root.visible || !ch.face) continue;
      const ph = ch._ph ?? 0, per = 2.6 + (ph % 2.0), x = (t + ph * 3.1) % per, e = ch.face.state.eyes;
      const want = (x < 0.13 || (ph % 1 > 0.7 && x > 0.32 && x < 0.43)) && e !== 'closed' && e !== 'happy' && e !== 'laugh';
      // eye darts: gaze shifts every 1.1-2.6 s (small, held), unless the shot set an explicit look
      const st = ch.face.state, slot = Math.floor((t + ph * 1.7) / (1.1 + (ph * 0.37) % 1.5)), hsh = Math.sin(slot * 12.9898 + ph * 78.233) * 43758.5453, rr = hsh - Math.floor(hsh);
      const free = !(st.look && (st.look.x || st.look.y)), look = free && e !== 'closed' && e !== 'happy' ? { x: Math.round((rr - 0.5) * 6) / 10, y: Math.round(((rr * 7.3) % 1 - 0.6) * 3) / 10 } : null;
      // brows: little lifts on stressed beats while talking, rare ones when listening
      const talking = ch.lipSync != null, bslot = (t + ph) % (talking ? 1.3 : 5.2), lift = (st.brows === 'neutral' || st.brows === 'raised' || st.brows === 'worried') && bslot < (talking ? 0.32 : 0.4);
      const brow = lift ? (st.brows === 'worried' ? 'raised' : st.brows === 'raised' ? 'high' : 'raised') : null;
      const key = (want ? 1 : 0) + '|' + (look ? look.x + ',' + look.y : '') + '|' + (brow || '');
      if (ch._fk !== key) { ch._fk = key; ch.face.blinkOverride = want; ch.face.lookOverride = look; ch.face.browOverride = brow; ch.face.redraw(); } } };
    S.forEach(s => {
      const su = s.setup, up = s.update;
      s.setup = (c, sh) => { c.freezeT = null; c.lipTarget = null; all.forEach(ch => { ch.lipSync = null; K.unsit(ch); ch.root.scale.setScalar(1); ch.root.rotation.x = 0; }); W.C.jackie.setHairLength(1); W.C.jackie.J.chest.scale.set(1, 1, 1); W.O.hideAll(); W.U.hideAll(); K.flashback(c, false); c.look.vig = 0.4; su && su(c, sh); K.resolveCam(sh); };
      s.update = (c, u, t, sh) => { W.D.clear(); K.now = t; up && up(c, u, t, sh); blinks(t); if (sh.camF) { sh.cam = sh.camF(c, u, t, sh); sh._camDone = false; K.resolveCam(sh); } c.postCam = () => { drift(u, t, sh); K.hideNearLens(c.lipTarget); }; };
    });
    return S;
  });
}
