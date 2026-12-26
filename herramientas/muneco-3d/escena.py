# Materiales, luces, cámara y encuadre (lo usan pose.py y ejercicios.py)
import json, os, numpy as np, bpy, math
from mathutils import Vector
A3=np.array
nz=lambda v:A3(v,float)/np.linalg.norm(v)
AQUI=os.path.dirname(os.path.abspath(__file__))
CUERPO=os.environ.get('CUERPO','italo')      # CUERPO=mujer dibuja la versión mujer
assert CUERPO=='italo' or os.path.exists(f'{AQUI}/{CUERPO}.npz'),f'falta armar {CUERPO}.npz: ver LEEME.md'
M=np.load(AQUI+(f'/{CUERPO}.npz' if os.path.exists(f'{AQUI}/{CUERPO}.npz') else '/muneco.npz'))   # si el de Italo no está armado, el de reserva (CC0)
V0=M['V'];VAB=M['Va'] if 'Va' in M.files else V0;W0=M['W'];T0=M['T'];MUS=M['mus'];PIEZA=M['pieza'] if 'pieza' in M.files else np.zeros(len(T0),int);B=[str(b) for b in M['B']];IX={b:i for i,b in enumerate(B)}
J={k:A3(v) for k,v in json.loads(str(M['J'])).items()}; AG=json.loads(str(M['agarre']))
def lin(h):
    c=[int(h[i:i+2],16)/255 for i in(1,3,5)]; return tuple((x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4) for x in c)+(1,)
def limpia():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def mat(nm,col,rug=.5,met=0,veta=False,bump=0):
    m=bpy.data.materials.new(nm); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; p=n['Principled BSDF']
    p.inputs['Base Color'].default_value=lin(col); p.inputs['Roughness'].default_value=rug; p.inputs['Metallic'].default_value=met
    if veta:
        tc=n.new('ShaderNodeAttribute'); tc.attribute_name='reposo'
        mp=n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(16,16,2.2); l.new(tc.outputs['Vector'],mp.inputs['Vector'])
        no=n.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=3.2; no.inputs['Detail'].default_value=5; no.inputs['Distortion'].default_value=.6; l.new(mp.outputs['Vector'],no.inputs['Vector'])
        r=n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.34; r.color_ramp.elements[1].position=.66
        c=lin(col); r.color_ramp.elements[0].color=(c[0]*.80,c[1]*.70,c[2]*.6,1); r.color_ramp.elements[1].color=(min(1,c[0]*1.06),min(1,c[1]*1.10),c[2]*1.1,1)
        l.new(no.outputs['Fac'],r.inputs['Fac']); l.new(r.outputs['Color'],p.inputs['Base Color'])
    return m
def madera(nm='madera',col='#D9772A'):
    # madera tallada de las láminas: veta fina que sigue el cuerpo, con remolinos y poco brillo
    m=bpy.data.materials.new(nm); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; p=n['Principled BSDF']; c=lin(col)
    tc=n.new('ShaderNodeAttribute'); tc.attribute_name='reposo'
    mp=n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1,1,.30); l.new(tc.outputs['Vector'],mp.inputs['Vector'])
    w=n.new('ShaderNodeTexWave'); w.wave_type='RINGS'; w.rings_direction='Z'; w.inputs['Scale'].default_value=11; w.inputs['Distortion'].default_value=9; w.inputs['Detail'].default_value=3; w.inputs['Detail Scale'].default_value=1.1; l.new(mp.outputs['Vector'],w.inputs['Vector'])
    m2=n.new('ShaderNodeMapping'); m2.inputs['Scale'].default_value=(60,60,5); l.new(tc.outputs['Vector'],m2.inputs['Vector'])
    f=n.new('ShaderNodeTexNoise'); f.inputs['Scale'].default_value=2.5; f.inputs['Detail'].default_value=4; l.new(m2.outputs['Vector'],f.inputs['Vector'])
    r=n.new('ShaderNodeValToRGB'); e=r.color_ramp.elements; e[0].position=.0; e[0].color=(c[0]*.84,c[1]*.74,c[2]*.66,1); e[1].position=.40; e[1].color=(*c[:3],1); x=e.new(1.0); x.color=(min(1,c[0]*1.05),c[1]*1.08,c[2]*1.1,1); l.new(w.outputs['Fac'],r.inputs['Fac'])
    r2=n.new('ShaderNodeValToRGB'); r2.color_ramp.elements[0].position=.35; r2.color_ramp.elements[0].color=(.80,.74,.70,1); r2.color_ramp.elements[1].position=.62; r2.color_ramp.elements[1].color=(1,1,1,1); l.new(f.outputs['Fac'],r2.inputs['Fac'])
    mx=n.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs['Factor'].default_value=.8; l.new(r.outputs['Color'],mx.inputs[6]); l.new(r2.outputs['Color'],mx.inputs[7]); l.new(mx.outputs[2],p.inputs['Base Color'])
    p.inputs['Roughness'].default_value=.42; return m
