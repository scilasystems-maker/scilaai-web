import Link from "next/link";

// El logo de Scila AI se pinta con su propia silueta como máscara: así lleva
// el degradado de la marca en claro y uno más luminoso en oscuro, sin tocar
// el dibujo. Proporción del PNG: 131 × 160.
export function MarcaLogo({ className = "h-7", fija = false }: { className?: string; fija?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`logo-marca inline-block aspect-[131/160] shrink-0 bg-[image:var(--grad-marca)] [mask:url(/marca/logo.png)_center/contain_no-repeat] ${fija ? "" : "dark:bg-[linear-gradient(120deg,#d2b4ff,#9d84ff_50%,#7c8bff)]"} ${className}`}
    />
  );
}

export function Logo({ alInicio = true }: { alInicio?: boolean }) {
  const contenido = (
    <>
      <MarcaLogo />
      <span className="whitespace-nowrap text-[1.35rem] font-semibold tracking-[-0.02em] [font-stretch:86%]">Scila AI</span>
    </>
  );
  if (!alInicio) return <span className="inline-flex items-center gap-2">{contenido}</span>;
  return (
    <Link href="/" className="inline-flex items-center gap-2 rounded-lg" aria-label="Scila AI, ir al inicio">
      {contenido}
    </Link>
  );
}
