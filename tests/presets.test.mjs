import test from 'node:test';
import assert from 'node:assert/strict';
import {defaultState,parsePreset,serializePreset} from '../src/ui/presets.mjs';
import {profileCSV} from '../src/ui/exports.mjs';
import {solvePendantDrop} from '../src/physics/capillary.mjs';

test('preset export/import preserves scientific and visual settings',()=>{
  const state=defaultState();state.visual.background='#ffffff';state.physics.gravity=0;
  const copy=parsePreset(serializePreset(state));
  assert.equal(copy.visual.background,'#ffffff');assert.equal(copy.physics.gravity,0);
  assert.equal(serializePreset(copy),serializePreset(state));
});
test('preset import rejects invalid colours, unknown versions and invalid physics',()=>{
  for(const mutate of [s=>s.visual.background='url(javascript:bad)',s=>s.format='v9',s=>s.physics.surfaceTension=0,s=>s.visual.stage=2.5,s=>s.physics=null,s=>s.visual=[]]){
    const s=defaultState();mutate(s);assert.throws(()=>parsePreset(JSON.stringify(s)));
  }
  assert.throws(()=>parsePreset('x'.repeat(250001)));
});
test('changed fluid numbers cannot retain a misleading reference label',()=>{
  const state=defaultState();state.physics.density=1000;
  assert.equal(parsePreset(JSON.stringify(state)).fluidPreset,'custom');
  assert.equal(parsePreset(serializePreset(defaultState())).fluidPreset,'gold');
});
test('CSV uses millimetres and microlitres, including the final volume',()=>{
  const r=solvePendantDrop(),csv=profileCSV(r),rows=csv.trim().split('\n');
  const last=rows.at(-1).split(',').map(Number);
  assert.ok(Math.abs(last[1]-r.metrics.supportRadiusMm)<1e-9);
  assert.ok(Math.abs(last[4]-r.metrics.volumeMicrolitres)<1e-8);
  assert.ok(Math.abs(last[5]-r.metrics.freeSurfaceAreaMm2)<1e-8);
});
