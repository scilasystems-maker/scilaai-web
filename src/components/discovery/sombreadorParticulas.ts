import { IDA, LLEGADAS, TIPO, VUELTA } from "./espectaculo";

// Shaders de la capa del espectáculo (WebGL 2). Cada partícula es un
// cuadrado instanciado que se estira en su estela; su trayectoria entera
// (absorción, estallido, remolino, llegada a su sitio y vuelta) se calcula
// aquí, en la GPU, a partir de unos pocos datos fijos por partícula. El
// procesador solo actualiza el tiempo y unas posiciones en cada fotograma:
// por eso va fluido aunque sean miles.
//
// Datos de cada partícula (vec4):
//   aA: chispa → (lugar en el borde de 0 a 1, –, curvatura, nace)
//       polvo  → (x, y en la página, curvatura, nace)
//       resto  → (x, y dentro de la esfera, dirección, alcance)
//   aB: chispa y polvo → (–, –, duración, tipo)
//       resto → (x, y de su sitio en la página, sale hacia él, tipo)
//   aC: (azar, azar, radio, color)

const segundos = (ms: number) => (ms / 1000).toFixed(3);
const numero = (valor: number) => valor.toFixed(1);

export const VERTICES_PARTICULAS = /* glsl */ `#version 300 es
precision highp float;

layout(location = 0) in vec2 aEsquina;
layout(location = 1) in vec4 aA;
layout(location = 2) in vec4 aB;
layout(location = 3) in vec4 aC;

uniform float uTiempo;     // segundos desde el clic
uniform float uModo;       // 0 ida, 1 vuelta
uniform vec2 uVista;       // tamaño de la pantalla, en píxeles CSS
uniform vec2 uScroll;      // desplazamiento de la página
uniform vec2 uEsfera;      // centro de la esfera en su hueco inicial (página)
uniform float uRadio;
uniform vec2 uMapa;        // centro del hueco de la esfera en el mapa (página)
uniform float uRadioMapa;
uniform vec2 uEstallido;   // dónde estalló (pantalla)
uniform vec3 uColores[4];  // blanco, cian, lavanda, violeta

out vec2 vLocal;
out float vLargo;
out float vRadio;
out vec3 vColor;

const float CHISPA = ${numero(TIPO.chispa)};
const float POLVO = ${numero(TIPO.polvo)};
const float TEXTO = ${numero(TIPO.texto)};
const float HAZ = ${numero(TIPO.haz)};
const float BOLA = ${numero(TIPO.bola)};
const float EXTRA = ${numero(TIPO.extra)};

const float EXPLOSION = ${segundos(IDA.explosion)};
const float ENSAMBLAJE = ${segundos(IDA.ensamblaje)};
const float REVELADO = ${segundos(IDA.revelado)};
const float ESCALONADO = ${segundos(LLEGADAS.escalonado)};
const float VIAJE = ${segundos(LLEGADAS.viaje)};
const float V_ESTALLIDO = ${segundos(VUELTA.estallido)};
const float V_REGRESO = ${segundos(VUELTA.regreso)};
const float V_LLEGADA = ${segundos(VUELTA.implosion)};

// La estela: lo que recorre la partícula en este tiempo
const float ESTELA = 0.045;
const float ESTELA_MAXIMA = 260.0;
const float FUERA = -99999.0;

float tipo;

mat2 rotar(float a) {
  float c = cos(a);
  float s = sin(a);
  return mat2(c, s, -s, c);
}

vec2 curva2(vec2 a, vec2 c, vec2 b, float k) {
  float j = 1.0 - k;
  return j * j * a + 2.0 * j * k * c + k * k * b;
}

vec2 curva3(vec2 a, vec2 b, vec2 c, vec2 d, float k) {
  float j = 1.0 - k;
  return j * j * j * a + 3.0 * j * j * k * b + 3.0 * j * k * k * c + k * k * k * d;
}

vec2 pantalla(vec2 pagina) {
  return pagina - uScroll;
}

// Punto del borde de la pantalla, algo por fuera, según s (de 0 a 1 a lo
// largo del perímetro)
vec2 enElBorde(float s) {
  vec2 v = uVista + 40.0;
  float l = s * 2.0 * (v.x + v.y);
  vec2 p = l < v.x ? vec2(l, 0.0)
    : l < v.x + v.y ? vec2(v.x, l - v.x)
    : l < 2.0 * v.x + v.y ? vec2(2.0 * v.x + v.y - l, v.y)
    : vec2(0.0, 2.0 * (v.x + v.y) - l);
  return p - 20.0;
}

// Las partículas que sobran después de dibujar el esquema: unas forman la
// bola de la que renace la esfera y el resto se apaga mientras vuelan
bool deLaBola() {
  return fract(aC.y * 7.3) < 0.3;
}

// Sitio de una partícula de la bola, dentro del hueco de la esfera del mapa
vec2 enLaBola() {
  float a = aC.x * 43.0;
  return pantalla(uMapa) + vec2(cos(a), sin(a)) * sqrt(fract(aC.y * 7.0)) * uRadioMapa * 0.5;
}

// Chispas (de los bordes de la pantalla) y polvo (del texto elegido):
// vuelan hacia la esfera cada vez más deprisa y se apagan al entrar
vec3 absorcion(float t) {
  float k = (t - aA.w) / aB.z;
  if (uModo > 0.5 || k <= 0.0 || k >= 1.0) return vec3(FUERA, FUERA, 0.0);
  vec2 inicio = tipo < POLVO - 0.5 ? enElBorde(aA.x) : pantalla(aA.xy);
  vec2 fin = pantalla(uEsfera);
  vec2 d = fin - inicio;
  vec2 control = (inicio + fin) * 0.5 + vec2(-d.y, d.x) * aA.z;
  vec2 p = curva2(inicio, control, fin, pow(k, 1.7));
  float luz = smoothstep(0.0, 0.15, k) * smoothstep(uRadio * 0.6, uRadio * 1.6, distance(p, fin));
  return vec3(p, luz * 0.9);
}

// Ida: estalla, se arremolina y va a su sitio en el esquema
vec3 ida(float t) {
  float x = t - EXPLOSION;
  if (x < 0.0) return vec3(FUERA, FUERA, 0.0);
  float diagonal = length(uVista);

  // Estallido: sale disparada en todas direcciones y frena
  vec2 direccion = vec2(cos(aA.z), sin(aA.z));
  vec2 b = uEstallido + aA.xy * uRadio * 0.8 + direccion * aA.w * diagonal * (1.0 - exp(-4.2 * x));

  // Vuelo: tres enjambres, cada uno girando alrededor de un centro que
  // cruza la pantalla y acaba en la esfera del mapa. Las de dentro giran
  // más deprisa que las de fuera: se arremolinan.
  float grupo = floor(aC.x * 3.0);
  vec2 c1 = grupo < 0.5 ? vec2(1.25, 0.0) : (grupo < 1.5 ? vec2(-0.3, 0.2) : vec2(0.3, 1.25));
  vec2 c2 = grupo < 0.5 ? vec2(0.85, 1.05) : (grupo < 1.5 ? vec2(0.1, 1.1) : vec2(1.0, -0.15));
  float sentido = grupo > 0.5 && grupo < 1.5 ? -1.0 : 1.0;
  vec2 mapa = pantalla(uMapa);
  vec2 centro = curva3(uEstallido, c1 * uVista, c2 * uVista, mapa, smoothstep(0.1, ENSAMBLAJE - EXPLOSION, x));
  vec2 rel = b - uEstallido;
  float vueltas = x * x / (x + 0.5);
  float angulo = sentido * 1.6 * (0.5 + aC.y) / (0.35 + 2.0 * length(rel) / diagonal) * vueltas;
  vec2 p = centro + rotar(angulo) * rel * mix(1.0, 0.2, smoothstep(0.3, 1.1, x));
  p += vec2(sin(2.3 * x + aC.x * 40.0), cos(1.9 * x + aC.y * 40.0))
    * (6.0 + 14.0 * aC.y) * (diagonal / 1700.0) * smoothstep(0.2, 0.8, x);
  float luz = 0.85;

  // Las que sobran se apagan mientras se forma el esquema
  if (tipo > EXTRA - 0.5 && !deLaBola()) {
    return vec3(p, luz * (1.0 - smoothstep(ENSAMBLAJE - 0.5, ENSAMBLAJE + 0.4, t)));
  }

  // Ensamblaje: atraída a su sitio. Pasa un poco y vuelve: el rebote, de
  // unos pocos píxeles como mucho.
  vec2 destino = tipo > EXTRA - 0.5 ? enLaBola() : pantalla(aB.xy);
  float k = clamp((t - aB.z) / VIAJE, 0.0, 1.0);
  float g = 1.0 - k * k * (9.0 - 14.0 * k + 6.0 * k * k);
  vec2 d = p - destino;
  float largo = length(d);
  p = destino + (g >= 0.0 ? d * g : d / max(largo, 0.001) * min(largo, 160.0) * g);
  // Al llegar brilla un instante; ya en su sitio, titila
  luz *= 1.0 + 0.7 * exp(-pow((k - 0.85) * 7.0, 2.0)) * step(0.001, k);
  luz *= mix(1.0, 0.82 + 0.18 * sin(t * (5.0 + 6.0 * aC.x) + aC.y * 30.0), step(0.999, k));

  // Revelado
  float r = t - REVELADO;
  if (r > 0.0) {
    if (tipo > BOLA - 0.5) {
      // La bola se aprieta, brilla y de ella renace la esfera
      p = mix(p, mapa + (p - mapa) * 0.18, smoothstep(0.0, 0.16, r));
      luz *= (1.0 + 0.8 * smoothstep(0.0, 0.1, r)) * (1.0 - smoothstep(0.08, 0.24, r));
    } else {
      // El texto de luz da un destello y deja paso al real
      luz *= (1.0 + 0.6 * smoothstep(0.0, 0.05, r) * (1.0 - smoothstep(0.05, 0.2, r)))
        * (1.0 - smoothstep(0.08, 0.32, r));
    }
  }
  return vec3(p, luz);
}

// Vuelta: del esquema (y de la esfera del mapa, que estalla) a la esfera.
// Todas llegan casi a la vez: la esfera se recompone de golpe.
vec3 vuelta(float t) {
  vec2 esfera = pantalla(uEsfera);
  vec2 mapa = pantalla(uMapa);
  vec2 origen;
  float sale;
  if (tipo > EXTRA - 0.5) {
    if (t < V_ESTALLIDO || !deLaBola()) return vec3(FUERA, FUERA, 0.0);
    vec2 direccion = vec2(cos(aA.z), sin(aA.z));
    origen = enLaBola() + direccion * aA.w * length(uVista) * 0.22 * (1.0 - exp(-5.0 * (t - V_ESTALLIDO)));
    sale = V_REGRESO + 0.3 * fract(aC.y * 13.0);
  } else {
    origen = pantalla(aB.xy);
    // De la última etapa a la primera
    float orden = clamp((aB.z - ENSAMBLAJE) / ESCALONADO, 0.0, 1.0);
    sale = 0.1 + (1.0 - orden) * 0.42 + 0.06 * aC.y;
  }
  float llega = V_LLEGADA - 0.25 * fract(aC.x * 17.0);
  float k = clamp((t - sale) / (llega - sale), 0.0, 1.0);
  if (k >= 1.0) return vec3(FUERA, FUERA, 0.0);
  // Antes de salir se despega un poco hacia fuera
  vec2 fuera = origen - mapa;
  vec2 despega = fuera / max(length(fuera), 0.001) * 22.0 * smoothstep(sale - 0.25, sale, t);
  vec2 d = esfera - origen;
  vec2 control = (origen + esfera) * 0.5 + vec2(-d.y, d.x) * (aC.x - 0.5) * 0.9 + despega;
  vec2 p = curva2(origen + despega, control, esfera, pow(k, 1.8));
  // El texto se vuelve luz con un destello; al entrar en la esfera se apaga
  float luz = 0.85 * smoothstep(0.0, 0.1, t) * (1.0 + 0.6 * (1.0 - smoothstep(0.05, 0.3, t)));
  luz *= 1.0 - smoothstep(0.75, 1.0, k);
  return vec3(p, luz);
}

vec3 estado(float t) {
  if (tipo < CHISPA - 0.5) return vec3(FUERA, FUERA, 0.0);
  if (tipo < TEXTO - 0.5) return absorcion(t);
  return uModo > 0.5 ? vuelta(t) : ida(t);
}

void main() {
  tipo = aB.w;
  vec3 cabeza = estado(uTiempo);
  if (cabeza.z <= 0.004 || cabeza.x < FUERA * 0.5) {
    // Fuera de la pantalla: no se dibuja
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    return;
  }
  vec3 cola = estado(uTiempo - ESTELA);
  vec2 eje = cola.x < FUERA * 0.5 ? vec2(0.0) : cabeza.xy - cola.xy;
  float largo = min(length(eje), ESTELA_MAXIMA);
  vec2 direccion = largo > 0.01 ? normalize(eje) : vec2(1.0, 0.0);
  vec2 normal = vec2(-direccion.y, direccion.x);

  // El cuadrado cubre la estela y el halo
  float radio = aC.z * (tipo > TEXTO - 0.5 && tipo < TEXTO + 0.5 ? 0.7 : 1.0);
  float margen = radio * 4.0;
  // Cuanto más larga la estela, menos luz por píxel: la misma luz repartida
  float reparto = max(0.3, inversesqrt(1.0 + largo / (radio * 5.0)));
  float a = mix(-margen, largo + margen, aEsquina.x);
  float b = mix(-margen, margen, aEsquina.y);
  vec2 posicion = cabeza.xy - direccion * largo + direccion * a + normal * b;
  vLocal = vec2(a, b);
  vLargo = largo;
  vRadio = radio;

  // El esquema, en blanco y lavanda; el haz, más cian
  vec3 color = uColores[int(aC.w)];
  if (tipo > TEXTO - 0.5 && tipo < HAZ - 0.5) color = mix(uColores[0], uColores[2], aC.y * 0.7);
  else if (tipo > HAZ - 0.5 && tipo < HAZ + 0.5) color = mix(uColores[1], uColores[0], aC.y * 0.5);
  vColor = color * cabeza.z * reparto;

  vec2 recorte = posicion / uVista * 2.0 - 1.0;
  gl_Position = vec4(recorte.x, -recorte.y, 0.0, 1.0);
}
`;

