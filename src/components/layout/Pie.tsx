import Link from "next/link";
import { Icono } from "@/components/ui/Icono";
import { Logo } from "@/components/ui/Logo";
import { MENU, ZONAS } from "@/content/navegacion";
import { EMPRESA } from "@/lib/empresa";
import { ENLACE_CORREO, ENLACE_TELEFONO, FICHA_GOOGLE, REDES_SOCIALES, enlaceWhatsApp } from "@/lib/sitio";

export function Pie() {
  const anio = new Date().getFullYear();
  return (
    <footer className="border-t border-line bg-surface">
      <div className="contenedor grid gap-12 py-16 lg:grid-cols-[1.3fr_repeat(4,1fr)]">
        <div className="max-w-xs">
          <Logo />
          <p className="mt-4 text-muted">
            Agentes de IA desde Lorca (Murcia) para negocios de cualquier país.
          </p>
          <ul className="mt-6 grid gap-2.5 text-[0.95rem]">
            <li>
              <a href={ENLACE_TELEFONO} className="inline-flex items-center gap-2.5 hover:text-brand-ink">
                <Icono nombre="telefono" className="h-4.5 w-4.5 text-muted" />
                <span className="num">{EMPRESA.telefono}</span>
              </a>
            </li>
            <li>
              <a href={enlaceWhatsApp()} target="_blank" rel="noopener" className="inline-flex items-center gap-2.5 hover:text-brand-ink">
                <Icono nombre="whatsapp" className="h-4.5 w-4.5 text-muted" />
                WhatsApp (te contesta Hermes)
              </a>
            </li>
            <li>
              <a href={ENLACE_CORREO} className="inline-flex items-center gap-2.5 hover:text-brand-ink">
                <Icono nombre="correo" className="h-4.5 w-4.5 text-muted" />
                {EMPRESA.email}
              </a>
            </li>
          </ul>
        </div>

        {MENU.map((grupo) => (
          <nav key={grupo.titulo} aria-label={grupo.titulo}>
            <h2 className="text-sm font-semibold">{grupo.titulo}</h2>
            <ul className="mt-4 grid gap-2.5 text-[0.95rem] text-muted">
              {grupo.enlaces.map((e) => (
                <li key={e.href}>
                  <Link href={e.href} className="hover:text-ink">
                    {e.titulo}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}

        <nav aria-label="Scila AI">
          <h2 className="text-sm font-semibold">Scila AI</h2>
          <ul className="mt-4 grid gap-2.5 text-[0.95rem] text-muted">
            {ZONAS.map((z) => (
              <li key={z.href}>
                <Link href={z.href} className="hover:text-ink">{z.titulo}</Link>
              </li>
            ))}
            <li>
              <Link href="/demos" className="hover:text-ink">Todas las demos</Link>
            </li>
            <li>
              <Link href="/blog" className="hover:text-ink">Blog</Link>
            </li>
            <li>
              <Link href="/contacto" className="hover:text-ink">Contacto</Link>
            </li>
            <li>
              <a href={FICHA_GOOGLE} target="_blank" rel="noopener" className="hover:text-ink">
                Ficha de Google Maps
              </a>
            </li>
            {REDES_SOCIALES.map((r) => (
              <li key={r.nombre}>
                <a href={r.url} target="_blank" rel="noopener" className="hover:text-ink">
                  {r.nombre}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="border-t border-line">
        <div className="contenedor flex flex-col gap-3 py-6 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {anio} {EMPRESA.titular} · NIF {EMPRESA.nif}
          </p>
          <nav aria-label="Legal" className="flex flex-wrap gap-x-5 gap-y-2">
            <Link href="/aviso-legal" className="hover:text-ink">Aviso legal</Link>
            <Link href="/privacidad" className="hover:text-ink">Privacidad</Link>
            <Link href="/cookies" className="hover:text-ink">Cookies</Link>
            <Link href="/en/privacy" className="hover:text-ink" hrefLang="en">Privacy (English)</Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
