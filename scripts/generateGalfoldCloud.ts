#!/usr/bin/env tsx
/**
 * GALFOLD — Dual-Projection Particle Cloud Generator (Blackletter <-> Cartwheel PGC 2248)
 * =========================================================================================
 * Generates ONE static 3D point cloud of 220,000 particles whose fixed (x, y, z)
 * coordinates yield TWO exact projections under pure rigid 3D rotation around u_axis:
 *   * beta = 0 deg  -> Custom historical Blackletter GALFOLD wordmark
 *   * beta = 90 deg -> Asymmetrical 3D Cartwheel Galaxy (PGC 2248)-inspired interpretation
 *                      (off-center core, inner hot-dust ring, knotted starburst outer ring,
 *                       curved radial silicate spokes, and subtle merger asymmetry)
 *
 * Output:
 *   public/data/galfold.bin  (Float32, stride 7: x, y, z, r, g, b, size)
 *   public/data/meta.json
 */

import fs from "node:fs";
import path from "node:path";
import { BLACKLETTER_GLYPHS, GALFOLD_VIEWBOX } from "../src/data/blackletterGlyphs";

const SEED = 17;
const N_PART = 220_000;
const N_CAND = 850_000;
const N_GAL = 1_600_000;
const CAP_H = 3.5;
const PHI_DEG = 45.0;
const INCL_DEG = 38.0; // Cartwheel-like oblique viewing inclination

const phi = (PHI_DEG * Math.PI) / 180;
const sphi = Math.sin(phi);
const cphi = Math.cos(phi);
const incl = (INCL_DEG * Math.PI) / 180;
const cosi = Math.cos(incl);

// Deterministic PRNG (Mulberry32)
function makeRng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeGauss(rng: () => number) {
  return () => {
    const u1 = Math.max(1e-7, rng());
    const u2 = rng();
    return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  };
}

const wrapPi = (a: number) => {
  let r = (a + Math.PI) % (2 * Math.PI);
  if (r < 0) r += 2 * Math.PI;
  return r - Math.PI;
};

const ss = (x: number) => {
  const c = Math.max(0, Math.min(1, x));
  return c * c * (3 - 2 * c);
};

// -----------------------------------------------------------------------------
// 1. Rasterize custom Blackletter GALFOLD SVG paths using even-odd polygon fill
// -----------------------------------------------------------------------------
type Pt = [number, number];
type Poly = Pt[];

function parsePathSubPolys(d: string): Poly[] {
  const tokens = d.match(/[MLZmlz]|-?\d*\.?\d+/g) ?? [];
  const polys: Poly[] = [];
  let cur: Poly = [];
  let i = 0;
  let cmd = "";
  let x = 0;
  let y = 0;
  while (i < tokens.length) {
    const t = tokens[i];
    if (/^[MLZmlz]$/.test(t)) {
      cmd = t;
      i++;
      if (cmd === "Z" || cmd === "z") {
        if (cur.length >= 3) polys.push(cur);
        cur = [];
      }
      continue;
    }
    const nx = parseFloat(tokens[i++]);
    const ny = parseFloat(tokens[i++]);
    if (cmd === "M") {
      if (cur.length >= 3) polys.push(cur);
      x = nx;
      y = ny;
      cur = [[x, y]];
      cmd = "L";
    } else if (cmd === "L") {
      x = nx;
      y = ny;
      cur.push([x, y]);
    }
  }
  if (cur.length >= 3) polys.push(cur);
  return polys;
}

