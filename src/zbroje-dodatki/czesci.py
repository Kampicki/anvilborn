from ext import *
PI=np.pi;SD=((1,'L'),(-1,'R'))
def w1(j,sh):W=np.zeros(tuple(sh)+(33,));W[...,ix[j]]=1;return W
def find(x,part,f):
    r=x.R[part];o=[]
    for c in range(x.cp[part].max()+1):
        v=np.flatnonzero(x.cp[part]==c)
        if f(len(v),round(r['A'][v[0]][3]/255*16,1),r['P'][v]):o.append(c)
    return o
def pim(G,W,N):# punkt na płacie po (u,v) 0..1
    nv,nu=G.shape[:2];g=(np.linspace(0,1,nv),np.linspace(0,1,nu));f=RI(g,G,bounds_error=False,fill_value=None);h=RI(g,N,bounds_error=False,fill_value=None);w=RI(g,W,bounds_error=False,fill_value=None);return lambda u,v:(lambda q:(f(q),nz(h(q)),np.clip(w(q),0,1)))(np.stack([np.asarray(v,float),np.asarray(u,float)],-1))
def arc(cx,cy,r,a,b,n=22):t=np.linspace(a,b,n);return[(cx+r*np.cos(q),cy+r*np.sin(q)) for q in t]
def spi(cx,cy,r,a,k,sg=1,n=22):t=np.linspace(0,1,n);return[(cx+r*(1-.8*q)*np.cos(a+sg*q*k),cy+r*(1-.8*q)*np.sin(a+sg*q*k)) for q in t]
R2=lambda p,s=-1:[(s*a,b) for a,b in p]
GODLO={'mlot':[([(0,-.30),(0,.42)],.13),([(-.42,.58),(.42,.58)],.36),([(-.50,.36),(-.50,.80)],.09),([(.50,.36),(.50,.80)],.09),([(-.62,-.44),(.62,-.44)],.22),([(-.60,-.38),(-.98,-.34)],.10),([(0,-.5),(0,-.80)],.34),([(-.44,-.90),(.44,-.90)],.17),([(.24,-.12),(.52,.04)],.07),([(-.24,-.12),(-.52,.04)],.07),([(.22,-.22),(.66,-.18)],.06),([(-.22,-.22),(-.66,-.18)],.06)],
 'slonce':[(arc(0,0,.42,0,2*PI,30),.10),(arc(0,0,.18,0,2*PI,16),.16)]+[([(np.cos(a)*.55,np.sin(a)*.55),(np.cos(a)*(1. if i%2==0 else .78),np.sin(a)*(1. if i%2==0 else .78))],.12 if i%2==0 else .07) for i in range(16) for a in[i*PI/8]],
 'gwiazda':[([(np.cos(a)*.12,np.sin(a)*.12),(np.cos(a)*(1. if i%2==0 else .5),np.sin(a)*(1. if i%2==0 else .5))],.13 if i%2==0 else .09) for i in range(8) for a in[i*PI/4+PI/2]]+[(arc(0,0,.68,0,2*PI,34),.05)],
 'plomien':[([(0,-.95),(-.38,-.62),(-.46,-.2),(-.2,.2),(-.22,.55),(0,1.)],.10),([(0,-.95),(.38,-.62),(.46,-.2),(.24,.12),(.30,.42),(.18,.62)],.10),([(0,-.6),(-.14,-.3),(.05,-.02),(0,.35)],.11),([(-.62,-.5),(-.78,-.1),(-.6,.3)],.07),([(.62,-.5),(.78,-.1),(.6,.3)],.07)],
 'byk':[([(-.20,.24),(-.60,.16),(-.92,.42),(-.86,.98)],.15),([(.20,.24),(.60,.16),(.92,.42),(.86,.98)],.15),([(-.27,.24),(-.22,-.25),(-.13,-.60),(.13,-.60),(.22,-.25),(.27,.24),(-.27,.24)],.10),([(-.28,.04),(-.60,-.12)],.12),([(.28,.04),(.60,-.12)],.12),([(-.15,.0),(-.06,-.06)],.08),([(.15,.0),(.06,-.06)],.08),(arc(0,-.74,.15,.6,2*PI-3.7+PI,14),.06)],
 'zebatka':[(arc(0,0,.62,0,2*PI,34),.17),(arc(0,0,.22,0,2*PI,16),.12)]+[([(np.cos(a)*.66,np.sin(a)*.66),(np.cos(a)*.98,np.sin(a)*.98)],.22) for i in range(8) for a in[i*PI/4]]+[([(np.cos(a)*.22,np.sin(a)*.22),(np.cos(a)*.6,np.sin(a)*.6)],.08) for i in range(4) for a in[i*PI/2+PI/4]],
 'korona':[([(-.7,-.35),(.7,-.35)],.16),([(-.7,-.3),(-.85,.55),(-.42,.02),(-.22,.8),(0,.05),(.22,.8),(.42,.02),(.85,.55),(.7,-.3)],.09),([(-.6,-.62),(.6,-.62)],.07)],
 'lisc':[([(0,-1),(0,.95)],.07),([(0,.95),(-.45,.35),(-.42,-.2),(0,-.6)],.08),([(0,.95),(.45,.35),(.42,-.2),(0,-.6)],.08)]+[([(0,b),(s*.32,b+.24)],.05) for b in(-.35,-.05,.25) for s in(-1,1)],
 'ksiezyc':[(arc(0,0,.9,-PI*.5-.9,PI*.5+.9-PI*0,1)if 0 else arc(-.05,0,.85,.75,2*PI-.75,30),.11),(arc(.22,0,.62,1.0,2*PI-1.0,26),.09)]+[([(.55+np.cos(a)*.05,np.sin(a)*.05),(.55+np.cos(a)*.3,np.sin(a)*.3)],.09) for i in range(4) for a in[i*PI/2]],
 'kruk':[([(-1,.55),(-.55,.35),(-.12,.05),(0,-.1),(.12,.05),(.55,.35),(1,.55)],.12),([(-.9,.2),(-.5,.05),(-.1,-.1)],.10),([(.9,.2),(.5,.05),(.1,-.1)],.10),([(-.7,-.12),(-.1,-.2)],.08),([(.7,-.12),(.1,-.2)],.08),([(0,.38),(0,-.9)],.13),([(0,.38),(.16,.44)],.07),([(-.02,-.6),(-.2,-.95)],.08),([(.02,-.6),(.2,-.95)],.08)]}
