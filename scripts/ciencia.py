#!/usr/bin/env python3
"""La biblioteca científica de Woodgym (carpeta ciencia/). Cómo se usa: ciencia/LEEME.md.

  python3 scripts/ciencia.py buscar "series por semana"   busca en las fichas y en los textos completos
  python3 scripts/ciencia.py ver pelland2026              muestra una ficha
  python3 scripts/ciencia.py traer PMC10933212            baja un artículo abierto y arma su ficha para completar
  python3 scripts/ciencia.py armar                        rehace ciencia/INDICE.md y app/fuentes.js
  python3 scripts/ciencia.py revisar                      avisa si algo de la app no tiene fuente (lo corre verificar.sh)
"""
import glob, html, json, math, os, re, sys, unicodedata, urllib.request

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BIB = os.path.join(RAIZ, 'ciencia')
LECTURAS = {'texto': 'texto completo', 'lector': 'texto completo, con un lector de páginas', 'resumen': 'solo el resumen', 'pagina': 'la página oficial', 'indirecta': 'a través de otro sitio'}
A_MEDIAS = ('resumen', 'indirecta')  # las demás se leyeron enteras
CAMPOS = ('clave', 'titulo', 'autores', 'anio', 'url', 'licencia', 'tipo', 'muestra', 'resultado', 'limites', 'lectura')
ESTADOS = ('fuente', 'criterio', 'persona')
DEPOSITO = 'https://pmc-oa-opendata.s3.amazonaws.com'


def lee(ruta):
    with open(ruta, encoding='utf-8') as f:
        return f.read()


def escribe(ruta, texto):
    with open(ruta, 'w', encoding='utf-8') as f:
        f.write(texto)


def fichas():
    return {os.path.basename(p)[:-5]: json.loads(lee(p)) for p in sorted(glob.glob(os.path.join(BIB, 'fichas', '*.json')))}


def plano(s):
    s = unicodedata.normalize('NFKD', s or '').encode('ascii', 'ignore').decode().lower()
    return [w for w in re.findall(r'[a-z0-9]+', s) if len(w) > 2 or w.isdigit()]


def corto(f):
    a = f['autores'][0] if f['autores'] else ''
    if f.get('pmcid') and len(f['autores']) > 1:
        a = a.rsplit(' ', 1)[0] + ' et al.'
    return f"{a} {f['anio'] or ''}".strip()


# ---- buscar -------------------------------------------------------------------------------------------------------

def trozos():
    """Cada ficha es un trozo; cada texto completo se parte cada unas 180 palabras."""
    for k, f in fichas().items():
        yield k, 'ficha', ' '.join([f['titulo'] or '', corto(f), f['revista'] or '', *f['resultado'], f['limites'] or '', f['muestra'] or '']), 2.0
        if f.get('texto'):
            palabras = lee(os.path.join(BIB, f['texto'])).split()
            for i in range(0, len(palabras), 150):
                yield k, 'texto', ' '.join(palabras[i:i + 180]), 1.0


def buscar(consulta, n=8):
    # BM25: el orden de relevancia de siempre en buscadores; no necesita instalar nada
    q = set(plano(consulta))
    todos = [(k, tipo, txt, peso, plano(txt)) for k, tipo, txt, peso in trozos()]
    media = sum(len(t[4]) for t in todos) / len(todos)
    en = {w: sum(1 for t in todos if w in t[4]) for w in q}
    res = []
    for k, tipo, txt, peso, pal in todos:
        s = 0
        for w in q:
            tf = pal.count(w)
            if tf:
                s += math.log(1 + (len(todos) - en[w] + .5) / (en[w] + .5)) * tf * 2.2 / (tf + 1.2 * (.25 + .75 * len(pal) / media))
        if s:
            res.append((s * peso, k, tipo, txt))
    vistos, salida = set(), []
    for s, k, tipo, txt in sorted(res, reverse=True):
        if k in vistos:
            continue
        vistos.add(k)
        salida.append((s, k, tipo, txt))
        if len(salida) == n:
            break
    F = fichas()
    for s, k, tipo, txt in salida:
        f = F[k]
        print(f"\n{k}  ·  {corto(f)}  ·  {f['tipo']}  ·  leído: {LECTURAS[f['lectura']]}\n  {f['url']}")
        for r in f['resultado']:
            print('  ' + r)
        if f['limites']:
            print('  Ojo: ' + f['limites'])
        if tipo == 'texto':
            pos = min((txt.lower().find(w) for w in q if w in txt.lower()), default=0)
            print('  En el texto: …' + txt[max(0, pos - 150):pos + 350] + '…')
    if not salida:
        print('Nada con esas palabras. Los textos completos están en inglés: prueba también en inglés.')


