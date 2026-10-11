// Límites del formulario de contacto. Los comparten el formulario (navegador)
// y la validación del servidor; van aparte para no llevar Zod al navegador.
export const LIMITES_CONTACTO = {
  nombre: 80,
  empresa: 120,
  email: 160,
  procesoMinimo: 10,
  proceso: 2000,
} as const;

// Antes de este tiempo rellenando el formulario, el envío parece de un robot
export const SEGUNDOS_MINIMOS = 3;
