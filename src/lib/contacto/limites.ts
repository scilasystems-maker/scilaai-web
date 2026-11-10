// Límites del formulario de contacto. Los comparten el formulario (navegador)
// y la validación del servidor; van aparte para no llevar Zod al navegador.
export const LIMITES_CONTACTO = {
  nombre: 80,
  negocio: 120,
  contacto: 160,
  mensaje: 2000,
  demo: 240,
} as const;

// Antes de este tiempo rellenando el formulario, el envío parece de un robot
export const SEGUNDOS_MINIMOS = 3;
