// Curvas de animación compartidas por la coreografía y el motor de escenas

export const sat = (x: number) => Math.max(0, Math.min(1, x));

// Avance lineal entre a y b, de 0 a 1
export const tramo = (a: number, b: number, x: number) => sat((x - a) / (b - a));

// Paso suave entre a y b
export const suave = (a: number, b: number, x: number) => {
  const t = tramo(a, b, x);
  return t * t * (3 - 2 * t);
};

export const entraSale = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

export const sale = (x: number) => 1 - Math.pow(1 - x, 3);

// Se pasa un poco y vuelve: el rebote de lo que aparece como un popup
export const rebote = (x: number) => 1 + 2.4 * Math.pow(x - 1, 3) + 1.4 * Math.pow(x - 1, 2);
