---
name: reels-woodgym
description: Crear, cambiar o exportar reels, shorts y videos verticales de Woodgym para Instagram, TikTok o YouTube. Usar cuando alguien pida un reel, un video, un guion, una animación o ideas de contenido sobre entrenamiento. Va antes que remotion-best-practices.
---

# Reels de Woodgym

Todo está en `reels/`. Un reel es un archivo de datos en `reels/src/reels/`; hay escenas de prueba para partir. Detalle de cada comando y de la zona segura: `reels/LEEME.md`.

## Alto: el estilo no está aprobado

Francois vio los dos primeros (2027-01-01) y el estilo le pareció «muy pobre»: había pedido solo preparar el entorno. Hasta que apruebe otro:

- **No hagas ni exportes un reel si no lo pidió.** Preparar, ordenar o sugerir temas no es pedir un reel.
- **No tomes las escenas de ahora como el estilo de Woodgym.** Son una prueba de que el entorno funciona. Cuando pida un reel, primero acuerda con él cómo se tiene que ver (pídele videos que le gusten, como archivo, y analízalos **siempre** con la skill `rea-video`: lo pidió el 2027-01-01) y muéstrale una muestra corta antes de hacer el resto.
- **Lo que busca** (2027-01-01, tres videos de referencia): muñeco realista sin rostro en una sala oscura, luz lateral marcada, cámara que se acerca, el músculo encendido al trabajar y flechas que muestran el movimiento. Casi sin texto, con tomas de 1 a 3 segundos y voz en off. Con nuestro muñeco mejorado y el sello de Woodgym, sin copiar los videos. La muestra sale de `herramientas/muneco-3d/cine.py`; le gustaron las luces, la calidad, el fondo y el movimiento.
- **Dura 15 a 20 segundos como máximo** y los primeros segundos mandan: que frenen a quien desliza (Francois, 2027-01-02). Un reel informativo va más simple y rápido; la sala completa es para técnica.
- **Poca madera:** el muñeco es el protagonista y el resto es solo fondo (Francois, 2027-01-02). Vetas de Tronco suave apenas visibles.
- **Primer reel, la promesa de Año Nuevo:** simple, entretenido y dinámico; lo más importante es retener (Francois, 2027-01-02). El muñeco es el 3D de la app, con el mismo cuerpo, mejorado (`personaje.py` y `movimientos.py`); el ilustrado lo rechazó. Dos lugares como máximo (fondo Wood y gimnasio con jardín), poses y planos que cambian, nada infantil. Sus ocho cuadros están en `reels/src/promesa.tsx` y los muñecos salen de `escenas.py`. De esos cuadros le gustaron los fondos y la idea. El personaje ya le gustó; sus escenas son las de `DECISIONES.md` (`promesa.py` y `calendario.py`), aprobadas con cambios el mismo día. El video completo es `reels/src/promesa-video.tsx` (60 s, 24 cuadros por segundo) y falta que lo apruebe. La escena de las 48 horas es el músculo recuperándose fuera del gimnasio, nunca una pausa entre series; la descarga es el mismo ejercicio con mucho menos peso.
- **La voz que envió salió del video de otra persona** y no se sabe de quién es: no la clones ni la uses. Va una voz con licencia o la de alguien que dé permiso.
- Cuando apruebe uno, cambia esta sección, «Cómo se ve» y `DECISIONES.md`.

## Antes de escribir

1. Lee `reels/TEMAS.md`: qué temas hay, con su fuente y su límite, y cuáles ya están hechos.
2. Busca y **lee** la fuente: `python3 scripts/ciencia.py buscar "…"` y `ver <clave>`. Los números salen del texto original, nunca de memoria (`REGLAS.md` 20 a 24). Si la ficha dice `resumen`, `lector` o `indirecta`, primero hay que leer el original; si no se puede, elige otro tema.
3. Si es un tema nuevo, agrega su fuente a `ciencia/` como dice `ciencia/LEEME.md`.

## Cómo se cuenta

- **Informa, no vende** (Francois, 2027-01-01). Woodgym aparece en la portada y en el cierre, nada más. Sin «descarga la app».
- **Una sola idea por reel**, de 15 a 20 segundos: gancho, uno o dos datos, el límite del estudio y qué hacer con eso.
- **El gancho se lee desde el primer cuadro** y pregunta o sorprende sin exagerar. Nada de «esto cambiará tu vida» ni «nadie te lo dice».
- **Visual y con poco texto**, en español de Chile y palabras simples. «Repeticiones al fallo», no «proximidad al fallo muscular».
- **No digas más que el estudio.** Una ventaja chica se dice chica, y «no se vio diferencia» no es «da lo mismo». El límite (pocas personas, principiantes, pocas semanas) va en el video, no solo en el texto.
- **Activación no es crecimiento.** Si midió electromiografía, dilo así.
- Lo de Jeff Nippard va como recomendación suya, no como estudio. Sin su cara, su voz ni sus videos.
- ¿Un entrenador lo recomendaría? Si no, no se publica. Nada de dietas, dolor, lesiones ni promesas sobre el cuerpo de alguien.

## Cómo se ve (provisional, salvo el vidrio, el fondo del muñeco y la zona segura)

- Colores, letra y tamaños: `reels/src/marca.ts`. Madera clara solo para lo que se destaca. Vidrio sin color propio (`REGLAS.md` 25).
- El muñeco va siempre en `<Muneco>`, que le pone su fondo casi negro. Nunca directo sobre la madera: se confunde (Francois, 2026-12-30).
- Nada que haya que leer fuera de `<Zona>`.
- Un gráfico se entiende a la primera: barras que parten en cero, 2 o 3 a la vez. Si los números del estudio se cruzan entre sí, no hagas barras que parezcan una diferencia grande: usa otra escena.
- El ejercicio que se muestra es el que se midió. Si no está en `app/mov/`, no muestres otro parecido sin decirlo.

## Pasos

```
cd reels && npm install                # solo la primera vez
# crea src/reels/<tema>.ts, súmalo a src/reels/index.ts y su cita a src/citas.ts
npm run revisar                        # fuentes, largos y tiempo de lectura: tiene que decir TODO OK
npm run cuadros -- <id>                # una imagen con todas las escenas: ábrela y mírala
npm run exportar -- <id>               # video, portada y texto en out/<id>/
```

Después de exportar, mira también cuadros del video a mitad de una animación, no solo el final. Entrega el video, la portada y el texto en la carpeta del proyecto, marca el tema en `TEMAS.md` y súbelo por PR. **Publicar en Instagram lo hace la persona.**

## Si falta una escena

Agrégala en `src/escenas/escenas.tsx`, su tipo en `src/tipos.ts` y su caso en `Dibuja` (`src/Raiz.tsx`); pruébala con los textos más largos que acepta `revisar.mjs`. Las animaciones van con `useCurrentFrame`, nunca con `transition` ni `animation` de CSS: lee `remotion-best-practices`. Dos cosas suyas no aplican aquí: no hace falta abrir el Studio si trabajas en la nube, y los textos van en los datos, no dentro de la escena.
