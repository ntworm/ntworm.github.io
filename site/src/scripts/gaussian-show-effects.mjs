// Effects of the INTER:AKT panel (fixed light, directional lights, glitch,
// fog, depth zones) ported to the portfolio's gsplat renderer. They run one at
// a time, in a loop, on top of the existing camera and particle autopilots.
//
// Everything works in the same normalised space as the particle effects: the
// bounds of the capture mapped to [-1, 1]. The effects only change the colour
// and the position of the splats the capture already has, as in the panel.
// The GLSL lives in gaussian-show-shader.mjs.

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const ease = (value) => value * value * (3 - 2 * value);

function createRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

/** A seeded Fisher-Yates shuffle. */
function shuffle(list, random) {
  const copy = [...list];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const other = Math.floor(random() * (index + 1));
    [copy[index], copy[other]] = [copy[other], copy[index]];
  }
  return copy;
}

/** A new order for the next round whose first effect is not the last one shown. */
function reshuffle(previous, random) {
  const next = shuffle(previous, random);
  if (next.length > 1 && next[0] === previous[previous.length - 1]) [next[0], next[1]] = [next[1], next[0]];
  return next;
}

function normalize(vector) {
  const length = Math.hypot(vector[0], vector[1], vector[2]) || 1;
  return [vector[0] / length, vector[1] / length, vector[2] / length];
}

const FALLBACK_FOCUS = Object.freeze({ center: [0, 0, 0], spread: [0.4, 0.4, 0.4] });

/** Samples the points of the capture in the normalised space of the bounds. */
function sampleNormalized(positions, bounds) {
  const length = Math.floor((positions?.length ?? 0) / 3) * 3;
  const stride = Math.max(1, Math.floor(length / 3 / 4000)) * 3;
  const samples = [[], [], []];
  for (let index = 0; index < length; index += stride) {
    for (let axis = 0; axis < 3; axis += 1) {
      const value = positions[index + axis];
      if (!Number.isFinite(value)) continue;
      const span = Math.max(bounds.max[axis] - bounds.min[axis], 0.0001);
      samples[axis].push(((value - bounds.min[axis]) / span) * 2 - 1);
    }
  }
  return samples;
}

const FOCUS_BINS = 14;

function neighbourhood(counts, sums, x, y, z) {
  let score = 0;
  const total = [0, 0, 0];
  for (let dx = -1; dx <= 1; dx += 1) for (let dy = -1; dy <= 1; dy += 1) for (let dz = -1; dz <= 1; dz += 1) {
    const key = ((x + dx) * FOCUS_BINS + (y + dy)) * FOCUS_BINS + (z + dz);
    score += counts[key];
    for (let axis = 0; axis < 3; axis += 1) total[axis] += sums[key * 3 + axis];
  }
  return { score, point: total.map((value) => (score > 0 ? value / score : 0)) };
}

/** The densest cell of a coarse grid, with its neighbours: where the subject is. */
function densestPoint(samples) {
  const counts = new Float32Array(FOCUS_BINS ** 3);
  const sums = new Float32Array(FOCUS_BINS ** 3 * 3);
  const cellOf = (value) => clamp(Math.floor(((value ?? 0) + 1) / 2 * FOCUS_BINS), 0, FOCUS_BINS - 1);
  for (let index = 0; index < samples[0].length; index += 1) {
    const key = (cellOf(samples[0][index]) * FOCUS_BINS + cellOf(samples[1][index])) * FOCUS_BINS + cellOf(samples[2][index]);
    counts[key] += 1;
    for (let axis = 0; axis < 3; axis += 1) sums[key * 3 + axis] += samples[axis][index] ?? 0;
  }
  let best = { score: 0, point: [0, 0, 0] };
  const inner = FOCUS_BINS - 1;
  for (let x = 1; x < inner; x += 1) for (let y = 1; y < inner; y += 1) for (let z = 1; z < inner; z += 1) {
    const around = neighbourhood(counts, sums, x, y, z);
    if (around.score > best.score) best = around;
  }
  return best.point;
}

