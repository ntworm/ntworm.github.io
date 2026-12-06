// GLSL chunks of the show effects, spliced into the gsplat vertex shader by
// augmentGaussianVertexShader (gaussian-particle-effects.mjs).

/** GLSL declarations, placed before `main`. */
export const SHOW_GLSL_DECLARATIONS = `
uniform float uShowDim;
uniform vec2 uShowDepthRange;
uniform float uShowZoneLimit;
uniform vec3 uShowFocusCenter;
uniform vec3 uShowFocusSpread;
uniform float uShowFixedAmt;
uniform vec3 uShowFixedPos;
uniform vec3 uShowFixedCol;
uniform float uShowFixedRadius;
uniform float uShowSpotAmt;
uniform float uShowSpotCone;
uniform vec3 uShowSpotPosA;
uniform vec3 uShowSpotPosB;
uniform vec3 uShowSpotPosC;
uniform vec3 uShowSpotDirA;
uniform vec3 uShowSpotDirB;
uniform vec3 uShowSpotDirC;
uniform vec3 uShowSpotColA;
uniform vec3 uShowSpotColB;
uniform vec3 uShowSpotColC;
uniform float uShowGlitchAmt;
uniform float uShowGlitchTime;
uniform float uShowGlitchKind;
uniform float uShowGlitchSeed;
uniform float uShowFogAmt;
uniform vec3 uShowFogCenter;
uniform float uShowFogRadius;
uniform vec3 uShowFogCol;
uniform float uShowZoneAmt;
uniform float uShowZoneBand;
uniform vec3 uShowZoneTint;

vec3 showSpot(vec3 point, vec3 origin, vec3 direction, vec3 color) {
  vec3 toPoint = point - origin;
  float distanceToPoint = max(length(toPoint), 0.001);
  float angle = dot(toPoint / distanceToPoint, normalize(direction));
  float cone = smoothstep(uShowSpotCone, mix(uShowSpotCone, 1.0, 0.5), angle);
  float falloff = 1.0 / (1.0 + distanceToPoint * distanceToPoint * 0.5);
  return color * cone * falloff;
}
`;

/**
 * Runs right after the local position of the splat is read: pieces of the
 * capture jump to the wrong place (DESLOCAR) or whole rows slide sideways
 * (CORROMPER), each piece on a step of the clock of its own.
 */
export const SHOW_GLSL_POSITION = `
  vec3 showSpan = max(uParticleBoundsMax - uParticleBoundsMin, vec3(0.0001));
  vec3 showUnit = (particleLocalPos - uParticleBoundsMin) / showSpan;
  vec3 showFocusUnit = (showUnit * 2.0 - 1.0 - uShowFocusCenter) / max(uShowFocusSpread, vec3(0.05));
  vec3 showGlitchOffset = vec3(0.0);
  float showGlitchFlag = 0.0;
  if (uShowGlitchAmt > 0.001) {
    float showStep = floor(uShowGlitchTime * 0.8);
    vec3 showCell = floor(showFocusUnit * vec3(1.5, 1.5, 1.5));
    float showCellId = dot(showCell, vec3(1.0, 7.0, 13.0));
    float showPieceHash = particleHash(showCellId + showStep * 31.7 + uShowGlitchSeed);
    float showPiece = step(1.0 - 0.4 * uShowGlitchAmt, showPieceHash);
    vec3 showJump = normalize(vec3(
      particleHash(showCellId + showStep * 3.1 + 1.0) - 0.5,
      (particleHash(showCellId + showStep * 5.3 + 2.0) - 0.5) * 0.5,
      particleHash(showCellId + showStep * 7.9 + 3.0) - 0.5
    ) + vec3(0.0001));
    vec3 showDisplace = showJump * (0.3 + 0.5 * particleHash(showCellId + 9.0)) * uShowFocusSpread * showSpan * 1.0;
    float showRow = floor(showFocusUnit.y * 8.0);
    float showRowHash = particleHash(showRow + showStep * 17.3 + uShowGlitchSeed);
    float showRowOn = step(1.0 - 0.35 * uShowGlitchAmt, showRowHash);
    vec3 showSlide = vec3((particleHash(showRow * 1.7 + showStep * 2.9) - 0.5) * 3.0 * uShowFocusSpread.x * showSpan.x, 0.0, 0.0);
    float showSlideKind = step(0.5, uShowGlitchKind);
    showGlitchOffset = mix(showDisplace * showPiece, showSlide * showRowOn, showSlideKind);
    showGlitchFlag = mix(showPiece, showRowOn, showSlideKind);
  }
`;

