# Dibuja el muñeco como una ilustración: tinta en los contornos, tonos planos, músculos separados y sus fibras. No usa Cycles: unos segundos por cuadro.
# Lo usa escenas.py. Necesita italo.npz (LEEME.md), numba y scipy
import base64, re, numba as nb
from scipy.sparse import coo_matrix
from scipy.spatial import cKDTree
from scipy import ndimage as nd
from espejo import *
rgb=lambda h: A3([int(h[i:i+2],16)/255 for i in(1,3,5)])
# ---------- la malla fina: cada cara en 4, con la regla de Loop. Se guarda como matriz y sirve para cualquier pose
def parte(T,n):
    e=np.sort(np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]),1); u,inv,c=np.unique(e,axis=0,return_inverse=True,return_counts=True); inv=inv.ravel(); m=len(T); op=np.concatenate([T[:,2],T[:,0],T[:,1]]); ne=len(u)
    so=np.bincount(inv,minlength=ne); bor=so!=2
    I=[np.arange(ne)+n]*2; K=[u[:,0],u[:,1]]; C=[np.where(bor,.5,.375)]*2; q=~bor[inv]; I.append(inv[q]+n); K.append(op[q]); C.append(np.full(q.sum(),.125))
    gr=np.bincount(u.ravel(),minlength=n); be=np.zeros(n,bool); be[u[bor].ravel()]=True; w=np.where(gr>0,1/np.maximum(gr,1)*(.625-(.375+.25*np.cos(2*np.pi/np.maximum(gr,1)))**2),0); w[be]=0
    I+= [np.arange(n),u[:,0],u[:,1]]; K+=[np.arange(n),u[:,1],u[:,0]]; C+=[1-w*gr,w[u[:,0]],w[u[:,1]]]
    S=coo_matrix((np.concatenate(C),(np.concatenate(I),np.concatenate(K))),(n+ne,n)).tocsr(); a,b,c_=inv[:m]+n,inv[m:2*m]+n,inv[2*m:]+n
    return S,np.concatenate([np.c_[T[:,0],a,c_],np.c_[T[:,1],b,a],np.c_[T[:,2],c_,b],np.c_[a,b,c_]])
def normal(V,T):
    f=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]); N=np.stack([np.bincount(T.ravel(),np.repeat(f[:,k],3),len(V)) for k in range(3)],1); return N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-12)
def vecinos(T,n):
    e=np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]); a=coo_matrix((np.ones(2*len(e)),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),(n,n)).tocsr(); a.data[:]=1; g=np.maximum(np.asarray(a.sum(1)).ravel(),1); return coo_matrix((1/g,(range(n),range(n))),(n,n)).tocsr()@a
if os.environ.get('DESCALZO'):
    # sin zapatillas: vuelven los pies del modelo, que van debajo
    _p=M['piel']; _q=(W0[:,[IX[b+'_'+s] for b in('foot','ball') for s in 'lr']].sum(1)>.25)&(np.arange(len(V0))<int(M['tela_ini'])); _p=_p[_q[_p].any(1)]; _v=(PIEZA<3)|(PIEZA==6); _y=set(map(tuple,np.sort(T0[_v],1).tolist())); _p=A3([t for t in _p if tuple(sorted(t.tolist())) not in _y]); T0=np.concatenate([T0[_v],_p]); PIEZA=np.r_[PIEZA[_v],np.zeros(len(_p),int)]