/** Half the distance between the quartiles of one axis, kept in a usable range. */
function quartileSpread(list) {
  const sorted = [...list].sort((a, b) => a - b);
  const at = (fraction) => sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * fraction))];
  return clamp((at(0.75) - at(0.25)) / 2, 0.08, 0.7);
}

/**
 * Where the capture really is, in the normalised space of the bounds: the
 * densest point and the spread of its points. Floaters far from the subject
 * stretch the bounds, so effects placed from the bounds alone would land in
 * empty air.
 */
export function calculateShowFocus(positions, bounds) {
  if (!bounds || (positions?.length ?? 0) < 30) return { ...FALLBACK_FOCUS };
  const samples = sampleNormalized(positions, bounds);
  if (samples.some((list) => list.length < 10)) return { ...FALLBACK_FOCUS };
  return { center: densestPoint(samples), spread: samples.map(quartileSpread) };
}

export const SHOW_EFFECT_ORDER = Object.freeze(['fixed', 'spots', 'ring', 'fog', 'dissolve', 'zones', 'lines', 'expand']);

const SEGMENT_SECONDS = Object.freeze({ ring: 16, dissolve: 18, fixed: 14, spots: 36, glitch: 14, fog: 15, zones: 13, grid: 12, lines: 14, expand: 13 });
const FADE_SECONDS = Object.freeze({ ring: 2.4, dissolve: 2.4, fixed: 2.4, spots: 2.4, glitch: 3.5, fog: 3.2, zones: 2.2, grid: 2.4, lines: 2.2, expand: 2.2 });
// The rest leaves the scene to breathe: only the haze, the background layer
// and the older effects (at half force) run between two effects.
const REST_SECONDS = 14;
const START_DELAY_SECONDS = 3;

const RING_COLORS = Object.freeze([[0.25, 0.4, 1], [0.6, 0.22, 1], [1, 0.2, 0.42]]);
const ZONE_TINTS = Object.freeze([[0.2, 0.85, 1], [1, 0.62, 0.12], [1, 0.18, 0.62]]);
const FOG_COLORS = Object.freeze([[0.2, 0.34, 1], [0.55, 0.22, 0.95], [0.1, 0.8, 0.75]]);
// Three lamps hung above the subject, far apart, each with its colour. They
// take turns: one fades in, holds, fades out while the next one comes in.
const SPOT_RIGS = Object.freeze([
  { x: -1.0, z: 0.5, speed: 0.09, col: [0.12, 0.32, 1], start: 1 },
  { x: 0.9, z: -0.7, speed: -0.08, col: [0.55, 0.16, 1], start: 12 },
  { x: 0.1, z: 1.0, speed: 0.07, col: [1, 0.14, 0.3], start: 23 },
]);
const SPOT_TURN = Object.freeze({ length: 13, fade: 3.5 });

function emptyFrame() {
  return {
    effect: 'none',
    occupied: 0,
    dim: 0,
    fixedAmt: 0, fixedPos: [0, 0, 0], fixedCol: [1, 0.8, 0.55], fixedRadius: 0.8,
    spotAmt: 0, spotCone: 0.9,
    spotPosA: [0, 0, 0], spotPosB: [0, 0, 0], spotPosC: [0, 0, 0],
    spotDirA: [0, 1, 0], spotDirB: [0, 1, 0], spotDirC: [0, 1, 0],
    spotColA: [1, 0.7, 0.3], spotColB: [0.3, 0.7, 1], spotColC: [1, 0.3, 0.8],
    glitchAmt: 0, glitchTime: 0, glitchKind: 0, glitchSeed: 0,
    fogAmt: 0, fogCenter: [0, 0, 0], fogRadius: 0.7, fogCol: [0.2, 0.34, 1],
    zoneAmt: 0, zoneBand: 0, zoneTint: [0.2, 0.85, 1],
    zoneLimit: 0,
    fixedCol2: [0.1, 0.35, 1],
    ringAmt: 0, ringTime: 0, ringCol: [0.3, 0.4, 1], dissolveAmt: 0, dissolveZone: 1,
    gridAmt: 0, lineAmt: 0, linePos: 0, lineDir: [1, 0, 0], expandAmt: 0, expandR: 0,
    bgAmt: 1, frontAllow: 0, bgTime: 0, bgRayPos: [0, 0, 0], bgRayDir: [0, 1, 0], bgRayCol: [0.3, 0.42, 1],
    smokeAmt: 1, smokeAmbient: 0.015,
    focusCenter: [0, 0, 0], focusSpread: [0.4, 0.4, 0.4],
  };
}

