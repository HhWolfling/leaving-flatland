/**
 * Axisymmetric Young–Laplace equilibrium, SI input, dimensionless integration.
 * Fixed volume V=4*pi*R^3/3 and circular support radius a=nozzleRatio*R.
 * z points UP from the bottom apex; gravity points DOWN.
 * See docs/physics.md for equations, branch selection and limitations.
 */
import {DEFAULT_PHYSICS} from './materials.mjs';

export const MODEL_VERSION = 'young-laplace-compact-v1';
const TARGET_VOLUME = 4 * Math.PI / 3;

export function validatePhysics(input) {
  const p = {...DEFAULT_PHYSICS, ...input};
  const bounds = {radiusMm: [0.1, 3], nozzleRatio: [0.2, 0.85], gravity: [0, 40], density: [1, 25000], ambientDensity: [0, 20000], surfaceTension: [0.01, 5]};
  for (const [key, [min, max]] of Object.entries(bounds)) {
    if (typeof p[key] !== 'number' || !Number.isFinite(p[key]) || p[key] < min || p[key] > max) throw new RangeError(`${key} must be a finite number in [${min}, ${max}].`);
  }
  if (p.density <= p.ambientDensity) throw new RangeError('The drop must be denser than its surroundings in this pendant-drop model.');
  return Object.fromEntries(Object.keys(bounds).map(key => [key, p[key]]));
}

export function physicalScales(input) {
  const p = validatePhysics(input), radius = p.radiusMm / 1000, densityContrast = p.density - p.ambientDensity;
  const bond = densityContrast * p.gravity * radius ** 2 / p.surfaceTension;
  return {radius, densityContrast, bond, targetVolumeM3: TARGET_VOLUME * radius ** 3,
    capillaryLengthM: p.gravity === 0 ? null : Math.sqrt(p.surfaceTension / (densityContrast * p.gravity))};
}

function rhs(y, b, bond) {
  const [r, z, psi] = y;
  const sin = Math.sin(psi);
  return [Math.cos(psi), sin, 2 / b - bond * z - sin / r, Math.PI * r * r * sin, 2 * Math.PI * r];
}

function rk4(y, h, b, bond) {
  const k1 = rhs(y, b, bond);
  const k2 = rhs(y.map((v, i) => v + h * k1[i] / 2), b, bond);
  const k3 = rhs(y.map((v, i) => v + h * k2[i] / 2), b, bond);
  const k4 = rhs(y.map((v, i) => v + h * k3[i]), b, bond);
  return y.map((v, i) => v + h * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]) / 6);
}

/** Integrate to the first descending-radius intersection with the support. */
export function integrateProfile(b, bond, supportRatio, {step = 0.004, collect = false} = {}) {
  if (![b, bond, supportRatio, step].every(Number.isFinite) || b <= 0 || bond < 0 || supportRatio <= 0 || step < 0.0005 || step > 0.02) throw new RangeError('Invalid integration arguments.');
  const epsilon = 1e-5;
  let s = epsilon;
  let y = [epsilon, epsilon ** 2 / (2 * b), epsilon / b, Math.PI * epsilon ** 4 / (4 * b), Math.PI * epsilon ** 2];
  const points = collect ? [{s: 0, r: 0, z: 0, psi: 0, volume: 0, area: 0}] : null;
  let exceededSupport = false;
  for (let k = 0; k < Math.ceil(12 / step); k++) {
    if (collect) points.push({s, r: y[0], z: y[1], psi: y[2], volume: y[3], area: y[4]});
    const next = rk4(y, step, b, bond);
    if (y[0] > supportRatio) exceededSupport = true;
    if (exceededSupport && y[0] > supportRatio && next[0] <= supportRatio && next[2] > Math.PI / 2 && next[2] < Math.PI) {
      // Resolve the boundary event by reintegration; no clipped final segment.
      let lo = 0, hi = step;
      for (let j = 0; j < 26; j++) {
        const mid = (lo + hi) / 2;
        if (rk4(y, mid, b, bond)[0] > supportRatio) lo = mid; else hi = mid;
      }
      const ds = (lo + hi) / 2, end = rk4(y, ds, b, bond);
      if (collect) points.push({s: s + ds, r: end[0], z: end[1], psi: end[2], volume: end[3], area: end[4]});
      return {ok: true, b, volume: end[3], height: end[1], area: end[4], psi: end[2], arcLength: s + ds, points};
    }
    if (!next.every(Number.isFinite) || next[0] <= 0 || next[1] < 0 || next[2] <= 0 || next[2] >= Math.PI || next[0] > 4 || next[1] > 8) return {ok: false};
    y = next; s += step;
  }
  return {ok: false};
}

export function solvePendantDrop(input = {}, options = {}) {
  const params = validatePhysics(input), scales = physicalScales(params);
  const step = options.step ?? 0.004;
  if (!Number.isFinite(step) || step < 0.0005 || step > 0.02) throw new RangeError('Integration step must be in [0.0005, 0.02].');
  const {bond} = scales;
  let previous = null, bracket = null;
  // Deliberately bounded branch search. A miss is not proof of detachment.
  for (let i = 0; i <= 160; i++) {
    const b = 0.18 + i * (1.62 / 160);
    const result = integrateProfile(b, bond, params.nozzleRatio, {step});
    if (!result.ok) {previous = null; continue;}
    if (previous && previous.volume <= TARGET_VOLUME && result.volume >= TARGET_VOLUME) {bracket = [previous.b, b]; break;}
    previous = result;
  }
  if (!bracket) return {ok: false, model: MODEL_VERSION, params, scales,
    reason: 'No compact attached profile found in this search. Try a smaller drop, lower gravity, a wider support, or higher surface tension. This is not a detachment prediction.'};
  let [lo, hi] = bracket;
  for (let i = 0; i < 32; i++) {
    const mid = (lo + hi) / 2, result = integrateProfile(mid, bond, params.nozzleRatio, {step});
    if (!result.ok) return {ok: false, model: MODEL_VERSION, params, scales, reason: 'The bracket crossed a branch boundary. Choose a nearby parameter set.'};
    if (result.volume < TARGET_VOLUME) lo = mid; else hi = mid;
  }
  const profile = integrateProfile((lo + hi) / 2, bond, params.nozzleRatio, {step, collect: true});
  const volumeError = Math.abs(profile.volume / TARGET_VOLUME - 1);
  if (!profile.ok || volumeError > 1e-6) return {ok: false, model: MODEL_VERSION, params, scales, reason: 'The volume constraint did not converge.'};
  const radius = scales.radius;
  let forceResidual = 0;
  for (const p of profile.points) {
    // Independent first integral: pressure force + weight = capillary force.
    const residual = (2 / profile.b - bond * p.z) * Math.PI * p.r ** 2 + bond * p.volume - 2 * Math.PI * p.r * Math.sin(p.psi);
    forceResidual = Math.max(forceResidual, Math.abs(residual));
  }
  return {ok: true, model: MODEL_VERSION, params, scales, profile,
    metrics: {volumeError, forceResidual, volumeMicrolitres: profile.volume * radius ** 3 * 1e9,
      heightMm: profile.height * params.radiusMm, widthMm: 2 * Math.max(...profile.points.map(p => p.r)) * params.radiusMm,
      supportRadiusMm: params.nozzleRatio * params.radiusMm, apexPressurePa: 2 * params.surfaceTension / (profile.b * radius),
      freeSurfaceAreaMm2: profile.area * radius ** 2 * 1e6},
    numerical: {step, method: 'RK4; boundary event bisection; fixed-volume shooting', branch: 'first bracket on bounded compact-profile search', stabilityTested: false}};
}
