import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { DESCANSO, PASOS, RECORRIDO, TRAMO } from "./datos";
import { iniciarFreno, type Sentido } from "./freno";
import { iniciarPolvo } from "./polvo";
import { iniciarTambor } from "./tambor";
import styles from "./QueHacemos.module.css";

gsap.registerPlugin(ScrollTrigger);

const ULTIMO = PASOS.length - 1;
// Con pasos pendientes en la cola, las transiciones van más rápidas
const PRISA = 1.6;
// Con el freno puesto, más aún: así los tres pasos caben en sus 2,5 s aunque se
// llegue al borde de golpe (1,9 s, más la pausa)
const PRISA_FRENO = 2.6;
// Lo que se ve el paso del extremo ya formado antes de soltar la escena, en ms
const PAUSA_FRENO = 400;

const azar = (minimo: number, maximo: number) =>
  minimo + Math.random() * (maximo - minimo);

function trocear(contenedor: HTMLElement, trozos: string[], clase: string) {
  const piezas = trozos.map((trozo) => {
    const pieza = document.createElement("span");
    pieza.className = clase;
    pieza.textContent = trozo;
    return pieza;
  });
  contenedor.replaceChildren(...piezas);
  return piezas;
}

// Toda la animación de la sección, sobre el HTML que llega del servidor.
// Devuelve la función que la deshace: el contexto de GSAP recoge lo que se crea
// aquí, y contextSafe, lo que se crea después desde ScrollTrigger.
export function iniciarCoreografia(seccion: HTMLElement, desdeArriba: boolean) {
  const contexto = gsap.context((_, contextSafe) => {
    const seguro = contextSafe as <F extends (...args: never[]) => void>(
      funcion: F,
    ) => F;
    const pieza = <T extends HTMLElement>(clase: string) =>
      seccion.querySelector<T>(`.${clase}`)!;

    const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const intro = pieza(styles.intro);
    const pasos = pieza(styles.pasos);
    const escena = pieza(styles.escena);
    const luz = pieza(styles.luz);
    const contenido = pieza(styles.contenido);
    const titulo = pieza(styles.tit);
    const texto = pieza(styles.txt);
    const cta = pieza<HTMLAnchorElement>(styles.cta);
    const etiquetaCta = cta.firstElementChild!;

    const tambor = iniciarTambor(seccion, quieto);
    const pararPolvo = iniciarPolvo(pieza<HTMLCanvasElement>(styles.polvo), quieto);

    // Cola: el scroll solo marca el paso objetivo; las transiciones se
    // reproducen una a una y enteras, aunque se baje muy rápido
    let paso = -1;
    let objetivo = -1;
    let enCurso = false;
    // Avance por el tramo de los pasos: 0 en el descanso inicial, 1 en el final
    let tramo = 0;
    let ctaVisible = false;
    // La transición en marcha, cuándo terminó de formarse el paso actual y si
    // el freno está reteniendo la página
    let linea: gsap.core.Timeline | undefined;
    let serie = 0;
    let formadoEn: number | null = null;
    let retenido = false;

    const ritmo = (prisa: number) => (retenido ? PRISA_FRENO : prisa);

    function pendiente(sentido: Sentido) {
      const extremo = sentido > 0 ? ULTIMO : 0;
      if (paso !== extremo || enCurso || formadoEn === null) return true;
      return performance.now() - formadoEn < PAUSA_FRENO;
    }

    function pedir(i: number) {
      objetivo = i;
      if (!enCurso) avanzar();
    }

    function avanzar() {
      if (objetivo < 0 || objetivo === paso) {
        enCurso = false;
        revisarCta();
        return;
      }
      enCurso = true;
      // Llegando desde arriba se empieza por el primer paso aunque se baje de
      // golpe. Si la página se abre ya dentro o por debajo de la escena, se
      // forma directamente el paso que toca.
      const primero = desdeArriba ? 0 : objetivo;
      const siguiente = paso < 0 ? primero : paso + Math.sign(objetivo - paso);
      transicion(siguiente, ritmo(objetivo !== siguiente ? PRISA : 1));
    }

    function transicion(i: number, prisa: number) {
      const datos = PASOS[i];
      const primera = paso < 0;
      paso = i;
      // Aquí y no al entrar: la llegada del paso anterior puede terminar
      // durante la salida y no debe contar como que este ya está formado
      serie += 1;
      formadoEn = null;
      gsap.to(escena, {
        "--c1": datos.haz,
        "--c2": datos.nucleo,
        duration: 1.2 / prisa,
        ease: "power2.out",
      });

      // Sin salida que animar, el paso entra directamente
      if (primera || quieto) {
        entrar(i, prisa);
        return;
      }
      linea = gsap
        .timeline()
        .to(
          titulo.children,
          {
            y: () => azar(-160, -60),
            x: () => azar(-120, 120),
            z: () => azar(80, 260),
            rotationX: () => azar(-80, 80),
            opacity: 0,
            filter: "blur(10px)",
            duration: 0.5,
            ease: "power2.in",
            stagger: { each: 0.018, from: "random" },
            overwrite: "auto",
          },
          0,
        )
        .to(
          texto.children,
          {
            opacity: 0,
            y: -8,
            filter: "blur(6px)",
            duration: 0.35,
            stagger: 0.01,
            overwrite: "auto",
          },
          0,
        )
        .call(() => entrar(i, ritmo(prisa)), undefined, 0.42)
        // Siempre lo último: en un timeline vacío, timeScale() lo da por
        // terminado y lo que se añade después puede no llegar a ejecutarse
        .timeScale(prisa);
    }

    function entrar(i: number, prisa: number) {
      const { titulo: nombre, texto: descripcion } = PASOS[i];
      const letras = trocear(titulo, [...nombre], styles.letra);
      const palabras = trocear(texto, descripcion.split(/(\s+)/), styles.pal);
      const esta = serie;
      const llegada = gsap.timeline({
        onComplete: () => {
          if (esta === serie) formadoEn = performance.now();
        },
      });
      linea = llegada;

      if (quieto) {
        llegada
          .fromTo([titulo, texto], { opacity: 0 }, { opacity: 1, duration: 0.4 })
          .call(avanzar);
      } else {
        llegada
          .fromTo(
            letras,
            {
              x: () => azar(-280, 280),
              y: () => azar(-200, 140),
              z: () => azar(-600, 260),
              rotationX: () => azar(-110, 110),
              rotationY: () => azar(-90, 90),
              opacity: 0,
              filter: "blur(12px)",
            },
            {
              x: 0,
              y: 0,
              z: 0,
              rotationX: 0,
              rotationY: 0,
              opacity: 1,
              filter: "blur(0px)",
              duration: 1.25,
              ease: "expo.out",
              stagger: { each: 0.035, from: "random" },
            },
            0,
          )
          .fromTo(
            palabras,
            { opacity: 0, y: 10, filter: "blur(6px)" },
            {
              opacity: 1,
              y: 0,
              filter: "blur(0px)",
              duration: 0.7,
              ease: "power3.out",
              stagger: 0.025,
            },
            0.45,
          )
          // Cuando las letras ya han llegado, se mira si hay otro paso esperando
          .call(avanzar, undefined, 1.2);
      }
      llegada.timeScale(prisa);
    }

    // «Hablemos» aparece con el último paso ya formado, en el descanso final
    function revisarCta() {
      verCta(paso === ULTIMO && !enCurso && tramo === 1);
    }

    // Crece desde un punto y se alarga
    function verCta(ver: boolean) {
      if (ver === ctaVisible) return;
      ctaVisible = ver;
      cta.tabIndex = ver ? 0 : -1;
      gsap.killTweensOf([cta, etiquetaCta]);
      const linea = gsap.timeline();
      if (ver) {
        linea
          .to(cta, {
            opacity: 1,
            scale: 1,
            duration: quieto ? 0.01 : 0.5,
            ease: "back.out(2)",
          })
          .to(cta, { width: 168, duration: quieto ? 0.01 : 0.7, ease: "expo.out" }, "+=0.15")
          .to(etiquetaCta, { opacity: 1, duration: 0.4 }, "-=0.35");
      } else {
        linea
          .to(etiquetaCta, { opacity: 0, duration: 0.2 })
          .to(cta, { width: 46, duration: 0.35, ease: "power2.in" })
          .to(cta, { opacity: 0, scale: 0, duration: 0.3 });
      }
    }

    // El alto de la escena fija lo reserva el CSS (.pasos): sin relleno de
    // GSAP, la página no cambia de tamaño al cargar esto
    const pin = ScrollTrigger.create({
      trigger: pasos,
      start: "top top",
      end: () => `+=${pasos.offsetHeight - escena.offsetHeight}`,
      pin: escena,
      pinSpacing: false,
      anticipatePin: 1,
      onUpdate: seguro((yo: ScrollTrigger) => {
        tramo = gsap.utils.clamp(0, 1, (yo.progress * RECORRIDO - DESCANSO) / TRAMO);
        pedir(Math.min(ULTIMO, Math.floor(tramo * PASOS.length * 0.999)));
        revisarCta();
      }),
    });

    const pararFreno = quieto
      ? undefined
      : iniciarFreno({
          medidas: () => ({
            inicio: pin.start,
            fin: pin.end,
            descanso: ((pin.end - pin.start) * DESCANSO) / RECORRIDO,
          }),
          pendiente,
          alCambiar: (reteniendo) => {
            retenido = reteniendo;
            if (reteniendo) linea?.timeScale(PRISA_FRENO);
          },
        });

    // El primer paso se forma al llegar a la escena
    ScrollTrigger.create({
      trigger: pasos,
      start: "top 82%",
      once: true,
      onEnter: seguro(() => {
        if (objetivo < 0) pedir(0);
      }),
    });

    // Empuje: mientras la escena sube, el primer paso viene desde abajo y va
    // empujando el titular hacia arriba
    if (!quieto) {
      gsap
        .timeline({
          scrollTrigger: {
            trigger: pasos,
            start: "top 95%",
            end: "top top",
            scrub: 0.7,
            invalidateOnRefresh: true,
          },
        })
        .to(
          intro.children,
          {
            y: () => -window.innerHeight * 0.22,
            scale: 0.94,
            opacity: 0,
            filter: "blur(6px)",
            ease: "power1.in",
            stagger: 0.04,
          },
          0,
        )
        .fromTo(
          contenido,
          { y: () => window.innerHeight * 0.22 },
          { y: 0, ease: "power2.out" },
          0,
        );
    }

    // La luz se enciende poco a poco mientras la sección sube
    gsap.fromTo(
      luz,
      { opacity: 0 },
      {
        opacity: 1,
        ease: "none",
        scrollTrigger: {
          trigger: pasos,
          start: "top 90%",
          end: "top top",
          scrub: true,
        },
      },
    );

    // Las fuentes cambian las medidas del titular: refresh() mide de nuevo el
    // tambor (refreshInit) antes de recalcular las posiciones. Con `true`
    // espera a que acabe el scroll en curso, si lo hay: refresh() lleva la
    // página a 0 y la devuelve, y eso lo cortaría.
    ScrollTrigger.addEventListener("refreshInit", tambor.medir);
    let montado = true;
    void document.fonts.ready.then(() => {
      if (montado) ScrollTrigger.refresh(true);
    });

    return () => {
      montado = false;
      ScrollTrigger.removeEventListener("refreshInit", tambor.medir);
      tambor.parar();
      pararPolvo();
      pararFreno?.();
    };
  });

  return () => contexto.revert();
}
