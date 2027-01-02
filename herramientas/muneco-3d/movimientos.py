# Los movimientos del muñeco para el reel de la promesa, sobre un estudio oscuro y sin escenario.
# Uso: python3 movimientos.py <carpeta> <movimiento> <momentos: 0,.5,1 o 0:60/60 (cuadros de-a/total)> [alto] [muestras] [giro de cámara]
import sys, os
if 'duerme' in sys.argv: os.environ['DESCALZO']='1'
from personaje import *
from figuras import nivel
from ej_cardio import brazo_suelto,_caminar
sv=lambda a,b,t:(lambda x:x*x*(3-2*x))(max(0.,min(1.,(t-a)/(b-a))))
mix=lambda a,b,t:tuple(mix(x,y,t) for x,y in zip(a,b)) if isinstance(a,(tuple,list)) else a+(b-a)*t
# flaco pero sano, no esquelético; 1 = el cuerpo del modelo de la app
K_FL=dict(upperarm=.76,lowerarm=.84,thigh=.82,calf=.85); T_FL=[(.80,.90,.88),(.95,.91,.88),(1.06,.92,.88),(1.20,.87,.83),(1.32,.86,.80),(1.42,.89,.83),(1.52,.91,.90),(1.60,1,1)]; CU={}
def cuerpo_n(t):
    if t not in CU:
        k={q:1-(1-K_FL[q])*(1-t) for q in K_FL}; tr=[(z,1-(1-a)*(1-t),1-(1-b)*(1-t)) for z,a,b in T_FL]; c=cuerpo(k,tr,.020*(1-t),.50*(1-t)); CU[t]=define(c,.10+.38*t)
    return CU[t]
def con(n,l='suelta',r=None):
    FORMA.update(l=l,r=r or l)
    return n
def codo_en(h,s,codo,muneca,eje):
    # brazo que pasa por ese codo y apunta a esa muñeca
    o=hombro_de(h,s); return brazo(h,s,A3(codo)-o,A3(muneca)-A3(codo),eje)
# ---------- poses: t va de 0 a 1
def espejo(t,n=0.):
    # se mira, levanta el brazo derecho y aprieta el bíceps; la cabeza lo acompaña
    k=sv(.14,.58,t); ap=.5-.5*math.cos((t-.62)*2*math.pi*2.6) if t>.62 else 0; res=math.sin(t*2*math.pi*2)*.5; con(0,'suelta',('suelta','puno',sv(.2,.42,t)))
    a,P=de_pie(rod=6,x=.145,g=16,inc=mix(1,-1.5,k))
    def f(h,R):
        r={'l':brazo_suelto(h,'l',mix(1,-5,k),mix(14,20,k),abre=mix(.13,.20,k))}; q0,c0=nz(A3([-.13,-.02,-1.])),14; k2=sv(.20,.62,t); k1=sv(.14,.56,t); u=tron(R,tuple(va(nz(A3([.13,-.02,-1.])),nz(A3([.94,-.30,-.02])),k2)),'r'); co=mix(14,116+7*ap,k1); ha=nz(va(nz(A3([0.,-1.,.02])),nz(A3([.05,-.22,1.])),k2)); fo=dobla(u,co,tron(R,tuple(ha),'r')); ej=va(nz(A3([0,1.,.05])),nz(A3([-.1,-1.,.12])),1) if k>.999 else None
        e0=A3([0.,1.,-.2]); e1=A3([0.,-1.,.1]); lat=A3([.9,.0,.35]); ej=va(nz(e0),nz(lat),min(1,2*k1)) if k1<.5 else va(nz(lat),nz(e1),2*k1-1); ej=esp(-ej if False else ej,'r'); r['r']=brazo(h,'r',u,fo,ej); return r
    return posar(f,P,hombro=dict(l=.0,r=.06*k),encoge=dict(l=-.03+.01*res,r=.10*k),curva=((mix(3,-1,k),0,0),(mix(4,-2,k),0,0),(mix(6,-2,k)-.8*res,0,0)),cuello=((mix(8,0,k),0,mix(0,-12,k)),(mix(8,-2,k),0,mix(0,-26,k))),**a)[0]
