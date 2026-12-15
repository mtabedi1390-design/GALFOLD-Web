import { useEffect, useRef, useState } from "react";
import { ArrowDown, RotateCcw } from "lucide-react";
import { GalfoldDisplayWordmark } from "./Wordmark";

interface ApertureHeroProps {
  fold: number;
  polarity: "positive" | "negative";
  manualFold: number | null;
  onManualFoldChange: (v: number | null) => void;
  onOrbitDrag: (dx: number, dy: number) => void;
  onResetOrbit: () => void;
  hasOrbitOffset: boolean;
  onScrollProgress: (p: number) => void;
  reducedMotion: boolean;
}

export function ApertureHero({
  fold,
  polarity,
  manualFold,
  onManualFoldChange,
  onOrbitDrag,
  onResetOrbit,
  hasOrbitOffset,
  onScrollProgress,
  reducedMotion,
}: ApertureHeroProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [reveal, setReveal] = useState(reducedMotion ? 1 : 0);
  const dragRef = useRef<{ active: boolean; x: number; y: number }>({
    active: false,
    x: 0,
    y: 0,
  });

  useEffect(() => {
    if (reducedMotion) {
      setReveal(1);
      return;
    }

    // Let the initial hidden state paint once so the entrance transitions
    // always run after hydration (including React StrictMode remounts).
    const frame = requestAnimationFrame(() => setReveal(1));
    return () => cancelAnimationFrame(frame);
  }, [reducedMotion]);

  useEffect(() => {
    const update = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      const p = Math.max(0, Math.min(1, -rect.top / scrollable));
      onScrollProgress(p);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [onScrollProgress]);

  const phase = fold < 0.34 ? 0 : fold < 0.74 ? 1 : 2;
  // Keep the title legible while it unfolds; the former 8% floor made
  // the 3D motion almost disappear at the end of the hero sequence.
  const wordmarkOpacity = 1 - fold * 0.24;
  const wordmarkLift = -fold * 52;

  return (
    <section
      id="aperture"
      ref={sectionRef}
      className="relative z-10 h-[230vh] w-full"
      aria-label="Aperture — GALFOLD Opening"
    >
      <div
        className="sticky top-0 flex h-screen w-full flex-col justify-between overflow-hidden px-5 pt-20 pb-7 sm:px-8 lg:px-12"
        onPointerDown={(e) => {
          // Ignore drags on interactive controls
          const tag = (e.target as HTMLElement).closest("input, button, a");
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
      >
        {/* Subtle edge vignette to anchor typography without hiding the galaxy */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 70% 64% at 50% 60%, transparent 34%, rgba(var(--bg-rgb), 0.56) 100%)",
          }}
        />

        {/* Sunrise spilling from the lower-right edge of the wordmark.
            Broad, feathered beams illuminate the page rather than duplicating the letters. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1] overflow-hidden"
        >
          <div
            className="absolute inset-0"
            style={{
              opacity: (0.48 + fold * 0.42) * (reducedMotion ? 0.7 : 1),
              background: `
                radial-gradient(ellipse 54vw 42vh at calc(50% + min(44vw, 395px)) 31%,
                  rgba(255, 220, 166, 0.18) 0%,
                  rgba(236, 174, 103, 0.105) 18%,
                  rgba(210, 139, 72, 0.045) 43%,
                  transparent 74%),
                conic-gradient(from 116deg at calc(50% + min(44vw, 395px)) 31%,
                  transparent 0deg,
                  rgba(245, 190, 116, 0.018) 5deg,
                  rgba(245, 190, 116, 0.075) 21deg,
                  rgba(245, 190, 116, 0.025) 38deg,
                  transparent 55deg 360deg),
                conic-gradient(from 130deg at calc(50% + min(44vw, 395px)) 31%,
                  transparent 0deg,
                  rgba(255, 230, 188, 0.12) 3deg,
                  rgba(255, 220, 166, 0.035) 9deg,
                  transparent 19deg 360deg),
                radial-gradient(ellipse 74vw 58vh at calc(50% + min(50vw, 455px)) 70%,
                  rgba(201, 130, 73, 0.035) 0%,
                  transparent 76%)
              `,
              filter: `blur(${18 + fold * 10}px)`,
              mixBlendMode: polarity === "positive" ? "screen" : "normal",
              transform: `scale(${1 + fold * 0.035})`,
              transition: reducedMotion
                ? "none"
                : "opacity 900ms cubic-bezier(0.16,1,0.3,1), transform 1200ms cubic-bezier(0.16,1,0.3,1), filter 1200ms ease",
            }}
          />
          <div
            className="absolute h-20 w-20 -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{
              left: "calc(50% + min(44vw, 395px))",
              top: "31%",
              opacity: (0.36 + fold * 0.5) * (reducedMotion ? 0.72 : 1),
              background:
                "radial-gradient(circle, rgba(255,246,220,0.58) 0%, rgba(255,207,139,0.23) 22%, rgba(225,151,82,0.075) 46%, transparent 72%)",
              filter: "blur(5px)",
              mixBlendMode: polarity === "positive" ? "screen" : "normal",
              transition: reducedMotion ? "none" : "opacity 850ms ease",
            }}
          />
        </div>


        {/* Upper hairline metadata — single quiet line */}
        <div className="relative z-10 mx-auto flex w-full max-w-[1440px] items-center justify-between pt-2 font-telemetry text-[10px] uppercase tracking-[0.18em] text-[var(--ink-muted)]">
          <span>00 · APERTURE</span>
          <span className="hidden sm:inline">
            {fold < 0.08
              ? "SKY PLANE · z_los = 0"
              : fold < 0.92
                ? `DEPROJECTING · z_los × ${fold.toFixed(2)}`
                : "VOLUMETRIC HYPOTHESIS · 3D"}
          </span>
          <span>PLT-01 · SA(s)bc</span>
        </div>

        {/* Upper-center monumental wordmark framing the suspended glass plate below */}
        <div
          className="pointer-events-none relative z-10 mx-auto mt-[3.5vh] mb-auto flex w-full max-w-[1440px] flex-col items-center text-center sm:mt-[4.5vh]"
          style={{
            opacity: wordmarkOpacity,
            transform: `translate3d(0, ${wordmarkLift}px, 0)`,
          }}
        >
          {/* Soft local contrast halo strictly behind wordmark */}
          <div
            aria-hidden="true"
            className="absolute -inset-x-12 -inset-y-6 -z-10"
            style={{
              background:
                "radial-gradient(ellipse 58% 64% at 50% 44%, rgba(var(--bg-rgb), 0.68) 0%, transparent 100%)",
            }}
          />
          <GalfoldDisplayWordmark fold={fold} reveal={reveal} polarity={polarity} reducedMotion={reducedMotion} />
        </div>

        {/* Phase-shifting editorial caption (emerges cleanly as wordmark recedes) */}
        <div className="pointer-events-none relative z-10 mx-auto w-full max-w-[1440px]">
          <div className="relative h-20 sm:h-16">
            <div
              className="absolute bottom-0 left-0 max-w-md transition-all duration-500"
              style={{
                opacity: phase === 1 ? 1 : 0,
                transform: phase === 1 ? "translateY(0)" : "translateY(8px)",
              }}
            >
              <p className="font-telemetry text-[11px] tracking-[0.12em] text-[var(--accent)]">
                I(x, y) = ∫ ρ(x, y, z) · e⁻ᵀ dz
              </p>
              <p className="mt-1.5 font-serif text-xl leading-snug text-[var(--ink)] sm:text-2xl">
                Each image point combines light from many places along a galaxy’s depth.
              </p>
            </div>

            <div
              className="absolute bottom-0 left-0 max-w-md transition-all duration-500"
              style={{
                opacity: phase === 2 ? 1 : 0,
                transform: phase === 2 ? "translateY(0)" : "translateY(8px)",
              }}
            >
              <p className="font-telemetry text-[10px] uppercase tracking-[0.18em] text-[var(--accent)]">
                What the image leaves unseen
              </p>
              <p className="mt-1.5 font-serif text-xl leading-snug text-[var(--ink)] sm:text-2xl">
                What rests on the glass plate is observed. What lifts off it is inferred.
              </p>
            </div>
          </div>

          {/* Bottom optical instrument bar */}
          <div className="pointer-events-auto mt-5 flex flex-col gap-4 hairline-t pt-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="font-telemetry text-[9.5px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
              Conceptual procedural illustration · Not model output
            </div>

            {/* Direct-manipulation Fold Axis scrubber */}
            <div className="flex items-center gap-3 sm:w-80">
              <span className="font-telemetry text-[10px] uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
                2D
              </span>
              <div className="relative flex-1">
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.005}
                  value={fold}
                  aria-label="Unfold line-of-sight z-axis between 2D plate and 3D volume. Press F to toggle between 2D and 3D."
                  aria-keyshortcuts="F"
                  title="Drag to unfold · Press F to toggle 2D / 3D"
                  onChange={(e) => onManualFoldChange(parseFloat(e.target.value))}
                  className="optical-slider"
                />
              </div>
              <span className="font-telemetry text-[10px] uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
                3D
              </span>
              <span className="w-10 text-right font-telemetry text-[10px] text-[var(--accent)]">
                {fold.toFixed(2)}
              </span>
              {(manualFold !== null || hasOrbitOffset) && (
                <button
                  type="button"
                  onClick={() => {
                    onManualFoldChange(null);
                    onResetOrbit();
                  }}
                  title="Return to scroll-linked framing"
                  aria-label="Reset camera and fold axis"
                  className="ml-1 inline-flex items-center text-[var(--ink-muted)] hover:text-[var(--accent)] transition-colors cursor-pointer"
                >
                  <RotateCcw size={12} strokeWidth={1.5} />
                </button>
              )}
            </div>

            <a
              href="#thesis"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById("thesis")?.scrollIntoView({ behavior: "smooth" });
              }}
              className="hidden lg:inline-flex items-center gap-2 font-telemetry text-[10px] uppercase tracking-[0.16em] text-[var(--ink-secondary)] hover:text-[var(--ink)] transition-colors"
            >
              <span>{fold < 0.5 ? "Scroll or drag to unfold" : "Enter monograph"}</span>
              <ArrowDown size={12} strokeWidth={1.5} />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
