# Primer cuadro del reel de la promesa: el muñeco flaco frente al espejo y su reflejo en su prime, con el 2027 encendido en el muro.
# Uso: python3 espejo.py <salida.png> <letra.ttf> [ancho] [muestras]     Necesita italo.npz (LEEME.md) y pillow. Unos 80 s a 1080x1920 con 24 muestras y 4 núcleos
# La letra es app/fuentes/google-sans.woff2 pasada a .ttf en grosor 700 (fonttools): Blender no abre .woff2
import sys
import pose
from cine import *
FLACO=dict(upperarm=.66,lowerarm=.76,thigh=.74,calf=.78); PRIME=dict(upperarm=1.04,lowerarm=1.02,thigh=1,calf=1.03)
# tronco por alturas: (altura, ancho, fondo)
T_FLACO=[(.80,.84,.80),(.95,.86,.82),(1.06,.90,.84),(1.20,.82,.76),(1.32,.80,.72),(1.42,.84,.76),(1.52,.86,.86),(1.60,1,1)]
T_PRIME=[(.80,1,1),(1.0,.97,.97),(1.10,.97,.97),(1.25,1.03,1.03),(1.38,1.04,1.05),(1.46,1.02,1.03),(1.52,1.04,1.04),(1.60,1,1)]
V_IT,VAB_IT,J_IT=V0.copy(),VAB.copy(),dict(J)
TP=np.concatenate([T0,M['piel']]) if 'piel' in M.files else T0      # con la piel que va bajo el short: si no, sus puntos no tienen vecinos
def suaviza(x,v):
    e=np.concatenate([TP[:,[0,1]],TP[:,[1,2]],TP[:,[2,0]]]); n=len(V0); a=coo_matrix((np.ones(len(e)*2),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),(n,n)).tocsr(); a.data[:]=1; g=np.asarray(a.sum(1)).ravel()[:,None]
    for _ in range(v): x=np.where(g>0,.5*x+.5*(a@x)/np.maximum(g,1),x)
    return x
grupo=lambda *n: W0[:,[i for b,i in IX.items() if b.split('_')[0] in n]].sum(1)
def cuerpo(k,tr,sh,liso=0):
    """cambia el grosor de cada hueso y del tronco sin tocar el largo; sh = cuánto se juntan los hombros, en metros"""
    z=[a for a,_,_ in tr]; quieto=np.clip(grupo('hand','index','middle','ring','pinky','thumb','head','foot','ball')*1.6,0,1)[:,None]; J1=dict(J_IT)
    for s in 'lr':
        for b in('upperarm','lowerarm','hand'): J1[f'{b}_{s}.head']=J_IT[f'{b}_{s}.head']-A3([SG(s)*sh,0,0])
    def f(P):
        if liso: P=np.where(PZ[:,None],P,(1-liso*(1-quieto))*P+liso*(1-quieto)*suaviza(P,14))
        Q=np.zeros_like(P)
        for b,i in IX.items():
            w=W0[:,[i]]
            if not w.any(): continue
            a,s=b[:-2],b[-1]; g={'upperarm':'lowerarm','lowerarm':'hand','thigh':'calf','calf':'foot'}.get(a)
            if g:
                h=J_IT[b+'.head']; u=J_IT[f'{g}_{s}.head']-h; t=(P-h)@u/(u@u); e=h+np.outer(t,u); r=k[a]+(k.get(g,1)-k[a])*.5*np.clip((t-.7)/.3,0,1); R=e+(P-e)*r[:,None]
                if 'arm' in a: R=R-A3([SG(s)*sh,0,0])
            elif a.split('_')[0] in('hand','index','middle','ring','pinky','thumb'): R=P-A3([SG(s)*sh,0,0])
            elif b=='head' or a in('foot','ball'): R=P
            else: R=np.c_[P[:,0]*np.interp(P[:,2],z,[x for _,x,_ in tr]),.035+(P[:,1]-.035)*np.interp(P[:,2],z,[x for _,_,x in tr]),P[:,2]]
            Q+=w*R
        return Q
    return f(V_IT),f(VAB_IT),J1
SG=lambda s:1 if s=='l' else -1
PZ=np.zeros(len(V0),bool); PZ[T0[PIEZA>1].ravel()]=True
def arma(c,post):
    # deja puesto un cuerpo, lo posa y devuelve sus puntos
    for m in(pose,): m.V0=c[0]; m.VAB=c[1]
    viejo={k:J[k].copy() for k in J}; ag=json.dumps(AG)
    for k in J: J[k]=A3(c[2][k])
    for s in 'lr':
        d=c[2][f'hand_{s}.head']-viejo[f'hand_{s}.head']; AG[s]['centro']=(A3(AG[s]['centro'])+d).tolist(); AG[s]['abierta']['centro']=(A3(AG[s]['abierta']['centro'])+d).tolist()
    V=post()
    for k in J: J[k]=viejo[k]
    AG.update(json.loads(ag)); return V