# ---- traer --------------------------------------------------------------------------------------------------------

def tablas(xml):
    o = []
    limpio = lambda s: re.sub(r'\s+', ' ', re.sub('<[^>]+>', ' ', s or '')).strip()
    for t in re.findall(r'<table-wrap\b.*?</table-wrap>', xml, re.S):
        o.append('\n### ' + limpio(' '.join(re.findall(r'<label>.*?</label>|<caption>.*?</caption>', t, re.S))))
        for r in re.findall(r'<tr\b.*?</tr>', t, re.S):
            c = [limpio(z) for z in re.findall(r'<t[dh]\b[^>]*?(?:/>|>(.*?)</t[dh]>)', r, re.S)]
            if any(c):
                o.append('| ' + ' | '.join(c) + ' |')
    return html.unescape('\n'.join(o))


def traer(pmc):
    pmc = 'PMC' + re.sub(r'\D', '', pmc)
    baja = lambda u: urllib.request.urlopen(u, timeout=60).read().decode('utf-8')
    for v in (1, 2, 3, 4):
        base = f'{DEPOSITO}/{pmc}.{v}/{pmc}.{v}'
        try:
            m = json.loads(baja(base + '.json'))
            break
        except OSError:
            continue
    else:
        sys.exit(f'{pmc} no está en el depósito abierto de PubMed Central.')
    xml, lic = baja(base + '.xml'), m.get('license_code') or 'no indicada'
    grupo = (re.search(r'<contrib-group.*?</contrib-group>', xml, re.S) or [''])[0]
    limpio = lambda s: html.unescape(re.sub('<[^>]+>', '', s or ''))
    autores = [f'{limpio(s)} {limpio(g)}'.strip() for s, g in re.findall(r'<surname[^>]*>(.*?)</surname>\s*(?:<given-names[^>]*>(.*?)</given-names>)?', grupo, re.S)]
    anio = re.search(r'\b(?:19|20)\d\d\b', m['citation'])
    anio = int(anio[0]) if anio else None
    apellido = limpio((re.search(r'<surname[^>]*>(.*?)</surname>', grupo, re.S) or ['', 'autor'])[1])
    clave = ''.join(plano(apellido)) + str(anio or '')
    while os.path.exists(os.path.join(BIB, 'fichas', clave + '.json')):
        clave += 'b'
    abierto = lic == 'CC BY'
    if abierto:
        t = re.sub(r'\s*[\w.+-]+@[\w-]+\.[\w.-]+', '', baja(base + '.txt')).strip()
        tb = tablas(xml)
        escribe(os.path.join(BIB, 'textos', pmc + '.txt'), t + ('\n\nTABLAS\n==============================\n' + tb if tb else '') + '\n')
    f = dict(clave=clave, titulo=html.unescape(m['title']), autores=autores, anio=anio, revista=m['citation'].split('.')[0], cita=m['citation'],
             doi=m.get('doi'), pmid=str(m['pmid']) if m.get('pmid') else None, pmcid=pmc, url=f'https://pmc.ncbi.nlm.nih.gov/articles/{pmc}/', licencia=lic,
             tipo='', muestra=None, resultado=[], limites='', lectura='texto', texto=f'textos/{pmc}.txt' if abierto else None, mapa_postura=[], otros_enlaces=[])
    escribe(os.path.join(BIB, 'fichas', clave + '.json'), json.dumps(f, ensure_ascii=False, indent=1) + '\n')
    print(f"ciencia/fichas/{clave}.json lista ({lic}). Completa tipo, muestra, resultado y límites después de leerlo.")
    if not abierto:
        print('Su licencia no deja copiarlo entero en un repo público: guarda solo la ficha.')


# ---- armar --------------------------------------------------------------------------------------------------------

def numeros():
    return json.loads(lee(os.path.join(BIB, 'numeros.json')))


def en_pantalla():
    """Las fuentes que la app muestra: las de los números, los músculos y los estudios de sustitutos."""
    usadas = {k for n in numeros()['numeros'] for k in n.get('fuentes', [])}
    ruta = os.path.join(RAIZ, 'data', 'evidencia-musculos.json')
    if os.path.exists(ruta):
        usadas |= {k for r in json.loads(lee(ruta))['reglas'] for k in r['fuentes']}
    return usadas