def marca(t,n=.3):
    # elige tres días: la mano va a cada uno y lo toca con el índice
    con(0,'suelta',('suelta','apunta',sv(0,.14,t)-sv(.90,1,t))); Zs=[1.50,1.30,1.10]; T=[.24,.48,.72]; w=[max(0,1-abs(t-x)/.05) for x in T]; toca=sum(x*x*(3-2*x) for x in w)
    z=Zs[0]+(Zs[1]-Zs[0])*sv(.30,.42,t)+(Zs[2]-Zs[1])*sv(.54,.66,t); k=sv(.02,.18,t)-sv(.84,1,t); a,P=de_pie(rod=7,x=.13,g=12,inc=1+1.5*k)
    def f(h,R):
        o=hombro_de(h,'r'); tg=A3([-.16,-.60-.055*toca,z]); d=tg-o; u0=nz(A3([-.13,.02,-1.])); c0=14
        L1=np.linalg.norm(J['lowerarm_r.head']-J['upperarm_r.head']); L2=np.linalg.norm(J['hand_r.head']-J['lowerarm_r.head']); el,wr=ik(o,o+nz(d)*min(np.linalg.norm(d)-.10,(L1+L2)*.985),L1,L2,A3([-.55,.1,-1.])); u=va(u0,nz(el-o),k); f0=dobla(u0,c0,(0,-1,0)); fo=va(f0,nz(wr-el),k); e0=A3([0,1.,0]); e1=nz(A3([-.75,.0,-.66])); return dict(l=brazo_suelto(h,'l',1-4*toca,15,abre=.13),r=brazo(h,'r',u,fo,nz(e0+(e1-e0)*k)))
    return posar(f,P,hombro=dict(l=0,r=.10*k+.03*toca),encoge=dict(l=-.02,r=.02),curva=((1,0,0),(1,0,3*k),(1,0,5*k)),cuello=((2,0,0),(mix(3,(z-1.30)*-40+2,k),0,-4*k)),**a)[0]
def sent(t,n=.45):
    k=(1-math.cos(2*math.pi*t))/2; FORMA.update(l=None,r=None); E0.TODOS['sentadilla'](k); return REG['p'][0]
def muerto(t,n=.55,discos=((.225,.05),(.20,.04))):
    k=sv(.08,.42,t)-sv(.62,.98,t); FORMA.update(l=None,r=None); G=E0.TODOS['peso_muerto'].__globals__; v=G['barra']; G['barra']=lambda c,e,E,**q:v(c,e,E,discos=discos)
    try: E0.TODOS['peso_muerto'](k)
    finally: G['barra']=v
    return REG['p'][0]
def liviano(t,n=.5): return muerto(t,discos=((.225,.022),))
def respira(V,f,c=1.):
    # el pecho y el abdomen se llenan de aire: salen hacia adelante
    q=W0[:,[IX['spine_01'],IX['spine_02'],IX['spine_03']]]@A3([.55,1.,.8]); N=normal(V,T0); o=V_IT[:,1]<.02; return V+N*(q*o*f*.009*c)[:,None]
