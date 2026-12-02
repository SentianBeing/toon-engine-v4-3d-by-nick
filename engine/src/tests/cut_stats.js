export default async function (studio, a) {
  const out = [];
  for (const ep of a.eps) { const E = await import(`../episodes/yandere_${ep}.js`), S = E.SHOT_LIST, T = E.TOTAL;
    const src = await (await fetch(`/src/episodes/yandere_${ep}.js`)).text(); const m = src.match(/const SPLITS = (\{[^\n]*\});/);
    let extra = 0; if (m) { try { const sp = Function('return ' + m[1])(); for (const v of Object.values(sp)) extra += v.filter((x) => x[0] > 0).length; } catch (e) {} }
    const durs = S.map((s, i) => (s.t1 ?? S[i + 1]?.t0 ?? T) - s.t0).sort((x, y) => x - y), n = S.length + extra;
    out.push(`${ep}: ${(T).toFixed(0)}s, ${n} shots, ${(n / T * 60).toFixed(1)} cuts/min, median ${durs[Math.floor(durs.length / 2)].toFixed(2)}s, longest ${durs[durs.length - 1].toFixed(1)}s`); }
  console.log('STATS\n' + out.join('\n'));
}
