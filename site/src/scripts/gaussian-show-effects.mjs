// Effects of the INTER:AKT panel (fixed light, directional lights, ring, fog,
// lines, expansion, dissolving zones, the void) ported to the
// portfolio's gsplat renderer, on top of the existing camera and particle
// autopilots. Two tracks run at the same time, each with its own loop: the
// transformations of the Gaussians (motion) and the lights, so a light changes
// while a transformation is happening and neither waits for the other.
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

/** What each track plays, and how: pauses between effects and how long two overlap. */
export const SHOW_TRACKS = Object.freeze({
  motion: Object.freeze({ effects: Object.freeze(['dissolve', 'lines', 'expand', 'void', 'fog']), rest: [1.2, 3], overlap: 1.4, delay: 2 }),
  light: Object.freeze({ effects: Object.freeze(['fixed', 'spots', 'ring']), rest: [0, 0], overlap: 2, delay: 0.8 }),
});
export const SHOW_EFFECT_ORDER = Object.freeze([...SHOW_TRACKS.light.effects, ...SHOW_TRACKS.motion.effects]);
const trackOf = (effect) => (SHOW_TRACKS.light.effects.includes(effect) ? 'light' : 'motion');

const SEGMENT_SECONDS = Object.freeze({ ring: 14, dissolve: 13, fixed: 11, spots: 25, fog: 11, lines: 10, expand: 12, void: 11 });
const FADE_SECONDS = Object.freeze({ ring: 2.4, dissolve: 2.4, fixed: 2.4, spots: 2.4, fog: 3.2, lines: 2.2, expand: 2.4, void: 2.6 });

const RING_COLORS = Object.freeze([[0.25, 0.4, 1], [0.6, 0.22, 1], [1, 0.2, 0.42]]);
const FOG_COLORS = Object.freeze([[0.2, 0.34, 1], [0.55, 0.22, 0.95], [0.1, 0.8, 0.75]]);
// Three lamps hung above the subject, far apart, each with its colour. They
// take turns: one fades in, holds, fades out while the next one comes in.
const SPOT_RIGS = Object.freeze([
  { x: -1.0, z: 0.5, speed: 0.09, col: [0.12, 0.32, 1], start: 0.5 },
  { x: 0.9, z: -0.7, speed: -0.08, col: [0.55, 0.16, 1], start: 8 },
  { x: 0.1, z: 1.0, speed: 0.07, col: [1, 0.14, 0.3], start: 15.5 },
]);
const DROPS = Object.freeze([0, 1 / 3, 2 / 3]);
const DROP_RATE = 0.27;
const DROP_REACH = 1.3;
const hash01 = (value) => {
  const raw = Math.sin(value * 127.1 + 311.7) * 43758.5453;
  return raw - Math.floor(raw);
};
const EXPAND_NEAR = 2.4;
const EXPAND_FAR = 6;
const VOID_RIMS = Object.freeze([[0.9, 0.45, 1], [0.3, 0.7, 1], [1, 0.35, 0.5]]);
const SPOT_TURN = Object.freeze({ length: 9, fade: 2.5 });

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
    ringAmt: 0, ringCol: [0.3, 0.4, 1], dropA: [0, 0, 0, -9], dropB: [0, 0, 0, -9], dropC: [0, 0, 0, -9], dropGain: [0, 0, 0], dissolveAmt: 0, dissolveZone: 1,
    voidAmt: 0, voidPos: [0, 0, 0], voidRadius: 0.5, voidRim: [0.9, 0.5, 1],
    gridAmt: 0, lineAmt: 0, linePos: 0, lineDir: [1, 0, 0], expandAmt: 0, expandR: 0,
    bgAmt: 1, frontAllow: 0, bgTime: 0, bgRayPos: [0, 0, 0], bgRayDir: [0, 1, 0], bgRayCol: [0.3, 0.42, 1],
    smokeAmt: 1, smokeAmbient: 0.02,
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
  fog(frame, amount, time, scene) {
    const { phase, fogColorIndex, fogZone } = scene.state;
    frame.fogAmt = amount;
    frame.fogCol = [...FOG_COLORS[fogColorIndex]];
    frame.fogCenter = scene.at([
      0.4 * Math.sin(time * 0.31 + phase),
      scene.up * (0.15 + 0.15 * Math.sin(time * 0.23 + phase * 0.7)),
      0.4 * Math.cos(time * 0.27 + phase),
    ]);
    frame.fogRadius = clamp(scene.focus.spread[0] * 2.4, 0.3, 0.5);
    frame.zoneLimit = fogZone;
    frame.dim = 0.25 * amount;
  },
  lines(frame, amount, time, scene) {
    const angle = scene.state.phase;
    frame.lineAmt = amount;
    frame.lineDir = [Math.cos(angle), 0.25 * Math.sin(angle * 2), Math.sin(angle)];
    frame.linePos = -2.6 + (time / SEGMENT_SECONDS.lines) * 6.4;
    frame.dim = 0.25 * amount;
  },
  expand(frame, amount, time) {
    // The zone is taken back to the subject and built again from it outwards:
    // the front starts far away (nothing is hidden), closes in, holds, then opens.
    const bump = Math.sin(Math.PI * clamp(time / SEGMENT_SECONDS.expand, 0, 1)) ** 2;
    frame.expandAmt = amount;
    frame.expandR = EXPAND_FAR - (EXPAND_FAR - EXPAND_NEAR) * ease(clamp(bump * 1.25, 0, 1));
    frame.dim = 0.25 * amount;
  },
  void(frame, amount, time, scene) {
    // A hole opens beside the subject, drifts around it and swallows what is near.
    const side = scene.state.voidSide;
    const swing = time * 0.35 + scene.state.phase;
    frame.voidAmt = amount;
    frame.voidPos = scene.at([
      side * (1.6 + 0.25 * Math.sin(swing)),
      scene.up * (0.15 + 0.45 * Math.sin(swing * 0.7)),
      0.7 * Math.cos(swing * 0.8),
    ]);
    frame.voidRadius = clamp(scene.focus.spread[0] * 2.4, 0.45, 0.8);
    frame.voidRim = [...VOID_RIMS[scene.state.tintIndex % VOID_RIMS.length]];
    frame.dim = 0.2 * amount;
  },
  ring(frame, amount, time, scene) {
    frame.ringAmt = amount;
    DROPS.forEach((offset, index) => {
      // A drop is born at a point near the subject, spreads a round wave and is
      // born again somewhere else; the three are a third of a cycle apart.
      const phase = time * DROP_RATE + offset + scene.state.phase;
      const cycle = Math.floor(phase);
      const fraction = phase - cycle;
      const angle = hash01(cycle * 7.3 + index * 2.1 + scene.state.phase) * Math.PI * 2;
      const distance = 0.2 + 0.75 * hash01(cycle * 3.7 + index * 5.9 + 1.3);
      const place = scene.at([Math.cos(angle) * distance, scene.up * (0.1 + 0.5 * hash01(cycle + index)), Math.sin(angle) * distance]);
      frame[`drop${'ABC'[index]}`] = [...place, fraction * DROP_REACH];
      frame.dropGain[index] = (0.7 + 0.3 * hash01(cycle * 1.9 + index)) * ease(clamp(fraction / 0.12, 0, 1)) * ease(clamp((1 - fraction) / 0.45, 0, 1));
    });
    frame.ringCol = [...RING_COLORS[scene.state.tintIndex % RING_COLORS.length]];
    frame.dim = 0.3 * amount;
  },
  dissolve(frame, amount, time, scene) {
    // The zone dissolves into dust, holds, then comes back together.
    const length = SEGMENT_SECONDS.dissolve;
    frame.dissolveAmt = amount * ease(clamp(time / 3.5, 0, 1)) * ease(clamp((length - 2 - time) / 3.5, 0, 1));
    frame.dissolveZone = scene.state.dissolveZone;
    frame.dim = 0.2 * amount;
  },
});

