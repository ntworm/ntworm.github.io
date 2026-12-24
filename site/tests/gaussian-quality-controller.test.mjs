import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  GAUSSIAN_MIN_FPS,
  GAUSSIAN_QUALITY_LEVELS,
  createGaussianQualityController,
  rankSplats,
  thinDepthIndex,
} from '../src/scripts/gaussian-quality-controller.mjs';

// A machine whose frame takes a base time plus a cost per pixel and per splat.
function run({ pixels, splats, base = 2, seconds, refreshMs = 1000 / 60, controller, start = 0 }) {
  const levels = [];
  let now = start;
  while (now < start + seconds * 1000) {
    controller.sample(now);
    const { scale, keep } = controller.getSettings();
    const cost = base + pixels * scale * scale + splats * keep;
    now += Math.max(1, Math.ceil(cost / refreshMs)) * refreshMs;
    levels.push({ now, level: controller.getLevel() });
  }
  return levels;
}

const changes = (levels) => levels.filter(({ level }, index) => index > 0 && level !== levels[index - 1].level).length;

test('a fast machine keeps the full quality', () => {
  const controller = createGaussianQualityController();
  run({ pixels: 4, splats: 4, seconds: 60, controller });
  assert.equal(controller.getLevel(), 0);
});

test('a slow machine reaches 30 fps within seconds and stays there', () => {
  const controller = createGaussianQualityController();
  const levels = run({ pixels: 40, splats: 30, seconds: 8, controller });
  assert.ok(controller.getLevel() > 0);
  assert.ok(controller.getState().fps >= GAUSSIAN_MIN_FPS, `${controller.getState().fps}`);
  assert.ok(changes(levels) <= 5);
});

test('resolution goes down before any splat is dropped', () => {
  const firstThinned = GAUSSIAN_QUALITY_LEVELS.findIndex(({ keep }) => keep < 1);
  assert.ok(GAUSSIAN_QUALITY_LEVELS.slice(0, firstThinned).some(({ scale }) => scale <= 0.75));
  GAUSSIAN_QUALITY_LEVELS.slice(1).forEach((level, index) => {
    assert.ok(level.scale <= GAUSSIAN_QUALITY_LEVELS[index].scale);
    assert.ok(level.keep <= GAUSSIAN_QUALITY_LEVELS[index].keep);
  });
});

test('a level that proved too heavy is tried less and less often', () => {
  const controller = createGaussianQualityController();
  // Level 1 holds 60 fps and level 0 falls to 20, the worst case for going back and forth.
  const levels = run({ pixels: 38, splats: 0, base: -9, seconds: 600, controller });
  assert.ok(changes(levels) <= 14, `${changes(levels)} changes in ten minutes`);
});

test('quality returns when the machine has room again', () => {
  const controller = createGaussianQualityController();
  run({ pixels: 40, splats: 30, seconds: 10, controller });
  const low = controller.getLevel();
  run({ pixels: 3, splats: 3, seconds: 120, controller, start: 20000 });
  assert.ok(low > 0);
  assert.equal(controller.getLevel(), 0);
});

test('a pause does not count as a slow frame, and two scenes in one frame count once', () => {
  const controller = createGaussianQualityController();
  for (let now = 0; now < 3000; now += 16) controller.sample(now);
  for (let now = 60000; now < 70000; now += 16) {
    controller.sample(now);
    controller.sample(now);
  }
  assert.equal(controller.getLevel(), 0);
  assert.ok(controller.getState().fps < 70);
});

test('thinning keeps the draw order, the big splats and everything past the ranked ones', () => {
  const count = 5000;
  const scales = new Float32Array(count * 3).map((_, index) => 0.01 + (Math.floor(index / 3) % 100) / 100);
  const colors = new Uint8Array(count * 4).fill(255);
  const ranks = rankSplats({ count, scales, colors });
  const order = Uint32Array.from({ length: count + 3 }, (_, index) => count + 2 - index);
  assert.equal(thinDepthIndex(order, ranks, 1), order);
  const kept = [...thinDepthIndex(order, ranks, 0.45)];
  assert.ok(Math.abs(kept.length / count - 0.45) < 0.05, `${kept.length / count}`);
  assert.deepEqual(kept, [...kept].sort((a, b) => b - a));
  assert.deepEqual(kept.slice(0, 3), [count + 2, count + 1, count]);
  const size = (index) => index % 100;
  const mean = (list) => list.reduce((sum, value) => sum + value, 0) / list.length;
  assert.ok(mean(kept.filter((index) => index < count).map(size)) > 60);
});
