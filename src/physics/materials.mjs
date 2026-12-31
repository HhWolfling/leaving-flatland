/** Material numbers are independent of visual shader colours. See docs/sources.md. */
export function waterSurfaceTension(temperatureK = 293.15) {
  if (!Number.isFinite(temperatureK) || temperatureK < 273.16 || temperatureK >= 647.096) throw new RangeError('Water surface-tension fit: 273.16 <= T < 647.096 K.');
  const tau = 1 - temperatureK / 647.096;
  return 0.2358 * tau ** 1.256 * (1 - 0.625 * tau);
}

export function liquidGold(temperatureK = 1400) {
  // Intersection of the two published measurement ranges. No extrapolation.
  if (!Number.isFinite(temperatureK) || temperatureK < 1354 || temperatureK > 1800) throw new RangeError('Combined gold fits: 1354 <= T <= 1800 K.');
  return {
    temperatureK,
    density: 17400 - 1.44 * (temperatureK - 1337),
    surfaceTension: (1138 - 0.15 * (temperatureK - 1337)) / 1000,
  };
}

export const FLUIDS = Object.freeze({
  gold: Object.freeze({label: 'Liquid gold · 1400 K', ...liquidGold(), ambientDensity: 0}),
  water: Object.freeze({label: 'Water reference · 20 °C', temperatureK: 293.15, density: 998.2, surfaceTension: waterSurfaceTension(), ambientDensity: 0}),
});

export const DEFAULT_PHYSICS = Object.freeze({
  radiusMm: 0.9, nozzleRatio: 0.55, gravity: 9.80665,
  density: FLUIDS.gold.density, ambientDensity: 0, surfaceTension: FLUIDS.gold.surfaceTension,
});
