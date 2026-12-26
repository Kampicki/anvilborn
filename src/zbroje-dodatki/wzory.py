from czesci import *
cz=lambda x,f:find(x,'chest',f)
FB=lambda x:cz(x,lambda n,kd,P:kd==3 and n in(648,976) and P[:,1].mean()<.8)
def bok_tarczki(x,r=.036,kind=0,c='A',rim='T',y=1.335,a=.158):
    x.part='chest';T=x.host(('t','m','cL','cR','aL','aR'));P,N=x.front([-a,a],[y,y],.006,T=T)
    for p,n,s in zip(P,N,'RL'):tarczka(x,p,nz(n+[0,0,.6]),r,c,METAL,'t',rim,kind)
def kolce(x,ts,l,r=.010,c='A',m=METAL,a=0.,sds=SD,part='chest',j='c',lean=.2,off=-.004):
    x.part=part
    for sd,s in sds:
        for t,k in ts:
            p=x.limb('a'+s,'f'+s,np.array([[t]]),np.array([[a]]),off,('a'+s,'c'+s),dome=.085,no=('helm','cape','ccape','hands'))[0,0];x.spike(p,np.array([sd*lean,1.,-.12]),r,l*k,c,m,j+s,7,bend=(-sd*.12,.10,0))
def szkaplerz(x,wd=.055,y1=.62,c='D',a=.075,S=(5,14,17),li='E'):
    """dwie długie wstęgi z przodu, zawieszone na barkach"""
    x.part='chest'
    for sd,_ in SD:
        y=np.linspace(1.36,1.03,14);u=np.linspace(-1,1,5);X_=sd*(a+.02*(1-(1.36-y)/.33))[:,None]+u[None]*wd/2;Y_=y[:,None]*np.ones(5);P,N=x.front(X_.ravel(),Y_.ravel(),.009);P=P.reshape(14,5,3);P[...,2]=gaussian_filter(maximum_filter(P[...,2],(3,3)),(1.5,1),mode='nearest');W=np.zeros((14,5,33));q=sm(1.10,1.0,Y_);W[...,ix['t']]=1-q;W[...,ix['h']]=q
        y2=np.linspace(1.03,y1,12);T=x.host(('t','m','h','lL','lR','pL','pR','g1','g2'),('helm','cape','ccape','hands'));X2=sd*a+u[None]*wd/2*(1+.25*(1.03-y2[:,None])/.4);z=rays(np.stack([X2,y2[:,None]*np.ones(5),0*X2],-1).reshape(-1,3),np.array([[0,0,1.]]),T).reshape(12,5);z=np.maximum.accumulate(np.maximum(z,0),0);z=gaussian_filter(z,(1.5,1),mode='nearest')+.014;G2=np.stack([X2,y2[:,None]*np.ones(5)-(.03*(1-np.abs(u)))[None]*(np.arange(12)==11)[:,None],z],-1);v=np.linspace(0,1,12)[:,None]*np.ones(5);a_=sm(.05,.35,v);b=sm(.45,.95,v);W2=np.zeros((12,5,33));W2[...,ix['h']]=1-a_;W2[...,ix['g1']]=a_*(1-b);W2[...,ix['g2']]=a_*b
        G=np.concatenate([P[:-1],G2]);W=np.concatenate([W[:-1],W2]);G[...,2]=gaussian_filter1d(G[...,2],1.,axis=0,mode='nearest');x.sheet(G,c,CLO,W,S=S,lip=.003,cen=(0,1.,0));
def pteruges(x,n=22,y=.965,l=.17,wd=.034,c=0x4a2614,a0=0,a1=2*PI,tip='T',seed=1,off=.02,skip=None,S=(8,7,0)):
    """rzemienne pasy z okuciami wokół bioder"""
    x.part='chest';R=np.random.RandomState(seed);tt=np.linspace(-PI,PI,73);g=x.torso(np.linspace(y,y-l,5)[:,None],tt[None]*np.ones((5,1)),off,js=('h','t','m','pL','pR'),mx=5,sg=3,no=('helm','cape','ccape','hands'));rr=np.hypot(g[...,0],g[...,2]).max(0);RG=lambda th,yy:(lambda q,r:np.stack([np.sin(q)*r+0*yy,yy,np.cos(q)*r+0*yy],1))((th+PI)%(2*PI)-PI,np.interp((th+PI)%(2*PI)-PI,tt,rr)-.012)
    for i in range(n):
        th=a0+(a1-a0)*(i+.5)/n;t_=((th+PI)%(2*PI))-PI
        if skip and skip(t_):continue
        yy=np.linspace(y,y-l,6);G=RG(th,yy);o=nz(G*[1,0,1]);G=G+o*(np.linspace(0,.012,6))[:,None];sd='L' if G[0,0]>0 else 'R';v=np.linspace(0,1,6);q=sm(.1,.8,v)*.62*min(1,abs(G[0,0])/.06);W=np.zeros((6,33));W[:,ix['h']]=1-q;W[:,ix['p'+sd]]=q;x.strap(G,o,wd,c,LEA,W,.004,S);p=G[-1];x.lathe(p+o[-1]*.004,o[-1],[(wd*.52,0),(wd*.44,.004),(.0002,.006)],tip,METAL,np.tile(W[-1],(24,1)) if 0 else 'h' if q[-1]<.05 else W[-1:].repeat(24,0),8)
def hak(x,p,n,W='h'):pass
# ---------------- metale ----------------
def w0(x):
    x.part='helm';g=grzebien(x,'T',RUST,.030,-.09,.10,rim='S',jag=-.35)
    x.part='chest';naramiennik(x,.010,(-.06,.085),1.35,c=0x3a2010,m=LEA,rim=None,sds=SD[:1],S=(8,9,0),flare=.006);platy(x,[.05,.088],1.25,.010,c=0x33190c,m=LEA,rim=None,sds=SD[:1],S=(8,8,0));kolce(x,[(-.045,.8),(-.005,1),(.035,.8)],.075,.0095,'T',RUST,sds=SD[1:],lean=.12)
    kolnierz(x,.045,.45,.160,.1,1.7,sds=SD[1:],c='A',m=RUST,rim='T',jag=lambda u:1-.35*(np.sin(u*23)>.2))
    G,o=pas_ukos(x,[(-.75,1.365),(-.35,1.27),(.25,1.15),(.85,1.075)],.034,sprz=.35);G,o=pas_ukos(x,[(PI+.75,1.36),(PI+.3,1.26),(PI-.3,1.15),(PI-.85,1.07)],.034)
    L=x.torso(np.linspace(1.30,1.09,20)[:,None],np.linspace(.62,-.55,20)[:,None],.013,js=('t','m'))[:,0];lancuch(x,L,'t',.0105,'S',RUST)
    fartuch(x,.10,.985,.66,'E','S',hem='rag',S=(9,12,16),taper=1.15,seed=4);fartuch(x,.13,.985,.62,'E','S',back=1,hem='rag',S=(9,12,16),taper=1.1,seed=7);sakwa(x,-1.15,.985,.033);sakwa(x,2.2,.985,.036,0x2a1a10)
    kolano(x,.056,3,'A',RUST,'T');lokiec(x,.046,3,'A',RUST,'T',sds=SD[1:])
