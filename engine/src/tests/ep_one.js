// one real frame with captions: '{"ep":"yandere_p4","t":42.0}'
export default async function (studio, a) { const P = (await import(`../episodes/${a.ep}.js`)).default; let first = true; for (let t = a.t - 1.0; t <= a.t + 1e-6; t += 1 / 24) { await P(studio, { ...a, t: Math.max(0, t), frame: first ? 0 : 1, warm: first ? 6 : 1 }); first = false; } }
