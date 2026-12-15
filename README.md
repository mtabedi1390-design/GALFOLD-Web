# GALFOLD — Interactive Research Monograph

GALFOLD is an independent computational-astrophysics research initiative investigating how physically plausible three-dimensional galaxy structure may be inferred from incomplete, noisy, multi-band two-dimensional observations.

This repository contains the **public presentation website** for GALFOLD. It is separate from the scientific GALFOLD research repository and is not the inference pipeline itself.

## Scientific scope and interpretation

The site presents the inverse-problem motivation through explanatory text, procedural morphology plates, and interactive geometric demonstrations.

- The galaxies and morphology plates in the Atlas are procedural or analytic illustrations.
- The Projection Null-Space Lab uses idealized synthetic constructions to explain projection degeneracy; it is not a trained reconstruction system.
- Its dust, seeing/PSF, and noise controls are simplified teaching analogues, not a calibrated telescope simulator or full radiative-transfer pipeline.
- The site's visuals are not real telescope observations and are not outputs of a trained GALFOLD model.
- No validated 3D reconstruction model, quantitative accuracy claim, survey validation, or peer-reviewed result is announced here.

These distinctions are also stated in the site's research-integrity section. Do not remove or weaken them without scientific review.

## Stack

- React 19
- TypeScript
- Vite 7
- Three.js
- Tailwind CSS 4
- `vite-plugin-singlefile` for a single-file production HTML output

## Local development

Requirements: a current Node.js release supported by Vite 7 and npm.

```bash
npm ci
npm run dev
```

Create a production build:

```bash
npm run build
npm run preview
```

The Vite production output is written to `dist/`.

## Vercel

Project settings:

- Framework: Vite
- Install command: `npm ci`
- Build command: `npm run build`
- Output directory: `dist`
- Root directory: repository root

Vercel builds are triggered from the connected Git repository's production branch.

## License

The repository's Apache License 2.0 is retained in `LICENSE`.
