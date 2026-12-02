// Layered 2D face system drawn onto a planar-projected shell over the head sphere.
// Coordinates are in "head units": X,Y in [-1,1] where 1 = head radius, viewed from front.
import * as THREE from 'three';
import { inkPath, curve, resetSeed, seg } from './toon.js';

const SIZE = 1024;
const LINE = '#34323b';
const MOUTH_FILL = '#8b1e2b';
const TONGUE = '#ef7488';

// Face styles per character
export const FACE_STYLES = {
  nerd: {
    // reference look: small plum "bean" eyes under a lid line; the white ring is only for shock/shy ('wide')
    eyeX: 0.25, eyeY: -0.16, eyeR: 0.1, eyeType: 'bean', iris: '#4b1f3f', irisTop: '#7b3a5e',
    browY: 0.08, browLen: 0.11, mouthY: -0.45, mouthW: 0.12,
    blushX: 0.48, blushY: -0.36, blushDefault: 0, lashes: false,
  },
  cheerleader: {
    eyeX: 0.3, eyeY: -0.17, eyeR: 0.088, eyeType: 'anime',
    browY: 0.06, browLen: 0.10, mouthY: -0.47, mouthW: 0.13,
    blushX: 0.5, blushY: -0.36, blushDefault: 0.75, lashes: true,
  },
  bestie: {
    eyeX: 0.29, eyeY: -0.16, eyeR: 0.096, eyeType: 'anime', irisDark: '#173a4a', irisLight: '#2f9a8f',
    browY: 0.07, browLen: 0.11, mouthY: -0.46, mouthW: 0.12,
    blushX: 0.5, blushY: -0.35, blushDefault: 0.55, lashes: true,
  },
};

// Named expression presets (eyes / brows / mouth / blush / extras)
export const EXPRESSIONS = {
  neutral:   { eyes: 'open',   brows: 'neutral', mouth: 'smile' },
  happy:     { eyes: 'happy',  brows: 'raised',  mouth: 'laugh' },
  smile:     { eyes: 'open',   brows: 'raised',  mouth: 'smile' },
  nervous:   { eyes: 'open',   brows: 'worried', mouth: 'wavy' },
  shocked:   { eyes: 'wide',   brows: 'raised',  mouth: 'o' },
  scream:    { eyes: 'wide',   brows: 'worried', mouth: 'O' },
  sad:       { eyes: 'open',   brows: 'worried', mouth: 'frown' },
  angry:     { eyes: 'angryEye', brows: 'angry', mouth: 'frown' },
  smug:      { eyes: 'half',   brows: 'raised',  mouth: 'smirk' },
  blush:     { eyes: 'happy',  brows: 'worried', mouth: 'wavy', blush: 1 },
  kiss:      { eyes: 'closed', brows: 'raised',  mouth: 'pucker', blush: 1 },
  blink:     { eyes: 'closed', brows: 'neutral', mouth: 'smile' },
  sweat:     { eyes: 'open',   brows: 'worried', mouth: 'wavy', sweat: true },
  // --- extended set (made from the "Nerd dated the head cheerleader" reference)
  smirk:     { eyes: 'half',   brows: 'skeptical', mouth: 'smugSmile' },
  smugTalk:  { eyes: 'half',   brows: 'raised',  mouth: 'smugOpen' },
  cocky:     { eyes: 'smug',   brows: 'cocky',   mouth: 'smugGrin' },
  bored:     { eyes: 'flat',   brows: 'flat',    mouth: 'flat' },
  deadpan:   { eyes: 'lidded', brows: 'flat',    mouth: 'flat' },
  sleepy:    { eyes: 'lidded', brows: 'neutral', mouth: 'o' },
  unimpressed:{ eyes: 'half',  brows: 'flat',    mouth: 'frown' },
  sideEye:   { eyes: 'half',   brows: 'skeptical', mouth: 'flat', look: { x: 1, y: 0 } },
  content:   { eyes: 'flat',   brows: 'raised',  mouth: 'smile' },
  laughXD:   { eyes: 'squint', brows: 'raised',  mouth: 'D', blush: 0.8 },
  grin:      { eyes: 'happy',  brows: 'raised',  mouth: 'grin' },
  excited:   { eyes: 'sparkle', brows: 'high',   mouth: 'D' },
  wink:      { eyes: 'wink',   brows: 'cockyL',   mouth: 'smugSmile' },
  shy:       { eyes: 'wide',   brows: 'worried', mouth: 'tiny', blush: 1, look: { x: 0.8, y: -0.4 } },
  flustered: { eyes: 'squint', brows: 'worried', mouth: 'wavy', blush: 1, sweat: true },
  lovestruck:{ eyes: 'heart',  brows: 'raised',  mouth: 'D', blush: 1 },
  dumbfounded:{ eyes: 'shrink', brows: 'high',   mouth: 'o' },
  annoyed:   { eyes: 'angryEye', brows: 'angry', mouth: 'grit' },
  determined:{ eyes: 'angryEye', brows: 'angry', mouth: 'smugSmile' },
  sadSoft:   { eyes: 'sadEye', brows: 'worried', mouth: 'frown' },
  cry:       { eyes: 'squint', brows: 'worried', mouth: 'O', tears: true },
  cute:      { eyes: 'happy',  brows: 'raised',  mouth: 'cat', blush: 0.8 },
};
// ---- reference expression set (matched to previews/25a-c from the user's reference video). Shot numbers in comments.
const RB = { blushOval: 0.9 };
export const REF_EXPRESSIONS = {
  r_neutral:     { eyes: 'rdot', brows: 'neutral', mouth: 'rflat' },                                   // #203
  r_smile:       { eyes: 'rdot', brows: 'raised', mouth: 'rsmile' },
  r_happyTalk:   { eyes: 'rdot', brows: 'raised', mouth: 'rtalk' },                                    // #164
  r_concerned:   { eyes: 'rdot', brows: 'worried', mouth: 'rfrown' },                                  // #90
  r_sad:         { eyes: 'rdot', brows: 'worried', mouth: 'frown' },                                   // #32
  r_worried:     { eyes: 'rdot', brows: 'worried', mouth: 'rwobble' },                                 // #100 #203
  r_curious:     { eyes: 'rdot', brows: 'raised', mouth: 'rO', look: { x: 0.7, y: 0 } },               // #20
  r_puzzled:     { eyes: 'rdot', brows: 'skeptical', mouth: 'rwobble' },                               // #23
  r_skeptical:   { eyes: 'rdot', brows: 'skeptical', mouth: 'rfrown' },                                // #125
  r_serious:     { eyes: 'rdot', brows: 'angry', mouth: 'rflat' },                                     // #127
  r_sideEye:     { eyes: 'rlid', brows: 'flat', mouth: 'rflat', look: { x: 1, y: 0 } },                // #6 #68
  r_smug:        { eyes: 'rlid', brows: 'skeptical', mouth: 'smirk' },                                 // #56
  r_sly:         { eyes: 'rlidLow', brows: 'cocky', mouth: 'smugSmile' },                              // #65
  r_unimpressed: { eyes: 'rlid', brows: 'flat', mouth: 'rfrown' },                                     // #185
  r_pleased:     { eyes: 'rlid', brows: 'raised', mouth: 'rsmile' },                                   // #220 #241
  r_grumpy:      { eyes: 'rlidAngry', brows: 'angry', mouth: 'rO', look: { x: 0.6, y: 0 } },           // #48
  r_annoyedBlush:{ eyes: 'rlid', brows: 'flat', mouth: 'rflat', ...RB },                               // #142
  r_noWay:       { eyes: 'rlidLow', brows: 'raised', mouth: 'rO' },                                    // #122
  r_pondering:   { eyes: 'rlid', brows: 'neutral', mouth: 'rwobble', look: { x: -0.6, y: 0.3 } },      // #252
  r_shock:       { eyes: 'rring', brows: 'high', mouth: 'rObig', ...RB },                              // #276
  r_ringO:       { eyes: 'rring', brows: 'raised', mouth: 'rO' },                                      // #149 #224 #158
  r_stunned:     { eyes: 'rringS', brows: 'high', mouth: 'rflat', ...RB },                             // #281
  r_deadpan:     { eyes: 'rringS', brows: 'flat', mouth: 'rflat' },                                    // #250
  r_dazed:       { eyes: 'rringS', brows: 'neutral', mouth: 'rflat', look: { x: -0.4, y: 0.3 } },      // #118
  r_horror:      { eyes: 'rringBig', brows: 'worried', mouth: 'rgrit' },                               // #84 #277
  r_startled:    { eyes: 'rring', brows: 'worried', mouth: 'rO', sweat: true },                        // #88 #193
  r_sleepy:      { eyes: 'closed', brows: 'neutral', mouth: 'rflat' },                                 // #2
  r_serene:      { eyes: 'closed', brows: 'raised', mouth: 'rsmile' },                                 // #15 #17
  r_tired:       { eyes: 'closed', brows: 'worried', mouth: 'frown' },                                 // #90 #127
  r_shutTalk:    { eyes: 'closed', brows: 'neutral', mouth: 'rO' },                                    // #88
  r_sleepSmile:  { eyes: 'closed', brows: 'raised', mouth: 'rsmile', ...RB },                          // #288
  r_happy:       { eyes: 'happy', brows: 'raised', mouth: 'rsmile' },                                  // #52
  r_cheerful:    { eyes: 'happy', brows: 'raised', mouth: 'rtalk' },                                   // #229
  r_laugh:       { eyes: 'happy', brows: 'raised', mouth: 'D' },                                       // #61 #213
  r_xd:          { eyes: 'squint', brows: 'raised', mouth: 'D', ...RB },                               // #197
  r_wince:       { eyes: 'squint', brows: 'worried', mouth: 'frown', sweat: true },                    // #104
  r_pain:        { eyes: 'rlidAngry', brows: 'angry', mouth: 'frown', sweat: true },                   // #103
  r_winceWink:   { eyes: 'rwink', brows: 'worried', mouth: 'rfrown' },                                 // #43
  r_wink:        { eyes: 'rwink', brows: 'raised', mouth: 'rtalk', ...RB },                            // #59
  r_teaseWink:   { eyes: 'rshutWink', brows: 'cocky', mouth: 'smugOpen', ...RB },                      // #232
  r_smugTease:   { eyes: 'rlid', brows: 'raised', mouth: 'D', ...RB },                                 // #236
  r_mischief:    { eyes: 'rdot', brows: 'raised', mouth: 'rmischief', ...RB },                         // #8 (boy)
  r_bashful:     { eyes: 'rdot', brows: 'worried', mouth: 'rwobble', blushOval: 1 },                   // #235 #286
  r_flustered:   { eyes: 'rscribble', brows: 'worried', mouth: 'rwobble', blushOval: 1, sweat: true }, // #159
};
Object.assign(REF_EXPRESSIONS, {
  r_content: { eyes: 'rsquint', brows: 'raised', mouth: 'smirk' },                     // user still 1: squint eyes + side smile
  r_giggle:  { eyes: 'rsquint', brows: 'raised', mouth: 'D', blushOval: 0.9 },          // user still 2: squint + open laugh + blush
  r_sweet:   { eyes: 'rsquint', brows: 'raised', mouth: 'rsmile', blushOval: 0.85 },    // user still 3: squint + small smile + blush
});
Object.assign(EXPRESSIONS, REF_EXPRESSIONS);

