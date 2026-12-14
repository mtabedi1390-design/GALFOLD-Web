import { FOUNDATION_MATRIX, ILLUSTRIS_TNG_VOLUMES } from "../data/galfold";
import { EpistemicBadge } from "./EpistemicBadge";

export function FoundationsSection() {
  return (
    <section
      id="foundations"
      className="relative z-10 hairline-t py-24 sm:py-32"
      aria-labelledby="foundations-heading"
    >
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-14 xl:pl-24">
        <div className="flex flex-wrap items-center justify-between gap-3 hairline-t pt-5 font-telemetry text-[10px] uppercase tracking-[0.18em] text-[var(--ink-muted)]">
          <span>03 · SCIENTIFIC &amp; COMPUTATIONAL FOUNDATIONS</span>
          <EpistemicBadge tier="ongoing" />
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <h2
              id="foundations-heading"
              className="font-display text-[clamp(2.3rem,4.4vw,3.9rem)] leading-[1.0] text-[var(--ink)]"
            >
              Cosmological priors grounded in{" "}
              <em className="italic text-[var(--accent)]">IllustrisTNG</em> and
              forward physics.
            </h2>
          </div>
          <p className="lg:col-span-5 text-[14.5px] leading-relaxed text-[var(--ink-secondary)]">
            Learning what 3D galactic morphologies look like requires physically
            consistent ground truth—galaxies evolved with hydrodynamics, star
            formation, feedback, and realistic asymmetry rather than toy shapes alone.
          </p>
        </div>

        {/* IllustrisTNG Multi-Scale Simulation Showcase */}
        <div className="mt-14 reticle-frame hairline-box bg-[var(--surface)] p-6 sm:p-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5 space-y-4">
              <div className="font-telemetry text-[10px] uppercase tracking-[0.16em] text-[var(--accent)]">
                Public Cosmological Benchmark Reference
              </div>
              <h3 className="font-serif text-3xl leading-tight text-[var(--ink)]">
                Why IllustrisTNG anchors structural priors
              </h3>
              <p className="text-[14px] leading-relaxed text-[var(--ink-secondary)]">
                The <strong className="font-medium text-[var(--ink)]">IllustrisTNG</strong>{" "}
                suite (evolved with the moving-mesh magnetohydrodynamical code{" "}
                <span className="font-mono text-[12px] text-[var(--ink)]">AREPO</span>)
                models dark matter, cosmic gas, stars, and black-hole feedback from the
                early universe to <span className="font-mono text-[12px]">z = 0</span>.
                Its supplementary catalogs expose 3D axis ratios, kinematic disk–bulge
                decompositions, and{" "}
                <span className="font-mono text-[12px]">SKIRT</span> radiative-transfer
                synthetic imagery—providing a principled foundation for forward-projection
                experiments.
              </p>
              <p className="font-telemetry text-[9.5px] leading-relaxed text-[var(--ink-muted)]">
                INDEPENDENCE NOTE · GALFOLD references IllustrisTNG as an open scientific
                dataset paradigm and asserts no institutional partnership or completed
                benchmark results.
              </p>
            </div>

            {/* Visual Scale Comparison Diagram: TNG50 / TNG100 / TNG300 */}
            <div className="lg:col-span-7">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                {ILLUSTRIS_TNG_VOLUMES.map((vol, i) => {
                  const boxPx = i === 0 ? 44 : i === 1 ? 66 : 92;
                  return (
                    <div
                      key={vol.id}
                      className="flex flex-col justify-between hairline-box bg-[var(--bg)]/45 p-4"
                    >
                      <div>
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="font-serif text-2xl text-[var(--ink)]">
                            {vol.name}
                          </span>
                          <span className="font-telemetry text-[10px] text-[var(--accent)]">
                            {vol.boxSize}
                          </span>
                        </div>

                        {/* Proportional isometric cube schematic */}
                        <div className="my-4 flex h-28 items-center justify-center hairline-t hairline-b bg-[var(--surface)]/70">
                          <svg
                            viewBox="0 0 120 110"
                            className="h-24 w-28"
                            aria-hidden="true"
                          >
                            <g
                              transform={`translate(60, 55) scale(${boxPx / 92})`}
                              fill="none"
                              stroke="var(--accent)"
                              strokeWidth="1.25"
                            >
                              <polygon
                                points="0,-38 36,-18 36,22 0,42 -36,22 -36,-18"
                                fill="var(--accent)"
                                fillOpacity="0.08"
                              />
                              <polyline points="-36,-18 0,2 36,-18" />
                              <line x1="0" y1="2" x2="0" y2="42" />
                              <polyline
                                points="-36,22 0,2 36,22"
                                stroke="var(--rule-strong)"
                                strokeDasharray="2 3"
                              />
                            </g>
                          </svg>
                        </div>

                        <div className="font-telemetry text-[9.5px] uppercase tracking-[0.12em] text-[var(--ink-muted)]">
                          Stellar Mass Res ·{" "}
                          <span className="text-[var(--ink)]">{vol.particleMass}</span>
                        </div>
                        <p className="mt-2 text-[12.5px] leading-relaxed text-[var(--ink-secondary)]">
                          {vol.scientificRole}
                        </p>
                      </div>

                      <p className="mt-3 hairline-t pt-2.5 text-[12px] leading-relaxed text-[var(--ink-muted)]">
                        {vol.morphologicalValue}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Computational Foundations Matrix */}
        <div className="mt-20">
          <div className="flex flex-wrap items-baseline justify-between gap-3 pb-5">
            <h3 className="font-serif text-3xl text-[var(--ink)]">
              Datasets, Priors &amp; Domain-Gap Scope
            </h3>
            <span className="font-telemetry text-[9.5px] uppercase tracking-[0.15em] text-[var(--ink-muted)]">
              Honest Methodological Inventory
            </span>
          </div>

          <div className="overflow-x-auto hairline-t">
            <table className="w-full min-w-[780px] border-collapse text-left">
              <thead>
                <tr className="hairline-b font-telemetry text-[9.5px] uppercase tracking-[0.15em] text-[var(--ink-muted)]">
                  <th className="py-3.5 pr-5 font-normal">Domain</th>
                  <th className="py-3.5 pr-5 font-normal">Role in Research</th>
                  <th className="py-3.5 pr-5 font-normal">Representative Scope</th>
                  <th className="py-3.5 pr-5 font-normal">Status</th>
                  <th className="py-3.5 font-normal">Limitation / Caveat</th>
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
                    <td className="py-4 pr-5 text-[var(--ink-secondary)] max-w-[250px]">
                      {row.scope}
                    </td>
                    <td className="py-4 pr-5 whitespace-nowrap">
                      <EpistemicBadge tier={row.status} />
                    </td>
                    <td className="py-4 text-[12px] text-[var(--ink-muted)] max-w-[260px]">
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
