// EMOTE (2026-11-30): the body acts the face, like the reference. Whatever expression a character wears drives:
//   1) a torso layer (spine / chest / neck / head, additive in motion.js): laugh = rocking back + shoulder bounce, nervous =
//      hunched + jittery, sad = slump, shy = head dipped + turned away, smug = chin up + chest out, love = dreamy sway, shock = recoil
//   2) the HANDS, when they are only resting (hanging / on a knee / on a table edge, never a held prop): laugh = a hand to the
//      mouth (girls) or the belly (boys), nervous = scratching the back of the head, shy = hands clasped at the chest,
//      shock = hands up by the chest, angry = fists at the sides.
// Strength ramps in over ~0.25 s after an expression change with an onset accent (the "take"), so changes read as reactions.
import * as THREE from 'three';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const RULES = [
  [/laugh|giggle|cackle/i, 'laugh'],
  [/shock|stun|surpris|gasp|wide|panic/i, 'shock'],
  [/love|daze|heart|swoon/i, 'love'],
  [/yan(stare|creepy|sweet)|hollow/i, 'yan'],
  [/shy|bashful|blush|embarr|fluster/i, 'shy'],
  [/nervous|awkward|worried|scared|anxious|sweat/i, 'nervous'],
  [/sad|cry|tear|tired|deflat|gloom|sleepy/i, 'sad'],
  [/angry|annoyed|mad|furious|irritat|grit/i, 'angry'],
  [/smug|sly|sultry|teas|cocky|proud|smirk/i, 'smug'],
  [/happy|smile|sweet|content|hopeful|joy|excite|grin/i, 'happy'],
];
export function emoCat(name) { if (!name) return null; for (const [re, c] of RULES) if (re.test(name)) return c; return null; }

// additive torso pose for a category; t = time, k = seconds since the expression started, ph = per-character phase
export function emoteTorso(cat, t, k, ph = 0) {
  if (!cat) return null;
  const S = Math.sin, ramp = Math.min(1, k / 0.25), take = k < 0.6 ? 1 + 0.6 * Math.sin(Math.PI * k / 0.6) : 1, e = ramp * take;
  switch (cat) {
    case 'laugh': { const b = Math.abs(S(t * 13 + ph)), w = S(t * 1.7 + ph);   // shoulders bounce on every "ha", body rocks back + sways
      return { spine: [-5 * e - 3 * b, 3 * w, 3 * w], chest: [-4 * e + 5 * b, 0, 0], neck: [-3 * e, 0, 0], head: [-7 * e + 4 * b, 4 * w, 7 * e * (0.6 + 0.4 * w)] }; }
    case 'happy': { const w = S(t * 2.2 + ph);
      return { spine: [-2 * e, 0, 2 * w * e], chest: [-3 * e + Math.abs(S(t * 4.4 + ph)) * 1.2, 0, 0], head: [-2 * e, 0, 6 * e + 2 * w] }; }
    case 'nervous': { const j = S(t * 11 + ph) * 0.6 + S(t * 17.3 + ph * 2) * 0.4;
      return { spine: [4 * e, 2.5 * S(t * 1.3 + ph), 0], chest: [5 * e, 0, 0], neck: [3 * e, 0, 0], head: [3 * e, 2.2 * j, 1.5 * j] }; }
    case 'sad':
      return { spine: [5 * e, 0, 0], chest: [5 * e, 0, 0], neck: [2 * e, 0, 0], head: [4 * e, 0, 2 * S(t * 0.6 + ph)] };   // (lighter: a deep head-drop hides the face under the bangs)
    case 'angry': { const j = S(t * 9 + ph);
      return { spine: [6 * e, 0, 0], chest: [3 * e - 1.2 * j, 0, 0], neck: [3 * e, 0, 0], head: [4 * e, 1.2 * j, 0] }; }
    case 'shy': { const w = S(t * 1.1 + ph);
      return { spine: [3 * e, 7 * e, 0], chest: [4 * e, 0, 0], neck: [4 * e, 0, 0], head: [10 * e, 10 * e + 2 * w, 9 * e] }; }
    case 'love': { const w = S(t * 1.4 + ph);
      return { spine: [-1.5 * e, 0, 4 * w * e], chest: [-2 * e, 0, 0], head: [-3 * e, 0, (9 + 4 * w) * e] }; }
    case 'shock': { const r = k < 0.45 ? Math.sin(Math.PI * k / 0.45) : 0, h = Math.min(1, k / 0.15);
      return { spine: [-10 * r - 3 * h, 0, 0], chest: [-6 * r - 2 * h, 0, 0], neck: [-4 * r, 0, 0], head: [-9 * r - 3 * h, 0, 0] }; }
    case 'smug':
      return { spine: [-3 * e, 0, 0], chest: [-5 * e, 0, 0], head: [-6 * e, -4 * e, -5 * e] };
    case 'yan': { const w = S(t * 0.5 + ph);
      return { head: [2 * e, 0, (13 + 2 * w) * e], neck: [0, 0, 3 * e] }; }   // the creepy held head tilt, otherwise very still
  }
  return null;
}

// resting-hand override (called from acting.reachable for every IK hand target)
const isGirl = (ch) => !!(ch.p?.hair && /girl|gold|curl|bob|pony|long/i.test(String(ch.p.hair))) || /mia|girl|mom/i.test(ch.id || ch.name || '');
function resting(ch, sd, tg) {
  // only a hand that is really free: hanging at the side (the rig's hang spot) or lying on the lap / knee. A hand on a tray,
  // a phone, a plate or a table edge in front of the body is never taken over.
  ch.root.updateMatrixWorld(true); const s = sd === 'L' ? 1 : -1;
  const hang = ch.J['hip_' + sd].localToWorld(V(s * ch.p.shoulderX * 1.35, -ch.p.thigh * 0.3, 0.1));
  const knee = ch.J['knee_' + sd]?.localToWorld(V(0, ch.p.legR * 1.6 + 0.08, 0.05));
  return tg.distanceTo(hang) < 0.38 || (knee && tg.distanceTo(knee) < 0.32);
}
const headPt = (ch, x, y, z) => { const R = ch.p.headR; return ch.J.head.localToWorld(V(x * R, y * R, z * R)); };
const chestPt = (ch, x, y, z) => ch.J.chest.localToWorld(V(x, y, z));
export function emoteTarget(ch, sd, tg) {
  if (!tg || !ch?.J?.head || ch.noEmote || globalThis.__noemote) return tg;
  const cat = emoCat(ch.expression); if (!cat) return tg;
  const k = (ch.motion?.t ?? 0) - (ch._exprAt ?? -9); if (k < 0.12) return tg;   // the hand moves a beat after the face
  if (!resting(ch, sd, tg)) return tg;
  const s = sd === 'L' ? 1 : -1, R = sd === 'R';
  switch (cat) {
    case 'laugh': if (isGirl(ch)) return R ? headPt(ch, -0.12, -0.55, 1.25) : tg;        // giggle behind the hand
      return R ? chestPt(ch, -0.05, -0.32, 0.32) : tg;                                     // boys: clutching the belly
    case 'nervous': return R ? headPt(ch, -0.95, 0.25, -0.35) : tg;                       // scratching the back of the head
    case 'shy': return chestPt(ch, s * 0.06, -0.14, 0.27);                                // hands clasped together against the chest
    case 'love': return isGirl(ch) ? chestPt(ch, s * 0.05, -0.02, ch.p.torsoR ? ch.p.torsoR * 1.05 : 0.22) : tg;   // hands ON the heart (touching, never floating)
  }
  return tg;
}
