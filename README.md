# GALFOLD — Research Monograph

This repository contains the public GALFOLD research website. It is intentionally an **editorial research monograph**, not a scientific workbench or a deployed 3D-inference system.

## What the site explains

- Why galaxy imaging is a line-of-sight projection of a three-dimensional source.
- How projection degeneracy, viewing geometry, dust and instrumental effects limit deprojection.
- The distinction between measured image evidence, hidden 3D structure and auxiliary constraints.
- Why simulation-derived reference structures are useful, and why they are not observational validation.
- GALFOLD's forward/inverse research framing, current stage and explicit non-claims.

The single interactive example is a normalized teaching diagram showing two depth profiles with the same integrated intensity. It is not a telescope simulator, a radiative-transfer solver, a trained model or a benchmark.

All galaxy diagrams on the site are conceptual illustrations. No completed, validated 3D reconstruction system, quantitative accuracy score, survey validation or peer-reviewed GALFOLD result is claimed.

## Stack and deployment

The production website is a self-contained HTML/CSS/JavaScript monograph. There is no React runtime, Three.js scene, GPU animation loop, model endpoint or database.

Requirements: Node.js 20+ and npm.

```bash
npm ci
npm run build
```

The build copies `index.html` and the small static asset directory into `dist/`. Vercel settings: no framework preset, install command `npm ci`, build command `npm run build`, output directory `dist`.

## Research context

IllustrisTNG is described as simulation-derived reference data, not observational data or an institutional endorsement. See the site's selected foundations for references on deprojection, IllustrisTNG and telescope point-spread functions.

## License

The repository retains its Apache License 2.0 in `LICENSE`. Third-party typefaces are loaded from Google Fonts and remain subject to their own font licenses.
