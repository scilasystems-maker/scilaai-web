// Shaders de la esfera de Scila Discovery (WebGL 1). Un rectángulo que ocupa
// todo el lienzo y un fragment shader que dibuja, en cada píxel, una esfera
// de cristal índigo con cintas de seda luminosa dentro y el borde iluminado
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
uniform float uBarrido;     // lo que gira la seda en un fotograma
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

// Una cinta de seda: una banda estrecha alrededor de una curva ondulada que
// se retuerce sobre sí misma. Donde se pone de canto se estrecha y concentra
// la luz: son los pliegues. Devuelve la luz que emite en x, sin mapear.
//   forma:   ángulo, desplazamiento, ancho e intensidad
//   onda:    amplitud, frecuencia, fase y velocidad de la curva
//   torsion: frecuencia, fase y velocidad del giro, y nitidez del borde
//            (1 delante; menos, detrás)
//   tramo:   dónde empieza y acaba a lo largo de su eje
vec3 cinta(vec2 x, vec4 forma, vec4 onda, vec4 torsion, vec2 tramo, float t) {
  vec2 eje = vec2(cos(forma.x), sin(forma.x));
  float u = dot(x, eje);
  float v = dot(x, vec2(-eje.y, eje.x)) - forma.y;
  float fase = onda.y * u + onda.z + onda.w * t;
  float fase2 = 2.3 * fase - 0.6 * t + 1.3;
  float curva = onda.x * (sin(fase) + 0.3 * sin(fase2));
  float pendiente = onda.x * onda.y * (cos(fase) + 0.69 * cos(fase2));
  // Distancia a la curva, perpendicular a ella
  float d = abs(v - curva) * inversesqrt(1.0 + pendiente * pendiente);
  // Torsión: de cara (1) o de canto (0)
  float giro = cos(torsion.x * u + torsion.y + torsion.z * t);
  float cara = abs(giro);
  float n = d / (forma.z * (0.1 + 0.9 * cara));
  // De canto, la misma luz se concentra en menos superficie
  float densidad = 1.0 / (0.16 + 0.84 * cara);
  float nitidez = torsion.w;
  float cuerpo = 1.0 - smoothstep(0.2, 1.0 + 0.5 * (1.0 - nitidez), n);
  float e = (n - 0.82) * 5.0 * nitidez;
  float filo = exp(-e * e);
  float resplandor = exp(-max(n - 0.9, 0.0) * 2.4 * nitidez) * (1.0 - cuerpo);
  // Centro cian y bordes lila rosados; el revés de la cinta y algunos
  // tramos, más lila
  vec3 borde = mix(uLila, uRosa, 0.3);
  vec3 color = mix(uCian, borde, smoothstep(0.1, 0.9, n));
  float lila = 0.3 * smoothstep(0.25, -0.6, giro) + 0.15 * (0.5 + 0.5 * sin(1.3 * u + 0.2 * t + forma.y * 5.0));
  color = mix(color, borde, lila);
  vec3 luz = color * (cuerpo * 0.6 + filo * 0.45) * densidad + borde * resplandor * 0.2;
  // Los extremos se desvanecen dentro del cristal
  float extremos = smoothstep(tramo.x - 0.3, tramo.x + 0.3, u) * (1.0 - smoothstep(tramo.y - 0.3, tramo.y + 0.3, u));
  return luz * forma.w * extremos;
}

