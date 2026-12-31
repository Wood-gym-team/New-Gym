# Arma la versión de revisión de la app (un solo HTML, con fotos dentro y datos de ejemplo,
# sin Supabase) para publicarla como artifact de Claude. Uso: python3 scripts/artefacto/armar.py
# Deja salida-artefacto/app-gym.html (ignorado por git).
import json, re, base64, os, sys
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
APP = os.path.join(ROOT, 'app')
AQUI = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(ROOT, 'salida-artefacto')
cache = os.path.join(OUT, 'fotos'); os.makedirs(cache, exist_ok=True)
src = open(f'{APP}/catalogo.js', encoding='utf8').read()
cat = json.loads(src[src.index('{'):src.rindex('}') + 1])
def quieto(id):  # el cuadro quieto, chico; el movimiento no va: con todos el archivo pesaría más de 25 MB
    fn = os.path.join(cache, id.replace('/', '-') + '.webp')
    if not os.path.exists(fn) or os.path.getmtime(fn) < os.path.getmtime(f'{APP}/mov/{id}.webp'):  # si se volvió a dibujar, se rehace
        im = Image.open(f'{APP}/mov/{id}.webp').convert('RGBA'); im.thumbnail((300, 300)); im.save(fn, 'WEBP', quality=60)
    return 'data:image/webp;base64,' + base64.b64encode(open(fn, 'rb').read()).decode()
quietos = {k: quieto(k) for k in cat['EX']}
quietas = {k: quieto(f'mujer/{k}') for k, e in cat['EX'].items() if e.get('mj')}  # las que se ven solo si la persona es mujer
catjs = 'window.CATALOGO = ' + json.dumps(cat, ensure_ascii=False, separators=(',', ':')) + ';\nconst QUIETOS = ' + json.dumps(quietos, separators=(',', ':')) + ', QUIETAS = ' + json.dumps(quietas, separators=(',', ':')) + ';'
h = open(f'{APP}/index.html', encoding='utf8').read()
def rep(old, new, count=1):
    global h
    assert h.count(old) == count, (old, h.count(old)); h = h.replace(old, new)
rep("IMG[id] = movDe(id, 'webp');", 'IMG[id] = ELLA && QUIETAS[id] || QUIETOS[id];')
rep('<source type="image/avif" media="(prefers-reduced-motion: no-preference)" srcset="${movDe(id, \'avif\')}">', '')
rep('<link rel="manifest" href="manifest.webmanifest">\n', '')
h = re.sub(r'<link rel="preload" as="image" href="[^"]+">\n', '', h)  # las imágenes van dentro del archivo: no hace falta precargarlas
rep('<link rel="icon" href="iconos/favicon.ico?v=3" sizes="any">\n', '')
rep('<link rel="icon" href="iconos/icono-192.png?v=3" type="image/png">\n', '')
rep('<link rel="apple-touch-icon" href="iconos/icono-180.png?v=3">\n', '')
rep('<script src="errores.js"></script>\n', '')  # el artefacto no manda errores a la nube
rep('<script src="config.js" onerror="window.GYM_CONFIG = null"></script>', '<script>window.GYM_CONFIG = { revision: true };</script>')  # para que se vea el formulario de cuenta (la capa demo no usa la nube)
rep('<script src="instalar.js"></script>\n', '')  # el aviso de instalar no aplica dentro del artefacto
for nombre in ('parecido.js', 'reparto.js', 'fuentes.js', 'ciencia.js', 'ritmo.js', 'cuenta.js', 'notificaciones.js', 'foto-perfil.js', 'fisico.js', 'personaliza.js', 'peso.js', 'habitos.js', 'metas-mias.js', 'progreso.js', 'rachas.js', 'inicio.js', 'burbuja.js', 'ejercicios.js', 'filtros.js', 'temporada.js', 'versiones.js', 'plan.js', 'adaptar.js', 'comodin.js', 'rutinas-base.js', 'carpetas.js', 'nombres.js', 'semana.js', 'editar-rutina.js', 'arrastrar.js', 'porque.js', 'sesion.js', 'reloj.js', 'segundos.js', 'cardio.js', 'resumen.js', 'notas.js', 'guardar.js', 'marcar.js'):
    rep(f'<script src="{nombre}?v=__VERSION__"></script>', '<script>\n' + open(f'{APP}/{nombre}', encoding='utf8').read() + '\n</script>')
