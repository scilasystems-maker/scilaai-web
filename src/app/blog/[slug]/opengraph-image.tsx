import { notFound } from "next/navigation";
import { TEMAS, articulo, articulos } from "@/lib/blog";
import { TAMANO_IMAGEN, imagenArticulo } from "@/lib/marca/imagenes";

// Imagen para compartir de cada artículo, generada al compilar
export const alt = "Artículo del blog de Scila AI";
export const size = TAMANO_IMAGEN;
export const contentType = "image/png";
export const dynamicParams = false;

export async function generateStaticParams() {
  return (await articulos()).map((a) => ({ slug: a.slug }));
}

export default async function Imagen({ params }: { params: Promise<{ slug: string }> }) {
  const a = await articulo((await params).slug);
  if (!a) notFound();
  return imagenArticulo(a.titulo, TEMAS[a.tema].nombre, a.imagen);
}