// Attack, decay to a sustain, release: no effect ever switches on or off at once.
const DECAY_SECONDS = 1.6;
const SUSTAIN_LEVEL = 0.8;
const envelope = (effect, time) => {
  const attack = FADE_SECONDS[effect];
  const rise = time < attack ? ease(clamp(time / attack, 0, 1)) : 1 - (1 - SUSTAIN_LEVEL) * ease(clamp((time - attack) / DECAY_SECONDS, 0, 1));
  return rise * ease(clamp((SEGMENT_SECONDS[effect] - time) / attack, 0, 1));
};

/** Fills the frame of one effect. `scene` holds the focus, `up` and the state drawn when it began. */
const EFFECT_FRAMES = Object.freeze({
  fixed(frame, amount, time, scene) {
    frame.fixedAmt = amount;
    // The point light walks from one side of the people to the other: it
    // rests on a side for a while, then travels, never jumps.
    const side = Math.sin((time * 2 * Math.PI) / 9 + scene.state.phase);
    const walk = Math.sign(side) * Math.min(1, Math.abs(side) * 1.8);
    frame.fixedPos = scene.at([
      1.3 * walk,
      scene.up * 0.35,
      0.3 * Math.cos((time * 2 * Math.PI) / 13 + scene.state.phase),
    ]);
    frame.fixedCol = [0.62, 0.2, 1];
    frame.fixedCol2 = [0.1, 0.35, 1];
    frame.fixedRadius = Math.max(0.25, scene.focus.spread[0] * 1.4) + Math.sin(time * 0.4 + scene.state.phase) * 0.02;
    frame.dim = 0.45 * amount;
  },
  spots(frame, amount, time, scene) {
    frame.spotAmt = amount;
    frame.spotCone = 0.995;
    SPOT_RIGS.forEach((rig, rigIndex) => {
      const key = ['A', 'B', 'C'][rigIndex];
      const position = scene.at([rig.x, scene.up * 2.7, rig.z]);
      // Every lamp aims at the subject; the head only circles it slowly, so
      // the beam never leaves the people. Two slow sines, never a jump.
      const sweep = time * rig.speed + scene.state.phase + rigIndex * 2.1;
      const aim = scene.at([
        0.22 * Math.sin(sweep) + 0.06 * Math.sin(sweep * 2.3 + rigIndex),
        -scene.up * (0.1 + 0.08 * Math.sin(sweep * 1.3)),
        0.22 * Math.cos(sweep * 0.8 + 1.3) + 0.06 * Math.cos(sweep * 1.7),
      ]);
      frame[`spotPos${key}`] = position;
      frame[`spotDir${key}`] = normalize(aim.map((value, axis) => value - position[axis]));
      // One colour at a time: each lamp has its own turn with attack and release.
      const local = time - rig.start;
      const turn = ease(clamp(local / SPOT_TURN.fade, 0, 1)) * ease(clamp((SPOT_TURN.length - local) / SPOT_TURN.fade, 0, 1));
      frame[`spotCol${key}`] = scene.state.spotColors[rigIndex].map((value) => value * turn);
    });
    frame.dim = 0.5 * amount;
  },
  glitch(frame, amount, time, scene) {
    frame.glitchAmt = amount;
    frame.glitchTime = time;
    frame.glitchKind = scene.state.glitchKind;
    frame.glitchSeed = (scene.state.phase * 10) % 97;
  },
  fog(frame, amount, time, scene) {
    const { phase, fogColorIndex, fogZone } = scene.state;
    frame.fogAmt = amount;
    frame.fogCol = [...FOG_COLORS[fogColorIndex]];
    frame.fogCenter = scene.at([
      0.4 * Math.sin(time * 0.31 + phase),
      scene.up * (0.15 + 0.15 * Math.sin(time * 0.23 + phase * 0.7)),
      0.4 * Math.cos(time * 0.27 + phase),
    ]);
    frame.fogRadius = clamp(scene.focus.spread[0] * 2.4, 0.35, 0.65);
    frame.zoneLimit = fogZone;
    frame.dim = 0.25 * amount;
  },
  grid(frame, amount) {
    frame.gridAmt = amount;
    frame.dim = 0.2 * amount;
  },
  lines(frame, amount, time, scene) {
    const angle = scene.state.phase;
    frame.lineAmt = amount;
    frame.lineDir = [Math.cos(angle), 0.25 * Math.sin(angle * 2), Math.sin(angle)];
    frame.linePos = -2.6 + (time / SEGMENT_SECONDS.lines) * 6.4;
    frame.dim = 0.25 * amount;
  },
  expand(frame, amount, time) {
    frame.expandAmt = amount;
    frame.expandR = 0.1 + (time / SEGMENT_SECONDS.expand) * 3.2;
    frame.dim = 0.25 * amount;
  },
  ring(frame, amount, time, scene) {
    frame.ringAmt = amount;
    frame.ringTime = time;
    frame.ringCol = [...RING_COLORS[scene.state.tintIndex % RING_COLORS.length]];
    frame.dim = 0.3 * amount;
  },
  dissolve(frame, amount, time, scene) {
    // The zone dissolves into dust, holds, then comes back together.
    const length = SEGMENT_SECONDS.dissolve;
    frame.dissolveAmt = amount * ease(clamp(time / 5, 0, 1)) * ease(clamp((length - 2.5 - time) / 5, 0, 1));
    frame.dissolveZone = scene.state.dissolveZone;
    frame.dim = 0.2 * amount;
  },
  zones(frame, amount, time, scene) {
    frame.zoneAmt = amount;
    frame.zoneBand = 1.18 - clamp(time / SEGMENT_SECONDS.zones, 0, 1) * 1.4;
    frame.zoneTint = [...ZONE_TINTS[scene.state.tintIndex % ZONE_TINTS.length]];
    frame.dim = 0.3 * amount;
  },
});

