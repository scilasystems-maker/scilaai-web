import { cacheLife } from "next/cache";
import Link from "next/link";
import { Logo } from "@/components/Logo";

const ENLACES = [
  { href: "/privacidad", texto: "Privacidad" },
  { href: "/aviso-legal", texto: "Aviso legal" },
  { href: "/cookies", texto: "Cookies" },
  { href: "/#contacto", texto: "Contacto" },
];

// El año se calcula en el servidor y queda en caché un día: la página sigue
// siendo estática y el © cambia solo al empezar el año (compatible con
// cacheComponents, que no permite leer la fecha al prerenderizar sin caché)
async function anioActual() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

// 05 · Pie
export async function Pie() {
  const anio = await anioActual();

  return (
    <footer className="border-t border-linea bg-negro">
      <div className="contenedor flex flex-col gap-8 py-12 sm:flex-row sm:items-center sm:justify-between">
        <p className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
          <Link href="/#inicio" className="rounded-sm">
            <Logo />
          </Link>
          <span className="text-sm text-gris">— Inteligencia diseñada a medida.</span>
        </p>
        <nav aria-label="Información legal y contacto">
          <ul className="flex flex-wrap gap-x-7 gap-y-2">
            {ENLACES.map(({ href, texto }) => (
              <li key={href}>
                {/* Sin precarga: las páginas legales se visitan poco y la
                    portada ya la precarga la navegación */}
                <Link
                  href={href}
                  prefetch={false}
                  className="inline-flex min-h-11 items-center rounded-sm text-sm text-gris transition-[color] duration-300 hover:text-blanco sm:min-h-0"
                >
                  {texto}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="contenedor pb-10">
        <p className="text-xs text-gris">© {anio} Scila AI</p>
      </div>
    </footer>
  );
}
