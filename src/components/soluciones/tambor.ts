import gsap from "gsap";
import { PALABRAS } from "./datos";
import styles from "./QueHacemos.module.css";

const CARAS = PALABRAS.length;
const PASO = 360 / CARAS;
const ULTIMA = CARAS - 1;

// Cada cambio dura 2 s, como en la referencia (el giro son 1,1 s y la línea
// termina de abrirse después). Tras él, la palabra sigue 1,9 s más; «ti», 3,4.
const CAMBIO = 2;
const PAUSA = 1.9;
const PAUSA_TI = 3.4;
const ESPERA_AL_LLEGAR = 2.2;

// La palabra que gira en el titular: un prisma CSS de cuatro caras. El ancho
// se anima para ajustarse a cada palabra y la línea de luz se recoge mientras
// gira. Solo cambia con el titular en pantalla: se llega siempre a «ti», y la
// animación del ancho no recalcula la página mientras se usa otra sección.
export function iniciarTambor(seccion: HTMLElement, quieto: boolean) {
  const tambor = seccion.querySelector<HTMLElement>(`.${styles.tambor}`)!;
  const prisma = tambor.querySelector<HTMLElement>(`.${styles.prisma}`)!;
  const rayo = tambor.querySelector<HTMLElement>(`.${styles.rayo}`)!;
  const medidor = tambor.querySelector<HTMLElement>(`.${styles.mide}`)!;
  const lector = seccion.querySelector<HTMLElement>(`.${styles.lector}`)!;
  const caras = [...tambor.querySelectorAll<HTMLElement>(`.${styles.cara}`)];

  let actual = ULTIMA;
  let giro = -actual * PASO;
  let alto = 0;
  let anchos: number[] = [];
  let visible = false;
  // Fuera del contexto de GSAP (ver `observador`): un bucle sin fin lo haría
  // crecer para siempre. Por eso se guardan aquí, para pararlos al desmontar.
  let espera: gsap.core.Tween | undefined;
  let cambio: gsap.core.Timeline | undefined;

  function pintar() {
    prisma.style.transform = `translateZ(${-alto / 2}px) rotateX(${giro}deg)`;
    caras.forEach((cara, i) => {
      const angulo = ((((i * PASO + giro) % 360) + 540) % 360) - 180;
      const k = Math.max(0, Math.cos((angulo * Math.PI) / 180));
      cara.style.filter = `brightness(${0.3 + 0.7 * k})`;
      // Sin caja: las caras de canto desaparecen para que no queden restos de
      // otras palabras
      cara.style.opacity = String(Math.pow(k, 2.5));
    });
  }

  // offset* y no getBoundingClientRect: la cabecera se encoge con un scale y
  // las medidas no deben depender de ello
  function medir() {
    alto = tambor.offsetHeight;
    const em = parseFloat(getComputedStyle(tambor).fontSize);
    anchos = PALABRAS.map((palabra) => {
      medidor.textContent = palabra;
      return medidor.offsetWidth + em * 0.62;
    });
    caras.forEach((cara, i) => {
      cara.style.transform = `rotateX(${i * PASO}deg) translateZ(${alto / 2}px)`;
    });
    gsap.set(tambor, { width: anchos[actual] });
    pintar();
  }

  function programar(segundos: number) {
    espera = gsap.delayedCall(segundos, siguiente);
  }

  function siguiente() {
    espera = undefined;
    if (!visible) return;
    actual = (actual + 1) % CARAS;
    const destino = giro - PASO;
    lector.textContent = `${PALABRAS[actual]}.`;

    if (quieto) {
      cambio = gsap
        .timeline()
        .to(prisma, { opacity: 0, duration: 0.2 })
        .call(() => {
          giro = destino;
          gsap.set(tambor, { width: anchos[actual] });
          pintar();
        })
        .to(prisma, { opacity: 1, duration: 0.2 });
    } else {
      const estado = { g: giro };
      cambio = gsap
        .timeline()
        .to(rayo, { scaleX: 0.2, duration: 0.45, ease: "power2.in" }, 0)
        .to(rayo, { scaleX: 1, duration: 0.8, ease: "expo.out" }, 0.6)
        .to(
          estado,
          {
            g: destino,
            duration: 1.1,
            ease: "expo.inOut",
            onUpdate: () => {
              giro = estado.g;
              pintar();
            },
          },
          0,
        )
        .to(
          tambor,
          { width: anchos[actual], duration: 1.1, ease: "expo.inOut" },
          0,
        );
    }

    programar(CAMBIO + (actual === ULTIMA ? PAUSA_TI : PAUSA));
  }

  // Lo que se crea desde aquí queda fuera del contexto: este aviso llega
  // cuando el contexto ya ha terminado de ejecutarse
  const observador = new IntersectionObserver(([entrada]) => {
    visible = entrada.isIntersecting;
    if (visible && !espera) programar(ESPERA_AL_LLEGAR);
  });
  observador.observe(tambor);

  medir();

  return {
    medir,
    parar() {
      observador.disconnect();
      espera?.kill();
      cambio?.kill();
    },
  };
}
