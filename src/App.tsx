import { useCallback, useEffect, useMemo, useState } from "react";
import { CHAPTERS } from "./data/galfold";
import { GalaxyStage, type StageTarget } from "./components/GalaxyStage";
import { Navigation } from "./components/Navigation";
import { ApertureHero } from "./components/ApertureHero";
import { ThesisSection } from "./components/ThesisSection";
import { DegeneracyLab } from "./components/DegeneracyLab";
import {
  AtlasSection,
  type AtlasControls,
  type CameraPreset,
} from "./components/AtlasSection";
import { MethodSection } from "./components/MethodSection";
import { ProgramSection } from "./components/ProgramSection";
import { ColloquiumSection } from "./components/ColloquiumSection";

const PRESET_ANGLES: Record<CameraPreset, { az: number; el: number; dist: number }> = {
  sky: { az: 0, el: 0, dist: 21.6 },
  oblique: { az: 0.92, el: 0.38, dist: 20.4 },
  side: { az: Math.PI / 2, el: 0.04, dist: 20.8 },
  polar: { az: 0.42, el: 1.06, dist: 21.8 },
};

function smoothstep(t: number): number {
  const x = Math.max(0, Math.min(1, t));
  return x * x * (3 - 2 * x);
}

export function App() {
  const [polarity, setPolarity] = useState<"positive" | "negative">("positive");
  const [reducedMotion, setReducedMotion] = useState(false);
  const [activeChapter, setActiveChapter] = useState<string>("aperture");
  const [scrollProgress, setScrollProgress] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const [heroScroll, setHeroScroll] = useState(0);
  const [manualHeroFold, setManualHeroFold] = useState<number | null>(null);
  const [orbitOffset, setOrbitOffset] = useState({ az: 0, el: 0 });
  const [apertureShift, setApertureShift] = useState({ x: 0.18, y: 0 });
  const [isMobile, setIsMobile] = useState(false);

  const [atlas, setAtlas] = useState<AtlasControls>({
    plateId: "grand-spiral",
    fold: 0.92,
    uncertainty: 0.0,
    sliceActive: false,
    sliceZ: 0.0,
    showRays: true,
    showGhost: true,
    preset: "oblique",
  });

  // Sync polarity attribute onto <html> for CSS custom properties
  useEffect(() => {
    document.documentElement.setAttribute("data-polarity", polarity);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute("content", polarity === "positive" ? "#08090C" : "#FBF5E7");
    }
  }, [polarity]);

  // Respect prefers-reduced-motion & track viewport breakpoint
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onMq = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onMq);

    const checkMobile = () => setIsMobile(window.innerWidth < 1024);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => {
      mq.removeEventListener("change", onMq);
      window.removeEventListener("resize", checkMobile);
    };
  }, []);

  // Track global scroll progress & active chapter via viewport center probe
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      setScrollProgress(Math.max(0, Math.min(1, y / maxScroll)));
      setScrolled(y > 36);

      const probe = window.innerHeight * 0.44;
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

  // Clear manual hero fold override when user scrolls back to the very top or past hero
  useEffect(() => {
    if (activeChapter !== "aperture" && manualHeroFold !== null) {
      setManualHeroFold(null);
    }
    if (activeChapter !== "aperture" && activeChapter !== "atlas") {
      setOrbitOffset((prev) =>
        prev.az === 0 && prev.el === 0 ? prev : { az: 0, el: 0 }
      );
    }
  }, [activeChapter, manualHeroFold]);

  // Keyboard shortcuts: [P] polarity toggle, [F] 2D/3D fold toggle.
  // Keep F available when the optical range input itself has focus.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat) return;

      const target = e.target as HTMLElement | null;
      const inputType =
        target?.tagName === "INPUT"
          ? (target as HTMLInputElement).type
          : "";
      const isTyping =
        !!target &&
        ((target.tagName === "INPUT" && inputType !== "range") ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);

      if (isTyping) return;

      if (e.key === "p" || e.key === "P") {
        e.preventDefault();
        setPolarity((v) => (v === "positive" ? "negative" : "positive"));
      } else if (e.key === "f" || e.key === "F") {
        e.preventDefault();
        if (activeChapter === "atlas") {
          setAtlas((prev) => ({
            ...prev,
            fold: prev.fold > 0.5 ? 0 : 0.95,
            preset: prev.fold > 0.5 ? "sky" : "oblique",
          }));
        } else {
          setManualHeroFold((prev) => {
            const cur = prev ?? smoothstep(heroScroll);
            return cur > 0.5 ? 0 : 1;
          });
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeChapter, heroScroll]);

  const handleOrbitDrag = useCallback((dx: number, dy: number) => {
    setOrbitOffset((prev) => ({
      az: prev.az - dx * 0.0065,
      el: Math.max(-1.05, Math.min(1.05, prev.el + dy * 0.0055)),
    }));
  }, []);

  const handleResetOrbit = useCallback(() => {
    setOrbitOffset({ az: 0, el: 0 });
  }, []);

  const handleAtlasChange = useCallback((patch: Partial<AtlasControls>) => {
    setAtlas((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleApertureShift = useCallback((sx: number, sy: number) => {
    setApertureShift((prev) =>
      Math.abs(prev.x - sx) < 0.004 && Math.abs(prev.y - sy) < 0.004
        ? prev
        : { x: sx, y: sy }
    );
  }, []);

  const handleHeroScroll = useCallback((p: number) => {
    setHeroScroll(p);
  }, []);

  const heroFold = manualHeroFold ?? smoothstep(heroScroll * 1.06);

  const stageTarget: StageTarget = useMemo(() => {
    switch (activeChapter) {
      case "aperture":
        return {
          morphology: "grand-spiral",
          fold: heroFold,
          uncertainty: 0,
          showRays: true,
          showGhost: true,
          showFrame: true,
          solarFlare: true,
          sliceActive: false,
          sliceZ: 0,
          azimuth: heroFold * 1.05,
          elevation: heroFold * 0.36,
          distance: (isMobile ? 19.6 : 18.2) - heroFold * 2.2,
          shiftX: 0,
          shiftY: 0.115 * (1 - heroFold),
          opacity: 1,
        };
      case "thesis":
        return {
          morphology: "grand-spiral",
          fold: 0.88,
          uncertainty: 0.12,
          showRays: false,
          showGhost: false,
          showFrame: false,
          sliceActive: false,
          sliceZ: 0,
          azimuth: 1.22,
          elevation: 0.28,
          distance: 19.8,
          shiftX: isMobile ? 0 : 0.24,
          shiftY: 0,
          opacity: 0.32,
        };
      case "degeneracy":
        return {
          morphology: "lenticular",
          fold: 0.9,
          uncertainty: 0.28,
          showRays: false,
          showGhost: false,
          showFrame: false,
          sliceActive: false,
          sliceZ: 0,
          azimuth: 1.4,
          elevation: 0.2,
          distance: 21.5,
          shiftX: 0,
          shiftY: 0,
          opacity: 0.16,
        };
      case "atlas": {
        const pr = PRESET_ANGLES[atlas.preset];
        return {
          morphology: atlas.plateId,
          fold: atlas.fold,
          uncertainty: atlas.uncertainty,
          showRays: atlas.showRays,
          showGhost: atlas.showGhost,
          showFrame: true,
          sliceActive: atlas.sliceActive,
          sliceZ: atlas.sliceZ,
          azimuth: pr.az,
          elevation: pr.el,
          distance: isMobile ? pr.dist + 3.2 : pr.dist,
          shiftX: apertureShift.x,
          shiftY: apertureShift.y,
          opacity: 1,
        };
      }
      case "method":
        return {
          morphology: atlas.plateId,
          fold: 0.78,
          uncertainty: 0.22,
          showRays: false,
          showGhost: false,
          showFrame: false,
          sliceActive: false,
          sliceZ: 0,
          azimuth: 0.78,
          elevation: 0.52,
          distance: 21.2,
          shiftX: 0,
          shiftY: 0,
          opacity: 0.18,
        };
      case "program":
        return {
          morphology: "lsb-warp",
          fold: 0.92,
          uncertainty: 0.18,
          showRays: false,
          showGhost: false,
          showFrame: false,
          sliceActive: false,
          sliceZ: 0,
          azimuth: -0.92,
          elevation: 0.34,
          distance: 20.0,
          shiftX: isMobile ? 0 : 0.22,
          shiftY: 0,
          opacity: 0.28,
        };
      case "colloquium":
      default:
        return {
          morphology: "grand-spiral",
          fold: 0.96,
          uncertainty: 0.08,
          showRays: false,
          showGhost: false,
          showFrame: false,
          sliceActive: false,
          sliceZ: 0,
          azimuth: 0.68,
          elevation: 0.44,
          distance: 18.8,
          shiftX: isMobile ? 0 : -0.18,
          shiftY: -0.04,
          opacity: 0.42,
        };
    }
  }, [activeChapter, heroFold, atlas, apertureShift, isMobile]);

  const displayedFold =
    activeChapter === "atlas" ? atlas.fold : activeChapter === "aperture" ? heroFold : stageTarget.fold;

  return (
    <div className="relative min-h-screen text-[var(--ink)]">
      {/* Skip link for keyboard accessibility */}
      <a
        href="#thesis"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-[var(--accent)] focus:px-3 focus:py-1.5 focus:font-mono focus:text-xs focus:text-[var(--bg)]"
      >
        Skip to research monograph
      </a>

      {/* Persistent GPU-driven 3D optical chamber */}
      <GalaxyStage
        target={stageTarget}
        polarity={polarity}
        reducedMotion={reducedMotion}
        orbitOffset={orbitOffset}
      />

      {/* Subtle archival glass-plate emulsion grain */}
      <div className="plate-grain" aria-hidden="true" />

      {/* Top instrument bar & left-edge meridian vernier rail */}
      <Navigation
        activeChapter={activeChapter}
        scrollProgress={scrollProgress}
        fold={displayedFold}
        polarity={polarity}
        onTogglePolarity={() =>
          setPolarity((v) => (v === "positive" ? "negative" : "positive"))
        }
        scrolled={scrolled}
      />

      {/* Scroll-choreographed scientific monograph */}
      <main>
        <ApertureHero
          fold={heroFold}
          polarity={polarity}
          manualFold={manualHeroFold}
          onManualFoldChange={setManualHeroFold}
          onOrbitDrag={handleOrbitDrag}
          onResetOrbit={handleResetOrbit}
          hasOrbitOffset={Math.abs(orbitOffset.az) > 0.01 || Math.abs(orbitOffset.el) > 0.01}
          onScrollProgress={handleHeroScroll}
          reducedMotion={reducedMotion}
        />
        <ThesisSection />
        <DegeneracyLab polarity={polarity} />
        <AtlasSection
          controls={atlas}
          onChange={handleAtlasChange}
          onOrbitDrag={handleOrbitDrag}
          onResetOrbit={handleResetOrbit}
          onApertureShift={handleApertureShift}
        />
        <MethodSection />
        <ProgramSection />
        <ColloquiumSection />
      </main>
    </div>
  );
}

export default App;
