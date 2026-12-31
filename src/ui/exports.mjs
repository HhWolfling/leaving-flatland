export function saveBlob(blob,filename){
  const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=filename;
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
export function saveText(text,filename,type='application/json'){saveBlob(new Blob([text],{type}),filename);}
export async function savePNG(renderer){
  renderer.draw();
  const blob=await new Promise(resolve=>renderer.canvas.toBlob(resolve,'image/png'));
  if(!blob)throw new Error('The image could not be exported.');
  saveBlob(blob,'leaving-flatland.png');
}
export function profileCSV(result){
  if(!result?.ok)throw new Error('Solve a droplet before exporting its profile.');
  const radiusMm=result.params.radiusMm;
  return 'arc_length_mm,radius_mm,height_from_apex_mm,tangent_angle_rad,cumulative_volume_uL,cumulative_free_area_mm2\n'+result.profile.points.map(p=>[
    p.s*radiusMm,p.r*radiusMm,p.z*radiusMm,p.psi,p.volume*radiusMm**3,p.area*radiusMm**2,
  ].map(v=>v.toPrecision(12)).join(',')).join('\n')+'\n';
}
