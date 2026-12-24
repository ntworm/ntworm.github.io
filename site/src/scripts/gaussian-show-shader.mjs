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
uniform vec3 uShowFixedCol2;
uniform float uShowGridAmt;
uniform float uShowLineAmt;
uniform float uShowLinePos;
uniform vec3 uShowLineDir;
uniform float uShowExpandAmt;
uniform float uShowExpandR;
uniform float uShowBgAmt;
uniform float uShowFrontAllow;
uniform float uShowBgTime;
uniform vec3 uShowBgRayPos;
uniform vec3 uShowBgRayDir;
uniform vec3 uShowBgRayCol;
uniform float uShowSmokeAmt;
uniform float uShowSmokeAmbient;
uniform float uShowSmokeOpacity;
uniform float uShowSmokeNear;
uniform float uShowSmokeSpacing;
uniform vec3 uShowEye;
uniform float uShowUp;
uniform float uShowSmokeSolo;
uniform float uShowRingAmt;
uniform vec4 uShowDropA;
uniform vec4 uShowDropB;
uniform vec4 uShowDropC;
uniform vec3 uShowDropGain;
uniform vec3 uShowRingCol;
uniform float uShowDissolveAmt;
uniform float uShowDissolveZone;
uniform float uShowDustScale;
uniform float uShowVoidAmt;
uniform vec3 uShowVoidPos;
uniform float uShowVoidRadius;
uniform vec3 uShowVoidRim;

// Lights work in the space of the bounds scaled back to the true proportions
// of the capture (iso), so a cone stays round and narrow on every axis.
vec3 showSpot(vec3 point, vec3 origin, vec3 direction, vec3 color, vec3 iso) {
  vec3 toPoint = (point - origin) * iso;
  float distanceToPoint = max(length(toPoint), 0.001);
  float angle = dot(toPoint / distanceToPoint, normalize(direction * iso));
  float cone = smoothstep(uShowSpotCone, mix(uShowSpotCone, 1.0, 0.5), angle);
  float falloff = 1.0 / (1.0 + distanceToPoint * distanceToPoint * 0.5);
  return color * cone * falloff;
}

// The light one point of smoke gathers from one beam: inside the cone, with
// the fall of the distance and the Henyey-Greenstein phase (g = 0.35), so a
// beam that comes toward the camera glows more, as at a show. A small halo
// shows the lamp itself in the haze.
// Drops of light (ANEL of SplatDeck): a pulse starts at one point of the
// capture and a round wave spreads from it, with a tail behind the front that
// lights what it has crossed. It fades fast with the distance, so it stays
// around its own point and never washes the whole scene.
float showDrop(vec4 drop, float gain, vec3 point, vec3 iso) {
  if (gain < 0.001) return 0.0;
  float reach = length((point - drop.xyz) * iso) + 0.03 * sin(dot(point, vec3(5.0, 3.0, 4.0)));
  float gap = drop.w - reach;
  float wave = gap < 0.0 ? exp(-(gap * gap) / 0.008) : exp(-gap / 0.16);
  float seed = exp(-(reach * reach) / 0.006) * 0.6;
  return (wave + seed) * gain / (1.0 + 7.0 * reach * reach);
}

