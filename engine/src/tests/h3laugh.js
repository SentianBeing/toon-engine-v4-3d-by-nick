export default async function (studio, a = {}) {
  const E = await import('../episodes/yandere_hook3.js');
  const ids0 = Object.keys(studio.characters).length;
  await E.default(studio, { t: 0.5, frame: 0, warm: 6 });
  const n = studio.characters.nick;
  console.log('CHECK after f0', n.expression, 'chars', ids0, '->', Object.keys(studio.characters).length, 'nickCount', Object.values(studio.characters).filter((c) => c.id === 'nick').length);
  const sc = []; studio.scene.traverse((o) => { if (o.userData?.charId === 'nick' || o.name === 'nick') sc.push(o.uuid); }); console.log('CHECK scene nick objs', sc.length);
}
