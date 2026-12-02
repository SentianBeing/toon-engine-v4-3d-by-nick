// CHAPTER 8 (M188-M195): Thursday afternoon. Brooke checks the Shadow Day list (no Jackie), the anonymous page posts
// "Who is the new girl REALLY?", you post a fake-backstory video (lie #1), Brooke doesn't believe a word of it.
import * as THREE from 'three';
import { P, V, PI, sm } from './kit.js';
import { ease, seg, clamp01, setExpr } from '../../director.js';

export default function (K, ctx, shot, H) {
  const { C, sets, D, U, Pr } = K, { T, at, word, E } = H;
  const { mc, brooke } = C;
  const OF = sets.office, BR = sets.bedroom;
  const w = (S, x, y, z) => V(S.origin.x + x, y, z);
  const atDesk = (c, t, ex = { eyes: 'half', brows: 'skeptical', mouth: 'flat' }, look = 0) => { K.put(brooke, OF.marks.brooke, PI, { spine: [10, 0, 0], head: [22, look, 0], shoulder_R: [-50, 0, -6], elbow_R: [-40, 0, 0] }, { t }); setExpr(c, brooke, ex); };

  // ===== 92  "That afternoon, everyone wants to know who the new girl is. So Brooke checks the shadow student list at the front office."
  shot(T('M188'), { camF: K.faceCamF(brooke, { dist: 4.6, side: 0.6, up: 0.4, ty: -0.5, roll: -5 }), ease: ease.lin,
    setup() { K.stage('office'); },
    update(c, u, t) { atDesk(c, t); K.tag(c, 'det', brooke, 'BROOKE', 'investigating 🔎', word('M189', 'brooke'), 'yel', 0.45, -4); } });
  // ===== 93  "There's no Jackie on it." the clipboard: her finger runs down the names, a red circle around the gap
  shot(T('M190'), { cam: K.cam([1.2, 3.9, 0.2], [1.0, 2.35, -0.4], 36, 0, [1.15, 3.6, 0.0], [1.0, 2.35, -0.4], 32, 0), ease: ease.out,
    setup() { K.stage('office'); },
    update(c, u, t) { atDesk(c, t, { eyes: 'squint', brows: 'skeptical', mouth: 'flat' }); const p = D.proj(w(OF, 1.0, 2.4, -0.55)), k = clamp01((t - word('M190', 'no')) / 0.4);
      D.add((g, ww, h) => { g.strokeStyle = '#e2342a'; g.lineWidth = h * 0.008; g.beginPath(); g.ellipse(p.x, p.y + h * 0.04, h * 0.12, h * 0.05, -0.1, -PI / 2, -PI / 2 + PI * 2 * k); g.stroke();
        g.globalAlpha = k; g.font = `${h * 0.06}px "Permanent Marker"`; g.textAlign = 'center'; g.lineWidth = h * 0.01; g.strokeStyle = '#10142a'; g.strokeText('NO JACKIE?', p.x, p.y - h * 0.08); g.fillStyle = '#e2342a'; g.fillText('NO JACKIE?', p.x, p.y - h * 0.08); }); } });
  // ===== 94  "By sixth period, the anonymous page posts it. Who is the new girl... REALLY? 🤔" the post on a phone, likes climb
  shot(T('M191'), { cam: K.cam([-2.0, 4.6, 4.6], [0.6, 2.4, -0.6], 42, 4, [-1.6, 4.4, 4.0], [0.6, 2.4, -0.6], 40, 5), ease: ease.lin,
    setup() { K.stage('office'); },
    update(c, u, t) { atDesk(c, t, { eyes: 'half', brows: 'cocky', mouth: 'smugSmile' }); c.look.exposure = 0.72;
      const lk = Math.round(Math.pow(clamp01((t - T('M192')) / 2.0), 1.5) * 1840);
      U.phone({ mode: 'post', x: 0.5, name: '@westbrook.tea', sub: 'anonymous', av: '👀', avc: '#7b5cc4', pic: '🧢❓', text: t > T('M192') - 0.1 ? 'Who is the new girl REALLY? 🤔' : '...', likes: '♥ ' + lk.toLocaleString(), time: '1:58' }, t, T('M191') + 0.2, { tilt: 3, scale: 1.15 }); } });
  // ===== 95  "You post a video with a fake backstory. It's the first time you've ever lied to your followers." you at the desk, ring light, LIE #1
  shot(T('M193'), { camF: K.faceCamF(mc, { dist: 3.8, side: 0.3, up: 0.1, roll: 6 }), ease: ease.lin,
    setup() { K.stage('bedroom'); },
    update(c, u, t) { K.sit(mc, w(BR, -4.5, 0, -2.9), PI - 0.0, 0.82, { head: [-4, 0, 0], shoulder_R: [-60, 0, -20], elbow_R: [-70, 0, 0], shoulder_L: [-30, 0, 20], elbow_L: [-60, 0, 0] }, t);
      // MC faces the camera on the monitor (his back to us is wrong) -> sit him turned towards the room, talking to the ring-light camera
      K.sit(mc, w(BR, -4.5, 0, -3.0), -0.35, 0.82, { head: [2, 0, 0], shoulder_R: [-70 + Math.sin(t * 5) * 15, 0, -20], elbow_R: [-70, 0, 0], shoulder_L: [-30, 0, 20], elbow_L: [-60, 0, 0] }, t);
      setExpr(c, mc, { eyes: 'open', brows: 'raised', mouth: Math.sin(t * 9) > 0 ? 'smile' : 'O', sweat: t > T('M194') });
      const rec = D.proj(K.head(mc, 0.9)); D.add((g, ww, h) => { g.fillStyle = '#ff3b30'; if (Math.sin(t * 6) > -0.3) { g.beginPath(); g.arc(ww * 0.06, h * 0.08, h * 0.013, 0, 7); g.fill(); } g.font = `${h * 0.035}px Fredoka`; g.fillStyle = '#ffffff'; g.fillText('REC  Westbrook Unexplained', ww * 0.08, h * 0.093); });
      if (t > word('M194', 'lied')) K.stamp('LIE #1<small>to all 212 followers</small>', clamp01((t - word('M194', 'lied')) / 0.2)); } });
  // ===== 96  "Brooke doesn't believe a word of it." Brooke watching it on her phone, slow push, the squint
  shot(T('M195'), { camF: K.faceCamF(brooke, { dist: 4.0, side: 0.4, up: 0.1, roll: -4, push: 0.9 }), ease: ease.inOut,
    setup() { K.stage('office'); },
    update(c, u, t) { K.put(brooke, w(OF, 0.9, 0, 1.8), PI * 0.85, { shoulder_R: [-70, 0, -6], elbow_R: [-90, 0, 0], head: [12, 0, 0] }, { t }); K.hold(Pr.phone, brooke, 'R', [0.05, -0.12, 0.06]);
      setExpr(c, brooke, t > at('M195', 0.4) ? { eyes: 'squint', brows: 'skeptical', mouth: 'flat' } : { eyes: 'half', brows: 'skeptical', mouth: 'flat' });
      K.tag(c, 'nope', brooke, 'not buying it', '0%', word('M195', 'believe'), 'red', 0.45, 4); } });
}
