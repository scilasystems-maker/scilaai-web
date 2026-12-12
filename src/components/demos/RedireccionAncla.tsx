"use client";

import { useEffect } from "react";

// Enlaces antiguos y QR impresos que apuntan a /<demo>#ancla (por ejemplo,
// /ia-para-restaurantes#mesa o /cocinas#cliente): los lleva a la aplicación
// con la misma ancla. El # no llega al servidor, por eso se hace aquí.
export function RedireccionAncla({ anclas, destino }: { anclas: string[]; destino: string }) {
  useEffect(() => {
    const ancla = window.location.hash.slice(1);
    if (anclas.includes(ancla)) window.location.replace(`${destino}#${ancla}`);
  }, [anclas, destino]);
  return null;
}
