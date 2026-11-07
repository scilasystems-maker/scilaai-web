// Shaders de la escena WebGL de Scila Intelligent, copiados de las
// referencias: la transformación, de docs/referencias/giro-tinta.html, y la
// esfera en reposo, de docs/referencias/scila-intelligent-seda.html. Son
// GLSL de ShaderMaterial: Three.js 0.186 los convierte a GLSL 3 (attribute,
// varying, texture2D y gl_FragColor siguen valiendo).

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

// La esfera, que se suma a lo que hay detrás. La bola es r < 1 y el plano
// llega a KE radios. Tiene dos aspectos y uSeda los funde:
// - Con 0, la corona del eclipse de la transformación (eclipse(), el FS_ECL
//   de giro-tinta.html): anillo nítido violeta → cian → azul, un brillo
//   blanco que gira, resplandor suave y un reflejo en el suelo. uT: su reloj;
//   uE: energía; uCorona y uDisco: brillo.
// - Con 1, la esfera en reposo (seda(), el modo 8 de scila-intelligent-
//   seda.html, tal cual): cinco cintas de seda que giran y van y vienen,
//   vistas a través de una bola de cristal, y una luz suave que da la vuelta
//   al anillo, en una paleta de morados que cambia con el tiempo. uTs: su
//   reloj; uFoco y uFocoOn: hacia dónde y cuánto se aviva el anillo (el
//   proceso señalado); uPulso: el destello al elegir. Se apaga con uCorona.
// Cada parte solo se calcula si se ve: con uSeda = 0 sale exactamente la
// corona de siempre, y la transformación no cambia.
export const FRAGMENTOS_ECLIPSE =
  /* glsl */ `precision highp float;
uniform float uT, uE, uCorona, uDisco, uSeda, uTs, uFoco, uFocoOn, uPulso;
varying vec2 vUv;
const float KE = 2.4, TAU = 6.2831853;
const vec3 VIO = vec3(0.47, 0.40, 1.0), AZU = vec3(0.31, 0.42, 1.0), CIA = vec3(0.44, 0.89, 1.0);
const vec3 DEEP = vec3(0.07, 0.03, 0.18);
` +
  RUIDO +
  /* glsl */ `
// Varios tonos de morado que se van turnando: índigo, violeta, magenta, lila y azul violeta
vec3 tono(float x){
  x = fract(x)*5.0;
  vec3 S0 = vec3(0.28, 0.24, 0.95), S1 = vec3(0.52, 0.30, 1.0), S2 = vec3(0.86, 0.28, 0.88), S3 = vec3(0.80, 0.50, 0.98), S4 = vec3(0.36, 0.46, 1.0);
  if (x < 1.0) return mix(S0, S1, smoothstep(0.0, 1.0, x));
  if (x < 2.0) return mix(S1, S2, smoothstep(0.0, 1.0, x - 1.0));
  if (x < 3.0) return mix(S2, S3, smoothstep(0.0, 1.0, x - 2.0));
  if (x < 4.0) return mix(S3, S4, smoothstep(0.0, 1.0, x - 3.0));
  return mix(S4, S0, smoothstep(0.0, 1.0, x - 4.0));
}
float detras(float a, float cab, float s){ return mod(s*(cab - a), TAU); }
float cola(float a, float cab, float s, float largo){ float da = detras(a, cab, s); return exp(-da*largo) + exp(-(TAU - da)*24.0)*0.4; }
float cabeza(float a, float cab, float s){ float da = detras(a, cab, s); da = min(da, TAU - da); return exp(-da*da*40.0); }

vec3 eclipse(vec2 p, float r, float ang){
  float t = uT;
  vec3 tinte = mix(VIO, CIA, 0.5 + 0.5*sin(ang + t*0.12));
  tinte = mix(tinte, AZU, 0.25 + 0.2*sin(ang*2.0 - t*0.17));
  float dir = 0.5 + 0.5*cos(ang - (-0.9 + 0.35*sin(t*0.18)));
  float brillo = pow(0.5 + 0.5*cos(ang - t*0.45), 48.0 - 26.0*uE);
  float resp = 0.86 + 0.14*sin(t*0.7);
  float fuerza = 1.0 + 0.45*uE;
  float k = uCorona, ks = uCorona;
  float d = r - 1.0;
  vec3 col = vec3(0.0);
  if (d >= 0.0) {
    float nitida = exp(-d*20.0/resp)*0.95, suave = exp(-d*5.0/resp)*0.26 + exp(-d*1.7)*0.06;
    col += tinte*(nitida*k + suave*ks)*(0.3 + 0.95*dir)*fuerza + vec3(1.0)*exp(-d*34.0)*brillo*(0.7 + 0.5*uE)*k;
  } else {
    float z = sqrt(max(0.0, 1.0 - r*r));
    col = tinte*pow(1.0 - z, 6.0)*0.4*(0.35 + 0.85*dir)*ks;
    col += VIO*0.035*smoothstep(0.55, 1.0, r)*(0.5 + 0.5*sin(ang*3.0 + t*0.25))*uDisco;
    col += tinte*exp(d*70.0)*(0.55 + 0.95*dir)*fuerza*k + vec3(1.0)*exp(d*110.0)*brillo*0.85*k;
  }
  vec2 f = vec2(p.x/1.3, (p.y + 1.24)/0.09);
  col += mix(VIO, CIA, 0.4)*exp(-dot(f, f))*0.2*uDisco;
  col *= smoothstep(KE, KE*0.8, r);
  return col;
}

vec3 seda(vec2 p, float r, float ang){
  float t = uTs, d = r - 1.0;
  float sh = t*0.022;                     // los tonos van cambiando con el tiempo
  vec3 col = vec3(0.0);

  // El interior, solo dentro del disco
  if (r < 1.0) {
    float z = sqrt(max(0.0, 1.0 - r*r));
    vec2 q = p/(0.7 + 0.3*z);           // se ve a través de una bola de cristal: se curva hacia el borde
    // Seda: cintas que cruzan en distintas direcciones; cada una gira despacio y va y viene
    vec3 liq = DEEP*0.6;
    for (int i = 0; i < 5; i++) {
      float fi = float(i);
      float sentido = mod(fi, 2.0) < 1.0 ? 1.0 : -1.0;
      float a = fi*1.26 + sentido*t*0.045 + 0.35*sin(t*0.07 + fi);
      vec2 dir = vec2(cos(a), sin(a)), nor = vec2(-dir.y, dir.x);
      float va = 0.5*sin(t*0.12 + fi*2.1);
      float along = dot(q, dir) + t*0.06*sentido, across = dot(q, nor);
      float y = across - va + 0.24*sin(along*1.6 + t*0.22 + fi*1.7) + 0.12*snoise(vec3(q*0.8, t*0.05 + fi));
      liq += tono(sh + fi*0.18)*exp(-y*y*20.0)*0.12 + tono(sh + fi*0.18 + 0.3)*exp(-y*y*150.0)*0.14;
    }
    // Volumen: más oscuro hacia el borde, y un reflejo suave del cristal arriba a la izquierda
    liq *= mix(0.45, 1.0, z);
    vec2 hp = p - vec2(-0.38, 0.42);
    liq += tono(sh + 0.6)*exp(-dot(hp, hp)*9.0)*0.09;
    col = liq*smoothstep(1.0, 0.975, r);
  }

  // La luz que gira: lenta, suave y translúcida, en tonos que cambian
  float a1 = t*0.33;
  float L = 0.36 + 0.5*cola(ang, a1, 1.0, 0.55);
  float fo = exp(-pow(atan(sin(ang - uFoco), cos(ang - uFoco)), 2.0)*5.0)*uFocoOn;
  L *= 1.0 + 0.5*fo + 0.6*uPulso;
  vec3 cR = mix(tono(sh + 0.14*sin(ang + t*0.07) + 0.06*sin(2.0*ang - t*0.05)), tono(sh + 0.35), 0.35);
  float cab = cabeza(ang, a1, 1.0);
  if (d >= 0.0) {
    float nit = exp(-d*24.0)*0.75, sua = exp(-d*6.0)*0.16 + exp(-d*1.8)*0.04;
    col += cR*(nit*L + sua*(0.5 + 0.5*L)) + cR*exp(-d*20.0)*cab*0.35;
  } else {
    col += cR*exp(d*55.0)*L*0.75 + cR*exp(d*70.0)*cab*0.3;
  }
  // Reflejo en el suelo, morado
  vec2 f = vec2(p.x/1.3, (p.y + 1.24)/0.09);
  col += tono(sh + 0.15)*exp(-dot(f, f))*0.22;
  col *= smoothstep(KE, KE*0.8, r);
  return col;
}

void main(){
  vec2 p = (vUv - 0.5)*2.0*KE; float r = length(p);
  float ang = atan(p.y, p.x);
  vec3 col = vec3(0.0);
  if (uSeda < 1.0) col = eclipse(p, r, ang);
  if (uSeda > 0.0) col = mix(col, seda(p, r, ang)*uCorona, uSeda);
  gl_FragColor = vec4(col, 1.0);
}`;

