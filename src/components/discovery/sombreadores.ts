// Shaders de la escena WebGL de Scila Intelligent (GLSL para Three.js).

// Ruido simplex 3D (Ashima Arts, licencia MIT)
const RUIDO = /* glsl */ `
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0); const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy)); vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz); vec3 l=1.0-g; vec3 i1=min(g.xyz,l.zxy); vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx; vec3 x2=x0-i2+C.yyy; vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857; vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z);
  vec4 x_=floor(j*ns.z); vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy; vec4 y=y_*ns.x+ns.yyyy; vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy); vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0; vec4 s1=floor(b1)*2.0+1.0; vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy; vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x); vec3 p1=vec3(a0.zw,h.y); vec3 p2=vec3(a1.xy,h.z); vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0); m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}`;

// La esfera respira: su superficie se ondula un poco con el ruido
export const VERTICES_ESFERA = /* glsl */ `
uniform float uT, uAmp;
varying vec3 vN;
${RUIDO}
void main(){
  vec3 n = normalize(position);
  float d = snoise(n*1.05 + vec3(uT*0.16, uT*0.12, uT*0.04))*uAmp;
  vN = normalize(normalMatrix*n);
  gl_Position = projectionMatrix*modelViewMatrix*vec4(position*(1.0+d), 1.0);
}`;

// Esfera estilo Siri: cristal oscuro con pétalos de luz translúcidos
// (magenta, cian, azul, violeta y verde) que giran a distinta velocidad, se
// pliegan y se suman en un núcleo blanco. uE: energía; uC: contracción.
export const FRAGMENTOS_ESFERA = /* glsl */ `
uniform float uT, uE, uC;
uniform vec3 uMag, uCia, uAzu, uVio, uVer;
varying vec3 vN;
${RUIDO}
vec3 petalo(vec2 p, float ang, float off, vec2 ej, float curva, vec3 color, float semilla){
  float c = cos(ang), s = sin(ang);
  vec2 q = vec2(c*p.x + s*p.y, -s*p.x + c*p.y);
  q.x -= off;
  q.y -= curva*q.x*q.x;
  q += 0.06*vec2(snoise(vec3(q*1.5, uT*0.1 + semilla)), snoise(vec3(q*1.5 + 4.0, uT*0.1 + semilla)));
  float d = length(q/ej);
  float cuerpo = smoothstep(1.0, 0.93, d);
  float borde = smoothstep(0.5, 1.0, d)*cuerpo;
  float hacia = smoothstep(1.0, -0.7, q.x/ej.x);
  return color*cuerpo*(0.2 + 0.42*borde + 0.16*hacia);
}
void main(){
  vec3 N = normalize(vN);
  vec2 p = N.xy;
  float r = length(p);
  float t = uT;
  float enc = 1.0 - 0.6*uC;
  vec2 q = p*(1.0 + 0.16*r*r)/(enc*1.32);
  vec3 col = mix(vec3(0.07,0.035,0.13), vec3(0.008,0.008,0.025), smoothstep(0.0, 1.0, r));
  col += petalo(q,  t*0.31 + 0.4, 0.3 + 0.06*sin(t*0.53),       vec2(0.43 + 0.05*sin(t*0.41), 0.27), 0.9*sin(t*0.23),        uMag, 1.0);
  col += petalo(q, -t*0.27 + 2.5, 0.32 + 0.05*sin(t*0.47 + 1.0), vec2(0.4, 0.25 + 0.04*sin(t*0.6)),  -0.8*sin(t*0.19 + 1.0), uCia, 2.0);
  col += petalo(q,  t*0.22 + 4.3, 0.28 + 0.06*sin(t*0.37 + 2.0), vec2(0.46, 0.22),                   0.7*sin(t*0.29 + 2.0),  uAzu, 3.0);
  col += petalo(q, -t*0.35 + 1.2, 0.26 + 0.05*sin(t*0.61 + 3.0), vec2(0.36, 0.24),                   -0.9*sin(t*0.21 + 3.0), uVio, 4.0);
  col += petalo(q,  t*0.18 + 3.4, 0.34 + 0.04*sin(t*0.44 + 4.0), vec2(0.33, 0.18),                   0.6*sin(t*0.33 + 4.0),  uVer, 5.0)*0.75;
  float rc = r/enc;
  col += vec3(1.0,0.97,1.0)*exp(-rc*rc*26.0)*(0.55 + 0.06*sin(t*0.9)) + vec3(0.8,0.75,1.0)*exp(-rc*rc*6.0)*0.08;
  col *= mix(1.0, 0.4, smoothstep(0.76, 1.0, r));
  col += mix(vec3(0.6,0.3,1.0), vec3(0.3,0.8,1.0), 0.5 + 0.5*N.y)*pow(r, 10.0)*0.32;
  vec3 L = normalize(vec3(-0.4, 0.55, 0.75)); vec3 R = reflect(-L, N);
  col += vec3(1.0)*pow(max(R.z, 0.0), 40.0)*0.1;
  col *= 1.0 + uE*0.12;
  gl_FragColor = vec4(col, 1.0);
}`;

export const VERTICES_SIMPLES = /* glsl */ `
varying vec3 vN; varying vec2 vUv;
void main(){ vN = normalize(normalMatrix*normal); vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`;

// Esferas pequeñas: cristal de color con borde luminoso
export const FRAGMENTOS_ORBE = /* glsl */ `
uniform vec3 uColor; uniform float uBrillo;
varying vec3 vN;
void main(){
  vec3 N = normalize(vN); float nz = max(N.z, 0.0); float fres = pow(1.0-nz, 2.0);
  vec3 col = uColor*(0.3 + 0.75*nz) + vec3(1.0)*pow(nz, 9.0)*0.3 + uColor*fres*0.55;
  gl_FragColor = vec4(col*uBrillo, 1.0);
}`;

// Halo suave detrás de la esfera
export const FRAGMENTOS_HALO = /* glsl */ `
uniform float uA; varying vec2 vUv;
void main(){ float r = length(vUv-0.5)*2.0; float g = pow(max(0.0, 1.0-r), 2.4); vec3 c = mix(vec3(0.35,0.55,1.0), vec3(0.75,0.3,0.95), r); gl_FragColor = vec4(c*g*uA, g*uA); }`;

// Estelas: el rastro suave que deja cada esfera pequeña al moverse
export const VERTICES_ESTELA = /* glsl */ `
attribute vec3 aColor; attribute vec2 aDat; uniform float uPR; varying vec3 vC; varying float vA;
void main(){ vC = aColor; vA = aDat.y; gl_PointSize = aDat.x*uPR; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.0); }`;

export const FRAGMENTOS_ESTELA = /* glsl */ `
varying vec3 vC; varying float vA;
void main(){ float d = length(gl_PointCoord - 0.5)*2.0; float a = pow(max(0.0, 1.0 - d), 1.6)*vA; gl_FragColor = vec4(vC, a); }`;
