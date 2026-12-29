import type { ReactNode } from "react";

// Ilustraciones del blog: una por artículo, dibujadas en SVG con los colores
// de la marca (sin fotos ni bancos de imágenes). Miden 800×420, la misma
// proporción que la imagen para compartir. Sin texto dentro: las barras hacen
// de texto, así no hay nada inventado que leer.
//
// En la web usan las variables de color (claro y oscuro solos); en la imagen
// para compartir, los colores fijos del modo claro.

export type Paleta = {
  fondo: string;
  fondo2: string;
  panel: string;
  tinta: string;
  suave: string;
  linea: string;
  marca: string;
  marcaSuave: string;
  ok: string;
};

export const PALETA_WEB: Paleta = {
  fondo: "var(--c-brand-soft)",
  fondo2: "var(--c-surface)",
  panel: "var(--c-raised)",
  tinta: "var(--c-ink)",
  suave: "var(--c-muted)",
  linea: "var(--c-line)",
  marca: "var(--c-brand)",
  marcaSuave: "var(--c-brand-soft)",
  ok: "var(--c-ok)",
};

export const PALETA_CLARA: Paleta = {
  fondo: "#EFEAFE",
  fondo2: "#F6F5FB",
  panel: "#FFFFFF",
  tinta: "#120F2A",
  suave: "#5B5775",
  linea: "#E7E4F0",
  marca: "#5A16E8",
  marcaSuave: "#EFEAFE",
  ok: "#0B7A55",
};

// Dentro de los móviles, los colores del modo oscuro de WhatsApp (como en el
// resto de la web) y la noche de Scila
const WA = {
  marco: "#0E0C26",
  pantalla: "#0B141A",
  barra: "#1F2C34",
  entrante: "#1F2C34",
  saliente: "#005C4B",
  texto: "#E9EDEF",
  gris: "#8696A0",
  azul: "#53BDEB",
  verde: "#25D366",
};
const NOCHE = { pantalla: "#17143A", tinta: "#F1EFFC", suave: "#AAA5C9", violeta: "#8F73FF" };

// Barras de una nota de voz o de una voz que habla
function Onda({ x, y, alturas, color, paso = 6, ancho = 3 }: { x: number; y: number; alturas: number[]; color: string; paso?: number; ancho?: number }) {
  return (
    <>
      {alturas.map((h, i) => (
        <rect key={i} x={x + i * paso} y={y - h / 2} width={ancho} height={h} rx={ancho / 2} fill={color} />
      ))}
    </>
  );
}

// Estrella de cinco puntas centrada en (cx, cy)
function estrella(cx: number, cy: number, r: number) {
  const puntos: string[] = [];
  for (let i = 0; i < 10; i++) {
    const radio = i % 2 === 0 ? r : r * 0.45;
    const angulo = -Math.PI / 2 + (i * Math.PI) / 5;
    puntos.push(`${(cx + radio * Math.cos(angulo)).toFixed(1)},${(cy + radio * Math.sin(angulo)).toFixed(1)}`);
  }
  return `M${puntos.join("L")}Z`;
}

