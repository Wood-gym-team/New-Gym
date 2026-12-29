# Mide la postura de cada ejercicio en el esqueleto (ángulos reales de las articulaciones) y la compara con los rangos de RANGOS.
# Uso: python3 biomecanica.py [ejercicio,...]     Termina en error si algo queda fuera de rango.
import sys, math, numpy as np
import pose
from pose import J, A3, nz, limpia
from rangos import RANGOS, LIMITES, FUENTES
ang=lambda u,v:math.degrees(math.acos(max(-1,min(1,float(nz(u)@nz(v))))))
def medidas(h,R,barra=None,V=None,manos=None):
    p=lambda k,b=None:h(b or k.split('.')[0],J[k]); m={}
    for s,sg in(('l',1),('r',-1)):
        ho,co,mu=p(f'upperarm_{s}.head'),p(f'lowerarm_{s}.head'),p(f'hand_{s}.head'); ca,ro,to=p(f'thigh_{s}.head'),p(f'calf_{s}.head'),p(f'foot_{s}.head'); pu=p(f'ball_{s}.head')
        Rt=R['spine_03']; lado,atras,arr=Rt[:,0]*sg,Rt[:,1],Rt[:,2]; b=nz(co-ho); Rp=R['pelvis']; mus=nz(ro-ca)
        m[f'codo_{s}']=180-ang(ho-co,mu-co)                      # flexión: 0 = estirado
        m[f'rodilla_{s}']=180-ang(ca-ro,to-ro)
        m[f'hombro_abre_{s}']=ang(b,-arr)                        # elevación del brazo respecto del tronco
        m[f'hombro_plano_{s}']=math.degrees(math.atan2(-float(b@atras),float(b@lado)))   # 0 = hacia el lado, 90 = hacia adelante
        m[f'cadera_flex_{s}']=math.degrees(math.atan2(-float(mus@Rp[:,1]),-float(mus@Rp[:,2])))
        m[f'cadera_abre_{s}']=math.degrees(math.atan2(float(mus@Rp[:,0])*sg,math.hypot(float(mus@Rp[:,1]),float(mus@Rp[:,2]))))      # pierna hacia el lado, respecto de la pelvis; negativo = cruzada
        m[f'muslo_horiz_{s}']=math.degrees(math.asin(float(-mus[2])))      # 0 = muslo paralelo al suelo; negativo = más abajo
        pie=pu-to; pie[2]=0; mh=mus.copy(); mh[2]=0; m[f'rodilla_punta_{s}']=ang(mh,pie) if np.linalg.norm(mh)>.25 else 0.0   # rodilla en la línea del pie
        m[f'tibia_{s}']=ang(ro-to,A3([0,0,1.]))
        m[f'muneca_{s}']=ang(mu-co,R[f'hand_{s}']@(J[f'hand_{s}.tail']-J[f'hand_{s}.head']))-ang(J[f'hand_{s}.head']-J[f'lowerarm_{s}.head'],J[f'hand_{s}.tail']-J[f'hand_{s}.head'])
        m[f'antebrazo_vert_{s}']=ang(mu-co,A3([0,0,1.]))
    m['tronco']=ang(R['spine_02']@A3([0,0,1.]),A3([0,0,1.]))      # inclinación: 0 = vertical, 90 = horizontal
    cu=lambda a,b:math.degrees(math.atan2(float((R[a].T@R[b])[1,2]),float((R[a].T@R[b])[2,2])))
    m['columna']=-cu('pelvis','spine_03')                         # curva sobre la postura de pie: + se dobla adelante, - se arquea
    a_,b_,c_=[(p(f'{x}_l.head')+p(f'{x}_r.head'))/2 for x in('upperarm','thigh','foot')]; ro=(p('calf_l.head')+p('calf_r.head'))/2
    m['linea_cuerpo']=180-ang(a_-b_,c_-b_); m['linea_cadera']=180-ang(a_-b_,ro-b_)      # 0 = hombro, cadera y tobillo (o rodilla) en línea
    Q=R['pelvis'].T@R['spine_03']; m['columna_lado']=math.degrees(math.atan2(-float(Q[0,2]),float(Q[2,2]))); m['columna_giro']=math.degrees(math.atan2(float(Q[1,0]),float(Q[0,0])))
    for s in 'lr':
        t=nz(p(f'calf_{s}.head')-p(f'foot_{s}.head')); f=R[f'foot_{s}']@nz(A3([J[f'ball_{s}.head'][0]-J[f'foot_{s}.head'][0],J[f'ball_{s}.head'][1]-J[f'foot_{s}.head'][1],0.])); m[f'tobillo_{s}']=ang(t,f)-90      # + punta estirada, - punta recogida
    m['cuello']=-cu('spine_03','head')
    if barra is not None:
        c=A3(barra,float); medio=(p('foot_l.head')+p('ball_l.head'))/2; m['barra_medio_pie']=float(c[1]-medio[1])*100; m['barra_hombro']=float(c[1]-p('upperarm_l.head')[1])*100
        m['agarre_hombros']=abs(p('hand_l.head')[0]-p('hand_r.head')[0])/abs(p('upperarm_l.head')[0]-p('upperarm_r.head')[0]); m['barra_z']=float(c[2])*100
    if manos is not None:
        # distancia (cm) entre el eje de la barra y lo más cercano del tronco, la cabeza o las piernas
        a,c=(A3(manos[s][0],float) for s in 'lr'); u=c-a; quien=[i for i,b in enumerate(pose.B) if b.split('_')[0] in('pelvis','spine','head','neck','thigh','calf')]; q=V[pose.W0[:,quien].sum(1)>.8]
        t=np.clip((q-a)@u/(u@u),0,1); m['barra_cuerpo']=float(np.linalg.norm(q-a-t[:,None]*u,axis=1).min())*100
    return {k:round(float(v),1 if 'agarre' not in k else 2) for k,v in m.items()}
