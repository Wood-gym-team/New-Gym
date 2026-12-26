# Los 8 ejercicios nuevos que aprobó Franco el 2026-12-26. Usa las piezas de los otros ej_*.py
from ej_abdomen import *
from ej_abdomen import _palma
from ej_bisagra import _cruzados
from ej_core import en_cintura,ROD,LT
from ej_pierna2 import _rodilla_fija,_tobillera,_parado,_cint
from ej_sentadilla import _sent,_hm
from ej_calistenia import _cajon
from ej_tiron2 import TRONCO
from ej_banda import liga,suela
from mathutils import Matrix
def sube_todo(z):
    # levanta el muñeco y lo dibujado hasta ahora: para ejercicios que se hacen parado sobre algo
    for o in bpy.data.objects: o.data.transform(Matrix.Translation((0,0,z)))
    V,h,R=REG['p']; REG['p']=(V+A3([0,0,z]),h,R)
def poste(E,x,y,alto=1.45): tubo((x,y,.03),(x,y,alto),E['marco'],.045); tubo((x,y-.26,.03),(x,y+.26,.03),E['marco'],.055); tubo((x-.16,y,.03),(x+.16,y,.03),E['marco'],.055)
# ---------- acostado de lado: cabeza hacia +y, frente hacia +x, lado izquierdo abajo
def plancha_copenhague(k):
    # la pierna de arriba va apoyada en el banco y no se mueve; el cuerpo sube con el aductor de esa pierna y la otra se junta por debajo
    E=equipo(); t=suave(k); lp=pierna(3); zr=.505; codo=lp+.565; cz=L(.265,.470,t); cad=A3([0,lp,cz]); ap=rad(L(14,2,t)); mano=A3([.30,codo,.048]); yp=dict(l=0.,r=0.)
    for i in range(10):
        up=A3([0,math.cos(ap),math.sin(ap)]); z=dict(r=zr,l=L(.090,.238,t)); P=lados(lambda s:((0,yp[s],z[s]),(1,0,0),(1,0,.0),(0,1,.10)))
        V,h,R,M=posar(lambda h,R:dict(l=(mano,(0,0,-1),(-1,0,-.55)),r=en_cintura(h,'r')),P,n=2,calla=i<9,cadera=cad,arriba=up,frente=(1,0,0),curva=((0,L(-5,0,t),0),(0,L(-5,0,t),0),(0,L(-3,0,t),0)),cuello=((0,0,0),(0,L(-3,0,t),0)),abiertas='r',hombro=0)
        q=hombro_de(h,'l'); zq=.042+math.sqrt(max(.268**2-(q[1]-codo)**2,.04)); ap+=max(-.2,min(.2,(zq-q[2])/.50)); hi={s:h('pelvis',J[f'thigh_{s}.head']) for s in 'lr'}; yp={s:float(hi[s][1]-math.sqrt(lp*lp-(hi[s][2]-z[s])**2-hi[s][0]**2)) for s in 'lr'}; cad=cad-A3([0,yp['r'],0]); yp=dict(r=0.,l=yp['l']-yp['r'])
    viste('plancha_copenhague',V); b=zr-.094; caja((0,-.07,b-.035),(1.0,.28,.07),E['tapiz'],bis=.02); [(tubo((s*.40,-.07,.03),(s*.40,-.07,b-.07),E['marco']),tubo((s*.40,-.23,.025),(s*.40,.09,.025),E['marco'])) for s in(1,-1)]; estera(E,.42,1.75); return dict(az=66,el=12)
def abduccion_cadera_acostado(k):
    # la pelvis queda quieta: solo sube la pierna de arriba, un poco hacia atrás, sin girar la punta del pie al techo
    E=equipo(); t=suave(k); cad=A3([0,.95,.204]); ab=L(-4,32,t); ps=5; up=A3([0,math.cos(rad(ps)),math.sin(rad(ps))])
    def P(h,R):
        ur=A3([-.10,-math.cos(rad(ab-ps)),math.sin(rad(ab-ps))]); return dict(r=pie(h,'r',ur,ur+A3([-.04,0,0]),(1,0,0),pf=4),l=pie(h,'l',(.62,-.78,.075),(-.62,-.78,-.045),(1,0,0),pf=14))
    def m(h,R):
        q=hombro_de(h,'l'); return dict(l=_palma(h,'l',*[(x_,1,(.048-q[2])/.56) for x_ in(.30,.12)],(1,-.2,0)),r=en_cintura(h,'r'))
    V,h,R,M=posar(m,P,cadera=cad,arriba=up,frente=(1,0,0),curva=((0,-3,0),(0,-2,0),(0,0,0)),cuello=((0,12,0),(0,13,0)),hombro=dict(l=.30,r=.10),encoge=dict(l=.25,r=0),abiertas=True); viste('abduccion_cadera_acostado',V); estera(E,-.05,2.05); return dict(az=-66,el=17)
