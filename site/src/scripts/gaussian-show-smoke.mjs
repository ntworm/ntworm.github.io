// Smoke of the show: a volume of points of its own next to each capture, so a
// beam of light has something to light in the air, as on a stage with haze.
// Port of the FUMACA of SplatDeck (SplatDeck docs/fumaca-tecnica.md,
// HazeVolume.ts) to the gsplat renderer of the portfolio.
//
// The points are added to the scene as a second splat object. The shader
// knows them by their transform index (1), never dims them and never undoes
// them: a point of smoke only shows the light it gathers from the beams that
// cross it, plus a faint ambient haze that is always there.

/** How many points make the smoke of one scene (the captures hold millions). */
export const SMOKE_POINTS = 45000;

/** The volume, in units of the spread of the subject around its centre. */
export const SMOKE_SHAPE = Object.freeze({ radius: 1.8, bottom: -1.0, top: 3.0 });

/** The low-discrepancy R3 sequence (Roberts 2018): even cover, no clumps. */
function r3(index) {
  const g = 1.2207440846057596;
  return [
    (0.5 + index / g) % 1,
    (0.5 + index / (g * g)) % 1,
    (0.5 + index / (g * g * g)) % 1,
  ];
}

/**
 * The points of the smoke in the local space of the capture: a round column
 * around the subject, from under it to above the lamps, so a beam is seen
 * from the lamp to the floor. Returns null without bounds.
 */
export function createShowSmokeData(bounds, focus, { up = -1, points = SMOKE_POINTS } = {}) {
  if (!bounds || !focus || !(points > 0)) return null;
  const span = [0, 1, 2].map((axis) => Math.max(bounds.max[axis] - bounds.min[axis], 0.0001));
  const toLocal = (value, axis) => bounds.min[axis] + ((value + 1) / 2) * span[axis];
  const { radius, bottom, top } = SMOKE_SHAPE;

  const positions = new Float32Array(points * 3);
  const rotations = new Float32Array(points * 4);
  const scales = new Float32Array(points * 3);
  const colors = new Uint8Array(points * 4);

  for (let index = 0; index < points; index += 1) {
    const [a, b, c] = r3(index);
    const ring = radius * Math.sqrt(a);
    const angle = b * Math.PI * 2;
    const height = bottom + (top - bottom) * c;
    const normalized = [
      focus.center[0] + Math.cos(angle) * ring * focus.spread[0],
      focus.center[1] + up * height * focus.spread[1],
      focus.center[2] + Math.sin(angle) * ring * focus.spread[2],
    ];
    for (let axis = 0; axis < 3; axis += 1) positions[index * 3 + axis] = toLocal(normalized[axis], axis);
    rotations[index * 4] = 1;
    colors.set([255, 255, 255, 255], index * 4);
  }

  // Round points about half their spacing: neighbours still overlap, so the
  // haze reads as a body, but a beam keeps a sharp edge.
  const half = [0, 1, 2].map((axis) => (focus.spread[axis] * span[axis]) / 2);
  const volume = Math.PI * radius * radius * (top - bottom) * half[0] * half[1] * half[2];
  const spacing = Math.cbrt(volume / points);
  for (let index = 0; index < points; index += 1) {
    const size = spacing * (0.45 + ((index * 0.618034) % 1) * 0.2);
    scales.set([size, size, size], index * 3);
  }

  return { count: points, positions, rotations, scales, colors, spacing };
}
