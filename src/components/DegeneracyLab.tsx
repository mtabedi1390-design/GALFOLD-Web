import { useMemo, useState } from "react";

type HypothesisId = "compact" | "separated" | "extended";

const HYPOTHESES: {
  id: HypothesisId;
  code: string;
  title: string;
  description: string;
  contributions: number[];
  depthReading: string;
}[] = [
  {
    id: "compact",
    code: "A",
    title: "A compact source",
    description:
      "Most emitting material is concentrated around one depth. The source is narrow along the line of sight.",
    contributions: [0.03, 0.12, 0.70, 0.12, 0.03],
    depthReading: "One concentrated layer",
  },
  {
    id: "separated",
    code: "B",
    title: "Two separated layers",
    description:
      "Two distinct components sit at different distances. Their contributions add along the same sightline.",
    contributions: [0.42, 0.04, 0.08, 0.04, 0.42],
    depthReading: "Two separated components",
  },
  {
    id: "extended",
    code: "C",
    title: "An extended distribution",
    description:
      "Emitting material is spread across a broad range of depths rather than concentrated in one place.",
    contributions: [0.20, 0.20, 0.20, 0.20, 0.20],
    depthReading: "Broad depth distribution",
  },
];

export function DegeneracyLab(_props: { polarity: "positive" | "negative" }) {
  const [selectedId, setSelectedId] = useState<HypothesisId>("compact");
  const selected = useMemo(
    () => HYPOTHESES.find((item) => item.id === selectedId) ?? HYPOTHESES[0],
    [selectedId]
  );

  return (
    <section
      id="degeneracy"
      className="relative z-10 veil-dense py-24 sm:py-32"
      aria-labelledby="degeneracy-heading"
    >
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-14 xl:pl-24">
        <div className="flex flex-wrap items-center justify-between gap-3 hairline-t pt-5 font-telemetry text-[10px] uppercase tracking-[0.18em] text-[var(--ink-muted)]">
          <span>02 · PROJECTION DEGENERACY — A LOST DIMENSION</span>
          <span className="text-[var(--accent)]">Conceptual Demonstration</span>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <h2
              id="degeneracy-heading"
              className="font-display text-[clamp(2.3rem,4.8vw,4.4rem)] leading-[0.98] text-[var(--ink)]"
            >
              One observed brightness.
              <br />
              <em className="italic text-[var(--accent)]">Several possible depths.</em>
            </h2>
          </div>
          <div className="lg:col-span-5 space-y-3 text-[14.5px] leading-relaxed text-[var(--ink-secondary)]">
            <p>
              A detector records the light arriving from an angular position,
              not the distance of every emitting star along that direction.
              Contributions from different depths accumulate into one measured
              value.
            </p>
            <p>
              Select a possible depth arrangement. The structures differ, but
              their idealized integrated brightness is held equal by design.
            </p>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-4 space-y-3">
            <div className="font-telemetry text-[10px] uppercase tracking-[0.16em] text-[var(--ink-muted)]">
              Possible three-dimensional arrangements
            </div>
            {HYPOTHESES.map((hypothesis) => {
              const active = hypothesis.id === selectedId;
              return (
                <button
                  key={hypothesis.id}
                  type="button"
                  onClick={() => setSelectedId(hypothesis.id)}
                  aria-pressed={active}
                  className="flex w-full items-start gap-4 border p-4 text-left transition-colors focus-visible:outline-1 focus-visible:outline-[var(--accent)]"
                  style={{
                    borderColor: active ? "var(--accent)" : "var(--rule)",
                    backgroundColor: active ? "var(--surface-elevated)" : "transparent",
                  }}
                >
                  <span
                    className="font-telemetry text-[11px]"
                    style={{ color: active ? "var(--accent)" : "var(--ink-muted)" }}
                  >
                    {hypothesis.code}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-serif text-xl text-[var(--ink)]">
                      {hypothesis.title}
                    </span>
                    <span className="mt-1 block text-[12.5px] leading-relaxed text-[var(--ink-secondary)]">
                      {hypothesis.description}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-8 reticle-frame hairline-box bg-[var(--surface)] p-5 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="font-telemetry text-[9.5px] uppercase tracking-[0.16em] text-[var(--accent)]">
                  {selected.code} / {selected.depthReading}
                </div>
                <h3 className="mt-2 font-serif text-2xl text-[var(--ink)]">
                  A different hidden arrangement along the same sightline
                </h3>
              </div>
              <div className="font-telemetry text-[10px] uppercase tracking-[0.12em] text-[var(--signal)]">
                Normalized example
              </div>
            </div>

            <svg
              viewBox="0 0 760 300"
              role="img"
              aria-label="Conceptual line-of-sight profile showing the selected depth distribution"
              className="mt-5 block h-auto w-full"
            >
              <line x1="52" y1="226" x2="708" y2="226" stroke="var(--rule-strong)" />
              <line x1="52" y1="42" x2="52" y2="226" stroke="var(--rule-strong)" />
              {selected.contributions.map((value, index) => {
                const x = 94 + index * 142;
                const height = value * 190;
                return (
                  <g key={index}>
                    <rect
                      x={x}
                      y={226 - height}
                      width="74"
                      height={height}
                      fill="var(--accent)"
                      fillOpacity=".32"
                      stroke="var(--accent)"
                      strokeWidth="1"
                    />
                    <text
                      x={x + 37}
                      y="248"
                      fill="var(--ink-secondary)"
                      fontSize="11"
                      textAnchor="middle"
                      fontFamily="var(--font-mono)"
                    >
                      z{index + 1}
                    </text>
                    <text
                      x={x + 37}
                      y={Math.max(31, 214 - height)}
                      fill="var(--ink)"
                      fontSize="11"
                      textAnchor="middle"
                      fontFamily="var(--font-mono)"
                    >
                      {value.toFixed(2)}
                    </text>
                  </g>
                );
              })}
              <text x="52" y="25" fill="var(--ink-muted)" fontSize="10" fontFamily="var(--font-mono)">
                RELATIVE CONTRIBUTION
              </text>
              <text x="708" y="280" fill="var(--ink-muted)" fontSize="10" textAnchor="end" fontFamily="var(--font-mono)">
                LINE-OF-SIGHT DEPTH →
              </text>
            </svg>

            <div className="mt-2 grid grid-cols-1 gap-4 border-t border-[var(--rule)] pt-5 sm:grid-cols-[1fr_auto] sm:items-center">
              <div>
                <div className="font-telemetry text-[9.5px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                  What the idealized detector receives
                </div>
                <p className="mt-1 text-[13px] leading-relaxed text-[var(--ink-secondary)]">
                  The contributions are summed. Their depth ordering and
                  separation are not preserved in that single integrated value.
                </p>
              </div>
              <div className="border border-[var(--signal)] px-5 py-3 text-center">
                <div className="font-telemetry text-[9px] uppercase tracking-[0.12em] text-[var(--signal)]">
                  Integrated brightness
                </div>
                <div className="mt-1 font-display text-3xl text-[var(--ink)]">1.00</div>
                <div className="font-telemetry text-[9px] text-[var(--ink-muted)]">
                  EQUAL BY DESIGN
                </div>
              </div>
            </div>
          </div>
        </div>

        <p className="mt-6 max-w-4xl text-[11px] leading-relaxed text-[var(--ink-muted)]">
          Schematic only: five normalized contributions illustrate integration
          along one sightline. This is not telescope data, radiative transfer,
          a quantitative benchmark, or output from a trained GALFOLD model.
          Real galaxies require spatial structure, wavelength-dependent
          emission and dust, instrumental response, and measurement uncertainty.
        </p>
      </div>
    </section>
  );
}
