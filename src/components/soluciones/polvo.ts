const MOTAS_ESCRITORIO = 110;
const MOTAS_MOVIL = 60;
const ANCHO_MOVIL = 700;
const DENSIDAD_MAXIMA = 2;
const ANCHO_MAXIMO_HAZ = 1100;
const CIRCULO = Math.PI * 2;

type Mota = {
  u: number; // posición a lo ancho del haz (0–1)
  v: number; // altura inicial (0–1)
  tamano: number;
  ritmo: number;
  fase: number;
  brillo: number;
};

function crearMota(): Mota {
  return {
    u: Math.random(),
    v: Math.random(),
    tamano: 0.4 + Math.random() * 1.4,
    ritmo: 0.2 + Math.random() * 0.8,
    fase: Math.random() * CIRCULO,
    brillo: 0.25 + Math.random() * 0.55,
  };
}

// Una mota pintada una vez: estamparla es mucho más barato que crear un
// degradado por mota en cada cuadro, y se ve igual
function crearSello() {
  const radio = 16;
  const sello = document.createElement("canvas");
  sello.width = sello.height = radio * 2;
  const contexto = sello.getContext("2d")!;
  const degradado = contexto.createRadialGradient(radio, radio, 0, radio, radio, radio);
  degradado.addColorStop(0, "rgb(225, 232, 255)");
  degradado.addColorStop(1, "rgba(120, 101, 255, 0)");
  contexto.fillStyle = degradado;
  contexto.arc(radio, radio, radio, 0, CIRCULO);
  contexto.fill();
  return sello;
}

// Polvo de luz en el haz: motas que bajan muy despacio y titilan. Se detiene
// con la escena fuera de pantalla. Con movimiento reducido se dibuja una vez.
export function iniciarPolvo(lienzo: HTMLCanvasElement, quieto: boolean) {
  const contexto = lienzo.getContext("2d");
  if (!contexto) return () => undefined;
  const sello = crearSello();
  let ancho = 0;
  let alto = 0;
  let densidad = 1;
  let motas: Mota[] = [];
  let fotograma = 0;

  const dibujar = (ms: number) => {
    const s = ms / 1000;
    contexto.setTransform(densidad, 0, 0, densidad, 0, 0);
    contexto.clearRect(0, 0, ancho, alto);
    contexto.globalCompositeOperation = "lighter";
    for (const m of motas) {
      const v = (m.v + s * 0.012 * m.ritmo) % 1;
      const abertura = 0.08 + 0.42 * v; // el haz se abre hacia abajo
      const x =
        ancho / 2 +
        (m.u - 0.5) * abertura * Math.min(ancho, ANCHO_MAXIMO_HAZ) +
        Math.sin(s * m.ritmo + m.fase) * 6;
      const radio = m.tamano * 4;
      contexto.globalAlpha =
        m.brillo *
        (0.6 + 0.4 * Math.sin(s * 2 * m.ritmo + m.fase)) *
        Math.sin(Math.PI * v);
      contexto.drawImage(sello, x - radio, v * alto - radio, radio * 2, radio * 2);
    }
  };

  function cuadro(ms: number) {
    fotograma = requestAnimationFrame(cuadro);
    dibujar(ms);
  }

  function medir() {
    ancho = lienzo.clientWidth;
    alto = lienzo.clientHeight;
    densidad = Math.min(DENSIDAD_MAXIMA, devicePixelRatio || 1);
    lienzo.width = ancho * densidad;
    lienzo.height = alto * densidad;
    const cantidad = ancho < ANCHO_MOVIL ? MOTAS_MOVIL : MOTAS_ESCRITORIO;
    if (motas.length !== cantidad) motas = Array.from({ length: cantidad }, crearMota);
    if (quieto) dibujar(0);
  }

  const tamano = new ResizeObserver(medir);
  tamano.observe(lienzo);

  const pantalla = new IntersectionObserver(([entrada]) => {
    cancelAnimationFrame(fotograma);
    if (entrada.isIntersecting && !quieto) fotograma = requestAnimationFrame(cuadro);
  });
  pantalla.observe(lienzo);

  return () => {
    tamano.disconnect();
    pantalla.disconnect();
    cancelAnimationFrame(fotograma);
  };
}