def w1(x):
    grzebien(x,'T',METAL,.030,-.115,.10);L=np.linspace(-.100,.090,34);T=np.concatenate([x.R['helm']['P'][x.R['helm']['I']]]).astype(np.float32);h=rays(np.stack([0*L,0*L+1.99,L],-1),np.array([[0,-1.,0]]),T,0);h=1.99-np.interp(np.arange(34),np.flatnonzero(h>0),h[h>0]);R=np.random.RandomState(2);x.part='helm';P=np.concatenate([np.stack([0*L+k*.004,h+.018,L],-1) for k in(-1,0,1)]);D_=np.concatenate([np.stack([0*L+k*.14,0*L+1,-.55-0*L+(-L)*3.],-1) for k in(-1,0,1)]);x.blades(P,D_,np.tile([1.,0,.0],(len(P),1)),.085,.013,'D',FUR,'hd',.12,2,colv=.45)
    szyja(x,'A',METAL,.088,.150,.010);bok_tarczki(x,.038,8);rzezba(x,'slonce',0,1.225,.078);kolnierz(x,.040,.45,.168,.1,1.8);naramiennik(x,.011,(-.075,.045),1.25,flare=.010,ridge=.007)
    pteruges(x,24,.955,.15,.036,0x5a2612,skip=lambda t:abs(t)<.42);fartuch(x,.092,.985,.58,'D','E',godl=None,kill=FB(x),hem='str',S=(4,20,17));kolano(x,.060,5);lokiec(x,.050,5);sakwa(x,2.35,.99,.034);pas_ukos(x,[(-.80,1.355),(-.4,1.30),(.1,1.17),(.55,1.06),(.9,1.03)],.026,sprz=.72)
def w2(x):
    x.part='helm';pioropusz(x,(0,1.735,-.075),(0,.62,-.75),18,.25,'D',.6,.036);x.lathe((0,1.722,-.064),(0,.6,-.8),[(.016,0),(.013,.014),(.010,.022)],'T',METAL,'hd',10)
    kolnierz(x,(.070,.050),.10,.170,-.05,1.62);bok_tarczki(x,.040);naramiennik(x,.010,(-.075,.045),1.3,flare=.012,ridge=.010);paski_bok(x)
    kolano(x,.062,5);lokiec(x,.054,5);k=FB(x);fartuch(x,.118,.99,.53,'D','E',godl='mlot',kill=k);fartuch(x,.140,.99,.50,'D','E',back=1,hem='jask');sakwa(x,1.95,.995,.034);sakwa(x,-2.05,.995,.030,0x2a180e)
    P,N=x.front(np.zeros(9),np.linspace(1.30,1.10,9),.002);x.part='chest';x.strap(P,N,.012,'T',METAL,'t',.006,S=(0,0,0))
def w3(x):
    x.part='chest';P,N=x.front([0],[1.338],.012);klejnot(x,P[0],N[0],.017,0x5aa0ff);kolnierz(x,.052,.15,.170,-.05,1.62)
    for sd,s in SD:# skrzydła na barkach
        for i in range(6):
            a=-.75+i*.16;p=x.limb('a'+s,'f'+s,np.array([[-.030+i*.012]]),np.array([[a]]),.004,('a'+s,'c'+s),dome=.085,no=('helm','cape','ccape','hands'))[0,0];d=nz(np.array([sd*(.22+.05*i),1.-.05*i,-.62+.05*i]));x.blades([p],[d],[np.array([0,.3,1.])],(.215-.022*i),.040,'A' if i%2 else 'T',METAL,'c'+s,-.12,4+i,0,seg=5,colv=0.)
        p=x.limb('a'+s,'f'+s,np.array([[-.02]]),np.array([[-.45]]),.004,('a'+s,'c'+s),dome=.085,no=('helm','cape','ccape','hands'))[0,0];klejnot(x,p,nz(p-J['a'+s]),.013,0x5aa0ff,1.6,'c'+s)
    naramiennik(x,.010,(-.075,.045),1.2,flare=.012,ridge=.008);kolano(x,.064,7);lokiec(x,.056,7);k=FB(x);fartuch(x,.118,.99,.52,'D','E',godl='gwiazda',kill=k,S=(3,20,17));fartuch(x,.140,.99,.50,'D','E',back=1,hem='jask',S=(3,20,17))
    cape(x,'ccape',1.02,'point',godl='gwiazda',S=(3,24,17));zapinki(x,'T',.115,1.35,.018,0x5aa0ff,'chest',0);paski_bok(x,(1.12,1.22));L=x.torso(np.concatenate([1.0-.05*np.sin(np.linspace(0,PI,22))])[:,None],np.linspace(.5,1.5,22)[:,None],.022,js=('h','t','m'))[:,0];lancuch(x,L,'h',.0085,'T')
def w4(x):
    jg=lambda u:.55+.75*np.abs(np.cos(u*PI*3.5));kolnierz(x,.085,.18,.172,-.10,1.62,jag=jg,nu=43);x.part='chest'
    platy(x,[-.028,.006],1.25,.020,pt=.030,flare=.020,j='c',h=.045);kolano(x,.062,3,kolec=.055);lokiec(x,.054,3);k=FB(x);fartuch(x,.118,.99,.52,'D','E',godl='plomien',kill=k,hem='rag');fartuch(x,.140,.99,.50,'D','E',back=1,hem='rag',seed=5)
    cape(x,'ccape',1.05,'rag',godl='plomien',S=(9,14,17));zapinki(x,'T',.115,1.35,.018,0xff5210,'chest',0);x.part='chest'
    L=x.torso((1.33-.10*np.sin(np.linspace(0,PI,26)))[:,None],np.linspace(-.62,.62,26)[:,None],.014,js=('t','m'))[:,0];lancuch(x,L,'t',.0095,'S')
    x.part='chest'
    for a in(1.15,1.75,-1.15,-1.75):
        L=x.torso(np.linspace(1.0,.80,16)[:,None],np.full((16,1),a),.020,js=('h','t','m','pL','pR'))[:,0];lancuch(x,L,'h',.0095,'S');x.spike(L[-1],(0,-1,0),.008,.045,'T',METAL,'h',5)
