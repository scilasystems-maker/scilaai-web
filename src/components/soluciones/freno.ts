// Freno en las salidas de la escena fija: si alguien intenta salir antes de que
// el paso del extremo esté formado, la página se queda quieta hasta que lo esté.
//
// No se apoya en preventDefault (ni en el Observer de GSAP, que hace lo mismo):
// en Chrome solo se puede cancelar el primer evento de una ráfaga de rueda (1 de
// 140, medido) y el primer touchmove de un arrastre (1 de 11), y la inercia del
// dedo no genera eventos. Justo los casos que importan. Lo que funciona con
// cualquier entrada es vigilar `scroll` y devolver la página a su sitio, sin que
// se note porque la escena está fijada: moverse unos píxeles dentro del descanso
// no cambia nada en pantalla. En Safari para iPhone, WebKit detiene la inercia al
// recibir un scrollTo, y a mitad de página no hay rebote (sin probar en un iPhone
// real: solo el táctil emulado de Chrome).
//
// La rueda, el dedo y las teclas solo sirven para saber que es la persona quien
// mueve la página: sin ellos es un scroll programático (enlaces, anclas,
// window.scrollTo) y pasa sin freno.

export type Sentido = 1 | -1;

// Tiempo máximo reteniendo la página, en ms. Se comprueba en cada intento de
// pasar, no con un temporizador: si algo se atasca, el siguiente intento pasa.
const FRENO_MAXIMO = 2500;
// La página se detiene antes del borde: cerca si va despacio y lejos si va
// deprisa (lo que recorrería en estos fotogramas), y siempre dentro del descanso.
// Con la escena fijada no se nota, y así un fotograma largo no llega a cruzar el
// borde: el pin se soltaría y la escena daría un salto.
const FOTOGRAMAS = 6;
const CERCA = 0.1;
const CERCA_MAXIMO = 0.9;
// Cuánto dura la última señal de la persona, en ms. Las teclas animan el
// desplazamiento más rato que una muesca de la rueda.
const VIGENCIA = 250;
const VIGENCIA_TECLA = 900;
// Lo que se mueve la página por redondeos sin que nadie la haya tocado, en px
const HOLGURA = 2;

// Ahí las teclas no desplazan la página
const SIN_SCROLL = "input, textarea, select, button, [contenteditable]";

type Opciones = {
  // Bordes de la escena y largo del descanso, en px
  medidas: () => { inicio: number; fin: number; descanso: number };
  // ¿Queda algo por formar en el extremo hacia el que se va?
  pendiente: (sentido: Sentido) => boolean;
  alCambiar: (reteniendo: boolean) => void;
};

function teclaDeScroll(e: KeyboardEvent) {
  const alto = window.innerHeight;
  switch (e.key) {
    case "ArrowDown":
      return { sentido: 1 as Sentido, salto: 0 };
    case "ArrowUp":
      return { sentido: -1 as Sentido, salto: 0 };
    case "PageDown":
      return { sentido: 1 as Sentido, salto: alto };
    case "PageUp":
      return { sentido: -1 as Sentido, salto: alto };
    case " ":
      return { sentido: (e.shiftKey ? -1 : 1) as Sentido, salto: alto };
    case "End":
      return { sentido: 1 as Sentido, salto: Infinity };
    case "Home":
      return { sentido: -1 as Sentido, salto: Infinity };
    default:
      return null;
  }
}

