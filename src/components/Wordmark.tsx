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
}

/** Official vector wordmark, animated with the hero's 2D-to-3D progression. */
export function GalfoldDisplayWordmark({
  fold,
  reveal,
  polarity,
}: DisplayWordmarkProps) {
  const focusBlur = (1 - reveal) * 8;
  const lift = fold * 10;
  const compression = 1 - fold * 0.08;

  return (
    <div
      className="relative flex w-full items-center justify-center select-none"
      style={{
        width: "min(90vw, 860px)",
        perspective: "1100px",
        opacity: reveal,
        filter: focusBlur > 0.05 ? `blur(${focusBlur.toFixed(2)}px)` : undefined,
        transition:
          "opacity 900ms cubic-bezier(0.22,1,0.36,1), filter 900ms cubic-bezier(0.22,1,0.36,1)",
      }}
    >
      <h1
        className="m-0 flex w-full items-center justify-center"
        aria-label="GALFOLD — Probabilistic 3D Inference"
      >
        <img
          src={wordmarkSrc(polarity)}
          width={860}
          height={Math.round(860 * (694 / 1924))}
          alt=""
          aria-hidden="true"
          draggable={false}
          className="block h-auto w-full"
          style={{
            transform: `translate3d(0, ${lift}px, 0) scaleY(${compression})`,
            transformOrigin: "center center",
            transition: "transform 480ms cubic-bezier(0.22,1,0.36,1)",
          }}
        />
      </h1>
    </div>
  );
}