# ---------------- tkaniny i skóry ----------------
def pas_sznur(x,y,c='T',r=.008):
    a=np.arange(60)*2*PI/60;x.part='chest'
    for k in range(2):G=x.torso((y+k*.012+.006*np.sin(a*30+k*PI))[:,None],a[:,None],.016+.003*np.cos(a[:,None]*30+k*PI),js=('h','t','m'))[:,0];x.tube(G,r,c,CLO,'h',6,closed=True)
def szal(x,c='D',rr=((.092,.026),(.108,.030)),dy=0.,S=None,seed=1):
    """zawinięty szal: kilka grubych fałd wokół szyi"""
    a=np.linspace(0,2*PI,49)[:-1]
    for i,(r,h) in enumerate(rr):
        b=x.drape(np.full(48,r),a,.0,js=('t','n','m'));k=np.arange(10)*2*PI/10;rd=np.stack([np.sin(a),0*a,np.cos(a)],-1);q=1+.16*np.sin(a*5+i*2+seed)+.10*np.sin(a*9+seed);G=b[None]+rd[None]*(np.cos(k)[:,None]*h*.62*q[None])[...,None]+np.array([0,1.,0])*(np.sin(k)[:,None]*h*.85*q[None]+h*.7+dy+.007*np.sin(a*2+i)[None])[...,None];G=np.concatenate([G,G[:1]]);x.sheet(G,(c,1-.12*i),CLO,x.wsh(G,.25,.10,.2),S=(0,0,17),lip=0,close=True,cen=None,flip=None)
def w5(x):
    szal(x,'D',((.090,.026),(.112,.030)));x.part='cape';x.drop('cape',find(x,'cape',lambda n,kd,P:n==264));cape(x,'cape',.66,'rag',c='A',li='E',S=(9,16,16),seed=3);x.part='cape';plaszczyk(x,.095,.20,2.35,'A',S=(9,16,16),hem=lambda u:.012-.022*np.abs(np.sin(u*17)),nv=9)
    pas_ukos(x,[(-.70,1.35),(-.3,1.24),(.35,1.10),(.9,1.02)],.030,0x3a2614);sakwa(x,.95,.985,.036);sakwa(x,-1.2,.99,.030,0x4a3018);pas_sznur(x,1.012)
    kill=cz(x,lambda n,kd,P:0);x.part='chest'
    for sd,s in SD:# łaty przyszyte na barkach
        T,A=np.meshgrid(np.linspace(-.05,.07,8),np.linspace(-.8,.7,11),indexing='ij');G=x.limb('a'+s,'f'+s,T,A,.006,('a'+s,'c'+s),dome=.085,no=('helm','cape','ccape','hands'));x.sheet(G,'S' if sd>0 else 'D',CLO,'c'+s,S=(8,8,16),lip=.003,cen=J['a'+s])
    x.part='boots'
    for sd,s in SD:G=x.limb('s'+s,'k'+s,np.linspace(.02,.09,6)[:,None]*np.ones(9),np.repeat(np.linspace(-.75,1.35,9)[None],6,0),.007,('s'+s,'q'+s));x.sheet(G,'S',LEA,'s'+s,S=(8,8,0),lip=.003,cen=J['s'+s])
    lokiecs(x,'S')
def lokiecs(x,c,m=LEA,S=(8,8,0),t=(.05,.19),a=1.2,part='hands',rim=None,off=.006,pas=2):
    """karwasz: płat skóry na przedramieniu z rzemieniami i sprzączkami"""
    x.part=part
    for sd,s in SD:
        T,A=np.meshgrid(np.linspace(*t,8),np.linspace(-a,a,13),indexing='ij');f=lambda T,A,o:x.limb('f'+s,'h'+s,T,A,o,('f'+s,'e'+s),no=('helm','cape','ccape'));G=f(T-.018*np.cos(A*1.3)*(T<np.mean(t)),A,off);x.sheet(G,c,m,'f'+s,S=S,lip=.003,cen=(J['f'+s]+J['h'+s])/2)
        if rim:x.tube(G[0],.0035,rim,METAL,'f'+s,6);x.tube(G[-1],.0035,rim,METAL,'f'+s,6)
        for i in range(pas):
            tt=t[0]+(t[1]-t[0])*(i+.7)/(pas+.4);q=np.arange(24)*2*PI/24;L=f(np.full((24,1),tt),q[:,None],.0035)[:,0];x_=nz(L-L.mean(0));x.strap(L,x_,.014,0x20120a,LEA,'f'+s,.0028,closed=True);x.buckle(L[2],x_[2],L[3]-L[1],.014,'T',METAL,'f'+s,.0018)
def golen(x,c,m=LEA,S=(8,9,0),t=(.10,.36),a=1.15,rim=None,pas=3,off=.007,part='boots'):
    x.part=part
    for sd,s in SD:
        T,A=np.meshgrid(np.linspace(*t,9),np.linspace(-a,a,13)+.9,indexing='ij');f=lambda T,A,o:x.limb('s'+s,'k'+s,T,A,o,('s'+s,'q'+s));T=T-.03*np.cos((A-.9)*1.3)*(T<np.mean(t));G=f(T,A,off);x.sheet(G,c,m,'s'+s,S=S,lip=.003,cen=(J['s'+s]+J['k'+s])/2)
        if rim:x.tube(G[0],.0038,rim,METAL,'s'+s,6)
        for i in range(pas):
            tt=t[0]+(t[1]-t[0])*(i+.6)/pas;q=np.arange(24)*2*PI/24;L=f(np.full((24,1),tt),q[:,None],.004)[:,0];o=nz(L-L.mean(0));x.strap(L,o,.016,0x20120a,LEA,'s'+s,.003,closed=True);x.buckle(L[0],o[0],L[1]-L[-1],.016,'T',METAL,'s'+s,.0019)
