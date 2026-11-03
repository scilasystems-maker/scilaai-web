import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { DESCANSO, PASOS, RECORRIDO, TAREAS_HOY, TRAMO } from "./datos";
import { iniciarFreno, type Sentido } from "./freno";
import type { Luz } from "./luz";
import { iniciarTambor } from "./tambor";
import pantallas from "./Pantallas.module.css";
import styles from "./QueHacemos.module.css";

gsap.registerPlugin(ScrollTrigger);

const ULTIMO = PASOS.length - 1;
// Con pasos pendientes en la cola, las transiciones van más rápidas
const PRISA = 1.6;
// Con el freno puesto, más aún: así los tres pasos caben en sus 2,5 s aunque se
// llegue al borde de golpe (1,3 s, más la pausa)
const PRISA_FRENO = 2.6;
// Lo que se ve el paso del extremo ya formado antes de soltar la escena, en ms
const PAUSA_FRENO = 400;
// El salto: la tarjeta vieja tarda SALIDA en irse y la nueva sale RELEVO
// después de que la vieja empiece a moverse
const SALIDA = 0.45;
const RELEVO = 0.18;
const LLEGADA = 1;
const FUNDIDO = 0.4;
// La luz se descarga con .pasos a media pantalla de verse. Más margen no: al
// abrir la página está a 1,66 pantallas del principio y Three.js entraría en la
// carga inicial.
const LUZ_CERCA = "50% 0px";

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
    const luzBorde = pieza(styles.luzBorde);
    const tarjetas = pieza(styles.tarjetas);
    const cartas = [...tarjetas.querySelectorAll<HTMLElement>(`.${styles.vidrio}`)];
    const apps = cartas.map((carta) => carta.querySelector(`.${pantallas.app}`)!);
    const cuenta = pieza(pantallas.contadores).querySelector("b")!;
    const cta = pieza<HTMLAnchorElement>(styles.cta);

    const tambor = iniciarTambor(seccion, quieto);

    // Cola: el scroll solo marca el paso objetivo; las transiciones se
    // reproducen una a una y enteras, aunque se baje muy rápido
    let paso = -1;
    let objetivo = -1;
    let enCurso = false;
    // La transición en marcha, cuándo terminó el salto del paso actual y si el
    // freno está reteniendo la página
    let linea: gsap.core.Timeline | undefined;
    let formadoEn: number | null = null;
    let retenido = false;
    let contador: gsap.core.Tween | undefined;
    let luz: Luz | null = null;
    let montado = true;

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

    function contar() {
      const estado = { n: 0 };
      contador?.kill();
      cuenta.textContent = "0";
      contador = gsap.to(estado, {
        n: TAREAS_HOY,
        duration: 2,
        delay: 0.3,
        ease: "power2.out",
        onUpdate: () => {
          cuenta.textContent = String(Math.round(estado.n));
        },
      });
    }

    function transicion(i: number, prisa: number) {
      const vieja = paso < 0 ? null : paso;
      // d = 1 bajando y -1 subiendo: subiendo, el salto va al revés
      const d = vieja !== null && i < vieja ? -1 : 1;
      const nueva = cartas[i];
      paso = i;
      formadoEn = null;
      // «Hablemos» solo recibe el foco con su tarjeta activa. Sin ella tampoco
      // se ve: la tarjeta que sale termina en visibility: hidden (autoAlpha)
      cta.tabIndex = i === ULTIMO ? 0 : -1;

      // Al ponerle la clase, las animaciones de la pantalla empiezan de nuevo
      if (!quieto) apps[i].classList.add(pantallas.activa);
      if (!quieto && i === ULTIMO) contar();
      luz?.cambiar(i);
      cartas.forEach((carta, k) => {
        carta.style.zIndex = k === i ? "1" : "0";
      });

      // Una sola línea por transición: al terminarla, la tarjeta ha terminado
      // su salto, el paso está formado y se mira si hay otro esperando
      linea = gsap.timeline({
        onComplete: () => {
          formadoEn = performance.now();
          avanzar();
        },
      });

      if (quieto) {
        if (vieja !== null) {
          linea.to(cartas[vieja], { autoAlpha: 0, duration: FUNDIDO }, 0);
        }
        linea.to(nueva, { autoAlpha: 1, duration: FUNDIDO }, 0);
      } else {
        if (vieja !== null) {
          linea.to(
            cartas[vieja],
            {
              y: -d * 150,
              scale: 0.94,
              autoAlpha: 0,
              duration: SALIDA,
              ease: "power3.in",
              // Hasta aquí y no antes: la tarjeta sale con su pantalla entera
              onComplete: () => apps[vieja].classList.remove(pantallas.activa),
            },
            0,
          );
        }
        linea.fromTo(
          nueva,
          { y: d * 340, scale: 0.9, rotation: d * 1.5, autoAlpha: 0 },
          {
            y: 0,
            scale: 1,
            rotation: 0,
            autoAlpha: 1,
            duration: LLEGADA,
            ease: "back.out(1.8)",
          },
          vieja === null ? 0 : RELEVO,
        );
      }
      // Siempre lo último: en un timeline vacío, timeScale() lo da por
      // terminado y lo que se añade después puede no llegar a ejecutarse
      linea.timeScale(prisa);
    }

    // Si la tarjeta no cabe entre la navegación y el borde de abajo (móvil
    // apaisado, ventanas muy bajas), se reduce. offset y client no dependen del
    // transform.
    function ajustarTarjetas() {
      gsap.set(tarjetas, {
        scale: Math.min(1, tarjetas.clientHeight / cartas[0].offsetHeight),
      });
    }

    ajustarTarjetas();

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
        // Avance por el tramo de los pasos: 0 en el descanso inicial y 1 en el
        // final
        const tramo = gsap.utils.clamp(0, 1, (yo.progress * RECORRIDO - DESCANSO) / TRAMO);
        pedir(Math.min(ULTIMO, Math.floor(tramo * PASOS.length * 0.999)));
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

    // El primer paso salta cuando ya se le puede ver: antes, su salto
    // terminaría por debajo de la pantalla y solo se vería subir con el empuje
    ScrollTrigger.create({
      trigger: pasos,
      start: "top 50%",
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
          tarjetas,
          { y: () => window.innerHeight * 0.22 },
          { y: 0, ease: "power2.out" },
          0,
        );
    }

    // La luz aparece y desaparece con la sección, nunca hay un borde duro: las
    // duraciones son pantallas de scroll. Se termina de encender cuando la
    // escena se fija y se empieza a apagar cuando se suelta.
    gsap
      .timeline({
        scrollTrigger: {
          trigger: pasos,
          start: "top 85%",
          end: "bottom 15%",
          scrub: true,
        },
      })
      .fromTo(luzBorde, { opacity: 0 }, { opacity: 1, duration: 0.85, ease: "none" })
      .to(luzBorde, { opacity: 1, duration: RECORRIDO })
      .to(luzBorde, { opacity: 0, duration: 0.85, ease: "none" });

    // Three.js va en otro archivo y solo se descarga con la escena cerca. Sin
    // él (o sin WebGL) la escena se queda en negro y se lee igual.
    const cerca = new IntersectionObserver(
      ([entrada]) => {
        if (!entrada.isIntersecting) return;
        cerca.disconnect();
        import("./luz")
          .then(({ iniciarLuz }) => iniciarLuz(pieza(styles.luz), quieto))
          .then((creada) => {
            if (!montado) creada?.destruir();
            else {
              luz = creada;
              if (paso > 0) luz?.cambiar(paso);
            }
          })
          .catch(() => undefined);
      },
      { rootMargin: LUZ_CERCA },
    );
    cerca.observe(pasos);

    const vista = new IntersectionObserver(([entrada]) => {
      escena.classList.toggle(styles.pausa, !entrada.isIntersecting);
    });
    vista.observe(escena);

    // Las fuentes cambian las medidas del titular: refresh() mide de nuevo el
    // tambor (refreshInit) antes de recalcular las posiciones. Con `true`
    // espera a que acabe el scroll en curso, si lo hay: refresh() lleva la
    // página a 0 y la devuelve, y eso lo cortaría.
    ScrollTrigger.addEventListener("refreshInit", tambor.medir);
    ScrollTrigger.addEventListener("refreshInit", ajustarTarjetas);
    void document.fonts.ready.then(() => {
      if (montado) ScrollTrigger.refresh(true);
    });

    return () => {
      montado = false;
      ScrollTrigger.removeEventListener("refreshInit", tambor.medir);
      ScrollTrigger.removeEventListener("refreshInit", ajustarTarjetas);
      tambor.parar();
      pararFreno?.();
      cerca.disconnect();
      vista.disconnect();
      // Lo creado desde la cola queda fuera del contexto
      linea?.kill();
      contador?.kill();
      luz?.destruir();
      cta.tabIndex = -1;
    };
  });

  return () => contexto.revert();
}
