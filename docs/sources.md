# Sources and provenance

Consulted 24 December 2026. The solver and renderer are original implementations in this repository; no third-party simulation code, fonts, textures, models or JavaScript packages are bundled.

## Static shape equations

J. Kratz and J. Kierfeld, *Pendant Drop Tensiometry: A Machine Learning Approach*, Journal of Chemical Physics 153, 094102 (2020). The classical meridional shape equations and force balance in Section II provide a reference for the model. This project implements direct integration and shooting; it does not use the paper's machine-learning method.

[Author-hosted full text](https://cmt.physik.tu-dortmund.de/storages/cmt-physik/r/kierfeld/publications/kratz_kierfeld_JChemPhys153_094102_xxx.pdf)

## Water surface tension

IAPWS, *Revised Release on Surface Tension of Ordinary Water Substance*, June 2014.

[Official release](https://iapws.org/public/documents/CH-L9/Surf-H2O-2014.pdf)

Implemented correlation: σ = 0.2358 τ^1.256 (1 − 0.625τ) N/m, where τ = 1 − T/647.096 K. The function accepts temperatures from the triple point to below the critical point. The 20 °C density is a rounded reference value, 998.2 kg/m³, held constant rather than computed from an equation of state. No precision claim is based on the rounding.

## Liquid gold density

Paradis et al., *Density of liquid gold measured by a non-contact technique*, Gold Bulletin (2008).

[Publisher article and abstract](https://link.springer.com/article/10.1007/BF03214876)

Implemented fit: ρ(T) = 17,400 − 1.44(T − 1337) kg/m³. Published range: 1337–1800 K.

## Liquid gold surface tension

Sun, Muta and Ohishi, *Novel Method for Surface Tension Measurement: the Drop-Bounce Method*, Microgravity Science and Technology (2021).

[Publisher article](https://link.springer.com/article/10.1007/s12217-021-09883-7)

Implemented nominal fit: σ(T) = [1138 − 0.15(T − 1337)]/1000 N/m. Published gold measurement range: 1354–1827 K. The coefficient uncertainties are not propagated in this prototype. Combining this range with the density range yields the helper's 1354–1800 K bounds.

## Future dynamics context

Martien, Pope, Scott and Shaw, *The chaotic behavior of the leaky faucet*, Physics Letters A 110 (1985), 399–404.

[Publisher record](https://www.sciencedirect.com/science/article/pii/0375960185900659)

This is a reference for a future dripping-dynamics study, not a model implemented in v0.1.0. The earlier conversational Lorenz connection should be tied to its exact source before making a historical attribution. No claim about that conversation is inferred from this bibliography.

## Visuals and software

`concept-study.png` is generated concept artwork from this project's earlier material study. It establishes a visual direction; its branches and droplets are not mathematical or physical evidence.

`render-alloy.png`, `render-jelly.png`, `render-droplets.png` and `render-capillary.png` are renders produced from this repository's actual geometry and GLSL shader programs using an OpenGL ES software renderer. They are distinct from the generated concept artwork. The renderer has artistic approximations described in the model notes.

The browser implementation targets [WebGL2](https://developer.mozilla.org/en-US/docs/Web/API/WebGL2RenderingContext). Its development server, tests and build use Node.js standard-library modules. ZIP packaging uses Python's standard library.
