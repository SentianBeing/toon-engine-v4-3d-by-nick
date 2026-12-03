# Cast reference

Every episode reuses these characters. Add one with `studio.add('<factory>', { id, ...options })`. An unknown name throws an error that lists every valid name.

**2 AM Hands series (Nick, Ava, Tyler, Chloe, Brad):** use `addHands(studio, key)` from `engine/src/episodes/hands_cast.js`. It holds the exact Part 1 looks; keys and personalities are in the series bible.

## Main cast (current look)
| Role | Factory + options | Notes |
|---|---|---|
| **Nick** (MC, "you") | `studio.add('mc2NoHat', { id: 'nick' })` | Brown anime hair, orange hoodie. `mc2` = same with the orange beanie. Use the lidded face set `m_lid*` (see below) |
| **Emma / Ava** (FMC, black hair) | `studio.add('girl', { id: 'emma', ...EMMA_HOODIE })` | Presets in `src/tests/s91_cast.js`: `EMMA_HOODIE` (pink zip hoodie) and `EMMA_TANK` (tank top). Hair colour `#2e2346`. Girl faces are `g_*` |
| **Ryan / Theo** (best friend) | `studio.add('theoS74', { id: 'ryan' })` | Green beanie, varsity jacket |
| **Brad** (rich rival) | `studio.add('bradS74', { id: 'brad' })` | Leather jacket, sunglasses, quiff |
| **Moms** | `studio.add('bMom', { id: 'nmom', ...NICK_MOM })`, `studio.add('bMom', { id: 'emom', ...EMMA_MOM })` | Restyled moms in `s91_cast.js`. Shirts must never be skin-coloured |
| **Background students** | `new Extras(studio, { seed, cast: [mainChars] })` from `src/env/extras.js` | Groups, walkers, `Extras.diner(...)` for tables |

Other presets from `CAST` in `src/characters/person.js`: mom, grandma, brandon, priest, pizza, mcMom, priya, theo, nina, chloe, gupta, sister, mcGlow, lunchLady, franklin, rival, girlBlonde, girlVend, girlLocker, barber, jake, tanner, brooke, bMom, freshman, senior, brody, jakeDuck. There are also the factories mcTall, mc2, mcTee, jackie and nina.

## Making a new character from the girl/person base
```js
studio.add('girl', { id: 'zoe', hair: 'ponytail', outfit: 'cardiSkirt',
  colors: { hair: '#5a3a2a', top: '#c98fb0', shirt: '#cfe3d8', skirt: '#3e3550', pants: '#3e3550', shoe: '#2a2236' } });
```
- **Hair** (`girlhair.js`): longStraight, hime, wavyLong, bob, ponytail, twinTails, sideBun, plus the default softBangs.
- **Outfits** (`person.js` OUTFITS): suit, dress, cardigan, cassock, polo, hoodie, zipHoodie, knit, knitPants, pajama, puffer, flannelHoodie, denimHoodie, bomberHoodie, flannelTee, cardiSkirt, blouseCardi, blouseCardiPants, cardiPants, teeCrew, tank, henley, turtle, shirt, coat, duckCrop, vest, jacket, flannel, tee, teeSkirt, apron.
- Put a new character's spec in a `src/tests/<ep>_cast.js` file, as s91 does, and render a cast sheet before using it:
  `node tools/snap.mjs src/tests/s91_cast.js ../episodes/<Concept>/stills/CAST.png 1600 900 '{"view":"main"}'`
- Each character should differ in silhouette (height, build, hair).

## Faces
- Expressions live in `EXPRESSIONS` in `src/face.js`. Set one with `ch.setExpression('name')`.
- **Nick** (lidded eyes): m_lidNeutral, m_lidSmile, m_lidHappy, m_lidNervous, m_lidBlush, m_lidShy, m_lidFlat, m_lidTalk, m_lidPanicBlush, plus the 2026-12 set:
  - m_lidSmug, m_lidAnnoyed, m_lidAngry, m_lidSad, m_lidTeary
  - m_lidSuspicious, m_lidThinking, m_lidDetermined
  - m_lidShock, m_lidCringe, m_lidLaugh, m_lidTired
  - m_lidDeadpan (flat-line eyes)
- **Girls**: 52 `g_*` presets, for example g_smile, g_laugh, g_smug, g_sly, g_teaseWink, g_irritated, g_unimpressed, g_shy.
- Episode-specific variants go into `EXPRESSIONS` inside the episode module. `s91_hook.js` adds e_hot, e_flat and others that way.
- Avoid ring-eyed `shocked`, `stunned` and `surprised` (see CLAUDE.md).
