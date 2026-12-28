# Woodgym

App de registro y orientación en el gimnasio. Pensada para un gimnasio lleno: cuando una máquina está ocupada, la app te da la alternativa equivalente al toque (y te explica por qué sirve), cuenta tus series duras por músculo en la semana y te dice cuándo subir peso.

**Se basa 100 % en la ciencia del deporte y la biomecánica**: lo que dice sobre entrenar tiene que salir de estudios, de libros reconocidos o, si no hay, de divulgadores que se basan en ellos (Jeff Nippard). Nada inventado. Cómo se aplica y qué falta: [`docs/ciencia.md`](docs/ciencia.md).

En español de Chile. El plan de lanzamiento y precios está en [`DECISIONES.md`](DECISIONES.md).

## Qué hace (o hará)

- **Rutina por slots con alternativas A/B/C.** Cada slot es un patrón de movimiento ("press pesado", "tirón vertical") con 3 ejercicios equivalentes ordenados. Si A está ocupado, vas a B sin pensar.
- **Reemplazo explicado**: por qué la alternativa es equivalente y cómo ajustar el peso.
- **Registro rápido** de peso, repeticiones y RIR (repeticiones en reserva) por serie, con la sesión anterior a la vista y la meta de hoy.
- **Conteo semanal ponderado** de series por músculo (principal = 1, secundario = 0,5) y mapa de calor del cuerpo.
- **Progresión guiada** (regla en [`DECISIONES.md`](DECISIONES.md)).
- Drop sets, biseries, cronómetro, descanso con barra, técnica por ejercicio.

## Estado

La app está publicada en **[woodgym.fit](https://woodgym.fit/)** y se instala desde el navegador del celular. Lo que falta está en [`docs/auditoria.md`](docs/auditoria.md) y en «Pendientes abiertos» de [`BITACORA.md`](BITACORA.md). `prototipo/` queda como referencia de la primera versión.

## Stack (decidido)

| Parte | Tecnología |
|---|---|
| App | HTML + JS sin framework, como PWA (se instala desde el navegador del celular) |
| Datos | Primero en el celular y después en Supabase (plan gratis), con una cuenta por persona |
| Hosting | GitHub Pages, publicado solo desde `main` |
| Scripts de datos | Python 3, sin dependencias externas |

## Si eres una IA (o una persona) que llega al repo

Este repo lo trabajan varios chats de IA en paralelo. Para no pisarse ni contradecirse:

| Quieres… | Lee |
|---|---|
| saber las reglas de trabajo (obligatorio, primero) | [`REGLAS.md`](REGLAS.md) |
| saber qué está decidido hoy | [`DECISIONES.md`](DECISIONES.md) |
| saber quién está en qué, qué falta y qué se hizo | [`BITACORA.md`](BITACORA.md) |
| saber cómo se trabaja y las trampas conocidas | [`AGENTS.md`](AGENTS.md) |
| saber qué fuentes valen y qué tiene respaldo | [`docs/ciencia.md`](docs/ciencia.md) |
| encontrar un archivo o una función | [`MAPA.md`](MAPA.md) |
| ver el plan por etapas | [`ROADMAP.md`](ROADMAP.md) |
| los requisitos originales | [`docs/contexto-app-entrenamiento.md`](docs/contexto-app-entrenamiento.md) |

## Estructura

```
REGLAS.md · DECISIONES.md · BITACORA.md · AGENTS.md (CLAUDE.md) · MAPA.md · ROADMAP.md
app/                   la app que se publica
supabase/              la base, sus permisos, el respaldo y el conector de IA
prototipo/index.html   primera versión, de referencia
data/                  catálogo de ejercicios, músculos, fuentes de terceros, lista de íconos
docs/                  requisitos, evaluación de fuentes, capturas
scripts/               sincronizar.sh, verificar.sh, validar_datos.py, armar_catalogo.py
herramientas/          muñeco 3D que hace los ejercicios (muneco-3d/) y otros generadores
```

Detalle en [`MAPA.md`](MAPA.md).

## Cómo correrlo

**App:** `python3 -m http.server -d app` y abre `http://localhost:8000`.

**Prototipo:** abre `prototipo/index.html` en el navegador. No necesita servidor ni internet (salvo las fuentes de Google). Para verlo como en el celular, usa el modo responsive del navegador (~390 px de ancho).

**Antes de entregar un cambio:**

```bash
bash scripts/sincronizar.sh   # trae main al día
bash scripts/verificar.sh     # tiene que decir TODO OK
```

**Después de tocar `data/`:**

```bash
python3 scripts/validar_datos.py
python3 scripts/armar_catalogo.py
```

## Deploy

Automático: al fusionar un PR en `main`, GitHub Actions publica `app/` en [woodgym.fit](https://woodgym.fit/). Cada PR abierto tiene su versión de prueba en `woodgym.fit/pr/N/`. Ver [`docs/instalar-en-el-celular.md`](docs/instalar-en-el-celular.md).

## Licencias de datos

- free-exercise-db: dominio público (Unlicense). La app usa sus datos.
- Animaciones de los ejercicios (`app/mov/`): hechas para Woodgym con el modelo 3D de Italo. El modelo se generó con Tripo (ver [`herramientas/muneco-3d/LEEME.md`](herramientas/muneco-3d/LEEME.md)).
- Nombres, pasos y consejos de los ejercicios: texto propio de Woodgym.
- Detalle en [`data/fuentes/LEEME.md`](data/fuentes/LEEME.md) y [`docs/fuentes-de-datos.md`](docs/fuentes-de-datos.md).
