/**
 * Original custom Blackletter / Textura-Fraktur vector paths for the GALFOLD masthead.
 * Designed on an 850 x 132 typographic grid (cap-height y = 20..112) with 40-degree
 * broad-nib stroke modulation, chamfered diamond terminals, bifurcated ascenders,
 * and engraved hairline spurs.
 *
 * Shared directly between the SVG masthead component and the dual-projection
 * particle cloud generator so the 0-degree projection and editorial wordmark
 * share one geometric origin.
 */

export interface GlyphSpec {
  char: string;
  /** Primary filled Blackletter silhouette path(s) */
  paths: string[];
  /** Delicate engraved hairline strokes / bifurcations (optional in particle mask, crisp in vector) */
  hairlines?: string[];
}

export const GALFOLD_VIEWBOX = { width: 850, height: 132 } as const;

export const BLACKLETTER_GLYPHS: GlyphSpec[] = [
  // G — Wide Fraktur-inspired capital with chamfered crest, lower belly, and stepped inner crossbar
  {
    char: "G",
    paths: [
      // Outer left spine + top crest + lower foot arch
      "M 64 19 L 110 31 L 110 53 L 94 46 L 94 37 L 64 31 L 36 44 L 36 94 L 64 105 L 95 94 L 95 72 L 68 72 L 68 61 L 113 61 L 113 101 L 64 117 L 16 100 L 16 40 Z",
      // Top-left diamond finial accent
      "M 58 13 L 70 19 L 58 25 L 46 19 Z",
      // Bottom-right anchor spur
      "M 105 97 L 118 104 L 110 112 L 97 105 Z",
    ],
    hairlines: [
      // Classic Fraktur inner double-spine engraving
      "M 44 48 L 44 90",
      "M 102 35 L 102 55",
    ],
  },

  // A — Pointed Textura apex, weighted left calligraphic leg, heavy right pillar, diagonal nib crossbar
  {
    char: "A",
    paths: [
      // Apex crest + right broad pillar + flared base foot
      "M 186 16 L 230 102 L 243 108 L 231 116 L 205 108 L 205 40 L 181 26 Z",
      // Left sweeping calligraphic leg from apex to base diamond foot
      "M 186 16 L 196 27 L 158 103 L 168 110 L 150 116 L 133 108 L 143 96 L 176 26 Z",
      // Broad angled crossbar + lower serif tie
      "M 154 75 L 214 67 L 214 80 L 149 87 Z",
    ],
    hairlines: [
      "M 197 44 L 197 104",
      "M 138 112 L 168 112",
    ],
  },

  // L — Bifurcated Textura ascender with sweeping broad foot & upward flag spur
  {
    char: "L",
    paths: [
      // Main vertical pillar with chamfered top left/right spurs
      "M 262 24 L 274 16 L 281 24 L 288 16 L 296 24 L 288 34 L 288 102 L 336 102 L 348 88 L 354 96 L 340 114 L 260 114 L 270 102 L 270 34 Z",
    ],
    hairlines: [
      "M 279 34 L 279 98",
      "M 256 114 L 294 114",
    ],
  },

  // F — Matching bifurcated pillar, arched gothic banner arm with pendant diamond, tapered mid-bar
  {
    char: "F",
    paths: [
      // Pillar + top gothic banner arm + diamond pendant
      "M 372 24 L 384 16 L 391 24 L 398 16 L 408 24 L 444 20 L 456 32 L 446 48 L 436 39 L 440 32 L 398 35 L 398 103 L 410 110 L 396 116 L 372 110 L 380 102 L 380 34 Z",
      // Tapered center crossbar with diamond tip
      "M 388 64 L 432 61 L 440 69 L 430 76 L 388 75 Z",
    ],
    hairlines: [
      "M 389 35 L 389 101",
      "M 368 69 L 382 69",
    ],
  },

  // O — Octagonal Textura capital with dual broad pillars, 40-degree arches, and central vertical spine
  {
    char: "O",
    paths: [
      // Outer diamond-arched silhouette minus inner counter (even-odd)
      "M 526 18 L 578 38 L 578 96 L 526 116 L 474 96 L 474 38 Z M 526 32 L 492 45 L 492 89 L 526 102 L 560 89 L 560 45 Z",
      // Upper calligraphic inner horn
      "M 520 26 L 526 14 L 532 26 Z",
    ],
    hairlines: [
      // Classic antiquarian Textura inner vertical chord
      "M 526 34 L 526 100",
      "M 483 47 L 483 87",
    ],
  },

  // L (second) — Optical symmetry with first L, tucked cleanly between O and D
  {
    char: "L",
    paths: [
      "M 600 24 L 612 16 L 619 24 L 626 16 L 634 24 L 626 34 L 626 102 L 674 102 L 686 88 L 692 96 L 678 114 L 598 114 L 608 102 L 608 34 Z",
    ],
    hairlines: [
      "M 617 34 L 617 98",
      "M 594 114 L 632 114",
    ],
  },

  // D — Broadsheet engraved left pillar with extending serifs and monumental gothic bow
  {
    char: "D",
    paths: [
      // Outer D shape with inner counter (even-odd)
      "M 704 24 L 778 20 L 826 42 L 826 94 L 776 114 L 704 114 L 716 103 L 716 33 Z M 734 34 L 734 101 L 774 101 L 807 87 L 807 47 L 774 34 Z",
      // Extending upper & lower broadsheet serif wings on left stem
      "M 698 22 L 722 16 L 722 28 L 704 30 Z",
      "M 698 112 L 722 106 L 722 118 L 704 116 Z",
    ],
    hairlines: [
      "M 725 34 L 725 101",
      "M 816 48 L 816 86",
    ],
  },
];