// Toda la seda: dos cintas delante, nítidas y brillantes, y dos detrás, más
// tenues, difusas y azuladas. Cada capa se desplaza distinto con el ratón.
vec3 seda(vec2 p, float z, float giro, float t, float agitacion) {
  // Delante: ampliada por el vidrio hacia el borde
  vec2 f = rotar(giro) * (p * (1.0 + 0.28 * (1.0 - z)) - uRaton * 0.07 * z);
  // Detrás: más lejos, gira algo más despacio y va al revés con el ratón
  vec2 b = rotar(giro * 0.7 + 0.9) * (p * (1.0 + 0.12 * (1.0 - z)) + uRaton * 0.03 * z) * 1.15;
  // Ondulación lenta, como seda en un líquido
  vec2 ondula = agitacion * 0.05 * vec2(sin(1.7 * f.y + 0.45 * t), sin(1.9 * f.x - 0.4 * t));
  f += ondula;
  b += ondula * 0.6;

  // Delante: una cinta larga en S a la izquierda y un ala más corta que
  // sale del centro hacia la derecha
  vec3 delante =
    cinta(f, vec4(1.68, 0.3, 0.15, 1.9), vec4(0.24, 1.7, 0.5, 0.3), vec4(2.0, 0.3, 0.33, 1.0), vec2(-9.0, 9.0), t) +
    cinta(f, vec4(-0.3, 0.05, 0.11, 1.7), vec4(0.16, 2.3, 1.2, 0.27), vec4(3.0, 1.9, -0.4, 1.0), vec2(-0.25, 0.95), t);
  vec3 detras =
    cinta(b, vec4(0.75, 0.2, 0.15, 0.42), vec4(0.22, 1.6, 2.0, 0.2), vec4(1.8, 0.9, 0.25, 0.5), vec2(-9.0, 9.0), t) +
    cinta(b, vec4(-1.1, -0.35, 0.12, 0.34), vec4(0.18, 2.0, 0.3, -0.22), vec4(2.6, 2.4, -0.3, 0.5), vec2(-0.9, 0.5), t);
  // Lo de detrás se ve a través de más vidrio: más azulado
  detras = mix(detras, detras.b * mix(uIndigoClaro, uVioleta, 0.4) * 1.3, 0.35);
  return delante + detras;
}

void main() {
  float radio = RADIO * (1.0 - 0.24 * uContraccion);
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
  vec3 normal = vec3(p, z);

  // La seda, comprimida al contraerse la esfera
  vec2 q = p * (1.0 + 0.35 * uContraccion);
  float agitacion = 1.0 + 1.2 * uEnergia;
  vec3 luz = seda(q, z, uGiro, t, agitacion);
  // Girando muy deprisa, tres muestras repartidas en lo que gira en un
  // fotograma: se ve el barrido en lugar de saltos
  if (uBarrido > 0.02) {
    luz += seda(q, z, uGiro - uBarrido * 0.5, t, agitacion);
    luz += seda(q, z, uGiro + uBarrido * 0.5, t, agitacion);
    luz /= 3.0;
  }
  // Hacia el borde se ve a través de más vidrio: más apagada
  luz *= mix(0.3, 1.0, smoothstep(0.0, 0.65, z)) * (0.85 + 0.6 * uEnergia);

  // Mapeo de tonos: conserva el color de lo tenue y lleva a blanco solo lo
  // muy brillante (los pliegues y los cruces), siempre de forma gradual
  float maximo = max(luz.r, max(luz.g, luz.b));
  vec3 tono = luz / max(maximo, 0.0001);
  vec3 cintas = mix(tono, vec3(1.0), smoothstep(1.3, 4.0, maximo) * 0.8) * (1.0 - exp(-maximo * 1.15));

  // Cuerpo de cristal índigo profundo: algo más claro hacia la luz (arriba a
  // la izquierda) y hacia el borde. Las cintas suman su luz: se ve el
  // cristal a través de ellas.
  float lado = smoothstep(-0.8, 0.9, dot(p, vec2(0.8, -0.6)));
  vec3 color = uIndigo * mix(1.0, 0.72, lado);
  color = mix(color, uIndigoClaro, pow(1.0 - z, 3.0) * 0.45) + cintas;

  // Borde iluminado (Fresnel): lila claro arriba a la izquierda que vira a
  // violeta rosado abajo a la derecha, con un filo claro muy fino
  float fresnel = pow(1.0 - z, 4.0);
  vec3 colorBorde = mix(mix(uLila, uBlanco, 0.2), mix(uVioleta, uRosa, 0.45), lado);
  color = mix(color, colorBorde, fresnel * 0.9);
  color += mix(uLila, uCian, 0.25) * pow(1.0 - z, 2.5) * 0.14 * (1.0 - lado);
  color += mix(uLila, uBlanco, 0.4) * pow(1.0 - z, 16.0) * 0.6;

  // Reflejo del cristal arriba a la izquierda: una franja curva junto al
  // borde, como una ventana reflejada, y un brillo pequeño que sigue un poco
  // al ratón
  float frente = dot(p / max(r, 0.001), vec2(-0.6, 0.8));
  float franja = smoothstep(0.72, 0.8, r) * (1.0 - smoothstep(0.85, 0.91, r)) * smoothstep(0.7, 0.96, frente);
  color += uBlanco * franja * 0.2;
  vec3 haciaLuz = normalize(vec3(-0.42 + 0.2 * uRaton.x, 0.5 + 0.2 * uRaton.y, 0.75));
  color += uBlanco * pow(max(dot(normal, haciaLuz), 0.0), 140.0) * 0.32;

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
