// Límites compartidos por el esquema (servidor) y por el formulario de
// Discovery (navegador). Van aparte para no llevar Zod al navegador.
// El texto libre se muestra entero en la escena (encabezado y tarea): más
// largo desbordaría el diseño.
export const LONGITUD_MAXIMA_TEXTO_LIBRE = 80;
export const LONGITUD_MINIMA_TEXTO_LIBRE = 3;
