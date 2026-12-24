/**
 * Keeps the live Gaussian backgrounds at 30 frames per second or more.
 *
 * It measures the real frame rate and walks a ladder of quality levels: the
 * canvas resolution goes down first, then the share of splats drawn. A level
 * goes back up only after several seconds of clear headroom, and a level that
 * proved too heavy waits longer before each new try, so the picture settles
 * instead of going up and down.
 */
export const GAUSSIAN_QUALITY_LEVELS = Object.freeze([
  Object.freeze({ scale: 1.25, keep: 1 }),
  Object.freeze({ scale: 1, keep: 1 }),
  Object.freeze({ scale: 0.85, keep: 1 }),
  // The page shows the canvas enlarged, so below this the faces turn to a blur.
  Object.freeze({ scale: 0.75, keep: 1 }),
  Object.freeze({ scale: 0.75, keep: 0.75 }),
  Object.freeze({ scale: 0.75, keep: 0.55 }),
  Object.freeze({ scale: 0.75, keep: 0.4 }),
  Object.freeze({ scale: 0.7, keep: 0.28 }),
]);

export const GAUSSIAN_MIN_FPS = 29;
export const GAUSSIAN_HEADROOM_FPS = 55;

const levels = GAUSSIAN_QUALITY_LEVELS;
const lowest = levels.length - 1;
const WINDOW_MS = 600;
const SLOW_WINDOWS = 2;
const MIN_WINDOW_FRAMES = 3;
const WARMUP_MS = 700;
const PAUSE_GAP_MS = 2500;
const HEADROOM_MS = 6000;
const TRIAL_MS = 12000;
const FIRST_RETRY_MS = 30000;
const LONGEST_RETRY_MS = 480000;

// Adds up screen ticks and answers with the rates of each finished window: `fps`
// counts the frames drawn, `tickRate` every tick of the screen. The two differ
// on fast screens, where the frame loop skips ticks on purpose. The longest
// tick stays out, so one stall (a scene arriving, a shader) is not a slow card.
function createFpsWindow() {
  let totalMs = 0;
  let longestMs = 0;
  let ticks = 0;
  let frames = 0;
  const clear = () => {
    totalMs = 0;
    longestMs = 0;
    ticks = 0;
    frames = 0;
  };
  const add = (elapsedMs, drawn) => {
    totalMs += elapsedMs;
    longestMs = Math.max(longestMs, elapsedMs);
    ticks += 1;
    if (drawn) frames += 1;
    if (totalMs < WINDOW_MS || frames < MIN_WINDOW_FRAMES) return null;
    const tickRate = ((ticks - 1) * 1000) / (totalMs - longestMs);
    const measured = { fps: (tickRate * frames) / ticks, tickRate, totalMs };
    clear();
    return measured;
  };
  return { add, clear };
}

// Says when a higher level may be tried again after it proved too heavy.
function createRaiseGate() {
  let raisedAt = -Infinity;
  let blockedUntil = -Infinity;
  let retryMs = FIRST_RETRY_MS;
  return {
    open: (nowMs) => nowMs >= blockedUntil,
    raised: (nowMs) => { raisedAt = nowMs; },
    dropped: (nowMs) => {
      if (nowMs - raisedAt >= TRIAL_MS) return;
      blockedUntil = nowMs + retryMs;
      retryMs = Math.min(LONGEST_RETRY_MS, retryMs * 2);
    },
  };
}

function dropSteps(fps) {
  if (fps < 12) return 3;
  return fps < 23 ? 2 : 1;
}

function clampLevel(value) {
  return Number.isInteger(value) ? Math.max(0, Math.min(lowest, value)) : 0;
}

