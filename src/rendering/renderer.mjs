import {vertexShader,fragmentShader,backgroundVertex,backgroundFragment} from './shaders.mjs';
import {buildAtelier,buildPhysicalDrop} from '../geometry/meshes.mjs';
import {cantorLevels} from '../geometry/cantor.mjs';
import {hexToLinear,lookAt,perspective,multiply} from './math.mjs';

function program(gl,vertex,fragment){
  const shaders=[gl.VERTEX_SHADER,gl.FRAGMENT_SHADER].map((type,i)=>{
    const shader=gl.createShader(type);gl.shaderSource(shader,i===0?vertex:fragment);gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)){const message=gl.getShaderInfoLog(shader);gl.deleteShader(shader);throw new Error(message);}
    return shader;
  });
  const p=gl.createProgram();for(const shader of shaders)gl.attachShader(p,shader);gl.linkProgram(p);
  for(const shader of shaders)gl.deleteShader(shader);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS)){const message=gl.getProgramInfoLog(p);gl.deleteProgram(p);throw new Error(message);}
  return p;
}

export class WebGLRenderer {
  constructor(canvas){
    this.canvas=canvas;this.kind='WebGL2';this.camera={yaw:0,pitch:.10,zoom:1};
    const gl=canvas.getContext('webgl2',{alpha:false,antialias:true,preserveDrawingBuffer:true});
    if(!gl)throw new Error('WebGL2 is not available.');
    this.gl=gl;this.program=program(gl,vertexShader,fragmentShader);this.bg=program(gl,backgroundVertex,backgroundFragment);
    this.locations=Object.fromEntries(['uViewProjection','uCamera','uColourA','uColourB','uBackground','uRoughness','uIor','uExposure','uLightAngle','uMaterial'].map(k=>[k,gl.getUniformLocation(this.program,k)]));
    this.bgLocations=Object.fromEntries(['uColourA','uColourB','uBackground'].map(k=>[k,gl.getUniformLocation(this.bg,k)]));
    this.vao=gl.createVertexArray();this.buffer=gl.createBuffer();gl.bindVertexArray(this.vao);gl.bindBuffer(gl.ARRAY_BUFFER,this.buffer);
    for(const [index,size,offset] of [[0,3,0],[1,3,12],[2,1,24]]){gl.enableVertexAttribArray(index);gl.vertexAttribPointer(index,size,gl.FLOAT,false,28,offset);}
    this.count=0;this.key='';this.result=null;
    this.observer=new ResizeObserver(()=>this.draw());this.observer.observe(canvas);
    canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();this.lost=true;canvas.dispatchEvent(new CustomEvent('renderlost',{bubbles:true}));});
    canvas.addEventListener('webglcontextrestored',()=>location.reload());
  }
  update(state,result){
    this.state=state;
    const v=state.visual;
    const key=state.mode==='atelier'?JSON.stringify([v.stage,v.ratio,v.flow,v.material]):'capillary';
    if(key!==this.key||(state.mode==='capillary'&&result!==this.result)){
      const vertices=state.mode==='atelier'?buildAtelier(v):buildPhysicalDrop(result);
      this.gl.bindBuffer(this.gl.ARRAY_BUFFER,this.buffer);this.gl.bufferData(this.gl.ARRAY_BUFFER,vertices,this.gl.STATIC_DRAW);
      this.count=vertices.length/7;this.key=key;this.result=result;
    }
    this.draw();
  }
  draw(){
    if(!this.state||this.lost)return;
    const gl=this.gl,rect=this.canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2);
    const width=Math.max(1,Math.round(rect.width*dpr)),height=Math.max(1,Math.round(rect.height*dpr));
    if(this.canvas.width!==width||this.canvas.height!==height){this.canvas.width=width;this.canvas.height=height;}
    gl.viewport(0,0,width,height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    const v=this.state.visual,colours={uColourA:hexToLinear(v.colourA),uColourB:hexToLinear(v.colourB),uBackground:hexToLinear(v.background)};
    gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.useProgram(this.bg);gl.bindVertexArray(null);
    for(const [key,value] of Object.entries(colours))gl.uniform3fv(this.bgLocations[key],value);
    gl.drawArrays(gl.TRIANGLES,0,3);
    if(!this.count)return;
    const aspect=width/height,base=this.state.mode==='atelier'?10.2:7.6;
    const distance=base*Math.max(1,.95/aspect)*this.camera.zoom,{yaw,pitch}=this.camera;
    const eye=[Math.sin(yaw)*Math.cos(pitch)*distance,Math.sin(pitch)*distance,Math.cos(yaw)*Math.cos(pitch)*distance];
    const matrix=multiply(perspective(.6,aspect,.1,100),lookAt(eye,[0,0,0]));
    gl.enable(gl.DEPTH_TEST);gl.useProgram(this.program);gl.bindVertexArray(this.vao);
    gl.uniformMatrix4fv(this.locations.uViewProjection,false,matrix);gl.uniform3fv(this.locations.uCamera,eye);
    for(const [key,value] of Object.entries(colours))gl.uniform3fv(this.locations[key],value);
    gl.uniform1f(this.locations.uRoughness,v.roughness);gl.uniform1f(this.locations.uIor,v.ior);gl.uniform1f(this.locations.uExposure,v.exposure);
    gl.uniform1f(this.locations.uLightAngle,v.lightAngle*Math.PI/180);gl.uniform1i(this.locations.uMaterial,{alloy:0,jelly:1,droplets:2}[v.material]);
    gl.drawArrays(gl.TRIANGLES,0,this.count);
  }
  rotate(dx,dy=0){this.camera.yaw+=dx;this.camera.pitch=Math.max(-.65,Math.min(.65,this.camera.pitch+dy));this.draw();}
  zoom(factor){this.camera.zoom=Math.max(.6,Math.min(1.7,this.camera.zoom*factor));this.draw();}
  resetCamera(){this.camera={yaw:0,pitch:.10,zoom:1};this.draw();}
}

