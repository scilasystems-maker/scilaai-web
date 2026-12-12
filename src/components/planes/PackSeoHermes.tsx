"use client";

import { useState } from "react";
import { Icono } from "@/components/ui/Icono";
import { PLANES_HERMES } from "@/content/hermes";
import { DESCUENTO_PACK_HERMES, PLANES_SEO } from "@/content/seo";
import { enlaceWhatsApp } from "@/lib/sitio";
import { decimal, entero } from "@/lib/formato";

const eur = (n: number) => (Number.isInteger(n) ? entero(n) : decimal(n));

export function PackSeoHermes() {
  const [seo, setSeo] = useState(1);
  const [hermes, setHermes] = useState(1);
  const s = PLANES_SEO[seo];
  const h = PLANES_HERMES[hermes];
  const mes = s.precio + h.precioMes;
  const anio = mes * 12;
  const conDescuento = anio * (1 - DESCUENTO_PACK_HERMES / 100);

  return (
    <div className="rounded-[1.5rem] bg-raised p-6 text-ink md:p-8">
      <fieldset>
        <legend className="text-sm font-semibold">Tu plan SEO</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {PLANES_SEO.map((p, i) => (
            <button key={p.id} type="button" aria-pressed={seo === i} onClick={() => setSeo(i)} className="rounded-full border border-line px-3 py-1.5 text-sm font-medium aria-pressed:border-brand aria-pressed:bg-brand aria-pressed:text-white dark:aria-pressed:text-night">
              {p.corto} · {p.precio} €
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset className="mt-5">
        <legend className="text-sm font-semibold">Tu plan de Hermes</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {PLANES_HERMES.map((p, i) => (
            <button key={p.id} type="button" aria-pressed={hermes === i} onClick={() => setHermes(i)} className="rounded-full border border-line px-3 py-1.5 text-sm font-medium aria-pressed:border-brand aria-pressed:bg-brand aria-pressed:text-white dark:aria-pressed:text-night">
              {p.nombre.replace("Hermes ", "")} · {p.precioMes} €
            </button>
          ))}
        </div>
      </fieldset>
      <dl className="mt-6 divide-y divide-line border-y border-line text-[0.95rem]" aria-live="polite">
        <div className="flex justify-between py-2.5"><dt className="text-muted">Al mes, los dos</dt><dd className="num font-medium">{eur(mes)} €</dd></div>
        <div className="flex justify-between py-2.5"><dt className="text-muted">12 meses pagando mes a mes</dt><dd className="num font-medium">{eur(anio)} €</dd></div>
        <div className="flex justify-between py-2.5"><dt className="font-semibold">Pagando el año por adelantado</dt><dd className="num font-semibold">{eur(conDescuento)} €</dd></div>
        <div className="flex justify-between py-2.5"><dt className="text-ok">Te ahorras</dt><dd className="num font-semibold text-ok">{eur(anio - conDescuento)} €</dd></div>
      </dl>
      <a href={enlaceWhatsApp(`Hola, quiero el pack ${s.nombre} + ${h.nombre} pagando el año.`)} target="_blank" rel="noopener" className="boton boton-principal mt-6 w-full">
        <Icono nombre="whatsapp" />
        Quiero el pack
      </a>
      <p className="mt-4 text-sm text-muted">
        Precios sin IVA. Descuento del {DESCUENTO_PACK_HERMES} % sobre las cuotas al pagar 12 meses por adelantado. La puesta en marcha de Hermes va aparte: gratis si la configuras tú, 149 € si te la dejamos montada.
      </p>
    </div>
  );
}
