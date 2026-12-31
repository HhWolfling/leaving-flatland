import test from 'node:test';
import assert from 'node:assert/strict';
import {solvePendantDrop, integrateProfile, physicalScales, validatePhysics} from '../src/physics/capillary.mjs';
import {liquidGold, waterSurfaceTension} from '../src/physics/materials.mjs';

test('zero gravity recovers a spherical surface and analytical cap volume', () => {
  const b = 1.1, a = 0.55;
  const p = integrateProfile(b, 0, a, {collect: true});
  assert.equal(p.ok, true);
  const height = b + Math.sqrt(b * b - a * a);
  const volume = Math.PI * height * height * (b - height / 3);
  assert.ok(Math.abs(p.height - height) < 1e-7);
  assert.ok(Math.abs(p.volume - volume) < 1e-7);
  for (const point of p.points) assert.ok(Math.abs(point.r ** 2 + (point.z - b) ** 2 - b ** 2) < 1e-7);
});

test('volume, circular support, and independent vertical force balance', () => {
  const result = solvePendantDrop();
  assert.equal(result.ok, true);
  assert.ok(result.metrics.volumeError < 1e-7);
  assert.ok(result.metrics.forceResidual < 1e-6);
  assert.ok(Math.abs(result.profile.points.at(-1).r - result.params.nozzleRatio) < 1e-8);
});

test('refinement converges independently of the volume root tolerance', () => {
  const p = {radiusMm: 1.4};
  const coarse = solvePendantDrop(p, {step: 0.016});
  const medium = solvePendantDrop(p, {step: 0.008});
  const fine = solvePendantDrop(p, {step: 0.004});
  for (const r of [coarse, medium, fine]) assert.equal(r.ok, true);
  const a = Math.abs(coarse.metrics.heightMm - fine.metrics.heightMm);
  const b = Math.abs(medium.metrics.heightMm - fine.metrics.heightMm);
  assert.ok(b < a, {a, b});
  assert.ok(a < 1e-5);
});

test('Bond-number similarity preserves the dimensionless shape', () => {
  const a = solvePendantDrop({radiusMm: 0.7, surfaceTension: 0.6});
  const b = solvePendantDrop({radiusMm: 1.4, surfaceTension: 2.4});
  assert.equal(a.ok, true); assert.equal(b.ok, true);
  assert.ok(Math.abs(a.profile.b - b.profile.b) < 1e-10);
  assert.ok(Math.abs(b.metrics.heightMm / a.metrics.heightMm - 2) < 1e-10);
  assert.ok(Math.abs(b.metrics.volumeMicrolitres / a.metrics.volumeMicrolitres - 8) < 1e-10);
});

test('gravity stretches the default drop while volume stays fixed', () => {
  const zero = solvePendantDrop({gravity: 0});
  const earth = solvePendantDrop();
  assert.ok(earth.metrics.heightMm > zero.metrics.heightMm);
  assert.ok(Math.abs(earth.metrics.volumeMicrolitres - zero.metrics.volumeMicrolitres) < 1e-7);
  assert.equal(physicalScales({gravity: 0}).capillaryLengthM, null);
});

test('unresolved branch is reported without inventing a physical shape', () => {
  const r = solvePendantDrop({gravity: 40, radiusMm: 3, surfaceTension: 0.01});
  assert.equal(r.ok, false); assert.equal(r.profile, undefined);
  assert.match(r.reason, /not a detachment prediction/);
});

test('invalid input, including non-finite numbers, is rejected', () => {
  for (const bad of [{surfaceTension: 0}, {radiusMm: -1}, {gravity: NaN}, {density: Infinity}, {density: 1, ambientDensity: 2}, {radiusMm: '1'}]) assert.throws(() => validatePhysics(bad), RangeError);
  assert.throws(() => solvePendantDrop({}, {step: 0}), RangeError);
});

test('reference fluid fits and supported temperature ranges', () => {
  assert.ok(Math.abs(waterSurfaceTension() - 0.0727361404) < 1e-10);
  const gold = liquidGold(1400);
  assert.ok(Math.abs(gold.density - 17309.28) < 1e-8);
  assert.ok(Math.abs(gold.surfaceTension - 1.12855) < 1e-10);
  assert.throws(() => liquidGold(1300), RangeError);
});

test('cosmetic keys cannot change the physical model', () => {
  const a = validatePhysics({material: 'gold', background: '#000000'});
  const b = validatePhysics({material: 'jelly', background: '#ffffff'});
  assert.deepEqual(a, b);
});
