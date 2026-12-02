export default async function (studio, a) {
  const E = await import(`../episodes/${a.ep}.js`); let first = true; const seen = []; let prev = {};
  for (let t = 0; t < E.TOTAL; t += 1 / 8) { await E.default(studio, { t, frame: first ? 0 : 1, warm: 1 }); first = false;
    for (const [k, c] of Object.entries(studio.characters)) { if (c._ovr && prev[k] !== c._ovr) seen.push(`${t.toFixed(1)}s ${k}:${c._baseExpr}->${c._ovr}`); prev[k] = c._ovr; } }
  console.log('REACT ' + a.ep + ' ' + seen.length + ' | ' + seen.slice(0, 14).join(' ; '));
}
