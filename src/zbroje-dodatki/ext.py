from lib import *
from scipy.interpolate import RegularGridInterpolator as RI
METAL=(.3,.95,0,6);RUST=(.6,.55,0,6.4);LEA=(.62,0,0,4);CLO=(.95,0,0,3);CHN=(.4,.85,0,11);FUR=(.7,0,0,7);BONE=(.6,0,0,9);DARK=(.95,0,0,0);HIDE=(.6,0,0,5.3);WOOD=(.8,0,0,1);GLOW=lambda k=3.:(.4,0,k,0)
BR=ld('pl_bram');J={k:np.array(v,float) for k,v in BR['J'].items()}
def soup(r,sel=None):T=r['I'] if sel is None else r['I'][sel];return r['P'][T].astype(np.float32)
class X:
    """dodatki jednego wzoru na ciele bram; kolory: znacznik 'A','S','T','D','E' albo liczba"""
    def __init__(s,key,pal,base=None):
        s.k=key;s.pal=pal;s.R={m['mat']:dec(m) for m in ld('pl_bram_'+(base or key))['M']};s.B={m['mat']:dec(m) for m in BR['M'] if m['mat'] in('skin','shirt','pants','arms')};s.kill={};s.G={};s.part=None
        s.cp={p:comps(r['P'],r['I']) for p,r in s.R.items()}
        s.dom={p:r['ji'][np.arange(len(r['ji'])),r['jw'].argmax(1)] for p,r in {**s.R,**s.B}.items()}
    def drop(s,part,ids):s.kill.setdefault(part,set()).update(ids)
    # bryły gospodarza ograniczone do stawów
    def host(s,js=None,no=('helm','cape','ccape'),body=True,only=None):
        o=[]
        for p,r in {**s.R,**(s.B if body else {})}.items():
            if p in no or only and p not in only and p not in s.B:continue
            T=r['I'];k=np.ones(len(T),bool)
            if js is not None:k=np.isin(s.dom[p][T[:,0]],[ix[j] for j in js])
            if p in s.kill:k&=~np.isin(s.cp[p][T[:,0]],list(s.kill[p]))
            o.append(r['P'][T[k]])
        for p,L in s.G.items():
            if p in no or only and p not in only:continue
            for g in L:
                I=g['I'] if js is None else g['I'][np.isin(g['W'].argmax(1)[g['I'][:,0]],[ix[j] for j in js])];len(I) and o.append(g['P'][I])
        return np.concatenate(o).astype(np.float32)
    def col(s,c):
        k=1.
        if isinstance(c,tuple) and isinstance(c[0],(str,int,np.integer)) and len(c)==2:c,k=c
        if isinstance(c,str):return np.array(s.pal[c],float)*k
        return lin(c)*k if isinstance(c,(int,np.integer)) else np.array(c,float)*k
    def add(s,P,T,c,m,w,N=None,S=None,lod=1,lt=None,part=None):
        P=np.asarray(P,float);T=np.asarray(T,int);n=len(P);lt=T if lt is None else np.asarray(lt,int).reshape(-1,3)
        if N is not None:# obieg trójkątów zgodny z normalną, bo materiał jest dwustronny
            N=np.asarray(N,float);fx=lambda T:np.where(((np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]])*N[T].sum(1)).sum(1)<0)[:,None],T[:,::-1],T);T=fx(T);lt=fx(lt)
        if isinstance(w,str):W=np.zeros((n,33));W[:,ix[w]]=1
        else:W=np.asarray(w,float).reshape(n,33)
        col=np.asarray(c(P),float) if callable(c) else np.tile(s.col(c),(n,1))
        s.G.setdefault(part or s.part,[]).append(dict(P=P,I=T,N=vnorm(P,T) if N is None else np.asarray(N,float),C=col,A=np.tile([m[0],m[1],m[2]/8,m[3]/16],(n,1)),W=W,S=S,lt=lt if lod else np.zeros((0,3),int)));return s
    # płat [nv,nu,3]; zewnętrzna strona = +N; lip = zawinięty brzeg
    def sheet(s,P,c,m,w,S=None,lip=.004,close=False,flip=None,cen=None,lod=1,back=None):
        P=np.asarray(P,float);nv,nu=P.shape[:2]
        W=np.asarray(w).reshape(nv,nu,33) if not isinstance(w,str) else np.zeros((nv,nu,33));
        if isinstance(w,str):W[...,ix[w]]=1
        def tri(nv,nu,cl):
            i=np.arange(nv*nu).reshape(nv,nu);j=np.append(np.arange(1,nu),0) if cl else np.arange(1,nu);a=i[:-1][:,:len(j)];b=i[:-1][:,j];d=i[1:][:,:len(j)];e=i[1:][:,j];return np.concatenate([np.stack([a,b,e],-1).reshape(-1,3),np.stack([a,e,d],-1).reshape(-1,3)])
        T=tri(nv,nu,close);Q=P.reshape(-1,3);N=vnorm(Q,T);ce=Q.mean(0) if cen is None else np.asarray(cen,float)
        f=((N*(Q-ce)).sum()<0) if flip is None else flip
        if f:N=-N
        Nn=N.reshape(nv,nu,3)
        if lip:# brzeg zagięty do środka
            q=np.zeros((nv+2,nu if close else nu+2,3));qw=np.zeros(q.shape[:2]+(33,));I=P-Nn*lip
            if close:q[1:-1]=P;q[0]=I[0];q[-1]=I[-1];qw[1:-1]=W;qw[0]=W[0];qw[-1]=W[-1]
            else:
                q[1:-1,1:-1]=P;q[0,1:-1]=I[0];q[-1,1:-1]=I[-1];q[1:-1,0]=I[:,0];q[1:-1,-1]=I[:,-1];q[0,0]=I[0,0];q[0,-1]=I[0,-1];q[-1,0]=I[-1,0];q[-1,-1]=I[-1,-1]
                qw[1:-1,1:-1]=W;qw[0]=np.pad(W[0],((1,1),(0,0)),mode='edge');qw[-1]=np.pad(W[-1],((1,1),(0,0)),mode='edge');qw[1:-1,0]=W[:,0];qw[1:-1,-1]=W[:,-1]
            P,W=q,qw;nv,nu=P.shape[:2];T=tri(nv,nu,close)
        if f:T=T[:,::-1]
        L=None
        if min(nv,nu)>=6:
            a=np.unique(np.append(np.arange(0,nv,2),nv-1));b=np.arange(0,nu,2) if close else np.unique(np.append(np.arange(0,nu,2),nu-1));L=tri(len(a),len(b),close);mp=(a[:,None]*nu+b[None]).ravel();L=mp[L];L=L[:,::-1] if f else L
        s.add(P.reshape(-1,3),T,c,m,W.reshape(-1,33),None,S,lod,L);return P,Nn
    def tube(s,L,r,c,m,w,k=6,closed=False,tap=None,lod=1,sq=None):
        L=np.asarray(L,float);n=len(L);d=nz(np.gradient(L,axis=0) if not closed else np.roll(L,-1,0)-np.roll(L,1,0));u=np.zeros_like(L);u[0]=nz(np.cross(d[0],[.31,.9,.29]))
        for i in range(1,n):u[i]=nz(u[i-1]-d[i]*np.dot(u[i-1],d[i]))
        v=np.cross(d,u);R=np.full(n,r)*(1 if tap is None else tap if not callable(tap) else tap(np.linspace(0,1,n)));a=np.arange(k)*2*np.pi/k;N=u[:,None]*np.cos(a)[None,:,None]+v[:,None]*np.sin(a)[None,:,None];P=L[:,None]+N*R[:,None,None]
        def tri(ii,kk):
            T=[]
            for z in range(len(ii)-(0 if closed else 1)):
                i,j=ii[z],ii[(z+1)%len(ii)]
                for q in range(len(kk)):a_,b_=kk[q],kk[(q+1)%len(kk)];T+=[[i*k+a_,i*k+b_,j*k+b_],[i*k+a_,j*k+b_,j*k+a_]]
            return np.array(T)
        if not isinstance(w,str):w=np.repeat(np.asarray(w).reshape(n,33),k,0)
        ii=np.unique(np.append(np.arange(0,n,2),n-1)) if not closed else np.arange(0,n,2)
        s.add(P.reshape(-1,3),tri(np.arange(n),np.arange(k)),c,m,w,N.reshape(-1,3),(0,0,0),lod and r>.0035,tri(ii,np.arange(0,k,2)) if k>=6 else tri(ii,np.arange(k)));return s
    def lathe(s,p,n,prof,c,m,w,seg=12,lod=1,ax=None,sq=(1,1),S=(0,0,0)):
        """krążek/guz: profil [(promień, wysokość)] wzdłuż normalnej"""
        p=np.asarray(p,float);n=nz(np.asarray(n,float));u=nz(np.cross([0,1,0.01],n)) if ax is None else nz(np.asarray(ax,float)-n*np.dot(ax,n));v=np.cross(n,u);a=np.arange(seg)*2*np.pi/seg+.001;P=np.array([[p+n*h+(u*np.cos(x)*sq[0]+v*np.sin(x)*sq[1])*r for x in a] for r,h in prof]);q=len(prof);T=[];L=[]
        for i in range(q-1):
            for j in range(seg):
                b=(j+1)%seg;T+=[[i*seg+j,i*seg+b,(i+1)*seg+b],[i*seg+j,(i+1)*seg+b,(i+1)*seg+j]]
        P=P.reshape(-1,3);T=np.array(T);g=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]);
        if (g*((P[T].mean(1)-p)+n*.0)).sum()<0:T=T[:,::-1]
        s.add(P,T,c,m,w,None,S,lod);return s
    def ball(s,p,n,r,c,m,w,seg=6,flat=.6,lod=0):return s.lathe(p,n,[(r,0),(r*.82,r*.5*flat/.6),(.0001,r*flat*1.3)],c,m,w,seg,lod)
    def spike(s,p,d,r,l,c,m,w,k=6,bend=(0,0,0),lod=1,n=5):
        p=np.asarray(p,float);d=nz(np.asarray(d,float));t=np.linspace(0,1,n);L=p+d*l*t[:,None]+np.asarray(bend,float)*(t**2)[:,None]*l;return s.tube(L,r,c,m,w,k,tap=lambda t:np.maximum(1-t**1.25,.03),lod=lod)
    def strap(s,L,N,wd,c,m,w,th=.0035,S=None,lod=1,closed=False):
        L=np.asarray(L,float);N=nz(np.asarray(N,float));t=np.gradient(L,axis=0) if not closed else np.roll(L,-1,0)-np.roll(L,1,0);B=nz(np.cross(N,nz(t)));o=np.array([-.5,-.42,0,.42,.5]);h=np.array([0,1,1.15,1,0])*th;P=L[:,None]+B[:,None]*o[None,:,None]*wd+N[:,None]*h[None,:,None];W=w if isinstance(w,str) else np.repeat(np.asarray(w).reshape(len(L),1,33),5,1)
        if closed:P=np.concatenate([P,P[:1]]);W=W if isinstance(W,str) else np.concatenate([W,W[:1]]);N=np.concatenate([N,N[:1]])
        nv,nu=P.shape[:2];f=None;Q=P.reshape(-1,3);i=np.arange(nv*nu).reshape(nv,nu);a,b,d,e=i[:-1,:-1],i[:-1,1:],i[1:,:-1],i[1:,1:];T=np.concatenate([np.stack([a,b,e],-1).reshape(-1,3),np.stack([a,e,d],-1).reshape(-1,3)]);g=vnorm(Q,T)
        if (g.reshape(nv,nu,3)[:,2]*N).sum()<0:T=T[:,::-1]
        s.add(Q,T,c,m,W if isinstance(W,str) else W.reshape(-1,33),None,S if S is not None else ((8,wd*430,0) if m[3]==4 else (9,wd*400,0)),lod);return s
    def buckle(s,p,n,t,wd,c,m,w,r=.0024):
        p=np.asarray(p,float);n=nz(np.asarray(n,float));t=np.asarray(t,float);t=nz(t-n*np.dot(t,n));b=np.cross(n,t);a=wd*.62;h=wd*.48;q=.28;C=[(1,-1+q),(1,1-q),(1-q,1),(-1+q,1),(-1,1-q),(-1,-1+q),(-1+q,-1),(1-q,-1)];L=np.array([p+n*.0052+t*x*h+b*y*a for x,y in C]);s.tube(L,r,c,m,w,5,closed=True);s.tube([p+n*.0065-t*h,p+n*.0085,p+n*.0065+t*h*1.1],r*.7,c,m,w,4,lod=0);return s
    def rivs(s,P,N,r,c,m,w,seg=6):
        for i,(p,n) in enumerate(zip(P,N)):s.ball(p,n,r,c,m,w if isinstance(w,str) else np.tile(np.asarray(w)[i],(seg*3,1)),seg)
        return s
    def blades(s,P,Dr,N,l,wd,c,m,w,bend=.25,seed=1,var=.35,lod=.5,seg=3,colv=.25):
        """kępki futra albo pióra: wąskie liście [pozycja, kierunek, normalna]"""
        R=np.random.RandomState(seed);P=np.asarray(P,float);Dr=nz(np.asarray(Dr,float));N=nz(np.asarray(N,float));n=len(P);V=[];T=[];L=[];C=[];WW=[];base=s.col(c);w0=None if isinstance(w,str) else np.asarray(w)
        for i in range(n):
            ll=l*(1+(R.rand()-.5)*2*var);b=nz(np.cross(N[i],Dr[i]));wd_=wd*(1+(R.rand()-.5)*var);k0=len(V);sh=1-colv+2*colv*R.rand();tw=(R.rand()-.5)*.5
            for j in range(seg):
                t=j/seg;p=P[i]+Dr[i]*ll*t-N[i]*ll*bend*t*t+N[i]*.0;ww=wd_*(1-.25*t)*(1 if j else .75);V+=[p-b*ww/2,p+N[i]*wd_*.22+b*ww*tw*.2,p+b*ww/2];C+=[base*sh*(.75+.4*t)]*3
            V.append(P[i]+Dr[i]*ll-N[i]*ll*bend);C.append(base*sh*1.2);t0=len(T)
            for j in range(seg-1):
                for q in(0,1):a=k0+j*3+q;T+=[[a,a+1,a+4],[a,a+4,a+3]]
            a=k0+(seg-1)*3;T+=[[a,a+1,a+3],[a+1,a+2,a+3]]
            if i%2==0:L+=[[k0,k0+2,k0+seg*3]]
            if w0 is not None:WW.append(np.tile(w0[i],(seg*3+1,1)))
        V=np.array(V);T=np.array(T);C=np.minimum(np.array(C),1.);NN=vnorm(V,T);B_=np.repeat(N,seg*3+1,0);NN=nz(NN*np.sign((NN*B_).sum(1,keepdims=True)+1e-9)*.55+B_*.6);s.add(V,T,lambda P:C,m,w if w0 is None else np.concatenate(WW),NN,(0,0,0),1,np.array(L));return s
    # ---- powierzchnie dopasowane do gospodarza ----
    def torso(s,Y,TH,off,js=('t','m','h','n'),sg=1.6,mx=3,no=('helm','cape','ccape'),lim=None):
        """punkty wokół tułowia: Y wysokość, TH kąt od przodu (+ = lewa strona)"""
        Y=np.asarray(Y,float);TH=np.asarray(TH,float);T=s.host(js,no);yy=np.linspace(Y.min()-.02,Y.max()+.02,34);th=np.linspace(-np.pi,np.pi,73)[:-1];zc=-.0+0*yy;O=np.stack([np.repeat(0*yy[:,None],72,1),np.repeat(yy[:,None],72,1),np.repeat(zc[:,None],72,1)],-1);Dr=np.stack([np.sin(th),0*th,np.cos(th)],-1)[None].repeat(len(yy),0);r=rays(O.reshape(-1,3),Dr.reshape(-1,3),T).reshape(len(yy),72)
        r=np.where(r<0,np.nan,r);md=np.nanmedian(r,1,keepdims=True);md=np.where(np.isnan(md),np.nanmedian(r),md);r=np.where(np.isnan(r),md,r)
        if lim:r=np.minimum(r,lim)
        r=np.pad(r,((0,0),(9,9)),mode='wrap');r=gaussian_filter(maximum_filter(r,(mx,mx)),(sg*.7,sg),mode='nearest')[:,9:-9];rr=np.concatenate([r,r[:,:1]],1);f=RI((yy,np.append(th,np.pi)),rr,bounds_error=False,fill_value=None);q=((TH+np.pi)%(2*np.pi))-np.pi;q=np.broadcast_to(q,np.broadcast(Y,TH).shape);yq=np.broadcast_to(Y,q.shape);R=f(np.stack([yq.ravel(),q.ravel()],1)).reshape(q.shape)+off
        return np.stack([np.sin(q)*R,yq,np.cos(q)*R],-1)
    def limb(s,j,jn,t,A,off,js,sg=1.4,mx=3,no=('helm','cape','ccape'),dome=None,only=None):
        """wokół kończyny; t [m] od stawu j ku jn, A kąt od zewnątrz (+ = przód)"""
        a=J[j];e=J[jn];u=nz(e-a);sd=1 if j[-1]=='L' else -1;o=np.array([sd*1.,.0,0]);
        if abs(u[0])>.3:o=np.array([sd*.6,.8,0])
        o=nz(o-u*np.dot(o,u));f=np.cross(u,o);f=f*np.sign(f[2]) if abs(f[2])>.05 else f
        t=np.asarray(t,float);A=np.asarray(A,float);T=s.host(js,no,only=only);tt=np.linspace(t.min()-.01,t.max()+.01,26);th=np.linspace(-np.pi,np.pi,49)[:-1];tc=np.maximum(tt,0) if dome else tt
        O=(a+u*tc[:,None])[:,None].repeat(48,1);Dr=o[None]*np.cos(th)[:,None]+f[None]*np.sin(th)[:,None];r=rays(O.reshape(-1,3),np.repeat(Dr[None],26,0).reshape(-1,3),T).reshape(26,48);r=np.where(r<0,np.nan,r);md=np.nanmedian(r,1,keepdims=True);md=np.where(np.isnan(md),np.nanmedian(r),md);r=np.where(np.isnan(r),md,r)
        r=np.pad(r,((0,0),(8,8)),mode='wrap');r=gaussian_filter(maximum_filter(r,(mx,mx)),(sg,sg),mode='nearest')[:,8:-8];g=RI((tt,np.append(th,np.pi)),np.concatenate([r,r[:,:1]],1),bounds_error=False,fill_value=None);t,A=np.broadcast_arrays(t,A);q=((A+np.pi)%(2*np.pi))-np.pi;R=g(np.stack([t.ravel(),q.ravel()],1)).reshape(t.shape)
        if dome:R=R*np.sqrt(np.clip(1-np.minimum(t,0)**2/dome**2,.0004,1))
        R=R+off;return a+u*t[...,None]+(o*np.cos(A)[...,None]+f*np.sin(A)[...,None])*R[...,None]
    def drape(s,RR,TH,off,ax=(1.,.78),z0=-.005,js=('t','n','m','cL','cR','aL','aR','c1'),sg=1.6,no=('helm',),mx=3,slope=None):
        """opada na barki: promień RR od osi szyi, kąt TH; wysokość z góry"""
        RR=np.asarray(RR,float);TH=np.asarray(TH,float);RR,TH=np.broadcast_arrays(RR,TH);T=s.host(js,no);rg=np.linspace(.055,max(.34,RR.max()+.01),30);th=np.linspace(-np.pi,np.pi,73)[:-1];x=np.sin(th)[None]*rg[:,None]*ax[0];z=np.cos(th)[None]*rg[:,None]*ax[1]+z0;h=1.62-rays(np.stack([x,0*x+1.62,z],-1).reshape(-1,3),np.array([[0,-1.,0]]),T,0).reshape(x.shape);h=np.where(h>1.625,np.nan,h);bad=np.isnan(h)
        for i in range(1,len(rg)):h[i]=np.where(np.isnan(h[i]),h[i-1]-.022,h[i]);h[i]=np.maximum(h[i],h[i-1]-(slope or .022))
        h=np.where(np.isnan(h),1.44,h);h=np.pad(h,((0,0),(9,9)),mode='wrap');h=gaussian_filter(maximum_filter(h,(mx,mx)),(sg,sg),mode='nearest')[:,9:-9];f=RI((rg,np.append(th,np.pi)),np.concatenate([h,h[:,:1]],1),bounds_error=False,fill_value=None);q=((TH+np.pi)%(2*np.pi))-np.pi;y=f(np.stack([RR.ravel(),q.ravel()],1)).reshape(RR.shape)+off
        return np.stack([np.sin(TH)*RR*ax[0],y,np.cos(TH)*RR*ax[1]+z0],-1)
    def wsh(s,P,k=.95,a=.07,b=.20):
        P=np.asarray(P);W=np.zeros(P.shape[:-1]+(33,));q=sm(a,b,np.abs(P[...,0]))*k;W[...,ix['t']]=1-q;W[...,ix['cL']]=np.where(P[...,0]>0,q,0);W[...,ix['cR']]=np.where(P[...,0]<0,q,0);return W
    def wcape(s,Y):
        Y=np.asarray(Y);y1,y2,y3=J['c1'][1],J['c2'][1],J['c3'][1];a=sm(y1+.02,y1-.18,Y);b=sm(y2+.14,y2-.14,Y);d=sm(y3+.14,y3-.14,Y);W=np.zeros(Y.shape+(33,));W[...,ix['t']]=1-a;W[...,ix['c1']]=a*(1-b);W[...,ix['c2']]=a*b*(1-d);W[...,ix['c3']]=a*b*d;return W
    def front(s,x,y,off=.0,js=('t','m','h'),sd=1,no=('helm','cape','ccape'),T=None):
        """rzut punktów (x,y) z przodu (sd=1) albo z tyłu na tułów -> punkty i normalne"""
        x=np.asarray(x,float);y=np.asarray(y,float);T=s.host(js,no) if T is None else T;e=.006;Q=lambda x,y:sd*.6-sd*rays(np.stack([x,y,0*x+sd*.6],-1),np.array([[0,0,-sd]]),T,0);z=Q(x,y);zx=(Q(x+e,y)-Q(x-e,y))/(2*e);zy=(Q(x,y+e)-Q(x,y-e))/(2*e);N=nz(np.stack([-zx*sd,-zy*sd,0*x+1],-1)*[1,1,sd]);N[...,:2]*=1;return np.stack([x,y,z],-1)+N*off,N
