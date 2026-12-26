import sys,os,time
from ext import *
import wzory
PAL={'0':dict(A=(.16,.115,.095),S=(.06,.04,.034),T=(.20,.07,.032),D=(.11,.034,.02),E=(.05,.02,.014)),'1':dict(A=(.32,.145,.043),S=(.10,.043,.015),T=(.55,.32,.094),D=(.20,.022,.014),E=(.055,.02,.012)),'2':dict(A=(.27,.28,.305),S=(.067,.075,.086),T=(.42,.24,.06),D=(.022,.045,.125),E=(.012,.020,.045)),'3':dict(A=(.58,.615,.685),S=(.153,.176,.24),T=(.345,.455,.685),D=(.018,.035,.16),E=(.35,.38,.46)),'4':dict(A=(.10,.085,.09),S=(.027,.02,.023),T=(.52,.13,.035),D=(.16,.010,.008),E=(.025,.012,.012)),
 '5':dict(A=(.145,.106,.06),S=(.05,.035,.02),T=(.25,.18,.08),D=(.17,.055,.03),E=(.08,.055,.035)),'6':dict(A=(.10,.043,.016),S=(.03,.013,.006),T=(.38,.22,.065),D=(.085,.035,.018),E=(.045,.03,.018)),'7':dict(A=(.153,.145,.106),S=(.075,.02,.016),T=(.42,.28,.085),D=(.13,.014,.010),E=(.055,.016,.012)),'8':dict(A=(.022,.032,.10),S=(.010,.014,.045),T=(.42,.30,.10),D=(.018,.026,.12),E=(.09,.12,.30))}
PAL.update({'10':dict(A=(.36,.60,.70),S=(.09,.19,.27),T=(.72,.93,1.),D=(.05,.17,.24),E=(.42,.50,.56)),'11':dict(A=(.21,.115,.065),S=(.040,.022,.015),T=(.80,.36,.06),D=(.12,.045,.012),E=(.05,.025,.012)),'12':dict(A=(.50,.44,.33),S=(.022,.060,.085),T=(.70,.40,.09),D=(.52,.46,.35),E=(.022,.070,.10))})
MK=dict(A=(1,0,1),S=(0,1,1),T=(1,1,0),D=(1,0,0),E=(0,1,0))
# styl zdobień: (pas m, szer. mm, pole m, pas skóry, pas tkaniny, szer., pole tkaniny)
STY={'10':(6,14,0,8,11,24,17),'11':(6,14,12,8,4,22,17),'12':(1,9,0,8,6,20,16),'0':(7,9,12,8,9,14,16),'1':(4,13,12,8,11,20,17),'2':(2,12,0,8,11,22,17),'3':(3,15,13,8,11,24,17),'4':(5,13,12,8,11,22,17),'5':(0,0,0,8,9,14,16),'6':(10,11,0,8,9,14,16),'7':(1,9,0,8,11,18,17),'8':(3,11,0,8,5,20,17),
 'ryc':(2,13,0,8,11,24,17),'byk':(4,14,12,8,4,22,17),'mor':(10,12,12,8,9,16,16),'wel':(5,13,12,8,5,20,16),'trp':(1,9,0,8,9,14,17),'dzk':(7,9,12,8,9,14,16),'kru':(3,9,0,8,9,14,17),'gwi':(3,11,0,8,11,24,17)}
ALIAS={'10':'3','11':'4','12':'8'}
OLD=(1592,808,648,976,1360,1372,796,1168,266,204,102)
zzp=lambda a,k:b''.join(((a>>(8*i))&255).astype(np.uint8).tobytes() for i in range(k))
def dl(a,k):# różnice wierzchołek po wierzchołku, płaszczyzny bajtów
    a=np.asarray(a).astype(np.int64);d=np.diff(a,axis=0,prepend=np.zeros((1,)+a.shape[1:],np.int64));return zzp(np.where(d>=0,2*d,-2*d-1).T.ravel(),k)
def style(k,c,a,kd,n,P,big):
    m,mw,mf,lb,cb,cw,cf=STY[k];z=np.ptp(P,axis=0);s2=np.sort(z)
    if a[2]>0:return(0,0,0)
    if kd in(6,) or 6<kd<7:
        if s2[1]<.045:return(0,0,0)
        f=mf if s2[1]>.13 else 0;return(m,min(mw,s2[1]*170),f)
    if kd==4:return(lb,min(9,s2[1]*250),0) if s2[1]>.02 else (0,0,0)
    if kd==3 and n in OLD:return(0,0,cf)
    if kd==3:return((cb,cw,cf) if s2[1]>.16 else (9,min(12,s2[1]*200),cf)) if s2[1]>.03 else (0,0,0)
    return(0,0,0)
