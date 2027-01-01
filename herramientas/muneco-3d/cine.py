# Muestra de calidad para reels: el mismo muñeco y el mismo movimiento de un ejercicio, en una sala oscura, con luces y cámara de video.
# Uso: python3 cine.py <carpeta de salida> [cuadros, p. ej. A6,B0]     Necesita italo.npz (LEEME.md). Unos 23 s por cuadro de 720x1280 con 4 núcleos
# Por ahora solo tiene el plano de triceps_polea_barra: otro ejercicio necesita su cámara, en plano_cine
import sys, math, os
import ejercicios as E0
from apoyo import *
import pose, apoyo, escena
from scipy.sparse import coo_matrix
MIEL=(1,.50,.16)
def nodo(m): return m.node_tree.nodes, m.node_tree.links, m.node_tree.nodes['Principled BSDF']
def luz_mat(nm,col,f):
    m=bpy.data.materials.new(nm); m.use_nodes=True; n,l,p=nodo(m); p.inputs['Base Color'].default_value=(0,0,0,1); p.inputs['Emission Color'].default_value=(*col,1); p.inputs['Emission Strength'].default_value=f; return m
_ad=None
def suaviza(x,v=6):
    global _ad
    if _ad is None:
        e=np.concatenate([T0[:,[0,1]],T0[:,[1,2]],T0[:,[2,0]]]); n=len(V0); _ad=coo_matrix((np.ones(len(e)*2),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),(n,n)).tocsr(); _ad.data[:]=1; d=np.maximum(np.asarray(_ad.sum(1)).ravel(),1); from scipy.sparse import diags; _ad=diags(1/d)@_ad
    for _ in range(v): x=.5*x+.5*(_ad@x)
    return x
ACT=dict(f=1.0,col=(1,.035,.004))
def piel_cine():
    m=madera('piel','#A85F2C'); n,l,p=nodo(m)
    for x in n:
        if x.type=='VALTORGB' and len(x.color_ramp.elements)==3: e=x.color_ramp.elements[0]; c=e.color; e.color=(c[0]*.74,c[1]*.68,c[2]*.62,1)
    base=p.inputs['Base Color'].links[0].from_socket
    a=n.new('ShaderNodeAttribute'); a.attribute_name='act'
    mx=n.new('ShaderNodeMix'); mx.data_type='RGBA'; mt=n.new('ShaderNodeMath'); mt.operation='MULTIPLY'; mt.inputs[1].default_value=min(1,ACT['f']/.5); l.new(a.outputs['Fac'],mt.inputs[0]); l.new(mt.outputs[0],mx.inputs['Factor']); l.new(base,mx.inputs[6]); mx.inputs[7].default_value=(.62,.012,.004,1); l.new(mx.outputs[2],p.inputs['Base Color'])
    mu=n.new('ShaderNodeMath'); mu.operation='MULTIPLY'; l.new(a.outputs['Fac'],mu.inputs[0]); mu.inputs[1].default_value=ACT['f']; l.new(mu.outputs[0],p.inputs['Emission Strength']); p.inputs['Emission Color'].default_value=(*ACT['col'],1)
    p.inputs['Roughness'].default_value=.38; p.inputs['Coat Weight'].default_value=.35; p.inputs['Coat Roughness'].default_value=.22
    b=n.new('ShaderNodeBump'); b.inputs['Strength'].default_value=.35; b.inputs['Distance'].default_value=.003; r=n.new('ShaderNodeRGBToBW'); l.new(base,r.inputs[0]); l.new(r.outputs[0],b.inputs['Height']); l.new(b.outputs[0],p.inputs['Normal'])
    return m
def tela_mat(nm,col):
    m=mat(nm,col,.9); n,l,p=nodo(m); t=n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=900; b=n.new('ShaderNodeBump'); b.inputs['Strength'].default_value=.25; b.inputs['Distance'].default_value=.001; l.new(t.outputs['Fac'],b.inputs['Height']); l.new(b.outputs[0],p.inputs['Normal']); p.inputs['Sheen Weight'].default_value=.4; return m
def muneco_cine(V,prin,sec=(),suave=26):
    ms=[piel_cine(),tela_mat('short','#101114'),mat('pretina','#0c0d0f',.7),mat('zapa','#141518',.45),mat('suela','#0b0c0e',.6),mat('cordon','#2b2d33',.7)]
    o=malla('m',V,T0,ms,idx=[min(int(z),5) for z in PIEZA],reposo=V0)
    f=np.zeros(len(V0)); cu=np.zeros(len(V0)); q=np.isin(MUS,list(prin))&(PIEZA==0)
    for k in range(3): np.add.at(f,T0[:,k],q); np.add.at(cu,T0[:,k],1)
    f=suaviza(np.clip(f/np.maximum(cu,1),0,1),3); f=np.clip((f-.25)/.5,0,1)
    a=o.data.attributes.new('act','FLOAT','POINT'); a.data.foreach_set('value',f.astype(np.float32))
    s=o.modifiers.new('s','SUBSURF'); s.levels=s.render_levels=1
    o.data.shade_smooth(); return o
