import type { CSSProperties } from "react";
import { GALFOLD_V4_WORD_PATH } from "./brandHeroPaths";

type Polarity = "positive" | "negative";

interface MarkProps {
  className?: string;
  size?: number;
  polarity?: Polarity;
}

/** Compact emblem retained for places that use the mark on its own. */
const markSrc = (polarity: Polarity) =>
  polarity === "positive"
    ? "/brand/galfold_mark_white.svg"
    : "/brand/galfold_mark.svg";

export function GalfoldMark({
  className = "",
  size = 24,
  polarity = "positive",
}: MarkProps) {
  return (
    <img
      src={markSrc(polarity)}
      width={Math.round(size * (1851 / 2048))}
      height={size}
      alt=""
      aria-hidden="true"
      draggable={false}
      className={className}
    />
  );
}

interface LockupProps {
  polarity: Polarity;
  width?: number;
  className?: string;
}

/**
 * The small corner lockup uses the complete supplied brand artwork:
 * lettering, analytical star, and descriptor. The large hero title below
 * deliberately uses only the seven letterforms.
 */
export function GalfoldLockup({
  polarity,
  width = 132,
  className = "",
}: LockupProps) {
  const src =
    polarity === "positive"
      ? "/brand/galfold_wordmark_final_white.svg"
      : "/brand/galfold_wordmark_final.svg";

  return (
    <img
      src={src}
      width={width}
      height={Math.round(width * (1086 / 2567))}
      alt="GALFOLD"
      draggable={false}
      className={className}
      data-polarity={polarity}
    />
  );
}

interface DisplayWordmarkProps {
  /** 0 = flat 2D focal plane, 1 = unfolded 3D depth */
  fold: number;
  /** 0..1 initial mount focus reveal */
  reveal: number;
  polarity: Polarity;
  reducedMotion?: boolean;
}

/**
 * The monumental title follows the original kinetic behavior:
 * it resolves from a soft, blurred focus, then GAL and FOLD hinge around
 * their shared optical crease as the fold axis moves from 2D to 3D.
 * Only the seven letterforms are inside these SVG viewBoxes; the star and
 * descriptor remain exclusive to the small corner lockup.
 */
export function GalfoldDisplayWordmark({
  fold,
  reveal,
  polarity,
  reducedMotion = false,
}: DisplayWordmarkProps) {
  const t = reducedMotion ? 1 : Math.max(0, Math.min(1, reveal));
  const hingeDeg = reducedMotion ? 0 : fold * 22;
  const splitPx = reducedMotion ? 0 : fold * 14;
  const echoOffset = reducedMotion ? 0 : fold * 18;
  const echoOpacity = reducedMotion
    ? 0
    : Math.min(0.28, fold * 0.34) * t;
  const focusBlur = reducedMotion ? 0 : (1 - t) * 8;
  const focusSpread = reducedMotion ? 0 : (1 - t) * 18;

  const galStyle: CSSProperties = {
    transformOrigin: "right center",
    transform: reducedMotion
      ? "none"
      : `translate3d(-${splitPx + focusSpread}px, 0, 0) rotateY(${hingeDeg}deg)`,
    backfaceVisibility: "hidden",
    willChange: "transform",
  };

  const foldStyle: CSSProperties = {
    transformOrigin: "left center",
    transform: reducedMotion
      ? "none"
      : `translate3d(${splitPx + focusSpread}px, 0, 0) rotateY(-${hingeDeg}deg)`,
    backfaceVisibility: "hidden",
    willChange: "transform",
  };

  return (
    <div
      className="relative inline-flex items-center justify-center select-none"
      style={{
        width: "min(88vw, 790px)",
        aspectRatio: "2380 / 450",
        perspective: "1100px",
        opacity: t,
        filter:
          focusBlur > 0.05 ? `blur(${focusBlur.toFixed(2)}px)` : undefined,
        transition:
          "opacity 900ms cubic-bezier(0.22,1,0.36,1), filter 900ms cubic-bezier(0.22,1,0.36,1)",
      }}
      data-polarity={polarity}
    >
      {/* Flat 2D echo remains behind the hinged lettering as depth opens. */}
      <svg
        viewBox="90 100 2380 450"
        className="pointer-events-none absolute inset-0 h-full w-full"
        style={{
          color: "var(--accent)",
          opacity: echoOpacity,
          transform: `translate3d(0, ${echoOffset}px, -40px) scaleY(${1 - fold * 0.18})`,
        }}
        aria-hidden="true"
        focusable="false"
      >
        <path d={GALFOLD_V4_WORD_PATH} fill="currentColor" />
      </svg>

      <h1
        className="relative m-0 flex h-full w-full items-center"
        aria-label="GALFOLD"
      >
        <svg
          viewBox="90 100 1060 450"
          className="block h-full w-[44.54%] shrink-0 overflow-visible"
          style={galStyle}
          aria-hidden="true"
          focusable="false"
        >
          <path d={GALFOLD_V4_WORD_PATH} fill="var(--ink)" />
        </svg>

        <svg
          viewBox="1140 100 1320 450"
          className="block h-full w-[55.46%] shrink-0 overflow-visible"
          style={foldStyle}
          aria-hidden="true"
          focusable="false"
        >
          <path d={GALFOLD_V4_WORD_PATH} fill="var(--ink)" />
        </svg>

        {/* Shared optical crease, matching the original fold-axis treatment. */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-[44.12%] top-0 bottom-0 w-px"
          style={{
            background:
              "linear-gradient(180deg, transparent 0%, var(--accent) 24%, var(--accent) 76%, transparent 100%)",
            opacity: 0.32 + fold * 0.62,
            transform: `scaleY(${0.76 + fold * 0.36})`,
          }}
        />
      </h1>
    </div>
  );
}
