// Datos de ejemplo de la demo de partes de trabajo (/partes-de-trabajo/demo).
// El catálogo es el mismo que el de public/partes-de-trabajo/index.html (CAT):
// si se cambia un precio, se cambia en los dos sitios. Todo es inventado.

export type Articulo = { ref: string; nombre: string; precio: number; unidad: string };

export const CATALOGO: Articulo[] = [
  { ref: "VS12", nombre: 'Válvula de seguridad 1/2"', precio: 14.9, unidad: "ud" },
  { ref: "MC16", nombre: "Tubo multicapa 16 mm", precio: 3.2, unidad: "m" },
  { ref: "VE8", nombre: "Vaso de expansión 8 L", precio: 39, unidad: "ud" },
  { ref: "PUR", nombre: "Purgador de radiador", precio: 3.5, unidad: "ud" },
  { ref: "TER", nombre: "Termostato digital", precio: 29, unidad: "ud" },
  { ref: "GRI", nombre: "Grifo monomando", precio: 34, unidad: "ud" },
  { ref: "R32", nombre: "Gas refrigerante R32", precio: 48, unidad: "kg" },
  { ref: "FIL", nombre: "Filtro de split", precio: 6.5, unidad: "ud" },
  { ref: "LIM", nombre: "Spray limpiador de baterías", precio: 8.9, unidad: "ud" },
  { ref: "DIF", nombre: "Diferencial 40 A 30 mA", precio: 42, unidad: "ud" },
  { ref: "MAG", nombre: "Magnetotérmico 16 A", precio: 11.5, unidad: "ud" },
  { ref: "C6", nombre: "Cable 6 mm²", precio: 1.85, unidad: "m" },
  { ref: "C25", nombre: "Cable 2,5 mm²", precio: 0.95, unidad: "m" },
  { ref: "SCH", nombre: "Base de enchufe Schuko 16 A", precio: 7.4, unidad: "ud" },
  { ref: "LED", nombre: "Pantalla LED 120 cm", precio: 24, unidad: "ud" },
  { ref: "DES", nombre: "Desengrasante industrial", precio: 4.1, unidad: "L" },
  { ref: "BOL", nombre: "Bolsa de residuos industrial", precio: 0.9, unidad: "ud" },
  { ref: "MIC", nombre: "Bayeta de microfibra", precio: 1.2, unidad: "ud" },
  { ref: "ASP", nombre: "Aspersor emergente de riego", precio: 12.5, unidad: "ud" },
  { ref: "ABO", nombre: "Abono granulado (saco 25 kg)", precio: 18.9, unidad: "ud" },
  { ref: "MC4", nombre: "Conector MC4 (pareja)", precio: 4.9, unidad: "ud" },
  { ref: "CON", nombre: "Condensador de bomba de piscina", precio: 12.9, unidad: "ud" },
  { ref: "CLO", nombre: "Cloro en pastillas", precio: 6.8, unidad: "kg" },
  { ref: "PIN", nombre: "Pintura plástica blanca", precio: 4.5, unidad: "L" },
];

export const POR_REF = new Map(CATALOGO.map((a) => [a.ref, a]));

// Los únicos clientes que «conoce» el agente. Un cliente que no esté aquí
// no tiene dirección conocida: el agente se la pide al técnico.
export const FICHA_CLIENTES = [
  { nombre: "Carmen López Navarro", direccion: "C/ Mayor 14, 2º B" },
  { nombre: "Gestoría Martínez y Asociados", direccion: "Av. de la Libertad 52, 1ª planta" },
  { nombre: "Bar El Rincón", direccion: "Pl. de España 3" },
  { nombre: "Construcciones Hermanos Gil", direccion: "Pol. Los Pinos, nave 7" },
  { nombre: "David Miller", direccion: "Camino La Parroquia 7" },
  { nombre: "Comunidad Edificio Alameda", direccion: "C/ Alameda 21" },
  { nombre: "Familia Ortega", direccion: "Camino de los Pinos 14" },
  { nombre: "Familia Smith", direccion: "Urb. Los Almendros 12" },
];

// Técnico de «Pruébalo tú» y su certificado de gases fluorados (de ejemplo)
export const TECNICO_DEMO = {
  nombre: "Técnico de la demo",
  certificado: "A1 · n.º EJEMPLO-0427",
};

export const TARIFA_HORA = 38; // €/h sin IVA, la misma que la demo
