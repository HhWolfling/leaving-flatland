# Validation record — v0.1.0

Recorded 24 December 2026. These are implementation checks, not a claim of experimental validation or proof about an unrelated theorem.

## Automated checks

`npm test`: **19 tests passed** using Node.js 24.24.0.

| Area | Evidence |
| --- | --- |
| Cantor geometry | Retained endpoints, open middle removal, stage lengths, addresses and counts; bisection and dimension comparison |
| Meshes | Finite vertices, consistent normal orientation for all three artistic materials; physical data are not mutated |
| Zero gravity | Integrated surface matches an analytic sphere and its spherical-segment volume within 10⁻⁷ in dimensionless units |
| Volume and support | Relative volume residual below 10⁻⁷; support-radius residual below 10⁻⁸ in the checked default case |
| Vertical force balance | Independent first-integral residual below 10⁻⁶ in the checked default case |
| Numerical refinement | Height converges across arc-length steps 0.016, 0.008 and 0.004 for R = 1.4 mm |
| Dimensional similarity | Holding Bond number and support ratio fixed preserves the dimensionless shape under the tested rescaling |
| Gravity | Default drop elongates from zero gravity to Earth gravity while retaining volume |
| Failure handling | An unresolved branch returns no physical profile; invalid and non-finite parameters are rejected |
| Property helpers | Water/gold nominal fits and allowed temperature ranges |
| Separation of concerns | Cosmetic keys do not alter model inputs; physical meshing preserves solver data |
| Presets and exports | JSON round trip, validation, reference-fluid label integrity; CSV units, final volume and area |

The build succeeds and the generated standalone JavaScript passes `node --check`. All four bundled presets parse successfully. HTML IDs are unique. A local HTTP test starts the actual development server and checks HTML/module/JSON/notes routes and MIME types, missing-file handling, rejection of hidden files, and rejection of POST requests.

## Example result

Gold reference at 1400 K, R = 0.9 mm, support radius a = 0.495 mm:

| Quantity | Zero gravity | Earth gravity, 9.80665 m/s² |
| --- | --- | --- |
| Bond number | 0 | 0.121833 |
| Height | 1.664154 mm | 1.727059 mm |
| Volume | 3.053628 µL | 3.053628 µL |
| Relative volume residual | 2.73 × 10⁻¹² | 2.42 × 10⁻¹² |
| Maximum dimensionless force residual | 4.55 × 10⁻¹¹ | 4.80 × 10⁻¹¹ |

These tiny residuals describe internal numerical consistency. They do not measure error against a real molten-gold experiment. The code displays nominal material-property values without propagating their uncertainty.

## Shader checks

The actual vertex and fragment shaders compiled and linked in a surfaceless OpenGL ES 3.2 context using Mesa 25.0.7 / llvmpipe LLVM 19.1.7. Four scenes rendered at 1200 × 900 with zero reported GL errors: alloy, jelly, droplets, and the calculated capillary profile. The resulting images were visually inspected.

| Alloy | Jelly |
| --- | --- |
| ![Actual alloy render](render-alloy.png) | ![Actual jelly render](render-jelly.png) |

| Droplets | Calculated capillary profile with gold appearance |
| --- | --- |
| ![Actual droplets render](render-droplets.png) | ![Actual capillary render](render-capillary.png) |

These renders exercise the geometry and shaders. They do not establish browser compatibility, responsive layout, device performance or successful downloads.

## Browser smoke test · 29 December 2026

Both the standalone HTML opened from disk and the development server passed the following checks in headless Chromium at 1150 × 800.

- Stage 4 displayed 19.75%, 6.25% and 100% retained length for thirds, middle-half removal and bisection respectively.
- A saved jelly preset restored the material after switching to alloy.
- PNG, preset JSON, profile CSV and model JSON downloads completed. Both JSON files parsed, and the image had a PNG signature.

These checks cover file creation and selected controls. They do not assess image quality, calibrate the physics or certify other browsers.

## Further checks

- Palette and background changes, keyboard focus, camera controls and visual fidelity.
- Zero and Earth gravity, invalid inputs, fast parameter changes and failed searches in the UI.
- Touch behaviour on a physical phone, narrow screens and the labelled 2D fallback.
