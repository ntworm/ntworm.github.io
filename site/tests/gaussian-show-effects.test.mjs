import assert from 'node:assert/strict';
import test from 'node:test';

import {
  SHOW_EFFECT_ORDER,
  calculateShowFocus,
  createGaussianShowAutopilot,
  createGaussianShowUniformController,
} from '../src/scripts/gaussian-show-effects.mjs';
import { augmentGaussianVertexShader } from '../src/scripts/gaussian-particle-effects.mjs';

const AMOUNTS = ['fixedAmt', 'spotAmt', 'glitchAmt', 'fogAmt', 'zoneAmt', 'gridAmt', 'lineAmt', 'expandAmt'];

function run(autopilot, seconds, step = 0.1) {
  const frames = [];
  for (let time = 0; time < seconds; time += step) frames.push(autopilot.sample(step));
  return frames;
}

test('only one show effect is on at a time, and every effect gets its turn', () => {
  const frames = run(createGaussianShowAutopilot(7), 400);
  const seen = new Set();
  for (const frame of frames) {
    const on = AMOUNTS.filter((key) => frame[key] > 0.001);
    assert.ok(on.length <= 1, `two effects on at once: ${on.join(', ')}`);
    if (frame.effect !== 'none') seen.add(frame.effect);
  }
  assert.deepEqual([...seen].sort(), [...SHOW_EFFECT_ORDER].sort());
});

test('the two scenes start the loop on different effects', () => {
  const first = (placement) => run(createGaussianShowAutopilot(3, placement), 60).find((frame) => frame.effect !== 'none').effect;
  assert.notEqual(first('hero-right'), first('section-left'));
});

test('effects fade in and out and rest between two of them', () => {
  const frames = run(createGaussianShowAutopilot(11), 300);
  let rests = 0;
  let previous = frames[0];
  for (const frame of frames) {
    for (const key of [...AMOUNTS, 'occupied']) {
      assert.ok(frame[key] >= 0 && frame[key] <= 1, `${key} stays in [0, 1]`);
    }
    // 0.1 s frames: no jump of the envelope bigger than the shortest fade allows.
    assert.ok(Math.abs(frame.occupied - previous.occupied) < 0.12);
    if (previous.effect !== 'none' && frame.effect === 'none') rests += 1;
    previous = frame;
  }
  assert.ok(rests >= 3, 'the loop rests between effects');
  assert.ok(frames.every((frame) => frame.bgAmt > 0.5), 'the background layer never turns off');
});

test('forcing an effect loops it and keeps the old effects out of the way', () => {
  const autopilot = createGaussianShowAutopilot(5);
  autopilot.force('spots');
  const frames = run(autopilot, 40);
  assert.ok(frames.every((frame) => frame.effect === 'spots'));
  assert.ok(frames.some((frame) => frame.spotAmt > 0.6));
});

test('directional lights stay inside the capture and point at it', () => {
  const focus = { center: [0.1, 0.2, -0.1], spread: [0.25, 0.25, 0.2] };
  const autopilot = createGaussianShowAutopilot(9, 'hero-right', { focus });
  autopilot.force('spots');
  for (const frame of run(autopilot, 20)) {
    for (const key of ['A', 'B', 'C']) {
      const direction = frame[`spotDir${key}`];
      assert.ok(Math.abs(Math.hypot(...direction) - 1) < 1e-6, 'unit direction');
      const position = frame[`spotPos${key}`];
      const toFocus = focus.center.map((value, axis) => value - position[axis]);
      const cosine = direction.reduce((sum, value, axis) => sum + value * toFocus[axis], 0) / Math.hypot(...toFocus);
      assert.ok(cosine > 0.8, 'the beam looks toward the subject');
    }
  }
});

test('the focus is where the points pile up, not the middle of the bounds', () => {
  const positions = [];
  for (let index = 0; index < 4000; index += 1) {
    positions.push(0.3 + (index % 7) * 0.01, 0.4 + (index % 5) * 0.01, 0.2 + (index % 3) * 0.01);
  }
  positions.push(-10, -10, -10, 10, 10, 10);
  const focus = calculateShowFocus(positions, { min: [-10, -10, -10], max: [10, 10, 10] });
  assert.ok(Math.abs(focus.center[0] - 0.03) < 0.1);
  assert.ok(focus.spread.every((value) => value >= 0.08 && value <= 0.7));
  assert.deepEqual(calculateShowFocus([], null).center, [0, 0, 0]);
});

test('the shader carries every show effect once', () => {
  const source = `#version 300 es
void main () {
  uint index = 0u;
  uvec4 cen = uvec4(0u);
  vec4 cam = viewTransform * vec4(uintBitsToFloat(cen.xyz), 1);
  vec4 pos2d = projection * cam;
  vec4 color = vec4(1.0);
  vColor = colorTransform * color;
}`;
  const result = augmentGaussianVertexShader(source);
  assert.equal(result.patched, true);
  for (const name of ['uShowSpotAmt', 'uShowGlitchAmt', 'uShowFogAmt', 'uShowZoneAmt', 'uShowFixedAmt', 'showGlitchOffset', 'showZoneMask']) {
    assert.match(result.source, new RegExp(name));
  }
  assert.match(result.source, /particleLocalPos \+ showGlitchOffset/);
  assert.equal(result.source.match(/uniform float uShowSpotAmt;/g).length, 1);
});

test('the show uniform controller skips uniforms the compiler dropped', () => {
  const written = [];
  const gl = {
    getUniformLocation: (_program, name) => (name === 'uShowFogAmt' ? null : name),
    useProgram() {},
    uniform1f: (name, value) => written.push([name, value]),
    uniform2fv() {},
    uniform3fv() {},
  };
  const controller = createGaussianShowUniformController({ gl, renderProgram: { program: 'p' } });
  assert.equal(controller.active, true);
  controller.update({ fogAmt: 1, spotAmt: 0.5, dim: 2 });
  assert.ok(!written.some(([name]) => name === 'uShowFogAmt'));
  assert.deepEqual(written.find(([name]) => name === 'uShowSpotAmt'), ['uShowSpotAmt', 0.5]);
  assert.deepEqual(written.find(([name]) => name === 'uShowDim'), ['uShowDim', 0.85]);
  assert.equal(createGaussianShowUniformController({}).active, false);
});

test('the smoke of the show is a finite column of round points around the subject', async () => {
  const { createShowSmokeData } = await import('../src/scripts/gaussian-show-smoke.mjs');
  const bounds = { min: [-2, -1, -3], max: [2, 1, 3] };
  const focus = { center: [0, 0, 0], spread: [0.3, 0.3, 0.3] };
  const smoke = createShowSmokeData(bounds, focus, { points: 500 });
  assert.equal(smoke.count, 500);
  assert.equal(smoke.positions.length, 1500);
  assert.ok(smoke.spacing > 0);
  assert.ok([...smoke.positions].every(Number.isFinite));
  assert.ok([...smoke.scales].every((value) => value > 0 && value < smoke.spacing));
  assert.equal(createShowSmokeData(null, focus), null);
});
