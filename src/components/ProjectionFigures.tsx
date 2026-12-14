import { useMemo, type ReactNode } from "react";

interface GeometrySpecimen {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  depthNote: string;
  /** Depth cross-section curve(s) in normalized (x: -1..1, z: -1..1) */
  renderSide: () => ReactNode;
}

/**
 * Curated explanatory editorial figure (Fig. 01):
 * Demonstrates side-by-side how three distinct 3D morphologies produce nearly
 * identical 2D sky-plane isophote contours while differing fundamentally along z_los.
 */
export function ProjectionDegeneracyFigure() {
  const skyContours = useMemo(() => {
    // Shared projected 2D elliptical isophotes (b/a ~ 0.48, rotated slightly)
    return [
      { rx: 82, ry: 38, opacity: 0.25, dash: "3 3" },
      { rx: 62, ry: 29, opacity: 0.42, dash: undefined },
      { rx: 42, ry: 20, opacity: 0.65, dash: undefined },
      { rx: 21, ry: 10, opacity: 0.9, dash: undefined },
    ];
  }, []);

  const specimens: GeometrySpecimen[] = [
    {
      id: "oblate",
      code: "Case A",
      title: "Thin Oblate Disk",
      subtitle: "Single tilted planar sheet",
      depthNote: "z_los ≈ y · tan(i) with tight vertical scale height",
      renderSide: () => (
        <g>
          {/* Thin tilted disk band along diagonal */}
          <path
            d="M 28 96 Q 110 70 192 44"
            stroke="var(--accent)"
            strokeWidth="12"
            strokeOpacity="0.18"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M 28 96 Q 110 70 192 44"
            stroke="var(--accent)"
            strokeWidth="1.8"
            fill="none"
          />
          {/* Small central bulge */}
          <ellipse
            cx="110"
            cy="70"
            rx="16"
            ry="10"
            transform="rotate(-18 110 70)"
            fill="var(--accent)"
            fillOpacity="0.22"
            stroke="var(--accent)"
            strokeWidth="1.1"
          />
          <circle cx="110" cy="70" r="2.5" fill="var(--accent)" />
        </g>
      ),
    },
    {
      id: "triaxial",
      code: "Case B",
      title: "Triaxial Prolate Spindle",
      subtitle: "Elongated oblique spheroid",
      depthNote: "Extended along z_los; foreshortened in 2D sky projection",
      renderSide: () => (
        <g>
          {/* Deep triaxial nested density shells tilted oppositely in z_los */}
          <ellipse
            cx="110"
            cy="70"
            rx="68"
            ry="32"
            transform="rotate(24 110 70)"
            fill="var(--signal)"
            fillOpacity="0.11"
            stroke="var(--signal)"
            strokeWidth="1"
            strokeDasharray="3 3"
          />
          <ellipse
            cx="110"
            cy="70"
            rx="46"
            ry="22"
            transform="rotate(24 110 70)"
            fill="var(--signal)"
            fillOpacity="0.16"
            stroke="var(--signal)"
            strokeWidth="1.2"
          />
          <ellipse
            cx="110"
            cy="70"
            rx="24"
            ry="12"
            transform="rotate(24 110 70)"
            fill="var(--signal)"
            fillOpacity="0.28"
            stroke="var(--signal)"
            strokeWidth="1.5"
          />
          <circle cx="110" cy="70" r="2.5" fill="var(--signal)" />
        </g>
      ),
    },
    {
      id: "warped",
      code: "Case C",
      title: "Warped Bimodal Sheet",
      subtitle: "S-warp + trailing detached stream",
      depthNote: "Non-planar outer warp + background stream hidden behind disk",
      renderSide: () => (
        <g>
          {/* S-warped primary sheet */}
          <path
            d="M 26 84 C 66 96, 86 52, 110 64 C 134 76, 154 32, 194 46"
            stroke="var(--dust)"
            strokeWidth="9"
            strokeOpacity="0.18"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M 26 84 C 66 96, 86 52, 110 64 C 134 76, 154 32, 194 46"
            stroke="var(--dust)"
            strokeWidth="1.7"
            fill="none"
          />
          {/* Detached background tidal sheet along -z_los */}
          <path
            d="M 48 112 Q 116 106 184 96"
            stroke="var(--ink-secondary)"
            strokeWidth="1.4"
            strokeDasharray="4 3"
            fill="none"
          />
          <circle cx="110" cy="64" r="2.5" fill="var(--dust)" />
        </g>
      ),
    },
  ];

  return (
    <figure className="reticle-frame hairline-box bg-[var(--surface)] p-5 sm:p-7">
      <div className="flex flex-wrap items-baseline justify-between gap-2 hairline-b pb-4">
        <div>
          <span className="font-telemetry text-[10px] uppercase tracking-[0.16em] text-[var(--accent)]">
            Fig. 01 · Projection Null-Space Triptych
          </span>
          <h3 className="mt-1 font-serif text-2xl text-[var(--ink)]">
            Three distinct 3D geometries, one indistinguishable 2D silhouette
          </h3>
        </div>
        <span className="font-telemetry text-[9.5px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
          Schematic Illustration
        </span>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
        {specimens.map((sp) => (
          <div
            key={sp.id}
            className="flex flex-col hairline-box bg-[var(--bg)]/45 p-4"
          >
            <div className="flex items-baseline justify-between gap-2 pb-3 hairline-b">
              <span className="font-telemetry text-[10px] uppercase tracking-[0.15em] text-[var(--accent)]">
                {sp.code}
              </span>
              <span className="font-telemetry text-[9px] uppercase tracking-[0.12em] text-[var(--ink-muted)]">
                {sp.subtitle}
              </span>
            </div>

            <div className="mt-3 font-serif text-xl text-[var(--ink)]">
              {sp.title}
            </div>

            {/* Top frame: Observed 2D Sky Plane I(x,y) */}
            <div className="mt-3">
              <div className="mb-1 flex items-center justify-between font-telemetry text-[8.5px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                <span>Observed 2D Sky Plate</span>
                <span>I(x, y)</span>
              </div>
              <svg
                viewBox="0 0 220 112"
                className="block w-full hairline-box bg-[var(--surface)]"
                role="img"
                aria-label={`Observed 2D sky-plane contours for ${sp.title}`}
              >
                <line x1="110" y1="0" x2="110" y2="112" stroke="var(--rule)" strokeDasharray="2 3" />
                <line x1="0" y1="56" x2="220" y2="56" stroke="var(--rule)" strokeDasharray="2 3" />
                <g transform="rotate(-16 110 56)">
                  {skyContours.map((c, idx) => (
                    <ellipse
                      key={idx}
                      cx="110"
                      cy="56"
                      rx={c.rx}
                      ry={c.ry}
                      fill="var(--ink)"
                      fillOpacity={0.04}
                      stroke="var(--ink)"
                      strokeOpacity={c.opacity}
                      strokeWidth="1.1"
                      strokeDasharray={c.dash}
                    />
                  ))}
                  <circle cx="110" cy="56" r="2.2" fill="var(--ink)" />
                </g>
              </svg>
            </div>

            {/* Bottom frame: Unobservable Orthogonal Depth (x, z_los) */}
            <div className="mt-3">
              <div className="mb-1 flex items-center justify-between font-telemetry text-[8.5px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                <span>Hidden Depth Section</span>
                <span>(x, z_los)</span>
              </div>
              <svg
                viewBox="0 0 220 140"
                className="block w-full hairline-box bg-[var(--surface)]"
                role="img"
                aria-label={`Hidden line-of-sight cross-section for ${sp.title}`}
              >
                <line x1="110" y1="0" x2="110" y2="140" stroke="var(--rule)" strokeDasharray="2 3" />
                <line x1="0" y1="70" x2="220" y2="70" stroke="var(--rule)" strokeDasharray="2 3" />
                <text
                  x="212"
                  y="14"
                  textAnchor="end"
                  fill="var(--ink-muted)"
                  fontSize="8"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  ▲ OBSERVER (+z_los)
                </text>
                {sp.renderSide()}
              </svg>
            </div>

            <p className="mt-3 text-[12px] leading-relaxed text-[var(--ink-secondary)]">
              {sp.depthNote}
            </p>
          </div>
        ))}
      </div>

      <figcaption className="mt-4 hairline-t pt-3 font-telemetry text-[9.5px] leading-relaxed text-[var(--ink-muted)]">
        Without auxiliary depth cues such as differential dust extinction or resolved stellar kinematics,
        broad families of intrinsic 3D mass distributions project onto indistinguishable 2D surface-brightness isophotes.
      </figcaption>
    </figure>
  );
}
