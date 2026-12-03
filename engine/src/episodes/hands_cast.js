// "What If You Felt Everything Your Crush Felt?" (2 AM Hands) - SERIES CAST, copied exactly from the Part 1 modules
// (hands_hook.js ... hands_p10.js, Nov 2026) so Part 2 looks like the same people.
//   import { addHands, HANDS } from './hands_cast.js';
//   const nick = addHands(studio, 'nickNight', { id: 'nick' });      // any studio.add option can be added / overridden
//   const ava  = addHands(studio, 'avaHoodie', { id: 'ava', x: 1.5 });
// The MC is NICK on screen and in the voice (the Part 1 script said "Nate"; old code ids nate*/nateN/nateD are the same person).
// Bible: episodes/Felt Everything Your Crush Felt (Hands)/scripts & plans/HANDS_SERIES_BIBLE.md

export const NICK_BLUE = { hoodie: '#4a6fa8', hoodieDark: '#3a5888', hoodieLine: '#22355a', string: '#e9e9ee', aglet: '#e9e9ee' };
export const AVA_HAIR = '#2e2346';   /* black / deep indigo - her signature */

export const HANDS = {
  /* NICK (MC) - brown anime hair, no beanie */
  nickNight: ['mc2NoHat', {}],                                          /* orange hoodie (default) - dorm, night, 2 AM scenes */
  nickDay: ['mc2NoHat', { colors: NICK_BLUE }],                         /* blue hoodie - daytime campus, lab, lecture */

  /* AVA (crush) - black hair, girl base */
  avaPink: ['girl', { colors: { hair: AVA_HAIR, top: '#f0b8cc', skirt: '#d88aa8', pants: '#d88aa8' } }],            /* her room / bed (hook, p3, p5) */
  avaLab: ['girl', { colors: { hair: AVA_HAIR, top: '#f0b8cc', skirt: '#5a5f88', pants: '#5a5f88' } }],             /* lab / day (p1, p2, p4) */
  avaHoodie: ['girl', { outfit: 'hoodie', colors: { hair: AVA_HAIR, top: '#f28a2e', pants: '#2b3350', skirt: '#2b3350', accent: '#ffffff' } }],   /* wearing NICK's orange hoodie (campus, dorm steps p6-p8) */
  avaTee: ['girl', { outfit: 'tee', colors: { hair: AVA_HAIR, top: '#f3a9c4', pants: '#2b3350', skirt: '#2b3350', accent: '#ffffff', shoe: '#ffffff' } }],   /* war montage (p9) */
  avaBath: ['girl', { outfit: 'hoodie', colors: { hair: AVA_HAIR, top: '#f0b8cc', pants: '#d88aa8', skirt: '#d88aa8', accent: '#ffffff' } }],      /* pink hoodie, bath night (p10) */

  /* TYLER (Nick's roommate) - "Bro." */
  tyler: ['tanner', { colors: { hair: '#2a2024', top: '#5a6a86', topDark: '#465570', print: '', pants: '#3a3f4e', shoe: '#1d1d24' },
    face: { anim: true, eyeR: 0.085, browLen: 0.15, browY: 0.1, eyeType: 'dot' } }],

  /* CHLOE (Ava's roommate, massage-therapy student = the 2 AM hands) */
  chloe: ['girl', { hair: 'ponytail', colors: { hair: '#3a2a26', top: '#2a2636', skirt: '#1e1c28', pants: '#1e1c28' } }],   /* dark top (hook, p3: silhouette at 2 AM) */
  chloeTeal: ['girl', { hair: 'ponytail', colors: { hair: '#3a2a26', top: '#2fb3a3', skirt: '#2a3a4a', pants: '#2a3a4a' } }], /* revealed, scrubs teal (p7) */

  /* BRAD (gym guy, "has hands") - the Part 1 build, kept for continuity */
  brad: ['jake', { outfit: 'tee', hair: 'quiff', buildOverride: { T: 1.18, r: 0.58, th: 0.9, sh: 1.0, ua: 0.62, fa: 0.56, armR: 0.21, legR: 0.17, headR: 0.5 },
    colors: { top: '#e2342a', pants: '#2b2b33', hair: '#c9a040', shoe: '#ffffff' } }],

  /* minor */
  prof: ['gupta', {}],                                                   /* the professor (p2 presentation, "You got a C.") */
  threader: ['girl', { hair: 'bob', colors: { hair: '#2a1a1a', top: '#ffffff', skirt: '#d64f86', pants: '#d64f86', ribbon: '#d64f86' } }],   /* brow-bar threader (p2) */
  crossGuy: ['jake', { outfit: 'tee', hair: 'curly', colors: { top: '#3f7fd6', pants: '#2b2b33', hair: '#1d1a22', shoe: '#f2f2f4' } }],      /* classmate (p2) */
};

/* Add a series character. key = one of HANDS; opts = any studio.add options (id, x, rotY, colors...). colors merge over the preset. */
export function addHands(studio, key, opts = {}) {
  const e = HANDS[key];
  if (!e) throw new Error(`addHands: unknown '${key}'. Known: ${Object.keys(HANDS).join(', ')}`);
  const [factory, spec] = e, o = { id: key, ...spec, ...opts };
  if (spec.colors || opts.colors) o.colors = { ...(spec.colors || {}), ...(opts.colors || {}) };   /* never pass colors:{} - it would wipe a CAST preset's own colours (e.g. gupta) */
  else delete o.colors;
  return studio.add(factory, o);
}