pose.muneco=apoyo.muneco=muneco_cine
def equipo_cine():
    return dict(acero=mat('acero','#D5D7DA',.20,1),hierro=mat('hierro','#17181B',.42,.3),borde=mat('borde','#E9A256',.4),marco=mat('marco','#1D1E22',.33,.7),tapiz=mat('tapiz','#15161A',.55),goma=mat('goma','#121316',.75),banda=mat('banda','#E9A256',.6))
for k,mo in list(sys.modules.items()):
    if k.startswith('ej_') or k in('apoyo','pose'): mo.equipo=equipo_cine; mo.muneco=muneco_cine
def sala():
    E=equipo_cine(); p=mat('piso','#17181A',.42); n,l,b=nodo(p); t=n.new('ShaderNodeTexNoise'); tc=n.new('ShaderNodeTexCoord'); l.new(tc.outputs['Object'],t.inputs['Vector']); t.inputs['Scale'].default_value=420; t.inputs['Detail'].default_value=4; r=n.new('ShaderNodeMapRange'); r.inputs[3].default_value=.28; r.inputs[4].default_value=.62; l.new(t.outputs['Fac'],r.inputs[0]); l.new(r.outputs[0],b.inputs['Roughness'])
    g=n.new('ShaderNodeValToRGB'); g.color_ramp.elements[0].position=.60; g.color_ramp.elements[0].color=(.008,.008,.009,1); g.color_ramp.elements[1].position=.72; g.color_ramp.elements[1].color=(.03,.03,.031,1); l.new(t.outputs['Fac'],g.inputs[0]); l.new(g.outputs[0],b.inputs['Base Color'])
    caja((-1,-1,-.01),(14,14,.02),p,bis=0)
    for i in range(-5,6): caja((-1+0*i,i*1.0,.0005),(14,.006,.002),mat('junta','#050506',.9),bis=0)
    w=mat('muro','#131316',.6); caja((-4.2,-1,1.8),(.1,14,3.8),w,bis=0); caja((-1,-7,1.8),(14,.1,3.8),w,bis=0); caja((-1,-1,3.45),(14,14,.05),mat('techo','#08080a',.9),bis=0)
    # paneles del muro y líneas de luz color miel
    for i in range(-5,5): caja((-4.13,-1+i*1.3+.65,1.55),(.04,1.22,2.9),mat('panel','#1a1a1e',.5),bis=.01)
    led=luz_mat('led',MIEL,9); caja((-4.06,-1,2.72),(.03,12,.035),led,bis=0); caja((-4.06,-1,.10),(.03,12,.025),led,bis=0)
    for y in(-3.3,1.9): caja((-4.05,y,1.45),(.03,.035,2.5),led,bis=0)
    for x in(-2.9,-.9): caja((x,-1.2,3.38),(.10,5.2,.03),luz_mat('tubo',(1,.90,.78),5),bis=0)
    # mancuerneros
    for y0 in(-2.9,-.55):
        for z in(.45,.85,1.25):
            caja((-3.62,y0+.9,z),(.34,2.0,.03),E['marco'])
            for j in range(8):
                y=y0+.08+j*.235; r=.055+.006*(j%4)+(.012 if z<.6 else 0)
                for q in(-.075,.075): cil((-3.62+q-.035,y,z+.02+r),(-3.62+q+.035,y,z+.02+r),r,E['hierro'],12)
                cil((-3.70,y,z+.02+r),(-3.54,y,z+.02+r),.014,E['acero'],8)
        for y in(y0-.1,y0+1.9): tubo((-3.62,y,0),(-3.62,y,1.5),E['marco'],.05)
def logo():
    # el logo viene en dos imágenes del mismo tamaño: las letras blancas y lo de madera
    for q,f in enumerate(('logo-wood.png','logo-madera.webp')):
        im=bpy.data.images.load(os.path.join(AQUI,'..','..','app','iconos',f)); w,h=im.size; an=1.9; al=an*h/w; y=-.15; z=2.12; x=-4.05+q*.002
        m=bpy.data.materials.new('logo'); m.use_nodes=True; n,l,p=nodo(m); t=n.new('ShaderNodeTexImage'); t.image=im; l.new(t.outputs['Color'],p.inputs['Base Color']); l.new(t.outputs['Color'],p.inputs['Emission Color']); p.inputs['Emission Strength'].default_value=.9; l.new(t.outputs['Alpha'],p.inputs['Alpha'])
        o=malla('logo',[(x,y-an/2,z-al/2),(x,y+an/2,z-al/2),(x,y+an/2,z+al/2),(x,y-an/2,z+al/2)],[[0,1,2,3]],[m]); u=o.data.uv_layers.new(); [setattr(u.data[i],'uv',c) for i,c in enumerate([(0,0),(1,0),(1,1),(0,1)])]
