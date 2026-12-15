interface MarkProps {
  className?: string;
  size?: number;
}

/** Bespoke GALFOLD monogram: 2D glass plate, inclined elliptical disk, and pierced z_los axis */
export function GalfoldMark({ className = "", size = 24 }: MarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* 2D sky-plane plate frame */}
      <rect
        x="3.5"
        y="3.5"
        width="25"
        height="25"
        stroke="currentColor"
        strokeWidth="1"
        strokeOpacity="0.45"
      />
      {/* Projected 2D ellipse */}
      <ellipse
        cx="16"
        cy="16"
        rx="10.5"
        ry="4.2"
        transform="rotate(-24 16 16)"
        stroke="currentColor"
        strokeWidth="1.25"
      />
      {/* Unfolded orthogonal meridian half-arc */}
      <path
        d="M 16 5.5 A 10.5 10.5 0 0 1 16 26.5"
        stroke="currentColor"
        strokeWidth="0.9"
        strokeOpacity="0.4"
        strokeDasharray="2 2"
      />
      {/* Folded line-of-sight axis */}
      <line
        x1="16"
        y1="1.5"
        x2="16"
        y2="30.5"
        stroke="var(--accent)"
        strokeWidth="1.15"
      />
      {/* Nucleus point */}
      <circle cx="16" cy="16" r="1.65" fill="var(--accent)" />
    </svg>
  );
}

interface DisplayWordmarkProps {
  /** 0 = flat 2D focal plane, 1 = unfolded 3D depth */
  fold: number;
  /** 0..1 initial mount focus reveal */
  reveal: number;
}

/**
 * Monumental kinetic wordmark whose two halves ("GAL" | "FOLD") subtly hinge
 * off a shared optical crease as the galaxy unfolds along z_los, leaving a
 * faint projected 2D echo on the focal plane.
 */
export function GalfoldDisplayWordmark({ fold, reveal }: DisplayWordmarkProps) {
  const hingeDeg = fold * 22;
  const splitPx = fold * 14;
  const echoOffset = fold * 18;
  const echoOpacity = Math.min(0.28, fold * 0.34) * reveal;
  const focusBlur = (1 - reveal) * 8;
  const focusSpread = (1 - reveal) * 18;

  return (
    <div
      className="relative inline-flex items-center justify-center select-none"
      style={{
        perspective: "1100px",
        opacity: reveal,
        filter: focusBlur > 0.05 ? `blur(${focusBlur.toFixed(2)}px)` : undefined,
        transition: "opacity 900ms cubic-bezier(0.22,1,0.36,1), filter 900ms cubic-bezier(0.22,1,0.36,1)",
      }}
      aria-label="GALFOLD"
    >
      {/* Projected 2D focal-plane echo (stays flat behind as text unfolds) */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center font-display uppercase leading-none text-[clamp(3.4rem,10.8vw,9.6rem)] tracking-[0.14em]"
        style={{
          color: "var(--accent)",
          opacity: echoOpacity,
          transform: `translate3d(0, ${echoOffset}px, -40px) scaleY(${1 - fold * 0.18})`,
        }}
      >
        <span className="-mr-[0.14em]">GAL</span>
        <span className="mx-[0.1em] inline-block w-px" />
        <span className="-mr-[0.14em]">FOLD</span>
      </span>

      {/* Primary hinged wordmark (tracking overhang cancelled for exact optical symmetry) */}
      <h1 className="relative m-0 flex items-center font-display uppercase leading-[0.88] text-[clamp(3.4rem,10.8vw,9.6rem)] tracking-[0.14em] text-[var(--ink)]">
        <span
          className="inline-block -mr-[0.14em] will-change-transform"
          style={{
            transformOrigin: "right center",
            transform: `translate3d(${-(splitPx + focusSpread)}px, 0, 0) rotateY(${hingeDeg}deg)`,
          }}
        >
          GAL
        </span>

        {/* Central optical fold crease */}
        <span
          aria-hidden="true"
          className="relative mx-[0.1em] inline-block w-px self-stretch"
          style={{
            background:
              "linear-gradient(180deg, transparent 0%, var(--accent) 24%, var(--accent) 76%, transparent 100%)",
            opacity: 0.32 + fold * 0.62,
            transform: `scaleY(${0.76 + fold * 0.36})`,
          }}
        />

        <span
          className="inline-block -mr-[0.14em] will-change-transform"
          style={{
            transformOrigin: "left center",
            transform: `translate3d(${splitPx + focusSpread}px, 0, 0) rotateY(${-hingeDeg}deg)`,
          }}
        >
          FOLD
        </span>
      </h1>
    </div>
  );
}
