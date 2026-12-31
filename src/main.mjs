import {createRenderer} from './rendering/renderer.mjs';
import {defaultState,PALETTES,parsePreset,serializePreset} from './ui/presets.mjs';
import {savePNG,saveText,profileCSV} from './ui/exports.mjs';
import {solvePendantDrop,validatePhysics} from './physics/capillary.mjs';
import {FLUIDS} from './physics/materials.mjs';
import {cantorMetrics} from './geometry/cantor.mjs';

const $=id=>document.getElementById(id);
let state=defaultState(),result=null,requestId=0,timer=null,orbitId=null,worker=null,lastFrame=0;
const renderer=createRenderer($('scene'));
$('startup-message').hidden=true;
$('render-kind').textContent=renderer.kind==='WebGL2'?'3D MATERIAL STUDY':'2D FALLBACK';
if(renderer.kind!=='WebGL2'){$('drag-hint').textContent='Shaded profile';for(const id of ['rotate-left','rotate-right','zoom-in','zoom-out','orbit-toggle'])$(id).disabled=true;}
try{
  if(!window.FLATLAND_STANDALONE&&typeof Worker!=='undefined'){
    worker=new Worker(new URL('./physics/worker.mjs',import.meta.url),{type:'module'});
    worker.onmessage=({data})=>receive(data);
    worker.onerror=()=>{worker.terminate();worker=null;if(state.mode==='capillary')requestSolve();};
  }
}catch{worker=null;}

function feedback(message,error=false){$('feedback').textContent=message;$('feedback').classList.toggle('error',error);}
function message(text){$('stage-message').textContent=text;$('stage-message').hidden=!text;}
function pressed(selector,attribute,value){for(const b of document.querySelectorAll(selector))b.setAttribute('aria-pressed',String(b.getAttribute(attribute)===value));}
function setMetrics(labels,values){labels.forEach((v,i)=>$('metric-label-'+(i+1)).textContent=v);values.forEach((v,i)=>$('metric-'+(i+1)).textContent=v);}

