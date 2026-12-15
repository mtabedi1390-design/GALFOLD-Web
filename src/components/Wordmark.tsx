import type { CSSProperties } from "react";
import { GALFOLD_HERO_PATHS } from "./brandHeroPaths";

type Polarity = "positive" | "negative";

interface MarkProps {
  className?: string;
  size?: number;
  polarity?: Polarity;
}

const markSrc = (polarity: Polarity) =>
  polarity === "positive"
    ? "/brand/galfold_mark_white.svg"
    : "/brand/galfold_mark.svg";

const wordmarkSrc = (polarity: Polarity) =>
  polarity === "positive"
    ? "/brand/galfold_wordmark_final_white.svg"
    : "/brand/galfold_wordmark_final.svg";

/** Official compact symbol used in navigation and the mobile index. */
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

/** Compact official wordmark used in the persistent navigation. */
export function GalfoldLockup({
  polarity,
  width = 160,
  className = "",
}: LockupProps) {
  return (
    <img
      src={wordmarkSrc(polarity)}
      width={width}
      height={Math.round(width * (694 / 1924))}
      alt="GALFOLD — Probabilistic 3D Inference"
      draggable={false}
      className={className}
    />
  );
}

interface DisplayWordmarkProps {
  /** 0 = flat 2D focal plane, 1 = unfolded 3D depth */
  fold: number;
  /** 0..1 initial mount reveal */
  reveal: number;
  polarity: Polarity;
  reducedMotion?: boolean;
}

/**
 * Primary homepage lockup, rebuilt from the supplied brand-sheet artwork.
 * The lower specimen row is intentionally excluded. GAL and FOLD are
 * separate vector groups, so they enter from their own sides rather than
 * being split at the midpoint of the full logo.
 */
export function GalfoldDisplayWordmark({
  fold,
  reveal,
  polarity,
  reducedMotion = false,
}: DisplayWordmarkProps) {
  const t = reducedMotion ? 1 : reveal;
  const outward = reducedMotion ? 0 : (1 - t) * 66 + fold * 3.5;
  const blur = reducedMotion ? 0 : (1 - t) * 7;

  const markStyle: CSSProperties = {
    opacity: t,
    filter: blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : undefined,
    transform: reducedMotion
      ? "none"
      : `translate3d(${(1 - t) * -13}px, ${(1 - t) * -5}px, 0) scale(${0.94 + t * 0.06})`,
    transition: reducedMotion
      ? "none"
      : "opacity 1050ms cubic-bezier(0.16,1,0.3,1), transform 1250ms cubic-bezier(0.16,1,0.3,1), filter 1100ms ease",
  };

  const galStyle: CSSProperties = {
    opacity: t,
    filter: blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : undefined,
    transformOrigin: "100% 50%",
    transform: reducedMotion
      ? "none"
      : `translate3d(-${outward}px, 0, 0) rotateY(${(1 - t) * 11 + fold * 1.4}deg) scale(${0.965 + t * 0.035})`,
    transition: reducedMotion
      ? "none"
      : "opacity 980ms cubic-bezier(0.16,1,0.3,1) 80ms, transform 1280ms cubic-bezier(0.16,1,0.3,1) 80ms, filter 1100ms ease 80ms",
    backfaceVisibility: "hidden",
  };

  const foldStyle: CSSProperties = {
    opacity: t,
    filter: blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : undefined,
    transformOrigin: "0% 50%",
    transform: reducedMotion
      ? "none"
      : `translate3d(${outward}px, 0, 0) rotateY(-${(1 - t) * 11 + fold * 1.4}deg) scale(${0.965 + t * 0.035})`,
    transition: reducedMotion
      ? "none"
      : "opacity 1040ms cubic-bezier(0.16,1,0.3,1) 145ms, transform 1320ms cubic-bezier(0.16,1,0.3,1) 145ms, filter 1150ms ease 145ms",
    backfaceVisibility: "hidden",
  };

  const taglineStyle: CSSProperties = {
    opacity: t,
    filter: blur > 0.05 ? `blur(${(blur * 0.7).toFixed(2)}px)` : undefined,
    transform: reducedMotion ? "none" : `translate3d(0, ${(1 - t) * 12}px, 0)`,
    transition: reducedMotion
      ? "none"
      : "opacity 1050ms cubic-bezier(0.16,1,0.3,1) 430ms, transform 1150ms cubic-bezier(0.16,1,0.3,1) 430ms, filter 1000ms ease 430ms",
  };

  return (
    <div
      className="relative inline-flex w-full items-center justify-center select-none"
      style={{ width: "min(86vw, 760px)", perspective: "1300px" }}
    >
      <h1
        className="m-0 flex w-full items-center"
        aria-label="GALFOLD — Probabilistic 3D Inference"
        data-polarity={polarity}
      >
        <svg
          viewBox="0 0 320 350"
          className="block h-auto w-[24.5%] shrink-0"
          style={{ color: "var(--ink)", ...markStyle }}
          aria-hidden="true"
          focusable="false"
        >
          <path d={GALFOLD_HERO_PATHS.mark_ink} fill="currentColor" fillRule="evenodd" />
          <path d={GALFOLD_HERO_PATHS.mark_accent} fill="var(--accent)" fillRule="evenodd" />
        </svg>

        <div className="ml-[3.05%] min-w-0 flex-1">
          <div className="flex w-full items-center">
            <svg
              viewBox="0 0 436 235"
              className="block h-auto w-[46.1%] shrink-0 overflow-visible"
              style={{ color: "var(--ink)", ...galStyle }}
              aria-hidden="true"
              focusable="false"
            >
              <path d={GALFOLD_HERO_PATHS.gal_ink} fill="currentColor" fillRule="evenodd" />
            </svg>
            <svg
              viewBox="0 0 510 235"
              className="block h-auto w-[53.9%] shrink-0 overflow-visible"
              style={{ color: "var(--ink)", ...foldStyle }}
              aria-hidden="true"
              focusable="false"
            >
              <path d={GALFOLD_HERO_PATHS.fold_ink} fill="currentColor" fillRule="evenodd" />
            </svg>
          </div>

          <svg
            viewBox="0 0 955 48"
            className="mt-[1.27%] ml-[-0.5%] block h-auto w-[101%]"
            style={{ color: "var(--ink)", ...taglineStyle }}
            aria-hidden="true"
            focusable="false"
          >
            <path d={GALFOLD_HERO_PATHS.tagline_ink} fill="currentColor" fillRule="evenodd" />
          </svg>
        </div>
      </h1>
    </div>
  );
}