S1,T1=parte(T0,len(V0)); S2,T2=parte(T1,S1.shape[0]); SS=(S2@S1).tocsr(); R0=SS@V_IT; PF=np.tile(np.tile(PIEZA,4),4); n2=len(R0)
# ---------- anatomía: qué zona es cada punto (la misma de la app), dónde van los surcos y hacia dónde corren las fibras
ZON=['cuerpo','pecho','hombro','post','bi','tri','ante','abs','obl','trap','espalda','lumbar','cuad','adu','isq','pant']
def _zonas():
    d=json.loads(re.search(r'=\s*(\{.*\});',open(os.path.join(AQUI,'..','..','app','muneco-3d-datos.js')).read(),re.S)[1]); p=np.frombuffer(base64.b64decode(d['pos']),'<i2').reshape(-1,3)/1e4; q=np.frombuffer(base64.b64decode(d['puntos']),'u1').reshape(-1,4); w=np.zeros((len(p),16)); i=np.arange(len(p)); w[i,q[:,0]]=q[:,2]/255; w[i,q[:,1]]+=1-q[:,2]/255
    dd,k=cKDTree(p).query(V_IT,k=3); k_=1/(dd+1e-4); k_/=k_.sum(1,keepdims=True); w=(w[k]*k_[:,:,None]).sum(1); mano=grupo('hand','index','middle','ring','pinky','thumb')>.5; w[mano]=0; w[mano,0]=1; return w
ZP=SS@_zonas()
AF=vecinos(T2,n2)
def _surcos():
    # hundido respecto de lo que lo rodea, en dos tamaños
    N=normal(R0,T2); r=np.zeros(n2); X=R0
    for k,g in((3,1100),(14,260),(40,90)):
        X=R0.copy()
        for _ in range(k): X=.5*X+.5*(AF@X)
        r=np.maximum(r,((X-R0)*N).sum(1)*g)
    return np.clip(r,0,1.5)
SUR=_surcos()
def _fibras():
    # una coordenada por zona que cambia a lo ancho del músculo: sus curvas de nivel son las fibras
    X=R0; ax=np.abs(X[:,0]); y,z=X[:,1],X[:,2]; lado=np.where(X[:,0]>=0,1,-1); u=np.zeros((n2,16)); hj=J_IT['upperarm_l.head']
    def eje(a,b):
        o=np.zeros(n2)
        for s,sg in(('l',1),('r',-1)):
            h=J_IT[f'{a}_{s}.head']; d=nz(J_IT[f'{b}_{s}.head']-h); p=nz(A3([0,-1,0])-d*d[1]*-1); q=np.cross(d,p); r=X-h; an=np.arctan2(r@q*sg,r@p); o=np.where(lado==sg,an,o)
        return o
    br,an,mu,pa=eje('upperarm','lowerarm'),eje('lowerarm','hand'),eje('thigh','calf'),eje('calf','foot')
    fan=lambda cx,cz: np.arctan2(z-cz,cx-ax)
    u[:,1]=fan(hj[0]+.03,hj[2]-.06)*9; u[:,2]=np.arctan2(y-hj[1],ax-hj[0]+.03)*6; u[:,3]=fan(hj[0]+.05,hj[2]-.07)*7
    u[:,4]=br*6; u[:,5]=br*6; u[:,6]=an*7; u[:,7]=ax*90; u[:,8]=(z+ax*1.1)*55; u[:,9]=fan(hj[0]+.02,hj[2]+.03)*7; u[:,10]=fan(hj[0]+.01,hj[2]-.04)*10; u[:,11]=ax*80
    u[:,12]=mu*8+np.abs(np.sin(mu))*z*6; u[:,13]=mu*7; u[:,14]=mu*7; u[:,15]=pa*7
    return u
FIB=_fibras(); ZD=ZP.argmax(1)
# ---------- cuerpo: más definido = se exagera lo que sobresale
def define(c,k):
    V,VA,J1=c; X=suaviza(V,5); Y=suaviza(V,22); q=np.clip(grupo('hand','index','middle','ring','pinky','thumb','head','foot','ball')*1.6,0,1)[:,None]; d=((V-X)*k+(X-Y)*k*.55)*(1-q); d[PZ]=0; return V+d,VA+d,J1
