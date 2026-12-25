# Muñeco 3D haciendo los ejercicios (prototipo)

Genera imágenes propias de ejercicios: un muñeco de madera facetado, como el del logo, con los músculos trabajados en rojo. Salen dos cuadros por ejercicio (inicio y final), en PNG sin fondo. **La app todavía no usa nada de acá.** Muestra: `multimedia/muneco-3d/muneco-ejercicios-v1.webp`.

## Dibujar

Todo gratis y sin tarjeta gráfica. Necesita Python 3.13 y `pip install bpy numpy` (Blender como librería).

```
python3 ejercicios.py 900 12 press_banca,sentadilla <carpeta de salida>
```

Son: ancho en píxeles, calidad (muestras), ejercicios y carpeta (si falta, `salida/`, que no se versiona). `press_banca:125:24` prueba otra cámara (giro y altura en grados).

## Archivos

| Archivo | Qué hace |
|---|---|
| `muneco.npz` | el muñeco listo: malla, huesos y el músculo de cada cara |
| `ejercicios.py` | una función por ejercicio: pose, equipo, músculos y cámara. **Acá se agregan los nuevos** |
| `pose.py` | mueve el muñeco (se dice dónde van manos y pies, y brazos y piernas llegan solos) y arma barras, mancuernas, cajas y tubos |
| `escena.py` | madera, luces, cámara y encuadre 3:2 |
| `cuerpo.py`, `facetas.py` | rehacen `muneco.npz`; solo si cambia el cuerpo |

Para rehacer el cuerpo: `pip download anny==0.6.2 --no-deps`, descomprimir el `.whl`, `python3 cuerpo.py <carpeta>/anny/data/mpfb2` y `python3 facetas.py 1500`.

## Licencia

La malla base, sus formas y sus pesos vienen de MakeHuman/MPFB2, en **CC0** (dominio público): se puede usar en una app comercial. De `anny` se toman solo esos datos, no su código.

## Por mejorar

- Parecerlo más al logo: cara más lisa y planos más grandes.
- El hombro anterior casi no se pinta (6 caras) y el tono de los secundarios se distingue poco del principal.
- Manos abiertas (flexiones, plancha): hoy solo hay puños.
- En 3:2 los ejercicios de pie quedan chicos en las tarjetas.
