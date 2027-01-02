# Muñeco 3D haciendo los ejercicios

Genera imágenes y animaciones propias de ejercicios con **el cuerpo que modeló Italo**: madera tallada, short y zapatillas negras, y los músculos trabajados en rojo. Salen en PNG sin fondo y la app los muestra desde `app/mov/`. Están los 361 ejercicios del catálogo; lo que sigue está en [`PLAN.md`](PLAN.md).

## Preparar el cuerpo (una vez)

Todo gratis y sin tarjeta gráfica. Necesita Python 3.13 y `pip install bpy numpy scipy` (Blender como librería).

El modelo de Italo es `muscular human 3d model.glb`, en la carpeta **Base** del Drive del equipo. **No se sube al repo**, que es público; tampoco `italo.npz` ni `italo_base.npz`, que salen de él (están en `.gitignore`). Lo único que se publica es la forma del cuerpo de pie, en `app/muneco-3d-datos.js`: Italo está de acuerdo, según contó Franco (2026-12-26). Las animaciones sí están en `app/mov/` (Franco, 2026-12-25).

```
python3 italo.py "<ruta>/muscular human 3d model.glb"   # esqueleto, dedos y puños
python3 ropa.py                                         # músculos, short y zapatillas
```

**Versión mujer.** Sale del cuerpo de Italo, así que necesita lo anterior:

```
python3 mujer.py           # esculpe el cuerpo y lo compara con medidas de personas: tiene que terminar en MEDIDAS OK
python3 ropa.py mujer      # las mismas zonas de músculos, short ajustado, top, zapatillas y moño
```

Después, `CUERPO=mujer` delante de cualquier comando la usa a ella: `CUERPO=mujer python3 ejercicios.py 900 16 sentadilla <carpeta>`, `CUERPO=mujer python3 biomecanica.py sentadilla`. Sin eso se usa el de Italo. `mujer.npz` y `mujer_base.npz` tampoco se suben al repo: salen de su modelo. Su forma de pie, con ropa, sí se publica, en `app/muneco-3d-mujer.js`.

Si una postura no le calza (la mancuerna le toca la cadera, la mano no llega), se usa `segun(el, ella)`, de `apoyo.py`: da un valor a cada cuerpo y el de él no se toca. Después se miden los dos.

**Agregarle un ejercicio.** Hace los 25 que más hacen las mujeres; cuáles y por qué, en [`PLAN.md`](PLAN.md). Para sumar otro:

```
CUERPO=mujer python3 biomecanica.py <ejercicio>        # tiene que terminar en BIOMECÁNICA OK
CUERPO=mujer python3 ejercicios.py 480 16 <ejercicio> <carpeta> 0,0.017,0.067,0.1464,0.25,0.3706,0.5,0.6294,0.75,0.8536,0.933,0.983,1
CUERPO=mujer python3 para_app.py <carpeta> <ejercicio> # lo deja en app/mov/mujer/ y lo anota («mujer») en data/ejercicios.json
python3 ../../scripts/armar_catalogo.py
```

Sin ese archivo se dibuja con `muneco.npz`, un cuerpo de reserva facetado y de dominio público. Las poses están ajustadas al de Italo.

## Dibujar

```
python3 ejercicios.py 900 16 press_banca_barra,sentadilla <carpeta de salida>
python3 ejercicios.py 660 10 sentadilla <carpeta> 0,0.25,0.5,0.75,1
```

Son: ancho en píxeles, calidad (muestras), ejercicios, carpeta y momentos del movimiento (0 = inicio, 1 = final; si faltan, esos dos). Los nombres son los `id` de `data/ejercicios.json`. `press_banca_barra:125:24` prueba otra cámara (giro y altura en grados). Si una mano o un pie no alcanza su lugar, lo avisa.

## Archivos