/** What is drawn once, when an effect begins. */
const EFFECT_STARTS = Object.freeze({
  fog(state, random) {
    state.fogColorIndex = (state.fogColorIndex + 1) % FOG_COLORS.length;
    state.fogZone = [0, 2][Math.floor(random() * 2)];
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
  void(state, random) {
    state.voidSide = random() < 0.5 ? -1 : 1;
    state.tintIndex += 1;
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

/** Plays one effect into a frame at its own time; `dim` keeps the strongest of all the effects. */
function playEffect(frame, effect, time, scene) {
  const amount = envelope(effect, time);
  const dim = frame.dim;
  frame.dim = 0;
  EFFECT_FRAMES[effect](frame, amount, time, scene);
  frame.dim = Math.max(dim, frame.dim);
  return amount;
}

// Every effect at once, each on its own clock (?gsshow=all), to judge the mix.
function allEffectsFrame(clock, scene) {
  const frame = emptyFrame();
  let occupied = 0;
  SHOW_EFFECT_ORDER.forEach((effect, index) => {
    const amount = playEffect(frame, effect, (clock + index * 5.3) % SEGMENT_SECONDS[effect], { ...scene, state: { ...scene.persist } });
    if (trackOf(effect) === 'light') occupied = Math.max(occupied, amount);
  });
  frame.effect = 'all';
  frame.occupied = occupied;
  return frame;
}

/**
 * One loop of effects. Up to two effects of the track are alive at once (the
 * next one comes in while the last one goes out), so a light track never goes
 * dark between two lights. The state each effect draws when it begins is its
 * own: a neighbour that begins later never moves an effect already running.
 */
/** The state each effect draws when it begins and keeps while it runs. */
function newPersist(random) {
  return {
    phase: random() * Math.PI * 2, fogZone: 0, tintIndex: Math.floor(random() * 3), dissolveZone: random() < 0.5 ? 1 : 2,
    spotColors: SPOT_RIGS.map((rig) => rig.col),
    fogColorIndex: Math.floor(random() * FOG_COLORS.length), glitchKind: random() < 0.5 ? 0 : 1, voidSide: random() < 0.5 ? -1 : 1,
  };
}

function createTrack(name, spec, seed, baseScene, rotate) {
  const random = createRandom(seed);
  const scene = { ...baseScene, persist: newPersist(random) };
  const shuffled = shuffle(spec.effects, random);
  let order = shuffled.map((_, index) => shuffled[(index + rotate) % shuffled.length]);
  const track = { name, index: 0, running: [], wait: spec.delay, gap: 0, forced: null };

  const draw = (effect) => {
    scene.persist.phase = random() * Math.PI * 2;
    EFFECT_STARTS[effect]?.(scene.persist, random, scene);
    return { effect, elapsed: 0, chained: false, scene: { ...scene, state: { ...scene.persist } } };
  };
  const nextEffect = () => {
    if (track.forced) return track.forced;
    const effect = order[track.index];
    track.index = (track.index + 1) % order.length;
    // A new round draws a new order, never repeating the effect just shown.
    if (track.index === 0) order = reshuffle(order, random);
    return effect;
  };
  const overlap = () => (track.forced ? 0 : spec.overlap);
  const restLength = () => (track.forced ? 0 : spec.rest[0] + (spec.rest[1] - spec.rest[0]) * random());

  track.force = (effect) => {
    track.forced = effect ?? null;
    track.running = [];
    track.wait = 0;
    track.gap = 0;
  };
  track.advance = (delta) => {
    for (const entry of track.running) entry.elapsed += delta;
    track.running = track.running.filter((entry) => entry.elapsed < SEGMENT_SECONDS[entry.effect]);
    const last = track.running[track.running.length - 1];
    if (!last) {
      track.wait -= delta;
      if (track.wait <= 0) track.running.push(draw(nextEffect()));
      return;
    }
    if (!last.chained && SEGMENT_SECONDS[last.effect] - last.elapsed <= overlap()) {
      last.chained = true;
      const pause = restLength();
      // A pause longer than a breath waits for the last effect to end; a short one overlaps it.
      if (pause > 0.3) track.wait = pause;
      else track.running.push(draw(nextEffect()));
    }
  };
  track.play = (frame) => {
    let occupied = 0;
    const names = [];
    for (const entry of track.running) {
      occupied = Math.max(occupied, playEffect(frame, entry.effect, entry.elapsed, entry.scene));
      names.push(entry.effect);
    }
    return { occupied, names };
  };
  return track;
}

/**
 * Seeded loop of effects. `sample(delta)` returns the uniforms of the current
 * frame: the motion track and the light track each play their own loop at the
 * same time. `up` is the sign of the vertical axis of the capture in its own space.
 */
export function createGaussianShowAutopilot(seed = 1, placement = 'hero-right', { up = -1, focus = FALLBACK_FOCUS } = {}) {
  const random = createRandom(seed);
  // Generative: every load draws its own order, and the second scene starts
  // elsewhere in it, so the two Gaussians never run the same show.
  const rotate = placement === 'section-left' ? 4 : 0;
  const scene = {
    up,
    focus,
    at: (offset) => offset.map((value, axis) => focus.center[axis] + value * focus.spread[axis]),
    persist: newPersist(random),
  };
  const tracks = Object.fromEntries(Object.entries(SHOW_TRACKS).map(([name, spec]) => [name, createTrack(name, spec, (seed ^ (name === 'light' ? 0x9e3779b1 : 0x85ebca6b)) >>> 0, scene, rotate)]));
  let clock = 0;
  let forcedAll = false;
  let solo = null;

  return {
    force(effect) {
      forcedAll = effect === 'all';
      const names = String(effect ?? '').split(/[+\s]+/).filter((name) => SHOW_EFFECT_ORDER.includes(name));
      solo = names.length ? new Set(names.map(trackOf)) : null;
      for (const track of Object.values(tracks)) track.force(names.find((name) => trackOf(name) === track.name));
    },
    sample(deltaSeconds = 0) {
      const delta = clamp(Number.isFinite(deltaSeconds) ? deltaSeconds : 0, 0, 0.25);
      clock += delta;
      if (forcedAll) return backgroundFrame(allEffectsFrame(clock, scene), clock, scene);
      const frame = emptyFrame();
      const names = [];
      let occupied = 0;
      for (const track of Object.values(tracks)) {
        if (solo && !solo.has(track.name)) continue;
        track.advance(delta);
        const played = track.play(frame);
        names.push(...played.names);
        if (track.name === 'light') occupied = played.occupied;
      }
      frame.effect = names.length ? names.join('+') : 'none';
      // The older lights of the page give way only to the lights of the show.
      frame.occupied = occupied;
      return backgroundFrame(frame, clock, scene);
    },
  };
}

export { SHOW_UNIFORMS, createGaussianShowUniformController } from './gaussian-show-uniforms.mjs';
