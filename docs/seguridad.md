# Seguridad de Woodgym

Revisión del 2026-12-09 y reglas para cualquier IA o persona que trabaje en el repo. El plan completo, con los pasos de Italo, está en el doc "Woodgym: seguridad del repo y la app" (Claude Docs).

## Qué protege de verdad

- El código de la app (`app/`) siempre se puede ver: el navegador lo baja desde woodgym.fit, sea el repo público o privado.
- Los datos los protege **RLS** en Supabase (`supabase/esquema.sql`): cada consulta va con el pase de la persona y solo devuelve sus filas.
- Lo que se cobre (Pro) se revisa en el servidor (`es_pro()`), no solo en la pantalla.

## Reglas

- **Nunca** subas la clave secreta de Supabase (`service_role` o `sb_secret_...`), la contraseña de la base, tokens de GitHub o de Supabase, ni URLs o IDs privados. `scripts/verificar.sh` revisa lo más obvio.
- La URL y la clave pública de Supabase van en `app/config.js` (ignorado por git) y en las variables del repo `SUPABASE_URL` y `SUPABASE_CLAVE`.
- Un token que da poder sobre una cuenta (por ejemplo `SUPABASE_ACCESS_TOKEN`) va en un **environment** de GitHub limitado a `main` (Settings → Environments), nunca en los secretos del repo. Los secretos del repo los puede leer cualquier rama que agregue un flujo de Actions.
- Un flujo de Actions nunca ejecuta código de un PR de otro repo (fork). `publicar.yml` solo copia `app/` de ramas de este repo.
- Una tabla nueva en Supabase nace con `enable row level security` y sus políticas en el mismo cambio.
- Nada personal de Italo en el repo (ni su rutina, ni su correo en archivos).

## Estado al 2026-12-09

| Qué | Estado |
|---|---|
| Secretos en el historial de git (102 commits, todas las ramas) | Ninguno encontrado |
| RLS en todas las tablas | Sí |
| `main` protegida (regla "Proteger main") | Sí: solo por PR, sin borrar ni forzar |
| `SUPABASE_ACCESS_TOKEN` en environment `supabase` | El flujo ya lo pide; falta que Italo mueva el secreto |
| Secret scanning y push protection | Prendidos (comprobado el 2026-12-25) |
| Dependabot | Apagado: falta prenderlo (gratis con repo público) |
| Licencia | Sin archivo LICENSE; por decidir. Desde el 2026-12-09 los textos de los ejercicios son propios: ya no hay nada de openGym (AGPL) que impida pasar a privado |
| Repo privado | Por decidir. Si pasa a privado, la app se muda a Cloudflare Pages (GitHub Pages gratis no publica desde un repo privado de organización) |
