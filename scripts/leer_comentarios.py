#!/usr/bin/env python3
"""Lee los comentarios de la burbuja desde Supabase con la cuenta lectora.

    python3 scripts/leer_comentarios.py              # pendientes
    python3 scripts/leer_comentarios.py --todos      # también los resueltos
    python3 scripts/leer_comentarios.py --json       # crudo, para procesar

Necesita cuatro variables de entorno (nunca en el repo, que es público):
    SUPABASE_URL     https://<ref>.supabase.co
    SUPABASE_CLAVE   la clave pública (publishable/anon)
    LECTOR_CORREO    correo de la cuenta lectora
    LECTOR_CLAVE     contraseña de la cuenta lectora

La cuenta lectora solo puede leer comentarios (ver supabase/LEEME.md).
Sin dependencias: solo la biblioteca estándar de Python.
"""
import json
import os
import sys
import urllib.error
import urllib.parse
import urllib.request

FALTAN = [v for v in ("SUPABASE_URL", "SUPABASE_CLAVE", "LECTOR_CORREO", "LECTOR_CLAVE") if not os.environ.get(v)]


def pedir(url, clave, token=None, cuerpo=None):
    cab = {"apikey": clave, "Content-Type": "application/json"}
    if token:
        cab["Authorization"] = "Bearer " + token
    datos = json.dumps(cuerpo).encode() if cuerpo is not None else None
    req = urllib.request.Request(url, data=datos, headers=cab, method="POST" if datos else "GET")
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return json.load(r)
    except urllib.error.HTTPError as e:
        detalle = e.read().decode(errors="replace")[:300]
        sys.exit(f"Supabase respondió {e.code}: {detalle}")
    except urllib.error.URLError as e:
        sys.exit(f"No se pudo llegar a Supabase: {e.reason}")


def main():
    if FALTAN:
        sys.exit("Faltan variables de entorno: " + ", ".join(FALTAN))
    base = os.environ["SUPABASE_URL"].rstrip("/")
    clave = os.environ["SUPABASE_CLAVE"]
    sesion = pedir(f"{base}/auth/v1/token?grant_type=password", clave,
                   cuerpo={"email": os.environ["LECTOR_CORREO"], "password": os.environ["LECTOR_CLAVE"]})
    token = sesion.get("access_token")
    if not token:
        sys.exit("No se pudo entrar con la cuenta lectora.")

    filtro = {"select": "id,email,texto,pantalla,elemento,version,creado_en,resuelto,x,y,vista",
              "order": "creado_en.desc", "limit": "500"}
    if "--todos" not in sys.argv:
        filtro["resuelto"] = "eq.false"
    filas = pedir(f"{base}/rest/v1/comentarios?" + urllib.parse.urlencode(filtro), clave, token=token)

    if "--json" in sys.argv:
        print(json.dumps(filas, ensure_ascii=False, indent=2))
        return
    if not filas:
        print("No hay comentarios" + ("." if "--todos" in sys.argv else " pendientes."))
        return
    for c in filas:
        estado = "resuelto" if c.get("resuelto") else "pendiente"
        punto = f" · punto {c['x']:.2f},{c['y']:.2f}" if c.get("x") is not None and c.get("y") is not None else ""
        print(f"[{(c.get('creado_en') or '')[:16].replace('T', ' ')}] {c.get('email') or 'sin correo'} · {estado}")
        print(f"  Pantalla: {c.get('pantalla') or '-'}{punto}" + (f" · elemento: {c['elemento']}" if c.get("elemento") else ""))
        print("  " + (c.get("texto") or "").replace("\n", "\n  "))
        print()
    print(f"{len(filas)} comentario(s).")


if __name__ == "__main__":
    main()
