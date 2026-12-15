import { EPISTEMIC_TIERS, type EpistemicTierId } from "../data/galfold";

interface EpistemicBadgeProps {
  tier: EpistemicTierId;
  compact?: boolean;
  className?: string;
}

const TONE_COLOR: Record<string, string> = {
  ink: "var(--ink)",
  accent: "var(--accent)",
  signal: "var(--signal)",
  dust: "var(--dust)",
  muted: "var(--ink-muted)",
};

export function EpistemicBadge({
  tier,
  compact = false,
  className = "",
}: EpistemicBadgeProps) {
  const meta = EPISTEMIC_TIERS.find((t) => t.id === tier) ?? EPISTEMIC_TIERS[0];
  const color = TONE_COLOR[meta.tone];

  return (
    <span
      className={`inline-flex items-center gap-2 font-telemetry text-[10px] uppercase tracking-[0.14em] ${className}`}
      style={{ color }}
      title={`${meta.label}: ${meta.description}`}
    >
      <span
        className="inline-block h-[6px] w-[6px] rotate-45 border"
        style={{
          borderColor: color,
          backgroundColor:
            meta.id === "motivation" || meta.id === "foundation" ? color : "transparent",
        }}
        aria-hidden="true"
      />
      <span>{meta.code}</span>
      {!compact && <span className="text-[var(--ink-secondary)]">{meta.shortLabel}</span>}
    </span>
  );
}