# ---------- dibujo
@nb.njit(cache=True)
def raster(P,T,ids,W,H,Z,I,B):
    for t in range(len(T)):
        a,b,c=T[t]; x0,y0,z0=P[a]; x1,y1,z1=P[b]; x2,y2,z2=P[c]
        if z0<=.05 or z1<=.05 or z2<=.05: continue
        D=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0)
        if abs(D)<1e-9: continue
        i0=max(0,int(min(x0,x1,x2))); i1=min(W-1,int(max(x0,x1,x2))+1); j0=max(0,int(min(y0,y1,y2))); j1=min(H-1,int(max(y0,y1,y2))+1)
        for j in range(j0,j1+1):
            for i in range(i0,i1+1):
                px=i+.5; py=j+.5; u=((px-x0)*(y2-y0)-(x2-x0)*(py-y0))/D; v=((x1-x0)*(py-y0)-(px-x0)*(y1-y0))/D; w=1-u-v
                if u<-1e-6 or v<-1e-6 or w<-1e-6: continue
                q=w/z0+u/z1+v/z2; z=1/q
                if z<Z[j,i]: Z[j,i]=z; I[j,i]=ids[t]; B[j,i,0]=w/z0*z; B[j,i,1]=u/z1*z
class Cam:
    def __init__(s,pos,a,lente,W,H,roll=0):
        s.p=A3(pos,float); s.d=nz(A3(a)-s.p); s.r=nz(np.cross(s.d,[0,0,1.])); s.u=np.cross(s.r,s.d)
        if roll: c,q=math.cos(math.radians(roll)),math.sin(math.radians(roll)); s.r,s.u=s.r*c+s.u*q,s.u*c-s.r*q
        s.f=lente/24*W; s.W,s.H=W,H
    def __call__(s,X): q=X-s.p; z=q@s.d; zz=np.where(np.abs(z)<1e-6,1e-6,z); return np.stack([s.W/2+(q@s.r)/zz*s.f,s.H/2-(q@s.u)/zz*s.f,z],1)