def brazos(el,pl,co,hacia,pal=0):
    def f(h,R):
        r={}
        for s in 'lr':
            u=tron(R,D(el,pl),s); fo=dobla(u,co,esp(hacia,s)); r[s]=brazo(h,s,u,fo,nz(np.cross(fo,A3([SG(s),0,0]))*-SG(s)*0+A3([-SG(s)*pal,1,0])-fo*(fo@A3([-SG(s)*pal,1,0]))))
        return r
    return f
def gira_z(V,g):
    c,s=math.cos(math.radians(g)),math.sin(math.radians(g)); return V@A3([[c,s,0],[-s,c,0],[0,0,1]])
GIRO=34      # cuánto se abre el cuerpo hacia la cámara; la cabeza se queda mirando el espejo
def p_flaco():
    a,P=de_pie(rod=9,x=.125,g=10,inc=-3); return posar(brazos(9,60,14,(0,-1,0),.25),P,hombro=-.02,encoge=-.14,curva=(2,5,8),cuello=((4,0,-14),(-13,0,-18)),suelta=.6,**a)[0]
def p_prime():
    a,P=de_pie(rod=3,x=.19,g=18,inc=-2); return posar(brazos(24,5,26,(-.2,-1,0),.5),P,hombro=.02,encoge=.02,curva=(-2,-3,-4),cuello=((6,0,-6),(5,0,-10)),**a)[0]
def pon(V,mate,T=None):
    global T0
    f=np.zeros(len(V)); o=malla('m',V,T0 if T is None else T,mate,idx=[min(int(z),5) for z in PIEZA],reposo=V_IT); a=o.data.attributes.new('act','FLOAT','POINT'); a.data.foreach_set('value',f.astype(np.float32)); s=o.modifiers.new('s','SUBSURF'); s.levels=s.render_levels=1; o.data.shade_smooth(); return o
def mats(): return [piel_cine(),tela_mat('short','#15161a'),mat('pretina','#0c0d0f',.7),mat('zapa','#1b1c20',.45),mat('suela','#0b0c0e',.6),mat('cordon','#2b2d33',.7)]
YM=-.80      # dónde está el vidrio
MX0,MX1,MZ1=-.15,1.14,2.02      # el hueco del espejo
def tronco(eje='X',luz=.55):
    # Tronco suave muy apagado, para un muro que mira a -y (eje X) o a +x (eje Y)
    m=mat('muro','#17140f',.62); n,l,p=nodo(m); im=bpy.data.images.load(os.path.join(AQUI,'..','..','app','fondos','tronco-wood.webp')); t=n.new('ShaderNodeTexImage'); t.image=im; t.extension='MIRROR'; tc=n.new('ShaderNodeTexCoord'); mp=n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(.42,.42,.24); mp.inputs['Rotation'].default_value=(math.radians(90),0,0)
    sx=n.new('ShaderNodeSeparateXYZ'); cx=n.new('ShaderNodeCombineXYZ'); l.new(tc.outputs['Object'],sx.inputs[0]); l.new(sx.outputs[eje],cx.inputs['X']); l.new(sx.outputs['Z'],cx.inputs['Y']); mp.inputs['Rotation'].default_value=(0,0,0); l.new(cx.outputs[0],mp.inputs['Vector']); l.new(mp.outputs[0],t.inputs['Vector'])
    h=n.new('ShaderNodeHueSaturation'); h.inputs['Value'].default_value=luz; h.inputs['Saturation'].default_value=.75; l.new(t.outputs['Color'],h.inputs['Color']); l.new(h.outputs[0],p.inputs['Base Color']); return m
