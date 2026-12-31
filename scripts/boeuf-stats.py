# Statistiques d'enchaînements d'accords par style, à partir des playlists publiques d'iReal Pro (page Essential Playlists)
# et, pour le funk et la soul, de fils du forum (dossier en 3e argument, fichiers nommés style.fil.html).
# Ne garde que des comptages agrégés (degré et famille d'accord), aucune grille.
import re,sys,json,urllib.parse,collections
PC={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def pc(n):return(PC[n[0]]+n.count('#')-n.count('b'))%12
def un50(s):
    n=list(s)
    for i in list(range(5))+list(range(10,24)):n[49-i],n[i]=s[i],s[49-i]
    return''.join(n)
def unscramble(s):
    r=''
    while len(s)>50:
        p,s=s[:50],s[50:]
        r+=p if len(s)<2 else un50(p)
    return r+s
def fam(q):
    if q.startswith('-'):return'minM' if '^' in q else'min'
    if q.startswith('h'):return'hdim'
    if q.startswith('o'):return'dim'
    if 'sus' in q:return'sus'
    if q.startswith('^'):return'maj'
    if re.match(r'(7|9|11|13)',q):return'dom'
    if q.startswith('+'):return'dom' if '7' in q else'maj'
    return'maj'
CH=re.compile(r'^([A-G][b#]?)([^/A-G]*)(?:/([A-G][b#]?))?$')
def chords(body):
    b=unscramble(body).replace('XyQ','   ').replace('LZ',' | ').replace('Kcl','| x ')
    b=re.sub(r'<[^>]*>',' ',b);b=re.sub(r'\([^)]*\)',' ',b)
    b=re.sub(r'\*[A-Za-z]',' ',b);b=re.sub(r'T\d\d',' ',b);b=re.sub(r'N\d',' ',b);b=re.sub(r'Y+',' ',b)
    b=re.sub(r'[\[\]{}|,ZUSQ]',' ',b)
    out=[]
    for t in b.split():
        t=re.sub(r'^[slfp]+(?=[A-GWnx])','',t)
        if t in('x','r','n','W')or not t:continue
        m=CH.match(t)
        if m:out.append((pc(m[1]),fam(m[2]),m[2]))
    return out
GROUP=lambda pl,st:('bossa' if re.search(r'bossa|samba',st,re.I) else 'funk' if re.search(r'funk|disco',st,re.I) else 'soul' if re.search(r'soul|rnb|r&b|motown|gospel',st,re.I)
  else 'blues' if pl.startswith('Blues') else 'jazz' if pl.startswith('Jazz') and re.search(r'swing|ballad|waltz|bop|even',st,re.I) else 'pop' if pl.startswith('Pop') and re.search(r'pop|rock|ballad|folk',st,re.I) else None)
def main(html,extra=()):
    s=open(html,errors='ignore').read();seen=set();big=collections.defaultdict(collections.Counter);n=collections.Counter();tri=collections.defaultdict(collections.Counter);quals=collections.defaultdict(collections.Counter)
    import html as H
    src=[(None,u)for u in re.findall(r'href="(irealb://[^"]*)"',s)]
    for g0,path in extra:src+=[(g0,u)for u in re.findall(r'href="(irealb://[^"]*)"',H.unescape(open(path,errors='ignore').read()))]
    for force,u in src:
        songs=urllib.parse.unquote(u[9:]).split('===');pl=songs[-1] if len(songs)>1 else'';songs=songs[:-1] if len(songs)>1 else songs
        for x in songs+[None]:
            if x is None:break
            f=x.split('=')
            if len(f)<7:continue
            st,key=f[3],f[4];body=next((y for y in f if y.startswith('1r34LbKcu7')),None)
            g=force or GROUP(pl,st);k=(f[0].lower(),key)
            if force and(k in seen or re.search(r'swing|bossa|waltz|country|bolero',st,re.I)):continue
            seen.add(k)
            if not g or not body or not re.match(r'^[A-G][b#]?-?$',key):continue
            mode='min' if key.endswith('-') else'maj';t=pc(key.rstrip('-'));seq=[]
            for r,fm,q in chords(body[10:]):
                c=((r-t)%12,fm)
                if not seq or seq[-1]!=c:seq.append(c)
                quals[g+' '+fm][q]+=1
            if len(seq)<3:continue
            n[g+' '+mode]+=1
            for a,b in zip(seq,seq[1:]):big[(g,mode,a)][b]+=1
            for a,b,c in zip(seq,seq[1:],seq[2:]):tri[(g,mode,a)][(b,c)]+=1
    return n,big,tri,quals
if __name__=='__main__':
    import glob,os
    extra=[(os.path.basename(f).split('.')[0],f)for f in sorted(glob.glob(sys.argv[3]+'/*.html'))]if len(sys.argv)>3 else[]
    n,big,tri,quals=main(sys.argv[1],extra);print(dict(n))
    json.dump({'n':dict(n),'big':[[*k[:2],*k[2],[[*b,c]for b,c in v.most_common(12)],sum(v.values())]for k,v in big.items()],'tri':[[*k[:2],*k[2],[[*b[0],*b[1],c]for b,c in v.most_common(8)],sum(v.values())]for k,v in tri.items()],'quals':{k:v.most_common(12)for k,v in quals.items()}},open(sys.argv[2],'w'))
