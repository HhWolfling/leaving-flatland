// Analytic studio lighting, GGX reflection and stylized transmission.
// Optical appearance is an artistic shader, not calibrated spectral optics.
export const vertexShader = `#version 300 es
precision highp float;
layout(location=0) in vec3 aPosition;
layout(location=1) in vec3 aNormal;
layout(location=2) in float aTint;
uniform mat4 uViewProjection;
out vec3 vPosition;
out vec3 vNormal;
out float vTint;
void main(){vPosition=aPosition;vNormal=aNormal;vTint=aTint;gl_Position=uViewProjection*vec4(aPosition,1.0);}
`;

export const fragmentShader = `#version 300 es
precision highp float;
in vec3 vPosition;
in vec3 vNormal;
in float vTint;
uniform vec3 uCamera;
uniform vec3 uColourA;
uniform vec3 uColourB;
uniform vec3 uBackground;
uniform float uRoughness;
uniform float uIor;
uniform float uExposure;
uniform float uLightAngle;
uniform int uMaterial;
out vec4 fragColor;
const float PI=3.14159265359;
vec3 environment(vec3 d,float rough){
  float c=cos(uLightAngle),s=sin(uLightAngle);
  d=vec3(c*d.x+s*d.z,d.y,-s*d.x+c*d.z);
  vec3 base=mix(uBackground*.42+vec3(.006),uBackground*.92+vec3(.018),smoothstep(-.4,.8,d.y));
  float width=.065+rough*.25;
  float strip=exp(-pow((d.y-.37)/width,2.0))*smoothstep(-.45,.35,d.z);
  float side=exp(-pow((d.x+.60)/(.09+rough*.18),2.0))*smoothstep(-.8,.7,d.y)*smoothstep(-.6,.6,d.z);
  float rim=exp(-pow((d.x-.80)/(.07+rough*.12),2.0))*smoothstep(-.7,.4,d.z);
  return base+strip*vec3(3.2,2.8,2.25)+side*vec3(2.2,2.5,3.0)+rim*vec3(1.7,1.2,.9);
}
vec3 fresnel(float c,vec3 f0){return f0+(1.0-f0)*pow(clamp(1.0-c,0.0,1.0),5.0);}
float distribution(float nh,float a){float a2=a*a;float d=nh*nh*(a2-1.0)+1.0;return a2/(PI*d*d+1e-6);}
float geometry(float nv,float k){return nv/(nv*(1.0-k)+k);}
vec3 directLight(vec3 N,vec3 V,vec3 L,vec3 radiance,vec3 base,vec3 f0,float metal){
  vec3 H=normalize(V+L);float nl=max(dot(N,L),0.0),nv=max(dot(N,V),.0001),nh=max(dot(N,H),0.0);
  float a=max(.025,uRoughness*uRoughness),k=pow(uRoughness+1.0,2.0)/8.0;
  vec3 F=fresnel(max(dot(H,V),0.0),f0);
  vec3 spec=distribution(nh,a)*geometry(nv,k)*geometry(nl,k)*F/max(4.0*nv*nl,.0001);
  return ((1.0-F)*(1.0-metal)*base/PI+spec)*radiance*nl;
}
vec3 tonemap(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.0,1.0);}
vec3 toSrgb(vec3 x){return mix(12.92*x,1.055*pow(max(x,vec3(0)),vec3(1.0/2.4))-.055,step(vec3(.0031308),x));}
void main(){
  vec3 N=normalize(vNormal);if(!gl_FrontFacing)N=-N;
  vec3 V=normalize(uCamera-vPosition);
  vec3 base=mix(uColourA,uColourB,smoothstep(.15,.85,vTint));
  float metal=uMaterial==0?1.0:0.0;
  float dielectric=pow((uIor-1.0)/(uIor+1.0),2.0);
  vec3 f0=mix(vec3(dielectric),base,metal);
  vec3 F=fresnel(max(dot(N,V),0.0),f0);
  vec3 R=reflect(-V,N);
  vec3 reflected=environment(R,uRoughness)*F;
  vec3 light=directLight(N,V,normalize(vec3(-3.2,4.0,3.5)-vPosition),vec3(2.4,2.1,1.7),base,f0,metal);
  light+=directLight(N,V,normalize(vec3(3.5,.4,2.0)-vPosition),vec3(.7,.9,1.2),base,f0,metal);
  vec3 colour=reflected+light;
  if(uMaterial!=0){
    vec3 T=refract(-V,N,1.0/uIor);
    vec3 transmitted=environment(T,.12)*mix(vec3(1),sqrt(max(base,vec3(.001))),uMaterial==1?.7:.3);
    float thickness=1.0-max(dot(N,V),0.0);
    vec3 absorption=exp(-(.25+thickness*2.0)*(vec3(1)-base));
    colour=mix(transmitted*absorption,base*.18,uMaterial==1?.25:.05)*(1.0-F)+reflected+light*.45;
    vec3 iridescence=.5+.5*cos(vec3(0,2.094,4.188)+thickness*9.0+vPosition.y*.35);
    colour+=iridescence*pow(thickness,3.0)*(uMaterial==1?.22:.12);
  }
  fragColor=vec4(toSrgb(tonemap(colour*uExposure)),1.0);
}
`;

export const backgroundVertex = `#version 300 es
precision highp float;
out vec2 vUV;
void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));vUV=p;gl_Position=vec4(p*2.0-1.0,0,1);}
`;

export const backgroundFragment = `#version 300 es
precision highp float;
in vec2 vUV;
uniform vec3 uBackground;
uniform vec3 uColourA;
uniform vec3 uColourB;
out vec4 fragColor;
vec3 toSrgb(vec3 x){return mix(12.92*x,1.055*pow(max(x,vec3(0)),vec3(1.0/2.4))-.055,step(vec3(.0031308),x));}
void main(){vec2 p=vUV-.5;float vignette=1.0-.28*dot(p,p);float glow=exp(-dot(p-vec2(-.2,.2),p-vec2(-.2,.2))*7.0);
vec3 colour=uBackground*vignette+mix(uColourA,uColourB,vUV.x)*glow*.009;
fragColor=vec4(toSrgb(colour),1);}
`;
