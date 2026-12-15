export type EpistemicTierId =
  | "motivation"
  | "foundation"
  | "preliminary"
  | "ongoing"
  | "objective";

export interface EpistemicTier {
  id: EpistemicTierId;
  code: string;
  label: string;
  shortLabel: string;
  description: string;
  tone: "ink" | "accent" | "signal" | "dust" | "muted";
}

export const EPISTEMIC_TIERS: EpistemicTier[] = [
  {
    id: "motivation",
    code: "E·I",
    label: "Established science",
    shortLabel: "Established",
    description:
      "Scientific ideas and earlier discoveries that explain why understanding a galaxy’s full 3D shape from an image is difficult.",
    tone: "ink",
  },
  {
    id: "foundation",
    code: "E·II",
    label: "Research foundations",
    shortLabel: "Foundations",
    description:
      "The core questions, data conventions, and working principles prepared to guide the project.",
    tone: "accent",
  },
  {
    id: "preliminary",
    code: "E·III",
    label: "Preliminary Experiments",
    shortLabel: "Preliminary",
    description:
      "Early tests using simplified computer-generated examples. These are exploratory and have not been validated against real telescope observations.",
    tone: "signal",
  },
  {
    id: "ongoing",
    code: "E·IV",
    label: "Ongoing Development",
    shortLabel: "Ongoing",
    description:
      "Work currently being developed and tested. Methods and ideas may change as the research progresses.",
    tone: "dust",
  },
  {
    id: "objective",
    code: "E·V",
    label: "Long-Term Objectives",
    shortLabel: "Long-Term",
    description:
      "Longer-term goals that will require further development, careful testing, and review by the scientific community.",
    tone: "muted",
  },
];

export interface ChapterMeta {
  id: string;
  index: string;
  label: string;
  navLabel?: string;
  subtitle: string;
}

export const CHAPTERS: ChapterMeta[] = [
  { id: "aperture", index: "00", label: "Aperture", subtitle: "The hidden depth of galaxies" },
  {
    id: "thesis",
    index: "01",
    label: "Thesis",
    navLabel: "Thesis",
    subtitle: "The Projection Problem",
  },
  {
    id: "degeneracy",
    index: "02",
    label: "Optics",
    navLabel: "Optics",
    subtitle: "Why different galaxies can look alike",
  },
  {
    id: "atlas",
    index: "03",
    label: "Atlas",
    navLabel: "Atlas",
    subtitle: "Examples of galaxy shapes",
  },
  {
    id: "method",
    index: "04",
    label: "Method",
    navLabel: "Method",
    subtitle: "From telescope image to 3D structure",
  },
  {
    id: "program",
    index: "05",
    label: "Program",
    navLabel: "Program",
    subtitle: "Research progress and future goals",
  },
  {
    id: "colloquium",
    index: "06",
    label: "Colloquium",
    subtitle: "Questions and contact",
  },
];

export type MorphologyId =
  | "grand-spiral"
  | "barred-ring"
  | "lenticular"
  | "tidal-pair"
  | "edge-disk"
  | "lsb-warp";

export interface AtlasPlate {
  id: MorphologyId;
  catalog: string;
  classification: string;
  title: string;
  inclinationDeg: number;
  positionAngleDeg: number;
  axisRatioLabel: string;
  scaleNote: string;
  degeneracyClass: string;
  summary: string;
  hiddenFeature: string;
  inferenceChallenge: string;
  seed: number;
}

