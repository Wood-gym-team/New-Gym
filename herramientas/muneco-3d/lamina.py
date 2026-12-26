# Lámina maestra: el cuerpo de pie, una vista por imagen. Uso: CUERPO=mujer python3 lamina.py <carpeta> <alto en px> <muestras> <vistas: 0,40,90,180> [músculos en rojo]
import sys
from pose import *
car,alto,mu=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); rojo=tuple(sys.argv[5].split(',')) if len(sys.argv)>5 else ()
for az in map(float,sys.argv[4].split(',')):
    limpia(); V=tela(V0.copy()); muneco(V,rojo); sombra(); luces_camara((0,.01,.86),6.0,az,6,85,(int(alto*.60),alto),mu); c=bpy.context.scene.camera.data; c.sensor_fit='VERTICAL'; c.sensor_height=36; c.lens=112; pinta(f'{car}/{CUERPO}-{int(az)}.png')
