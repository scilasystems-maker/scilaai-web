"""Graba los vídeos del carrusel «Hecho para tu sector» de la portada.

Cada escena es una página HTML de 1600×1000 (el vídeo final sale a 1280×800) con una función render(t) que
dibuja el instante t (en segundos). Este script la recorre a 30 imágenes por
segundo durante 9 s, la convierte en MP4 con ffmpeg y guarda la imagen fija
(el final de la escena) en WebP. Todo va a public/videos/sectores/.

Uso (desde la raíz del repo):
    python3 scripts/videos-sectores/grabar.py                 # las siete
    python3 scripts/videos-sectores/grabar.py cocinas         # solo una

Necesita: Python con playwright, Pillow, ffmpeg y Google Chrome
(CHROME=/ruta/al/chrome si no está en /usr/bin/google-chrome).
"""

import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

from PIL import Image
from playwright.sync_api import sync_playwright

FPS = 30
DURACION = 9.0  # igual que intervalo={9000} del carrusel en src/app/page.tsx
FOTO_FIJA = 8.3  # instante de la imagen fija (antes de que la escena se vacíe)
ANCHO = 1280  # ancho final del vídeo y de la imagen fija (se dibuja a 1600 y se reduce)

AQUI = Path(__file__).resolve().parent
ESCENAS = AQUI / "escenas"
SALIDA = AQUI.parent.parent / "public" / "videos" / "sectores"
# El edificio es 3D y la cámara se mueve un poco: cambia todo en cada imagen y
# pesa más; con algo más de compresión queda parecido a los otros.
CRF = {"edificio-de-agentes": 28}
TODAS = [
    "edificio-de-agentes",
    "analista-de-negocio",
    "ia-para-restaurantes",
    "cocinas",
    "fichaje-y-nominas",
    "control-de-palets",
    "partes-de-trabajo",
]


def grabar(navegador, nombre: str) -> None:
    trabajo = Path(tempfile.mkdtemp(prefix=f"video-{nombre}-"))
    try:
        pagina = navegador.new_page(viewport={"width": 1600, "height": 1000})
        errores: list[str] = []
        pagina.on("pageerror", lambda e: errores.append(str(e)))
        pagina.goto((ESCENAS / f"{nombre}.html").as_uri())
        pagina.wait_for_timeout(700)
        pagina.evaluate("document.fonts.ready")
        for i in range(int(FPS * DURACION)):
            pagina.evaluate(f"render({i / FPS})")
            pagina.screenshot(path=str(trabajo / f"f{i:04d}.jpg"), type="jpeg", quality=92)
        pagina.evaluate(f"render({FOTO_FIJA})")
        pagina.screenshot(path=str(trabajo / "fija.png"))
        pagina.close()
        if errores:
            raise RuntimeError(f"{nombre}: errores en la escena: {errores}")

        SALIDA.mkdir(parents=True, exist_ok=True)
        temporal = trabajo / f"{nombre}.mp4"  # termina en .mp4; se mueve al acabar bien
        subprocess.run(
            [
                "ffmpeg", "-y", "-loglevel", "error",
                "-framerate", str(FPS), "-i", str(trabajo / "f%04d.jpg"),
                # en la web se ven a 620 px como mucho: 1280 sigue nítido en pantallas retina
                "-vf", f"scale={ANCHO}:-2:flags=lanczos",
                "-c:v", "libx264", "-crf", str(CRF.get(nombre, 24)), "-preset", "veryfast",
                "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-an",
                str(temporal),
            ],
            check=True,
        )
        shutil.move(str(temporal), SALIDA / f"{nombre}.mp4")
        fija = Image.open(trabajo / "fija.png").convert("RGB")
        fija = fija.resize((ANCHO, ANCHO * fija.height // fija.width), Image.LANCZOS)
        fija.save(SALIDA / f"{nombre}.webp", "WEBP", quality=80)
        print("ok", nombre)
    finally:
        shutil.rmtree(trabajo, ignore_errors=True)


def main() -> None:
    nombres = sys.argv[1:] or TODAS
    desconocidos = [n for n in nombres if n not in TODAS]
    if desconocidos:
        sys.exit(f"Escenas desconocidas: {desconocidos}. Hay: {TODAS}")
    with sync_playwright() as p:
        navegador = p.chromium.launch(
            executable_path=os.environ.get("CHROME", "/usr/bin/google-chrome"),
            # WebGL sin tarjeta gráfica (la escena del edificio usa three.js)
            args=["--allow-file-access-from-files", "--enable-unsafe-swiftshader", "--use-angle=swiftshader"],
        )
        for nombre in nombres:
            grabar(navegador, nombre)
        navegador.close()


if __name__ == "__main__":
    main()