def w6(x):
    x.drop('cape',find(x,'cape',lambda n,kd,P:kd==7));x.part='chest'
    naramiennik(x,.010,(-.06,.07),1.4,c='A',m=LEA,rim=None,S=(10,12,0),flare=.010);platy(x,[.045,.085],1.35,.014,c='S',m=LEA,rim=None,S=(8,8,0),pt=.012);G,o=pas_ukos(x,[(.72,1.36),(.35,1.27),(-.25,1.14),(-.85,1.04)],.040,sprz=.30)
    x.part='chest'
    for i in(.42,.55,.68,.81):k=int(i*(len(G)-1));x.lathe(G[k]+o[k]*.005,o[k],[(.012,0),(.012,.022),(.008,.030),(.0002,.031)],0x3a2010,LEA,'t',8,sq=(.75,1.1));x.ball(G[k]+o[k]*.036,o[k],.004,'T',METAL,'t',6)
    cape(x,'cape',.90,'lob',c=(.075,.034,.016),li=(.05,.03,.016),m=HIDE,S=(8,10,0),seed=4,zawoj=0);x.part='cape';futro(x,.095,.215,2.45,6,.17,.075,.019,0x75695a)
    sakwa(x,1.1,.985,.038);sakwa(x,-2.2,.985,.036,0x2e1a0e);kolano(x,.052,3,'A',LEA,'T');lokiecs(x,'A',S=(10,10,0));obrecz(x,1.043,.016,.018,0x1c100a,LEA,'t')
    x.part='chest';p=x.torso(np.array([[.985]]),np.array([[-1.25]]),.026,js=('h','t','m'))[0,0];x.tube([p+[0,.03,0],p+[-.005,-.05,.0],p+[-.012,-.14,0]],.014,0x2a160c,LEA,'h',8,tap=np.array([1.15,1,.55]));x.tube([p+[0,.03,0],p+[.004,.095,.004]],.0095,0x4a2e18,LEA,'h',8);x.ball(p+[.004,.095,.004],(0,1,0),.013,'T',METAL,'h',8,.8,1);x.tube([p+[0,.034,-.028],p+[0,.034,.028]],.006,'T',METAL,'h',6)
def w7(x):
    x.drop('cape',find(x,'cape',lambda n,kd,P:kd==7));cape(x,'cape',1.02,'point',godl='mlot',S=(11,24,17),zawoj=0);x.part='cape';futro(x,.095,.195,2.45,5,.16,.065,.017,0x4a463f);zapinki(x,'T')
    x.part='chest'
    for sd,s in SD:# pikowane wałki na barkach
        for i,(t,o,h) in enumerate(((-.02,.012,.030),(.028,.011,.028),(.072,.008,.026))):
            a=np.linspace(-1.7,1.7,25);L=x.limb('a'+s,'f'+s,np.full((25,1),t),a[:,None],o,('a'+s,'c'+s),dome=.085,no=('helm','cape','ccape','hands'))[:,0];ax_=nz(J['f'+s]-J['a'+s]);n=nz(L-J['a'+s]);k=np.linspace(0,PI,6);pf=(1+.10*np.abs(np.sin(a*7)))*np.clip(np.cos(a*.9)*3,.3,1);G=np.stack([L-ax_*np.cos(q)*h*.75+n*(np.sin(q)*h*.55*pf)[:,None] for q in k]);x.sheet(G,'D' if i==1 else 'A',CLO,('c' if i<2 else 'a')+s,S=(0,0,17),lip=0,cen=J['a'+s])
    pas_ukos(x,[(-.72,1.36),(-.35,1.27),(.25,1.14),(.85,1.04)],.048,'D',CLO,S=(11,16,17),sprz=None);sakwa(x,1.15,.98,.036,0x4a1c14);sakwa(x,-1.3,.98,.032,0x3a1812);k=FB(x);fartuch(x,.085,.97,.50,'D','E',godl='slonce',S=(11,18,17),push=.012)
    P,N=x.front([0],[1.345],.016,T=x.host(('t','n','m')));x.part='chest';klejnot(x,P[0],nz(N[0]),.016,0xffb040,.8);kolano(x,.054,5,'A',(.95,0,0,3),'T');lokiecs(x,(.12,.045,.03),LEA,rim='T')
def w8(x):
    cape(x,'cape',1.06,'point',godl='gwiazda',S=(5,24,17),gc=(.35,.50,1.));x.part='cape';plaszczyk(x,.095,.215,2.40,'D',S=(5,18,17),hem=lambda u:.035*np.abs(np.cos(u*PI*4.5))**2,nv=9);zapinki(x,'T',g=0x6ab0ff)
    szkaplerz(x,.060,.42,(.03,.045,.17));x.part='chest'
    for sd,s in SD:# kryształy na barkach
        for t,a,l in((-.03,-.25,.075),(.0,-.05,.055),(-.02,-.6,.05)):
            p=x.limb('a'+s,'f'+s,np.array([[t]]),np.array([[a]]),.010,('a'+s,'c'+s),dome=.085,no=('helm','cape','ccape','hands'))[0,0];d=nz(np.array([sd*.02,1,a*.5]));x.tube([p-d*.01,p+d*l*.25,p+d*l*.7,p+d*l],.013,(.16,.34,1.),(.12,.1,.9,0),'c'+s,5,tap=np.array([.6,1,.75,.03]));x.tube([p-d*.004,p+d*.008],.015,'T',METAL,'c'+s,8)
    x.part='chest';p=x.torso(np.array([[.975]]),np.array([[1.35]]),.034,js=('h','t','m'))[0,0];n=nz(p*[1,0,1]);b=np.cross([0,1.,0],n)
    for k,c in((1.,(.10,.03,.02)),(.86,(.55,.48,.34))):# księga przy pasie
        h=.020 if k==1 else .015;G=np.array([[p+b*sx*.040*k+np.array([0,sy*.055*k,0])+n*sz*h for sx,sy in((-1,-1),(1,-1),(1,1),(-1,1))] for sz in(-1,1)])
        for sz in(-1,1):Q=np.array([[p+b*u*.040*k+np.array([0,v*.055*k,0])+n*sz*h for u in(-1,0,1)] for v in(-1,0,1)]);x.sheet(Q,c,LEA if k==1 else CLO,'h',S=(8,8,0) if k==1 else (0,0,0),lip=.004 if k==1 else .001,cen=p)
        if k<1:x.sheet(np.array([[p+b*sx*.040*k+np.array([0,sy*.055*k,0])+n*sz*h for sx,sy in((-1,-1),(1,-1),(1,1),(-1,1))] for sz in(-1,1)]),c,CLO,'h',S=(0,0,0),lip=0,close=True,cen=p)
    klejnot(x,p+n*.024,n,.012,0x6ab0ff,1.2,'h');sakwa(x,-1.3,.97,.032,0x141a38);P,N=x.front([0],[1.30],.020,T=x.host(('t','n','m')));klejnot(x,P[0],N[0],.020,0x6ab0ff,1.4)
    x.part='helm';lokiecs(x,(.03,.04,.13),LEA,S=(5,12,0),rim='T',pas=0);kolano(x,.050,5,(.03,.04,.13),LEA,'T')
