# Posa el muñeco: tronco por ángulos, brazos y piernas llegan solos a donde se les pide (IK)
from escena import *
if 'tela_tri' in M.files:
    TELA={k:M['tela_'+k] for k in('ini','tri','bar','off','ar')}; PIEL=M['piel']; TELA['gr']=np.bincount(TELA['ar'][:,0],minlength=len(TELA['tri']))[:,None]
    TELA['orilla']=M['tela_orilla'] if 'tela_orilla' in M.files else np.clip(np.maximum((.800-V0[int(TELA['ini']):int(TELA['ini'])+len(TELA['tri']),2])/.025,(V0[int(TELA['ini']):int(TELA['ini'])+len(TELA['tri']),2]-.955)/.015),0,1)
def tela(V,vueltas=60):
    # el short se arma sobre la piel ya posada: pegado a ella, con su holgura, y alisado como una tela que no pierde volumen
    if 'tela_tri' not in M.files: return V
    from scipy.sparse import csr_matrix
    n0=int(TELA['ini']); P=V[:n0]; f=np.cross(P[PIEL[:,1]]-P[PIEL[:,0]],P[PIEL[:,2]]-P[PIEL[:,0]]); N=np.zeros_like(P); [np.add.at(N,PIEL[:,k],f) for k in range(3)]; N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-12)
    b=TELA['bar'][:,:,None]; p=(P[TELA['tri']]*b).sum(1); n=(N[TELA['tri']]*b).sum(1); n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9); o=TELA['off']; X=p+n*o[:,None]; i,j=TELA['ar'].T; m=len(X); G=csr_matrix((1/TELA['gr'][i,0],(i,j)),shape=(m,m))
    for k in range(vueltas):
        X=X+(.60 if k%2==0 else -.56)*(G@X-X)
        if k%6==5: s=((X-p)*n).sum(1); X=X+n*(np.clip(.7*o-s,0,.02)*TELA['orilla'])[:,None]
    V=V.copy(); V[n0:n0+m]=X; return V
REG={}      # lo último que se posó; lo lee biomecanica.py
def Rx(a):
    # giro de una vértebra: un número dobla adelante (+) o atrás (-); (dobla, inclina de lado, gira) para los demás
    a,l,g=[math.radians(x) for x in(a if isinstance(a,(tuple,list)) else (a,0,0))]; c,s=math.cos(a),math.sin(a); X=A3([[1,0,0],[0,c,-s],[0,s,c]])
    if not(l or g): return X
    c,s=math.cos(l),math.sin(l); Y=A3([[c,0,s],[0,1,0],[-s,0,c]]); c,s=math.cos(g),math.sin(g); return A3([[c,-s,0],[s,c,0],[0,0,1]])@Y@X
def marco(d,p):
    d=nz(d); p=nz(p-d*(p@d)); return np.stack([d,p,np.cross(d,p)],1)
def gira(d0,p0,d1,p1): return marco(d1,p1)@marco(d0,p0).T
def mezcla(R1,R2,t):
    from mathutils import Matrix
    a=Matrix(R1.tolist()).to_quaternion(); b=Matrix(R2.tolist()).to_quaternion(); return A3(a.slerp(b,t).to_matrix())
def ik(a,b,l1,l2,polo):
    v=b-a; D=np.linalg.norm(v); D2=min(D,(l1+l2)*.9995); u=v/D; x=(l1*l1-l2*l2+D2*D2)/(2*D2); h=math.sqrt(max(l1*l1-x*x,0)); p=A3(polo,float); p=nz(p-u*(p@u)); return a+u*x+p*h, a+u*D2
