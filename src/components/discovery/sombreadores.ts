// Shaders de la escena WebGL de Scila Intelligent, copiados de la
// referencia (docs/referencias/giro-tinta.html). Son GLSL de ShaderMaterial:
// Three.js 0.186 los convierte a GLSL 3 (attribute, varying, texture2D y
// gl_FragColor siguen valiendo).

// Ruido simplex 3D (Ashima Arts, licencia MIT)
const RUIDO = /* glsl */ `
vec3 mod289(vec3 x){return x-floor(x*(1./289.))*289.;}
vec4 mod289(vec4 x){return x-floor(x*(1./289.))*289.;}
vec4 permute(vec4 x){return mod289(((x*34.)+1.)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1./6.,1./3.); const vec4 D=vec4(0.,.5,1.,2.);
  vec3 i=floor(v+dot(v,C.yyy)); vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz); vec3 l=1.-g; vec3 i1=min(g.xyz,l.zxy); vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx; vec3 x2=x0-i2+C.yyy; vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.,i1.z,i2.z,1.))+i.y+vec4(0.,i1.y,i2.y,1.))+i.x+vec4(0.,i1.x,i2.x,1.));
  float n_=.142857142857; vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.*floor(p*ns.z*ns.z); vec4 x_=floor(j*ns.z); vec4 y_=floor(j-7.*x_);
  vec4 x=x_*ns.x+ns.yyyy; vec4 y=y_*ns.x+ns.yyyy; vec4 h=1.-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy); vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.+1.; vec4 s1=floor(b1)*2.+1.; vec4 sh=-step(h,vec4(0.));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy; vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x); vec3 p1=vec3(a0.zw,h.y); vec3 p2=vec3(a1.xy,h.z); vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x; p1*=norm.y; p2*=norm.z; p3*=norm.w;
  vec4 m=max(.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.); m=m*m;
  return 42.*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}`;

