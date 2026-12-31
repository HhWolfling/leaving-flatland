import test from 'node:test';
import assert from 'node:assert/strict';
import {buildAtelier,buildPhysicalDrop} from '../src/geometry/meshes.mjs';
import {solvePendantDrop} from '../src/physics/capillary.mjs';
import {lookAt,perspective,multiply} from '../src/rendering/math.mjs';

function inspectMesh(mesh){
  assert.equal(mesh.length%21,0);assert.ok(mesh.length>0);
  for(let i=0;i<mesh.length;i+=7){
    for(let k=0;k<7;k++)assert.ok(Number.isFinite(mesh[i+k]));
    assert.ok(Math.abs(Math.hypot(mesh[i+3],mesh[i+4],mesh[i+5])-1)<1e-5);
  }
  for(let i=0;i<mesh.length;i+=21){
    const ab=[mesh[i+7]-mesh[i],mesh[i+8]-mesh[i+1],mesh[i+9]-mesh[i+2]],ac=[mesh[i+14]-mesh[i],mesh[i+15]-mesh[i+1],mesh[i+16]-mesh[i+2]];
    const n=[ab[1]*ac[2]-ab[2]*ac[1],ab[2]*ac[0]-ab[0]*ac[2],ab[0]*ac[1]-ab[1]*ac[0]];
    assert.ok(n[0]*mesh[i+3]+n[1]*mesh[i+4]+n[2]*mesh[i+5]>=-1e-6);
  }
}
test('all artistic materials create finite, consistently oriented meshes',()=>{
  for(const material of ['alloy','jelly','droplets'])inspectMesh(buildAtelier({stage:3,material}));
});
test('physical mesh preserves the solved data and failed solves stay empty',()=>{
  const result=solvePendantDrop(),before=JSON.stringify(result.profile);
  inspectMesh(buildPhysicalDrop(result));assert.equal(JSON.stringify(result.profile),before);
  assert.equal(buildPhysicalDrop({ok:false}).length,0);
});
test('camera transform maps its target inside the clipping volume',()=>{
  const m=multiply(perspective(.6,1.5,.1,100),lookAt([0,1,10],[0,0,0]));
  const w=m[15];assert.ok(w>0);assert.ok(Math.abs(m[12]/w)<1e-6);assert.ok(Math.abs(m[13]/w)<1e-6);assert.ok(Math.abs(m[14]/w)<1);
});
