import { EpistemicBadge } from "./EpistemicBadge";
import { LosSliceDiagram } from "./LosSliceDiagram";
import { ProjectionDegeneracyFigure } from "./ProjectionFigures";

export function ProjectionSection() {
  return (
    <section
      id="projection"
      className="relative z-10 py-24 sm:py-32"
      aria-labelledby="projection-heading"
    >
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-14 xl:pl-24">
        {/* Chapter header rule */}
        <div className="flex flex-wrap items-center justify-between gap-3 hairline-t pt-5 font-telemetry text-[10px] uppercase tracking-[0.18em] text-[var(--ink-muted)]">
          <span>01 · THE 2D-TO-3D PROJECTION PROBLEM</span>
          <EpistemicBadge tier="motivation" />
        </div>

        {/* Asymmetric editorial monograph grid */}
        <div className="mt-14 grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Left sticky statement + projection integral */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 lg:self-start">
            <h2
              id="projection-heading"
              className="font-display text-[clamp(2.4rem,4.6vw,4.2rem)] leading-[0.98] text-[var(--ink)]"
            >
              A universe written in three dimensions, read on a{" "}
              <em className="italic text-[var(--accent)]">flat</em> plate.
            </h2>

            {/* Typeset projection integral */}
            <div className="mt-10 hairline-box bg-[var(--surface)] p-5">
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
              <p className="mt-3 text-[13px] leading-relaxed text-[var(--ink-secondary)]">
                Where <span className="font-mono text-[11.5px] text-[var(--ink)]">ρ</span>{" "}
                denotes intrinsic 3D luminosity density,{" "}
                <span className="font-mono text-[11.5px] text-[var(--ink)]">τ</span> the
                cumulative dust optical depth along the sightline, and{" "}
                <span className="font-mono text-[11.5px] text-[var(--ink)]">z</span> the
                collapsed line-of-sight coordinate.
              </p>
            </div>
          </div>

          {/* Right narrative + interactive sightline figure */}
          <div className="lg:col-span-7 space-y-8">
            <p className="font-serif text-2xl leading-[1.35] text-[var(--ink)] sm:text-[1.75rem]">
              Every external galaxy is observed from a single vantage point in the
              cosmos. No telescope can step sideways to inspect the far side of a
              spiral arm, resolve the depth of a collisional ring, or separate a tilted
              disk from an elongated triaxial bar by projection alone.
            </p>

            <div className="grid grid-cols-1 gap-6 text-[15px] leading-[1.75] text-[var(--ink-secondary)] sm:grid-cols-2">
              <p>
                In classical astrophysics, inverting a 2D surface-brightness image back
                into a 3D density field is an{" "}
                <strong className="font-medium text-[var(--ink)]">
                  ill-posed inverse problem
                </strong>
                . Integration along the line of sight erases depth ordering. Dust
                extinction absorbs starlight unevenly. Finite resolution and sky noise
                obscure the faint outer warps, spokes, and tidal streams that preserve
                how a galaxy assembled.
              </p>
              <p>
                <strong className="font-medium text-[var(--ink)]">GALFOLD</strong>{" "}
                investigates whether uniting explicit projection geometry, priors from
                cosmological simulations, and probabilistic machine learning can recover
                physically plausible{" "}
                <em className="italic text-[var(--ink)]">distributions</em> over 3D
                galactic structure—making both structural signal and depth uncertainty
                explicit.
              </p>
            </div>

            <LosSliceDiagram />
          </div>
        </div>

        {/* Full-width Explanatory Triptych Figure */}
        <div className="mt-16">
          <ProjectionDegeneracyFigure />
        </div>
      </div>
    </section>
  );
}