// Partículas de tinta. La posición de cada una se calcula entera aquí, como
// función del tiempo uT (sin integrar cuadros): se puede saltar o rebobinar
// a cualquier instante. aS: cuatro números al azar; aTgt: su sitio en el
// mapa (o lejos, las de ambiente); aG: cuándo aterriza y si es de ambiente.
// aStart no se usa (la referencia lo declara): no se le da ningún dato.
export const VERTICES_PARTICULAS =
  RUIDO +
  /* glsl */ `
uniform float uT, uPx, uDz, uR, uTilt, uRoll, uFade;
attribute vec4 aS;
attribute vec3 aStart;
attribute vec3 aTgt;
attribute vec2 aG;
varying vec3 vCol; varying float vA; varying float vBlur;
const float PI = 3.14159265;
float e3(float x){ return x < 0.5 ? 4.*x*x*x : 1. - pow(-2.*x + 2., 3.)/2.; }
float sg(float a, float b, float x){ return clamp((x - a)/(b - a), 0., 1.); }
// Tamaño de la bola: se encoge durante el efecto (la misma cuenta que en JavaScript)
float bola(float t){ return uR*(1. - 0.7*e3(sg(0.8, 6.0, t))); }
void main(){
  float t = uT;
  bool amb = aG.y > 0.5;
  float rD = bola(t)*1.16 + uR*1.6*pow(aS.y, 1.05);   // reparto más uniforme: menos acumulación junto a la bola
  float rF = amb ? rD*1.7 : length(aTgt.xy);
  float thT = amb ? aS.x*6.2831853 : atan(aTgt.y, aTgt.x);
  float kRad = e3(sg(3.4, 5.4, t));
  float r = mix(rD, rF, kRad);
  float w0 = 0.85*pow(uR*1.2/rD, 1.5);
  float tr = aG.x, tl = tr + 1.9;
  float A = w0*(tl - tr)*0.5;
  float D = t < tr ? A + w0*(tr - t) : A*pow(1. - sg(tr, tl, t), 2.);
  if (amb) D = A + w0*(tr - t);
  float th = thT - D;
  float land = amb ? 0. : sg(tr, tl, t);
  float turb = 1. - smoothstep(0., 1., land);
  vec2 p2 = vec2(cos(th), sin(th))*r;
  vec3 q = vec3(p2*0.0065, t*0.12 + aS.z*0.3);
  vec2 off = vec2(snoise(q), snoise(q + vec3(5.2, 1.3, 2.7)))*24.*turb;
  float h = ((aS.z - 0.5)*6. + snoise(q*1.7 + 9.)*6.)*turb;
  vec3 lp = vec3(p2 + off, h);
  float c = cos(uTilt), s = sin(uTilt);
  vec3 dp = vec3(lp.x, lp.y*c - lp.z*s, lp.y*s + lp.z*c);
  float cr = cos(uRoll), sr = sin(uRoll);
  dp = vec3(dp.x*cr - dp.y*sr, dp.x*sr + dp.y*cr, dp.z);
  // Cada partícula sale del borde de la luz de la bola y entra en el disco de tinta
  float te = aS.w*1.6;
  vec3 borde = vec3(normalize(dp.xy + 0.001)*bola(t), 0.);
  float k1 = e3(sg(te, te + 1.5, t));
  vec3 d = dp - borde;
  vec3 pos = mix(borde, dp, k1) + vec3(-d.y, d.x, 0.)*sin(PI*k1)*0.35;
  if (amb) { float ka = e3(sg(tr, tr + 2.6, t)); pos = mix(pos, aTgt, ka); }
  vec4 mv = modelViewMatrix*vec4(pos, 1.);
  float dz = -mv.z;
  float blur = clamp(abs(dz - uDz)/340., 0., 3.);
  float sz = (0.9 + 1.7*pow(aS.x, 3.))*(1. + blur*2.2);
  gl_PointSize = min(64., sz*uPx*uDz/max(dz, 1.));
  gl_Position = projectionMatrix*mv;
  float ink = 0.7 + 0.6*smoothstep(-0.25, 0.55, snoise(vec3(p2*0.009, t*0.08 + 7.)));
  float dop = 1. + 0.3*sin(th + uRoll + 0.6)*(1. - kRad)*k1;
  float a = ink*dop*1.35*smoothstep(te, te + 0.2, t)*(1. + 0.8*(1. - k1));
  a /= (1. + blur*1.4)*(1. + blur*1.4);
  a *= mix(1., 0.22, smoothstep(tl, tl + 1.4, t));
  if (amb) a *= 1. - sg(tr, tr + 2.2, t);
  vA = a*0.22*uFade;
  vBlur = blur;
  vec3 VIO = vec3(.47, .40, 1.), AZU = vec3(.31, .42, 1.), CIA = vec3(.44, .89, 1.), LAV = vec3(.80, .74, 1.), MAG = vec3(.9, .2, .43);
  vec3 col = aS.z < 0.35 ? VIO : aS.z < 0.55 ? AZU : aS.z < 0.8 ? CIA : LAV;
  if (aS.w > 0.965) col = MAG;
  float heat = (1. - smoothstep(bola(t)*1.15, bola(t)*1.9, r))*(1. - kRad)*k1;
  col = mix(col, vec3(1.), heat*0.25);
  col = mix(col, vec3(1.), (1. - k1)*0.5);
  vCol = col;
}`;

export const FRAGMENTOS_PARTICULAS = /* glsl */ `
varying vec3 vCol; varying float vA; varying float vBlur;
void main(){
  vec2 c = gl_PointCoord - 0.5; float d2 = dot(c, c)*4.;
  if (d2 > 1.) discard;
  float core = exp(-d2*6.), soft = exp(-d2*2.2)*(1. - d2);
  float f = mix(core, soft, clamp(vBlur, 0., 1.));
  gl_FragColor = vec4(vCol*vA*f, 1.);
}`;

export const VERTICES_PLANO = /* glsl */ `
varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }`;

