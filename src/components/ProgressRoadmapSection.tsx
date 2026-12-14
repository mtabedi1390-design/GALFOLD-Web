import { useState } from "react";
import {
  ACTUAL_PROGRESS,
  EPISTEMIC_TIERS,
  ROADMAP_PHASES,
  type EpistemicTierId,
} from "../data/galfold";
import { EpistemicBadge } from "./EpistemicBadge";

export function ProgressRoadmapSection() {
  const [filter, setFilter] = useState<EpistemicTierId | "all">("all");

  const visiblePhases =
    filter === "all"
      ? ROADMAP_PHASES
      : ROADMAP_PHASES.filter((p) => p.tier === filter);

  return (
    <section
      id="trajectory"
      className="relative z-10 hairline-t bg-[var(--surface)]/45 py-24 sm:py-32"
      aria-labelledby="trajectory-heading"
    >
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-14 xl:pl-24">
        <div className="flex flex-wrap items-center justify-between gap-3 hairline-t pt-5 font-telemetry text-[10px] uppercase tracking-[0.18em] text-[var(--ink-muted)]">
          <span>04 · IMPLEMENTATION PROGRESS &amp; RESEARCH ROADMAP</span>
          <span>Qualitative Progression · No Speculative Dates</span>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <h2
              id="trajectory-heading"
              className="font-display text-[clamp(2.3rem,4.4vw,3.9rem)] leading-[1.0] text-[var(--ink)]"
            >
              A direction measured by{" "}
              <em className="italic text-[var(--accent)]">clarity</em>, not
              premature certainty.
            </h2>
          </div>
          <p className="lg:col-span-5 text-[14.5px] leading-relaxed text-[var(--ink-secondary)]">
            GALFOLD is in an early, foundational stage. Below, current implemented
            work is separated explicitly from future phases—treating a roadmap as a
            disciplined plan of inquiry rather than a promise of finished results.
          </p>
        </div>

        {/* Part A: Actual Current Progress */}
        <div className="mt-14">
          <div className="flex flex-wrap items-baseline justify-between gap-3 pb-5">
            <h3 className="font-serif text-3xl text-[var(--ink)]">
              Actual Implementation Progress
            </h3>
            <span className="font-telemetry text-[9.5px] uppercase tracking-[0.15em] text-[var(--ink-muted)]">
              Completed &amp; Active Groundwork
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {ACTUAL_PROGRESS.map((item) => (
              <article
                key={item.code}
                className="hairline-box bg-[var(--surface)] p-6 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-telemetry text-[10px] uppercase tracking-[0.16em] text-[var(--accent)]">
                    {item.code}
                  </span>
                  <EpistemicBadge tier={item.status} />
                </div>
                <h4 className="font-serif text-2xl text-[var(--ink)]">
                  {item.title}
                </h4>
                <p className="text-[13.5px] leading-relaxed text-[var(--ink-secondary)]">
                  {item.detail}
                </p>
              </article>
            ))}
          </div>
        </div>

        {/* Part B: Qualitative Research Roadmap */}
        <div className="mt-20">
          <div className="flex flex-wrap items-baseline justify-between gap-3 pb-4">
            <h3 className="font-serif text-3xl text-[var(--ink)]">
              Research Roadmap
            </h3>
            <span className="font-telemetry text-[9.5px] uppercase tracking-[0.15em] text-[var(--ink-muted)]">
              Sequential Scientific Phases
            </span>
          </div>

          {/* Epistemic Tier Filter Tabs */}
          <div
            className="flex flex-wrap items-center gap-2 hairline-b pb-4"
            role="tablist"
            aria-label="Filter roadmap phases by epistemic tier"
          >
            <button
              type="button"
              role="tab"
              aria-selected={filter === "all"}
              onClick={() => setFilter("all")}
              className="whitespace-nowrap shrink-0 px-3 py-1.5 font-telemetry text-[10px] uppercase tracking-[0.14em] transition-colors cursor-pointer"
              style={{
                border: filter === "all" ? "1px solid var(--accent)" : "1px solid var(--rule)",
                color: filter === "all" ? "var(--bg)" : "var(--ink-secondary)",
                backgroundColor: filter === "all" ? "var(--accent)" : "transparent",
              }}
            >
              All Phases ({ROADMAP_PHASES.length})
            </button>
            {EPISTEMIC_TIERS.filter((t) =>
              ROADMAP_PHASES.some((p) => p.tier === t.id)
            ).map((tier) => {
              const active = filter === tier.id;
              return (
                <button
                  key={tier.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(tier.id)}
                  className="whitespace-nowrap shrink-0 px-3 py-1.5 font-telemetry text-[10px] uppercase tracking-[0.14em] transition-colors cursor-pointer"
                  style={{
                    border: active ? "1px solid var(--accent)" : "1px solid var(--rule)",
                    color: active ? "var(--bg)" : "var(--ink-secondary)",
                    backgroundColor: active ? "var(--accent)" : "transparent",
                  }}
                >
                  {tier.code} · {tier.shortLabel}
                </button>
              );
            })}
          </div>

          <div className="divide-y divide-[var(--rule)]">
            {visiblePhases.map((phase) => (
              <article
                key={phase.phase}
                className="grid grid-cols-1 gap-6 py-8 lg:grid-cols-12 lg:gap-8"
              >
                <div className="lg:col-span-3 flex flex-col gap-2">
                  <span className="font-display text-3xl leading-none text-[var(--ink-muted)]">
                    {phase.phase}
                  </span>
                  <EpistemicBadge tier={phase.tier} />
                </div>

                <div className="lg:col-span-5">
                  <h4 className="font-serif text-2xl leading-snug text-[var(--ink)]">
                    {phase.title}
                  </h4>
                  <p className="mt-2.5 text-[14px] leading-relaxed text-[var(--ink-secondary)]">
                    {phase.summary}
                  </p>
                </div>

                <div className="lg:col-span-4">
                  <div className="font-telemetry text-[9.5px] uppercase tracking-[0.15em] text-[var(--ink-muted)]">
                    Key Milestones
                  </div>
                  <ul className="mt-2.5 space-y-2 text-[13px] leading-relaxed text-[var(--ink-secondary)]">
                    {phase.milestones.map((m) => (
                      <li key={m} className="flex items-start gap-2.5">
                        <span
                          className="mt-2 inline-block h-1 w-1 shrink-0 rotate-45 bg-[var(--accent)]"
                          aria-hidden="true"
                        />
                        <span>{m}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
