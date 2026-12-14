import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowDown, Minus, Pause, Play, Plus, RotateCcw } from "lucide-react";
import {
  DualProjectionSculpture,
  type SculptureControls,
} from "./DualProjectionSculpture";
import { GalfoldBlackletterWordmark } from "./Wordmark";

interface ApertureHeroProps {
  polarity: "positive" | "negative";
  onTogglePolarity: () => void;
  reducedMotion: boolean;
}

const VIEWPOINTS = [
  { angle: 0, code: "00°", label: "Wordmark" },
  { angle: 45, code: "45°", label: "Transit" },
  { angle: 90, code: "90°", label: "Cartwheel" },
] as const;

const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

export function ApertureHero({
  polarity,
  onTogglePolarity,
  reducedMotion,
}: ApertureHeroProps) {
  const controlsRef = useRef<SculptureControls>({
    beta: 0,
    tilt: 0,
    playing: false,
    dir: 1,
    dist: 122,
    mono: false,
  });

  const tweenRef = useRef<{
    from: number;
    to: number;
    tiltFrom: number;
    t0: number;
    dur: number;
  } | null>(null);

  const dragRef = useRef<{ active: boolean; x: number; y: number }>({
    active: false,
    x: 0,
    y: 0,
  });

  const [betaRead, setBetaRead] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [mono, setMono] = useState(false);
  const [loadPct, setLoadPct] = useState(0);
  const [ready, setReady] = useState(false);

  // Smooth tween loop for viewpoint buttons
  useEffect(() => {
    let raf = 0;
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const tw = tweenRef.current;
      if (!tw) return;
      const t = Math.min(1, (now - tw.t0) / tw.dur);
      const e = easeInOutCubic(t);
      controlsRef.current.beta = tw.from + (tw.to - tw.from) * e;
      controlsRef.current.tilt = tw.tiltFrom * (1 - e);
      if (t >= 1) tweenRef.current = null;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Briefly pause at 0 deg custom wordmark on arrival, then begin a serene continuous sweep unless reduced-motion
  useEffect(() => {
    if (!ready || reducedMotion) return;
    const timer = window.setTimeout(() => {
      controlsRef.current.playing = true;
      setPlaying(true);
    }, 2400);
    return () => window.clearTimeout(timer);
  }, [ready, reducedMotion]);

  const tweenTo = useCallback((targetDeg: number) => {
    controlsRef.current.playing = false;
    setPlaying(false);
    const from = controlsRef.current.beta;
    const dur = Math.max(700, Math.min(2000, Math.abs(targetDeg - from) * 24));
    tweenRef.current = {
      from,
      to: targetDeg,
      tiltFrom: controlsRef.current.tilt,
      t0: performance.now(),
      dur,
    };
  }, []);

  const togglePlay = useCallback(() => {
    tweenRef.current = null;
    const next = !controlsRef.current.playing;
    controlsRef.current.playing = next;
    setPlaying(next);
  }, []);

  const toggleMono = useCallback(() => {
    const next = !controlsRef.current.mono;
    controlsRef.current.mono = next;
    setMono(next);
  }, []);

  const adjustZoom = useCallback((factor: number) => {
    controlsRef.current.dist = Math.max(
      76,
      Math.min(210, controlsRef.current.dist * factor)
    );
  }, []);

  const handleLoadProgress = useCallback((pct: number, isReady: boolean) => {
    setLoadPct(pct);
    if (isReady) setReady(true);
  }, []);

  const absBeta = Math.abs(betaRead);
  const nearestView =
    absBeta < 12 ? 0 : Math.abs(absBeta - 45) < 15 ? 45 : absBeta > 76 ? 90 : null;

  const orientationCaption =
    absBeta < 15
      ? "View A · Custom Blackletter Identity (0°)"
      : absBeta > 75
        ? "View B · Cartwheel-Inspired Ring Structure (90°)"
        : "Intermediate 3D Volume · Rigid Rotation";

  return (
    <section
      id="aperture"
      className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden pt-16"
      aria-label="GALFOLD Dual-Projection Opening Sculpture"
    >
      {/* Interactive 3D 220,000-particle rigid-rotation stage */}
      <div
        className="absolute inset-0 z-0 cursor-grab active:cursor-grabbing"
        onPointerDown={(e) => {
          const el = e.target as HTMLElement;
          if (el.closest("button, a, input")) return;
          tweenRef.current = null;
          controlsRef.current.playing = false;
          setPlaying(false);
          dragRef.current = { active: true, x: e.clientX, y: e.clientY };
        }}
        onPointerMove={(e) => {
          if (!dragRef.current.active) return;
          const dx = e.clientX - dragRef.current.x;
          const dy = e.clientY - dragRef.current.y;
          dragRef.current.x = e.clientX;
          dragRef.current.y = e.clientY;
          controlsRef.current.beta = Math.max(
            -90,
            Math.min(90, controlsRef.current.beta + dx * 0.18)
          );
          controlsRef.current.tilt = Math.max(
            -16,
            Math.min(16, controlsRef.current.tilt + dy * 0.11)
          );
        }}
        onPointerUp={() => {
          dragRef.current.active = false;
        }}
        onPointerLeave={() => {
          dragRef.current.active = false;
        }}
      >
        <DualProjectionSculpture
          controlsRef={controlsRef}
          polarity={polarity}
          reducedMotion={reducedMotion}
          onBetaReadout={setBetaRead}
          onLoadProgress={handleLoadProgress}
        />
      </div>

      {/* Subtle top & bottom gradient scrims so copy reads effortlessly while preserving the central particle field */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-10 h-52"
        style={{
          background:
            "linear-gradient(180deg, rgba(var(--bg-rgb), 0.92) 0%, rgba(var(--bg-rgb), 0.52) 55%, transparent 100%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-60"
        style={{
          background:
            "linear-gradient(0deg, rgba(var(--bg-rgb), 0.96) 0%, rgba(var(--bg-rgb), 0.72) 55%, transparent 100%)",
        }}
      />

      {/* Top Masthead Identity Lockup */}
      <div className="pointer-events-none relative z-20 mx-auto w-full max-w-[1380px] px-5 pt-6 sm:px-8 lg:px-14 xl:pl-24">
        <div className="flex flex-wrap items-baseline justify-between gap-3 hairline-b pb-3 font-telemetry text-[10px] uppercase tracking-[0.18em] text-[var(--ink-muted)]">
          <span>Independent Computational Astrophysics Initiative</span>
          <span>
            {ready
              ? "220,000 Fixed Particles · Rigid Rotation Only"
              : `Streaming Particle Cloud · ${loadPct}%`}
          </span>
        </div>

        <div className="mt-5 flex flex-col items-start justify-between gap-4 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <GalfoldBlackletterWordmark
              className="h-auto w-[230px] text-[var(--ink)] sm:w-[290px]"
              label="GALFOLD Custom Blackletter Masthead"
            />
            <p className="mt-2.5 max-w-xl font-serif text-[clamp(1.35rem,2.4vw,1.95rem)] italic leading-snug text-[var(--ink)]">
              Every galaxy observed in the sky has lost its depth dimension.
            </p>
          </div>

          <p className="max-w-md text-[13.5px] leading-relaxed text-[var(--ink-secondary)]">
            One static three-dimensional cloud below encodes two exact orthogonal
            views: our Blackletter identity at{" "}
            <span className="font-mono text-[12px] text-[var(--ink)]">0°</span> and an
            asymmetrical Cartwheel-inspired ring structure at{" "}
            <span className="font-mono text-[12px] text-[var(--ink)]">90°</span>. No
            morphing, no crossfading—only rotation.
          </p>
        </div>
      </div>

      {/* Right-edge Vertical Angle Scale (clean tabular telemetry) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-5 top-1/2 z-20 hidden -translate-y-1/2 flex-col items-end gap-2 lg:flex xl:right-10"
      >
        <div className="relative h-44 w-px bg-[var(--rule-strong)]">
          <span
            className="absolute -right-[3px] h-[7px] w-[7px] -translate-y-1/2 rotate-45 bg-[var(--accent)] transition-[top] duration-75"
            style={{ top: `${((betaRead + 90) / 180) * 100}%` }}
          />
        </div>
        <span className="font-telemetry text-[10px] text-[var(--accent)]">
          {betaRead >= 0 ? "+" : "−"}
          {Math.abs(betaRead).toFixed(1)}°
        </span>
      </div>

      {/* Bottom Sculpture Controls & Monograph Entry */}
      <div className="pointer-events-auto relative z-20 mx-auto w-full max-w-[1380px] px-5 pb-6 sm:px-8 lg:px-14 xl:pl-24">
        <div className="flex flex-col gap-4 hairline-t pt-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="font-telemetry text-[10px] uppercase tracking-[0.15em] text-[var(--accent)]">
              {orientationCaption}
            </div>
            <div className="font-telemetry text-[9.5px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
              Artistic dual-projection geometry · Drag to rotate
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Viewpoint presets */}
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Sculpture projection angles">
              {VIEWPOINTS.map((vp) => {
                const active = nearestView === vp.angle;
                return (
                  <button
                    key={vp.angle}
                    type="button"
                    onClick={() => tweenTo(vp.angle)}
                    className="whitespace-nowrap shrink-0 px-3 py-1.5 font-telemetry text-[10px] uppercase tracking-[0.14em] transition-colors cursor-pointer focus-visible:outline-1 focus-visible:outline-[var(--accent)]"
                    style={{
                      border: active ? "1px solid var(--accent)" : "1px solid var(--rule-strong)",
                      backgroundColor: active ? "var(--accent)" : "var(--surface-veil)",
                      color: active ? "var(--bg)" : "var(--ink)",
                    }}
                  >
                    {vp.code} · {vp.label}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={togglePlay}
                aria-label={playing ? "Pause sculpture rotation" : "Play sculpture rotation"}
                className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 border border-[var(--rule-strong)] bg-[var(--surface-veil)] px-3 py-1.5 font-telemetry text-[10px] uppercase tracking-[0.14em] text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer transition-colors"
              >
                {playing ? <Pause size={11} /> : <Play size={11} />}
                <span>{playing ? "Pause" : "Rotate"}</span>
              </button>

              <button
                type="button"
                onClick={toggleMono}
                aria-pressed={mono}
                className="whitespace-nowrap shrink-0 border px-2.5 py-1.5 font-telemetry text-[10px] uppercase tracking-[0.14em] cursor-pointer transition-colors"
                style={{
                  borderColor: mono ? "var(--accent)" : "var(--rule-strong)",
                  backgroundColor: mono ? "var(--accent-soft)" : "var(--surface-veil)",
                  color: mono ? "var(--accent)" : "var(--ink-secondary)",
                }}
              >
                Mono
              </button>

              <div className="hidden sm:inline-flex items-center border border-[var(--rule-strong)] bg-[var(--surface-veil)]">
                <button
                  type="button"
                  onClick={() => adjustZoom(0.88)}
                  aria-label="Zoom in"
                  className="p-1.5 text-[var(--ink-secondary)] hover:text-[var(--ink)] cursor-pointer"
                >
                  <Plus size={12} />
                </button>
                <button
                  type="button"
                  onClick={() => adjustZoom(1.14)}
                  aria-label="Zoom out"
                  className="border-l border-[var(--rule)] p-1.5 text-[var(--ink-secondary)] hover:text-[var(--ink)] cursor-pointer"
                >
                  <Minus size={12} />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    controlsRef.current.dist = 122;
                    tweenTo(0);
                  }}
                  aria-label="Reset viewpoint"
                  title="Reset viewpoint"
                  className="border-l border-[var(--rule)] p-1.5 text-[var(--ink-secondary)] hover:text-[var(--accent)] cursor-pointer"
                >
                  <RotateCcw size={12} />
                </button>
              </div>
            </div>

            {/* Plate Polarity Switch + Scroll CTA */}
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={onTogglePolarity}
                title="Switch between Positive Dark Observatory and Negative Archival Glass Plate (Key: P)"
                className="whitespace-nowrap shrink-0 border border-[var(--rule-strong)] bg-[var(--surface-veil)] px-3 py-1.5 font-telemetry text-[10px] uppercase tracking-[0.14em] text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer transition-colors"
              >
                Plate: {polarity === "positive" ? "Positive Dark" : "Negative Archival"}
              </button>

              <a
                href="#projection"
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById("projection")?.scrollIntoView({ behavior: "smooth" });
                }}
                className="hidden md:inline-flex items-center gap-2 whitespace-nowrap shrink-0 font-telemetry text-[10.5px] uppercase tracking-[0.16em] text-[var(--accent)] hover:text-[var(--ink)] transition-colors"
              >
                <span>Read Monograph</span>
                <ArrowDown size={13} strokeWidth={1.6} />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