/** What is drawn once, when an effect begins. */
const EFFECT_STARTS = Object.freeze({
  fog(state, random) {
    state.fogColorIndex = (state.fogColorIndex + 1) % FOG_COLORS.length;
    state.fogZone = [0, 2][Math.floor(random() * 2)];
  },
  glitch(state) {
    state.glitchKind = 1 - state.glitchKind;
  },
  zones(state) {
    state.tintIndex += 1;
  },
  ring(state) {
    state.tintIndex += 1;
  },
  spots(state, random) {
    state.spotColors = shuffle(SPOT_RIGS.map((rig) => rig.col), random);
  },
  dissolve(state) {
    state.dissolveZone = state.dissolveZone === 1 ? 2 : 1;
  },
});

/** The background layer never stops: sparks, a slow wave, a sweeping beam and a faint glitch. */
function backgroundFrame(frame, time, scene) {
  const position = scene.at([2.2 * Math.sin(time * 0.13) + 0.6 * Math.sin(time * 0.41), scene.up * 2.8, -1.2 * Math.cos(time * 0.11)]);
  const aim = scene.at([0.3 * Math.sin(time * 0.29 + 1) + 0.08 * Math.sin(time * 0.73), -scene.up * 0.1, 0.3 * Math.cos(time * 0.21) + 0.08 * Math.cos(time * 0.57)]);
  // Every 23 s the front zone opens for a moment, with its own soft envelope
  // (4 s, never a flash).
  const pulse = time % 23;
  frame.frontAllow = pulse < 4 ? Math.sin((Math.PI * pulse) / 4) ** 2 * 0.6 : 0;
  frame.bgAmt = 1 - 0.45 * frame.occupied;
  frame.bgTime = time;
  frame.bgRayPos = position;
  frame.bgRayDir = normalize(aim.map((value, axis) => value - position[axis]));
  // The background beam gives way while the lamps of the spots have their turn.
  const beam = 0.55 * (1 - 0.9 * frame.spotAmt);
  frame.bgRayCol = [0.3 * beam, 0.42 * beam, 1 * beam];
  // The haze is always there; it breathes a little, slowly.
  // The haze comes and goes in slow waves: thick for a while, then thin.
  const tide = 0.5 + 0.5 * Math.sin((time * 2 * Math.PI) / 47) * 0.7 + 0.5 * Math.sin((time * 2 * Math.PI) / 19 + 1.3) * 0.3;
  frame.smokeAmt = 0.3 + 0.7 * ease(clamp(tide, 0, 1));
  frame.up = scene.up;
  // The focus is set in every frame, the rests too: a rest with the default
  // focus moved the haze and the guard of the subject at each change of effect.
  frame.focusCenter = [...scene.focus.center];
  frame.focusSpread = [...scene.focus.spread];
  return frame;
}

