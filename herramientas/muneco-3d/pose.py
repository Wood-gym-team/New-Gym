# Posa el muñeco: tronco por ángulos, brazos y piernas llegan solos a donde se les pide (IK)
from escena import *
def Rx(a): a=math.radians(a); c,s=math.cos(a),math.sin(a); return A3([[1,0,0],[0,c,-s],[0,s,c]])
def marco(d,p):
    d=nz(d); p=nz(p-d*(p@d)); return np.stack([d,p,np.cross(d,p)],1)
def gira(d0,p0,d1,p1): return marco(d1,p1)@marco(d0,p0).T
def mezcla(R1,R2,t):
    from mathutils import Matrix
    a=Matrix(R1.tolist()).to_quaternion(); b=Matrix(R2.tolist()).to_quaternion(); return A3(a.slerp(b,t).to_matrix())
def ik(a,b,l1,l2,polo):
    v=b-a; D=np.linalg.norm(v); D2=min(D,(l1+l2)*.9995); u=v/D; x=(l1*l1-l2*l2+D2*D2)/(2*D2); h=math.sqrt(max(l1*l1-x*x,0)); p=A3(polo,float); p=nz(p-u*(p@u)); return a+u*x+p*h, a+u*D2
def posa(cadera,arriba,frente,manos,pies,curva=(0,0,0),cuello=(0,0),hombro=.0,encoge=0,munecas=0,avisa=True):
    """manos/pies: dict l/r. mano=(centro del agarre, eje índice->meñique, polo del codo). pie=(tobillo, dirección, polo rodilla[, arriba])"""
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
        g,eje,polo=[A3(x,float) for x in manos[s][:3]]; eje=nz(eje)
        c=f'clavicle_{s}'; u=f'upperarm_{s}'; f=f'lowerarm_{s}'; h=f'hand_{s}'
        c0=hacia('spine_03',J[c+'.head']); l1=np.linalg.norm(J[f+'.head']-J[u+'.head']); l2=np.linalg.norm(J[h+'.head']-J[f+'.head'])
        # la clavícula acompaña al brazo
        d0=J[u+'.head']-J[c+'.head']; sh=hacia('spine_03',J[u+'.head']); q=nz(g-sh); d1=nz(R['spine_03']@nz(d0)+hombro*q+encoge*(R['spine_03']@A3([0,0,1.])))
        pon(c,gira(d0,A3([0,0,1.]),d1,R['spine_03']@A3([0,0,1.])),c0); sh=hacia(c,J[u+'.head'])
        k0=A3(AG[s]['eje']); ag=A3(AG[s]['centro']); uh=nz(J[h+'.head']-J[f+'.head']); mu=g.copy()
        for _ in range(12):
            el,wr=ik(sh,mu,l1,l2,polo); fd=nz(wr-el); Rh=gira(k0,uh,eje,fd)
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
        d0=J[f'ball_{s}.head']-J[p+'.head']; d0[2]=0; pon(p,gira(A3([0,0,1.]),d0,au,df),an); R[f'ball_{s}']=R[p];T[f'ball_{s}']=T[p]
        if avisa and np.linalg.norm(an-tb)>.012: print('pie no llega',s,round(float(np.linalg.norm(an-tb)),3))
    V=np.zeros_like(V0)
    for b in R: V+=W0[:,[IX[b]]]*(V0@R[b].T+T[b])
    return V,hacia,R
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
    return dict(acero=mat('acero','#C9CDD3',.28,.9),hierro=mat('hierro','#4A4E55',.5,.35),borde=mat('borde','#E9A256',.4),marco=mat('marco','#6A6F78',.45,.4),tapiz=mat('tapiz','#34373D',.65),goma=mat('goma','#26282C',.7))
def barra(c,eje,E,largo=1.0,discos=((.225,.045),),sep=.0):
    c=A3(c,float); e=nz(eje); cil(c-e*largo*.66,c+e*largo*.66,.0135,E['acero'],10)
    for s in(1,-1):
        x=largo*.66; cil(c+s*e*x,c+s*e*(x+.03),.034,E['acero'],12); cil(c+s*e*x,c+s*e*(x+.26),.024,E['acero'],12); x+=.03
        for r,g in discos:
            cil(c+s*e*x,c+s*e*(x+g),r,E['hierro'],24); cil(c+s*e*(x+g*.98),c+s*e*(x+g+.004),r*.78,E['borde'],24); cil(c+s*e*(x+g*.98),c+s*e*(x+g+.008),r*.70,E['hierro'],24); cil(c+s*e*(x+g*.98),c+s*e*(x+g+.014),r*.24,E['acero'],16); x+=g+.006
def mancuerna(c,eje,E,r=.062,g=.075):
    c=A3(c,float); e=nz(eje); cil(c-e*.07,c+e*.07,.015,E['acero'],10)
    for s in(1,-1):
        cil(c+s*e*.062,c+s*e*(.062+g),r,E['hierro'],8); cil(c+s*e*(.062+g*.96),c+s*e*(.062+g+.005),r*.62,E['borde'],8); cil(c+s*e*(.062+g*.96),c+s*e*(.062+g+.009),r*.48,E['hierro'],8)
def muneco(V,prin,sec=(),suave=26):
    ms=[madera(),madera('rojo','#D92A22'),madera('medio','#E0561F'),mat('short','#26272B',.8),mat('pretina','#1B1C1F',.7),mat('zapa','#222327',.5),mat('suela','#17181A',.6),mat('cordon','#3A3C42',.7),mat('short_r','#7A1F1C',.8)]
    idx=[]
    for x,z in zip(MUS.tolist(),PIEZA.tolist()): idx.append((1 if x in prin else 2 if x in sec else 0) if z==0 else (8 if z==1 and x in prin and x in('gluteo',) else 2+z))
    o=malla('m',V,T0,ms,idx=idx,reposo=V0); o.data.shade_smooth(); o.data.set_sharp_from_angle(angle=math.radians(suave)); return o
def sombra():
    o=caja((0,0,-.006),(9,9,.01),mat('piso','#808080',1),bis=0); o.is_shadow_catcher=True
