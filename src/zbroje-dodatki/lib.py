import numpy as np,json,base64,gzip,ctypes as C,struct
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter,maximum_filter,gaussian_filter1d
D='/home/claude/w/zbroje/public/data/'
JN=['h','t','hd','aL','fL','hL','aR','fR','hR','lL','sL','kL','lR','sR','kR','m','n','cL','cR','eL','eR','pL','pR','qL','qR','c1','c2','c3','g1','g2','jaw','oL','oR'];ix={k:i for i,k in enumerate(JN)}
so=C.CDLL('/home/claude/w/out/zbroje/pip/r.so');fp=lambda a:a.ctypes.data_as(C.c_void_p);f4=lambda a:np.ascontiguousarray(a,np.float32)
def rays(o,d,T,far=1):
    o=f4(o).reshape(-1,3);d=f4(np.broadcast_to(d,o.shape));T=f4(T);R=np.empty(len(o),np.float32);so.rays(fp(o),fp(d),len(o),fp(T),len(T),far,fp(R));return R
def ao(P,N,T,tm=.10,nr=48):
    P,N,T=f4(P),f4(N),f4(T);R=np.empty(len(P),np.float32);so.ao.argtypes=[C.c_void_p]*2+[C.c_int,C.c_void_p,C.c_int,C.c_float,C.c_float,C.c_int,C.c_void_p];so.ao(fp(P),fp(N),len(P),fp(T),len(T),.02,tm,nr,fp(R));return R
_c={}
def ld(n):
    if n not in _c:
        j=json.load(open(D+n+'.json'))
        if 'z' in j:j=json.loads(gzip.decompress(base64.b64decode(j['z'])))
        _c[n]=j
    return _c[n]
def dec(m):
    b=lambda k,t:np.frombuffer(base64.b64decode(m[k]),t);n=m['n'];T=np.uint16 if n<65536 else np.uint32
    r=dict(P=b('p',np.uint16).reshape(-1,3)*m['s']+np.array(m['o']),N=b('nr',np.int16).reshape(-1,3)/32767,I=b('i',T).reshape(-1,3).astype(int),I2=b('i2',T).reshape(-1,3).astype(int) if 'i2' in m else None)
    if 'ji' in m:r['ji']=b('ji',np.uint8).reshape(-1,4);r['jw']=b('jw',np.uint8).reshape(-1,4)
    if 'col' in m:r['C']=b('col',np.uint8).reshape(-1,3);r['A']=b('amat',np.uint8).reshape(-1,4)
    return r
def weld(P):_,w=np.unique(np.round(P*5e4).astype(int),axis=0,return_inverse=True);return w.ravel()
def comps(P,I):
    w=weld(P);n=w.max()+1;J=w[I];e=np.concatenate([J[:,[0,1]],J[:,[1,2]],J[:,[2,0]]]);return connected_components(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(n,n)),directed=False)[1][w]
nz=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x,float)-a)/(b-a),0,1))
def vnorm(P,T):
    w=weld(P);n=np.zeros((w.max()+1,3));f=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]])
    for i in range(3):np.add.at(n,w[T[:,i]],f)
    return nz(n)[w]
def lin(h):
    c=np.array([(h>>16)&255,(h>>8)&255,h&255])/255.;return np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
# brzegi: krawędzie otwarte i ostre kanty zamkniętych płatów -> próbki co ~2 mm z długością łuku
def edges(P,I,per):
    w=weld(P);U=np.zeros((w.max()+1,3));U[w]=P;J=w[I];J=J[(J[:,0]!=J[:,1])&(J[:,1]!=J[:,2])&(J[:,2]!=J[:,0])];fn=nz(np.cross(U[J[:,1]]-U[J[:,0]],U[J[:,2]]-U[J[:,0]]))
    e=np.concatenate([J[:,[0,1]],J[:,[1,2]],J[:,[2,0]]]);fi=np.tile(np.arange(len(J)),3);s=np.sort(e,1);o=np.lexsort((s[:,1],s[:,0]));s=s[o];fi=fi[o];new=np.append(True,(s[1:]!=s[:-1]).any(1));st=np.flatnonzero(new);ct=np.diff(np.append(st,len(s)));B=s[st]
    op=ct==1;sh=np.zeros(len(B),bool);two=ct==2;d=np.abs((fn[fi[st[two]]]*fn[fi[st[two]+1]]).sum(1));dd=(fn[fi[st[two]]]*fn[fi[st[two]+1]]).sum(1);sh[two]=dd<.45
    if op.sum()==0 and sh.mean()>.28:return None
    E=B[op] if op.sum()>12 else B[sh]
    if len(E)<8:return None
    adj={}
    for a,b in E:adj.setdefault(a,[]).append(b);adj.setdefault(b,[]).append(a)
    used=set();S=[];L=[];key=lambda a,b:(min(a,b),max(a,b))
    starts=sorted(adj,key=lambda v:(len(adj[v])==2,U[v][2]))
    for v0 in starts:
        while True:
            nx=[b for b in adj[v0] if key(v0,b) not in used]
            if not nx:break
            path=[v0];c=v0
            while True:
                n=[b for b in adj[c] if key(c,b) not in used]
                if not n:break
                if len(path)>1:t=U[c]-U[path[-2]];n.sort(key=lambda b:-np.dot(nz(U[b]-U[c]),nz(t)))
                used.add(key(c,n[0]));c=n[0];path.append(c)
                if c==v0:break
            X=U[path];l=np.append(0,np.cumsum(np.linalg.norm(np.diff(X,axis=0),axis=1)))
            if l[-1]<.02:continue
            k=max(1,round(l[-1]/per))*per/l[-1];n=max(2,int(l[-1]/.002));q=np.linspace(0,l[-1],n);S.append(np.stack([np.interp(q,l,X[:,i]) for i in range(3)],1));L.append(q*k)
    return (np.concatenate(S),np.concatenate(L)) if S else None