export const ATLAS_PLATES: AtlasPlate[] = [
  {
    id: "grand-spiral",
    catalog: "PLT-01",
    classification: "SA(s)bc · synth",
    title: "Grand-Design Warped Spiral",
    inclinationDeg: 61,
    positionAngleDeg: 24,
    axisRatioLabel: "b/a ≈ 0.49 · c/a ≈ 0.11",
    scaleNote: "Illustrative analytic disk (arbitrary kpc)",
    degeneracyClass: "Near/far-side & warp ambiguity",
    summary:
      "A spiral galaxy with two main arms, a bright central region, and an outer disk that bends slightly above and below its usual plane.",
    hiddenFeature:
      "From some angles, the bend can look like a change in the spiral arms rather than a real change in the galaxy’s depth.",
    inferenceChallenge:
      "The challenge is to tell whether the disk is bending or whether the spiral pattern itself simply has a different shape.",
    seed: 104729,
  },
  {
    id: "barred-ring",
    catalog: "PLT-02",
    classification: "SB(r)b · synth",
    title: "Barred Ringed Disk",
    inclinationDeg: 54,
    positionAngleDeg: -32,
    axisRatioLabel: "b/a ≈ 0.58 · bar 1:0.32:0.24",
    scaleNote: "Illustrative triaxial bar + ring",
    degeneracyClass: "Bar azimuth–inclination coupling",
    summary:
      "A galaxy with a long central bar, a ring of stars near its center, and spiral arms farther out.",
    hiddenFeature:
      "Seen from certain directions, the bar can look shorter and flatter than it really is.",
    inferenceChallenge:
      "The challenge is to work out the bar’s true shape and tilt from a single image.",
    seed: 229937,
  },
  {
    id: "lenticular",
    catalog: "PLT-03",
    classification: "S0 / E6 · synth",
    title: "Lenticular Spheroid",
    inclinationDeg: 72,
    positionAngleDeg: 14,
    axisRatioLabel: "b/a ≈ 0.38 · c/a ≈ 0.29",
    scaleNote: "Illustrative smooth bulge + disk",
    degeneracyClass: "Oblate–prolate–triaxial cone",
    summary:
      "A smooth, lens-shaped galaxy with a bright central body and a broad disk, but few obvious spiral features.",
    hiddenFeature:
      "Without clear spiral arms or dust lanes, several different 3D shapes can produce almost the same image.",
    inferenceChallenge:
      "The challenge is to compare possible shapes without choosing one answer too confidently.",
    seed: 381223,
  },
  {
    id: "tidal-pair",
    catalog: "PLT-04",
    classification: "Pec-T1 · synth",
    title: "Interacting Tidal Bridge",
    inclinationDeg: 48,
    positionAngleDeg: 38,
    axisRatioLabel: "Non-equilibrium · dual core",
    scaleNote: "Illustrative disturbed encounter",
    degeneracyClass: "Line-of-sight superposition",
    summary:
      "Two galaxies are interacting, with streams of stars stretched between and beyond them.",
    hiddenFeature:
      "In a flat image, one galaxy may appear to overlap the other even when they are separated in depth.",
    inferenceChallenge:
      "The challenge is to tell real connections between galaxies from structures that only appear close because of the viewing direction.",
    seed: 519083,
  },
  {
    id: "edge-disk",
    catalog: "PLT-05",
    classification: "Sd (edge) · synth",
    title: "Edge-On Dust-Lane Disk",
    inclinationDeg: 86,
    positionAngleDeg: -11,
    axisRatioLabel: "b/a ≈ 0.13 · c/a ≈ 0.08",
    scaleNote: "Illustrative thin + thick disk",
    degeneracyClass: "Azimuthal & extinction erasure",
    summary:
      "A thin disk galaxy viewed almost from the side, with a dark dust lane running through its middle.",
    hiddenFeature:
      "This view makes the galaxy’s thickness easier to see, but hides much of its spiral pattern.",
    inferenceChallenge:
      "The challenge is to understand what lies behind the dust and recover the galaxy’s shape from this narrow viewpoint.",
    seed: 673411,
  },
  {
    id: "lsb-warp",
    catalog: "PLT-06",
    classification: "LSB-W · synth",
    title: "Low-Surface-Brightness Halo",
    inclinationDeg: 42,
    positionAngleDeg: 55,
    axisRatioLabel: "b/a ≈ 0.71 · diffuse envelope",
    scaleNote: "Illustrative faint stream + disk",
    degeneracyClass: "Noise-floor & shell ambiguity",
    summary:
      "A faint, spread-out galaxy surrounded by dim streams of stars and a loose outer halo.",
    hiddenFeature:
      "These faint structures can almost disappear when the galaxy is viewed as a flat image with background noise.",
    inferenceChallenge:
      "The challenge is to separate real faint structures from noise and be clear about what remains uncertain.",
    seed: 814927,
  },
];

export interface PipelineStage {
  id: string;
  step: string;
  forwardTitle: string;
  forwardSymbol: string;
  inverseTitle: string;
  inverseSymbol: string;
  status: EpistemicTierId;
  summary: string;
  tension: string;
  note: string;
}