// Película: grano, viñeta y una ligera aberración en los bordes, como en
// giro-tinta.html. Allí el escenario es una caja; aquí se funde con la
// sección, así que el fondo (negro) no cambia: la viñeta y el grano solo
// tocan la luz y todo se apaga antes de llegar a los bordes del lienzo
// (uBorde: margen en cada lado, de 0 a 1), para que no se vea un rectángulo.
// uFuerza: 1, la película entera (la transformación); 0, sin grano, viñeta
// ni aberración (la esfera en reposo, como en su referencia), pero con los
// bordes apagados.
export const FRAGMENTOS_PELICULA = /* glsl */ `
uniform sampler2D tDiffuse; uniform float uT, uFuerza; uniform vec4 uBorde; varying vec2 vUv;
const vec3 FONDO = vec3(8., 9., 13.)/255.;
float rnd(vec2 c){ return fract(sin(dot(c, vec2(12.9898, 78.233)))*43758.5453); }
void main(){
  vec2 d = vUv - 0.5; float k = dot(d, d);
  float ab = 0.012*uFuerza;
  vec3 c = vec3(texture2D(tDiffuse, vUv + d*k*ab).r, texture2D(tDiffuse, vUv).g, texture2D(tDiffuse, vUv - d*k*ab).b);
  float borde = smoothstep(0., uBorde.x, vUv.x)*smoothstep(0., uBorde.y, 1. - vUv.x)*smoothstep(0., uBorde.z, 1. - vUv.y)*smoothstep(0., uBorde.w, vUv.y);
  c = FONDO + (c - FONDO)*(1. - 0.32*uFuerza*smoothstep(0.12, 0.62, k*1.6))*borde;
  c += (rnd(vUv*731.3 + fract(uT*7.13)) - 0.5)*0.03*uFuerza*borde;
  gl_FragColor = vec4(c, 1.);
}`;
