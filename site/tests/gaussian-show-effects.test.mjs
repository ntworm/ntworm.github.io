import assert from 'node:assert/strict';
import test from 'node:test';

import {
  SHOW_EFFECT_ORDER,
  calculateShowFocus,
  createGaussianShowAutopilot,
  createGaussianShowUniformController,
} from '../src/scripts/gaussian-show-effects.mjs';
import { augmentGaussianVertexShader } from '../src/scripts/gaussian-particle-effects.mjs';

const LIGHTS = ['fixedAmt', 'spotAmt', 'ringAmt', 'zoneAmt'];
const MOTIONS = ['dissolveAmt', 'lineAmt', 'expandAmt', 'voidAmt', 'fogAmt'];
const AMOUNTS = [...LIGHTS, ...MOTIONS];

function run(autopilot, seconds, step = 0.1) {
  const frames = [];
  for (let time = 0; time < seconds; time += step) frames.push(autopilot.sample(step));
  return frames;
}

test('a light and a transformation of the Gaussian run at the same time, and every effect gets its turn', () => {
  const frames = run(createGaussianShowAutopilot(7), 600);
  const seen = new Set();
  let together = 0;
  for (const frame of frames) {
    for (const name of frame.effect.split('+')) if (name !== 'none') seen.add(name);
    if (LIGHTS.some((key) => frame[key] > 0.05) && MOTIONS.some((key) => frame[key] > 0.05)) together += 1;
  }
  assert.deepEqual([...seen].sort(), [...SHOW_EFFECT_ORDER].sort());
  assert.ok(together > frames.length * 0.4, 'lights and transformations overlap most of the time');
});

test('the light changes while a transformation is running, and neither waits for the other', () => {
  const frames = run(createGaussianShowAutopilot(21), 300);
  const lightNames = new Set(['fixed', 'spots', 'ring', 'zones']);
  let changes = 0;
  let motion = null;
  let lightSeen = null;
  for (const frame of frames) {
    const names = frame.effect.split('+');
    const now = names.find((name) => ['dissolve', 'lines', 'expand', 'void', 'fog'].includes(name)) ?? null;
    const light = names.find((name) => lightNames.has(name)) ?? null;
    if (now && now === motion && light && lightSeen && light !== lightSeen) changes += 1;
    motion = now;
    if (light) lightSeen = light;
  }
  assert.ok(changes >= 3, 'the light changes during a transformation');
});

test('the light is on almost all of the time and clearly visible', () => {
  const frames = run(createGaussianShowAutopilot(13), 300);
  const dark = frames.filter((frame) => !LIGHTS.some((key) => frame[key] > 0.15)).length;
  assert.ok(dark < frames.length * 0.15, `the light is dark for ${dark} of ${frames.length} frames`);
  assert.ok(Math.max(...frames.map((frame) => frame.occupied)) > 0.9);
});

test('forcing all of them runs every effect at once without breaking', () => {
  const autopilot = createGaussianShowAutopilot(5);
  autopilot.force('all');
  const frames = run(autopilot, 30);
  assert.ok(frames.every((frame) => frame.effect === 'all'));
  assert.ok(frames.every((frame) => AMOUNTS.every((key) => Number.isFinite(frame[key]))));
  autopilot.force('expand ring');
  assert.ok(run(autopilot, 20).some((frame) => frame.effect === 'expand+ring'), 'a plus sign in a URL arrives as a space');
});

test('the light track never has a dark gap longer than a second', () => {
  let gap = 0;
  let longest = 0;
  for (const frame of run(createGaussianShowAutopilot(13), 300).slice(40)) {
    gap = LIGHTS.some((key) => frame[key] > 0.2) ? 0 : gap + 0.1;
    longest = Math.max(longest, gap);
  }
  assert.ok(longest <= 1, `longest dark gap: ${longest.toFixed(1)} s`);
});

test('the two scenes start the loop on different effects', () => {
  const first = (placement) => run(createGaussianShowAutopilot(3, placement), 60).find((frame) => frame.effect !== 'none').effect;
  assert.notEqual(first('hero-right'), first('section-left'));
});

test('effects fade in and out, never jump, and the loop rests between transformations', () => {
  const frames = run(createGaussianShowAutopilot(11), 300);
  let previous = frames[0];
  let motionRests = 0;
  for (const frame of frames) {
    for (const key of [...AMOUNTS, 'occupied']) {
      assert.ok(frame[key] >= 0 && frame[key] <= 1, `${key} stays in [0, 1]`);
    }
    // 0.1 s frames: no jump of the envelope bigger than the shortest fade allows.
    for (const key of AMOUNTS) assert.ok(Math.abs(frame[key] - previous[key]) < 0.2, `${key} does not jump`);
    if (MOTIONS.every((key) => previous[key] > 0.001 || frame[key] <= 0.001) && MOTIONS.every((key) => frame[key] <= 0.001) && MOTIONS.some((key) => previous[key] > 0.001)) motionRests += 1;
    previous = frame;
  }
  assert.ok(motionRests >= 3, 'the transformations rest between two of them');
  assert.ok(frames.every((frame) => frame.bgAmt > 0.5), 'the background layer never turns off');
});

test('forcing an effect loops it on its own and the other track stays out of the way', () => {
  const autopilot = createGaussianShowAutopilot(5);
  autopilot.force('spots');
  const frames = run(autopilot, 40);
  assert.ok(frames.every((frame) => frame.effect === 'spots'));
  assert.ok(frames.some((frame) => frame.spotAmt > 0.6));
  autopilot.force('expand+ring');
  const both = run(autopilot, 30);
  assert.ok(both.some((frame) => frame.effect === 'expand+ring'));
  assert.ok(both.every((frame) => frame.spotAmt === 0));
});

test('the expansion closes in on the subject, holds and opens again without hiding the subject', () => {
  const autopilot = createGaussianShowAutopilot(5);
  autopilot.force('expand');
  const radii = run(autopilot, 12).filter((frame) => frame.expandAmt > 0.5).map((frame) => frame.expandR);
  assert.ok(Math.max(...radii) > 4, 'it starts and ends far from the subject');
  assert.ok(Math.min(...radii) >= 1.5, 'the front never goes into the subject');
});

test('the void opens beside the subject, away from its centre', () => {
  const focus = { center: [0, 0, 0], spread: [0.25, 0.25, 0.25] };
  const autopilot = createGaussianShowAutopilot(5, 'hero-right', { focus });
  autopilot.force('void');
  const frames = run(autopilot, 12).filter((frame) => frame.voidAmt > 0.3);
  assert.ok(frames.length > 20);
  for (const frame of frames) {
    assert.ok(Math.abs(frame.voidPos[0]) > 0.25 * 1.2, 'the hole is not on the subject');
    assert.ok(frame.voidRadius >= 0.6 && frame.voidRadius <= 1.1);
  }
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
  for (const name of ['uShowSpotAmt', 'uShowGlitchAmt', 'uShowFogAmt', 'uShowZoneAmt', 'uShowFixedAmt', 'uShowVoidAmt', 'showVoidPull', 'showGlitchOffset', 'showZoneMask']) {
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
    uniform4fv() {},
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