def mide(n,k):
    import ejercicios as E
    pose.REG.clear(); limpia(); E.TODOS[n](k); V,h,R=pose.REG['p']; return medidas(h,R,pose.REG.get('barra'),V,pose.REG['manos'])
def choques(tope=.035):
    # equipo que se mete en el cuerpo: cada pieza es convexa, así que basta mirar qué vértices del cuerpo quedan dentro (las manos no cuentan, ni la correa del tobillo, que lo rodea)
    import bpy; from scipy.sparse import csr_matrix; from scipy.sparse.csgraph import connected_components; from scipy.spatial.distance import cdist; V=pose.REG['p'][0]; man=pose.W0[:,[i for i,b in enumerate(pose.B) if b.startswith('hand')]].sum(1)>.4; q=V[~man]; r=[]
    for o in bpy.data.objects:
        if o.name.split('.')[0] in('m','piso','correa','agua') or o.type!='MESH' or not o.data.polygons: continue
        p=np.array([f.center for f in o.data.polygons]); n=np.array([f.normal for f in o.data.polygons]); c=np.array([v.co for v in o.data.vertices]).mean(0); n=n*np.sign(((p-c)*n).sum(1))[:,None]
        d=((p[None]-q[:,None])*n[None]).sum(2); den=d.min(1)>.002
        if not den.any(): continue
        qi,di=q[den],d[den]; et=connected_components(csr_matrix(cdist(qi,qi)<.07))[1]
        for e in range(et.max()+1):       # hundimiento = lo que habría que correr la pieza, por su mejor lado, para que esa parte del cuerpo quede fuera
            h=di[et==e].max(0); m=h.min()
            if m>tope: r.append((o.name,round(float(m)*100,1),qi[et==e][di[et==e][:,h.argmin()].argmax()].round(2).tolist()))
    piso=float(V[:,2].min()); 
    if piso<-.022: r.append(('suelo',round(-piso*100,1),V[V[:,2].argmin()].round(2).tolist()))
    return r
if __name__=='__main__':
    import ejercicios as E
    mal=0
    for n in (sys.argv[1].split(',') if len(sys.argv)>1 else E.TODOS):
        r=RANGOS.get(n)
        if not r: print('SIN RANGOS',n); mal+=1; continue
        for f in r['fuentes']:
            if f not in FUENTES: print('FUENTE QUE NO EXISTE',n,f); mal+=1
        for k in (0,.5,1):
            m=mide(n,k); reglas=r['mide'].get(k,{})
            for c in choques(): print('CHOCA',n,k,*c); mal+=1
            for q,(a,b) in LIMITES.items():       # nadie dobla una articulación más de lo que se puede
                for c in ([q] if q in m else [q+'_l',q+'_r']):
                    if not a<=m[c]<=b: print('LÍMITE',n,k,c,m[c],f'[{a}, {b}]'); mal+=1
            for q,(a,b) in reglas.items():
                for c in ([q] if q in m else [q+'_l',q+'_r']):
                    ok=a<=m[c]<=b; mal+=not ok; print(('ok   ' if ok else 'FUERA'),n,k,c,m[c],f'[{a}, {b}]')
    print('BIOMECÁNICA OK' if not mal else f'{mal} fuera de rango'); sys.exit(bool(mal))