rep('<script src="catalogo.js"></script>', '<script>\n' + catjs + '\n</script>')
rep('<script src="armar-rutina.js"></script>', '<script>\n' + open(f'{APP}/armar-rutina.js', encoding='utf8').read() + '\n</script>')
for ruta, tipo in (
    ('iconos/logo-madera.webp', 'webp'),
    ('iconos/logo-wood.png', 'png'),
    ('iconos/logo-apilado-madera.webp', 'webp'),
    ('iconos/logo-apilado-wood.png', 'png'),
    ('iconos/paginas/progreso.webp', 'webp'),
    ('iconos/paginas/entrenamiento.webp', 'webp'),
):
    with open(f'{APP}/{ruta}', 'rb') as archivo:
        url = f'data:image/{tipo};base64,' + base64.b64encode(archivo.read()).decode()
    h = h.replace(ruta, url)  # La ruta puede aparecer en src o en el código.
for f in sorted(os.listdir(f'{APP}/fondos')):  # los dibujos del fondo del acabado Vidrio
    rep(f'url("fondos/{f}")', 'url("data:image/webp;base64,' + base64.b64encode(open(f'{APP}/fondos/{f}', 'rb').read()).decode() + '")')
rep('<link rel="preload" as="font" type="font/woff2" href="fuentes/google-sans.woff2" crossorigin>\n', '')
fuente = 'data:font/woff2;base64,' + base64.b64encode(open(f'{APP}/fuentes/google-sans.woff2', 'rb').read()).decode()
rep('url("fuentes/google-sans.woff2")', f'url("{fuente}")')
muneco = 'data:image/webp;base64,' + base64.b64encode(open(f'{APP}/mapa-muscular-madera-dorada.webp', 'rb').read()).decode()
rep('<script src="muneco.js"></script>', '<script>\nwindow.MUNECO_IMAGEN = ' + json.dumps(muneco) + ';\n'
    + open(f'{APP}/muneco.js', encoding='utf8').read() + '\n</script>')
# el muñeco mujer, que la app baja solo si hace falta, acá va siempre: el artefacto no puede pedir otros archivos
for f, antes in (('muneco-3d-datos.js', ''), ('muneco-3d.js', 'muneco-3d-mujer.js')):
    rep(f'<script src="{f}?v=__VERSION__"></script>', '<script>\n' + ''.join(open(f'{APP}/{x}', encoding='utf8').read() for x in (antes, f) if x) + '\n</script>')
rep('<!doctype html>\n<html lang="es">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n<title>Woodgym</title>\n', '<title>Woodgym</title>\n<meta name="claude:viewport-fit-sides" content="cover">\n'
    # el visor del artefacto pinta el body de blanco; la app pone el fondo en <html> (PR 112), así que el body va transparente
    '<style>body{background:transparent}</style>\n')
rep('</head>\n<body>\n', '')
# el visor de artefactos pone data-theme="light"/"dark" en <html> según el modo de claude.ai y pisaba el tema de la app;
# en el artefacto la app usa data-tema, que el visor no toca (woodgym.fit no cambia)
h = h.replace('data-theme', 'data-tema').replace('dataset.theme', 'dataset.tema')
rep('</body>\n</html>', '')
# versión de revisión: entra directo, sin pantalla de cuenta
rep("if (!e.usuario && !invitado) {", "if (false) {")
i = h.index('<script type="module">'); j = h.index('</script>', i) + len('</script>')
h = h[:i] + '<script>\n' + open(f'{APP}/datos-demo.js', encoding='utf8').read() + '\nwindow.arrancarApp(window.crearDatosDemo);\n</script>' + h[j:]
open(os.path.join(OUT, 'app-gym.html'), 'w', encoding='utf8').write(h)
print(len(h))
