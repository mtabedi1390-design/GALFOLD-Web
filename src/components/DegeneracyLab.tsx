import { useEffect, useMemo, useRef, useState } from "react";
import { EpistemicBadge } from "./EpistemicBadge";

type HypothesisId = "A" | "B" | "C" | "superpose";

interface DegeneracyLabProps {
  polarity: "positive" | "negative";
}

interface Sample {
  /** Intrinsic projected disk coordinates before inclination squashing */
  u: number;
  v: number;
  lum: number;
  /** Three distinct z_los distributions for the exact same (x_sky, y_sky) */
  zA: number;
  zB: number;
  zC: number;
  isCore: boolean;
}

const HYPOTHESES: {
  id: HypothesisId;
  code: string;
  title: string;
  short: string;
  detail: string;
}[] = [
  {
    id: "A",
    code: "H·A",
    title: "Thin Oblate Disk",
    short: "Oblate Disk",
    detail:
      "A single flat, axisymmetric disk tilted along the line of sight. Minimal vertical thickness; classic baseline assumption.",
  },
  {
    id: "B",
    code: "H·B",
    title: "Triaxial Prolate Spindle",
    short: "Triaxial Bar",
    detail:
      "An intrinsically elongated, thick triaxial body oriented obliquely toward the observer — deep along z_los yet matching the same 2D silhouette.",
  },
  {
    id: "C",
    code: "H·C",
    title: "Warped Bimodal Sheet",
    short: "Warped / Split",
    detail:
      "An S-warped primary disk paired with a detached trailing stellar sheet offset far behind the midplane along the line of sight.",
  },
  {
    id: "superpose",
    code: "∑·P",
    title: "Superpose Null-Space",
    short: "Superpose All",
    detail:
      "Overlays all three hypotheses simultaneously to illustrate the multi-modal family of 3D geometries consistent with one 2D image.",
  },
];

function buildSamples(count = 4600): Sample[] {
  let seed = 409913;
  const rng = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const gauss = () => {
    const a = Math.max(1e-6, rng());
    const b = rng();
    return Math.sqrt(-2 * Math.log(a)) * Math.cos(2 * Math.PI * b);
  };

  const out: Sample[] = [];
  for (let i = 0; i < count; i++) {
    const isCore = i < count * 0.22;
    let u = 0;
    let v = 0;
    let lum = 1;

    if (isCore) {
      const r = Math.pow(rng(), 2.1) * 0.42;
      const a = rng() * Math.PI * 2;
      u = r * Math.cos(a);
      v = r * Math.sin(a) * 0.86;
      lum = 1.0 - (r / 0.45) * 0.45;
    } else {
      const arm = i % 2;
      const r = Math.min(1.0, -0.34 * Math.log(Math.max(1e-5, 1 - rng())) + 0.08);
      const twist = 1.35 * Math.log(r + 0.25);
      const isArm = rng() < 0.62;
      const a = isArm
        ? arm * Math.PI + twist + gauss() * (0.2 + r * 0.14)
        : rng() * Math.PI * 2;
      u = r * Math.cos(a);
      v = r * Math.sin(a);
      lum = (1 - r * 0.68) * (isArm ? 0.92 : 0.48);
    }

    // Hypothesis A: thin tilted oblate disk (z tracks v linearly with tiny scale height)
    const zA = v * 0.72 + gauss() * (isCore ? 0.09 : 0.032);

    // Hypothesis B: thick triaxial bar tilted opposite in depth with strong dispersion
    const zB = u * 0.62 - v * 0.28 + gauss() * (isCore ? 0.22 : 0.18 + Math.abs(u) * 0.14);

    // Hypothesis C: strong S-warp + detached secondary sheet behind (negative z)
    const detached = !isCore && rng() < 0.34;
    const warp = Math.sin(u * 3.1) * 0.42 * Math.min(1, Math.abs(u) * 1.4);
    const zC = detached
      ? -0.58 + u * 0.25 + gauss() * 0.09
      : v * 0.22 + warp + 0.24 + gauss() * 0.055;

    out.push({ u, v, lum, zA, zB, zC, isCore });
  }
  return out;
}