def duerme(t,n=.45):
    # acostado de espaldas, con una mano en el abdomen: el músculo se recupera lejos del gimnasio
    re=math.sin(t*2*math.pi*2); con(0,'apoya','suelta'); z=ZCAMA+ALTO['z']; Lp=pierna(6); P={}
    for s,rx,dz in(('l',.15,0),('r',.19,0)): P[s]=((SG(s)*rx,-math.sqrt(Lp**2-(rx-.105)**2)+.0,ZCAMA+.066),(SG(s)*.55,-.35,1.),(SG(s)*.35,0,1.),(0,1.,.30))
    def f(h,R):
        g=h('spine_01',J['spine_02.head']+A3([.05,-.120-.008*re,-.03])); return dict(l=(g,(0,-1.,-.05),(1.,-.15,-.1),(-1.,-.1,-.12)),r=brazo(h,'r',nz(A3([-.34,-1.,-.10])),nz(A3([-.22,-1.,-.02])),(-1.,.15,0)))
    V=posar(f,P,abiertas='l',cadera=(0,0,z),arriba=(0,1.,.02),frente=(0,0,1.),hombro=dict(l=.02,r=0),encoge=-.02,curva=(0,1,1),cuello=((6,0,0),(7,0,-14)),**{})[0]; V=respira(V,re)
    if not ALTO['ok']:
        # el cuerpo queda apoyado de verdad: la espalda en el colchón y la cabeza en la almohada
        T_=W0[:,[IX['pelvis'],IX['spine_02'],IX['spine_03']]].sum(1)>.6; ALTO.update(ok=1,z=ALTO['z']+ZCAMA-.012-V[T_][:,2].min()); V=duerme(t); ALTO['cab']=V[W0[:,IX['head']]>.9][:,2].min()
    return V
ALTO=dict(z=.125,ok=0,cab=.5)
ZCAMA=.42
def sienta(t,n=.45):
    # sentado, deja caer el aire, apoya los antebrazos en los muslos y respira
    k=sv(.04,.34,t); re=math.sin((t-.34)*2*math.pi*2.2)*sv(.30,.42,t); inc=mix(6,37,k)+.9*re; con(0); a=sentado(.46,inc=inc); P=lados(lambda s:plano(SG(s)*.185,-.40,s,14,polo=(SG(s)*.16,-1,0)))
    def f(h,R):
        r={}
        for s in 'lr':
            ca,ro=h(f'thigh_{s}',J[f'thigh_{s}.head']),h(f'thigh_{s}',J[f'calf_{s}.head']); d=ro-ca; up=nz(np.cross(d,[1.,0,0])); up=up if up[2]>0 else -up
            # al inicio, manos sobre los muslos; después, codos apoyados y manos colgando entre las rodillas
            m0=ca+d*.66+up*.085+A3([-SG(s)*.005,0,0]); o=hombro_de(h,s); L1=np.linalg.norm(J[f'lowerarm_{s}.head']-J[f'upperarm_{s}.head']); L2=np.linalg.norm(J[f'hand_{s}.head']-J[f'lowerarm_{s}.head']); e0,w0=ik(o,m0,L1,L2,A3([SG(s)*.8,.9,-.2]))
            c1=ca+d*.80+up*.085+A3([SG(s)*.012,0,0]); u1=nz(c1-o); e1=o+u1*L1; w1=e1+nz(A3([-SG(s)*.44,-.80,-.40+.02*re]))*L2; u=va(nz(e0-o),u1,k); fo=va(nz(w0-e0),nz(w1-e1),k); q0=A3([SG(s)*.9,-.35,0]); q1=A3([SG(s)*.55,-.15,-.8]); r[s]=brazo(h,s,u,fo,nz(q0+(q1-q0)*k))
        return r
    return posar(f,P,hombro=.04+.05*k,encoge=-.02+.05*k+.012*re,curva=((mix(1,5,k),0,0),(mix(1,7,k),0,0),(mix(1,8,k)-re,0,0)),cuello=((mix(0,2,k),0,0),(mix(0,4,k)-1.2*re,0,0)),**a)[0]
