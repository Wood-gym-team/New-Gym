"""Convierte la lámina aprobada (PNG/WebP sobre blanco) a PNG RGBA neutro.
Uso: python scripts/preparar_madera.py entrada.webp salida.png
Requiere Pillow. Conserva tamaño y coordenadas para las máscaras de la app.
"""
import argparse
import colorsys
from pathlib import Path
from PIL import Image

def madera(pixel):
    rojo, verde, azul, alfa = pixel
    # El dibujo tiene pigmento cálido. Su distancia al blanco mide la
    # cobertura del borde suavizado. El blanco también incluye las ranuras.
    cobertura = min(1.0, max(0.0, (max(pixel[:3]) - min(pixel[:3]) - 8) / 167))
    if cobertura == 0 or alfa == 0:
        return (0, 0, 0, 0)
    canales = [max(0, min(1, (v / 255 - 1 + cobertura) / cobertura))
               for v in (rojo, verde, azul)]
    tono, saturacion, valor = colorsys.rgb_to_hsv(*canales)
    # Lleva el coral y terracota al ámbar de la madera. Conserva la
    # variación local de luminosidad que dibuja las vetas de cada pieza.
    if tono < 0.105 or tono > 0.95:
        canales = colorsys.hsv_to_rgb(0.105, max(0.77, saturacion), valor)
    return (*[round(255 * v) for v in canales], round(alfa * cobertura))

def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("entrada", type=Path)
    cli.add_argument("salida", type=Path)
    args = cli.parse_args()
    if args.entrada.resolve() == args.salida.resolve():
        cli.error("Usa una salida distinta del original")
    with Image.open(args.entrada) as original:
        rgba = original.convert("RGBA")
    resultado = Image.new("RGBA", rgba.size)
    resultado.putdata([madera(p) for p in rgba.getdata()])
    resultado.save(args.salida, format="PNG", optimize=True)

if __name__ == "__main__":
    main()
