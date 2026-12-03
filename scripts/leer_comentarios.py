#!/usr/bin/env python3
"""Lee, responde y resuelve los comentarios de la burbuja con la cuenta de Claude.

    python3 scripts/leer_comentarios.py                       # pendientes
    python3 scripts/leer_comentarios.py --todos               # también los resueltos
    python3 scripts/leer_comentarios.py --json                # crudo, para procesar
    python3 scripts/leer_comentarios.py --responder ID "texto"  # la ve quien comentó
    python3 scripts/leer_comentarios.py --resolver ID         # (o --reabrir ID)

Responder y resolver se pueden juntar: --responder ID "texto" --resolver ID.

Necesita cuatro variables de entorno (nunca en el repo, que es público):
    SUPABASE_URL     https://<ref>.supabase.co
    SUPABASE_CLAVE   la clave pública (publishable/anon)
    LECTOR_CORREO    correo de la cuenta lectora
    LECTOR_CLAVE     contraseña de la cuenta lectora

La cuenta solo puede leer comentarios, responderlos y marcarlos (ver supabase/LEEME.md).
Sin dependencias: solo la biblioteca estándar de Python.
"""
import json
import os
import sys
import urllib.error
import urllib.parse
import urllib.request

FALTAN = [v for v in ("SUPABASE_URL", "SUPABASE_CLAVE", "LECTOR_CORREO", "LECTOR_CLAVE") if not os.environ.get(v)]


def pedir(url, clave, token=None, cuerpo=None, metodo=None):
    cab = {"apikey": clave, "Content-Type": "application/json"}
    if token:
        cab["Authorization"] = "Bearer " + token
    if metodo == "PATCH":
        cab["Prefer"] = "return=representation"
    datos = json.dumps(cuerpo).encode() if cuerpo is not None else None
    req = urllib.request.Request(url, data=datos, headers=cab, method=metodo or ("POST" if datos else "GET"))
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

    cambios = {}
    args = sys.argv[1:]
    for opcion, campo, valor in (("--responder", "respuesta", None), ("--resolver", "resuelto", True), ("--reabrir", "resuelto", False)):
        if opcion in args:
            i = args.index(opcion)
            if i + 1 >= len(args) or (valor is None and i + 2 >= len(args)):
                sys.exit(f"Uso: {opcion} ID" + (' "texto"' if valor is None else ""))
            cambios.setdefault(args[i + 1], {})[campo] = args[i + 2] if valor is None else valor
    if cambios:
        for cid, cuerpo in cambios.items():
            filas = pedir(f"{base}/rest/v1/comentarios?id=eq.{urllib.parse.quote(cid)}", clave,
                          token=token, cuerpo=cuerpo, metodo="PATCH")
            if not filas:
                sys.exit(f"No se encontró el comentario {cid} (o la cuenta no tiene permiso).")
            print(f"Listo {cid}: " + ", ".join(f"{k}={v!r}" for k, v in cuerpo.items()))
        return

    filtro = {"select": "*",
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
        if c.get("respuesta"):
            print("  ↳ Respuesta: " + c["respuesta"].replace("\n", "\n    "))
        print(f"  id: {c.get('id')}")
        print()
    print(f"{len(filas)} comentario(s).")


if __name__ == "__main__":
    main()
