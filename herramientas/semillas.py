"""Arma las semillas que crecen con granos de tomas de muestras/. Uso: py herramientas/semillas.py muestras"""
import sys,wave,numpy as np
out=sys.argv[1]
def lee(p):
    with wave.open(p) as w: x=np.frombuffer(w.readframes(w.getnframes()),"<i2").reshape(-1,w.getnchannels())/32768
    return x,44100
SR=44100; R=np.random.default_rng(23)
g=[]
for n in ('asalato_x_min','cabasa_x_min','cabasa_x_min.2'):
    x,_=lee(f'{out}/{n}.wav'); x=x[:,0]; g.append(x/np.sqrt((x[:2000]**2).mean()))
def grano(k):
    x=g[k]; r=2**(R.uniform(-7,1)/12); i=np.arange(0,len(x)-1,r); y=np.interp(i,np.arange(len(x)),x)
    n=int(SR*R.uniform(.02,.06)); y=y[:n].copy(); y*=np.linspace(1,0,len(y))**1.5; return y
def sacudida(dur,vaiven):
    """Muchas semillas que chocan: cada vaivén de la mano es un montón de granos, y al final caen las últimas"""
    m=np.zeros(int(SR*(dur+.3)))
    for t0,a,n in vaiven:
        for _ in range(n):
            t=t0+abs(R.normal(0,.030)) if R.random()<.8 else t0+R.uniform(0,.12)
            y=grano(R.choice(3,p=(.7,.15,.15)))*a*R.uniform(.3,1); i=int(t*SR); m[i:i+len(y)]+=y[:max(0,len(m)-i)]
    c=int(.15*SR); m[-c:]*=np.linspace(1,0,c)**2
    return m*.9/np.abs(m).max()
def escribe(n,m):
    with wave.open(f'{out}/{n}.wav','wb') as w: w.setparams((1,2,SR,0,'NONE','')); w.writeframes((m*32767).astype('<i2').tobytes())
    print(n,round(len(m)/SR,2),'rms %.1f'%(20*np.log10(np.sqrt((m**2).mean()))))

def crece():
    """Vaivenes cada vez más juntos, llenos y fuertes: el último cae a 1,9 s y las semillas se asientan después"""
    v=[];t=.05
    while t<1.86:
        x=t/1.9; v.append((t,.06+.94*x**2.2,int(8+34*x))); t+=.135-.065*x
    return sacudida(2.35,v+[(1.9,1.15,60),(1.99,.35,22),(2.09,.16,14),(2.2,.07,8)])
for k in range(3):
    s='' if not k else f'.{k+1}'; m=crece(); escribe('semillas_S'+s,m)
    e=[np.sqrt((m[int(a*SR):int((a+.2)*SR)]**2).mean()) for a in np.arange(0,2.5,.2)]
    print(' '.join('%.0f'%(20*np.log10(x+1e-9)) for x in e))
    if k<2: escribe('semillas_s_min'+s,sacudida(.25,[(0,1,30),(.11,.5,14)]))
