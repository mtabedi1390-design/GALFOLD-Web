export const STAR_VERTEX = /* glsl */ `
  attribute vec3 aPosA;
  attribute vec3 aPosB;
  attribute vec3 aColA;
  attribute vec3 aColB;
  attribute vec4 aMetaA;
  attribute vec4 aMetaB;

  uniform float uMorph;
  uniform float uFold;
  uniform float uUncertainty;
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uSizeScale;
  uniform float uSliceActive;
  uniform float uSliceZ;
  uniform float uSliceWidth;
  uniform float uPolarity;
  uniform float uOpacity;

  varying vec3 vColor;
  varying float vAlpha;
  varying float vSliceBoost;

  void main() {
    float m = smoothstep(0.0, 1.0, uMorph);
    vec3 p = mix(aPosA, aPosB, m);
    vec3 c = mix(aColA, aColB, m);
    vec4 meta = mix(aMetaA, aMetaB, m);

    // Subtle differential breathing in observer sky plane (imperceptibly calm)
    float r = length(p.xy);
    float drift = uTime * 0.018 / (1.0 + r * 0.55);
    float cd = cos(drift);
    float sd = sin(drift);
    vec2 xy = vec2(p.x * cd - p.y * sd, p.x * sd + p.y * cd);

    // Exact line-of-sight unfolding from the z = 0 sky plate
    float zBase = p.z * uFold;

    // Posterior null-space dispersion strictly along unobserved z_los
    float sigmaZ = meta.z;
    float randZ = meta.w;
    float shimmer = sin(uTime * 0.65 + randZ * 4.2 + r * 1.3) * 0.14;
    float zDisp = uUncertainty * uFold * sigmaZ * (randZ * 1.25 + shimmer);
    float zFinal = zBase + zDisp;

    // Morph arc lift so particles glide spatially when switching atlas plates
    float arc = sin(m * 3.14159265) * 0.35 * randZ;
    zFinal += arc * uFold;

    vec4 mvPosition = modelViewMatrix * vec4(xy.x, xy.y, zFinal, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    // Perspective point size with safe clamp (calibrated for crisp PSF across distances)
    float dist = max(2.2, -mvPosition.z);
    float baseSize = meta.x * uSizeScale * uPixelRatio * (30.0 / dist);
    // Slightly soften/broaden particles when dispersed into posterior cloud
    baseSize *= (1.0 + uUncertainty * 0.38 * abs(randZ) * 0.42);
    gl_PointSize = clamp(baseSize, 1.0, 16.0);

    // Tint dispersed uncertainty particles toward cool spectral slate
    float uncMix = clamp(uUncertainty * abs(randZ) * 0.48, 0.0, 0.82);
    vec3 slatePos = vec3(0.48, 0.64, 0.78);
    vec3 col = mix(c, slatePos, uncMix);

    // Tomographic slice highlighting along z_los
    float sliceDist = abs(zFinal - uSliceZ);
    float inSlice = 1.0 - smoothstep(uSliceWidth * 0.5, uSliceWidth * 1.35, sliceDist);
    float sliceFactor = mix(1.0, mix(0.08, 1.35, inSlice), uSliceActive);
    vSliceBoost = inSlice * uSliceActive;

    // Warm brass accent inside active tomographic slab
    vec3 brass = vec3(0.95, 0.76, 0.44);
    col = mix(col, mix(col, brass, 0.48), vSliceBoost);

    // Slight attenuation of alpha when flattened so 2D core preserves dynamic range
    float foldAlpha = mix(0.68, 0.96, uFold);
    float uncAlpha = 1.0 - uUncertainty * 0.24;

    // Convert to archival negative glass-plate silver-halide ink when uPolarity = 1
    float lum = dot(col, vec3(0.299, 0.587, 0.114));
    vec3 negInk = mix(vec3(0.12, 0.105, 0.09), vec3(0.16, 0.30, 0.44), uncMix * 0.92);
    negInk = mix(negInk, vec3(0.48, 0.27, 0.08), vSliceBoost * 0.8);
    // Warm-core stars become slightly denser sepia-soot on negative plate
    float warmth = clamp(c.r - c.b, 0.0, 0.4);
    negInk = mix(negInk, vec3(0.085, 0.07, 0.055), warmth * 1.45);

    vColor = mix(col, negInk, uPolarity);
    // Softer alpha in negative NormalBlending builds velvety photographic-plate gradation
    float negAlphaBoost = mix(0.86, 0.24 + lum * 0.24, uPolarity);
    vAlpha = meta.y * foldAlpha * uncAlpha * sliceFactor * negAlphaBoost * uOpacity;
  }
`;

