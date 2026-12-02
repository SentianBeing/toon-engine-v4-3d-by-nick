// BEATS (2026-11-30): word-timed acting, like the reference - the speaker's gesture lands on the exact cue word, the listener
// reacts a beat after the line. Head / neck / torso only (motion.gesture additive layer), so hands resting on things stay put.
//   const BEATS = buildBeats(TM, SPEAK);           // once per episode (timing.json words + who speaks which line)
//   applyBeats(t, BEATS, cast);                     // every frame, before rendering
import * as THREE from 'three';
import { motion } from '../motion.js';
import { LINE_FACES } from './linefaces.js';

const norm = (w) => w.toLowerCase().replace(/[^a-z']/g, '');
const KW = [
  [/^(yes|yeah|yep|yup|okay|ok|sure|right|exactly|totally|fine|definitely|true)$/, 'nod'],
  [/^(no|nope|not|never|nobody|nothing|don't|can't|won't|isn't|wasn't|didn't|doesn't|stop)$/, 'shake'],
  [/^(listen|wait|look|psst|shh|honestly|actually|seriously|bro|dude|literally|swear)$/, 'lean'],
  [/^(what|why|how|who|huh|really|where)$/, 'tilt'],
];
// gesture shapes: [joint, [x, y, z] degrees] at full strength; envelope is applied per event
const G = {
  nod: (k) => ({ head: [12 * Math.sin(Math.PI * k) * (k < 0.5 ? 1 : 0.6), 0, 0], neck: [4 * Math.sin(Math.PI * k), 0, 0] }),
  shake: (k) => { const e = Math.sin(Math.PI * k); return { head: [0, 9 * Math.sin(k * Math.PI * 4) * e, 0], neck: [0, 3 * Math.sin(k * Math.PI * 4) * e, 0] }; },
  lean: (k) => { const e = Math.sin(Math.PI * Math.min(1, k * 1.4)); return { spine: [5 * e, 0, 0], chest: [4 * e, 0, 0], head: [-3 * e, 0, 0] }; },
  tilt: (k) => { const e = Math.sin(Math.PI * k); return { head: [-3 * e, 4 * e, 11 * e], neck: [0, 0, 3 * e] }; },
  recoil: (k) => { const e = Math.sin(Math.PI * k) * (k < 0.25 ? 1.2 : 1); return { spine: [-6 * e, 0, 0], chest: [-4 * e, 0, 0], head: [-6 * e, 0, 0] }; },
  beat: (k) => { const e = Math.sin(Math.PI * k); return { head: [7 * e, 0, 0] }; },   // emphasis bob on a stressed word
};
// MOOD WORDS -> reaction face (first hit per line wins; reference: the face changes with nearly every line)
const VERB = [
  [/^(laugh\w*|giggl\w*|chuckl\w*|cackl\w*|joke\w*|funny|hilarious|haha\w*|lol)$/, 'laugh'],
  [/^(smil\w*|grin\w*|beam\w*|excited|thrilled|happy|happiest|perfect|amazing|awesome|yay|best|great|cute|adorable|nice|proud)$/, 'happy'],
  [/^(blush\w*|flustered|embarrass\w*|shy|crush|pretty|beautiful|gorgeous)$/, 'shy'],
  [/^(panic\w*|nervous\w*|sweat\w*|freez\w*|froze|frozen|gulp\w*|awkward\w*|weird|strange|creepy|uh|um|uhh|umm|scared|afraid|terrified)$/, 'nervous'],
  [/^(confus\w*|puzzl\w*|wonder\w*|huh|why|how|wait)$/, 'ask'],
  [/^(ugh|annoy\w*|seriously|idiot|whatever|rude|mad|angry|jealous|glare\w*)$/, 'annoyed'],
  [/^(sad|alone|lonely|sorry|miss|missed|hurt|cry\w*|tears|sigh\w*|deflat\w*)$/, 'sad'],
  [/^(wow|whoa|omg|suddenly|shock\w*|gasp\w*|stunned)$/, 'shock'],
];
const DUR = { nod: 0.55, shake: 0.75, lean: 1.1, tilt: 0.9, recoil: 0.6, beat: 0.35 };

export function buildBeats(TM, SPEAK) {
  const ev = [];
  TM.lines.forEach((l, li) => {
    // FACES FROM THE WORDS (narration included): "she laughs" -> Mia laughs, "you panic" -> Nick panics, for the rest of the line
    { const ws = l.words || []; let subj = null, done = false;
      for (const w of ws) { const n = norm(w.w);
        if (/^(you|your|you're|yourself)$/.test(n)) subj = 'nick'; else if (/^(she|her|she's|mia|mia's)$/.test(n)) subj = 'mia'; else if (/^(theo|theo's)$/.test(n)) subj = 'theo'; else if (/^(he|him|his|they|them)$/.test(n)) subj = null;
        let f = null; for (const [re, name] of VERB) if (re.test(n)) { f = name; break; }
        if (f && f === 'ask' && !/\?/.test(l.text || '')) f = null;   // "why/how/wait" only count in a question
        if (f && !done) { done = true; const spk = SPEAK?.[l.id];
          ev.push({ faceWho: spk && !subj ? spk : subj || '@cam', face: f, t0: w.s - 0.1, fd: Math.max(1.0, l.end + 0.7 - (w.s - 0.1)) }); } } }
    { const D = LINE_FACES[l.id]; if (D) for (const [c, m] of Object.entries(D)) ev.push({ faceWho: c, face: m, t0: l.start - 0.05, fd: l.end - l.start + 0.35, force: true }); }   // directed (fx/linefaces.js)
    const who = SPEAK?.[l.id]; if (!who) return;   // narration: no on-screen speaker
    { const txt0 = l.text || ''; if (/\b(ha+|haha\w*|lol|kidding)\b/i.test(txt0)) ev.push({ faceWho: who, self: true, face: 'laugh', t0: l.start, fd: l.end - l.start + 0.4 });
      else if (/\?\s*["”]?\s*$/.test(txt0) && l.end - l.start < 3) ev.push({ faceWho: who, self: true, face: 'ask', t0: l.start + 0.15, fd: l.end - l.start + 0.3 }); }
    let last = -9;
    for (const w of l.words || []) {
      const n = norm(w.w), raw = w.w.replace(/["“”]/g, '');
      let g = null; for (const [re, name] of KW) if (re.test(n)) { g = name; break; }
      if (!g && /!$/.test(raw)) g = 'recoil';
      else if (!g && /\?$/.test(raw)) g = 'tilt';
      else if (!g && raw.length > 2 && raw === raw.toUpperCase() && /[A-Z]/.test(raw)) g = 'beat';
      if (g && w.s - last > 0.7) { ev.push({ who, g, t0: w.s - 0.08, d: DUR[g] }); last = w.s; }
    }
    // the listener's reaction, a beat after the line ends: question -> tilt; a no/never line -> small recoil; else a nod (every other line)
    const txt = l.text || '', q = /\?/.test(txt), neg = /\b(no|never|nobody|not)\b/i.test(txt);
    const joke = /\b(ha+|haha\w*|lol|joke\w*|funny|laugh\w*|kidding)\b/i.test(txt);
    ev.push({ listener: who, g: q ? 'tilt' : neg ? 'recoil' : li % 2 ? 'nod' : 'beat', t0: l.end + 0.25, d: q ? 0.9 : 0.55, soft: 0.7,
      face: joke ? 'laugh' : q ? 'ask' : neg ? 'worry' : null, fd: 1.15 });   // + a reaction FACE on the listener (reference: faces change every line)
  });
  return ev;
}

const LISTEN_PREF = { nick: ['mia', 'theo', 'friend', 'old'], mia: ['nick'], theo: ['nick'], old: ['nick'], friend: ['nick'], phone: ['nick'], text: ['nick'] };
function listenerOf(who, cast) {
  for (const k of (LISTEN_PREF[who] || ['nick', 'mia'])) if (k !== who && cast[k]?.root?.visible) return k;
  return null;
}

// reaction faces per family (Nick-style rigs use m_*, girls g_*); moods that must not be broken are left alone
const REACT = { deadpan: { m: 'm_deadpan', g: 'g_deadpan' }, determined: { m: 'm_determined', g: 'g_determined' }, love: { m: 'm_lidLove', g: 'g_lovestruck' }, proud: { m: 'm_proud', g: 'g_proud' }, smug: { m: 'm_smug', g: 'g_smug' }, annoyed: { m: 'm_annoyed', g: 'g_annoyed' }, sad: { m: 'm_sad', g: 'g_sad' }, shock: { m: 'm_lidPanicBlush', g: 'g_flustered' }, laugh: { m: 'm_laugh', g: 'g_xd' }, ask: { m: 'm_puzzled', g: 'g_curious' }, worry: { m: 'm_worried', g: 'g_worried' }, happy: { m: 'm_lidHappy', g: 'g_happy' }, shy: { m: 'm_lidShy', g: 'g_shy' }, nervous: { m: 'm_lidNervous', g: 'g_nervous' } };
const KEEP = /yan|love|daze|sad|cry|tear|panic|scared|shock|scream|sleep|evil|kiss|hurt|pain|horror/i;
// the cast member the camera is on (largest on-screen head) - narration with no named subject reacts on whoever we're watching
const _v = new THREE.Vector3();
function camSubject(cast) {
  const cam = globalThis.studio?.camera; if (!cam) return null; cam.updateMatrixWorld(true); let best = null, bs = 0;
  for (const [k, c] of Object.entries(cast)) { if (!c?.J?.head || c.isExtra || !c.root.visible) continue; let vis = true; for (let p = c.root; p; p = p.parent) if (p.visible === false) vis = false; if (!vis) continue;
    c.J.head.getWorldPosition(_v); const d = _v.distanceTo(cam.position), n = _v.clone().project(cam); if (n.z > 1 || Math.abs(n.x) > 1 || Math.abs(n.y) > 1) continue;
    const sz = c.p.headR / Math.max(0.3, d); if (sz > bs) { bs = sz; best = k; } }
  return best;
}
export function applyBeats(t, events, cast) {
  if (globalThis.__classic) return;   /* __classic (2026-12-01, user: kill the rules added after the 'feel everything your crush felt' video; keep the framing) */
  if (!events || !cast) return;
  const acc = {}, faces = {};
  let camKey; for (const e of events) { if (!e.face || t < e.t0 || t > e.t0 + e.fd) continue; const key = e.faceWho === '@cam' ? (camKey ??= camSubject(cast)) : e.faceWho || listenerOf(e.listener, cast), ch = key && cast[key]; if (!ch || !ch.root?.visible) continue;
    const base = ch._baseExpr || ch.expression || '', fam = base.startsWith('m_') ? 'm' : base.startsWith('g_') ? 'g' : null;
    if (fam && (e.force ? !/yan|evil|sleep|kiss|scream/i.test(base) : !KEEP.test(base)) && (e.faceWho || ch.lipSync == null) && REACT[e.face]) faces[key] = REACT[e.face][fam]; }
  for (const key in cast) { const ch = cast[key]; if (ch?.setFaceOverride && !ch.isExtra) ch.setFaceOverride(globalThis.__noreact ? null : faces[key] || null); }
  for (const e of events) {
    if (!e.g || t < e.t0 || t > e.t0 + e.d) continue;
    const key = e.listener ? listenerOf(e.listener, cast) : e.who; const ch = key && cast[key]; if (!ch || !ch.root?.visible) continue;
    const k = (t - e.t0) / e.d, pose = G[e.g](k), s = e.soft || 1, a = (acc[key] ||= {});
    for (const j in pose) { const v = (a[j] ||= [0, 0, 0]); v[0] += pose[j][0] * s; v[1] += pose[j][1] * s; v[2] += pose[j][2] * s; }
  }
  for (const key in cast) { const ch = cast[key]; if (!ch?.J) continue; motion(ch).beat = acc[key] || null; }
}