def malla(nm,v,f,mats,idx=None,reposo=None,bisel=0):
    me=bpy.data.meshes.new(nm); me.from_pydata([tuple(map(float,x)) for x in v],[],[list(map(int,x)) for x in f]); o=bpy.data.objects.new(nm,me); bpy.context.collection.objects.link(o)
    for m in mats: me.materials.append(m)
    if idx is not None: me.polygons.foreach_set('material_index',list(map(int,idx)))
    if reposo is not None:
        a=me.attributes.new('reposo','FLOAT_VECTOR','POINT'); a.data.foreach_set('vector',A3(reposo,np.float32).ravel())
    if bisel:
        b=o.modifiers.new('b','BEVEL'); b.width=bisel; b.segments=2; b.limit_method='ANGLE'; b.angle_limit=.12
    me.update(); return o
def encuadra(pts,az,el,lente=85,asp=1.5,margen=1.06):
    a,b=math.radians(az),math.radians(el); d=A3([math.sin(a)*math.cos(b),-math.cos(a)*math.cos(b),math.sin(b)]); r=nz(np.cross([0,0,1.],d)); u=np.cross(d,r)
    tx=18/lente; ty=tx/asp; t=(pts.max(0)+pts.min(0))/2; D=6.0
    for _ in range(40):
        q=pts-(t+d*D); z=-(q@d); X=(q@r)/z/tx; Y=(q@u)/z/ty; cx,cy=(X.max()+X.min())/2,(Y.max()+Y.min())/2; t=t+r*cx*tx*D+u*cy*ty*D; m=max(X.max()-X.min(),Y.max()-Y.min())/2; D*=1+(m*margen-1)*.7
    return t,D
def luces_camara(obj,dist,az,el,lente=85,res=(900,600),muestras=48,fuerza=1.0):
    sc=bpy.context.scene; a,e=math.radians(az),math.radians(el); t=Vector([float(x) for x in obj])
    c=bpy.data.cameras.new('c'); c.lens=lente; c.sensor_width=36; co=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(co)
    co.location=t+Vector((math.sin(a)*math.cos(e),-math.cos(a)*math.cos(e),math.sin(e)))*dist; co.rotation_euler=(t-co.location).to_track_quat('-Z','Y').to_euler(); sc.camera=co
    f=Vector((t.x,t.y,.85))
    def area(ang,alt,d,tam,pot,col):
        L=bpy.data.lights.new('l','AREA'); L.energy=pot*fuerza; L.size=tam; L.color=col; o=bpy.data.objects.new('l',L); bpy.context.collection.objects.link(o)
        q=a+math.radians(ang); o.location=f+Vector((math.sin(q)*d,-math.cos(q)*d,alt)); o.rotation_euler=(f-o.location).to_track_quat('-Z','Y').to_euler()
    area(-52,2.5,2.6,1.1,165,(1,.95,.86)); area(65,.7,3.2,2.2,22,(1,.80,.62)); area(158,1.9,2.8,1.2,70,(1,.88,.72))
    wo=bpy.data.worlds.new('w'); sc.world=wo; wo.use_nodes=True; wo.node_tree.nodes['Background'].inputs[0].default_value=(1,.9,.82,1); wo.node_tree.nodes['Background'].inputs[1].default_value=.16
    sc.render.engine='CYCLES'; sc.cycles.samples=muestras; sc.cycles.use_denoising=True; sc.cycles.max_bounces=5; sc.render.film_transparent=True
    sc.render.resolution_x,sc.render.resolution_y=res; sc.view_settings.view_transform='Standard'; sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'
def pinta(f):
    bpy.context.scene.render.filepath=f; bpy.ops.render.render(write_still=True)
