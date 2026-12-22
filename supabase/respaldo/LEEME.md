# Respaldo diario gratis

El plan gratis de Supabase no trae respaldos. Esto saca una copia cifrada cada día con GitHub Actions y la guarda 7 días (`app/privacidad.html` promete que las copias se borran solas en unos días).

**Va en un repo privado aparte**, nunca en este: este repo es público y cualquiera podría bajar las copias.

## Activarlo (una vez)

1. Crea en GitHub un repo **privado** (por ejemplo `woodgym-respaldos`).
2. Copia ahí `respaldar.sh` (en la raíz) y `respaldo.yml` (en `.github/workflows/`).
3. En Supabase → **Connect** → **Session pooler**, copia la dirección y pon la contraseña de la base donde dice `[YOUR-PASSWORD]`. Tiene que ser *Session pooler*: la conexión directa no funciona desde GitHub.
4. En el repo privado → Settings → Secrets and variables → Actions, crea dos secretos:
   - `BASE_URL`: la dirección del paso 3.
   - `CLAVE_RESPALDO`: una clave larga inventada. **Guárdala también en tu gestor de contraseñas**: sin ella las copias no se pueden abrir.
5. Actions → Respaldo de la base → **Run workflow**, y revisa que termine en verde.
6. En `app/privacidad.html`, donde dice que GitHub publica la página, agrega que también guarda la copia de respaldo cifrada.

No pegues ninguno de esos datos en un chat ni en este repo. Si un respaldo falla, GitHub avisa por correo.

## Restaurar

Necesitas `gpg` y las herramientas de Postgres 17. Hazlo primero en un proyecto nuevo de Supabase, no sobre el que está en uso.

```bash
gpg --decrypt woodgym-FECHA.tar.gpg | tar -xf -        # pide CLAVE_RESPALDO
pg_restore --data-only --no-owner -d "$BASE_NUEVA" cuentas.dump     # primero las cuentas
pg_restore --clean --if-exists --no-owner -d "$BASE_NUEVA" datos.dump   # después los datos
```

Prueba restaurar una vez al activarlo: un respaldo que nunca se probó no cuenta.
