// The uniform table of the show effects and the writer of one frame.

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

// [uniform, key of the frame, kind (1 float, 3 vec3, 4 vec4), default, [min, max]]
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
  ['uShowDropA', 'dropA', 4, [0, 0, 0, -9]],
  ['uShowDropB', 'dropB', 4, [0, 0, 0, -9]],
  ['uShowDropC', 'dropC', 4, [0, 0, 0, -9]],
  ['uShowDropGain', 'dropGain', 3, [0, 0, 0]],
  ['uShowRingCol', 'ringCol', 3, [0.3, 0.4, 1]],
  ['uShowDissolveAmt', 'dissolveAmt', 1, 0, [0, 1]],
  ['uShowDissolveZone', 'dissolveZone', 1, 1],
  ['uShowDustScale', 'dustScale', 1, 0.3, [0, Infinity]],
  ['uShowVoidAmt', 'voidAmt', 1, 0, [0, 1]],
  ['uShowVoidPos', 'voidPos', 3, [0, 0, 0]],
  ['uShowVoidRadius', 'voidRadius', 1, 0.5, [0.2, 1.5]],
  ['uShowVoidRim', 'voidRim', 3, [0.9, 0.5, 1]],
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
    if (kind === 4) gl.uniform4fv(locations[name], new Float32Array(value));
    else if (kind === 3) gl.uniform3fv(locations[name], new Float32Array(value));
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
