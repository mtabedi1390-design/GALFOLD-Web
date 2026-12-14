import { useEffect, useState } from "react";
import { CHAPTERS } from "./data/galfold";
import { Navigation } from "./components/Navigation";
import { ApertureHero } from "./components/ApertureHero";
import { ProjectionSection } from "./components/ProjectionSection";
import { MethodSection } from "./components/MethodSection";
import { FoundationsSection } from "./components/FoundationsSection";
import { ProgressRoadmapSection } from "./components/ProgressRoadmapSection";
import { IntegritySection } from "./components/IntegritySection";
import { ColloquiumSection } from "./components/ColloquiumSection";

export function App() {
  const [polarity, setPolarity] = useState<"positive" | "negative">("positive");
  const [reducedMotion, setReducedMotion] = useState(false);
  const [activeChapter, setActiveChapter] = useState<string>("aperture");
  const [scrollProgress, setScrollProgress] = useState(0);
  const [scrolled, setScrolled] = useState(false);

  // Sync plate polarity onto <html> for CSS custom properties
  useEffect(() => {
    document.documentElement.setAttribute("data-polarity", polarity);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute("content", polarity === "positive" ? "#08090C" : "#ECE7DD");
    }
  }, [polarity]);

  // Respect prefers-reduced-motion
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onMq = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onMq);
    return () => mq.removeEventListener("change", onMq);
  }, []);

  // Track global scroll progress & active chapter
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      setScrollProgress(Math.max(0, Math.min(1, y / maxScroll)));
      setScrolled(y > 36);

      const probe = window.innerHeight * 0.42;
      let current = CHAPTERS[0].id;
      for (const ch of CHAPTERS) {
        const el = document.getElementById(ch.id);
        if (!el) continue;
        const r = el.getBoundingClientRect();
        if (r.top <= probe && r.bottom >= probe) {
          current = ch.id;
          break;
        }
      }
      setActiveChapter(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // Keyboard shortcut: [P] toggle Positive / Negative observatory plate
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key === "p" || e.key === "P") {
        setPolarity((v) => (v === "positive" ? "negative" : "positive"));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const togglePolarity = () =>
    setPolarity((v) => (v === "positive" ? "negative" : "positive"));

  return (
    <div className="relative min-h-screen text-[var(--ink)]">
      <a
        href="#projection"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-[var(--accent)] focus:px-3 focus:py-1.5 focus:font-telemetry focus:text-xs focus:text-[var(--bg)]"
      >
        Skip to research presentation
      </a>

      {/* Subtle archival glass-plate emulsion grain */}
      <div className="plate-grain" aria-hidden="true" />

      <Navigation
        activeChapter={activeChapter}
        scrollProgress={scrollProgress}
        polarity={polarity}
        onTogglePolarity={togglePolarity}
        scrolled={scrolled}
      />

      <main>
        <ApertureHero
          polarity={polarity}
          onTogglePolarity={togglePolarity}
          reducedMotion={reducedMotion}
        />
        <ProjectionSection />
        <MethodSection />
        <FoundationsSection />
        <ProgressRoadmapSection />
        <IntegritySection />
        <ColloquiumSection />
      </main>
    </div>
  );
}

export default App;
