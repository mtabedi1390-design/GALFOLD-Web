import { useState } from "react";
import { Menu, X } from "lucide-react";
import { CHAPTERS } from "../data/galfold";
import { GalfoldMark } from "./Wordmark";

interface NavigationProps {
  activeChapter: string;
  scrollProgress: number;
  fold: number;
  polarity: "positive" | "negative";
  onTogglePolarity: () => void;
  scrolled: boolean;
}

export function Navigation({
  activeChapter,
  scrollProgress,
  fold,
  polarity,
  onTogglePolarity,
  scrolled,
}: NavigationProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const navChapters = CHAPTERS.filter((c) => c.navLabel);

  const jumpTo = (id: string) => {
    setMenuOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <>
      <header
        className="fixed top-0 left-0 right-0 z-40 transition-colors duration-500"
        style={{
          backgroundColor: scrolled ? "var(--surface-veil)" : "transparent",
          backdropFilter: scrolled ? "blur(12px)" : "none",
          WebkitBackdropFilter: scrolled ? "blur(12px)" : "none",
          borderBottom: scrolled ? "1px solid var(--rule)" : "1px solid transparent",
        }}
      >
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12">
          {/* Brand */}
          <a
            href="#aperture"
            onClick={(e) => {
              e.preventDefault();
              jumpTo("aperture");
            }}
            className="group flex items-center gap-3 text-[var(--ink)] focus-visible:outline-1 focus-visible:outline-[var(--accent)]"
          >
            <GalfoldMark
              size={22}
              className="transition-transform duration-500 group-hover:rotate-12"
            />
            <span className="font-telemetry text-[11px] font-medium uppercase tracking-[0.28em]">
              GALFOLD
            </span>
          </a>

          {/* Desktop chapter navigation */}
          <nav aria-label="Primary chapters" className="hidden md:flex items-center gap-7 lg:gap-9">
            {navChapters.map((ch) => {
              const active = activeChapter === ch.id;
              return (
                <a
                  key={ch.id}
                  href={`#${ch.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    jumpTo(ch.id);
                  }}
                  className="relative py-1 font-telemetry text-[10.5px] uppercase tracking-[0.18em] transition-colors duration-200 focus-visible:outline-1 focus-visible:outline-[var(--accent)]"
                  style={{ color: active ? "var(--ink)" : "var(--ink-secondary)" }}
                >
                  {ch.navLabel}
                  <span
                    className="absolute left-0 right-0 -bottom-[2px] h-px transition-transform duration-300 origin-left"
                    style={{
                      backgroundColor: "var(--accent)",
                      transform: active ? "scaleX(1)" : "scaleX(0)",
                    }}
                  />
                </a>
              );
            })}
          </nav>

          {/* Right instrument controls */}
          <div className="flex items-center gap-3 sm:gap-4">
            {/* Optical plate polarity toggle (POS dark chamber / NEG archival glass plate) */}
            <button
              type="button"
              onClick={onTogglePolarity}
              title="Toggle plate polarity: Positive chamber / Negative glass plate (Shortcut: P)"
              aria-label={`Switch to ${polarity === "positive" ? "negative archival glass plate" : "positive dark chamber"} view`}
              className="flex items-center gap-2 border px-2.5 py-1 font-telemetry text-[10px] uppercase tracking-[0.16em] transition-colors duration-200 hover:border-[var(--accent)] focus-visible:outline-1 focus-visible:outline-[var(--accent)] cursor-pointer"
              style={{
                borderColor: "var(--rule-strong)",
                color: "var(--ink)",
                backgroundColor: "rgba(var(--bg-rgb), 0.35)",
              }}
            >
              <span
                className="inline-block h-2 w-2 rounded-full border"
                style={{
                  borderColor: "var(--ink)",
                  backgroundColor: polarity === "positive" ? "var(--ink)" : "transparent",
                }}
                aria-hidden="true"
              />
              <span>{polarity === "positive" ? "POS" : "NEG"}</span>
            </button>

            <a
              href="#colloquium"
              onClick={(e) => {
                e.preventDefault();
                jumpTo("colloquium");
              }}
              className="hidden sm:inline-flex items-center font-telemetry text-[10.5px] uppercase tracking-[0.18em] text-[var(--accent)] hover:text-[var(--ink)] transition-colors focus-visible:outline-1 focus-visible:outline-[var(--accent)]"
            >
              Inquire
            </a>

            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label={menuOpen ? "Close chapter index" : "Open chapter index"}
              aria-expanded={menuOpen}
              className="inline-flex md:hidden items-center justify-center p-1.5 text-[var(--ink)] focus-visible:outline-1 focus-visible:outline-[var(--accent)] cursor-pointer"
            >
              {menuOpen ? <X size={18} strokeWidth={1.4} /> : <Menu size={18} strokeWidth={1.4} />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile index drawer */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-50 flex flex-col justify-between p-6 md:hidden"
          style={{ backgroundColor: "var(--bg)" }}
          role="dialog"
          aria-modal="true"
          aria-label="Chapter index"
        >
          <div className="flex items-center justify-between hairline-b pb-4">
            <div className="flex items-center gap-3">
              <GalfoldMark size={22} />
              <span className="font-telemetry text-[11px] uppercase tracking-[0.28em]">
                GALFOLD · INDEX
              </span>
            </div>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              aria-label="Close index"
              className="p-1.5 text-[var(--ink)] cursor-pointer"
            >
              <X size={20} strokeWidth={1.4} />
            </button>
          </div>

          <nav className="my-auto flex flex-col divide-y divide-[var(--rule)]">
            {CHAPTERS.map((ch) => {
              const active = activeChapter === ch.id;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => jumpTo(ch.id)}
                  className="flex items-baseline justify-between py-4 text-left cursor-pointer"
                >
                  <div className="flex items-baseline gap-4">
                    <span
                      className="font-telemetry text-[11px]"
                      style={{ color: active ? "var(--accent)" : "var(--ink-muted)" }}
                    >
                      {ch.index}
                    </span>
                    <span className="font-display text-3xl text-[var(--ink)]">{ch.label}</span>
                  </div>
                  <span className="font-telemetry text-[10px] uppercase tracking-[0.12em] text-[var(--ink-muted)]">
                    {ch.subtitle}
                  </span>
                </button>
              );
            })}
          </nav>

          <div className="hairline-t pt-4 flex items-center justify-between font-telemetry text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
            <span>Ongoing Research Initiative</span>
            <button
              type="button"
              onClick={onTogglePolarity}
              className="text-[var(--accent)] cursor-pointer"
            >
              Plate: {polarity === "positive" ? "Positive" : "Negative"}
            </button>
          </div>
        </div>
      )}

      {/* Desktop left-edge Meridian Vernier Rail */}
      <aside
        aria-label="Meridian chapter scale"
        className="fixed left-3 top-1/2 z-20 hidden -translate-y-1/2 xl:flex flex-col items-start pointer-events-auto"
      >
        <div\n          className="relative flex flex-col gap-3 pl-3 pr-2.5 py-3 rounded-sm border"\n          style={{\n            backgroundColor: "var(--surface-veil)",\n            borderColor: "var(--rule)",\n            backdropFilter: "blur(14px)",\n            WebkitBackdropFilter: "blur(14px)",\n          }}\n        >
          {/* Continuous meridian rule + responsive vernier needle */}
          <div
            className="absolute left-0 top-1.5 bottom-1.5 w-px"
            style={{ backgroundColor: "var(--rule)" }}
          >
            <div
              className="absolute left-[-2px] h-[5px] w-[5px] -translate-y-1/2 rotate-45 transition-[top] duration-150"
              style={{
                top: `${Math.round(scrollProgress * 1000) / 10}%`,
                backgroundColor: "var(--accent)",
              }}
              aria-hidden="true"
            />
          </div>

          {CHAPTERS.map((ch) => {
            const active = activeChapter === ch.id;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => jumpTo(ch.id)}
                className="group flex items-center gap-2.5 text-left cursor-pointer focus-visible:outline-1 focus-visible:outline-[var(--accent)]"
                aria-label={`Jump to ${ch.index} ${ch.label}`}
              >
                <span
                  className="font-telemetry text-[9px] tracking-[0.12em] transition-colors"
                  style={{ color: active ? "var(--accent)" : "var(--ink-muted)" }}
                >
                  {ch.index}
                </span>
                <span
                  className={`font-telemetry text-[9px] uppercase tracking-[0.14em] transition-all duration-300 whitespace-nowrap ${
                    active
                      ? "opacity-100 translate-x-0 text-[var(--ink)]"
                      : "opacity-0 -translate-x-1 text-[var(--ink-secondary)] group-hover:opacity-100 group-hover:translate-x-0"
                  }`}
                >
                  {ch.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Tiny live 2D <-> 3D fold gauge */}
        <div className="flex flex-col items-start gap-1 pl-3 pt-2 hairline-t">
          <span className="font-telemetry text-[8.5px] uppercase tracking-[0.18em] text-[var(--ink-muted)]">
            z·LOS
          </span>
          <div className="flex items-center gap-1.5">
            <span className="font-telemetry text-[8.5px] text-[var(--ink-muted)]">2D</span>
            <div className="relative h-px w-8" style={{ backgroundColor: "var(--rule-strong)" }}>
              <span
                className="absolute -top-[2.5px] h-[6px] w-[6px] -translate-x-1/2 rotate-45"
                style={{
                  left: `${Math.round(fold * 100)}%`,
                  backgroundColor: "var(--accent)",
                }}
              />
            </div>
            <span className="font-telemetry text-[8.5px] text-[var(--ink-muted)]">3D</span>
          </div>
        </div>
      </aside>
    </>
  );
}