// Corona del eclipse, que se suma a lo que hay detrás. La bola es r < 1 y
// el plano llega a KE radios. uE: energía; uCorona y uDisco: brillo.
// En reposo, toda su luz respira (docs/referencias/esfera-respira.html; lo
// nuevo, marcado con «RESPIRA»): uRes, de 0 a 1, es el momento de la
// respiración; uBajo y uAlto, la intensidad mínima y máxima; uEsf, el
// brillo extra de la esfera arriba. uRespira la funde: con 0, la luz de
// siempre (fuera del reposo y con movimiento reducido); con 1, entera.
export const FRAGMENTOS_ECLIPSE = /* glsl */ `precision highp float;
uniform float uT, uE, uCorona, uDisco, uRes, uBajo, uAlto, uEsf, uRespira;
varying vec2 vUv;
const float KE = 2.4;
const vec3 VIO = vec3(0.47, 0.40, 1.0), AZU = vec3(0.31, 0.42, 1.0), CIA = vec3(0.44, 0.89, 1.0);
void main(){
  vec2 p = (vUv - 0.5)*2.0*KE; float r = length(p); float t = uT;
  float ang = atan(p.y, p.x);
  vec3 tinte = mix(VIO, CIA, 0.5 + 0.5*sin(ang + t*0.12));
  tinte = mix(tinte, AZU, 0.25 + 0.2*sin(ang*2.0 - t*0.17));
  float dir = 0.5 + 0.5*cos(ang - (-0.9 + 0.35*sin(t*0.18)));
  float brillo = pow(0.5 + 0.5*cos(ang - t*0.45), 48.0 - 26.0*uE);
  float resp = 0.86 + 0.14*sin(t*0.7);
  float fuerza = 1.0 + 0.45*uE;
  float k = uCorona, ks = uCorona;
  // RESPIRA: luz = intensidad de toda la luz (la k de la referencia: 1, la de
  // siempre); halo, la del resplandor suave; lleno = brillo de la esfera.
  // Con uRespira = 0 valen 1, 1 y 0, y el brillo que gira no cambia.
  float luz = mix(uBajo, uAlto, uRes);
  float halo = mix(1.0, 0.5 + 0.6*luz, uRespira);
  float lleno = uRes*uEsf*uRespira;
  brillo *= mix(1.0, 0.6 + 0.8*uRes, uRespira);
  luz = mix(1.0, luz, uRespira);
  float d = r - 1.0;
  vec3 col = vec3(0.0);
  if (d >= 0.0) {
    float nitida = exp(-d*20.0/resp)*0.95, suave = exp(-d*5.0/resp)*0.26 + exp(-d*1.7)*0.06;
    col += tinte*(nitida*k*luz + suave*ks*halo)*(0.3 + 0.95*dir)*fuerza + vec3(1.0)*exp(-d*34.0)*brillo*(0.7 + 0.5*uE)*k;
  } else {
    float z = sqrt(max(0.0, 1.0 - r*r));
    col = tinte*pow(1.0 - z, 6.0)*0.4*(0.35 + 0.85*dir)*ks*(0.4 + 0.6*luz);
    col += VIO*0.035*smoothstep(0.55, 1.0, r)*(0.5 + 0.5*sin(ang*3.0 + t*0.25))*uDisco;
    col += tinte*exp(d*70.0)*(0.55 + 0.95*dir)*fuerza*k*luz + vec3(1.0)*exp(d*110.0)*brillo*0.85*k;
    // RESPIRA: arriba, la esfera se ilumina por todo el borde
    col += tinte*(pow(1.0 - z, 2.5)*0.45 + pow(1.0 - z, 8.0)*0.5)*lleno*ks;
  }
  // Reflejo en el suelo: respira con la luz (RESPIRA: *luz)
  vec2 f = vec2(p.x/1.3, (p.y + 1.24)/0.09);
  col += mix(VIO, CIA, 0.4)*exp(-dot(f, f))*0.2*uDisco*luz;
  col *= smoothstep(KE, KE*0.8, r);
  gl_FragColor = vec4(col, 1.0);
}`;

// Película: grano, viñeta y una ligera aberración en los bordes, como en la
// referencia. Allí el escenario es una caja; aquí se funde con la sección,
// así que el fondo (negro) no cambia: la viñeta y el grano solo tocan la luz
// y todo se apaga antes de llegar a los bordes del lienzo (uBorde: margen en
// cada lado, de 0 a 1), para que no se vea un rectángulo.
export const FRAGMENTOS_PELICULA = /* glsl */ `
uniform sampler2D tDiffuse; uniform float uT; uniform vec4 uBorde; varying vec2 vUv;
const vec3 FONDO = vec3(8., 9., 13.)/255.;
float rnd(vec2 c){ return fract(sin(dot(c, vec2(12.9898, 78.233)))*43758.5453); }
void main(){
  vec2 d = vUv - 0.5; float k = dot(d, d);
  vec3 c = vec3(texture2D(tDiffuse, vUv + d*k*0.012).r, texture2D(tDiffuse, vUv).g, texture2D(tDiffuse, vUv - d*k*0.012).b);
  float borde = smoothstep(0., uBorde.x, vUv.x)*smoothstep(0., uBorde.y, 1. - vUv.x)*smoothstep(0., uBorde.z, 1. - vUv.y)*smoothstep(0., uBorde.w, vUv.y);
  c = FONDO + (c - FONDO)*(1. - 0.32*smoothstep(0.12, 0.62, k*1.6))*borde;
  c += (rnd(vUv*731.3 + fract(uT*7.13)) - 0.5)*0.03*borde;
  gl_FragColor = vec4(c, 1.);
}`;
