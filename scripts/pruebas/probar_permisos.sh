#!/usr/bin/env bash
# Prueba que en la base nadie puede ver ni cambiar datos de otra persona. Crea un Postgres temporal, corre
# supabase/esquema.sql dos veces (tiene que poder repetirse) y prueba los permisos con permisos.sql.
# No toca Supabase ni datos reales. Uso: bash scripts/pruebas/probar_permisos.sh   (necesita Postgres instalado)
set -euo pipefail
cd "$(dirname "$0")/../.."
ESQUEMA=${ESQUEMA:-supabase/esquema.sql}
BIN=$(ls -d /usr/lib/postgresql/*/bin 2>/dev/null | sort -V | tail -1); BIN=${BIN:-$(dirname "$(command -v initdb || echo /no/hay)")}
[ -x "$BIN/initdb" ] || { echo "Falta Postgres (initdb)"; exit 1; }
D=$(mktemp -d)
como() { if [ "$(id -u)" = 0 ]; then su postgres -s /bin/bash -c "$1"; else bash -c "$1"; fi; } # Postgres no arranca como root
[ "$(id -u)" = 0 ] && chown postgres "$D"
trap 'como "$BIN/pg_ctl -D $D/d -m immediate stop" >/dev/null 2>&1 || true; rm -rf "$D"' EXIT
como "$BIN/initdb -D $D/d -U postgres -A trust >/dev/null && $BIN/pg_ctl -D $D/d -o \"-k $D -c listen_addresses=''\" -l $D/log -w start >/dev/null"
sql() { PGOPTIONS='-c client_min_messages=warning' psql -X -q -v ON_ERROR_STOP=1 -h "$D" -U postgres -d postgres "$@"; }
sql -f scripts/pruebas/supabase_minimo.sql
sql -f "$ESQUEMA"; sql -f "$ESQUEMA"
# esquema.sql ya tiene que incluir todos los cambios numerados: correrlos encima no puede cambiar nada
foto() { "$BIN/pg_dump" -h "$D" -U postgres -d postgres -s -n public | grep -vE '^.(un)?restrict '; sql -At -c 'select numero, nombre from cambios_base order by 1'; }
foto > "$D/antes"
for c in supabase/cambios/[0-9]*.sql; do sql -f "$c"; done
foto > "$D/despues"
diff "$D/antes" "$D/despues" || { echo "   FALLA  esquema.sql no incluye algún cambio de supabase/cambios/"; exit 1; }
echo "   ok     esquema.sql incluye los cambios numerados"
sql -At -f scripts/pruebas/permisos.sql