export function createGaussianQualityController({
  initialLevel = 0,
  onLevel = () => {},
} = {}) {
  const fpsWindow = createFpsWindow();
  const raiseGate = createRaiseGate();
  let level = clampLevel(initialLevel);
  let previousMs = null;
  let settleUntil = 0;
  let headroomMs = 0;
  let slowWindows = 0;
  let fps = null;

  const settle = (nowMs) => {
    headroomMs = 0;
    slowWindows = 0;
    settleUntil = nowMs + WARMUP_MS;
    fpsWindow.clear();
  };

  const change = (next, nowMs) => {
    if (next === level) return;
    level = next;
    settle(nowMs);
    onLevel(level, levels[level]);
  };

  const judge = (measured, nowMs) => {
    fps = measured.fps;
    slowWindows = fps < GAUSSIAN_MIN_FPS ? slowWindows + 1 : 0;
    if (slowWindows >= SLOW_WINDOWS) {
      raiseGate.dropped(nowMs);
      change(Math.min(lowest, level + dropSteps(fps)), nowMs);
    }
    headroomMs = measured.tickRate >= GAUSSIAN_HEADROOM_FPS ? headroomMs + measured.totalMs : 0;
    if (level === 0 || headroomMs < HEADROOM_MS || !raiseGate.open(nowMs)) return;
    raiseGate.raised(nowMs);
    change(level - 1, nowMs);
  };

  /** Call on every screen tick. Two scenes in the same tick count as one. */
  const sample = (nowMs, drawn = true) => {
    const elapsedMs = previousMs === null ? Infinity : nowMs - previousMs;
    if (elapsedMs <= 0) return;
    previousMs = nowMs;
    if (elapsedMs > PAUSE_GAP_MS) settle(nowMs);
    if (nowMs < settleUntil) return;
    const measured = fpsWindow.add(elapsedMs, drawn);
    if (measured) judge(measured, nowMs);
  };

  return {
    sample,
    /** Forget the running measurement, after a pause or while a scene loads. */
    reset: () => { previousMs = null; },
    getLevel: () => level,
    getSettings: () => levels[level],
    getState: () => ({ level, fps, ...levels[level] }),
  };
}

/**
 * Ranks each splat from 0 (kept longest) to 255 (dropped first). Big and opaque
 * splats hold the shape of the scene, so they stay; a fixed share of the small
 * ones stays with them, which keeps the detail even across the picture.
 */
export function rankSplats({ count, scales, colors }) {
  const ranks = new Uint8Array(count);
  if (count === 0) return ranks;
  const weight = (index) => {
    const at = index * 3;
    const a = Math.abs(scales[at]);
    const b = Math.abs(scales[at + 1]);
    const c = Math.abs(scales[at + 2]);
    return (a * b + b * c + a * c) * colors[index * 4 + 3];
  };
  const stride = Math.max(1, Math.floor(count / 8192));
  const sampled = [];
  for (let index = 0; index < count; index += stride) sampled.push(weight(index));
  const sorted = Float64Array.from(sampled).sort();
  const cuts = new Float64Array(256);
  for (let step = 0; step < 256; step += 1) cuts[step] = sorted[Math.floor((step * sorted.length) / 256)];

  for (let index = 0; index < count; index += 1) {
    // One splat in five takes a random rank instead of the one of its size.
    const noise = Math.imul(index + 1, 2654435761) >>> 0;
    if (noise % 5 === 0) {
      ranks[index] = noise >>> 24;
      continue;
    }
    const value = weight(index);
    let low = 0;
    let high = 255;
    while (low < high) {
      const middle = (low + high + 1) >> 1;
      if (cuts[middle] <= value) low = middle;
      else high = middle - 1;
    }
    ranks[index] = 255 - low;
  }
  return ranks;
}

/** Keeps the draw order and drops the splats ranked past the share to keep.
    Splats beyond the ranked ones (the smoke of the show) always stay. */
export function thinDepthIndex(depthIndex, ranks, keep) {
  if (keep >= 1) return depthIndex;
  const limit = Math.round(keep * 256);
  const kept = new Uint32Array(depthIndex.length);
  let length = 0;
  for (let at = 0; at < depthIndex.length; at += 1) {
    const index = depthIndex[at];
    if (index >= ranks.length || ranks[index] < limit) {
      kept[length] = index;
      length += 1;
    }
  }
  return kept.subarray(0, length);
}
