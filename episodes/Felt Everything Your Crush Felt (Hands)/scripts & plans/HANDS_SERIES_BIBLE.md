# "What If You Felt Everything Your Crush Felt?" — series bible (for Part 2)

Read this before writing or directing Part 2. It holds everything Part 1 established: story canon, characters, running gags, the threads left open, and the production kit (cast code, sets, music, sound effects).

- **Part 1 script, as published:** `Part 1 script - s74 Feel Her Feelings v3 (2 AM Hands).md` (same folder)
- **What Part 1 looks like:** `../lookbook/hands_*.jpg`, four frames from every segment of the final video
- **Part 1 timing and audio cues:** `../hands_hook/` … `../hands_p10/` (`script.json`, `timing.json`, `audio.json`)
- **Part 1 code:** `engine/src/episodes/hands_hook.js` … `hands_p10.js`; overlays in `hands_ui.js`; cast in `hands_cast.js`
- **The Part 1 video itself is not in the repo.** Ask the repo owner for the file or the YouTube link, and watch it once before writing.

---

## 1. Part 1 at a glance
**Title:** *What If You Felt Everything Your Crush Felt? (2 AM Hands)*. The final cut runs **10:52** in eleven segments, all voiced by one narrator, at natural speed.

| Segment | Starts at about | What happens |
|---|---|---|
| Hook | 0:00 | 2 AM: Nick wakes to slow, warm hands on his back. Nobody's there. It's happening to *her*. Tyler: "Bro. Why are you breathing like that?" |
| P1 | 0:59 | Back-story. Ava: lab partner, 3 AM reel buddy, has his Netflix password, his hoodie, his mom's number. "We're not dating." Tyler: "She sends you couple reels." "…Very ironically." |
| P2 | 1:46 | Her birthday wish: *"I wish someone knew exactly how I feel."* Next day: brain freeze (her slushie), stubbed toe (he falls off his chair), eyebrow threading mid-presentation ("OH MY GOD, MY FACE!"). He got a C. One-way only: he stabs himself with a fork, she feels nothing. "The saddest superpower I've ever seen." |
| P3 | 2:57 | Every night at 2 AM: the hands. Tyler's theory: "She definitely has a boyfriend." Then "It's Brad." Gym guy, big arms, "says 'protein' like it's a personality." "Brad has *hands.*" |
| P4 | 3:57 | In the lab: "So. Uh. You seeing anyone?" Ava: "Why? Jealous?" "No. Survey. For… Chemistry." "Maybe I am. Maybe I'm not." He doesn't sleep, because of *Brad*. |
| P5 | 4:40 | 2 AM gets worse: the knot in her lower back, she *melts*. He texts "who is there with you rn". Three dots. "…how do you know someone's here?" He throws the phone. Tyler, half asleep: "Was it Brad?" |
| P6 | 5:20 | Morning: Ava outside his dorm in his hoodie. "Talk." He confesses everything (polaroid recap). She pinches her arm and he yelps. Her evil realisation: "So I can do whatever I want." "Ava. I don't like that face." "This is just my face." |
| P7 | 6:24 | "Who the hell is Brad?" She laughs so hard she sits on the steps. "Nick. It's *Chloe.*" Her roommate, a massage-therapy student with a final practical next week, practising after her shift. No boyfriend. No Brad. Tyler: "Bro, I can't believe I hated that man for nothing." |
| P8 | 7:39 | The tables turn. "You thought I had a boyfriend. And you felt *all* of it." "Were you jealous, Nick?" "No." "Your ears are red." "It's cold." "It's eighty degrees." She leans in: **"Cute."** and walks off swinging her bag. |
| P9 | 8:20 | Ava goes to war (a war-movie montage parody): an ice cube on her neck in the library, tickling her own foot during his presentation, a finger across her collarbone in the quiet lecture ("I need water"). Tyler: "is it brad". **"THERE IS NO BRAD"**, and Brad strolls past waving. |
| P10 | 9:15 | 1 AM texts: "chloe's out tonight", "i'm about to take a bath. a long one.", "with that lavender oil you like so much", "goodnight nick 😘". He feels warm water rising, then **her heart racing** while she's just lying there, *thinking*. "can u feel that?" "…what are you thinking about?" "wouldn't you like to know 😏". Tyler: "Bro. Is it Brad?" "THERE. IS. NO. BRAD." He pulls the blanket over his head, his heart racing as fast as hers. CTA: *"let us know if you want part two."* |

