import { useState } from "react";
import {
  EPISTEMIC_TIERS,
  HORIZON_ENTRIES,
  NON_CLAIMS,
  type EpistemicTierId,
} from "../data/galfold";
import { EpistemicBadge } from "./EpistemicBadge";

export function ProgramSection() {
  const [filter, setFilter] = useState<EpistemicTierId | "all">("all");

  const visible =
    filter === "all"
      ? HORIZON_ENTRIES
      : HORIZON_ENTRIES.filter((e) => e.tier === filter);

  return (
    <section
      id="program"
      className="relative z-10 veil-editorial py-28 sm:py-36"
      aria-labelledby="program-heading"
    >
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-14 xl:pl-24">
        <div className="flex flex-wrap items-center justify-between gap-3 hairline-t pt-5 font-telemetry text-[10px] uppercase tracking-[0.18em] text-[var(--ink-muted)]">
          <span>05 · PROGRAM — HORIZON &amp; EPISTEMIC LEDGER</span>
          <span>Qualitative Research Progression</span>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <h2
              id="program-heading"
              className="font-display text-[clamp(2.3rem,4.6vw,4rem)] leading-[1.0] text-[var(--ink)]"
            >
              Progress measured by{" "}
              <em className="italic text-[var(--accent)]">clarity</em>, not premature
              certainty.
            </h2>
          </div>
          <p className="lg:col-span-5 text-[14.5px] leading-relaxed text-[var(--ink-secondary)]">
            Rather than promising fixed release dates or speculative performance
            targets, GALFOLD tracks its trajectory across five explicit epistemic
            stages — separating established astrophysics from open objectives.
          </p>
        </div>

        {/* Tier filter rail */}
        <div
          className="mt-10 flex flex-wrap items-center gap-2 hairline-b pb-4"
          role="tablist"
          aria-label="Filter research horizon by epistemic tier"
        >
          <button
            type="button"
            role="tab"
            aria-selected={filter === "all"}
            onClick={() => setFilter("all")}
            className="px-3 py-1.5 font-telemetry text-[10px] uppercase tracking-[0.15em] transition-colors cursor-pointer"
            style={{
              border: filter === "all" ? "1px solid var(--accent)" : "1px solid var(--rule)",
              color: filter === "all" ? "var(--bg)" : "var(--ink-secondary)",
              backgroundColor: filter === "all" ? "var(--accent)" : "transparent",
            }}
          >
            All Stages ({HORIZON_ENTRIES.length})
          </button>
          {EPISTEMIC_TIERS.map((tier) => {
            const active = filter === tier.id;
            return (
              <button
                key={tier.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(tier.id)}
                className="px-3 py-1.5 font-telemetry text-[10px] uppercase tracking-[0.15em] transition-colors cursor-pointer"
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

        {/* Horizon ledger rows */}
        <div className="divide-y divide-[var(--rule)]">
          {visible.map((entry) => (
            <article
              key={entry.id}
              className="grid grid-cols-1 gap-6 py-9 lg:grid-cols-12 lg:gap-8"
            >
              <div className="lg:col-span-3 flex flex-col gap-2">
                <span className="font-display text-4xl leading-none text-[var(--ink-muted)]">
                  {entry.code}
                </span>
                <EpistemicBadge tier={entry.tier} />
              </div>

              <div className="lg:col-span-5">
                <h3 className="font-serif text-2xl leading-snug text-[var(--ink)] sm:text-[1.75rem]">
                  {entry.title}
                </h3>
                <p className="mt-3 text-[14px] leading-relaxed text-[var(--ink-secondary)]">
                  {entry.summary}
                </p>
              </div>

              <div className="lg:col-span-4">
                <div className="font-telemetry text-[9.5px] uppercase tracking-[0.15em] text-[var(--ink-muted)]">
                  Focus Areas
                </div>
                <ul className="mt-2.5 space-y-2 text-[13px] leading-relaxed text-[var(--ink-secondary)]">
                  {entry.deliverables.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <span
                        className="mt-2 inline-block h-1 w-1 shrink-0 rotate-45 bg-[var(--accent)]"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>

        {/* Scientific Restraint Register — "What GALFOLD Does Not Yet Claim" */}
        <div className="mt-16 reticle-frame hairline-box bg-[var(--surface)] p-6 sm:p-9">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <div className="font-telemetry text-[10px] uppercase tracking-[0.18em] text-[var(--dust)]">
                Scientific Restraint Register
              </div>
              <h3 className="mt-2 font-serif text-3xl leading-tight text-[var(--ink)]">
                What GALFOLD does{" "}
                <em className="italic text-[var(--ink-secondary)]">not</em> yet claim.
              </h3>
              <p className="mt-3 text-[13px] leading-relaxed text-[var(--ink-muted)]">
                Credibility in computational astrophysics requires stating boundaries
                with the same precision as ambitions.
              </p>
            </div>

            <ul className="lg:col-span-8 divide-y divide-[var(--rule)]">
              {NON_CLAIMS.map((claim, idx) => (
                <li
                  key={claim}
                  className="flex items-start gap-4 py-3 first:pt-0 last:pb-0 text-[13.5px] leading-relaxed text-[var(--ink-secondary)]"
                >
                  <span className="font-telemetry text-[10px] text-[var(--ink-muted)] pt-1">
                    0{idx + 1}
                  </span>
                  <span>{claim}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
