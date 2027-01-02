# Cuadro del reel de la promesa: el muñeco en su prime explica en el gimnasio las 12 semanas del plan.
# Uso: python3 plan_cine.py <salida.png> <letra.ttf> [ancho] [muestras]     Necesita lo mismo que espejo.py
from espejo import *
from bpy_extras.object_utils import world_to_camera_view as wcv
SEM=[.22+.045*i for i in range(12)]      # lo que se mueve cada semana: sube de a poco. None = una semana más liviana, la mitad de la anterior
def p_explica():
    a,P=de_pie(rod=4,x=.17,g=16,inc=-1)
    def f(h,R):
        r=brazos(16,20,34,(-.3,-1,0),.4)(h,R); u=tron(R,D(78,28),'l'); fo=nz(A3([.34,-.30,.95])); r['l']=brazo(h,'l',u,fo,nz(np.cross(fo,A3([.9,-.3,0])))) ; return r
    return posar(f,P,abiertas='l',hombro=dict(l=.06,r=0),encoge=dict(l=.05,r=0),curva=(-1,-2,-3),cuello=((2,0,0),(2,0,10)),**a)[0]
def barras():
    pts=[]; al=luz_mat('sube',(1,.30,.035),1.0); de=luz_mat('baja',(.55,.80,1),2.6); base=2.0; an=.122
    for i,h in enumerate(SEM):
        y=-.80+(i+.5)*1.60/12; d=h is None; h=h or SEM[i-1]/2; caja((.10,y,base+h/2),(.05,an*.78,h),de if d else al,bis=.008); pts.append((y,base+h,d))
    caja((.10,0,base-.018),(.05,1.62,.010),mat('riel','#3a3a3e',.4,.5),bis=.002); return pts,base
CAM2=dict(pos=(4.9,.30,1.42),a=(0,0,1.40),lente=55)
if __name__=='__main__':
    W=int(sys.argv[3]) if len(sys.argv)>3 else 360; mu=int(sys.argv[4]) if len(sys.argv)>4 else 10; f=os.path.abspath(sys.argv[1])
    limpia(); V=gira_z(arma(cuerpo(PRIME,T_PRIME,-.008),p_explica),82); pon(V,mats()); sala(); [bpy.data.objects.remove(o) for o in list(bpy.data.objects) if o.type=='MESH' and o.data.materials and o.data.materials[0] and o.data.materials[0].name.startswith('tubo')]; w=tronco('Y',.8); [o.data.materials.__setitem__(0,w) for o in bpy.data.objects if o.type=='MESH' and o.data.materials and o.data.materials[0] and o.data.materials[0].name.startswith('panel')]; pts,base=barras()
    area((2.3,-1.9,2.6),(0,0,1.2),.9,125,(1,.94,.86)); area((-1.7,1.2,2.3),(0,0,1.3),.5,150,(1,.62,.30),1.6); area((-1.2,-1.8,2.4),(0,0,1.2),.6,80,(.80,.88,1)); area((2.6,1.8,1.5),(0,0,1.1),1.2,16,(1,.86,.72))
    camara(CAM2['pos'],CAM2['a'],CAM2['lente'],2.0,(0,0,1.3)); ajustes(W,W*16//9,mu); bpy.context.view_layer.update(); sc=bpy.context.scene; P2=[(wcv(sc,sc.camera,Vector((.12,y,z))),wcv(sc,sc.camera,Vector((.12,y,base-.05))),d) for y,z,d in pts]; pinta(f); termina(f,'')
    from PIL import Image,ImageDraw,ImageFont
    a=Image.open(f); H=a.size[1]; d=ImageDraw.Draw(a); L_=lambda s:ImageFont.truetype(sys.argv[2],int(W*s)); c=lambda x,y,t,s,col:d.text((x,y),t,font=L_(s),fill=col,anchor='ms')
    for i,(t,b,de) in enumerate(P2):
        c(b.x*W,(1-b.y)*H+W*.022,str(i+1),.027,'#BFE0FF' if de else '#E9DCCB')
    so=Image.new('L',(1,H)); so.putdata([int(215*max(0,min(1,(y/H-.66)/.16))) for y in range(H)]); a.paste(Image.new('RGB',a.size,'#070707'),(0,0),so.resize(a.size)); d=ImageDraw.Draw(a)
    c(W/2,H*.135,'12 semanas',.098,'#FFFFFF'); c(W/2,H*.82,'Cada semana, un poco más',.066,'#FFFFFF'); a.save(f)
