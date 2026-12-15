# GALFOLD — Interactive Research Monograph

GALFOLD is an independent computational-astrophysics research initiative investigating whether physically plausible three-dimensional galaxy structure can be inferred from incomplete, noisy, multi-band two-dimensional observations.

This repository contains the public presentation website. It is separate from the scientific GALFOLD repository and is not the inference pipeline itself.

## Scientific scope and interpretation

The website explains the projection inverse problem through an editorial research narrative, a continuous procedural 3D scene, a simplified sightline demonstration, and a morphology atlas.

- The continuous 3D scene and morphology plates are procedural illustrations, not real telescope observations or outputs from a trained GALFOLD model.
- The sightline example uses normalized contributions to show how different depth arrangements can produce the same integrated brightness. It is an educational construction, not a physical galaxy simulation or a benchmark.
- The atlas retains a small number of meaningful interactions: choose a morphology, select a viewing direction, and rotate the procedural view.
- Controls that previously resembled calibrated PSF, sky-noise, or quantitative reconstruction diagnostics have been removed because they did not implement those physical operations or validated metrics.
- Dust attenuation is discussed as part of the forward problem; the displayed absorption-only expression is not full radiative transfer.
- No completed or validated 3D inference model, quantitative accuracy claim, real-survey validation, institutional endorsement, or peer-reviewed result is announced here.

The site distinguishes established projection geometry, current data foundations, exploratory implementation, and long-term scientific objectives. Preserve those distinctions in future edits.

## Contact form

The contact form does not store submissions on a server. Configure the recipient address as the Vite build-time variable VITE_GALFOLD_CONTACT_EMAIL:

~~~bash
VITE_GALFOLD_CONTACT_EMAIL=contact@example.org
~~~

See .env.example for the variable name. Once configured, the form opens the visitor's own email application with a prepared draft; the visitor reviews and sends it. Without the variable, the form provides a copyable message and clearly reports that no recipient is configured.

## Stack

- React 19
- TypeScript
- Vite 7
- Three.js
- Tailwind CSS 4
- vite-plugin-singlefile for a single-file production HTML output

## Local development

Requirements: a current Node.js release supported by Vite 7 and npm.

~~~bash
npm ci
npm run dev
~~~

Create a production build:

~~~bash
npm run build
npm run preview
~~~

The Vite production output is written to dist/.

## Vercel

Project settings:

- Framework: Vite
- Install command: npm ci
- Build command: npm run build
- Output directory: dist
- Root directory: repository root

Set VITE_GALFOLD_CONTACT_EMAIL in the Vercel project environment variables before deploying to enable the email recipient link and pre-addressed form.

## Repositories

- Scientific project: https://github.com/mtabedi1390-design/GALFOLD
- Website source: https://github.com/mtabedi1390-design/GALFOLD-Web

## License

The repository's Apache License 2.0 is retained in LICENSE.