def armar(solo_revisar=False):
    F, usa = fichas(), {}
    for n in numeros()['numeros']:
        for k in n.get('fuentes', []):
            usa.setdefault(k, []).append(n['que'])
    enteras = [k for k, f in F.items() if f['lectura'] not in A_MEDIAS]
    resto = [k for k in F if k not in enteras]
    cerradas = [k for k in resto if F[k].get('sin_copia')]
    otras = [k for k in resto if k not in cerradas]
    o = ['# Índice de la biblioteca', '', f'{len(F)} fuentes. Lo arma `python3 scripts/ciencia.py armar`: no lo edites a mano.', '',
         f'- [Leídas enteras](#leídas-enteras): {len(enteras)}', f'- [Sin copia abierta](#sin-copia-abierta): {len(cerradas)}. Se buscó el texto completo y no está abierto: solo se leyó el resumen',
         *([f'- [Leídas a medias por otra razón](#leídas-a-medias-por-otra-razón): {len(otras)}'] if otras else [])]
    for titulo, claves in (('Leídas enteras', enteras), ('Sin copia abierta', cerradas), ('Leídas a medias por otra razón', otras)):
        if not claves:
            continue
        o += ['', f'## {titulo}', '', '| Clave | Fuente | Tipo | Muestra | Qué dice | Leído | Dónde la usa la app |', '|---|---|---|---|---|---|---|']
        for k in claves:
            f = F[k]
            nombre = f"[{corto(f)}]({f['url']})" + (f" · [texto]({f['texto']})" if f.get('texto') else '')
            donde = '; '.join(usa.get(k, [])) or ('Postura del muñeco: ' + ', '.join(f['mapa_postura']) if f.get('mapa_postura') else '')
            leido = LECTURAS.get(f['lectura'], '?') + (f"; buscada el {f['sin_copia']}" if f.get('sin_copia') else '')
            o.append('| ' + ' | '.join(str(x or '').replace('|', '/').replace('\n', ' ') for x in
                     (f'`{k}`', nombre, f['tipo'], f['muestra'], ' '.join(f['resultado']), leido, donde)) + ' |')
    en = en_pantalla()
    js = {k: {'a': corto(f), 't': f['tipo'], 'm': f['muestra'] or '', 'r': f['resultado'][0], 'l': f['limites'] or '', 'u': f['url'], 'c': LECTURAS[f['lectura']]}
          for k, f in F.items() if k in en}
    nums = {n['id']: {'q': n['que'], 'v': n['valor'], 'e': n['estado'], 'n': n.get('nota', ''), 'f': n.get('fuentes', [])}
            for n in numeros()['numeros'] if n.get('en_app')}
    salidas = {
        os.path.join(BIB, 'INDICE.md'): '\n'.join(o) + '\n',
        os.path.join(RAIZ, 'app', 'fuentes.js'): '// Lo arma scripts/ciencia.py desde ciencia/: no lo edites a mano.\nconst FUENTES = '
        + json.dumps(js, ensure_ascii=False, indent=0) + ';\nconst NUMEROS = ' + json.dumps(nums, ensure_ascii=False, indent=0) + ';\n',
    }
    malos = []
    for ruta, txt in salidas.items():
        if solo_revisar:
            if not os.path.exists(ruta) or lee(ruta) != txt:
                malos.append(f'{os.path.relpath(ruta, RAIZ)} está viejo: corre python3 scripts/ciencia.py armar')
        else:
            escribe(ruta, txt)
    return malos


# ---- revisar ------------------------------------------------------------------------------------------------------

def norma(u):
    m = re.search(r'PMC(\d+)', u)
    if m:
        return 'PMC' + m[1]
    m = re.search(r'pubmed\.ncbi\.nlm\.nih\.gov/(\d+)', u)
    return m[1] if m else re.sub(r'^https?://(www\.)?', '', u).rstrip('/')


