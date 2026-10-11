"use client";

import {
  LazyMotion,
  domMin,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionStyle,
  type MotionValue,
} from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useRef } from "react";
import { FlujoVisual } from "./FlujoVisual";
import { INICIO_DE_CADA_PASO } from "./geometria";
import styles from "./QueHacemos.module.css";

export type Paso = {
  titulo: string;
  texto: string;
};

// Une el scroll con el visual y con los pasos: el progreso va de 0 a 1
// mientras la lista de pasos cruza la pantalla, y cada paso se enciende al
// empezar su fase del visual.
export function Recorrido({ pasos }: { pasos: Paso[] }) {
  const lista = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({
    target: lista,
    offset: ["start 0.6", "end 0.6"],
  });
  const sinMovimiento = useReducedMotion();

  // Se pinta en el servidor con el estado final (el flujo ordenado): es lo
  // que ve quien prefiere movimiento reducido y lo que queda sin JavaScript
  const progreso = useMotionValue(1);

  useEffect(() => {
    if (sinMovimiento !== false) return;
    const seguirScroll = () => progreso.set(scrollYProgress.get());
    // La primera sincronización espera un fotograma, cuando el visual ya está
    // montado: si React lo vuelve a montar, no se pierde ese primer dibujado
    const fotograma = requestAnimationFrame(seguirScroll);
    const dejarDeSeguir = scrollYProgress.on("change", seguirScroll);
    return () => {
      cancelAnimationFrame(fotograma);
      dejarDeSeguir();
    };
  }, [sinMovimiento, scrollYProgress, progreso]);

  return (
    // Elementos `m` con lo mínimo de Motion (`domMin`): enlazan valores con
    // atributos y estilos sin cargar la librería entera. Se carga a la vez que
    // el componente: si llegara después, los elementos se quedarían con los
    // valores con que se pintaron en el servidor. `strict` impide usar por
    // error los elementos `motion`.
    <LazyMotion features={domMin} strict>
      <div className={styles.recorrido}>
        <div className={styles.lienzo}>
          <FlujoVisual progreso={progreso} />
        </div>

        <ol ref={lista} className={styles.pasos}>
          {pasos.map((paso, i) => (
            <PasoDelRecorrido
              key={paso.titulo}
              paso={paso}
              numero={i + 1}
              inicio={INICIO_DE_CADA_PASO[i]}
              progreso={progreso}
            />
          ))}
        </ol>
      </div>
    </LazyMotion>
  );
}

function PasoDelRecorrido({
  paso,
  numero,
  inicio,
  progreso,
}: {
  paso: Paso;
  numero: number;
  inicio: number;
  progreso: MotionValue<number>;
}) {
  const encendido = useTransform(progreso, [inicio, inicio + 0.05], [0, 1]);
  // Motion anima variables CSS, pero sus tipos no las contemplan
  const estilo = { "--encendido": encendido } as MotionStyle;

  return (
    <m.li className={styles.paso} style={estilo}>
      <span className={`${styles.numero} font-display`}>
        {String(numero).padStart(2, "0")}
      </span>
      <h3 className={`${styles.tituloPaso} font-display`}>{paso.titulo}</h3>
      <p className={styles.textoPaso}>{paso.texto}</p>
    </m.li>
  );
}