vec3 showBeam(vec3 point, vec3 origin, vec3 direction, vec3 color, vec3 eye, float cone, vec3 iso) {
  vec3 toPoint = (point - origin) * iso;
  float distanceToPoint = max(length(toPoint), 0.001);
  vec3 ray = toPoint / distanceToPoint;
  float halo = exp(-(distanceToPoint * distanceToPoint) / 0.02) * 0.5;
  float along = dot(ray, normalize(direction * iso));
  float beam = smoothstep(cone, mix(cone, 1.0, 0.2), along);
  float falloff = 1.0 / (1.0 + distanceToPoint * distanceToPoint * 0.35);
  float phase = min(pow(1.1225 / (1.1225 - 0.7 * dot(ray, eye)), 1.5), 3.0);
  return color * (beam * falloff * phase + halo);
}
`;

/**
 * Runs right after the local position of the splat is read: pieces of the
 * capture jump to the wrong place (DESLOCAR) or whole rows slide sideways
 * (CORROMPER), each piece on a step of the clock of its own.
 */
export const SHOW_GLSL_POSITION = `
  // The second splat object of the scene is the smoke (gaussian-show-smoke.mjs).
  float showSmoke = step(0.5, float(transformIndex));
  if (showSmoke > 0.5) {
    // The haze rolls in place: each point drifts a little on a slow path of its own.
    float showSmokeSeed = particleHash(float(index) * 0.73 + 3.0) * 6.2831853;
    particleLocalPos += sin(vec3(0.11, 0.08, 0.09) * uShowBgTime + vec3(showSmokeSeed, showSmokeSeed * 1.7, showSmokeSeed * 2.3)) * uShowSmokeSpacing * 1.6;
  }
  vec3 showSpan = max(uParticleBoundsMax - uParticleBoundsMin, vec3(0.0001));
  vec3 showIso = showSpan / max(showSpan.x, max(showSpan.y, showSpan.z));
  vec3 showUnit = (particleLocalPos - uParticleBoundsMin) / showSpan;
  vec3 showFocusUnit = (showUnit * 2.0 - 1.0 - uShowFocusCenter) / max(uShowFocusSpread, vec3(0.05));
  // The subject (the front of the scene, where the camera turns) is never undone:
  // except for the brief moments the loop opens it (uShowFrontAllow).
  float showGuard = mix(smoothstep(1.1, 1.8, length(showFocusUnit * vec3(1.0, 0.7, 1.0))), 1.0, uShowFrontAllow);
  vec3 showGlitchOffset = vec3(0.0);
  float showGlitchEnv = 0.0;
  float showGlitchAmount = uShowGlitchAmt;
  if (showGlitchAmount > 0.001) {
    // Every piece runs its own slow cycle: it glides out, holds, glides back.
    vec3 showCell = floor(showFocusUnit * vec3(1.5, 1.5, 1.5));
    float showCellId = dot(showCell, vec3(1.0, 7.0, 13.0));
    float showCycle = uShowGlitchTime * 0.4 + particleHash(showCellId * 1.3 + uShowGlitchSeed);
    float showSlot = floor(showCycle);
    float showFrac = fract(showCycle);
    float showPick = particleHash(showCellId + showSlot * 31.7 + uShowGlitchSeed);
    float showOn = step(1.0 - 0.36 * showGlitchAmount, showPick);
    float showGlide = smoothstep(0.0, 0.3, showFrac) * (1.0 - smoothstep(0.58, 0.9, showFrac));
    showGlitchEnv = showOn * showGlide;
    vec3 showJump = normalize(vec3(
      particleHash(showCellId + showSlot * 3.1 + 1.0) - 0.5,
      (particleHash(showCellId + showSlot * 5.3 + 2.0) - 0.5) * 0.4,
      particleHash(showCellId + showSlot * 7.9 + 3.0) - 0.5
    ) + vec3(0.0001));
    vec3 showDisplace = showJump * (0.12 + 0.2 * particleHash(showCellId + 9.0)) * uShowFocusSpread * showSpan;
    float showRow = floor(showFocusUnit.y * 10.0);
    float showRowCycle = uShowGlitchTime * 0.4 + particleHash(showRow * 2.3 + uShowGlitchSeed);
    float showRowSlot = floor(showRowCycle);
    float showRowFrac = fract(showRowCycle);
    float showRowOn = step(1.0 - 0.3 * showGlitchAmount, particleHash(showRow + showRowSlot * 17.3 + uShowGlitchSeed));
    float showRowGlide = smoothstep(0.0, 0.3, showRowFrac) * (1.0 - smoothstep(0.58, 0.9, showRowFrac));
    vec3 showSlide = vec3((particleHash(showRow * 1.7 + showRowSlot * 2.9) - 0.5) * 1.0 * uShowFocusSpread.x * showSpan.x, 0.0, 0.0);
    float showSlideKind = step(0.5, uShowGlitchKind) * step(0.05, uShowGlitchAmt);
    showGlitchOffset = mix(showDisplace * showGlitchEnv, showSlide * showRowOn * showRowGlide, showSlideKind);
    showGlitchEnv = mix(showGlitchEnv, showRowOn * showRowGlide, showSlideKind) * showGuard;
    showGlitchOffset *= showGuard;
  }
  // VAZIO (SplatDeck): a hole outside the subject pulls the near points in with
  // a slow turn and lets them go again. It works in the local space of the
  // capture, so the haze (the second splat object) never feels it.
  float showVoidPull = 0.0;
  if (uShowVoidAmt > 0.001 && showSmoke < 0.5) {
    vec3 showNormalized = showUnit * 2.0 - 1.0;
    vec3 showVoidLocal = uParticleBoundsMin + (uShowVoidPos * 0.5 + 0.5) * showSpan;
    float showHoleDistance = length((uShowVoidPos - showNormalized) * showIso);
    showVoidPull = (1.0 - smoothstep(0.0, uShowVoidRadius, showHoleDistance)) * uShowVoidAmt * showGuard;
    float showTurn = showVoidPull * 1.1;
    vec3 showAround = particleLocalPos - showVoidLocal;
    float showCos = cos(showTurn);
    float showSin = sin(showTurn);
    vec3 showTurned = vec3(showAround.x * showCos - showAround.z * showSin, showAround.y, showAround.x * showSin + showAround.z * showCos);
    float showFall = showVoidPull * (0.3 + 0.2 * particleHash(float(index) * 0.31 + 2.0));
    showGlitchOffset += showVoidLocal + showTurned * (1.0 - showFall) - particleLocalPos;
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
    showFogDensity = exp(-pow(showFogDistance / uShowFogRadius, 1.7) * 1.6) * showFogNoise * uShowFogAmt * showZoneMask * showGuard;
    cam.xyz += particleDrift * showFogDensity * 0.06;
  }

  float showLineMask = 0.0;
  if (uShowLineAmt > 0.001) {
    float showCoord = dot(showFocusUnit, normalize(uShowLineDir));
    float showLinesA = 1.0 - smoothstep(0.05, 0.2, abs(showCoord - uShowLinePos));
    float showLinesB = 1.0 - smoothstep(0.05, 0.2, abs(showCoord - uShowLinePos + 1.1));
    float showLinesC = 1.0 - smoothstep(0.05, 0.2, abs(showCoord - uShowLinePos + 2.3));
    showLineMask = clamp(showLinesA + showLinesB * 0.8 + showLinesC * 0.6, 0.0, 1.0) * uShowLineAmt * showGuard;
    cam.xyz += particleDrift * showLineMask * 0.05;
    // The front of the line throws dust off and ripples what it crosses.
    cam.xyz += particleDrift * showLineMask * step(0.6, particleSeed) * uShowDustScale * 0.3;
    cam.y += sin(showCoord * 7.0 + uShowBgTime * 1.3) * showLineMask * uShowDustScale * 0.06;
  }
  // EXPANDIR: the zone is built from the subject outwards, and taken back. What
  // lies beyond the front is not built yet: it floats away as dust and fades.
  float showExpandFront = 0.0;
  float showExpandGone = 0.0;
  if (uShowExpandAmt > 0.001) {
    float showExpandDistance = length(showFocusUnit * vec3(0.8, 1.0, 0.8));
    float showExpandOffset = (showExpandDistance - uShowExpandR) / 0.2;
    showExpandFront = exp(-showExpandOffset * showExpandOffset) * uShowExpandAmt * showGuard;
    showExpandGone = smoothstep(uShowExpandR, uShowExpandR + 0.5, showExpandDistance) * uShowExpandAmt * showGuard;
    cam.xyz += particleDrift * showExpandGone * uShowDustScale * (0.1 + particleSeed * 0.25);
    cam.xyz += particleDrift * showExpandFront * 0.05;
    cam.y += sin(showExpandDistance * 9.0 - uShowBgTime * 1.6) * showExpandFront * uShowDustScale * 0.05;
  }
  // ZONAS: the middle or the back ring around the subject dissolves into dust and comes back.
  float showDissolve = 0.0;
  if (uShowDissolveAmt > 0.001) {
    float showRingDistance = length(showFocusUnit * vec3(1.0, 0.6, 1.0));
    float showMiddleZone = smoothstep(1.1, 1.4, showRingDistance) * (1.0 - smoothstep(2.3, 2.6, showRingDistance));
    float showBackZone = smoothstep(2.3, 2.6, showRingDistance);
    float showZone = uShowDissolveZone < 1.5 ? showMiddleZone : showBackZone;
    showDissolve = smoothstep(particleSeed - 0.12, particleSeed + 0.12, uShowDissolveAmt * 1.15) * showZone * showGuard;
    vec3 showRise = particleDrift + vec3(0.0, -0.6, 0.0);
    cam.xyz += showRise * showDissolve * uShowDustScale * (0.5 + particleSeed);
  }
  // The smoke takes none of the displacements of the capture.
  if (showSmoke > 0.5) cam = viewTransform * vec4(particleLocalPos, 1.0);