export const STAR_FRAGMENT = /* glsl */ `
  uniform float uPolarity;
  varying vec3 vColor;
  varying float vAlpha;
  varying float vSliceBoost;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d2 = dot(uv, uv);
    if (d2 > 0.25) discard;

    float d = sqrt(d2) * 2.0; // 0..1
    // Crisp astronomical PSF: bright pinpoint core + gentle wing
    float core = exp(-d * d * 9.5);
    float halo = exp(-d * d * 2.8) * 0.42;
    float kernel = core + halo;

    float alpha = vAlpha * kernel;
    if (alpha < 0.004) discard;

    // In positive additive mode, push slight luminous core; in negative, keep ink crisp
    vec3 finalCol = mix(vColor * (0.9 + core * 0.55 + vSliceBoost * 0.3), vColor, uPolarity);
    gl_FragColor = vec4(finalCol, clamp(alpha, 0.0, 0.96));
  }
`;

export const GHOST_VERTEX = /* glsl */ `
  attribute vec3 aPosA;
  attribute vec3 aPosB;
  attribute vec4 aMetaA;
  attribute vec4 aMetaB;

  uniform float uMorph;
  uniform float uFold;
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uGhostOpacity;

  varying float vAlpha;

  void main() {
    float m = smoothstep(0.0, 1.0, uMorph);
    vec3 p = mix(aPosA, aPosB, m);
    vec4 meta = mix(aMetaA, aMetaB, m);

    float r = length(p.xy);
    float drift = uTime * 0.018 / (1.0 + r * 0.55);
    float cd = cos(drift);
    float sd = sin(drift);
    vec2 xy = vec2(p.x * cd - p.y * sd, p.x * sd + p.y * cd);

    // Always pinned to the observed 2D glass plate (z = 0)
    vec4 mvPosition = modelViewMatrix * vec4(xy.x, xy.y, 0.0, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float dist = max(2.2, -mvPosition.z);
    gl_PointSize = clamp(meta.x * uPixelRatio * (21.0 / dist), 0.9, 8.5);

    // Emerges as galaxy unfolds away from z = 0
    float vis = smoothstep(0.08, 0.55, uFold);
    vAlpha = meta.y * vis * uGhostOpacity;
  }
`;

export const GHOST_FRAGMENT = /* glsl */ `
  uniform float uPolarity;
  varying float vAlpha;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d2 = dot(uv, uv);
    if (d2 > 0.25) discard;
    float k = exp(-d2 * 18.0);
    float a = vAlpha * k;
    if (a < 0.003) discard;
    vec3 col = mix(vec3(0.84, 0.78, 0.67), vec3(0.28, 0.24, 0.19), uPolarity);
    gl_FragColor = vec4(col, a);
  }
`;

export const TETHER_VERTEX = /* glsl */ `
  attribute vec3 aPosA;
  attribute vec3 aPosB;
  attribute float aEnd; // 0 = sky plate, 1 = unfolded 3D star

  uniform float uMorph;
  uniform float uFold;
  uniform float uTime;
  uniform float uRayOpacity;

  varying float vEnd;
  varying float vAlpha;

  void main() {
    float m = smoothstep(0.0, 1.0, uMorph);
    vec3 p = mix(aPosA, aPosB, m);

    float r = length(p.xy);
    float drift = uTime * 0.018 / (1.0 + r * 0.55);
    float cd = cos(drift);
    float sd = sin(drift);
    vec2 xy = vec2(p.x * cd - p.y * sd, p.x * sd + p.y * cd);

    float z = p.z * uFold * aEnd;
    vec4 mvPosition = modelViewMatrix * vec4(xy.x, xy.y, z, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    vEnd = aEnd;
    float lenVis = smoothstep(0.15, 1.0, abs(p.z));
    vAlpha = smoothstep(0.06, 0.45, uFold) * lenVis * uRayOpacity;
  }
`;

export const TETHER_FRAGMENT = /* glsl */ `
  uniform float uPolarity;
  varying float vEnd;
  varying float vAlpha;

  void main() {
    float grad = mix(0.22, 0.85, vEnd);
    float a = vAlpha * grad;
    if (a < 0.003) discard;
    vec3 posCol = mix(vec3(0.82, 0.62, 0.36), vec3(0.93, 0.88, 0.78), vEnd);
    vec3 negCol = mix(vec3(0.58, 0.36, 0.11), vec3(0.16, 0.14, 0.12), vEnd);
    gl_FragColor = vec4(mix(posCol, negCol, uPolarity), a);
  }
`;
