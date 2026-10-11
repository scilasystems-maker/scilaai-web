"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { Flecha } from "@/components/Flecha";
import { Logo } from "@/components/Logo";
import { Magnetico } from "@/components/Magnetico";

function suscribirScroll(avisar: () => void) {
  window.addEventListener("scroll", avisar, { passive: true });
  return () => window.removeEventListener("scroll", avisar);
}

// Transiciones solo de color/fondo/borde: `transition-colors` también anima el
// anillo de foco y lo haría aparecer blanco antes de volverse violeta
const enlace =
  "rounded-sm text-sm text-gris transition-[color] duration-300 hover:text-blanco";

// Transparente arriba del todo; al hacer scroll gana un fondo oscuro con
// desenfoque. En móvil solo quedan el logo y «Hablemos».
export function Navegacion() {
  const conFondo = useSyncExternalStore(
    suscribirScroll,
    () => window.scrollY > 16,
    () => false,
  );

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color,backdrop-filter] duration-500 ${
        conFondo
          ? "border-linea bg-negro/70 backdrop-blur-xl"
          : "border-transparent"
      }`}
    >
      <nav
        aria-label="Principal"
        className="contenedor flex h-16 items-center justify-between sm:h-[4.5rem]"
      >
        <Link href="/#inicio" className="rounded-sm">
          <Logo />
        </Link>

        <div className="flex items-center gap-8">
          <ul className="hidden items-center gap-8 md:flex">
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
              className="group inline-flex h-10 items-center gap-1.5 rounded-full border border-blanco/15 bg-blanco/5 pr-3.5 pl-4 text-sm font-medium text-blanco transition-[background-color,border-color] duration-300 hover:border-blanco/30 hover:bg-blanco/10"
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
