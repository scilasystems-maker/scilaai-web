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
    const observador = new IntersectionObserver(
      ([entrada]) => {
        if (!entrada.isIntersecting) return;
        setCargar(true);
        observador.disconnect();
      },
      { rootMargin: "100% 0px" },
    );
    observador.observe(elemento);
    return () => observador.disconnect();
  }, []);

  return <div ref={marca}>{cargar ? <Experiencia /> : <Reserva />}</div>;
}
