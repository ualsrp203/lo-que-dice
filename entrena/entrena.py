# Entrena la «huella» de un gesto: 96 números que se parecen entre personas que hacen el mismo gesto.
# Aprende con PopSign ASL v1.0 (CC BY 4.0). Se examina con signos y personas que no ha visto, y con UTD-MHAD, que es otro mundo.
# python entrena.py <pop.jsonl> <signos.json> <utd.jsonl> <salida.pt> [pasos]
import sys,json,math,random,time,numpy as np,torch,torch.nn as nn,torch.nn.functional as F
try: # En Windows, un proceso sin ventana va frenado para ahorrar energía: aquí no interesa.
    import ctypes; class_=type('E',(ctypes.Structure,),{'_fields_':[('v',ctypes.c_ulong),('c',ctypes.c_ulong),('s',ctypes.c_ulong)]}); e_=class_(1,1,0); k_=ctypes.windll.kernel32; k_.GetCurrentProcess.restype=ctypes.c_void_p; k_.SetProcessInformation(ctypes.c_void_p(k_.GetCurrentProcess()),4,ctypes.byref(e_),ctypes.sizeof(e_))
except Exception: pass
torch.manual_seed(5); np.random.seed(5); random.seed(5); torch.set_num_threads(6)
T=32; DIM=[8,26,5]; N=sum(DIM); PASOS=int(sys.argv[5]) if len(sys.argv)>5 else 1500
def lee(f):
    o=[]
    for l in open(f,encoding='utf-8'):
        x=json.loads(l)
        if not x.get('brazos') or len(x['brazos'])<5: continue
        n=len(x['brazos']); a=np.concatenate([np.array(x[b],np.float32) if x.get(b) else np.zeros((n,d),np.float32) for b,d in zip(['brazos','manos','cabeza'],DIM)],1); o.append((x['f'],a))
    return o
def pasa(a,t=None): # a T fotogramas, con interpolación
    n=len(a); t=np.linspace(0,n-1,T) if t is None else t; i=np.clip(np.floor(t).astype(int),0,n-2); w=(t-i)[:,None]; return a[i]*(1-w)+a[i+1]*w
ESC=np.concatenate([np.full(8,1.),np.tile([1.]+[.45]*12,2),[1.5,1.5,1.5,1.,1.]]).astype(np.float32)
def entrada(x): # posiciones y velocidades, como canales
    x=x*ESC; v=np.zeros_like(x); v[1:-1]=(x[2:]-x[:-2])*3; return np.concatenate([x,v],1).T.astype(np.float32)
def espejo(a):
    b=a.copy(); I=[2,3,0,1,6,7,4,5]; b[:,:8]=a[:,:8][:,I]; b[:,[0,2,4,6]]*=-1
    m,k=a[:,8:21].copy(),a[:,21:34].copy(); 
    for h in (m,k): h[:,[1,3,5,7,9,11]]*=-1
    b[:,8:21],b[:,21:34]=k,m; b[:,34]*=-1; b[:,36:38]*=-1; return b
def ruido(a):
    n=len(a); r=np.random; a0,a1=r.uniform(0,.12)*(n-1),(1-r.uniform(0,.12))*(n-1); u=np.linspace(0,1,T); u=u+r.uniform(-.09,.09)*np.sin(np.pi*u)+r.uniform(-.05,.05)*np.sin(2*np.pi*u); x=pasa(a,a0+np.clip(u,0,1)*(a1-a0)).copy()
    e,g=r.uniform(.8,1.22),r.uniform(-.16,.16); c,s=math.cos(g),math.sin(g); d=r.normal(0,.09,2)
    for k in range(0,8,2):
        q=x[:,k:k+2]*np.array([e*r.uniform(.94,1.06),e*r.uniform(.94,1.06)]); x[:,k]=q[:,0]*c-q[:,1]*s+d[0]; x[:,k+1]=q[:,0]*s+q[:,1]*c+d[1]
    for o in (8,21):
        g=r.uniform(-.22,.22); c,s=math.cos(g),math.sin(g)
        for k in range(1,13,2): q=x[:,o+k:o+k+2].copy(); x[:,o+k]=q[:,0]*c-q[:,1]*s; x[:,o+k+1]=q[:,0]*s+q[:,1]*c
        if r.rand()<.22: x[:,o:o+13]=0
        elif r.rand()<.4: i=r.randint(0,T); x[i:i+r.randint(2,9),o:o+13]=0
    x[:,34:39]+=r.normal(0,.05,5); 
    if r.rand()<.15: x[:,34:39]=x[:1,34:39]
    return x+r.normal(0,.015,x.shape)
