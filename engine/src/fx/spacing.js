// Spacing check (2026-11-28): lists pairs of visible standing characters closer than `min` (body centres, metres).
// Used by the still sheets to flag huddles before anything is rendered. Seated neighbours (bench) are allowed closer.
export function spacingReport(studio, { min = 1.25, seated = 0.85 } = {}) {
  const cs = Object.values(studio.characters).filter((c) => c.root.visible), bad = [];
  for (let i = 0; i < cs.length; i++) for (let j = i + 1; j < cs.length; j++) {
    const a = cs[i].root.position, b = cs[j].root.position, d = Math.hypot(a.x - b.x, a.z - b.z);
    const sit = (cs[i].rootY || 0) > 0.05 || (cs[j].rootY || 0) > 0.05 || (cs[i].rootY || 0) < -0.05 || (cs[j].rootY || 0) < -0.05;
    if (d < (sit ? seated : min)) bad.push([cs[i].name || cs[i].id, cs[j].name || cs[j].id, +d.toFixed(2)]);
  }
  return bad;
}
