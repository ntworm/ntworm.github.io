import assert from 'node:assert/strict';
import { test } from 'node:test';
import { gaussianFrame, gaussianLensShift, gaussianVisibleArea } from '../src/scripts/gaussian-framing.mjs';

test('the subject goes to the middle of the free area beside the text', () => {
  const hero = gaussianFrame({ placement: 'hero-right', copy: { left: 224, right: 844, top: 120, bottom: 740 }, viewportWidth: 1920, viewportHeight: 870 });
  assert.equal(hero.x, 1382);
  assert.equal(hero.y, 430);
  const car = gaussianFrame({ placement: 'section-left', copy: { left: 1075, right: 1920, top: -400, bottom: 1400 }, viewportWidth: 1920, viewportHeight: 870 });
  assert.equal(car.x, 537.5);
  assert.equal(car.y, 467);
});

test('beside a long text the subject never leaves the text behind', () => {
  const at = (top) => gaussianFrame({ placement: 'section-left', copy: { left: 700, right: 1366, top, bottom: top + 1500 }, viewportWidth: 1366, viewportHeight: 650 }).y;
  assert.equal(at(-300), 357);
  assert.equal(at(500), 793);
  assert.equal(at(-1400), -193);
});

test('a small window asks for a wider view and a large one for a closer view', () => {
  const zoom = (width, height) => gaussianFrame({ placement: 'hero-right', copy: { left: 0, right: width * 0.45, top: 0, bottom: height }, viewportWidth: width, viewportHeight: height }).zoom;
  assert.ok(zoom(1366, 650) < zoom(1920, 870));
  assert.ok(zoom(1920, 870) < zoom(2560, 1300));
});

test('the lens shift is zero at the canvas centre and signed towards the target', () => {
  const canvas = { left: -100, top: -200, width: 1000, height: 800 };
  assert.deepEqual(gaussianLensShift({ x: 400, y: 200, canvas }), { x: 0, y: -0 });
  assert.deepEqual(gaussianLensShift({ x: 650, y: 400, canvas }), { x: 0.5, y: -0.5 });
});

test('only the part of the canvas near the screen is drawn', () => {
  const canvas = { left: -500, top: -1000, width: 3000, height: 3000 };
  const size = { viewportWidth: 1920, viewportHeight: 870, pixelWidth: 1500, pixelHeight: 1500, canvas };
  assert.deepEqual(gaussianVisibleArea({ ...size, margin: 0 }), [250, 565, 960, 435]);
  assert.deepEqual(gaussianVisibleArea({ ...size, canvas: { ...canvas, top: 5000 } }).slice(3), [0]);
});