export function DegeneracyLab({ polarity }: DegeneracyLabProps) {
  const [hyp, setHyp] = useState<HypothesisId>("A");
  const [inclination, setInclination] = useState(64); // degrees
  const [dustTau, setDustTau] = useState(0.0); // 0..1.8
  const [psf, setPsf] = useState(0.15); // 0..1
  const [showIsophotes, setShowIsophotes] = useState(true);
  const [showNoise, setShowNoise] = useState(false);

  const skyRef = useRef<HTMLCanvasElement | null>(null);
  const sideRef = useRef<HTMLCanvasElement | null>(null);
  const samples = useMemo(() => buildSamples(4600), []);

  // Compute quantitative toy metrics (2D asymmetry/residual vs H·A and 3D depth RMS)
  const metrics = useMemo(() => {
    const inc = (inclination * Math.PI) / 180;
    const cosI = Math.max(0.16, Math.cos(inc));
    const bins = 28;
    const profA = new Float32Array(bins);
    const profCur = new Float32Array(bins);
    let z2Sum = 0;
    let zSum = 0;
    let wSum = 0;

    const getZ = (s: Sample, id: HypothesisId) =>
      id === "B" ? s.zB : id === "C" ? s.zC : s.zA;

    const atten = (x: number, y: number, z: number) => {
      if (dustTau <= 0.001 || z >= 0) return 1;
      const r2 = x * x + (y / cosI) ** 2;
      const lane = Math.exp(-r2 * 2.6) * Math.exp(-Math.pow(y / (0.14 * cosI + 0.04), 2));
      const depth = Math.min(1.5, -z * 1.4);
      return Math.exp(-dustTau * lane * depth * 2.4);
    };

    const activeId: HypothesisId = hyp === "superpose" ? "C" : hyp;
    for (let i = 0; i < samples.length; i++) {
      const s = samples[i];
      const x = s.u;
      const y = s.v * cosI;
      const b = Math.max(0, Math.min(bins - 1, Math.floor(((y + 1) / 2) * bins)));
      const wA = s.lum * atten(x, y, s.zA);
      const zc = getZ(s, activeId);
      const wC = s.lum * atten(x, y, zc);
      profA[b] += wA;
      profCur[b] += wC;
      zSum += zc * s.lum;
      z2Sum += zc * zc * s.lum;
      wSum += s.lum;
    }

    let diff = 0;
    let total = 0;
    for (let b = 0; b < bins; b++) {
      diff += Math.abs(profCur[b] - profA[b]);
      total += profA[b];
    }
    const residualPct = total > 0 ? (diff / total) * 100 : 0;
    const meanZ = zSum / Math.max(1e-6, wSum);
    const sigmaZ = Math.sqrt(Math.max(0, z2Sum / Math.max(1e-6, wSum) - meanZ * meanZ));

    return { residualPct, sigmaZ, profA, profCur };
  }, [samples, hyp, inclination, dustTau]);

  useEffect(() => {
    const sky = skyRef.current;
    const side = sideRef.current;
    if (!sky || !side) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const size = 440;
    if (sky.width !== size * dpr) {
      sky.width = size * dpr;
      sky.height = size * dpr;
    }
    if (side.width !== size * dpr) {
      side.width = size * dpr;
      side.height = size * dpr;
    }

    const sctx = sky.getContext("2d");
    const zctx = side.getContext("2d");
    if (!sctx || !zctx) return;

    sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    zctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const neg = polarity === "negative";
    const bg = neg ? "#e7e1d5" : "#0b0d12";
    const rule = neg ? "rgba(21,20,18,0.12)" : "rgba(237,232,223,0.10)";
    const ruleStrong = neg ? "rgba(21,20,18,0.28)" : "rgba(237,232,223,0.24)";
    const colA = neg ? [148, 93, 28] : [214, 166, 98]; // brass
    const colB = neg ? [28, 26, 24] : [236, 231, 222]; // ivory / soot
    const colC = neg ? [46, 89, 121] : [122, 157, 184]; // spectral slate

    const drawGrid = (ctx: CanvasRenderingContext2D, xLabel: string, yLabel: string) => {
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, size, size);
      ctx.strokeStyle = rule;
      ctx.lineWidth = 1;
      for (let k = 1; k < 4; k++) {
        const p = (size * k) / 4;
        ctx.beginPath();
        ctx.moveTo(p, 0);
        ctx.lineTo(p, size);
        ctx.moveTo(0, p);
        ctx.lineTo(size, p);
        ctx.stroke();
      }
      // Center crosshair
      ctx.strokeStyle = ruleStrong;
      ctx.setLineDash([3, 4]);
      ctx.beginPath();
      ctx.moveTo(size / 2, 0);
      ctx.lineTo(size / 2, size);
      ctx.moveTo(0, size / 2);
      ctx.lineTo(size, size / 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Axis corner labels
      ctx.fillStyle = neg ? "rgba(21,20,18,0.55)" : "rgba(237,232,223,0.52)";
      ctx.font = "10px 'IBM Plex Mono', monospace";
      ctx.fillText(xLabel, size - 48, size - 12);
      ctx.fillText(yLabel, 12, 20);
    };

    drawGrid(sctx, "+x_sky", "+y_sky");
    drawGrid(zctx, "+x_sky", "+z_los");

    const inc = (inclination * Math.PI) / 180;
    const cosI = Math.max(0.16, Math.cos(inc));
    const cx = size / 2;
    const cy = size / 2;
    const scale = size * 0.41;

    const atten = (x: number, y: number, z: number) => {
      if (dustTau <= 0.001 || z >= 0) return 1;
      const r2 = x * x + (y / cosI) ** 2;
      const lane = Math.exp(-r2 * 2.6) * Math.exp(-Math.pow(y / (0.14 * cosI + 0.04), 2));
      const depth = Math.min(1.5, -z * 1.4);
      return Math.exp(-dustTau * lane * depth * 2.4);
    };

    // Optional density grid for crisp isophote contour lines on sky plane
    const gN = 44;
    const grid = showIsophotes ? new Float32Array(gN * gN) : null;

    const activeSky: "A" | "B" | "C" = hyp === "superpose" ? "A" : hyp;
    const ptRadius = 1.15 + psf * 3.1;
    const alphaScale = (1 / (1 + psf * 2.6)) * (neg ? 0.34 : 0.42);

    sctx.save();
    sctx.globalCompositeOperation = neg ? "source-over" : "lighter";

    for (let i = 0; i < samples.length; i++) {
      const s = samples[i];
      const x = s.u;
      const y = s.v * cosI;
      const z = activeSky === "B" ? s.zB : activeSky === "C" ? s.zC : s.zA;
      const w = s.lum * atten(x, y, z);
      if (w < 0.02) continue;

      const px = cx + x * scale;
      const py = cy - y * scale;
      const a = Math.min(0.9, w * alphaScale);
      const rgb = s.isCore ? colA : colB;
      sctx.fillStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${a.toFixed(3)})`;
      sctx.beginPath();
      sctx.arc(px, py, ptRadius * (s.isCore ? 1.15 : 0.9), 0, Math.PI * 2);
      sctx.fill();

      if (grid) {
        const gx = Math.floor(((x + 1.15) / 2.3) * gN);
        const gy = Math.floor(((-y + 1.15) / 2.3) * gN);
        if (gx >= 0 && gx < gN && gy >= 0 && gy < gN) {
          grid[gy * gN + gx] += w;
        }
      }
    }
    sctx.restore();

    // Subtle midplane dust lane cue when tau > 0
    if (dustTau > 0.05) {
      sctx.save();
      const grad = sctx.createLinearGradient(0, cy - 18, 0, cy + 18);
      const da = Math.min(0.55, dustTau * 0.24);
      grad.addColorStop(0, "rgba(0,0,0,0)");
      grad.addColorStop(0.5, neg ? `rgba(141,67,44,${da * 0.45})` : `rgba(18,10,6,${da})`);
      grad.addColorStop(1, "rgba(0,0,0,0)");
      sctx.fillStyle = grad;
      sctx.fillRect(cx - scale * 0.9, cy - 18, scale * 1.8, 36);
      sctx.restore();
    }

    // Optional shot noise
    if (showNoise) {
      let ns = 7717;
      sctx.fillStyle = neg ? "rgba(21,20,18,0.09)" : "rgba(237,232,223,0.085)";
      for (let i = 0; i < 1900; i++) {
        ns = (ns * 1664525 + 1013904223) >>> 0;
        const nx = (ns & 0xffff) / 0xffff;
        ns = (ns * 1664525 + 1013904223) >>> 0;
        const ny = (ns & 0xffff) / 0xffff;
        sctx.fillRect(nx * size, ny * size, 1.4, 1.4);
      }
    }

    // Draw smooth analytic isophote contour ellipses fitted to inclination + dust hint
    if (showIsophotes && grid) {
      // Smooth grid once (3x3 box)
      const sm = new Float32Array(gN * gN);
      let gMax = 0.001;
      for (let y = 1; y < gN - 1; y++) {
        for (let x = 1; x < gN - 1; x++) {
          let sum = 0;
          for (let dy = -1; dy <= 1; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
              sum += grid[(y + dy) * gN + (x + dx)];
            }
          }
          const v = sum / 9;
          sm[y * gN + x] = v;
          if (v > gMax) gMax = v;
        }
      }
      // Marching-squares contour segments for 3 logarithmic levels
      const levels = [0.06, 0.16, 0.36];
      sctx.save();
      sctx.lineWidth = 0.9;
      levels.forEach((lvl, li) => {
        const thr = gMax * lvl;
        sctx.strokeStyle = neg
          ? `rgba(148,93,28,${0.32 + li * 0.18})`
          : `rgba(210,159,91,${0.32 + li * 0.18})`;
        sctx.beginPath();
        const cellToPx = (gx: number, gy: number): [number, number] => [
          cx + ((gx / gN) * 2.3 - 1.15) * scale,
          cy + ((gy / gN) * 2.3 - 1.15) * scale,
        ];
        for (let y = 1; y < gN - 2; y++) {
          for (let x = 1; x < gN - 2; x++) {
            const v0 = sm[y * gN + x];
            const v1 = sm[y * gN + x + 1];
            const v2 = sm[(y + 1) * gN + x + 1];
            const v3 = sm[(y + 1) * gN + x];
            const code =
              (v0 > thr ? 1 : 0) |
              (v1 > thr ? 2 : 0) |
              (v2 > thr ? 4 : 0) |
              (v3 > thr ? 8 : 0);
            if (code === 0 || code === 15) continue;
            const interp = (a: number, b: number) =>
              Math.abs(b - a) < 1e-6 ? 0.5 : (thr - a) / (b - a);
            const eTop = cellToPx(x + interp(v0, v1), y);
            const eRight = cellToPx(x + 1, y + interp(v1, v2));
            const eBot = cellToPx(x + interp(v3, v2), y + 1);
            const eLeft = cellToPx(x, y + interp(v0, v3));
            const seg = (p: [number, number], q: [number, number]) => {
              sctx.moveTo(p[0], p[1]);
              sctx.lineTo(q[0], q[1]);
            };
            switch (code) {
              case 1:
              case 14:
                seg(eLeft, eTop);
                break;
              case 2:
              case 13:
                seg(eTop, eRight);
                break;
              case 3:
              case 12:
                seg(eLeft, eRight);
                break;
              case 4:
              case 11:
                seg(eRight, eBot);
                break;
              case 5:
                seg(eLeft, eTop);
                seg(eRight, eBot);
                break;
              case 6:
              case 9:
                seg(eTop, eBot);
                break;
              case 7:
              case 8:
                seg(eLeft, eBot);
                break;
              case 10:
                seg(eTop, eRight);
                seg(eLeft, eBot);
                break;
            }
          }
        }
        sctx.stroke();
      });
      sctx.restore();
    }

    // ── Right Pane: Hidden orthogonal view (x_sky, z_los) ──
    // Draw observer arrow indicator at top (+z_los = toward observer)
    zctx.fillStyle = neg ? "rgba(148,93,28,0.8)" : "rgba(210,159,91,0.85)";
    zctx.font = "9.5px 'IBM Plex Mono', monospace";
    zctx.textAlign = "right";
    zctx.fillText("▲ TOWARD OBSERVER", size - 12, 20);
    zctx.textAlign = "left";

    // Draw sky-plane z = 0 dust sheet line
    if (dustTau > 0.05) {
      zctx.strokeStyle = neg
        ? `rgba(141,67,44,${Math.min(0.85, 0.25 + dustTau * 0.35)})`
        : `rgba(184,111,86,${Math.min(0.85, 0.25 + dustTau * 0.35)})`;
      zctx.lineWidth = 1.5;
      zctx.setLineDash([6, 4]);
      zctx.beginPath();
      zctx.moveTo(28, cy);
      zctx.lineTo(size - 28, cy);
      zctx.stroke();
      zctx.setLineDash([]);
      zctx.fillStyle = neg ? "rgba(141,67,44,0.8)" : "rgba(184,111,86,0.85)";
      zctx.fillText(`dust sheet τ=${dustTau.toFixed(1)}`, 12, cy - 6);
    }

    const drawSideLayer = (which: "A" | "B" | "C", rgb: number[], gain: number) => {
      zctx.save();
      zctx.globalCompositeOperation = neg ? "source-over" : "lighter";
      for (let i = 0; i < samples.length; i++) {
        const s = samples[i];
        const z = which === "A" ? s.zA : which === "B" ? s.zB : s.zC;
        const px = cx + s.u * scale;
        const py = cy - z * scale * 0.92;
        const a = Math.min(0.85, s.lum * gain * (neg ? 0.36 : 0.42));
        zctx.fillStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${a.toFixed(3)})`;
        zctx.beginPath();
        zctx.arc(px, py, s.isCore ? 1.45 : 1.15, 0, Math.PI * 2);
        zctx.fill();
      }
      zctx.restore();
    };

    if (hyp === "superpose") {
      drawSideLayer("A", colA, 0.62);
      drawSideLayer("B", colB, 0.48);
      drawSideLayer("C", colC, 0.68);
    } else {
      const rgb = hyp === "A" ? colA : hyp === "B" ? colB : colC;
      drawSideLayer(hyp, rgb, 1.0);
    }
  }, [samples, hyp, inclination, dustTau, psf, showIsophotes, showNoise, polarity]);

  const activeMeta = HYPOTHESES.find((h) => h.id === hyp) ?? HYPOTHESES[0];

  return (
    <section
      id="degeneracy"
      className="relative z-10 veil-dense py-28 sm:py-36"
      aria-labelledby="degeneracy-heading"
    >
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-14 xl:pl-24">
        <div className="flex flex-wrap items-center justify-between gap-3 hairline-t pt-5 font-telemetry text-[10px] uppercase tracking-[0.18em] text-[var(--ink-muted)]">
          <span>02 · OPTICS — PROJECTION NULL-SPACE LAB</span>
          <EpistemicBadge tier="motivation" />
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <h2
              id="degeneracy-heading"
              className="font-display text-[clamp(2.3rem,4.6vw,4rem)] leading-[1.0] text-[var(--ink)]"
            >
              Three worlds,{" "}
              <em className="italic text-[var(--accent)]">one silhouette</em>.
            </h2>
          </div>
          <p className="lg:col-span-5 text-[14.5px] leading-relaxed text-[var(--ink-secondary)]">
            Switch between three distinct 3D analytic geometries. Without dust, each
            projects onto the exact same 2D sky plate on the left — while its hidden
            depth on the right transforms completely. Raise{" "}
            <span className="font-mono text-[12px] text-[var(--ink)]">dust τ</span> to
            watch self-absorption begin breaking the degeneracy.
          </p>
        </div>

        {/* Optical Comparator Instrument */}
        <div className="mt-12 reticle-frame hairline-box bg-[var(--surface)]">
          {/* Hypothesis selector bar */}
          <div className="grid grid-cols-2 divide-x divide-y divide-[var(--rule)] hairline-b sm:grid-cols-4 sm:divide-y-0">
            {HYPOTHESES.map((h) => {
              const active = hyp === h.id;
              return (
                <button
                  key={h.id}
                  type="button"
                  onClick={() => setHyp(h.id)}
                  aria-pressed={active}
                  className="group relative flex flex-col items-start gap-1 px-4 py-3.5 text-left transition-colors cursor-pointer focus-visible:outline-1 focus-visible:outline-[var(--accent)]"
                  style={{
                    backgroundColor: active ? "var(--surface-elevated)" : "transparent",
                  }}
                >
                  <span
                    className="font-telemetry text-[10px] uppercase tracking-[0.16em]"
                    style={{ color: active ? "var(--accent)" : "var(--ink-muted)" }}
                  >
                    {h.code}
                  </span>
                  <span
                    className="font-serif text-lg leading-tight"
                    style={{ color: active ? "var(--ink)" : "var(--ink-secondary)" }}
                  >
                    {h.short}
                  </span>
                  <span
                    className="absolute bottom-0 left-0 right-0 h-[2px] transition-transform duration-300 origin-left"
                    style={{
                      backgroundColor: h.id === "superpose" ? "var(--signal)" : "var(--accent)",
                      transform: active ? "scaleX(1)" : "scaleX(0)",
                    }}
                  />
                </button>
              );
            })}
          </div>

          {/* Dual synchronized canvases */}
          <div className="grid grid-cols-1 divide-y divide-[var(--rule)] lg:grid-cols-2 lg:divide-x lg:divide-y-0">
            {/* Left: Observed 2D Sky Plane */}
            <div className="p-5 sm:p-6">
              <div className="mb-3 flex items-baseline justify-between gap-2">
                <div>
                  <span className="font-telemetry text-[10px] uppercase tracking-[0.16em] text-[var(--ink)]">
                    A · Observed Sky Plane
                  </span>
                  <span className="ml-2 font-telemetry text-[10px] text-[var(--ink-muted)]">
                    I(x, y)
                  </span>
                </div>
                <span className="font-telemetry text-[9.5px] uppercase tracking-[0.12em] text-[var(--ink-muted)]">
                  Accessible to telescope
                </span>
              </div>
              <div className="relative aspect-square w-full overflow-hidden hairline-box">
                <canvas
                  ref={skyRef}
                  className="block h-full w-full"
                  aria-label="Simulated 2D projected galaxy observation on the sky plane"
                />
              </div>
            </div>

            {/* Right: Unobservable Orthogonal Depth View */}
            <div className="p-5 sm:p-6">
              <div className="mb-3 flex items-baseline justify-between gap-2">
                <div>
                  <span className="font-telemetry text-[10px] uppercase tracking-[0.16em] text-[var(--accent)]">
                    B · Orthogonal Hidden Axis
                  </span>
                  <span className="ml-2 font-telemetry text-[10px] text-[var(--ink-muted)]">
                    (x, z_los)
                  </span>
                </div>
                <span className="font-telemetry text-[9.5px] uppercase tracking-[0.12em] text-[var(--ink-muted)]">
                  Unobservable · 90° rotated
                </span>
              </div>
              <div className="relative aspect-square w-full overflow-hidden hairline-box">
                <canvas
                  ref={sideRef}
                  className="block h-full w-full"
                  aria-label="Hidden orthogonal side view showing 3D depth structure along the line of sight"
                />
                {hyp === "superpose" && (
                  <div
                    className="pointer-events-none absolute bottom-3 left-3 flex flex-wrap gap-3 px-2.5 py-1.5 font-telemetry text-[9.5px] uppercase tracking-[0.12em]"
                    style={{ backgroundColor: "var(--surface-veil)" }}
                  >
                    <span className="text-[var(--accent)]">● H·A Oblate</span>
                    <span className="text-[var(--ink)]">● H·B Triaxial</span>
                    <span className="text-[var(--signal)]">● H·C Warped</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Live 1D minor-axis integrated flux profile (shows dust breaking degeneracy) */}
          <div className="hairline-t px-5 py-3.5 sm:px-6">
            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 font-telemetry text-[9.5px] uppercase tracking-[0.13em] text-[var(--ink-muted)]">
              <span>Minor-Axis Projected Flux Profile · I(y_sky)</span>
              <span className="flex items-center gap-4">
                <span className="text-[var(--accent)]">— H·A Baseline</span>
                <span className="text-[var(--signal)]">
                  - - {hyp === "superpose" ? "H·C" : activeMeta.code} Active
                </span>
              </span>
            </div>
            {(() => {
              const w = 640;
              const h = 44;
              const maxV = Math.max(1e-4, ...metrics.profA, ...metrics.profCur);
              const makeD = (arr: Float32Array) =>
                Array.from(arr, (v, i) => {
                  const px = (i / (arr.length - 1)) * w;
                  const py = h - 4 - (v / maxV) * (h - 10);
                  return `${i === 0 ? "M" : "L"}${px.toFixed(1)},${py.toFixed(1)}`;
                }).join(" ");
              return (
                <svg
                  viewBox={`0 0 ${w} ${h}`}
                  className="block h-10 w-full"
                  preserveAspectRatio="none"
                  aria-label="Minor-axis flux profile comparing baseline Hypothesis A with active hypothesis"
                >
                  <line x1={0} y1={h - 4} x2={w} y2={h - 4} stroke="var(--rule)" />
                  <line
                    x1={w / 2}
                    y1={2}
                    x2={w / 2}
                    y2={h - 4}
                    stroke="var(--rule)"
                    strokeDasharray="2 3"
                  />
                  <path d={makeD(metrics.profA)} fill="none" stroke="var(--accent)" strokeWidth={1.5} />
                  <path
                    d={makeD(metrics.profCur)}
                    fill="none"
                    stroke="var(--signal)"
                    strokeWidth={1.5}
                    strokeDasharray="5 3"
                  />
                </svg>
              );
            })()}
          </div>

          {/* Controls + live residual telemetry */}
          <div className="grid grid-cols-1 gap-6 hairline-t p-5 sm:p-6 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-4 space-y-1.5">
              <div className="font-telemetry text-[10px] uppercase tracking-[0.16em] text-[var(--accent)]">
                {activeMeta.code} · {activeMeta.title}
              </div>
              <p className="text-[13px] leading-relaxed text-[var(--ink-secondary)]">
                {activeMeta.detail}
              </p>
            </div>

            <div className="lg:col-span-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <label className="block">
                <div className="flex justify-between font-telemetry text-[9.5px] uppercase tracking-[0.12em] text-[var(--ink-muted)]">
                  <span>Inclination i</span>
                  <span className="text-[var(--ink)]">{inclination}°</span>
                </div>
                <input
                  type="range"
                  min={15}
                  max={84}
                  step={1}
                  value={inclination}
                  onChange={(e) => setInclination(Number(e.target.value))}
                  className="optical-slider mt-1"
                />
              </label>

              <label className="block">
                <div className="flex justify-between font-telemetry text-[9.5px] uppercase tracking-[0.12em] text-[var(--ink-muted)]">
                  <span>Dust τ</span>
                  <span className="text-[var(--ink)]">{dustTau.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1.6}
                  step={0.05}
                  value={dustTau}
                  onChange={(e) => setDustTau(Number(e.target.value))}
                  className="optical-slider mt-1"
                />
              </label>

              <label className="block">
                <div className="flex justify-between font-telemetry text-[9.5px] uppercase tracking-[0.12em] text-[var(--ink-muted)]">
                  <span>PSF Blur</span>
                  <span className="text-[var(--ink)]">{psf.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={psf}
                  onChange={(e) => setPsf(Number(e.target.value))}
                  className="optical-slider mt-1"
                />
              </label>

              <div className="sm:col-span-3 flex flex-wrap items-center gap-4 pt-1">
                <button
                  type="button"
                  onClick={() => setShowIsophotes((v) => !v)}
                  className="font-telemetry text-[10px] uppercase tracking-[0.14em] transition-colors cursor-pointer"
                  style={{ color: showIsophotes ? "var(--accent)" : "var(--ink-muted)" }}
                >
                  [{showIsophotes ? "×" : " "}] Isophotes
                </button>
                <button
                  type="button"
                  onClick={() => setShowNoise((v) => !v)}
                  className="font-telemetry text-[10px] uppercase tracking-[0.14em] transition-colors cursor-pointer"
                  style={{ color: showNoise ? "var(--accent)" : "var(--ink-muted)" }}
                >
                  [{showNoise ? "×" : " "}] Sky Noise
                </button>
              </div>
            </div>

            <div className="lg:col-span-3 grid grid-cols-2 gap-4 hairline-t pt-4 lg:border-t-0 lg:border-l lg:border-[var(--rule)] lg:pt-0 lg:pl-6">
              <div>
                <div className="font-telemetry text-[9px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                  2D Diff vs H·A
                </div>
                <div className="mt-1 font-telemetry text-xl text-[var(--ink)]">
                  {metrics.residualPct.toFixed(1)}%
                </div>
                <div className="font-telemetry text-[9px] text-[var(--ink-muted)]">
                  {dustTau < 0.05 ? "Optically thin" : "Dust-broken"}
                </div>
              </div>
              <div>
                <div className="font-telemetry text-[9px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                  Depth RMS σ_z
                </div>
                <div className="mt-1 font-telemetry text-xl text-[var(--accent)]">
                  {metrics.sigmaZ.toFixed(2)} R
                </div>
                <div className="font-telemetry text-[9px] text-[var(--ink-muted)]">
                  Hidden axis
                </div>
              </div>
            </div>
          </div>

          <div className="hairline-t px-5 py-2.5 font-telemetry text-[9px] uppercase tracking-[0.14em] text-[var(--ink-muted)] sm:px-6">
            Illustrative analytic toy model · Demonstrates projection geometry only · Not a trained GALFOLD inference or benchmark
          </div>
        </div>
      </div>
    </section>
  );
}
