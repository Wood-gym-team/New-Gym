# Supabase · cómo crear el proyecto

La app guarda el registro (sesiones, series, rutinas y ajustes) en Supabase, plan gratis. Esto lo hace Italo una sola vez; toma unos 10 minutos.

## Pasos

1. Entra a **supabase.com** → **Start your project** → inicia sesión (con GitHub es lo más rápido).
2. **New project**:
   - Organización: la que te crea por defecto (plan **Free**).
   - Nombre: `app-gym`.
   - **Database password**: genera una y guárdala en tu gestor de claves. **No se la pases a nadie**, ni a la IA. La app no la usa.
   - Región: **South America (São Paulo)**, la más cerca de Chile.
   - Create new project. Espera 1-2 minutos a que quede listo.
3. **Crear las tablas**: menú izquierdo → **SQL Editor** → **New query** → pega entero `supabase/esquema.sql` → **Run**. Debe decir "Success. No rows returned". Se puede correr de nuevo sin problema.
4. **Cuentas**: menú → **Authentication** → **Sign In / Providers** → **Email** queda activo (viene así). Para entrar con Google, ver la sección **Entrar con Google** más abajo.
   - Por ahora deja **apagado** **Confirm email** (la cuenta entra al tiro). Cuando se quiera pedir confirmar el correo, ver **Confirmar el correo** más abajo: la app ya está lista.
5. **Copiar los dos datos que necesito**: botón **Connect** arriba (o **Project Settings → API Keys** y **Data API**):
   - **Project URL**: algo como `https://abcdefghij.supabase.co`.
   - **Publishable key** (empieza con `sb_publishable_`). Si solo ves claves "legacy", sirve la **anon public**.
   - **Nunca** copies la **Secret key** (`sb_secret_…`) ni la **service_role**: esas abren todo, saltándose los permisos.
6. Pásame la URL y la publishable key en el hilo. No van al repo: van en `app/config.js` (que está en `.gitignore`) y, cuando publiquemos, como variables en Cloudflare Pages.

## Entrar con Google

La app trae el botón **Entrar con Google** (usa el inicio de sesión de Supabase, sin otro servicio). Para que funcione hay que hacer esto una vez; toma unos 10 minutos. Necesitas tu `Project URL` de Supabase (algo como `https://abcdefghij.supabase.co`).

**A. En Google Cloud** (gratis)

1. Entra a **console.cloud.google.com** con tu cuenta de Google. Arriba, en el selector de proyectos → **New project** → nombre `woodgym` → Create, y déjalo seleccionado.
2. Menú → **Google Auth Platform** (o busca "OAuth consent screen") → **Get started**:
   - App name: `Woodgym`. User support email: tu correo.
   - Audience: **External**.
   - Contact information: tu correo → acepta y **Create**.
3. **Clients** → **Create client**:
   - Application type: **Web application**. Name: `Woodgym`.
   - **Authorized JavaScript origins**: `https://wood-gym-team.github.io`
   - **Authorized redirect URIs**: tu Project URL + `/auth/v1/callback`, por ejemplo `https://abcdefghij.supabase.co/auth/v1/callback` (Supabase te la muestra en el paso B, para copiarla tal cual).
   - Create. Aparecen el **Client ID** y el **Client secret**: déjalos a mano para el paso B. **El secret no se lo pases a nadie** (tampoco a la IA): va solo en Supabase.
4. **Audience** → en **Test users** agrega tu correo de Gmail. Basta para que entres tú. Si más adelante entra más gente, toca **Publish app** (con correo y perfil no pide revisión de Google).

**B. En Supabase**

1. **Authentication → Sign In / Providers → Google** → actívalo, pega el **Client ID** y el **Client secret** → Save. Ahí mismo aparece la **Callback URL** que va en el paso A.3.
2. **Authentication → URL Configuration**:
   - **Site URL**: `https://wood-gym-team.github.io/New-Gym/`
   - **Redirect URLs** → Add URL: `https://wood-gym-team.github.io/New-Gym/**` y, para probar en el computador, `http://localhost:8000/**`.
   - Si una dirección no está en esta lista, Supabase te devuelve a la Site URL en vez de a la app.

**C. Tus datos de antes**

Entra con Google usando **el mismo Gmail** de tu cuenta con contraseña. Supabase junta las dos formas de entrar en un solo usuario porque el correo es el mismo, así que ves lo mismo que antes. Para confirmarlo: **Authentication → Users** debe mostrar **una sola fila** con tu correo (con los proveedores Email y Google). Si aparecen dos filas, corre `supabase/juntar-cuentas.sql` (explica cómo dentro). Lo que habías anotado sin cuenta en el celular se pasa a tu cuenta al entrar, igual que con contraseña.

