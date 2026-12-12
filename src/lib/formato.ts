// Números a la española, con punto de miles también en las cifras de cuatro
// cifras (1.000 mensajes), como en los PDF de precios
const ENTERO = new Intl.NumberFormat("es-ES", { useGrouping: "always", maximumFractionDigits: 0 });
const DECIMAL = new Intl.NumberFormat("es-ES", { useGrouping: "always", minimumFractionDigits: 2, maximumFractionDigits: 2 });
const LIBRE = new Intl.NumberFormat("es-ES", { useGrouping: "always", maximumFractionDigits: 4 });

export const entero = (n: number) => ENTERO.format(n);
export const decimal = (n: number) => DECIMAL.format(n);
export const numero = (n: number) => LIBRE.format(n);