export const PIPELINE_STAGES: PipelineStage[] = [
  {
    id: "volume",
    step: "01",
    forwardTitle: "3D Intrinsic Structure",
    forwardSymbol: "ρ(x, y, z)",
    inverseTitle: "Posterior 3D Hypotheses",
    inverseSymbol: "p(ρ | I, θ)",
    status: "objective",
    summary:
      "First, we describe a galaxy in three dimensions and work out how it might look from a chosen viewpoint. Working in the opposite direction means comparing the different 3D structures that could have produced the image.",
    tension:
      "A single best-guess picture can hide important alternatives. A useful result should show which features are supported by the image and where several explanations are still possible.",
    note: "This is a research goal; a complete and validated 3D inference model is not yet available.",
  },
  {
    id: "orientation",
    step: "02",
    forwardTitle: "Viewing Geometry & Frame",
    forwardSymbol: "R(i, φ, ψ) · x",
    inverseTitle: "Pose & Symmetry Priors",
    inverseSymbol: "SO(3) / Z₂",
    status: "foundation",
    summary:
      "A galaxy can look very different depending on the angle from which it is viewed. The research needs to separate changes caused by viewpoint from differences in the galaxy itself.",
    tension:
      "Some views make it difficult to tell which side of a galaxy is closer to us, or whether a shape looks narrow because of its true structure or its viewing angle.",
    note: "Based on established geometry, with methods still being explored.",
  },
  {
    id: "transfer",
    step: "03",
    forwardTitle: "Line-of-Sight Integration",
    forwardSymbol: "∫ ρ e⁻ᵀ dz",
    inverseTitle: "Physics-Aware Inversion",
    inverseSymbol: "A⁻¹_reg ( · )",
    status: "ongoing",
    summary:
      "Light from different parts of a galaxy combines on its way to the telescope, and dust can absorb or scatter some of it. Because the final image does not preserve the order of objects in depth, recovering the original structure is difficult.",
    tension:
      "Simple models of dust are easier to use but leave out some details. More complete models may provide extra clues, but are much harder to calculate.",
    note: "An active area of research: finding practical ways to model how light travels through galaxies.",
  },
  {
    id: "instrument",
    step: "04",
    forwardTitle: "Instrumental Degradation",
    forwardSymbol: "K_psf ∗ I + ε",
    inverseTitle: "Observation Conditioning",
    inverseSymbol: "c(I_obs, K, σ)",
    status: "preliminary",
    summary:
      "Telescope images have limited sharpness and can be affected by foreground stars, background light, and measurement noise. These effects need to be considered when comparing a model galaxy with an observed image.",
    tension:
      "A method that works on clean computer-generated images may struggle with real telescope data. Understanding this difference is an important part of the research.",
    note: "Only early tests with simulated images; no validation for a specific telescope has been completed.",
  },
  {
    id: "plate",
    step: "05",
    forwardTitle: "2D Sky-Plane Observation",
    forwardSymbol: "I(x, y)",
    inverseTitle: "Multi-Scale Encoding",
    inverseSymbol: "Φ(I) → h",
    status: "motivation",
    summary:
      "An image records how bright different parts of a galaxy appear. Images in several colours and other available measurements can provide additional clues about its structure.",
    tension:
      "A galaxy can contain both very bright central regions and extremely faint outer features. The faint details may be important, but are also the easiest to lose in noisy images.",
    note: "A well-established way of describing astronomical images, connected to newer computational methods.",
  },
];

export interface FoundationRow {
  domain: string;
  role: string;
  examples: string;
  status: EpistemicTierId;
  caveat: string;
}

export const FOUNDATION_MATRIX: FoundationRow[] = [
  {
    domain: "Simplified 3D galaxy models",
    role: "Simple galaxy shapes with known properties, useful for testing how different structures can look in an image.",
    examples: "Smooth galaxies, thin and thick disks, central bars, spiral arms, and bent disks.",
    status: "foundation",
    caveat: "These examples are simpler than real galaxies. They help test ideas but cannot prove that a method will work on real observations.",
  },
  {
    domain: "Galaxy-formation simulations",
    role: "Computer simulations that show how galaxies may form, change, merge, and develop complex shapes.",
    examples: "Large computer simulations of the universe and galaxy formation.",
    status: "ongoing",
    caveat: "Different simulations use different assumptions. Using simulation data does not mean a method has been proven or independently validated.",
  },
  {
    domain: "Creating simulated telescope images",
    role: "Turning a known 3D model into 2D images from different viewing angles.",
    examples: "Different viewing directions, simplified dust effects, image blur, noise, and missing pixels.",
    status: "ongoing",
    caveat: "The current simplified image-making process does not yet include every detail of how light travels through dust and space.",
  },
  {
    domain: "Machine learning and 3D geometry",
    role: "Exploring whether machine learning can compare possible 3D galaxy shapes while respecting what is known about physics and geometry.",
    examples: "Learning from simulations, representing 3D shapes, and comparing multiple possible explanations.",
    status: "preliminary",
    caveat: "The best approach is still being explored. Its reliability on unfamiliar galaxies has not yet been established.",
  },
  {
    domain: "The gap between simulations and telescope data",
    role: "Studying whether methods developed with simulated images can also work with real astronomical observations.",
    examples: "Images in different colours, image sharpness, overlapping foreground objects, and changes in detail with distance.",
    status: "objective",
    caveat: "The project has not yet been tested or validated against real telescope observations.",
  },
];

