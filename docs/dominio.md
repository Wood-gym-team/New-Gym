# Conectar woodgym.fit a la app

Italo compró `woodgym.fit` en Namecheap el 2026-12-06 y quedó conectado con HTTPS el 2026-12-07 (esta guía queda de referencia). La app sigue en GitHub Pages; el dominio solo cambia la dirección: queda en `https://woodgym.fit/` (sin `/New-Gym/`) y la dirección vieja `wood-gym-team.github.io/New-Gym/` redirige sola a la nueva.

**El orden importa.**
- Primero se **verifica el dominio** en la organización de GitHub (paso 0). Si se apunta el DNS a GitHub Pages sin verificarlo, mientras no esté puesto en el repo otra cuenta de GitHub podría reclamarlo y mostrar su propia página ahí (GitHub lo advierte en su documentación).
- Después el DNS (paso 1) y, recién cuando apunte, el dominio en el repo (paso 2). Si se pone en el repo antes, la dirección vieja redirige a un dominio que todavía no responde y la app deja de abrir.

## 0. Verificar el dominio en GitHub (obligatorio, ~5 minutos)

Lo hace un **Owner** de la organización Wood-gym-team (Italo o Franco).

1. GitHub → foto de perfil → **Your organizations** → Wood-gym-team → **Settings → Pages** (en "Code, planning, and automation") → **Add a domain** → `woodgym.fit` → Add domain.
2. GitHub muestra un registro **TXT**: un host que empieza con `_github-pages-challenge-wood-gym-team` y un valor largo.
3. En Namecheap → Domain List → woodgym.fit → Manage → **Advanced DNS** → **Add new record** → **TXT Record**. En Host va **solo** `_github-pages-challenge-wood-gym-team` (sin `.woodgym.fit`, Namecheap lo agrega) y en Value el valor que mostró GitHub. Guarda con el ✔ verde.
4. Vuelve a GitHub y toca **Verify**. Si dice que no lo encuentra, espera 10 minutos y prueba de nuevo.

## 1. Namecheap: apuntar el dominio (~5 minutos, después del paso 0)

**Domain List → woodgym.fit → Manage → Advanced DNS.**

1. Borra los registros que trae de fábrica (`CNAME www → parkingpage.namecheap.com` y `URL Redirect @`). No borres el TXT del paso 0.
2. Agrega (botón **Add new record**, TTL Automatic):

| Tipo | Host | Valor |
| --- | --- | --- |
| A Record | `@` | `185.199.108.153` |
| A Record | `@` | `185.199.109.153` |
| A Record | `@` | `185.199.110.153` |
| A Record | `@` | `185.199.111.153` |
| CNAME Record | `www` | `wood-gym-team.github.io.` |

3. Guarda (el ✔ verde de cada fila). Suele andar en 10-30 minutos; puede tardar hasta 24 horas.

## 2. GitHub (cuando el DNS ya apunte)

Repo **New-Gym → Settings → Pages → Custom domain** → `woodgym.fit` → **Save**. Espera el check verde ("DNS check successful") y marca **Enforce HTTPS** (el certificado puede tardar unos minutos en aparecer). No hace falta archivo `CNAME`: se publica con Actions.

## 3. Supabase

**Authentication → URL Configuration**:

- **Site URL**: `https://woodgym.fit/`
- **Redirect URLs**: agrega `https://woodgym.fit/**` y `https://www.woodgym.fit/**`. Deja la vieja (`https://wood-gym-team.github.io/New-Gym/**`) unas semanas y después bórrala.

## 4. Google Cloud (Entrar con Google)

Google Auth Platform → **Clients → Woodgym** → **Authorized JavaScript origins**: agrega `https://woodgym.fit`. En **Branding → Authorized domains**: `woodgym.fit`. La redirect URI de Supabase no cambia.

## 5. Probar

1. Abre `https://woodgym.fit/`: debe cargar con candado.
2. Abre la dirección vieja: debe terminar en `woodgym.fit`.
3. Entra con correo y con Google: debe volver a la app con tu cuenta.

**Ojo:** para el navegador es otra página, así que hay que **entrar de nuevo** y conviene **instalar la app otra vez** desde `woodgym.fit` (borra el ícono viejo). Con cuenta, los datos vuelven solos desde Supabase. Lo anotado **sin cuenta** queda en la dirección vieja: antes del cambio, descárgalo (Cuenta → Tus datos) o crea cuenta para que suba.

## Lo que abre el dominio

- **Correo de contacto**: Namecheap → Domain List → Manage → **Redirect Email** (gratis): `contacto@woodgym.fit` → tu Gmail. Ese correo va en `privacidad.html`.
- **Correo de la app** (confirmar cuenta): Resend con el subdominio `correo.woodgym.fit` (`supabase/LEEME.md` › Correo propio con Resend). Usa registros en `correo.`, no choca con el reenvío.
- **Play Store**: `assetlinks.json` va en `app/.well-known/` y queda en `https://woodgym.fit/.well-known/assetlinks.json`. Paquete: `fit.woodgym.app` (decidido) (ver `docs/publicar-play-store.md`).
