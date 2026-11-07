"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import styles from "./Discovery.module.css";

// Ocupa lo mismo que la caja de la esfera y el menú: al cargar no se mueve
// nada
function Reserva() {
  return <div className={styles.reserva} aria-hidden="true" />;
}

// La experiencia (menú, mapa y escena) va en un archivo aparte que solo se
// descarga cuando la sección está a una pantalla de distancia; Three.js, en
// otro que pide la propia experiencia al montarse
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
    // recibe el foco se carga, para que la barra y los procesos no se queden
    // fuera del recorrido
    document.addEventListener("focusin", activar);
    return () => {
      observador.disconnect();
      document.removeEventListener("focusin", activar);
    };
  }, []);

  return <div ref={marca}>{cargar ? <Experiencia /> : <Reserva />}</div>;
}
