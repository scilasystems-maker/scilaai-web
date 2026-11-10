"use client";

import { useEffect } from "react";
import { iniciarScila } from "./motor";

// Arranca el motor de Scila cuando la página ya está en el navegador. El
// motor trabaja sobre el HTML que llega del servidor y vive lo mismo que la
// página (los enlaces a las páginas legales recargan la página).
export function Motor() {
  useEffect(() => {
    iniciarScila();
  }, []);
  return null;
}