export interface HorizonEntry {
  id: string;
  tier: EpistemicTierId;
  code: string;
  title: string;
  summary: string;
  deliverables: string[];
}

export const HORIZON_ENTRIES: HorizonEntry[] = [
  {
    id: "h-1",
    tier: "motivation",
    code: "01",
    title: "Why galaxy images hide depth",
    summary:
      "When a three-dimensional galaxy is shown in a two-dimensional image, information about how stars are arranged from near to far is lost. Different structures can therefore look similar.",
    deliverables: [
      "Reviewing what astronomy already tells us about the limits of reconstructing galaxy shapes from images.",
      "Clarifying what an image can tell us, and what it cannot determine on its own.",
    ],
  },
  {
    id: "h-2",
    tier: "foundation",
    code: "02",
    title: "Defining the problem clearly",
    summary:
      "Describing how a galaxy’s true shape, viewing angle, dust, and telescope effects combine to create the image — and keeping these factors clear in the research.",
    deliverables: [
      "A consistent way to describe galaxy orientation and how its light forms an image.",
      "A testing approach that checks whether results are physically reasonable and whether uncertainty is reported honestly.",
    ],
  },
  {
    id: "h-3",
    tier: "preliminary",
    code: "03",
    title: "Early tests with simplified examples",
    summary:
      "Small experiments using computer-generated galaxies to see how viewing angle, noise, and different shapes affect the final image.",
    deliverables: [
      "Testing how different 3D shapes can produce similar images.",
      "Studying cases where a method overlooks possible alternatives and returns an overly simple answer.",
    ],
  },
  {
    id: "h-4",
    tier: "ongoing",
    code: "04",
    title: "Building a workflow with galaxy simulations",
    summary:
      "Building reusable tools to create images from simulated galaxies and explore which 3D structures could have produced them, while keeping track of uncertainty.",
    deliverables: [
      "Creating simulated images from different angles, with adjustable dust and image blur.",
      "Comparing different ways to represent a galaxy’s three-dimensional shape.",
      "Checking whether a proposed 3D shape can reproduce the image and whether it matches reference simulation data it was not built from.",
    ],
  },
  {
    id: "h-5",
    tier: "objective",
    code: "05",
    title: "Toward reliable 3D galaxy structure",
    summary:
      "The long-term goal is to develop reliable and openly testable methods that can explore the hidden 3D structure of galaxies from incomplete images, and eventually evaluate them with a wide range of simulations and real telescope data.",
    deliverables: [
      "Testing across different simulations and clearly reporting where the method does not work.",
      "Using other available information, such as images in different colours or measurements of motion.",
      "Making methods and tests available for independent review before making scientific claims.",
    ],
  },
];

export const NON_CLAIMS: string[] = [
  "GALFOLD does not yet have a completed and validated model for reconstructing galaxies in 3D.",
  "No accuracy scores or benchmark results are being claimed.",
  "The method has not yet been validated on real telescope surveys or used to publish 3D reconstructions of real galaxies.",
  "This site does not claim institutional endorsement, formal partnerships, or peer-reviewed results.",
  "The galaxy images and diagrams on this site are illustrations made for explanation. They are not real telescope observations or outputs from a trained GALFOLD model.",
];

export const INQUIRY_TRACKS = [
  "Computational Astrophysics",
  "Galaxy-formation simulations",
  "Inverse Problems & ML",
  "Scientific Visualisation",
  "Critical Review / Dialogue",
  "General Correspondence",
] as const;
