import { EPISTEMIC_TIERS } from "../data/galfold";
import { EpistemicBadge } from "./EpistemicBadge";

const QUESTIONS = [
  {
    number: "01",
    title: "What can one image tell us?",
    description:
      "Which parts of a galaxy’s true shape can we work out from a single image — and which parts remain hidden?",
  },
  {
    number: "02",
    title: "How can simulations help?",
    description:
      "How can simulated galaxies and basic physical knowledge guide us without assuming every galaxy has the same shape?",
  },
  {
    number: "03",
    title: "How certain can we be?",
    description:
      "Can the method show more than one possible answer, and explain which parts are well supported and which remain uncertain?",
  },
  {
    number: "04",
    title: "How can we test the result?",
    description:
      "Would a proposed 3D structure produce an image like the one we observe, and does it match the known structure in a reference simulation?",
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
                This simplified equation shows how light from different depths adds up in one image, with a basic allowance for dust. It is a useful starting point, not a complete model of how light travels through a galaxy.
              </p>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-8">
            <p className="font-serif text-2xl leading-[1.35] text-[var(--ink)] sm:text-[1.7rem]">
              A telescope records the light that reaches it, but not the full depth of the galaxy it came from. Each point in an image can combine light from many stars and regions lying at different distances.
            </p>

            <div className="grid grid-cols-1 gap-6 text-[15px] leading-[1.75] text-[var(--ink-secondary)] sm:grid-cols-2">
              <p>
                When a three-dimensional galaxy is shown as a flat image, information about how its stars are arranged from near to far is lost. Different structures — such as a thin disk, a thicker galaxy, or separate groups of stars — can therefore look surprisingly similar. The angle from which we view a galaxy and the effects of dust can make the picture harder to interpret.
              </p>
              <p>
                Other factors also shape the image: dust can hide starlight, telescopes have limited sharpness, and background light and measurement noise can obscure faint details. Images taken in different colours provide extra clues, but they do not directly show depth or guarantee one unique three-dimensional answer.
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
                  The light recorded in each pixel and colour, together with information about image quality and measurement uncertainty. These are observations with finite detail and known limitations.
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
                  The galaxy’s true shape, thickness, orientation, and the way its stars are arranged in space — features that cannot be read directly from a flat image.
                </p>
              </article>
            </div>

            <div className="reticle-frame hairline-box bg-[var(--surface)] p-5 sm:p-6">
              <div className="font-telemetry text-[9.5px] uppercase tracking-[0.15em] text-[var(--accent)]">
                How a telescope image is recorded
              </div>
              <div className="mt-3 font-serif text-xl leading-relaxed text-[var(--ink)]">
                D<sub>b</sub> = M<sub>b</sub>[K<sub>b</sub> * I<sub>b</sub>] + ε<sub>b</sub>
              </div>
              <p className="mt-2 text-[12.5px] leading-relaxed text-[var(--ink-secondary)]">
                The expression summarizes a few steps between incoming light and a recorded image: the telescope softens detail, the detector samples it into pixels, and noise may affect the result. It is a simplified guide, not a complete telescope simulator.
              </p>
            </div>

            <p className="text-[13px] leading-relaxed text-[var(--ink-muted)]">
              GALFOLD explores whether images, knowledge of how galaxies behave, and computer simulations can help us build better explanations of their hidden three-dimensional structure. The aim is not to guess unseen details with false certainty, but to show what the evidence supports and where important questions remain.
            </p>
          </div>
        </div>

        <div className="mt-20 border-t border-[var(--rule)] pt-8">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h3 className="font-telemetry text-[10.5px] uppercase tracking-[0.2em] text-[var(--ink)]">
              Four questions guiding the project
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
              Research status · How to read our progress
            </h3>
            <span className="font-telemetry text-[9.5px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
              From established science to future goals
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