## 2. Canon (don't break these)
- **The power:** since Ava's birthday wish, Nick feels everything Ava physically feels: pain, cold, touch, warmth, and her heartbeat. That last one is how he "hears" her feelings.
- **One-way only:** Ava feels nothing of Nick's. That was tested with a fork, and Tyler watched.
- **Ava knows.** She tested it with a pinch, and she now uses it on purpose to tease him.
- **No boyfriend.** The 2 AM hands were Chloe practising massage. Brad is real but "just not involved".
- **Setting:** **Westbrook University**. They're college students, never high school. If a dorm sign is shown, it reads "WESTBROOK HALL · STUDENT DORMITORY" (never "University" on the dorm). Nick and Tyler share a dorm room; Ava rooms with Chloe.
- **Names:** the MC is **Nick** everywhere (voice, subtitles, phone texts, signs). The Part 1 draft said "Nate", and old code ids (`nateN`, `nateD`) are the same person.
- **Relationship at the end:** not dating, and nobody has confessed. But she called him "Cute.", and her heart races when she thinks about him. Both know something's there.

## 3. Characters
| Who | Personality and voice | Look (code key in `hands_cast.js`) |
|---|---|---|
| **Nick** (MC, "you") | Deadpan, flustered, in denial ("We're not"), a terrible liar ("Survey. For… Chemistry."), sleep-deprived, feels everything. | Brown anime hair, no beanie. Orange hoodie at night (`nickNight`), blue hoodie by day (`nickDay`) |
| **Ava** (crush) | Playful, teasing, mischievous; her "evil face" is not just her face. Eats his fries, wears his hoodie, texts at 1 AM. Secretly into him. | Black/indigo hair. `avaHoodie` (his orange hoodie), `avaPink`, `avaLab`, `avaTee`, `avaBath` |
| **Tyler** (Nick's roommate) | Every line starts with "Bro." Conspiracy theorist, obsessed with Brad, comments from his bed half asleep, eats chips. | `tyler` (dot eyes, slate-blue tee) |
| **Chloe** (Ava's roommate) | Massage-therapy student; final practical "next week"; works night shifts; lavender oil. | `chloe` (dark top, the 2 AM silhouette), `chloeTeal` (revealed) |
| **Brad** | The gym guy. Big arms, "protein" as a personality, *has hands*. Totally innocent, waves at everyone. | `brad` (red tee, blonde quiff, big build) |
| Professor, classmates | Background for class gags | `prof`, `crossGuy`, `threader` |

## 4. Running gags and callbacks (the audience expects these)
- **"Bro. Is it Brad?"** → **"THERE IS NO BRAD."** It escalates every time, and Brad keeps innocently showing up.
- Tyler's "Bro." openers and his half-asleep comments from the other bed.
- Ava's **evil face** / "This is just my face."
- **"Your ears are red." / "It's cold." / "It's eighty degrees."**, and **"Cute."**
- Ava wearing **Nick's orange hoodie**. She has his Netflix password and his mom's phone number.
- The **feel-it slapstick**: whatever happens to her hits him at the worst possible moment (presentations, lectures, the library).
- Phone texts at 1–2 AM: three dots that appear and disappear; "wouldn't you like to know 😏".
- Lavender oil. Chloe's 2 AM practice sessions.

## 5. Threads Part 1 left open (things a Part 2 can pay off)
1. **What was Ava thinking in the bath?** Her heart was racing. Nobody has said it out loud.
2. **The confession.** They're "so not" dating, but "Cute." happened. Who cracks first?
3. **The wish itself:** *"I wish someone knew exactly how I feel."* So far it's only physical, plus her heartbeat. Could it become emotions? Could it flip, or become two-way?
4. **Chloe's final practical "next week."** She needs bodies to practise on, and Nick feels every massage Ava gets.
5. **Brad.** He has never actually met Nick, and Tyler hated him for nothing. He waved in P9.
6. **Ava's war** (ice cube, tickle, collarbone): it was "the next few days". Escalation, or Nick fighting back with no way to make her feel anything.
7. The Part 1 ending asked viewers *"what's the first thing you'd want to find out?"* Part 2 can open on that.

## 6. How Part 1 looks and moves (the series' visual identity)
- **Feel-transfer grammar:** show Ava's action, then **match cut** to Nick in the same framing reacting. Examples: a heartbeat pulse on his chest, translucent warm water rising over him in bed, a full-body shiver from her ice cube, steam and blush.
- **Phone overlays:** DM threads with typing dots, red caps bubbles for "THERE IS NO BRAD", reels and memes, story posts (`hands_ui.js`).
- **Polaroid recaps** (P6) and **stamped mission cards** (P9) for montages.
- **Tyler in bed** as the comedy button at the end of 2 AM scenes.
- Night scenes are blue-dark dorm with a warm lamp; days are a bright campus.

**Which Part 1 module to copy from** (copy the set-up and staging; follow today's rules in §9):

| Scene type | Copy from | Sets (builders) |
|---|---|---|
| 2 AM dorm, both beds, blanket, Tyler | `hands_hook.js`, `hands_p5.js`, `hands_p10.js` | `buildDorm(0)` in `env/dorm.js` |
| Ava's room / Ava in bed | `hands_p3.js`, `hands_p5.js` | `buildAvaRoom(x)` in `env/dorm.js` |
| Ava's bath | `hands_p10.js` | `buildAvaBath` in `env/hands_sets.js` |
| Phone DM beats | `hands_p5.js` (typing), `hands_p10.js` (full thread), `hands_p9.js` (Tyler DMs) | `makeHandsUI()`: `ui.thread`, `ui.phone`, `ui.hide` |
| Chem lab | `hands_p1.js`, `hands_p4.js` | `buildLab` in `env/lab.js` |
| Campus, cafeteria, classroom (with crowds) | `hands_p1.js`, `hands_p2.js` | `buildWBCampus(x, { school: 'WESTBROOK UNIVERSITY' })`, `buildWBCafeteria`, `buildWBClassroom` |
| Pain / mishap slapstick | `hands_p2.js` | `buildBathroom`, `buildBrowBar` |
| Brad fantasy at the gym | `hands_p3.js` | `buildWeightRoom`, `dumbbell`, `shakerProp` |
| Dorm hallway / his door ("Talk.") | `hands_p6.js` | `buildDorm(0)` |
| Outside on the steps, talking scenes | `hands_p7.js`, `hands_p8.js` | `buildBleachers` in `env/hands_sets.js` (`buildDormExterior` is the older steps set with the same geometry) |
| Montage (library, lecture, war room) | `hands_p9.js` | `buildLibrary`, `buildLectureHall`, `buildRestroom`, `warBoard`, `fountainProp` in `env/hands_campus.js` |

Sets sit side by side on the x axis: dorm at 0, Ava's room at 80, lab at 160, campus at 240, cafeteria at 320. Each module defines its own offsets at the top.

## 7. Music: the series themes (`engine/assets/music/hands/*.mp3`)
Use them in `audio.json` as `"file": "music/hands/D_sultry.mp3"`. Level references are in the Part 1 `audio.json` files; keep the music low under the voice.

| Cue | Length | Used for |
|---|---|---|
| `A_2am_tiptoe` | 39 s | Suspicious 2 AM tiptoe; 1 AM texts |
| `B_heartrace` | 17 s | Heart racing (his and hers) |
| `C_hush` | 13 s | Hush: nobody's there, "he prays", "just lying there, thinking" |
| `D_sultry` | 24 s | Cheeky-suspicious: "it's happening to her", lavender oil, warm water |
| `E_tyler` | 7 s | Tyler comedy button |
| `G_besties` | 42 s | Besties montage, playful flirting, she bursts out laughing |
| `I_tyler` | 19 s | Tyler's theories and interrogations |
| `J_button` | 10 s | Notification button |
| `K_wish` | 28 s | Music-box waltz: the wish, the Chloe reveal, the outro question |
| `L_mishaps` | 37 s | Comic mishaps march (drops out on every pain hit) |
| `M_deal` | 34 s | The one-way deal |
| `N_sad` | 8 s | Sad bassoon button |
| `Q_brad` | 17 s | Brad's hero theme ("Brad has hands", "is it Brad") |
| `S_morning` | 11 s | Morning, door swings open |
| `T_villain` | 42 s | Ava's villain turn, the evil grin |
| `U_sting` | 7 s | Sting ("not just her face") |
| `V_tease` | 25 s | Cat and mouse, "can u feel that", the dots |
| `W_stroll` | 17 s | She strolls off; robot walk out |
| `X_march` | 32 s | War montage march |
| `Y_fanfare` | 6 s | Mission-card fanfare |

To write a new cue in the same palette, see `engine/tools/compose_hands*.py` (FluidSynth + `models/sf2/GeneralUser-GS.sf2`).

## 8. Signature sound effects (Mixkit ids, downloaded on first mix)
| File | Sound / used for |
|---|---|
| `sfx/mixkit/490.wav` | Her heartbeat; the camera pulse; "then you feel it" |
| `sfx/mixkit/495.wav` | Heartbeat under the typing dots |
| `sfx/mixkit/1490.wav` | Tiny whoosh, throw |
| `sfx/mixkit/2357.wav` | Message sent ("THERE IS NO BRAD"), story opens |
| `sfx/mixkit/2356.wav` | Her reply, notification |
| `sfx/phone_buzz.wav` | Phone buzz (bzzt) |
| `sfx/mixkit/3081.wav` | Dorm room tone (evening / 2 AM) |
| `sfx/mixkit/1070.wav` | Clock ticking at 2 AM |
| `sfx/mixkit/2150.wav` | Punch / stamp ("THERE IS NO BRAD" punch, C stamp) |
| `sfx/mixkit/1898.wav` | Blanket over his head, sits up |
| `sfx/mixkit/2167.wav` | Polaroid slap, finger snap |
| `sfx/mixkit/1325.wav` | Bath water, tap, splash |
| `sfx/mixkit/3179.wav` | Lavender drop |
| `sfx/mixkit/1458.wav` | Steam |
| `sfx/mixkit/870.wav`, `871.wav` | Sparkle (the wish, the wink, Brad's mirror sparkle) |
| `sfx/mixkit/966.wav`, `967.wav` | His gasp / her gasp |
| `sfx/mixkit/1010.wav` | His yelp (pinch) |
| `sfx/mixkit/2244.wav` | Tyler's chips, fries crunch |
| `sfx/mixkit/1927.wav` | A single awkward cricket |
| `sfx/mixkit/429.wav`, `444.wav` | Class laughs; chatter (party, lab, cafeteria) |
| `sfx/mixkit/2925.wav` | Bubble pop (Tyler's snot bubble) |
| `sfx/mixkit/2472.wav` | Morning or sunset birds |
| `synth:tick`, `synth:pop`, `synth:whoosh` | Built into the mixer: typing ticks, UI pops |

## 9. What changed since Part 1 (today's rules win)
Part 1 was made on Nov 26–27, before some house rules existed. For Part 2, follow the repo's `CLAUDE.md`:

| In Part 1 | In Part 2 |
|---|---|
| Nick's faces used white ring eyes a lot | **Lidded set** (`m_lid*`, including `m_lidShock`, `m_lidCringe`, `m_lidDeadpan`); ring eyes for at most one deliberate beat |
| Dialogue subtitles had no quotes | Dialogue in **“curly quotes”**, narration without |
| Whip transitions, snap and punch-in zooms | **Classic mode** (`import '../classic.js'`): no impact zooms or auto-cuts. Do the comedy with cuts, faces and acting |
| Hands re-solved by IK every frame | Held props **solved once and locked** (no elbow shiver) |
| Narrator **Mark** (`UgBBYS2sOqTuMpoF3BR0`) for every voice | **Daniel** for every voice (house rule, unless the repo owner decides otherwise) |
| Original outfits | Today's approved look (style v2: inked clothes) |

## 10. Starting Part 2 (checklist)
1. Read this bible, watch Part 1, and render the cast sheet (from `engine/`):
   `node tools/snap.mjs src/tests/hands_cast_sheet.js "../episodes/Felt Everything Your Crush Felt (Hands)/stills/HANDS_CAST_main.png" 1600 900 '{"view":"main"}'`
   (also `"looks"` and `"support"`)
2. Write the Part 2 script. Save it here as `Part 2 script.md`.
3. Plan it in `HANDS2_PLAN.md`, next to this file: beats per segment, sets (from §6), cast keys (from §3), music cues (from §7). Get it approved.
4. Use episode ids **`hands2_hook`, `hands2_p1`, `hands2_p2`, …**, with modules of the same name in `engine/src/episodes/`. Scaffold each one with:
   `python tools/new_episode.py "Felt Everything Your Crush Felt (Hands)" hands2_hook "<path to Part 2 script.md>"`
5. In every module:
   ```js
   import '../classic.js';
   import { addHands } from './hands_cast.js';
   const nick = addHands(studio, 'nickNight', { id: 'nick' }), tyler = addHands(studio, 'tyler'), ava = addHands(studio, 'avaHoodie', { id: 'ava' });
   ```
6. Then follow the normal workflow in `CLAUDE.md`: voice cost first, timing, stills, 360p, A/V sync check, 1080p.
