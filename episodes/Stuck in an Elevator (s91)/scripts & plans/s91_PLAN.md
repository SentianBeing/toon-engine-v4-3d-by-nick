# s91 - What If You Got Stuck in an Elevator With Your Crush for 24 Hours? (plan, 2026-12-02)

Script: `s91 - Stuck in an Elevator (script).md` (same folder).
Cast sheets: `../stills/S91_CAST_main.png` and `../stills/S91_CAST_support.png`.
Code: `engine/src/tests/s91_cast.js`. The cast specs live here and get reused by the episode files.

## House rules for this episode
- **Classic mode.** No sway, fidget, emotes, beats, react faces, auto-cuts, impact zooms or AO bake. Old proportions (`__propTweak = 0`). No hitboxes.
- **Elbows.** The new elbow fix is on by default.
- **Framing.** Reference framing: chest-height camera, 3/4 speakers, over-the-shoulder shots with depth of field. Camera on the speaker; no interruptions; heads never cut off; no looking into the lens.
- **Faces.** No ring-eyed shock. Use Nick's lidded set, including the new deadpan / shock / cringe / smug.
- **Hands.** Hands touch real things (face, wall, floor, notes, phone). Never floating hands. Props held with locked arms, so no elbow shiver.
- **Content.** The hook stays PG-13: the "undressing" is SOUND ONLY. The camera never shows her taking anything off. The joke is the misdirect.
- **Subtitles and music.** Dialogue subtitles in "quotes", narration without. Music low and sparse.
- **Rendering.** Renders run on the friend's PC (never the laptop). 360p review cut first, then 1080p.

## Cast
| Role | Model | Look | Voice (proposal) |
|---|---|---|---|
| **Nick** (MC, "you") | `mc2NoHat` (brown anime hair) | Orange hoodie. Under it, a tee that says **I PAUSED MY GAME TO BE HERE** (needs a tee version of Nick + a text decal) | **Daniel** (new default), narration + his lines |
| **Emma** (FMC) | `girl` = **Ava from the Hands ep** (black/indigo hair `#2e2346`, default hair + face) | Pink zip hoodie + navy pants. Hour 14+: **white tank top** (new `tank` outfit, grey neckline + hem). End: wears Nick's game tee | TBD: I'll pull 2-3 young female samples (~30 credits each) for you to pick |
| **Ryan** (best friend) | `theoS74` (the Theo model), called **Ryan** in voice/subs | Green beanie + varsity jacket | Theo's "Will" voice |
| **Nick's mom** | `bMom` (bob, blue cardigan, yellow shirt) | Holds a book-club book at the end | Warm mom voice, TBD |
| **Emma's mom** | `bMom` restyled (dark side bun, pink cardigan, mint shirt) | Holds the same book-club book | Second mom voice, TBD |
| **Security guard** | Voice only (intercom), crunching chips. Maybe one shot at the end | - | Gruff older male, TBD |
| **Maintenance guys** | 2 extras at the doors at the end | Work vests | none |

## Sets needed
1. **Elevator interior (NEW, about 70% of the episode).** Brushed-steel walls, handrail, button panel with a floor display, emergency phone/button, ceiling light panel, small fan grille.
   - Lighting states: normal (start), dark + **red emergency light** (most of it), lights blasting back on (hour 20), doors opening (hour 24).
   - Heat state (hours 12-17): sweat drops, damp hair, red-orange warmth. Faces must stay readable.
2. **Library study table.** Reuse a Westbrook room plus books, highlighters and calc notes.
3. **Dinner table at home.** Mom points her fork. Small kitchen set.
4. **Calc classroom.** Emma two rows ahead, chewing her pen.
5. **Nick's room at 1 AM.** Reuse Nick's room from the Yandere ep for the reel/text beats.
6. **Elevator lobby, ground floor (end).** Guard, two maintenance guys, Ryan, both moms holding books.
7. **2D phone overlays.** Reels, texts, battery %. Reuse the hands_ui / phone2D overlays.

## HOOK direction (script lines 3-45, about 35-40 s)
**Look.** It's hour 14: power out, the only light is the **red emergency light**, and it's oven-hot. Warm red grade with neutral fill on faces, sweat drops on both, Emma's bangs stuck to her forehead.

**Blocking.** Tight space. Nick is pressed into the back corner. Emma is standing, then sits on the floor against the side wall. Her hoodie ends up as a pink heap between them.