**Ojo en iPhone**: si la app está instalada en la pantalla de inicio, iOS abre Google en una ventana aparte que no comparte datos con la app y el inicio puede no completarse. En ese caso entra con Google desde Safari o usa correo y contraseña. En Android funciona dentro de la app instalada.

## Confirmar el correo

Desde el 2026-12-03 crear cuenta con correo pide correo, nombre, contraseña y repetirla. Confirmar el correo quedó **pendiente** (Italo, 2026-12-03); la app ya lo maneja, solo falta hacer esto:

1. **Authentication → Sign In / Providers → Email** → prende **Confirm email** → **Save**.
2. **Authentication → URL Configuration**: **Site URL** `https://wood-gym-team.github.io/New-Gym/` y en **Redirect URLs** `https://wood-gym-team.github.io/New-Gym/**` (la misma que usa Google). El enlace del correo vuelve a la app y entra solo.
3. **Ojo con el correo de Supabase gratis**: sin un servidor de correo propio, Supabase solo manda correos a los **miembros de tu organización de Supabase** y pocos por hora. Para que les llegue a amigos hay que poner un SMTP propio: ver **Correo propio con Resend**, abajo. Con Google no hace falta nada de esto.
4. El nombre queda en los datos del usuario (`user_metadata.nombre`); se ve en **Authentication → Users** y arriba en Cuenta. Las cuentas de Google traen su nombre de Google.

### Correo propio con Resend (paso a paso)

Hace falta un dominio propio (por ejemplo `woodgym.cl`) y poder agregarle registros DNS. NIC Chile no guarda registros DNS: lo más simple es poner el dominio en Cloudflare (plan gratis) y apuntar ahí los servidores de nombre desde NIC Chile.

