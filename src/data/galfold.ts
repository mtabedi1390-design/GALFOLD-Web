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
    label: "Established Physics",
    shortLabel: "Established",
    description:
      "Classical astrophysics, radiative projection geometry, and inverse-problem theory establishing why 2D-to-3D deprojection is underdetermined.",
    tone: "ink",
  },
  {
    id: "foundation",
    code: "E·II",
    label: "Formulated Foundations",
    shortLabel: "Foundations",
    description:
      "Coordinate conventions, forward-operator framing, and visual identity geometry constructed to anchor systematic study.",
    tone: "accent",
  },
  {
    id: "preliminary",
    code: "E·III",
    label: "Preliminary Exploration",
    shortLabel: "Preliminary",
    description:
      "Early synthetic experiments on simplified geometries. Not validated on observational surveys or reported as scientific findings.",
    tone: "signal",
  },
  {
    id: "ongoing",
    code: "E·IV",
    label: "Active Development",
    shortLabel: "Active",
    description:
      "Simulation-grounded forward pipelines, representation prototypes, and uncertainty evaluation methods currently under iteration.",
    tone: "dust",
  },
  {
    id: "objective",
    code: "E·V",
    label: "Long-Term Objective",
    shortLabel: "Objective",
    description:
      "Aspirational scientific milestones requiring cross-simulation validation, failure-mode audits, and peer-reviewed scrutiny.",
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
  { id: "aperture", index: "00", label: "Sculpture", subtitle: "Dual-Projection Identity" },
  {
    id: "projection",
    index: "01",
    label: "Projection",
    navLabel: "Projection",
    subtitle: "The 2D-to-3D Problem",
  },
  {
    id: "methodology",
    index: "02",
    label: "Methodology",
    navLabel: "Method",
    subtitle: "Forward & Inverse Framing",
  },
  {
    id: "foundations",
    index: "03",
    label: "Foundations",
    navLabel: "Foundations",
    subtitle: "IllustrisTNG & Datasets",
  },
  {
    id: "trajectory",
    index: "04",
    label: "Progress",
    navLabel: "Progress",
    subtitle: "Status & Roadmap",
  },
  {
    id: "integrity",
    index: "05",
    label: "Integrity",
    navLabel: "Integrity",
    subtitle: "Restraint & Open Questions",
  },
  {
    id: "colloquium",
    index: "06",
    label: "Collaborate",
    subtitle: "Inquiry & Colophon",
  },
];

export interface ResearchQuestion {
  code: string;
  title: string;
  summary: string;
  focus: string;
}

export const RESEARCH_QUESTIONS: ResearchQuestion[] = [
  {
    code: "Q1",
    title: "What survives projection?",
    summary:
      "Which three-dimensional structural properties—disk thickness gradients, spiral pitch, bar triaxiality, or outer warps—leave recoverable imprints in two-dimensional photometry, and where do they collapse into the null-space?",
    focus: "Identifiability boundaries",
  },
  {
    code: "Q2",
    title: "Where do learned priors fail?",
    summary:
      "How do inference architectures behave when confronted with morphologies outside their simulation priors, such as violent ring-galaxy collisions, flocculent disks, or disturbed tidal bridges?",
    focus: "Failure modes first",
  },
  {
    code: "Q3",
    title: "How should uncertainty be expressed?",
    summary:
      "A single deterministic 3D mesh conveys precision that a 2D plate cannot justify. What volumetric or ensemble representations communicate multi-modal depth ambiguity honestly?",
    focus: "Calibrated distributions",
  },
  {
    code: "Q4",
    title: "What falsifies a reconstruction?",
    summary:
      "Re-projecting a candidate 3D galaxy back onto its observed 2D image is necessary but never sufficient. Which held-out simulation benchmarks and ablations decisively expose hallucinated structure?",
    focus: "Falsifiable validation",
  },
];