// Icono de línea de 24×24 (los mismos trazos que components/ui/Icono)
function Trazo({ x, y, escala = 1, color, grosor = 1.8, children }: { x: number; y: number; escala?: number; color: string; grosor?: number; children: ReactNode }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${escala})`} fill="none" stroke={color} strokeWidth={grosor} strokeLinecap="round" strokeLinejoin="round">
      {children}
    </g>
  );
}

const ICONO_AGENDA = (
  <>
    <rect x="4" y="5.5" width="16" height="14" rx="2.5" />
    <path d="M4 10h16M8.5 3.5v4M15.5 3.5v4M9.5 14.6l1.8 1.8 3.4-3.6" />
  </>
);
const ICONO_CAMPANA = (
  <>
    <path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15z" />
    <path d="M10 20.5a2 2 0 0 0 4 0" />
  </>
);
const ICONO_PERSONA = (
  <>
    <circle cx="12" cy="8.5" r="3.5" />
    <path d="M5 19.5c1.2-3.4 3.9-5 7-5s5.8 1.6 7 5" />
  </>
);
const ICONO_TELEFONO = (
  <path d="M6.6 3.5h3l1.4 4-2 1.3a10.5 10.5 0 0 0 5.2 5.2l1.3-2 4 1.4v3a2 2 0 0 1-2.2 2A16 16 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2z" />
);

// Un agente que contesta el WhatsApp de noche: conversación, nota de voz,
// cita dada, aviso al dueño y la agenda con el hueco reservado
function Whatsapp({ c }: { c: Paleta }) {
  const celdas = [];
  for (let fila = 0; fila < 3; fila++) {
    for (let col = 0; col < 4; col++) {
      const x = 580 + col * 36;
      const y = 176 + fila * 30;
      const elegida = fila === 1 && col === 2;
      const ocupada = (fila === 0 && col === 1) || (fila === 2 && col === 0) || (fila === 2 && col === 3);
      celdas.push(
        <g key={`${fila}-${col}`}>
          <rect x={x} y={y} width="30" height="24" rx="6" fill={elegida ? c.marca : c.marcaSuave} opacity={ocupada ? 0.45 : 1} />
          {elegida && <path d={`M${x + 9} ${y + 12.5}l4 4 8-8.5`} fill="none" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />}
        </g>,
      );
    }
  }
  return (
    <>
      <rect width="800" height="420" fill={c.fondo} />
      <circle cx="660" cy="40" r="200" fill={c.panel} opacity="0.45" />
      {/* Luna y estrellas: también contesta de noche */}
      <circle cx="128" cy="96" r="30" fill={c.marca} />
      <circle cx="142" cy="85" r="26" fill={c.fondo} />
      <circle cx="190" cy="70" r="3.5" fill={c.marca} opacity="0.6" />
      <circle cx="94" cy="152" r="2.5" fill={c.marca} opacity="0.5" />
      <circle cx="206" cy="130" r="2" fill={c.marca} opacity="0.45" />

      {/* Móvil */}
      <rect x="292" y="34" width="216" height="430" rx="38" fill={WA.marco} />
      <rect x="302" y="44" width="196" height="420" rx="30" fill={WA.pantalla} />
      <path d="M302 74a30 30 0 0 1 30-30h136a30 30 0 0 1 30 30v24H302z" fill={WA.barra} />
      <circle cx="330" cy="75" r="12" fill={c.marca} />
      <rect x="350" y="66" width="74" height="7" rx="3.5" fill={WA.texto} opacity="0.9" />
      <rect x="350" y="79" width="46" height="5" rx="2.5" fill={WA.gris} />

      <rect x="314" y="112" width="132" height="42" rx="10" fill={WA.entrante} />
      <rect x="325" y="124" width="104" height="6" rx="3" fill={WA.texto} opacity="0.8" />
      <rect x="325" y="137" width="70" height="6" rx="3" fill={WA.texto} opacity="0.8" />

      <rect x="314" y="164" width="156" height="38" rx="10" fill={WA.entrante} />
      <path d="M327 174l12 9-12 9z" fill={WA.gris} />
      <Onda x={348} y={183} alturas={[6, 12, 18, 10, 14, 22, 8, 16, 12, 6, 18, 10, 14, 8, 12, 6, 10, 14]} color={WA.gris} />

      <rect x="356" y="214" width="132" height="56" rx="10" fill={WA.saliente} />
      <rect x="366" y="226" width="108" height="6" rx="3" fill={WA.texto} opacity="0.9" />
      <rect x="366" y="239" width="96" height="6" rx="3" fill={WA.texto} opacity="0.9" />
      <rect x="366" y="252" width="56" height="6" rx="3" fill={WA.texto} opacity="0.9" />
      <path d="M459 258l3 3 6-7M465 261l6-7" fill="none" stroke={WA.azul} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />

      <rect x="340" y="282" width="148" height="64" rx="10" fill={WA.saliente} />
      <rect x="350" y="292" width="44" height="44" rx="8" fill={WA.texto} />
      <rect x="350" y="292" width="44" height="13" rx="8" fill={WA.verde} />
      <rect x="350" y="299" width="44" height="6" fill={WA.verde} />
      <path d="M361 320l5 5 11-11" fill="none" stroke={WA.saliente} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="404" y="300" width="70" height="7" rx="3.5" fill={WA.texto} opacity="0.95" />
      <rect x="404" y="314" width="52" height="6" rx="3" fill={WA.texto} opacity="0.7" />
      <rect x="404" y="327" width="36" height="6" rx="3" fill={WA.verde} />

      <rect x="312" y="400" width="142" height="34" rx="17" fill={WA.barra} />
      <circle cx="476" cy="417" r="17" fill={WA.verde} />

      {/* Agenda con el hueco reservado */}
      <rect x="560" y="120" width="184" height="170" rx="22" fill={c.panel} stroke={c.linea} strokeWidth="2" />
      <rect x="580" y="140" width="64" height="8" rx="4" fill={c.tinta} />
      <rect x="580" y="155" width="40" height="6" rx="3" fill={c.suave} opacity="0.55" />
      {celdas}

      {/* Aviso al dueño */}
      <rect x="58" y="240" width="208" height="80" rx="20" fill={c.panel} stroke={c.linea} strokeWidth="2" />
      <circle cx="98" cy="280" r="20" fill={c.marcaSuave} />
      <Trazo x={86} y={268} color={c.marca}>{ICONO_CAMPANA}</Trazo>
      <rect x="130" y="268" width="112" height="7" rx="3.5" fill={c.tinta} />
      <rect x="130" y="283" width="84" height="6" rx="3" fill={c.suave} opacity="0.55" />
    </>
  );
}

// El agente coge la llamada y deja la ficha hecha
function Llamadas({ c }: { c: Paleta }) {
  const filas = [
    { y: 166, valor: 150 },
    { y: 200, valor: 118 },
    { y: 234, valor: 96 },
  ];
  return (
    <>
      <rect width="800" height="420" fill={c.fondo} />
      <circle cx="190" cy="400" r="220" fill={c.panel} opacity="0.4" />

      {/* Móvil con la llamada */}
      <rect x="96" y="40" width="196" height="420" rx="36" fill={WA.marco} />
      <rect x="105" y="49" width="178" height="410" rx="28" fill={NOCHE.pantalla} />
      <circle cx="194" cy="150" r="66" fill="none" stroke={NOCHE.violeta} strokeWidth="2" opacity="0.25" />
      <circle cx="194" cy="150" r="50" fill="none" stroke={NOCHE.violeta} strokeWidth="2" opacity="0.45" />
      <circle cx="194" cy="150" r="34" fill={c.marca} />
      <Trazo x={176} y={132} escala={1.5} color="#FFFFFF" grosor={1.6}>{ICONO_PERSONA}</Trazo>
      <rect x="150" y="226" width="88" height="8" rx="4" fill={NOCHE.tinta} opacity="0.9" />
      <rect x="164" y="242" width="60" height="6" rx="3" fill={NOCHE.suave} />
      <Onda x={134} y={298} alturas={[8, 16, 26, 14, 34, 20, 28, 12, 22, 30, 16, 24, 10, 18, 8]} color={NOCHE.violeta} paso={8} ancho={4} />
      <circle cx="150" cy="378" r="22" fill="#2A2652" />
      <Trazo x={138} y={366} color={NOCHE.suave}>{ICONO_TELEFONO}</Trazo>
      <circle cx="238" cy="378" r="22" fill={WA.verde} />
      <Trazo x={226} y={366} color="#FFFFFF">{ICONO_TELEFONO}</Trazo>

      {/* De la llamada a la ficha */}
      <path d="M300 160C336 160 340 112 372 112" fill="none" stroke={c.marca} strokeWidth="2.5" strokeDasharray="4 7" strokeLinecap="round" />

      {/* Ficha */}
      <rect x="372" y="56" width="340" height="300" rx="24" fill={c.panel} stroke={c.linea} strokeWidth="2" />
      <circle cx="416" cy="102" r="22" fill={c.marcaSuave} />
      <Trazo x={404} y={90} color={c.marca}>{ICONO_PERSONA}</Trazo>
      <rect x="450" y="92" width="124" height="9" rx="4.5" fill={c.tinta} />
      <rect x="450" y="108" width="80" height="7" rx="3.5" fill={c.suave} opacity="0.55" />
      <path d="M396 138H688" stroke={c.linea} strokeWidth="2" />
      {filas.map((f) => (
        <g key={f.y}>
          <rect x="396" y={f.y} width="62" height="7" rx="3.5" fill={c.suave} opacity="0.5" />
          <rect x="480" y={f.y - 1} width={f.valor} height="9" rx="4.5" fill={c.tinta} opacity="0.85" />
        </g>
      ))}
      <rect x="396" y="270" width="62" height="7" rx="3.5" fill={c.suave} opacity="0.5" />
      <rect x="480" y="262" width="118" height="24" rx="12" fill={c.marcaSuave} />
      <rect x="494" y="270" width="88" height="8" rx="4" fill={c.marca} />

      {/* Sello: ficha hecha */}
      <g transform="rotate(-9 650 312)">
        <rect x="606" y="292" width="88" height="42" rx="9" fill={c.panel} stroke={c.ok} strokeWidth="2.5" />
        <path d="M620 313l6 6 12-13" fill="none" stroke={c.ok} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="646" y="304" width="36" height="6" rx="3" fill={c.ok} />
        <rect x="646" y="316" width="24" height="6" rx="3" fill={c.ok} opacity="0.6" />
      </g>

      {/* La cita, dada */}
      <rect x="326" y="296" width="84" height="84" rx="20" fill={c.marca} />
      <Trazo x={344} y={314} escala={2} color="#FFFFFF" grosor={1.5}>{ICONO_AGENDA}</Trazo>
    </>
  );
}

// Un mapa con el negocio destacado y sus estrellas
function Mapa({ c }: { c: Paleta }) {
  const chincheta = (x: number, y: number, r: number) =>
    `M${x} ${y + r * 2.3}C${x} ${y + r * 2.3} ${x - r} ${y + r * 1.15} ${x - r} ${y}a${r} ${r} 0 0 1 ${r * 2} 0c0 ${r * 1.15}-${r} ${r * 2.3}-${r} ${r * 2.3}z`;
  return (
    <>
      <rect width="800" height="420" fill={c.fondo} />
      {/* Calles, manzanas y un parque */}
      <g fill="none" stroke={c.panel} strokeLinecap="round">
        <path d="M-20 312L820 186" strokeWidth="28" />
        <path d="M-20 96L820 128" strokeWidth="16" />
        <path d="M176 -20L292 440" strokeWidth="22" />
        <path d="M560 -20L650 440" strokeWidth="16" />
      </g>
      <rect x="330" y="132" width="110" height="40" rx="10" fill={c.panel} opacity="0.5" />
      <rect x="690" y="236" width="96" height="70" rx="12" fill={c.panel} opacity="0.5" />
      <rect x="40" y="150" width="110" height="64" rx="12" fill={c.panel} opacity="0.5" />
      <rect x="36" y="336" width="170" height="70" rx="20" fill={c.ok} opacity="0.14" />
      <circle cx="80" cy="370" r="16" fill={c.ok} opacity="0.28" />
      <circle cx="122" cy="364" r="20" fill={c.ok} opacity="0.28" />
      <circle cx="166" cy="374" r="14" fill={c.ok} opacity="0.28" />

      {/* Otros negocios, en gris */}
      <path d={chincheta(120, 252, 12)} fill={c.suave} opacity="0.4" />
      <path d={chincheta(700, 150, 12)} fill={c.suave} opacity="0.4" />
      <path d={chincheta(612, 342, 10)} fill={c.suave} opacity="0.35" />

      {/* Buscador */}
      <rect x="210" y="30" width="380" height="54" rx="27" fill={c.panel} stroke={c.linea} strokeWidth="2" />
      <Trazo x={232} y={45} color={c.suave} grosor={2.2}>
        <circle cx="10.5" cy="10.5" r="6.5" />
        <path d="M15.3 15.3L20.5 20.5" />
      </Trazo>
      <rect x="268" y="53" width="150" height="8" rx="4" fill={c.tinta} opacity="0.8" />
      <rect x="426" y="53" width="72" height="8" rx="4" fill={c.marca} opacity="0.55" />

      {/* Tu negocio */}
      <ellipse cx="400" cy="300" rx="64" ry="16" fill="none" stroke={c.marca} strokeWidth="2" opacity="0.3" />
      <ellipse cx="400" cy="300" rx="34" ry="8" fill={c.tinta} opacity="0.14" />
      <path d={chincheta(400, 196, 60)} fill={c.marca} />
      <circle cx="400" cy="196" r="26" fill={c.panel} />
      <path d={estrella(400, 197, 14)} fill={c.marca} />

      {/* Su ficha, con estrellas */}
      <rect x="474" y="226" width="250" height="116" rx="20" fill={c.panel} stroke={c.linea} strokeWidth="2" />
      <rect x="496" y="248" width="140" height="9" rx="4.5" fill={c.tinta} />
      {[0, 1, 2, 3, 4].map((i) => (
        <path key={i} d={estrella(506 + i * 26, 280, 10)} fill={c.marca} />
      ))}
      <rect x="496" y="302" width="180" height="7" rx="3.5" fill={c.suave} opacity="0.5" />
      <rect x="496" y="316" width="120" height="7" rx="3.5" fill={c.suave} opacity="0.5" />
    </>
  );
}

// A la izquierda, un menú de botones; a la derecha, un agente que entiende y
// da la cita
function Chatbot({ c }: { c: Paleta }) {
  const botones = [
    { y: 196, ancho: 110 },
    { y: 242, ancho: 80 },
    { y: 288, ancho: 96 },
  ];
  return (
    <>
      <rect width="800" height="420" fill={c.fondo} />

      {/* Chatbot de botones */}
      <rect x="56" y="58" width="300" height="304" rx="24" fill={c.panel} stroke={c.linea} strokeWidth="2" />
      <circle cx="94" cy="98" r="18" fill={c.suave} opacity="0.25" />
      <circle cx="88" cy="97" r="2.6" fill={c.suave} />
      <circle cx="100" cy="97" r="2.6" fill={c.suave} />
      <rect x="122" y="90" width="96" height="8" rx="4" fill={c.suave} opacity="0.6" />
      <rect x="122" y="104" width="60" height="6" rx="3" fill={c.suave} opacity="0.35" />
      <rect x="78" y="134" width="220" height="46" rx="12" fill={c.fondo2} />
      <rect x="92" y="148" width="170" height="6" rx="3" fill={c.suave} opacity="0.5" />
      <rect x="92" y="161" width="118" height="6" rx="3" fill={c.suave} opacity="0.5" />
      {botones.map((b, i) => (
        <g key={b.y}>
          <rect x="78" y={b.y} width="256" height="36" rx="18" fill="none" stroke={c.suave} strokeOpacity="0.3" strokeWidth="2" />
          <circle cx="100" cy={b.y + 18} r="10" fill={c.suave} opacity={i === 1 ? 0.55 : 0.25} />
          <rect x="120" y={b.y + 15} width={b.ancho} height="6" rx="3" fill={c.suave} opacity="0.5" />
        </g>
      ))}
      <path d="M298 254v28l7-7 5.5 11.5 5-2.4-5.4-11.2H320z" fill={c.tinta} stroke={c.panel} strokeWidth="1.5" strokeLinejoin="round" />

      {/* De una cosa a la otra */}
      <path d="M374 210H420M406 196l15 14-15 14" fill="none" stroke={c.marca} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />

      {/* Agente de IA */}
      <rect x="440" y="38" width="304" height="344" rx="24" fill={c.panel} stroke={c.marca} strokeWidth="2.5" />
      <circle cx="478" cy="78" r="18" fill={c.marca} />
      <path d="M478 67l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#FFFFFF" />
      <rect x="506" y="70" width="96" height="8" rx="4" fill={c.tinta} opacity="0.85" />
      <rect x="506" y="85" width="56" height="6" rx="3" fill={c.ok} opacity="0.85" />

      <rect x="460" y="112" width="232" height="60" rx="12" fill={c.fondo2} />
      <rect x="474" y="125" width="196" height="6" rx="3" fill={c.suave} opacity="0.6" />
      <rect x="474" y="138" width="168" height="6" rx="3" fill={c.suave} opacity="0.6" />
      <rect x="474" y="151" width="112" height="6" rx="3" fill={c.suave} opacity="0.6" />

      <rect x="460" y="182" width="170" height="38" rx="12" fill={c.fondo2} />
      <path d="M474 192l11 9-11 9z" fill={c.suave} opacity="0.7" />
      <Onda x={494} y={201} alturas={[6, 12, 18, 10, 16, 8, 14, 20, 10, 6, 14, 8, 12, 6, 10, 8, 12, 6, 8]} color={c.suave} />

      <rect x="532" y="232" width="192" height="50" rx="12" fill={c.marca} />
      <rect x="546" y="246" width="150" height="6" rx="3" fill="#FFFFFF" opacity="0.92" />
      <rect x="546" y="260" width="108" height="6" rx="3" fill="#FFFFFF" opacity="0.92" />

      <rect x="532" y="294" width="192" height="68" rx="14" fill={c.marcaSuave} />
      <Trazo x={546} y={309} escala={1.5} color={c.marca} grosor={1.7}>{ICONO_AGENDA}</Trazo>
      <rect x="592" y="312" width="92" height="8" rx="4" fill={c.tinta} opacity="0.85" />
      <rect x="592" y="328" width="62" height="7" rx="3.5" fill={c.ok} />
      <circle cx="702" cy="327" r="11" fill={c.ok} />
      <path d="M697 327l3.5 3.5 6.5-7" fill="none" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </>
  );
}

// Lo que cuesta un agente de WhatsApp: los mensajes del móvil van a parar a
// una factura con dos líneas (la cuota del agente y lo que cobra Meta) y unas
// monedas al lado
const ICONO_EURO = (
  <>
    <path d="M17.5 6.6a6.6 6.6 0 1 0 0 10.8" />
    <path d="M5 10.4h8.5M5 13.6h8.5" />
  </>
);
const ICONO_BOCADILLO = <path d="M5 6.5h14a1.5 1.5 0 0 1 1.5 1.5v7.5a1.5 1.5 0 0 1-1.5 1.5H10l-4 3v-3H5a1.5 1.5 0 0 1-1.5-1.5V8A1.5 1.5 0 0 1 5 6.5z" />;

function Precio({ c }: { c: Paleta }) {
  const filas = [
    { y: 150, icono: ICONO_AGENDA, barra: 110, importe: 58 },
    { y: 212, icono: ICONO_BOCADILLO, barra: 84, importe: 40 },
  ];
  return (
    <>
      <rect width="800" height="420" fill={c.fondo} />
      <circle cx="610" cy="380" r="230" fill={c.panel} opacity="0.45" />

      {/* El móvil con la conversación */}
      <rect x="92" y="46" width="196" height="336" rx="30" fill={WA.marco} />
      <rect x="104" y="58" width="172" height="312" rx="22" fill={WA.pantalla} />
      <rect x="104" y="58" width="172" height="44" rx="22" fill={WA.barra} />
      <rect x="104" y="80" width="172" height="22" fill={WA.barra} />
      <circle cx="128" cy="80" r="11" fill={NOCHE.violeta} />
      <rect x="146" y="74" width="70" height="6" rx="3" fill={WA.texto} opacity="0.9" />
      <rect x="146" y="85" width="44" height="5" rx="2.5" fill={WA.gris} />
      <rect x="116" y="118" width="112" height="34" rx="10" fill={WA.entrante} />
      <rect x="126" y="129" width="84" height="5" rx="2.5" fill={WA.texto} opacity="0.85" />
      <rect x="126" y="139" width="56" height="5" rx="2.5" fill={WA.texto} opacity="0.85" />
      <rect x="150" y="162" width="114" height="34" rx="10" fill={WA.saliente} />
      <rect x="160" y="173" width="88" height="5" rx="2.5" fill={WA.texto} opacity="0.9" />
      <rect x="160" y="183" width="60" height="5" rx="2.5" fill={WA.texto} opacity="0.9" />
      <rect x="116" y="206" width="94" height="26" rx="10" fill={WA.entrante} />
      <rect x="126" y="216" width="66" height="5" rx="2.5" fill={WA.texto} opacity="0.85" />
      <rect x="150" y="242" width="114" height="44" rx="10" fill={WA.saliente} />
      <rect x="160" y="253" width="90" height="5" rx="2.5" fill={WA.texto} opacity="0.9" />
      <rect x="160" y="263" width="72" height="5" rx="2.5" fill={WA.texto} opacity="0.9" />
      <rect x="160" y="273" width="44" height="5" rx="2.5" fill={WA.texto} opacity="0.9" />
      <rect x="116" y="296" width="76" height="26" rx="10" fill={WA.entrante} />
      <rect x="126" y="306" width="50" height="5" rx="2.5" fill={WA.texto} opacity="0.85" />
      <rect x="114" y="338" width="152" height="22" rx="11" fill={WA.barra} />

      {/* De los mensajes a la factura */}
      <path d="M304 214C336 214 352 196 378 196" fill="none" stroke={c.marca} strokeWidth="3" strokeLinecap="round" strokeDasharray="2 9" />
      <path d="M372 188l10 8-10 8" fill="none" stroke={c.marca} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

      {/* La factura: cuota del agente, Meta y total */}
      <rect x="398" y="72" width="270" height="292" rx="20" fill={c.panel} stroke={c.linea} strokeWidth="2" />
      <rect x="398" y="72" width="270" height="52" rx="20" fill={c.marca} />
      <rect x="398" y="104" width="270" height="20" fill={c.marca} />
      <rect x="420" y="92" width="96" height="8" rx="4" fill="#FFFFFF" opacity="0.92" />
      <rect x="590" y="92" width="56" height="8" rx="4" fill="#FFFFFF" opacity="0.6" />
      {filas.map((f) => (
        <g key={f.y}>
          <rect x="420" y={f.y} width="40" height="40" rx="11" fill={c.marcaSuave} />
          <Trazo x={428} y={f.y + 8} escala={1} color={c.marca} grosor={1.9}>{f.icono}</Trazo>
          <rect x="474" y={f.y + 9} width={f.barra} height="8" rx="4" fill={c.tinta} opacity="0.85" />
          <rect x="474" y={f.y + 24} width={f.barra - 34} height="6" rx="3" fill={c.suave} opacity="0.7" />
          <rect x={646 - f.importe} y={f.y + 12} width={f.importe} height="14" rx="7" fill={c.marcaSuave} />
        </g>
      ))}
      <path d="M420 280H646" stroke={c.linea} strokeWidth="2" strokeDasharray="6 6" />
      <rect x="420" y="302" width="84" height="12" rx="6" fill={c.tinta} />
      <rect x="566" y="298" width="80" height="22" rx="11" fill={c.ok} />
      <rect x="580" y="306" width="52" height="6" rx="3" fill="#FFFFFF" opacity="0.92" />

      {/* Monedas */}
      <ellipse cx="718" cy="344" rx="40" ry="12" fill={c.marca} opacity="0.35" />
      <ellipse cx="718" cy="330" rx="40" ry="12" fill={c.marca} opacity="0.6" />
      <circle cx="718" cy="286" r="36" fill={c.marca} />
      <circle cx="718" cy="286" r="27" fill="none" stroke="#FFFFFF" strokeWidth="2" opacity="0.35" />
      <Trazo x={700} y={268} escala={1.5} color="#FFFFFF" grosor={2.2}>{ICONO_EURO}</Trazo>
    </>
  );
}

const DIBUJOS = {
  whatsapp: Whatsapp,
  llamadas: Llamadas,
  mapa: Mapa,
  chatbot: Chatbot,
  precio: Precio,
} as const;

export type IdIlustracion = keyof typeof DIBUJOS;
export const ILUSTRACIONES = Object.keys(DIBUJOS) as [IdIlustracion, ...IdIlustracion[]];

// La ilustración es decorativa: el titular del artículo ya va al lado
export function Ilustracion({
  id,
  paleta = PALETA_WEB,
  className = "",
  ancho,
  alto,
}: {
  id: IdIlustracion;
  paleta?: Paleta;
  className?: string;
  ancho?: number;
  alto?: number;
}) {
  const Dibujo = DIBUJOS[id];
  return (
    <svg
      viewBox="0 0 800 420"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
      className={className}
      width={ancho}
      height={alto}
    >
      <Dibujo c={paleta} />
    </svg>
  );
}
