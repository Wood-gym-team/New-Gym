# Reels de Woodgym

Videos verticales para Instagram (y sirven igual para TikTok y YouTube Shorts): informativos, sobre entrenamiento y deporte, no publicidad directa. Lo pidió Francois el 2027-01-01. Se hacen con [Remotion](https://www.remotion.dev): cada video es código, así que cambiar un texto es cambiar una línea y exportar de nuevo.

**El estilo de ahora es una prueba, no el definitivo** (Francois, 2027-01-01: «muy pobre»). Sirve para comprobar que todo funciona. No se hacen más reels hasta que lo pida y apruebe cómo se ven.

**No es parte de la app.** Nada de esta carpeta se publica en woodgym.fit, y `npm` se usa solo aquí.

## Lo más fácil: pedírselo a Claude

«Haz un reel sobre los drop sets». Claude usa la skill `reels-woodgym`, que trae el tono, las reglas de ciencia y los pasos.

## A mano, en un computador

Necesita [Node](https://nodejs.org) 22.18 o más nuevo.

```
cd reels
npm install
npm run ver                    # abre el editor en el navegador
npm run revisar                # fuentes, textos muy largos y si se alcanza a leer
npm run cuadros -- <id>        # una sola imagen con todas las escenas
npm run exportar -- <id>       # video, portada y texto en out/<id>/
```

Sin `<id>`, los dos últimos hacen todos.

## Qué hay

| Dónde | Qué es |
|---|---|
| `src/reels/` | **un archivo por reel**: escenas, textos, descripción y etiquetas |
| `TEMAS.md` | los temas que siguen, cada uno con su fuente |
| `src/tipos.ts` | las escenas que existen y qué lleva cada una |
| `src/escenas/`, `src/piezas/` | cómo se dibujan |
| `src/promesa-video.tsx` | el reel de Año Nuevo completo (`promesa-2027`): escenas, letras y voz. Necesita la carpeta `cuadros/` (abajo) |
| `src/piezas/letras.tsx` | letras que siguen a la voz, con un recuadro en la palabra que suena |
| `src/promesa.tsx` y `figuras/promesa/` | las ocho escenas del reel de Año Nuevo, por ahora cuadros fijos (`promesa-dias`, etc.), con sus muñecos ilustrados y el gimnasio |
| `src/marca.ts` | colores, letra, tamaños y zona segura |
| `src/citas.ts` | cómo se nombra cada fuente en pantalla |
| `public/`, `out/` | no van al repo: se copian y se exportan solos |

Las animaciones de los ejercicios, el logo, la letra y el fondo son los de `app/`. `npm run preparar` los copia (los demás comandos lo corren solos).

## Escenas

`gancho` (pregunta con un ejercicio), `reloj` (cronómetro por tramos), `barras` (comparar 2 o 3 números), `dato` (un número grande), `lista` (2 o 3 ideas), `ejercicio` (uno en movimiento con una idea) y `cierre` (qué hacer y el logo).

## Videos de referencia

Si hay videos que gustan, se le envían a Claude **como archivo**, no como enlace. Claude los analiza toma por toma con la skill `rea-video` ([de aquí](https://reavideo.ai/en/), pedida por Francois el 2027-01-01) y de ahí se acuerda el estilo. Es gratis, sin cuenta, y el video no se sube a ese sitio. Sirve para aprender cómo están hechos, no para copiar sus imágenes ni su música. Sus archivos nunca van al repo.

## Medidas

- 1080 × 1920, 30 cuadros por segundo, MP4 con H.264.
- **Zona segura:** 270 px libres arriba, 420 abajo y 108 a los lados. Instagram tapa esas partes con sus botones y textos. No hay una medida oficial única para reels normales: [TryMyPost](https://www.trymypost.com/blog/instagram-reels-safe-zones-text-placement-2026) da 150, 280 y 108, y [Hopper](https://www.hopperhq.com/blog/instagram-reel-size/), 270, 670 y 65. El 420 es un punto medio elegido por nosotros. **Si un reel se usa como anuncio pagado, hay que dejar 670 abajo.**
- En el perfil la portada se ve recortada a 3:4 (se pierden 240 px arriba y abajo): todo lo importante cabe.

## Música y voz

Los videos salen **sin sonido**. La música se pone al publicar, desde Instagram, que tiene su biblioteca; no metas en el archivo una canción sin permiso. Si se graba una voz, la skill de Remotion explica cómo sumarla con subtítulos.

## Qué equipo se necesita

Ninguno especial. Claude los exporta en la nube: los de prueba, de unos 20 segundos, tardaron cerca de un minuto y medio cada uno, con 4 núcleos de procesador y sin tarjeta gráfica. Un estilo con 3D o efectos pesados puede tardar más; no se ha medido.

## Licencias

- **Remotion** es gratis, también para uso comercial, para personas y empresas de [hasta 3 empleados](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md). Si Woodgym pasa de 3, hay que pagar.
- **El muñeco** viene de un modelo hecho con Tripo y sus derechos siguen sin aclarar (ver «Pendientes abiertos» en `BITACORA.md`). Usarlo en redes es un uso más, y más visible.
- Las animaciones miden 480 × 320 y aquí se ven al doble, un poco suaves. Para más nitidez hay que dibujarlas de nuevo desde `herramientas/muneco-3d/`, con el modelo de Italo.

## El reel de Año Nuevo

El personaje en 3D y la voz pesan mucho y no van al repo: viven en `reels/cuadros/`, que Git no mira. Para rehacerlos (cerca de una hora), desde `herramientas/muneco-3d/` y con sus requisitos (`LEEME.md` de ahí):

```
python3 reel_promesa.py ../../reels/cuadros/<escena> <escena>       # una carpeta por escena: espejo, reflejo, prime…
python3 reel_promesa.py ../../reels/cuadros/fondos fondos           # el gimnasio
python3 promesa.py <carpeta> trabaja 0:24/24 600 8                  # las mini animaciones del calendario, en cuadros/mini/ como .webp
python3 reels/scripts/sonidos.py <voz.wav> reels/cuadros/voz.mp3    # desde la raíz: voz de ElevenLabs con los efectos
cd reels && npm run preparar && npx remotion render promesa-2027 out/promesa-2027.mp4
```

Los segundos de cada palabra están en `src/promesa-voz.ts`. Si se cambia la voz, se cambian también ahí y en `TOMAS`.
