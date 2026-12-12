import { Icono } from "@/components/ui/Icono";

// Tabla comparativa plegada: quien quiere el detalle la abre; quien no, no
// tiene que atravesarla. En el móvil se desliza hacia los lados.
export function TablaComparativa({
  titulo,
  columnas,
  filas,
  destacada,
  nota,
}: {
  titulo: string;
  columnas: { nombre: string; precio: number }[];
  filas: { fila: string; valores: (string | boolean)[] }[];
  destacada?: number;
  nota?: string;
}) {
  return (
    <details className="group rounded-[1.5rem] border border-line bg-raised">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-6 font-semibold [&::-webkit-details-marker]:hidden">
        {titulo}
        <Icono nombre="chevron" className="h-5 w-5 text-muted transition-transform group-open:rotate-180" />
      </summary>
      <div className="overflow-x-auto border-t border-line">
        <table className="w-full min-w-[44rem] text-left text-[0.92rem]">
          <thead>
            <tr>
              <th className="sticky left-0 bg-raised p-4 font-medium text-muted">Qué incluye</th>
              {columnas.map((c, i) => (
                <th key={c.nombre} className={`p-4 align-bottom ${i === destacada ? "bg-brand-soft" : ""}`}>
                  <span className="block font-semibold">{c.nombre}</span>
                  <span className="num block text-sm font-normal text-muted">{c.precio} €/mes</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filas.map((f) => (
              <tr key={f.fila} className="border-t border-line">
                <th scope="row" className="sticky left-0 bg-raised p-4 font-medium">{f.fila}</th>
                {f.valores.map((v, i) => (
                  <td key={i} className={`p-4 ${i === destacada ? "bg-brand-soft/60" : ""}`}>
                    {v === true ? (
                      <Icono nombre="check" titulo="Incluido" className="h-5 w-5 text-ok" />
                    ) : v === false ? (
                      <span className="text-muted" aria-label="No incluido">—</span>
                    ) : (
                      v
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {nota && <p className="border-t border-line p-4 text-sm text-muted">{nota}</p>}
    </details>
  );
}