def agota(t,n=.5):
    # de pie, con las manos en las rodillas: el tronco sube y baja con la respiración
    re=math.sin(t*2*math.pi*2); con(0,'apoya'); a,P=agachado(38,13,50+3.2*re,x=.185,g=16)
    def f(h,R):
        r={}
        for s in 'lr':
            ca,ro=h(f'thigh_{s}',J[f'thigh_{s}.head']),h(f'thigh_{s}',J[f'calf_{s}.head']); d=nz(ro-ca); fr=nz(A3([0,-1.,0])-d*(-d[1])); m=ro-d*.085+fr*.066+A3([SG(s)*.004,0,0]); r[s]=(m,nz(A3([SG(s)*.96,0,-.1])),(SG(s)*.8,.65,.1),nz(d+A3([-SG(s)*.25,0,0])))
        return r
    return posar(f,P,abiertas=True,hombro=.05,encoge=.10-.035*re,curva=(4,(6-1.6*re,0,0),(7-2.4*re,0,0)),cuello=((0,0,0),(8+4*re,0,0)),**a)[0]
def camina(t,n=.0):
    # al despegar, la punta del pie se dobla contra el piso en vez de meterse en él
    con(0); V=_caminar(t)[0].copy(); V[:,2]=np.maximum(V[:,2],0); return V
def choque(t,lado='r',n=1.):
    # se acerca con el puño y choca; el golpe lo devuelve apenas
    k=sv(.10,.46,t); g=math.exp(-((t-.49)/.035)**2); v=sv(.50,.66,t)*.10; o_='l' if lado=='r' else 'r'; con(0,('suelta','puno',sv(.05,.3,t))if lado=='l' else 'suelta',('suelta','puno',sv(.05,.3,t)) if lado=='r' else 'suelta')
    a,P=de_pie(rod=8,x=.15,g=12,inc=2+3*k); P[lado]=plano(SG(lado)*.13,-.14,lado,8); P[o_]=plano(SG(o_)*.15,.16,o_,20); a=dict(a,cadera=(0,-.015*k,cadera_z(9,.16,.03)))
    def f(h,R):
        u=va(nz(A3([SG(lado)*.13,-.02,-1.])),nz(A3([SG(lado)*.07,-.86+.0*g,-.46-.10*v])),k); fo=va(dobla(u,15,(0,-1,0)),nz(A3([-SG(lado)*.06,-1,.30])),k); return {o_:brazo_suelto(h,o_,-6*k,16+6*k,abre=.14),lado:brazo(h,lado,u,fo,nz(A3([0,1.,0])*(1-k)+A3([SG(lado)*.25,-.25,-1.])*k))}
    return posar(f,P,hombro={lado:.10*k-.25*v,o_:0},encoge={lado:.02*k,o_:-.02},curva=(1,(2,0,SG(lado)*-3*k),(2,0,SG(lado)*-5*k)),cuello=((1,0,0),(2,0,0)),**a)[0]
