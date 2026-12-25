# Muñeco 3D haciendo los ejercicios (prototipo)

Genera imágenes y animaciones propias de ejercicios con **el cuerpo que modeló Italo**: madera tallada, short y zapatillas negras, y los músculos trabajados en rojo. Salen en PNG sin fondo. **La app todavía no usa nada de acá.**

## Preparar el cuerpo (una vez)

Todo gratis y sin tarjeta gráfica. Necesita Python 3.13 y `pip install bpy numpy scipy` (Blender como librería).

El modelo de Italo es `muscular human 3d model.glb`, en la carpeta **Base** del Drive del equipo. **No se sube al repo**, que es público, hasta que Italo confirme su licencia; tampoco `italo.npz` ni `italo_base.npz`, que salen de él (están en `.gitignore`).

```
python3 italo.py "<ruta>/muscular human 3d model.glb"   # esqueleto, dedos y puños
python3 ropa.py                                         # músculos, short y zapatillas
```

Sin ese archivo se dibuja con `muneco.npz`, un cuerpo de reserva facetado y de dominio público. Las poses están ajustadas al de Italo.

## Dibujar

```
python3 ejercicios.py 900 16 press_banca,sentadilla <carpeta de salida>
python3 ejercicios.py 660 10 sentadilla <carpeta> 0,0.25,0.5,0.75,1
```

Son: ancho en píxeles, calidad (muestras), ejercicios, carpeta y momentos del movimiento (0 = inicio, 1 = final; si faltan, esos dos). `press_banca:125:24` prueba otra cámara (giro y altura en grados). Si una mano o un pie no alcanza su lugar, lo avisa.

## Archivos

| Archivo | Qué hace |
|---|---|
| `ejercicios.py` | una función por ejercicio: pose, equipo, músculos y cámara, para cualquier momento `k` entre 0 y 1. **Acá se agregan los nuevos** |
| `biomecanica.py`, `rangos.py` | miden los ángulos del esqueleto en cada ejercicio y los comparan con rangos, cada uno con su estudio o anotado como criterio sin estudio todavía. **Un ejercicio nuevo no se da por listo hasta que `python3 biomecanica.py <ejercicio>` termina en `BIOMECÁNICA OK`** |
| `pose.py` | mueve el cuerpo (se dice dónde van manos y pies, y brazos y piernas llegan solos) y arma barras, mancuernas, cajas y tubos |
| `escena.py` | madera, luces, cámara y encuadre 3:2 |
| `italo.py`, `ropa.py` | arman el cuerpo de Italo: `italo_base.npz` y después `italo.npz` |
| `muneco.npz` | cuerpo de reserva; lo rehacen `cuerpo.py` y `facetas.py` |

Para rehacer el de reserva: `pip download anny==0.6.2 --no-deps`, descomprimir el `.whl`, `python3 cuerpo.py <carpeta>/anny/data/mpfb2` y `python3 facetas.py 1500`.

## Licencia

- Cuerpo de Italo: **por confirmar** antes de usar estas imágenes en la app.
- Cuerpo de reserva: la malla, sus formas y sus pesos vienen de MakeHuman/MPFB2, en **CC0** (dominio público). De `anny` se toman solo esos datos, no su código.

## Por mejorar

- El borde del short queda separado de la pierna en la sentadilla profunda.
- El tono de los músculos secundarios se distingue poco del principal.
- Manos abiertas (flexiones, plancha): el modelo las trae abiertas, pero hoy solo se usan en puño.
- En 3:2 los ejercicios de pie quedan chicos en las tarjetas.
