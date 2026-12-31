# Leaving Flatland — repository structure

| Path | Responsibility |
| --- | --- |
| `index.html`, `styles.css` | Responsive atelier and capillary laboratory |
| `src/geometry/` | Exact finite Cantor intervals; mesh construction |
| `src/physics/` | SI parameters, supported-drop Young–Laplace solver, worker |
| `src/rendering/` | WebGL2 shaders, camera and renderer; Canvas2D fallback |
| `src/ui/` | Validated presets and export helpers |
| `src/main.mjs` | Connect controls, solver and renderer |
| `presets/` | Reproducible starting palettes and parameters |
| `tests/` | Analytic limits, volume, force balance, convergence, input validation |
| `scripts/` | Dependency-free local server, static build and release packaging |
| `dist/leaving-flatland.html` | Direct-open build for offline use |
| `docs/` | Model scope, sources, series plan, validation and packaging |
| `.github/workflows/` | Test/build checks |

The shader does not own the physics. A material or palette change must not alter a solved droplet profile. Artistic deformation belongs only to the atelier. A failed physical solve must never silently become an artistic shape.