function rasterizeWordMask(scale = 2, pad = 96): {
  Wpx: number;
  Hpx: number;
  tfield: Float32Array;
  wpp: number;
} {
  const vbW = GALFOLD_VIEWBOX.width;
  const vbH = GALFOLD_VIEWBOX.height;
  const glyphW = Math.round(vbW * scale);
  const glyphH = Math.round(vbH * scale);
  const Wpx = glyphW + 2 * pad;
  const Hpx = glyphH + 2 * pad;
  const mask = new Float32Array(Wpx * Hpx);

  const allPolys: Poly[] = [];
  for (const g of BLACKLETTER_GLYPHS) {
    for (const p of g.paths) {
      for (const poly of parsePathSubPolys(p)) {
        allPolys.push(poly.map(([px, py]) => [px * scale + pad, py * scale + pad]));
      }
    }
  }

  // Scanline even-odd rasterization with 2x2 subpixel supersampling
  for (let py = 0; py < Hpx; py++) {
    for (let sy = 0; sy < 2; sy++) {
      const y = py + 0.25 + sy * 0.5;
      const xs: number[] = [];
      for (const poly of allPolys) {
        for (let k = 0; k < poly.length; k++) {
          const [x1, y1] = poly[k];
          const [x2, y2] = poly[(k + 1) % poly.length];
          if ((y1 <= y && y2 > y) || (y2 <= y && y1 > y)) {
            xs.push(x1 + ((y - y1) * (x2 - x1)) / (y2 - y1));
          }
        }
      }
      if (xs.length < 2) continue;
      xs.sort((a, b) => a - b);
      for (let m = 0; m + 1 < xs.length; m += 2) {
        const xStart = Math.max(0, Math.floor(xs[m]));
        const xEnd = Math.min(Wpx - 1, Math.ceil(xs[m + 1]));
        for (let px = xStart; px <= xEnd; px++) {
          let cov = 0;
          if (px + 0.25 >= xs[m] && px + 0.25 <= xs[m + 1]) cov += 0.25;
          if (px + 0.75 >= xs[m] && px + 0.75 <= xs[m + 1]) cov += 0.25;
          mask[py * Wpx + px] += cov;
        }
      }
    }
  }

  // Separable Gaussian halo for soft cosmic-dust emission around strokes
  const blurSigma = 24;
  const rad = Math.ceil(blurSigma * 2.5);
  const kernel = new Float32Array(rad * 2 + 1);
  let kSum = 0;
  for (let k = -rad; k <= rad; k++) {
    const w = Math.exp(-(k * k) / (2 * blurSigma * blurSigma));
    kernel[k + rad] = w;
    kSum += w;
  }
  for (let k = 0; k < kernel.length; k++) kernel[k] /= kSum;

  const tmp = new Float32Array(Wpx * Hpx);
  for (let y = 0; y < Hpx; y++) {
    const row = y * Wpx;
    for (let x = 0; x < Wpx; x++) {
      let s = 0;
      const x0 = Math.max(0, x - rad);
      const x1 = Math.min(Wpx - 1, x + rad);
      for (let xx = x0; xx <= x1; xx++) s += mask[row + xx] * kernel[xx - x + rad];
      tmp[row + x] = s;
    }
  }
  const glow = new Float32Array(Wpx * Hpx);
  for (let x = 0; x < Wpx; x++) {
    for (let y = 0; y < Hpx; y++) {
      let s = 0;
      const y0 = Math.max(0, y - rad);
      const y1 = Math.min(Hpx - 1, y + rad);
      for (let yy = y0; yy <= y1; yy++) s += tmp[yy * Wpx + x] * kernel[yy - y + rad];
      glow[y * Wpx + x] = s;
    }
  }

  const tfield = new Float32Array(Wpx * Hpx);
  for (let i = 0; i < tfield.length; i++) {
    tfield[i] = 0.76 * Math.min(1, mask[i]) + 0.28 * glow[i];
  }

  const capPx = 100 * scale;
  const wpp = CAP_H / capPx;
  return { Wpx, Hpx, tfield, wpp };
}

