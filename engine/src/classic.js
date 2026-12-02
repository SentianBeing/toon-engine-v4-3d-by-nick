// HOUSE STYLE preset ("classic mode") - import this FIRST in every new episode module:   import '../classic.js';
// Old proportions, no sway / fidget / body emotes / auto react faces / auto-cuts / camera punch-ins / AO bake, old subtitle format.
// Same switches the s91 / yandere / hands episodes set by hand at the top of the file. Hitboxes are already off engine-wide.
globalThis.__propTweak = 0;      // old (approved) head/leg proportions
globalThis.__classic = true;     // no idle sway / fidget
globalThis.__noemote = true;     // no automatic body emotes
globalThis.__noreact = true;     // no automatic listener reaction faces
globalThis.__noautocut = true;   // camera cuts only where the episode puts them
globalThis.__nocampunch = true;  // no impact zooms
globalThis.__noao = true;        // no baked AO
globalThis.__oldfmt = true;      // subtitle format used by every published episode
export default true;