| Archivo | Qué hace |
|---|---|
| `ej_*.py` (empuje, tirón, hombro, tríceps, bíceps, bisagra, sentadilla, pierna, core, abdomen, casa, banda, calistenia, cardio y nuevos) | una función por ejercicio, con el mismo nombre que su `id`: pose, equipo y cámara, para cualquier momento `k` entre 0 (inicio) y 1 (final). **Acá se agregan los nuevos** |
| `apoyo.py` | lo que comparten: bancos, respaldos, poleas, pilas de peso, manillas, direcciones de brazos y piernas. Los músculos en rojo salen de `data/ejercicios.json`; `PRECISO` los corrige donde el dato es muy general |
| `ejercicios.py` | junta todos y los dibuja. Los de `CICLO` (caminar, escaladores, bicicleta…) vuelven solos al inicio, sin rebobinar |
| `biomecanica.py`, `rangos.py` | miden el esqueleto al inicio, a la mitad y al final. Revisan que ninguna articulación pase lo que puede moverse una persona sana, que el cuerpo no se meta en el equipo ni en el suelo, y los rangos propios de cada ejercicio, con su estudio o anotados como criterio sin estudio todavía. **Un ejercicio nuevo no se da por listo hasta que `python3 biomecanica.py <ejercicio>` termina en `BIOMECÁNICA OK`** |
| `pose.py` | mueve el cuerpo (se dice dónde van manos y pies, y brazos y piernas llegan solos) y arma barras, mancuernas, cajas y tubos |
| `escena.py` | madera, luces, cámara y encuadre 3:2 |
| `cine.py` | muestra de calidad para reels: el mismo muñeco en una sala oscura, con luces, cámara y el músculo encendido |
| `espejo.py` | primer cuadro del reel de la promesa: el muñeco flaco frente al espejo y su reflejo en su prime. El cuerpo flaco sale del de Italo con `cuerpo()` |
| `plan_cine.py` | cuadro del mismo reel: el muñeco en su prime explica en el gimnasio las 12 semanas del plan |
| `figuras.py` | muñecos sueltos y sin fondo, con el cuerpo entre flaco y su prime, para las escenas de un reel (`reels/figuras/`) |
| `ilustra.py` | dibuja el muñeco como ilustración, sin Cycles: tinta en los contornos, músculos separados y fibras (necesita numba y scipy) |
| `escenas.py` | las ocho escenas del reel de la promesa con ese estilo, y el gimnasio de fondo (`reels/figuras/promesa/`) |
| `personaje.py` | el mismo cuerpo 3D, mejorado para los reels: dedos uno por uno (`FORMA`), antebrazo que gira a lo largo, bíceps que se hincha, articulaciones que no se hunden y muslo que no se da vuelta en una sentadilla profunda |
| `movimientos.py` | los diez movimientos del primer reel con `personaje.py`, en Cycles: `python movimientos.py <carpeta> sentadilla 0:60/60 720 8` (movimiento, cuadros, alto, muestras y, si quieres, giro de la cámara) |
| `promesa.py` | las escenas del primer reel que pidió Francois al ver los movimientos: espejo con doble bíceps, días ocupados, press de banca con más discos, molestia en las articulaciones, estiramientos, escalera y el prime que apunta. Se usa igual que `movimientos.py` |
| `calendario.py` | la semana con sus mini animaciones y el muñeco que elige los días (necesita los cuadros de los dos anteriores) |
| `reel_promesa.py` | el personaje del reel completo, cuadro por cuadro y sin fondo, con su sombra, y los fondos del gimnasio |
| `italo.py`, `ropa.py` | arman el cuerpo de Italo: `italo_base.npz` y después `italo.npz`. `ropa.py mujer` viste a la mujer |
| `mujer.py` | esculpe el cuerpo de mujer desde el de Italo: parte cada cara en 4, suaviza el relieve de los músculos y da la forma, el tronco por alturas y brazos y piernas a lo largo del hueso. **Para corregirla se cambian los controles del comienzo del archivo**, que van en cm. Las metas y sus estudios están en `METAS` y en [`PLAN.md`](PLAN.md) |
| `lamina.py` | dibuja el cuerpo de pie, una vista por imagen, para revisar la forma |
| `mapa.py` | el muñeco que se gira en Inicio: el mismo cuerpo de pie, sin short para que se vea cada músculo, y qué músculo es cada parte (la división sigue los surcos del modelo). `python3 mapa.py` deja `app/muneco-3d-datos.js`, que dibuja `app/muneco-3d.js`. `python3 mapa.py mujer` deja la de ella en `app/muneco-3d-mujer.js`: las mismas caras y músculos, menos la piel que tapa la ropa, y encima short, top, zapatillas y pelo con menos caras |
| `muneco.npz` | cuerpo de reserva; lo rehacen `cuerpo.py` y `facetas.py` |

Para rehacer el de reserva: `pip download anny==0.6.2 --no-deps`, descomprimir el `.whl`, `python3 cuerpo.py <carpeta>/anny/data/mpfb2` y `python3 facetas.py 1500`.

## Licencia

- Cuerpo de Italo: **por confirmar**. Franco decidió publicar las animaciones sin esperar (2026-12-25). Se generó con Tripo, y [su página de ayuda](https://www.tripo3d.ai/help/privacy-policy/how-to-use-tripo-models-commercially) dice que el uso comercial depende del plan y que con el gratis los derechos quedan para ellos. Franco dice que se usó el gratis. Si no se puede, las poses, el equipo, las cámaras y las mediciones sirven igual con otro cuerpo parecido.
- Cuerpo de reserva: la malla, sus formas y sus pesos vienen de MakeHuman/MPFB2, en **CC0** (dominio público). De `anny` se toman solo esos datos, no su código.

## Por mejorar

- El tono de los músculos secundarios se distingue poco del principal.
- En 3:2 los ejercicios de pie quedan chicos en las tarjetas.
- Los que no van y vienen parejo (`LARGOS`, `SOLO_IDA`) necesitan más cuadros: están en `FINO`, en `para_app.py`.
- En la app van en AVIF (unos 65 KB cada una; en webp eran unos 580) con un cuadro quieto en webp. Las arma `para_app.py`. Si el ejercicio ya estaba en `main`, le sube el `dibujo` en `data/ejercicios.json`: sin eso, quien ya lo vio se queda con el dibujo viejo. Después corre `python3 scripts/armar_catalogo.py`.