# ---------- pierna
def nordico_inverso(k):
    # al revés del nórdico: de rodillas, el cuerpo cae hacia atrás en bloque y solo se dobla la rodilla
    V,h,R,M=_rodilla_fija(k,'nordico_inverso',(0,0,ROD),L(0,-40,k),_cruzados,52,.135); E=equipo(); estera(E,-.45,.85); return dict(az=64,el=10)
def flexion_cadera_banda(k):
    # la banda va bajo el pie de apoyo y sobre el empeine del que sube
    t=suave(k); E=equipo(); fl,ro=L(4,96,t),L(10,98,t); x=-.075; cad=(x-J['thigh_r.head'][0]-.02,0,cadera_z(5,.03,.02)); po=A3([-.50,-.16,1.06])
    def P(h,R): u=A3([.05,-math.sin(rad(fl)),-math.cos(rad(fl))]); f=A3([.0,-math.sin(rad(fl-ro)),-math.cos(rad(fl-ro))]); return dict(r=plano(x-.02,.03,'r',6),l=pie(h,'l',u,f,(.05,-math.cos(rad(fl))-.01,math.sin(rad(fl))),pf=L(0,-6,t)))
    V,h,R,M=posar(lambda h,R:dict(r=(po,(0,0,-1),(-.4,.8,-.6)),l=en_cintura(h,'l')),P,cadera=cad,arriba=UP(0),frente=(0,-1,0),cuello=(1,2),hombro=.04,abiertas='l'); viste('flexion_cadera_banda',V); poste(E,po[0],po[1])
    a,b=J['foot_l.head'],J['ball_l.head']; w=a*.42+b*.58; c=[h('foot_l',A3([w[0]+q*.056,w[1],z])) for q,z in((-1,.012),(-1,.085),(1,.085),(1,.012))]; liga(E,c[0],c[1],c[2],c[3],c[0],g=.014); p,p2=[suela(h,R,'r',lado=q)+A3([0,0,.010]) for q in(-.060,.066)]; liga(E,p2,p,g=.014); [liga(E,a_,b_,g=.014) for a_,b_ in((p,c[0]),(p2,c[3]))]; return dict(az=56,el=8)
def abduccion_banda(k):
    # la banda viene del lado contrario y pasa por delante de la pierna de apoyo
    t=suave(k); E=equipo(); ab,fl=L(1,32,t),L(9,3,t); x=-.05; cad=(x-J['thigh_r.head'][0]-.03,0,cadera_z(5,.03,.03)); u=lambda:_parado(None,'l',ab,fl); P=lambda h,R:dict(r=plano(x-.03,.03,'r',6),l=pie(h,'l',u(),u()+A3([0,.04,0]),(0,-1,0),pf=0)); po=A3([-.52,-.10,1.06])
    V,h,R,M=posar(lambda h,R:dict(r=(po,(0,0,-1),(-.4,.8,-.6)),l=en_cintura(h,'l')),P,cadera=cad,arriba=UP(1),frente=(0,-1,0),cuello=(2,3),hombro=.04,abiertas='l'); viste('abduccion_banda',V)
    c=_tobillera(h,'l',E,'banda'); a=A3([po[0],-.16,.16]); tubo((po[0],-.10,.03),(po[0],-.10,1.45),E['marco'],.05); tubo((po[0],-.40,.03),(po[0],.22,.03),E['marco'],.055); tubo((po[0]-.22,-.10,.03),(po[0]+.12,-.10,.03),E['marco'],.055); cil((po[0],-.10,.13),(po[0],-.10,.19),.045,E['banda'],16); s0=c+A3([-.045,-.045,0]); [tubo(s0+A3([0,0,q*.018]),a+A3([0,0,q*.018]),E['banda'],.014) for q in(1,-1)]; return dict(az=162,el=8)   # desde atrás: así se ve el glúteo medio
