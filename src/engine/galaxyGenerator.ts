import { ATLAS_PLATES, type MorphologyId } from "../data/galfold";

export interface GalaxyBuffers {
  id: MorphologyId;
  count: number;
  /** Observer-frame (x_sky, y_sky, z_los) */
  positions: Float32Array;
  /** Spectral RGB (0..1) tuned for positive optical chamber */
  colors: Float32Array;
  /** (size, alpha, sigmaZ, randGaussZ) */
  meta: Float32Array;
  /** Subset of particle indices used for hairline projection-ray tethers */
  tetherIndices: Uint32Array;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeGaussian(rng: () => number): () => number {
  let spare: number | null = null;
  return () => {
    if (spare !== null) {
      const v = spare;
      spare = null;
      return v;
    }
    let u = 0;
    let v = 0;
    while (u === 0) u = rng();
    while (v === 0) v = rng();
    const mag = Math.sqrt(-2.0 * Math.log(u));
    const z0 = mag * Math.cos(2.0 * Math.PI * v);
    spare = mag * Math.sin(2.0 * Math.PI * v);
    return z0;
  };
}

function sampleExp(rng: () => number, scale: number): number {
  return -scale * Math.log(Math.max(1e-6, 1 - rng()));
}

function clamp(x: number, lo: number, hi: number): number {
  return x < lo ? lo : x > hi ? hi : x;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * Rotate intrinsic galaxy coordinates (x, y, z_disk) into the observer frame:
 *   x_sky, y_sky = flat 2D sky plane (z_los = 0)
 *   z_los        = unobserved line-of-sight axis (positive toward observer)
 */
function toObserverFrame(
  x: number,
  y: number,
  z: number,
  incRad: number,
  paRad: number,
  yawRad = 0
): [number, number, number] {
  // Intrinsic azimuth twist in disk plane
  const cy = Math.cos(yawRad);
  const sy = Math.sin(yawRad);
  const x0 = x * cy - y * sy;
  const y0 = x * sy + y * cy;
  const z0 = z;

  // Tilt by inclination around X axis (i = 0 face-on, i = pi/2 edge-on)
  const ci = Math.cos(incRad);
  const si = Math.sin(incRad);
  const x1 = x0;
  const y1 = y0 * ci - z0 * si;
  const z1 = y0 * si + z0 * ci;

  // Rotate on sky plane by position angle around Z_los
  const cp = Math.cos(paRad);
  const sp = Math.sin(paRad);
  const xs = x1 * cp - y1 * sp;
  const ys = x1 * sp + y1 * cp;
  return [xs, ys, z1];
}

// Restrained astrophysical palette (no neon sci-fi tones)
const COL_CORE: [number, number, number] = [0.99, 0.89, 0.72]; // warm K-giant gold-ivory
const COL_BULGE: [number, number, number] = [0.93, 0.78, 0.56]; // sodium ochre
const COL_DISK: [number, number, number] = [0.9, 0.88, 0.83]; // archival bone-white
const COL_ARM: [number, number, number] = [0.76, 0.85, 0.94]; // pale OB-star slate-white
const COL_KNOT: [number, number, number] = [0.96, 0.95, 0.91]; // bright star-forming knot
const COL_DUST: [number, number, number] = [0.68, 0.42, 0.29]; // warm reddened dust lane
const COL_STREAM: [number, number, number] = [0.62, 0.75, 0.86]; // faint spectral slate

function mixColor(
  a: [number, number, number],
  b: [number, number, number],
  t: number
): [number, number, number] {
  const k = clamp(t, 0, 1);
  return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
}

export function generateGalaxyBuffers(
  id: MorphologyId,
  count: number,
  tetherCount = 220
): GalaxyBuffers {
  const plate = ATLAS_PLATES.find((p) => p.id === id) ?? ATLAS_PLATES[0];
  const rng = mulberry32(plate.seed + count * 17);
  const gauss = makeGaussian(rng);

  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const meta = new Float32Array(count * 4);

  const incRad = (plate.inclinationDeg * Math.PI) / 180;
  const paRad = (plate.positionAngleDeg * Math.PI) / 180;

  for (let i = 0; i < count; i++) {
    const u = rng();
    let ix = 0;
    let iy = 0;
    let iz = 0;
    let col: [number, number, number] = COL_DISK;
    let size = 1.0;
    let alpha = 0.55;
    let sigmaZ = 0.35;
    let yaw = 0.25;

    if (id === "grand-spiral") {
      yaw = 0.42;
      if (u < 0.16) {
        // Compact Sérsic-like bulge
        const r = Math.pow(rng(), 2.3) * 1.15;
        const th = rng() * Math.PI * 2;
        const ph = Math.acos(2 * rng() - 1);
        ix = r * Math.sin(ph) * Math.cos(th);
        iy = r * Math.sin(ph) * Math.sin(th) * 0.92;
        iz = r * Math.cos(ph) * 0.62;
        col = mixColor(COL_CORE, COL_BULGE, r / 1.15);
        size = lerp(2.1, 0.9, r / 1.15) * (0.7 + rng() * 0.6);
        alpha = lerp(0.95, 0.45, r / 1.15);
        sigmaZ = 0.42 + r * 0.22;
      } else if (u < 0.72) {
        // Two-armed grand-design logarithmic spiral + secondary spurs
        const arm = i % 2;
        const r = clamp(0.32 + sampleExp(rng, 1.45), 0.2, 4.35);
        const twist = 1.28 * Math.log(r + 0.32) + r * 0.22;
        const baseAngle = arm * Math.PI + twist;
        const armSpread = (0.14 + 0.085 * r) * (rng() < 0.18 ? 2.4 : 1.0);
        const angle = baseAngle + gauss() * armSpread;
        ix = r * Math.cos(angle) + gauss() * 0.05;
        iy = r * Math.sin(angle) + gauss() * 0.05;
        // Subtle integral-sign outer warp + mild flaring
        const flare = 0.065 + 0.032 * r;
        const warp = r > 1.7 ? Math.pow((r - 1.7) / 2.6, 1.85) * 0.78 * Math.sin(angle * 0.95 - 0.5) : 0;
        iz = gauss() * flare + warp;
        const isKnot = rng() < 0.06 && r > 0.7 && r < 3.6;
        const t = clamp(r / 4.0, 0, 1);
        col = isKnot ? COL_KNOT : mixColor(mixColor(COL_BULGE, COL_DISK, clamp(t * 1.6, 0, 1)), COL_ARM, t * 0.78);
        size = isKnot ? 1.9 + rng() * 1.4 : lerp(1.35, 0.68, t) * (0.7 + rng() * 0.55);
        alpha = isKnot ? 0.9 : lerp(0.72, 0.22, t);
        sigmaZ = 0.22 + t * 0.85 + Math.abs(warp) * 0.55;
      } else if (u < 0.88) {
        // Diffuse exponential disk (inter-arm)
        const r = clamp(sampleExp(rng, 1.35), 0.1, 4.4);
        const angle = rng() * Math.PI * 2;
        ix = r * Math.cos(angle);
        iy = r * Math.sin(angle);
        const warp = r > 1.7 ? Math.pow((r - 1.7) / 2.6, 1.85) * 0.72 * Math.sin(angle * 0.95 - 0.5) : 0;
        iz = gauss() * (0.11 + 0.04 * r) + warp;
        col = mixColor(COL_BULGE, COL_DISK, clamp(r / 2.6, 0, 1));
        size = 0.65 + rng() * 0.55;
        alpha = lerp(0.38, 0.1, r / 4.4);
        sigmaZ = 0.35 + (r / 4.4) * 0.95;
      } else if (u < 0.95) {
        // Warm dust-reddened inner spiral filaments
        const arm = i % 2;
        const r = clamp(0.45 + sampleExp(rng, 1.15), 0.35, 3.3);
        const angle = arm * Math.PI + 1.28 * Math.log(r + 0.32) + r * 0.22 - 0.13 + gauss() * 0.06;
        ix = r * Math.cos(angle);
        iy = r * Math.sin(angle);
        iz = gauss() * 0.035;
        col = COL_DUST;
        size = 1.4 + rng() * 1.1;
        alpha = 0.28;
        sigmaZ = 0.55;
      } else {
        // Delicate outer halo & faint tidal stream arc
        const t = rng();
        const ang = -1.2 + t * 3.8;
        const rad = 2.9 + Math.sin(t * Math.PI) * 1.45 + gauss() * 0.2;
        ix = rad * Math.cos(ang);
        iy = rad * Math.sin(ang);
        iz = Math.sin(ang * 0.8 + 0.9) * 1.55 + gauss() * 0.22;
        col = COL_STREAM;
        size = 0.75 + rng() * 0.55;
        alpha = 0.18 + rng() * 0.12;
        sigmaZ = 1.35;
      }
    } else if (id === "barred-ring") {
      yaw = 0.68;
      if (u < 0.14) {
        // Boxy/peanut central bulge
        const r = Math.pow(rng(), 2.0) * 0.95;
        const th = rng() * Math.PI * 2;
        const ph = Math.acos(2 * rng() - 1);
        ix = r * Math.sin(ph) * Math.cos(th) * 1.15;
        iy = r * Math.sin(ph) * Math.sin(th) * 0.82;
        const peanut = 1.0 + 0.55 * Math.exp(-Math.pow((Math.abs(ix) - 0.42) / 0.24, 2));
        iz = r * Math.cos(ph) * 0.58 * peanut;
        col = mixColor(COL_CORE, COL_BULGE, r / 0.95);
        size = lerp(2.0, 0.95, r / 0.95);
        alpha = lerp(0.95, 0.5, r / 0.95);
        sigmaZ = 0.52;
      } else if (u < 0.4) {
        // Strong triaxial stellar bar along intrinsic X
        const bx = (rng() * 2 - 1) * 1.85;
        const taper = Math.sqrt(Math.max(0.04, 1 - (bx / 1.95) ** 2));
        ix = bx + gauss() * 0.08;
        iy = gauss() * 0.29 * taper;
        const peanut = 0.14 + 0.18 * Math.exp(-Math.pow((Math.abs(bx) - 0.65) / 0.35, 2));
        iz = gauss() * peanut;
        col = mixColor(COL_CORE, COL_BULGE, Math.abs(bx) / 1.85);
        size = 1.05 + rng() * 0.85;
        alpha = lerp(0.85, 0.42, Math.abs(bx) / 1.9);
        sigmaZ = 0.62 + (Math.abs(bx) / 1.9) * 0.35;
      } else if (u < 0.58) {
        // Inner resonance ring encircling bar ends
        const ang = rng() * Math.PI * 2;
        const rad = 1.88 + gauss() * 0.16;
        ix = rad * Math.cos(ang) * 1.06;
        iy = rad * Math.sin(ang) * 0.88;
        iz = gauss() * 0.08;
        col = rng() < 0.12 ? COL_KNOT : mixColor(COL_DISK, COL_ARM, 0.58);
        size = rng() < 0.12 ? 1.85 : 0.95 + rng() * 0.55;
        alpha = 0.65;
        sigmaZ = 0.35;
      } else if (u < 0.9) {
        // Two tightly wound outer arms anchored at bar ends
        const arm = i % 2;
        const s = rng();
        const r = 1.75 + s * 2.45;
        const ang = arm * Math.PI + s * 3.15 + gauss() * (0.14 + s * 0.12);
        ix = r * Math.cos(ang);
        iy = r * Math.sin(ang);
        iz = gauss() * (0.08 + s * 0.08);
        col = mixColor(COL_DISK, COL_ARM, 0.45 + s * 0.45);
        size = lerp(1.15, 0.65, s) * (0.75 + rng() * 0.5);
        alpha = lerp(0.62, 0.18, s);
        sigmaZ = 0.38 + s * 0.82;
      } else {
        // Outer faint disk halo
        const r = clamp(sampleExp(rng, 1.55), 0.2, 4.4);
        const ang = rng() * Math.PI * 2;
        ix = r * Math.cos(ang);
        iy = r * Math.sin(ang);
        iz = gauss() * (0.16 + 0.05 * r);
        col = COL_DISK;
        size = 0.6 + rng() * 0.45;
        alpha = 0.2;
        sigmaZ = 0.95;
      }
    } else if (id === "lenticular") {
      yaw = 0.15;
      if (u < 0.42) {
        // Dominant smooth triaxial spheroid
        const r = Math.pow(rng(), 2.15) * 2.35;
        const th = rng() * Math.PI * 2;
        const ph = Math.acos(2 * rng() - 1);
        ix = r * Math.sin(ph) * Math.cos(th) * 1.15;
        iy = r * Math.sin(ph) * Math.sin(th) * 0.92;
        iz = r * Math.cos(ph) * 0.58;
        col = mixColor(COL_CORE, COL_BULGE, clamp(r / 2.0, 0, 1));
        size = lerp(2.0, 0.78, r / 2.35) * (0.75 + rng() * 0.5);
        alpha = lerp(0.92, 0.22, r / 2.35);
        sigmaZ = 0.75 + (r / 2.35) * 0.9; // huge cone-of-ignorance degeneracy!
      } else if (u < 0.88) {
        // Featureless thick lenticular disk
        const r = clamp(sampleExp(rng, 1.45), 0.08, 4.3);
        const ang = rng() * Math.PI * 2;
        ix = r * Math.cos(ang);
        iy = r * Math.sin(ang) * 0.96;
        iz = gauss() * (0.18 + 0.06 * r);
        col = mixColor(COL_BULGE, COL_DISK, clamp(r / 3.1, 0, 1));
        size = lerp(1.15, 0.62, r / 4.3);
        alpha = lerp(0.55, 0.12, r / 4.3);
        sigmaZ = 0.85 + (r / 4.3) * 0.85;
      } else {
        // Faint concentric shell halo
        const shell = rng() < 0.5 ? 2.85 : 3.75;
        const r = shell + gauss() * 0.22;
        const th = rng() * Math.PI * 2;
        const ph = Math.acos(2 * rng() - 1);
        ix = r * Math.sin(ph) * Math.cos(th);
        iy = r * Math.sin(ph) * Math.sin(th) * 0.88;
        iz = r * Math.cos(ph) * 0.65;
        col = mixColor(COL_DISK, COL_STREAM, 0.45);
        size = 0.7 + rng() * 0.4;
        alpha = 0.14;
        sigmaZ = 1.45;
      }
    } else if (id === "tidal-pair") {
      yaw = -0.22;
      if (u < 0.5) {
        // Primary disturbed spiral (shifted slightly left & forward in z)
        const isCore = rng() < 0.2;
        if (isCore) {
          const r = Math.pow(rng(), 2.2) * 0.9;
          const th = rng() * Math.PI * 2;
          const ph = Math.acos(2 * rng() - 1);
          ix = -0.95 + r * Math.sin(ph) * Math.cos(th);
          iy = -0.15 + r * Math.sin(ph) * Math.sin(th);
          iz = 0.55 + r * Math.cos(ph) * 0.6;
          col = mixColor(COL_CORE, COL_BULGE, r / 0.9);
          size = 1.65;
          alpha = 0.88;
          sigmaZ = 0.45;
        } else {
          const arm = i % 2;
          const r = clamp(0.25 + sampleExp(rng, 1.05), 0.2, 2.9);
          const ang = arm * Math.PI + 1.4 * Math.log(r + 0.3) + gauss() * (0.18 + 0.08 * r);
          const tidalPull = r > 1.3 ? (r - 1.3) * 0.38 : 0;
          ix = -0.95 + r * Math.cos(ang) + tidalPull * (arm === 0 ? 0.6 : -0.35);
          iy = -0.15 + r * Math.sin(ang);
          iz = 0.55 + gauss() * (0.09 + 0.04 * r) - tidalPull * (arm === 0 ? 0.55 : -0.45);
          col = mixColor(COL_DISK, COL_ARM, clamp(r / 2.8, 0, 1));
          size = 0.85 + rng() * 0.7;
          alpha = lerp(0.7, 0.22, r / 2.9);
          sigmaZ = 0.38 + (r / 2.9) * 0.7;
        }
      } else if (u < 0.7) {
        // Compact companion — appears close on sky plane, actually far behind in z_los!
        const r = Math.pow(rng(), 1.85) * 1.15;
        const th = rng() * Math.PI * 2;
        const ph = Math.acos(2 * rng() - 1);
        ix = 1.85 + r * Math.sin(ph) * Math.cos(th);
        iy = 0.62 + r * Math.sin(ph) * Math.sin(th) * 0.85;
        iz = -2.25 + r * Math.cos(ph) * 0.72;
        col = mixColor(COL_CORE, COL_BULGE, clamp(r / 1.05, 0, 1));
        size = lerp(1.9, 0.75, r / 1.15);
        alpha = lerp(0.92, 0.3, r / 1.15);
        sigmaZ = 1.25;
      } else if (u < 0.86) {
        // Luminous tidal bridge arching from primary to companion across depth
        const t = rng();
        const bx = lerp(-0.2, 1.85, t) + Math.sin(t * Math.PI) * 0.35;
        const by = lerp(0.15, 0.62, t) + Math.sin(t * Math.PI) * 0.58;
        const bz = lerp(0.45, -2.25, t) + Math.sin(t * Math.PI) * 0.45;
        const spread = 0.14 + Math.sin(t * Math.PI) * 0.22;
        ix = bx + gauss() * spread;
        iy = by + gauss() * spread;
        iz = bz + gauss() * spread;
        col = rng() < 0.08 ? COL_KNOT : mixColor(COL_ARM, COL_STREAM, t * 0.6);
        size = 0.85 + rng() * 0.7;
        alpha = 0.38 + Math.sin(t * Math.PI) * 0.25;
        sigmaZ = 1.05;
      } else {
        // Sweeping counter-tail plunging toward observer
        const t = rng();
        const ang = Math.PI + t * 1.95;
        const rad = 1.5 + t * 2.1;
        ix = -0.95 + rad * Math.cos(ang) + gauss() * (0.14 + t * 0.26);
        iy = -0.15 + rad * Math.sin(ang) * 0.78 + gauss() * (0.14 + t * 0.24);
        iz = 0.55 + t * 2.05 + gauss() * (0.18 + t * 0.22);
        col = COL_STREAM;
        size = lerp(1.0, 0.55, t);
        alpha = lerp(0.42, 0.12, t);
        sigmaZ = 1.35;
      }
    } else if (id === "edge-disk") {
      yaw = 0.12;
      if (u < 0.13) {
        // Compact pseudo-bulge
        const r = Math.pow(rng(), 2.2) * 0.92;
        const th = rng() * Math.PI * 2;
        const ph = Math.acos(2 * rng() - 1);
        ix = r * Math.sin(ph) * Math.cos(th) * 1.1;
        iy = r * Math.sin(ph) * Math.sin(th) * 1.1;
        iz = r * Math.cos(ph) * 0.56;
        col = mixColor(COL_CORE, COL_BULGE, r / 0.92);
        size = lerp(2.0, 0.95, r / 0.92);
        alpha = lerp(0.95, 0.45, r / 0.92);
        sigmaZ = 0.5;
      } else if (u < 0.68) {
        // Ultra-thin 3-arm spiral (completely hidden in edge-on 2D view!)
        const arm = i % 3;
        const r = clamp(0.28 + sampleExp(rng, 1.55), 0.18, 4.45);
        const ang = (arm * Math.PI * 2) / 3 + 1.18 * Math.log(r + 0.35) + gauss() * (0.15 + 0.06 * r);
        ix = r * Math.cos(ang);
        iy = r * Math.sin(ang);
        iz = gauss() * (0.048 + 0.018 * r);
        const t = clamp(r / 4.2, 0, 1);
        col = mixColor(mixColor(COL_BULGE, COL_DISK, clamp(t * 1.5, 0, 1)), COL_ARM, t * 0.72);
        size = lerp(1.25, 0.65, t) * (0.75 + rng() * 0.55);
        alpha = lerp(0.75, 0.24, t);
        sigmaZ = 0.95 + t * 0.75; // huge azimuthal depth ambiguity when seen edge-on
      } else if (u < 0.86) {
        // Thick disk envelope
        const r = clamp(sampleExp(rng, 1.5), 0.1, 4.4);
        const ang = rng() * Math.PI * 2;
        ix = r * Math.cos(ang);
        iy = r * Math.sin(ang);
        iz = gauss() * (0.16 + 0.045 * r);
        col = mixColor(COL_BULGE, COL_DISK, clamp(r / 3.0, 0, 1));
        size = 0.68 + rng() * 0.48;
        alpha = lerp(0.38, 0.1, r / 4.4);
        sigmaZ = 1.05;
      } else {
        // Prominent midplane dust lane (warm dark ochre-rust)
        const r = clamp(0.15 + sampleExp(rng, 1.65), 0.1, 4.15);
        const ang = rng() * Math.PI * 2;
        ix = r * Math.cos(ang);
        iy = r * Math.sin(ang);
        iz = gauss() * 0.022;
        col = COL_DUST;
        size = 1.6 + rng() * 1.1;
        alpha = 0.34;
        sigmaZ = 0.85;
      }
    } else {
      // lsb-warp: Low-surface-brightness disk + dramatic polar-inclined halo stream
      yaw = -0.35;
      if (u < 0.1) {
        // Faint diffuse nucleus
        const r = Math.pow(rng(), 1.9) * 0.85;
        const th = rng() * Math.PI * 2;
        const ph = Math.acos(2 * rng() - 1);
        ix = r * Math.sin(ph) * Math.cos(th);
        iy = r * Math.sin(ph) * Math.sin(th);
        iz = r * Math.cos(ph) * 0.72;
        col = mixColor(COL_CORE, COL_DISK, r / 0.85);
        size = 1.45;
        alpha = 0.7;
        sigmaZ = 0.65;
      } else if (u < 0.6) {
        // Diffuse flocculent low-surface-brightness disk
        const r = clamp(sampleExp(rng, 1.65), 0.15, 4.1);
        const ang = rng() * Math.PI * 2;
        const floc = Math.sin(ang * 4 - r * 1.6) * 0.16;
        ix = (r + floc) * Math.cos(ang);
        iy = (r + floc) * Math.sin(ang);
        const warp = Math.pow(r / 4.0, 2) * 0.65 * Math.cos(ang - 0.8);
        iz = gauss() * (0.14 + 0.05 * r) + warp;
        col = mixColor(COL_DISK, COL_ARM, clamp(r / 3.8, 0, 1));
        size = 0.75 + rng() * 0.6;
        alpha = lerp(0.36, 0.09, r / 4.1);
        sigmaZ = 1.1 + (r / 4.1) * 0.8;
      } else if (u < 0.88) {
        // Polar-inclined great-circle stellar stream loop
        const t = rng() * Math.PI * 2;
        const rad = 3.15 + Math.sin(t * 2) * 0.38 + gauss() * 0.18;
        const sx = rad * Math.cos(t);
        const sy = rad * Math.sin(t) * 0.32 + gauss() * 0.15;
        const sz = rad * Math.sin(t) * 0.94 + gauss() * 0.18;
        // Tilt loop slightly
        ix = sx * 0.88 - sz * 0.25;
        iy = sy;
        iz = sx * 0.25 + sz * 0.88;
        col = mixColor(COL_STREAM, COL_ARM, 0.35 + 0.35 * Math.sin(t));
        size = 0.85 + rng() * 0.6;
        alpha = 0.22 + 0.18 * Math.pow(Math.abs(Math.cos(t * 0.5)), 2);
        sigmaZ = 1.5;
      } else {
        // Sparse outer stellar halo
        const r = 1.4 + rng() * 3.1;
        const th = rng() * Math.PI * 2;
        const ph = Math.acos(2 * rng() - 1);
        ix = r * Math.sin(ph) * Math.cos(th);
        iy = r * Math.sin(ph) * Math.sin(th);
        iz = r * Math.cos(ph) * 0.88;
        col = COL_STREAM;
        size = 0.6 + rng() * 0.45;
        alpha = 0.11;
        sigmaZ = 1.65;
      }
    }

    const [xs, ys, zl] = toObserverFrame(ix, iy, iz, incRad, paRad, yaw);
    const i3 = i * 3;
    const i4 = i * 4;
    positions[i3] = xs;
    positions[i3 + 1] = ys;
    positions[i3 + 2] = zl;

    colors[i3] = col[0];
    colors[i3 + 1] = col[1];
    colors[i3 + 2] = col[2];

    meta[i4] = size;
    meta[i4 + 1] = alpha;
    meta[i4 + 2] = sigmaZ;
    meta[i4 + 3] = clamp(gauss(), -2.6, 2.6);
  }

  // Pick evenly distributed tether indices favoring particles with noticeable |z_los|
  const tetherIndices = new Uint32Array(tetherCount);
  const stride = Math.max(1, Math.floor(count / (tetherCount * 6)));
  let picked = 0;
  for (let i = 0; i < count && picked < tetherCount; i += stride) {
    const zl = Math.abs(positions[i * 3 + 2]);
    const r2 = positions[i * 3] ** 2 + positions[i * 3 + 1] ** 2;
    if (zl > 0.38 && r2 < 18.5 && rng() < 0.38) {
      tetherIndices[picked++] = i;
    }
  }
  // Fill any remainder deterministically
  let cursor = 13;
  while (picked < tetherCount) {
    tetherIndices[picked++] = cursor % count;
    cursor += Math.max(7, Math.floor(count / tetherCount));
  }

  return { id, count, positions, colors, meta, tetherIndices };
}
