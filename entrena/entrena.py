# Entrena la «huella» de un gesto: 96 números que se parecen entre personas que hacen el mismo gesto.
# Aprende con PopSign ASL v1.0 (CC BY 4.0). Se examina con signos y personas que no ha visto, y con UTD-MHAD, que es otro mundo.
# python entrena.py <pop.jsonl> <signos.json> <utd.jsonl> <salida.pt> [pasos]
import sys,json,math,random,time,numpy as np,torch,torch.nn as nn,torch.nn.functional as F
torch.manual_seed(5); np.random.seed(5); random.seed(5); torch.set_num_threads(8)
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
    red=Red(); print(sum(p.numel() for p in red.parameters()),'parámetros'); op=torch.optim.AdamW(red.parameters(),3e-3,weight_decay=.02); pl=torch.optim.lr_scheduler.OneCycleLR(op,3e-3,total_steps=PASOS,pct_start=.15); t0=time.time(); mejor=(0,None); P_,K_=min(56,len(clases)),4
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
        z=red(torch.tensor(np.stack(X))); y=torch.tensor(Y); m=z@z.T/.1; m=m-torch.eye(len(z))*1e9; pos=(y[:,None]==y[None])&~torch.eye(len(z),dtype=bool); l=-(F.log_softmax(m,1)*pos).sum(1)/pos.sum(1); l=l.mean(); op.zero_grad(); l.backward(); nn.utils.clip_grad_norm_(red.parameters(),1.); op.step(); pl.step()
        if paso%max(1,PASOS//6)==0:
            o=nota(); print(paso,f'{time.time()-t0:.0f} s pérdida {l.item():.2f}',{k:round(v,3) for k,v in o.items()},flush=True)
            if o.get('val',0)>=mejor[0]: mejor=(o.get('val',0),{k:v.clone() for k,v in red.state_dict().items()}); torch.save(mejor[1],sys.argv[4]) # se elige con «val», nunca con el examen
    print('elegida con val',round(mejor[0],3))
