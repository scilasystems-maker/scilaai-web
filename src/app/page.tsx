// Esqueleto provisional (Fase 0): cada sección solo tiene un título para ver
// la estructura de la página. Se diseñan una a una en las fases siguientes.
const seccion =
  "flex min-h-svh items-center justify-center border-b border-linea px-4";
const titulo = "font-display text-3xl font-semibold";

export default function Home() {
  return (
    <>
      <main>
        <section id="inicio" className={seccion}>
          <h1 className={titulo}>01 · Inicio</h1>
        </section>
        <section id="soluciones" className={seccion}>
          <h2 className={titulo}>02 · Qué hacemos</h2>
        </section>
        <section id="discovery" className={seccion}>
          <h2 className={titulo}>03 · Scila Discovery</h2>
        </section>
        <section id="contacto" className={seccion}>
          <h2 className={titulo}>04 · Contacto</h2>
        </section>
      </main>
      <footer id="pie" className="flex justify-center px-4 py-24">
        <p className={titulo}>05 · Pie</p>
      </footer>
    </>
  );
}