# ---------- el muñeco en Blender: se arma una vez y por cuadro solo se mueven sus puntos
def piel_v():
    m=bpy.data.materials.new('piel'); m.use_nodes=True; n,l,p=nodo(m); at=lambda q:(lambda a:(setattr(a,'attribute_name',q),a)[1])(n.new('ShaderNodeAttribute'))
    co=at('reposo'); mp=n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1,1,.30); l.new(co.outputs['Vector'],mp.inputs['Vector']); w=n.new('ShaderNodeTexWave'); w.wave_type='RINGS'; w.rings_direction='Z'; w.inputs['Scale'].default_value=9; w.inputs['Distortion'].default_value=8; w.inputs['Detail'].default_value=3; l.new(mp.outputs['Vector'],w.inputs['Vector'])
    r=n.new('ShaderNodeValToRGB'); e=r.color_ramp.elements; e[0].color=lin('#9A5A24'); e[1].color=lin('#C98240'); l.new(w.outputs['Fac'],r.inputs['Fac'])
    # surcos oscuros entre músculos
    su=at('surco'); mr=n.new('ShaderNodeMapRange'); mr.inputs[1].default_value=.10; mr.inputs[2].default_value=.85; l.new(su.outputs['Fac'],mr.inputs[0]); mx=n.new('ShaderNodeMix'); mx.data_type='RGBA'; l.new(mr.outputs[0],mx.inputs['Factor']); l.new(r.outputs['Color'],mx.inputs[6]); mx.inputs[7].default_value=lin('#3A1A09')
    # fibras: líneas finas a lo largo de cada músculo, en relieve y apenas más oscuras
    fi=at('fibra'); no=n.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=26; no.inputs['Detail'].default_value=2; l.new(co.outputs['Vector'],no.inputs['Vector']); M=lambda op,a=None,b=None:(lambda q:(setattr(q,'operation',op),[ (l.new(x,q.inputs[i]) if hasattr(x,'links') else setattr(q.inputs[i],'default_value',x)) for i,x in enumerate((a,b)) if x is not None],q.outputs[0])[2])(n.new('ShaderNodeMath'))
    ph=M('ADD',M('MULTIPLY',fi.outputs['Fac'],1.0),M('MULTIPLY',no.outputs['Fac'],1.5)); li=M('SINE',M('MULTIPLY',ph,2*math.pi)); li=M('MULTIPLY',M('ADD',li,1),.5); hay=at('musculo'); lf=M('MULTIPLY',li,hay.outputs['Fac']); md=n.new('ShaderNodeMix'); md.data_type='RGBA'; md.blend_type='MULTIPLY'; l.new(M('MULTIPLY',lf,.16),md.inputs['Factor']); l.new(mx.outputs[2],md.inputs[6]); md.inputs[7].default_value=(.35,.24,.18,1)
    ro=at('act'); mk=n.new('ShaderNodeMix'); mk.data_type='RGBA'; l.new(M('MULTIPLY',ro.outputs['Fac'],.88),mk.inputs['Factor']); l.new(md.outputs[2],mk.inputs[6]); ms=n.new('ShaderNodeMix'); ms.data_type='RGBA'; l.new(mr.outputs[0],ms.inputs['Factor']); ms.inputs[6].default_value=lin('#D22A1E'); ms.inputs[7].default_value=lin('#4A0B08'); l.new(ms.outputs[2],mk.inputs[7]); l.new(mk.outputs[2],p.inputs['Base Color'])
    b=n.new('ShaderNodeBump'); b.invert=True; b.inputs['Strength'].default_value=.30; b.inputs['Distance'].default_value=.0016; l.new(lf,b.inputs['Height']); l.new(b.outputs[0],p.inputs['Normal']); p.inputs['Roughness'].default_value=.44; p.inputs['Coat Weight'].default_value=.18; p.inputs['Coat Roughness'].default_value=.3; return m
ZC=ZP[T2].sum(1).argmax(1)
class Mono:
    def __init__(s,rojo=()):
        me=bpy.data.meshes.new('m'); nf=len(T2); me.vertices.add(n2); me.loops.add(nf*3); me.polygons.add(nf); me.loops.foreach_set('vertex_index',T2.ravel().astype(np.int32)); me.polygons.foreach_set('loop_start',np.arange(nf,dtype=np.int32)*3); me.polygons.foreach_set('loop_total',np.full(nf,3,np.int32)); me.vertices.foreach_set('co',R0.astype(np.float32).ravel()); me.update()
        for m in [piel_v(),tela_mat('short','#17181c'),mat('pretina','#0c0d0f',.7),mat('zapa','#141518',.6),mat('suela','#0b0c0e',.6),mat('cordon','#2b2d33',.7)]: me.materials.append(m)
        me.polygons.foreach_set('material_index',np.minimum(PF,5).astype(np.int32)); me.polygons.foreach_set('use_smooth',np.ones(nf,bool))
        def at(nm,v,t='FLOAT',d='POINT'): a=me.attributes.new(nm,t,d); a.data.foreach_set('vector' if t=='FLOAT_VECTOR' else 'value',np.asarray(v,np.float32).ravel())
        at('reposo',R0,'FLOAT_VECTOR'); at('surco',np.clip(SUR,0,1)); at('fibra',FIB[T2,ZC[:,None]],d='CORNER'); at('musculo',1-np.clip(ZP[:,0]*1.6,0,1)); at('act',paso(.40,.60,ZP[:,[ZON.index(z) for z in rojo]].sum(1)) if rojo else np.zeros(n2)); s.me=me; s.o=bpy.data.objects.new('m',me); bpy.context.collection.objects.link(s.o)
    def rojo(s,f):
        a=s.me.attributes['act']
        if not hasattr(s,'r0'): s.r0=np.zeros(n2,np.float32); a.data.foreach_get('value',s.r0)
        a.data.foreach_set('value',s.r0*np.float32(f))
    def pon(s,V): s.me.vertices.foreach_set('co',(SS@V).astype(np.float32).ravel()); s.me.update()