def area(o,a,tam,pot,col,tam2=None):
    L=bpy.data.lights.new('l','AREA'); L.energy=pot; L.size=tam; L.color=col
    if tam2: L.shape='RECTANGLE'; L.size_y=tam2
    ob=bpy.data.objects.new('l',L); bpy.context.collection.objects.link(ob); ob.location=o; ob.rotation_euler=(Vector(a)-ob.location).to_track_quat('-Z','Y').to_euler(); ob.visible_camera=False
def camara(pos,a,lente,f,foco=None):
    sc=bpy.context.scene; c=bpy.data.cameras.new('c'); c.lens=lente; c.sensor_fit='HORIZONTAL'; c.sensor_width=24; o=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(o); o.location=pos; o.rotation_euler=(Vector(a)-Vector(pos)).to_track_quat('-Z','Y').to_euler()
    c.dof.use_dof=True; c.dof.focus_distance=(Vector(foco or a)-Vector(pos)).length; c.dof.aperture_fstop=f; sc.camera=o
def ajustes(W,H,mu):
    sc=bpy.context.scene; wo=bpy.data.worlds.new('w'); sc.world=wo; wo.use_nodes=True; wo.node_tree.nodes['Background'].inputs[0].default_value=(.6,.7,.9,1); wo.node_tree.nodes['Background'].inputs[1].default_value=.02
    sc.render.engine='CYCLES'; sc.cycles.samples=mu; sc.cycles.use_denoising=True; sc.cycles.max_bounces=4; sc.cycles.caustics_reflective=sc.cycles.caustics_refractive=False; sc.render.use_persistent_data=False
    sc.render.resolution_x,sc.render.resolution_y=W,H; sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'; sc.view_settings.exposure=.35; sc.render.image_settings.file_format='PNG'
RUTA=None
def flecha(k):
    # recorrido de la mano izquierda, dibujado en el aire con una punta
    if k<.12: return
    q=np.linspace(0,k,24); p=A3([[np.interp(t,KR,RUTA[:,i]) for i in range(3)] for t in q]); p[:,0]+=.06; ce=p.mean(0); p=p+A3([0,-.09,-.03])
    m=luz_mat('fl',(1,.55,.12),3.2)
    for a,b in zip(p[:-1],p[1:]): cil(a,b,.006,m,8)
    d=nz(p[-1]-p[-3]); cil(p[-1],p[-1]+d*.06,.020,m,16,r2=.0005)
def suav(t): t=max(0,min(1,t)); return t*t*(3-2*t)
mz=lambda a,b,t: tuple(x+(y-x)*t for x,y in zip(a,b))
NA,NB=34,40
def plano_cine(q,i,dest,W=720,H=1280,mu=10):
    if q=='A':
        t=i/(NA-1); k=suav((t-.12)/.80); cam=(mz((2.75,.55,1.36),(2.15,.50,1.38),suav(t)),mz((0,-.20,1.20),(.03,-.16,1.22),suav(t)),30,2.2,(.2,0,1.3)); act=.0+.28*k; fl=k
    else:
        t=i/(NB-1); k=1-.85*suav((t-.15)/.75); cam=(mz((1.30,.62,1.42),(1.12,.60,1.38),suav(t)),mz((.20,-.05,1.24),(.23,-.06,1.25),suav(t)),38,2.4,(.30,.05,1.25)); act=.12+.45*((k-.15)/.85); fl=0
    limpia(); ACT['f']=act; E0.TODOS[EJ](k); flecha(fl); sala(); logo()
    area((1.9,-1.9,2.7),(0,0,1.25),.9,150,(1,.95,.88)); area((-1.9,.9,2.3),(0,0,1.3),.5,150,(1,.62,.30),1.6); area((-.8,-2.4,2.4),(0,0,1.2),.6,60,(.80,.88,1)); area((2.6,1.6,1.5),(0,0,1.2),1.2,9,(1,.86,.72))
    camara(*cam); ajustes(W,H,mu); pinta(dest)
EJ='triceps_polea_barra'; KR=np.linspace(0,1,9)
if __name__=='__main__':
    r=[]
    for k in KR: limpia(); E0.TODOS[EJ](float(k)); r.append(A3(REG['manos']['l'][0]))
    RUTA=A3(r); DEST=os.path.abspath(sys.argv[1]); os.makedirs(DEST,exist_ok=True)
    L_=[('A',i) for i in range(NA)]+[('B',i) for i in range(NB)]
    if len(sys.argv)>2: L_=[(x[0],int(x[1:])) for x in sys.argv[2].split(',')]
    for q,i in L_: plano_cine(q,i,f'{DEST}/{q}{i:03d}.png')