/** Runs before the projection: the depth zone of the splat and the drift of the fog. */
export const SHOW_GLSL_VIEW = `
  float showDepth = clamp(
    (length(cam.xyz) - uShowDepthRange.x) / max(uShowDepthRange.y - uShowDepthRange.x, 0.001),
    0.0,
    1.0
  );
  float showZoneMask = 1.0;
  if (uShowZoneLimit > 0.5) {
    float showFront = 1.0 - smoothstep(0.3, 0.4, showDepth);
    float showMiddle = smoothstep(0.26, 0.36, showDepth) * (1.0 - smoothstep(0.64, 0.74, showDepth));
    float showBack = smoothstep(0.6, 0.7, showDepth);
    showZoneMask = uShowZoneLimit < 1.5 ? showFront : (uShowZoneLimit < 2.5 ? showMiddle : showBack);
  }
  float showFogDensity = 0.0;
  if (uShowFogAmt > 0.001) {
    float showFogDistance = length(particleNormalized - uShowFogCenter);
    float showFogNoise = clamp(0.3 + particleFlowNoise * 0.9, 0.0, 1.0);
    showFogDensity = exp(-pow(showFogDistance / uShowFogRadius, 1.7) * 1.6) * showFogNoise * uShowFogAmt * showZoneMask;
    cam.xyz += particleDrift * showFogDensity * 0.06;
  }
`;

/** Runs on the colour of the splat, before the tone compression. */
export const SHOW_GLSL_COLOR = `
  vColor.rgb *= 1.0 - uShowDim;
  vec3 showLight = vec3(0.0);
  if (uShowFixedAmt > 0.001) {
    float showFixedField = 1.0 - smoothstep(uShowFixedRadius * 0.2, uShowFixedRadius, length(particleNormalized - uShowFixedPos));
    showLight += uShowFixedCol * showFixedField * uShowFixedAmt * 1.2;
  }
  if (uShowSpotAmt > 0.001) {
    showLight += (
      showSpot(particleNormalized, uShowSpotPosA, uShowSpotDirA, uShowSpotColA)
      + showSpot(particleNormalized, uShowSpotPosB, uShowSpotDirB, uShowSpotColB)
      + showSpot(particleNormalized, uShowSpotPosC, uShowSpotDirC, uShowSpotColC)
    ) * uShowSpotAmt * 1.9;
  }
  vColor.rgb += (particleBaseColor * 1.4 + 0.015) * showLight;
  if (showFogDensity > 0.001) {
    vColor.rgb = mix(vColor.rgb, uShowFogCol * (0.3 + dot(particleBaseColor, vec3(0.75))), clamp(showFogDensity * 0.7, 0.0, 0.5));
    vColor.rgb += uShowFogCol * showFogDensity * 0.12;
  }
  if (uShowZoneAmt > 0.001) {
    float showBand = 1.0 - smoothstep(0.07, 0.22, abs(showDepth - uShowZoneBand));
    vColor.rgb = mix(vColor.rgb, particleBaseColor * uShowZoneTint * 1.9 + uShowZoneTint * 0.03, showBand * uShowZoneAmt);
  }
  if (showGlitchFlag > 0.5) {
    vColor.rgb += vec3(0.0, 0.05, 0.09) * uShowGlitchAmt + particleBaseColor * 0.3;
  }
`;
