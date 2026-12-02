// CHAPTER 6 (M108-M134): Wednesday, the honest answer. Jake's apartment: the fridge (mustard + pickles), Mom's note,
// the empty drawer, "That's the whole answer.", "He did it because he was hungry.", "I'm sorry.", the puppy beat,
// and that night: two sandwiches. Tender, not sad: straight horizons, slow pushes, warm light.
import * as THREE from 'three';
import { P, V, PI, sm } from './kit.js';
import { ease, seg, clamp01, setExpr } from '../../director.js';
import { toonMat, toonMesh } from '../../toon.js';

export default function (K, ctx, shot, H) {
  const { C, sets, D, U, Pr, O } = K, { T, at, word, E } = H;
  const { mc, jackie } = C;
  const AP = sets.apt, KI = sets.kitchen;
  const w = (S, x, y, z) => V(S.origin.x + x, y, z);
  // two sandwiches (props)
  const sandwich = () => { const g = new THREE.Group(); const b = (y, c, h = 0.08) => { const m = toonMesh(new THREE.BoxGeometry(0.6, h, 0.6), toonMat(c), { outlineScale: 0.5 }); m.position.y = y; g.add(m); };
    b(0.04, '#e8c48a'); b(0.11, '#7ab86a', 0.04); b(0.15, '#e86a4a', 0.04); b(0.21, '#e8c48a'); K.studioScene().add(g); K.props.push(g); g.visible = false; return g; };
  const sw = [sandwich(), sandwich()];

  const kitchen = (c, t, { fridge = 0, drawer = 0, jex = { eyes: 'half', brows: 'worried', mouth: 'flat' }, mex = { eyes: 'open', brows: 'neutral', mouth: 'flat' }, jRot = PI, jLook = 0 } = {}) => {
    AP.fridgeDoor.rotation.y = -1.7 * sm(clamp01(fridge)); AP.fridgeGlow.visible = fridge > 0.3;
    AP.drawer.position.z = AP.origin.z - 5 + 1.64 + 0.95 * sm(clamp01(drawer));
    K.put(jackie, w(AP, 0.5, 0, -1.7), jRot, { head: [10, jLook, 0], shoulder_L: [-10, 0, 10], shoulder_R: [-10, 0, -10] }, { t }); setExpr(c, jackie, jex);
    K.put(mc, w(AP, -1.7, 0, 0.5), PI * 0.82, { head: [4, 0, 0] }, { t }); setExpr(c, mc, mex);
  };

  // ===== 51  "Wednesday, she pays up on the deal." chapter card, apartment establishing, slow push
  shot(T('M108'), { cam: K.cam([-4.6, 4.6, 4.4], [1.2, 2.2, -2.6], 42, 0, [-3.8, 4.2, 3.6], [1.2, 2.2, -2.6], 40, 0), ease: ease.inOutSine,
    setup() { K.stage('apt'); },
    update(c, u, t) { K.chapter(c, 'WEDNESDAY', 'the honest answer', t, T('M108') + 0.1, 2.6); kitchen(c, t, { jRot: PI - 0.4 }); } });
  // ===== 52  "At her apartment, the fridge has mustard, pickles, and nothing else." the fridge swings open (light), circles on the two items
  shot(T('M109'), { cam: K.cam([5.5, 3.6, 0.6], [4.5, 2.9, -3.2], 40, 0, [5.4, 3.5, 0.0], [4.5, 2.95, -3.2], 38, 0), ease: ease.lin,
    setup() { K.stage('apt'); },
    update(c, u, t) { kitchen(c, t, { fridge: (t - T('M109') - 0.2) / 0.6 }); jackie.root.visible = false; mc.root.visible = false;
      const circ = (pos, t0, label) => { const p = D.proj(pos), k = clamp01((t - t0) / 0.35); if (k <= 0) return; D.add((g, ww, h) => { g.strokeStyle = '#e2342a'; g.lineWidth = h * 0.007; g.beginPath(); g.ellipse(p.x, p.y, h * 0.07, h * 0.06, -0.2, -PI / 2, -PI / 2 + PI * 2 * k); g.stroke();
        g.globalAlpha = k; g.font = `${h * 0.045}px "Permanent Marker"`; g.textAlign = 'center'; g.lineWidth = h * 0.008; g.strokeStyle = '#10142a'; g.strokeText(label, p.x, p.y - h * 0.09); g.fillStyle = '#ffffff'; g.fillText(label, p.x, p.y - h * 0.09); }); };
      circ(w(AP, 3.55, 3.12, -3.5), word('M109', 'mustard'), 'mustard'); circ(w(AP, 4.4, 3.1, -3.55), word('M109', 'pickles'), 'pickles');
      if (t > word('M109', 'nothing')) K.worldTag(c, 'nothing', w(AP, 4.5, 4.4, -2.8), 'nothing else', '', word('M109', 'nothing'), 'red', -3); } });
  // ===== 53  "There's a note on the counter. Double shift again. $3 in the drawer. Sorry, baby. - Mom" the sticky note fills the screen
  // the real 3D sticky note on the counter: camera pushes down onto it, Mom's handwriting writes on line by line (no paper overlay)
  const noteCv = document.createElement('canvas'); noteCv.width = 660; noteCv.height = 504; const noteTex = new THREE.CanvasTexture(noteCv); noteTex.colorSpace = THREE.SRGBColorSpace;
  AP.note.material = new THREE.MeshBasicMaterial({ map: noteTex, side: THREE.DoubleSide }); AP.note.userData.keepBasic = true;
  const NOTE = [['Double shift again.', T('M111')], ['$3 in the drawer.', T('M112')], ['Sorry, baby.', T('M113')], ['♥ Mom', T('M114')]];
  let noteKey = '';
  const drawNote = (t) => { const ks = NOTE.map(([, t0]) => Math.round(clamp01((t - t0) / 0.7) * 20)), key = ks.join(); if (key === noteKey) return; noteKey = key;
    const g = noteCv.getContext('2d'), W2 = noteCv.width, H2 = noteCv.height, gr = g.createLinearGradient(0, 0, 0, H2); gr.addColorStop(0, '#fbeb92'); gr.addColorStop(1, '#efd56c');
    g.fillStyle = gr; g.fillRect(0, 0, W2, H2); g.fillStyle = 'rgba(0,0,0,0.06)'; g.fillRect(0, 0, W2, 40);
    g.font = "52px 'Permanent Marker', cursive"; g.fillStyle = '#2a2f6a'; g.textBaseline = 'middle';
    NOTE.forEach(([txt], i) => { const k = ks[i] / 20; if (k <= 0) return; const y = 100 + i * 105, x = i === 3 ? 360 : 40, wTxt = g.measureText(txt).width;
      g.save(); g.beginPath(); g.rect(x - 4, y - 50, (wTxt + 10) * k, 100); g.clip(); g.fillStyle = i === 3 ? '#c2365a' : '#2a2f6a'; g.fillText(txt, x, y); g.restore(); });
    noteTex.needsUpdate = true; };
  shot(T('M110'), { camF: (c, u, t) => { const k = sm(clamp01((t - T('M110')) / 1.4)), n = AP.note.position;
      return K.cam([n.x + 0.05 - 0.6 * (1 - k), 2.25 + 1.0 + 1.6 * (1 - k), n.z + 0.32 + 2.0 * (1 - k)], [n.x, 2.25, n.z - 0.02], 40 - 6 * k, 3 * (1 - k)); }, ease: ease.lin,
    setup() { K.stage('apt'); noteKey = ''; },
    update(c, u, t) { kitchen(c, t, { fridge: 1 }); drawNote(t); } });
  // ===== 54  "The drawer is empty." top-down: the drawer slides open, nothing inside
  shot(T('M115'), { cam: K.cam([0.5, 5.2, -1.6], [0.5, 1.6, -2.9], 38, 0, [0.5, 4.9, -1.9], [0.5, 1.6, -2.9], 36, 0), ease: ease.lin,
    setup() { K.stage('apt'); },
    update(c, u, t) { kitchen(c, t, { fridge: 1, drawer: (t - T('M115')) / 0.6 }); jackie.root.visible = false; mc.root.visible = false;
      if (t > word('M115', 'empty')) K.worldTag(c, 'emp', w(AP, 0.5, 2.3, -2.7), '$0', 'empty', word('M115', 'empty'), 'red', -3); } });
  // ===== 55  "'Most Fridays, there's nothing,' she says. 'You always had some. And you never fought back. That's the whole answer.'" Jackie MS, straight, slow push
  shot(T('M116'), { cam: K.cam([-0.6, 3.3, 1.8], [0.45, 2.8, -1.7], 38, 0, [-0.35, 3.25, 1.0], [0.45, 2.8, -1.7], 34, 0), ease: ease.inOutSine,
    setup() { K.stage('apt'); },
    update(c, u, t) { kitchen(c, t, { fridge: 0, drawer: 1, jRot: 0.25, jex: { eyes: 'sadEye', brows: 'worried', mouth: 'flat', blush: 0.3 } }); mc.root.visible = false; c.lipTarget = jackie; } });
  // ===== 56  "He did it because he was hungry." wide two-shot in the small kitchen, still
  shot(T('M120'), { cam: K.cam([3.8, 3.8, 2.8], [-0.5, 2.4, -0.8], 40, 0, [3.6, 3.7, 2.5], [-0.5, 2.4, -0.8], 39, 0), ease: ease.lin,
    setup() { K.stage('apt'); },
    update(c, u, t) { kitchen(c, t, { fridge: 0, drawer: 1, jRot: 0.6, jex: { eyes: 'sadEye', brows: 'worried', mouth: 'flat' }, mex: { eyes: 'open', brows: 'worried', mouth: 'flat' } });
      if (t > word('M120', 'hungry') - 0.2) K.worldTag(c, 'hun', w(AP, -0.6, 4.6, -1.0), 'he was hungry.', '', word('M120', 'hungry') - 0.2, '', 0); } });
  // ===== 57  "'That's still not fair,' you say. 'To me.'" MC MS, straight
  shot(T('M121'), { cam: K.cam([0.2, 3.6, -1.4], [-1.7, 3.2, 0.5], 36, 0, [0.0, 3.55, -1.1], [-1.7, 3.2, 0.5], 34, 0), ease: ease.lin,
    setup() { K.stage('apt'); },
    update(c, u, t) { kitchen(c, t, { fridge: 0, drawer: 1, mex: { eyes: 'half', brows: 'worried', mouth: 'frown' } }); jackie.root.visible = false; c.lipTarget = mc; } });
  // ===== 58  "She looks at the empty drawer for a long time. 'No,' she says. 'It's not. I'm sorry.'" profile at the drawer -> she turns to you
  shot(T('M123'), { cam: K.cam([3.0, 3.1, -0.4], [0.5, 2.6, -1.9], 38, 0, [2.7, 3.05, -0.6], [0.5, 2.6, -1.9], 36, 0), ease: ease.lin,
    setup() { K.stage('apt'); },
    update(c, u, t) { const k = sm(clamp01((t - T('M124')) / 0.8)); kitchen(c, t, { fridge: 0, drawer: 1, jRot: PI - k * 2.4, jLook: 0, jex: t > T('M126') ? { eyes: 'sadEye', brows: 'worried', mouth: 'frown', blush: 0.5 } : { eyes: 'half', brows: 'worried', mouth: 'flat' } });
      mc.root.visible = false; c.lipTarget = t > T('M124') ? jackie : null; } });
  // ===== 59  "And here's the weird part. You've been angry for three years. You had a whole speech ready." MC, slow push, speech-scroll doodle
  shot(T('M127'), { cam: K.cam([0.6, 3.7, -1.2], [-1.7, 3.2, 0.5], 38, 4, [0.3, 3.6, -0.8], [-1.7, 3.2, 0.5], 35, 5), ease: ease.lin,
    setup() { K.stage('apt'); },
    update(c, u, t) { kitchen(c, t, { fridge: 0, drawer: 1, mex: t > T('M128') ? { eyes: 'angryEye', brows: 'angry', mouth: 'flat' } : { eyes: 'open', brows: 'neutral', mouth: 'flat' } }); jackie.root.visible = false;
      if (t > T('M129')) { const p = D.proj(K.head(mc, 0.6)), k = clamp01((t - T('M129')) / 0.6); D.add((g, ww, h) => { g.globalAlpha = k; g.translate(p.x + h * 0.2, p.y - h * 0.08); g.rotate(0.06); g.fillStyle = '#fffaf0'; g.strokeStyle = '#10142a'; g.lineWidth = h * 0.005;
        g.fillRect(-h * 0.1, -h * 0.03, h * 0.2, h * 0.24 * k); g.strokeRect(-h * 0.1, -h * 0.03, h * 0.2, h * 0.24 * k); for (let i = 0; i < 7 * k; i++) { g.beginPath(); g.moveTo(-h * 0.08, i * h * 0.03); g.lineTo(h * (0.04 + (i % 3) * 0.015), i * h * 0.03); g.stroke(); }
        g.font = `${h * 0.03}px "Permanent Marker"`; g.fillStyle = '#e2342a'; g.textAlign = 'center'; g.fillText('THE SPEECH', 0, -h * 0.045); }); } } });
  // ===== 60  "But it's really hard to stay mad at a five-foot-two girl in a duck sweater, staring at an empty drawer like a sad little lost puppy."
  shot(T('M130'), { cam: K.cam([4.3, 3.4, -1.0], [0.5, 2.7, -1.7], 40, 0, [4.0, 3.35, -1.1], [0.5, 2.7, -1.7], 37, 0), ease: ease.inOutSine,
    setup() { K.stage('apt'); },
    update(c, u, t) { kitchen(c, t, { fridge: 0, drawer: 1, jRot: PI - 1.05, jex: { eyes: 'sadEye', brows: 'worried', mouth: 'tiny', blush: 0.4 } }); mc.root.visible = false;
      if (t > word('M130', 'puppy') - 0.4) { const k = clamp01((t - word('M130', 'puppy') + 0.4) / 0.4), hp = K.head(jackie, 0.35), pl = D.proj(hp.clone().add(V(-0.45, 0, 0.2))), pr = D.proj(hp.clone().add(V(0.45, 0, -0.2)));
        D.add((g, ww, h) => { g.globalAlpha = k; for (const [p, s] of [[pl, -1], [pr, 1]]) { g.save(); g.translate(p.x, p.y); g.rotate(s * (0.5 + Math.sin(t * 3) * 0.08)); g.fillStyle = '#c99a62'; g.strokeStyle = '#10142a'; g.lineWidth = h * 0.006;
          g.beginPath(); g.ellipse(0, h * 0.06, h * 0.035, h * 0.075, 0, 0, 7); g.fill(); g.stroke(); g.restore(); } }); K.tag(c, 'pup', jackie, 'lost puppy', '🐶', word('M130', 'puppy'), 'yel', 0.75, 4); } } });
  // ===== 61  "You don't know why. It's confusing." MC MS, blush + swirl
  shot(T('M131'), { cam: K.cam([0.2, 3.6, -1.2], [-1.7, 3.2, 0.5], 36, -4, [0.0, 3.55, -0.9], [-1.7, 3.2, 0.5], 34, -6), ease: ease.lin,
    setup() { K.stage('apt'); },
    update(c, u, t) { kitchen(c, t, { fridge: 0, drawer: 1, mex: { eyes: 'shrink', brows: 'worried', mouth: 'wavy', blush: 0.7 } }); jackie.root.visible = false;
      const p = D.proj(K.head(mc, 0.6)); D.add((g, ww, h) => { g.strokeStyle = '#10142a'; g.lineWidth = h * 0.005; g.beginPath(); for (let i = 0; i < 60; i++) { const a = i * 0.32 + t * 4, r = i * h * 0.0012; i ? g.lineTo(p.x + 70 + Math.cos(a) * r, p.y - 60 + Math.sin(a) * r) : g.moveTo(p.x + 70, p.y - 60); } g.stroke(); });
      K.tag(c, 'conf', mc, 'confusing.', '', T('M132'), '', 0.4, -4); } });
  // ===== 62  "So you skip the speech. That night, you make two sandwiches instead of one." MC's kitchen at night, x2
  shot(T('M133'), { cam: K.cam([0.6, 4.5, -1.8], [-3.0, 2.4, -4.9], 42, 0, [0.3, 4.4, -2.1], [-3.0, 2.4, -4.9], 40, 0), ease: ease.lin,
    setup() { K.stage('kitchen'); KI.stack.visible = false; },
    update(c, u, t) { c.look.exposure = 0.8; c.fx.uTint.value.setRGB(0.92, 0.96, 1.08);
      K.put(mc, w(KI, -2.6, 0, -3.3), PI, { shoulder_R: [-40, 0, -10], elbow_R: [-60, 0, 0], shoulder_L: [-40, 0, 10], elbow_L: [-60, 0, 0], head: [16, 0, 0] }, { t }); setExpr(c, mc, { eyes: 'half', brows: 'neutral', mouth: 'smile' });
      const n = t > word('M134', 'two') ? 2 : 1; sw.forEach((s, i) => { s.visible = i < n; s.position.copy(w(KI, -3.3 + i * 0.9, 2.24, -5.2)); });
      if (t > word('M134', 'two')) K.worldTag(c, 'x2', w(KI, -2.85, 3.0, -5.2), '🥪 × 2', 'instead of one', word('M134', 'two'), 'yel', 4); } });
}
