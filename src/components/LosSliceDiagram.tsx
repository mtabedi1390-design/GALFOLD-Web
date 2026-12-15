import { useMemo, useState } from "react";

/**
 * Interactive 1D Line-of-Sight Column Density Inspector.
 * Demonstrates that two radically different depth profiles rho_A(z) and rho_B(z)
 * can integrate to the exact same observed sky-plane brightness I(x).
 */
export function LosSliceDiagram() {
  const [xPos, setXPos] = useState(0.32); // normalized -1 .. 1

  const data = useMemo(() => {
    const r = Math.abs(xPos);
    // Observed projected intensity I(x) — smooth bulge + exponential disk
    const targetI = 0.72 * Math.exp(-r * r * 11) + 0.48 * Math.exp(-r * 2.2);

    const n = 96;
    const zMin = -3;
    const zMax = 3;
    const dz = (zMax - zMin) / (n - 1);

    // Profile A: single unimodal thick spheroid/disk column
    const sigA = 0.42 + r * 0.45;
    const rawA: number[] = [];
    let sumA = 0;

    // Profile B: bimodal / warped two-sheet structure along z_los
    const sep = 0.55 + r * 1.15;
    const sigB1 = 0.24 + r * 0.14;
    const sigB2 = 0.3 + r * 0.18;
    const asym = 0.52 + 0.22 * Math.sin(xPos * 2.4);
    const rawB: number[] = [];
    let sumB = 0;

    for (let i = 0; i < n; i++) {
      const z = zMin + i * dz;
      const a = Math.exp(-(z * z) / (2 * sigA * sigA));
      rawA.push(a);
      sumA += a * dz;

      const b =
        asym * Math.exp(-((z - sep) ** 2) / (2 * sigB1 * sigB1)) +
        (1 - asym) * Math.exp(-((z + sep * 0.82) ** 2) / (2 * sigB2 * sigB2));
      rawB.push(b);
      sumB += b * dz;
    }

    // Normalize both profiles so their line-of-sight integral equals targetI exactly
    const scaleA = targetI / Math.max(1e-6, sumA);
    const scaleB = targetI / Math.max(1e-6, sumB);
    const profA = rawA.map((v) => v * scaleA);
    const profB = rawB.map((v) => v * scaleB);

    const maxY = Math.max(0.95, ...profA, ...profB) * 1.12;

    return { targetI, profA, profB, maxY, n, zMin, zMax };
  }, [xPos]);

  const W = 560;
  const H = 190;
  const padL = 38;
  const padR = 16;
  const padT = 18;
  const padB = 30;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const toPath = (arr: number[], close = false) => {
    const pts = arr.map((v, i) => {
      const px = padL + (i / (arr.length - 1)) * plotW;
      const py = padT + plotH - (v / data.maxY) * plotH;
      return `${i === 0 ? "M" : "L"}${px.toFixed(1)},${py.toFixed(1)}`;
    });
    if (close) {
      pts.push(`L${(padL + plotW).toFixed(1)},${(padT + plotH).toFixed(1)}`);
      pts.push(`L${padL.toFixed(1)},${(padT + plotH).toFixed(1)} Z`);
    }
    return pts.join(" ");
  };

  // Build 1D projected brightness strip curve
  const stripSamples = 64;
  const stripPath = Array.from({ length: stripSamples }, (_, i) => {
    const u = (i / (stripSamples - 1)) * 2 - 1;
    const r = Math.abs(u);
    const val = 0.72 * Math.exp(-r * r * 11) + 0.48 * Math.exp(-r * 2.2);
    const px = padL + (i / (stripSamples - 1)) * plotW;
    const py = 36 - (val / 1.25) * 26;
    return `${i === 0 ? "M" : "L"}${px.toFixed(1)},${py.toFixed(1)}`;
  }).join(" ");

  const cursorX = padL + ((xPos + 1) / 2) * plotW;

  return (
    <figure className="reticle-frame hairline-box bg-[var(--surface)] p-5 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2 hairline-b pb-3">
        <div>
          <span className="font-telemetry text-[10px] uppercase tracking-[0.16em] text-[var(--accent)]">
            Fig. 01 · Interactive Sightline
          </span>
          <h3 className="mt-0.5 font-serif text-xl text-[var(--ink)]">
            Two distinct depths, one identical pixel
          </h3>
        </div>
        <span className="font-telemetry text-[9.5px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
          Analytic Toy Example
        </span>
      </div>

      {/* Top: 1D sky-plane observed slice I(x) */}
      <div className="mt-4">
        <div className="mb-1 flex items-center justify-between font-telemetry text-[9.5px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
          <span>Observed sky slice · I(x)</span>
          <span className="text-[var(--ink-secondary)]">
            x = {xPos >= 0 ? "+" : ""}
            {xPos.toFixed(2)} R
          </span>
        </div>
        <div
          className="relative cursor-ew-resize select-none"
          onPointerMove={(e) => {
            if (e.buttons !== 1 && e.pointerType === "mouse") return;
            const rect = e.currentTarget.getBoundingClientRect();
            const u = ((e.clientX - rect.left) / rect.width) * 2 - 1;
            setXPos(Math.max(-0.95, Math.min(0.95, u)));
          }}
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const u = ((e.clientX - rect.left) / rect.width) * 2 - 1;
            setXPos(Math.max(-0.95, Math.min(0.95, u)));
          }}
        >
          <svg viewBox={`0 0 ${W} 44`} className="block w-full h-auto">
            <line
              x1={padL}
              y1={36}
              x2={padL + plotW}
              y2={36}
              stroke="var(--rule-strong)"
              strokeWidth={1}
            />
            <path d={stripPath} fill="none" stroke="var(--ink)" strokeWidth={1.3} />
            {/* Selected sightline needle */}
            <line
              x1={cursorX}
              y1={4}
              x2={cursorX}
              y2={42}
              stroke="var(--accent)"
              strokeWidth={1.2}
            />
            <circle cx={cursorX} cy={36 - (data.targetI / 1.25) * 26} r={3.2} fill="var(--accent)" />
          </svg>
          <input
            type="range"
            min={-0.95}
            max={0.95}
            step={0.01}
            value={xPos}
            onChange={(e) => setXPos(parseFloat(e.target.value))}
            aria-label="Move observed sightline position x across the galaxy slice"
            className="optical-slider -mt-1"
          />
        </div>
      </div>

      {/* Bottom: Hidden depth density profiles rho_A(z) vs rho_B(z) */}
      <div className="mt-3">
        <div className="mb-1 flex items-center justify-between font-telemetry text-[9.5px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
          <span>Hidden depth profiles · ρ(z | x)</span>
          <span>z_los (unobserved)</span>
        </div>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="block w-full h-auto"
          role="img"
          aria-label="Comparison of unimodal and bimodal depth density profiles with equal line-of-sight integral"
        >
          {/* Grid lines */}
          {[0.25, 0.5, 0.75].map((f) => {
            const y = padT + plotH * (1 - f);
            return (
              <line
                key={f}
                x1={padL}
                y1={y}
                x2={padL + plotW}
                y2={y}
                stroke="var(--rule)"
                strokeDasharray="2 4"
              />
            );
          })}
          {/* z = 0 center plane */}
          <line
            x1={padL + plotW / 2}
            y1={padT}
            x2={padL + plotW / 2}
            y2={padT + plotH}
            stroke="var(--rule-strong)"
            strokeDasharray="3 3"
          />
          {/* Baseline */}
          <line
            x1={padL}
            y1={padT + plotH}
            x2={padL + plotW}
            y2={padT + plotH}
            stroke="var(--rule-strong)"
          />

          {/* Profile A (unimodal — warm brass) */}
          <path d={toPath(data.profA, true)} fill="rgba(var(--accent-rgb), 0.16)" />
          <path d={toPath(data.profA)} fill="none" stroke="var(--accent)" strokeWidth={1.6} />

          {/* Profile B (bimodal — spectral slate) */}
          <path d={toPath(data.profB, true)} fill="rgba(var(--signal-rgb), 0.16)" />
          <path
            d={toPath(data.profB)}
            fill="none"
            stroke="var(--signal)"
            strokeWidth={1.6}
            strokeDasharray="5 3"
          />

          {/* Axis labels */}
          <text
            x={padL - 8}
            y={padT + 8}
            textAnchor="end"
            fill="var(--ink-muted)"
            fontSize="9"
            fontFamily="IBM Plex Mono, monospace"
          >
            ρ
          </text>
          <text
            x={padL}
            y={H - 8}
            fill="var(--ink-muted)"
            fontSize="9"
            fontFamily="IBM Plex Mono, monospace"
          >
            −3 z (far)
          </text>
          <text
            x={padL + plotW / 2}
            y={H - 8}
            textAnchor="middle"
            fill="var(--ink-muted)"
            fontSize="9"
            fontFamily="IBM Plex Mono, monospace"
          >
            0
          </text>
          <text
            x={padL + plotW}
            y={H - 8}
            textAnchor="end"
            fill="var(--ink-muted)"
            fontSize="9"
            fontFamily="IBM Plex Mono, monospace"
          >
            +3 z (near)
          </text>
        </svg>
      </div>

      {/* Equal-integral readout */}
      <div className="mt-3 grid grid-cols-3 gap-3 hairline-t pt-3 font-telemetry text-[10px]">
        <div>
          <div className="flex items-center gap-1.5 text-[var(--accent)]">
            <span className="inline-block h-[2px] w-3 bg-[var(--accent)]" />
            <span>∫ ρ_A dz</span>
          </div>
          <div className="mt-0.5 text-sm text-[var(--ink)]">{data.targetI.toFixed(3)}</div>
          <div className="text-[9px] text-[var(--ink-muted)]">Unimodal thick column</div>
        </div>
        <div>
          <div className="flex items-center gap-1.5 text-[var(--signal)]">
            <span className="inline-block h-[2px] w-3 border-t border-dashed border-[var(--signal)]" />
            <span>∫ ρ_B dz</span>
          </div>
          <div className="mt-0.5 text-sm text-[var(--ink)]">{data.targetI.toFixed(3)}</div>
          <div className="text-[9px] text-[var(--ink-muted)]">Bimodal split sheets</div>
        </div>
        <div className="text-right">
          <div className="text-[var(--ink-muted)]">OBSERVED I(x)</div>
          <div className="mt-0.5 text-sm text-[var(--ink)]">{data.targetI.toFixed(3)}</div>
          <div className="text-[9px] text-[var(--ink-muted)]">Δ = 0.000 (exact)</div>
        </div>
      </div>
    </figure>
  );
}
