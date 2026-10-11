import { TAMANO_IMAGEN, imagenPrincipal } from "@/lib/marca/imagenes";

export const alt =
  "Scila AI — Tu empresa tiene un potencial que aún no está aprovechando.";
export const size = TAMANO_IMAGEN;
export const contentType = "image/png";

export default function Imagen() {
  return imagenPrincipal();
}