def quita_equipo():
    for o in list(bpy.data.objects):
        if o.get('eq'): bpy.data.objects.remove(o,do_unlink=True)
pose.muneco=apoyo.muneco=lambda *a,**k:None
for k,mo in list(sys.modules.items()):
    if k.startswith('ej_'): mo.muneco=lambda *a,**k:None
def blando(o):
    for q in o.modifiers:
        if q.type=='BEVEL': q.segments=8
    o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons)); w=o.modifiers.new('n','WEIGHTED_NORMAL'); w.keep_sharp=False; return o
def cama_(t):
    m=tela_mat('sabana','#2a2320'); al=tela_mat('almohada','#6e6258'); blando(caja((0,-.02,ZCAMA-.11),(1.15,2.25,.20),m,bis=.06)); blando(caja((0,-.02,ZCAMA-.28),(1.22,2.32,.14),mat('base','#3a2112',.5),bis=.02))
    q=ALTO['cab']+.012-ZCAMA+.03; blando(caja((0,.84,ZCAMA-.03+q/2),(.66,.42,q),al,bis=min(.05,q*.45)))
def asiento_(t): E=equipo_cine(); caja((0,.02,.405),(.36,1.0,.10),E['tapiz'],bis=.03); [tubo((x,y,0),(x,y,.36),E['marco'],.05) for x in(-.13,.13) for y in(-.34,.40)]
ESP_Y=0
def dos(t): a=pose_n(1.,lambda:choque(t,'r')); b=gira_z(pose_n(0.,lambda:choque(t,'r')),180); return a,b
def pose_n(n,f): return arma(cuerpo_n(n),f)
_d=None
def frame(m,t):
    """lista de cuerpos de ese momento"""
    if m=='choque':
        global _d
        if _d is None: a,b=dos(.49); _d=A3([a[a[:,1].argmin()][0]-b[b[:,1].argmax()][0],a[:,1].min()-b[:,1].max()-.002,0])
        a,b=dos(t); return [a,b+_d]
    if m=='camina': return [pose_n(n,lambda:camina((t*2+q)%1)) for n,q in((0.,0),(.4,.0),(1.,.0))]
    if m=='prime': return [pose_n(1.,lambda:espejo(t))]
    return [pose_n(NIV[m],lambda:MOV[m](t))]
