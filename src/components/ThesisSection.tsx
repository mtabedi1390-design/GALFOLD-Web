import { EPISTEMIC_TIERS } from "../data/galfold";
import { EpistemicBadge } from "./EpistemicBadge";
import { LosSliceDiagram } from "./LosSliceDiagram";

export function ThesisSection() {
  return (
    <section
      id="thesis"
      className="relative z-10 veil-editorial py-28 sm:py-36"
      aria-labelledby="thesis-heading"
    >
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-14 xl:pl-24">
        {/* Chapter header rule */}
        <div className="flex flex-wrap items-center justify-between gap-3 hairline-t pt-5 font-telemetry text-[10px] uppercase tracking-[0.18em] text-[var(--ink-muted)]">
          <span>01 · THESIS — THE PROJECTION PROBLEM</span>
          <EpistemicBadge tier="motivation" />
        </div>

        {/* Asymmetric editorial monograph grid */}
        <div className="mt-14 grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-12">
          {/* Left sticky statement + projection equation */}
          <div className="lg:col-span-5 lg:sticky lg:top-28 lg:self-start">
            <h2
              id="thesis-heading"
              className="font-display text-[clamp(2.5rem,5.2vw,4.6rem)] leading-[0.98] text-[var(--ink)]"
            >
              A universe written in three dimensions, read on a{" "}
              <em className="italic text-[var(--accent)]">flat</em> plate.
            </h2>

            {/* Typeset projection integral */}
            <div className="mt-10 hairline-l pl-5">
              <div className="font-telemetry text-[9.5px] uppercase tracking-[0.18em] text-[var(--ink-muted)]">
                Line-of-Sight Projection Integral
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-x-2 font-serif text-2xl italic tracking-wide text-[var(--ink)] sm:text-[1.95rem]">
                <span>I(x, y) =</span>
                <span className="inline-flex items-center not-italic">
                  <span className="text-4xl leading-none text-[var(--accent)]">∫</span>
                  <span className="-ml-0.5 flex flex-col justify-between font-mono text-[9px] leading-[1.15] text-[var(--ink-muted)]">
                    <span>+∞</span>
                    <span className="mt-3">−∞</span>
                  </span>
                </span>
                <span>
                  ρ(x, y, z) · e<sup className="text-[0.62em]">−τ(x,y,z)</sup> dz
                </span>
              </div>
              <p className="mt-3 max-w-sm text-[13px] leading-relaxed text-[var(--ink-secondary)]">
                Where <span className="font-mono text-[11.5px] text-[var(--ink)]">ρ</span>{" "}
                is the intrinsic 3D luminosity density,{" "}
                <span className="font-mono text-[11.5px] text-[var(--ink)]">τ</span> the
                cumulative dust optical depth, and{" "}
                <span className="font-mono text-[11.5px] text-[var(--ink)]">z</span> the
                collapsed line-of-sight coordinate.
              </p>
            </div>
          </div>

          {/* Right narrative + interactive sightline diagram */}
          <div className="lg:col-span-7 space-y-8">
            <p className="font-serif text-2xl leading-[1.35] text-[var(--ink)] sm:text-[1.7rem]">
              Every external galaxy is observed from a single vantage point in the
              cosmos. No telescope can step sideways to inspect the far side of a spiral
              arm, measure the true depth of a tidal bridge, or separate a tilted
              circular disk from an intrinsically elongated bar by geometry alone.
            </p>

            <div className="grid grid-cols-1 gap-6 text-[15px] leading-[1.75] text-[var(--ink-secondary)] sm:grid-cols-2">
              <p>
                In classical astrophysics, inverting a 2D surface-brightness image back
                into a 3D density volume is a canonical{" "}
                <strong className="font-medium text-[var(--ink)]">
                  ill-posed inverse problem
                </strong>
                . Integration along the line of sight erases depth ordering. Dust
                extinction absorbs light unevenly. Finite resolution and sky noise blur
                the faintest outer features — precisely the warps, shells, and streams
                that record how a galaxy assembled.
              </p>
              <p>
                <strong className="font-medium text-[var(--ink)]">GALFOLD</strong>{" "}
                investigates whether combining projection geometry, physically grounded
                priors from cosmological simulations, and modern probabilistic machine
                learning can recover meaningful{" "}
                <em className="italic text-[var(--ink)]">distributions</em> over 3D
                galactic structure — not by pretending the missing dimension is uniquely
                determined, but by making both signal and uncertainty explicit.
              </p>
            </div>

            <div className="pt-2">
              <LosSliceDiagram />
            </div>

            <p className="text-[13px] leading-relaxed text-[var(--ink-muted)]">
              GALFOLD is an ongoing, exploratory research direction. Its long-term
              objective is to develop rigorously testable methods for 3D galactic
              structure inference; no completed or scientifically validated reconstruction
              system is presented here.
            </p>
          </div>
        </div>

        {/* Epistemic Status Ledger — transparent taxonomy used throughout the site */}
        <div className="mt-24 hairline-t pt-8">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h3 className="font-telemetry text-[10.5px] uppercase tracking-[0.2em] text-[var(--ink)]">
              Epistemic Ledger · How Claims Are Marked Across This Site
            </h3>
            <span className="font-telemetry text-[9.5px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
              Five-Tier Integrity Convention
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
