# Leaving Flatland

**One line, many worlds. A material atelier for mathematics, gravity, and light.**

A working v0.1.0 prototype for the Cantor set study group: build finite Cantor constructions in molten-looking gold and silver, translucent jelly, or glass droplets; then explore a separately calculated pendant drop.

![Original material concept; artistic interpretation, not a diagram or simulation](docs/concept-study.png)

## Open it

Download the [project ZIP](https://github.com/HhWolfling/leaving-flatland/archive/refs/heads/main.zip), extract it and open **`dist/leaving-flatland.html`** in a browser. It contains the application, shaders, solver and a short field guide in one file. No account, server, CDN, installation, or API key is required. Download the file first if a chat preview does not run scripts.

For source development, use Node.js 20 or newer:

```sh
npm run dev
```

Open the localhost address printed by the server. No `npm install` is needed: there are no external packages.

```sh
npm test
npm run build
```

The build produces a static site in `dist/` and the direct-open edition above. WebGL2 provides the material rendering. If unavailable, the application explicitly switches to a simpler 2D view.

## The first experiments

1. In **Atelier**, switch between molten alloy, jelly and droplets. Change the palette, then change just the background. Interval endpoints stay in the same places.
2. Compare **Remove the middle third**, **Remove the middle half**, and **Bisect; remove nothing**. The last rule retains the whole line.
3. Open **Capillary lab**. The default reference is liquid gold at 1400 K, with an equal-volume sphere radius of 0.9 mm.
4. Compare **Zero gravity** with **Earth gravity**. The calculated volume stays fixed; the profile changes.
5. Change surface tension, density, scale or support radius. Some settings are outside this solver's compact-profile search; the app says so and clears the physical drawing.
6. Save a PNG or a reusable JSON preset. In the lab, export a profile CSV or the complete numerical result as JSON.

Changing a visual material never changes the reference fluid. A jelly appearance in the capillary lab is a shader applied to a liquid equilibrium; it does not simulate a gel's elasticity.

## What is calculated?

| Layer | v0.1.0 behaviour |
| --- | --- |
| Construction | Finite recursive intervals, their left/right addresses, counts and retained length |
| Atelier shape | Artistic tube thickness, sag, connecting threads and beads |
| Liquid equilibrium | Axisymmetric Young–Laplace equations with gravity, prescribed volume and circular support radius |
| Reference fluids | Nominal water and liquid-gold properties, with documented sources |
| Appearance | Editable palettes and artistic reflection/refraction shaders |
| Motion | Optional moving light; the drop itself remains stationary |

The limiting dimension shown in the atelier belongs to the infinite set. Every displayed finite-stage union of positive-length intervals has dimension 1. Decorative threads do not belong to the mathematical set.

The capillary solver does **not** calculate dripping, breakup, coalescence, viscosity, stability, heating, or optical spectra. Its failure to find a shape is not a detachment prediction. Small numerical residuals are evidence of equation-solving accuracy for the checked cases, not laboratory validation.

## Inside the repository

See [REPOSITORY_STRUCTURE.md](REPOSITORY_STRUCTURE.md) for the module map. Geometry, physics, and rendering are separate modules. The single-file build bundles the same modules; the source application runs its physics in a worker where supported.

| Document | Purpose |
| --- | --- |
| [Physics](docs/physics.md) | Equations, units, boundary conditions and limits |
| [Sources](docs/sources.md) | Material-property references and implementation provenance |
| [Validation](docs/validation.md) | Checks actually run and outstanding browser checks |
| [Series](docs/series.md) | Six-study roadmap and explicit analogy-testing rules |
| [Review protocol](docs/review-protocol.md) | Exact claim, evidence and scope before disagreement |
| [Release](docs/release.md) | GitHub handoff and packaging instructions |

## Release status

This repository contains the v0.1.0 prototype. Store distribution, pricing and licensing remain open. See [LICENSE.md](LICENSE.md).

Made for the Cantor set study group. The Spherical Kittens may retain ceremonial oversight of ribbons and laurels.
