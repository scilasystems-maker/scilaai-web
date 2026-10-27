import { entraSale, sat } from "./curvas";
import type { Accion, Agenda, Campo, Linea, Texto } from "./escenarios/tipos";
import { iconoSvg, type Icono } from "./iconos";
import { elemento, pintarTexto, type Motor, type Pieza } from "./motor";

// Intérprete de las acciones de los escenarios: cada una construye o cambia
// piezas de la escena con las primitivas del motor. El contenido llega de
// los datos; aquí solo están la forma y el movimiento de cada pieza. El
// texto (también el del visitante) se escribe siempre como texto.

function conIcono(clases: string, icono: Icono, texto: Texto) {
  const el = elemento("span", clases);
  el.innerHTML = iconoSvg(icono);
  el.append(pintarTexto(elemento("span"), texto));
  return el;
}

function tituloEtiqueta(icono: Icono, titulo: string, tono?: "ok" | "falta") {
  return conIcono(tono ? `et-tit ${tono}` : "et-tit", icono, titulo);
}

function fila(texto: Texto, icono?: Icono, falta?: boolean) {
  const clases = falta ? "fila-an falta" : "fila-an";
  if (!icono) return pintarTexto(elemento("span", clases), texto);
  const el = elemento("span", clases);
  el.innerHTML = iconoSvg(icono);
  return pintarTexto(el, texto);
}

function linea(l: Linea) {
  return "fila" in l ? fila(l.fila, l.icono) : pintarTexto(elemento("span"), l.texto);
}

const okMini = () => {
  const el = elemento("span", "ok-mini");
  el.innerHTML = iconoSvg("visto");
  return el;
};

// Burbuja de conversación: puntos de «escribiendo», texto y hora
function burbuja(m: Motor, id: string, clase: "cliente" | "ia" | "equipo", texto: Texto, opc: { hora?: string; quien?: string; adjunto?: string }) {
  const p = m.crear(id, `burbuja ${clase}`);
  const puntos = elemento("span", "puntos");
  puntos.append(elemento("i"), elemento("i"), elemento("i"));
  const txt = elemento("span", "txt");
  if (opc.quien) txt.append(elemento("span", "quien", opc.quien));
  pintarTexto(txt, texto);
  p.el.append(puntos, txt);
  if (opc.hora) p.el.append(elemento("time", "", opc.hora));
  if (opc.adjunto) p.el.append(conIcono("adjunto extra", "documento", opc.adjunto));
  p.el.style.maxWidth = `${Math.min(340, m.zona.w * 0.84)}px`;
  return p;
}

// Agenda de la semana dibujada con líneas de luz
function calendario(m: Motor, id: string, agenda: Agenda, y: number, columnaBanda: number) {
  const z = m.zona;
  const cw = Math.min(z.w, 440);
  const filas = agenda.horas.length;
  const cab = 36;
  const fh = m.movil ? 38 : 44;
  const lab = 44;
  const ch = cab + filas * fh;
  const colW = (cw - lab) / agenda.dias.length;
  let html = `<svg class="rejilla" viewBox="0 0 ${cw} ${ch}">`;
  for (let r = 0; r <= filas; r++) html += `<line x1="${lab}" y1="${cab + r * fh}" x2="${cw}" y2="${cab + r * fh}"/>`;
  for (let c = 0; c <= agenda.dias.length; c++) html += `<line x1="${lab + c * colW}" y1="${cab}" x2="${lab + c * colW}" y2="${ch}"/>`;
  html += `</svg><span class="banda" style="left:${lab + columnaBanda * colW}px;top:0;width:${colW}px;height:${ch}px"></span>`;
  const p = m.crear(id, "calendario", cw);
  p.el.style.height = `${ch}px`;
  p.el.innerHTML = html;
  agenda.dias.forEach(([dia, numero], i) => {
    const el = elemento("span", "cal-dia", dia);
    el.append(elemento("b", "", `${numero}`));
    Object.assign(el.style, { left: `${lab + i * colW}px`, top: "0", width: `${colW}px` });
    p.el.append(el);
  });
  agenda.horas.forEach((hora, r) => {
    const el = elemento("span", "cal-hora", hora);
    Object.assign(el.style, { left: "0", top: `${cab + r * fh + fh / 2 - 8}px`, width: `${lab - 8}px` });
    p.el.append(el);
  });
  agenda.dias.forEach((_, d) =>
    agenda.horas.forEach((__, r) => {
      const el = elemento("span", agenda.ocupadas[d][r] ? "franja ocupada" : "franja");
      el.dataset.d = `${d}`;
      el.dataset.r = `${r}`;
      Object.assign(el.style, {
        left: `${lab + d * colW + 3}px`,
        top: `${cab + r * fh + 3}px`,
        width: `${colW - 6}px`,
        height: `${fh - 6}px`,
      });
      p.el.append(el);
    }),
  );
  m.poner(p, z.x, y, 1);
  // Las líneas se despliegan como luz hasta formar la cuadrícula
  const lineas = [...p.el.querySelectorAll("line")].map((ln) => {
    const largo = ln.getTotalLength();
    ln.style.strokeDasharray = `${largo}`;
    ln.style.strokeDashoffset = `${largo}`;
    return [ln, largo] as const;
  });
  m.tw(1.6, (t) =>
    lineas.forEach(([ln, largo], i) => {
      ln.style.strokeDashoffset = `${largo * (1 - entraSale(sat((t * 1.6 - i * 0.07) / 0.8)))}`;
    }),
  );
}

