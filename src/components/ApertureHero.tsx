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

        {/* Cinematic solar emergence: directional volumetric beams and in-camera polygon ghosts. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1] overflow-hidden"
        >
          {/* This point tracks the visible lower-right edge of the responsive wordmark. */}
          <div
            className="absolute"
            style={{
              left: "calc(50% + min(44vw, 395px))",
              top: "31%",
              mixBlendMode: polarity === "positive" ? "screen" : "lighten",
            }}
          >
            <svg
              viewBox="0 0 2000 1500"
              preserveAspectRatio="none"
              className="pointer-events-none absolute max-sm:opacity-70"
              style={{
                left: "-100vw",
                top: "-31vh",
                width: "200vw",
                height: "150vh",
                opacity: 0.58 + fold * 0.34,
                transition: reducedMotion ? "none" : "opacity 700ms ease-out",
              }}
              focusable="false"
            >
              <defs>
                <radialGradient id="galfold-solar-corona">
                  <stop offset="0%" stopColor="#fff8e9" stopOpacity="0.62" />
                  <stop offset="12%" stopColor="#ffe7bd" stopOpacity="0.42" />
                  <stop offset="34%" stopColor="#ffc77f" stopOpacity="0.18" />
                  <stop offset="68%" stopColor="#e9a65f" stopOpacity="0.045" />
                  <stop offset="100%" stopColor="#e9a65f" stopOpacity="0" />
                </radialGradient>
                <radialGradient id="galfold-solar-core">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0.96" />
                  <stop offset="35%" stopColor="#fff0d3" stopOpacity="0.78" />
                  <stop offset="100%" stopColor="#ffbd72" stopOpacity="0" />
                </radialGradient>
                <linearGradient id="galfold-beam-left" x1="1000" y1="310" x2="0" y2="1060" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#ffe8c7" stopOpacity="0.19" />
                  <stop offset="30%" stopColor="#f4c58e" stopOpacity="0.095" />
                  <stop offset="72%" stopColor="#e9b77f" stopOpacity="0.025" />
                  <stop offset="100%" stopColor="#e9b77f" stopOpacity="0" />
                </linearGradient>
                <linearGradient id="galfold-beam-center" x1="1000" y1="310" x2="620" y2="1450" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#fff0d5" stopOpacity="0.16" />
                  <stop offset="38%" stopColor="#f6c98e" stopOpacity="0.065" />
                  <stop offset="100%" stopColor="#f6c98e" stopOpacity="0" />
                </linearGradient>
                <linearGradient id="galfold-beam-right" x1="1000" y1="310" x2="1500" y2="1400" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#ffe5c0" stopOpacity="0.13" />
                  <stop offset="45%" stopColor="#efbd84" stopOpacity="0.045" />
                  <stop offset="100%" stopColor="#efbd84" stopOpacity="0" />
                </linearGradient>
                <linearGradient id="galfold-beam-far" x1="1000" y1="310" x2="2000" y2="850" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#fff0d8" stopOpacity="0.11" />
                  <stop offset="46%" stopColor="#efc18d" stopOpacity="0.035" />
                  <stop offset="100%" stopColor="#efc18d" stopOpacity="0" />
                </linearGradient>
                <linearGradient id="galfold-diffraction" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#fff2dc" stopOpacity="0" />
                  <stop offset="48%" stopColor="#fff1d7" stopOpacity="0.82" />
                  <stop offset="100%" stopColor="#fff2dc" stopOpacity="0" />
                </linearGradient>
                <linearGradient id="galfold-ghost-glass" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#e8f7f1" stopOpacity="0.25" />
                  <stop offset="42%" stopColor="#a8d7d1" stopOpacity="0.08" />
                  <stop offset="100%" stopColor="#f7c58c" stopOpacity="0.17" />
                </linearGradient>
                <linearGradient id="galfold-ghost-warm" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#fff0d9" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="#e8a96a" stopOpacity="0.08" />
                </linearGradient>
                <filter id="galfold-beam-soften" x="-35%" y="-35%" width="170%" height="170%">
                  <feGaussianBlur stdDeviation="24" />
                </filter>
                <filter id="galfold-ghost-bloom" x="-60%" y="-60%" width="220%" height="220%">
                  <feGaussianBlur stdDeviation="3.5" />
                </filter>
              </defs>

              {/* Wide, low-energy shafts establish the direction of the light. */}
              <path d="M1000 310 L0 650 L0 1240 Z" fill="url(#galfold-beam-left)" filter="url(#galfold-beam-soften)" />
              <path d="M1000 310 L380 1500 L570 1500 Z" fill="url(#galfold-beam-center)" filter="url(#galfold-beam-soften)" />
              <path d="M1000 310 L1330 1500 L1510 1500 Z" fill="url(#galfold-beam-right)" filter="url(#galfold-beam-soften)" />
              <path d="M1000 310 L2000 690 L2000 930 Z" fill="url(#galfold-beam-far)" filter="url(#galfold-beam-soften)" />

              {/* A handful of sharper shafts make the volumetric fan legible. */}
              <g fill="none" strokeLinecap="round">
                <path d="M1000 310 L120 1190" stroke="#ffe8c8" strokeOpacity="0.15" strokeWidth="7" />
                <path d="M1000 310 L510 1480" stroke="#ffe8c8" strokeOpacity="0.12" strokeWidth="5" />
                <path d="M1000 310 L1430 1450" stroke="#ffe8c8" strokeOpacity="0.105" strokeWidth="6" />
                <path d="M1000 310 L1880 860" stroke="#ffe8c8" strokeOpacity="0.09" strokeWidth="5" />
                <path d="M1000 310 L120 1190" stroke="#fff4e2" strokeOpacity="0.2" strokeWidth="1.1" />
                <path d="M1000 310 L510 1480" stroke="#fff4e2" strokeOpacity="0.18" strokeWidth="1" />
                <path d="M1000 310 L1430 1450" stroke="#fff4e2" strokeOpacity="0.16" strokeWidth="1" />
              </g>

              {/* Solar corona and the narrow bright rim visible around the foreground wordmark. */}
              <ellipse cx="1000" cy="310" rx="150" ry="118" fill="url(#galfold-solar-corona)" filter="url(#galfold-beam-soften)" />
              <path
                d="M918 245 A94 82 0 0 1 1087 337"
                fill="none"
                stroke="#ffe8c8"
                strokeOpacity="0.72"
                strokeWidth="2.1"
              />
              <path
                d="M908 238 A108 94 0 0 1 1097 348"
                fill="none"
                stroke="#f4bd7d"
                strokeOpacity="0.23"
                strokeWidth="8"
                filter="url(#galfold-ghost-bloom)"
              />
              <ellipse cx="1000" cy="310" rx="35" ry="28" fill="url(#galfold-solar-core)" />

              {/* A restrained anamorphic diffraction star at the point source. */}
              <g fill="none" stroke="url(#galfold-diffraction)" strokeLinecap="round">
                <path d="M748 310 H1252" strokeWidth="1.7" opacity="0.55" />
                <path d="M1000 165 V454" strokeWidth="1.15" opacity="0.32" />
                <path d="M866 205 L1134 415" strokeWidth="1" opacity="0.22" />
                <path d="M866 415 L1134 205" strokeWidth="0.85" opacity="0.18" />
              </g>

              {/* Polygonal lens ghosts run along the opposite optical axis. */}
              <g className="max-sm:hidden">
                <g transform="translate(866 415)" opacity="0.42">
                  <polygon points="0,-22 20,-11 20,11 0,22 -20,11 -20,-11" fill="url(#galfold-ghost-warm)" stroke="#ffe2bc" strokeOpacity="0.62" strokeWidth="1.2" />
                  <path d="M-10 -10 L0 -16 L12 -8" fill="none" stroke="#fff1dc" strokeOpacity="0.42" strokeWidth="1" />
                </g>
                <g transform="translate(720 520)" opacity="0.34">
                  <polygon points="0,-42 37,-22 37,22 0,42 -37,22 -37,-22" fill="url(#galfold-ghost-glass)" stroke="#bce3d9" strokeOpacity="0.66" strokeWidth="1.5" />
                  <polygon points="0,-25 22,-13 22,13 0,25 -22,13 -22,-13" fill="none" stroke="#f5d6b1" strokeOpacity="0.28" strokeWidth="1" />
                  <path d="M-25 -14 L0 -28 L25 -14" fill="none" stroke="#e8f7f1" strokeOpacity="0.38" strokeWidth="1" />
                </g>
                <g transform="translate(535 650)" opacity="0.3">
                  <polygon points="0,-31 27,-16 27,16 0,31 -27,16 -27,-16" fill="url(#galfold-ghost-glass)" stroke="#d4e9df" strokeOpacity="0.58" strokeWidth="1.25" />
                  <path d="M-15 -9 L0 -18 L16 -9 M0 -18 V18" fill="none" stroke="#fff0d9" strokeOpacity="0.3" strokeWidth="0.9" />
                </g>
                <g transform="translate(365 770)" opacity="0.26">
                  <polygon points="0,-20 18,-10 18,10 0,20 -18,10 -18,-10" fill="url(#galfold-ghost-warm)" stroke="#f8d7b1" strokeOpacity="0.5" strokeWidth="1" />
                </g>
                <g transform="translate(1004 365)" opacity="0.22">
                  <polygon points="0,-14 13,-7 13,7 0,14 -13,7 -13,-7" fill="url(#galfold-ghost-warm)" stroke="#fff0da" strokeOpacity="0.62" strokeWidth="0.9" />
                </g>
              </g>

              {/* A faint optical-axis streak ties the source and internal reflections together. */}
              <path
                d="M1190 275 L250 850"
                fill="none"
                stroke="#d9e8df"
                strokeOpacity="0.13"
                strokeWidth="1.25"
              />
            </svg>
          </div>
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
