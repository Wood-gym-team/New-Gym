# Paso 3: las poses de cada ejercicio (0 = inicio, 1 = final) y su dibujo. Uso en LEEME.md
from pose import *
import sys
par=lambda f:{'l':f(1),'r':f(-1)}
def abierto(sg,g): g=math.radians(g); return (sg*math.sin(g),-math.cos(g),0)
def press_banca(k):
    E=equipo(); z=.45
    g=((.38,.985) if k==0 else (.27,.735)); bar=A3([0,g[0],g[1]])
    V,h,_=posa((0,0,z+.118),(0,1,.02),(0,0,1),par(lambda s:((s*.36,*g),(s,0,0),(s*(.55),-.55,-.55))),par(lambda s:((s*.27,-.40,.072),abierto(s,14),(s*.35,-.2,1))),curva=(-6,-6,2),cuello=(4,4),hombro=.10)
    muneco(V,{'pecho'},{'triceps','hombro_anterior'}); barra(bar,(1,0,0),E)
    caja((0,.36,z-.035),(.29,1.18,.07),E['tapiz'],bis=.02); tubo((0,-.16,z-.08),(0,.86,z-.08),E['marco']); 
    for y in(-.10,.80): tubo((0,y,.052),(0,y,z-.107),E['marco'])
    tubo((-.24,-.10,.025),(.24,-.10,.025),E['marco'])
    for s in(1,-1): tubo((s*.47,.66,.03),(s*.47,.66,1.02),E['marco']); caja((s*.47,.60,1.0),(.05,.10,.03),E['acero']); tubo((s*.47,.42,.025),(s*.47,.88,.025),E['marco'])
    tubo((-.445,.80,.025),(.445,.80,.025),E['marco'])
    return dict(obj=(0,.16,.56),dist=4.5,az=36,el=25)
def sentadilla(k):
    E=equipo(); inc,hz,cur=((4,.925,(0,0,2)) if k==0 else (38,.50,(-4,-4,-2))); y=0
    for _ in range(6):
        up=(0,-math.sin(math.radians(inc)),math.cos(math.radians(inc)))
        a=dict(cadera=(0,y,hz),arriba=up,frente=(0,-1,0),pies=par(lambda s:((s*.20,.03,.072),abierto(s,24),(s*.62,-1,0))),curva=cur,cuello=(-inc*.25,-inc*.25))
        V,h,_=posa(manos=par(lambda s:((s*.4,0,1.2),(s,0,0),(0,1,-1))),**a); b=h('spine_03',A3([0,.118,.60])); y+=-.045-b[1]
    V,h,_=posa(manos=par(lambda s:((s*.37,b[1],b[2]),(s,0,0),(s*.25,.75,-1))),hombro=.05,**a)
    muneco(V,{'cuadriceps'},{'gluteo','aductor','isquios','lumbar'}); barra(b,(1,0,0),E); return dict(obj=(0,0,.80),dist=5.2,az=38,el=9)
def jalon(k):
    E=equipo(); g=((-.12,1.66) if k==0 else (-.21,1.13)); inc=(-6 if k==0 else -16); up=(0,-math.sin(math.radians(inc)),math.cos(math.radians(inc)))
    V,h,_=posa((0,0,.60),up,(0,-1,0),par(lambda s:((s*.42,*g),(s,0,-.12 if k==0 else -.05),(s*.7,.25,-1))),par(lambda s:((s*.20,-.36,.072),abierto(s,8),(s*.1,-1,1))),curva=(0,-2,-4),cuello=(-2,-4),hombro=.42 if k==0 else .0,encoge=.12 if k==0 else -.06)
    muneco(V,{'dorsal'},{'biceps'})
    c=A3([0,*g]); cil(c-A3([.40,0,0]),c+A3([.40,0,0]),.014,E['acero'],10)
    for s in(1,-1): cil(c+A3([s*.39,0,0]),c+A3([s*.56,0,-.06]),.017,E['goma'],10)
    top=A3([0,-.17,2.12]); cil(c+A3([0,0,.0]),c+A3([0,0,.07]),.02,E['acero'],8); cil(c+A3([0,0,.05]),top,.0055,E['acero'],6)
    cil(top+A3([-.018,-.0,.02]),top+A3([.018,0,.02]),.055,E['hierro'],18)
    tubo((0,-.10,2.19),(0,-.86,2.19),E['marco'],.06); tubo((0,-.80,.03),(0,-.80,2.19),E['marco'],.07); tubo((-.32,-.80,.03),(.32,-.80,.03),E['marco'],.06); tubo((0,-.80,.03),(0,.16,.03),E['marco'],.06)
    sub=0 if k==0 else .42
    for i in range(12): caja((0,-.68,.12+i*.052+(sub if i>6 else 0)),(.24,.11,.046),E['hierro'],bis=.005)
    for s in(1,-1): cil((s*.09,-.68,.05),(s*.09,-.68,2.15),.009,E['acero'],8)
    caja((0,.04,.462),(.32,.36,.07),E['tapiz'],bis=.02); tubo((0,.04,.03),(0,.04,.43),E['marco'],.06)
    cil((-.27,-.27,.735),(.27,-.27,.735),.055,E['tapiz'],14); tubo((0,-.46,.03),(0,-.46,.74),E['marco'],.045); tubo((0,-.46,.735),(0,-.27,.735),E['marco'],.04)
    return dict(obj=(0,-.24,1.06),dist=6.1,az=142,el=9)