def revisar():
    F, mal = fichas(), []
    enlaces = {}
    for k, f in F.items():
        falta = [c for c in CAMPOS if c not in f]
        if falta:
            mal.append(f'ficha {k}: faltan los campos {", ".join(falta)}')
            continue
        if k != f['clave']:
            mal.append(f'ficha {k}: la clave no coincide con el nombre del archivo')
        if not f['tipo'] or not f['resultado']:
            mal.append(f'ficha {k}: sin tipo o sin resultado: falta leerla y completarla')
        if f['lectura'] not in LECTURAS:
            mal.append(f'ficha {k}: lectura "{f["lectura"]}" no existe')
        if f.get('sin_copia') and f['lectura'] not in A_MEDIAS:
            mal.append(f'ficha {k}: ya se leyó entera: quítale "sin_copia"')
        if f.get('texto') and (f['licencia'] != 'CC BY' or not os.path.exists(os.path.join(BIB, f['texto']))):
            mal.append(f'ficha {k}: el texto completo no está o su licencia no permite publicarlo')
        for u in [f['url'], *f.get('otros_enlaces', []), *(['PMC' + f['pmcid'][3:]] if f.get('pmcid') else [])]:
            enlaces[norma(u)] = k
        if f.get('pmid'):
            enlaces[f['pmid']] = k
    # 1. todo estudio que la app o las posturas citan tiene su ficha
    for clave, e in json.loads(lee(os.path.join(RAIZ, 'data', 'estudios.json')))['estudios'].items():
        if norma(e['url']) not in enlaces:
            mal.append(f'data/estudios.json: {clave} no tiene ficha en ciencia/')
    rangos = lee(os.path.join(RAIZ, 'herramientas', 'muneco-3d', 'rangos.py'))
    citas = {'PMC' + n for n in re.findall(r'pmc\((\d+)\)', rangos)} | {norma(u) for u in re.findall(r"'(https?://[^']+)'", rangos) if '{n}' not in u}
    for u in sorted(citas - set(enlaces)):
        mal.append(f'herramientas/muneco-3d/rangos.py: {u} no tiene ficha en ciencia/')
    # 2. cada número registrado sigue igual en el código y tiene de dónde salir
    reg, vistos = numeros(), set()
    codigo = {}
    for n in reg['numeros']:
        if n['id'] in vistos:
            mal.append(f"numeros.json: {n['id']} está repetido")
        vistos.add(n['id'])
        if n['estado'] not in ESTADOS:
            mal.append(f"numeros.json: {n['id']} tiene un estado que no existe")
        if n['estado'] == 'fuente' and not n.get('fuentes'):
            mal.append(f"numeros.json: {n['id']} dice que tiene fuente y no la nombra")
        for k in n.get('fuentes', []):
            if k not in F:
                mal.append(f"numeros.json: {n['id']} cita {k}, que no tiene ficha")
        for archivo, texto in n['codigo'].items():
            codigo.setdefault(archivo, lee(os.path.join(RAIZ, archivo)))
            if texto not in codigo[archivo]:
                mal.append(f"{archivo}: cambió «{texto[:60]}» ({n['id']}). Si el número cambió, actualiza ciencia/numeros.json con su fuente")
    # 3. un número nuevo en los archivos de entrenamiento también tiene que estar registrado
    for archivo in reg['vigilados']:
        txt = lee(os.path.join(RAIZ, archivo))
        for m in re.finditer(r'^const ([A-Z][A-Z0-9_]+) = (.*)$', txt, re.M):
            if re.search(r'\d', re.sub(r"'[^']*'|/\*.*?\*/|//.*", '', m[2])) and not any(m[1] in n['codigo'].get(archivo, '') for n in reg['numeros']) and m[1] not in reg['no_son_ciencia']:
                mal.append(f'{archivo}: {m[1]} tiene números y no está en ciencia/numeros.json: anota de dónde salen')
    mal += armar(solo_revisar=True)
    if mal:
        print('\n'.join('   FALLA: ' + x for x in mal))
        sys.exit(1)
    sin = [n for n in reg['numeros'] if n['estado'] != 'fuente']
    print(f"   ok: {len(F)} fuentes, {len(reg['numeros'])} números; {len(sin)} son criterio de una persona y así se dice")


if __name__ == '__main__':
    a = sys.argv[1:]
    if a[:1] == ['buscar'] and len(a) > 1:
        buscar(' '.join(a[1:]))
    elif a[:1] == ['ver'] and len(a) == 2:
        print(json.dumps(fichas()[a[1]], ensure_ascii=False, indent=1))
    elif a[:1] == ['traer'] and len(a) > 1:
        for x in a[1:]:
            traer(x)
    elif a == ['armar']:
        armar()
        print('Listo: ciencia/INDICE.md y app/fuentes.js')
    elif a == ['revisar']:
        revisar()
    else:
        print(__doc__)
