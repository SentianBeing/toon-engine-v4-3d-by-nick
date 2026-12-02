// close-up face stills (girl by default) for checking eyes against the reference
export default async function (studio, a = {}) {
  studio.setBackground('warm'); const f = studio.final?.uniforms; if (f?.uGrain) f.uGrain.value = 0;
  const list = a.list || ['r_neutral', 'r_noWay', 'r_ringO', 'r_content', 'r_giggle', 'r_sweet'];
  const VW = innerWidth, VH = innerHeight, cols = a.cols || 3, rows = Math.ceil(list.length / cols), tw = Math.floor(VW / cols), th = Math.floor(VH / rows);
  const out = document.createElement('canvas'); out.width = VW; out.height = VH; const o = out.getContext('2d'); o.fillStyle = '#151a2e'; o.fillRect(0, 0, VW, VH);
  const THREE = await import('three');
  const ch = studio.add(a.who || 'girl', (a.who && a.who !== 'girl') ? { id: 'g' } : { id: 'g', hair: 'softBangs', colors: { hair: '#2e2346', top: '#e8dcc0' } }); ch.anim = null; ch.root.rotation.y = a.ry ?? -0.12;
  studio.renderer.setSize(tw, th, false); studio.composer.setSize(tw, th); studio.camera.aspect = tw / th;
  for (let i = 0; i < list.length; i++) {
    ch.setExpression(list[i]); ch.face.tick?.(0, true);
    ch.root.updateMatrixWorld(true); const h = new THREE.Vector3(); ch.J.head.getWorldPosition(h); h.y += 0.42;
    studio.setCamera({ pos: [h.x + 0.2, h.y - 0.02 + (a.up || 0), h.z + (a.dist || 1.75)], target: [h.x, h.y - 0.05, h.z], fov: 28 });
    studio.render(0);
    o.drawImage(studio.renderer.domElement, 0, 0, tw, th, (i % cols) * tw, Math.floor(i / cols) * th, tw, th);
    o.fillStyle = '#ffd23f'; o.font = 'bold 22px Arial'; o.fillText(a.short ? list[i].replace(/^[gr]_/, '') : list[i], (i % cols) * tw + 10, Math.floor(i / cols) * th + 28);
  }
  out.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:100'; document.body.appendChild(out);
}