function syncControls(){
  const v=state.visual,p=state.physics;
  const values={'roughness':v.roughness,'ior':v.ior,'colour-a':v.colourA,'colour-b':v.colourB,'background':v.background,'light-angle':v.lightAngle,'exposure':v.exposure,'rule':v.ratio,'depth':v.stage,'flow':v.flow,'fluid':state.fluidPreset,'surface-tension':p.surfaceTension,'density':p.density,'drop-radius':p.radiusMm,'gravity':p.gravity,'support':p.nozzleRatio};
  for(const [id,value] of Object.entries(values))$(id).value=String(value);
  pressed('[data-mode]','data-mode',state.mode);pressed('[data-material]','data-material',v.material);
  const palette=Object.entries(PALETTES).find(([,x])=>['colourA','colourB','background'].every(k=>x[k].toLowerCase()===v[k].toLowerCase()))?.[0];
  pressed('[data-palette]','data-palette',palette??'custom');
  $('ior-field').hidden=v.material==='alloy';
  $('atelier-controls').hidden=state.mode!=='atelier';$('physics-controls').hidden=state.mode!=='capillary';
  updateLabels();
}
function updateLabels(){
  const v=state.visual,p=state.physics;
  for(const [id,value] of Object.entries({'roughness-value':v.roughness.toFixed(2),'ior-value':v.ior.toFixed(2),'light-angle-value':Math.round(v.lightAngle)+'°','exposure-value':v.exposure.toFixed(2),'depth-value':String(v.stage),'flow-value':v.flow.toFixed(2),'drop-radius-value':p.radiusMm.toFixed(2),'gravity-value':p.gravity.toFixed(2),'support-value':p.nozzleRatio.toFixed(2)}))$(id).textContent=value;
  const names={alloy:'Molten alloy',jelly:'Translucent jelly',droplets:'Glass droplets'};
  $('stage-caption').textContent=names[v.material];
  $('study-number').textContent=state.mode==='atelier'?'STUDY 01':'STUDY 02';
  $('study-title').textContent=state.mode==='atelier'?'The first absence':'Leaving Flatland';
  $('stage-mode').textContent=state.mode==='atelier'?'ARTISTIC CONSTRUCTION':'CALCULATED EQUILIBRIUM';
  $('stage-label').textContent=state.mode==='atelier'?'Stage '+v.stage:'Fixed volume';
  if(state.mode==='atelier'){
    const m=cantorMetrics(v.stage,v.ratio);
    setMetrics(['Retained intervals','Length retained','Limiting dimension'],[String(m.count),(m.retainedLength*100).toFixed(2)+'%',m.limitDimension.toFixed(3)]);
    $('model-status').textContent='Finite Cantor intervals; thickness, hanging threads and deformation are artistic. Bisection counts partition pieces, not separated components.';
    $('calculation-note').innerHTML='<p>The intervals follow a finite Cantor construction. The shader adds reflection and an artistic interpretation of transmission. Materials and light do not change interval locations.</p><p>The dimension shown belongs to the infinite limiting set. A finite union of positive-length intervals has dimension 1.</p>';
    renderer.canvas.setAttribute('aria-label',`${names[v.material]} interpretation of a stage ${v.stage} Cantor construction: ${m.count} intervals, ${(m.retainedLength*100).toFixed(2)} percent length retained. Hanging threads and thickness are artistic.`);
  }else{
    $('calculation-note').innerHTML='<p>A numerical Young–Laplace solve balances curvature, surface tension and hydrostatic pressure. Drop volume and support radius are prescribed; apex pressure is found by shooting.</p><p>Only stationary, axisymmetric shapes on a compact branch are searched. Flow, breakup, coalescence, viscosity and stability are not calculated. Shaders provide artistic optics.</p><p>Gas density is neglected in the reference presets. The drop is uniformly fitted to the frame; read the millimetre measurements for physical size.</p>';
  }
  $('export-profile').disabled=state.mode!=='capillary'||!result?.ok;
  $('export-model').disabled=state.mode!=='capillary'||!result?.ok;
}
function render(){updateLabels();renderer.update(state,result);}
function receive(data){
  if(data.id!==requestId||state.mode!=='capillary')return;
  if(data.error){result=null;message(data.error);$('model-status').textContent=data.error;feedback(data.error,true);setMetrics(['Bond number','Volume · µL','Height · mm'],['—','—','—']);}
  else{
    result=data.result;
    if(result.ok){
      message('');feedback('');
      setMetrics(['Bond number','Volume · µL','Height · mm'],[result.scales.bond.toFixed(3),result.metrics.volumeMicrolitres.toFixed(3),result.metrics.heightMm.toFixed(3)]);
      $('model-status').textContent=`Volume error ${(result.metrics.volumeError*100).toExponential(1)}%. Support radius ${result.metrics.supportRadiusMm.toFixed(3)} mm. Stationary shape; stability and breakup are not calculated.`;
      renderer.canvas.setAttribute('aria-label',`Calculated pendant droplet, ${result.metrics.heightMm.toFixed(3)} millimetres high, volume ${result.metrics.volumeMicrolitres.toFixed(3)} microlitres, Bond number ${result.scales.bond.toFixed(3)}. The shader does not change the physical shape.`);
    }else{
      message(result.reason);$('model-status').textContent=result.reason;
      setMetrics(['Bond number','Target volume · µL','Height · mm'],[result.scales.bond.toFixed(3),(result.scales.targetVolumeM3*1e9).toFixed(3),'—']);
      renderer.canvas.setAttribute('aria-label','No physical profile displayed: '+result.reason);
    }
  }
  render();
}
function requestSolve(){
  clearTimeout(timer);const id=++requestId;result=null;
  if(state.mode!=='capillary'){message('');render();return;}
  message('Balancing the drop…');setMetrics(['Bond number','Volume · µL','Height · mm'],['—','—','—']);$('model-status').textContent='Finding a stationary profile at the chosen volume and support.';render();
  timer=setTimeout(()=>{
    const params={...state.physics};
    try{
      validatePhysics(params);
      if(worker)worker.postMessage({id,params});
      else setTimeout(()=>{if(id!==requestId)return;try{receive({id,result:solvePendantDrop(params)});}catch(error){receive({id,error:error.message});}},0);
    }catch(error){receive({id,error:error.message});}
  },100);
}

