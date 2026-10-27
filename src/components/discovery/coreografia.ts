import { bezier, entraSale, sale, sat, suave } from "./curvas";
import type { Caja, Modo, Punto } from "./disposicion";
import { HALO, type Escena3d, type Orbe } from "./escena3d";
import type { EnlaceVivo, MapaVivo } from "./mapa";

// Coreografía de la transformación (≈ 6–7 s, no se puede saltar): la esfera
// inspira y se recoge, brotan esferas pequeñas con estela que viajan en
// curvas, dibujan las conexiones y forman los nodos; una última esfera abre
// la escena. Y la vuelta: los nodos regresan a la esfera, que renace.

// Tiempos en segundos
const T_COMP = 1.5;
const T_LIB = 1.5;
const T_BROTE = 0.45;
const T_VUELO = 1.05;
const T_ENLACE = 0.62;
const T_FUSION = 0.5;
export const DURACION_VUELTA = 2.5;

export type Escenario3d = {
  escena: Escena3d;
  mapa: MapaVivo;
  modo: Modo;
  centro: Punto;
  radio: number;
  zona: Caja;
};

type Viajero = {
  orbe: Orbe;
  tipo: "raiz" | "enlace" | "satelite" | "panel";
  lanza: number;
  dir: Punto;
  destino: Punto;
  orbita: { r: number; w: number; f: number };
  nodo?: string;
  enlace?: { vivo: EnlaceVivo; parte: number; llega: number };
};

export class Transformacion {
  private viajeros: Viajero[] = [];
  private forma: Record<string, number> = {};
  private abre = 0;
  private fin = 0;
  private abierta = false;
  private formados = new Set<string>();

  constructor(
    private e: Escenario3d,
    private abrirEscena: () => void,
  ) {
    const { escena, mapa, modo, centro } = e;
    const pila = modo === "pila";
    const nodos = mapa.disposicion!.nodos;
    escena.borrarOrbes();

    // Cuándo se forma cada nodo: el inicial, al llegar su esfera; los demás,
    // cuando la conexión que los alcanza termina de dibujarse
    const raiz = mapa.mapa.nodos.find((n) => !mapa.mapa.enlaces.some((e) => e.hasta === n.id))!;
    this.forma[raiz.id] = T_LIB + T_BROTE + T_VUELO + 0.1;
    const orden = mapa.enlaces
      .map((vivo, i) => ({ vivo, i }))
      .sort((a, b) => nodos[a.vivo.desde].nivel - nodos[b.vivo.desde].nivel);
    const salidas: Record<string, number> = {};
    const tiempos: { parte: number; llega: number }[] = [];
    for (const { vivo, i } of orden) {
      const hermano = (salidas[vivo.desde] = (salidas[vivo.desde] ?? 0) + 1) - 1;
      const parte = this.forma[vivo.desde] + hermano * 0.12;
      const llega = parte + T_ENLACE;
      tiempos[i] = { parte, llega };
      this.forma[vivo.hasta] = Math.min(this.forma[vivo.hasta] ?? Infinity, llega);
    }
    const ultimo = Math.max(...Object.values(this.forma));
    this.abre = ultimo - 0.2;
    this.fin = ultimo + 0.9;

    let k = 0;
    const lanzar = (destino: Punto, radio: number, tipo: Viajero["tipo"], extra: Partial<Viajero> = {}) => {
      const angulo = Math.atan2(destino.y - centro.y, destino.x - centro.x) + (Math.random() - 0.5) * 0.7;
      const viajero: Viajero = {
        orbe: escena.nuevoOrbe(radio, k),
        tipo,
        lanza: T_LIB + k * 0.085,
        dir: { x: Math.cos(angulo), y: Math.sin(angulo) },
        destino,
        orbita: {
          r: 16 + Math.random() * 18,
          w: (Math.random() < 0.5 ? -1 : 1) * (1 + Math.random() * 1.2),
          f: Math.random() * 6.28,
        },
        ...extra,
      };
      k++;
      this.viajeros.push(viajero);
      return viajero;
    };

    lanzar(mapa.punto(raiz.id), pila ? 11 : 15, "raiz", { nodo: raiz.id });
    mapa.enlaces.forEach((vivo, i) => {
      lanzar(mapa.punto(vivo.desde), (pila ? 6 : 9) + Math.random() * 4, "enlace", {
        enlace: { vivo, ...tiempos[i] },
      });
    });
    const satelites = pila ? 5 : 8;
    for (let s = 0; s < satelites; s++) {
      const nodo = mapa.mapa.nodos[s % mapa.mapa.nodos.length];
      lanzar(mapa.punto(nodo.id), 3 + Math.random() * 3.5, "satelite", { nodo: nodo.id });
    }
    // Una esfera viaja al lugar de la escena y la abre
    const { zona } = e;
    const panel = lanzar({ x: zona.x + zona.w / 2, y: zona.y + zona.h / 2 }, pila ? 14 : 19, "panel");
    panel.orbita.r = 7;
  }

