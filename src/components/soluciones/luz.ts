import gsap from "gsap";
import {
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  Vector3,
  WebGLRenderer,
} from "three";

// Luz líquida de «Qué hacemos» (Three.js): un plano a pantalla completa con
// ruido, muy oscuro, cuyo color depende del paso. Referencia:
// docs/referencias/forma-de-trabajar-fija.html. Se pinta a media resolución:
// la luz no tiene detalle, y a 30 cuadros por segundo: se mueve muy despacio.

const RESOLUCION = 0.5;
const INTERVALO = 30;
// Lo máximo que avanza el reloj de la luz entre dos cuadros, en segundos
const AVANCE_MAXIMO = 0.1;
const CAMBIO_COLOR = 1.8;

// Ruido simplex 3D (Ashima Arts, licencia MIT)
const RUIDO = /* glsl */ `
vec3 mod289(vec3 x){return x-floor(x*(1./289.))*289.;}
vec4 mod289(vec4 x){return x-floor(x*(1./289.))*289.;}
vec4 permute(vec4 x){return mod289(((x*34.)+1.)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-.85373472095314*r;}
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

const VERTICES = /* glsl */ `
varying vec2 vU;
void main(){ vU=uv; gl_Position=vec4(position,1.); }`;

const FRAGMENTOS = /* glsl */ `
uniform float uT,uR;
uniform vec3 uA,uB,uC;
varying vec2 vU;
${RUIDO}
void main(){
  vec2 p=vec2(vU.x*uR,vU.y)*.6;
  float t=uT*.04;
  vec2 q=vec2(snoise(vec3(p,t)),snoise(vec3(p+5.2,t)));
  vec2 r=vec2(snoise(vec3(p+q*1.4+vec2(1.7,9.2),t*1.2)),snoise(vec3(p+q*1.4+vec2(8.3,2.8),t*1.2)));
  float f=snoise(vec3(p+r*1.2,t))*.5+.5;
  vec3 col=mix(uA,uB,smoothstep(.3,1.,f)*.75);
  col=mix(col,uC,smoothstep(.82,1.,f)*.32);
  gl_FragColor=vec4(col,1.);
}`;

// El fondo es el negro de la web; el color solo asoma en las crestas del ruido
const NEGRO = new Vector3(0.031, 0.035, 0.051);
const PALETAS = [
  [new Vector3(0.17, 0.13, 0.46), new Vector3(0.47, 0.4, 1)],
  [new Vector3(0.1, 0.15, 0.5), new Vector3(0.55, 0.52, 1)],
  [new Vector3(0.06, 0.2, 0.34), new Vector3(0.44, 0.89, 1)],
];

export type Luz = {
  cambiar: (paso: number) => void;
  destruir: () => void;
};

// Pone la luz en el contenedor, ya pintada. Devuelve null si no hay WebGL 2 con
// aceleración gráfica: el contexto se pide antes de crear Three.js y, sin él,
// la escena se queda en el negro de la web. Si el contexto se pierde después,
// pasa lo mismo. Las tarjetas se leen igual en los dos casos.
export async function iniciarLuz(
  contenedor: HTMLElement,
  quieto: boolean,
): Promise<Luz | null> {
  const lienzo = document.createElement("canvas");
  const contexto = lienzo.getContext("webgl2", {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    failIfMajorPerformanceCaveat: true,
  });
  if (!contexto) return null;

  const renderer = new WebGLRenderer({ canvas: lienzo, context: contexto });
  renderer.setPixelRatio(1);

  const uniformes = {
    uT: { value: 0 },
    uR: { value: 1 },
    uA: { value: NEGRO },
    uB: { value: PALETAS[0][0].clone() },
    uC: { value: PALETAS[0][1].clone() },
  };
  const escena = new Scene();
  const camara = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const plano = new Mesh(
    new PlaneGeometry(2, 2),
    new ShaderMaterial({
      uniforms: uniformes,
      vertexShader: VERTICES,
      fragmentShader: FRAGMENTOS,
    }),
  );
  plano.frustumCulled = false;
  escena.add(plano);

  await renderer.compileAsync(escena, camara);

  let visible = false;
  let fotograma = 0;
  let pintado = 0;

  const pintar = () => renderer.render(escena, camara);

  function cuadro(ahora: number) {
    fotograma = requestAnimationFrame(cuadro);
    const pasado = ahora - pintado;
    if (pasado < INTERVALO) return;
    pintado = ahora;
    uniformes.uT.value += Math.min(AVANCE_MAXIMO, pasado / 1000);
    pintar();
  }

  function arrancar() {
    if (quieto || fotograma || !visible || document.hidden) return;
    pintado = performance.now();
    fotograma = requestAnimationFrame(cuadro);
  }

  function parar() {
    cancelAnimationFrame(fotograma);
    fotograma = 0;
  }

  const alCambiarPestana = () => (document.hidden ? parar() : arrancar());

  function medir() {
    const { clientWidth: ancho, clientHeight: alto } = contenedor;
    if (!ancho || !alto) return;
    renderer.setSize(
      Math.round(ancho * RESOLUCION),
      Math.round(alto * RESOLUCION),
      false,
    );
    uniformes.uR.value = ancho / alto;
    pintar();
  }

  const tamano = new ResizeObserver(medir);
  const pantalla = new IntersectionObserver(([entrada]) => {
    visible = entrada.isIntersecting;
    if (visible) arrancar();
    else parar();
  });

  function destruir() {
    parar();
    tamano.disconnect();
    pantalla.disconnect();
    document.removeEventListener("visibilitychange", alCambiarPestana);
    lienzo.removeEventListener("webglcontextlost", destruir);
    gsap.killTweensOf([uniformes.uB.value, uniformes.uC.value]);
    plano.geometry.dispose();
    plano.material.dispose();
    renderer.dispose();
    lienzo.remove();
  }

  // El primer cuadro va antes de poner el lienzo en la página
  medir();
  contenedor.append(lienzo);
  tamano.observe(contenedor);
  pantalla.observe(contenedor);
  document.addEventListener("visibilitychange", alCambiarPestana);
  lienzo.addEventListener("webglcontextlost", destruir);

  return {
    cambiar(paso) {
      [uniformes.uB, uniformes.uC].forEach(({ value }, i) => {
        const { x, y, z } = PALETAS[paso][i];
        gsap.to(value, {
          x,
          y,
          z,
          duration: CAMBIO_COLOR,
          ease: "power2.inOut",
          overwrite: true,
          // Con movimiento reducido no hay bucle
          onUpdate: quieto ? pintar : undefined,
        });
      });
    },
    destruir,
  };
}
