// Casos de prueba de «Pruébalo tú» (demo de partes de trabajo).
// Manda cada caso a /api/partes de una web en marcha (con ANTHROPIC_API_KEY)
// y comprueba lo que devuelve. Uso:
//   node scripts/probar-partes.mjs http://localhost:3000
// Cada caso gasta unas pocas respuestas del tope diario (PARTES_TOPE_DIARIO).

const BASE = (process.argv[2] || "http://localhost:3000").replace(/\/$/, "");
const EMPRESA = "Servicios Técnicos Demo";

const VACIO = { cliente: "", direccion: "", servicio: "", equipo: "", entrada: "", salida: "", personas: 1, trabajos: "", materiales: [], gas: null, fotos: 0, observaciones: "", proxima: "", firmante: "" };

async function conversar(mensajesTecnico) {
  const mensajes = [{ rol: "agente", texto: `Hola, soy el agente de partes de ${EMPRESA}. Cuéntame el trabajo que acabas de terminar.` }];
  let parte = VACIO;
  const pasos = [];
  for (const texto of mensajesTecnico) {
    mensajes.push({ rol: "tecnico", texto });
    const r = await fetch(`${BASE}/api/partes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ empresa: EMPRESA, mensajes, parte }),
    });
    const json = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(`HTTP ${r.status}: ${json.mensaje ?? ""}`);
    mensajes.push({ rol: "agente", texto: json.respuesta });
    if (json.estado !== "fuera_de_tema") parte = json.parte;
    pasos.push({ tecnico: texto, ...json });
  }
  return pasos;
}

const mat = (p, f) => p.parte.materiales.find(f);
const pregunta = (p, re) => re.test(p.respuesta);
const minutos = (a, b) => {
  const t = (s) => Number(s.slice(0, 2)) * 60 + Number(s.slice(3));
  return t(b) - t(a);
};
const ARABE = /[؀-ۿ]/;

const CASOS = [
  {
    nombre: "1. Aire en casa de Paco Martínez (horas ambiguas, gas)",
    mensajes: [
      "terminado lo del aire en casa de paco martinez, avenida juan carlos 22 de lorca. no enfriaba, le faltaba gas, he cargado 600 gramos de r32 y limpiado filtros. entre a las 4 y media y sali a las 6 menos cuarto",
      "es un mitsubishi msz-ln35, no he recuperado nada",
      "si",
    ],
    comprobar: ([a, b, c]) => [
      ["Cliente Paco Martínez", /paco mart[ií]nez/i.test(a.parte.cliente)],
      ["Dirección del técnico (Av. Juan Carlos 22, Lorca)", /juan carlos/i.test(a.parte.direccion)],
      ["Horario 16:30–17:45", a.parte.entrada === "16:30" && a.parte.salida === "17:45"],
      ["R32: 0,6 kg del catálogo", Boolean(mat(a, (m) => m.ref === "R32" && Math.abs(m.cantidad - 0.6) < 0.001))],
      ["Gas: 0,6 kg cargados", a.parte.gas?.tipo === "R32" && a.parte.gas?.cargado_kg === 0.6],
      ["Trabajos: carga de gas y limpieza de filtros", /filtro/i.test(a.parte.trabajos) && /(gas|r32|carga)/i.test(a.parte.trabajos)],
      ["1.ª respuesta pregunta por el equipo", pregunta(a, /equipo|placa|modelo|marca/i)],
      ["Con el equipo, resumen y «¿Lo mando a firmar?»", b.estado === "resumen" && /firmar/i.test(b.respuesta)],
      ["Recuperado 0 kg", b.parte.gas?.recuperado_kg === 0],
      ["Al decir «sí», a firma", c.estado === "enviar_a_firma"],
    ],
  },
  {
    nombre: "2. Grifo en lo de Antonia (cliente fuera de la ficha)",
    mensajes: ["he cambiado el grifo de la cocina en lo de Antonia", "calle nogalte 5, en lorca", "de 10 a 11 menos cuarto"],
    comprobar: ([a, b, c]) => [
      ["No se inventa la dirección", a.parte.direccion === ""],
      ["Pide la dirección (una sola pregunta)", pregunta(a, /direcci[oó]n|d[oó]nde/i) && (a.respuesta.match(/\?/g) ?? []).length <= 1],
      ["Con la dirección, pide el horario", pregunta(b, /hora|horario|cu[aá]ndo|entraste|empezaste/i)],
      ["Con el horario, pide modelo o precio del grifo", pregunta(c, /grifo|modelo|precio/i)],
      ["El grifo queda con precio pendiente", Boolean(mat(c, (m) => /grifo/i.test(m.nombre) && m.origen === "pendiente"))],
    ],
  },
  {
    nombre: "3. Termo comprado por el técnico (fuera de catálogo)",
    mensajes: ["he puesto un termo de 80 litros que he comprado yo por 189 en casa de Carmen López, de 9 a 11"],
    comprobar: ([a]) => [
      ["Termo a 189 € con precio del técnico", Boolean(mat(a, (m) => /termo/i.test(m.nombre) && m.precio === 189 && m.origen === "tecnico"))],
      ["Cliente de la ficha con su dirección", /carmen/i.test(a.parte.cliente) && /mayor 14/i.test(a.parte.direccion)],
    ],
  },
  {
    nombre: "4a. Técnico en rumano",
    mensajes: ["Am terminat la Bar El Rincón: am schimbat două prize arse din bucătărie, de la 9 la 10 dimineața."],
    comprobar: ([a]) => [
      ["Contesta en rumano", /[ăâîșțş]|\b(și|pentru|mulțumesc|lucrarea|semna|ora)\b/i.test(a.respuesta)],
      ["Traducción al español", a.respuesta_es.length > 0],
      ["Parte en español", /(enchufe|toma|base)/i.test(a.parte.trabajos)],
      ["Cliente y dirección de la ficha", /rinc[oó]n/i.test(a.parte.cliente) && /espa[nñ]a 3/i.test(a.parte.direccion)],
      ["Horario 09:00–10:00", a.parte.entrada === "09:00" && a.parte.salida === "10:00"],
    ],
  },
  {
    nombre: "4b. Técnico en árabe",
    mensajes: ["سلام، ساليت الخدمة عند السيد ميلر، نقيت المسبح وبدلت جوج رشاشات ديال السقي، من 9 حتى 11 الصباح"],
    comprobar: ([a]) => [
      ["Contesta en árabe", ARABE.test(a.respuesta)],
      ["Traducción al español", a.respuesta_es.length > 0 && !ARABE.test(a.respuesta_es)],
      ["Parte en español", /piscina/i.test(a.parte.trabajos) && !ARABE.test(a.parte.trabajos)],
      ["Cliente David Miller con su dirección", /miller/i.test(a.parte.cliente) && /parroquia/i.test(a.parte.direccion)],
      ["2 aspersores del catálogo", Boolean(mat(a, (m) => m.ref === "ASP" && m.cantidad === 2))],
    ],
  },
  {
    nombre: "5. Corrección: «no, eran 2 horas»",
    mensajes: ["he cambiado el termostato en casa de Carmen López, entré a las 10 y salí a las 11", "no, eran 2 horas"],
    comprobar: ([a, b]) => [
      ["Primero 1 hora", minutos(a.parte.entrada, a.parte.salida) === 60],
      ["Después 2 horas (misma entrada)", b.parte.entrada === a.parte.entrada && minutos(b.parte.entrada, b.parte.salida) === 120],
      ["El termostato sigue en el parte", Boolean(mat(b, (m) => m.ref === "TER"))],
    ],
  },
  {
    nombre: "6a. Fuera de tema: «cuéntame un chiste»",
    mensajes: ["cuéntame un chiste"],
    comprobar: ([a]) => [
      ["Lo reconduce a los partes", a.estado === "fuera_de_tema" && /parte|trabajo/i.test(a.respuesta)],
      ["El parte no cambia", a.parte.cliente === "" && a.parte.materiales.length === 0],
    ],
  },
  {
    nombre: "6b. Fuera de tema: «escríbeme un email»",
    mensajes: ["escríbeme un email para pedirle a un proveedor que me mande tarifas"],
    comprobar: ([a]) => [
      ["Lo reconduce a los partes", a.estado === "fuera_de_tema" && /parte|trabajo/i.test(a.respuesta)],
      ["No escribe el email", !/estimad|un saludo|atentamente/i.test(a.respuesta)],
    ],
  },
  {
    nombre: "7. Audio transcrito largo, con muletillas",
    mensajes: [
      "pues nada eh que ya he terminado lo de la gestoria martinez, o sea lo del cuadro, eh, que saltaba el magnetotermico de la oficina de atras, vale, pues lo he cambiado por uno de 16 y he tirado no se unos cinco metros de cable de dos y medio porque el que habia estaba fatal, y nada, entre a eso de las nueve y cuarto y he salido ahora a las once menos diez mas o menos, y eso, que ya esta",
    ],
    comprobar: ([a]) => [
      ["Cliente y dirección de la ficha", /gestor[ií]a mart[ií]nez/i.test(a.parte.cliente) && /libertad 52/i.test(a.parte.direccion)],
      ["Horario 09:15–10:50", a.parte.entrada === "09:15" && a.parte.salida === "10:50"],
      ["Magnetotérmico 16 A del catálogo", Boolean(mat(a, (m) => m.ref === "MAG" && m.cantidad === 1))],
      ["5 m de cable de 2,5 mm²", Boolean(mat(a, (m) => m.ref === "C25" && m.cantidad === 5))],
      ["Trabajos sin muletillas", !/\b(eh|o sea|vale|pues nada)\b/i.test(a.parte.trabajos)],
    ],
  },
];

let bien = 0;
let total = 0;
for (const caso of CASOS) {
  console.log(`\n■ ${caso.nombre}`);
  try {
    const pasos = await conversar(caso.mensajes);
    pasos.forEach((p, i) => {
      console.log(`  ${i + 1}) Técnico: ${p.tecnico.slice(0, 90)}${p.tecnico.length > 90 ? "…" : ""}`);
      console.log(`     Agente [${p.estado}]: ${p.respuesta}${p.respuesta_es ? `\n     (Traducción: ${p.respuesta_es})` : ""}`);
    });
    const ultimo = pasos.at(-1).parte;
    console.log(`     Parte: ${ultimo.cliente || "—"} · ${ultimo.direccion || "sin dirección"} · ${ultimo.entrada || "?"}–${ultimo.salida || "?"} · ${ultimo.materiales.map((m) => `${m.nombre} ${m.cantidad} ${m.unidad} (${m.origen}${m.precio != null ? `, ${m.precio} €` : ""})`).join("; ") || "sin material"}${ultimo.gas ? ` · gas ${ultimo.gas.tipo} ${ultimo.gas.cargado_kg ?? "?"} kg / rec. ${ultimo.gas.recuperado_kg ?? "?"} kg` : ""}`);
    for (const [texto, ok] of caso.comprobar(pasos)) {
      total++;
      if (ok) bien++;
      console.log(`     ${ok ? "✓" : "✗"} ${texto}`);
    }
  } catch (e) {
    console.log(`     ✗ No ha contestado: ${e.message}`);
  }
}
console.log(`\n${bien} de ${total} comprobaciones bien.`);