| # | Shot | Line / beat | Faces / acting |
|---|---|---|---|
| H1 | Cold open: black, then the red light hums on. Nick MCU in the corner, both palms up | **Nick:** "Emma, stop. Stop stop stop." | `m_lidPanicBlush`, sweat |
| H2 | Emma MCU (3/4). Hand ON her zipper pull at the collar, fanning herself with the other hand | **Emma:** "I can't take it anymore. It's coming off." | determined, flushed (no lewd framing; chest-up, ordinary) |
| H3 | Nick, OTS past Emma's shoulder | **Nick:** "You can't just—" | panicking |
| H4 | Emma, matter-of-fact. The zipper moves ~3 cm, then CUT | **Emma:** "Nick. I'd rather take this off than faint." | flat / serious |
| H5 | Nick CU: slams BOTH hands over his eyes (hands IK onto his face) | NARR: "You slam both hands over your eyes." | squeezed mouth |
| H6 | **STAY ON NICK**, eyes covered. Sound only: rustle, zipper, then a low insert of the **pink hoodie dropping onto the floor** (only her sneakers at the edge of frame) | NARR: "Rustling. A zipper. Something soft hits the floor." | Nick flinches at each sound |
| H7 | Nick, eyes still covered. Emma off-screen | **Emma (OS):** "You can look now." / **Nick:** "No." | |
| H8 | Same, tighter | **Emma (OS):** "Nick. Open your eyes." / **Nick:** "I'm good. I'll just live like this." | deadpan mouth under the hands |
| H9 | Her hands enter frame, grab his wrists (real contact) and pull them down | NARR: "She pulls your hands down herself." | |
| H10 | **Reveal**, Nick's POV: Emma standing in a plain white tank top, hoodie heap at her feet. Medium shot, head in frame | NARR: "Emma is standing there in a plain white tank top. Her hoodie is in a pile on the floor." | she stares... |
| H11 | Emma bursts out laughing | NARR: "She stares at you. Then she starts laughing." / **Emma:** "Wait. What did you think I was taking off? The *entire* thing?" | `g_laugh`, then smug grin |
| H12 | Nick | **Nick:** "No! I— I was being respectful!" | `m_lidPanicBlush` |
| H13 | Emma, sitting down against the wall | **Emma:** "Bruh. You were shaking." | smug |
| H14 | Nick, sweat drops | **Nick:** "It's a hundred degrees in here. Everyone's shaking." | `m_lidNervous` |
| H15 | Emma points at his ear | **Emma:** "Your ears are red." | teasing |
| H16 | Wide two-shot, everything bathed red | **Nick:** "*Everything* is red, Emma. We're in an oven." | **`m_lidDeadpan`** (new flat-line eyes) |
| H17 | Wide establishing from the ceiling corner: both slumped on the floor; small "HOUR 14" tag in a corner | NARR: "It's hour fourteen. You've been stuck in this elevator since 9 PM last night." | |
| H18 | Push in on Nick, who sighs | NARR: "With the girl your mom made you tutor." | `m_lidTired` |
| H19 | Rewind effect (tape rewind back to the elevator doors closing at 9 PM), into Part 1 | NARR: "Let's back up." | |

**Why it works:** the hook sells a "sus" premise purely through sound and Nick's panic, then flips it into a wholesome joke. The audience is in on it the same moment Nick is. Nothing is ever shown.

## Episode parts (after the hook), rough
- **P1** Emma intro (Calc, pen, sighs) + mom at dinner.
- **P2** First session ("basically six feet"), week 3 highlighters, week 5 reels at 1 AM, the "lol", Ryan's theory.
- **P3** Friday night: elevator stops, lights out, Nick "fact-ing", guard on the intercom, the texts from Ryan and Mom.
- **P4** Inventory, then fifty-fifty in vibes + the no-cream Oreo.
- **P5** Hour 5 sleep on his shoulder. Hour 9 = black card "We don't talk about hour nine." (water bottle gag off-screen only).
- **P6** Heat: the hook catches up. Nick takes off his hoodie and reveals the game tee; "I heard a zipper."
- **P7** Phone dies, Truth game, the reels confession.
- **P8** Hour 20: the 91, the lean-in, lights blast on, headbutt.
- **P9** Doors open: moms, books, Ryan. 1 AM reel + texts, "lol.", her call. Then the CTA.

## New engine work needed
1. **Elevator set + lighting states** (red emergency light, power-on blast, doors).
2. **Nick tee variant + "I PAUSED MY GAME TO BE HERE" print.** Emma also wears it at the end.
3. **Heat FX:** sweat drops + damp hair. Subtle, no grain.
4. **Hoodie-heap prop** (pink, crumpled) + held props: granola bar, Oreo halves, calculator, water bottle, calc notes (fanning).
5. **Rewind transition** (reuse the hook5 rewind).

## Decisions for you
- Emma's voice: I'll generate samples for you to pick from.
- Ryan uses the Theo model under a new name: OK?
- Nick: no beanie (`mc2NoHat`), same as the Yandere ep. OK?