  private formar(id: string) {
    if (this.formados.has(id)) return;
    this.formados.add(id);
    this.e.mapa.formar(id);
  }

  // Devuelve true al terminar
  actualizar(t: number) {
    const { escena, mapa, centro: c, radio: R } = this.e;
    const u = escena.uniformes;

    // 1 · La esfera «inspira»: se recoge con un temblor líquido lento y los
    // pétalos se enroscan hacia el centro
    const comp = suave(0, T_COMP, t);
    const temblor = Math.sin(t * 6.5) * 0.035 * comp * (1 - suave(T_COMP, T_COMP + 0.9, t));
    const encoge = 1 - 0.18 * entraSale(sat(t / T_COMP)) - 0.82 * suave(T_LIB, T_LIB + 1.5, t);
    escena.esferaVisible = encoge > 0.01;
    escena.escalarEsfera(R * encoge * (1 + temblor), R * encoge * (1 - temblor), R * encoge);
    u.uE.value = 0.6 * comp;
    u.uC.value = comp;
    u.uAmp.value = 0.008 + 0.04 * comp;
    escena.brilloHalo = HALO + 0.06 * comp - (HALO + 0.06) * suave(T_LIB + 0.3, T_LIB + 1.5, t);

    for (const v of this.viajeros) {
      const tl = t - v.lanza;
      if (tl < 0) {
        v.orbe.malla.visible = false;
        continue;
      }
      const base = { x: c.x + v.dir.x * R * encoge * 0.85, y: c.y + v.dir.y * R * encoge * 0.85 };
      const { r, w, f } = v.orbita;
      const anclaje = {
        x: v.destino.x + Math.cos(f + t * w) * r,
        y: v.destino.y + Math.sin(f + t * w) * r * 0.7,
      };
      let p: Punto;
      let escala = v.orbe.radio;
      // 2 · Brota de la superficie y 3 · viaja en una curva amplia
      if (tl < T_BROTE) {
        const k = sale(tl / T_BROTE);
        p = { x: base.x + v.dir.x * R * 0.25 * k, y: base.y + v.dir.y * R * 0.25 * k };
        escala = v.orbe.radio * k;
      } else if (tl < T_BROTE + T_VUELO) {
        const k = entraSale((tl - T_BROTE) / T_VUELO);
        const p0 = { x: base.x + v.dir.x * R * 0.25, y: base.y + v.dir.y * R * 0.25 };
        const control = {
          x: p0.x + v.dir.x * R * 1.1 - v.dir.y * R * 0.35,
          y: p0.y + v.dir.y * R * 1.1 + v.dir.x * R * 0.35,
        };
        p = bezier(p0, control, anclaje, k);
      } else p = anclaje;

      // 4 · Construye: recorre su conexión dibujándola y se funde en el nodo
      if (v.tipo === "enlace" && v.enlace && t >= v.enlace.parte) {
        const { vivo, parte, llega } = v.enlace;
        const k = sat((t - parte) / T_ENLACE);
        if (k < 1) {
          const desde = sat((t - parte) / 0.25);
          const punta = mapa.avance(vivo, entraSale(k));
          p = { x: anclaje.x + (punta.x - anclaje.x) * desde, y: anclaje.y + (punta.y - anclaje.y) * desde };
        } else {
          mapa.avance(vivo, 1);
          this.formar(vivo.hasta);
          mapa.mostrarRama(vivo, true);
          const kf = sat((t - llega) / T_FUSION);
          p = mapa.punto(vivo.hasta);
          escala = v.orbe.radio * (1 + 0.4 * Math.sin(kf * Math.PI)) * (1 - kf);
        }
      } else if ((v.tipo === "raiz" || v.tipo === "satelite") && v.nodo && t >= this.forma[v.nodo]) {
        const kf = sat((t - this.forma[v.nodo]) / T_FUSION);
        const n = mapa.punto(v.nodo);
        p = { x: p.x + (n.x - p.x) * sale(kf), y: p.y + (n.y - p.y) * sale(kf) };
        escala = v.orbe.radio * (1 + 0.35 * Math.sin(kf * Math.PI)) * (1 - kf);
        if (v.tipo === "raiz" && kf > 0.4) this.formar(v.nodo);
      } else if (v.tipo === "panel" && t >= this.abre) {
        // Se expande despacio y abre la escena
        const kf = sat((t - this.abre) / 0.9);
        p = v.destino;
        escala = v.orbe.radio * (1 + 2.2 * sale(kf)) * (1 - kf);
        if (!this.abierta) {
          this.abierta = true;
          this.abrirEscena();
        }
      }
      escena.moverOrbe(v.orbe, p.x, p.y, escala);
    }

    if (t <= this.fin) return false;
    escena.borrarOrbes();
    escena.esferaVisible = false;
    for (const vivo of mapa.enlaces) {
      mapa.avance(vivo, 1);
      mapa.mostrarRama(vivo, true);
    }
    for (const nodo of mapa.mapa.nodos) this.formar(nodo.id);
    if (!this.abierta) {
      this.abierta = true;
      this.abrirEscena();
    }
    return true;
  }
}

