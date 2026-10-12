import { Estrellas } from "./Estrellas";
import styles from "./HorizonteDeLuz.module.css";
import { ParalajeRaton } from "./ParalajeRaton";

// Fondo de la portada: una nebulosa de luz púrpura recogida en un cuenco
// luminoso, bajo un cielo de estrellas. La luz y el cuenco son CSS: se ven
// desde el primer pintado y sin JavaScript. Las estrellas, un canvas ligero.
export function HorizonteDeLuz() {
  return (
    <ParalajeRaton className={styles.escena}>
      <Estrellas className={styles.estrellas} />

      <div className={styles.luz}>
        <div className={`${styles.nube} ${styles.atmosfera}`} />
        <div className={`${styles.nube} ${styles.brumaIzquierda}`} />
        <div className={`${styles.nube} ${styles.brumaDerecha}`} />
        <div className={`${styles.nube} ${styles.lobulos}`} />
        <div className={`${styles.nube} ${styles.bajoCuenco}`} />
        <div className={`${styles.nube} ${styles.nucleo}`} />
        <div className={`${styles.nube} ${styles.fuegoMagenta}`} />
        <div className={`${styles.nube} ${styles.fuegoRojo}`} />

        <div className={styles.cuenco}>
          <div className={styles.aro} />
        </div>
        <div className={`${styles.nube} ${styles.destello}`} />
      </div>
    </ParalajeRaton>
  );
}
