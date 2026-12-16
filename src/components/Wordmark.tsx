import { useId, type CSSProperties } from "react";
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
 * - each segment is clipped to its own non-overlapping SVG viewport.
 */
export function GalfoldDisplayWordmark({
  fold,
  reveal,
  polarity,
  reducedMotion = false,
}: DisplayWordmarkProps) {
  const t = reducedMotion ? 1 : Math.max(0, Math.min(1, reveal));
  const f = reducedMotion ? 0 : Math.max(0, Math.min(1, fold));

  // The original GALFOLD entrance: the two halves travel inward from
  // opposite sides, then settle into a single optical plane.
  const outward = reducedMotion ? 0 : (1 - t) * 66 + f * 9;
  const hingeDegrees = reducedMotion ? 0 : (1 - t) * 11 + f * 3.5;
  const scale = 0.965 + t * 0.035;
  const blur = reducedMotion ? 0 : (1 - t) * 7;

  const reactId = useId().replace(/:/g, "");
  const maskId = `galfold-word-mask-${reactId}`;
  const shineId = `galfold-word-shine-${reactId}`;

  const galStyle: CSSProperties = {
    opacity: t,
    filter: blur > 0.05
      ? `blur(${blur.toFixed(2)}px) drop-shadow(0 5px 12px rgba(0,0,0,0.16))`
      : "drop-shadow(0 5px 12px rgba(0,0,0,0.16))",
    transformOrigin: "100% 50%",
    transform: reducedMotion
      ? "none"
      : `translate3d(-${outward}px, 0, ${f * 18}px) rotateY(${hingeDegrees}deg) scale(${scale})`,
    transition: reducedMotion
      ? "none"
      : "opacity 980ms cubic-bezier(0.16,1,0.3,1) 80ms, transform 1280ms cubic-bezier(0.16,1,0.3,1) 80ms, filter 1100ms ease 80ms",
    willChange: "transform, opacity, filter",
    backfaceVisibility: "hidden",
  };

  const foldStyle: CSSProperties = {
    opacity: t,
    filter: blur > 0.05
      ? `blur(${blur.toFixed(2)}px) drop-shadow(0 5px 12px rgba(0,0,0,0.16))`
      : "drop-shadow(0 5px 12px rgba(0,0,0,0.16))",
    transformOrigin: "0% 50%",
    transform: reducedMotion
      ? "none"
      : `translate3d(${outward}px, 0, ${f * 18}px) rotateY(-${hingeDegrees}deg) scale(${scale})`,
    transition: reducedMotion
      ? "none"
      : "opacity 1040ms cubic-bezier(0.16,1,0.3,1) 145ms, transform 1320ms cubic-bezier(0.16,1,0.3,1) 145ms, filter 1150ms ease 145ms",
    willChange: "transform, opacity, filter",
    backfaceVisibility: "hidden",
  };

  return (
    <div
      className="relative isolate inline-flex items-center justify-center select-none"
      style={{
        width: "min(88vw, 790px)",
        aspectRatio: "2380 / 450",
        perspective: "1300px",
        perspectiveOrigin: "50% 50%",
      }}
      data-polarity={polarity}
      data-fold={f.toFixed(3)}
      data-reveal={t.toFixed(3)}
      data-galfold-wordmark=""
    >
      {/* The original faint 2D sky-plane echo remains behind the hinged letters. */}
      <svg
        viewBox="90 100 2380 450"
        className="pointer-events-none absolute inset-0 h-full w-full"
        style={{
          color: "var(--accent)",
          opacity: reducedMotion ? 0 : f * 0.22 * t,
          transform: `translate3d(0, ${f * 15}px, -32px) scaleY(${1 - f * 0.12})`,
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
          className="relative block h-full shrink-0"
          style={{ width: `${(1055 / 2380) * 100}%` }}
        >
          <svg
            viewBox="90 100 1055 450"
            className="block h-full w-full overflow-hidden"
            style={galStyle}
            aria-hidden="true"
            focusable="false"
          >
            <path d={GALFOLD_V4_WORD_PATH} fill="var(--ink)" />
          </svg>
        </div>

        <div
          className="relative block h-full shrink-0"
          style={{ width: `${(1325 / 2380) * 100}%` }}
        >
          <svg
            viewBox="1145 100 1325 450"
            className="block h-full w-full overflow-hidden"
            style={foldStyle}
            data-galfold-final-panel=""
            aria-hidden="true"
            focusable="false"
          >
            <path d={GALFOLD_V4_WORD_PATH} fill="var(--ink)" />
          </svg>
        </div>

        {/* A single optical seam makes the two panels read as one instrument. */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 bottom-0 w-px"
          style={{
            left: `${(1055 / 2380) * 100}%`,
            background:
              "linear-gradient(180deg, transparent 0%, var(--accent) 24%, var(--accent) 76%, transparent 100%)",
            opacity: 0.2 + f * 0.72,
            transform: `scaleY(${0.72 + f * 0.38})`,
            filter: f > 0.04 ? `drop-shadow(0 0 ${3 + f * 8}px var(--accent))` : undefined,
          }}
        />
      </h1>

      {/* One narrow light pass, masked to the exact letter silhouettes.
          It adds a premium optical reveal without rendering a second wordmark. */}
      {!reducedMotion && (
        <svg
          viewBox="90 100 2380 450"
          className="pointer-events-none absolute inset-0 z-10 h-full w-full"
          style={{ opacity: t * 0.82 }}
          aria-hidden="true"
          focusable="false"
        >
          <defs>
            <mask
              id={maskId}
              maskUnits="userSpaceOnUse"
              x="90"
              y="100"
              width="2380"
              height="450"
            >
              <path d={GALFOLD_V4_WORD_PATH} fill="#fff" />
            </mask>
            <linearGradient id={shineId} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#fff" stopOpacity="0" />
              <stop offset="34%" stopColor="var(--accent)" stopOpacity="0.08" />
              <stop offset="52%" stopColor="#fff" stopOpacity="0.58" />
              <stop offset="66%" stopColor="var(--accent)" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#fff" stopOpacity="0" />
            </linearGradient>
          </defs>
          <rect
            x="-760"
            y="70"
            width="700"
            height="520"
            fill={`url(#${shineId})`}
            mask={`url(#${maskId})`}
          >
            <animate
              attributeName="x"
              from="-760"
              to="2500"
              dur="2.15s"
              begin="0.86s"
              fill="freeze"
            />
          </rect>
        </svg>
      )}
    </div>
  );
}