# ---------------- zestawy ----------------
def wryc(x):
    kolnierz(x,(.075,.055),.10,.172,-.05,1.62);bok_tarczki(x,.041,8);naramiennik(x,.010,(-.075,.045),1.25,flare=.012,ridge=.010);kolano(x,.064,5);k=cz(x,lambda n,kd,P:kd==3 and n==976);fartuch(x,.125,.995,.44,'D','E',godl='slonce',kill=k,hem='point',S=(11,24,17));fartuch(x,.140,.995,.44,'D','E',back=1,hem='jask',S=(11,24,17));lokiec(x,.056,5);cape(x,'cape',1.05,'str',godl='slonce',S=(11,26,17));zapinki(x);paski_bok(x);sakwa(x,1.9,.995,.034);sakwa(x,-1.95,.995,.032,0x2a180e)
    L=x.torso((1.0-.05*np.sin(np.linspace(0,PI,20)))[:,None],np.linspace(-.6,-1.5,20)[:,None],.024,js=('h','t','m'))[:,0];x.part='chest';lancuch(x,L,'h',.0085,'T')
def wbyk(x):
    cape(x,'cape',.92,'str',godl='byk',S=(4,26,17),zawoj=0);x.drop('cape',find(x,'cape',lambda n,kd,P:kd==7));x.part='cape';futro(x,.095,.215,2.4,6,.17,.085,.019,0x4a3c30,seed=5);zapinki(x);rzezba(x,'byk',0,1.215,.095);x.part='chest'
    for sd,s in SD:G=0
    platy(x,[.050],1.3,.018,pt=.02,flare=.016,h=.045);kolano(x,.064,5);lokiec(x,.054,5,rim='T')
    P,N=x.front([0],[1.02],.016,T=x.host(('h','t','m')));x.part='chest';x.lathe(P[0],N[0],[(.050,0),(.050,.006),(.042,.010),(.036,.007),(.012,.008),(.0002,.012)],'T',METAL,'h',20)
    for a in np.arange(12)*PI/6:x.ball(P[0]+N[0]*.009+np.array([np.cos(a),np.sin(a),0])*.043,N[0],.0045,'S',METAL,'h')
    sakwa(x,2.2,1.0,.036)
def wmor(x):
    k=cz(x,lambda n,kd,P:P[:,1].mean()>1.44 and abs(P[:,0].mean())>.18 and P[:,0].mean()>0);x.drop('chest',k);x.part='chest'
    kolnierz(x,.060,.12,.172,-.05,1.6);bok_tarczki(x,.044,0,'S','A')
    for sd,s in SD:# kominy z żarem na barkach
        for i,(z,l) in enumerate(((-.055,.150),(-.012,.115))):
            p=x.limb('a'+s,'f'+s,np.array([[-.012]]),np.array([[-.55+i*.42]]),-.006,('a'+s,'c'+s),dome=.085,no=('helm','cape','ccape','hands'))[0,0];d=nz(np.array([-sd*.12,1.,-.28]));ax_=nz(np.cross(d,[0,0,1.]));
            x.tube([p,p+d*l*.5,p+d*l],.0185,'S',METAL,'c'+s,12,tap=np.array([1,.95,1.]));
            for q in(.12,.55,.94):x.lathe(p+d*l*q-d*.006,d,[(.0195,0),(.0235,.002),(.0235,.011),(.0195,.013)],'A' if q<.9 else 'T',METAL,'c'+s,12)
            x.lathe(p+d*l*.93,d,[(.0165,0),(.0002,.001)],(1.,.16,.015),GLOW(2.6),'c'+s,12)
        # zębatka na naramienniku
        p=x.limb('a'+s,'f'+s,np.array([[.012]]),np.array([[.25]]),.004,('a'+s,'c'+s),dome=.085,no=('helm','cape','ccape','hands'))[0,0];n=nz(p-J['a'+s]-nz(J['f'+s]-J['a'+s])*.02);u=nz(np.cross(n,[0,1,.1]));v=np.cross(n,u);x.lathe(p,n,[(.036,0),(.036,.007),(.026,.008),(.024,.005),(.012,.005),(.011,.012),(.0002,.013)],'S',METAL,'c'+s,20)
        for a in np.arange(10)*PI/5:d=u*np.cos(a)+v*np.sin(a);x.tube([p+n*.0035+d*.033,p+n*.0035+d*.046],.0062,'S',METAL,'c'+s,4,lod=1)
    fartuch(x,.150,.99,.44,'D','S',godl='mlot',kill=cz(x,lambda n,kd,P:n==976),hem='str',m=LEA,S=(10,13,0),gc='S');kolano(x,.062,3,'S');lokiec(x,.054,3,'S');cape(x,'cape',.92,'lob',godl='zebatka',m=LEA,S=(10,14,0),gc='S');zapinki(x,'S',g=0xff5a14);paski_bok(x)
    for a in(1.2,1.75,-1.75):
        L=x.torso(np.linspace(1.0,.80,15)[:,None],np.full((15,1),a),.026,js=('h','t','m','pL','pR'))[:,0];x.part='chest';lancuch(x,L,'h',.0105,'S');p=L[-1];q=np.linspace(0,1.35*PI,10);x.tube(p+np.stack([0*q,-.012-.016*(1-np.cos(q))*1.,.016*np.sin(q)],-1),.0048,'A',METAL,'h',6,tap=lambda t:1.15-.9*t)
    sakwa(x,2.4,1.0,.036)
def wwel(x):
    cape(x,'cape',1.10,'rag',godl='korona',S=(9,14,16),seed=6);x.part='cape';plaszczyk(x,.095,.225,2.45,'D',S=(9,14,16),hem=lambda u:-.05*np.abs(np.sin(u*13))-.035*np.abs(np.sin(u*29+1)),nv=10,nu=61);zapinki(x,'T',g=0x20e0c0)
    x.part='chest'# kościany kołnierz z kręgów
    for sd,s in SD:
        for i in range(5):
            th=PI-sd*(.15+i*.40);b=x.drape(np.array([.150]),np.array([th]),-.004)[0];d=nz(np.array([np.sin(th)*.38,1.,np.cos(th)*.42]));x.spike(b,d,.0125,.135-.012*i,(.40,.32,.19),BONE,'t',7,bend=(-np.sin(th)*.28,0,-np.cos(th)*.28),n=7)
            x.lathe(b+[0,.004,0],d,[(.016,0),(.017,.008),(.012,.012)],'T',METAL,'t',10)
    x.part='helm';B1=(.40,.32,.19)# łuk brwiowy, kości policzkowe i żuchwa na masce
    T=np.concatenate([x.R['helm']['P'][x.R['helm']['I']]]).astype(np.float32)
    for sd in(1,-1):
        P,N=x.front(np.array([.008,.022,.040,.058,.072])*sd,[1.617,1.628,1.638,1.641,1.626],.0,T=T);x.tube(P,.0095,B1,BONE,'hd',7,tap=np.array([.8,1.1,1.15,1.,.6]));P,N=x.front(np.array([.022,.040,.060,.078])*sd,[1.572,1.580,1.592,1.602],-.001,T=T);x.tube(P,.0088,B1,BONE,'hd',7,tap=np.array([.5,1.1,1.15,.6]));P,N=x.front(np.array([.072,.062,.044,.020])*sd,[1.555,1.520,1.500,1.493],-.001,T=T);x.tube(P,.0085,B1,BONE,'hd',7,tap=np.array([.6,1.,1.,.8]))
    kolnierz(x,.045,.2,.172,.3,1.55,rim='T',jag=lambda u:1-.4*(np.sin(u*31)>.4));kolano(x,.060,3,(.40,.32,.19),BONE,'T');lokiec(x,.052,3,(.40,.32,.19),BONE,'T');L=x.torso((1.00-.07*np.sin(np.linspace(0,PI,26)))[:,None],np.linspace(-.9,.9,26)[:,None],.030,js=('h','t','m'))[:,0];x.part='chest';lancuch(x,L,'h',.0095,'T')