/** The frame of one effect at its own time. */
function effectFrame(effect, time, scene) {
  const frame = emptyFrame();
  const amount = envelope(effect, time);
  frame.effect = effect;
  frame.occupied = amount;
  frame.focusCenter = [...scene.focus.center];
  frame.focusSpread = [...scene.focus.spread];
  EFFECT_FRAMES[effect](frame, amount, time, scene);
  return frame;
}

// Every effect at once, each on its own clock (?gsshow=all), to judge the mix.
function allEffectsFrame(clock, scene) {
  const frame = emptyFrame();
  let dim = 0;
  let occupied = 0;
  SHOW_EFFECT_ORDER.forEach((effect, index) => {
    const time = (clock + index * 5.3) % SEGMENT_SECONDS[effect];
    const amount = envelope(effect, time);
    EFFECT_FRAMES[effect](frame, amount, time, scene);
    dim = Math.max(dim, frame.dim);
    occupied = Math.max(occupied, amount);
  });
  frame.effect = 'all';
  frame.dim = dim;
  frame.occupied = occupied;
  frame.focusCenter = [...scene.focus.center];
  frame.focusSpread = [...scene.focus.spread];
  return frame;
}

/**
 * Seeded loop of effects. `sample(delta)` returns the uniforms of the current
 * frame; exactly one effect is on at a time, with a rest between two of them.
 * `up` is the sign of the vertical axis of the capture in its own space.
 */
