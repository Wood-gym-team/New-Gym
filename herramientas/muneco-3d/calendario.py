# El calendario semanal del reel de la promesa: siete días; el que se revisa se abre y muestra su mini animación.
# Uso: python3 calendario.py <carpeta con los cuadros de promesa.py y movimientos.py> <destino>. Junta el calendario con el muñeco que elige los días
import glob,sys,os,io
from PIL import Image,ImageDraw,ImageFont
from fontTools.ttLib import TTFont
_l=TTFont(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','app','fuentes','google-sans.woff2')); _l.flavor=None; _b=io.BytesIO(); _l.save(_b); LETRA=_b.getvalue()
W,H=720,900; S=2; LIB=(0,2,4); DIA=['LUN','MAR','MIÉ','JUE','VIE','SÁB','DOM']; TX=['Entrena','Trabajo','Entrena','Estudio','Entrena','Cena familiar','Con su hija']
g=lambda m:sorted(glob.glob(f'{sys.argv[1]}/{m}_*.png')); sq=g('sentadilla'); sq=sq+sq[-2:0:-1]
CL=[sq,g('trabaja'),g('muerto'),g('estudia'),g('banca'),g('cena'),g('hija')]
REC=[(.5,.46,.98),(.52,.40,.98),(.5,.5,1.),(.5,.45,.98),(.5,.5,.98),(.5,.42,1.),(.42,.5,.9)]
sv=lambda a,b,t:(lambda x:x*x*(3-2*x))(max(0,min(1,(t-a)/(b-a))))
F=lambda n,w=700:(lambda f:(f.set_variation_by_axes([w]) if hasattr(f,'set_variation_by_axes') else None,f)[1])(ImageFont.truetype(io.BytesIO(LETRA),n*S))
CX,CW,Y0=390,314,84; ALT0,ALT1=55,380; GAP=6
def altos(t):
    u=min(6.999,max(0,(t-.07)/.90*7)); i=int(u); f=u-i; k=sv(0,.30,f) if i else 1; a=[0]*7; a[i]=k
    if i: a[i-1]=1-k
    return a,i,f
def mini(i,fr,w,h):
    c=CL[i]; a=Image.open(c[fr%len(c)]).convert('RGB'); cx,cy,z=REC[i]
    if i==6: q=Image.new('RGB',(a.width,int(a.height*1.16)),a.getpixel((a.width//2,0))); q.paste(a,(0,q.height-a.height)); a=q      # aire para el nombre del día
    ww=a.width*z; hh=ww*h/w
    if hh>a.height: hh=a.height; ww=hh*w/h
    x=min(max(0,a.width*cx-ww/2),a.width-ww); y=min(max(0,a.height*cy-hh/2),a.height-hh); return a.crop((int(x),int(y),int(x+ww),int(y+hh))).resize((w,h),3)
def calendario(t,fr):
    a,act,f=altos(t); o=Image.new('RGB',(W*S,H*S),(13,10,8)); d=ImageDraw.Draw(o); d.rounded_rectangle([CX*S,24*S,(CX+CW)*S,(Y0+6*(ALT0+GAP)+ALT1+12)*S],22*S,fill=(32,27,23)); d.rounded_rectangle([CX*S,24*S,(CX+CW)*S,76*S],22*S,fill=(122,71,34)); d.rectangle([CX*S,52*S,(CX+CW)*S,76*S],fill=(122,71,34)); d.text(((CX+CW/2)*S,50*S),'Mi semana',font=F(24),fill=(255,246,234),anchor='mm')
    for q in(.2,.8): d.rounded_rectangle([(CX+CW*q-4)*S,12*S,(CX+CW*q+4)*S,38*S],4*S,fill=(214,190,160))
    y=Y0; P=[]; base=ALT0
    for i in range(7):
        h=base+(ALT1-base)*a[i]; x0,x1=CX+10,CX+CW-10; visto=i<act or (i==act and f>.40); si=i in LIB; w_=int((x1-x0)*S); h_=int(h*S); m=mini(i,fr,w_,h_); osc=Image.new('RGB',m.size,(20,16,13)); m=Image.blend(m,osc,.50*(1-a[i])); ms=Image.new('L',m.size,0); ImageDraw.Draw(ms).rounded_rectangle([0,0,w_-1,h_-1],13*S,fill=255); o.paste(m,(int(x0*S),int(y*S)),ms)
        # franja del día, para que se lea sobre la animación
        sh=Image.new('L',(w_,h_),0); ds=ImageDraw.Draw(sh); [ds.line([(x,0),(x,h_)],fill=int(190*(1-x/(w_*.62)))) for x in range(int(w_*.62))]; sh=Image.composite(sh,Image.new('L',sh.size,0),ms); 
        if a[i]<.5: o.paste((16,12,10),(int(x0*S),int(y*S)),sh.point(lambda v:int(v*(1-2*a[i]))))
        ty=y+h/2+( -h/2+26-0)*a[i]; d.text(((x0+14)*S,ty*S),DIA[i],font=F(21),fill=(255,246,234),anchor='lm',stroke_width=int(1.5*S*a[i]),stroke_fill=(16,12,10))
        if visto or a[i]>.5:
            tx=TX[i]; X=x0+72; d.text((X*S,ty*S),tx,font=F(18,500),fill=(240,226,208),anchor='lm',stroke_width=int(1.5*S*a[i]),stroke_fill=(16,12,10))
        if visto:
            k=sv(.40,.52,f) if i==act else 1; R=(15+5*a[i])*k; cx,cy=x1-26,ty; col=(232,138,46) if si else (88,80,74)
            d.ellipse([(cx-R)*S,(cy-R)*S,(cx+R)*S,(cy+R)*S],fill=col); q=R*.42; wd=max(1,int(3*S*k))
            if si: d.line([((cx-q*1.1)*S,(cy)*S),((cx-q*.2)*S,(cy+q*.85)*S),((cx+q*1.15)*S,(cy-q*.8)*S)],fill=(255,255,255),width=wd,joint='curve')
            else: d.line([((cx-q)*S,(cy-q)*S),((cx+q)*S,(cy+q)*S)],fill=(225,214,202),width=wd); d.line([((cx-q)*S,(cy+q)*S),((cx+q)*S,(cy-q)*S)],fill=(225,214,202),width=wd)
        if i==act: d.rounded_rectangle([x0*S,y*S,x1*S,(y+h)*S],13*S,outline=(232,138,46),width=int(2.5*S*a[i]))
        y+=h+GAP
    return o
def cuadro(t,fr,fig=None,dx=0,dy=0,z=1.):
    o=calendario(t,fr)
    if fig:
        a=Image.open(fig).convert('RGBA'); a=a.resize((int(a.width*z*S*H/a.height),int(H*S*z)),3); o.paste(a,(int(dx*S),int(dy*S)),a)
    return o.resize((W,H),1)
if __name__=='__main__':
    os.makedirs(sys.argv[2],exist_ok=True); f=g('dias')
    for i,x in enumerate(f): cuadro(i/len(f),i,x,-10).save(f'{sys.argv[2]}/calendario_{i:03d}.png')