class CanvasRenderer {
  constructor(canvas,reason){this.canvas=canvas;this.ctx=canvas.getContext('2d');this.kind='2D fallback';this.reason=reason;this.observer=new ResizeObserver(()=>this.draw());this.observer.observe(canvas);}
  update(state,result){this.state=state;this.result=result;this.draw();}
  draw(){
    if(!this.state)return;
    const rect=this.canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2),w=rect.width,h=rect.height;
    this.canvas.width=w*dpr;this.canvas.height=h*dpr;const ctx=this.ctx;ctx.setTransform(dpr,0,0,dpr,0,0);
    const v=this.state.visual;ctx.fillStyle=v.background;ctx.fillRect(0,0,w,h);
    const gradient=ctx.createLinearGradient(w*.25,0,w*.7,0);
    gradient.addColorStop(0,v.colourA);gradient.addColorStop(.3,'#fff8e6');gradient.addColorStop(.45,v.colourA);gradient.addColorStop(.65,'#44404a');gradient.addColorStop(.78,v.colourB);gradient.addColorStop(1,'#fbf8f2');
    ctx.fillStyle=gradient;ctx.strokeStyle=gradient;ctx.lineCap='round';
    if(this.state.mode==='atelier'){
      const rows=cantorLevels(v.stage,v.ratio),pad=28,dy=(h-110)/(rows.length+1),top=55;
      for(const [n,row] of rows.entries())for(const p of row){
        const x=pad+p.left*(w-2*pad),ww=(p.right-p.left)*(w-2*pad),y=top+(n+.5)*dy;
        if(v.material==='droplets'){ctx.beginPath();ctx.arc(x+ww/2,y,Math.min(ww*.35,15),0,2*Math.PI);ctx.fill();}
        else{ctx.beginPath();ctx.roundRect(x,y-8,ww,16,Math.min(8,ww/2));ctx.fill();}
      }
    }else if(this.result?.ok){
      const p=this.result.profile,scale=Math.min((h-110)/p.height,(w-70)/(2*Math.max(...p.points.map(q=>q.r))));
      const bottom=h*.5+p.height*scale*.5;ctx.beginPath();
      p.points.forEach((q,i)=>{const x=w*.5+q.r*scale,y=bottom-q.z*scale;i===0?ctx.moveTo(x,y):ctx.lineTo(x,y);});
      for(let i=p.points.length-1;i>=0;i--){const q=p.points[i];ctx.lineTo(w*.5-q.r*scale,bottom-q.z*scale);}
      ctx.closePath();ctx.fill();
    }
  }
  rotate(){} zoom(){} resetCamera(){}
}

export function createRenderer(canvas){
  try{return new WebGLRenderer(canvas);}catch(error){
    const replacement=canvas.cloneNode(true);canvas.replaceWith(replacement);
    return new CanvasRenderer(replacement,error.message);
  }
}