def godlo(x,nm,G,W,N,cu,cv,su,sv,c='T',m=(.42,.75,0,3),off=.0050,th=.0024,sg=1):
    """haft: su, sv = pół rozmiaru w ułamkach płata"""
    f=pim(G,W,N);nv,nu=G.shape[:2];sz=np.linalg.norm(G[nv//2,-1]-G[nv//2,0])*su
    for pts,wd in GODLO[nm]:
        p=np.array(pts,float);l=np.append(0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1)));n=max(3,int(l[-1]/.16)+2);q=np.linspace(0,l[-1],n);a,b=np.interp(q,l,p[:,0]),np.interp(q,l,p[:,1]);P,NN,WW=f(cu+a*su,cv-b*sv);x.strap(P+NN*off*sg,NN*sg,wd*sz,c,m,WW,th,S=(0,0,17 if m[3]==3 else 0),lod=1)
def cape(x,part='cape',L=1.05,hem='str',c='D',li='E',Wd=1.28,m=CLO,S=(11,22,17),fold=1.,godl=None,seed=2,flare=.62,nf=3.5,kill=1,gs=(.30,.42),top=1.352,gc='T',push=0.,zawoj=1):
    if kill:x.drop(part,find(x,part,lambda n,kd,P:n==1372 or n==138 or n==132))
    x.part=part;nu,nv=45,27;u=np.linspace(-1,1,nu);v=np.linspace(0,1,nv);R=np.random.RandomState(seed);G=np.zeros((nv,nu,3))
    t0=x.torso(np.full((1,nu),top)-.030*np.abs(u)[None]**2,(PI+u*Wd)[None],.030,js=('t','m','n','cL','cR'),lim=.235)[0]
    if hem=='str':e=.012*np.cos(u*PI*nf*2)
    elif hem=='point':e=-.10*(1-np.abs(u))+.02*np.cos(u*PI*nf*2)
    elif hem=='lob':e=.050*(1-np.abs(np.sin(u*PI*2.5)))**1.5
    elif hem=='rog':e=-.09*np.abs(u)**2+.05
    else:e=gaussian_filter1d(R.rand(nu),.7)*.17+.03*np.cos(u*9)
    if hem=='rag':e=e+.09*(R.rand(nu)<.14)
    ph=u*PI*nf+.4;pl=np.cos(ph)+.30*np.cos(ph*2.31+1)+.18*np.cos(ph*3.7+seed);sh=np.sign(pl)*np.abs(pl)**.8
    for i,t in enumerate(v):
        A=(.004+.034*t**.9)*fold*(1 if t>0 else 1);tt=t*(1-e*(t**4));w=1+flare*t**.85
        G[i,:,0]=t0[:,0]*w*(1-.10*np.sin(t*3))+.010*np.sin(ph+PI/2)*t;G[i,:,1]=t0[:,1]-tt*L;G[i,:,2]=np.minimum(t0[:,2],-.03)-(.055+push)*t-.055*t**.8*(1-u**2)-sh*A
    T=x.host(('t','m','h','n','lL','lR','sL','sR','pL','pR','qL','qR','kL','kR'),('helm','cape','ccape','hands'));o=np.stack([G[...,0],G[...,1],0*G[...,0]],-1).reshape(-1,3);z=rays(o,np.array([[0,0,-1.]]),T).reshape(nv,nu);z=gaussian_filter(maximum_filter(np.maximum(z,0),(3,3)),(1.,1.));lim=-(z+.026);G[...,2]=np.where(G[...,2]>lim,lim-.004*sh[None]*v[:,None],G[...,2])
    W=x.wcape(G[...,1]);P,N=x.sheet(G,c,m,W,S=S,lip=0,cen=(0,1,.6));q=np.minimum(1,np.minimum(np.minimum(np.arange(nv),np.arange(nv)[::-1])[:,None],np.minimum(np.arange(nu),np.arange(nu)[::-1])[None]))
    x.sheet(G-N*.009*q[...,None],li,m,W,S=(9,14,17),lip=0,flip=None,cen=(0,1,-3.));
    if zawoj:q=np.linspace(0,1,nu);x.tube(G[0]+[0,.006,.004]+np.stack([0*u,.004*np.sin(u*23),0*u],1),.0165,c,m,W[0],8,tap=1+.16*np.sin(u*31)+.10*np.sin(u*13))
    if godl:godlo(x,godl,G,W,N,.5,.40,gs[0],gs[0]*np.linalg.norm(G[nv//2,-1]-G[nv//2,0])/L,gc)
    return G,W,N
def plaszczyk(x,r0,r1,a,c='D',m=CLO,S=(11,20,17),off=.012,hem=None,nv=10,nu=45,li=None,ax=(1.22,.86),back=0,lip=.005,k=.95,a0=0.,js=None,no=None):
    """pelerynka na barkach; a = zasięg kąta od tyłu; hem(u)->dodatkowy promień"""
    u=np.linspace(-1,1,nu);v=np.linspace(0,1,nv);TH=PI+u*a;h=np.zeros(nu) if hem is None else hem(u);RR=r0+(r1+h-r0)[None]*v[:,None]*np.ones(nu);kw={}
    if no:kw['no']=no
    G=x.drape(RR,np.repeat(TH[None],nv,0),off,ax,**kw);G[...,1]-=.0;f=np.cos(u*a*5.2+.6)*.004;G[...,1]+=f*v[:,None];W=x.wsh(G,k);P,N=x.sheet(G,c,m,W,S=S,lip=lip,cen=(0,1.2,0));return G,W,N
def futro(x,r0,r1,a,rows=5,step=.17,l=.075,wd=.020,c=0x5a4430,seed=1,off=.004,ax=(1.22,.86),sp=0.,k=.95,bend=.30,m=FUR,front=1.,colv=.35):
    P=[];Dr=[];N=[];R=np.random.RandomState(seed);rows=int(rows*1.4);u=np.linspace(-1,1,37);g=x.drape(np.linspace(r0,r1+.012,7)[:,None]*np.ones(37),np.repeat((PI+u*a)[None],7,0),off+.004,ax);x.sheet(g,(c,.45),m,x.wsh(g,k),S=(0,0,0),lip=.006,cen=(0,1.2,0))
    for i,r in enumerate(np.linspace(r0,r1,rows)):
        n=int(2*a*r/ (step*.085));th=PI+np.linspace(-a,a,n)+(R.rand(n)-.5)*.10;rr=np.full(n,r)+(R.rand(n)-.5)*.012;A=x.drape(rr,th,off,ax);B=x.drape(rr+.02,th,off,ax);d=nz(B-A+[0,-.002,0]);tn=np.stack([np.cos(th),0*th,-np.sin(th)],-1);d=nz(d+tn*((R.rand(n)-.5)*.6)[:,None]);nn=nz(np.cross(tn,B-A));nn*=np.sign(nn[:,1:2]+1e-6);P.append(A+nn*.006);Dr.append(nz(d+nn*.42));N.append(nn)
    P=np.concatenate(P);x.blades(P,np.concatenate(Dr),np.concatenate(N),l,wd,c,m,x.wsh(P,k),bend,seed,colv=colv)
def fartuch(x,x0,y0,y1,c='D',li='E',back=0,taper=1.05,hem='point',godl=None,S=(11,20,17),kill=None,seed=1,part='chest',push=0.,gv=.42,gs=.55,gc='T',m=CLO,fold=1.):
    x.part=part
    if kill is not None:x.drop(part,kill)
    nu,nv=21,18;u=np.linspace(-1,1,nu);v=np.linspace(0,1,nv);sg=-1 if back else 1;R=np.random.RandomState(seed);e={'point':.15*(1-np.abs(u)),'str':0*u,'jask':.17*np.abs(u)**1.3,'rag':gaussian_filter1d(R.rand(nu),.6)*.26-.13}[hem]
    X_=u[None]*x0*(1+(taper-1)*v[:,None]);Y_=y0+(y1-y0)*v[:,None]*(1+e[None]*v[:,None]**3);T=x.host(('t','m','h','lL','lR','sL','sR','pL','pR','qL','qR','g1','g2'),('helm','cape','ccape','hands'))
    z=rays(np.stack([X_,Y_,0*X_],-1).reshape(-1,3),np.array([[0,0,1.*sg]]),T).reshape(nv,nu);z[z<0]=0;z=np.maximum.accumulate(z,0);z=gaussian_filter(maximum_filter(z,(1,3)),(1.2,1.6),mode='nearest');fo=(np.cos(u*PI*2.2+seed)*.011+np.cos(u*PI*4.1+seed)*.005)*fold;G=np.stack([X_,Y_,sg*(z+.013+push+v[:,None]*(.016+fo[None]))],-1)
    a=sm(.05,.35,v)[:,None]*np.ones(nu);b=sm(.45,.95,v)[:,None]*np.ones(nu);W=np.zeros((nv,nu,33))
    if back:W[...,ix['h']]=1-a+a*.4;W[...,ix['pL']]=a*sm(-.6,.6,u)*.6;W[...,ix['pR']]=a*(1-sm(-.6,.6,u))*.6
    else:W[...,ix['h']]=1-a;W[...,ix['g1']]=a*(1-b);W[...,ix['g2']]=a*b
    _,N=x.sheet(G,c,m,W,S=S,lip=0,cen=(0,(y0+y1)/2,0));q=np.minimum(1,np.minimum(np.minimum(np.arange(nv),np.arange(nv)[::-1])[:,None],np.minimum(np.arange(nu),np.arange(nu)[::-1])[None]));x.sheet(G-N*.004*q[...,None],li,m,W,S=(9,12,17),lip=0,cen=(0,(y0+y1)/2,sg*3.))
    if godl:godlo(x,godl,G,W,N,.5,gv,gs*.5,gs*x0/abs(y1-y0),gc)
    return G,W,N
def kolnierz(x,h=.055,lean=.35,r=.168,a0=-.15,a1=1.62,sds=SD,c='A',m=METAL,S=None,off=-.006,jag=None,part='chest',nv=6,nu=19,rim='T',ax=(1.,.80),j='c',wk=.5):
    """stojąca kryza naramiennika: odgięta blacha chroniąca szyję; kąt od tyłu ku przodowi"""
    x.part=part
    for i,(sd,s) in enumerate(sds):
        hh=h[i] if isinstance(h,tuple) else h;u=np.linspace(0,1,nu);v=np.linspace(0,1,nv);TH=PI-sd*(a0+(a1-a0)*u);b=x.drape(np.full(nu,r),TH,off,ax);rd=np.stack([np.sin(TH),0*TH,np.cos(TH)],-1);pr=np.sin(PI*np.clip(u,0.02,.98))**.6;jg=1 if jag is None else jag(u);G=b[None]+(v[:,None]*pr*hh*jg)[...,None]*np.array([0,1.,0])+((v**1.7)[:,None]*pr*hh*lean)[...,None]*rd[None];G[0]-=[0,.022,0]
        W=np.zeros(G.shape[:2]+(33,));W[...,ix['t']]=1-wk;W[...,ix[j+s]]=wk;x.sheet(G,c,m,W,S=S,lip=.003,cen=(0,1.38,0))
        if rim:x.tube(G[-1],.0042,rim,m,W[-1],6)
def tarczka(x,p,n,r,c='A',m=METAL,w='t',rim='T',kind=0,seg=20):
    """okrągła osłona z guzem"""
    x.lathe(p,n,[(r,-.004),(r,.003),(r*.92,.006),(r*.55,.010),(r*.5,.013),(r*.30,.013),(r*.22,.022),(.0005,.026)],c,m,w,seg,S=(0,0,0))
    n=nz(np.asarray(n,float));u=nz(np.cross([0,1,.01],n));v=np.cross(n,u);a=np.arange(20)*PI/10;x.tube(np.asarray(p)+n*.003+(u*np.cos(a)[:,None]+v*np.sin(a)[:,None])*r,.0032,rim,m,w,6,closed=True)
    if kind:
        for q in range(kind):b=q*2*PI/kind+.2;d=u*np.cos(b)+v*np.sin(b);x.spike(np.asarray(p)+n*.009+d*r*.30,d+n*.05,.0055,r*.55,rim,m,w,5,lod=0,n=3)
def wachlarz(x,p,n,up,R,c='A',m=METAL,w='eL',lobes=5,rim='T',sq=.8,cup=.35,S=(0,0,0)):
    """żłobkowana muszla przy łokciu albo kolanie"""
    p=np.asarray(p,float);n=nz(np.asarray(n,float));up=nz(np.asarray(up,float)-n*np.dot(up,n));b=np.cross(n,up);nu,nv=lobes*4+1,6;a=np.linspace(-2.2,2.2,nu);v=np.linspace(.12,1,nv);lb=np.abs(np.cos(np.linspace(0,1,nu)*PI*lobes));rr=R*(1-.13*(1-np.sin(np.linspace(0,1,nu)*PI*lobes)**2));G=p+((np.cos(a)*rr)[None]*v[:,None])[...,None]*up+((np.sin(a)*rr*sq)[None]*v[:,None])[...,None]*b+(cup*R*(v[:,None]**2)*.55-.0045*lb[None]*v[:,None]*2+.004)[...,None]*n
    x.sheet(G,c,m,w,S=S,lip=.003,flip=None,cen=p-n*.3);x.tube(G[-1],.0034,rim,m,w,5);x.ball(p+n*.006,n,R*.22,rim,m,w,10,.7,1)
def lokiec(x,R=.052,lobes=5,c='A',m=METAL,rim='T',part='hands',sds=SD):
    x.part=part
    for sd,s in sds:
        q=x.limb('f'+s,'h'+s,np.array([[.0]]),np.array([[0.]]),.004,('a'+s,'f'+s,'e'+s),no=('helm','cape','ccape'))[0,0];o=nz(q-J['f'+s]);wachlarz(x,q,o,nz(J['a'+s]-J['h'+s]),R,c,m,'e'+s,lobes,rim)
def kolano(x,R=.058,lobes=5,c='A',m=METAL,rim='T',part='boots',sds=SD,kolec=0):
    x.part=part
    for sd,s in sds:
        q=x.limb('s'+s,'k'+s,np.array([[.0]]),np.array([[.35]]),.004,('l'+s,'s'+s,'q'+s),only=('boots',))[0,0];o=nz((q-J['s'+s])*[1,0,1]);wachlarz(x,q,o,(0,1,0),R,c,m,'q'+s,lobes,rim)
        if kolec:x.spike(q+o*.01,o+np.array([0,.25,0]),.011,kolec,rim,m,'q'+s,6)
def naramiennik(x,off=.012,t=(-.07,.10),a=1.55,c='A',m=METAL,rim='T',S=None,sds=SD,dome=.085,flare=.012,part='chest',j='c',w=None,ridge=0.,js=None,nv=11,nu=21,lip=.004,tr=.0040):
    """wierzchnia kopuła na bark z odgiętym brzegiem"""
    x.part=part;out={}
    for sd,s in sds:
        T,A=np.meshgrid(np.linspace(t[0],t[1],nv),np.linspace(-a,a,nu),indexing='ij');T=T+.018*(1-np.cos(A*1.1))*(T-t[0])/(t[1]-t[0])*-1.;o=off+flare*sm(t[1]-.05,t[1],T)+ridge*np.exp(-(A/.16)**2)
        G=x.limb('a'+s,'f'+s,T,A,o,('a'+s,'c'+s),dome=dome,no=('helm','cape','ccape','hands'));x.sheet(G,c,m,j+s if w is None else w(G),S=S,lip=lip,cen=J['a'+s])
        if rim:
            for q in(G[-1],G[:,0],G[:,-1]):x.tube(q,tr,rim,m,j+s if w is None else w(q),6)
        out[s]=G
    return out
def platy(x,rows,a=1.5,off=.012,c='A',m=METAL,rim='T',S=None,sds=SD,part='chest',nu=21,pt=0.,j='a',flare=.010,h=.05):
    """zachodzące folgi w dół ramienia; pt = szpic pośrodku"""
    x.part=part
    for sd,s in sds:
        for i,t0 in enumerate(rows):
            A1=np.linspace(-a,a,nu);T=t0+np.linspace(0,1,5)[:,None]*(h+pt*np.maximum(0,1-np.abs(A1)/.9)[None]);G=x.limb('a'+s,'f'+s,T,np.repeat(A1[None],5,0),off+flare*np.linspace(0,1,5)[:,None]*np.ones(nu)-.002*i,('a'+s,'c'+s),no=('helm','cape','ccape','hands'));x.sheet(G,c,m,j+s,S=S,lip=.003,cen=J['a'+s]);rim and x.tube(G[-1],.0034,rim,m,j+s,6)
def pas_ukos(x,pts,wd=.034,c=0x2c1a10,m=LEA,off=.006,sprz=None,part='chest',S=None,w='t',th=.004,js=('t','m','h')):
    """bandolier: [(kąt, wysokość)] wokół tułowia"""
    x.part=part;p=np.array(pts,float);l=np.linspace(0,1,len(p));q=np.linspace(0,1,max(14,len(p)*7));a=np.interp(q,l,p[:,0]);y=np.interp(q,l,p[:,1]);y=gaussian_filter1d(y,1.2,mode='nearest');G=x.torso(y[:,None],a[:,None],off,js=js)[:,0];o=nz(G*[1,0,1]);x.strap(G,o,wd,c,m,w,th,S)
    if sprz is not None:i=int(sprz*(len(q)-1));x.buckle(G[i],o[i],G[min(i+1,len(q)-1)]-G[i-1],wd,'T',METAL,w)
    return G,o
def sakwa(x,th,y,r=.034,c=0x3a2214,w='h',part='chest',js=('h','t','m'),off=.022,cc='T'):
    x.part=part;p=x.torso(np.array([[y]]),np.array([[th]]),off,js=js)[0,0];n=nz(p*[1,0,1]);tx=np.cross([0,1.,0],n);sq=(1.05,1.2);a=np.arange(16)*PI/8;E=np.sign(np.cos(a))*np.abs(np.cos(a))**.55;F=np.sign(np.sin(a))*np.abs(np.sin(a))**.55;G=np.array([p+n*h+(tx*E[:,None]*sq[0]+np.array([0,1.,0])*F[:,None]*sq[1])*q*r for q,h in((.92,-.016),(1.,-.004),(1.,.008),(.86,.018),(.4,.022))]);x.sheet(G,c,LEA,w,S=(0,0,0),lip=0,close=True,cen=p-n*.02);x.lathe(p+n*.0215,n,[(r*.42,0),(.0002,.001)],c,LEA,w,16,sq=sq)
    u=np.linspace(-1,1,9);v=np.linspace(0,1,6);yy=1.18-1.35*v[:,None]*(1-.35*np.abs(u)[None]**2.5*v[:,None]);G=p+tx*(u[None]*1.1*r*np.ones((6,1)))[...,None]+np.array([0,1.,0])*(yy*r)[...,None]+n*(np.sin(np.clip(v*1.8,0,1)*PI/2)[:,None]*.030-.012*np.abs(u)[None]**4)[...,None];x.sheet(G,(c,1.25) if not isinstance(c,tuple) else c,LEA,w,S=(8,6,0),lip=.002,cen=p-n*.03);x.ball(p+n*.0265-np.array([0,r*.05,0]),n,.0065,cc,METAL,w,8,.7,0)
def lancuch(x,L,W,r=.0085,c='S',m=METAL,sag=0.):
    L=np.asarray(L,float);l=np.append(0,np.cumsum(np.linalg.norm(np.diff(L,axis=0),axis=1)));n=int(l[-1]/(r*1.55));q=np.linspace(0,l[-1],n);P=np.stack([np.interp(q,l,L[:,i]) for i in range(3)],1);D=nz(np.gradient(P,axis=0))
    for i in range(n):
        o=nz(P[i]*[1,0,1]);b=nz(np.cross(D[i],o)) if i%2 else o;a=np.arange(8)*PI/4;x.tube(P[i]+D[i]*np.cos(a)[:,None]*r+b*np.sin(a)[:,None]*r*.62,r*.24,c,m,W if isinstance(W,str) else W[0],4,closed=True,lod=i%2==0)
def pioropusz(x,p,d,n=16,l=.26,c='D',sp=.55,wd=.034,seed=3,m=(.75,0,0,7),bend=.75,w='hd',up=(0,1,0)):
    """pióra na hełmie"""
    R=np.random.RandomState(seed);d=nz(np.asarray(d,float));u=nz(np.cross(d,up));v=np.cross(u,d);a=R.rand(n)*2*PI;r=np.sqrt(R.rand(n));D_=nz(d+u*(np.cos(a)*r*sp*.45)[:,None]+v*(np.sin(a)*r*sp)[:,None]);P=np.asarray(p,float)+u*(np.cos(a)*r*.012)[:,None]+v*(np.sin(a)*r*.012)[:,None];N=nz(np.cross(np.cross(D_,[0,1,.2]),D_));N*=np.sign(N[:,1:2]+1e-6);x.blades(P,D_,N,l,wd,c,m,w,bend,seed,seg=6)
def grzebien(x,c='A',m=METAL,h=.035,z0=-.10,z1=.11,y=None,rim='T',th=.008,n=17,jag=0,wl=None):
    """grzebień wzdłuż hełmu; zwraca linię grzbietu"""
    z=np.linspace(z0,z1,n);T=np.concatenate([x.R['helm']['P'][x.R['helm']['I']]]).astype(np.float32);hh=rays(np.stack([0*z,0*z+1.99,z],-1),np.array([[0,-1.,0]]),T,0);ok=hh>0;hh=1.99-np.interp(np.arange(n),np.flatnonzero(ok),hh[ok]);hh=gaussian_filter1d(hh,.8);L=np.stack([0*z,hh-.004,z],-1);t=np.linspace(0,1,n);H=h*np.sin(PI*np.clip(t,.03,.97))**.5*(1+jag*(np.arange(n)%2));G=np.stack([L+[s*th*k,0,0]+np.array([0,1,0])*(H*v)[:,None]+np.array([0,0,-1])*(H*v*.15)[:,None] for s,k,v in((1,1,0),(1,.7,.5),(1,.25,1),(-1,.25,1),(-1,.7,.5),(-1,1,0))]);x.part='helm';x.sheet(G,c,m,'hd',S=(0,0,0),lip=0,cen=(0,1.5,0));rim and x.tube(G[2]*[0,1,1],.0036,rim,m,'hd',6);return G[2]*[0,1,1]
def paski_bok(x,ys=(1.10,1.18,1.26),wd=.020,c=0x2a1a10,part='chest'):
    """rzemienie spinające napierśnik z naplecznikiem"""
    x.part=part
    for sd,_ in SD:
        for y in ys:
            a=np.linspace(PI/2-.42,PI/2+.42,9)*sd;G=x.torso(np.full((9,1),y),a[:,None],.004,js=('t','m'))[:,0];o=nz(G*[1,0,1]);x.strap(G,o,wd,c,LEA,'t',.003);x.buckle(G[2],o[2],G[3]-G[1],wd,'T',METAL,'t',.0020)
def obrecz(x,Y,off,wd,c='T',m=METAL,w='t',js=('t','m','h'),S=None,th=.004,part='chest',nu=48):
    x.part=part;a=np.arange(nu)*2*PI/nu;y=Y(a) if callable(Y) else np.full(nu,Y);G=x.torso(y[:,None],a[:,None],off,js=js)[:,0];x.strap(G,nz(G*[1,0,1]),wd,c,m,w,th,S,closed=True);return G
def rzezba(x,nm,cx,cy,s,c='T',m=METAL,off=.003,k=1.,part='chest',w='t',back=0,wk=1.):
    """wypukły ornament na napierśniku"""
    x.part=part;T=x.host(('t','m','h'))
    for pts,wd in GODLO[nm]:
        p=np.array(pts,float);l=np.append(0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1)));n=max(4,int(l[-1]/.10)+2);q=np.linspace(0,l[-1],n);P,N=x.front(cx+np.interp(q,l,p[:,0])*s,cy+np.interp(q,l,p[:,1])*s*k,off,sd=-1 if back else 1,T=T);x.strap(P,N,wd*s*wk,c,m,w,.0045,S=(0,0,0))
def szyja(x,c='A',m=METAL,r0=.086,r1=.165,off=.007,rim='T',S=None,a=PI,part='chest',ax=(1.,.86),nu=37,k=.4,hem=None):
    x.part=part;u=np.linspace(-1,1,nu)[:-1] if a==PI else np.linspace(-1,1,nu);v=np.linspace(0,1,7);h=0*u if hem is None else hem(u);RR=r0+(r1+h-r0)[None]*v[:,None];G=x.drape(RR,np.repeat((u*a)[None],7,0),off,ax);G[0,:,1]+=.012;W=x.wsh(G,k);x.sheet(G,c,m,W,S=S,lip=.003,cen=(0,1.2,0),close=a==PI);rim and x.tube(G[-1],.0038,rim,m,W[-1],6,closed=a==PI);rim and x.tube(G[0],.0036,rim,m,W[0],6,closed=a==PI);return G
def klejnot(x,p,n,r,c,k=1.6,w='t',opr='T'):
    x.lathe(p,n,[(r*1.35,0),(r*1.3,r*.35),(r*1.02,r*.45)],opr,METAL,w,14);x.lathe(np.asarray(p)+nz(np.asarray(n,float))*r*.3,n,[(r,0),(r*.8,r*.45),(r*.35,r*.68),(.0002,r*.72)],c,(.12,.1,k,0),w,10)
def zapinki(x,c='T',a=.11,y=1.352,r=.017,g=None,part='cape',ln=1):
    """dwie zapony z łańcuchem na piersi"""
    x.part=part;T=x.host(('t','m','n','cL','cR'));P,N=x.front([-a,a],[y,y],.004,T=T);
    for p,n in zip(P,N):
        x.lathe(p,n,[(r,0),(r,.004),(r*.75,.007),(r*.7,.0055),(r*.4,.0065),(.0002,.010)],c,METAL,'t',14)
        if g:x.lathe(p+n*.007,n,[(r*.5,0),(r*.35,r*.3),(.0002,r*.4)],g,(.12,.1,1.6,0),'t',8)
    if ln:q=np.linspace(-1,1,15);L,_=x.front(q*a,y-.030*(1-q**2),.010,T=T);lancuch(x,L,'t',.0075,c)