def sentadilla_cinturon(k):
    # parado sobre dos cajones, el peso cuelga de la cadera entre las piernas: la espalda no lo sostiene
    H=.34; x=.21; m=lambda h,R:(lambda p:lados(lambda s:((p[0]-SG[s]*.026,p[1],p[2]),tuple(R['spine_03']@A3([0,-1,-.25])),(SG[s]*.9,.1,-.8),tuple(R['spine_03']@A3([0,-.25,1])))))(h('spine_03',A3([0,-.250,1.30]))); medio=lambda h,R,M:_hm(h,R,M)*.45+h('pelvis',A3([0,.03,.93]))*.55
    E,V,h,R,M,_=_sent(k,'sentadilla_cinturon',medio,m,th=84,inc=(1,18),x=x,g=24,ym=-.01,ab=True); c=h('pelvis',A3([0,-.02,.97])); rot=R['pelvis']; n=22; Q=(V-c)@rot; w=TRONCO&(np.abs(Q[:,2])<.03); q=Q[w]; y0,y1,X=q[:,1].min()-.012,q[:,1].max()+.012,np.abs(q[:,0]).max()+.006
    el=[c+rot@A3([X*math.sin(a),(y0+y1)/2-(y1-y0)/2*math.cos(a),0]) for a in np.linspace(0,2*math.pi,n+1)]; [tubo(el[i],el[i+1],E['goma'],.032) for i in range(n)]
    g=[c+rot@A3([s*.085,y0+.006,0]) for s in(1,-1)]; d=A3([0,(g[0][1]+g[1][1])/2,g[0][2]-.52]); r=.165; [cil(a,d+A3([0,0,r+.055]),.0055,E['acero'],6) for a in g]; cil(d+A3([0,0,r+.06]),d+A3([0,0,-.0]),.006,E['acero'],6); cil(d-A3([.055,0,0]),d+A3([.055,0,0]),.018,E['acero'],12); [disco(d+A3([q*.024,0,0]),(1,0,0),E,r,.042) for q in(1,-1)]
    sube_todo(H); [_cajon(E,-.03,H,w=.34,f=.50,x=s*.335) for s in(1,-1)]; return dict(az=32,el=8)
# ---------- flexiones
def _flex(k,ident,ab,manos,hombro,abiertas,az,el,ancho=.09,zp=0):
    E=equipo(); a=rad(ab); P=lados(lambda s:en_punta(SG[s]*ancho,1.02,s,0,90-ab,z=zp,polo=(0,-.2,-1))); t=(A3(P['l'][0])+A3(P['r'][0]))/2; up=A3([0,-math.cos(a),math.sin(a)]); fr=A3([0,-math.sin(a),-math.cos(a)]); cad=t+up*math.sqrt(pierna(3)**2-.015**2)
    V,h,R,M=posar(manos,P,cadera=cad,arriba=up,frente=fr,curva=(0,0,0),cuello=(4,6),hombro=hombro,abiertas=abiertas); viste(ident,V); return E,V,h,R,M
def flexion_plus(k):
    # arriba, con los codos estirados, el tronco sube unos centímetros más: los omóplatos se separan y ahí trabaja el serrato
    a=suave(min(1,k/.30)); b=suave(max(0,(k-.30)/.70)); E,V,h,R,M=_flex(k,'flexion_plus',L(L(17.8,15.6,a),3.2,b),par(lambda s:((s*.29,-.195,.002),(s,0,0),(s*.75,.75,.35),(0,-1,0))),L(L(.28,.02,a),-.04,b),True,62,14); return dict(az=80,el=5)
def flexiones_anillas(k):
    # las anillas cuelgan cerca del suelo; el pecho baja hasta la altura de las manos
    z=L(.135,.135,k); X=L(.27,.36,k); g=rad(L(20,42,k)); top=1.06; y=-.19
    E,V,h,R,M=_flex(k,'flexiones_anillas',L(23.7,9.0,k),par(lambda s:((s*X,y,z),(s*math.cos(g),math.sin(g),0),(s*.75,.75,.35))),L(.06,-.02,k),False,60,12)
    for s in 'lr': c,e=A3(M[s][0],float),nz(M[s][1]); r=.105; o=c+A3([0,0,r]); p=[o+(e*math.sin(w)+A3([0,0,1.])*math.cos(w))*r for w in np.linspace(0,2*math.pi,25)]; [cil(i,j,.0145,E['acero'],10) for i,j in zip(p,p[1:])]; cil(c-e*.05,c+e*.05,.0165,E['goma'],12); tubo(o+A3([0,0,r]),(SG[s]*.46,y,top),E['goma'],.022)
    cil((-.66,y,top),(.66,y,top),.0165,E['acero'],12); [(tubo((s*.66,y,.03),(s*.66,y,top+.05),E['marco'],.055),tubo((s*.66,y-.36,.03),(s*.66,y+.36,.03),E['marco'],.055)) for s in(1,-1)]; return dict(az=58,el=13)
TODOS={f.__name__:f for f in(plancha_copenhague,abduccion_cadera_acostado,nordico_inverso,flexion_cadera_banda,abduccion_banda,sentadilla_cinturon,flexion_plus,flexiones_anillas)}