const franja = (cal: Pieza | null, d: number, r: number) =>
  cal?.el.querySelector<HTMLElement>(`.franja[data-d="${d}"][data-r="${r}"]`) ?? null;

const dato = (hoja: Pieza | null, campo: Campo) =>
  hoja?.el.querySelector<HTMLElement>(`[data-c="${campo}"]`) ?? null;

function estadoFicha(ficha: Pieza | null, k: number) {
  ficha?.el.querySelectorAll(".estados span").forEach((s, i) => {
    s.classList.toggle("hecho", i < k);
    s.classList.toggle("actual", i === k);
  });
}

export function interpretar(m: Motor, a: Accion) {
  const z = m.zona;
  switch (a.hacer) {
    // ---------------- Conversación ----------------
    case "mensaje": {
      const p = burbuja(m, a.id, "cliente", a.texto, a);
      const pos = m.enChat(p, "izq");
      m.aparecer(p, pos.x, pos.y);
      m.tw(1.0, (k) => k >= 1 && m.vincular(a.id, a.ancla ?? "a", p));
      break;
    }
    case "respuesta": {
      // La respuesta surge del nodo, viaja a la conversación mostrando que
      // escribe y después se escribe el texto
      const p = burbuja(m, a.id, "ia", a.texto, a);
      p.el.style.width = `${p.ancho}px`;
      p.el.style.height = `${p.alto}px`;
      const txt = p.el.querySelector<HTMLElement>(".txt")!;
      txt.textContent = "";
      p.el.classList.add("pensando-b");
      const pos = m.enChat(p, "der");
      m.brotar(p, a.nodo, pos.x, pos.y, 1.3);
      m.vincular(a.id, a.nodo, p);
      const dur = a.escritura ?? 1.3;
      m.tw(1.4, (k) => {
        if (k < 1) return;
        p.el.classList.remove("pensando-b");
        m.escribir(txt, a.texto, dur);
        m.tw(dur, (q) => q >= 1 && p.el.querySelectorAll(".extra").forEach((e) => e.classList.add("ver")));
      });
      break;
    }
    case "equipo": {
      const p = burbuja(m, a.id, "equipo", a.texto, a);
      const pos = m.enChat(p, "der");
      m.aparecer(p, pos.x, pos.y);
      m.vincular(a.id, a.nodo, p);
      break;
    }
    case "unirse": {
      const p = m.crear(a.id, "aviso-n");
      p.el.append(...conIcono("", a.icono, a.texto).childNodes);
      const pos = m.enChat(p, "izq");
      m.aparecer(p, z.x + (z.w - p.ancho) / 2, pos.y);
      m.vincular(a.id, a.nodo, p);
      break;
    }
    case "chatBajo": {
      const p = m.pieza(a.de);
      if (p) m.chatY = p.y + p.alto + a.separacion;
      break;
    }

    // ---------------- Indicaciones ----------------
    case "etiqueta":
      m.etiqueta(a.nodo, a.id, a.pensando ? "pensando" : "", (el) => {
        el.append(tituloEtiqueta(a.icono, a.titulo, a.tono));
        if (a.chips) el.append(elemento("span", "chips"));
        for (const l of a.lineas ?? []) el.append(linea(l));
      });
      break;
    case "concluir": {
      const p = m.pieza(a.id);
      if (!p) break;
      p.el.classList.remove("pensando");
      const titulo = p.el.querySelector(".et-tit > span");
      if (titulo) titulo.textContent = a.titulo;
      m.meter(p.el, fila(a.fila));
      break;
    }
    case "fila": {
      const p = m.pieza(a.en);
      if (p) m.meter(p.el, fila(a.texto, a.icono, a.falta));
      break;
    }
    case "marcar": {
      const marcas = [...(m.pieza(a.en)?.el.querySelectorAll("mark") ?? [])];
      for (const marca of a.marca === undefined ? marcas : [marcas[a.marca]]) marca?.classList.remove("apagado");
      break;
    }
    case "chip": {
      const origen = m.pieza(a.desde)?.el.querySelectorAll<HTMLElement>("mark")[a.marca];
      const destino = m.pieza(a.en);
      if (!origen || !destino) break;
      m.volarTexto(origen, () => ({ x: destino.x + a.dx, y: destino.y + 20 }), a.texto, 1.1, () => {
        const chips = destino.el.querySelector<HTMLElement>(".chips");
        if (chips) m.meter(chips, conIcono("ia-chip", a.icono, a.texto));
      });
      break;
    }

    // ---------------- Comunes ----------------
    case "pasado":
      for (const id of a.ids) m.pieza(id)?.el.classList.add("pasado");
      break;
    case "desvanecer": {
      const p = m.pieza(a.id);
      if (p) m.desvanecer(p, a.dur ?? 0.9);
      break;
    }
    case "vincular":
      m.vincular(a.id, a.nodo, a.con ? m.pieza(a.con) : null, a.fijo);
      break;
    case "apagar":
      m.apagar(a.vinculos);
      break;
    case "iluminar":
      m.iluminar();
      break;

    // ---------------- Agenda ----------------
    case "calendario": {
      const base = m.pieza(a.bajoDe);
      calendario(m, a.id, a.agenda, base ? base.y + base.alto + a.separacion : z.y, a.banda);
      break;
    }
    case "rotular":
      m.pieza(a.en)?.el.classList.add("etiquetado");
      break;
    case "banda":
      m.pieza(a.en)?.el.querySelector(".banda")?.classList.toggle("ver", a.ver);
      break;
    case "franja": {
      const f = franja(m.pieza(a.en), a.dia, a.hora);
      if (a.quitar) f?.classList.remove(...a.quitar);
      if (a.poner) f?.classList.add(...a.poner);
      break;
    }
    case "cita": {
      const f = franja(m.pieza(a.en), a.dia, a.hora);
      if (!f) break;
      f.classList.remove("eligiendo", "libre");
      f.classList.add("cita");
      f.replaceChildren(elemento("b", "", a.servicio), a.horaTexto);
      break;
    }
    case "confirmacion": {
      const p = m.crear(a.id, "confirmacion");
      const sello = elemento("span", "sello");
      sello.innerHTML = iconoSvg("visto");
      const texto = elemento("div");
      texto.append(elemento("b", "", a.titulo), conIcono("", "calendario", a.cuando), elemento("small", "", a.nota));
      p.el.append(sello, texto);
      const cal = a.desde ? m.pieza(a.desde.calendario) : null;
      const f = a.desde ? franja(cal, a.desde.dia, a.desde.hora) : null;
      if (cal && f) {
        // Sale de la franja reservada y se posa bajo la agenda
        m.poner(p, cal.x + f.offsetLeft, cal.y + f.offsetTop, 0, 0.55);
        m.mover(p, z.x, cal.y + cal.alto + 36, 1.5, { arco: 10 });
      } else m.aparecer(p, z.x, m.chatY + 6);
      break;
    }

    // ---------------- Oportunidad ----------------
    case "ficha": {
      const p = m.crear(a.id, "ficha-esp", Math.min(z.w, 420));
      const contacto = elemento("div", "contacto");
      const quien = elemento("div");
      quien.append(elemento("b", "", a.nombre), elemento("small", "", a.empresa));
      contacto.append(elemento("span", "ini", a.iniciales), quien);
      const estados = elemento("div", "estados");
      a.estados.forEach((estado, i) => estados.append(elemento("span", i === 0 ? "actual" : "", estado)));
      p.el.append(contacto, elemento("div", "datos-f"), estados);
      const y = z.y + z.h * (m.movil ? 0.5 : 0.47);
      m.poner(p, z.x, y + 14, 0);
      m.mover(p, z.x, y, 1.0);
      break;
    }
    case "dato": {
      const ficha = m.pieza(a.en);
      if (!ficha) break;
      const anotar = () => {
        const linea = elemento("div", "dato-linea");
        linea.append(elemento("span", "dl", a.etiqueta), elemento("span", "", a.valor));
        const datos = ficha.el.querySelector<HTMLElement>(".datos-f");
        if (datos) m.meter(datos, linea);
        if (a.estado !== undefined) estadoFicha(ficha, a.estado);
      };
      const marca = a.vuela ? m.pieza(a.vuela.desde)?.el.querySelector<HTMLElement>("mark") : null;
      if (a.vuela && marca) {
        m.volarTexto(marca, () => ({ x: ficha.x + 14, y: ficha.y + 52 }), a.vuela.texto, 1.3, anotar);
      } else anotar();
      break;
    }
    case "estado":
      estadoFicha(m.pieza(a.en), a.paso);
      break;

    // ---------------- Documento ----------------
    case "documento": {
      const ancho = m.movil ? Math.min(260, z.w * 0.72) : 250;
      const p = m.crear(a.id, "hoja", ancho);
      const campo = (c: Campo, etiqueta: string, valor: string, borroso = false) => {
        const parrafo = elemento("p");
        const el = elemento("span", "dato");
        el.dataset.c = c;
        el.append(borroso ? elemento("span", "borroso", valor) : valor);
        parrafo.append(elemento("small", "", etiqueta), el);
        return parrafo;
      };
      const cabecera = elemento("div", "hoja-cab");
      const tipo = elemento("b", "dato", a.tipo);
      tipo.dataset.c = "tipo";
      cabecera.append(elemento("span", "logo"), tipo);
      const lineas = elemento("div", "lineas");
      lineas.append(elemento("i"), elemento("i"), elemento("i"));
      p.el.append(
        cabecera,
        campo("nombre", "Emisor", a.emisor),
        campo("fecha", "Fecha", a.fecha, a.borroso),
        campo("ref", a.referencia.etiqueta, a.referencia.valor),
        lineas,
        elemento("div", "haz"),
      );
      m.entrar(p, z.x + (m.movil ? (z.w - ancho) / 2 : 12), z.y + 6, 1.8, m.movil ? 0 : -8);
      break;
    }
    case "escanear": {
      const haz = m.pieza(a.en)?.el.querySelector<HTMLElement>(".haz");
      if (!haz) break;
      m.tw(2.3, (t) => {
        haz.style.opacity = t < 1 ? "1" : "0";
        haz.style.top = `calc(${t * 100}% + ${t * 46 - 46}px)`;
      });
      break;
    }
    case "resaltarDato":
      dato(m.pieza(a.en), a.campo)?.classList.add(a.dudoso ? "dudoso" : "marcado");
      break;
    case "validarDato": {
      const f = dato(m.pieza(a.en), a.campo);
      if (f) m.meter(f, a.duda ? elemento("span", "ok-mini duda", "?") : okMini());
      break;
    }
    case "confirmarDato": {
      const f = dato(m.pieza(a.en), a.campo);
      if (!f) break;
      f.querySelector(".borroso")?.classList.remove("borroso");
      f.classList.remove("dudoso");
      f.classList.add("marcado");
      const marca = f.querySelector(".ok-mini");
      if (marca) {
        marca.classList.remove("duda");
        marca.innerHTML = iconoSvg("visto");
      }
      break;
    }
    case "extraer": {
      const hoja = m.pieza(a.en);
      const origen = dato(hoja, a.campo);
      if (!hoja || !origen) break;
      const colW = Math.min(230, z.w / 2);
      const destino = {
        x: z.x + 14 + (a.indice % 2) * colW,
        y: hoja.y + hoja.alto + (m.movil ? 26 : 44) + Math.floor(a.indice / 2) * 58,
      };
      m.volarTexto(origen, () => destino, a.valor, 1.2, () => {
        const e = m.crear(null, "extraido");
        e.el.append(elemento("small", "", a.etiqueta), elemento("span", "", a.valor));
        m.poner(e, destino.x, destino.y + 6, 0);
        m.mover(e, destino.x, destino.y, 0.5);
        // Un único vínculo une el nodo de registro con los datos extraídos
        m.vincular(a.vinculo, a.nodo, null);
      });
      break;
    }
    case "archivar": {
      const hoja = m.pieza(a.en);
      if (!hoja) break;
      hoja.el.classList.add("pasado");
      m.mover(hoja, hoja.x - 4, hoja.y + 4, 1.4, { s: 0.95, ry: hoja.ry, o: 0.6 });
      break;
    }
    case "registro": {
      const hoja = m.pieza(a.en);
      if (!hoja) break;
      const y = hoja.y + hoja.alto + (m.movil ? 26 : 44) + 2 * 58 + 6;
      const p = m.crear(null, "etiqueta");
      p.el.append(tituloEtiqueta("carpeta", a.titulo, "ok"), elemento("span", "", a.ruta));
      m.poner(p, z.x + 14, y + 8, 0);
      m.mover(p, z.x + 14, y, 0.8);
      break;
    }

    // ---------------- Revisión ----------------
    case "revision": {
      const junto = m.pieza(a.junto);
      const p = m.crear(a.id, "revision", a.ancho);
      const botones = elemento("span", "botones");
      a.botones.forEach((texto, i) => botones.append(elemento("span", i === 0 ? "bt si" : "bt", texto)));
      p.el.append(tituloEtiqueta(a.icono, a.titulo), pintarTexto(elemento("span"), a.texto), botones);
      const debajo = junto ? junto.y + junto.alto + (a.lugar === "documento" ? 24 : 20) : z.y;
      const x = m.movil
        ? z.x + (z.w - a.ancho) / 2
        : a.lugar === "documento"
          ? z.x + Math.min((junto?.ancho ?? 0) + 40, z.w - a.ancho - 10)
          : z.x + z.w - a.ancho - 20;
      const y = m.movil ? debajo : z.y + (a.lugar === "documento" ? 70 : 30);
      m.aparecer(p, x, y);
      m.vincular(a.id, a.nodo, p);
      break;
    }
    case "elegir":
      m.pieza(a.en)?.el.querySelector(".si")?.classList.add("elegido");
      break;

    // ---------------- Tarea ----------------
    case "hechas": {
      const p = m.crear(a.id, "hechas", 280);
      p.el.append(elemento("small", "", a.titulo), ...a.items.map((item) => conIcono("hecha-item", "visto", item)));
      const x = m.movil ? z.x : z.x + z.w - 290;
      const y = z.y + z.h - (m.movil ? 170 : 200);
      m.poner(p, x, y + 8, 0);
      m.mover(p, x, y, 1.0, { o: 0.9 });
      break;
    }
    case "tarea": {
      const p = m.crear(a.id, "tarea", Math.min(300, z.w));
      const cabecera = elemento("div", "tarea-cab");
      const icono = elemento("span");
      icono.innerHTML = iconoSvg(a.icono);
      const texto = elemento("div");
      texto.append(elemento("b", "", a.libre && m.tarea ? m.tarea : a.titulo), elemento("small", "", a.detalle));
      cabecera.append(icono.firstElementChild!, texto);
      if (a.estado) cabecera.append(elemento("span", "estado pend", a.estado));
      p.el.append(cabecera, elemento("div", a.revisiones ? "tarea-mas revisiones" : "tarea-mas"));
      const pos = m.junto(a.nodo, p);
      m.aparecer(p, pos.x, pos.y);
      break;
    }
    case "seguir": {
      // La tarea se desplaza junto al nodo que la trata
      const t = m.pieza(a.en);
      if (!t) break;
      const hacia = a.hacia ? m.pieza(a.hacia) : null;
      const escala = hacia ? 0.78 : 1;
      const destino = hacia
        ? { x: Math.max(z.x, hacia.x + 54 - (t.ancho * escala) / 2), y: hacia.y + hacia.alto + 14 }
        : a.arriba
          ? { x: z.x + (m.movil ? (z.w - t.ancho) / 2 : 0), y: z.y + 4 }
          : m.junto(a.nodo, t);
      m.mover(t, destino.x, destino.y, a.dur ?? 1.3, { arco: 8, s: escala });
      break;
    }
    case "pasosTarea": {
      const mas = m.pieza(a.en)?.el.querySelector<HTMLElement>(".tarea-mas");
      if (!mas) break;
      const lista = elemento("ul", "pasos-tarea");
      for (const paso of m.tarea && a.libres ? a.libres : a.pasos) {
        const li = elemento("li");
        li.append(elemento("span", "marca"), paso);
        lista.append(li);
      }
      m.meter(mas, lista);
      break;
    }
    case "estadoTarea": {
      const estado = m.pieza(a.en)?.el.querySelector(".estado");
      if (!estado) break;
      estado.className = `estado ${a.estado}`;
      estado.textContent = a.texto;
      break;
    }
    case "progreso": {
      const mas = m.pieza(a.en)?.el.querySelector<HTMLElement>(".tarea-mas");
      if (!mas) break;
      const barra = elemento("i");
      const progreso = elemento("div", "progreso");
      progreso.append(barra);
      m.meter(mas, progreso);
      m.tw(a.dur, (t) => {
        barra.style.width = `${t * 100}%`;
      });
      break;
    }
    case "marcarPaso": {
      const marca = m.pieza(a.en)?.el.querySelectorAll(".pasos-tarea li")[a.paso]?.querySelector(".marca");
      if (!marca) break;
      marca.classList.add("ok");
      marca.innerHTML = iconoSvg("visto");
      break;
    }
    case "plegar":
      m.pieza(a.en)?.el.querySelector(".pasos-tarea")?.classList.add("plegado");
      break;
    case "nota": {
      const mas = m.pieza(a.en)?.el.querySelector<HTMLElement>(".tarea-mas");
      if (mas) m.meter(mas, conIcono(a.aviso ? "nota-t aviso" : "nota-t", a.icono, a.texto));
      break;
    }
    case "aHechas": {
      const t = m.pieza(a.en);
      const hechas = m.pieza(a.hechas);
      if (t && hechas) m.mover(t, hechas.x - 14, hechas.y + hechas.alto + 6, 1.5, { s: 0.86, arco: 10 });
      break;
    }

    // ---------------- Solicitud ----------------
    case "revisada": {
      const revisiones = m.pieza(a.en)?.el.querySelector<HTMLElement>(".revisiones");
      if (!revisiones) break;
      m.meter(
        revisiones,
        a.chip
          ? conIcono("ia-chip", "chispa", a.texto)
          : conIcono(a.aviso ? "aviso" : "", a.icono ?? "visto", a.texto),
      );
      break;
    }
    case "responsables": {
      const separacion = Math.min(150, z.w / 3);
      const y = m.movil ? z.y + 200 : z.y + z.h * 0.46;
      a.lista.forEach((r, i) => {
        const p = m.crear(`${a.id}${i}`, "responsable");
        const icono = elemento("span", "ico");
        icono.innerHTML = iconoSvg(r.icono);
        p.el.append(icono, elemento("b", "", r.area), elemento("small", "", r.nombre));
        const x = z.x + i * separacion + (separacion - 108) / 2;
        m.poner(p, x, y + 16, 0, 0.9);
        m.mover(p, x, y, 0.9 + i * 0.15);
      });
      break;
    }
    case "destino":
      for (let i = 0; m.pieza(`${a.en}${i}`); i++) {
        const el = m.pieza(`${a.en}${i}`)!.el;
        el.classList.toggle("destino", i === a.indice);
        el.classList.toggle("lejos", i !== a.indice);
      }
      break;
    case "aviso": {
      const p = m.crear(a.id, "aviso-n");
      p.el.append(...conIcono("", a.icono, a.texto).childNodes);
      const cerca = a.cerca ? m.pieza(a.cerca.de) : null;
      // Junto al responsable, sin salirse de la zona (en móvil no cabe a su
      // lado)
      const x = cerca && a.cerca ? Math.max(z.x, Math.min(cerca.x + a.cerca.dx, z.x + z.w - p.ancho)) : z.x;
      if (cerca) m.brotar(p, a.nodo, x, cerca.y - 46, 1.2);
      else m.brotar(p, a.nodo, x, m.movil ? z.y + 120 : z.y + 14, 1.3);
      m.vincular(a.id, a.nodo, p);
      break;
    }
    case "cambiarTexto": {
      const p = m.pieza(a.en);
      const span = p?.el.querySelector<HTMLElement>(":scope > span");
      if (!p || !span) break;
      span.replaceChildren();
      pintarTexto(span, a.texto);
      p.el.classList.add("luz");
      break;
    }
  }
}
