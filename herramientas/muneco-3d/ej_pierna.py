# Pierna y glúteo. Cada función dibuja el ejercicio en el momento k y devuelve la cámara.
from apoyo import *
def sentadilla(k):
    E=equipo(); inc,hz,cur=L((3,.898,(0,0,0)),(35,.475,(0,0,0)),k); y=0
    for _ in range(6):
        up=(0,-math.sin(math.radians(inc)),math.cos(math.radians(inc)))
        a=dict(cadera=(0,y,hz),arriba=up,frente=(0,-1,0),pies=par(lambda s:((s*.21,.03,TOB),abierto(s,24),(s*.45,-1,0))),curva=cur,cuello=(-inc*.12,-inc*.18))
        V,h,_=posa(manos=par(lambda s:((s*.4,0,1.2),(s,0,0),(0,1,-1))),**a); b=h('spine_03',J['spine_03.tail']+A3([0,.092,.002])); y+=-.045-b[1]
    V,h,_=posa(manos=par(lambda s:((s*.42,b[1],b[2]),(s,0,0),(s*.25,.75,-1))),hombro=.05,**a)
    viste('sentadilla',V); barra(b,(1,0,0),E); return dict(obj=(0,0,.80),dist=5.2,az=38,el=9)
def peso_muerto_rumano(k):
    E=equipo(); inc,cy=L((2,.035),(68,.215),k); up=(0,-math.sin(math.radians(inc)),math.cos(math.radians(inc))); hz=cadera_z(16,cy-.03,.035); by,bz=L((-.13,.85),(-.05,.53),k)
    for i in range(6):
        # rodilla fija cerca de 15 grados, espalda neutra, brazos colgando y barra pegada a las piernas
        V,h,_r=posa((0,cy,hz),up,(0,-1,0),par(lambda s:((s*.33,by,bz),(s,0,0),(s*.6,.8,0))),par(lambda s:((s*.14,.03,TOB),abierto(s,10),(s*.18,-1,0))),cuello=L((0,0),(-6,-8),k),hombro=L(.02,.10,k),avisa=i>4); by=pegada(V,bz); bz=colgando(h,.33,by)
    viste('peso_muerto_rumano',V); barra((0,by,bz),(1,0,0),E); return dict(obj=(0,.02,.80),dist=5.2,az=118,el=9)
TODOS={f.__name__:f for f in(sentadilla,peso_muerto_rumano)}
