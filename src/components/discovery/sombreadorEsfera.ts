// Shaders de la esfera de Scila Discovery (WebGL 1). Un rectángulo que ocupa
// todo el lienzo y un fragment shader que dibuja, en cada píxel, una esfera
// de cristal índigo con cintas de luz líquida dentro y el borde iluminado
// (efecto Fresnel). Sin Three.js ni librerías 3D.

export const VERTICES = /* glsl */ `
attribute vec2 aPosicion;
varying vec2 vUv;

void main() {
  vUv = aPosicion;
  gl_Position = vec4(aPosicion, 0.0, 1.0);
}
`;

export const FRAGMENTOS = /* glsl */ `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

varying vec2 vUv;

uniform float uTiempo;      // avanza más deprisa con energía
uniform float uGiro;        // ángulo acumulado de la seda
uniform float uEnergia;     // 0–1: brillo y agitación
uniform float uContraccion; // 0–1: la esfera se encoge
uniform float uDestello;    // 0–1: fogonazo de luz
uniform float uPixel;       // un píxel, en unidades del lienzo
uniform vec2 uRaton;        // -1–1: posición del ratón, para un leve paralaje

uniform vec3 uIndigo;
uniform vec3 uIndigoClaro;
uniform vec3 uBlanco;
uniform vec3 uCian;
uniform vec3 uLila;
uniform vec3 uVioleta;
uniform vec3 uRosa;

// Radio de la esfera en unidades del lienzo: el resto es sitio para el halo
const float RADIO = 0.72;

mat2 rotar(float a) {
  float c = cos(a);
  float s = sin(a);
  return mat2(c, -s, s, c);
}

// Borde de una hoja de seda: nítido por un lado (el pliegue) y suave por el
// otro
float hoja(float d, float nitidez) {
  return smoothstep(-nitidez, nitidez * 2.0, d);
}

void main() {
  float radio = RADIO * (1.0 - 0.18 * uContraccion);
  vec2 p = vUv / radio;
  float r = length(p);
  float t = uTiempo;

  // Fuera de la esfera: halo violeta y, con el destello, un fogonazo. Se
  // apaga antes de llegar al borde del lienzo para que no se vea cortado.
  float suave = uPixel / radio * 1.5;
  float dentro = 1.0 - smoothstep(1.0 - suave, 1.0, r);
  float lejos = max(r - 1.0, 0.0);
  float alcance = 1.0 - smoothstep(0.8, 1.0, length(vUv));
  float halo = (exp(-lejos * 11.0) * (0.34 + 0.3 * uEnergia) + uDestello * exp(-lejos * 2.4) * 1.1) * alcance;
  vec3 colorHalo = mix(uVioleta, uRosa, 0.25) * halo + uBlanco * uDestello * exp(-lejos * 5.0) * 0.6 * alcance;

  // Superficie de la esfera: normal para el borde y para dar volumen
  float z = sqrt(max(1.0 - r * r, 0.0));
  vec3 n = vec3(p, z);

  // Dentro: la seda vista a través del cristal, un poco ampliada hacia el
  // borde (la curvatura del vidrio), girando y algo desplazada hacia el
  // ratón
  vec2 q = rotar(uGiro) * (p - uRaton * 0.06 * z) * (1.0 + 0.22 * (1.0 - z));
  q *= 1.0 + 0.3 * uContraccion;
  float agitacion = 1.0 + 0.8 * uEnergia;
  vec2 w = q + agitacion * 0.07 * vec2(sin(2.3 * q.y + t * 0.6), sin(2.1 * q.x - t * 0.5));

  // Hacia el borde de la esfera la seda se ve a través de más vidrio: más
  // azulada y más apagada. Es lo que le da volumen.
  float profundidad = mix(0.42, 1.0, smoothstep(0.0, 0.75, z));
  vec3 tinteBorde = mix(uIndigoClaro, uCian, 0.3);

  // Hoja grande a la izquierda: todo lo que queda a la izquierda de una curva
  // en S. Blanca junto al pliegue, lila en el centro y cian al fondo.
  float c1 = -0.12 + 0.27 * sin(1.9 * w.y + 0.6 + t * 0.35) - 0.12 * w.y
    + 0.05 * sin(4.0 * w.y - t * 0.7) * agitacion;
  float dA = c1 - w.x;
  float hojaA = hoja(dA, 0.012);
  vec3 colorA = mix(uBlanco, uLila, smoothstep(0.04, 0.3, dA) * 0.4);
  colorA = mix(colorA, uCian, smoothstep(0.22, 0.8, dA) * 0.8);
  colorA = mix(tinteBorde, colorA, profundidad);

  // Ala a la derecha: entre un borde superior y uno inferior que se juntan en
  // una punta. Blanca en el centro, cian hacia la punta y lila en los cantos.
  float s = w.x;
  float alto = 0.47 - 0.53 * s + 0.09 * sin(3.0 * s + t * 0.5) * agitacion;
  float bajo = -0.21 + 0.25 * s + 0.07 * sin(2.6 * s - t * 0.45 + 1.0) * agitacion;
  float hojaB = hoja(alto - w.y, 0.01) * hoja(w.y - bajo, 0.01) * smoothstep(-0.3, -0.08, s);
  float grosor = max(alto - bajo, 0.001);
  float centroB = 1.0 - abs((w.y - 0.5 * (alto + bajo)) / grosor) * 1.25;
  vec3 colorB = mix(uLila, uBlanco, clamp(centroB, 0.0, 1.0));
  colorB = mix(colorB, uCian, smoothstep(0.42, 0.85, s) * 0.8);
  colorB = mix(tinteBorde, colorB, profundidad);

  // Resplandor alrededor de los pliegues
  float resplandor = exp(-abs(dA) * 13.0) * 0.32 * (1.0 - hojaA)
    + exp(-abs(alto - w.y) * 14.0) * 0.2 * smoothstep(-0.2, 0.1, s);

  // Cuerpo de cristal índigo, algo más claro hacia el borde
  vec3 color = mix(uIndigo, uIndigoClaro, pow(1.0 - z, 1.8) * 0.75);
  color += mix(uLila, uCian, 0.4) * resplandor;
  float brillo = 0.92 + 0.45 * uEnergia;
  color = mix(color, colorB * brillo, hojaB);
  color = mix(color, colorA * brillo, hojaA);

  // Borde iluminado (Fresnel): lila que vira a rosa hacia un lado, con un
  // filo blanco muy fino
  float fresnel = pow(1.0 - z, 3.5);
  vec3 colorBorde = mix(uLila, uRosa, smoothstep(-0.6, 0.9, p.x - 0.4 * p.y) * 0.6);
  color = mix(color, colorBorde, fresnel * 0.9);
  color += uBlanco * pow(1.0 - z, 12.0) * 0.75;

  // Brillo especular suave arriba a la izquierda, que sigue un poco al ratón
  vec3 luz = normalize(vec3(-0.45 + 0.25 * uRaton.x, 0.55 + 0.25 * uRaton.y, 0.7));
  float especular = pow(max(dot(n, luz), 0.0), 24.0);
  color += uBlanco * especular * 0.18;

  // Destello: la esfera se llena de luz blanca
  color += uBlanco * uDestello * (1.3 - 0.6 * r);

  // Los excesos (el destello) se recortan a blanco; el halo, suavizado
  color = clamp(color, 0.0, 1.0);
  colorHalo = 1.0 - exp(-colorHalo * 1.2);

  // Alfa premultiplicado: la esfera es opaca y el halo, translúcido (su
  // color ya va proporcional a su intensidad)
  vec3 final = color * dentro + colorHalo * (1.0 - dentro);
  float alfa = dentro + clamp(halo, 0.0, 1.0) * (1.0 - dentro);
  gl_FragColor = vec4(final, alfa);
}
`;
