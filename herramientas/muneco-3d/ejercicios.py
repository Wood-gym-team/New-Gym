# Paso 3: junta los ejercicios de los ej_*.py (con el mismo id de data/ejercicios.json) y los dibuja. Uso en LEEME.md
from apoyo import *
import sys, ej_empuje, ej_empuje3, ej_tiron, ej_tiron2, ej_hombro, ej_triceps, ej_biceps, ej_bisagra, ej_sentadilla, ej_pierna, ej_pierna2, ej_core, ej_abdomen, ej_casa, ej_banda, ej_calistenia, ej_nuevos, ej_nuevos2, ej_cardio
TODOS={**ej_empuje.TODOS,**ej_empuje3.TODOS,**ej_tiron.TODOS,**ej_tiron2.TODOS,**ej_hombro.TODOS,**ej_triceps.TODOS,**ej_biceps.TODOS,**ej_bisagra.TODOS,**ej_sentadilla.TODOS,**ej_pierna.TODOS,**ej_pierna2.TODOS,**ej_core.TODOS,**ej_abdomen.TODOS,**ej_casa.TODOS,**ej_banda.TODOS,**ej_calistenia.TODOS,**ej_nuevos.TODOS,**ej_nuevos2.TODOS,**ej_cardio.TODOS}
CICLO={**ej_biceps.CICLO,**ej_sentadilla.CICLO,**ej_pierna2.CICLO,**ej_abdomen.CICLO,**ej_cardio.CICLO}      # los que vuelven al inicio sin rebobinar, con sus dos cuadros para la foto quieta
def puntos():
    dg=bpy.context.evaluated_depsgraph_get(); return np.concatenate([A3([o.matrix_world@v.co for v in o.data.vertices]) for o in bpy.data.objects if o.type=='MESH'])
if __name__=='__main__':
    # python3 ejercicios.py ancho muestras ejercicio[:az:el],... carpeta [k1,k2,...]   (k: 0 = inicio, 1 = final)
    W_,mu=int(sys.argv[1]),int(sys.argv[2]); asp=1.5; dest=os.path.abspath(sys.argv[4] if len(sys.argv)>4 else AQUI+'/salida'); os.makedirs(dest,exist_ok=True)
    ks=[float(a) for a in sys.argv[5].split(',')] if len(sys.argv)>5 else [0,1]
    for n in sys.argv[3].split(','):
        n,*o=n.split(':'); P=[]
        for k in(0,.25,.5,1) if n in CICLO else (0,.5,1): print(n,k); limpia(); c=TODOS[n](k); P.append(puntos())
        if o: c['az'],c['el']=float(o[0]),float(o[1])
        obj,D=encuadra(np.concatenate(P),c['az'],c['el'],asp=asp)
        for k in ks:
            limpia(); TODOS[n](k); sombra(); luces_camara(obj,D,c['az'],c['el'],res=(W_,int(W_/asp)),muestras=mu); pinta(f'{dest}/{n}{"_"+o[0] if o else ""}_{k:g}.png')
