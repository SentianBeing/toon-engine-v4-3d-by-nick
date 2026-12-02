// Side HUD timeline: a small card on the right edge that tracks the stakes (counters, bars, scoreboard).
// Runs on global time across shot cuts, so it slides in once per segment. Used sparingly.
export function makeHud(O, H) {
  const { T, E, word } = H, cl = (x) => Math.max(0, Math.min(1, x));
  const cup = (you, champ = false) => ({ title: 'SENIOR CUP', icon: '🏆', rows: [
    { label: 'You', text: '🏆'.repeat(you) + '▫️'.repeat(3 - you) }, { label: 'Mason', text: '▫️▫️▫️' }, ...(champ ? [{ big: 'CHAMPION' }] : [])] });
  const segs = [
    // the pillow, five grabs
    [() => T('M081'), () => E('M084') + 0.8, (t) => { const n = t > T('M084') ? 5 : t > T('M083') ? 4 : t > T('M082') ? 3 : t > T('M081') + 0.4 ? 2 : 1;
      return { title: 'PILLOW GRABS', icon: '🛏️', rows: [{ label: 'Attempts', val: n, max: 5, vtxt: `${n} / 5`, color: '#ff9ab0' }, { label: 'Pillow moved', text: '0 cm' }] }; }],
    // game one: the scavenger hunt
    [() => T('M092'), () => E('M102') + 1.2, (t) => {
      const found = 20 * cl((t - T('M098')) / (E('M099') - T('M098') + 0.6)), mins = Math.round(38 * cl((t - T('M092')) / (T('M100') + 0.4 - T('M092'))));
      const rows = [{ label: 'Your team', val: found, max: 20 }, { label: 'Time', text: `${mins} min` }];
      if (t > T('M101')) rows.push({ label: 'Camp record', text: '3 h 00 min' });
      if (t > T('M102')) rows.push({ label: "Mason's team", val: 11, max: 20, color: '#e2493c', vtxt: '11 / 20' });
      return { title: 'SCAVENGER HUNT', icon: '🗺️', rows }; }],
    [() => T('M103'), () => E('M104') + 0.4, () => cup(1)],
    // game two: capture the flag
    [() => T('M138'), () => E('M143') + 0.4, (t) => { const g = t > T('M141') ? 0 : t > T('M140') + 0.8 ? 2 : 3;
      return { title: 'CAPTURE THE FLAG', icon: '🚩', rows: [{ label: 'Guards on the flag', val: g, max: 3, vtxt: `${g} / 3`, color: '#e2493c' },
        { label: 'Mason', text: t > T('M140') ? 'chasing Theo 🏃' : 'guarding it' }, { label: 'Flag', text: t > word('M142', 'take') ? '✅ yours' : 'hollow tree' }] }; }],
    [() => T('M144'), () => E('M146'), () => cup(2)],
    // game three: Mafia
    [() => T('M178'), () => E('M201') + 0.6, (t) => {
      const out = [t > T('M184'), t > T('M187'), t > T('M201')], left = out.filter(x => !x).length;
      const players = t > T('M201') ? 4 : t > T('M191') ? 5 : t > T('M187') ? 10 : t > T('M184') ? 11 : 12;
      const rows = [{ label: 'Mafia (Zoe saw)', text: `${left} left`, pips: [['Kayla', out[0]], ['Tyler', out[1]], ['Mason', out[2]]] }, { label: 'Players left', text: String(players) }];
      if (t > T('M173') && t > T('M193')) rows.push({ label: 'You accused Mason', text: '0 times' });
      return { title: 'MAFIA · FINALE', icon: '🎭', rows }; }],
  ];
  return {
    update(t) {
      for (const [a, b, f] of segs) { const t0 = a(), t1 = b(); if (t >= t0 && t < t1) { O.hudSet(f(t), t, t0, t1 - 0.3); return; } }
    },
  };
}