1. Crea la cuenta en [resend.com](https://resend.com) (plan gratis: 3.000 correos al mes, 100 al día).
2. **Domains → Add Domain** → escribe el dominio (mejor un subdominio, como `correo.woodgym.cl`) → copia los registros que muestra (MX, SPF y DKIM) en el DNS de Cloudflare → **Verify**. Puede tardar unos minutos.
3. **API Keys → Create API Key** con permiso **Sending access**. Cópiala; se muestra una sola vez. **No la pegues en el chat ni en el repo.**
4. En Supabase: **Authentication → Emails → SMTP Settings** → **Enable custom SMTP**:
   - Sender email: `no-responder@correo.woodgym.cl` (el subdominio verificado) · Sender name: `Woodgym`
   - Host: `smtp.resend.com` · Port: `465` · Username: `resend` · Password: la API key del paso 3
5. **Authentication → Emails → Templates → Confirm signup**: cambia el asunto y el texto a español (por ejemplo "Confirma tu cuenta de Woodgym").
6. Recién ahora haz los pasos 1 y 2 de arriba (prender **Confirm email** y revisar las URL).
7. Prueba: crea una cuenta con un correo que no sea del equipo y revisa que llegue el correo y que el enlace entre a la app.

## Publicar la app de Google (para que entre cualquiera)

Mientras la app de Google Cloud esté "en prueba", solo entran los correos agregados como test users. Para abrirla a todos:

1. Antes: tener publicada la política de privacidad (`https://wood-gym-team.github.io/New-Gym/privacidad.html`, o en el dominio propio cuando exista).
2. [Google Cloud Console](https://console.cloud.google.com) → el proyecto de Woodgym → **Google Auth Platform → Branding**: nombre `Woodgym`, correo de soporte, página de inicio (la URL de la app), **política de privacidad** y **términos** (la misma página, `…/privacidad.html#terminos`), y en **Authorized domains** el dominio de la app.
3. **Data Access**: deja solo `openid`, `email` y `profile`. Son permisos básicos: no piden auditoría de seguridad.
4. **Audience → Publish app** → confirma.
5. Si subes un logo, Google revisa la marca antes de mostrarlo (puede tardar unos días; mientras, la app funciona igual). Sin logo no hay revisión.
6. Prueba entrando con una cuenta de Google que no esté en test users.

## Uso de la app y cuentas Pro (2026-12-05)

- **Uso de la app**: en Cuenta → Ajustes de administrador se ve, por semana, cuentas nuevas, activos, sesiones y cuántas cuentas nuevas siguen 4 semanas después. Usa la función `metricas_uso` (solo administradores, solo números).
- **Cuentas Pro**: tabla `suscripciones`. Para regalar Pro a un tester, el bloque comentado en `esquema.sql` › Cuentas Pro. Todavía no bloquea nada.
- Ambas cosas necesitan volver a correr `esquema.sql` completo.

## Borrar mi cuenta (2026-12-05)

En **Cuenta → Tus datos**, cada usuario puede descargar sus datos y borrar su cuenta. Borrar llama a la función `borrar_mi_cuenta()` de `esquema.sql`, que borra al usuario y todo lo suyo. **Vuelve a correr `esquema.sql` completo** para que la función exista; si no, la app avisa que el borrado todavía no está activado.

## Ajustes de administrador

Los ajustes que valen para todos (hoy, el color del muñeco a carga máxima) se cambian en la app, en **Cuenta → Ajustes de administrador**. Esa tarjeta solo aparece para un administrador. Para serlo, una vez:

1. **SQL Editor → New query** → pega entero `supabase/esquema.sql` de nuevo → **Run** (crea las tablas `admins` y `config_app`; no toca tus datos).
2. **New query** → pega esto, con tu correo de la app → **Run**:
   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'TU_CORREO' on conflict do nothing;
   ```
3. Abre la app y entra a **Cuenta**: aparece la tarjeta. Para quitar a alguien: `delete from public.admins where user_id = '…';`

## Cuenta de Claude para los comentarios

Para que Claude (u otra herramienta) lea los comentarios de la burbuja, los **responda** y los marque como **resueltos** sin entrar a la app. Es una cuenta aparte que solo puede hacer eso: no cambia el texto de un comentario ni ve series, rutinas o ajustes de nadie. **No uses la clave secreta (service_role)**: esa abre toda la base. La respuesta la ve quien comentó en **Cuenta → Mis comentarios**.

1. **Authentication → Users → Add user → Create new user**: un correo inventado (por ejemplo `lector.woodgym@example.com`), una contraseña larga generada por tu gestor de contraseñas y marca **Auto Confirm User** → **Create user**.
2. **SQL Editor → New query** → pega entero `supabase/esquema.sql` de nuevo → **Run** (agrega la respuesta a los comentarios y la tabla `lectores_comentarios`; no toca tus datos).
3. **New query** → pega esto con ese correo → **Run**:
   ```sql
   insert into public.lectores_comentarios (user_id)
   select id from auth.users where email = 'lector.woodgym@example.com' on conflict do nothing;
   ```
4. Dale a la herramienta estas variables de entorno (en Claude: el entorno de la nube del proyecto → **Environment variables**), **nunca en el repo**:
   ```
   SUPABASE_URL=https://<tu-ref>.supabase.co
   SUPABASE_CLAVE=<la clave pública, la misma de la variable del repo>
   LECTOR_CORREO=lector.woodgym@example.com
   LECTOR_CLAVE=<la contraseña del paso 1>
   ```
5. Usar: `python3 scripts/leer_comentarios.py` (pendientes; `--todos`, `--json`), `--responder ID "texto"`, `--resolver ID`, `--reabrir ID`.

Para quitarle el acceso: `delete from public.lectores_comentarios;` o borra el usuario en **Authentication → Users**. Si la contraseña se filtra, cámbiala ahí mismo (lo peor que alguien puede hacer con ella es leer, responder o marcar comentarios).

## Probar que funciona

1. Copia `app/config.ejemplo.js` como `app/config.js` y pon tus dos datos.
2. Desde la carpeta del repo: `python3 -m http.server 8000` y abre `http://localhost:8000/app/datos/prueba.html`.
3. **Crear cuenta** con tu correo y una contraseña, anota una serie y toca **Sincronizar ahora**. En Supabase → **Table Editor → series** debería aparecer la fila.

## Ojo con el plan gratis

- **Se pausa solo tras 7 días sin uso** (sin ninguna consulta). Los datos no se pierden: entras a supabase.com y tocas **Restore project** (tarda unos minutos). Mientras está pausado, la app sigue anotando en el celular y sube todo cuando vuelve.
- Si entrenas al menos una vez por semana, no se pausa. Si quieres evitarlo del todo, se puede agregar un aviso automático semanal (pendiente en `BITACORA.md`).
- Límites gratis: 500 MB de base de datos y 50.000 usuarios al mes. Un registro de gimnasio usa muy poco (años de series caben en unos pocos MB).

## Publicar

Hoy se publica en GitHub Pages: ver `docs/instalar-en-el-celular.md`. Lo de abajo queda por si el repo vuelve a privado.

### Cloudflare Pages (alternativa)

Como `app/config.js` no está en el repo, Cloudflare lo arma al publicar:

- Variables de entorno: `SUPABASE_URL` y `SUPABASE_CLAVE` (la publishable).
- Build command:
  `printf 'window.GYM_CONFIG={url:"%s",clave:"%s"};\n' "$SUPABASE_URL" "$SUPABASE_CLAVE" > app/config.js`
- Output directory: `app`.
- En Supabase → Authentication → **URL Configuration** → **Site URL**: la dirección de Cloudflare (sirve para los correos de confirmación y de cambio de contraseña).