def wtrp(x):
    x.part='chest';naramiennik(x,.010,(-.055,.05),1.3,c=(.10,.043,.016),m=LEA,rim=None,S=(8,9,0),flare=.010);platy(x,[.035,.07],1.3,.012,c=(.07,.03,.012),m=LEA,rim=None,S=(8,8,0),pt=.028,h=.04)
    cape(x,'cape',.98,'lob',godl='lisc',S=(9,16,17),seed=5);x.part='cape';plaszczyk(x,.090,.215,2.55,'D',S=(9,14,17),hem=lambda u:.04*np.abs(np.cos(u*PI*4.5))-.012,nv=10);x.part='cape';P,N=x.front([0],[1.345],.022,T=x.host(('t','n','m','cL','cR')))
    for a in(-.75,0,.75):# liściasta zapona
        d=np.array([np.sin(a),-np.cos(a) if a==0 else .35,0.]);d=nz(d);x.blades([P[0]],[d],[N[0]],.052,.026,'T',METAL,'t',.10,2,0,seg=4,colv=0.)
    klejnot(x,P[0]+N[0]*.004,N[0],.011,0x6ad060,.6);
    sakwa(x,1.15,.99,.036);sakwa(x,-.95,.99,.030,0x2e1c0e);sakwa(x,2.5,.99,.036,0x33200f);lokiecs(x,(.09,.04,.015),S=(8,9,0),rim=None,pas=3);kolano(x,.052,3,(.09,.04,.015),LEA,'T')
def wdzk(x):
    x.part='cape';futro(x,.095,.245,2.55,8,.16,.115,.024,0x54402c,seed=6);x.part='chest'# naszyjnik z kłów
    for i,a in enumerate(np.linspace(-.78,.78,11)):
        y=1.335-.105*np.cos(a*1.9);p=x.torso(np.array([[y]]),np.array([[a]]),.016,js=('t','m','n'))[0,0];n=nz(p*[1,0,1]);x.spike(p,np.array([0,-1.,0])+n*.25,.0085,.050+.016*np.cos(a*2),(.45,.36,.22),BONE,'t',6,bend=n*.18-np.array([np.sin(a)*.2,0,0]),n=5)
    a=np.linspace(-.95,.95,30);L=x.torso((1.337-.105*np.cos(a*1.9))[:,None],a[:,None],.016,js=('t','m','n'))[:,0];x.tube(L,.0045,0x1c100a,LEA,'t',6)
    R=np.random.RandomState(3);P=[];D_=[];N=[]# futrzany pas bioder
    for k in range(3):
        n=46;th=np.arange(n)*2*PI/n+k*.05;G=x.torso(np.full((n,1),.985-.028*k),th[:,None],.012+.004*k,js=('h','t','m'))[:,0];o=nz(G*[1,0,1]);P.append(G);N.append(o);D_.append(nz(o*.35+np.array([0,-1.,0])+(R.rand(n,3)-.5)*.35))
    P=np.concatenate(P);x.blades(P,np.concatenate(D_),np.concatenate(N),.085,.022,0x5a3820,FUR,'h',.2,4);
    x.part='chest'
    for sd,s in SD:# kły na barkach
        for t,a,l in((-.035,.35,.10),(-.03,-.1,.13),(-.03,-.55,.10)):
            p=x.limb('a'+s,'f'+s,np.array([[t]]),np.array([[a]]),.0,('a'+s,'c'+s),dome=.085,no=('helm','cape','ccape','hands'))[0,0];x.spike(p,np.array([sd*.75,.9,a*.8]),.0145,l,(.45,.36,.22),BONE,'c'+s,7,bend=(-sd*.25,.55,0),n=7);x.lathe(p,np.array([sd*.75,.9,a*.8]),[(.019,0),(.020,.010),(.015,.014)],0x2a160c,LEA,'c'+s,10)
    kolano(x,.056,3,(.40,.32,.19),BONE,0x2a160c);lokiecs(x,(.08,.035,.014),S=(7,9,0),pas=2);sakwa(x,1.3,.985,.036);sakwa(x,-2.3,.985,.034,0x2e1a0e)
