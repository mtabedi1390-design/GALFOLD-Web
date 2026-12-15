import { HORIZON_ENTRIES, NON_CLAIMS } from "../data/galfold";
import { EpistemicBadge } from "./EpistemicBadge";

export function ProgramSection() {
  return (
    <section
      id="program"
      className="relative z-10 veil-editorial py-28 sm:py-36"
      aria-labelledby="program-heading"
    >
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-14 xl:pl-24">
        <div className="flex flex-wrap items-center justify-between gap-3 hairline-t pt-5 font-telemetry text-[10px] uppercase tracking-[0.18em] text-[var(--ink-muted)]">
          <span>05 · PROGRAM — RESEARCH STATUS &amp; OPEN OBJECTIVES</span>
          <span>Qualitative status, not performance claims</span>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <h2
              id="program-heading"
              className="font-display text-[clamp(2.3rem,4.6vw,4rem)] leading-[1.0] text-[var(--ink)]"
            >
              A research program,
              <br />
              <em className="italic text-[var(--accent)]">not a finished instrument.</em>
            </h2>
          </div>
          <p className="lg:col-span-5 text-[14.5px] leading-relaxed text-[var(--ink-secondary)]">
            GALFOLD distinguishes established projection geometry from data
            foundations, exploratory implementation, and longer-term inference
            objectives. The stages below are qualitative: scientific validation
            must precede accuracy or performance claims.
          </p>
        </div>

        <div className="mt-12 divide-y divide-[var(--rule)]">
          {HORIZON_ENTRIES.map((entry) => (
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
                  Focus areas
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

        <div className="mt-16 reticle-frame hairline-box bg-[var(--surface)] p-6 sm:p-9">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <div className="font-telemetry text-[10px] uppercase tracking-[0.18em] text-[var(--signal)]">
                Simulation data foundation
              </div>
              <h3 className="mt-2 font-serif text-3xl leading-tight text-[var(--ink)]">
                From a reference galaxy to a research dataset.
              </h3>
              <p className="mt-3 text-[13px] leading-relaxed text-[var(--ink-muted)]">
                Simulation data expose intrinsic three-dimensional structures
                that cannot be measured directly from a single projected image.
              </p>
            </div>
            <div className="lg:col-span-8 space-y-4 text-[13.5px] leading-relaxed text-[var(--ink-secondary)]">
              <p>
                An initial canonical reference extraction has been prepared
                from IllustrisTNG TNG50-1 at snapshot 99, with associated
                volumetric fields for controlled projection work. This is a
                concrete data foundation for developing and testing the
                forward pipeline.
              </p>
              <p>
                It is one reference target, not a representative galaxy
                population, trained inference model, benchmark result, or
                observational validation. Broader galaxy coverage, projection
                diversity, held-out evaluation, and uncertainty calibration
                remain open work.
              </p>
              <a
                href="https://www.tng-project.org/data/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 font-telemetry text-[10px] uppercase tracking-[0.14em] text-[var(--accent)] hover:text-[var(--ink)]"
              >
                IllustrisTNG public data documentation ↗
              </a>
            </div>
          </div>
        </div>

        <div className="mt-16 reticle-frame hairline-box bg-[var(--surface)] p-6 sm:p-9">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <div className="font-telemetry text-[10px] uppercase tracking-[0.18em] text-[var(--dust)]">
                Scientific restraint register
              </div>
              <h3 className="mt-2 font-serif text-3xl leading-tight text-[var(--ink)]">
                What GALFOLD does{" "}
                <em className="italic text-[var(--ink-secondary)]">not</em> yet claim.
              </h3>
              <p className="mt-3 text-[13px] leading-relaxed text-[var(--ink-muted)]">
                Credibility requires stating the limits of current work with
                the same precision as the long-term ambition.
              </p>
            </div>
            <ul className="lg:col-span-8 divide-y divide-[var(--rule)]">
              {NON_CLAIMS.map((claim, index) => (
                <li
                  key={claim}
                  className="flex items-start gap-4 py-3 first:pt-0 last:pb-0 text-[13.5px] leading-relaxed text-[var(--ink-secondary)]"
                >
                  <span className="font-telemetry text-[10px] text-[var(--ink-muted)] pt-1">
                    {String(index + 1).padStart(2, "0")}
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
