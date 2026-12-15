import { FOUNDATION_MATRIX, PIPELINE_STAGES } from "../data/galfold";
import { EpistemicBadge } from "./EpistemicBadge";

export function MethodSection() {
  return (
    <section
      id="method"
      className="relative z-10 veil-dense py-28 sm:py-36"
      aria-labelledby="method-heading"
    >
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-14 xl:pl-24">
        <div className="flex flex-wrap items-center justify-between gap-3 hairline-t pt-5 font-telemetry text-[10px] uppercase tracking-[0.18em] text-[var(--ink-muted)]">
          <span>04 · METHOD — FROM OBSERVATION TO INFERENCE</span>
          <EpistemicBadge tier="ongoing" />
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <h2
              id="method-heading"
              className="font-display text-[clamp(2.3rem,4.6vw,4rem)] leading-[1.0] text-[var(--ink)]"
            >
              Model the image forward.
              <br />
              <em className="italic text-[var(--accent)]">Infer the volume with uncertainty.</em>
            </h2>
          </div>
          <p className="lg:col-span-5 text-[14.5px] leading-relaxed text-[var(--ink-secondary)]">
            The forward problem asks what an instrument would record if the
            intrinsic three-dimensional source were known. The inverse problem
            starts from the recorded images and asks which three-dimensional
            sources remain plausible. The two directions must be designed and
            evaluated together.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2">
          <article className="reticle-frame hairline-box bg-[var(--surface)] p-6 sm:p-8">
            <div className="font-telemetry text-[9.5px] uppercase tracking-[0.16em] text-[var(--accent)]">
              Forward process · 3D → 2D
            </div>
            <h3 className="mt-3 font-serif text-3xl text-[var(--ink)]">
              Known structure, predicted observation
            </h3>
            <p className="mt-3 text-[14px] leading-relaxed text-[var(--ink-secondary)]">
              Begin with a stellar emissivity distribution, viewing orientation,
              and wavelength band. Light accumulates along each line of sight;
              dust changes the signal; a telescope blurs and samples it; detector
              noise, masks, and background affect the final image. This is the
              route from a 3D source to a synthetic observation.
            </p>
            <div className="mt-6 border-l-2 border-[var(--accent)] bg-[var(--surface-elevated)] px-4 py-4">
              <div className="font-telemetry text-[9px] uppercase tracking-[0.12em] text-[var(--ink-muted)]">
                Schematic observation operator
              </div>
              <div className="mt-2 font-serif text-xl leading-relaxed text-[var(--ink)]">
                D<sub>b</sub> = M<sub>b</sub>[K<sub>b</sub> * I<sub>b</sub>] + ε<sub>b</sub>
              </div>
              <p className="mt-2 text-[12px] leading-relaxed text-[var(--ink-secondary)]">
                K is the band-dependent point-spread function, M represents
                pixel sampling and masks, and ε collects measurement noise and
                residual background. This expression defines a modeling
                framework; it does not claim that every instrument effect is
                already implemented in GALFOLD.
              </p>
            </div>
          </article>

          <article className="reticle-frame hairline-box bg-[var(--surface)] p-6 sm:p-8">
            <div className="font-telemetry text-[9.5px] uppercase tracking-[0.16em] text-[var(--signal)]">
              Inverse problem · 2D → 3D
            </div>
            <h3 className="mt-3 font-serif text-3xl text-[var(--ink)]">
              Observed image, several possible explanations
            </h3>
            <p className="mt-3 text-[14px] leading-relaxed text-[var(--ink-secondary)]">
              A single image generally does not determine one unique intrinsic
              volume. The target is therefore a conditional distribution over
              plausible structures and viewing parameters. Physical and
              simulation-derived priors can constrain that distribution, while
              multiple bands or auxiliary measurements may add information.
            </p>
            <div className="mt-6 border-l-2 border-[var(--signal)] bg-[var(--surface-elevated)] px-4 py-4">
              <div className="font-telemetry text-[9px] uppercase tracking-[0.12em] text-[var(--ink-muted)]">
                Research target · Not a validated model output
              </div>
              <div className="mt-2 font-serif text-xl leading-relaxed text-[var(--ink)]">
                p(X, Ω | D) ∝ p(D | X, Ω) p(X, Ω)
              </div>
              <p className="mt-2 text-[12px] leading-relaxed text-[var(--ink-secondary)]">
                X denotes intrinsic structure, Ω its viewing geometry, and D
                the observed multi-band data. Identifiability, calibration,
                and robustness beyond the training distribution remain open
                research questions.
              </p>
            </div>
          </article>
        </div>

        <div className="mt-16 border-t border-[var(--rule)] pt-8">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <div>
              <div className="font-telemetry text-[9.5px] uppercase tracking-[0.16em] text-[var(--signal)]">
                Validation architecture
              </div>
              <h3 className="mt-2 font-serif text-3xl text-[var(--ink)]">
                What would count as scientific evidence?
              </h3>
            </div>
            <span className="font-telemetry text-[9px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
              Proposed evaluation protocol
            </span>
          </div>
          <p className="mt-4 max-w-4xl text-[13.5px] leading-relaxed text-[var(--ink-secondary)]">
            A visually convincing volume is not enough. Evaluation must test
            the posterior in observation space, compare inferred structure
            with known simulation truth, and measure whether uncertainty
            remains calibrated as morphology and observing conditions change.
          </p>
          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <article className="hairline-box bg-[var(--surface)] p-5">
              <div className="font-telemetry text-[9.5px] uppercase tracking-[0.14em] text-[var(--accent)]">01 · Leakage-resistant partitioning</div>
              <h4 className="mt-2 font-serif text-xl text-[var(--ink)]">Split by galaxy, not by projection</h4>
              <p className="mt-2 text-[12.5px] leading-relaxed text-[var(--ink-secondary)]">
                All viewing angles, crops, and derived products from one
                parent subhalo must remain in the same split. Otherwise,
                near-duplicate projections of one simulated object can enter
                both training and test sets, inflating apparent
                generalization. The held-out unit is the galaxy identity.
              </p>
            </article>
            <article className="hairline-box bg-[var(--surface)] p-5">
              <div className="font-telemetry text-[9.5px] uppercase tracking-[0.14em] text-[var(--accent)]">02 · Posterior predictive checks</div>
              <h4 className="mt-2 font-serif text-xl text-[var(--ink)]">Re-project every candidate</h4>
              <p className="mt-2 text-[12.5px] leading-relaxed text-[var(--ink-secondary)]">
                Draw candidate structures from the inferred posterior, pass
                them through the band-dependent observation operator, and
                compare the resulting images with the data using PSF-aware
                residuals, uncertainty maps, colour information, and
                masked-pixel handling. An image-space fit is necessary,
                not sufficient.
              </p>
            </article>
            <article className="hairline-box bg-[var(--surface)] p-5">
              <div className="font-telemetry text-[9.5px] uppercase tracking-[0.14em] text-[var(--signal)]">03 · Recovery against simulation truth</div>
              <h4 className="mt-2 font-serif text-xl text-[var(--ink)]">Test the hidden volume itself</h4>
              <p className="mt-2 text-[12.5px] leading-relaxed text-[var(--ink-secondary)]">
                Where intrinsic 3D reference data exist, compare posterior
                samples with the actual simulated volume using mass-weighted
                density errors, radial profiles, intrinsic shape tensors,
                component geometry, and recovery of low-surface-density
                structure. Re-projection consistency alone cannot distinguish
                different but observationally equivalent volumes.
              </p>
            </article>
            <article className="hairline-box bg-[var(--surface)] p-5">
              <div className="font-telemetry text-[9.5px] uppercase tracking-[0.14em] text-[var(--signal)]">04 · Calibration and domain shift</div>
              <h4 className="mt-2 font-serif text-xl text-[var(--ink)]">Measure when uncertainty can be trusted</h4>
              <p className="mt-2 text-[12.5px] leading-relaxed text-[var(--ink-secondary)]">
                Evaluate interval or region coverage and simulation-based
                calibration under the stated generative model, stratified by
                morphology, inclination, dust, signal-to-noise, and resolution.
                Then test cross-simulation transfer. Calibration under one
                simulator does not establish that it describes the real
                Universe.
              </p>
            </article>
          </div>
          <p className="mt-4 text-[11.5px] leading-relaxed text-[var(--ink-muted)]">
            This is a proposed validation hierarchy, not a list of completed
            GALFOLD benchmarks. It separates consistency with an image from
            recovery of hidden simulation truth and eventual observational
            validity.
          </p>
        </div>

        <div className="mt-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="font-telemetry text-[9.5px] uppercase tracking-[0.16em] text-[var(--accent)]">
                Research pipeline
              </div>
              <h3 className="mt-2 font-serif text-3xl text-[var(--ink)]">
                Five coupled stages
              </h3>
            </div>
            <span className="font-telemetry text-[9px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
              Conceptual research architecture
            </span>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {PIPELINE_STAGES.map((stage) => (
              <article
                key={stage.id}
                className="hairline-box bg-[var(--surface)] p-4 sm:p-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-telemetry text-[10px] text-[var(--accent)]">
                    {stage.step}
                  </span>
                  <EpistemicBadge tier={stage.status} compact />
                </div>
                <div className="mt-4 font-mono text-[11px] text-[var(--accent)]">
                  {stage.forwardSymbol}
                </div>
                <h4 className="mt-1 font-serif text-xl leading-tight text-[var(--ink)]">
                  {stage.forwardTitle}
                </h4>
                <div className="mt-3 border-t border-[var(--rule)] pt-3 font-mono text-[11px] text-[var(--signal)]">
                  {stage.inverseSymbol}
                </div>
                <div className="mt-1 font-serif text-lg leading-tight text-[var(--ink)]">
                  {stage.inverseTitle}
                </div>
                <p className="mt-3 text-[12px] leading-relaxed text-[var(--ink-secondary)]">
                  {stage.summary}
                </p>
                <p className="mt-3 border-t border-[var(--rule)] pt-3 text-[11px] leading-relaxed text-[var(--ink-muted)]">
                  {stage.tension}
                </p>
              </article>
            ))}
          </div>
        </div>

        <div className="mt-20">
          <div className="flex flex-wrap items-baseline justify-between gap-3 pb-5">
            <h3 className="font-serif text-3xl text-[var(--ink)]">
              Data &amp; computational foundations
            </h3>
            <span className="font-telemetry text-[9.5px] uppercase tracking-[0.15em] text-[var(--ink-muted)]">
              Scope and limitations
            </span>
          </div>

          <div className="overflow-x-auto hairline-t">
            <table className="w-full min-w-[780px] border-collapse text-left">
              <thead>
                <tr className="hairline-b font-telemetry text-[9.5px] uppercase tracking-[0.15em] text-[var(--ink-muted)]">
                  <th className="py-3.5 pr-5 font-normal">Domain</th>
                  <th className="py-3.5 pr-5 font-normal">Role in research</th>
                  <th className="py-3.5 pr-5 font-normal">Representative scope</th>
                  <th className="py-3.5 pr-5 font-normal">Status</th>
                  <th className="py-3.5 font-normal">Limitation / caveat</th>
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
        <div className="mt-10 border-t border-[var(--rule)] pt-5">
          <div className="font-telemetry text-[9.5px] uppercase tracking-[0.15em] text-[var(--ink-muted)]">
            Selected foundations
          </div>
          <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-[12px] leading-relaxed text-[var(--ink-secondary)]">
            <a href="https://doi.org/10.1017/S0074180900185420" target="_blank" rel="noreferrer" className="underline decoration-[var(--rule-strong)] underline-offset-4 hover:text-[var(--accent)]">
              Rybicki (1987) · Deprojection of Galaxies
            </a>
            <a href="https://doi.org/10.1093/mnras/279.3.993" target="_blank" rel="noreferrer" className="underline decoration-[var(--rule-strong)] underline-offset-4 hover:text-[var(--accent)]">
              Gerhard &amp; Binney (1996) · On the deprojection of axisymmetric bodies
            </a>
            <a href="https://doi.org/10.1186/s40668-019-0028-x" target="_blank" rel="noreferrer" className="underline decoration-[var(--rule-strong)] underline-offset-4 hover:text-[var(--accent)]">
              Nelson et al. (2019) · IllustrisTNG public data release
            </a>
          </div>
        </div>
    </section>
  );
}
