import { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { FOUNDATION_MATRIX, PIPELINE_STAGES } from "../data/galfold";
import { EpistemicBadge } from "./EpistemicBadge";

export function MethodSection() {
  const [selectedId, setSelectedId] = useState(PIPELINE_STAGES[2].id);
  const active =
    PIPELINE_STAGES.find((s) => s.id === selectedId) ?? PIPELINE_STAGES[0];

  return (
    <section
      id="method"
      className="relative z-10 veil-dense py-28 sm:py-36"
      aria-labelledby="method-heading"
    >
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-14 xl:pl-24">
        <div className="flex flex-wrap items-center justify-between gap-3 hairline-t pt-5 font-telemetry text-[10px] uppercase tracking-[0.18em] text-[var(--ink-muted)]">
          <span>04 · METHOD — FORWARD &amp; INVERSE FRAMING</span>
          <EpistemicBadge tier="ongoing" />
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <h2
              id="method-heading"
              className="font-display text-[clamp(2.3rem,4.6vw,4rem)] leading-[1.0] text-[var(--ink)]"
            >
              Forward light is{" "}
              <em className="italic text-[var(--accent)]">lossy</em>; inverse
              structure must be{" "}
              <em className="italic text-[var(--signal)]">probabilistic</em>.
            </h2>
          </div>
          <p className="lg:col-span-5 text-[14.5px] leading-relaxed text-[var(--ink-secondary)]">
            GALFOLD organizes its research direction around a paired architecture:
            an explicit forward projection model that maps 3D galaxies into synthetic
            2D observations, and an exploratory inverse pathway aimed at estimating
            calibrated distributions over 3D structure.
          </p>
        </div>

        {/* Paired Forward / Inverse Interactive Diagram */}
        <div className="mt-14 reticle-frame hairline-box bg-[var(--surface)] p-5 sm:p-8">
          {/* Direction headers */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-5 font-telemetry text-[10px] uppercase tracking-[0.16em]">
            <span className="inline-flex items-center gap-2 text-[var(--accent)]">
              <span>Forward Physics · 3D → 2D (Simulated / Known)</span>
              <ArrowRight size={12} strokeWidth={1.6} />
            </span>
            <span className="inline-flex items-center gap-2 text-[var(--signal)]">
              <ArrowLeft size={12} strokeWidth={1.6} />
              <span>Inverse Inference · 2D → 3D (Research Direction)</span>
            </span>
          </div>

          {/* 5 paired stations */}
          <div className="grid grid-cols-1 gap-3 md:grid-cols-5">
            {PIPELINE_STAGES.map((stage) => {
              const isSel = stage.id === selectedId;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => setSelectedId(stage.id)}
                  aria-pressed={isSel}
                  className="group relative flex flex-col justify-between border p-4 text-left transition-all duration-200 cursor-pointer focus-visible:outline-1 focus-visible:outline-[var(--accent)]"
                  style={{
                    borderColor: isSel ? "var(--accent)" : "var(--rule)",
                    backgroundColor: isSel
                      ? "var(--surface-elevated)"
                      : "rgba(var(--bg-rgb), 0.35)",
                  }}
                >
                  {/* Forward node (top) */}
                  <div>
                    <div className="flex items-center justify-between font-telemetry text-[9.5px] uppercase tracking-[0.14em]">
                      <span style={{ color: isSel ? "var(--accent)" : "var(--ink-muted)" }}>
                        {stage.step}
                      </span>
                      <span className="text-[var(--accent)] opacity-75">FWD →</span>
                    </div>
                    <div className="mt-2 font-mono text-[12px] text-[var(--ink)]">
                      {stage.forwardSymbol}
                    </div>
                    <div className="mt-1 text-[12.5px] leading-snug text-[var(--ink-secondary)]">
                      {stage.forwardTitle}
                    </div>
                  </div>

                  {/* Vertical coupling rule */}
                  <div className="my-4 flex items-center gap-2">
                    <span
                      className="h-px flex-1"
                      style={{
                        backgroundColor: isSel ? "var(--accent)" : "var(--rule)",
                      }}
                    />
                    <span
                      className="h-1.5 w-1.5 rotate-45 border"
                      style={{
                        borderColor: isSel ? "var(--accent)" : "var(--rule-strong)",
                        backgroundColor: isSel ? "var(--accent)" : "transparent",
                      }}
                    />
                    <span
                      className="h-px flex-1"
                      style={{
                        backgroundColor: isSel ? "var(--signal)" : "var(--rule)",
                      }}
                    />
                  </div>

                  {/* Inverse node (bottom) */}
                  <div>
                    <div className="flex items-center justify-between font-telemetry text-[9.5px] uppercase tracking-[0.14em]">
                      <span className="text-[var(--signal)] opacity-85">← INV</span>
                      <EpistemicBadge tier={stage.status} compact />
                    </div>
                    <div className="mt-2 font-mono text-[12px] text-[var(--ink)]">
                      {stage.inverseSymbol}
                    </div>
                    <div className="mt-1 text-[12.5px] leading-snug text-[var(--ink-secondary)]">
                      {stage.inverseTitle}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Selected station technical folio */}
          <div className="mt-7 grid grid-cols-1 gap-6 hairline-t pt-6 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <div className="flex items-center gap-3">
                <span className="font-telemetry text-[10px] uppercase tracking-[0.16em] text-[var(--accent)]">
                  Station {active.step}
                </span>
                <EpistemicBadge tier={active.status} />
              </div>
              <h3 className="mt-2 font-serif text-2xl text-[var(--ink)] sm:text-3xl">
                {active.forwardTitle}
              </h3>
              <div className="mt-1 font-serif text-lg italic text-[var(--signal)]">
                ↔ {active.inverseTitle}
              </div>
            </div>

            <div className="lg:col-span-5 space-y-3 text-[13.5px] leading-relaxed text-[var(--ink-secondary)]">
              <p>{active.summary}</p>
              <p className="font-telemetry text-[10px] leading-relaxed text-[var(--ink-muted)]">
                NOTE · {active.note}
              </p>
            </div>

            <div className="lg:col-span-3 hairline-t pt-4 lg:border-t-0 lg:border-l lg:border-[var(--rule)] lg:pt-0 lg:pl-5">
              <div className="font-telemetry text-[9.5px] uppercase tracking-[0.16em] text-[var(--dust)]">
                Core Scientific Tension
              </div>
              <p className="mt-2 text-[13px] leading-relaxed text-[var(--ink-secondary)]">
                {active.tension}
              </p>
            </div>
          </div>
        </div>

        {/* Data & Computational Foundations Matrix */}
        <div className="mt-20">
          <div className="flex flex-wrap items-baseline justify-between gap-3 pb-5">
            <h3 className="font-serif text-3xl text-[var(--ink)]">
              Data &amp; Computational Foundations
            </h3>
            <span className="font-telemetry text-[9.5px] uppercase tracking-[0.15em] text-[var(--ink-muted)]">
              Conceptual Scope · No Unverified Benchmarks
            </span>
          </div>

          <div className="overflow-x-auto hairline-t">
            <table className="w-full min-w-[780px] border-collapse text-left">
              <thead>
                <tr className="hairline-b font-telemetry text-[9.5px] uppercase tracking-[0.15em] text-[var(--ink-muted)]">
                  <th className="py-3.5 pr-5 font-normal">Domain</th>
                  <th className="py-3.5 pr-5 font-normal">Role in Research</th>
                  <th className="py-3.5 pr-5 font-normal">Representative Scope</th>
                  <th className="py-3.5 pr-5 font-normal">Status</th>
                  <th className="py-3.5 font-normal">Limitation / Caveat</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--rule)] text-[13px] leading-relaxed">
                {FOUNDATION_MATRIX.map((row) => (
                  <tr key={row.domain} className="align-top">
                    <td className="py-4 pr-5 font-serif text-lg text-[var(--ink)] whitespace-nowrap">
                      {row.domain}
                    </td>
                    <td className="py-4 pr-5 text-[var(--ink-secondary)] max-w-[240px]">
                      {row.role}
                    </td>
                    <td className="py-4 pr-5 text-[var(--ink-secondary)] max-w-[240px]">
                      {row.examples}
                    </td>
                    <td className="py-4 pr-5 whitespace-nowrap">
                      <EpistemicBadge tier={row.status} />
                    </td>
                    <td className="py-4 text-[12px] text-[var(--ink-muted)] max-w-[250px]">
                      {row.caveat}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