# Gestos inventados: un recorrido de una o dos manos que cada «persona» repite con sus tiempos y sus manías. PopSign son signos pequeños de una mano; esto enseña el resto del espacio.
def inventa():
    r=np.random; u=r.rand(); act=(u<.62,u>.38); sim=r.rand()<.6; K=r.randint(1,4); arco=[]
    for h in (1,-1): # izquierda x positiva, derecha negativa, en anchos de hombros; y crece hacia abajo
        q=np.stack([h*r.uniform(-.7,1.7,K),r.uniform(-1.3,1.2,K)],1); arco.append(q)
    if sim: arco[1]=arco[0]*np.array([-1,1])
    ag=r.rand()<.45; osc=[r.uniform(-.45,.45,2) for _ in (0,1)]; 
    if sim: osc[1]=osc[0]*np.array([1 if r.rand()<.3 else -1,1])
    return dict(act=act,arco=arco,ag=ag,osc=osc,ciclos=r.choice([1.5,2,3,4]),circ=r.rand()<.3,mano=[r.normal(0,.9,12) for _ in (0,1)],cab=r.normal(0,.12,5)*(r.rand()<.4))
def hazlo(g):
    r=np.random; x=np.zeros((T,N),np.float32); t=np.linspace(0,1,T); a,b=r.uniform(.12,.28),r.uniform(.72,.9); env=np.clip(np.minimum(t/a,(1-t)/(1-b)),0,1); env=(1-np.cos(np.pi*env))/2; ci=max(1.,g['ciclos']+r.choice([-.5,0,0,.5])); fase=r.uniform(0,.6); pos=[]
    for h in (0,1):
        rep=np.array([(.6,-.6)[h]+r.normal(0,.05),1.6+r.normal(0,.12)])
        if g['act'][h]:
            P=g['arco'][h]+r.normal(0,.16,g['arco'][h].shape); k=np.clip((t-a)/(b-a),0,1)*(len(P)-1); i=np.minimum(k.astype(int),max(len(P)-2,0)); w=(1-np.cos(np.pi*(k-i)))/2; q=P[i]+(P[np.minimum(i+1,len(P)-1)]-P[i])*w[:,None]
            if g['ag']: f=2*np.pi*ci*t+fase; o=g['osc'][h]*r.uniform(.75,1.25); q=q+np.stack([np.sin(f)*o[0],(np.cos(f) if g['circ'] else np.sin(f))*o[1]],1)
            m=rep+(q-rep)*env[:,None]
        else: m=np.repeat(rep[None],T,0)
        pos.append(m); H=(.5,-.5)[h]; x[:,2*h]=H+(m[:,0]-H)*.5+(1,-1)[h]*r.uniform(.08,.24); x[:,2*h+1]=.5*m[:,1]+r.uniform(.1,.34); x[:,4+2*h:6+2*h]=m
        ve=(m[:,1]<1.3)&(r.rand()<.8); o=8+13*h; x[:,o]=ve; x[:,o+1:o+13]=(g['mano'][h]+r.normal(0,.25,12))*ve[:,None]
    x[:,34:39]=np.array([0,-.75,0,0,.3])+g['cab']*env[:,None]+r.normal(0,.04,5); return x
class Red(nn.Module):
    def __init__(s,c=96,d=96):
        super().__init__(); s.a=nn.Conv1d(2*N,c,5,padding=2); s.b=nn.ModuleList([nn.Conv1d(c,c,5,padding=2) for _ in range(4)]); s.n=nn.ModuleList([nn.BatchNorm1d(c) for _ in range(5)]); s.z=nn.Linear(2*c,d); s.q=nn.Dropout(.15)
    def forward(s,x):
        x=F.relu(s.n[0](s.a(x)))
        for i,b in enumerate(s.b):
            x=x+F.relu(s.n[i+1](b(x)))
            if i in (0,2): x=F.avg_pool1d(x,2)
        return F.normalize(s.z(s.q(torch.cat([x.mean(2),x.amax(2)],1))),dim=1)
def huellas(red,A):
    red.eval()
    with torch.no_grad(): return red(torch.tensor(np.stack([entrada(pasa(a)) for a in A]))).numpy()
