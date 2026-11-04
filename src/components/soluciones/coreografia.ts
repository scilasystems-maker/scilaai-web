import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CORTES, ENCOGIDO, PASOS, TAREAS_HOY } from "./datos";
import type { Luz } from "./luz";
import { iniciarTambor } from "./tambor";
import pantallas from "./Pantallas.module.css";
import styles from "./QueHacemos.module.css";

gsap.registerPlugin(ScrollTrigger);

const ULTIMO = PASOS.length - 1;
// Antes del primer corte no hay tarjeta: la cabecera, grande o encogiéndose
const SIN_TARJETA = -1;
// Con pasos pendientes en la cola, y en el salto al soltarse la escena, las
// transiciones van más rápidas
const PRISA = 1.6;
// El salto: la tarjeta vieja tarda SALIDA en irse y la nueva sale RELEVO
// después de que la vieja empiece a moverse. Llega desde ENTRADA px, del
// ESCALA_ENTRADA al 100 % y con GIRO grados, con un rebote (REBOTE).
const SALIDA = 0.45;
const RELEVO = 0.18;
const LLEGADA = 1;
const ENTRADA = 340;
const ESCALA_ENTRADA = 0.9;
const GIRO = 1.5;
const REBOTE = "back.out(1.8)";
const FUNDIDO = 0.4;
// La cabecera termina de apartarse cuando llega la primera tarjeta, y vuelve a
// crecer cuando esta se ha ido hacia abajo
const APARTAR = 0.4;
const VOLVER = 0.6;
// Suavizado del encogido con el scroll, en segundos (como en la referencia)
const SUAVIZADO = 0.6;
// La luz se descarga cuando el borde de arriba de la escena pasa del 75 % de
// la pantalla. Antes no: la escena empieza justo debajo de la portada, y al
// abrir la página Three.js entraría en la carga inicial.
const LUZ_CERCA = "0px 0px -25% 0px";
// La luz se apaga en esta fracción de pantalla después de soltarse la escena
const APAGADO = 0.65;

// Maqueta de la escena (ver maquetar()). Hasta MOVIL, el corte de las tarjetas
// en el CSS, valen los segundos valores.
const MOVIL = 860;
// Entre la barra de navegación y la cabecera encogida
const BAJO_BARRA = [20, 12];
// Entre la tarjeta y el borde de abajo, y entre la cabecera y la tarjeta
const ABAJO = [32, 16];
const HUECO = [24, 14];
// Escala de la cabecera encogida: entre estos valores, según lo que quepa
const ESCALA = [
  [0.4, 0.56],
  [0.56, 0.74],
];
// Móvil bajo (menos de BAJO px de alto): tarjetas compactas (data-compacta,
// ver los CSS) y una cabecera que puede encoger más
const BAJO = 760;
const ESCALA_COMPACTA = [0.42, 0.74];
// Lo que queda, como mínimo, entre la línea de luz del tambor y la tarjeta en
// lo más alto del rebote del salto
const MARGEN_REBOTE = 4;
// El párrafo solo se queda si encogido mide esto o más, en px
const LEGIBLE = 13;
// Lo que se encoge el antetítulo, como mucho
const ANTE = 0.9;
// Sin el párrafo, este tramo del encogido lo apaga
const APAGAR_PARRAFO = 0.55;
// Lo que se separa el titular de la tarjeta, como mínimo, mientras esté
const SEPARACION = 8;

const limitar = gsap.utils.clamp;
const mezcla = (a: number, b: number, k: number) => a + (b - a) * k;
const tramo = (v: number, a: number, b: number) => limitar(0, 1, (v - a) / (b - a));
// Entrada y salida suaves (la power2.inOut de la referencia)
const suave = (k: number) => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
// Paso que toca con este avance del recorrido
const pasoEn = (avance: number) =>
  CORTES.reduce((paso, corte, i) => (avance >= corte ? i : paso), SIN_TARJETA);

// Lo que sube por encima de su sitio una tarjeta de ancho × alto en lo más
// alto del rebote del salto, en px (sin la escala de .tarjetas): el
// desplazamiento, más lo que crece y lo que gira su caja
function subidaDelRebote(ancho: number, alto: number) {
  const curva = gsap.parseEase(REBOTE);
  let subida = 0;
  for (let t = 0; t <= 1; t += 0.01) {
    const e = curva(t);
    const escala = mezcla(ESCALA_ENTRADA, 1, e);
    const giro = (Math.abs(GIRO * (1 - e)) * Math.PI) / 180;
    const media = escala * ((alto / 2) * Math.cos(giro) + (ancho / 2) * Math.sin(giro));
    subida = Math.max(subida, -ENTRADA * (1 - e) + media - alto / 2);
  }
  return subida;
}