function main() {
  const rng = makeRng(SEED);
  const gauss = makeGauss(rng);

  console.log("[1/6] Rasterizing custom Blackletter GALFOLD wordmark...");
  const { Wpx, Hpx, tfield, wpp } = rasterizeWordMask(2, 96);
  console.log(`      Canvas ${Wpx}x${Hpx}px, word width ${(Wpx - 192) * wpp} u`);

  // ---------------------------------------------------------------------------
  // 2. Sample text candidates -> diagonal coordinates (u, v)
  // ---------------------------------------------------------------------------
  console.log("[2/6] Sampling wordmark projection candidates...");
  const cdfT = new Float64Array(tfield.length);
  let acc = 0;
  for (let i = 0; i < tfield.length; i++) {
    acc += Math.pow(tfield[i], 1.18);
    cdfT[i] = acc;
  }
  for (let i = 0; i < cdfT.length; i++) cdfT[i] /= acc;

  const candU = new Float32Array(N_CAND);
  const candV = new Float32Array(N_CAND);
  let uMax = 0;

  for (let i = 0; i < N_CAND; i++) {
    const r = rng();
    let lo = 0;
    let hi = cdfT.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >>> 1;
      if (cdfT[mid] < r) lo = mid + 1;
      else hi = mid;
    }
    const px = lo % Wpx;
    const py = Math.floor(lo / Wpx);
    const tx = (px + rng() - 0.5 - (Wpx - 1) / 2) * wpp;
    const tz = ((Hpx - 1) / 2 - (py + rng() - 0.5)) * wpp;
    const u = tx * sphi + tz * cphi;
    const v = tx * cphi - tz * sphi;
    candU[i] = u;
    candV[i] = v;
    const au = Math.abs(u);
    if (au > uMax) uMax = au;
  }

  const yMaxGal = uMax * cosi;
  console.log(`      uMax=${uMax.toFixed(3)}, yRadius=${yMaxGal.toFixed(3)}`);

  // ---------------------------------------------------------------------------
  // 3. Build Asymmetrical Cartwheel Galaxy (PGC 2248)-inspired 2D target field
  // ---------------------------------------------------------------------------
  console.log("[3/6] Building Cartwheel Galaxy (PGC 2248)-inspired density field...");
  const ue = uMax * 1.15;
  const ye = yMaxGal * 1.44;
  const NU = 820;
  const NY = 700;
  const du = (2 * ue) / (NU - 1);
  const dy = (2 * ye) / (NY - 1);

  const ulin = new Float32Array(NU);
  const ylin = new Float32Array(NY);
  for (let c = 0; c < NU; c++) ulin[c] = -ue + c * du;
  for (let r = 0; r < NY; r++) ylin[r] = -ye + r * dy;

  // Deterministic clump frequencies for realistic irregular star clusters
  const clumps: Array<[number, number, number, number, number]> = [
    [1.3, 3.0, 0.4, 1.1, 0.28],
    [2.1, 5.0, 1.9, 2.7, 0.24],
    [0.85, 2.0, 3.1, 0.6, 0.30],
    [1.7, 7.0, 0.9, 4.2, 0.20],
    [2.6, 4.0, 4.1, 1.8, 0.18],
  ];

  // Irregular curved spoke definitions (residual pre-collision spiral structure)
  const spokes = [
    { th0: 0.15, twist: 0.48, w: 0.22, str: 0.72 },
    { th0: 0.95, twist: 0.56, w: 0.18, str: 0.85 },
    { th0: 1.88, twist: 0.42, w: 0.25, str: 0.62 },
    { th0: 2.72, twist: 0.50, w: 0.19, str: 0.90 },
    { th0: 3.55, twist: 0.60, w: 0.21, str: 0.76 },
    { th0: 4.35, twist: 0.44, w: 0.24, str: 0.55 },
    { th0: 5.20, twist: 0.52, w: 0.17, str: 0.82 },
    { th0: 5.85, twist: 0.38, w: 0.28, str: 0.45 },
  ];

  // Knots along outer shockwave ring
  const outerKnots = [
    { th: 0.32, amp: 0.85, sig: 0.24 },
    { th: 1.18, amp: 1.10, sig: 0.20 },
    { th: 1.95, amp: 0.65, sig: 0.28 },
    { th: 2.65, amp: 1.25, sig: 0.22 },
    { th: 3.42, amp: 0.75, sig: 0.26 },
    { th: 4.22, amp: 0.95, sig: 0.19 },
    { th: 5.10, amp: 1.05, sig: 0.25 },
    { th: 5.78, amp: 0.70, sig: 0.23 },
  ];

  // Off-center Cartwheel core offset in galaxy plane
  const coreU = -0.82;
  const coreZ = 0.26;
  const outerMaxR = uMax * 0.90;

  const gal = new Float32Array(NY * NU);
  for (let row = 0; row < NY; row++) {
    const y = ylin[row];
    const zPlane = y / cosi;
    for (let col = 0; col < NU; col++) {
      const u = ulin[col];

      // Coordinates relative to off-center core (spokes + inner ring radiate from core)
      const duC = u - coreU;
      const dzC = zPlane - coreZ;
      const rCore = Math.hypot(duC, dzC);
      const thCore = Math.atan2(dzC, duC);

      // Coordinates relative to outer shockwave center (shifted opposite to core)
      const duO = u - 0.18;
      const dzO = zPlane + 0.08;
      const rOutCoord = Math.hypot(duO, dzO);
      const thOut = Math.atan2(dzO, duO);

      // Clumpiness modulation
      let cno = 0;
      for (const [fr, ft, pr, pt, a] of clumps) {
        cno += a * Math.sin(fr * rCore + pr) * Math.sin(ft * thCore + pt);
      }

      // 1) Central bulge + hot dust core (compact, bright, slightly elliptical)
      const bulge =
        1.45 * Math.exp(-(duC * duC) / (2 * 0.52 * 0.52) - (dzC * dzC) / (2 * 0.45 * 0.45)) +
        0.42 * Math.exp(-(duC * duC + dzC * dzC) / (2 * 1.05 * 1.05));

      // 2) Inner ring surrounding core (asymmetrical radius ~2.0..2.35)
      const rInnerTarget = 2.15 + 0.18 * Math.cos(thCore - 0.8) + 0.10 * Math.sin(2 * thCore + 0.4);
      const innerRing =
        0.92 *
        Math.exp(-Math.pow((rCore - rInnerTarget) / 0.36, 2)) *
        (0.75 + 0.38 * Math.sin(thCore * 3 + 0.7));

      // 3) Expanding outer starburst shockwave ring (non-circular, knotted, bright rim)
      const rOuterTarget =
        outerMaxR *
        (0.84 +
          0.075 * Math.cos(thOut - 0.55) +
          0.042 * Math.sin(2 * thOut + 1.15) -
          0.028 * Math.cos(3 * thOut - 0.4));
      const ringW = 0.48 + 0.14 * Math.sin(thOut + 1.2);
      let outerRing =
        0.95 *
        Math.exp(-Math.pow((rOutCoord - rOuterTarget) / ringW, 2)) *
        (0.72 + 0.38 * Math.cos(thOut - 0.35));

      // Intense star-forming knots along outer ring
      let knotBoost = 0;
      for (const k of outerKnots) {
        const dth = wrapPi(thOut - k.th);
        knotBoost +=
          k.amp *
          Math.exp(-(dth * dth) / (2 * k.sig * k.sig)) *
          Math.exp(-Math.pow((rOutCoord - rOuterTarget) / 0.44, 2));
      }
      outerRing += 0.56 * knotBoost;

      // 4) Curved irregular radial spokes bridging inner ring and outer ring
      let spokeVal = 0;
      const spokeEnv = ss((rCore - 1.55) / 0.9) * (1 - ss((rOutCoord - rOuterTarget * 0.95) / 0.85));
      if (spokeEnv > 0.005) {
        for (const sp of spokes) {
          const thSpoke = sp.th0 + sp.twist * Math.log(Math.max(1.2, rCore) / 1.8);
          const dth = wrapPi(thCore - thSpoke) * Math.max(1.4, rCore * 0.40);
          const g = Math.exp(-(dth * dth) / (2 * sp.w * sp.w));
          spokeVal += sp.str * g;
        }
      }
      const spokesField = 0.68 * spokeVal * spokeEnv * Math.max(0.28, 1 + 0.45 * cno);

      // 5) Faint diffuse inter-ring sheet & asymmetric merger wake / companion hint
      const rNorm = rOutCoord / Math.max(1, rOuterTarget);
      const diffuseDisk = 0.07 * Math.exp(-rNorm * rNorm * 1.4) * ss((1.22 - rNorm) / 0.25);
      // Subtle tidal arc / asymmetric outer stream on one side
      const arcAngle = wrapPi(thOut - 2.35);
      const tidalArc =
        0.22 *
        Math.exp(-(arcAngle * arcAngle) / (2 * 0.62 * 0.62)) *
        Math.exp(-Math.pow((rOutCoord - rOuterTarget * 1.12) / 0.62, 2));

      let val = bulge + innerRing + outerRing + spokesField + diffuseDisk + tidalArc;
      val *= Math.max(0.22, 1 + 0.28 * cno);

      // Smooth boundary window so field decays cleanly inside [ue, ye]
      const fEdge = Math.pow(Math.abs(u) / (ue * 0.91), 6) + Math.pow(Math.abs(y) / (ye * 0.88), 6);
      val *= 1 - ss((fEdge - 0.72) / 0.28);

      gal[row * NU + col] = Math.max(0, val);
    }
  }

  // Column-wise correction: normalize both profiles to probability densities before matching
  const Pu = new Float64Array(NU);
  for (let i = 0; i < N_CAND; i++) {
    const b = Math.max(0, Math.min(NU - 1, Math.floor(((candU[i] + ue) / (2 * ue)) * NU)));
    Pu[b]++;
  }
  const smooth1D = (arr: Float64Array, sigma: number, rad: number) => {
    const ker = new Float64Array(rad * 2 + 1);
    for (let k = -rad; k <= rad; k++) {
      ker[k + rad] = Math.exp(-(k * k) / (2 * sigma * sigma));
    }
    const out = new Float64Array(arr.length);
    for (let i = 0; i < arr.length; i++) {
      let s = 0;
      let wSum = 0;
      for (let k = -rad; k <= rad; k++) {
        const j = i + k;
        if (j >= 0 && j < arr.length) {
          s += arr[j] * ker[k + rad];
          wSum += ker[k + rad];
        }
      }
      out[i] = s / Math.max(1e-9, wSum);
    }
    return out;
  };

  const PuS = smooth1D(smooth1D(Pu, 11, 18), 11, 18);
  let sumPu = 0;
  for (let i = 0; i < NU; i++) sumPu += PuS[i];
  for (let i = 0; i < NU; i++) PuS[i] = PuS[i] / Math.max(1e-9, sumPu) + 1e-5;

  const colSum = new Float64Array(NU);
  let totalGal = 0;
  for (let c = 0; c < NU; c++) {
    let s = 0;
    for (let r = 0; r < NY; r++) s += gal[r * NU + c];
    colSum[c] = s;
    totalGal += s;
  }
  for (let c = 0; c < NU; c++) {
    colSum[c] = colSum[c] / Math.max(1e-9, totalGal) + 1e-5;
  }
  const logRatio = new Float64Array(NU);
  for (let c = 0; c < NU; c++) logRatio[c] = Math.log(PuS[c] / colSum[c]);
  const corrLog = smooth1D(logRatio, 10, 20);

  let cMin = Infinity;
  let cMax = -Infinity;
  for (let c = 0; c < NU; c++) {
    const mult = Math.exp(Math.max(Math.log(0.45), Math.min(Math.log(2.6), corrLog[c])));
    if (mult < cMin) cMin = mult;
    if (mult > cMax) cMax = mult;
    for (let r = 0; r < NY; r++) gal[r * NU + c] *= mult;
  }
  console.log(`      Column correction factor range: ${cMin.toFixed(2)}..${cMax.toFixed(2)}`);

  // ---------------------------------------------------------------------------
  // 4. Quantile tables per u-column (galaxy y|u and wordmark v|u)
  // ---------------------------------------------------------------------------
  console.log("[4/6] Building column-conditioned quantile tables...");
  const flatCdf = new Float64Array(gal.length);
  let gAcc = 0;
  for (let i = 0; i < gal.length; i++) {
    gAcc += gal[i] + 1e-12;
    flatCdf[i] = gAcc;
  }
  for (let i = 0; i < flatCdf.length; i++) flatCdf[i] /= gAcc;

  // Bin galaxy samples by u-column
  const gBins: number[][] = Array.from({ length: NU }, () => []);
  for (let i = 0; i < N_GAL; i++) {
    const r = rng();
    let lo = 0;
    let hi = flatCdf.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >>> 1;
      if (flatCdf[mid] < r) lo = mid + 1;
      else hi = mid;
    }
    const gr = Math.floor(lo / NU);
    const gc = lo % NU;
    const gy = ylin[gr] + (rng() - 0.5) * dy;
    gBins[gc].push(gy);
  }
  for (let c = 0; c < NU; c++) gBins[c].sort((a, b) => a - b);

  // Bin wordmark candidates by u-column
  const cBins: Array<Array<{ u: number; v: number }>> = Array.from({ length: NU }, () => []);
  for (let i = 0; i < N_CAND; i++) {
    const b = Math.max(0, Math.min(NU - 1, Math.floor(((candU[i] + ue) / (2 * ue)) * NU)));
    cBins[b].push({ u: candU[i], v: candV[i] });
  }
  for (let c = 0; c < NU; c++) cBins[c].sort((a, b) => a.v - b.v);

  // Build cumulative count over candidates for uniform sampling across N_CAND
  const binStarts = new Int32Array(NU + 1);
  for (let c = 0; c < NU; c++) binStarts[c + 1] = binStarts[c] + cBins[c].length;

  // ---------------------------------------------------------------------------
  // 5. Assemble 220,000 fixed 3D particles & Cartwheel NIRCam/MIRI palette
  // ---------------------------------------------------------------------------
  console.log("[5/6] Assembling 220,000 fixed dual-projection particles...");
  const out = new Float32Array(N_PART * 7);
  let minX = Infinity, maxX = -Infinity;
  let minY = Infinity, maxY = -Infinity;
  let minZ = Infinity, maxZ = -Infinity;

  // Calibrated observatory + NIRCam/MIRI Cartwheel palette
  const IVORY = [0.93, 0.91, 0.87];
  const AMBER_CORE = [0.99, 0.78, 0.44];
  const DUST_MIRI = [0.85, 0.47, 0.28];
  const BLUE_STARBURST = [0.64, 0.80, 0.98];
  const WARM_INNER = [0.98, 0.87, 0.68];

  for (let i = 0; i < N_PART; i++) {
    // Pick random candidate index across sorted bins
    const j = Math.floor(rng() * N_CAND);
    let lo = 0;
    let hi = NU - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >>> 1;
      if (binStarts[mid] <= j) lo = mid;
      else hi = mid - 1;
    }
    const b = lo;
    const localIdx = j - binStarts[b];
    const cand = cBins[b][localIdx];
    const t = localIdx / Math.max(1, cBins[b].length - 1);

    // Find nearest non-empty galaxy column if edge bin is empty
    let gb = b;
    let step = 1;
    while (gBins[gb].length === 0 && step < NU) {
      if (b + step < NU && gBins[b + step].length > 0) gb = b + step;
      else if (b - step >= 0 && gBins[b - step].length > 0) gb = b - step;
      step++;
    }
    const gArr = gBins[gb];
    const com = rng() < 0.38;
    const kIdx = com
      ? Math.min(gArr.length - 1, Math.floor(t * gArr.length))
      : Math.floor(rng() * gArr.length);

    const uu = cand.u;
    const vv = cand.v + gauss() * 0.036;
    const yy = (gArr[kIdx] ?? 0) + gauss() * 0.015;

    const x = uu * sphi + vv * cphi;
    const y = yy;
    const z = uu * cphi - vv * sphi;

    if (x < minX) minX = x; if (x > maxX) maxX = x;
    if (y < minY) minY = y; if (y > maxY) maxY = y;
    if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;

    // Color by Cartwheel morphological zone (core, inner ring, silicate spokes, blue outer starburst)
    const zPlane = y / cosi;
    const rCore = Math.hypot(uu - coreU, zPlane - coreZ);
    const thCore = Math.atan2(zPlane - coreZ, uu - coreU);
    const rOut = Math.hypot(uu - 0.18, zPlane + 0.08);
    const thOut = Math.atan2(zPlane + 0.08, uu - 0.18);
    const rOuterTarget =
      outerMaxR *
      (0.84 + 0.075 * Math.cos(thOut - 0.55) + 0.042 * Math.sin(2 * thOut + 1.15));

    let r = IVORY[0], g = IVORY[1], bl = IVORY[2];

    // Warm golden core
    const wCore = Math.exp(-(rCore * rCore) / (2 * 0.85 * 0.85)) * 0.92;
    r = r * (1 - wCore) + AMBER_CORE[0] * wCore;
    g = g * (1 - wCore) + AMBER_CORE[1] * wCore;
    bl = bl * (1 - wCore) + AMBER_CORE[2] * wCore;

    // Inner ring warm glow
    const wInner = Math.exp(-Math.pow((rCore - 2.15) / 0.55, 2)) * 0.52;
    r = r * (1 - wInner) + WARM_INNER[0] * wInner;
    g = g * (1 - wInner) + WARM_INNER[1] * wInner;
    bl = bl * (1 - wInner) + WARM_INNER[2] * wInner;

    // Silicate dust spokes (MIRI copper-amber tone in intermediate region)
    let spokeProx = 0;
    if (rCore > 1.8 && rOut < rOuterTarget * 0.92) {
      for (const sp of spokes) {
        const thS = sp.th0 + sp.twist * Math.log(Math.max(1.2, rCore) / 1.8);
        const dth = wrapPi(thCore - thS) * rCore * 0.42;
        spokeProx = Math.max(spokeProx, Math.exp(-(dth * dth) / (2 * sp.w * sp.w)));
      }
      const wSpoke = spokeProx * 0.55;
      r = r * (1 - wSpoke) + DUST_MIRI[0] * wSpoke;
      g = g * (1 - wSpoke) + DUST_MIRI[1] * wSpoke;
      bl = bl * (1 - wSpoke) + DUST_MIRI[2] * wSpoke;
    }

    // Young blue star-forming clusters along outer shockwave ring
    const ringProx = Math.exp(-Math.pow((rOut - rOuterTarget) / 0.65, 2));
    const clumpMod = Math.max(0, Math.sin(thOut * 5.0 + 0.7) * 0.5 + 0.5);
    const wBlue = Math.min(0.82, ringProx * (0.45 + 0.40 * clumpMod));
    r = r * (1 - wBlue) + BLUE_STARBURST[0] * wBlue;
    g = g * (1 - wBlue) + BLUE_STARBURST[1] * wBlue;
    bl = bl * (1 - wBlue) + BLUE_STARBURST[2] * wBlue;

    // Occasional hot star-forming knot sparkle
    const spr = rng();
    if (spr < 0.04) {
      r = r * 0.5 + BLUE_STARBURST[0] * 0.5;
      g = g * 0.5 + BLUE_STARBURST[1] * 0.5;
      bl = bl * 0.5 + BLUE_STARBURST[2] * 0.5;
    } else if (spr > 0.965) {
      r = r * 0.55 + AMBER_CORE[0] * 0.45;
      g = g * 0.55 + AMBER_CORE[1] * 0.45;
      bl = bl * 0.55 + AMBER_CORE[2] * 0.45;
    }

    let lum = Math.exp(gauss() * 0.21);
    const isBright = rng() < 0.014;
    if (isBright) lum *= 1.9 + rng() * 0.95;

    let size = Math.max(0.45, Math.min(3.0, Math.exp(gauss() * 0.40)));
    if (isBright) size *= 1.55 + rng() * 0.75;

    const base = i * 7;
    out[base] = x;
    out[base + 1] = y;
    out[base + 2] = z;
    out[base + 3] = Math.min(3.1, Math.max(0.05, r * lum));
    out[base + 4] = Math.min(3.1, Math.max(0.05, g * lum));
    out[base + 5] = Math.min(3.1, Math.max(0.05, bl * lum));
    out[base + 6] = size;
  }

  // ---------------------------------------------------------------------------
  // 6. Write binary & metadata + ASCII QC inspection of 0 deg & 90 deg views
  // ---------------------------------------------------------------------------
  console.log("[6/6] Writing public/data/galfold.bin and meta.json...");
  const outDir = path.resolve("public/data");
  fs.mkdirSync(outDir, { recursive: true });
  const binPath = path.join(outDir, "galfold.bin");
  fs.writeFileSync(binPath, Buffer.from(out.buffer));

  const meta = {
    n: N_PART,
    stride: 7,
    word: "GALFOLD",
    wordStyle: "Custom Blackletter Textura-Fraktur",
    galaxyInspiration: "Cartwheel Galaxy (PGC 2248, artistic interpretation)",
    phi_deg: PHI_DEG,
    incl_deg: INCL_DEG,
    u_axis: [Number(sphi.toFixed(6)), 0.0, Number(cphi.toFixed(6))],
    angles_deg: { galfold: 0, intermediate: 45, cartwheel: 90 },
    bbox: {
      x: [minX, maxX],
      y: [minY, maxY],
      z: [minZ, maxZ],
    },
  };
  fs.writeFileSync(path.join(outDir, "meta.json"), JSON.stringify(meta, null, 2));

  // Quick ASCII density verification at beta=0 (Wordmark) and beta=90 (Cartwheel)
  const renderAscii = (betaDeg: number, cols: number, rows: number) => {
    const beta = (betaDeg * Math.PI) / 180;
    const cb = Math.cos(beta);
    const sb = Math.sin(beta);
    const grid = new Float32Array(cols * rows);
    const ux = sphi, uz = cphi;
    const halfW = 14.5;
    const halfH = betaDeg === 0 ? 3.2 : 9.2;
    for (let i = 0; i < N_PART; i += 2) {
      const x = out[i * 7];
      const y = out[i * 7 + 1];
      const z = out[i * 7 + 2];
      // Rodrigues rotation around u = (ux, 0, uz)
      const dot = ux * x + uz * z;
      const cx = -uz * y;
      const cy = uz * x - ux * z;
      const cz = ux * y;
      const rx = x * cb + cx * sb + ux * dot * (1 - cb);
      const rz = z * cb + cz * sb + uz * dot * (1 - cb);
      // Camera looks along +Y (up = +Z)
      const gx = Math.floor(((rx + halfW) / (2 * halfW)) * cols);
      const gz = Math.floor(((halfH - rz) / (2 * halfH)) * rows);
      if (gx >= 0 && gx < cols && gz >= 0 && gz < rows) {
        grid[gz * cols + gx] += 1;
      }
    }
    let mx = 1;
    for (let k = 0; k < grid.length; k++) if (grid[k] > mx) mx = grid[k];
    const ramp = " .:-=+*#%@";
    let lines = "";
    for (let r = 0; r < rows; r++) {
      let rowStr = "";
      for (let c = 0; c < cols; c++) {
        const v = Math.pow(grid[r * cols + c] / mx, 0.55);
        rowStr += ramp[Math.min(ramp.length - 1, Math.floor(v * ramp.length))];
      }
      lines += rowStr + "\n";
    }
    return lines;
  };

  console.log("\n--- QC PROJECTION: beta = 0 deg (Blackletter GALFOLD) ---");
  console.log(renderAscii(0, 88, 16));
  console.log("--- QC PROJECTION: beta = 90 deg (Cartwheel-inspired) ---");
  console.log(renderAscii(90, 68, 22));
  console.log(`Done! ${binPath} (${(fs.statSync(binPath).size / 1e6).toFixed(2)} MB)`);
}

main();
