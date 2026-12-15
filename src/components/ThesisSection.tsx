import { EPISTEMIC_TIERS } from "../data/galfold";
import { EpistemicBadge } from "./EpistemicBadge";

const QUESTIONS = [
  {
    number: "01",
    title: "Identifiability",
    description:
      "Which properties of a galaxy's intrinsic three-dimensional structure are actually constrained by one projected view, and which remain degenerate?",
  },
  {
    number: "02",
    title: "Physical priors",
    description:
      "How can simulation-derived structures and physical regularities narrow the possibilities without forcing every galaxy into the same template?",
  },
  {
    number: "03",
    title: "Uncertainty",
    description:
      "Can an inference method preserve multiple plausible explanations and produce uncertainty estimates that are calibrated against held-out 3D truth?",
  },
  {
    number: "04",
    title: "Validation",
    description:
      "Do inferred structures reproduce the observed images when projected forward, and do they recover properties of the hidden reference volume?",
  },
];

export function ThesisSection() {
  return (
    <section
      id="thesis"
      className="relative z-10 veil-editorial py-28 sm:py-36"
      aria-labelledby="thesis-heading"
    >
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-14 xl:pl-24">
        <div className="flex flex-wrap items-center justify-between gap-3 hairline-t pt-5 font-telemetry text-[10px] uppercase tracking-[0.18em] text-[var(--ink-muted)]">
          <span>01 · THESIS — THE PROJECTION PROBLEM</span>
          <EpistemicBadge tier="motivation" />
        </div>

        <div className="mt-14 grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5 lg:sticky lg:top-28 lg:self-start">
            <h2
              id="thesis-heading"
              className="font-display text-[clamp(2.5rem,5.2vw,4.6rem)] leading-[0.98] text-[var(--ink)]"
            >
              A universe written in three dimensions, read on a{" "}
              <em className="italic text-[var(--accent)]">flat</em> plate.
            </h2>

            <div className="mt-10 hairline-l pl-5">
              <div className="font-telemetry text-[9.5px] uppercase tracking-[0.18em] text-[var(--ink-muted)]">
                Simplified line-of-sight projection
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-x-2 font-serif text-2xl italic tracking-wide text-[var(--ink)] sm:text-[1.85rem]">
                <span>I<sub>b</sub>(x, y) =</span>
                <span className="inline-flex items-center not-italic">
                  <span className="text-4xl leading-none text-[var(--accent)]">∫</span>
                  <span className="-ml-0.5 flex flex-col justify-between font-mono text-[9px] leading-[1.15] text-[var(--ink-muted)]">
                    <span>+∞</span>
                    <span className="mt-3">−∞</span>
                  </span>
                </span>
                <span>
                  j<sub>b</sub>(x, y, z) · e<sup className="text-[0.62em]">−τ<sub>b</sub></sup> dz
                </span>
              </div>
              <p className="mt-3 max-w-sm text-[13px] leading-relaxed text-[var(--ink-secondary)]">
                j<sub>b</sub> is intrinsic luminosity density in wavelength
                band b; τ<sub>b</sub> is cumulative dust optical depth along
                the ray; z is distance along the line of sight. This
                absorption-only expression is simplified: scattering and
                detailed radiative transfer require a richer model.
              </p>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-8">
            <p className="font-serif text-2xl leading-[1.35] text-[var(--ink)] sm:text-[1.7rem]">
              A telescope sees a projected field of light, not a galaxy sliced
              open in depth. Each image pixel combines emission from material
              at different distances along approximately the same direction.
            </p>

            <div className="grid grid-cols-1 gap-6 text-[15px] leading-[1.75] text-[var(--ink-secondary)] sm:grid-cols-2">
              <p>
                Projection is a many-to-one operation: it compresses a
                three-dimensional distribution into two angular coordinates.
                The resulting image does not retain the original ordering of
                stars along the line of sight. A compact component, a thicker
                distribution, or separated structures may therefore produce
                similar surface-brightness patterns. Inclination, intrinsic
                flattening, triaxiality, bars, dust, and unresolved features
                can become entangled.
              </p>
              <p>
                The difficulty does not end at geometry. Wavelength-dependent
                extinction, the telescope's point-spread function, pixel
                sampling, foreground contamination, masks, sky background,
                and photon noise all alter the measured image. Multiple bands
                add colour information and can help constrain dust and stellar
                populations, but they do not directly measure depth or
                guarantee a unique 3D solution.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 border-t border-[var(--rule)] pt-6 sm:grid-cols-2">
              <article>
                <div className="font-telemetry text-[9.5px] uppercase tracking-[0.15em] text-[var(--accent)]">
                  The observed data
                </div>
                <h3 className="mt-2 font-serif text-2xl text-[var(--ink)]">
                  What the telescope records
                </h3>
                <p className="mt-2 text-[13px] leading-relaxed text-[var(--ink-secondary)]">
                  Multi-band pixel intensities, uncertainty maps, masks,
                  sampling, calibration, and instrument metadata such as the
                  point-spread function. These are measurements, with finite
                  resolution and known limitations.
                </p>
              </article>
              <article>
                <div className="font-telemetry text-[9.5px] uppercase tracking-[0.15em] text-[var(--signal)]">
                  The hidden variables
                </div>
                <h3 className="mt-2 font-serif text-2xl text-[var(--ink)]">
                  What must be inferred
                </h3>
                <p className="mt-2 text-[13px] leading-relaxed text-[var(--ink-secondary)]">
                  Plausible 3D stellar structure, intrinsic shape, orientation,
                  thickness, and spatially varying features — quantities that
                  cannot simply be read off the image.
                </p>
              </article>
            </div>

            <div className="reticle-frame hairline-box bg-[var(--surface)] p-5 sm:p-6">
              <div className="font-telemetry text-[9.5px] uppercase tracking-[0.15em] text-[var(--accent)]">
                A compact observation chain
              </div>
              <div className="mt-3 font-serif text-xl leading-relaxed text-[var(--ink)]">
                D<sub>b</sub> = M<sub>b</sub>[K<sub>b</sub> * I<sub>b</sub>] + ε<sub>b</sub>
              </div>
              <p className="mt-2 text-[12.5px] leading-relaxed text-[var(--ink-secondary)]">
                K<sub>b</sub> denotes the band-specific point-spread function,
                M<sub>b</sub> represents pixel sampling and masks, and ε<sub>b</sub>
                collects measurement noise and background residuals. It is a
                schematic forward model, not a claim that a complete
                instrument simulator is already implemented.
              </p>
            </div>

            <div className="mt-10 border-t border-[var(--rule)] pt-6">
              <div className="font-telemetry text-[9.5px] uppercase tracking-[0.16em] text-[var(--accent)]">
                Research-level formulation
              </div>
              <h3 className="mt-2 font-serif text-2xl text-[var(--ink)]">
                The inverse problem is a question of identifiability.
              </h3>
              <p className="mt-2 text-[13px] leading-relaxed text-[var(--ink-secondary)]">
                This layer separates the latent galaxy, line-of-sight physics,
                and measurement process. It defines the mathematical target
                for GALFOLD, not a claim that a complete radiative-transfer
                or inference engine is already implemented.
              </p>

              <div className="mt-5 space-y-3">
                <details open className="group border border-[var(--rule)] bg-[var(--surface)]">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-4 py-3.5 focus-visible:outline-1 focus-visible:outline-[var(--accent)]">
                    <span className="font-serif text-lg text-[var(--ink)]">
                      1 · Latent state and the forward operator
                    </span>
                    <span className="font-telemetry text-[9px] uppercase tracking-[0.14em] text-[var(--accent)] group-open:hidden">Expand</span>
                    <span className="hidden font-telemetry text-[9px] uppercase tracking-[0.14em] text-[var(--ink-muted)] group-open:inline">Collapse</span>
                  </summary>
                  <div className="space-y-3 border-t border-[var(--rule)] px-4 py-4">
                    <p className="text-[12.5px] leading-relaxed text-[var(--ink-secondary)]">
                      Let Θ contain the intrinsic stellar distribution,
                      stellar-population fields, dust geometry, and structural
                      components; let Ω denote viewing orientation. A
                      wavelength-dependent, absorption-only starting point is:
                    </p>
                    <div className="overflow-x-auto border-l-2 border-[var(--accent)] bg-[var(--surface-elevated)] px-3 py-3 font-mono text-[11px] leading-[1.8] text-[var(--ink)]">
                      <div>j_b(r) = ρ_⋆(r) · ℓ_b(r | age, Z, IMF, SFH)</div>
                      <div>τ_b(s) = ∫_s^observer α_b(r(s′)) ds′</div>
                      <div>I_b(x,y) = ∫ j_b(r(s)) exp[−τ_b(s)] ds</div>
                      <div className="mt-1 border-t border-[var(--rule)] pt-2">
                        D_b = M_b (K_b * I_b(Θ, Ω)) + ε_b
                      </div>
                    </div>
                    <p className="text-[12px] leading-relaxed text-[var(--ink-muted)]">
                      ρ_⋆ is stellar-mass density, ℓ_b is luminosity per unit
                      stellar mass in band b, α_b is the extinction coefficient,
                      K_b is the band-dependent point-spread function, and M_b
                      represents pixel response, sampling, and masking. This
                      expression omits scattering and dust emission.
                    </p>
                  </div>
                </details>

                <details className="group border border-[var(--rule)] bg-[var(--surface)]">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-4 py-3.5 focus-visible:outline-1 focus-visible:outline-[var(--accent)]">
                    <span className="font-serif text-lg text-[var(--ink)]">
                      2 · Identifiability and ill-conditioned directions
                    </span>
                    <span className="font-telemetry text-[9px] uppercase tracking-[0.14em] text-[var(--accent)] group-open:hidden">Expand</span>
                    <span className="hidden font-telemetry text-[9px] uppercase tracking-[0.14em] text-[var(--ink-muted)] group-open:inline">Collapse</span>
                  </summary>
                  <div className="space-y-3 border-t border-[var(--rule)] px-4 py-4">
                    <p className="text-[12.5px] leading-relaxed text-[var(--ink-secondary)]">
                      Write the complete forward map as F(Θ, Ω, η), where η
                      collects instrumental and background nuisance parameters.
                      Distinct admissible states that produce indistinguishable
                      images form an observational equivalence class:
                    </p>
                    <div className="border-l-2 border-[var(--signal)] bg-[var(--surface-elevated)] px-3 py-3 font-mono text-[11px] leading-relaxed text-[var(--ink)]">
                      F(Θ₁, Ω₁, η₁) ≈ F(Θ₂, Ω₂, η₂)
                      <br />
                      within the noise and model tolerance
                    </div>
                    <p className="text-[12.5px] leading-relaxed text-[var(--ink-secondary)]">
                      Locally, δD ≈ J_F δq. Small singular values of the
                      forward-map Jacobian J_F identify combinations of shape,
                      orientation, dust, and population parameters that barely
                      change the predicted image. These weakly constrained
                      directions depend on morphology, inclination, PSF,
                      wavelength coverage, and signal-to-noise.
                    </p>
                    <p className="text-[12px] leading-relaxed text-[var(--ink-muted)]">
                      Priors can regularize these directions, but a narrow
                      posterior is not proof that the image identified the
                      solution. Prior sensitivity and posterior multi-modality
                      must remain visible.
                    </p>
                  </div>
                </details>

                <details className="group border border-[var(--rule)] bg-[var(--surface)]">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-4 py-3.5 focus-visible:outline-1 focus-visible:outline-[var(--accent)]">
                    <span className="font-serif text-lg text-[var(--ink)]">
                      3 · Why multi-band light is not a depth measurement
                    </span>
                    <span className="font-telemetry text-[9px] uppercase tracking-[0.14em] text-[var(--accent)] group-open:hidden">Expand</span>
                    <span className="hidden font-telemetry text-[9px] uppercase tracking-[0.14em] text-[var(--ink-muted)] group-open:inline">Collapse</span>
                  </summary>
                  <div className="space-y-3 border-t border-[var(--rule)] px-4 py-4">
                    <p className="text-[12.5px] leading-relaxed text-[var(--ink-secondary)]">
                      Different filters sample different parts of the stellar
                      spectral energy distribution and respond differently to
                      extinction. They are additional measurements of the same
                      projected sightlines, not independent viewpoints.
                    </p>
                    <p className="text-[12.5px] leading-relaxed text-[var(--ink-secondary)]">
                      Age, metallicity, star-formation history, the assumed
                      initial mass function, and dust all affect ℓ_b and the
                      mapping between stellar mass and observed light. A
                      three-dimensional luminosity estimate is therefore not
                      automatically a three-dimensional stellar-mass estimate.
                    </p>
                    <p className="text-[12px] leading-relaxed text-[var(--ink-muted)]">
                      Kinematics, where available, add complementary
                      constraints on gravitational potential and orbital
                      structure; they do not guarantee uniqueness.
                    </p>
                  </div>
                </details>
              </div>
            </div>

            <p className="text-[13px] leading-relaxed text-[var(--ink-muted)]">
              GALFOLD investigates whether physical geometry, simulation
              reference structures, multi-band information, and probabilistic
              inference can narrow the set of plausible 3D explanations. The
              goal is not to manufacture missing depth, but to distinguish
              what the data support, what assumptions contribute, and where
              uncertainty remains.
            </p>
          </div>
        </div>

        <div className="mt-20 border-t border-[var(--rule)] pt-8">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h3 className="font-telemetry text-[10.5px] uppercase tracking-[0.2em] text-[var(--ink)]">
              Four questions that define the research
            </h3>
            <span className="font-telemetry text-[9.5px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
              Scientific objectives
            </span>
          </div>
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {QUESTIONS.map((question) => (
              <article key={question.number} className="border-t border-[var(--rule)] pt-4">
                <div className="font-telemetry text-[10px] text-[var(--accent)]">
                  {question.number}
                </div>
                <h4 className="mt-2 font-serif text-xl text-[var(--ink)]">
                  {question.title}
                </h4>
                <p className="mt-2 text-[12.5px] leading-relaxed text-[var(--ink-secondary)]">
                  {question.description}
                </p>
              </article>
            ))}
          </div>
        </div>

        <div className="mt-20 hairline-t pt-8">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h3 className="font-telemetry text-[10.5px] uppercase tracking-[0.2em] text-[var(--ink)]">
              Epistemic ledger · How claims are marked
            </h3>
            <span className="font-telemetry text-[9.5px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
              Five-tier integrity convention
            </span>
          </div>
          <div className="mt-6 grid grid-cols-1 divide-y divide-[var(--rule)] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-5 lg:divide-x">
            {EPISTEMIC_TIERS.map((tier) => (
              <div key={tier.id} className="py-4 sm:pr-5 lg:px-5 lg:first:pl-0 lg:last:pr-0">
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