def wkru(x):
    x.part='cape';P=[];Dr=[];N=[];C=[];R=np.random.RandomState(4)# kryza z piór
    for i,r in enumerate(np.linspace(.10,.225,6)):
        n=int(26+i*7);th=PI+np.linspace(-2.45,2.45,n);A=x.drape(np.full(n,r),th,.008+.002*(5-i));B=x.drape(np.full(n,r+.02),th,.008);tn=np.stack([np.cos(th),0*th,-np.sin(th)],-1);d=nz(B-A+[0,-.002,0]);nn=nz(np.cross(tn,B-A));nn*=np.sign(nn[:,1:2]);P.append(A);Dr.append(nz(d+nn*.20+tn*((R.rand(n)-.5)*.25)[:,None]));N.append(nn)
    P=np.concatenate(P);x.blades(P,np.concatenate(Dr),np.concatenate(N),.092,.034,(.022,.026,.050),(.42,.05,0,7),x.wsh(P,.75),.30,6,seg=4,colv=.5)
    x.part='chest'
    th=PI+np.linspace(-1.75,1.75,34);P=x.drape(np.full(34,.135),th,-.012);rd=np.stack([np.sin(th),0*th,np.cos(th)],1);x.part='cape';x.blades(P,nz(rd*.42+[0,1.,0]),-rd,.150,.036,(.026,.032,.066),(.42,.05,0,7),'t',-.22,3,.22,seg=6,colv=.4);P=x.drape(np.full(30,.150),PI+np.linspace(-1.8,1.8,30),-.010);th=PI+np.linspace(-1.8,1.8,30);rd=np.stack([np.sin(th),0*th,np.cos(th)],1);x.blades(P,nz(rd*.75+[0,1.,0]),-rd,.115,.034,(.020,.024,.045),(.42,.05,0,7),'t',-.25,8,.2,seg=5,colv=.4);x.part='chest'
    L=x.torso((1.33-.12*np.sin(np.linspace(0,PI,26)))[:,None],np.linspace(-.70,.70,26)[:,None],.030,js=('t','m'))[:,0];lancuch(x,L,'t',.0085,(.48,.29,.07));p=L[13];n=nz(p*[1,0,1]);x.lathe(p-[0,.03,0],n,[(.026,0),(.026,.005),(.018,.008),(.0002,.009)],(.48,.29,.07),METAL,'t',18);klejnot(x,p-[0,.03,0]+n*.006,n,.010,0x8a1a20,.5)
    sakwa(x,1.25,.985,.034,0x15100e,cc=(.48,.29,.07));sakwa(x,-1.35,.985,.032,0x15100e,cc=(.48,.29,.07));lokiecs(x,(.02,.017,.018),S=(3,9,0),pas=2);kolano(x,.052,3,(.02,.017,.018),LEA,(.48,.29,.07))
def wgwi(x):
    x.drop('cape',find(x,'cape',lambda n,kd,P:P[:,2].mean()<.05));G,W,N=cape(x,'cape',1.08,'point',c='E',li='D',godl='ksiezyc',S=(11,26,17),seed=3,gs=(.26,.3),zawoj=0);f=pim(G,W,N);R=np.random.RandomState(11)
    for i in range(26):
        u,v=.10+.8*R.rand(),.16+.74*R.rand()
        if abs(u-.5)<.27 and abs(v-.40)<.18:continue
        p,n,w=f([u],[v]);r=.010+.016*R.rand()**2;t=nz(np.cross(n[0],[0,1,0]));b=np.cross(t,n[0])
        for d in(t,b):x.strap(np.array([p[0]-d*r,p[0],p[0]+d*r])+n*.004,n.repeat(3,0),r*.30,(1.,.63,.18),(.4,0,1.6 if i%2 else .5,0),w.repeat(3,0),.001,S=(0,0,0))
    x.part='cape'
    plaszczyk(x,.095,.225,2.40,'E',S=(11,18,17),hem=lambda u:.045*np.abs(np.cos(u*PI*4.5))**1.6,nv=10);x.part='cape';P,N=x.front([0],[1.31],.030,T=x.host(('t','n','m','cL','cR')))
    a=np.linspace(.6,2*PI-.6,16);q=np.stack([np.cos(a)*.030,np.sin(a)*.030,0*a],-1);x.tube(P[0]+N[0]*.004+q,.0060,'T',METAL,'t',7,tap=lambda t:np.maximum(np.sin(PI*t)*1.35,.12));klejnot(x,P[0]+[.008,0,.004],N[0],.010,0x5ab0ff,1.5)
    szkaplerz(x,.055,.40,'E',S=(11,14,17));x.part='chest';sakwa(x,1.6,.985,.034,0x18204a);sakwa(x,-1.9,.985,.032,0x18204a);lokiecs(x,(.03,.04,.13),LEA,S=(3,12,0),rim='T',pas=0)
    L=x.torso((1.0-.06*np.sin(np.linspace(0,PI,24)))[:,None],np.linspace(-.8,.8,24)[:,None],.034,js=('h','t','m'))[:,0];x.part='chest';lancuch(x,L,'h',.0085,'T')
# ---------------- materiały aktu drugiego ----------------
GODLO['platek']=[([(0,0),(np.cos(a)*.98,np.sin(a)*.98)],.09) for i in range(6) for a in[i*PI/3+PI/2]]+[([(np.cos(a)*r+np.cos(a+s*PI/3)*l,np.sin(a)*r+np.sin(a+s*PI/3)*l),(np.cos(a)*r,np.sin(a)*r)],.07) for i in range(6) for a in[i*PI/3+PI/2] for s in(-1,1) for r,l in((.42,.24),(.68,.22))]
GODLO['fala']=[([(-1,-.1)]+spi(-.45,.05,.42,PI,1.5*PI,-1),.12),([(-.2,-.25)]+spi(.45,.02,.42,PI,1.5*PI,-1),.12),([(-.95,-.45),(-.5,-.32),(0,-.5),(.5,-.34),(.95,-.48)],.10),([(-.7,-.72),(-.3,-.60),(.1,-.74),(.6,-.62)],.08)]
GODLO['kotwica']=[([(0,-.85),(0,.55)],.13),([(-.42,.32),(.42,.32)],.12),(arc(0,.75,.18,0,2*PI,16),.09),(arc(0,-.05,.80,-PI+.35,-.35,22),.13),([(-.78,-.10),(-.92,-.45)],.10),([(.78,-.10),(.92,-.45)],.10)]
def krysztaly(x,L,c,k,m=None,j='c',part='chest',opr='T',sds=SD,lean=.05):
    x.part=part
    for sd,s in sds:
        for t,a,l,r in L:
            p=x.limb('a'+s,'f'+s,np.array([[t]]),np.array([[a]]),-.004,('a'+s,'c'+s),dome=.085,no=('helm','cape','ccape','hands'))[0,0];d=nz(np.array([sd*(lean+.22*max(0,t+.03)/.05),1.,a*.55]));x.tube([p-d*.01,p+d*l*.22,p+d*l*.68,p+d*l],r,c,(.10,.12,k,0),j+s,6,tap=np.array([.75,1,.72,.03]));opr and x.lathe(p,d,[(r*1.15,-.004),(r*1.35,.004),(r*1.05,.012)],opr,METAL,j+s,10)
def korona_kol(x,n,l,r,c,m,y=1.665,a0=-PI,a1=PI,lean=.25,k=6,alt=.6):
    x.part='helm';T=np.concatenate([x.R['helm']['P'][x.R['helm']['I']]]).astype(np.float32)
    for i in range(n):
        th=a0+(a1-a0)*(i+.5)/n;d=np.array([np.sin(th),0,np.cos(th)]);q=rays(np.array([[0,y,.035]]),d[None],T)[0];q=.115 if q<0 or q>.17 else q;p=np.array([0,y,.035])+d*(q-.004);x.tube([p,p+(d*lean+[0,1,0])*l*(1 if i%2==0 else alt)*.3,p+(d*lean*.8+[0,1,0])*l*(1 if i%2==0 else alt)*.75,p+(d*lean*.5+[0,1,0])*l*(1 if i%2==0 else alt)],r,c,m,'hd',k,tap=np.array([1,1.1,.7,.03]))
