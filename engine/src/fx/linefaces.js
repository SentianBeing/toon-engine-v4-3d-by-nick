// LINE FACES (2026-11-30): directed reaction faces, line by line (the reference changes faces almost every line).
// line id -> { character: mood }. Moods: happy laugh shy nervous ask annoyed sad shock deadpan determined love proud smug.
// Applied for the whole line by fx/beats.js on top of the scene's own face (never over yandere / evil / sleep / kiss faces).
// Line ids are unique per part (P = part 1, Q = 2, R = 3, S = 4, T = 5, U = 6, V = 7, W = 8, X = 9).
export const LINE_FACES = {
  // ---- part 1
  P02: { mia: 'happy' }, P03: { mia: 'proud' }, P04: { mia: 'happy' }, P05: { mia: 'proud' }, P06: { nick: 'nervous' }, P07: { nick: 'deadpan' },
  P08: { nick: 'happy' }, P09: { mia: 'laugh', nick: 'shy' }, P10: { nick: 'deadpan' }, P11: { nick: 'love' }, P12: { nick: 'love' }, P13: { nick: 'deadpan' },
  P14: { friend: 'ask' }, P15: { friend: 'ask' }, P16: { mia: 'happy' }, P17: { friend: 'deadpan', nick: 'sad' }, P18: { nick: 'nervous' }, P19: { nick: 'determined' },
  P20: { nick: 'nervous' }, P21: { mia: 'happy' }, P22: { nick: 'deadpan' }, P23: { theo: 'deadpan' }, P24: { theo: 'smug' }, P25: { nick: 'annoyed' }, P26: { theo: 'smug' },
  // ---- part 2
  Q02: { nick: 'determined' }, Q03: { nick: 'nervous' }, Q04: { mia: 'laugh', nick: 'sad' }, Q05: { nick: 'deadpan' }, Q06: { nick: 'deadpan' }, Q07: { nick: 'deadpan' },
  Q08: { nick: 'deadpan' }, Q09: { nick: 'sad' }, Q10: { nick: 'sad' }, Q11: { nick: 'nervous' }, Q12: { nick: 'ask' }, Q13: { old: 'deadpan' }, Q14: { old: 'smug' },
  Q15: { nick: 'ask' }, Q20: { nick: 'ask' }, Q21: { old: 'deadpan' }, Q22: { nick: 'deadpan' }, Q23: { old: 'smug' }, Q24: { old: 'smug' }, Q25: { old: 'smug', nick: 'deadpan' },
  // ---- part 3
  R01: { nick: 'laugh' }, R02: { nick: 'nervous' }, R03: { nick: 'sad' }, R04: { nick: 'determined' }, R05: { nick: 'love' }, R07: { nick: 'ask' }, R08: { nick: 'deadpan' },
  R09: { nick: 'sad' }, R18: { nick: 'nervous' }, R21: { nick: 'ask' }, R22: { nick: 'shock' }, R26: { nick: 'deadpan' }, R29: { nick: 'nervous' },
  // ---- part 4
  S02: { nick: 'shock' }, S03: { nick: 'shy' }, S05: { nick: 'ask' }, S09: { nick: 'shy' }, S11: { nick: 'shy' }, S12: { theo: 'shock' }, S15: { brad: 'ask' },
  S16: { brad: 'shock' }, S17: { brad: 'smug' }, S18: { nick: 'shy' }, S19: { theo: 'deadpan' }, S20: { theo: 'smug' }, S21: { nick: 'smug' }, S22: { theo: 'shock' },
  S23: { theo: 'nervous' }, S24: { nick: 'deadpan' }, S25: { theo: 'nervous' },
  // ---- part 5
  T01: { nick: 'happy' }, T02: { mia: 'laugh', nick: 'happy' }, T03: { mia: 'laugh', nick: 'smug' }, T04: { nick: 'shy' }, T05: { nick: 'proud' }, T06: { nick: 'deadpan' },
  T07: { nick: 'happy' }, T08: { nick: 'nervous' }, T09: { nick: 'nervous' }, T10: { nick: 'nervous' }, T12: { nick: 'deadpan' }, T13: { nick: 'shy' }, T14: { prof: 'nervous' },
  T15: { nick: 'nervous' }, T16: { prof: 'nervous' }, T17: { nick: 'sad' }, T18: { nick: 'nervous' }, T21: { nick: 'shock' },
  // ---- part 6
  U01: { nick: 'nervous' }, U03: { nick: 'nervous' }, U04: { nick: 'nervous' }, U05: { nick: 'shock' }, U06: { nick: 'shock' }, U08: { nick: 'annoyed' }, U10: { guy: 'shock' },
  U11: { theo: 'happy' }, U12: { theo: 'nervous' }, U14: { theo: 'nervous' }, U15: { nick: 'deadpan' }, U16: { theo: 'nervous' }, U17: { nick: 'deadpan' }, U18: { theo: 'shock' },
  U22: { nick: 'nervous' }, U23: { nick: 'nervous' },
  // ---- part 7
  V01: { nick: 'ask' }, V02: { nick: 'ask' }, V03: { nick: 'nervous' }, V04: { nick: 'nervous' }, V05: { nick: 'ask' }, V07: { nick: 'shock' }, V09: { nick: 'nervous' },
  V10: { nick: 'nervous' }, V11: { nick: 'ask' }, V12: { nick: 'nervous' }, V13: { nick: 'nervous' }, V14: { nick: 'shock' }, V15: { nick: 'nervous' },
  // ---- part 8
  W01: { nick: 'determined' }, W03: { nick: 'deadpan' }, W06: { nick: 'determined' }, W07: { nick: 'shock' }, W09: { nick: 'annoyed' }, W10: { nick: 'annoyed' },
  W12: { nick: 'ask' }, W14: { nick: 'shock' }, W16: { nick: 'sad' }, W17: { nick: 'sad' }, W18: { nick: 'shock' }, W20: { nick: 'nervous' },
  // ---- part 9
  X01: { nick: 'determined' }, X02: { nick: 'determined' }, X03: { old: 'smug' }, X04: { old: 'smug' }, X05: { theo: 'ask' }, X06: { nick: 'determined', theo: 'ask' },
  X07: { theo: 'happy' }, X08: { nick: 'annoyed' }, X09: { theo: 'nervous' }, X10: { theo: 'determined' }, X12: { nick: 'shock', theo: 'shock' }, X14: { nick: 'nervous' },
  X15: { nick: 'shock' }, X18: { nick: 'nervous' }, X20: { theo: 'nervous' },
};