def posa(cadera,arriba,frente,manos,pies,curva=(0,0,0),cuello=(0,0),hombro=.0,encoge=0,munecas=0,avisa=True,abiertas=False,suelta=0):
    """manos/pies: dict l/r. mano=(centro del agarre, eje índice->meñique, polo del codo[, hacia dónde van los dedos]). pie=(tobillo, dirección, polo rodilla[, arriba[, dedos doblados]]).
    hombro, encoge: número o dict l/r. abiertas: palmas apoyadas en vez de puños (True las dos; 'l' o 'r', una). suelta: cuánto se abre el puño, de 0 a 1"""
    R={};T={}
    up=nz(arriba); fr=A3(frente,float); fr=nz(fr-up*(fr@up)); back=-fr; left=np.cross(back,up); Rp=np.stack([left,back,up],1)
    hip0=(J['thigh_l.head']+J['thigh_r.head'])/2
    def pon(b,r,cabeza): R[b]=r; T[b]=cabeza-r@J[b+'.head']
    def hacia(b,x): return R[b]@x+T[b]
    pon('pelvis',Rp,A3(cadera,float)+Rp@(J['pelvis.head']-hip0))
    pa='pelvis'
    for b,a in zip(('spine_01','spine_02','spine_03','neck_01','head'),tuple(curva)+tuple(cuello)):
        pon(b,R[pa]@Rx(a),hacia(pa,J[b+'.head'])); pa=b
    for s,sg in(('l',1),('r',-1)):
        g,eje,polo=[A3(x,float) for x in manos[s][:3]]; eje=nz(eje); fijo=manos[s][3] if len(manos[s])>3 else None; ho=hombro[s] if isinstance(hombro,dict) else hombro; en=encoge[s] if isinstance(encoge,dict) else encoge
        c=f'clavicle_{s}'; u=f'upperarm_{s}'; f=f'lowerarm_{s}'; h=f'hand_{s}'
        c0=hacia('spine_03',J[c+'.head']); l1=np.linalg.norm(J[f+'.head']-J[u+'.head']); l2=np.linalg.norm(J[h+'.head']-J[f+'.head'])
        # la clavícula acompaña al brazo
        d0=J[u+'.head']-J[c+'.head']; sh=hacia('spine_03',J[u+'.head']); q=nz(g-sh); d1=nz(R['spine_03']@nz(d0)+ho*q+en*(R['spine_03']@A3([0,0,1.])))
        pon(c,gira(d0,A3([0,0,1.]),d1,R['spine_03']@A3([0,0,1.])),c0); sh=hacia(c,J[u+'.head'])
        ab=(abiertas is True or abiertas==s) and 'abierta' in AG[s]; k0=A3(AG[s]['abierta']['eje'] if ab else AG[s]['eje']); ag=A3(AG[s]['abierta']['centro'] if ab else AG[s]['centro']); uh=nz(J[h+'.head']-J[f+'.head']); mu=g.copy()
        for _ in range(12):
            el,wr=ik(sh,mu,l1,l2,polo); fd=nz(wr-el); Rh=gira(k0,uh,eje,fd) if fijo is None else gira(k0,A3(AG[s]['abierta']['dedos'] if ab else uh),eje,fijo)
            if munecas: 
                from mathutils import Matrix
                Rh=A3(Matrix.Rotation(math.radians(munecas)*sg,3,Vector(eje)))@Rh
            mu=g-Rh@(ag-J[h+'.head'])
        el,wr=ik(sh,mu,l1,l2,polo)
        a0,b0,m0=J[u+'.head'],J[f+'.head'],J[h+'.head']; p0=b0-(a0+m0)/2; pr=polo
        pon(u,gira(b0-a0,p0,el-sh,pr),sh); Rf=gira(m0-b0,p0,wr-el,pr); Rf2=Rh@np.eye(3)
        tw=gira(m0-b0,R[u].T@pr*0+k0,wr-el,eje); pon(f,mezcla(Rf,tw,.55),el); pon(h,Rh,wr)
        falta=np.linalg.norm(wr+Rh@(ag-J[h+'.head'])-g)
        if avisa and falta>.012: print('mano no llega',s,round(falta,3))
        tb,df,pr=[A3(x,float) for x in pies[s][:3]]; au=A3(pies[s][3],float) if len(pies[s])>3 else A3([0,0,1.])
        t=f'thigh_{s}'; k=f'calf_{s}'; p=f'foot_{s}'; hi=hacia('pelvis',J[t+'.head']); l1=np.linalg.norm(J[k+'.head']-J[t+'.head']); l2=np.linalg.norm(J[p+'.head']-J[k+'.head'])
        kn,an=ik(hi,tb,l1,l2,pr); fr0=A3([0,-1.,0]); pon(t,gira(J[k+'.head']-J[t+'.head'],fr0,kn-hi,pr),hi); pon(k,gira(J[p+'.head']-J[k+'.head'],fr0,an-kn,pr),kn)
        d0=J[f'ball_{s}.head']-J[p+'.head']; d0[2]=0; pon(p,gira(A3([0,0,1.]),d0,au,df),an); pon(f'ball_{s}',R[p]@Rx(-pies[s][4] if len(pies[s])>4 else 0),R[p]@J[f'ball_{s}.head']+T[p])
        if avisa and np.linalg.norm(an-tb)>.012: print('pie no llega',s,round(float(np.linalg.norm(an-tb)),3))
    V=np.zeros_like(V0); Vr=V0 if not abiertas else VAB if abiertas is True else np.where((V0[:,0]*(1 if abiertas=='l' else -1)>0)[:,None],VAB,V0)
    if suelta: Vr=Vr+(VAB-Vr)*suelta
    for b in R: V+=W0[:,[IX[b]]]*(Vr@R[b].T+T[b])
    V=tela(V)
    REG.update(p=(V,hacia,R),manos=manos); return V,hacia,R
# ---------- equipo
def cil(a,b,r,m,n=14,r2=None):
    a,b=A3(a,float),A3(b,float); d=nz(b-a); q=A3([0,0,1.]) if abs(d[2])<.9 else A3([1.,0,0]); u=nz(np.cross(d,q)); w=np.cross(d,u); r2=r if r2 is None else r2
    v=[a+(u*math.cos(t)+w*math.sin(t))*r for t in np.linspace(0,2*math.pi,n,False)]+[b+(u*math.cos(t)+w*math.sin(t))*r2 for t in np.linspace(0,2*math.pi,n,False)]
    f=[[i,(i+1)%n,n+(i+1)%n,n+i] for i in range(n)]; f+=[list(range(n))[::-1],list(range(n,2*n))]; return malla('cil',v,f,[m],bisel=min(r,r2)*.18 if np.linalg.norm(b-a)>.01 else 0)