for(const b of document.querySelectorAll('[data-mode]'))b.addEventListener('click',()=>{state.mode=b.dataset.mode;syncControls();renderer.resetCamera();requestSolve();});
for(const b of document.querySelectorAll('[data-material]'))b.addEventListener('click',()=>{state.visual.material=b.dataset.material;syncControls();render();});
for(const b of document.querySelectorAll('[data-palette]'))b.addEventListener('click',()=>{Object.assign(state.visual,PALETTES[b.dataset.palette]);syncControls();render();});
for(const [id,key] of [['colour-a','colourA'],['colour-b','colourB'],['background','background']])$(id).addEventListener('input',()=>{state.visual[key]=$(id).value;syncControls();render();});
for(const [id,key] of [['roughness','roughness'],['ior','ior'],['light-angle','lightAngle'],['exposure','exposure'],['depth','stage'],['flow','flow'],['rule','ratio']])$(id).addEventListener('input',()=>{state.visual[key]=Number($(id).value);render();});
for(const [id,key] of [['surface-tension','surfaceTension'],['density','density'],['drop-radius','radiusMm'],['gravity','gravity'],['support','nozzleRatio']])$(id).addEventListener('input',()=>{
  state.physics[key]=Number($(id).value);
  if(['surfaceTension','density'].includes(key)){state.fluidPreset='custom';$('fluid').value='custom';}
  requestSolve();
});
$('fluid').addEventListener('change',()=>{
  state.fluidPreset=$('fluid').value;const fluid=FLUIDS[state.fluidPreset];
  if(fluid)Object.assign(state.physics,{surfaceTension:fluid.surfaceTension,density:fluid.density,ambientDensity:fluid.ambientDensity});
  syncControls();requestSolve();
});
for(const [id,g] of [['zero-gravity',0],['earth-gravity',9.80665]])$(id).addEventListener('click',()=>{state.physics.gravity=g;syncControls();requestSolve();});
$('save-preset').addEventListener('click',()=>{try{saveText(serializePreset(state),'leaving-flatland-preset.json');feedback('Preset saved with its physical parameters and palette.');}catch(error){feedback(error.message,true);}});
$('import-preset').addEventListener('click',()=>$('preset-file').click());
$('preset-file').addEventListener('change',async()=>{
  const file=$('preset-file').files?.[0];if(!file)return;
  try{if(file.size>250000)throw new Error('Choose a preset smaller than 250 KB.');const next=parsePreset(await file.text());state=next;syncControls();requestSolve();feedback('Preset opened.');}catch(error){feedback(error.message,true);}finally{$('preset-file').value='';}
});
$('export-png').addEventListener('click',async()=>{try{await savePNG(renderer);feedback('Image saved at the current canvas resolution.');}catch(error){feedback(error.message,true);}});
$('export-profile').addEventListener('click',()=>{try{saveText(profileCSV(result),'leaving-flatland-profile.csv','text/csv');feedback('Profile saved in millimetres and microlitres.');}catch(error){feedback(error.message,true);}});
$('export-model').addEventListener('click',()=>{if(result?.ok)saveText(JSON.stringify({preset:JSON.parse(serializePreset(state)),calculation:result},null,2)+'\n','leaving-flatland-model.json');});
$('reset-all').addEventListener('click',()=>{stopOrbit();state=defaultState();syncControls();renderer.resetCamera();requestSolve();feedback('Returned to the first study.');});
for(const [id,delta] of [['rotate-left',-.22],['rotate-right',.22]])$(id).addEventListener('click',()=>renderer.rotate(delta));
$('zoom-in').addEventListener('click',()=>renderer.zoom(.9));$('zoom-out').addEventListener('click',()=>renderer.zoom(1.1));$('reset-camera').addEventListener('click',()=>renderer.resetCamera());
let pointer=null;
renderer.canvas.addEventListener('pointerdown',event=>{if(renderer.kind!=='WebGL2')return;pointer={id:event.pointerId,x:event.clientX,y:event.clientY};renderer.canvas.setPointerCapture(event.pointerId);});
renderer.canvas.addEventListener('pointermove',event=>{if(!pointer||event.pointerId!==pointer.id)return;renderer.rotate((event.clientX-pointer.x)*.006,(event.clientY-pointer.y)*.002);pointer={id:event.pointerId,x:event.clientX,y:event.clientY};});
for(const event of ['pointerup','pointercancel','lostpointercapture'])renderer.canvas.addEventListener(event,()=>{pointer=null;});
function stopOrbit(){if(orbitId!==null)cancelAnimationFrame(orbitId);orbitId=null;$('orbit-toggle').setAttribute('aria-pressed','false');$('orbit-toggle').textContent='Orbit light';lastFrame=0;}
function animate(now){
  if(lastFrame){state.visual.lightAngle=((state.visual.lightAngle+Math.min(now-lastFrame,100)*.018+180)%360)-180;$('light-angle').value=String(state.visual.lightAngle);updateLabels();renderer.draw();}
  lastFrame=now;orbitId=requestAnimationFrame(animate);
}
$('orbit-toggle').addEventListener('click',()=>{if(orbitId!==null)stopOrbit();else{$('orbit-toggle').setAttribute('aria-pressed','true');$('orbit-toggle').textContent='Pause light';orbitId=requestAnimationFrame(animate);}});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopOrbit();});
renderer.canvas.addEventListener('renderlost',()=>{stopOrbit();message('The graphics context was interrupted. Reload to restore the 3D view.');$('export-png').disabled=true;});
syncControls();render();