paso=lambda a,b,x: (lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
RAMPA=dict(madera=('#240b05','#5c230c','#9c4c17','#d57c2c','#ffc67c'),rojo=('#3a0505','#8c1210','#d42a1e','#ff5a3c','#ffc0a0'))
def rampa(t,c):
    c=[rgb(x) for x in c]; o=np.repeat(c[0][None],len(t),0)
    for i,(p,s) in enumerate(((.16,.05),(.40,.05),(.66,.06),(.91,.035))): o=o+(c[i+1]-o)*paso(p-s,p+s,t)[:,None]
    return o
METAL=dict(acero='#AEB4BD',hierro='#2A2C32',borde='#F39D4A',marco='#34373F',tapiz='#26282E',goma='#1F2025',banda='#F39D4A',nuevo='#F39D4A',toalla='#E9DCC8',agua='#9A5A2A',vidrio='#FFD9A8')
def del_equipo():
    # todo lo que hay en la escena de Blender menos el muñeco, en triángulos y con su color
    bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get(); P,T,C=[],[],[]; n=0
    for o in bpy.data.objects:
        if o.type!='MESH' or o.name.split('.')[0]=='m': continue
        e=o.evaluated_get(dg); me=e.to_mesh(); me.calc_loop_triangles(); t=A3([x.vertices[:] for x in me.loop_triangles]); v=A3([tuple(o.matrix_world@x.co) for x in me.vertices]); nm=o.data.materials[0].name.split('.')[0]; P.append(v); T.append(t+n); C.append(np.repeat(rgb(METAL.get(nm,'#34373F'))[None],len(t),0)); n+=len(v)
    return (np.concatenate(P),np.concatenate(T),np.concatenate(C)) if P else (np.zeros((0,3)),np.zeros((0,3),int),np.zeros((0,3)))
def dibuja(cam,figs,equipo=None,luz=(-.7,.75,-.55),contra=(.9,.25,.45),piso=True,linea=1.0,recorta=None,cerca=1.0):
    """cam: Cam. figs: lista de dict(V, rojo=zonas encendidas, f=cuánto, tono=color de la piel). recorta: 4 puntos en el espacio; solo se ve lo que cae dentro (el espejo). Devuelve RGBA de 0 a 1"""
    W,H=cam.W,cam.H; P,T,ids=[],[],[]; n=0; k=0
    for g in figs: F=SS@g['V']; g['F']=F; g['N']=normal(F,T2)*(-1 if g.get('reves') else 1); P.append(F); T.append(T2+n); n+=len(F)
    nf=sum(map(len,T)); E=equipo if equipo is not None else (np.zeros((0,3)),np.zeros((0,3),int),np.zeros((0,3))); P.append(E[0]); T.append(E[1]+n); P=np.concatenate(P); T=np.concatenate(T).astype(np.int64)
    Z=np.full((H,W),1e9); I=np.full((H,W),-1); B=np.zeros((H,W,2)); raster(cam(P),T,np.arange(len(T)),W,H,Z,I,B)
    L=nz(cam.r*luz[0]+cam.u*luz[1]+cam.d*luz[2]); R=nz(cam.r*contra[0]+cam.u*contra[1]+cam.d*contra[2]); al=(I>=0).astype(float); im=np.zeros((H,W,3)); nor=np.zeros((H,W,3),np.float32)
    # la sombra propia: se mira todo desde la luz
    ce=(P.max(0)+P.min(0))/2; SL=Cam(ce+L*30,ce,24*30/2.9,1500,1500); ZL=np.full((1500,1500),1e9); raster(SL(P),T,np.arange(len(T)),1500,1500,ZL,np.zeros((1500,1500),int),np.zeros((1500,1500,2)))
    def sombra_(X,N,b=.012):
        q=SL(X+N*b); i=np.clip(q[:,0].astype(int),2,1497); j=np.clip(q[:,1].astype(int),2,1497); return sum((ZL[j+a,i+c]<q[:,2]-b).astype(float) for a in(-2,0,2) for c in(-2,0,2))/9
    yy,xx=np.nonzero(I>=0); tri=I[yy,xx]; t=T[tri]; b=np.c_[B[yy,xx],1-B[yy,xx].sum(1)]; X=(P[t]*b[:,:,None]).sum(1); col=np.zeros((len(t),3)); ng=np.zeros((len(t),3))
    for g_i,g in enumerate(figs):
        q=(tri>=g_i*len(T2))&(tri<(g_i+1)*len(T2))
        if not q.any(): continue
        tt=T2[tri[q]-g_i*len(T2)]; bb=b[q]; at=lambda x:(x[tt]*(bb if x.ndim==1 else bb[:,:,None])).sum(1); N=at(g['N']); N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9); ng[q]=N
        s=at(SUR)*g.get('surco',1); i=np.arange(len(tt)); zd=ZD[tt[i,bb.argmax(1)]]; fi=at(FIB)[i,zd]; r0=at(R0); so=sombra_(X[q],N)
        fib=np.abs(((fi+.35*np.sin(r0[:,2]*60))%1)-.5)*2; lin=paso(.72,1,fib)*(zd>0)*g.get('fibra',1); dif=(N@L)*.5+.5; tt_=(dif*1.0-.22*np.clip(s,0,1)-lin*.13)*(1-.45*so); c=rampa(tt_,RAMPA['madera'])
        if g.get('rojo'):
            w=at(ZP[:,[ZON.index(z) for z in g['rojo']]].sum(1)); w=paso(.42,.58,w)*g.get('f',1); c=c+(rampa(tt_+.05,RAMPA['rojo'])-c)*w[:,None]
        piel=PF[tri[q]-g_i*len(T2)]==0; c[~piel]=rampa((dif*.86)*(1-.45*so),('#07070a','#101116','#1d1f26','#343843','#7d8492'))[~piel]
        rim=paso(.30,.60,N@R)*paso(.50,.85,1-np.abs(N@cam.d)); c=c+(rgb('#FFB45E')-c)*(rim*.9)[:,None]
        tin=paso(.42,.80,s)*piel; col[q]=c*(1-tin[:,None])+rgb('#1a0804')*tin[:,None]
    q=tri>=nf
    if q.any():
        N=np.cross(P[t[q,1]]-P[t[q,0]],P[t[q,2]]-P[t[q,0]]); N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-12); N*=np.where(((X[q]-cam.p)*N).sum(1)>0,-1,1)[:,None]; ng[q]=N; c=E[2][tri[q]-nf]; d=((N@L)*.5+.5)*(1-.45*sombra_(X[q],N)); rim=paso(.35,.65,N@R)*paso(.3,.8,1-np.abs(N@cam.d))
        c=c*(.42+.34*paso(.38,.46,d)+.34*paso(.66,.74,d)+.55*paso(.90,.94,d))[:,None]; col[q]=c+(rgb('#FFB45E')-c)*(rim*.6)[:,None]
    im[yy,xx]=col; nor[yy,xx]=ng
    # tinta: donde salta la profundidad o dobla una pieza del equipo
    w=max(3,int(round(W/2160*9*linea))|1); far=50.; zz=np.where(I>=0,Z,far); fu=nd.maximum_filter(zz,w)-zz; lin=(fu>.045*cerca)&(I>=0); im[lin]=rgb('#0b0403')
    eq=(I>=nf); q=np.zeros((H,W)); 
    for k in range(3): q+=nd.maximum_filter(nor[:,:,k],3)-nd.minimum_filter(nor[:,:,k],3)
    im[(q>.9)&eq]*=.25
    # sombra en el piso
    if piso:
        u=(np.arange(W//4)*4+2-W/2)/cam.f; v=(H/2-(np.arange(H//4)*4+2))/cam.f; dx=cam.d[None,None]+cam.r*u[None,:,None]+cam.u*v[:,None,None]; k=-cam.p[2]/np.where(dx[:,:,2]<-1e-4,dx[:,:,2],np.nan); Y=(cam.p+dx*k[:,:,None]).reshape(-1,3); ok=np.isfinite(Y[:,0]); s=np.zeros(len(Y)); s[ok]=sombra_(Y[ok],A3([[0,0,1.]])); s=nd.gaussian_filter(s.reshape(k.shape),W/2160*6); 
        cc=np.zeros(k.shape); cu=P[(P[:,2]<.10)]; 
        if len(cu):
            d,_=cKDTree(cu[::7,:2]).query(np.nan_to_num(Y[:,:2],nan=99)); cc=(np.exp(-(d/.07)**2)).reshape(k.shape)*(dx[:,:,2]<0)
        s=np.clip(s*.62+cc*.7,0,.9); s=nd.zoom(s,4,order=1)[:H,:W]; fuera=al==0; al=np.where(fuera,s,1); 
    if recorta is not None:
        from PIL import Image,ImageDraw
        m=Image.new('L',(W,H)); ImageDraw.Draw(m).polygon([tuple(x[:2]) for x in cam(A3(recorta))],fill=255); al=al*(np.asarray(m)/255)
    return np.dstack([im*(al[:,:,None] if False else 1),al])
def guarda(a,f,esc=2):
    # de doble tamaño al final, mezclando con la transparencia para que no queden bordes oscuros
    from PIL import Image
    H,W=a.shape[0]//esc,a.shape[1]//esc; p=a[:,:,:3]*a[:,:,3:]; r=lambda x:x[:H*esc,:W*esc].reshape(H,esc,W,esc,-1).mean((1,3)); al=r(a[:,:,3:]); c=r(p)/np.maximum(al,1e-4); Image.fromarray((np.dstack([c,al]).clip(0,1)*255+.5).astype('u1')).save(f,quality=90,method=4)
