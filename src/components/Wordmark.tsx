import { BLACKLETTER_GLYPHS, GALFOLD_VIEWBOX } from "../data/blackletterGlyphs";

interface MarkProps {
  className?: string;
  size?: number;
}

/**
 * Preserved original GALFOLD monogram: 2D sky-plane glass plate,
 * inclined elliptical disk, unfolded meridian arc, and pierced z_los axis.
 */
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
      <rect
        x="3.5"
        y="3.5"
        width="25"
        height="25"
        stroke="currentColor"
        strokeWidth="1"
        strokeOpacity="0.45"
      />
      <ellipse
        cx="16"
        cy="16"
        rx="10.5"
        ry="4.2"
        transform="rotate(-24 16 16)"
        stroke="currentColor"
        strokeWidth="1.25"
      />
      <path
        d="M 16 5.5 A 10.5 10.5 0 0 1 16 26.5"
        stroke="currentColor"
        strokeWidth="0.9"
        strokeOpacity="0.4"
        strokeDasharray="2 2"
      />
      <line
        x1="16"
        y1="1.5"
        x2="16"
        y2="30.5"
        stroke="var(--accent)"
        strokeWidth="1.15"
      />
      <circle cx="16" cy="16" r="1.65" fill="var(--accent)" />
    </svg>
  );
}

interface BlackletterWordmarkProps {
  className?: string;
  /** Render subtle engraved inner hairline spurs (recommended for masthead & colophon) */
  engraved?: boolean;
  /** Accessible title */
  label?: string;
}

/**
 * Original custom Blackletter / Textura-Fraktur vector wordmark for GALFOLD.
 * Built from shared geometric glyph contours used identically in the 0-degree
 * projection of the 220,000-particle dual-projection sculpture.
 */
export function GalfoldBlackletterWordmark({
  className = "",
  engraved = true,
  label = "GALFOLD",
}: BlackletterWordmarkProps) {
  return (
    <svg
      viewBox={`0 0 ${GALFOLD_VIEWBOX.width} ${GALFOLD_VIEWBOX.height}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label={label}
    >
      {BLACKLETTER_GLYPHS.map((glyph, gi) => (
        <g key={`${glyph.char}-${gi}`}>
          {glyph.paths.map((d, pi) => (
            <path
              key={pi}
              d={d}
              fill="currentColor"
              fillRule="evenodd"
              clipRule="evenodd"
            />
          ))}
          {engraved &&
            glyph.hairlines?.map((d, hi) => (
              <path
                key={`h-${hi}`}
                d={d}
                stroke="var(--bg)"
                strokeWidth="1.6"
                strokeLinecap="square"
                opacity="0.72"
              />
            ))}
        </g>
      ))}
    </svg>
  );
}
