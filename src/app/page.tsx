import { Navegacion } from "@/components/Navegacion";
import { Portada } from "@/components/portada/Portada";

// Las secciones 02–05 siguen siendo provisionales: solo un título para ver la
// estructura de la página. Se diseñan una a una en las fases siguientes.
const seccion =
  "flex min-h-svh items-center justify-center border-b border-linea px-4";
const titulo = "font-display text-3xl font-semibold";

export default function Home() {
  return (
    <>
      <Navegacion />
      <main>
        <Portada />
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
