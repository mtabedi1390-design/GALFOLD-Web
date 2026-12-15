import type { CSSProperties } from "react";
import { GALFOLD_V4_WORD_PATH } from "./brandHeroPaths";

type Polarity = "positive" | "negative";

interface MarkProps {
  className?: string;
  size?: number;
  polarity?: Polarity;
}

/** Kept for non-homepage uses; the homepage itself uses lettering only. */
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
 * The navigation uses only the seven GALFOLD letterforms from the user's
 * v4 final artwork. No emblem, subtitle, or star is included.
 */
export function GalfoldLockup({
  polarity,
  width = 160,
  className = "",
}: LockupProps) {
  return (
    <svg
      viewBox="90 100 2380 450"
      width={width}
      height={Math.round(width * (450 / 2380))}
      role="img"
      aria-label="GALFOLD"
      focusable="false"
      className={className}
      data-polarity={polarity}
    >
      <path d={GALFOLD_V4_WORD_PATH} fill="var(--ink)" fillRule="nonzero" />
    </svg>
  );
}

interface DisplayWordmarkProps {
  /** 0 = closed 2D focal plane, 1 = unfolded 3D depth */
  fold: number;
  /** 0..1 initial reveal */
  reveal: number;
  polarity: Polarity;
  reducedMotion?: boolean;
}

/**
 * Homepage word-only treatment from the exact v4 artwork.
 * GAL and FOLD have their own vector viewBoxes and open from opposite sides.
 * The crop excludes the separate decorative star and the lower descriptor.
 */
export function GalfoldDisplayWordmark({
  fold,
  reveal,
  polarity,
  reducedMotion = false,
}: DisplayWordmarkProps) {
  const t = reducedMotion ? 1 : Math.max(0, Math.min(1, reveal));
  const travel = reducedMotion ? 0 : (1 - t) * 76 + fold * 11;
  const blur = reducedMotion ? 0 : (1 - t) * 8;
  const color = "var(--ink)";

  const galStyle: CSSProperties = {
    color,
    opacity: t,
    filter: blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : undefined,
    transformOrigin: "100% 50%",
    transform: reducedMotion
      ? "none"
      : `translate3d(-${travel}px, 0, 0) rotateY(${(1 - t) * 13 + fold * 2}deg) scale(${0.96 + t * 0.04})`,
    transition: reducedMotion
      ? "none"
      : "opacity 1050ms cubic-bezier(0.16,1,0.3,1) 60ms, transform 1450ms cubic-bezier(0.16,1,0.3,1) 60ms, filter 1200ms ease 60ms",
    backfaceVisibility: "hidden",
  };

  const foldStyle: CSSProperties = {
    color,
    opacity: t,
    filter: blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : undefined,
    transformOrigin: "0% 50%",
    transform: reducedMotion
      ? "none"
      : `translate3d(${travel}px, 0, 0) rotateY(-${(1 - t) * 13 + fold * 2}deg) scale(${0.96 + t * 0.04})`,
    transition: reducedMotion
      ? "none"
      : "opacity 1120ms cubic-bezier(0.16,1,0.3,1) 130ms, transform 1530ms cubic-bezier(0.16,1,0.3,1) 130ms, filter 1280ms ease 130ms",
    backfaceVisibility: "hidden",
  };

  return (
    <div
      className="relative inline-flex w-full items-center justify-center select-none"
      style={{
        width: "min(88vw, 790px)",
        aspectRatio: "2380 / 450",
        perspective: "1400px",
        overflow: "visible",
      }}
      data-polarity={polarity}
    >
      <h1
        className="m-0 flex w-full items-center"
        aria-label="GALFOLD"
      >
        <svg
          viewBox="90 100 1060 450"
          className="block h-auto w-[44.54%] shrink-0 overflow-visible"
          style={galStyle}
          aria-hidden="true"
          focusable="false"
        >
          <path d={GALFOLD_V4_WORD_PATH} fill="currentColor" />
        </svg>

        <svg
          viewBox="1140 100 1320 450"
          className="block h-auto w-[55.46%] shrink-0 overflow-visible"
          style={foldStyle}
          aria-hidden="true"
          focusable="false"
        >
          <path d={GALFOLD_V4_WORD_PATH} fill="currentColor" />
        </svg>
      </h1>
    </div>
  );
}
