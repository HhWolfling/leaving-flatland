import {cantorLevels} from './cantor.mjs';
import {normalize, cross, subtract} from '../rendering/math.mjs';

class MeshBuilder {
  constructor(){this.vertices=[];}
  triangle(a,b,c){
    const ab=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],ac=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],n=cross(ab,ac);
    if(n[0]*a[3]+n[1]*a[4]+n[2]*a[5]<0)this.vertices.push(...a,...c,...b);
    else this.vertices.push(...a,...b,...c);
  }
  surface(uCount,vCount,evaluate){
    const grid=[];
    for(let i=0;i<=uCount;i++){const row=[];for(let j=0;j<=vCount;j++)row.push(evaluate(i/uCount,j/vCount));grid.push(row);}
    for(let i=0;i<uCount;i++)for(let j=0;j<vCount;j++){
      const a=grid[i][j],b=grid[i+1][j],c=grid[i+1][j+1],d=grid[i][j+1];
      this.triangle(a,b,c);this.triangle(a,c,d);
    }
  }
  finish(){return new Float32Array(this.vertices);}
}

function tube(builder, curve, radius, tint, segments=32, sides=14){
  builder.surface(segments,sides,(u,v)=>{
    const p=curve(u), before=curve(Math.max(0,u-0.001)),after=curve(Math.min(1,u+0.001));
    const tangent=normalize(subtract(after,before));
    const base=normalize(cross(tangent,Math.abs(tangent[2])<0.9?[0,0,1]:[0,1,0]));
    const binormal=cross(tangent,base), a=v*Math.PI*2;
    const normal=base.map((x,i)=>x*Math.cos(a)+binormal[i]*Math.sin(a));
    const r=typeof radius==='function'?radius(u):radius;
    return [...p.map((x,i)=>x+r*normal[i]),...normal,typeof tint==='function'?tint(u):tint];
  });
}

function ellipsoid(builder,center,radii,tint,pear=0){
  const small=Math.max(...radii)<.05;
  builder.surface(small?8:18,small?10:20,(u,v)=>{
    const phi=u*Math.PI,theta=v*2*Math.PI, yy=Math.cos(phi);
    const swell=1-pear*yy;
    const q=[Math.sin(phi)*Math.cos(theta)*swell,yy,Math.sin(phi)*Math.sin(theta)*swell];
    const p=q.map((x,i)=>center[i]+radii[i]*x);
    // Surface normal from independent meridian derivatives (including pear shape).
    const dr=Math.cos(phi)*swell+pear*Math.sin(phi)**2,dy=-Math.sin(phi);
    const n=normalize([-dy*Math.cos(theta)/radii[0],dr/radii[1],-dy*Math.sin(theta)/radii[2]]);
    return [...p,...n,tint];
  });
}

export function buildAtelier({stage=4,ratio=1/3,flow=0.5,material='alloy'}={}){
  const mesh=new MeshBuilder(), rows=cantorLevels(stage,ratio);
  const span=5.5, top=stage*0.43;
  rows.forEach((row,n)=>{
    const y=top-n*0.86;
    for(const interval of row){
      const x0=(interval.left-0.5)*span,x1=(interval.right-0.5)*span,length=x1-x0,mid=(x0+x1)/2;
      const radius=Math.min(length*0.18,0.12*0.87**n),tint=(mid/span+0.5);
      if(material==='droplets'){
        tube(mesh,u=>[x0+length*u,y,0],Math.max(0.006,radius*0.11),tint,8,7);
        ellipsoid(mesh,[mid,y,0],[Math.min(length*.24,.34),Math.min(length*.24,.34),Math.min(length*.24,.34)],tint);
      }else{
        const curve=u=>[x0+length*u,y-Math.sin(Math.PI*u)*flow*Math.min(.16,length*.045),flow*.075*Math.sin(3*Math.PI*u+n)];
        tube(mesh,curve,u=>radius*(.86+.14*Math.cos(4*Math.PI*u))*(.28+.72*Math.sin(Math.PI*u)**.22),tint,Math.max(12,Math.ceil(length*18)),18);
        ellipsoid(mesh,curve(0),[radius*.28,radius*.28,radius*.28],tint);
        ellipsoid(mesh,curve(1),[radius*.28,radius*.28,radius*.28],tint);
      }
      if(n<stage){
        for(const target of [interval.left+(interval.right-interval.left)*ratio/2,interval.right-(interval.right-interval.left)*ratio/2]){
          const endX=(target-.5)*span;
          tube(mesh,u=>[mid+(endX-mid)*u,y-u*.86-flow*.12*Math.sin(Math.PI*u),-.13],0.007,tint,18,6);
        }
      }
      if(flow>.05 && material!=='droplets'){
        const dropRadius=Math.min(length*.1,.11)*(.6+flow*.4);
        const dropY=y-.15-flow*.14;
        tube(mesh,u=>[mid,y-u*(.15+flow*.14),0],Math.max(.004,dropRadius*.14),tint,7,7);
        ellipsoid(mesh,[mid,dropY-dropRadius*.5,0],[dropRadius,dropRadius*(1.15+flow*.6),dropRadius],tint,.2);
      }
    }
  });
  return mesh.finish();
}

export function buildPhysicalDrop(result){
  if(!result?.ok)return new Float32Array();
  const mesh=new MeshBuilder(),p=result.profile, points=p.points;
  // All world positions below are a uniform display rescaling of the solved surface.
  const scale=3.45/p.height, offset=-1.85;
  const stride=Math.max(1,Math.floor(points.length/220));
  const sampled=points.filter((_,i)=>i%stride===0);
  if(sampled.at(-1)!==points.at(-1))sampled.push(points.at(-1));
  mesh.surface(sampled.length-1,64,(u,v)=>{
    const k=Math.round(u*(sampled.length-1)),q=sampled[k],a=v*2*Math.PI;
    const normal=[Math.sin(q.psi)*Math.cos(a),-Math.cos(q.psi),Math.sin(q.psi)*Math.sin(a)];
    return [q.r*scale*Math.cos(a),q.z*scale+offset,q.r*scale*Math.sin(a),...normal,.36];
  });
  const support=points.at(-1).r*scale,top=p.height*scale+offset;
  tube(mesh,u=>[support*Math.cos(2*Math.PI*u),top,support*Math.sin(2*Math.PI*u)],.025,.95,64,10);
  tube(mesh,u=>[support*Math.cos(2*Math.PI*u),top+.14,support*Math.sin(2*Math.PI*u)],.014,.95,64,8);
  // A short support sleeve is scenery, not part of the computed free surface.
  mesh.surface(1,64,(u,v)=>{
    const a=2*Math.PI*v;
    return [support*Math.cos(a),top+u*.14,support*Math.sin(a),Math.cos(a),0,Math.sin(a),.95];
  });
  return mesh.finish();
}