type Regreso = { orbe: Orbe; desde: Punto; retraso: number; nodo?: string };

// Vuelta a la esfera: cada nodo sale como una esfera pequeña hacia el
// centro, las conexiones se recogen y la esfera renace con un leve rebote
export class Vuelta {
  private regresos: Regreso[] = [];

  constructor(private e: Escenario3d) {
    const { escena, mapa, modo, zona } = e;
    const pila = modo === "pila";
    const nodos = mapa.disposicion!.nodos;
    escena.borrarOrbes();
    const maxNivel = mapa.disposicion!.maxNivel;
    mapa.mapa.nodos.forEach((n, i) => {
      this.regresos.push({
        orbe: escena.nuevoOrbe(pila ? 9 : 13, i),
        desde: mapa.punto(n.id),
        retraso: (maxNivel - nodos[n.id].nivel) * 0.12,
        nodo: n.id,
      });
    });
    this.regresos.push({
      orbe: escena.nuevoOrbe(pila ? 13 : 18, 1),
      desde: { x: zona.x + zona.w / 2, y: zona.y + zona.h / 2 },
      retraso: 0.2,
    });
  }

  // Devuelve true al terminar
  actualizar(t: number) {
    const { escena, mapa, centro: c, radio: R } = this.e;
    for (const r of this.regresos) {
      const k = sat((t - r.retraso) / 1.15);
      if (r.nodo && k > 0) mapa.formar(r.nodo, false);
      const control = {
        x: (r.desde.x + c.x) / 2 + (r.desde.y - c.y) * 0.3,
        y: (r.desde.y + c.y) / 2 - (r.desde.x - c.x) * 0.15,
      };
      const p = bezier(r.desde, control, c, entraSale(k));
      escena.moverOrbe(r.orbe, p.x, p.y, r.orbe.radio * Math.min(1, k * 4) * (1 - suave(0.85, 1, k)));
    }
    for (const vivo of mapa.enlaces) {
      mapa.avance(vivo, 1 - suave(0, 0.9, t));
      mapa.mostrarRama(vivo, false);
    }
    const crece = suave(0.85, 2.0, t);
    escena.esferaVisible = crece > 0.01;
    const bote = Math.sin(sat((t - 0.85) / 1.3) * Math.PI * 2.5) * 0.04 * (1 - suave(1.6, 2.3, t));
    escena.escalarEsfera(R * crece * (1 + bote), R * crece * (1 - bote), R * crece);
    const u = escena.uniformes;
    u.uE.value = 0.5 * (1 - suave(1.5, 2.4, t));
    u.uC.value = 1 - suave(1.0, 2.4, t);
    u.uAmp.value = 0.008 + 0.03 * (1 - suave(1.5, 2.4, t));
    escena.brilloHalo = HALO * crece;
    return t > DURACION_VUELTA;
  }
}
