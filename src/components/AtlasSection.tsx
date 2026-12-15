import { useEffect, useRef } from "react";
import { RotateCcw } from "lucide-react";
import { ATLAS_PLATES, type MorphologyId } from "../data/galfold";
import { EpistemicBadge } from "./EpistemicBadge";
import { PlateThumb } from "./PlateThumb";

export type CameraPreset = "sky" | "oblique" | "side" | "polar";

export interface AtlasControls {
  plateId: MorphologyId;
  fold: number;
  uncertainty: number;
  sliceActive: boolean;
  sliceZ: number;
  showRays: boolean;
  showGhost: boolean;
  preset: CameraPreset;
}

interface AtlasSectionProps {
  controls: AtlasControls;
  onChange: (patch: Partial<AtlasControls>) => void;
  onOrbitDrag: (dx: number, dy: number) => void;
  onResetOrbit: () => void;
  onApertureShift: (sx: number, sy: number) => void;
}

const PRESETS: { id: CameraPreset; label: string }[] = [
  { id: "sky", label: "Sky 2D" },
  { id: "oblique", label: "Oblique" },
  { id: "side", label: "Side z_los" },
  { id: "polar", label: "High" },
];

export function AtlasSection({
  controls,
  onChange,
  onOrbitDrag,
  onResetOrbit,
  onApertureShift,
}: AtlasSectionProps) {
  const glassRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<{ active: boolean; x: number; y: number }>({
    active: false,
    x: 0,
    y: 0,
  });

  const activePlate =
    ATLAS_PLATES.find((p) => p.id === controls.plateId) ?? ATLAS_PLATES[0];

  // Track the true unobstructed inner glass opening so the 3D galaxy centers cleanly between bars
  useEffect(() => {
    const update = () => {
      const el = glassRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const vw = window.innerWidth || 1;
      const vh = window.innerHeight || 1;
      const cx = (r.left + r.width / 2) / vw - 0.5;
      const cy = (r.top + r.height / 2) / vh - 0.5;
      onApertureShift(
        Math.max(-0.36, Math.min(0.36, cx)),
        Math.max(-0.32, Math.min(0.32, cy))
      );
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [onApertureShift]);

  return (
    <section
      id="atlas"
      className="relative z-10 py-28 sm:py-36"
      aria-labelledby="atlas-heading"
    >
      {/* Top & bottom soft gradient edges only; keep center transparent for the open optical aperture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-28"
        style={{
          background:
            "linear-gradient(180deg, rgba(var(--bg-rgb), 0.78) 0%, transparent 100%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-28"
        style={{
          background:
            "linear-gradient(0deg, rgba(var(--bg-rgb), 0.78) 0%, transparent 100%)",
        }}
      />

      <div className="relative mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-14 xl:pl-24">
        <div className="flex flex-wrap items-center justify-between gap-3 hairline-t pt-5 font-telemetry text-[10px] uppercase tracking-[0.18em] text-[var(--ink-muted)]">
          <span>03 · ATLAS — SYNTHETIC MORPHOLOGY PLATES</span>
          <EpistemicBadge tier="foundation" />
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Left column: Archival plate catalogue & dossier */}
          <div
            className="order-2 lg:order-1 lg:col-span-5 hairline-box p-5 sm:p-6"
            style={{
              backgroundColor: "var(--surface-veil-strong)",
              backdropFilter: "blur(14px)",
              WebkitBackdropFilter: "blur(14px)",
            }}
          >
            <h2
              id="atlas-heading"
              className="font-display text-[clamp(2.1rem,3.6vw,3.2rem)] leading-[1.02] text-[var(--ink)]"
            >
              A specimen atlas of{" "}
              <em className="italic text-[var(--accent)]">folded</em> forms.
            </h2>
            <p className="mt-3 text-[13.5px] leading-relaxed text-[var(--ink-secondary)]">
              Six procedural 3D archetypes representing distinct deprojection regimes.
              Select a plate to morph the live optical chamber, inspect its hidden
              depth, and sweep a tomographic slice along{" "}
              <span className="font-mono text-[11.5px] text-[var(--ink)]">z_los</span>.
            </p>

            {/* Specimen index */}
            <div
              className="mt-6 divide-y divide-[var(--rule)] hairline-t hairline-b"
              role="listbox"
              aria-label="Synthetic galaxy morphology plates"
            >
              {ATLAS_PLATES.map((plate) => {
                const active = plate.id === controls.plateId;
                return (
                  <button
                    key={plate.id}
                    type="button"
                    role="option"
                    aria-selected={active}
                    onClick={() => onChange({ plateId: plate.id })}
                    className="group flex w-full items-center gap-3.5 py-3 text-left transition-colors cursor-pointer focus-visible:outline-1 focus-visible:outline-[var(--accent)]"
                    style={{
                      backgroundColor: active
                        ? "rgba(var(--accent-rgb), 0.08)"
                        : "transparent",
                    }}
                  >
                    <PlateThumb id={plate.id} active={active} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <span
                          className="font-telemetry text-[10px] uppercase tracking-[0.14em]"
                          style={{
                            color: active ? "var(--accent)" : "var(--ink-muted)",
                          }}
                        >
                          {plate.catalog} · {plate.classification}
                        </span>
                        <span className="font-telemetry text-[9.5px] text-[var(--ink-muted)]">
                          i={plate.inclinationDeg}°
                        </span>
                      </div>
                      <div
                        className="mt-0.5 truncate font-serif text-lg leading-tight"
                        style={{
                          color: active ? "var(--ink)" : "var(--ink-secondary)",
                        }}
                      >
                        {plate.title}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Active specimen dossier */}
            <div className="mt-6 space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="font-telemetry text-[10px] uppercase tracking-[0.16em] text-[var(--accent)]">
                  {activePlate.catalog} · Dossier
                </span>
                <span className="font-telemetry text-[9.5px] text-[var(--ink-muted)]">
                  {activePlate.axisRatioLabel}
                </span>
              </div>

              <p className="text-[13.5px] leading-relaxed text-[var(--ink)]">
                {activePlate.summary}
              </p>

              <div className="grid grid-cols-1 gap-3 hairline-t pt-3.5 text-[12.5px] leading-relaxed">
                <div>
                  <span className="font-telemetry text-[9.5px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                    Hidden in 2D ·{" "}
                  </span>
                  <span className="text-[var(--ink-secondary)]">
                    {activePlate.hiddenFeature}
                  </span>
                </div>
                <div>
                  <span className="font-telemetry text-[9.5px] uppercase tracking-[0.14em] text-[var(--signal)]">
                    Inference Challenge ·{" "}
                  </span>
                  <span className="text-[var(--ink-secondary)]">
                    {activePlate.inferenceChallenge}
                  </span>
                </div>
              </div>

              <div className="hairline-t pt-3 font-telemetry text-[9px] uppercase tracking-[0.13em] text-[var(--ink-muted)]">
                {activePlate.scaleNote} · Procedural illustration, not GALFOLD output
              </div>
            </div>
          </div>

          {/* Right column: Sticky Open Optical Aperture framing the live WebGL stage */}
          <div className="order-1 lg:order-2 lg:col-span-7 lg:sticky lg:top-24">
            {/* Compact mobile plate quick-selector so morphs are visible without scrolling */}
            <div className="mb-3 flex items-center gap-1.5 overflow-x-auto pb-1 lg:hidden">
              {ATLAS_PLATES.map((p) => {
                const active = p.id === controls.plateId;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => onChange({ plateId: p.id })}
                    className="shrink-0 px-2.5 py-1 font-telemetry text-[9.5px] uppercase tracking-[0.12em] cursor-pointer"
                    style={{
                      border: active ? "1px solid var(--accent)" : "1px solid var(--rule)",
                      backgroundColor: active ? "var(--accent)" : "var(--surface-veil)",
                      color: active ? "var(--bg)" : "var(--ink-secondary)",
                    }}
                  >
                    {p.catalog}
                  </button>
                );
              })}
            </div>
            <div
              className="reticle-frame hairline-box relative flex h-[58vh] min-h-[400px] flex-col justify-between overflow-hidden sm:h-[68vh] lg:h-[78vh]"
              onPointerDown={(e) => {
                const tag = (e.target as HTMLElement).closest("input, button");
                if (tag) return;
                dragRef.current = { active: true, x: e.clientX, y: e.clientY };
              }}
              onPointerMove={(e) => {
                if (!dragRef.current.active) return;
                const dx = e.clientX - dragRef.current.x;
                const dy = e.clientY - dragRef.current.y;
                dragRef.current.x = e.clientX;
                dragRef.current.y = e.clientY;
                onOrbitDrag(dx, dy);
              }}
              onPointerUp={() => {
                dragRef.current.active = false;
              }}
              onPointerLeave={() => {
                dragRef.current.active = false;
              }}
              style={{ cursor: "grab" }}
              aria-label={`Interactive 3D optical viewport displaying ${activePlate.title}. Drag to orbit.`}
            >
              {/* Top aperture readout & camera presets */}
              <div
                className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 hairline-b"
                style={{
                  backgroundColor: "rgba(var(--bg-rgb), 0.56)",
                  backdropFilter: "blur(8px)",
                  WebkitBackdropFilter: "blur(8px)",
                }}
              >
                <div className="font-telemetry text-[10px] uppercase tracking-[0.15em] text-[var(--ink)]">
                  <span className="text-[var(--accent)]">{activePlate.catalog}</span>
                  <span className="mx-2 text-[var(--ink-muted)]">/</span>
                  <span>{activePlate.degeneracyClass}</span>
                </div>

                <div className="flex items-center gap-1">
                  {PRESETS.map((pr) => {
                    const active = controls.preset === pr.id;
                    return (
                      <button
                        key={pr.id}
                        type="button"
                        onClick={() => {
                          onResetOrbit();
                          onChange({
                            preset: pr.id,
                            fold: pr.id === "sky" ? 0 : Math.max(controls.fold, 0.92),
                          });
                        }}
                        className="px-2 py-1 font-telemetry text-[9.5px] uppercase tracking-[0.12em] transition-colors cursor-pointer"
                        style={{
                          color: active ? "var(--bg)" : "var(--ink-secondary)",
                          backgroundColor: active ? "var(--accent)" : "transparent",
                          border: active ? "1px solid var(--accent)" : "1px solid var(--rule)",
                        }}
                      >
                        {pr.label}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={onResetOrbit}
                    title="Reset orbit drag"
                    aria-label="Reset camera orbit"
                    className="ml-1 p-1 text-[var(--ink-muted)] hover:text-[var(--accent)] cursor-pointer"
                  >
                    <RotateCcw size={12} strokeWidth={1.5} />
                  </button>
                </div>
              </div>

              {/* Unobstructed glass opening measured for exact optical-axis centering */}
              <div
                ref={glassRef}
                className="pointer-events-none relative flex flex-1 items-end justify-center pb-2"
              >
                <span className="font-telemetry text-[9px] uppercase tracking-[0.18em] text-[var(--ink-muted)] opacity-75">
                  Drag aperture to orbit · Procedural 3D tracers
                </span>
              </div>

              {/* Bottom instrument control deck */}
              <div
                className="grid grid-cols-1 gap-4 px-4 py-3.5 hairline-t sm:grid-cols-3"
                style={{
                  backgroundColor: "rgba(var(--bg-rgb), 0.72)",
                  backdropFilter: "blur(10px)",
                  WebkitBackdropFilter: "blur(10px)",
                }}
              >
                <label className="block">
                  <div className="flex justify-between font-telemetry text-[9.5px] uppercase tracking-[0.12em] text-[var(--ink-muted)]">
                    <span>Fold z_los</span>
                    <span className="text-[var(--accent)]">{controls.fold.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.01}
                    value={controls.fold}
                    onChange={(e) => onChange({ fold: parseFloat(e.target.value) })}
                    className="optical-slider mt-0.5"
                  />
                </label>

                <label className="block">
                  <div className="flex justify-between font-telemetry text-[9.5px] uppercase tracking-[0.12em] text-[var(--ink-muted)]">
                    <span>Posterior σ_z</span>
                    <span className="text-[var(--signal)]">
                      {controls.uncertainty.toFixed(2)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.01}
                    value={controls.uncertainty}
                    onChange={(e) =>
                      onChange({
                        uncertainty: parseFloat(e.target.value),
                        fold: Math.max(controls.fold, 0.75),
                      })
                    }
                    className="optical-slider signal-slider mt-0.5"
                  />
                </label>

                <label className="block">
                  <div className="flex justify-between font-telemetry text-[9.5px] uppercase tracking-[0.12em] text-[var(--ink-muted)]">
                    <span>Slice z₀</span>
                    <span className="text-[var(--ink)]">
                      {controls.sliceActive
                        ? `${controls.sliceZ >= 0 ? "+" : ""}${controls.sliceZ.toFixed(1)}`
                        : "OFF"}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={-3.2}
                    max={3.2}
                    step={0.05}
                    value={controls.sliceZ}
                    onChange={(e) =>
                      onChange({
                        sliceActive: true,
                        sliceZ: parseFloat(e.target.value),
                        fold: Math.max(controls.fold, 0.85),
                      })
                    }
                    className="optical-slider mt-0.5"
                  />
                </label>

                <div className="sm:col-span-3 flex flex-wrap items-center justify-between gap-3 pt-0.5 font-telemetry text-[9.5px] uppercase tracking-[0.14em]">
                  <div className="flex flex-wrap items-center gap-4">
                    <button
                      type="button"
                      onClick={() => onChange({ showRays: !controls.showRays })}
                      className="cursor-pointer transition-colors"
                      style={{
                        color: controls.showRays ? "var(--accent)" : "var(--ink-muted)",
                      }}
                    >
                      [{controls.showRays ? "×" : " "}] Projection Rays
                    </button>
                    <button
                      type="button"
                      onClick={() => onChange({ showGhost: !controls.showGhost })}
                      className="cursor-pointer transition-colors"
                      style={{
                        color: controls.showGhost ? "var(--accent)" : "var(--ink-muted)",
                      }}
                    >
                      [{controls.showGhost ? "×" : " "}] 2D Ghost Plate
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onChange({
                          sliceActive: !controls.sliceActive,
                          fold: !controls.sliceActive
                            ? Math.max(controls.fold, 0.85)
                            : controls.fold,
                        })
                      }
                      className="cursor-pointer transition-colors"
                      style={{
                        color: controls.sliceActive ? "var(--accent)" : "var(--ink-muted)",
                      }}
                    >
                      [{controls.sliceActive ? "×" : " "}] Tomography
                    </button>
                  </div>
                  <span className="text-[var(--ink-muted)]">
                    σ_z = illustrative dispersion
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
