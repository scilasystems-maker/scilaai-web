import type { MetadataRoute } from "next";
import { URL_SITIO } from "@/lib/sitio";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${URL_SITIO}/`, changeFrequency: "monthly", priority: 1 },
    // Demo del edificio de agentes (HTML independiente en public/)
    { url: `${URL_SITIO}/edificio-de-agentes`, changeFrequency: "monthly", priority: 0.7 },
    // IA para restaurantes: demo del restaurante inteligente (HTML independiente en public/)
    { url: `${URL_SITIO}/ia-para-restaurantes`, changeFrequency: "monthly", priority: 0.8 },
    // Demo para estudios y tiendas de cocinas (HTML independiente en public/)
    { url: `${URL_SITIO}/cocinas`, changeFrequency: "monthly", priority: 0.8 },
    // Páginas de servicio (HTML independiente en public/)
    { url: `${URL_SITIO}/optimizacion-de-procesos-con-ia`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${URL_SITIO}/ia-para-concesionarios`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${URL_SITIO}/agente-whatsapp-ia`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${URL_SITIO}/posicionamiento-seo`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${URL_SITIO}/gestion-de-redes-sociales`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${URL_SITIO}/paginas-web-3d`, changeFrequency: "monthly", priority: 0.9 },
    // Demo de fichajes, cuadrantes y nóminas (HTML independiente en public/)
    { url: `${URL_SITIO}/fichaje-y-nominas`, changeFrequency: "monthly", priority: 0.7 },
    {
      url: `${URL_SITIO}/privacidad`,
      changeFrequency: "yearly",
      priority: 0.3,
      alternates: { languages: { en: `${URL_SITIO}/en/privacy` } },
    },
    {
      url: `${URL_SITIO}/en/privacy`,
      changeFrequency: "yearly",
      priority: 0.3,
      alternates: { languages: { es: `${URL_SITIO}/privacidad` } },
    },
    { url: `${URL_SITIO}/aviso-legal`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${URL_SITIO}/cookies`, changeFrequency: "yearly", priority: 0.3 },
  ];
}
