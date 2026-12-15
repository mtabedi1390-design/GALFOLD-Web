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

const PRESETS: { id: CameraPreset; label: string; explanation: string }[] = [
  { id: "sky", label: "Sky plane", explanation: "A projected two-dimensional view." },
  { id: "oblique", label: "Oblique", explanation: "An inclined view that reveals thickness and depth." },
  { id: "side", label: "Side view", explanation: "A view along the depth axis." },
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
    ATLAS_PLATES.find((plate) => plate.id === controls.plateId) ?? ATLAS_PLATES[0];

  useEffect(() => {
    const update = () => {
      const element = glassRef.current;
      if (!element) return;
      const rect = element.getBoundingClientRect();
      const width = window.innerWidth || 1;
      const height = window.innerHeight || 1;
      const centerX = (rect.left + rect.width / 2) / width - 0.5;
      const centerY = (rect.top + rect.height / 2) / height - 0.5;
      onApertureShift(
        Math.max(-0.36, Math.min(0.36, centerX)),
        Math.max(-0.32, Math.min(0.32, centerY))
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

  const choosePreset = (preset: CameraPreset) => {
    onResetOrbit();
    onChange({
      preset,
      fold: preset === "sky" ? 0 : 0.92,
      uncertainty: 0.08,
      sliceActive: false,
      sliceZ: 0,
      showRays: preset !== "sky",
      showGhost: true,
    });
  };

  return (
    <section
      id="atlas"
      className="relative z-10 py-28 sm:py-36"
      aria-labelledby="atlas-heading"
    >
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
          <span>03 · MORPHOLOGY ATLAS</span>
          <EpistemicBadge tier="foundation" />
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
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
              A morphology atlas of{" "}
              <em className="italic text-[var(--accent)]">possible forms.</em>
            </h2>
            <p className="mt-3 text-[13.5px] leading-relaxed text-[var(--ink-secondary)]">
              Galaxies do not share one geometry. Disks, spheroids, bars, warps,
              and tidal structures can project into overlapping two-dimensional
              appearances. Select a specimen to see how its illustrative
              three-dimensional geometry changes with viewing direction.
            </p>

            <div
              className="mt-6 divide-y divide-[var(--rule)] hairline-t hairline-b"
              role="listbox"
              aria-label="Illustrative galaxy morphology"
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
                    <span className="min-w-0 flex-1">
                      <span className="flex items-baseline justify-between gap-2">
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
                      </span>
                      <span
                        className="mt-0.5 block truncate font-serif text-lg leading-tight"
                        style={{
                          color: active ? "var(--ink)" : "var(--ink-secondary)",
                        }}
                      >
                        {plate.title}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-6 space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="font-telemetry text-[10px] uppercase tracking-[0.16em] text-[var(--accent)]">
                  {activePlate.catalog} · Selected morphology
                </span>
                <span className="font-telemetry text-[9.5px] text-[var(--ink-muted)]">
                  {activePlate.axisRatioLabel}
                </span>
              </div>
              <p className="text-[13.5px] leading-relaxed text-[var(--ink)]">
                {activePlate.summary}
              </p>
              <div className="grid grid-cols-1 gap-3 hairline-t pt-3.5 text-[12.5px] leading-relaxed">
                <p>
                  <span className="font-telemetry text-[9.5px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                    Hidden in 2D ·{" "}
                  </span>
                  <span className="text-[var(--ink-secondary)]">
                    {activePlate.hiddenFeature}
                  </span>
                </p>
                <p>
                  <span className="font-telemetry text-[9.5px] uppercase tracking-[0.14em] text-[var(--signal)]">
                    Inference challenge ·{" "}
                  </span>
                  <span className="text-[var(--ink-secondary)]">
                    {activePlate.inferenceChallenge}
                  </span>
                </p>
              </div>
              <div className="hairline-t pt-3 font-telemetry text-[9px] uppercase tracking-[0.13em] text-[var(--ink-muted)]">
                {activePlate.scaleNote} · Procedural illustration, not model output
              </div>
            </div>
          </div>

          <div className="order-1 lg:order-2 lg:col-span-7 lg:sticky lg:top-24">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="font-telemetry text-[9.5px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                Viewing geometry
              </div>
              <div className="flex flex-wrap gap-1.5">
                {PRESETS.map((preset) => {
                  const active = controls.preset === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => choosePreset(preset.id)}
                      aria-pressed={active}
                      className="border px-3 py-1.5 font-telemetry text-[9.5px] uppercase tracking-[0.12em] transition-colors"
                      style={{
                        color: active ? "var(--bg)" : "var(--ink-secondary)",
                        backgroundColor: active ? "var(--accent)" : "var(--surface-veil)",
                        borderColor: active ? "var(--accent)" : "var(--rule)",
                      }}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div
              className="reticle-frame hairline-box relative flex h-[54vh] min-h-[380px] flex-col justify-between overflow-hidden sm:h-[64vh] lg:h-[76vh]"
              onPointerDown={(event) => {
                if ((event.target as HTMLElement).closest("button, input, a")) return;
                dragRef.current = {
                  active: true,
                  x: event.clientX,
                  y: event.clientY,
                };
                (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
              }}
              onPointerMove={(event) => {
                if (!dragRef.current.active) return;
                const dx = event.clientX - dragRef.current.x;
                const dy = event.clientY - dragRef.current.y;
                dragRef.current.x = event.clientX;
                dragRef.current.y = event.clientY;
                onOrbitDrag(dx, dy);
              }}
              onPointerUp={() => {
                dragRef.current.active = false;
              }}
              onPointerCancel={() => {
                dragRef.current.active = false;
              }}
              style={{ cursor: "grab", touchAction: "pan-y" }}
              aria-label={"3D procedural illustration of " + activePlate.title + ". Drag to rotate the view."}
            >
              <div
                className="flex items-center justify-between gap-3 border-b px-4 py-3"
                style={{
                  backgroundColor: "rgba(var(--bg-rgb), 0.56)",
                  borderColor: "var(--rule)",
                }}
              >
                <div className="font-telemetry text-[10px] uppercase tracking-[0.15em] text-[var(--ink)]">
                  <span className="text-[var(--accent)]">{activePlate.catalog}</span>
                  <span className="mx-2 text-[var(--ink-muted)]">/</span>
                  <span>{activePlate.degeneracyClass}</span>
                </div>
                <button
                  type="button"
                  onClick={onResetOrbit}
                  title="Reset view"
                  aria-label="Reset 3D view"
                  className="inline-flex items-center gap-2 font-telemetry text-[9px] uppercase tracking-[0.12em] text-[var(--ink-muted)] hover:text-[var(--accent)]"
                >
                  <RotateCcw size={12} strokeWidth={1.5} />
                  Reset view
                </button>
              </div>

              <div
                ref={glassRef}
                className="pointer-events-none relative flex flex-1 items-end justify-center pb-4"
              >
                <div className="mx-4 max-w-md text-center font-telemetry text-[9px] uppercase tracking-[0.16em] text-[var(--ink-muted)]">
                  Drag to rotate · Procedural 3D tracers · Not observational data
                </div>
              </div>

              <div
                className="border-t px-4 py-4"
                style={{
                  backgroundColor: "rgba(var(--bg-rgb), 0.72)",
                  borderColor: "var(--rule)",
                }}
              >
                <p className="text-[12.5px] leading-relaxed text-[var(--ink-secondary)]">
                  {PRESETS.find((preset) => preset.id === controls.preset)?.explanation}
                  {" "}The geometry is a teaching illustration, not a synthetic
                  observation or trained reconstruction.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
