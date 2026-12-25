# Paso 1: arma el cuerpo musculoso a partir de la malla CC0 de MakeHuman/MPFB2 y lo guarda en crudo.npz (ver LEEME.md)
import glob, gzip, json, os, sys, numpy as np
os.chdir(os.path.dirname(os.path.abspath(__file__)))
if len(sys.argv)<2: sys.exit('Falta la carpeta mpfb2 (ver LEEME.md)')
D=sys.argv[1].rstrip('/')+'/'
V=[];G={};cur=None
for l in open(D+'3dobjs/base.obj'):
    if l.startswith('v '): V.append([float(x) for x in l.split()[1:4]])
    elif l.startswith('g '): cur=l[2:].strip()
    elif l.startswith('f '): G.setdefault(cur,[]).append([int(t.split('/')[0])-1 for t in l.split()[1:]])
V=np.array(V)
def tg(p,k=1.0):
    for l in gzip.open(D+'targets/'+p+'.target.gz','rt'):
        if l[0]=='#' or not l.strip(): continue
        i,x,y,z=l.split(); V[int(i)]+=k*np.array([float(x),float(y),float(z)])
tg('macrodetails/caucasian-male-young'); tg('macrodetails/universal-male-young-maxmuscle-averageweight')
tg('macrodetails/proportions/male-young-maxmuscle-averageweight-idealproportions',.9)
for n,k in (('torso/torso-muscle-pectoral-incr',.7),('torso/torso-muscle-dorsi-incr',.6),('torso/torso-vshape-incr',.35)):
    if os.path.exists(D+'targets/'+n+'.target.gz'): tg(n,k)
    else: print('falta',n)
for s in 'lr':
    for n,k in (('arms/%s-upperarm-muscle-incr',.7),('arms/%s-lowerarm-muscle-incr',.5),('arms/%s-upperarm-shoulder-muscle-incr',.7),('legs/%s-upperleg-muscle-incr',.5),('legs/%s-lowerleg-muscle-incr',.5)): tg(n%s,k)
P=np.stack([V[:,0],-V[:,2],V[:,1]],1)/10       # z arriba, en metros
rig=json.load(open(D+'rigs/standard/rig.game_engine.json'))
J={}
for b,v in rig.items():
    for e in('head','tail'):
        s=v[e]
        if s['strategy']=='CUBE': J[b+'.'+e]=P[sorted({i for f in G[s['cube_name']] for i in f})].mean(0)
        else:
            ix=s.get('vertex_indices') or [s['vertex_index']]; J[b+'.'+e]=P[ix].mean(0)
W=json.load(open(D+'rigs/standard/weights.game_engine.json'))['weights']
bones=[b for b in W if b!='Root']
faces=G['body']; n=13380
w=np.zeros((n,len(bones)))
for k,b in enumerate(bones):
    for i,x in W[b]:
        if i<n: w[i,k]=x
w/=np.maximum(w.sum(1,keepdims=True),1e-9)
P=P[:n]
neck=J['head.head']; top=P[:,2].max()
print('cuello',neck,'alto',top,'suelo',P[:,2].min(), {k:J[k].round(3).tolist() for k in('upperarm_l.head','lowerarm_l.head','hand_l.head','thigh_l.head','calf_l.head','foot_l.head')})
np.savez('crudo.npz',P=P,w=w,bones=np.array(bones),J=json.dumps({k:v.tolist() for k,v in J.items()}),faces=np.array([f if len(f)==4 else f+[f[-1]] for f in faces]))
