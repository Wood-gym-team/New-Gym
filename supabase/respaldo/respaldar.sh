#!/usr/bin/env bash
# Copia de la base de Woodgym (datos y cuentas), cifrada. La corre respaldo.yml desde un repo PRIVADO.
# Uso: BASE_URL=... CLAVE_RESPALDO=... bash respaldar.sh carpeta-de-salida
# Restaurar: ver LEEME.md de esta carpeta.
set -euo pipefail
: "${BASE_URL:?Falta BASE_URL (conexión a la base)}"
: "${CLAVE_RESPALDO:?Falta CLAVE_RESPALDO (clave para cifrar)}"
salida=${1:?Falta la carpeta de salida}
[ "${#CLAVE_RESPALDO}" -ge 16 ] || { echo "CLAVE_RESPALDO tiene que tener 16 caracteres o más"; exit 1; }
umask 077
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
mkdir -p "$salida"

# las tablas de la app con sus permisos, y las cuentas (sin ellas los datos quedarían sin dueño)
pg_dump "$BASE_URL" --schema=public --no-owner --format=custom --file="$tmp/datos.dump"
pg_dump "$BASE_URL" --data-only --no-owner --table=auth.users --table=auth.identities --format=custom --file="$tmp/cuentas.dump"

# un respaldo que no se puede leer no sirve: tienen que estar las tablas principales
pg_restore --list "$tmp/datos.dump" > "$tmp/lista"; pg_restore --list "$tmp/cuentas.dump" >> "$tmp/lista"
for t in "public rutinas" "public sesiones" "public series" "public ajustes" "auth users"; do
  grep -q "TABLE DATA $t " "$tmp/lista" || { echo "Al respaldo le falta la tabla $t"; exit 1; }
done

archivo="$salida/woodgym-$(date -u +%Y-%m-%d-%H%M).tar.gpg"
tar -C "$tmp" -cf - datos.dump cuentas.dump |
  gpg --batch --yes --quiet --pinentry-mode loopback --symmetric --cipher-algo AES256 --passphrase-file <(printf %s "$CLAVE_RESPALDO") --output "$archivo"
echo "Listo: $(basename "$archivo") ($(stat -c %s "$archivo") bytes)"
