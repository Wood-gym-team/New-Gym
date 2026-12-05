# Publicar Woodgym en Google Play

La app de Play Store es la misma PWA, envuelta como **Trusted Web Activity (TWA)**: un Android mínimo que abre la página publicada a pantalla completa. No se reescribe nada; cada cambio que se publica en la web llega solo a la app de la tienda.

Estado (2026-12-05): **preparado, sin empezar.** Falta lo que dice "Necesita a Italo".

## Lo que ya está listo

- `app/manifest.webmanifest` con nombre, íconos 192 y 512, ícono maskable, `display: standalone` e `id`.
- Service worker (`app/sw.js`): la app abre sin señal, que es lo que Play pide a una TWA.
- Política de privacidad pública: `privacidad.html` (PR 77) y botón para borrar la cuenta desde la app (Cuenta → Tus datos).

## Necesita a Italo

1. **Dominio propio** (por ejemplo `woodgym.cl`) apuntando a la app. La TWA prueba que la app y la página son del mismo dueño con un archivo en `https://DOMINIO/.well-known/assetlinks.json`, en la **raíz** del dominio. En `wood-gym-team.github.io/New-Gym/` la raíz no es de este repo. Alternativa sin dominio: crear el repo `Wood-gym-team.github.io` (lo crea un Owner de la organización) solo para servir ese archivo.
2. **Cuenta de Google Play Console** (US$ 25, una vez, con tarjeta). Cuenta personal: antes de publicar pide una **prueba cerrada con 12 testers durante 14 días seguidos**.
3. Decidir el **nombre del paquete** (no se puede cambiar después). Propuesta: `cl.woodgym.app`.

## Pasos cuando esté lo anterior (los hace Claude)

1. Instalar Bubblewrap (`npm i -g @bubblewrap/cli`) en un computador con Java y el SDK de Android, o en una sesión de Claude que los tenga.
2. `bubblewrap init --manifest https://DOMINIO/manifest.webmanifest` → paquete `cl.woodgym.app`, color de fondo `#211711`.
3. Bubblewrap crea la **llave de firma**. Va fuera del repo (el repo es público) y con respaldo: si se pierde, no se puede actualizar la app. En Play Console se activa **Play App Signing** para que Google guarde la llave final.
4. `bubblewrap build` → `app-release-bundle.aab`.
5. Copiar la huella SHA-256 de la llave de Play App Signing (Play Console → Configuración → Integridad de la app) a `assetlinks.json` y publicarlo en la raíz del dominio. Sin esto, la app muestra la barra del navegador arriba.
6. Subir el `.aab` a **Prueba cerrada**, invitar a los 12 testers y esperar los 14 días.
7. Ficha de la tienda (textos y capturas: los prepara ChatGPT), formulario de **Seguridad de los datos** (qué se guarda: igual que `privacidad.html`) y enlace para borrar la cuenta.
8. Pedir acceso a producción.

## Formulario "Seguridad de los datos" (borrador)

Play Console lo pide antes de publicar. Respuestas según lo que hace la app hoy (revisarlas si cambia algo):

| Pregunta | Respuesta |
| --- | --- |
| ¿Recopila o comparte datos? | Recopila. No comparte (Supabase, Google y GitHub son proveedores que procesan por cuenta de Woodgym, eso no cuenta como compartir). |
| Información personal | Nombre, correo electrónico, ID de usuario. Obligatorio para tener cuenta (la app se puede usar sin cuenta). Para: funcionalidad de la app, administración de la cuenta. |
| Salud y actividad física | Información de actividad física (ejercicios, series, peso levantado, repeticiones). Opcional. Para: funcionalidad de la app. |
| Actividad en la app | Otro contenido generado por el usuario (comentarios). Opcional. Para: funcionalidad, soporte. |
| Ubicación, contactos, fotos, archivos, mensajes, finanzas, IDs del dispositivo, registros de fallos | No. |
| ¿Datos cifrados en tránsito? | Sí (HTTPS). |
| ¿El usuario puede pedir que se borren? | Sí: desde la app (Cuenta → Tus datos) y con el enlace web `…/privacidad.html#borrar-cuenta`. |
| Política de privacidad | `…/privacidad.html` |
| Publicidad | No tiene. |
| Público objetivo | 14 años o más (no dirigida a niños). |

Cuando se cobre por Play, agregar "Información financiera → historial de compras" (lo maneja Google Play; Woodgym solo guarda si la cuenta es Pro).

## Cobros dentro de la app de Play

Dentro de una app de Play Store, una suscripción digital se cobra con **Google Play Billing** (comisión de 15%). Una TWA puede usarlo con la Digital Goods API, que Bubblewrap activa con la opción de facturación de Play. Para que la compra marque la cuenta como Pro hay que confirmar el pago desde el servidor (una función de Supabase que consulta a Google y escribe en `suscripciones`). La tabla y la marca Pro ya existen (`supabase/esquema.sql` › Cuentas Pro); falta esa función, que se hace cuando se decida el precio.

Revisar los requisitos vigentes en Play Console antes de empezar: cambian seguido (versión de Android mínima, verificación de desarrolladores).