export function iniciarFreno({ medidas, pendiente, alCambiar }: Opciones) {
  let anterior = window.scrollY;
  let intencion: { sentido: Sentido; hasta: number } | null = null;
  let inercia = false;
  let dedoY: number | null = null;
  let retencion: { sentido: Sentido; tope: number; desde: number } | null = null;
  // Se ha agotado el tiempo: sin freno hasta salir de la escena
  let agotado = false;

  const anotar = (sentido: Sentido, vigencia: number) => {
    intencion = { sentido, hasta: performance.now() + vigencia };
  };
  const vigente = () =>
    intencion && performance.now() <= intencion.hasta ? intencion : null;
  const irA = (y: number) => {
    window.scrollTo({ top: y, behavior: "instant" });
    anterior = y;
  };

  function retener(sentido: Sentido, tope: number) {
    retencion = { sentido, tope, desde: performance.now() };
    // Solo mientras retiene: cancelar lo que se pueda evita que la página llegue
    // a moverse, y fuera de aquí estos oyentes frenarían el scroll del navegador
    window.addEventListener("wheel", impedirRueda, { passive: false });
    window.addEventListener("touchmove", impedirDedo, { passive: false });
    alCambiar(true);
  }

  function soltar() {
    if (!retencion) return;
    retencion = null;
    window.removeEventListener("wheel", impedirRueda);
    window.removeEventListener("touchmove", impedirDedo);
    alCambiar(false);
  }

  function sigue() {
    if (!retencion) return false;
    const fuera = performance.now() - retencion.desde >= FRENO_MAXIMO;
    if (fuera) agotado = true;
    if (fuera || !pendiente(retencion.sentido)) soltar();
    return retencion !== null;
  }

  // Nunca frena hacia el otro lado
  const haciaLaSalida = (sentido: number) =>
    retencion?.sentido === sentido && sigue();

  function impedirRueda(e: WheelEvent) {
    if (e.cancelable && haciaLaSalida(Math.sign(e.deltaY))) e.preventDefault();
  }

  function impedirDedo(e: TouchEvent) {
    if (e.cancelable && intencion && haciaLaSalida(intencion.sentido)) {
      e.preventDefault();
    }
  }

  function alDesplazar() {
    const y = window.scrollY;
    const delta = y - anterior;
    const senal = vigente();

    // Tras levantar el dedo, lo único que dice que la página sigue moviéndose
    // por la persona es que sigue moviéndose en el mismo sentido
    if (inercia) {
      if (!senal) inercia = false;
      else if (delta * senal.sentido > 0) anotar(senal.sentido, VIGENCIA);
    }

    if (retencion && sigue()) {
      const { sentido, tope } = retencion;
      const pasado = (y - tope) * sentido;
      if (pasado < -HOLGURA) soltar();
      else if (pasado > 0) {
        // Sin señal de la persona, o con un salto que no dan ni la rueda ni la
        // inercia en un fotograma, es un scroll programático
        if (senal?.sentido === sentido && pasado <= medidas().descanso) {
          irA(tope);
          return;
        }
        soltar();
      }
      anterior = y;
      return;
    }

    const { inicio, fin, descanso } = medidas();
    if (agotado && (y < inicio || y > fin)) agotado = false;

    if (senal && !agotado && !retencion && delta * senal.sentido > 0) {
      const { sentido } = senal;
      const borde = sentido > 0 ? fin : inicio;
      const venia = (borde - anterior) * sentido;
      const queda = (borde - y) * sentido;
      // Se detiene dentro del descanso: ahí ya se ha pedido el paso del extremo
      const margen = Math.min(
        descanso * CERCA_MAXIMO,
        Math.max(descanso * CERCA, Math.abs(delta) * FOTOGRAMAS),
      );
      if (venia > 0 && queda <= margen && pendiente(sentido)) {
        if (queda > 0) retener(sentido, y);
        else {
          // Un salto de golpe ha cruzado el borde: es el único retroceso posible
          const tope = borde - descanso * CERCA * sentido;
          retener(sentido, tope);
          irA(tope);
          return;
        }
      }
    }
    anterior = y;
  }

  function alRodar(e: WheelEvent) {
    if (e.ctrlKey || !e.deltaY) return;
    anotar(Math.sign(e.deltaY) as Sentido, VIGENCIA);
  }

  // La señal no se borra: aún puede llegar un scroll de la inercia que este
  // toque acaba de parar, y sin señal parecería programático
  function alTocar(e: TouchEvent) {
    inercia = false;
    dedoY = e.touches.length === 1 ? e.touches[0].clientY : null;
  }

  function alMoverDedo(e: TouchEvent) {
    if (dedoY === null || e.touches.length !== 1) return;
    const y = e.touches[0].clientY;
    const movido = dedoY - y;
    dedoY = y;
    if (movido) anotar(Math.sign(movido) as Sentido, VIGENCIA);
  }

  function alLevantar(e: TouchEvent) {
    if (e.touches.length) return;
    dedoY = null;
    inercia = vigente() !== null;
  }

  function alPulsar(e: KeyboardEvent) {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    const tecla = teclaDeScroll(e);
    if (!tecla || (e.target as Element | null)?.closest?.(SIN_SCROLL)) return;
    const { sentido, salto } = tecla;
    anotar(sentido, VIGENCIA_TECLA);
    if (haciaLaSalida(sentido)) {
      e.preventDefault();
      return;
    }
    if (agotado || retencion || !pendiente(sentido)) return;
    const { inicio, fin, descanso } = medidas();
    const borde = sentido > 0 ? fin : inicio;
    const y = window.scrollY;
    const queda = (borde - y) * sentido;
    if (queda <= 0 || queda > salto) return;
    // La tecla saltaría el borde de una vez: se llega hasta él y se retiene ahí
    e.preventDefault();
    const tope = queda <= descanso * CERCA ? y : borde - descanso * CERCA * sentido;
    retener(sentido, tope);
    irA(tope);
  }

  // Un enlace es scroll programático, aunque se pulse con la página en marcha
  function alHacerClic(e: MouseEvent) {
    if (!(e.target as Element | null)?.closest?.("a[href*='#']")) return;
    intencion = null;
    inercia = false;
    soltar();
  }

  const pasivo = { passive: true };
  // En captura, para ir antes que ScrollTrigger: si leyera la posición ya pasada
  // del borde, soltaría el pin durante un fotograma
  window.addEventListener("scroll", alDesplazar, { passive: true, capture: true });
  window.addEventListener("wheel", alRodar, pasivo);
  window.addEventListener("touchstart", alTocar, pasivo);
  window.addEventListener("touchmove", alMoverDedo, pasivo);
  window.addEventListener("touchend", alLevantar, pasivo);
  window.addEventListener("touchcancel", alLevantar, pasivo);
  window.addEventListener("keydown", alPulsar);
  document.addEventListener("click", alHacerClic, true);

  return () => {
    soltar();
    window.removeEventListener("scroll", alDesplazar, { capture: true });
    window.removeEventListener("wheel", alRodar);
    window.removeEventListener("touchstart", alTocar);
    window.removeEventListener("touchmove", alMoverDedo);
    window.removeEventListener("touchend", alLevantar);
    window.removeEventListener("touchcancel", alLevantar);
    window.removeEventListener("keydown", alPulsar);
    document.removeEventListener("click", alHacerClic, true);
  };
}
