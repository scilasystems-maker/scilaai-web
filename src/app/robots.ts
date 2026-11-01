import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { HOST_SITIO, URL_SITIO } from "@/lib/sitio";

// Leer el host hace que se genere en cada petición, no al compilar: el mismo
// contenedor sirve el dominio real y el de pruebas
export default async function robots(): Promise<MetadataRoute.Robots> {
  const cabeceras = await headers();
  const host = cabeceras.get("host")?.split(":")[0].toLowerCase();

  // Mismo criterio que el noindex de next.config.ts. www no llega hasta aquí:
  // lo redirige antes next.config.ts
  if (host !== HOST_SITIO) {
    return { rules: { userAgent: "*", disallow: "/" } };
  }

  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: `${URL_SITIO}/sitemap.xml`,
    host: URL_SITIO,
  };
}