export const FRAGMENTOS_PARTICULAS = /* glsl */ `#version 300 es
precision mediump float;

in vec2 vLocal;   // x: a lo largo de la estela (0 en la cola); y: de través
in float vLargo;
in float vRadio;
in vec3 vColor;

out vec4 color;

void main() {
  // Distancia a la estela: un punto de luz alargado con un halo suave
  float a = clamp(vLocal.x, 0.0, vLargo);
  vec2 d = vec2(vLocal.x - a, vLocal.y);
  float q = dot(d, d) / (vRadio * vRadio);
  float luz = exp(-q) + 0.1 * exp(-q * 0.18);
  // La cola se apaga
  luz *= vLargo > 0.5 ? mix(0.12, 1.0, a / vLargo) : 1.0;
  vec3 c = vColor * luz;
  // Mezcla aditiva: el alfa, el canal más brillante
  color = vec4(c, max(c.r, max(c.g, c.b)));
}
`;

// Luz de fondo: un triángulo que cubre la pantalla
export const VERTICES_LUZ = /* glsl */ `#version 300 es
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}
`;

export const FRAGMENTOS_LUZ = /* glsl */ `#version 300 es
precision mediump float;

uniform vec2 uVista;
uniform float uDensidad;
uniform vec2 uCentro;
uniform float uRadio;
uniform vec4 uLuz;    // carga, destello, onda, su alfa
uniform vec4 uLuz2;   // onda 2, su alfa, anillo que se cierra, su alfa
uniform vec3 uColores[4];

out vec4 color;

void main() {
  vec2 p = vec2(gl_FragCoord.x, uVista.y * uDensidad - gl_FragCoord.y) / uDensidad;
  float d = distance(p, uCentro);

  // Carga: resplandor violeta alrededor de la esfera
  vec3 c = uColores[3] * uLuz.x * 0.5 * exp(-max(d - uRadio, 0.0) / (uRadio * 0.8));

  // Anillo que se cierra sobre la esfera
  float o = d - uLuz2.z;
  c += uColores[2] * uLuz2.w * (exp(-o * o / 6.0) + 0.2 * exp(-abs(o) / 14.0));

  // Destello blanco, intenso junto a la esfera y apenas un velo lejos
  c += uColores[0] * uLuz.y * (0.95 * exp(-d / uRadio) + 0.05 * exp(-d / (uRadio * 5.0)));

  // Ondas expansivas: un filo brillante y una estela tenue por dentro
  o = d - uLuz.z;
  float estela = o < 0.0 ? exp(o / 70.0) : 0.0;
  c += mix(uColores[2], uColores[0], 0.35) * uLuz.w * (exp(-o * o / 10.0) + 0.3 * estela);
  o = d - uLuz2.x;
  estela = o < 0.0 ? exp(o / 50.0) : 0.0;
  c += uColores[1] * uLuz2.y * (exp(-o * o / 5.0) + 0.25 * estela);

  color = vec4(c, max(c.r, max(c.g, c.b)));
}
`;
