# Efectos cortos del reel de la promesa (cortes, días, discos, meta), hechos con cálculos, sin grabaciones de nadie, mezclados con la voz.
# Uso: python3 scripts/sonidos.py <voz.wav a 48000> <destino.mp3>
import subprocess,sys
import numpy as np
SR=48000; rn=np.random.default_rng(3)
def lee(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).copy()
def filtra(x,a,b):
    X=np.fft.rfft(x); q=np.fft.rfftfreq(len(x),1/SR); X*=1/(1+(a/np.maximum(q,1))**4)/(1+(q/b)**4); return np.fft.irfft(X,len(x))
def soplo(d=.42,a=300,b=2600): n=int(d*SR); t=np.linspace(0,1,n); x=filtra(rn.normal(size=n),a,b); x*=np.sin(np.pi*t**.7)**2; return x/abs(x).max()
def tono(fs,d,cae,g=None): t=np.arange(int(d*SR))/SR; x=sum((g[i] if g else 1)*np.sin(2*np.pi*f*t)*np.exp(-t*cae*(1+.35*i)) for i,f in enumerate(fs)); x*=np.minimum(1,t/.002); return x/abs(x).max()
def golpe(d=.6): t=np.arange(int(d*SR))/SR; x=np.sin(2*np.pi*(48*t+26*(1-np.exp(-t*22))/22*2))*np.exp(-t*7)*np.minimum(1,t/.004); return x/abs(x).max()
disco=lambda: tono((410,1130,2270,3460),.5,15,(1,.6,.4,.25)); toque=lambda f=1250: tono((f,f*2),.09,60,(1,.3))
v=lee(sys.argv[1]); n=int(60.5*SR); o=np.zeros(n); o[:min(n,len(v))]=v[:n]; E=np.zeros(n)
def pon(x,s,g): i=max(0,int(s*SR)); m=min(len(x),n-i); E[i:i+m]+=x[:m]*g
for c in(2.98,4.8,6.45,11.42,16.78,20.0,24.6,27.58,29.18,30.6,38.1,42.6,45.0,47.25,54.38): pon(soplo(),c-.22,.11)
pon(golpe(),.02,.34); pon(golpe(),2.98,.34); pon(tono((523,659,784),1.1,3.2),8.75,.05)
L=128/24
for i in range(7): pon(toque(1400 if i in(0,2,4) else 620),11.42+L*(.07+.9*(i+.42)/7),.13)
for s in(32.95,36.72): pon(disco(),s,.12)
for s in(29.35,29.75,30.1): pon(disco(),s,.06)
pon(golpe(),29.8,.26); pon(tono((392,523,659,784),1.6,2.4),49.8,.06); pon(golpe(),49.75,.24); pon(toque(1600),54.6,.11); pon(tono((523,784,1046),1.2,3),59.25,.05)
o=np.tanh((o+E)*1.28); subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-af','alimiter=limit=.89:level=false','-ac','2','-b:a','192k',sys.argv[2]],input=o.astype(np.float32).tobytes(),check=True)
