# Conector de IA · usar Woodgym desde Claude o ChatGPT

> Estado (2026-12-07): activo. Los pasos de abajo ya se hicieron una vez; quedan como referencia. Todo es gratis.

## Qué es

Cada persona conecta **su propio** Claude o ChatGPT a su cuenta de Woodgym. Después le puede pedir cosas como "revisa cómo me fue esta semana", "¿qué músculo voy dejando atrás?" o "arma una rutina de torso con lo que tengo". La IA la paga esa persona con su suscripción; a Woodgym no le cuesta nada en IA.

Es una función **Pro**: sin Woodgym Pro (tabla `suscripciones`, función `es_pro()`), la IA responde que hace falta el plan.

## Cómo funciona

1. La persona agrega el conector en su IA con la dirección `https://<proyecto>.supabase.co/functions/v1/mcp`.
2. La IA la manda a entrar con su cuenta de Woodgym (OAuth 2.1 de Supabase Auth) y le muestra **`app/autorizar.html`**: "Claude quiere conectarse a tu Woodgym · Aceptar / No, gracias". Si no había entrado a la app, entra y vuelve sola a esa pantalla.
3. Con el permiso, la IA usa estas herramientas (todas leen con el pase de la persona, así que las reglas RLS dejan ver solo lo suyo):

| Herramienta | Qué hace |
|---|---|
| `ver_ejercicios` | catálogo (ids, músculos, equipo), filtrado por músculo o texto |
| `ver_rutinas` | sus rutinas (id y nombre), con alternativas A/B/C, series y reps |
| `ver_historial` | sesiones y series de las últimas semanas (peso, reps, RIR) |
| `ver_progreso` | por semana: días, series duras por músculo contra su meta y fuerza estimada por ejercicio |
| `crear_rutina` | guarda una rutina nueva (solo ids del catálogo; si el nombre existe le suma un número) |
| `editar_rutina` | por id o nombre (si el nombre se repite pide el id), cambia el nombre y/o la lista de ejercicios de una rutina que ya existe (la lista nueva reemplaza a la anterior; cada ejercicio que sigue conserva su slot, así lo anotado sigue unido a él) |
| `revisar_volumen` | series duras por músculo que suma su semana de rutinas (cada rutina por los días que tiene en la semana sin el día comodín si la persona marcó «Cumplir sin el día comodín» en Metas, o una vez si no tiene días; solo la opción A) contra sus metas; acepta un borrador de rutina nueva o editada para ver cómo quedaría sin guardar |
| `ver_diseno` | el tema (color del fondo) y los colores del muñeco a 0% y 100% |
| `ver_metas` | meta de series duras por semana de cada músculo (mínimo y máximo; null = sin meta) y si son las de partida |
| `cambiar_metas` | cambia el mínimo (y opcionalmente el máximo) de uno o más músculos, 0 = sin meta, o vuelve a las de partida; queda en `ajustes.datos.metas` (solo lo distinto de `META_BASE`) |
| `cambiar_diseno` | cambia el tema y/o los colores del muñeco (#RRGGBB u "original"); queda en `ajustes.datos.diseno` y la app lo aplica al sincronizar |

Al armar, crear o editar una rutina, las instrucciones del conector le piden a la IA revisar la semana con `revisar_volumen` antes de guardar y, si algún músculo queda bajo su mínimo o sobre su máximo, preguntarle a la persona si ajusta la rutina o sus metas (o lo deja así). No cambia las metas por su cuenta.

No hay herramientas para borrar (ni rutinas ni lo anotado), para cambiar lo ya anotado, ni para inventar series.

Código: `supabase/functions/mcp/index.ts` (Edge Function). `catalogo.json` lo genera `scripts/armar_catalogo.py`. Se publica solo con `.github/workflows/desplegar-conector.yml` cuando cambia en `main`.

## Pasos para activarlo (una sola vez)

De a uno. Ninguno cuesta plata.

1. **Claves de firma nuevas en Supabase.** Dashboard → Project Settings → JWT Keys → pasar a las claves nuevas (asimétricas, ES256 o RS256). Sirve para que el conector pueda comprobar que el pase es verdadero sin conocer ningún secreto. Las sesiones abiertas siguen funcionando.
2. **Prender el servidor OAuth.** Authentication → OAuth Server: activarlo, **Authorization Path** = `/autorizar.html` y activar **Allow dynamic client registration** (Claude y ChatGPT se registran solos). Revisar en Authentication → URL Configuration que la **Site URL** sea la dirección donde está la app (hoy `https://woodgym.fit`), porque la pantalla de permiso queda en Site URL + Authorization Path.
3. **Token para publicar.** En supabase.com/dashboard/account/tokens crear un access token (si deja elegir permisos: `edge_functions_write` y `edge_functions_read`). Guardarlo en GitHub → Settings → **Environments** → `supabase` (Deployment branches: solo `main`) → Add secret → `SUPABASE_ACCESS_TOKEN`. No en los secretos del repo: ahí lo podría leer cualquier rama (ver `docs/seguridad.md`). Luego Actions → "Publicar conector de IA" → Run workflow.
4. **Darse Pro** (si todavía no): el `insert` comentado arriba de `suscripciones` en `supabase/esquema.sql`, en el SQL Editor.
5. **Conectarlo en Claude.** (Desde 2026-12-07 la app lo explica en Cuenta → Tu IA → Conectar con tu IA, con la dirección para copiar.) Claude → Configuración → Conectores → Agregar conector personalizado → nombre "Woodgym" y la dirección `https://<proyecto>.supabase.co/functions/v1/mcp`. Conectar, entrar y aceptar. El plan gratis de Claude permite un conector personalizado.
6. **ChatGPT** (después): para uso propio, con el modo desarrollador. Para que cualquiera lo encuentre, hay que enviarlo al directorio de apps de OpenAI (revisión, política de privacidad, apto para todo público).

## Si algo falla

- La IA dice "no autorizado" o pide entrar de nuevo: revisar el paso 1 (con claves antiguas HS256 el conector rechaza todos los pases).
- La pantalla de permiso da 404: revisar Site URL y Authorization Path (paso 2).
- Errores del conector: Supabase → Edge Functions → mcp → Logs.
