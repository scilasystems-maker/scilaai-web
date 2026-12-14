"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { BotonTema } from "@/components/layout/BotonTema";
import { Icono } from "@/components/ui/Icono";
import { Logo } from "@/components/ui/Logo";
import { MENU, MENU_SIMPLE, type GrupoMenu } from "@/content/navegacion";
import { enlaceWhatsApp } from "@/lib/sitio";

// Cabecera fija con menús desplegables (ordenador) y panel a pantalla
// completa (móvil). Se cierra con Escape, al tocar fuera y al cambiar de página.
export function Cabecera() {
  const ruta = usePathname();
  const [abierto, setAbierto] = useState<number | null>(null);
  const [movil, setMovil] = useState(false);
  const [conSombra, setConSombra] = useState(false);
  const cabecera = useRef<HTMLElement>(null);
  const [rutaPrevia, setRutaPrevia] = useState(ruta);

  // Al cambiar de página, todo cerrado (ajuste durante el render, sin efecto)
  if (ruta !== rutaPrevia) {
    setRutaPrevia(ruta);
    setAbierto(null);
    setMovil(false);
  }

  useEffect(() => {
    const alDesplazar = () => setConSombra(window.scrollY > 8);
    alDesplazar();
    window.addEventListener("scroll", alDesplazar, { passive: true });
    return () => window.removeEventListener("scroll", alDesplazar);
  }, []);

  useEffect(() => {
    function alPulsar(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setAbierto(null);
        setMovil(false);
      }
    }
    function alTocar(e: PointerEvent) {
      if (cabecera.current && !cabecera.current.contains(e.target as Node)) setAbierto(null);
    }
    document.addEventListener("keydown", alPulsar);
    document.addEventListener("pointerdown", alTocar);
    return () => {
      document.removeEventListener("keydown", alPulsar);
      document.removeEventListener("pointerdown", alTocar);
    };
  }, []);

  // Con el panel del móvil abierto, la página de detrás no se mueve
  useEffect(() => {
    document.documentElement.style.overflow = movil ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [movil]);

  const activo = (href: string) => ruta === href || ruta.startsWith(`${href}/`);

  return (
    <header
      ref={cabecera}
      className={`cabecera sticky top-0 z-[45] border-b transition-[border-color] ${
        conSombra || abierto !== null || movil ? "border-line" : "border-transparent"
      }`}
    >
      {/* El fondo translúcido va en su propia capa: un backdrop-filter en la
          cabecera haría que el menú del móvil (fixed) se midiera desde ella */}
      <div aria-hidden="true" className="cabecera-fondo absolute inset-0 -z-10 bg-bg/90 backdrop-blur-xl supports-[backdrop-filter]:bg-bg/78" />
      <a href="#contenido" className="sr-only-focusable boton boton-principal absolute left-3 top-3 z-50">
        Saltar al contenido
      </a>
      <div className="contenedor flex h-[4.25rem] items-center gap-4">
        <Logo />

        <nav aria-label="Principal" className="ml-4 hidden items-center gap-1 lg:flex">
          {MENU.map((grupo, i) => (
            <MenuDesplegable
              key={grupo.titulo}
              grupo={grupo}
              abierto={abierto === i}
              activo={grupo.enlaces.some((e) => activo(e.href))}
              alAbrir={() => setAbierto(abierto === i ? null : i)}
              alCerrar={() => setAbierto(null)}
            />
          ))}
          {MENU_SIMPLE.map((e) => (
            <Link
              key={e.href}
              href={e.href}
              aria-current={activo(e.href) ? "page" : undefined}
              className="whitespace-nowrap rounded-lg px-2.5 py-2 text-[0.975rem] font-medium text-muted transition-colors hover:text-ink aria-[current=page]:text-ink"
            >
              {e.titulo}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1.5">
          <BotonTema />
          <a
            href={enlaceWhatsApp()}
            target="_blank"
            rel="noopener"
            className="boton boton-secundario hidden xl:inline-flex"
          >
            <Icono nombre="whatsapp" />
            Escribir a Hermes
          </a>
          <Link href="/contacto" className="boton boton-principal hidden sm:inline-flex">
            Hablemos
          </Link>
          <button
            type="button"
            className="grid h-11 w-11 place-items-center rounded-xl text-ink hover:bg-surface lg:hidden"
            aria-expanded={movil}
            aria-controls="menu-movil"
            aria-label={movil ? "Cerrar el menú" : "Abrir el menú"}
            onClick={() => setMovil(!movil)}
          >
            <Icono nombre={movil ? "cerrar" : "menu"} className="h-6 w-6" />
          </button>
        </div>
      </div>

      {movil && <MenuMovil activo={activo} />}
    </header>
  );
}

function MenuDesplegable({
  grupo,
  abierto,
  activo,
  alAbrir,
  alCerrar,
}: {
  grupo: GrupoMenu;
  abierto: boolean;
  activo: boolean;
  alAbrir: () => void;
  alCerrar: () => void;
}) {
  const id = useId();
  return (
    <div className="relative">
      <button
        type="button"
        aria-expanded={abierto}
        aria-controls={id}
        onClick={alAbrir}
        className={`inline-flex items-center gap-1 whitespace-nowrap rounded-lg px-2.5 py-2 text-[0.975rem] font-medium transition-colors hover:text-ink ${
          abierto || activo ? "text-ink" : "text-muted"
        }`}
      >
        {grupo.titulo}
        <Icono nombre="chevron" className={`h-4 w-4 transition-transform ${abierto ? "rotate-180" : ""}`} />
      </button>
      {abierto && (
        <div
          id={id}
          className="aparece absolute left-0 top-[calc(100%+0.75rem)] w-[25rem] rounded-2xl border border-line bg-raised p-2 shadow-[0_24px_60px_-24px_rgb(18_15_42/0.35)]"
        >
          <ul>
            {grupo.enlaces.map((e) => (
              <li key={e.href}>
                <Link
                  href={e.href}
                  onClick={alCerrar}
                  className="group flex items-start gap-3.5 rounded-xl p-3 transition-colors hover:bg-surface"
                >
                  <span className="mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand-ink dark:text-brand-strong">
                    <Icono nombre={e.icono} />
                  </span>
                  <span>
                    <span className="block font-semibold leading-snug text-ink">{e.titulo}</span>
                    <span className="block text-[0.9rem] leading-snug text-muted">{e.texto}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function MenuMovil({ activo }: { activo: (href: string) => boolean }) {
  return (
    <div
      id="menu-movil"
      className="fixed inset-x-0 bottom-0 top-[4.25rem] z-40 overflow-y-auto border-t border-line bg-bg px-5 pb-10 pt-4 lg:hidden"
    >
      <nav aria-label="Principal (móvil)">
        {MENU.map((grupo) => (
          <section key={grupo.titulo} className="border-b border-line py-4">
            <h2 className="mb-2 text-sm font-medium text-muted">{grupo.titulo}</h2>
            <ul className="grid gap-1">
              {grupo.enlaces.map((e) => (
                <li key={e.href}>
                  <Link
                    href={e.href}
                    aria-current={activo(e.href) ? "page" : undefined}
                    className="flex items-center gap-3 rounded-xl py-2.5 text-[1.05rem] font-medium aria-[current=page]:text-brand-ink"
                  >
                    <Icono nombre={e.icono} className="h-5 w-5 text-brand-ink dark:text-brand-strong" />
                    {e.titulo}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
        <ul className="grid gap-1 py-4">
          {MENU_SIMPLE.map((e) => (
            <li key={e.href}>
              <Link href={e.href} className="block py-2.5 text-[1.05rem] font-medium">
                {e.titulo}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className="grid gap-3 pt-2">
        <a href={enlaceWhatsApp()} target="_blank" rel="noopener" className="boton boton-whatsapp">
          <Icono nombre="whatsapp" />
          Escribir a Hermes por WhatsApp
        </a>
        <Link href="/contacto" className="boton boton-principal">
          Hablemos de tu negocio
        </Link>
      </div>
    </div>
  );
}
