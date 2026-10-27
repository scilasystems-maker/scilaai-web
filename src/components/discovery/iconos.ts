// Iconos de línea de Scila Intelligent (24 × 24, sin relleno). Son
// constantes del código, nunca texto del visitante: se pueden insertar como
// marcado SVG.
export const ICONOS = {
  mensaje:
    '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z"/><path d="M8.5 11h7M8.5 14h4"/>',
  cerebro:
    '<path d="M9.5 3.5a2.5 2.5 0 0 0-2.5 2.5v.3A2.7 2.7 0 0 0 4.6 9a2.8 2.8 0 0 0 .8 2.4 2.9 2.9 0 0 0 .9 4.3A2.7 2.7 0 0 0 9 19.6a2 2 0 0 0 3 .4V5a2.3 2.3 0 0 0-2.5-1.5Z"/><path d="M14.5 3.5A2.5 2.5 0 0 1 17 6v.3A2.7 2.7 0 0 1 19.4 9a2.8 2.8 0 0 1-.8 2.4 2.9 2.9 0 0 1-.9 4.3 2.7 2.7 0 0 1-2.7 3.9 2 2 0 0 1-3 .4"/><path d="M8.5 9.5h1.5M14 9.5h1.5M8.5 14h1.5M14 14h1.5"/>',
  decision:
    '<path d="M6 3v6a6 6 0 0 0 6 6h0a6 6 0 0 1 6 6"/><path d="M18 3v6a6 6 0 0 1-6 6"/><path d="m3.5 5.5 2.5-2.5 2.5 2.5M15.5 5.5 18 3l2.5 2.5"/>',
  rayo: '<path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z"/>',
  persona: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  equipo:
    '<circle cx="9" cy="8" r="3.2"/><path d="M3 20a6 6 0 0 1 12 0"/><circle cx="17" cy="9" r="2.6"/><path d="M15.6 14.3A5 5 0 0 1 21 19"/>',
  calendario:
    '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path d="m9 15 2 2 4-4"/>',
  documento:
    '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
  campana:
    '<path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="m8 12.5 2.7 2.7L16.5 9"/>',
  visto: '<path d="m5.5 12.5 4 4 9-9.5"/>',
  carpeta:
    '<path d="M3 7a2 2 0 0 1 2-2h4l2 2.5h8a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/><path d="M8 14h8"/>',
  grafico: '<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>',
  alternativa: '<path d="M4 7h13l-3-3M20 17H7l3 3"/>',
  buscar:
    '<rect x="3.5" y="5" width="13" height="13" rx="2.5"/><path d="M3.5 9.5h13M7.5 3v4M12.5 3v4"/><circle cx="17" cy="17" r="3.2"/><path d="m21 21-1.8-1.8"/>',
  extraer:
    '<path d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16"/><path d="M8 10h8M8 14h5"/>',
  tarea:
    '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1"/><path d="m9 12 2 2 4-4M9 17h6"/>',
  enviar: '<path d="M21 3 10 14"/><path d="m21 3-7 18-4-7-7-4 18-7Z"/>',
  portatil: '<rect x="4" y="5" width="16" height="11" rx="1.5"/><path d="M2 19.5h20"/>',
  chispa:
    '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9Z"/><path d="M19 16v4M17 18h4"/>',
  reloj: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.6v.01"/>',
} as const;

export type Icono = keyof typeof ICONOS;

export const NOMBRES_ICONOS = Object.keys(ICONOS) as [Icono, ...Icono[]];

export function iconoSvg(nombre: Icono) {
  return `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONOS[nombre]}</svg>`;
}
