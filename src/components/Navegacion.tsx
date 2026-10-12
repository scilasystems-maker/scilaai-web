"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import cristal from "@/components/Cristal.module.css";
import { Flecha } from "@/components/Flecha";
import { Logo } from "@/components/Logo";
import { Magnetico } from "@/components/Magnetico";

function suscribirScroll(avisar: () => void) {
  window.addEventListener("scroll", avisar, { passive: true });
  return () => window.removeEventListener("scroll", avisar);
}

// Enlaces dentro de la cápsula de cristal. Transiciones solo de color y
// fondo: `transition-colors` también anima el anillo de foco y lo haría
// aparecer blanco antes de volverse violeta.
const enlace =
  "inline-flex h-8 items-center rounded-full px-3.5 text-sm text-blanco/80 transition-[color,background-color] duration-300 hover:bg-blanco/[0.06] hover:text-blanco";

// Transparente arriba del todo; al hacer scroll aparece detrás una franja
// oscura con desenfoque. La franja es un elemento aparte y no el fondo del
// header: un desenfoque en un contenedor impediría que los botones de cristal
// vieran lo que tienen detrás. En móvil solo quedan el logo y «Hablemos».
export function Navegacion() {
  const conFondo = useSyncExternalStore(
    suscribirScroll,
    () => window.scrollY > 16,
    () => false,
  );

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div
        aria-hidden="true"
        className={`absolute inset-0 -z-10 border-b border-linea bg-negro/70 backdrop-blur-xl transition-opacity duration-500 ${
          conFondo ? "opacity-100" : "opacity-0"
        }`}
      />
      <nav
        aria-label="Principal"
        className="contenedor flex h-16 items-center justify-between sm:h-[4.5rem]"
      >
        <Link href="/#inicio" className="rounded-sm">
          <Logo />
        </Link>

        <div className="flex items-center gap-3">
          <ul
            data-cristal="navegacion"
            className={`${cristal.cristal} ${cristal.capsula} hidden h-10 items-center p-1 md:flex`}
          >
            <li>
              <Link href="/#soluciones" className={enlace}>
                Soluciones
              </Link>
            </li>
            <li>
              <Link href="/#contacto" className={enlace}>
                Contacto
              </Link>
            </li>
          </ul>

          <Magnetico>
            <Link
              href="/#contacto"
              data-cristal="hablemos"
              className={`${cristal.cristal} ${cristal.marcado} group inline-flex h-10 items-center gap-1.5 pr-3.5 pl-4 text-sm font-medium text-blanco`}
            >
              Hablemos
              <Flecha className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </Magnetico>
        </div>
      </nav>
    </header>
  );
}
