import { TAMANO_IMAGEN, imagenSencilla } from "@/lib/marca/imagenes";

export const alt = "Aviso legal — Scila AI";
export const size = TAMANO_IMAGEN;
export const contentType = "image/png";

export default function Imagen() {
  return imagenSencilla("Aviso legal");
}
