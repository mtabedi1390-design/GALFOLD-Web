import { EPISTEMIC_TIERS, NON_CLAIMS } from "../data/galfold";
import { EpistemicBadge } from "./EpistemicBadge";

export function IntegritySection() {
  return (
    <section
      id="integrity"
      className="relative z-10 hairline-t py-24 sm:py-32"
      aria-labelledby="integrity-heading"
    >
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-14 xl:pl-24">
        <div className="flex flex-wrap items-center justify-between gap-3 hairline-t pt-5 font-telemetry text-[10px] uppercase tracking-[0.18em] text-[var(--ink-muted)]">
          <span>05 · SCIENTIFIC INTEGRITY &amp; LIMITATIONS</span>
          <span>Epistemic Discipline</span>
        </div>

        {/* Scientific Restraint Register */}
        <div className="mt-14 reticle-frame hairline-box bg-[var(--surface)] p-6 sm:p-10">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="font-telemetry text-[10px] uppercase tracking-[0.18em] text-[var(--dust)]">
                Scientific Restraint Register
              </div>
              <h2
                id="integrity-heading"
                className="mt-2 font-display text-[clamp(2.2rem,4vw,3.5rem)] leading-[1.02] text-[var(--ink)]"
              >
                What GALFOLD does{" "}
                <em className="italic text-[var(--ink-secondary)]">not</em> yet
                claim.
              </h2>
              <p className="mt-4 text-[14px] leading-relaxed text-[var(--ink-secondary)]">
                Scientific credibility in computational astrophysics requires stating
                boundaries with the same precision as ambitions. Every figure and
                statement across this website obeys these explicit constraints.
              </p>
            </div>

            <ul className="lg:col-span-7 divide-y divide-[var(--rule)]">
              {NON_CLAIMS.map((claim, idx) => (
                <li
                  key={claim}
                  className="flex items-start gap-4 py-3.5 first:pt-0 last:pb-0 text-[14px] leading-relaxed text-[var(--ink-secondary)]"
                >
                  <span className="font-telemetry text-[10.5px] text-[var(--accent)] pt-1">
                    0{idx + 1}
                  </span>
                  <span>{claim}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Five-Tier Epistemic Convention */}
        <div className="mt-16 hairline-t pt-8">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h3 className="font-telemetry text-[10.5px] uppercase tracking-[0.2em] text-[var(--ink)]">
              Five-Tier Epistemic Convention · How Claims Are Marked Across This Site
            </h3>
            <span className="font-telemetry text-[9.5px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
              Transparency Standard
            </span>
          </div>

          <div className="mt-6 grid grid-cols-1 divide-y divide-[var(--rule)] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-5 lg:divide-x">
            {EPISTEMIC_TIERS.map((tier) => (
              <div
                key={tier.id}
                className="py-4 sm:pr-5 lg:px-5 lg:first:pl-0 lg:last:pr-0"
              >
                <EpistemicBadge tier={tier.id} />
                <p className="mt-2.5 text-[12.5px] leading-relaxed text-[var(--ink-secondary)]">
                  {tier.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