def build(k):
    t0=time.time();bodies=['bram','orm','iga','sza']+(['sage'] if k=='8' else []);pal=MK if not k.isdigit() else PAL[k];kb=ALIAS.get(k,k);x=X(k,pal,kb);getattr(wzory,'w'+k)(x)
    parts=[p for p in x.R];occ=[soup(x.B['skin']),soup(x.B['shirt']),soup(x.B['pants'])]
    for p in parts:
        r=x.R[p];keep=~np.isin(x.cp[p][r['I'][:,0]],list(x.kill.get(p,())));r['keep']=keep
        if 'cape' not in p:occ.append(r['P'][r['I'][keep]])
        occ+=[g['P'][g['I']] for g in x.G.get(p,[]) if 'cape' not in p]
    occ=np.concatenate(occ).astype(np.float32)
    H=np.concatenate([x.R[p]['P'] for p in parts]);HB={b:np.concatenate([dec(m)['P'] for m in ld(f'pl_{b}_{kb}')['M']]) for b in bodies[1:]}
    # osobno dla każdej strony i stawu, żeby lewa ręka nie ciągnęła prawej
    mn,mx=np.full(3,1e9),np.full(3,-1e9);PX={}
    for p in parts:
        G=x.G.get(p,[])
        if not G:continue
        Q=np.concatenate([g['P'] for g in G]);tr=cKDTree(H);d,i=tr.query(Q,k=90);w=np.maximum(1-d/d[:,-1:],0)**2/(d**2+1e-3)+1e-9;w/=w.sum(1,keepdims=True);PX[p]={'bram':Q}
        for b in bodies[1:]:PX[p][b]=Q+((HB[b]-H)[i]*w[...,None]).sum(1)
        for q in PX[p].values():mn=np.minimum(mn,q.min(0));mx=np.maximum(mx,q.max(0))
    o=np.floor(mn*1e3)/1e3 if PX else np.zeros(3);s=float((mx-o).max()/65000) if PX else 1e-5
    M=[];S=[];tot=[0,0]
    for p in parts:
        r=x.R[p];G=x.G.get(p,[]);n0=len(r['P']);cp=x.cp[p];aE=np.zeros((n0,2));aS=np.zeros((n0,4));aE[:]=[9999,0];lo=[occ]+([r['P'][r['I'][r['keep']]].astype(np.float32)]+[g['P'][g['I']].astype(np.float32) for g in G] if 'cape' in p else []);oc=np.concatenate(lo)
        def attr(P,N,I,C,A,cid,ids,st=None):
            E=np.tile([9999.,0],(len(P),1));Sx=np.zeros((len(P),4))
            for c in ids:
                v=np.flatnonzero(cid==c);
                if len(v)<24:continue
                mp=np.full(len(P),-1);mp[v]=np.arange(len(v));T=I[cid[I[:,0]]==c];T=mp[T]
                if len(T)<8:continue
                a=A[v[0]];kd=round(a[3]/255*16,1);bs,wd,fd=st if st is not None else style(k,C[v[0]],a,kd,len(v),P[v],0);W=max(wd,4)*1e-3;tb=False
                e=edges(P[v],T,4*W)
                if e is not None:d,i=cKDTree(e[0]).query(P[v]);E[v,0]=d*1e4;E[v,1]=e[1][i]*1e4
                elif kd>=6 and kd<7:E[v,0]=16;bs=0# okucia-rurki: lekko starte
                else:bs=0
                Sx[v,1]=bs;Sx[v,2]=round(wd*10);Sx[v,3]=fd
            Sx[:,0]=np.clip((1-ao(P,N,oc))*255,0,255).round();return E,Sx
        E,Sx=attr(r['P'],r['N'],r['I'],r['C'],r['A'],cp,np.unique(cp));Es=[E];Ss=[Sx];n=n0;T0=[r['I'][r['keep']]];L0=[(lambda q:q[~np.isin(cp[q[:,0]],list(x.kill.get(p,())))])(r['I2'] if r['I2'] is not None else r['I'])]
        for g in G:
            c=comps(g['P'],g['I']);A=np.round(g['A']*255);E,Sx=attr(g['P'],g['N'],g['I'],g['C'],A,c,np.unique(c),g['S']);Es.append(E);Ss.append(Sx);T0.append(g['I']+n);L0.append(g['lt']+n);n+=len(g['P'])
        kl=sorted(x.kill.get(p,()));kv=np.isin(cp,kl);nx=n-n0
        E=np.concatenate(Es);Sx=np.concatenate(Ss);xt=np.concatenate(T0[1:]) if G else np.zeros((0,3),int);xl=np.concatenate(L0[1:]) if G else np.zeros((0,3),int)
        S+=[dl(E.clip(0,65535).round(),3),dl(Sx,2),np.packbits(kv,bitorder='little').tobytes()]
        if nx:
            c4=lambda f:np.concatenate([f(g) for g in G]);W=c4(lambda g:g['W']);wo=np.argsort(-W,1,kind='stable')[:,:4];w=np.take_along_axis(W,wo,1);w/=w.sum(1,keepdims=True);w8=np.round(w*255).astype(int);w8[:,0]+=255-w8.sum(1);wo[w8==0]=0
            S+=[dl(np.round(c4(lambda g:g['N'])*127),2),dl(wo,2),dl(w8,2),dl(np.round(c4(lambda g:g['C']).clip(0,1)*255),2),dl(np.round(c4(lambda g:g['A']).clip(0,1)*255),2),dl(xt-n0,3),dl(xl-n0,3)]
            q0=np.round((PX[p]['bram']-o)/s).astype(int);S.append(dl(q0,3))
            for b in bodies[1:]:S.append(dl(np.round((PX[p][b]-o)/s).astype(int)-q0,3))
        M.append(dict(mat=p,n0=n0,nx=nx,nt=len(xt),nl=len(xl)));tot[0]+=len(xt);tot[1]+=sum(len(t) for t in T0)
    h=json.dumps(dict(o=o.tolist(),s=s,b=bodies,M=M),separators=(',',':')).encode();h+=b' '*(-len(h)%4);z=gzip.compress(struct.pack('<I',len(h))+h+b''.join(S),9);f=D+f'ax_{k}.json';open(f,'w').write(json.dumps({'z':base64.b64encode(z).decode()},separators=(',',':')));print(k,'dodatki',tot[0],'razem',tot[1],'KB',os.path.getsize(f)//1024,round(time.time()-t0,1),'s',flush=True)
if __name__=='__main__':
    ks=sys.argv[1].split(',') if len(sys.argv)>1 else list(STY)
    if len(ks)>1:
        from multiprocessing import Pool
        with Pool(2) as p:p.map(build,ks,1)
    else:build(ks[0])
