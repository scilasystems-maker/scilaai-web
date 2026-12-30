import Link from "next/link";
import type { CSSProperties } from "react";
import { DerrumbePie } from "@/components/layout/DerrumbePie";
import { Icono } from "@/components/ui/Icono";
import { Letras } from "@/components/ui/Letras";
import { MarcaLogo } from "@/components/ui/Logo";
import { MENU, ZONAS } from "@/content/navegacion";
import { EMPRESA } from "@/lib/empresa";
import { ENLACE_CORREO, ENLACE_TELEFONO, FICHA_GOOGLE, REDES_SOCIALES, enlaceWhatsApp } from "@/lib/sitio";

// Pie de toda la web. Todo lo que se ve va partido en letras (<Letras>) o marcado como
// pieza (.l) para el efecto de derrumbe al llegar abajo (DerrumbePie.tsx). Cada columna
// es un grupo (.grupo-d) que cae cuando se ve; --gi es su turno en el ordenador.
const grupo = (n: number) => ({ "--gi": n }) as CSSProperties;

export function Pie() {
  const anio = new Date().getFullYear();
  return (
    <footer className="pie-derrumbe border-t border-line bg-surface">
      <DerrumbePie />
      <div className="contenedor grid gap-12 py-16 lg:grid-cols-[1.3fr_repeat(4,1fr)]">
        <div className="grupo-d max-w-xs" style={grupo(0)}>
          <Link href="/" className="inline-flex items-center gap-2 rounded-lg" aria-label="Scila AI, ir al inicio">
            <span className="l inline-flex">
              <MarcaLogo />
            </span>
            <span className="whitespace-nowrap text-[1.35rem] font-semibold tracking-[-0.02em] [font-stretch:86%]">
              <Letras soloVisual>Scila AI</Letras>
            </span>
          </Link>
          <p className="mt-4 text-muted">
            <Letras>Agentes de IA desde Lorca (Murcia) para negocios de cualquier país.</Letras>
          </p>
          <ul className="mt-6 grid gap-2.5 text-[0.95rem]">
            <li>
              <a href={ENLACE_TELEFONO} className="inline-flex items-center gap-2.5 hover:text-brand-ink">
                <span className="l inline-flex">
                  <Icono nombre="telefono" className="h-4.5 w-4.5 text-muted" />
                </span>
                <span className="num">
                  <Letras>{EMPRESA.telefono}</Letras>
                </span>
              </a>
            </li>
            <li>
              <a href={enlaceWhatsApp()} target="_blank" rel="noopener" className="inline-flex items-center gap-2.5 hover:text-brand-ink">
                <span className="l inline-flex">
                  <Icono nombre="whatsapp" className="h-4.5 w-4.5 text-muted" />
                </span>
                <span>
                  <Letras>WhatsApp (te contesta Hermes)</Letras>
                </span>
              </a>
            </li>
            <li>
              <a href={ENLACE_CORREO} className="inline-flex items-center gap-2.5 hover:text-brand-ink">
                <span className="l inline-flex">
                  <Icono nombre="correo" className="h-4.5 w-4.5 text-muted" />
                </span>
                <span>
                  <Letras>{EMPRESA.email}</Letras>
                </span>
              </a>
            </li>
          </ul>
          {/* Redes sociales con su icono */}
          <ul className="redes mt-6 flex gap-2.5" aria-label="Redes sociales de Scila AI">
            {REDES_SOCIALES.map((r) => (
              <li key={r.nombre}>
                <a
                  href={r.url}
                  target="_blank"
                  rel="noopener"
                  aria-label={`${r.nombre} de Scila AI (se abre en otra pestaña)`}
                  title={r.nombre}
                  className="l red-social grid h-11 w-11 place-items-center rounded-full bg-raised text-ink shadow-[inset_0_0_0_1.5px_var(--c-line)] transition-colors hover:bg-brand hover:text-white hover:shadow-none"
                >
                  <Icono nombre={r.nombre.toLowerCase()} className="h-5 w-5" />
                </a>
              </li>
            ))}
          </ul>
        </div>

        {MENU.map((g, n) => (
          <nav key={g.titulo} aria-label={g.titulo} className="grupo-d" style={grupo(n + 1)}>
            <h2 className="text-sm font-semibold">
              <Letras>{g.titulo}</Letras>
            </h2>
            <ul className="mt-4 grid gap-2.5 text-[0.95rem] text-muted">
              {g.enlaces.map((e) => (
                <li key={e.href}>
                  <Link href={e.href} className="hover:text-ink">
                    <Letras>{e.titulo}</Letras>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}

        <nav aria-label="Scila AI" className="grupo-d" style={grupo(MENU.length + 1)}>
          <h2 className="text-sm font-semibold">
            <Letras>Scila AI</Letras>
          </h2>
          <ul className="mt-4 grid gap-2.5 text-[0.95rem] text-muted">
            {ZONAS.map((z) => (
              <li key={z.href}>
                <Link href={z.href} className="hover:text-ink">
                  <Letras>{z.titulo}</Letras>
                </Link>
              </li>
            ))}
            <li>
              <Link href="/demos" className="hover:text-ink">
                <Letras>Todas las demos</Letras>
              </Link>
            </li>
            <li>
              <Link href="/blog" className="hover:text-ink">
                <Letras>Blog</Letras>
              </Link>
            </li>
            <li>
              <Link href="/contacto" className="hover:text-ink">
                <Letras>Contacto</Letras>
              </Link>
            </li>
            <li>
              <a href={FICHA_GOOGLE} target="_blank" rel="noopener" className="hover:text-ink">
                <Letras>Ficha de Google Maps</Letras>
              </a>
            </li>
          </ul>
        </nav>
      </div>

      {/* Franja legal: los botones flotantes suben al llegar aquí para no taparla (Flotantes.tsx) */}
      <div id="pie-legal" className="border-t border-line">
        <div className="grupo-d contenedor flex flex-col gap-3 py-6 text-sm text-muted sm:flex-row sm:items-center sm:justify-between" style={grupo(2)}>
          <p>
            <Letras>{`© ${anio} ${EMPRESA.titular} · NIF ${EMPRESA.nif}`}</Letras>
          </p>
          <nav aria-label="Legal" className="flex flex-wrap gap-x-5 gap-y-2">
            <Link href="/aviso-legal" className="hover:text-ink">
              <Letras>Aviso legal</Letras>
            </Link>
            <Link href="/privacidad" className="hover:text-ink">
              <Letras>Privacidad</Letras>
            </Link>
            <Link href="/cookies" className="hover:text-ink">
              <Letras>Cookies</Letras>
            </Link>
            <Link href="/en/privacy" className="hover:text-ink" hrefLang="en">
              <Letras>Privacy (English)</Letras>
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