// Toda la animación de la sección, sobre el HTML que llega del servidor.
// Devuelve la función que la deshace: el contexto de GSAP recoge lo que se crea
// aquí, y contextSafe, lo que se crea después desde ScrollTrigger.
export function iniciarCoreografia(seccion: HTMLElement, desdeArriba: boolean) {
  const pieza = <T extends HTMLElement>(clase: string) =>
    seccion.querySelector<T>(`.${clase}`)!;
  const pasos = pieza(styles.pasos);
  const escena = pieza(styles.escena);
  const cabeza = pieza(styles.cabeza);
  const ante = pieza(styles.ante);
  const titular = pieza(styles.titular);
  const caja = pieza(styles.tambor);
  const rayo = pieza(styles.rayo);
  const bajada = pieza(styles.bajada);
  const luzBorde = pieza(styles.luzBorde);
  const luzCaja = pieza(styles.luz);
  const tarjetas = pieza(styles.tarjetas);
  const cartas = [...tarjetas.querySelectorAll<HTMLElement>(`.${styles.vidrio}`)];
  const apps = cartas.map((carta) => carta.querySelector(`.${pantallas.app}`)!);
  const cuenta = pieza(pantallas.contadores).querySelector("b")!;
  const cta = pieza<HTMLAnchorElement>(styles.cta);

  const contexto = gsap.context((_, contextSafe) => {
    const seguro = contextSafe as <F extends (...args: never[]) => void>(
      funcion: F,
    ) => F;
    const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // La barra de navegación (Navegacion.tsx): la cabecera encogida va debajo
    const barra = document.querySelector<HTMLElement>("body > header");

    const tambor = iniciarTambor(seccion, quieto);

    // ---------- Maqueta ----------
    // Cuánto se encoge la cabecera, dónde se queda y cuánto sitio deja a las
    // tarjetas. Se rehace en cada refresh de ScrollTrigger (al cambiar el
    // tamaño, al llegar las fuentes). Todo con offset* y client*, que no
    // dependen de los transform de la cabecera ni de las tarjetas.
    const maqueta = {
      // y de la cabecera grande y centrada, y de la encogida
      yLleno: 0,
      arriba: 0,
      // Escala de la cabecera encogida y si conserva el párrafo
      s: 1,
      conPara: true,
      // El menor encogido con el que el titular no llega a la tarjeta
      kLibre: 1,
    };

    function maquetar() {
      const alto = escena.clientHeight;
      const m = escena.clientWidth <= MOVIL ? 1 : 0;
      // En un móvil bajo, tarjetas compactas: antes de medirlas
      const compacta = m === 1 && alto < BAJO;
      seccion.toggleAttribute("data-compacta", compacta);
      const arriba = (barra?.offsetHeight ?? 72) + BAJO_BARRA[m];
      const abajo = ABAJO[m];
      const [sMin, sMax] = compacta ? ESCALA_COMPACTA : ESCALA[m];
      const H = cabeza.offsetHeight;
      const Hsin = H - bajada.offsetHeight - parseFloat(getComputedStyle(cabeza).rowGap);
      const cartaH = Math.max(...cartas.map((carta) => carta.offsetHeight));
      const libre = alto - arriba - abajo - HUECO[m];

      // Con el párrafo, si encogido se sigue leyendo bien; si no, se apaga
      // mientras la cabecera se encoge
      let conPara = true;
      let visto = H;
      let s = Math.min(sMax, (libre - cartaH) / H);
      const letra = parseFloat(getComputedStyle(bajada).fontSize);
      if (s < sMin || s * letra < LEGIBLE) {
        conPara = false;
        visto = Hsin;
        s = limitar(sMin, sMax, (libre - cartaH) / Hsin);
      }

      // Las tarjetas ocupan el hueco que queda y se reducen si no caben
      let hueco = HUECO[m];
      const zona = () => {
        const arribaZona = arriba + s * visto + hueco;
        const altoZona = alto - arribaZona - abajo;
        const escala = Math.min(1, altoZona / cartaH);
        return { arribaZona, altoZona, escala, cartaArriba: arribaZona + (altoZona - escala * cartaH) / 2 };
      };
      // Más hueco si hace falta para que, con la cabecera encogida, la
      // tarjeta no pase por detrás de la línea de luz del tambor en el rebote
      // del salto. Al reducirse la tarjeta, el rebote también es menor: tres
      // vueltas bastan.
      const rayoLocal = titular.offsetTop + caja.offsetTop + rayo.offsetTop + rayo.offsetHeight;
      const subida = subidaDelRebote(cartas[0].offsetWidth, cartaH);
      for (let vuelta = 0; vuelta < 3; vuelta++) {
        const { escala, cartaArriba } = zona();
        const falta = arriba + s * rayoLocal + escala * subida + MARGEN_REBOTE - cartaArriba;
        if (falta <= 0) break;
        hueco += falta;
      }
      const { arribaZona, altoZona, escala, cartaArriba } = zona();
      gsap.set(tarjetas, { top: arribaZona, height: altoZona, scale: escala });

      // Grande, centrada en la pantalla. Si así quedaría bajo la barra, justo
      // debajo de ella mientras quepa entera; si no cabe de ninguna manera,
      // como en la referencia: se corta por abajo, nunca el antetítulo.
      const yLleno = Math.max(
        (alto - H) / 2,
        Math.max(arriba * 0.5, Math.min(arriba, alto - H)),
      );
      // El menor encogido con el que, con cada encogido, el titular (y el
      // párrafo mientras se ve) queda por encima de la tarjeta en su sitio, y
      // la línea de luz por encima de lo más alto del rebote: la primera
      // tarjeta llega mientras la cabecera aún se encoge
      const bajo = (k: number, medida: number) => {
        const e = suave(k);
        return mezcla(yLleno, arriba, e) + mezcla(1, s, e) * medida;
      };
      let kLibre = 1;
      for (let k = 0; k <= 1; k += 0.01) {
        const texto = bajo(k, conPara || k < APAGAR_PARRAFO ? H : Hsin);
        const luzTambor = bajo(k, rayoLocal);
        if (
          texto <= cartaArriba - SEPARACION &&
          luzTambor <= cartaArriba - escala * subida - MARGEN_REBOTE
        ) {
          kLibre = k;
          break;
        }
      }

      Object.assign(maqueta, { yLleno, arriba, s, conPara, kLibre });
    }

    // ---------- Cabecera ----------
    // k = 0: grande y centrada; k = 1: encogida y arriba. Con el scroll va
    // de 0 a 1 entre 0 y ENCOGIDO. Mientras hay una tarjeta, `tope` no la deja
    // crecer encima de ella: al subir, la tarjeta se va hacia abajo y solo
    // entonces la cabecera vuelve a crecer. Con movimiento reducido no se
    // encoge con el scroll: cambia de sitio con un fundido (kQuieto).
    let kScroll = 0;
    let kQuieto = 0;
    const tope = { f: 0 };

    // La coreografía la coloca desde arriba: fuera el centrado del CSS. El
    // transform se escribe directamente en cada cuadro (quickSetter no sirve:
    // convierte `scale` en "scaleX,scaleY" y no lo aplica).
    cabeza.style.top = "0px";

    function pintarCabeza() {
      const k = quieto ? kQuieto : Math.max(kScroll, tope.f * maqueta.kLibre);
      const e = suave(k);
      const y = mezcla(maqueta.yLleno, maqueta.arriba, e);
      const escala = mezcla(1, maqueta.s, e);
      cabeza.style.transform = `translate(0px, ${y}px) scale(${escala})`;
      // El «01 — Nuestra forma de trabajar» no se encoge tanto: siempre se
      // lee. Al final, el mayor de 1 y 0,9/s, como en la referencia; por el
      // camino, su tamaño aparente baja sin crecer antes (con la cabecera muy
      // encogida, a medio encoger llegaba a los bordes de la pantalla)
      const aparente = mezcla(1, Math.max(maqueta.s, ANTE), e);
      ante.style.transform = `scale(${aparente / escala})`;
      bajada.style.opacity = maqueta.conPara
        ? ""
        : String(1 - tramo(k, 0, APAGAR_PARRAFO));
    }

    maquetar();
    pintarCabeza();

    // ---------- Cola de pasos ----------
    // El scroll solo marca el paso objetivo; las transiciones se reproducen
    // una a una y enteras. Si la escena se suelta con pasos pendientes, un
    // solo salto lleva al estado de ese extremo (soltar()).
    let paso = SIN_TARJETA;
    let objetivo = SIN_TARJETA;
    let enCurso = false;
    // Si la página se abre ya dentro de la escena con una tarjeta, o por
    // debajo, se forma directamente la que toca. Llegando desde arriba se
    // empieza siempre por la primera, aunque se baje de golpe. Solo vale para
    // la primera petición (ver el final).
    let directo = !desdeArriba;
    let linea: gsap.core.Timeline | undefined;
    let contador: gsap.core.Tween | undefined;
    let luz: Luz | null = null;
    let montado = true;

    function pedir(i: number) {
      objetivo = i;
      if (!enCurso) avanzar();
    }

    function avanzar() {
      if (objetivo === paso) {
        enCurso = false;
        return;
      }
      enCurso = true;
      // Se pasa por todos los pasos, también por «sin tarjeta» al subir
      const siguiente = directo ? objetivo : paso + Math.sign(objetivo - paso);
      directo = false;
      transicion(siguiente, objetivo !== siguiente ? PRISA : 1);
    }

    // La escena se suelta por abajo («Automatizamos») o por arriba («sin
    // tarjeta», con la cabecera grande). Si la cola no ha llegado a ese
    // extremo, un solo salto desde lo que se ve, sin pasar por los
    // intermedios. La página nunca se detiene.
    function soltar(extremo: number) {
      objetivo = extremo;
      if (paso === extremo) return;
      linea?.kill();
      enCurso = true;
      directo = false;
      transicion(extremo, PRISA);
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
      const nueva = i === SIN_TARJETA ? null : cartas[i];
      // Las que se ven y se van. Normalmente, la del paso anterior; en el
      // salto al soltarse la escena puede haber dos a medias.
      const viejas = cartas.filter(
        (carta) => carta !== nueva && Number(gsap.getProperty(carta, "opacity")) > 0,
      );
      // d = 1 bajando y -1 subiendo: subiendo, el salto va al revés, y al
      // volver a «sin tarjeta» la tarjeta se va hacia abajo
      const d = i < paso ? -1 : 1;
      paso = i;
      // «Hablemos» solo recibe el foco con su tarjeta activa. Sin ella tampoco
      // se ve: la tarjeta que sale termina en visibility: hidden (autoAlpha)
      cta.tabIndex = i === ULTIMO ? 0 : -1;

      cartas.forEach((carta, k) => {
        carta.style.zIndex = k === i ? "1" : "0";
        // Las pantallas que ya no se ven dejan de animarse
        if (carta !== nueva && !viejas.includes(carta)) {
          apps[k].classList.remove(pantallas.activa);
        }
      });
      if (nueva) {
        // Al ponerle la clase, las animaciones de la pantalla empiezan de nuevo
        if (!quieto) apps[i].classList.add(pantallas.activa);
        if (!quieto && i === ULTIMO) contar();
        luz?.cambiar(i);
      }

      // Una sola línea por transición: al terminarla, la tarjeta ha terminado
      // su salto (o se ha ido y la cabecera ha vuelto a crecer) y se mira si
      // hay otro paso esperando
      linea = gsap.timeline({ onComplete: avanzar });

      if (quieto) {
        const mitad = FUNDIDO / 2;
        viejas.forEach((vieja) => {
          linea!.to(vieja, { autoAlpha: 0, duration: FUNDIDO }, 0);
        });
        // La cabecera cambia de sitio con un fundido, y nunca está grande con
        // una tarjeta en pantalla
        const kDestino = nueva ? 1 : 0;
        const cambia = kDestino !== kQuieto;
        if (cambia) {
          const apagar = nueva ? 0 : mitad;
          linea
            .to(cabeza, { opacity: 0, duration: mitad }, apagar)
            .call(
              () => {
                kQuieto = kDestino;
                pintarCabeza();
              },
              undefined,
              apagar + mitad,
            )
            .to(cabeza, { opacity: 1, duration: mitad }, apagar + mitad);
        } else if (Number(gsap.getProperty(cabeza, "opacity")) < 1) {
          // Un salto ha cortado un fundido a medias
          linea.to(cabeza, { opacity: 1, duration: mitad }, 0);
        }
        if (nueva) {
          linea.to(nueva, { autoAlpha: 1, duration: FUNDIDO }, cambia ? mitad : 0);
        }
      } else {
        viejas.forEach((vieja) => {
          const k = cartas.indexOf(vieja);
          linea!.to(
            vieja,
            {
              y: -d * 150,
              scale: 0.94,
              autoAlpha: 0,
              duration: SALIDA,
              ease: "power3.in",
              // Hasta aquí y no antes: la tarjeta sale con su pantalla entera
              onComplete: () => apps[k].classList.remove(pantallas.activa),
            },
            0,
          );
        });
        if (nueva) {
          linea.fromTo(
            nueva,
            { y: d * ENTRADA, scale: ESCALA_ENTRADA, rotation: d * GIRO, autoAlpha: 0 },
            {
              y: 0,
              scale: 1,
              rotation: 0,
              autoAlpha: 1,
              duration: LLEGADA,
              ease: REBOTE,
            },
            viejas.length ? RELEVO : 0,
          );
          // Con una tarjeta en pantalla, la cabecera se aparta de su camino
          if (tope.f < 1) {
            linea.to(
              tope,
              { f: 1, duration: APARTAR, ease: "power2.out", onUpdate: pintarCabeza },
              0,
            );
          }
        } else {
          linea.to(
            tope,
            { f: 0, duration: VOLVER, ease: "power2.inOut", onUpdate: pintarCabeza },
            viejas.length ? SALIDA : 0,
          );
        }
      }
      // Siempre lo último: en un timeline vacío, timeScale() lo da por
      // terminado y lo que se añade después puede no llegar a ejecutarse
      linea.timeScale(prisa);
    }

    // ---------- Recorrido fijado ----------
    // El alto lo reserva el CSS (.pasos): sin relleno de GSAP, la página no
    // cambia de tamaño al cargar esto
    const recorrido = () => pasos.offsetHeight - escena.offsetHeight;
    const pin = ScrollTrigger.create({
      trigger: pasos,
      start: "top top",
      end: () => `+=${recorrido()}`,
      pin: escena,
      pinSpacing: false,
      anticipatePin: 1,
      onUpdate: seguro((yo: ScrollTrigger) => pedir(pasoEn(yo.progress))),
      onLeave: seguro(() => soltar(ULTIMO)),
      onLeaveBack: seguro(() => soltar(SIN_TARJETA)),
    });

    // El encogido de la cabecera y el encendido de la luz siguen al scroll,
    // suavizados
    const avance = { p: 0 };
    gsap.to(avance, {
      p: 1,
      ease: "none",
      onUpdate: () => {
        // Pasado el encogido no cambia nada: no se reescribe en cada cuadro
        const k = tramo(avance.p, 0, ENCOGIDO);
        if (k === kScroll) return;
        kScroll = k;
        luzCaja.style.opacity = String(k);
        if (!quieto) pintarCabeza();
      },
      scrollTrigger: {
        trigger: pasos,
        start: "top top",
        end: () => `+=${recorrido()}`,
        scrub: SUAVIZADO,
      },
    });

    // Al soltarse la escena, la luz se apaga mientras sube: sin bordes duros
    gsap.fromTo(
      luzBorde,
      { opacity: 1 },
      {
        opacity: 0,
        ease: "none",
        scrollTrigger: {
          start: () => pin.end,
          end: () => pin.end + window.innerHeight * APAGADO,
          scrub: true,
        },
      },
    );

    // Three.js va en otro archivo y solo se descarga con la escena cerca. Sin
    // él (o sin WebGL) la escena se queda en negro y se lee igual. La capa de
    // la luz tampoco se pinta hasta entonces (ver .luzBorde)
    const cerca = new IntersectionObserver(
      ([entrada]) => {
        if (!entrada.isIntersecting) return;
        cerca.disconnect();
        luzBorde.dataset.cerca = "";
        import("./luz")
          .then(({ iniciarLuz }) => iniciarLuz(luzCaja, quieto))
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
    // tambor y la maqueta (refreshInit) antes de recalcular las posiciones, y
    // después vuelve a colocar la cabecera. Con `true` espera a que acabe el
    // scroll en curso, si lo hay: refresh() lleva la página a 0 y la devuelve,
    // y eso lo cortaría.
    ScrollTrigger.addEventListener("refreshInit", tambor.medir);
    ScrollTrigger.addEventListener("refreshInit", maquetar);
    ScrollTrigger.addEventListener("refresh", pintarCabeza);
    void document.fonts.ready.then(() => {
      if (montado) ScrollTrigger.refresh(true);
    });

    // El estado que toca al empezar. Después, siempre paso a paso.
    pedir(pasoEn(pin.progress));
    directo = false;

    return () => {
      montado = false;
      ScrollTrigger.removeEventListener("refreshInit", tambor.medir);
      ScrollTrigger.removeEventListener("refreshInit", maquetar);
      ScrollTrigger.removeEventListener("refresh", pintarCabeza);
      tambor.parar();
      cerca.disconnect();
      vista.disconnect();
      // Lo creado desde la cola queda fuera del contexto
      linea?.kill();
      contador?.kill();
      luz?.destruir();
      delete luzBorde.dataset.cerca;
      seccion.removeAttribute("data-compacta");
      cta.tabIndex = -1;
    };
  });

  return () => {
    contexto.revert();
    // Lo que no deshace el contexto: la cabecera, la maqueta y las
    // transiciones de la cola
    gsap.set([cabeza, ante, bajada, luzCaja, tarjetas, ...cartas], {
      clearProps: "all",
    });
  };
}
