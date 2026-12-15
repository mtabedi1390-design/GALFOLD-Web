import type { MorphologyId } from "../data/galfold";

interface PlateThumbProps {
  id: MorphologyId;
  active?: boolean;
}

/** Crisp miniature archival isophote glyph for each synthetic Atlas plate */
export function PlateThumb({ id, active = false }: PlateThumbProps) {
  const stroke = active ? "var(--accent)" : "var(--ink-secondary)";
  const core = active ? "var(--accent)" : "var(--ink)";

  return (
    <svg
      width="44"
      height="44"
      viewBox="0 0 44 44"
      fill="none"
      className="shrink-0"
      aria-hidden="true"
    >
      <rect
        x="0.5"
        y="0.5"
        width="43"
        height="43"
        fill="rgba(var(--bg-rgb), 0.55)"
        stroke={active ? "var(--accent)" : "var(--rule)"}
      />
      {/* Corner micro-ticks */}
      <path d="M 4 22 H 7 M 37 22 H 40 M 22 4 V 7 M 22 37 V 40" stroke="var(--rule-strong)" strokeWidth="0.75" />

      {id === "grand-spiral" && (
        <g transform="rotate(-24 22 22)">
          <ellipse cx="22" cy="22" rx="14" ry="6.5" stroke={stroke} strokeOpacity="0.35" strokeWidth="0.75" />
          <path
            d="M 22 22 C 27 19, 32 20, 34 25 C 31 28, 25 27, 22 22 Z"
            stroke={stroke}
            strokeWidth="0.9"
            fill="none"
          />
          <path
            d="M 22 22 C 17 25, 12 24, 10 19 C 13 16, 19 17, 22 22 Z"
            stroke={stroke}
            strokeWidth="0.9"
            fill="none"
          />
          <circle cx="22" cy="22" r="2.2" fill={core} />
        </g>
      )}

      {id === "barred-ring" && (
        <g transform="rotate(28 22 22)">
          <ellipse cx="22" cy="22" rx="14.5" ry="9" stroke={stroke} strokeOpacity="0.35" strokeWidth="0.75" />
          <ellipse cx="22" cy="22" rx="9.5" ry="6" stroke={stroke} strokeWidth="0.95" />
          <line x1="12.5" y1="22" x2="31.5" y2="22" stroke={core} strokeWidth="2" strokeLinecap="round" />
          <circle cx="22" cy="22" r="2.2" fill={core} />
        </g>
      )}

      {id === "lenticular" && (
        <g transform="rotate(-14 22 22)">
          <ellipse cx="22" cy="22" rx="15" ry="6.5" stroke={stroke} strokeOpacity="0.35" strokeWidth="0.75" />
          <ellipse cx="22" cy="22" rx="10.5" ry="5" stroke={stroke} strokeOpacity="0.65" strokeWidth="0.85" />
          <ellipse cx="22" cy="22" rx="5.8" ry="3.5" stroke={stroke} strokeWidth="1" />
          <circle cx="22" cy="22" r="2.1" fill={core} />
        </g>
      )}

      {id === "tidal-pair" && (
        <g>
          <ellipse cx="17" cy="24" rx="9" ry="5.5" transform="rotate(-25 17 24)" stroke={stroke} strokeWidth="0.9" />
          <path d="M 23 21 Q 28 15, 32 16" stroke={stroke} strokeWidth="0.9" strokeDasharray="1.8 1.4" />
          <path d="M 10 28 Q 7 33, 12 36" stroke={stroke} strokeOpacity="0.6" strokeWidth="0.8" />
          <circle cx="17" cy="24" r="2" fill={core} />
          <circle cx="32.5" cy="16" r="2.4" stroke={core} strokeWidth="0.9" fill={core} fillOpacity="0.55" />
        </g>
      )}

      {id === "edge-disk" && (
        <g transform="rotate(11 22 22)">
          <ellipse cx="22" cy="22" rx="16.5" ry="2.6" stroke={stroke} strokeWidth="0.9" />
          <line x1="6.5" y1="22" x2="37.5" y2="22" stroke="var(--bg)" strokeWidth="1.2" />
          <ellipse cx="22" cy="22" rx="4.2" ry="3.2" fill={core} fillOpacity="0.8" />
        </g>
      )}

      {id === "lsb-warp" && (
        <g>
          <ellipse cx="22" cy="22" rx="12" ry="8" transform="rotate(-38 22 22)" stroke={stroke} strokeOpacity="0.5" strokeDasharray="2 2" strokeWidth="0.85" />
          <ellipse cx="22" cy="22" rx="5.5" ry="15" transform="rotate(24 22 22)" stroke="var(--signal)" strokeOpacity="0.75" strokeWidth="0.85" />
          <circle cx="22" cy="22" r="1.6" fill={core} />
        </g>
      )}
    </svg>
  );
}
