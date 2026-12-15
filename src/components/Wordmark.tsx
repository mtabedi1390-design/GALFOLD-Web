import type { CSSProperties } from "react";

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

/** Official GALFOLD symbol, with a theme-aware ink treatment. */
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

/** Complete official wordmark and its "PROBABILISTIC 3D INFERENCE" signature. */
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
  /** 0..1 initial mount focus reveal */
  reveal: number;
  polarity: Polarity;
  reducedMotion?: boolean;
}

/**
 * Official vector wordmark with the original kinetic fold restored:
 * GAL and FOLD hinge away from the central line-of-sight axis while a faint
 * projected echo remains on the 2D focal plane behind them.
 */
export function GalfoldDisplayWordmark({
  fold,
  reveal,
  polarity,
  reducedMotion = false,
}: DisplayWordmarkProps) {
  const motionFold = reducedMotion ? 0 : fold;
  const hingeDeg = motionFold * 18;
  const splitPx = motionFold * 10;
  const echoOffset = motionFold * 14;
  const echoOpacity = reducedMotion ? 0 : Math.min(0.24, motionFold * 0.3) * reveal;
  const focusBlur = (1 - reveal) * 8;
  const compression = 1 - motionFold * 0.06;
  const src = wordmarkSrc(polarity);

  const imageStyle: CSSProperties = {
    transformOrigin: "50% 50%",
    backfaceVisibility: "hidden",
    transition: reducedMotion
      ? "none"
      : "transform 620ms cubic-bezier(0.22,1,0.36,1)",
  };

  return (
    <div
      className="relative inline-flex w-full items-center justify-center select-none"
      style={{
        width: "min(86vw, 720px)",
        aspectRatio: "1924 / 694",
        perspective: "1100px",
        opacity: reveal,
        filter: focusBlur > 0.05 ? `blur(${focusBlur.toFixed(2)}px)` : undefined,
        transition: reducedMotion
          ? "none"
          : "opacity 900ms cubic-bezier(0.22,1,0.36,1), filter 900ms cubic-bezier(0.22,1,0.36,1)",
      }}
    >
      <h1
        className="absolute inset-0 m-0"
        aria-label="GALFOLD — Probabilistic 3D Inference"
      >
        {/* Flat projected echo on the original 2D focal plane. */}
        <img
          src={src}
          alt=""
          aria-hidden="true"
          draggable={false}
          className="absolute inset-0 h-full w-full object-fill"
          style={{
            opacity: echoOpacity,
            transform: `translate3d(0, ${echoOffset}px, -36px) scaleY(${1 - motionFold * 0.12})`,
            transformOrigin: "center center",
            transition: reducedMotion
              ? "none"
              : "opacity 620ms cubic-bezier(0.22,1,0.36,1), transform 620ms cubic-bezier(0.22,1,0.36,1)",
          }}
        />

        {/* Left half: GAL. The image is clipped at the optical crease. */}
        <img
          src={src}
          alt=""
          aria-hidden="true"
          draggable={false}
          className="absolute inset-0 h-full w-full object-fill"
          style={{
            ...imageStyle,
            clipPath: "inset(0 50% 0 0)",
            transform: `translate3d(${-splitPx}px, 0, 0) rotateY(${hingeDeg}deg) scaleY(${compression})`,
          }}
        />

        {/* Right half: FOLD. It opens in the opposite direction. */}
        <img
          src={src}
          alt=""
          aria-hidden="true"
          draggable={false}
          className="absolute inset-0 h-full w-full object-fill"
          style={{
            ...imageStyle,
            clipPath: "inset(0 0 0 50%)",
            transform: `translate3d(${splitPx}px, 0, 0) rotateY(${-hingeDeg}deg) scaleY(${compression})`,
          }}
        />

        {/* The central line marks the line-of-sight fold axis. */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-[9%] left-1/2 top-[9%] w-px -translate-x-1/2"
          style={{
            background:
              "linear-gradient(180deg, transparent 0%, var(--accent) 24%, var(--accent) 76%, transparent 100%)",
            opacity: 0.18 + motionFold * 0.56,
            transform: `translateX(-50%) scaleY(${0.76 + motionFold * 0.36})`,
            transition: reducedMotion ? "none" : "opacity 620ms ease, transform 620ms ease",
          }}
        />
      </h1>
    </div>
  );
}