def w10(x):
    x.drop('helm',[c for c in find(x,'helm',lambda n,kd,P:P[:,1].mean()>1.6 and abs(P[:,0].mean())>.115 and P[:,2].mean()<.02 and n<100)]);korona_kol(x,13,.115,.0125,(.62,.86,1.),(.10,.15,.35,0),1.672,-2.6,2.6)
    ICE=(.55,.82,1.);x.part='chest';naramiennik(x,.010,(-.075,.045),1.25,flare=.014,ridge=.010);kolnierz(x,.050,.15,.170,-.05,1.62);krysztaly(x,[(-.035,-.35,.150,.017),(-.02,-.02,.115,.015),(-.01,-.72,.110,.014),(.012,-.30,.085,.012),(-.03,.32,.075,.011)],ICE,.30);kolano(x,.064,7);lokiec(x,.056,7);k=FB(x)
    fartuch(x,.118,.99,.52,'D','E',godl='platek',kill=k,S=(6,20,17));fartuch(x,.140,.99,.50,'D','E',back=1,hem='jask',S=(6,20,17));cape(x,'ccape',1.02,'lob',godl='platek',S=(6,24,17),zawoj=0);x.part='chest';futro(x,.095,.205,2.45,6,.17,.070,.018,0xd8e2ea,seed=8);P,N=x.front([0],[1.30],.012);klejnot(x,P[0],N[0],.022,(.45,.80,1.),1.);paski_bok(x,(1.12,1.22))
def w11(x):
    x.drop('helm',[c for c in find(x,'helm',lambda n,kd,P:P[:,1].mean()>1.6 and abs(P[:,0].mean())>.105 and P[:,2].mean()<.066 or P[:,1].mean()>1.70 and abs(P[:,0].mean())>.08)]);AM=(.90,.26,.02);x.part='helm'
    for sd in(1,-1):# poroże z bursztynu
        p=np.array([sd*.085,1.70,.02]);L=[p,p+[sd*.06,.07,-.03],p+[sd*.085,.16,-.075],p+[sd*.06,.25,-.10]];x.tube(np.stack([np.interp(np.linspace(0,3,11),range(4),np.array(L)[:,i]) for i in range(3)],1),.0165,AM,(.12,.1,.12,0),'hd',8,tap=lambda t:np.maximum(1-t,.04)**.7);x.lathe(p,[sd,.9,-.2],[(.022,-.004),(.024,.006),(.018,.014)],'T',METAL,'hd',12)
        for q,d,l in((L[1],(sd*.9,.7,.35),.085),(L[2],(sd*.9,.8,-.2),.075),(L[2],(-sd*.3,1.,.3),.060)):x.spike(q,d,.0095,l,AM,(.12,.1,.12,0),'hd',6,bend=(0,.25,0))
    x.part='chest';kolnierz(x,.075,.16,.172,-.10,1.62,jag=lambda u:.70+.45*np.cos(u*PI*2.5)**2,nu=37);platy(x,[-.028,.010],1.25,.018,pt=.022,flare=.018,j='c',h=.045);krysztaly(x,[(-.04,-.30,.115,.019),(-.03,.05,.085,.015),(-.015,-.68,.080,.014)],AM,.18);kolano(x,.064,5);lokiec(x,.056,5);k=FB(x)
    fartuch(x,.118,.99,.52,'D','E',godl='fala',kill=k,S=(4,20,17));fartuch(x,.140,.99,.50,'D','E',back=1,hem='jask',S=(4,20,17));cape(x,'ccape',1.04,'point',godl='fala',S=(4,24,17));zapinki(x,'T',.115,1.35,.018,0xff9a20,'chest',1);P,N=x.front([0],[1.215],.010);x.part='chest';klejnot(x,P[0],N[0],.034,AM,.45)
    a=np.linspace(0,2*PI,17)[:-1]
    for i,q in enumerate(a):P,N=x.front([np.cos(q)*.052],[1.215+np.sin(q)*.052],.004);x.ball(P[0],N[0],.0055,'T',METAL,'t',6)
    paski_bok(x,(1.12,1.22))
def w12(x):
    x.part='chest';kr=(.40,.30,.17)
    for sd,s in SD:# naszyte pasy płótna na barkach
        T,A=np.meshgrid(np.linspace(-.05,.075,9),np.linspace(-1.2,1.2,15),indexing='ij');G=x.limb('a'+s,'f'+s,T,A,.008,('a'+s,'c'+s),dome=.085,no=('helm','cape','ccape','hands'));x.sheet(G,'A',CLO,'c'+s,S=(6,16,16),lip=.004,cen=J['a'+s])
    cape(x,'cape',1.02,'lob',godl='kotwica',S=(6,24,16),gc='E',zawoj=0);x.part='cape';plaszczyk(x,.095,.215,2.40,'E',S=(6,18,17),nv=9);zapinki(x,'T',g=0xffa030)
    szal(x,'E',((.092,.024),(.110,.026)));szkaplerz(x,.060,.42,'E',S=(6,14,17));x.part='chest'
    for y0 in(1.36,1.345):# lina przez pierś
        q=np.linspace(0,1,60);a=np.interp(q,[0,1],[-.75,.95]);y=y0-.33*q;b=q*150;G=x.torso(y[:,None],a[:,None],.013+.0035*np.cos(b)[:,None],js=('t','m','h'))[:,0];x.tube(G,.0085,kr,CLO,'t',6)
    p=x.torso(np.array([[.95]]),np.array([[-1.35]]),.030,js=('h','t','m'))[0,0];n=nz(p*[1,0,1]);t=np.cross([0,1.,0],n)
    for i in range(4):a=np.arange(18)*2*PI/18;x.tube(p+n*(.008*i-.010)+(t*np.cos(a)[:,None]*(.042-.002*i)+np.array([0,1.,0])*np.sin(a)[:,None]*(.055-.002*i)),.0068,kr,CLO,'h',6,closed=True)
    sakwa(x,1.35,.975,.036,0x3a2a1c);P,N=x.front([0],[1.30],.022,T=x.host(('t','n','m')));klejnot(x,P[0],N[0],.019,0xffa030,.9);lokiecs(x,'E',CLO,S=(6,12,17),rim='T',pas=2);kolano(x,.052,5,'E',LEA,'T')
