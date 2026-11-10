import { TAMANO_IMAGEN, imagenPrincipal } from "@/lib/marca/imagenes";

export const alt = "Scila AI — Tú cierras. Scila sigue.";
export const size = TAMANO_IMAGEN;
export const contentType = "image/png";

export default function Imagen() {
  return imagenPrincipal();
}
