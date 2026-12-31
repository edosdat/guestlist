import math,sys
def cub(p,t):
    a,b,c,d=p;u=1-t
    x=u**3*a[0]+3*u*u*t*b[0]+3*u*t*t*c[0]+t**3*d[0];y=u**3*a[1]+3*u*u*t*b[1]+3*u*t*t*c[1]+t**3*d[1]
    dx=3*u*u*(b[0]-a[0])+6*u*t*(c[0]-b[0])+3*t*t*(d[0]-c[0]);dy=3*u*u*(b[1]-a[1])+6*u*t*(c[1]-b[1])+3*t*t*(d[1]-c[1])
    n=math.hypot(dx,dy) or 1;return (x,y),(-dy/n,dx/n)
line=lambda a,b:(a,((2*a[0]+b[0])/3,(2*a[1]+b[1])/3),((a[0]+2*b[0])/3,(a[1]+2*b[1])/3),b)
SEG={'mp':(line((91,96),(107,90)),3,7.5,1),'neck':(((107,90),(115,86),(124,88),(127,95)),6,8.5,1),
 'body':(line((127,95),(158,124)),8.5,14.5,1),'bow':(((158,124),(169,136),(186,126),(177,109)),14.5,17,1),
 'bell':(((177,109),(173,99),(171,91),(173,78)),17,40,2.2)}
def at(s,t):
    c,w0,w1,e=SEG[s];p,n=cub(c,t);return p,n,(w0+(w1-w0)*t**e)/2
def tube(s,N=24):
    L=[];R=[]
    for i in range(N+1):
        p,n,h=at(s,i/N);L.append((p[0]+n[0]*h,p[1]+n[1]*h));R.append((p[0]-n[0]*h,p[1]-n[1]*h))
    return 'M'+'L'.join(f'{x:.1f} {y:.1f}'for x,y in L+R[::-1])+'z'
def band(s,t,k=1.0):
    p,n,h=at(s,t);h*=k;return f'M{p[0]+n[0]*h:.1f} {p[1]+n[1]*h:.1f}L{p[0]-n[0]*h:.1f} {p[1]-n[1]*h:.1f}'
def off(s,t,o):
    p,n,h=at(s,t);return p[0]+n[0]*o,p[1]+n[1]*o
tubes=' '.join(tube(s)for s in['neck','body','bow','bell'])
pe,ne,he=at('bell',1);ang=math.degrees(math.atan2(ne[1],ne[0]))
note=lambda x,y,s:f'<g transform="translate({x} {y}) scale({s})" fill="#111"><ellipse rx="6" ry="4.5" transform="rotate(-20)"/><path d="M4-1V-22c5 1 10 5 10 12-3-4-6-5-7-5V-1z"/></g>'
pearl=lambda s,t,o,r=2.7:'<circle cx="%.1f" cy="%.1f" r="%s" fill="#fff"/><circle cx="%.1f" cy="%.1f" r="%s" fill="#111"/>'%(*off(s,t,o),r,*off(s,t,o),round(r*.42,1))
cup=lambda s,t,o,r:'<circle cx="%.1f" cy="%.1f" r="%s" fill="#111" stroke="#fff" stroke-width="1.6"/><circle cx="%.1f" cy="%.1f" r="%s" fill="#fff"/>'%(*off(s,t,o),r,*off(s,t,o),round(r*.3,1))
rod='M%.1f %.1fL%.1f %.1f'%(*off('body',.06,3.2),*off('body',.97,5.6))
b1=off('body',.62,-6);b2=off('bell',.28,8)
def hoof(s,t):
    (x,y),n,h=at(s,t);a=math.degrees(math.atan2(n[1],n[0]))
    return f'<g transform="translate({x:.1f} {y:.1f}) rotate({a+180:.1f})"><path d="M-46 0L-4 0" stroke="#fff" stroke-width="12" stroke-linecap="round"/><path d="M-52 0L-4 0" stroke="#111" stroke-width="8.5" stroke-linecap="round"/><rect x="-7" y="-6.5" width="15" height="13" rx="5.5" fill="#111" stroke="#fff" stroke-width="2.2"/><path d="M8 0H2.500" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/></g>'