export function createGaussianShowAutopilot(seed = 1, placement = 'hero-right', { up = -1, focus = FALLBACK_FOCUS } = {}) {
  const random = createRandom(seed);
  // Generative: every load draws its own order, and the second scene starts
  // elsewhere in it, so the two Gaussians never run the same show.
  const rotate = placement === 'section-left' ? 3 : 0;
  const shuffled = shuffle(SHOW_EFFECT_ORDER, random);
  let order = shuffled.map((_, index) => shuffled[(index + rotate) % shuffled.length]);
  const scene = {
    up,
    focus,
    at: (offset) => offset.map((value, axis) => focus.center[axis] + value * focus.spread[axis]),
    state: {
      phase: random() * Math.PI * 2, fixedPos: [0, 0, 0], fogZone: 0, tintIndex: Math.floor(random() * 3), dissolveZone: random() < 0.5 ? 1 : 2,
      spotColors: SPOT_RIGS.map((rig) => rig.col),
      fogColorIndex: Math.floor(random() * FOG_COLORS.length), glitchKind: random() < 0.5 ? 0 : 1,
    },
  };
  const loop = { index: 0, mode: 'start', elapsed: 0, forced: null, rest: REST_SECONDS }; let clock = 0;

  const begin = (effect) => {
    scene.state.phase = random() * Math.PI * 2;
    EFFECT_STARTS[effect]?.(scene.state, random, scene);
    loop.mode = 'active';
    loop.elapsed = 0;
  };

  const advance = () => {
    const waited = { start: START_DELAY_SECONDS, rest: loop.rest }[loop.mode];
    if (waited !== undefined && loop.elapsed >= waited) begin(order[loop.index]);
    else if (loop.mode === 'active' && loop.elapsed >= SEGMENT_SECONDS[order[loop.index]]) {
      loop.index = (loop.index + 1) % order.length;
      // A new round draws a new order, never repeating the effect just shown.
      if (loop.index === 0) order = reshuffle(order, random);
      loop.rest = REST_SECONDS * (0.6 + 0.8 * random());
      loop.mode = 'rest';
      loop.elapsed = 0;
    }
  };

  return {
    force(effect) {
      loop.forced = SHOW_EFFECT_ORDER.includes(effect) || effect === 'all' ? effect : null;
      (loop.forced === 'all' ? SHOW_EFFECT_ORDER : [loop.forced]).forEach((name) => name && begin(name));
    },
    sample(deltaSeconds = 0) {
      const delta = clamp(Number.isFinite(deltaSeconds) ? deltaSeconds : 0, 0, 0.25);
      loop.elapsed += delta;
      clock += delta;
      if (loop.forced === 'all') return backgroundFrame(allEffectsFrame(clock, scene), clock, scene);
      if (loop.forced && loop.elapsed >= SEGMENT_SECONDS[loop.forced]) begin(loop.forced);
      if (!loop.forced) advance();
      const effect = loop.forced ?? (loop.mode === 'active' ? order[loop.index] : null);
      const frame = effect ? effectFrame(effect, loop.elapsed, scene) : emptyFrame();
      return backgroundFrame(frame, clock, scene);
    },
  };
}

