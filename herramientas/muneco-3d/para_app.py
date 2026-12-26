# Pasa los cuadros ya dibujados a la app: app/mov/<id>.avif (movimiento) y <id>.webp (quieto).
# Uso: python3 para_app.py carpeta_de_cuadros id1 [id2 ...]   (cuadros de ejercicios.py a 480 px, con los k de abajo)
# Con CUERPO=mujer delante son los de ella: van a app/mov/mujer/ y la app los muestra solo si la persona es mujer.
import json, math, os, re, subprocess, sys
from PIL import Image
RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
ELLA = os.environ.get('CUERPO') == 'mujer'; CARPETA, CAMPO = ('app/mov/mujer', 'mujer') if ELLA else ('app/mov', 'dibujo'); APP = os.path.join(RAIZ, CARPETA)
IDA = '0 0.017 0.067 0.1464 0.25 0.3706 0.5 0.6294 0.75 0.8536 0.933 0.983 1'.split()   # va y vuelve
VUELTA = ['%g' % (i / 20) for i in range(20)]                                            # los de CICLO, que no se devuelven
FINO = ['%g' % round((1 - math.cos(math.pi * i / 24)) / 2, 4) for i in range(25)]        # el doble de cuadros, para los de abajo
LARGOS = {'muscle_up', 'flexion_plus', 'flexion_explosiva', 'limpiaparabrisas'}                # movimiento con varias partes: va y vuelve con más cuadros
SOLO_IDA = {'dominadas_negativas'}    # se trabaja solo la bajada: baja lento y parte de nuevo desde arriba

def pasar(carpeta, n):
    f = lambda k: os.path.join(carpeta, f'{n}_{k}.png')
    fino = n in LARGOS | SOLO_IDA; ciclo = not fino and not os.path.exists(f('0.017')); im = [Image.open(f(k)).convert('RGBA') for k in (FINO if fino else VUELTA if ciclo else IDA)]
    seq, d = (im, [90] * 20) if ciclo else (im + im[-2:0:-1], ([300] + [80] * 11) * 2)
    if n in LARGOS: d = ([300] + [70] * 23) * 2
    if n in SOLO_IDA: seq, d = im, [600] + [120] * 23 + [700]
    seq[0].save(os.path.join(APP, n + '.avif'), save_all=True, append_images=seq[1:], duration=d, quality=56, speed=6)
    im[0].save(os.path.join(APP, n + '.webp'), quality=80, method=5)

def anotar(n):
    # Si la app ya muestra este ejercicio, sube su «dibujo» en data/ejercicios.json: el celular guarda cada archivo y sin eso no pide el nuevo.
    # El de ella es «mujer», y va desde el primero: así la app sabe que ese ejercicio tiene su versión
    git = lambda a: subprocess.run(['git', '-C', RAIZ, 'show', f'origin/main:{a}'], capture_output=True); nuevo = git(f'{CARPETA}/{n}.avif').returncode != 0
    if nuevo and not ELLA: return
    v = 1 if nuevo else next(e for e in json.loads(git('data/ejercicios.json').stdout)['ejercicios'] if e['id'] == n).get(CAMPO, 1) + 1
    ruta = os.path.join(RAIZ, 'data', 'ejercicios.json'); t = open(ruta, encoding='utf8').read()
    antes = r'(\{"id": "%s",(?: "dibujo": \d+,)?)( "mujer": \d+,)?' if ELLA else r'(\{"id": "%s",)( "dibujo": \d+,)?'
    t = re.sub(antes % n, r'\1 "%s": %d,' % (CAMPO, v), t); open(ruta, 'w', encoding='utf8').write(t)

if __name__ == '__main__':
    os.makedirs(APP, exist_ok=True)
    for n in sys.argv[2:]:
        pasar(sys.argv[1], n); anotar(n); print(n)
    print('Ahora: python3 scripts/armar_catalogo.py')
