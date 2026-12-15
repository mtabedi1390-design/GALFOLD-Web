import type { CSSProperties } from "react";
import { GALFOLD_V4_WORD_PATH } from "./brandHeroPaths";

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

/** Full official artwork is reserved for the compact corner lockup. */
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
  /** 0..1 initial mount reveal */
  reveal: number;
  polarity: Polarity;
  reducedMotion?: boolean;
}

/**
 * Large hero title: only the seven letterforms from the supplied vector.
 *
 * Entrance and scientific unfolding are deliberately separate:
 * - entrance wrappers use a proper eased transition from opposite sides;
 * - inner SVGs hinge around the real GAL | FOLD seam as fold changes;
 * - a restrained flat echo appears behind the lettering as depth opens.
 */
export function GalfoldDisplayWordmark({
  fold,
  reveal,
  polarity,
  reducedMotion = false,
}: DisplayWordmarkProps) {
  const t = reducedMotion ? 1 : Math.max(0, Math.min(1, reveal));
  const f = reducedMotion ? 0 : Math.max(0, Math.min(1, fold));

  const entranceDistanceVw = 2.8 * (1 - t);
  const focusBlur = 8 * (1 - t);
  const hingeDegrees = f * 25;
  const separation = f * 22;
  const echoOffset = f * 15;
  const echoOpacity = reducedMotion ? 0 : f * 0.22 * t;

  const galEntrance: CSSProperties = {
    opacity: t,
    filter: focusBlur > 0.05 ? `blur(${focusBlur.toFixed(2)}px)` : undefined,
    transform: reducedMotion
      ? "none"
      : `translate3d(-${entranceDistanceVw}vw, 0, 0) scale(${0.965 + t * 0.035})`,
    transition: reducedMotion
      ? "none"
      : "opacity 980ms cubic-bezier(0.16,1,0.3,1) 50ms, transform 1280ms cubic-bezier(0.16,1,0.3,1) 50ms, filter 1100ms ease 50ms",
    willChange: "transform, opacity, filter",
    transformStyle: "preserve-3d",
  };

  const foldEntrance: CSSProperties = {
    opacity: t,
    filter: focusBlur > 0.05 ? `blur(${focusBlur.toFixed(2)}px)` : undefined,
    transform: reducedMotion
      ? "none"
      : `translate3d(${entranceDistanceVw}vw, 0, 0) scale(${0.965 + t * 0.035})`,
    transition: reducedMotion
      ? "none"
      : "opacity 1040ms cubic-bezier(0.16,1,0.3,1) 135ms, transform 1320ms cubic-bezier(0.16,1,0.3,1) 135ms, filter 1150ms ease 135ms",
    willChange: "transform, opacity, filter",
    transformStyle: "preserve-3d",
  };

  const galHinge: CSSProperties = {
    transformOrigin: "100% 50%",
    transform: reducedMotion
      ? "none"
      : `translate3d(-${separation}px, 0, 0) rotateY(${hingeDegrees}deg)`,
    backfaceVisibility: "hidden",
  };

  const foldHinge: CSSProperties = {
    transformOrigin: "0% 50%",
    transform: reducedMotion
      ? "none"
      : `translate3d(${separation}px, 0, 0) rotateY(-${hingeDegrees}deg)`,
    backfaceVisibility: "hidden",
  };

  return (
    <div
      className="relative inline-flex items-center justify-center select-none"
      style={{
        width: "min(88vw, 790px)",
        aspectRatio: "2380 / 450",
        perspective: "1250px",
        perspectiveOrigin: "50% 50%",
      }}
      data-polarity={polarity}
      data-fold={f.toFixed(3)}
      data-reveal={t.toFixed(3)}
    >
      {/* The faint 2D projection stays behind the hinged 3D lettering. */}
      <svg
        viewBox="90 100 2380 450"
        className="pointer-events-none absolute inset-0 h-full w-full"
        style={{
          color: "var(--accent)",
          opacity: echoOpacity,
          transform: `translate3d(0, ${echoOffset}px, -32px) scaleY(${1 - f * 0.12})`,
        }}
        aria-hidden="true"
        focusable="false"
      >
        <path d={GALFOLD_V4_WORD_PATH} fill="currentColor" />
      </svg>

      <h1
        className="relative m-0 flex h-full w-full items-center"
        style={{ transformStyle: "preserve-3d" }}
        aria-label="GALFOLD"
      >
        <div
          className="relative block h-full w-[44.54%] shrink-0"
          style={galEntrance}
        >
          <svg
            viewBox="90 100 1060 450"
            className="block h-full w-full overflow-visible"
            style={galHinge}
            aria-hidden="true"
            focusable="false"
          >
            <path d={GALFOLD_V4_WORD_PATH} fill="var(--ink)" />
          </svg>
        </div>

        <div
          className="relative block h-full w-[55.46%] shrink-0"
          style={foldEntrance}
        >
          <svg
            viewBox="1140 100 1320 450"
            className="block h-full w-full overflow-visible"
            style={foldHinge}
            aria-hidden="true"
            focusable="false"
          >
            <path d={GALFOLD_V4_WORD_PATH} fill="var(--ink)" />
          </svg>
        </div>

        {/* The fold crease stays fixed at the true split between GAL and FOLD. */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-[44.54%] top-0 bottom-0 w-px"
          style={{
            background:
              "linear-gradient(180deg, transparent 0%, var(--accent) 24%, var(--accent) 76%, transparent 100%)",
            opacity: 0.22 + f * 0.68,
            transform: `scaleY(${0.72 + f * 0.38})`,
          }}
        />
      </h1>
    </div>
  );
}
