#!/usr/bin/env bash
# Verificaciones obligatorias antes de dar un cambio por terminado (REGLAS.md 5).
#
#   bash scripts/verificar.sh
#
# Tiene que terminar en "TODO OK".

set -uo pipefail
cd "$(dirname "$0")/.."
fallas=0

echo "== Datos (data/) =="
if python3 scripts/validar_datos.py >/dev/null; then
    echo "   ok"
else
    echo "   FALLA: python3 scripts/validar_datos.py"
    fallas=$((fallas + 1))
fi

echo "== Catálogo de la app (app/catalogo.js) =="
if python3 scripts/armar_catalogo.py --revisar; then
    echo "   ok"
else
    fallas=$((fallas + 1))
fi

echo "== Fuentes científicas (ciencia/) =="
python3 scripts/ciencia.py revisar || fallas=$((fallas + 1))

echo "== Sintaxis de los scripts de Python =="
if git ls-files -co --exclude-standard '*.py' | python3 -c "
import ast, sys
mal = 0
for f in sys.stdin.read().split('\n'):
    if f:
        try: ast.parse(open(f, encoding='utf-8').read())
        except FileNotFoundError: pass
        except SyntaxError as e: mal = 1; print(f'   FALLA: {f}:{e.lineno} {e.msg}')
sys.exit(mal)"; then
    echo "   ok"
else
    fallas=$((fallas + 1))
fi

echo "== JavaScript del prototipo =="
if command -v node >/dev/null; then
    tmp=$(mktemp --suffix=.js)
    python3 - "$tmp" <<'PY'
import re, sys
html = open("prototipo/index.html", encoding="utf-8").read()
bloques = re.findall(r"<script>(.*?)</script>", html, re.S)
open(sys.argv[1], "w", encoding="utf-8").write("\n;\n".join(bloques))
PY
    if node --check "$tmp"; then echo "   ok"; else echo "   FALLA: error de sintaxis en prototipo/index.html"; fallas=$((fallas + 1)); fi
    rm -f "$tmp"
else
    echo "   (se omite: no hay node en este entorno)"
fi

echo "== JavaScript de app/ =="
if command -v node >/dev/null; then
    malos=0
    while IFS= read -r f; do node --check "$f" 2>/dev/null || { echo "   FALLA: $f"; malos=1; }; done < <(git ls-files 'app/*.js')
    tmp=$(mktemp --suffix=.js)
    python3 - "$tmp" <<'PY'
import re, sys
html = open("app/index.html", encoding="utf-8").read()
open(sys.argv[1], "w", encoding="utf-8").write("\n;\n".join(re.findall(r"<script>(.*?)</script>", html, re.S)))
PY
    node --check "$tmp" 2>/dev/null || { echo "   FALLA: app/index.html"; malos=1; }
    rm -f "$tmp"
    if [ "$malos" -eq 0 ]; then echo "   ok"; else fallas=$((fallas + 1)); fi
else
    echo "   (se omite: no hay node en este entorno)"
fi

echo "== Tamaños de letra de la app =="
sueltos=$(python3 - <<'PY'
import re
import glob
css = re.search(r"<style>(.*?)</style>", open("app/index.html", encoding="utf-8").read(), re.S).group(1)
css += "".join(open(f, encoding="utf-8").read() for f in glob.glob("app/*.js"))
print("\n".join(sorted({x.strip() for x in re.findall(r"font-size:\s*([^;}]+)", css) if "var(--t-" not in x})))
PY
)
if [ -z "$sueltos" ]; then echo "   ok"; else echo "   FALLA: usa las medidas --t-… de :root, no $sueltos"; fallas=$((fallas + 1)); fi

echo "== Sin secretos =="
if git ls-files --error-unmatch app/config.js >/dev/null 2>&1; then
    echo "   FALLA: app/config.js está versionado; va solo en tu aparato y en Cloudflare"
    fallas=$((fallas + 1))
fi
if git grep -nIE "script\.google\.com/macros/s/|AKfyc[A-Za-z0-9_-]{20,}|ghp_[A-Za-z0-9]{20,}|AIza[0-9A-Za-z_-]{30,}|sb_secret_[A-Za-z0-9_-]{10,}|sb_publishable_[A-Za-z0-9_-]{10,}|c2VydmljZV9yb2xl|[a-z0-9]{20}\.supabase\.co" -- . ':!scripts/verificar.sh' >/dev/null; then
    echo "   FALLA: parece haber una URL de Apps Script o una clave versionada"
    fallas=$((fallas + 1))
else
    echo "   ok"
fi

echo
if [ "$fallas" -eq 0 ]; then echo "TODO OK"; else echo "$fallas FALLA(S)"; exit 1; fi