// [uniform, key of the frame, kind (1 float, 3 vec3), default, [min, max]]
const SHOW_UNIFORM_TABLE = Object.freeze([
  ['uShowDim', 'dim', 1, 0, [0, 0.85]],
  ['uShowZoneLimit', 'zoneLimit', 1, 0],
  ['uShowFocusCenter', 'focusCenter', 3, [0, 0, 0]],
  ['uShowFocusSpread', 'focusSpread', 3, [0.4, 0.4, 0.4]],
  ['uShowFixedAmt', 'fixedAmt', 1, 0, [0, 1]],
  ['uShowFixedPos', 'fixedPos', 3, [0, 0, 0]],
  ['uShowFixedCol', 'fixedCol', 3, [1, 0.8, 0.55]],
  ['uShowFixedRadius', 'fixedRadius', 1, 0.8, [0.2, 1.5]],
  ['uShowSpotAmt', 'spotAmt', 1, 0, [0, 1]],
  ['uShowSpotCone', 'spotCone', 1, 0.9, [0.5, 0.99]],
  ...['A', 'B', 'C'].flatMap((key) => [
    [`uShowSpotPos${key}`, `spotPos${key}`, 3, [0, 0, 0]],
    [`uShowSpotDir${key}`, `spotDir${key}`, 3, [0, 1, 0]],
    [`uShowSpotCol${key}`, `spotCol${key}`, 3, [1, 1, 1]],
  ]),
  ['uShowGlitchAmt', 'glitchAmt', 1, 0, [0, 1]],
  ['uShowGlitchTime', 'glitchTime', 1, 0, [0, Infinity]],
  ['uShowGlitchKind', 'glitchKind', 1, 0],
  ['uShowGlitchSeed', 'glitchSeed', 1, 0],
  ['uShowFogAmt', 'fogAmt', 1, 0, [0, 1]],
  ['uShowFogCenter', 'fogCenter', 3, [0, 0, 0]],
  ['uShowFogRadius', 'fogRadius', 1, 0.7, [0.2, 1.5]],
  ['uShowFogCol', 'fogCol', 3, [0.2, 0.34, 1]],
  ['uShowZoneAmt', 'zoneAmt', 1, 0, [0, 1]],
  ['uShowZoneBand', 'zoneBand', 1, 0],
  ['uShowZoneTint', 'zoneTint', 3, [0.2, 0.85, 1]],
  ['uShowFixedCol2', 'fixedCol2', 3, [0.1, 0.35, 1]],
  ['uShowGridAmt', 'gridAmt', 1, 0, [0, 1]],
  ['uShowLineAmt', 'lineAmt', 1, 0, [0, 1]],
  ['uShowLinePos', 'linePos', 1, 0],
  ['uShowLineDir', 'lineDir', 3, [1, 0, 0]],
  ['uShowExpandAmt', 'expandAmt', 1, 0, [0, 1]],
  ['uShowExpandR', 'expandR', 1, 0],
  ['uShowBgAmt', 'bgAmt', 1, 1, [0, 1]],
  ['uShowFrontAllow', 'frontAllow', 1, 0, [0, 1]],
  ['uShowBgTime', 'bgTime', 1, 0, [0, Infinity]],
  ['uShowBgRayPos', 'bgRayPos', 3, [0, 0, 0]],
  ['uShowBgRayDir', 'bgRayDir', 3, [0, 1, 0]],
  ['uShowBgRayCol', 'bgRayCol', 3, [0.3, 0.42, 1]],
  ['uShowSmokeAmt', 'smokeAmt', 1, 1, [0, 1]],
  ['uShowSmokeAmbient', 'smokeAmbient', 1, 0.05, [0, 1]],
  ['uShowSmokeOpacity', 'smokeOpacity', 1, 0.05, [0, 1]],
  ['uShowSmokeNear', 'smokeNear', 1, 1, [0, Infinity]],
  ['uShowSmokeSpacing', 'smokeSpacing', 1, 0, [0, Infinity]],
  ['uShowEye', 'eye', 3, [0, 0, 6]],
  ['uShowUp', 'up', 1, -1],
  ['uShowSmokeSolo', 'smokeSolo', 1, 0],
  ['uShowRingAmt', 'ringAmt', 1, 0, [0, 1]],
  ['uShowRingTime', 'ringTime', 1, 0, [0, Infinity]],
  ['uShowRingCol', 'ringCol', 3, [0.3, 0.4, 1]],
  ['uShowDissolveAmt', 'dissolveAmt', 1, 0, [0, 1]],
  ['uShowDissolveZone', 'dissolveZone', 1, 1],
  ['uShowDustScale', 'dustScale', 1, 0.3, [0, Infinity]],
]);

export const SHOW_UNIFORMS = Object.freeze([
  'uShowDepthRange',
  ...SHOW_UNIFORM_TABLE.map(([name]) => name),
]);

/**
 * Writes the show uniforms of the frame. A uniform the compiler dropped is
 * skipped, so one unused effect never turns the others off.
 */
export function createGaussianShowUniformController(renderer) {
  const gl = renderer?.gl;
  const program = renderer?.renderProgram?.program;
  if (!gl || !program) return { active: false, update() {} };

  const locations = Object.fromEntries(SHOW_UNIFORMS.map((name) => [name, gl.getUniformLocation(program, name)]));
  if (!SHOW_UNIFORMS.some((name) => locations[name] !== null)) return { active: false, update() {} };

  const write = ([name, key, kind, fallback, range], values) => {
    if (locations[name] === null) return;
    const value = values[key] ?? fallback;
    if (kind === 3) gl.uniform3fv(locations[name], new Float32Array(value));
    else gl.uniform1f(locations[name], range ? clamp(value, range[0], range[1]) : value);
  };

  return {
    active: true,
    update(values = {}, { depthNear = 0, depthFar = 1 } = {}) {
      gl.useProgram(program);
      if (locations.uShowDepthRange !== null) gl.uniform2fv(locations.uShowDepthRange, new Float32Array([depthNear, depthFar]));
      for (const entry of SHOW_UNIFORM_TABLE) write(entry, values);
    },
  };
}
