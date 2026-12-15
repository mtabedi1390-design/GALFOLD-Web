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
    label: "Established Scientific Motivation",
    shortLabel: "Established",
    description:
      "Well-known astrophysics, projection geometry, and inverse-problem theory grounding why 3D inference is both difficult and valuable.",
    tone: "ink",
  },
  {
    id: "foundation",
    code: "E·II",
    label: "Implemented Research Foundations",
    shortLabel: "Foundations",
    description:
      "Problem formulation, coordinate conventions, projection framing, and conceptual evaluation principles assembled to guide study.",
    tone: "accent",
  },
  {
    id: "preliminary",
    code: "E·III",
    label: "Preliminary Experiments",
    shortLabel: "Preliminary",
    description:
      "Early, exploratory investigations on simplified synthetic geometries. Not validated on real observations or finalized as results.",
    tone: "signal",
  },
  {
    id: "ongoing",
    code: "E·IV",
    label: "Ongoing Development",
    shortLabel: "Ongoing",
    description:
      "Active research directions under formulation, iteration, and stress-testing — subject to revision as hypotheses are tested.",
    tone: "dust",
  },
  {
    id: "objective",
    code: "E·V",
    label: "Long-Term Objectives",
    shortLabel: "Long-Term",
    description:
      "Aspirational scientific milestones requiring sustained modeling, benchmarking, and peer-reviewed scrutiny to realize.",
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
  { id: "aperture", index: "00", label: "Aperture", subtitle: "The Folded Plate" },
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
    subtitle: "Projection Null-Space Lab",
  },
  {
    id: "atlas",
    index: "03",
    label: "Atlas",
    navLabel: "Atlas",
    subtitle: "Synthetic Morphology Plates",
  },
  {
    id: "method",
    index: "04",
    label: "Method",
    navLabel: "Method",
    subtitle: "Forward & Inverse Framing",
  },
  {
    id: "program",
    index: "05",
    label: "Program",
    navLabel: "Program",
    subtitle: "Horizon & Epistemic Ledger",
  },
  {
    id: "colloquium",
    index: "06",
    label: "Colloquium",
    subtitle: "Inquiry & Colophon",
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
      "A two-armed logarithmic density-wave disk paired with a compact classical bulge and a subtle integral-sign outer warp that bends out of the midplane.",
    hiddenFeature:
      "When collapsed onto the sky plane, the outer S-warp masquerades as a gentle twist in spiral-arm pitch angle rather than genuine vertical displacement.",
    inferenceChallenge:
      "Separating vertical disk flaring and warping from intrinsic non-axisymmetric arm geometry without kinematic line-of-sight velocity maps.",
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
      "A pronounced triaxial stellar bar feeding an inner resonance ring, surrounded by tightly wound outer arms and a mildly boxy/peanut central bulge.",
    hiddenFeature:
      "Foreshortening along the observer's azimuth compresses the elongated bar toward the nucleus, concealing its true 3D aspect ratio and vertical peanut thickening.",
    inferenceChallenge:
      "Disentangling intrinsic bar ellipticity and viewing azimuth from disk inclination and central bulge flattening in a single broadband projection.",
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
      "A smooth, dust-poor system dominated by a dense Sérsic-like spheroid embedded in a featureless thick disk — classic textbook territory for deprojection non-uniqueness.",
    hiddenFeature:
      "In the absence of sharp spiral tracers or dust lanes, a broad cone of oblate, prolate, and triaxial intrinsic densities maps onto nearly indistinguishable isophotes.",
    inferenceChallenge:
      "Quantifying the full posterior volume of allowed intrinsic shapes rather than collapsing to a single overconfident axisymmetric reconstruction.",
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
      "A primary disturbed disk linked to a compact companion by a curving tidal bridge and an extended counter-tail sweeping far along the unobserved depth axis.",
    hiddenFeature:
      "Projected onto 2D, the companion appears nearly embedded in the primary's outer arm; unfolding z_los reveals a wide physical separation behind the disk plane.",
    inferenceChallenge:
      "Distinguishing genuine 3D tidal bridges and orbital geometry from chance foreground/background projection overlap and asymmetric dust extinction.",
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
      "An almost razor-thin late-type disk seen nearly edge-on, bisected by an optically thick midplane dust lane that extinguishes starlight from the far half of the galaxy.",
    hiddenFeature:
      "Edge-on viewing exposes vertical scale height directly while almost completely folding away spiral arm multiplicity, azimuthal phase, and inner-bar orientation.",
    inferenceChallenge:
      "Recovering non-axisymmetric in-plane structure behind heavy line-of-sight self-absorption where forward projection is strongly non-linear.",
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
      "A diffuse, faint stellar disk enclosed by a wide, inclined stellar stream and tenuous halo substructure hovering close to the observational sky-noise floor.",
    hiddenFeature:
      "A delicate polar-inclined stream wraps high above and below the main disk, vanishing into faint asymmetric smudges once compressed into a noisy 2D plate.",
    inferenceChallenge:
      "Preserving calibrated uncertainty at low signal-to-noise where priors dominate the likelihood and hallucinated substructure must be strictly avoided.",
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
      "In the forward direction, a galaxy is represented as a 3D distribution of stellar luminosity, dust, and multi-component morphology drawn from analytic models or cosmological simulations. In the inverse direction, the target is not a single deterministic mesh, but a calibrated distribution over plausible 3D structures.",
    tension:
      "Point estimates conceal the projection null-space. A scientifically usable reconstruction must communicate where depth is tightly constrained and where multiple geometries remain equally consistent with the data.",
    note: "Conceptual target formulation; no validated 3D posterior estimator is claimed as complete.",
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
      "Rotating an intrinsic 3D galaxy into the observer's frame couples inclination, position angle, and intrinsic triaxiality. Exploring geometric equivariance and explicit pose factorization helps isolate viewing angle from genuine morphological variation.",
    tension:
      "Mirror-reflection symmetries across the sky plane (near-side vs. far-side) and continuous inclination-ellipticity tradeoffs persist unless broken by subtle cues such as dust-lane asymmetry or external priors.",
    note: "Grounded in classical projection geometry and ongoing representation study.",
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
      "Photons accumulate along the line of sight while encountering wavelength-dependent dust absorption and scattering. Because integration discards depth ordering, the inverse operator is formally ill-posed and requires physically grounded regularization.",
    tension:
      "Optically thin approximations are mathematically clean but miss the exact dust asymmetries that carry depth clues; full radiative transfer is rich in signal yet computationally demanding to invert at scale.",
    note: "Active area of methodological exploration between analytic forward operators and learned surrogates.",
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
      "Real astronomical plates are finite, blurred by a point-spread function, sampled onto pixels, masked by foreground stars, and limited by sky background and photon noise. Conditioning inference explicitly on known measurement operators separates physics from telescope nuisance.",
    tension:
      "Models trained on idealized, noise-free synthetic projections degrade sharply under real seeing, bandpass shifts, and unmodeled background systematics — the simulation-to-observation domain gap.",
    note: "Exploratory synthetic-degradation studies only; no telescope-specific validation has been performed.",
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
      "Everything accessible to an imaging observer sits inside the two-dimensional surface-brightness field (and, when available, multi-band color gradients or auxiliary measurements). Extracting subtle global symmetry and faint outer-envelope cues anchors the inverse pipeline.",
    tension:
      "High-dynamic-range structure spans bright compact nuclei and faint tidal outskirts orders of magnitude dimmer; naive loss weighting ignores the faint outer geometry most sensitive to 3D history.",
    note: "Established observational framing linking classical surface photometry and modern representation learning.",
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
    domain: "Analytic 3D Morphologies",
    role: "Controlled testbeds with exact, closed-form ground truth and tunable degeneracies.",
    examples: "Sérsic spheroids, exponential & flared disks, triaxial bars, logarithmic arms, synthetic warps.",
    status: "foundation",
    caveat: "Over-simplified relative to real galaxies; used for diagnostics, never as proof of real-world fidelity.",
  },
  {
    domain: "Cosmological Simulations",
    role: "Physically motivated priors capturing hierarchical assembly, mergers, and realistic 3D asymmetries.",
    examples: "Public hydrodynamical galaxy-formation simulation paradigms (general literature class).",
    status: "ongoing",
    caveat: "Sub-grid physics differs across suites; GALFOLD claims no institutional endorsement or completed benchmark on any specific suite.",
  },
  {
    domain: "Synthetic Projection Engine",
    role: "Deterministic forward mapping from 3D density volumes to multi-angle 2D mock observations.",
    examples: "Arbitrary SO(3) viewpoints, simplified extinction proxies, PSF convolution, noise & masking.",
    status: "ongoing",
    caveat: "Bridging simplified projection proxies to full multi-wavelength radiative transfer remains open work.",
  },
  {
    domain: "Probabilistic & Geometric ML",
    role: "Learning conditional distributions over 3D structure while honoring physical and geometric constraints.",
    examples: "Simulation-based inference, implicit/volumetric fields, conditional generative models, equivariant priors.",
    status: "preliminary",
    caveat: "Architecture selection is exploratory; calibration and out-of-distribution robustness remain unproven.",
  },
  {
    domain: "Observational Domain Gap",
    role: "Long-horizon study of how synthetic-trained estimators behave under real survey systematics.",
    examples: "Multi-band photometry, PSF mismatch, foreground blending, redshift-dependent resolution limits.",
    status: "objective",
    caveat: "No validation against real telescope observations has been conducted or published.",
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
    title: "The Ill-Posed Geometry of Sky-Plane Light",
    summary:
      "Decades of extragalactic astronomy establish that projecting a 3D galaxy onto a 2D detector erases line-of-sight depth, creating classical degeneracies in intrinsic shape, inclination, bar geometry, and tidal-feature ordering.",
    deliverables: [
      "Literature synthesis across galactic deprojection, triaxiality, and Rybicki's cone of ignorance",
      "Clear articulation of where photometry alone is underdetermined versus informative",
    ],
  },
  {
    id: "h-2",
    tier: "foundation",
    code: "02",
    title: "Mathematical & Conceptual Framing",
    summary:
      "Structuring GALFOLD around an explicit forward-and-inverse formulation: separating intrinsic 3D density, viewing orientation, extinction, and instrumental nuisance so assumptions remain inspectable.",
    deliverables: [
      "Unified observer-frame coordinate and projection-integral conventions",
      "Evaluation philosophy centered on uncertainty calibration and physical consistency rather than visual plausibility alone",
    ],
  },
  {
    id: "h-3",
    tier: "preliminary",
    code: "03",
    title: "Exploratory Synthetic Probes",
    summary:
      "Small-scale conceptual and computational experiments investigating how simplified 3D representations respond to projection, noise, and controlled morphological ambiguity.",
    deliverables: [
      "Controlled toy-geometry studies of single-view degeneracy and representation sensitivity",
      "Qualitative inspection of failure modes where models collapse multi-modal posteriors",
    ],
  },
  {
    id: "h-4",
    tier: "ongoing",
    code: "04",
    title: "Simulation-Grounded Inference Pipelines",
    summary:
      "Developing reproducible synthetic data pipelines, richer 3D structural representations, and probabilistic conditioning schemes capable of expressing posterior uncertainty along the line of sight.",
    deliverables: [
      "Multi-view synthetic projection workflows with configurable dust and PSF operators",
      "Comparative investigation of volumetric, implicit, and component-based 3D parameterizations",
      "Re-projection consistency checks paired with held-out 3D structural diagnostics",
    ],
  },
  {
    id: "h-5",
    tier: "objective",
    code: "05",
    title: "Calibrated, Open 3D Structure Inference",
    summary:
      "The long-term ambition: scientifically trustworthy, openly scrutinizable methods for inferring probabilistic 3D galactic structure from incomplete 2D observations — eventually tested across simulation suites and real-survey conditions.",
    deliverables: [
      "Cross-simulation generalization tests and transparent failure-mode reporting",
      "Integration paths for auxiliary observables (e.g., multi-band color, kinematics where available)",
      "Peer-reviewed publication and reproducible community benchmarks prior to any scientific claim",
    ],
  },
];

export const NON_CLAIMS: string[] = [
  "No completed, validated, or production-ready 3D galaxy reconstruction model is being announced.",
  "No quantitative performance metrics, accuracy scores, or benchmark rankings are reported here.",
  "No telescope survey validation, observational catalogue release, or real-galaxy inference is claimed.",
  "No institutional endorsements, formal collaborations, grants, or peer-reviewed publications are asserted on this site.",
  "Every galaxy, contour, and uncertainty envelope shown on this website is an original procedural or analytic illustration — never an output of a trained GALFOLD model.",
];

export const INQUIRY_TRACKS = [
  "Computational Astrophysics",
  "Cosmological Simulations",
  "Inverse Problems & ML",
  "Scientific Visualisation",
  "Critical Review / Dialogue",
  "General Correspondence",
] as const;
