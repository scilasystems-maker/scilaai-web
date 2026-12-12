// La presencia de Scila: el orbe con los colores del logo. Estados:
// «escucha» (respira), «piensa» (los anillos se aceleran) y «habla» (late).
export type EstadoOrbe = "escucha" | "piensa" | "habla";

export function OrbeScila({
  tam = 96,
  estado = "escucha",
  className = "",
  refOrbe,
}: {
  tam?: number;
  estado?: EstadoOrbe;
  className?: string;
  refOrbe?: React.Ref<HTMLDivElement>;
}) {
  return (
    <div
      ref={refOrbe}
      className={`orbe ${className}`}
      data-estado={estado}
      style={{ "--orbe-t": `${tam}px` } as React.CSSProperties}
      aria-hidden="true"
    >
      <span className="orbe-halo" />
      <span className="orbe-anillo dos" />
      <span className="orbe-nucleo" />
      <span className="orbe-brillo" />
      <span className="orbe-anillo" />
    </div>
  );
}
