import {DEFAULT_PHYSICS,FLUIDS} from '../physics/materials.mjs';
import {validatePhysics} from '../physics/capillary.mjs';

export const PALETTES=Object.freeze({
  alloy:{name:'Gold & silver',colourA:'#edbd65',colourB:'#c9dfef',background:'#11121b'},
  tide:{name:'Iridescent tide',colourA:'#67dfcf',colourB:'#ba99f8',background:'#101a2b'},
  cherry:{name:'Cherry & moonlight',colourA:'#ed80ad',colourB:'#c4cefa',background:'#221322'},
  moss:{name:'Gold & moss',colourA:'#e7bd6a',colourB:'#a9bf91',background:'#101f18'},
});
export function defaultState(){return {format:'leaving-flatland/v1',mode:'atelier',fluidPreset:'gold',physics:{...DEFAULT_PHYSICS},visual:{
  material:'alloy',...PALETTES.alloy,stage:4,ratio:1/3,flow:.55,roughness:.18,ior:1.45,exposure:1.45,lightAngle:0,
}};}

export function parsePreset(text){
  if(typeof text!=='string'||text.length>250000)throw new Error('Choose a preset JSON file smaller than 250 KB.');
  const p=JSON.parse(text);
  if(!p||p.format!=='leaving-flatland/v1')throw new Error('This is not a Leaving Flatland v1 preset.');
  if(!['atelier','capillary'].includes(p.mode))throw new Error('Unknown view in preset.');
  if(!['gold','water','custom'].includes(p.fluidPreset))throw new Error('Unknown fluid preset.');
  for(const key of ['physics','visual'])if(!p[key]||typeof p[key]!=='object'||Array.isArray(p[key]))throw new Error(`Missing or invalid ${key} settings.`);
  const defaults=defaultState(),v={...defaults.visual,...p.visual};
  if(!['alloy','jelly','droplets'].includes(v.material))throw new Error('Unknown material.');
  for(const key of ['colourA','colourB','background'])if(!/^#[\da-f]{6}$/i.test(v[key]))throw new Error(`Invalid ${key}.`);
  for(const [key,min,max] of [['stage',0,5],['ratio',.25,.5],['flow',0,1.5],['roughness',.04,.8],['ior',1.05,2.1],['exposure',.3,3],['lightAngle',-180,180]]){
    if(typeof v[key]!=='number'||!Number.isFinite(v[key])||v[key]<min||v[key]>max)throw new Error(`Invalid ${key}.`);
  }
  if(!Number.isInteger(v.stage)||![1/3,1/4,1/2].some(r=>Math.abs(r-v.ratio)<1e-12))throw new Error('Invalid construction rule.');
  const visual=Object.fromEntries(['material','colourA','colourB','background','stage','ratio','flow','roughness','ior','exposure','lightAngle'].map(k=>[k,v[k]]));
  const physics=validatePhysics(p.physics),reference=FLUIDS[p.fluidPreset];
  const matchesReference=!reference||['density','ambientDensity','surfaceTension'].every(k=>Math.abs(physics[k]-reference[k])<1e-10);
  return {format:p.format,mode:p.mode,fluidPreset:matchesReference?p.fluidPreset:'custom',physics,visual};
}

export function serializePreset(state){return JSON.stringify(parsePreset(JSON.stringify(state)),null,2)+'\n';}