svg=f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" role="img" aria-label="Le bœuf">
<clipPath id="k"><circle cx="100" cy="100" r="98"/></clipPath>
<circle cx="100" cy="100" r="98" fill="#fff"/>
<g clip-path="url(#k)">
<path fill="#111" d="M6 204C2 168 14 136 40 124c34-12 70 4 84 34 6 14 8 30 8 46z"/>
<g transform="translate(46 100) rotate(-30) scale(.8)">
 <path fill="#111" d="M12-30C14-46 26-56 42-57 32-50 28-42 28-28z"/>
 <path fill="#111" d="M-34 62C-42 30-38-6-22-26-14-36 2-36 12-28 26-18 36-6 44 2 54 6 60 14 58 24 57 32 48 36 40 33 30 34 22 38 14 44 6 50 4 58 8 70z"/>
 <path fill="#111" d="M-18-24C-34-36-48-32-54-22-44-14-30-12-16-16z"/>
 <path d="M-22-22C-32-27-41-26-47-22" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round"/>
 <path d="M-7-29C-9-50 6-64 25-66 13-58 9-47 11-31z" fill="#fff" stroke="#111" stroke-width="4" stroke-linejoin="round"/>
 <path d="M11-7q8 5 16 0" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>
 <path d="M8-16q9-5 19-1" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round"/>
 <ellipse cx="51" cy="15" rx="3.4" ry="2.2" transform="rotate(25 51 15)" fill="#fff"/>
 <path d="M56 27C50 28 44 27 39 24" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round"/>
 <path d="M17 41C9 30 11 15 19 6" stroke="#fff" stroke-width="1.5" fill="none" stroke-linecap="round" opacity=".85"/>
 <path d="M-12 44q5 8 3 18M-2 50q4 6 3 14" stroke="#fff" stroke-width="1.3" fill="none" stroke-linecap="round" opacity=".7"/>
</g>
<path d="M{b1[0]:.1f} {b1[1]:.1f}L{b2[0]:.1f} {b2[1]:.1f}" stroke="#111" stroke-width="3" stroke-linecap="round"/>
<path d="{tubes} {tube('mp')}" fill="#fff" stroke="#fff" stroke-width="6" stroke-linejoin="round"/>
<path d="{tubes} {tube('mp')}" fill="#111" stroke="#111" stroke-width="1" stroke-linejoin="round"/>
<path d="{band('mp',.62)}{band('mp',.8)}" stroke="#fff" stroke-width="1.6"/>
<path d="{band('neck',.04,1.25)}{band('neck',.93,1.2)}{band('body',.97,1.12)}{band('bow',.97,1.1)}" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>
<path d="{band('bell',.8,.9)}{band('bell',.88,.92)}" stroke="#fff" stroke-width="1.3" stroke-linecap="round"/>
<path d="{rod}" stroke="#fff" stroke-width="1.2" stroke-linecap="round"/>
{pearl('body',.1,-.5)}{pearl('body',.42,-1)}{pearl('body',.56,-1.2)}{pearl('body',.86,-2,3)}
{cup('bow',.3,0,4.6)}{cup('bow',.72,0,5)}{cup('bell',.2,0,5.2)}{cup('bell',.5,0,5.6)}
<g transform="translate({pe[0]:.1f} {pe[1]:.1f}) rotate({ang:.1f})"><ellipse rx="{he:.1f}" ry="6.5" fill="#fff" stroke="#111" stroke-width="4"/><ellipse rx="{he-7:.1f}" ry="2.6" cy="1" fill="#111"/></g>
{hoof('body',.3)}{hoof('body',.78)}
{note(132,58,1)}{note(155,50,.75)}
</g>
</svg>
'''
open(sys.argv[1],'w').write(svg)