def muro():
    m=tronco()
    v,g=[],[]
    for x0,x1,z0,z1 in((-6,MX0,0,5),(MX1,6,0,5),(MX0,MX1,MZ1,5),(MX0,MX1,0,.07)):
        i=len(v); v+=[(x0,YM,z0),(x1,YM,z0),(x1,YM,z1),(x0,YM,z1)]; g.append([i+1,i,i+3,i+2])
    malla('muro',v,g,[m])
    F=mat('marco_e','#0d0d0f',.35,.6); led=luz_mat('led',MIEL,6)
    for a,b in(((MX0,0),(MX0,MZ1)),((MX1,0),(MX1,MZ1)),((MX0,MZ1),(MX1,MZ1)),((MX0,.07),(MX1,.07))):
        a=A3([a[0],YM+.02,a[1]]); b=A3([b[0],YM+.02,b[1]]); tubo(a,b,F,.055)
        o=A3([(.06 if a[0]>.5 else -.06) if a[0]==b[0] else 0,-.005,.06 if a[0]!=b[0] else 0]); 
        
        if a[2]!=b[2] or a[2]>1: cil(a+o,b+o,.006,led,8)
    # el brillo del vidrio: dos franjas en diagonal, apenas visibles
    g=bpy.data.materials.new('brillo'); g.use_nodes=True; n,l,p=nodo(g); p.inputs['Base Color'].default_value=(0,0,0,1); p.inputs['Roughness'].default_value=1; p.inputs['Emission Color'].default_value=(.85,.92,1,1); p.inputs['Emission Strength'].default_value=1.2; p.inputs['Specular IOR Level'].default_value=0; p.inputs['Alpha'].default_value=.014
    for x,w in((.10,.20),(.38,.07)): malla('brillo',[(MX0+x,YM-.01,.07),(MX0+x+w,YM-.01,.07),(MX0+x+w+.95,YM-.01,MZ1),(MX0+x+.95,YM-.01,MZ1)],[[1,0,3,2]],[g])
def numero(fuente):
    c=bpy.data.curves.new('n','FONT'); c.body='2027'; c.font=bpy.data.fonts.load(fuente); c.size=1.16; c.extrude=.022; c.bevel_depth=.004; c.align_x='CENTER'; o=bpy.data.objects.new('n',c); bpy.context.collection.objects.link(o); o.location=(NX,YM+.09,2.19); o.rotation_euler=(math.radians(90),0,math.radians(180)); c.materials.append(luz_mat('n',(1,.60,.25),4.5)); return o
NX=-.02
def piso():
    p=mat('piso','#0d0d0e',.28); caja((0,0,-.01),(14,14,.02),p,bis=0)
def escena_(fuente):
    limpia(); ms=mats(); pon(gira_z(arma(cuerpo(FLACO,T_FLACO,.030,.75),p_flaco),GIRO),ms)
    V=gira_z(arma(cuerpo(PRIME,T_PRIME,-.008),p_prime),GIRO); V[:,1]=2*YM-V[:,1]; V=V*[1.04,1,1.04]; V[:,1]+=.10; pon(V,mats(),T0[:,::-1])
    piso(); muro(); numero(fuente)
    # detrás del vidrio: fondo casi negro con un resplandor
    caja((0,-4.6,2),(12,.1,5),mat('fondo','#0c0b0a',.8),bis=0)
    Y2=2*YM
    area((1.0,Y2+.42,2.5),(0,Y2,1.25),.45,62,(1,.90,.76)); area((-1.3,Y2-.9,2.1),(0,Y2,1.3),.5,120,(1,.58,.24),1.6); area((1.5,Y2-1.0,2.0),(0,Y2,1.2),.5,130,(1,.60,.28),1.5)
    area((.55,YM+.12,1.5),(0,0,1.25),.7,16,(1,.66,.34),1.3)      # el resplandor del espejo, que le llega de frente
    # de este lado: luz fría y baja
    area((-1.5,1.3,2.5),(0,0,1.2),.8,34,(.78,.88,1)); area((2.3,1.9,2.0),(0,0,1.15),.6,85,(.88,.93,1),1.4)
CAM=dict(pos=(3.05,3.95,1.45),a=(.0,-.62,1.18),lente=48)
def termina(f,texto='La misma promesa'):
    # resplandor de las luces y texto en pantalla
    from PIL import Image,ImageDraw,ImageFont,ImageFilter,ImageChops
    a=Image.open(f).convert('RGB'); W,H=a.size; b=a.point(lambda v:max(0,(v-222))*7)
    for r,k in((.008,.35),(.03,.40),(.08,.35)):
        g=b.filter(ImageFilter.GaussianBlur(W*r)); a=ImageChops.screen(a,Image.merge('RGB',[c.point(lambda v,m=m:int(v*m*k)) for c,m in zip(g.split(),(1,.62,.28))]))
    d=ImageDraw.Draw(a); l=ImageFont.truetype(sys.argv[2],int(W*.100)); d.text(((W-d.textlength(texto,font=l))/2,H*.795),texto,font=l,fill='#FFFFFF'); a.save(f)
if __name__=='__main__':
    W=int(sys.argv[3]) if len(sys.argv)>3 else 360; mu=int(sys.argv[4]) if len(sys.argv)>4 else 12
    escena_(sys.argv[2]); camara(CAM['pos'],CAM['a'],CAM['lente'],5.6,(0,-.8,1.3)); ajustes(W,W*16//9,mu); f=os.path.abspath(sys.argv[1]); pinta(f); termina(f)
