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
            First, we ask how a known three-dimensional galaxy would look through a telescope. Then we work backwards: given the image, what possible three-dimensional structures could have produced it? Looking at both directions helps keep proposed explanations connected to real observations.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2">
          <article className="reticle-frame hairline-box bg-[var(--surface)] p-6 sm:p-8">
            <div className="font-telemetry text-[9.5px] uppercase tracking-[0.16em] text-[var(--accent)]">
              How a 3D galaxy becomes an image · 3D → 2D
            </div>
            <h3 className="mt-3 font-serif text-3xl text-[var(--ink)]">
              Known structure, predicted observation
            </h3>
            <p className="mt-3 text-[14px] leading-relaxed text-[var(--ink-secondary)]">
              Start with a model galaxy and choose the direction from which it is viewed. Light from different parts of the galaxy combines, dust changes what reaches us, and the telescope and detector affect the final image. This is how a three-dimensional source becomes a two-dimensional observation.
            </p>
            <div className="mt-6 border-l-2 border-[var(--accent)] bg-[var(--surface-elevated)] px-4 py-4">
              <div className="font-telemetry text-[9px] uppercase tracking-[0.12em] text-[var(--ink-muted)]">
                Schematic observation operator
              </div>
              <div className="mt-2 font-serif text-xl leading-relaxed text-[var(--ink)]">
                D<sub>b</sub> = M<sub>b</sub>[K<sub>b</sub> * I<sub>b</sub>] + ε<sub>b</sub>
              </div>
              <p className="mt-2 text-[12px] leading-relaxed text-[var(--ink-secondary)]">
                The terms represent the telescope’s effect on image sharpness, the way the detector records pixels, and possible noise or background interference. This is a simplified guide to the process, not a claim that every telescope effect is already modeled in GALFOLD.
              </p>
            </div>
          </article>

          <article className="reticle-frame hairline-box bg-[var(--surface)] p-6 sm:p-8">
            <div className="font-telemetry text-[9.5px] uppercase tracking-[0.16em] text-[var(--signal)]">
              Working back from an image · 2D → 3D
            </div>
            <h3 className="mt-3 font-serif text-3xl text-[var(--ink)]">
              Observed image, several possible explanations
            </h3>
            <p className="mt-3 text-[14px] leading-relaxed text-[var(--ink-secondary)]">
              One image usually cannot tell us exactly what a galaxy looks like in three dimensions. Several different structures may fit the same view. The goal is to compare the possibilities, keep track of uncertainty, and use physical knowledge, simulations, and other available observations to narrow them down.
            </p>
            <div className="mt-6 border-l-2 border-[var(--signal)] bg-[var(--surface-elevated)] px-4 py-4">
              <div className="font-telemetry text-[9px] uppercase tracking-[0.12em] text-[var(--ink-muted)]">
                Research target · Not a validated model output
              </div>
              <div className="mt-2 font-serif text-xl leading-relaxed text-[var(--ink)]">
                p(X, Ω | D) ∝ p(D | X, Ω) p(X, Ω)
              </div>
              <p className="mt-2 text-[12px] leading-relaxed text-[var(--ink-secondary)]">
                The expression describes the project’s goal: compare possible galaxy structures with the images we have. How reliably this can be done, and how well it works on galaxies unlike those used in development, remain open research questions.
              </p>
            </div>
          </article>
        </div>

        <div className="mt-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="font-telemetry text-[9.5px] uppercase tracking-[0.16em] text-[var(--accent)]">
                How the research is organized
              </div>
              <h3 className="mt-2 font-serif text-3xl text-[var(--ink)]">
                Five connected stages
              </h3>
            </div>
            <span className="font-telemetry text-[9px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
              A simplified overview of the approach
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
              Data and computing foundations
            </h3>
            <span className="font-telemetry text-[9.5px] uppercase tracking-[0.15em] text-[var(--ink-muted)]">
              What these areas contribute and where limits remain
            </span>
          </div>

          <div className="overflow-x-auto hairline-t">
            <table className="w-full min-w-[780px] border-collapse text-left">
              <thead>
                <tr className="hairline-b font-telemetry text-[9.5px] uppercase tracking-[0.15em] text-[var(--ink-muted)]">
                  <th className="py-3.5 pr-5 font-normal">Area</th>
                  <th className="py-3.5 pr-5 font-normal">How it helps</th>
                  <th className="py-3.5 pr-5 font-normal">Examples</th>
                  <th className="py-3.5 pr-5 font-normal">Status</th>
                  <th className="py-3.5 font-normal">What remains limited</th>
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
