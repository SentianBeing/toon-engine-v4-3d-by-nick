// debug: what does the whisper extra's face actually hold at 'stops'?
export default async function (studio, a = {}) {
  const E = await import('../episodes/yandere_hook3.js'), S = E.SHOT_LIST, s = S.find((x) => x.id === 'stops'), T = s.t0 + 0.7 * (s.t1 - s.t0);
  let first = true; for (let t = T - 1.0; t <= T; t += 1 / 24) { await E.default(studio, { t, frame: first ? 0 : 1, warm: first ? 6 : 1 }); first = false; }
  for (const c of Object.values(studio.characters)) { if (!c.isExtra || !c.root.visible || Math.abs(c.root.position.x) > 20) continue;
    console.log('CHECK', c.root.position.x.toFixed(1) + ',' + c.root.position.z.toFixed(1), 'react=' + c.__react, 'expr=' + c.expression, 'ovr=' + c._ovr, 'state.eyes=' + c.face?.state?.eyes, 'mouth=' + c.face?.state?.mouth, 'A.L=' + c.face?.A?.L?.shape + '/' + (c.face?.A?.L?.big ?? '') , 'anim=' + !!c.face?.style?.anim, 'mo=' + c.face?.mouthOverride); }
}