// ---- GIRL expression set (2026-11-26), reference-style, for the animated face. Use with the 'girl' factory (works on any anim face).
export const GIRL_EXPRESSIONS = {
  g_neutral:      { eyes: 'rdot', brows: 'neutral', mouth: 'rflat' },
  g_smile:        { eyes: 'rdot', brows: 'raised', mouth: 'rsmile' },
  g_talk:         { eyes: 'rdot', brows: 'raised', mouth: 'rtalk' },
  g_sweet:        { eyes: 'rsquint', brows: 'raised', mouth: 'rsmile', blushOval: 0.85 },
  g_content:      { eyes: 'rsquint', brows: 'raised', mouth: 'smirk' },
  g_giggle:       { eyes: 'rsquint', brows: 'raised', mouth: 'D', blushOval: 0.9 },
  g_happy:        { eyes: 'happy', brows: 'raised', mouth: 'rsmile', blushOval: 0.6 },
  g_laugh:        { eyes: 'happy', brows: 'high', mouth: 'laugh', blushOval: 0.8 },
  g_xd:           { eyes: 'squint', brows: 'raised', mouth: 'D', blushOval: 0.9 },
  g_wink:         { eyes: 'rwink', brows: 'raised', mouth: 'rtalk', blushOval: 0.8 },
  g_teaseWink:    { eyes: 'rshutWink', brows: 'cocky', mouth: 'smugOpen', blushOval: 0.8 },
  g_smug:         { eyes: 'rlid', brows: 'skeptical', mouth: 'smirk' },
  g_sly:          { eyes: 'rlidLow', brows: 'cocky', mouth: 'smugSmile', blushOval: 0.5 },
  g_slySide:      { eyes: 'rlidLow', brows: 'cocky', mouth: 'smugSmile', blushOval: 0.6, look: { x: -0.7, y: 0 } },   /* sly, eyes slid sideways (to the person on her right) */
  g_proud:        { eyes: 'happy', brows: 'high', mouth: 'smugSmile' },
  g_curious:      { eyes: 'rdot', brows: 'raised', mouth: 'rO', look: { x: 0.7, y: 0 } },
  g_puzzled:      { eyes: 'gUnder', brows: 'skeptical', mouth: 'rwobble' },
  g_thinking:     { eyes: 'rlid', brows: 'skeptical', mouth: 'rwobble', look: { x: -0.7, y: 0.5 } },
  g_skeptical:    { eyes: 'gLidUnder', brows: 'skeptical', mouth: 'rfrown' },
  g_unimpressed:  { eyes: 'rlid', brows: 'flat', mouth: 'rflat' },
  g_suspicious:   { eyes: 'gLidUnder', brows: 'angry', mouth: 'rflat', look: { x: 0.9, y: 0 } },
  g_annoyed:      { eyes: 'gUnder', brows: 'angry', mouth: 'rfrown', tense: true },
  g_ache:         { eyes: 'gUnder', brows: 'angry', mouth: 'rfrown', tense: true, bigSweat: true },   // the user's reference still: feeling an ache
  g_uncomfortable:{ eyes: 'gUnder', brows: 'angry', mouth: 'rfrown', tense: true, bigSweat: true },
  g_pain:         { eyes: 'gLidUnder', brows: 'angry', mouth: 'rgrit', tense: true, bigSweat: true, sweat: true },   // sharper pain: gritted teeth
  g_angry:        { eyes: 'gUnder', brows: 'furious', mouth: 'rgrit', tense: true, vein: true },
  g_irritated:    { eyes: 'gLidUnder', brows: 'furious', mouth: 'rflat', tense: true },
  g_pout:         { eyes: 'gUnder', brows: 'angry', mouth: 'rO', blushOval: 0.9, look: { x: -0.6, y: -0.2 } },
  g_disgusted:    { eyes: 'gLidUnder', brows: 'skeptical', mouth: 'rwobble', tense: true },
  g_worried:      { eyes: 'gUnder', brows: 'sadUp', mouth: 'rwobble' },
  g_nervous:      { eyes: 'gUnder', brows: 'sadUp', mouth: 'rwobble', bigSweat: true },
  g_awkward:      { eyes: 'gSmall', brows: 'sadUp', mouth: 'rflat', bigSweat: true },
  g_sad:          { eyes: 'gSad', brows: 'sadUp', mouth: 'rfrown' },
  g_teary:        { eyes: 'gTeary', brows: 'sadUp', mouth: 'rwobble' },
  g_crying:       { eyes: 'closed', brows: 'sadUp', mouth: 'rObig', tears: true },
  g_hurt:         { eyes: 'squint', brows: 'sadUp', mouth: 'frown', sweat: true },
  g_embarrassed:  { eyes: 'gUnder', brows: 'sadUp', mouth: 'rwobble', blushOval: 1, hatch: true },
  g_shy:          { eyes: 'rdot', brows: 'soft', mouth: 'rsmile', blushOval: 1, hatch: true, look: { x: 0.7, y: -0.5 } },
  g_flustered:    { eyes: 'rscribble', brows: 'sadUp', mouth: 'rwobble', blushOval: 1, hatch: true, bigSweat: true },
  g_lovestruck:   { eyes: 'heart', brows: 'raised', mouth: 'rsmile', blushOval: 1 },
  g_starry:       { eyes: 'gSparkle', brows: 'high', mouth: 'D' },
  g_surprised:    { eyes: 'rring', brows: 'high', mouth: 'rO' },
  g_shocked:      { eyes: 'rringS', brows: 'high', mouth: 'rObig' },
  g_stunned:      { eyes: 'rringS', brows: 'flat', mouth: 'rflat', blushOval: 0.8 },
  g_scared:       { eyes: 'gSmall', brows: 'sadUp', mouth: 'rgrit', bigSweat: true },
  g_horror:       { eyes: 'rringBig', brows: 'sadUp', mouth: 'rgrit', gloom: true },
  g_deadpan:      { eyes: 'rringS', brows: 'flat', mouth: 'rflat' },
  g_sleepy:       { eyes: 'closed', brows: 'neutral', mouth: 'rflat' },
  g_dreamy:       { eyes: 'happy', brows: 'soft', mouth: 'rsmile', blushOval: 0.9, look: { x: 0, y: 0.4 } },
  g_sigh:         { eyes: 'rlid', brows: 'sadUp', mouth: 'rO' },
  g_determined:   { eyes: 'gLidUnder', brows: 'angry', mouth: 'smugSmile' },
  g_mischief:     { eyes: 'rlidLow', brows: 'cocky', mouth: 'rmischief', blushOval: 0.6 },
  g_kiss:         { eyes: 'closed', brows: 'raised', mouth: 'pucker', blushOval: 1 },
  g_wish:         { eyes: 'closed', brows: 'soft', mouth: 'rsmile', blushOval: 0.75 },   /* eyes shut, making a wish */
  g_bliss:        { eyes: 'closed', brows: 'soft', mouth: 'rO', blushOval: 1, hatch: true },           // melting: eyes softly shut, lips parted
  g_bliss2:       { eyes: 'closed', brows: 'soft', mouth: 'rsmile', blushOval: 1, hatch: true },       // eyes shut, slow content smile
  g_bliss3:       { eyes: 'closed', brows: 'sadUp', mouth: 'O', blushOval: 1, hatch: true },
  g_bliss4:       { eyes: 'closed', brows: 'soft', mouth: 'tiny', blushOval: 1.3 },   /* user's reference: eyes gently shut, full flush, lips just parted - melting */
  g_evil:         { eyes: 'smug', brows: 'angry', mouth: 'smugGrin', gloom: true },   /* the realisation: narrowed eyes, sideways grin, shadow over the brow */
  g_evilA:        { eyes: 'gEvil', brows: 'angry', mouth: 'evilOpen', shade: 1 },                      /* ref 1: shadow band, open lopsided grin */
  g_evilB:        { eyes: 'gEvilNarrow', brows: 'angry', mouth: 'evilTeeth', shade: 1 },               /* ref 2: thin eyes, wide crescent of teeth */
  g_evilC:        { eyes: 'gEvil', brows: 'cocky', mouth: 'evilTeeth', shade: 1, blushOval: 0.35 },    /* ref 2 + one brow up, a little flush */
  g_evilD:        { eyes: 'gEvilNarrow', brows: 'furious', mouth: 'evilTeethTop', shade: 1, gloom: true }, /* maximum menace: band + gloom lines */
  g_evilE:        { eyes: 'gEvil', brows: 'raised', mouth: 'evilOpen', shade: 0.7, blushOval: 0.4 },   /* sweet-evil: "what face?" innocent menace */
  g_evilF:        { eyes: 'gEvil', brows: 'angry', mouth: 'evilTeethTop', shade: 1 },                  /* between A and B */
  g_evilGrin:     { eyes: 'smug', brows: 'angry', mouth: 'D', gloom: true, blushOval: 0.3 },   /* user's reference: narrowed eyes under a dark shadow band, open toothy grin */
  // sultry + yandere set (2026-11-28, gold-curls girl). Sultry lids come from the face style (style.sultry); these add the obsession.
  g_sultry:       { eyes: 'rdot', brows: 'soft', mouth: 'smirk', blushOval: 0.35 },
  g_sultrySmile:  { eyes: 'rlid', brows: 'soft', mouth: 'smugSmile', blushOval: 0.55, look: { x: -0.5, y: 0 } },
  g_yanSweet:     { eyes: 'happy', brows: 'raised', mouth: 'yanSmile', blushOval: 0.7 },                       /* "ufufu~": closed-eye sweet smile */
  g_yanLove:      { eyes: 'yHeart', brows: 'raised', mouth: 'yanOpen', blushOval: 1, hatch: true },            /* obsessed: heart pupils, flushed */
  /* 2026-12-01 (user): OBSESSED + anime-level blush, sweet yandere smile - Mia's own eyes (not the hands-episode girl's) */
  g_obsess:       { eyes: 'rlidLow', brows: 'sadUp', mouth: 'yanSmile', blushOval: 1.6, hatch: true },          /* lovesick, half-lidded, flushed */
  g_obsessHeart:  { eyes: 'yHeart', brows: 'sadUp', mouth: 'yanSmile', blushOval: 1.6, hatch: true },           /* heart eyes, flushed */
  g_obsessStare:  { eyes: 'yHollow', brows: 'sadUp', mouth: 'yanSmile', blushOval: 1.4, hatch: true, shade: 0.4 },   /* hollow stare, still blushing */
  g_obsessGiggle: { eyes: 'yHollowSquint', brows: 'sadUp', mouth: 'yanOpen', blushOval: 1.6, hatch: true, shade: 0.25 },
  g_yanStare:     { eyes: 'yHollow', brows: 'flat', mouth: 'yanSmile', shade: 0.8 },                                /* sweet smile, dead eyes, shadow band */
  g_yanCreepy:    { eyes: 'yHollowWide', brows: 'raised', mouth: 'yanOpen', shade: 1, gloom: true },              /* wide empty eyes + open smile */
  g_yanSnap:      { eyes: 'yPin', brows: 'flat', mouth: 'rflat', shade: 1 },                                      /* "who was she?" pinprick pupils */
  g_yanGiggle:    { eyes: 'yHollowSquint', brows: 'sadUp', mouth: 'yanOpen', blushOval: 1, hatch: true, shade: 0.6 },  /* flustered-creepy giggle */
  g_evilSweet:    { eyes: 'happy', brows: 'raised', mouth: 'rsmile', gloom: true, blushOval: 0.5 },   /* 'this is just my face': innocent, with the shadow still on it */
  g_laughCry:     { eyes: 'squint', brows: 'raised', mouth: 'D', tears: true, blushOval: 0.9 },   /* laughing so hard she cries */
  g_fluster:      { eyes: 'gSqueeze', brows: 'sadUp', mouth: 'clench', blushOval: 1.3, sweat: true },   /* user's reference: squeezed wet eyes, gritted teeth, full blush - holding it in */       // peak of a press: brows lift, mouth open ("ahh")
};
Object.assign(EXPRESSIONS, GIRL_EXPRESSIONS);
// ---- MC set (2026-11-26): the same reference expression language on the boy's face (no lashes), plus the reference
// boy's extra beats (catalogue previews/25a). m_<name> mirrors g_<name>; blush is lighter by default on him.
export const MC_EXPRESSIONS = {};
for (const [k, v] of Object.entries(GIRL_EXPRESSIONS)) MC_EXPRESSIONS['m_' + k.slice(2)] = { ...v, ...(v.blushOval ? { blushOval: Math.min(0.75, v.blushOval) } : {}) };
MC_EXPRESSIONS.m_roar = { eyes: 'rringS', brows: 'furious', mouth: 'roar', vein: true, bigSweat: true, blushOval: 0.5 };   /* THERE. IS. NO. BRAD. */
MC_EXPRESSIONS.m_overheat = { eyes: 'rringS', brows: 'high', mouth: 'rwobble', blushOval: 1.3, hatch: true, bigSweat: true };   /* 'Cute.' -> full-face flush, ring eyes, wobbling mouth */
Object.assign(MC_EXPRESSIONS, {
  m_mischief:  { eyes: 'rdot', brows: 'raised', mouth: 'rmischief', blushOval: 0.7 },              // ref #8
  m_grumpy:    { eyes: 'rlidAngry', brows: 'angry', mouth: 'rO', look: { x: 0.6, y: 0 } },          // ref #48
  m_panic:     { eyes: 'rringBig', brows: 'sadUp', mouth: 'rgrit', bigSweat: true },                // ref #84 / #277
  m_bashful:   { eyes: 'rdot', brows: 'sadUp', mouth: 'rmischief', blushOval: 1, hatch: true },     // ref #286
  m_sleepSmile:{ eyes: 'closed', brows: 'raised', mouth: 'rsmile', blushOval: 0.6 },                // ref #288
  m_peek:      { eyes: 'gLidUnder', brows: 'sadUp', mouth: 'rflat', blushOval: 1, hatch: true },    // eyes over the blanket (ref #288)
  m_scream:    { eyes: 'rringBig', brows: 'sadUp', mouth: 'rObig', bigSweat: true, vein: false },    /* full-volume scream */
});
// Nick's lidded set (2026-11-29, user: "black eye with the underline below and the line on top, not a static round dot"):
Object.assign(MC_EXPRESSIONS, {
  m_lidNeutral: { eyes: 'mLid', brows: 'neutral', mouth: 'rflat' },
  m_lidSmile:   { eyes: 'mLid', brows: 'soft', mouth: 'rsmile', blushOval: 0.35 },
  m_lidHappy:   { eyes: 'mLid', brows: 'raised', mouth: 'rsmile', blushOval: 0.45 },
  m_lidNervous: { eyes: 'mLid', brows: 'sadUp', mouth: 'rwobble', blushOval: 0.55, bigSweat: true },
  m_lidBlush:   { eyes: 'mLid', brows: 'sadUp', mouth: 'rmischief', blushOval: 0.75, hatch: true },   // flustered / just kissed
  m_lidLove:    { eyes: 'mLid', brows: 'raised', mouth: 'rsmile', blushOval: 1.1, hatch: true },   /* in love: soft happy smile, full blush, eyes on her */
  m_lidPanicBlush: { eyes: 'mLid', brows: 'sadUp', mouth: 'rwobble', blushOval: 1.1, hatch: true, bigSweat: true },   /* blushing + panicking + confused + scared (no ring eyes) */
  m_lidShy:     { eyes: 'mLid', brows: 'soft', mouth: 'rsmile', blushOval: 0.75, hatch: true },
  m_lidFlat:    { eyes: 'mLid', brows: 'flat', mouth: 'rflat' },                                       // deadpan, but HIS eyes
  m_lidTalk:    { eyes: 'mLid', brows: 'neutral', mouth: 'rsmile', blushOval: 0.3 },
  /* 2026-12-02: 12 more for Nick, all in his lidded style */
  m_lidSmug:      { eyes: 'mLidHalf', brows: 'cocky', mouth: 'smirk', blushOval: 0.2 },                 // "told you"
  m_lidAnnoyed:   { eyes: 'mLidCross', brows: 'flat', mouth: 'rfrown' },                               // unimpressed
  m_lidAngry:     { eyes: 'mLidAngry', brows: 'angry', mouth: 'angryTeeth' },                                // actually mad
  m_lidSad:       { eyes: 'mLidSad', brows: 'sadUp', mouth: 'rfrown' },
  m_lidTeary:     { eyes: 'mLidTeary', brows: 'sadUp', mouth: 'rwobble', blushOval: 0.4 },              // holding back tears
  m_lidSuspicious:{ eyes: 'mLidSquint', brows: 'skeptical', mouth: 'rflat', look: { x: 0.5, y: 0 } },  // side-eye
  m_lidThinking:  { eyes: 'mLid', brows: 'skeptical', mouth: 'tiny', look: { x: 0.4, y: 0.5 } },       // looking up, working it out
  m_lidDetermined:{ eyes: 'mLidFocus', brows: 'angry', mouth: 'smugSmile' },                           // "let's do this"
  m_lidShock:     { eyes: 'mLidSmall', brows: 'high', mouth: 'rO', bigSweat: true },                    // shocked, no ring eyes
  m_lidCringe:    { eyes: 'gSqueeze', brows: 'sadUp', mouth: 'clench', sweat: true, blushOval: 0.5 },   // secondhand embarrassment
  m_lidLaugh:     { eyes: 'happy', brows: 'raised', mouth: 'laugh', blushOval: 0.5 },                   // eyes shut, big laugh
  m_lidTired:     { eyes: 'mLidTired', brows: 'flat', mouth: 'rflat' },                                // exhausted
  m_lidDeadpan:   { eyes: 'mFlat', brows: 'flat', mouth: 'rflat' },                                     // user 2026-12-02: deadpan, BOTH eyes flat lines
});
Object.assign(EXPRESSIONS, MC_EXPRESSIONS);
export const VISEMES = ['M', 'A', 'E', 'O']; // talk mouth shapes

