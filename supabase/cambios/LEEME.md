# Cambios de la base, numerados

Cada cambio de la base va en un archivo corto, en orden: `0001-errores.sql`, `0002-...`. Así se pega solo lo nuevo en Supabase y se sabe qué falta.

**Para correr uno:** Supabase → SQL Editor → New query → pega el archivo completo → **Run**. Antes, revisa que haya un respaldo reciente (`../respaldo/LEEME.md`).

**Para saber cuáles ya se corrieron:** `select * from cambios_base order by numero;` (si dice que la tabla no existe, no se ha corrido ninguno).

**Para agregar uno:**

1. Crea `NNNN-nombre.sql` con `begin;` y `commit;`, que se pueda correr dos veces y que al final anote su número en `cambios_base`.
2. Haz el mismo cambio en `../esquema.sql`, que siempre es la base completa (para crear una desde cero).
3. Corre `bash scripts/pruebas/probar_permisos.sh`: revisa que los dos queden iguales.
4. Nunca edites un cambio que ya se corrió: agrega otro.