`;

/** Runs on the colour of the splat, before the tone compression. */
export const SHOW_GLSL_COLOR = `
  vColor.rgb *= 1.0 - uShowDim;
  vec3 showLight = vec3(0.0);
  if (uShowFixedAmt > 0.001) {
    float showFixedField = 1.0 - smoothstep(uShowFixedRadius * 0.2, uShowFixedRadius, length(particleNormalized - uShowFixedPos));
    vec3 showFixedMix = mix(uShowFixedCol2, uShowFixedCol, showFixedField);
    float showFixedRim = showFixedField * (1.0 - showFixedField) * 4.0;
    showLight += (showFixedMix + vec3(1.0, 0.1, 0.12) * showFixedRim * 0.55) * showFixedField * uShowFixedAmt * 1.15;
  }
  if (uShowSpotAmt > 0.001) {
    showLight += (
      showSpot(particleNormalized, uShowSpotPosA, uShowSpotDirA, uShowSpotColA, showIso)
      + showSpot(particleNormalized, uShowSpotPosB, uShowSpotDirB, uShowSpotColB, showIso)
      + showSpot(particleNormalized, uShowSpotPosC, uShowSpotDirC, uShowSpotColC, showIso)
    ) * uShowSpotAmt * 1.5;
  }
  // A floor of its own, so a light is seen on the darkest splats too.
  vColor.rgb += (particleBaseColor * 1.6 + 0.06) * showLight;
  if (showFogDensity > 0.001) {
    vColor.rgb = mix(vColor.rgb, uShowFogCol * (0.3 + dot(particleBaseColor, vec3(0.75))), clamp(showFogDensity * 0.7, 0.0, 0.28));
    vColor.rgb += uShowFogCol * showFogDensity * 0.05;
  }
  if (uShowZoneAmt > 0.001) {
    float showBand = 1.0 - smoothstep(0.07, 0.22, abs(showDepth - uShowZoneBand));
    vColor.rgb = mix(vColor.rgb, particleBaseColor * uShowZoneTint * 1.9 + uShowZoneTint * 0.03, showBand * uShowZoneAmt * 0.6);
  }
  vColor.rgb += (vec3(0.0, 0.04, 0.09) + particleBaseColor * 0.12) * showGlitchEnv * max(uShowGlitchAmt, 0.3);
  if (uShowGridAmt > 0.001) {
    vec3 showLattice = abs(fract(showFocusUnit * 2.2 + 0.5) - 0.5);
    vec3 showEdge = 1.0 - smoothstep(0.01, 0.035, showLattice);
    float showGridMask = clamp(showEdge.x * showEdge.y + showEdge.y * showEdge.z + showEdge.x * showEdge.z, 0.0, 1.0);
    vColor.rgb += vec3(0.35, 0.6, 1.0) * showGridMask * uShowGridAmt * (0.35 + dot(particleBaseColor, vec3(0.5)));
  }
  vColor.rgb += mix(vec3(0.55, 0.25, 1.0), vec3(1.0, 0.18, 0.3), particleSeed) * showLineMask * (0.2 + dot(particleBaseColor, vec3(0.7))) * 0.6;
  vColor.rgb += mix(vec3(0.2, 0.55, 1.0), vec3(0.8, 0.3, 1.0), particleSeed) * showExpandFront * (0.2 + dot(particleBaseColor, vec3(0.7))) * 0.9;
  if (uShowBgAmt > 0.001) {
    float showSpark = step(0.982, particleHash(float(index) * 0.37 + 11.0));
    float showTwinkle = pow(0.5 + 0.5 * sin(uShowBgTime * 0.6 + particleHash(float(index) + 5.0) * 40.0), 3.0);
    vec3 showSparkColor = mix(vec3(0.55, 0.3, 1.0), vec3(0.3, 0.6, 1.0), particleSeed);
    vColor.rgb += (particleBaseColor * 1.1 + 0.05) * showSparkColor * showSpark * showTwinkle * uShowBgAmt * 0.7;
    float showWaveD = length(particleNormalized - uShowFocusCenter);
    float showWavePhase = fract(uShowBgTime * 0.06);
    float showWaveOffset = (showWaveD - showWavePhase * 2.2) / 0.1;
    float showWave = exp(-showWaveOffset * showWaveOffset) * (1.0 - showWavePhase);
    vColor.rgb += showSparkColor * (0.1 + particleBaseColor) * showWave * uShowBgAmt * 0.35;
    float showRayAngle = dot(normalize((particleNormalized - uShowBgRayPos) * showIso), normalize(uShowBgRayDir * showIso));
    float showRay = smoothstep(0.985, 0.998, showRayAngle);
    vColor.rgb += vec3(0.35, 0.45, 1.0) * (0.1 + particleBaseColor) * showRay * uShowBgAmt * 0.4;
  }
  float showRingLight = 0.0;
  if (uShowRingAmt > 0.001) {
    showRingLight = max(showDrop(uShowDropA, uShowDropGain.x, particleNormalized, showIso), max(showDrop(uShowDropB, uShowDropGain.y, particleNormalized, showIso), showDrop(uShowDropC, uShowDropGain.z, particleNormalized, showIso))) * uShowRingAmt;
  }
  vColor.rgb += uShowRingCol * (particleBaseColor * 1.5 + 0.08) * showRingLight * 2.4;
  vColor.a *= (1.0 - showDissolve * 0.88) * (1.0 - showExpandGone * 0.7) * (1.0 - showVoidPull * 0.25);
  vColor.rgb += uShowVoidRim * (0.15 + particleBaseColor) * showVoidPull * (1.0 - showVoidPull * 0.6) * 1.2;
  vColor.rgb += mix(vec3(0.55, 0.3, 1.0), vec3(0.3, 0.6, 1.0), particleSeed) * showDissolve * (1.0 - showDissolve) * 0.5;
  if (showSmoke > 0.5) {
    // A point of smoke has no colour of its own: it shows the light it gathers.
    vec3 smokeEye = normalize((uShowEye - particleNormalized) * showIso);
    vec3 smokeSum = showBeam(particleNormalized, uShowBgRayPos, uShowBgRayDir, uShowBgRayCol, smokeEye, 0.993, showIso);
    if (uShowSpotAmt > 0.001) {
      smokeSum += showBeam(particleNormalized, uShowSpotPosA, uShowSpotDirA, uShowSpotColA * uShowSpotAmt, smokeEye, uShowSpotCone, showIso);
      smokeSum += showBeam(particleNormalized, uShowSpotPosB, uShowSpotDirB, uShowSpotColB * uShowSpotAmt, smokeEye, uShowSpotCone, showIso);
      smokeSum += showBeam(particleNormalized, uShowSpotPosC, uShowSpotDirC, uShowSpotColC * uShowSpotAmt, smokeEye, uShowSpotCone, showIso);
    }
    smokeSum += uShowRingCol * showRingLight * 0.15;
    // Rolls of smoke: low-frequency density that drifts slowly upward.
    vec3 smokeFlow = showFocusUnit * 0.55 + vec3(0.0, -uShowUp * uShowBgTime * 0.025, uShowBgTime * 0.015);
    float smokeNoise = (sin(dot(smokeFlow, vec3(2.1, 1.3, 1.7)))
      + sin(dot(smokeFlow.yzx, vec3(1.9, 2.6, 1.1)) + 1.3)
      + 0.5 * sin(dot(smokeFlow.zxy, vec3(4.3, 3.1, 3.7)) + 2.1)) / 2.5;
    float smokeRing = length(showFocusUnit.xz) / 1.8;
    float smokeHeight = showFocusUnit.y * uShowUp;
    float smokeEdge = (1.0 - smoothstep(0.7, 1.0, smokeRing))
      * smoothstep(-1.0, -0.5, smokeHeight) * (1.0 - smoothstep(2.4, 3.0, smokeHeight));
    float smokeNear = smoothstep(uShowSmokeNear * 0.5, uShowSmokeNear * 1.2, cam.z);
    // Banks of haze roll across the subject: a wide, slow wave of density.
    float smokeBank = 0.35 + 0.65 * smoothstep(-0.6, 0.8, sin(dot(showFocusUnit.xz, vec2(0.8, 0.5)) * 1.1 - uShowBgTime * 0.12));
    float smokeDensity = clamp(0.55 + smokeNoise * 0.6, 0.0, 1.0) * smokeBank * smokeEdge * smokeNear;
    float smokePeak = max(smokeSum.r, max(smokeSum.g, smokeSum.b));
    float smokeLit = 1.0 - exp(-smokePeak);
    vec3 smokeTint = smokePeak > 0.0001 ? smokeSum / smokePeak : vec3(1.0);
    float smokeBody = uShowSmokeAmt * smokeDensity;
    // The resting haze settles low and thins out upward, so its top never shows as a dome.
    float smokeAmbient = uShowSmokeAmbient * (1.0 - smoothstep(0.0, 2.2, smokeHeight) * 0.85);
    float smokeShow = smokeLit + smokeAmbient;
    vec3 smokeGive = smokeTint * smokeLit + vec3(0.42, 0.46, 0.6) * smokeAmbient;
    float smokeFade = clamp(smokeBody * smokeShow, 0.0, 1.0);
    vColor = vec4(smokeGive * smokeBody / max(smokeFade, 0.0001), smokeFade * uShowSmokeOpacity);
    // Fill rate: a point that would barely show is not drawn at all (most of
    // them near the camera), and none grows past 150 px on screen.
    float smokeSize = length(majorAxis);
    float smokeKeep = step(0.00025, vColor.a) * min(1.0, 150.0 / max(smokeSize, 0.001));
    majorAxis *= smokeKeep;
    minorAxis *= smokeKeep;
  } else if (uShowSmokeSolo > 0.5) {
    vColor.a = 0.0;
  }
`;