const P = (X, Y) => [(X + 1) * 0.5 * SIZE, (1 - Y) * 0.5 * SIZE];
const W = (u) => u * SIZE * 0.5; // head units -> px

function ellipsePts(cx, cy, rx, ry, n = 28, a0 = 0, a1 = Math.PI * 2) {
  return curve(t => { const a = a0 + (a1 - a0) * t; return P(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry); }, n);
}

// Reference-style eye: small upright plum bean + white highlight, with an upper lid line.
// Lid kinds slice the bean with a heavy flat lid (the reference smug / unimpressed eye).
function drawBeanEye(ctx, s, side, kind, look, cx, cy, r) {
  const rx = r * 0.5, ry = r * 0.72;
  const ex = cx + look.x * 0.022, ey = cy + look.y * 0.018;
  const LID = {          // [inner y, outer y] relative to ey in units of ry, line width
    half:     [0.32, 0.12, 8],     // half-lidded: flat heavy lid, outer end droops
    smug:     [0.16, -0.12, 9],    // smug / bedroom eyes: lower, sloping down to the outside
    lidded:   [-0.12, -0.24, 8],   // sleepy / deadpan
    angryEye: [-0.05, 0.6, 9],     // lid slopes down toward the nose
    sadEye:   [0.8, 0.15, 7],      // lid droops toward the outside, eye stays open
  }[kind];
  const xi = ex - side * rx * 1.55, xo = ex + side * rx * 1.6;
  ctx.save();
  if (LID) {
    const yi = ey + LID[0] * ry, yo = ey + LID[1] * ry;
    ctx.beginPath(); ctx.moveTo(...P(xi, yi)); ctx.lineTo(...P(xo, yo)); ctx.lineTo(...P(xo, ey - ry * 2)); ctx.lineTo(...P(xi, ey - ry * 2)); ctx.closePath(); ctx.clip();
  }
  const g = ctx.createLinearGradient(0, P(0, ey + ry)[1], 0, P(0, ey - ry)[1]);
  g.addColorStop(0, '#2c1226'); g.addColorStop(0.55, s.iris || '#4b1f3f'); g.addColorStop(1, s.irisTop || '#7b3a5e');
  ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(...P(ex, ey), W(rx), W(ry), 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff';
  const big = kind === 'sparkle' ? 1.6 : 1;
  ctx.beginPath(); ctx.ellipse(...P(ex + rx * 0.22, ey + ry * (LID ? -0.05 : 0.22)), W(rx * 0.34 * big), W(ry * 0.26 * big), 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(...P(ex - rx * 0.35, ey - ry * 0.5), W(rx * 0.14 * big), 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  if (LID) {
    const yi = ey + LID[0] * ry, yo = ey + LID[1] * ry;
    inkPath(ctx, curve(t => P(xi + (xo - xi) * t, yi + (yo - yi) * t + Math.sin(t * Math.PI) * ry * 0.1), 10), { width: LID[2] });
  } else {
    // open: lid arc hugging the top of the bean, a touch wider than it, small outer flick
    inkPath(ctx, curve(t => P(ex - rx * 1.3 + t * rx * 2.6, ey + ry * 0.86 + Math.sin(t * Math.PI) * ry * 0.22), 14), { width: 6 });
    inkPath(ctx, [P(ex + side * rx * 1.25, ey + ry * 0.9), P(ex + side * rx * 1.55, ey + ry * 0.7)], { width: 4.5 });
  }
  if (kind === 'sparkle') {
    const sx = ex + side * rx * 2.2, sy = ey + ry * 1.2, k = r * 0.22;
    inkPath(ctx, [P(sx - k, sy), P(sx + k, sy)], { width: 4, color: '#f5c542' }); inkPath(ctx, [P(sx, sy - k), P(sx, sy + k)], { width: 4, color: '#f5c542' });
  }
}

// ---- reference-style eyes (from the user's reference video): work on every face style
const REF_EYES = new Set(['rdot', 'rlid', 'rlidLow', 'rlidAngry', 'rring', 'rringS', 'rringBig', 'rwink', 'rwinkL', 'rshutWink', 'rscribble']);
function drawRefEye(ctx, s, side, kind, look, cx, cy, r0) {
  const INKC = '#141224', r = r0 * 1.4;   // reference features read ~1.4x bigger than ours
  if (kind === 'rwink' || kind === 'rwinkL') return drawRefEye(ctx, s, side, (kind === 'rwink') === (side > 0) ? 'rshut>' : 'rdot', look, cx, cy, r0);
  if (kind === 'rshutWink') return drawRefEye(ctx, s, side, side > 0 ? 'rshut-' : 'rdot', look, cx, cy, r0);
  if (kind === 'rshut>') { const k = -side, w = r * 0.62; inkPath(ctx, [P(cx - k * w, cy + w * 0.7), P(cx + k * w * 0.75, cy), P(cx - k * w, cy - w * 0.7)], { width: 7, color: INKC }); return; }
  if (kind === 'rshut-') { inkPath(ctx, curve(t => P(cx - r * 0.7 + t * r * 1.4, cy - Math.sin(t * Math.PI) * r * 0.18), 10), { width: 7, color: INKC }); return; }
  if (kind === 'rscribble') {   // flustered spiral scribble
    inkPath(ctx, curve(t => { const a = t * Math.PI * 5.5 * side, rr = r * (0.15 + 0.7 * t); return P(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 1.1); }, 50), { width: 4.5, color: INKC }); return;
  }
  if (kind.startsWith('rring')) {   // white ring + tiny pupil: shock / stunned / deadpan stare
    const rr = r * (kind === 'rringBig' ? 1.2 : 1.0), pr = r * (kind === 'rringS' ? 0.13 : 0.22);
    ctx.save(); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(...P(cx, cy), W(rr), W(rr * 1.08), 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    inkPath(ctx, ellipsePts(cx, cy, rr, rr * 1.08, 32), { width: 6, close: true, color: INKC });
    ctx.save(); ctx.fillStyle = INKC; ctx.beginPath(); ctx.ellipse(...P(cx + look.x * rr * 0.4, cy + look.y * rr * 0.35), W(pr), W(pr * 1.15), 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    return;
  }
  // dot family: small upright black oval + glint; lid kinds slice it with a flat lid line
  const rx = r * 0.4, ry = r * 0.6, ex = cx + look.x * 0.035, ey = cy + look.y * 0.025;
  const LID = { rlid: [0.15, 0.1], rlidLow: [-0.15, -0.2], rlidAngry: [-0.1, 0.45] }[kind];   // [inner, outer] y in units of ry
  const xi = ex - side * rx * 1.9, xo = ex + side * rx * 1.9;
  ctx.save();
  if (LID) { ctx.beginPath(); ctx.moveTo(...P(xi, ey + LID[0] * ry)); ctx.lineTo(...P(xo, ey + LID[1] * ry)); ctx.lineTo(...P(xo, ey - ry * 2)); ctx.lineTo(...P(xi, ey - ry * 2)); ctx.closePath(); ctx.clip(); }
  ctx.fillStyle = INKC; ctx.beginPath(); ctx.ellipse(...P(ex, ey), W(rx), W(ry), 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(...P(ex - rx * 0.28, ey + ry * (LID ? -0.15 : 0.32)), W(rx * 0.3), W(ry * 0.22), 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  if (LID) inkPath(ctx, [P(xi, ey + LID[0] * ry), P(xo, ey + LID[1] * ry)], { width: 6.5, color: INKC });
  if (s.lashes) {   // girl: thin lid arc + two outer lash flicks
    const top = LID ? ey + LID[1] * ry : ey + ry * 1.05;
    if (!LID) inkPath(ctx, curve(t => P(ex - rx * 1.4 + t * rx * 2.8, top + Math.sin(t * Math.PI) * ry * 0.18), 12), { width: 4.5, color: INKC });
    for (const k of [0, 1]) inkPath(ctx, [P(ex + side * rx * (1.25 + k * 0.1), top - ry * 0.05 - k * ry * 0.3), P(ex + side * rx * (1.9 + k * 0.25), top + ry * 0.25 - k * ry * 0.35)], { width: 4, color: INKC });
  }
}

function drawEye(ctx, s, side, kind, look) {
  const cx = s.eyeX * side + look.x * 0.04, cy = s.eyeY + look.y * 0.03;
  const r = s.eyeR;
  if (REF_EYES.has(kind)) return drawRefEye(ctx, s, side, kind, look, cx, cy, r);
  if (kind === 'happy') {            // upside-down U arcs  ^ ^
    inkPath(ctx, ellipsePts(cx, cy - r * 0.35, r * 0.95, r * 0.8, 20, 0.12 * Math.PI, 0.88 * Math.PI), { width: 7 });
    return;
  }
  if (kind === 'closed') {           // gentle downward arcs (kiss / blink)
    inkPath(ctx, ellipsePts(cx, cy + r * 0.25, r * 0.95, r * 0.55, 20, 1.12 * Math.PI, 1.88 * Math.PI), { width: 7 });
    if (s.lashes) inkPath(ctx, [P(cx + side * r * 0.9, cy - r * 0.05), P(cx + side * r * 1.25, cy - r * 0.25)], { width: 5 });
    return;
  }
  // ---- shape eyes shared by every style
  if (kind === 'wink' || kind === 'winkL') {          // wink: right eye (side>0) shut for 'wink', left for 'winkL'
    if ((kind === 'wink') === (side > 0)) return drawEye(ctx, s, side, 'happy', look);
    return drawEye(ctx, s, side, s.eyeType === 'bean' ? 'open' : 'open', look);
  }
  if (kind === 'flat') {             // shut, bored / content: — —
    inkPath(ctx, curve(t => P(cx - r * 0.8 + t * r * 1.6, cy - r * 0.05 - Math.sin(t * Math.PI) * r * 0.08), 10), { width: 7 });
    return;
  }
  if (kind === 'squint') {           // > <  (laughing, wincing)
    const k = -side, w = r * 0.75;
    inkPath(ctx, [P(cx - k * w, cy + w * 0.75), P(cx + k * w * 0.8, cy), P(cx - k * w, cy - w * 0.75)], { width: 7 });
    return;
  }
  if (kind === 'heart') {            // love-struck
    const sc = r * 0.07;
    const pts = curve(t => { const a = t * Math.PI * 2; return P(cx + 16 * Math.pow(Math.sin(a), 3) * sc * 0.75, cy + (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * sc * 0.75); }, 40);
    inkPath(ctx, pts, { width: 5, close: true, fill: '#f0507a', color: '#8b1e3b' });
    ctx.save(); ctx.fillStyle = '#ffd3df'; ctx.beginPath(); ctx.arc(...P(cx - r * 0.35, cy + r * 0.3), W(r * 0.17), 0, Math.PI * 2); ctx.fill(); ctx.restore();
    return;
  }
  if (s.eyeType === 'bean' && kind !== 'wide' && kind !== 'shrink') return drawBeanEye(ctx, s, side, kind, look, cx, cy, r);
  if (kind === 'shrink' && s.eyeType !== 'bean' && s.eyeType !== 'ring') kind = 'wide';
  if (['smug', 'lidded', 'angryEye', 'sadEye'].includes(kind)) kind = 'half';
  if (kind === 'sparkle') kind = 'open';
  if (s.eyeType === 'bean') {        // wide / shrink: white ring with a tiny pupil (reference shy / shocked look)
    const rr = r * 0.95;
    ctx.save(); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(...P(cx, cy), W(rr), 0, Math.PI * 2); ctx.fill(); ctx.restore();
    inkPath(ctx, ellipsePts(cx, cy, rr, rr * 1.06, 32), { width: 5.5, close: true });
    const px = cx + look.x * rr * 0.45, py = cy + look.y * rr * 0.4, pr = kind === 'shrink' ? 0.014 : 0.026;
    ctx.save(); ctx.fillStyle = s.iris; ctx.beginPath(); ctx.ellipse(...P(px, py), W(pr), W(pr * 1.25), 0, 0, Math.PI * 2); ctx.fill();
    if (kind !== 'shrink') { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(...P(px - pr * 0.3, py + pr * 0.45), W(pr * 0.35), 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
    return;
  }
  const wide = kind === 'wide' ? 1.18 : 1;
  if (s.eyeType === 'ring') {
    // nerd: thin outlined circle, small dark pupil with reddish iris ring
    const rr = r * wide;
    ctx.save(); ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(...P(cx, cy), W(rr), 0, Math.PI * 2); ctx.fill(); ctx.restore();
    inkPath(ctx, ellipsePts(cx, cy, rr, rr * 1.04, 32), { width: 5.5, close: true });
    const px = cx + look.x * rr * 0.35, py = cy + look.y * rr * 0.3;
    const pr = kind === 'wide' ? 0.026 : 0.034;
    ctx.save();
    ctx.fillStyle = '#7d2a3a'; ctx.beginPath(); ctx.arc(...P(px, py), W(pr * 1.7), 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1d1a22'; ctx.beginPath(); ctx.arc(...P(px, py), W(pr), 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    if (kind === 'half') inkPath(ctx, [P(cx - rr, cy + rr * 0.15), P(cx + rr, cy + rr * 0.15)], { width: 6 });
    return;
  }
  if (s.eyeType === 'dot') {
    // simple adult eye: solid dark bean + tiny highlight; half = heavy lid line
    const rx = r * 0.55 * wide, ry = r * 0.78 * wide;
    const ex = cx + look.x * 0.03, ey = cy + look.y * 0.02;
    ctx.save(); ctx.fillStyle = s.iris || '#1d1a22';
    ctx.beginPath(); ctx.ellipse(...P(ex, ey), W(rx), W(ry), 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(...P(ex - rx * 0.3, ey + ry * 0.35), W(rx * 0.3), 0, Math.PI * 2); ctx.fill();
    if (kind === 'half') { ctx.fillStyle = s.skin || '#f2f2ef'; ctx.fillRect(P(ex - rx * 1.4, 0)[0], P(0, ey + ry * 1.3)[1], W(rx * 2.8), W(ry * 1.25)); }
    ctx.restore();
    if (kind === 'half') inkPath(ctx, [P(ex - rx * 1.5, ey + ry * 0.05), P(ex + rx * 1.5, ey + ry * 0.05 - side * 0.0)], { width: 6 });
    if (s.lashes) inkPath(ctx, [P(ex + side * rx * 0.9, ey + ry * 0.7), P(ex + side * rx * 1.6, ey + ry * 1.05)], { width: 5 });
    return;
  }
  // anime girl eye: dark oval, big highlight, thick upper lash with outer flick
  const rx = r * 0.72 * wide, ry = r * 1.0 * wide;
  const ex = cx + look.x * 0.02, ey = cy + look.y * 0.015;
  ctx.save();
  const g = ctx.createLinearGradient(0, P(0, ey + ry)[1], 0, P(0, ey - ry)[1]);
  g.addColorStop(0, s.irisDark || '#2b2347'); g.addColorStop(1, s.irisLight || '#6a4f8f');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.ellipse(...P(ex, ey), W(rx), W(ry), 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.ellipse(...P(ex - rx * 0.3, ey + ry * 0.35), W(rx * 0.38), W(ry * 0.3), 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(...P(ex + rx * 0.35, ey - ry * 0.45), W(rx * 0.16), 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // upper lash line
  const top = kind === 'half' ? ey + ry * 0.2 : ey + ry * 0.85;
  inkPath(ctx, curve(t => P(ex - rx * 1.25 + t * rx * 2.5, top + Math.sin(t * Math.PI) * r * 0.25), 16), { width: 8 });
  inkPath(ctx, [P(ex + side * rx * 1.2, top + r * 0.05), P(ex + side * rx * 1.6, top + r * 0.35)], { width: 6 });
}

function drawBrow(ctx, s, side, kind) {
  if (kind === 'none') return;
  const cx = s.eyeX * side, y = s.browY, L = s.browLen;
  let inner = 0, outer = 0;            // y offsets of inner/outer ends
  if (kind === 'worried') { inner = 0.06; outer = -0.02; }
  if (kind === 'raised')  { inner = 0.04; outer = 0.04; }
  if (kind === 'angry')   { inner = -0.06; outer = 0.03; }
  if (kind === 'cocky')   { if (side > 0) { inner = 0.07; outer = 0.12; } else { inner = -0.09; outer = -0.01; } }   // one brow cocked up, the other low: smug
  if (kind === 'cockyL')  { if (side < 0) { inner = 0.07; outer = 0.12; } else { inner = -0.09; outer = -0.01; } }
  if (kind === 'flat')    { inner = -0.03; outer = -0.03; }                                                           // bored / deadpan, low and straight
  if (kind === 'skeptical') { if (side > 0) { inner = 0.05; outer = 0.07; } else { inner = -0.04; outer = -0.04; } } // one up, one level
  if (kind === 'high')    { inner = 0.08; outer = 0.06; }                                                             // big surprise
  const xi = cx - side * L * 0.5, xo = cx + side * L * 0.5;
  inkPath(ctx, curve(t => {
    const x = xi + (xo - xi) * t;
    const yy = y + inner + (outer - inner) * t + Math.sin(t * Math.PI) * 0.018;
    return P(x, yy);
  }, 10), { width: kind.startsWith('cocky') ? 7.5 : 5 });
}

function drawMouth(ctx, s, kind) {
  const y = s.mouthY, w = s.mouthW;
  switch (kind) {
    case 'smile':
      inkPath(ctx, curve(t => P(-w * 0.6 + t * w * 1.2, y - Math.sin(t * Math.PI) * 0.035), 14), { width: 5.5 }); break;
    case 'smirk':
      inkPath(ctx, curve(t => P(-w * 0.5 + t * w * 1.1, y - Math.sin(t * Math.PI) * 0.02 + t * t * 0.04), 14), { width: 5.5 }); break;
    case 'smugGrin': case 'smugGrinL': {   // lopsided grin pulled up hard on one side, with a cheek tick
      const d = kind === 'smugGrin' ? 1 : -1;
      inkPath(ctx, curve(t => P(d * (-w * 0.55 + t * w * 1.35), y - Math.sin(t * Math.PI) * 0.035 + t * t * t * 0.11), 18), { width: 7 });
      inkPath(ctx, [P(d * w * 0.72, y + 0.125), P(d * w * 0.9, y + 0.075)], { width: 5 }); break; }
    case 'smugOpen': case 'smugOpenL': {   // reference smug talk: open D, top edge tilted up to one side, tongue
      const d = kind === 'smugOpen' ? 1 : -1;
      const top = t => y + 0.012 + (t - 0.5) * d * 0.022;
      const pts = [...curve(t => P(-w * 0.62 + t * w * 1.24, top(t)), 8),
        ...curve(t => { const a = Math.PI * t; return P(Math.cos(a) * w * 0.62, top(1 - t) - Math.sin(a) * w * 0.62 * 0.95); }, 16)];
      inkPath(ctx, pts, { width: 5, close: true, fill: MOUTH_FILL });
      ctx.save(); ctx.beginPath(); ctx.moveTo(...pts[0]); pts.forEach(p => ctx.lineTo(...p)); ctx.closePath(); ctx.clip();
      ctx.fillStyle = TONGUE; ctx.beginPath(); ctx.ellipse(...P(d * w * 0.1, y - w * 0.62), W(w * 0.45), W(w * 0.25), 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      inkPath(ctx, pts, { width: 5, close: true }); break; }
    case 'smugSmile': case 'smugSmileL': {  // small closed smile, one corner tucked up
      const d = kind === 'smugSmile' ? 1 : -1;
      inkPath(ctx, curve(t => P(d * (-w * 0.45 + t * w * 0.95), y - Math.sin(t * Math.PI) * 0.025 + t * t * t * 0.05), 14), { width: 5.5 });
      inkPath(ctx, [P(d * w * 0.48, y + 0.07), P(d * w * 0.58, y + 0.04)], { width: 4 }); break; }
    case 'tiny': {   // shy little dark mouth
      inkPath(ctx, ellipsePts(0, y, w * 0.22, w * 0.15), { width: 4, close: true, fill: MOUTH_FILL }); break; }
    case 'D': {      // open happy smile: flat top, round bottom, tongue
      const pts = [P(-w * 0.6, y + 0.02), ...curve(t => { const a = Math.PI * t; return P(Math.cos(a) * w * 0.6, y + 0.02 - Math.sin(a) * w * 0.65); }, 18)];
      inkPath(ctx, pts, { width: 5, close: true, fill: MOUTH_FILL });
      ctx.save(); ctx.beginPath(); ctx.moveTo(...pts[0]); pts.forEach(p => ctx.lineTo(...p)); ctx.closePath(); ctx.clip();
      ctx.fillStyle = TONGUE; ctx.beginPath(); ctx.ellipse(...P(0, y - w * 0.6), W(w * 0.42), W(w * 0.25), 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      inkPath(ctx, pts, { width: 5, close: true }); break; }
    case 'grin': case 'grit': {   // teeth: grin = wide happy, grit = clenched (angry / strain)
      const hw = w * (kind === 'grin' ? 0.85 : 0.95), hh = w * (kind === 'grin' ? 0.3 : 0.32), bow = kind === 'grin' ? 0.03 : 0;
      const pts = [...curve(t => P(-hw + t * hw * 2, y + hh - Math.sin(t * Math.PI) * bow * 0.3), 10), ...curve(t => P(hw - t * hw * 2, y - hh - Math.sin(t * Math.PI) * bow), 10)];
      inkPath(ctx, pts, { width: 5, close: true, fill: '#ffffff' });
      inkPath(ctx, [P(-hw * 0.95, y - bow * 0.4), P(hw * 0.95, y - bow * 0.4)], { width: 3.5 });
      if (kind === 'grit') for (const k of [-0.5, 0, 0.5]) inkPath(ctx, [P(hw * k, y + hh * 0.9), P(hw * k, y - hh * 0.9)], { width: 3 });
      break; }
    case 'cat':      // :3
      for (const d of [-1, 1]) inkPath(ctx, curve(t => P(d * w * 0.45 * t, y - Math.sin(t * Math.PI) * 0.035), 10), { width: 5 });
      break;
    case 'flat':
      inkPath(ctx, [P(-w * 0.5, y), P(w * 0.5, y + 0.005)], { width: 5.5 }); break;
    case 'frown':
      inkPath(ctx, curve(t => P(-w * 0.55 + t * w * 1.1, y - 0.02 + Math.sin(t * Math.PI) * 0.035), 14), { width: 5.5 }); break;
    case 'wavy':   // nervous ~
      inkPath(ctx, curve(t => P(-w * 0.6 + t * w * 1.2, y + Math.sin(t * Math.PI * 2) * 0.018), 18), { width: 5 }); break;
    case 'pucker':
      inkPath(ctx, curve(t => P(-0.012 + Math.sin(t * Math.PI * 2) * 0.02 * (1 - t * 0.3), y + 0.02 - t * 0.05), 16), { width: 5 }); break;
    case 'laugh': case 'A': case 'E': case 'O': case 'o': case 'M': {
      let pts;
      if (kind === 'laugh') pts = curve(t => { const a = Math.PI * t; return P(-Math.cos(a) * w * 0.85, y + 0.02 - Math.sin(a) * w * 0.85); }, 20);
      else if (kind === 'A') pts = ellipsePts(0, y - 0.01, w * 0.55, w * 0.6);
      else if (kind === 'E') pts = ellipsePts(0, y, w * 0.75, w * 0.32);
      else if (kind === 'O') pts = ellipsePts(0, y - 0.02, w * 0.45, w * 0.55);
      else if (kind === 'o') pts = ellipsePts(0, y, w * 0.28, w * 0.34);
      else if (kind === 'M') { inkPath(ctx, [P(-w * 0.35, y), P(w * 0.35, y)], { width: 5.5 }); return; }
      inkPath(ctx, pts, { width: 5, close: true, fill: MOUTH_FILL });
      if (kind === 'laugh' || kind === 'A' || kind === 'O') {
        ctx.save(); ctx.beginPath();
        ctx.moveTo(...pts[0]); pts.forEach(p => ctx.lineTo(...p)); ctx.closePath(); ctx.clip();
        ctx.fillStyle = TONGUE; ctx.beginPath();
        ctx.ellipse(...P(0, y - w * (kind === 'laugh' ? 0.75 : 0.55)), W(w * 0.5), W(w * 0.3), 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        inkPath(ctx, pts, { width: 5, close: true });
      }
      break;
    }
    // ---- reference mouths
    case 'rO':      inkPath(ctx, ellipsePts(0, y, (w * 1.6) * 0.2, (w * 1.6) * 0.27), { width: 6, close: true, fill: MOUTH_FILL, color: '#141224' }); break;
    case 'rObig':   inkPath(ctx, ellipsePts(0, y - 0.01, (w * 1.6) * 0.32, (w * 1.6) * 0.42), { width: 6, close: true, fill: MOUTH_FILL, color: '#141224' }); break;
    case 'rsmile':  inkPath(ctx, curve(t => P(-(w * 1.6) * 0.38 + t * (w * 1.6) * 0.76, y - Math.sin(t * Math.PI) * 0.025), 12), { width: 7, color: '#141224' }); break;
    case 'rfrown':  inkPath(ctx, curve(t => P(-(w * 1.6) * 0.32 + t * (w * 1.6) * 0.64, y - 0.012 + Math.sin(t * Math.PI) * 0.022), 12), { width: 7, color: '#141224' }); break;
    case 'rflat':   inkPath(ctx, [P(-(w * 1.6) * 0.3, y), P((w * 1.6) * 0.3, y)], { width: 7, color: '#141224' }); break;
    case 'rwobble': inkPath(ctx, curve(t => P(-(w * 1.6) * 0.5 + t * (w * 1.6) * 1.0, y + Math.sin(t * Math.PI * 3) * 0.016), 24), { width: 7, color: '#141224' }); break;
    case 'rmischief':   // ~ grin with the corners tucked up (mischievous / bashful)
      inkPath(ctx, curve(t => P(-(w * 1.6) * 0.55 + t * (w * 1.6) * 1.1, y + Math.sin(t * Math.PI * 2) * 0.014 + Math.pow(Math.abs(2 * t - 1), 3) * 0.035), 24), { width: 7, color: '#141224' }); break;
    case 'rtalk': {     // small open smile (happy talk)
      const pts = [P(-(w * 1.6) * 0.32, y + 0.012), ...curve(t => { const a = Math.PI * t; return P(Math.cos(a) * (w * 1.6) * 0.32, y + 0.012 - Math.sin(a) * (w * 1.6) * 0.36); }, 14)];
      inkPath(ctx, pts, { width: 6, close: true, fill: MOUTH_FILL, color: '#141224' }); break; }
    case 'rgrit': {     // panic: open box mouth, top teeth showing
      const hw = (w * 1.6) * 0.58, hh = (w * 1.6) * 0.3, pts = [P(-hw, y + hh), P(hw, y + hh), P(hw * 0.9, y - hh), P(-hw * 0.9, y - hh)];
      inkPath(ctx, pts, { width: 6, close: true, fill: MOUTH_FILL, color: '#141224' });
      ctx.save(); ctx.beginPath(); ctx.moveTo(...pts[0]); pts.forEach(q => ctx.lineTo(...q)); ctx.closePath(); ctx.clip();
      ctx.fillStyle = '#ffffff'; const [x0, y0] = P(-hw, y + hh); ctx.fillRect(x0, y0, W(hw * 2), W(hh * 0.75)); ctx.restore();
      inkPath(ctx, pts, { width: 6, close: true, color: '#141224' }); break; }
    case 'O_big': case 'Obig':
    default: {
      // big scream O
      const pts = ellipsePts(0, y - 0.04, w * 0.7, w * 0.95);
      inkPath(ctx, pts, { width: 5, close: true, fill: MOUTH_FILL });
    }
  }
}

// anime cel shadow cast by the fringe: a soft-edged zig-zag band under the bang tips (+ a lighter ambient-occlusion fade)
function drawHairShadow(ctx, hs) {
  const { outline, color = 'rgba(184,104,108,0.7)', ao = 'rgba(190,120,140,0.25)' } = hs;
  const poly = (pts) => { ctx.beginPath(); pts.forEach(([x, y], i) => { const q = P(x, y); i ? ctx.lineTo(...q) : ctx.moveTo(...q); }); ctx.closePath(); };
  ctx.save();
  ctx.filter = 'blur(14px)'; ctx.fillStyle = ao; poly(outline.map(([x, y]) => [x, y - 0.12])); ctx.fill();   // soft occlusion further down
  ctx.filter = 'blur(1px)'; ctx.fillStyle = color; poly(outline); ctx.fill();                              // crisp cel shadow
  ctx.restore();
}

// reference blush: flat soft-pink ovals under the eyes
function drawRefBlush(ctx, s, amount) {
  ctx.save(); ctx.globalAlpha = Math.min(1, amount) * 0.9; ctx.fillStyle = '#ff9db2';
  for (const side of [-1, 1]) { ctx.beginPath(); ctx.ellipse(...P((s.eyeX + 0.06) * side, s.eyeY - 0.17), W(0.075), W(0.045), 0, 0, Math.PI * 2); ctx.fill(); }
  if (amount > 1.05) {   // flushed across the whole face (reference): soft band + diagonal hatching
    const k = Math.min(1, (amount - 1.05) / 0.25), [cx, cy] = P(0, s.eyeY - 0.15), g = ctx.createRadialGradient(cx, cy, 0, cx, cy, W(s.eyeX + 0.2));
    g.addColorStop(0, `rgba(255,120,150,${0.55 * k})`); g.addColorStop(0.7, `rgba(255,140,165,${0.38 * k})`); g.addColorStop(1, 'rgba(255,150,170,0)');
    ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(cx, cy, W(s.eyeX + 0.2), W(0.1), 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = `rgba(214,60,100,${0.6 * k})`; ctx.lineWidth = 3.5;
    for (let i = -7; i <= 7; i++) { if (Math.abs(i) < 1) continue; const [x, y] = P(i * 0.032, s.eyeY - 0.12); ctx.beginPath(); ctx.moveTo(x - W(0.012), y + W(0.03)); ctx.lineTo(x + W(0.012), y - W(0.03)); ctx.stroke(); }
  }
  ctx.restore();
}
function drawBlush(ctx, s, amount) {
  if (amount <= 0) return;
  for (const side of [-1, 1]) {
    const [x, y] = P(s.blushX * side, s.blushY);
    const g = ctx.createRadialGradient(x, y, 0, x, y, W(0.13));
    g.addColorStop(0, `rgba(245,140,160,${0.85 * amount})`);
    g.addColorStop(1, 'rgba(245,140,160,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(x, y, W(0.15), W(0.1), 0, 0, Math.PI * 2); ctx.fill();
  }
}

function drawTears(ctx, s, amt) {
  for (const side of [-1, 1]) {
    const x = s.eyeX * side + side * 0.02, y0 = s.eyeY - s.eyeR * 0.6;
    const len = 0.22 + 0.12 * amt;
    const pts = curve(t => P(x + Math.sin(t * 5 + side) * 0.012, y0 - t * len), 12);
    ctx.save(); ctx.globalAlpha = 0.9;
    inkPath(ctx, pts, { width: 15, color: '#8fc8f5', jitter: 0.5 });
    inkPath(ctx, pts, { width: 6, color: '#cfe9ff', jitter: 0.3 });
    ctx.fillStyle = '#8fc8f5'; ctx.beginPath(); ctx.arc(...P(x, y0 - len - 0.03), W(0.028), 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}
function drawMustache(ctx, s) {
  const y = s.mouthY + 0.075, c = s.mustache;
  for (const side of [-1, 1]) {
    const pts = curve(t => P(side * (0.01 + t * 0.17), y + Math.sin(t * Math.PI) * 0.035 - t * t * 0.05), 14);
    const lower = curve(t => P(side * (0.17 - t * 0.16), y - 0.05 + Math.sin(t * Math.PI) * 0.0 - (1 - t) * (1 - t) * 0.0), 8);
    inkPath(ctx, [...pts, ...lower], { width: 4, color: LINE, close: true, fill: c });
  }
}
function drawWrinkles(ctx, s) {
  for (const side of [-1, 1]) {
    const x = (s.eyeX + s.eyeR * 1.6) * side;
    for (let k = 0; k < 2; k++) inkPath(ctx, [P(x, s.eyeY + 0.02 - k * 0.05), P(x + side * 0.06, s.eyeY + 0.0 - k * 0.06)], { width: 3.5, color: '#8d8a95' });
    inkPath(ctx, curve(t => P(side * (0.13 + t * 0.03), s.mouthY + 0.12 - t * 0.12), 6), { width: 3.5, color: '#8d8a95' });
  }
  inkPath(ctx, [P(-0.12, s.browY + 0.2), P(0.12, s.browY + 0.2)], { width: 3, color: '#a3a0ab' });
}
function drawFreckles(ctx, s) {
  ctx.save(); ctx.fillStyle = '#c98a6a';
  for (const side of [-1, 1]) for (const [dx, dy] of [[0, 0], [0.05, -0.03], [-0.04, -0.035], [0.02, -0.07]]) { ctx.beginPath(); ctx.arc(...P(side * (s.blushX - 0.05 + dx), s.blushY + 0.04 + dy), W(0.012), 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}
function drawGlasses(ctx, s) {
  const r = s.eyeR * 1.75;
  for (const side of [-1, 1]) inkPath(ctx, ellipsePts(s.eyeX * side, s.eyeY, r, r * 0.85, 30), { width: 7, close: true, color: s.glasses });
  inkPath(ctx, [P(-s.eyeX + r, s.eyeY + 0.02), P(s.eyeX - r, s.eyeY + 0.02)], { width: 6, color: s.glasses });
}

function drawSweat(ctx, s) {
  const x = s.eyeX + 0.3, y = s.browY + 0.05;
  const pts = curve(t => { const a = t * Math.PI * 2; const r = 0.04 * (1 - 0.6 * Math.max(0, Math.sin(a))); return P(x + Math.cos(a) * 0.035, y - 0.05 + Math.sin(a) * 0.05 + (Math.sin(a) > 0 ? Math.sin(a) * 0.04 : 0)); }, 24);
  inkPath(ctx, pts, { width: 4, close: true, fill: '#bfe3ff', color: '#4a77b8' });
}


// ============================================================================================================================
// ANIMATED FACE (2026-11-26): the reference never hard-cuts a face. Every expression is a set of continuous controls that
// EASE to the next expression (lids close/open, mouth shrinks/widens, brows slide); eye-TYPE changes (dot -> ring, ><,
// spiral, heart) happen behind a 2-3 frame blink (reference shot #189: lidded -> closed -> wide ring eyes); natural blinks.
// Enabled per face style with { anim: true } (mc2 + girl). Static faces are untouched.
// ============================================================================================================================
const AE = { shape: 'dot', open: 1, squint: 0, tilt: 0, arc: 0, pupil: 1, big: 0, under: 0, shine: 0, hollow: 0, heartP: 0, pin: 0, flatLine: 0 };
const EYE_P = {
  rdot: {}, open: {}, bean: {}, sparkle: { big: 0.12 },
  rlid: { open: 0.55 }, half: { open: 0.55 }, smug: { open: 0.45, tilt: -0.15 }, lidded: { open: 0.35 }, flat: { open: 0, arc: 0 },
  rlidLow: { open: 0.4 }, rlidAngry: { open: 0.6, tilt: 0.55 }, angryEye: { open: 0.6, tilt: 0.55 }, sadEye: { tilt: -0.45 },
  rsquint: { open: 0.62, squint: 0.6 },
  mLid: { open: 0.8, under: 1 },                          // Nick's look (user 2026-11-29): dark oval with a lid line across the TOP + a line UNDER it
  /* Nick's lidded variants (2026-12-02): same eye, different lid shapes - never ring eyes */
  mLidHalf: { open: 0.5, tilt: -0.15, under: 1 },         // smug / bored
  mLidCross: { open: 0.55, tilt: 0.3, under: 1 },         // annoyed
  mLidAngry: { open: 0.6, tilt: 0.55, under: 1 },         // angry
  mLidSad: { open: 0.75, tilt: -0.45, under: 1 },         // sad, droopy outer corners
  mLidTeary: { open: 0.78, tilt: -0.4, under: 1, shine: 1 },   // wet shiny eyes
  mLidSquint: { open: 0.5, squint: 0.5, under: 1 },       // suspicious / sizing someone up
  mLidFocus: { open: 0.7, tilt: 0.3, under: 1 },          // determined
  mLidSmall: { open: 0.95, under: 1, big: -0.28 },        // shocked WITHOUT ring eyes: shrunken irises
  mLidTired: { open: 0.34, under: 1 },                    // 2 AM eyes
  mFlat: { open: 0, arc: 0, flatLine: 1 },                // deadpan: dead-straight line, no lashes (user 2026-12-02)
  gUnder: { under: 1 },                                   // open oval + short lower lid (alert / annoyed / sad - reference)
  gSmall: { under: 1, big: -0.28 },                       // shrunken irises: uncomfortable, creeped out
  gTeary: { under: 1, shine: 1 },                         // wet, shiny eyes
  gSparkle: { shine: 2, big: 0.08 },                      // star-struck
  gLidUnder: { open: 0.6, under: 1 },                     // lidded + lower lid: irritated / suspicious
  gSad: { under: 1, tilt: -0.5, open: 0.85 },
  gEvil: { open: 0.5, squint: 0.55, tilt: 0.35, under: 1, big: -0.1 },          // evil: narrowed, smiling lower lid, angled in, smaller irises
  gEvilNarrow: { open: 0.44, squint: 0.62, tilt: 0.3, under: 1, big: -0.14 },  // evil, squeezed thinner (the smug-menace reference)             // droopy outer lids                                         // the reference's content / giggle eyes
  yHeart: { heartP: 1, big: 0.1, shine: 1, sultryOff: 1 },               // yandere: pink heart pupils in the iris
  yHollow: { hollow: 1, sultryOff: 1, open: 0.9 },                        // dead eyes: dull rings, no highlight
  yHollowWide: { hollow: 1, big: 0.14, under: 1, sultryOff: 1 },
  yHollowSquint: { hollow: 1, open: 0.62, squint: 0.6, sultryOff: 1 },
  yPin: { hollow: 1, pin: 1, under: 1, big: 0.1, sultryOff: 1 },          // tiny pinprick pupil in a wide empty iris
  rring: { shape: 'ring' }, wide: { shape: 'ring' }, rringS: { shape: 'ring', pupil: 0.55 }, shrink: { shape: 'ring', pupil: 0.55 }, rringBig: { shape: 'ring', big: 0.2 },
  closed: { open: 0, arc: -1 }, happy: { open: 0, arc: 1 }, gSqueeze: { open: 0, arc: -1, squeeze: 1 },
  squint: { shape: 'gt' }, 'rshut>': { shape: 'gt' }, rscribble: { shape: 'spiral' }, heart: { shape: 'heart' },
};
function eyeParams(kind, side) {
  if (kind === 'rwink' || kind === 'wink') return side > 0 ? { ...AE, open: 0, arc: 1 } : { ...AE };
  if (kind === 'rwinkL' || kind === 'winkL') return side < 0 ? { ...AE, open: 0, arc: 1 } : { ...AE };
  if (kind === 'rshutWink') return side > 0 ? { ...AE, open: 0, arc: 0 } : { ...AE };
  return { ...AE, ...(EYE_P[kind] || {}) };
}
const AM = { w: 0.6, c: 0, o: 0, round: 0, skew: 0, wob: 0, teeth: 0 };
const MOUTH_P = {
  rflat: {}, flat: { w: 0.75 }, M: { w: 0.5 }, rsmile: { w: 0.8, c: 0.55 }, smile: { w: 0.9, c: 0.6 }, rfrown: { w: 0.65, c: -0.45 }, frown: { w: 0.85, c: -0.5 },
  rO: { w: 0.32, o: 0.5, round: 1 }, o: { w: 0.32, o: 0.5, round: 1 }, tiny: { w: 0.25, o: 0.35, round: 1 }, pucker: { w: 0.25, o: 0.3, round: 1 },
  rObig: { w: 0.5, o: 1, round: 1 }, O: { w: 0.55, o: 0.95, round: 1 }, Obig: { w: 0.7, o: 1.2, round: 1 }, O_big: { w: 0.7, o: 1.2, round: 1 },
  rtalk: { w: 0.65, c: 0.35, o: 0.45 }, A: { w: 0.55, o: 0.6, round: 0.5 }, E: { w: 0.7, o: 0.3 },
  D: { w: 1.05, c: 0.55, o: 0.85 }, laugh: { w: 1.1, c: 0.55, o: 1 }, grin: { w: 1.1, c: 0.5, o: 0.5, teeth: 1 },
  rwobble: { w: 0.95, wob: 1 }, wavy: { w: 1, wob: 1 }, rmischief: { w: 1.05, c: 0.45, wob: 0.6 }, cat: { w: 0.8, c: 0.3, wob: 0.8 },
  smirk: { w: 0.8, c: 0.45, skew: 0.6 }, smugSmile: { w: 0.7, c: 0.4, skew: 0.6 }, smugSmileL: { w: 0.7, c: 0.4, skew: -0.6 },
  smugGrin: { w: 1, c: 0.6, skew: 0.7 }, smugGrinL: { w: 1, c: 0.6, skew: -0.7 }, smugOpen: { w: 0.85, c: 0.45, o: 0.55, skew: 0.45 }, smugOpenL: { w: 0.85, c: 0.45, o: 0.55, skew: -0.45 },
  evilOpen: { w: 1.15, c: 0.85, o: 0.75, skew: 0.35 }, evilTeeth: { w: 1.35, c: 1.0, o: 0.5, skew: 0.5, teeth: 2 }, evilTeethTop: { w: 1.2, c: 0.9, o: 0.7, skew: 0.4, teeth: 1 },
  yanSmile: { w: 1.3, c: 1.0 }, yanOpen: { w: 1.1, c: 0.95, o: 0.6, round: 0.15 },   // too-wide sweet smiles (yandere)
  roar: { w: 1.3, c: -0.7, o: 1.45, round: 0.35, teeth: 1 },
  angryTeeth: { w: 1.05, c: -0.4, o: 0.42, teeth: 2 },   /* Nick angry (2026-12-02): clenched teeth, corners down */
  rgrit: { w: 0.95, c: -0.9, o: 0.5, teeth: 1 }, clench: { w: 0.85, c: -0.25, o: 0.45, teeth: 2, wob: 0.35 }, grit: { w: 1.0, c: -0.7, o: 0.45, teeth: 1 },   // corners DOWN: angry / pain / fear
};
const BROW_P = { neutral: [0, 0], raised: [0.04, 0.04], high: [0.08, 0.06], worried: [0.06, -0.02], angry: [-0.06, 0.03], flat: [-0.03, -0.03], none: [0, 0],
  furious: [-0.1, 0.05], sadUp: [0.09, -0.04], soft: [0.02, 0.0] };
function browParams(kind, side) {
  if (kind === 'skeptical') return side > 0 ? [0.05, 0.07] : [-0.04, -0.04];
  if (kind === 'cocky') return side > 0 ? [0.07, 0.12] : [-0.09, -0.01];
  if (kind === 'cockyL') return side < 0 ? [0.07, 0.12] : [-0.09, -0.01];
  return BROW_P[kind] || [0, 0];
}
function animTarget(face) {
  const st = face.state, mo = face.mouthOverride;
  const T = { L: eyeParams(st.eyes, -1), R: eyeParams(st.eyes, 1), bL: browParams(st.brows, -1), bR: browParams(st.brows, 1),
    m: { ...AM, ...(MOUTH_P[st.mouth] || {}) }, blush: st.blush || 0, blushOval: st.blushOval || 0, look: { ...(face.lookOverride || st.look || { x: 0, y: 0 }) } };
  const sul = face.style.sultry;
  if (sul) for (const k of ['L', 'R']) { const E = T[k]; if (E.shape === 'dot' && !E.sultryOff && E.open > 0) { E.open = Math.min(E.open, sul); E.tilt = (E.tilt || 0) - 0.18; } }   // heavy resting lids, droopy outer corner
  if (mo) {   // talking: visemes open the CURRENT mouth (keeps its width/curve), they don't replace it
    const v = { M: 0.04, E: 0.32, A: 0.6, O: 0.55 }[mo] ?? 0.4;
    T.m.o = Math.max(T.m.o, v); if (mo === 'O') T.m.round = Math.max(T.m.round, 0.7);
  }
  return T;
}
const ease = (a, b, k) => a + (b - a) * k;
function easeObj(P, T, k, skip = {}) { for (const key in T) { if (skip[key]) continue; if (typeof T[key] === 'number') P[key] = ease(P[key] ?? T[key], T[key], k); } }

// brush stroke: a filled ribbon along a curve, thickest in the middle, tapering to soft round ends (reference lid lines)
function taperStroke(ctx, pts, width, color, taper = 0.35) {
  const n = pts.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    let dx = b[0] - a[0], dy = b[1] - a[1]; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
    const t = i / (n - 1), w = width * 0.5 * (taper + (1 - taper) * Math.pow(Math.sin(Math.PI * t), 0.55));
    L.push([pts[i][0] - dy * w, pts[i][1] + dx * w]); R.push([pts[i][0] + dy * w, pts[i][1] - dx * w]);
  }
  ctx.save(); ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(...L[0]); L.forEach(q => ctx.lineTo(...q));
  for (let i = n - 1; i >= 0; i--) ctx.lineTo(...R[i]); ctx.closePath(); ctx.fill();
  for (const q of [pts[0], pts[n - 1]]) { ctx.beginPath(); ctx.arc(q[0], q[1], width * 0.5 * taper, 0, Math.PI * 2); ctx.fill(); }   // rounded tips
  ctx.restore();
}
function drawAnimEye(ctx, s, side, E, look, blinkMul) {
  // Reference eye (girl): TALL DARK OVAL + white highlight, 3 lashes curling out from the outer-top edge, no lid line when
  // fully open; lidded = the same oval cut by a THICK flat lid; squint = cut top AND bottom by thick lids; ring = thick
  // white circle + small pupil + lashes. Boy: same, without lashes. Line weights match the reference (about 2x ours).
  const G = !!s.lashes, INKC = G ? '#1e1a3c' : '#141224', r = s.eyeR * (G ? 1.5 : 1.4);
  const cx = s.eyeX * side + look.x * 0.035, cy = s.eyeY + (G ? 0.015 : 0) + look.y * 0.025;
  const open = E.open * blinkMul;
  const rx = r * (G ? 0.56 : 0.42) * (1 + E.big), ry = r * (G ? 0.95 : 0.62) * (1 + E.big);
  const LID = G ? 15 : 11, LASH = G ? 11 : 0;
  const lashFan = (x, y, dir = 1, n = 3) => {
    if (!G) return;
    for (let k = 0; k < n; k++) {
      const ang = (0.3 + k * 0.45) * dir, L = r * (0.62 - k * 0.06), x0 = x - side * k * r * 0.09, y0 = y + dir * k * r * 0.02;   // 3 bold, well-separated strokes
      inkPath(ctx, curve(t => P(x0 + side * Math.cos(ang) * L * t, y0 + Math.sin(ang) * L * t + Math.sin(t * Math.PI) * 0.01 * dir), 7), { width: LASH, color: INKC });
    }
  };
  const xi = cx - side * rx * 1.35, xo = cx + side * rx * 1.45;
  const closedLine = (m) => {
    const y = cy + m * ry * 0.5;
    const flatL = E.flatLine > 0.5, arc = flatL ? 0 : (E.arc || -0.7);   // a blink / plain shut eye = soft downward curve with lashes hanging down (reference)
    if (E.squeeze) {   // squeezed shut (holding it in): thick lid, inner end tucked down, lashes pressed flat, wet glint
      const lid = (t) => P(xi + (xo - xi) * t, y + Math.sin(t * Math.PI) * -0.9 * ry * 0.32 + (1 - t) * ry * 0.18);
      taperStroke(ctx, curve(lid, 18), LID * 1.9, INKC, 0.25);
      for (const q of [0.55, 0.75, 0.92]) { const a = lid(q), b = P(xi + (xo - xi) * (q + 0.06), y + ry * (0.2 + q * 0.05)); inkPath(ctx, [a, b], { width: LID * 0.7, color: INKC }); }
      ctx.save(); ctx.globalAlpha = 0.95; inkPath(ctx, curve(t => { const pt = lid(0.25 + t * 0.4); return [pt[0], pt[1] + ry * 0.1]; }, 8), { width: LID * 0.55, color: '#ffffff' }); ctx.restore();   // wet glint
      ctx.fillStyle = '#9fdcff'; const tp = P(xo + (xi - xo) * 0.08, y + ry * 0.32); ctx.beginPath(); ctx.ellipse(tp[0], tp[1], ry * 0.09, ry * 0.14, 0, 0, 7); ctx.fill();   // a bead of a tear at the outer corner
      return;
    }
    if (flatL) { taperStroke(ctx, curve(t => P(xi + (xo - xi) * t, y), 8), LID * 1.25, INKC, 0.55); return; }   // deadpan: straight line
    taperStroke(ctx, curve(t => P(xi + (xo - xi) * t, y + Math.sin(t * Math.PI) * arc * ry * 0.32), 16), LID * 1.1, INKC, 0.3);
    lashFan(xo, y, arc > 0 ? 1 : -1, 2);
  };
  if (E.shape === 'gt' || E.shape === 'spiral' || E.shape === 'heart') {
    if (blinkMul < 0.35) return closedLine(0);
    const w = r * 0.62;
    if (E.shape === 'gt') { const k = -side; inkPath(ctx, [P(cx - k * w, cy + w * 0.7), P(cx + k * w * 0.75, cy), P(cx - k * w, cy - w * 0.7)], { width: LID, color: INKC }); return; }
    if (E.shape === 'spiral') { inkPath(ctx, curve(t => { const ang = t * Math.PI * 5.5 * side, rr = r * (0.15 + 0.75 * t); return P(cx + Math.cos(ang) * rr, cy + Math.sin(ang) * rr * 1.1); }, 60), { width: 7, color: INKC }); return; }
    const sc = r * 0.06; inkPath(ctx, curve(t => { const ang = t * Math.PI * 2; return P(cx + 16 * Math.pow(Math.sin(ang), 3) * sc * 0.75, cy + (13 * Math.cos(ang) - 5 * Math.cos(2 * ang) - 2 * Math.cos(3 * ang) - Math.cos(4 * ang)) * sc * 0.75); }, 40), { width: 6, close: true, fill: '#f0507a', color: '#8b1e3b' });
    return;
  }
  const ring = E.shape === 'ring';
  const RR = ring ? r * 0.72 * (1 + E.big) : 0;
  const hY = ring ? RR * 1.06 : ry;
  const m = -0.15 + 0.5 * E.squint;
  if (open < 0.1) return closedLine(m);
  const topU = ease(m, 1.25, open), botU = ease(m, -1.25 + 1.35 * E.squint, Math.min(1, open * 1.3));
  const lidded = topU < 1.0, squinted = E.squint > 0.15;
  const tiltAt = (x) => -E.tilt * 0.45 * ((side * (x - cx)) / rx < 0 ? 1 : -0.5) * Math.abs(x - cx) / rx;
  const yT = (x) => cy + (topU + tiltAt(x)) * hY, yB = cy + botU * hY;
  const ex = cx + look.x * (ring ? RR * 0.4 : 0.03), ey = cy + look.y * (ring ? RR * 0.35 : 0.02);
  // cheeky lower lid: an upward arch (cheeks pushing up) - the iris is clipped by the SAME arch so the lid line reads
  const bA = cx - side * rx * 1.45, bB = cx + side * rx * 1.6, archH = hY * 0.2 * Math.min(1, E.squint * 1.6);
  const arch = (t) => [bA + (bB - bA) * t, yB + Math.sin(t * Math.PI) * archH + t * t * hY * 0.06];
  ctx.save();
  const X0 = cx - rx * 3, X1 = cx + rx * 3;
  ctx.beginPath(); ctx.moveTo(...P(X0, yT(X0))); ctx.lineTo(...P(X1, yT(X1)));
  if (squinted) { const pts = []; for (let i = 0; i <= 16; i++) pts.push(arch(i / 16)); if (side < 0) pts.reverse(); ctx.lineTo(...P(X1, yB)); for (let i = pts.length - 1; i >= 0; i--) ctx.lineTo(...P(...pts[i])); ctx.lineTo(...P(X0, yB)); }
  else { ctx.lineTo(...P(X1, yB)); ctx.lineTo(...P(X0, yB)); }
  ctx.closePath(); ctx.clip();
  if (ring) {
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(...P(cx, cy), W(RR), W(RR * 1.06), 0, 0, Math.PI * 2); ctx.fill();
    inkPath(ctx, ellipsePts(cx, cy, RR, RR * 1.06, 36), { width: G ? 12 : 9, close: true, color: INKC });
    const pr = RR * 0.28 * E.pupil; ctx.fillStyle = INKC; ctx.beginPath(); ctx.ellipse(...P(ex, ey), W(pr), W(pr * 1.12), 0, 0, Math.PI * 2); ctx.fill();
  } else {
    const g = ctx.createLinearGradient(0, P(0, ey + ry)[1], 0, P(0, ey - ry)[1]);
    const CI = s.colorIris && s.irisDark;
    if (CI) { g.addColorStop(0, s.irisDark); g.addColorStop(0.55, s.irisDark); g.addColorStop(1, s.irisLight || s.irisDark); }   // coloured iris: dark top -> light bottom
    else { g.addColorStop(0, INKC); g.addColorStop(1, INKC); }   // flat dark iris (reference)
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(...P(ex, ey), W(rx), W(ry), 0, 0, Math.PI * 2); ctx.fill();
    if (CI) inkPath(ctx, ellipsePts(ex, ey, rx, ry, 32), { width: 5, close: true, color: INKC });
    const hol = E.hollow, hp = E.heartP;
    const HL = Math.min(1, Math.max(0, hol));
    if (CI && HL < 0.98) { ctx.fillStyle = '#120e1e'; const pr = 0.42 + (0.32 - 0.42) * HL; ctx.beginPath(); ctx.ellipse(...P(ex, ey + ry * 0.05), W(rx * pr), W(ry * (pr + 0.04)), 0, 0, Math.PI * 2); ctx.fill(); }
    if (HL > 0.02) {   // yandere dead eyes (cross-faded in by hollow 0..1)
      ctx.save(); ctx.globalAlpha = HL;   // dull washed iris, concentric rings, small flat pupil, NO highlight
      ctx.save(); ctx.globalAlpha = 0.55 * HL; ctx.fillStyle = '#3a3346'; ctx.beginPath(); ctx.ellipse(...P(ex, ey), W(rx), W(ry), 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      for (const k of [0.78, 0.55]) inkPath(ctx, ellipsePts(ex, ey, rx * k, ry * k, 28), { width: 3, close: true, color: CI ? s.irisLight + '99' : '#6b6380' });
      const pr = 0.32 - 0.2 * Math.min(1, Math.max(0, E.pin)); ctx.fillStyle = '#0c0a14'; ctx.beginPath(); ctx.ellipse(...P(ex, ey), W(rx * pr), W(ry * pr), 0, 0, Math.PI * 2); ctx.fill();
      if (E.pin > 0.5) { ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(...P(ex, ey), W(rx * 0.05), W(ry * 0.05), 0, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
    }
    if (HL < 0.98) {
      ctx.save(); ctx.globalAlpha = 1 - HL;
      if (hp > 0.03) {   // heart pupil: pink heart in the iris + glint
        const sc = rx * 0.07 * Math.max(0, hp) * (1 + 0.09 * Math.max(0, Math.sin((s._t || 0) * 7.5)) ** 4), hx = ex, hy = ey - ry * 0.05;   // grows in with the spring + heartbeat throb
        inkPath(ctx, curve(t => { const a = t * Math.PI * 2; return P(hx + 16 * Math.pow(Math.sin(a), 3) * sc, hy + (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * sc); }, 40), { width: 3, close: true, fill: '#ff5c9a', color: '#ffd0e4' });
      }
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.ellipse(...P(ex - side * rx * 0.12, ey + ry * 0.38), W(rx * 0.3), W(ry * 0.2), 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }
  ctx.restore();
  if (lidded) {
    const x0 = cx - side * rx * 1.4, x1 = cx + side * rx * 1.55;
    const SUL = s.sultry && G;
    taperStroke(ctx, curve(t => { const x = x0 + (x1 - x0) * t; return P(x, yT(x) + Math.sin(t * Math.PI) * hY * 0.07); }, 16), LID * (SUL ? 1.7 : 1.1), INKC, 0.3);
    if (SUL) {   // sultry: winged liner flick + 3 long lashes + a thin lower lash line at the outer corner
      const wy = yT(x1); taperStroke(ctx, curve(t => P(x1 + side * rx * 0.75 * t, wy + hY * 0.22 * t * t), 8), LID * 1.2, INKC, 0.15);
      for (let k = 0; k < 3; k++) { const bx = x1 - side * rx * (0.15 + k * 0.38), by2 = yT(bx) + hY * 0.05, ang = 0.55 + k * 0.32, L = r * (0.55 - k * 0.08);
        inkPath(ctx, curve(t => P(bx + side * Math.cos(ang) * L * t, by2 + Math.sin(ang) * L * t * 0.8 - Math.sin(t * Math.PI) * 0.006), 7), { width: LASH * 0.9, color: INKC }); }
      if (!squinted) taperStroke(ctx, curve(t => P(cx + side * rx * (0.1 + 1.25 * t), yB + hY * 0.02 + t * t * hY * 0.12), 10), LID * 0.45, INKC, 0.2);
    } else lashFan(x1, yT(x1), 1, 2);
  } else if (!ring) {
    // open oval: 3 lashes rooted at different points along the outer-top rim, angled up-and-out (reference)
    for (let k = 0; k < 2; k++) {   // reference neutral: 2 thin, short lashes off the outer-top rim
      const th = 0.6 + k * 0.42, ox = ex + side * rx * Math.cos(th), oy = ey + ry * Math.sin(th);
      const dir = th * 0.5 + 0.08, L = ry * (0.5 - k * 0.04);
      inkPath(ctx, curve(t => P(ox + side * Math.cos(dir) * L * t, oy + Math.sin(dir) * L * t - Math.sin(t * Math.PI) * 0.003), 7), { width: LASH * 0.8, color: INKC });
    }
  } else lashFan(cx + side * RR * 0.7, cy + RR * 0.78, 1, 3);
  if (!ring && !squinted && E.under > 0.3 && open > 0.5) {   // short lower lid under an open eye (reference angry/sad/alert)
    const b0 = ex - side * rx * 0.85, b1 = ex + side * rx * 1.25, yb = ey - ry * 1.08;
    taperStroke(ctx, curve(t => P(b0 + (b1 - b0) * t, yb + Math.sin(t * Math.PI) * hY * 0.05 + t * hY * 0.06), 12), LID * 0.7 * Math.min(1, E.under), INKC, 0.3);
  }
  if (!ring && E.shine * (1 - Math.min(1, E.hollow)) > 0.3 && open > 0.5) {   // wet / sparkly: extra highlights (+ a star when shine >= 2)
    ctx.save(); ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.ellipse(...P(ex + side * rx * 0.3, ey - ry * 0.45), W(rx * 0.2), W(ry * 0.13), 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(...P(ex - side * rx * 0.35, ey - ry * 0.1), W(rx * 0.11), W(ry * 0.08), 0, 0, Math.PI * 2); ctx.fill();
    if (E.shine >= 1.5) { const k = rx * 0.55, sx = ex - side * rx * 0.1, sy = ey + ry * 0.3; ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, rr = i % 2 ? k * 0.3 : k; ctx.lineTo(...P(sx + Math.sin(a) * rr, sy + Math.cos(a) * rr)); } ctx.closePath(); ctx.fill(); }
    ctx.restore();
    if (E.shine < 1.5) inkPath(ctx, curve(t => P(ex - rx * 0.9 + t * rx * 1.8, ey - ry * 0.62 + Math.sin(t * Math.PI * 3) * ry * 0.04), 12), { width: 4, color: '#8fd3ff' });   // water line
  }
  if (squinted) {   // short, softly curved lower lid that hugs the iris (reference) - no lash on it
    // cheeky: the lower lid ARCHES UP (cheeks pushing up), wider than the iris so both curved ends show
    taperStroke(ctx, curve(t => P(...arch(t)), 16), LID * 0.75, INKC, 0.22);
  }
}
function drawAnimMouth(ctx, s, M) {
  const y0 = s.mouthY, hw = s.mouthW * 0.95 * M.w, H = 0.1 * M.o, k = Math.min(1, M.o);
  const base = (u) => y0 + M.c * 0.05 * u * u * (1 - 0.7 * k) + M.skew * 0.03 * u + M.wob * 0.016 * Math.sin(u * Math.PI * 1.5);
  const top = (u) => base(u) + M.round * H * 0.5 * Math.sqrt(Math.max(0, 1 - u * u));
  const bot = (u) => base(u) - H * (1 - M.round * 0.5) * Math.sqrt(Math.max(0, 1 - u * u));
  const N = 24, INKC = s.lashes ? '#1e1a3c' : '#141224';
  if (M.o < 0.04) { const k = (s.lashes && Math.abs(M.c) < 0.05 && !M.wob) ? 0.55 : 1;   // girl neutral: a short bold dash (reference)
    taperStroke(ctx, curve(t => P((-hw + 2 * hw * t) * k, base((-1 + 2 * t) * k)), N), s.lashes ? 15 : 7, INKC, 0.8); return; }
  const pts = [...curve(t => P(-hw + 2 * hw * t, top(-1 + 2 * t)), N), ...curve(t => P(hw - 2 * hw * t, bot(1 - 2 * t)), N)];
  inkPath(ctx, pts, { width: 6, close: true, fill: MOUTH_FILL, color: INKC });
  ctx.save(); ctx.beginPath(); ctx.moveTo(...pts[0]); pts.forEach(q => ctx.lineTo(...q)); ctx.closePath(); ctx.clip();
  if (M.o > 0.35) { ctx.fillStyle = TONGUE; ctx.beginPath(); ctx.ellipse(...P(M.skew * hw * 0.2, bot(0) + H * 0.12), W(hw * 0.55), W(H * 0.42), 0, 0, Math.PI * 2); ctx.fill(); }
  if (M.teeth > 1.5) { ctx.fillStyle = '#ffffff'; const [x0, yy] = P(-hw, top(0) + 0.02); ctx.fillRect(x0, yy, W(hw * 2), W(H * 1.6));
    inkPath(ctx, curve(t => P(-hw + 2 * hw * t, (top(-1 + 2 * t) + bot(-1 + 2 * t)) / 2), 16), { width: 4, color: INKC });
    for (const q of [-0.5, -0.17, 0.17, 0.5]) inkPath(ctx, [P(q * hw, top(q) - 0.002), P(q * hw, bot(q) + 0.002)], { width: 2.5, color: INKC }); }
  else if (M.teeth > 0.5) { ctx.fillStyle = '#ffffff'; const [x0, yy] = P(-hw, top(0) + 0.01); ctx.fillRect(x0, yy, W(hw * 2), W(H * 0.38)); }
  ctx.restore(); inkPath(ctx, pts, { width: 6, close: true, color: INKC });
}
function drawAnimBrow(ctx, s, side, b) {
  const cx = s.eyeX * side, y = s.browY + (s.lashes ? 0.0 : 0), L = s.browLen * (s.lashes ? 1.05 : 1.15), xi = cx - side * L * 0.5, xo = cx + side * L * 0.5;
  const bump = 0.022 * Math.max(0, 1 - Math.abs(b[1] - b[0]) * 9);   // steep (angry/sad) brows are straight slashes
  taperStroke(ctx, curve(t => P(xi + (xo - xi) * t, y + b[0] + (b[1] - b[0]) * t + Math.sin(t * Math.PI) * bump), 12), s.lashes ? 15 : 13, s.lashes ? '#1e1a3c' : '#141224', 0.5);   // thinner brows (reference)
}
function drawAnimFace(face) {
  const ctx = face.ctx, s = face.style, st = face.state, A = face.A;
  resetSeed(4242); ctx.clearRect(0, 0, SIZE, SIZE);
  if (s.hairShadow) drawHairShadow(ctx, s.hairShadow);
  drawBlush(ctx, s, A.blush);
  if (A.blushOval > 0.02) drawRefBlush(ctx, s, A.blushOval);
  if (s.freckles) drawFreckles(ctx, s);
  const FX = A.fx || {};
  if (FX.shade > 0.01) { const sh = Math.min(1, FX.shade), yb = s.eyeY - 0.15 + (1 - Math.min(1, sh * 1.25)) * (1.25 - s.eyeY), a = 0.6 * sh; ctx.save();   /* band slides DOWN over the eyes as it fades in */ const g = ctx.createLinearGradient(0, P(0, yb + 0.05)[1], 0, P(0, yb - 0.02)[1]); g.addColorStop(0, `rgba(58,30,70,${a})`); g.addColorStop(1, 'rgba(58,30,70,0)');
    ctx.fillStyle = `rgba(58,30,70,${a})`; ctx.fillRect(...P(-1.2, 1.2), W(2.4), W(1.2 - yb - 0.05)); ctx.fillStyle = g; ctx.fillRect(...P(-1.2, yb + 0.05), W(2.4), W(0.07)); ctx.restore(); }   // villain shadow band
  const bm = A.blinkMul;
  drawAnimEye(ctx, s, -1, A.L, A.look, bm); drawAnimEye(ctx, s, 1, A.R, A.look, bm);
  if (st.brows !== 'none') { drawAnimBrow(ctx, s, -1, A.bL); drawAnimBrow(ctx, s, 1, A.bR); }
  if (st.tears) drawTears(ctx, s, st.tears === true ? 1 : st.tears);
  drawAnimMouth(ctx, s, A.m);
  drawAnimExtras(ctx, s, st, FX);
  face.texture.needsUpdate = true;
}
function drawAnimExtras(ctx, s, st, FX = {}) {
  const INKC = s.lashes ? '#1e1a3c' : '#141224', by = s.browY + (s.lashes ? 0.07 : 0);
  ctx.save(); ctx.globalAlpha = Math.min(1, FX.tense || 0);
  if (FX.tense > 0.02) for (const d of [-1, 1]) taperStroke(ctx, curve(t => P(d * 0.035 + d * t * 0.008, by + 0.07 - t * 0.075), 6), 9, INKC, 0.5);   // || between the brows
  const drop = (x, y, sz) => {
    const pts = curve(t => { const a = t * Math.PI * 2; const r = sz * (1 - 0.55 * Math.max(0, Math.sin(a))); return P(x + Math.cos(a) * r * 0.78, y + Math.sin(a) * r + (Math.sin(a) > 0 ? Math.sin(a) * sz * 0.9 : 0)); }, 32);
    inkPath(ctx, pts, { width: 6, close: true, fill: '#6ec3f2', color: '#2d6fa8' });
    ctx.save(); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(...P(x - sz * 0.25, y - sz * 0.15), W(sz * 0.16), W(sz * 0.28), 0.4, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  };
  ctx.restore();
  if (FX.bigSweat > 0.02) drop(s.eyeX + 0.2, by + 0.05 + (1 - Math.min(1, FX.bigSweat)) * 0.04, 0.075 * Math.min(1.15, FX.bigSweat));   // pops in with the spring                         // the reference's big blue drop, beside the brow (below the fringe)                         // the reference's big blue drop, top corner
  if (FX.sweat > 0.02) drop(-(s.eyeX + 0.22), by + 0.08, 0.035 * Math.min(1.15, FX.sweat));
  ctx.save(); ctx.globalAlpha = Math.min(1, FX.hatch || 0);
  if (FX.hatch > 0.02) for (const side of [-1, 1]) for (let i = 0; i < 4; i++) {        // embarrassed blush hatching
    const x = side * (s.eyeX + 0.02) + (i - 1.5) * 0.035; inkPath(ctx, [P(x - 0.012, s.eyeY - 0.215), P(x + 0.018, s.eyeY - 0.145)], { width: 5, color: '#e2687f' });
  }
  ctx.restore();
  if (FX.vein > 0.02) {                                                                   // anger vein (red cross) on the forehead
    const cx = s.eyeX + 0.12, cy = by + 0.2, k = 0.06 * Math.min(1.2, FX.vein);
    // classic mirror-symmetric anime vein: four curved corners bowing in toward the centre (no rotation -> no pinwheel)
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
      const A = [cx + sx * k * 0.22, cy + sy * k * 1.0], C = [cx + sx * k * 0.28, cy + sy * k * 0.28], B = [cx + sx * k * 1.0, cy + sy * k * 0.22];
      inkPath(ctx, curve(t => { const u = 1 - t; return P(u * u * A[0] + 2 * u * t * C[0] + t * t * B[0], u * u * A[1] + 2 * u * t * C[1] + t * t * B[1]); }, 10), { width: 9, color: '#d8202f' });
    }
  }
  if (FX.gloom > 0.02) { const gm = Math.min(1, FX.gloom);                                                                  // gloom: purple wash + vertical lines on the forehead
    ctx.save(); const g = ctx.createLinearGradient(0, P(0, 0.95)[1], 0, P(0, 0.2)[1]); g.addColorStop(0, `rgba(90,70,170,${0.55 * gm})`); g.addColorStop(1, 'rgba(90,70,170,0)');
    ctx.fillStyle = g; ctx.fillRect(...P(-0.8, 0.95), W(1.6), W(0.75)); ctx.restore();
    for (let i = -3; i <= 3; i++) inkPath(ctx, [P(i * 0.09, 0.72), P(i * 0.09, 0.72 - (0.27 - (i % 2) * 0.06) * gm)], { width: 5, color: '#4b3a8c' });   // lines grow down
  }
}
// per-frame update: ease every control toward the target, run blinks (natural + shape swaps), redraw when something moved
function tickAnimFace(face, dt) {
  const T = animTarget(face);
  if (!face.A) { face.A = JSON.parse(JSON.stringify(T)); face.A.blinkMul = 1; face.blinkT = -1; face.nextBlink = 1.5 + Math.random() * 2; drawAnimFace(face); return; }
  const A = face.A, before = JSON.stringify(A);
  const kE = 1 - Math.exp(-dt * 18), kM = 1 - Math.exp(-dt * (face.mouthOverride ? 30 : 9)), kB = 1 - Math.exp(-dt * 14), kL = 1 - Math.exp(-dt * 12);
  // eye-type change -> blink-through: the swap happens while the lids are shut
  const needSwap = A.L.shape !== T.L.shape || A.R.shape !== T.R.shape;
  if (needSwap && face.blinkT < 0) { face.blinkT = 0; face.swapPending = true; }
  // natural blinks (not while the expression already has the eyes shut)
  face.nextBlink -= dt;
  if (face.nextBlink <= 0 && face.blinkT < 0 && T.L.open > 0.3 && !face.noBlink) { face.blinkT = 0; face.nextBlink = 2.2 + Math.random() * 3; }
  if (face.blinkT >= 0) {
    face.blinkT += dt; const t = face.blinkT;
    A.blinkMul = t < 0.07 ? 1 - t / 0.07 : t < 0.12 ? 0 : t < 0.22 ? (t - 0.12) / 0.1 : 1;   // close 0.07 s, HOLD shut ~1 frame, open 0.1 s
    if (face.swapPending && t >= 0.07) { A.L = { ...T.L, big: T.L.big - 0.22 }; A.R = { ...T.R, big: T.R.big - 0.22 }; if (face.V) { face.V.L = {}; face.V.R = {}; } face.swapPending = false; }   // re-open small -> the spring pops it to size   // snap while closed
    if (t >= 0.22) face.blinkT = -1;
  }
  // SPRINGS (2026-11-28): every control is a damped spring -> expressions overshoot a touch and settle (snappy, alive);
  // a lid pops a little past open, a smile stretches then relaxes, brows bounce. Substepped for stability at 24 fps.
  const V = face.V || (face.V = { L: {}, R: {}, m: {}, b: {}, fx: {} });
  const talk = !!face.mouthOverride, n = Math.max(1, Math.ceil(dt / (1 / 120))), h = dt / n;
  const spring = (P, Vv, Tt, k, z) => { for (const key in Tt) { if (typeof Tt[key] !== 'number') continue; let x = P[key] ?? Tt[key], v = Vv[key] || 0;
    for (let i = 0; i < n; i++) { v += (k * (Tt[key] - x) - 2 * z * Math.sqrt(k) * v) * h; x += v * h; } P[key] = x; Vv[key] = v; } };
  for (const side of ['L', 'R']) if (!face.swapPending) { spring(A[side], V[side], T[side], 260, 0.58); A[side].shape = T[side].shape; }
  const bT = { a: T.bL[0], b: T.bL[1], c: T.bR[0], d: T.bR[1] }, bA = { a: A.bL[0], b: A.bL[1], c: A.bR[0], d: A.bR[1] };
  spring(bA, V.b, bT, 300, 0.45); A.bL = [bA.a, bA.b]; A.bR = [bA.c, bA.d];
  spring(A.m, V.m, T.m, talk ? 900 : 230, talk ? 0.85 : 0.5);
  A.blush = ease(A.blush, T.blush, kB); A.blushOval = ease(A.blushOval, T.blushOval, kB);
  const st = face.state, fxT = { shade: +st.shade || 0, gloom: st.gloom ? 1 : 0, hatch: st.hatch ? 1 : 0, tense: st.tense ? 1 : 0, bigSweat: st.bigSweat ? 1 : 0, sweat: st.sweat ? 1 : 0, vein: st.vein ? 1 : 0 };
  A.fx = A.fx || {}; spring(A.fx, V.fx, fxT, 120, 0.62);
  // idle eye darts (saccades): small quick look shifts; OFF for a hollow stare (fixed = creepier), and that stare blinks less
  const stare = (T.L.hollow || 0) > 0.5;
  face.sT = (face.sT ?? 1) - dt;
  if (face.sT <= 0) { face.sT = (talk ? 0.6 : 1.1) + Math.random() * 1.8; face.sacc = { x: (Math.random() - 0.5) * 0.36, y: (Math.random() - 0.5) * 0.2 }; }
  const sc = stare || !face.sacc ? { x: 0, y: 0 } : face.sacc, kS = 1 - Math.exp(-dt * 40);
  A.look.x = ease(A.look.x, (T.look.x ?? 0) + sc.x, kS); A.look.y = ease(A.look.y, (T.look.y ?? 0) + sc.y, kS);
  if (stare && face.nextBlink < 1.5) face.nextBlink = 1.5 + Math.random() * 3;
  // heart pupils throb: keep redrawing while they're up
  face.time = (face.time || 0) + dt; face.style._t = face.time; if (Math.max(A.L.heartP || 0, A.R.heartP || 0) > 0.05) A._beat = Math.round(face.time * 24);
  if (JSON.stringify(A) !== before) drawAnimFace(face);
}

export class Face {
  constructor(styleName) {
    this.style = typeof styleName === 'string' ? FACE_STYLES[styleName] : styleName;
    this.canvas = document.createElement('canvas');
    this.canvas.width = this.canvas.height = SIZE;
    this.ctx = this.canvas.getContext('2d');
    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.texture.anisotropy = 8;
    this.state = { eyes: 'open', brows: 'neutral', mouth: 'smile', blush: this.style.blushDefault, sweat: false, look: { x: 0, y: 0 } };
    this.blinkOverride = false; this.lookOverride = null; this.browOverride = null;
    this.mouthOverride = null;
    this.redraw();
  }
  set(expr) {
    const e = typeof expr === 'string' ? EXPRESSIONS[expr] : expr;
    if (typeof expr === 'string' && !e) { const W = (globalThis.__badExpr ||= new Set()); if (!W.has(expr)) { W.add(expr); console.warn('face.set: unknown expression', expr, '(face unchanged) - see EXPRESSIONS in face.js'); } }
    this.state = { ...this.state, blush: this.style.blushDefault, sweat: false, tears: false, blushOval: 0, tense: false, bigSweat: false, hatch: false, vein: false, gloom: false, shade: 0, ...(typeof expr === 'string' ? { look: { x: 0, y: 0 } } : {}), ...e };
    if (this.style.anim) { if (!this.A) tickAnimFace(this, 0); return; }   // animated faces ease there in tick()
    this.redraw();
  }
  // animated faces: call every frame (Character.update does). snap = jump straight to the target (cuts, stills)
  tick(dt, snap = false) { if (!this.style.anim) return; if (snap) { this.A = null; } tickAnimFace(this, dt); }
  redraw() {
    if (this.style.anim) { if (this.A) drawAnimFace(this); else tickAnimFace(this, 0); return; }
    const ctx = this.ctx, s = this.style, st = this.state;
    resetSeed(4242); // stable jitter so lines don't "boil" between redraws
    ctx.clearRect(0, 0, SIZE, SIZE);
    if (s.hairShadow) drawHairShadow(ctx, s.hairShadow);
    drawBlush(ctx, s, st.blush);
    if (st.blushOval) drawRefBlush(ctx, s, st.blushOval);
    const eyes = this.blinkOverride ? 'closed' : st.eyes;
    if (s.freckles) drawFreckles(ctx, s);
    if (s.wrinkles) drawWrinkles(ctx, s);
    const look = this.lookOverride || st.look, brows = this.browOverride || st.brows;
    for (const side of [-1, 1]) { drawEye(ctx, s, side, eyes, look); drawBrow(ctx, s, side, brows); }
    if (st.tears) drawTears(ctx, s, st.tears === true ? 1 : st.tears);
    if (s.glasses) drawGlasses(ctx, s);
    drawMouth(ctx, s, this.mouthOverride || st.mouth);
    if (s.mustache) drawMustache(ctx, s);
    if (st.sweat) drawSweat(ctx, s);
    this.texture.needsUpdate = true;
  }
  // Static sheet render for previews (returns dataURL)
  static sheet(styleName, names) {
    const f = new Face(styleName);
    return names.map(n => { f.set(n); return f.canvas.toDataURL(); });
  }
}

// Shell mesh: front part of a sphere, slightly larger than the head, with planar UVs.
export function faceShell(headR, face) {
  const r = headR * 1.004;
  const g = new THREE.SphereGeometry(r, seg(72, 16), seg(56, 12), Math.PI / 2 - 1.25, 2.5, 0.12 * Math.PI, 0.76 * Math.PI);
  const pos = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, 0.5 + pos.getX(i) / (2 * headR), 0.5 + pos.getY(i) / (2 * headR));
  }
  const m = new THREE.MeshBasicMaterial({ map: face.texture, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const mesh = new THREE.Mesh(g, m);
  mesh.name = 'faceShell';
  mesh.renderOrder = 2;
  return mesh;
}
