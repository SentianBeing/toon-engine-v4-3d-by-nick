// print the shot id at given times: '{"q":{"yandere_p5":[13.05,30.45]}}'
export default async function (studio, a) {
  for (const [ep, ts] of Object.entries(a.q)) { const E = await import(`../episodes/${ep}.js`), S = E.SHOT_LIST;
    for (const t of ts) { const s = S.find((s) => t >= s.t0 && t < (s.t1 ?? 1e9)) || S.filter((s) => s.t0 <= t).pop(); console.log('AT', ep, t, s?.id, s?.t0?.toFixed(2), (s?.t1 ?? 0).toFixed?.(2)); } }
}
