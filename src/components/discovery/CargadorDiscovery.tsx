"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import styles from "./Discovery.module.css";

function Reserva() {
  return <div className={styles.reserva} aria-hidden="true" />;
}

// El núcleo y la lógica de Discovery van en un archivo aparte que solo se
// descarga cuando la sección está a una pantalla de distancia
const Experiencia = dynamic(() => import("./Experiencia"), {
  ssr: false,
  loading: Reserva,
});

export function CargadorDiscovery() {
  const marca = useRef<HTMLDivElement>(null);
  const [cargar, setCargar] = useState(false);

  useEffect(() => {
    const elemento = marca.current;
    if (!elemento) return;
    const activar = () => {
      setCargar(true);
      observador.disconnect();
      document.removeEventListener("focusin", activar);
    };
    const observador = new IntersectionObserver(
      ([entrada]) => {
        if (entrada.isIntersecting) activar();
      },
      { rootMargin: "100% 0px" },
    );
    observador.observe(elemento);
    // Con el teclado se avanza con Tab sin hacer scroll: en cuanto algo
    // recibe el foco se carga, para que los temas no se queden fuera del
    // recorrido
    document.addEventListener("focusin", activar);
    return () => {
      observador.disconnect();
      document.removeEventListener("focusin", activar);
    };
  }, []);

  return <div ref={marca}>{cargar ? <Experiencia /> : <Reserva />}</div>;
}