export interface PipelineStation {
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

export const PIPELINE_STATIONS: PipelineStation[] = [
  {
    id: "volume",
    step: "01",
    forwardTitle: "Intrinsic 3D Structure",
    forwardSymbol: "ρ(x, y, z)",
    inverseTitle: "Posterior 3D Distribution",
    inverseSymbol: "p(ρ | I, θ)",
    status: "objective",
    summary:
      "In the forward direction, a galaxy is represented as a continuous or particle-based three-dimensional field of stellar luminosity and dust drawn from cosmological simulations or analytic testbeds. In the inverse direction, GALFOLD seeks a calibrated distribution over plausible 3D geometries rather than a single deterministic volume.",
    tension:
      "Single point estimates conceal projection ambiguity. Useful scientific inference must reveal both constrained structure and irreducible line-of-sight uncertainty.",
    note: "Target conceptual formulation; no validated posterior estimator is claimed complete.",
  },
  {
    id: "orientation",
    step: "02",
    forwardTitle: "Viewing Frame & Pose",
    forwardSymbol: "R(i, φ, ψ) · x",
    inverseTitle: "Pose & Symmetry Factorization",
    inverseSymbol: "SO(3) / Z₂",
    status: "foundation",
    summary:
      "Transforming an intrinsic galaxy into an observer's reference frame couples inclination, azimuthal viewing angle, and intrinsic triaxiality. Factorizing pose explicitly helps distinguish viewing geometry from genuine morphological variation.",
    tension:
      "Discrete mirror symmetries across the sky plane (near-side versus far-side tilt) and continuous inclination–ellipticity tradeoffs persist unless broken by dust-lane asymmetry or external priors.",
    note: "Grounded in classical deprojection geometry and ongoing symmetry-aware modeling.",
  },
  {
    id: "transfer",
    step: "03",
    forwardTitle: "Line-of-Sight Integration",
    forwardSymbol: "∫ ρ · e⁻ᵀ dz",
    inverseTitle: "Physics-Aware Regularization",
    inverseSymbol: "A⁻¹_reg ( · )",
    status: "ongoing",
    summary:
      "Photons integrate along every sightline while experiencing wavelength-dependent dust absorption and scattering. Because integration discards depth ordering, the forward operator possesses a broad null-space requiring physically grounded priors.",
    tension:
      "Optically thin approximations simplify mathematics but miss the very dust asymmetries that encode depth ordering; full radiative transfer is physically rich yet expensive to invert.",
    note: "Active methodological investigation between analytic projection proxies and learned surrogates.",
  },
  {
    id: "instrument",
    step: "04",
    forwardTitle: "Instrumental Degradation",
    forwardSymbol: "K_psf ∗ I + ε",
    inverseTitle: "Operator Conditioning",
    inverseSymbol: "c(I_obs, K, σ)",
    status: "preliminary",
    summary:
      "Telescope imagery is sampled onto finite pixels, convolved with a point-spread function, masked by foreground sources, and bounded by sky noise. Conditioning explicitly on known measurement operators separates astrophysical morphology from instrumental artifacts.",
    tension:
      "Models trained on pristine synthetic projections degrade rapidly under realistic seeing, background subtraction residuals, and multi-band mismatch.",
    note: "Exploratory synthetic conditioning studies only; no survey-specific validation completed.",
  },
  {
    id: "plate",
    step: "05",
    forwardTitle: "2D Sky-Plane Observation",
    forwardSymbol: "I(x, y)",
    inverseTitle: "Multi-Scale Representation",
    inverseSymbol: "Φ(I) → h",
    status: "motivation",
    summary:
      "Every imaging survey places all direct observational evidence inside a two-dimensional surface-brightness field. Preserving sensitivity across both compact bright cores and faint outer tidal features anchors the inverse pathway.",
    tension:
      "Galactic surface brightness spans orders of magnitude; naive image metrics overlook the faint outer rings, warps, and plumes that carry the strongest dynamical history.",
    note: "Established observational framing bridging surface photometry and representation learning.",
  },
];

export interface TngVolumeSpec {
  id: string;
  name: string;
  boxSize: string;
  particleMass: string;
  scientificRole: string;
  morphologicalValue: string;
}

export const ILLUSTRIS_TNG_VOLUMES: TngVolumeSpec[] = [
  {
    id: "tng50",
    name: "TNG50",
    boxSize: "~50 Mpc",
    particleMass: "~8.5 × 10³ M☉",
    scientificRole: "Highest-resolution magnetohydrodynamical zoom-scale box in the suite.",
    morphologicalValue:
      "Resolves internal galactic anatomy—spiral arms, stellar bars, vertical thin/thick disk structure, and fine dust/gas filaments—making it the natural prior reference for detailed 3D morphology.",
  },
  {
    id: "tng100",
    name: "TNG100",
    boxSize: "~100 Mpc",
    particleMass: "~1.4 × 10⁶ M☉",
    scientificRole: "Statistical bridge balancing spatial detail with large population counts.",
    morphologicalValue:
      "Provides thousands of diverse galaxies across groups and clusters, supporting morphological diversity, quenching transitions, and supplementary radiative-transfer mock image studies.",
  },
  {
    id: "tng300",
    name: "TNG300",
    boxSize: "~300 Mpc",
    particleMass: "~1.1 × 10⁷ M☉",
    scientificRole: "Large cosmological volume sampling rare massive galaxies and rich clusters.",
    morphologicalValue:
      "Captures extreme environmental interactions, massive spheroids, and cosmic-web assembly statistics where individual high-resolution zoom runs are scarce.",
  },
];

export interface FoundationRow {
  domain: string;
  role: string;
  scope: string;
  status: EpistemicTierId;
  caveat: string;
}

export const FOUNDATION_MATRIX: FoundationRow[] = [
  {
    domain: "IllustrisTNG Simulation Suite",
    role: "Physically grounded 3D galaxy populations formed via AREPO magnetohydrodynamics.",
    scope: "TNG50/100/300 snapshots, kinematic decompositions, 3D axis ratios, and SKIRT-style synthetic photometry paradigms.",
    status: "ongoing",
    caveat:
      "Sub-grid feedback models vary across simulation suites; GALFOLD claims no institutional endorsement or completed benchmark on TNG.",
  },
  {
    domain: "Analytic 3D Testbeds",
    role: "Closed-form morphologies with exact ground truth for controlled degeneracy diagnostics.",
    scope: "Sérsic spheroids, exponential & flared disks, triaxial bars, ring-and-spoke collision templates.",
    status: "foundation",
    caveat:
      "Idealized relative to real galaxies; serves purely for geometric verification and stress-testing.",
  },
  {
    domain: "Synthetic Forward Projection",
    role: "Deterministic mapping from 3D particle/density volumes into multi-angle 2D mock frames.",
    scope: "Arbitrary SO(3) viewpoints, simplified dust-extinction approximations, PSF convolution, and sky noise.",
    status: "ongoing",
    caveat:
      "Simplified optical-depth proxies do not yet replace full multi-wavelength Monte Carlo radiative transfer.",
  },
  {
    domain: "Probabilistic & Geometric ML",
    role: "Exploring conditional inference over 3D structure while honoring rotational symmetries.",
    scope: "Simulation-based inference, implicit neural fields, and uncertainty-aware ensemble parameterizations.",
    status: "preliminary",
    caveat:
      "Model architectures remain exploratory; posterior calibration and out-of-distribution behavior remain unproven.",
  },
  {
    domain: "Observational Domain Gap",
    role: "Long-horizon investigation of how synthetic-trained estimators behave on real telescope data.",
    scope: "Seeing variations, multi-band color gradients, background artifacts, and redshift surface-brightness dimming.",
    status: "objective",
    caveat:
      "No telescope survey validation or real-galaxy structural inference has been conducted or published.",
  },
];

export interface ProgressItem {
  code: string;
  title: string;
  status: EpistemicTierId;
  detail: string;
}

export const ACTUAL_PROGRESS: ProgressItem[] = [
  {
    code: "P·01",
    title: "Mathematical & Coordinate Framing",
    status: "foundation",
    detail:
      "Formalized the observer-frame line-of-sight projection model, separating intrinsic 3D luminosity density, SO(3) viewing orientation, dust optical depth, and instrumental PSF nuisance.",
  },
  {
    code: "P·02",
    title: "Dual-Projection Identity Geometry",
    status: "foundation",
    detail:
      "Constructed the fixed 220,000-particle rigid-rotation sculpture demonstrating projection duality directly—encoding both the custom GALFOLD wordmark and a Cartwheel-inspired 3D ring system in one static coordinate cloud.",
  },
  {
    code: "P·03",
    title: "Degeneracy & Null-Space Analysis",
    status: "preliminary",
    detail:
      "Completed conceptual and analytic studies illustrating how distinct depth profiles (unimodal oblate disks, triaxial spindles, warped bimodal sheets) yield identical noise-free 2D projections.",
  },
  {
    code: "P·04",
    title: "Simulation Data & Forward Pipeline Design",
    status: "ongoing",
    detail:
      "Ongoing structuring of reproducible synthetic projection workflows grounded in cosmological simulation paradigms such as IllustrisTNG without claiming benchmark results yet.",
  },
];

export interface RoadmapPhase {
  phase: string;
  title: string;
  tier: EpistemicTierId;
  summary: string;
  milestones: string[];
}

export const ROADMAP_PHASES: RoadmapPhase[] = [
  {
    phase: "Phase 01",
    title: "Projection & Synthetic Corpus Infrastructure",
    tier: "ongoing",
    summary:
      "Consolidate deterministic multi-angle forward projection pipelines over analytic testbeds and cosmological simulation subhalos.",
    milestones: [
      "Standardized 3D-to-2D projection operators across inclination and azimuth",
      "Configurable dust-attenuation, PSF seeing, and noise-floor degradations",
    ],
  },
  {
    phase: "Phase 02",
    title: "Controlled Degeneracy Benchmarks",
    tier: "preliminary",
    summary:
      "Assemble held-out synthetic validation suites where exact 3D ground truth is known and failure modes can be measured honestly.",
    milestones: [
      "Synthetic suites spanning disks, bars, spheroids, warps, and collisional rings",
      "Explicit re-projection consistency and 3D structural error diagnostics",
    ],
  },
  {
    phase: "Phase 03",
    title: "Uncertainty-Aware 3D Inference Prototypes",
    tier: "objective",
    summary:
      "Develop probabilistic and geometrically equivariant models that express full depth uncertainty rather than overconfident point estimates.",
    milestones: [
      "Calibration checks across multi-modal posterior depth distributions",
      "Out-of-distribution stress tests on disturbed and non-equilibrium morphologies",
    ],
  },
  {
    phase: "Phase 04",
    title: "Cross-Simulation & Observational Scrutiny",
    tier: "objective",
    summary:
      "Test generalization across independent simulation physics and explore bridges toward real multi-band imaging surveys.",
    milestones: [
      "Cross-suite generalization audits before any observational claim",
      "Open methodological documentation and peer-reviewed scrutiny",
    ],
  },
];

export const NON_CLAIMS: string[] = [
  "No completed, validated, or production-ready 3D galaxy reconstruction model is announced on this website.",
  "No accuracy scores, posterior calibration metrics, or benchmark rankings are reported or implied.",
  "No telescope survey validation, real-galaxy 3D inference, or observational catalog release is claimed.",
  "No institutional endorsements, formal research partnerships, grants, or peer-reviewed publications are asserted.",
  "The 220,000-particle opening sculpture and all editorial diagrams are geometric illustrations—not scientific reconstructions of PGC 2248 or outputs of a trained GALFOLD model.",
];

export const INQUIRY_TRACKS = [
  "Computational Astrophysics",
  "Cosmological Simulations (IllustrisTNG)",
  "Inverse Problems & Geometric ML",
  "Radiative Transfer & Mock Imaging",
  "Critical Review & Methodology",
  "General Correspondence",
] as const;