def caja(c,t,m,ejes=None,bis=.008):
    E=np.eye(3) if ejes is None else A3(ejes,float); c=A3(c,float); v=[c+E.T@(A3([x,y,z])*A3(t)/2) for x in(-1,1) for y in(-1,1) for z in(-1,1)]
    return malla('caja',v,[[0,1,3,2],[4,6,7,5],[0,4,5,1],[2,3,7,6],[0,2,6,4],[1,5,7,3]],[m],bisel=bis)
def tubo(a,b,m,g=.05): 
    a,b=A3(a,float),A3(b,float); d=nz(b-a); q=A3([1.,0,0]) if abs(d[0])<.9 else A3([0,1.,0]); u=nz(q-d*(q@d)); w=np.cross(d,u); return caja((a+b)/2,(g,g,np.linalg.norm(b-a)),m,ejes=[u,w,d],bis=.006)
def equipo():
    return dict(acero=mat('acero','#C9CDD3',.28,.9),hierro=mat('hierro','#4A4E55',.5,.35),borde=mat('borde','#E9A256',.4),marco=mat('marco','#6A6F78',.45,.4),tapiz=mat('tapiz','#34373D',.65),goma=mat('goma','#26282C',.7),banda=mat('banda','#E9A256',.6))
def barra(c,eje,E,largo=1.0,discos=((.225,.045),),sep=.0):
    c=A3(c,float); e=nz(eje); REG['barra']=c; cil(c-e*largo*.66,c+e*largo*.66,.0135,E['acero'],10)
    for s in(1,-1):
        x=largo*.66; cil(c+s*e*x,c+s*e*(x+.03),.034,E['acero'],12); cil(c+s*e*x,c+s*e*(x+.26),.024,E['acero'],12); x+=.03
        for r,g in discos:
            cil(c+s*e*x,c+s*e*(x+g),r,E['hierro'],24); cil(c+s*e*(x+g*.98),c+s*e*(x+g+.004),r*.78,E['borde'],24); cil(c+s*e*(x+g*.98),c+s*e*(x+g+.008),r*.70,E['hierro'],24); cil(c+s*e*(x+g*.98),c+s*e*(x+g+.014),r*.24,E['acero'],16); x+=g+.006
def mancuerna(c,eje,E,r=.062,g=.075):
    c=A3(c,float); e=nz(eje); cil(c-e*.07,c+e*.07,.015,E['acero'],10)
    for s in(1,-1):
        cil(c+s*e*.062,c+s*e*(.062+g),r,E['hierro'],8); cil(c+s*e*(.062+g*.96),c+s*e*(.062+g+.005),r*.62,E['borde'],8); cil(c+s*e*(.062+g*.96),c+s*e*(.062+g+.009),r*.48,E['hierro'],8)
def muneco(V,prin,sec=(),suave=26):
    ms=[madera(),madera('rojo','#D92A22'),madera('medio','#E0561F'),mat('short','#26272B',.8),mat('pretina','#1B1C1F',.7),mat('zapa','#222327',.5),mat('suela','#17181A',.6),mat('cordon','#3A3C42',.7),mat('short_r','#7A1F1C',.8),madera('pelo','#5E3621')]
    idx=[]
    c=V0[T0].mean(1); ax=np.abs(c[:,0]); z_=c[:,2]
    # aductores y glúteo medio quedan casi enteros bajo el short: cuando son lo principal se marcan también encima, en su lugar
    q=((z_>.60)&(z_<.745)&(ax<.078+.07*(z_-.60)))|((z_>=.737)&(z_<.885)&(ax<.092-.30*(z_-.737)))
    MU=np.where(('aductor' in prin)&q&(PIEZA<2),'aductor',MUS); MU=np.where(('gluteo_medio' in prin)&(PIEZA==1)&(z_>.845)&(z_<.955)&(ax>.112)&(c[:,1]>-.085),'gluteo_medio',MU)
    MU=np.where(('serrato' in prin)&(MU=='oblicuos')&(z_>1.115)&(ax>.105),'serrato',MU)      # el serrato son los dedos de arriba del costado
    for x,z in zip(MU.tolist(),PIEZA.tolist()): idx.append((1 if x in prin else 2 if x in sec else 0) if z==0 else 9 if z==6 else (8 if z==1 and x in prin and x in('gluteo','gluteo_medio','aductor','pecho') else 2+z))
    o=malla('m',V,T0,ms,idx=idx,reposo=V0); o.data.shade_smooth(); o.data.set_sharp_from_angle(angle=math.radians(suave)); return o
def sombra():
    o=caja((0,0,-.006),(9,9,.01),mat('piso','#808080',1),bis=0); o.is_shadow_catcher=True
