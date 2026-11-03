import { Fragment, type CSSProperties, type ReactNode } from "react";
import { AVISOS, NODOS, TAREAS, TAREAS_HOY } from "./datos";
import styles from "./Pantallas.module.css";

// Pantallas de la derecha de las tarjetas. Son solo visuales (aria-hidden): los
// pasos se leen en la lista de QueHacemos.tsx. Sus animaciones son CSS y
// empiezan cuando coreografia.ts les pone la clase `activa`.

const ICONOS = {
  correo: (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="2" y="3.5" width="12" height="9" rx="2" />
      <path d="M2.5 4.5 8 9l5.5-4.5" />
    </svg>
  ),
  ia: (
    <svg viewBox="0 0 16 16" fill="currentColor">
      <path d="M8 1.5 9.6 6.4 14.5 8 9.6 9.6 8 14.5 6.4 9.6 1.5 8 6.4 6.4z" />
    </svg>
  ),
  tabla: (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="2.5" y="2.5" width="11" height="11" rx="2" />
      <path d="M2.5 6.5h11M6.5 6.5v7" />
    </svg>
  ),
  envio: (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinejoin="round"
    >
      <path d="M14 2 7 9M14 2l-4.5 12L7 9 2 6.5z" />
    </svg>
  ),
};

const HECHO = (
  <svg
    viewBox="0 0 12 12"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M2.5 6.2 5 8.6l4.6-5" />
  </svg>
);

const retardos = (variables: Record<string, number>) => variables as CSSProperties;

function App({ clase, children }: { clase: string; children: ReactNode }) {
  return (
    <div className={`${styles.app} ${clase}`} aria-hidden="true">
      {children}
    </div>
  );
}

// «Ejemplo» va en todas: los datos son ficticios y nadie debe tomarlos por
// cifras reales
function Cabecera({
  titulo,
  estado,
  vivo,
}: {
  titulo: string;
  estado: string;
  vivo?: boolean;
}) {
  return (
    <div className={styles.cabecera}>
      <span>
        <span className={styles.puntos}>
          <i />
          <i />
          <i />
        </span>
        <span className={styles.nombre}>{titulo}</span>
        <small className={styles.ejemplo}>Ejemplo</small>
      </span>
      <b className={vivo ? `${styles.estado} ${styles.vivo}` : styles.estado}>
        {estado}
      </b>
    </div>
  );
}

// Lista de tareas con un escáner que marca las repetitivas
function Detectar() {
  const repetitivas = TAREAS.filter(({ repetitiva }) => repetitiva);
  return (
    <App clase={styles.detectar}>
      <Cabecera titulo="Tareas de la semana" estado="Analizando…" />
      <ul>
        {TAREAS.map((fila, n) => (
          <li
            key={fila.tarea}
            className={fila.repetitiva ? styles.repetitiva : undefined}
            style={retardos({ "--n": n, "--r": repetitivas.indexOf(fila) })}
          >
            <i />
            <span>{fila.tarea}</span>
            <span className={styles.horas}>{fila.horas}</span>
            <em>Repetitiva</em>
          </li>
        ))}
      </ul>
      <div className={styles.pie}>
        <span>En tareas repetitivas</span>
        <b>15 h / semana</b>
      </div>
      <div className={styles.escaner} />
    </App>
  );
}

// El flujo se monta nodo a nodo y la información empieza a bajar
function Disenar() {
  return (
    <App clase={styles.disenar}>
      <Cabecera titulo="Nuevo flujo · Pedidos" estado="Diseñando" />
      <div className={styles.flujo}>
        {NODOS.map((nodo, n) => (
          <Fragment key={nodo.texto}>
            <div
              className={
                nodo.icono === "ia" ? `${styles.nodo} ${styles.ia}` : styles.nodo
              }
              style={retardos({ "--n": n })}
            >
              <span className={styles.icono}>{ICONOS[nodo.icono]}</span>
              {nodo.texto}
              {"marca" in nodo && <b>{nodo.marca}</b>}
            </div>
            {n < NODOS.length - 1 && (
              <div className={styles.cable} style={retardos({ "--n": n })} />
            )}
          </Fragment>
        ))}
      </div>
    </App>
  );
}

// Los avisos no paran de entrar: la cinta lleva la lista dos veces para que el
// bucle no tenga costura
function Automatizar() {
  return (
    <App clase={styles.automatizar}>
      <Cabecera titulo="Actividad" estado="En marcha" vivo />
      <div className={styles.avisos}>
        <div className={styles.cinta}>
          {[...AVISOS, ...AVISOS].map(({ texto, hace }, i) => (
            <div key={i} className={styles.aviso}>
              <span className={styles.hecho}>{HECHO}</span>
              <span>{texto}</span>
              <small>{hace}</small>
            </div>
          ))}
        </div>
      </div>
      <div className={styles.contadores}>
        <div>
          {/* coreografia.ts lo cuenta desde 0 cada vez que se activa */}
          <b>{TAREAS_HOY}</b>tareas hoy
        </div>
        <div>
          <b>0</b>errores
        </div>
      </div>
    </App>
  );
}

// En el orden de PASOS
export const PANTALLAS = [Detectar, Disenar, Automatizar];
