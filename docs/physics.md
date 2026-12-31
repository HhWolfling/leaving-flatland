# The capillary model

The first physical module calculates a **stationary, axisymmetric liquid drop hanging from a circular support**, at prescribed volume. This is a shape model, not a time-dependent fluid simulation. The renderer is independent of the solver.

## Inputs and scale

| Symbol | Meaning | Input unit |
| --- | --- | --- |
| R | Radius of a sphere with the prescribed drop volume | mm in the interface; converted to metres |
| a/R | Circular support radius relative to R | dimensionless |
| g | Downward gravitational acceleration | m/s² |
| ρ | Liquid density | kg/m³ |
| ρₐ | Ambient-fluid density | kg/m³; zero in reference presets |
| σ | Surface tension | N/m |

The target volume is V = 4πR³/3. The support has radius a; this is a radius, not a diameter. Define Δρ = ρ − ρₐ and the Bond number Bo = ΔρgR²/σ. When g > 0, the capillary length is √(σ/(Δρg)). At g = 0 it is infinite, represented as `null` in exported JSON.

All profile coordinates below are divided by R; volume is divided by R³ and area by R². The bottom apex is at r = z = 0, and z points upward. Gravity points downward. ψ is the tangent angle measured from the outward horizontal along the meridian, and s is meridional arc length.

## Equations and boundary conditions

Let b be the bottom-apex radius of curvature divided by R. The pressure jump at the apex is 2σ/(bR). Hydrostatic pressure decreases as z increases. The code integrates

```text
dr/ds = cos(ψ)
dz/ds = sin(ψ)
dψ/ds = 2/b − Bo·z − sin(ψ)/r
dV/ds = πr² sin(ψ)
dA/ds = 2πr
```

The apparent axis singularity is handled by the regular apex expansion at s = ε = 10⁻⁵:

```text
r = ε, z = ε²/(2b), ψ = ε/b
V = πε⁴/(4b), A = πε²
```

The endpoint is the first descending-radius intersection r = a/R, with π/2 < ψ < π. The endpoint height is free. The contact line is pinned; no material-specific contact angle is imposed. The support's rendered sleeve and ring are scenery, not part of the solved surface.

Fourth-order Runge–Kutta integration uses a dimensionless arc-length step of 0.004 by default. The support intersection is located by 26 bisections with reintegration. A scan over b ∈ [0.18, 1.8] seeks a contiguous volume bracket. Then 32 bisections adjust b so that V = 4π/3. Only this bounded compact branch is searched. Invalid trajectories and failed searches return an explicit failure, not a substitute shape.

## Checks and exports

A separate vertical-force first integral is evaluated along the profile:

```text
(2/b − Bo·z)πr² + Bo·V − 2πr sin(ψ) = 0.
```

The exported `forceResidual` is the maximum absolute dimensionless residual, normalized by σR; it is not a force in newtons. `volumeError` is a relative residual. Neither quantity includes uncertainty in the physical model or material measurements.

The model JSON includes input units through the documented keys, scales, profile points, solver method, step, branch description and `stabilityTested: false`. Profile points are dimensionless. The CSV converts arc length, radius and height to mm, accumulated volume to µL, and area to mm². ψ is in radians. The free-surface area excludes the plane of the support.

The renderer uniformly scales the resulting surface to fit the frame. The on-screen millimetre measurements and exported coordinates, rather than pixel size, communicate physical scale. Camera rotation and palette changes do not modify those coordinates.

## Reference properties

At 1400 K the nominal gold fits give ρ = 17,309.28 kg/m³ and σ = 1.12855 N/m. The water reference uses 20 °C, ρ = 998.2 kg/m³ and σ ≈ 0.07273614 N/m. Ambient gas density is neglected in these two presets. The gold fit helper only accepts the intersection of its two source ranges, 1354–1800 K; the interface itself offers a fixed 1400 K reference, not a temperature simulation.

Published fit uncertainties are not propagated. The number of displayed digits is computational precision, not experimental precision. Editing density or surface tension changes the reference label to Custom. Imported presets also lose a named fluid label when their material numbers no longer match it.

## Scope

This module excludes viscous flow, feeding rate, breakup, coalescence, dynamic oscillations, stability analysis, heat transfer, evaporation, wetting hysteresis, elasticity and yield stress. It cannot establish when a drop will detach. It is not a Lorenz-system or dripping-faucet dynamics model. Those would need their own state equations, parameter definitions and validation.

Reflection, roughness, transmission, tint and refraction are artistic shader controls. The shader is not a spectral optical model or a path tracer. Selecting Jelly does not introduce gel rheology; selecting gold colours does not silently change liquid properties.

See [sources.md](sources.md) and [validation.md](validation.md).