MOV=dict(espejo=espejo,marca=marca,sentadilla=sent,sienta=sienta,duerme=duerme,muerto=muerto,liviano=liviano,agota=agota); NIV=dict(espejo=0.,marca=.3,sentadilla=.45,sienta=.45,duerme=.45,muerto=.5,liviano=.5,agota=.5)
#           cámara: ángulo, elevación, centro, distancia, lente;  músculos en rojo
CAM=dict(espejo=(-24,3,(0,0,.93),5.2,62),prime=(-24,3,(0,0,.93),5.2,62),marca=(-58,3,(0,-.16,.93),5.2,62),sentadilla=(52,4,(0,0,.90),5.4,56),sienta=(38,5,(0,-.10,.72),4.6,62),duerme=(62,24,(0,-.10,.42),5.6,62),liviano=(36,3,(0,0,.92),5.4,56),muerto=(36,3,(0,0,.92),5.4,56),agota=(42,4,(0,-.06,.74),4.8,62),camina=(-52,3,(0,0,.93),7.6,62),choque=(90,3,(0,-.72,.95),6.6,62))
CERCA=dict(espejo=.80,prime=.80,marca=.80,sentadilla=.80,muerto=.84,liviano=.84,agota=.86,choque=.99,duerme=1.0,camina=1.06)   # cuánto se acerca la cámara, para que se vean las fibras
ROJO=dict(duerme=('cuad','adu'),sentadilla=('cuad','adu'),sienta=('cuad','adu'))
def estudio(m,alto,mu,giro=0,asp=1.0):
    az,el,c,d,le=CAM[m]; d*=CERCA.get(m,1); az+=giro; a,e=math.radians(az),math.radians(el); c=A3(c,float); pos=c+A3([math.sin(a)*math.cos(e),-math.cos(a)*math.cos(e),math.sin(e)])*d
    L=lambda g,r,z:(c[0]+math.sin(a+math.radians(g))*r,c[1]-math.cos(a+math.radians(g))*r,z); ob=(c[0],c[1],1.05); caja((0,0,-.01),(40,40,.02),mat('piso','#0d0a08',.75),bis=0); q=A3([math.sin(a),-math.cos(a),0]); caja(tuple(c-q*4.5+A3([0,0,3-c[2]])),(40,.1,8),mat('telon','#1a1009',.9),ejes=[[math.cos(a),math.sin(a),0],tuple(q),[0,0,1]],bis=0)
    area(L(-48,2.8,2.9),ob,.8,210,(1,.93,.84)); area(L(152,2.3,2.4),ob,.5,210,(1,.62,.30),1.7); area(L(-142,2.3,2.3),ob,.5,120,(.86,.91,1),1.6); area(L(50,3.4,1.1),ob,1.8,20,(1,.84,.68))
    camara(tuple(pos),tuple(c),le,8,tuple(c)); bpy.context.scene.camera.data.dof.use_dof=False; ajustes(int(alto*asp)//2*2,alto,mu); bpy.context.scene.render.use_persistent_data=True; bpy.context.scene.cycles.denoising_prefilter='NONE'; bpy.context.scene.cycles.denoising_quality='HIGH'; bpy.context.scene.world.node_tree.nodes['Background'].inputs[0].default_value=(1,.8,.62,1); bpy.context.scene.world.node_tree.nodes['Background'].inputs[1].default_value=.05
if __name__=='__main__':
    d,m,T=sys.argv[1:4]; alto=int(sys.argv[4]) if len(sys.argv)>4 else 540; mu=int(sys.argv[5]) if len(sys.argv)>5 else 10; gi=float(sys.argv[6]) if len(sys.argv)>6 else 0; os.makedirs(d,exist_ok=True)
    if ':' in T: a,b=T.split(':'); b,n=b.split('/'); T=[(i,i/int(n)) for i in range(int(a),int(b))]
    else: T=[(f'{float(x):.2f}',float(x)) for x in T.split(',')]
    limpia(); estudio(m,alto,mu,gi,1.25 if m in('camina','choque','duerme') else .8); bodies=None
    for i,t in T:
        quita_equipo(); antes=set(bpy.data.objects); Vs=frame(m,t)
        if m=='sienta': asiento_(t)
        if m=='duerme': cama_(t)
        for o in set(bpy.data.objects)-antes: o['eq']=1
        if m=='camina': Vs=[v+A3([0,y,0]) for v,y in zip(Vs,(1.15,.08,-1.05))]
        if bodies is None: bodies=[Mono(ROJO.get(m,())) for _ in Vs]
        for b,v in zip(bodies,Vs): b.pon(v); b.rojo(1-sv(.15,.9,t) if m=='duerme' else 1)
        pinta(f'{os.path.abspath(d)}/{m}_{i if isinstance(i,str) else format(i,"03d")}{"" if not gi else "_g%d"%gi}.png')