def laterales(k):
    E=equipo(); f=(lambda s:((s*.315,-.05,.80),(s*.1,1,0),(s*.5,1,0))) if k==0 else (lambda s:((s*.735,-.13,1.40),(s*.12,1,.10),(s*.15,.8,-.55)))
    V,h,_=posa((0,0,.94),(0,-.05,1),(0,-1,0),par(f),par(lambda s:((s*.13,.02,.072),abierto(s,14),(s*.15,-1,0))),curva=(0,0,2),cuello=(0,0),hombro=.05 if k==0 else .12,encoge=0 if k==0 else .10)
    muneco(V,{'hombro_lateral'},set())
    for s in(1,-1): c,e,_=f(s); mancuerna(c,e,E)
    return dict(obj=(0,0,.88),dist=5.2,az=22,el=8)
def rumano(k):
    E=equipo(); inc,hz=((3,.935) if k==0 else (74,.845)); up=(0,-math.sin(math.radians(inc)),math.cos(math.radians(inc))); by=-.165 if k==0 else -.105; bz=.80 if k==0 else .43
    y=0 if k==0 else .27
    V,h,_=posa((0,y,hz),up,(0,-1,0),par(lambda s:((s*.29,by,bz),(s,0,0),(s*.6,.8,0) if k==0 else (s*.8,.5,.2))),par(lambda s:((s*.13,.03,.072),abierto(s,10),(s*.1,-1,0))),curva=(0,0,2) if k==0 else (2,2,0),cuello=(0,0) if k==0 else (-16,-14),hombro=.02 if k==0 else .2)
    muneco(V,{'isquios','gluteo'},{'lumbar'}); barra((0,by,bz),(1,0,0),E); return dict(obj=(0,.02,.80),dist=5.2,az=118,el=9)
TODOS=dict(press_banca=press_banca,sentadilla=sentadilla,jalon=jalon,laterales=laterales,rumano=rumano)
def puntos():
    dg=bpy.context.evaluated_depsgraph_get(); return np.concatenate([A3([o.matrix_world@v.co for v in o.data.vertices]) for o in bpy.data.objects if o.type=='MESH'])
if __name__=='__main__':
    W_,mu=int(sys.argv[1]),int(sys.argv[2]); asp=1.5; dest=os.path.abspath(sys.argv[4] if len(sys.argv)>4 else AQUI+'/salida'); os.makedirs(dest,exist_ok=True)
    for n in sys.argv[3].split(','):
        n,*o=n.split(':'); P=[]
        for k in(0,1): limpia(); c=TODOS[n](k); P.append(puntos())
        if o: c['az'],c['el']=float(o[0]),float(o[1])
        obj,D=encuadra(np.concatenate(P),c['az'],c['el'],asp=asp)
        for k in(0,1):
            limpia(); TODOS[n](k); sombra(); luces_camara(obj,D,c['az'],c['el'],res=(W_,int(W_/asp)),muestras=mu); pinta(f'{dest}/{n}{"_"+o[0] if o else ""}_{k}.png')