# Examen: G gestos, K ejemplos de unas personas, se pregunta con otra persona (o con la misma).
def examen(D,H,G=6,K=3,misma=False,veces=600,semilla=0):
    r=random.Random(semilla); por={}
    for i,(c,p) in enumerate(D): por.setdefault(c,{}).setdefault(p,[]).append(i)
    ok=n=0
    for _ in range(veces):
        ps=sorted({p for _,p in D}); q=r.choice(ps); cs=[c for c in por if q in por[c] and (len(por[c][q])>K if misma else sum(len(v) for p,v in por[c].items() if p!=q)>=1)]
        if len(cs)<G: continue
        cs=r.sample(cs,G); pro=[]; pre=[]
        for c in cs:
            if misma: v=r.sample(por[c][q],K+1); pro.append(v[:K]); pre.append(v[K])
            else:
                otros=[p for p in por[c] if p!=q]; p=r.choice(otros); v=por[c][p]; pro.append(r.sample(v,min(K,len(v)))); pre.append(r.choice(por[c][q]))
        for j,i in enumerate(pre): ok+=int(np.argmax([np.sort(H[v]@H[i])[-2:].mean() for v in pro]))==j; n+=1
    return ok/max(n,1),n
if __name__=='__main__':
    S=json.load(open(sys.argv[2])); P=lee(sys.argv[1]); U=lee(sys.argv[3]); tr={}; ex={'val':[],'test':[]}; exA={'val':[],'test':[]}
    for f,a in P:
        parte,s,p,_=f[:-4].split('__')
        if parte=='train' and s in S['entrena']: tr.setdefault(s,[]).append(a)
        elif parte=='val' and s in S['val'] or parte=='test' and s in S['prueba']: ex[parte].append((s,p)); exA[parte].append(a)
    tr={s:v for s,v in tr.items() if len(v)>=3}; clases=[(s,e) for s in tr for e in (0,1)]; print(len(tr),'signos para entrenar,',sum(map(len,tr.values())),'vídeos; examen',{k:len(v) for k,v in ex.items()},flush=True)
    esp={s:[espejo(a) for a in v] for s,v in tr.items()}
    import re; uD=[]; 
    for f,_ in U: m=re.match(r'a(\d+)_s(\d+)_t(\d+)',f); uD.append((m[1],m[2]))
    uA=[a for _,a in U]
    red=Red(); print(sum(p.numel() for p in red.parameters()),'parámetros'); op=torch.optim.AdamW(red.parameters(),3e-3,weight_decay=.02); pl=torch.optim.lr_scheduler.OneCycleLR(op,3e-3,total_steps=PASOS,pct_start=.15); t0=time.time(); mejor=(0,None); P_,K_,S_=min(40,len(clases)),4,24
    def nota():
        o={}
        for k in ('val','test'):
            if len(ex[k])>30: o[k]=examen(ex[k],huellas(red,exA[k]))[0]
        h=huellas(red,uA); o['utd otra']=examen(uD,h)[0]; o['utd misma']=examen(uD,h,misma=True)[0]; return o
    print('sin entrenar',{k:round(v,3) for k,v in nota().items()},flush=True)
    for paso in range(1,PASOS+1):
        red.train(); cs=random.sample(clases,P_); X=[];Y=[]
        for j,(s,e) in enumerate(cs):
            v=(esp if e else tr)[s]
            for a in (random.sample(v,K_) if len(v)>=K_ else random.choices(v,k=K_)): X.append(entrada(ruido(a))); Y.append(j)
        for j in range(S_):
            g=inventa()
            for _ in range(K_): X.append(entrada(ruido(hazlo(g)))); Y.append(P_+j)
        z=red(torch.tensor(np.stack(X))); y=torch.tensor(Y); m=z@z.T/.1; m=m-torch.eye(len(z))*1e9; pos=(y[:,None]==y[None])&~torch.eye(len(z),dtype=bool); l=-(F.log_softmax(m,1)*pos).sum(1)/pos.sum(1); l=l.mean(); op.zero_grad(); l.backward(); nn.utils.clip_grad_norm_(red.parameters(),1.); op.step(); pl.step()
        if paso%max(1,PASOS//6)==0:
            o=nota(); print(paso,f'{time.time()-t0:.0f} s pérdida {l.item():.2f}',{k:round(v,3) for k,v in o.items()},flush=True)
            if o.get('val',0)>=mejor[0]: mejor=(o.get('val',0),{k:v.clone() for k,v in red.state_dict().items()}); torch.save(mejor[1],sys.argv[4]) # se elige con «val», nunca con el examen
    print('elegida con val (nunca con el examen)',round(mejor[0],3))
