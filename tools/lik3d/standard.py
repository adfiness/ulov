# Nacrt 3: lisica (ispravljena), vuk i sova u istom stilu.
W='#fff6ea'; WD='#f1dfc9'; K='#1b1d1c'; L='#c8ff2e'; LD='#9fd10f'; PK='#ff8fa3'; J='#3f6fb5'; JD='#2f5796'
SP={
 'fox': dict(c='#ff7a2e',d='#e55a12',l='#ff9a52',m=W,md=WD,iris='#3a2418',inner=K),
 'wolf':dict(c='#8f9aa6',d='#687380',l='#b3bcc6',m='#f4f7f9',md='#dbe2e8',iris='#27506e',inner='#3a4048'),
 'owl': dict(c='#a9744a',d='#85552f',l='#c79468',m='#fbead2',md='#ecd3b0',iris='#e9a800',inner='#6b4424'),
 'rabbit':dict(c='#f4ece4',d='#d8cabd',l='#ffffff',m='#fffaf4',md='#efe2d6',iris='#6b3346',inner='#ffb3c4'),
 'lynx': dict(c='#dba55c',d='#b27a34',l='#eec688',m=W,md=WD,iris='#3f6b2a',inner=K),
 'falcon':dict(c='#5f7fa8',d='#405c82',l='#86a3c6',m='#fbf3e4',md='#e6dac6',iris='#f2b600',inner='#405c82'),
}
BIRD=('owl','falcon')
# usi van osnovnog oblika (lisica/vuk): spoljni obris, unutrasnji crtez, okvir, tacka okretanja
EARX={
 'rabbit':dict(d='M-56 -40 C-70 -84 -64 -124 -48 -130 C-30 -124 -20 -86 -22 -50 Z',vb=(-72,-134,54,96),piv='-38 -46',
     inn=lambda s:f'<path d="M-49 -54 C-58 -86 -54 -114 -47 -119 C-37 -112 -30 -86 -31 -56 Z" fill="{s["inner"]}"/>'),
 'lynx':dict(d='M-60 -28 C-74 -70 -62 -100 -50 -104 C-34 -96 -16 -72 -10 -50 Z',vb=(-76,-122,70,98),piv='-36 -42',
     inn=lambda s:f'<path d="M-53 -42 C-60 -68 -55 -83 -49 -86 C-39 -80 -29 -67 -25 -54 Z" fill="{s["inner"]}"/><path d="M-46 -50 C-48 -60 -44 -66 -40 -62 C-36 -58 -33 -54 -32 -50 Z" fill="{PK}" opacity=".85"/><path d="M-56 -96 C-60 -108 -56 -116 -52 -120 C-49 -112 -47 -104 -45 -98 Z" fill="{K}"/>'),
 'falcon':dict(d='M-62 -30 C-72 -48 -68 -62 -58 -68 C-46 -62 -36 -54 -30 -46 Z',vb=(-76,-72,50,46),piv='-46 -40',
     inn=lambda s:f'<path d="M-58 -38 C-62 -48 -60 -56 -55 -60 C-48 -55 -42 -50 -38 -45Z" fill="{s["l"]}"/>'),
}
HEADP={
 'fox':'M0 -62 C40 -62 68 -40 70 -8 C71 4 80 8 86 14 C80 18 84 24 88 30 C78 30 78 38 76 42 C62 54 34 60 0 60 C-34 60 -62 54 -76 42 C-78 38 -78 30 -88 30 C-84 24 -80 18 -86 14 C-80 8 -71 4 -70 -8 C-68 -40 -40 -62 0 -62 Z',
 'wolf':'M0 -64 C38 -64 64 -42 67 -10 C68 2 76 4 84 8 C78 14 82 18 90 24 C80 26 80 32 84 40 C74 40 70 46 66 50 C50 58 28 62 0 62 C-28 62 -50 58 -66 50 C-70 46 -74 40 -84 40 C-80 32 -80 26 -90 24 C-82 18 -78 14 -84 8 C-76 4 -68 2 -67 -10 C-64 -42 -38 -64 0 -64 Z',
 'owl':'M0 -64 C46 -64 78 -36 78 2 C78 38 46 62 0 62 C-46 62 -78 38 -78 2 C-78 -36 -46 -64 0 -64 Z',
 'rabbit':'M0 -62 C42 -62 72 -40 76 -4 C80 34 48 60 0 60 C-48 60 -80 34 -76 -4 C-72 -40 -42 -62 0 -62 Z',
 'falcon':'M0 -66 C42 -66 72 -40 75 0 C77 38 46 62 0 62 C-46 62 -77 38 -75 0 C-72 -40 -42 -66 0 -66 Z',
}
HEADP['lynx']=HEADP['wolf']
def ears(sp,expr='smirk'):
    s=SP[sp]; drop = 34 if expr=='sad' else (-6 if expr in ('wow','joy') else 0)
    if sp in EARX:
        e=EARX[sp]; one=f'<path d="{e["d"]}" fill="{s["d"] if sp in BIRD else s["c"]}"/>'+e['inn'](s); piv=e['piv']; h=0
        if sp in BIRD: drop=drop*.6
    elif sp=='owl':
        one=f'<path d="M-66 -24 C-78 -52 -70 -74 -58 -82 C-44 -72 -32 -62 -26 -50 Z" fill="{s["d"]}"/><path d="M-60 -34 C-66 -52 -62 -64 -56 -70 C-48 -62 -40 -56 -36 -48Z" fill="{s["l"]}"/>'
        piv='-46 -40'; drop=drop*.6
    else:
        h = -104 if sp=='wolf' else -100
        one=(f'<path d="M-60 -28 C-74 -70 -62 {h+4} -50 {h} C-34 {h+8} -16 -72 -10 -50 Z" fill="{s["c"]}"/><path d="M-53 -42 C-60 -68 -55 -83 -49 -86 C-39 -80 -29 -67 -25 -54 Z" fill="{s["inner"]}"/>'
             f'<path d="M-46 -50 C-48 -60 -44 -66 -40 -62 C-36 -58 -33 -54 -32 -50 Z" fill="{PK}" opacity=".85"/>')
        piv='-36 -42'
    sh = '' if (sp in BIRD or sp in EARX) else f'<path d="M-60 -28 C-74 -70 -62 {h+4} -50 {h} C-56 -84 -58 -60 -52 -40 Z" fill="{s["d"]}"/>'
    return f'<g class="earL"><g transform="rotate({-drop} {piv})">{one}</g></g><g class="earR"><g transform="scale(-1 1) rotate({-drop} {piv})">{one}{sh}</g></g>'
N=[0]
def eye(sp,x,kind,side):
    s=SP[sp]; big = sp in BIRD; rx,ry = (15,16) if big else (11.5,14); cy = 10 if big else 14
    if kind=='joy': return f'<path d="M{x-11} {cy+4} Q{x} {cy-12} {x+11} {cy+4}" fill="none" stroke="{K}" stroke-width="5.500" stroke-linecap="round"/>'
    if kind=='wink' and side>0: return f'<path d="M{x-11} {cy} Q{x} {cy+8} {x+11} {cy-2}" fill="none" stroke="{K}" stroke-width="5.500" stroke-linecap="round"/>'
    out = f'<ellipse cx="{x}" cy="{cy}" rx="{rx}" ry="{ry}" fill="{K}"/>'
    if big: out += f'<ellipse cx="{x}" cy="{cy}" rx="{rx-3}" ry="{ry-3}" fill="{s["iris"]}"/><ellipse cx="{x}" cy="{cy+1}" rx="7.500" ry="8.500" fill="{K}"/>'
    else: out += f'<ellipse cx="{x}" cy="{cy+2}" rx="8" ry="10" fill="{s["iris"]}"/><path d="M{x-7} {cy+8} Q{x} {cy+14} {x+7} {cy+8}" fill="none" stroke="{L}" stroke-width="2.400" stroke-linecap="round" opacity=".9"/>'
    out += f'<circle cx="{x+4}" cy="{cy-6}" r="4.600" fill="#fff"/><circle cx="{x-5}" cy="{cy+5}" r="2" fill="#fff" opacity=".85"/>'
    if kind=='sad' and side<0: out += f'<path d="M{x-8} {cy+17} q-3 7 0 10 q3 -3 0 -10z" fill="#8fd3ff"/>'
    return out
def head(sp='fox',expr='smirk',hat='',glasses=False):
    s=SP[sp]; N[0]+=1; cid=f'h{N[0]}'; ex = 30 if sp in BIRD else 28
    st=f'fill="none" stroke="{s["d"]}" stroke-width="4.600" stroke-linecap="round"'
    by = -12 if sp in BIRD else 0
    brows={'smirk':f'<path d="M-39 {-7+by} Q-28 {-12+by} -17 {-8+by}" {st}/><path d="M16 {-13+by} Q27 {-19+by} 39 {-13+by}" {st}/>',
           'joy':f'<path d="M-39 {-10+by} Q-28 {-16+by} -17 {-11+by}" {st}/><path d="M17 {-11+by} Q28 {-16+by} 39 {-10+by}" {st}/>',
           'wink':f'<path d="M-39 {-10+by} Q-28 {-16+by} -17 {-11+by}" {st}/><path d="M17 {-6+by} Q28 {-9+by} 39 {-5+by}" {st}/>',
           'sad':f'<path d="M-39 {-5+by} Q-28 {-12+by} -17 {-14+by}" {st}/><path d="M17 {-14+by} Q28 {-12+by} 39 {-5+by}" {st}/>',
           'wow':f'<path d="M-39 {-14+by} Q-28 {-21+by} -17 {-15+by}" {st}/><path d="M17 {-15+by} Q28 {-21+by} 39 {-14+by}" {st}/>',
           'fire':f'<path d="M-40 {-15+by} Q-28 {-12+by} -16 {-5+by}" {st}/><path d="M16 {-5+by} Q28 {-12+by} 40 {-15+by}" {st}/>'}[expr]
    if sp in BIRD:
        mask=(f'<circle cx="-30" cy="10" r="27" fill="{s["m"]}"/><circle cx="30" cy="10" r="27" fill="{s["m"]}"/><path d="M-60 40 Q0 20 60 40 L70 70 L-70 70Z" fill="{s["m"]}"/>'
              f'<path d="M-14 46 l6 6 6 -6 M2 46 l6 6 6 -6 M-30 50 l6 6 6 -6 M18 50 l6 6 6 -6" fill="none" stroke="{s["md"]}" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/>')
        nose=f'<path d="M-8 22 Q0 16 8 22 Q6 36 0 40 Q-6 36 -8 22 Z" fill="#ffb020"/><path d="M0 18 Q5 20 8 22 Q6 36 0 40Z" fill="#e58e00"/>'
        mouth={'smirk':'','wink':'','joy':f'<path d="M-6 41 Q0 50 6 41Z" fill="{K}"/>','sad':'','wow':f'<ellipse cx="0" cy="45" rx="4" ry="5" fill="{K}"/>','fire':''}[expr]
        tuft=''
        if sp=='falcon':
            mask=(f'<path d="M-92 30 C-60 20 -34 30 0 22 C34 30 60 20 92 30 L92 70 L-92 70Z" fill="{s["m"]}"/>'
                  f'<path d="M-38 28 C-42 40 -40 52 -34 58 C-30 48 -28 38 -26 28Z" fill="{s["d"]}"/><path d="M38 28 C42 40 40 52 34 58 C30 48 28 38 26 28Z" fill="{s["d"]}"/>')
            nose=f'<path d="M-8 22 Q0 16 8 22 Q7 34 0 42 Q-7 34 -8 22 Z" fill="#ffb020"/><path d="M-3 34 Q0 44 3 34Z" fill="{K}"/>'
    else:
        mask=(f'<path d="M0 2 C15 2 20 24 42 24 C58 24 72 18 92 26 L92 70 L-92 70 L-92 26 C-72 18 -58 24 -42 24 C-20 24 -15 2 0 2 Z" fill="{s["m"]}"/>'
              f'<path d="M40 30 C60 30 76 26 92 30 L92 70 L20 70 C44 62 52 44 40 30Z" fill="{s["md"]}" opacity=".7"/>')
        nose=f'<path d="M-8 27 Q0 22 8 27 Q5 35 0 35 Q-5 35 -8 27 Z" fill="{K}"/><ellipse cx="-2" cy="27" rx="2.600" ry="1.300" fill="#fff" opacity=".5"/>'
        mouth={'smirk':f'<path d="M0 35 V39 M-8 40 Q-3 45 0 39 Q6 47 15 38" fill="none" stroke="{K}" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/><path d="M7 42.500 l2.500 5 2.500 -6z" fill="#fff"/>',
               'joy':f'<path d="M-11 38 Q0 36 11 38 Q9 52 0 52 Q-9 52 -11 38 Z" fill="{K}"/><path d="M-6 47 Q0 43 6 47 Q3 52 0 52 Q-3 52 -6 47Z" fill="{PK}"/>',
               'wink':f'<path d="M0 35 V39 M-10 39 Q-5 46 0 39 Q5 46 10 39" fill="none" stroke="{K}" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/>',
               'sad':f'<path d="M-8 44 Q0 37 8 44" fill="none" stroke="{K}" stroke-width="2.600" stroke-linecap="round"/>',
               'wow':f'<ellipse cx="0" cy="44" rx="5.500" ry="7" fill="{K}"/><ellipse cx="0" cy="47" rx="3" ry="3" fill="{PK}"/>',
               'fire':f'<path d="M-13 38 Q0 41 13 38 Q11 50 0 50 Q-11 50 -13 38Z" fill="{K}"/><path d="M-11 39 Q0 42 11 39 L10 43 Q0 46 -10 43Z" fill="#fff"/>'}[expr]
        tuft=f'<path d="M-9 -60 C-8 -72 -3 -76 0 -70 C3 -78 9 -74 9 -60 Z" fill="{s["c"]}"/>'
        if sp=='rabbit':
            mask=f'<ellipse cx="0" cy="40" rx="40" ry="26" fill="{s["m"]}"/>'; tuft=f'<path d="M-8 -60 C-7 -70 -2 -73 0 -68 C2 -74 8 -71 8 -60 Z" fill="{s["c"]}"/>'
            nose=f'<path d="M-7 27 Q0 23 7 27 Q4 34 0 34 Q-4 34 -7 27 Z" fill="#ff8fa3"/>'
            if expr in ('smirk','wink'): mouth+=f'<path d="M-4.500 42 h9 v6 q-4.500 3 -9 0z" fill="#fff" stroke="{s["d"]}" stroke-width="1"/>'
        if sp=='lynx':
            tuft+=f'<circle cx="-14" cy="-36" r="3.600" fill="{s["d"]}"/><circle cx="14" cy="-36" r="3.600" fill="{s["d"]}"/><circle cx="0" cy="-46" r="3.600" fill="{s["d"]}"/><circle cx="-30" cy="-44" r="3" fill="{s["d"]}"/><circle cx="30" cy="-44" r="3" fill="{s["d"]}"/>'
        if sp=='wolf': tuft+=f'<path d="M-16 -40 Q0 -20 16 -40 Q8 -52 0 -52 Q-8 -52 -16 -40Z" fill="{s["d"]}" opacity=".55"/>'
    eyes=eye(sp,-ex,expr,-1)+eye(sp,ex,expr,1)
    gl=(f'<path d="M-48 2 H-8 Q-6 2 -6 6 V16 Q-6 28 -20 28 H-34 Q-48 28 -48 14 Z" fill="{K}"/><path d="M8 2 H48 V14 Q48 28 34 28 H20 Q6 28 6 16 V6 Q6 2 8 2 Z" fill="{K}"/><path d="M-8 8 H8" stroke="{K}" stroke-width="4"/>'
        f'<path d="M-42 8 L-30 8 L-40 20 Z" fill="#fff" opacity=".22"/><path d="M14 8 L26 8 L16 20 Z" fill="#fff" opacity=".22"/><path d="M-48 4 H48" stroke="{L}" stroke-width="2.400"/>') if glasses else ''
    return f'''<clipPath id="{cid}"><path d="{HEADP[sp]}"/></clipPath><path d="{HEADP[sp]}" fill="{s["c"]}"/>
  <g clip-path="url(#{cid})"><path d="M30 -70 C70 -50 84 0 60 70 L110 70 L110 -70 Z" fill="{s["d"]}" opacity=".5"/><ellipse cx="-22" cy="-42" rx="34" ry="13" fill="{s["l"]}" opacity=".55" transform="rotate(-14 -22 -42)"/><ellipse cx="-26" cy="-30" rx="90" ry="70" fill="url(#hl)"/>{mask}</g>
  {tuft}<ellipse cx="-55" cy="34" rx="10" ry="6" fill="{PK}" opacity=".6"/><ellipse cx="55" cy="34" rx="10" ry="6" fill="{PK}" opacity=".6"/>
  {'' if glasses else brows}<g class="look"><g class="ey">{'' if glasses else eyes}</g></g>{nose}{mouth}{gl}{hat}'''
def tips(sp): return '<clipPath id="tp"><rect x="-120" y="-140" width="240" height="84"/></clipPath><g clip-path="url(#tp)">'+ears(sp)+'</g>'
def cap(): return f'<path d="M-64 -24 C-62 -62 -32 -76 0 -76 C32 -76 62 -62 64 -24 C40 -33 -40 -33 -64 -24 Z" fill="{K}"/><path d="M-12 -32 C26 -40 78 -32 96 -14 C99 -8 93 -6 88 -8 C58 -19 18 -19 -14 -17 Z" fill="{L}"/><path d="M-14 -17 C18 -19 58 -19 88 -8 C92 -6 97 -7 97 -11 C70 -24 20 -25 -13 -22Z" fill="{LD}"/><rect x="-10" y="-64" width="20" height="13" rx="4" fill="{L}"/>'
def hand(sp,ln,thumb=False):
    sp0=sp; sp='owl' if sp in BIRD else sp
    s=SP[sp0]; y=ln+3
    if sp=='owl':
        return f'<path d="M-10 {y-6} Q-12 {y+8} -6 {y+12} L-3 {y+6} L0 {y+14} L3 {y+6} L6 {y+12} Q12 {y+8} 10 {y-6}Z" fill="{s["c"]}"/><path d="M0 {y-6} Q10 {y} 10 {y-6}Z" fill="{s["d"]}" opacity=".6"/>'
    t = (f'<rect x="-5" y="{y-22}" width="10" height="18" rx="5" fill="{s["c"]}"/>' if thumb else f'<ellipse cx="-9" cy="{y-3}" rx="5" ry="6.500" fill="{s["c"]}"/>')
    return t+f'<circle cx="0" cy="{y}" r="10.500" fill="{s["c"]}"/><path d="M3 {y-9} A10.500 10.500 0 0 1 9 {y+5} Q5 {y} 3 {y-9}Z" fill="{s["d"]}" opacity=".55"/>'+('' if thumb else f'<path d="M-4 {y+5} q4 4 8 0" fill="none" stroke="{s["d"]}" stroke-width="2" stroke-linecap="round"/>')
def arm(sp,x,rot,col,dark,ln=30,thumb=False,cls='aL'):
    return f'<g transform="translate({x} 4)"><g class="{cls}"><g transform="rotate({rot})"><rect x="-9" y="-2" width="18" height="{ln}" rx="9" fill="{col}"{EDGE if col in ("#26292b","#2e3134") else ""}/><rect x="-9" y="{ln-12}" width="18" height="10" rx="5" fill="{dark}"/>{hand(sp,ln,thumb)}</g></g></g>'
def tail(sp):
    s=SP[sp]
    if sp in ('rabbit','lynx'): return ''
    if sp in BIRD: return f'<path d="M-30 30 L-48 52 L-34 50 L-36 60 L-22 50 Z" fill="{s["d"]}"/>'
    if sp=='wolf': return f'<path d="M-22 40 C-50 50 -72 40 -74 16 C-74 6 -66 2 -60 8 C-62 22 -48 30 -26 28 Z" fill="{s["c"]}"/><path d="M-74 16 C-74 6 -66 2 -60 8 C-61 14 -59 19 -55 23 C-64 26 -73 24 -74 16Z" fill="{s["d"]}"/>'
    return (f'<g transform="translate(-10 12) rotate(-8)"><path d="M-20 46 C-56 58 -86 38 -82 6 C-80 -8 -68 -14 -62 -6 C-70 14 -54 30 -24 32 Z" fill="{s["c"]}"/><path d="M-38 50 C-62 50 -82 32 -82 8 C-76 32 -56 42 -32 42Z" fill="{s["d"]}" opacity=".6"/>'
            f'<path d="M-82 6 C-80 -8 -68 -14 -62 -6 C-65 2 -65 10 -61 17 C-70 22 -81 18 -82 6 Z" fill="{s["m"]}"/></g>')
TOPS={'base':(W,WD),'hood':(L,LD),'jkt':('#26292b','#34383b'),'puf':('#ff5a3c','#d8401f'),'tee':('#2e3134','#3a3e41')}
EDGE=' stroke="#565c60" stroke-width="1.400"'
def body(sp,outfit='base',pose='wave',bot='jeans',shoe='white',bag=False):
    s=SP[sp]; top,td=TOPS[outfit]
    rot={'wave':-112,'idle':-12,'cheer':-112,'thumb':-100}[pose]; lrot={'wave':8,'idle':12,'cheer':112,'thumb':10}[pose]; ln=(58 if sp in BIRD else 50) if pose=='cheer' else 30
    bc,bd={'jeans':(J,JD),'cargo':('#3a3d36','#2a2c27'),'sweat':('#c9ccd1','#a9adb3')}[bot]
    sc,ss={'white':(W,L),'lime':(L,K),'black':('#3a3e41',L),'red':('#ff5a3c',W)}[shoe]
    if outfit=='base': extra=f'<path d="M-6 8 l11 11 M6.500 9.500 V20 H-4" fill="none" stroke="{K}" stroke-width="3.600" stroke-linecap="round" stroke-linejoin="round"/>'
    elif outfit=='tee': extra=f'<rect x="-9" y="6" width="18" height="18" rx="3" fill="{L}"/><path d="M-4 11 l8 8 M5 12 V19.500 H-2.500" fill="none" stroke="{K}" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round"/>'
    elif outfit=='hood': extra=f'<path d="M-22 -3 Q0 14 22 -3 Q24 4 18 8 Q0 18 -18 8 Q-24 4 -22 -3Z" fill="{LD}"/><rect x="-12" y="18" width="24" height="12" rx="6" fill="{LD}"/><path d="M-5 6 V16 M5 6 V16" stroke="{W}" stroke-width="2.400" stroke-linecap="round"/>'
    elif outfit=='puf': extra=f'<path d="M-31 8 H31 M-31 20 H31 M-30 31 H30" stroke="{td}" stroke-width="2.600"/><path d="M0 -8 V40" stroke="{W}" stroke-width="2.400"/><path d="M-12 -8 Q0 4 12 -8 L14 -2 Q0 10 -14 -2Z" fill="{td}"/>'
    else: extra=(f'<path d="M-10 -6 H10 L4 38 H-4 Z" fill="{W}"/><path d="M0 -6 V38" stroke="{L}" stroke-width="2.400"/><path d="M-30 29 H-5 M5 29 H30" stroke="{L}" stroke-width="5"/><rect x="12" y="6" width="11" height="11" rx="2" fill="{L}"/><path d="M15 9 l5 5 M20.500 10 V14.500 H16" fill="none" stroke="{K}" stroke-width="1.800"/><path d="M-14 -4 Q-12 4 0 6 Q12 4 14 -4" fill="none" stroke="#d9b24a" stroke-width="2.600" stroke-linecap="round"/>')
    chest = f'<path d="M-8 -9 Q-6 0 0 2 Q6 0 8 -9 Q0 -5 -8 -9Z" fill="{s["m"]}"/>' if outfit in ('base','tee') else ''
    pocket = f'<rect x="-27" y="44" width="10" height="12" rx="2.500" fill="{bd}"/><rect x="17" y="44" width="10" height="12" rx="2.500" fill="{bd}"/>' if bot=='cargo' else ''
    bagp = (f'<path d="M-26 -6 L24 34" stroke="{K}" stroke-width="4.500" stroke-linecap="round"/><rect x="14" y="26" width="24" height="19" rx="5" fill="{K}"/><rect x="14" y="26" width="24" height="7" rx="3.500" fill="#2c2f30"/><rect x="22" y="33" width="8" height="5" rx="1.500" fill="{L}"/>') if bag else ''
    def sh(x0,flip):
        tr = f' transform="translate({2*x0} 0) scale(-1 1)"' if flip else ''
        return (f'<g{tr}><path d="M{x0-19} 82 Q{x0-19} 66 {x0-1} 66 H{x0+12} Q{x0+18} 66 {x0+18} 73 V82 Q{x0+18} 87 {x0+13} 87 H{x0-14} Q{x0-19} 87 {x0-19} 82 Z" fill="{sc}"/>'
                f'<path d="M{x0-19} 80 H{x0+18} V82 Q{x0+18} 87 {x0+13} 87 H{x0-14} Q{x0-19} 87 {x0-19} 82 Z" fill="{ss}"/><path d="M{x0-8} 71 h9 M{x0-9} 75 h8" stroke="{ss}" stroke-width="2" stroke-linecap="round" opacity=".7"/></g>')
    return f'''<g class="tl">{tail(sp)}</g>
  <rect x="-25" y="28" width="22" height="42" rx="10" fill="{bc}"/><rect x="3" y="28" width="22" height="42" rx="10" fill="{bc}"/><rect x="14" y="28" width="11" height="42" rx="5.500" fill="{bd}" opacity=".6"/><path d="M-25 62 h22 M3 62 h22" stroke="{bd}" stroke-width="3"/>{pocket}
  {sh(-19,False)}{sh(19,True)}
  {'' if pose=='cheer' else arm(sp,-28,lrot,top,td,ln)}
  <path d="M-31 14 Q-31 -8 -12 -8 H12 Q31 -8 31 14 V26 Q31 40 17 40 H-17 Q-31 40 -31 26 Z" fill="{top}"{EDGE if outfit in ("jkt","tee") else ""}/><path d="M14 -8 Q31 -8 31 14 V26 Q31 40 17 40 H9 Q22 33 22 16 Q22 2 14 -8Z" fill="{td}" opacity=".8"/>
  <ellipse cx="0" cy="-5" rx="25" ry="8" fill="#000" opacity=".16"/>{extra}{chest}{bagp}{'' if pose=='cheer' else arm(sp,28,rot,top,td,ln,pose=='thumb','aR '+pose)}'''
def cheer_hands(sp,outfit):
    s=SP[sp]; top,td=TOPS[outfit]
    def one(sg):
        hand = (f'<path d="M-13 -10 Q-16 6 -8 12 L-4 4 L0 14 L4 4 L8 12 Q16 6 13 -10Z" fill="{s["c"]}" transform="rotate(180)"/>' if sp in BIRD
                else f'<circle r="14" fill="{s["c"]}"/><path d="M4 -12 A14 14 0 0 1 12 7 Q7 0 4 -12Z" fill="{s["d"]}" opacity=".55"/><path d="M-7 -3 h14 M-7 3 h14" stroke="{s["d"]}" stroke-width="2" stroke-linecap="round" opacity=".7"/>')
        return (f'<g transform="translate({sg*44} 80)"><g class="ch{"L" if sg<0 else "R"}"><path d="M0 0 Q{sg*22} -2 {sg*30} -24" fill="none" stroke="{top}" stroke-width="24" stroke-linecap="round"/>'
                f'<path d="M{sg*24} -12 L{sg*30} -24" fill="none" stroke="{td}" stroke-width="24" stroke-linecap="round"/><g transform="translate({sg*33} -40)">{hand}</g></g></g>')
    return one(-1)+one(1)
def beanie(): return f'<path d="M-66 -22 C-66 -66 -34 -84 0 -84 C34 -84 66 -66 66 -22 C40 -32 -40 -32 -66 -22 Z" fill="#ff5a3c"/><path d="M-68 -20 Q0 -44 68 -20 L66 -6 Q0 -30 -66 -6Z" fill="#d8401f"/><circle cx="0" cy="-88" r="11" fill="{W}"/>'
def fig(sp,x,y,s,outfit='base',pose='wave',tilt=-5,expr='smirk',withcap=False,glasses=False,bot='jeans',shoe='white',bag=False,glow=True):
    hat=(beanie() if withcap=='beanie' else cap()) if withcap else ''
    return (f'<g transform="translate({x} {y}) scale({s})">'+(f'<ellipse cx="0" cy="178" rx="92" ry="14" fill="{L}" opacity=".10"/>' if glow else '')+f'<ellipse cx="0" cy="178" rx="62" ry="9" fill="#000" opacity=".45"/><g class="bdg"><g transform="translate(0 64) scale(1.3)">{body(sp,outfit,pose,bot,shoe,bag)}</g></g>'
            f'<g class="hdg"><g transform="rotate({tilt})">{ears(sp,expr)}{head(sp,expr,hat,glasses)}{tips(sp) if withcap else ""}</g></g>'+(cheer_hands(sp,outfit) if pose=='cheer' else '')+'</g>')
def hd(sp,x,y,s,expr): return f'<g transform="translate({x} {y}) scale({s})">{ears(sp,expr)}{head(sp,expr)}</g>'

def box(x,y,w,h,lab,top=False,fill='#1d2020',tc='#8a8f8c'): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{fill}"/>'+(f'<rect x="{x}" y="{y}" width="{w}" height="6" fill="{L}"/>' if top else '')+f'<text x="{x+20}" y="{y+h-18}" fill="{tc}">{lab}</text>'
EX=['smirk','joy','wink','wow','fire','sad']
rows=''.join(hd(sp,112+i*92,840+j*104,.42,e) for j,sp in enumerate(['fox','wolf','owl']) for i,e in enumerate(EX))
svg=f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 1180" width="1200" height="1180"><rect width="1200" height="1180" fill="#111412"/><defs><radialGradient id="hl" cx=".35" cy=".3" r=".65"><stop offset="0" stop-color="#fff" stop-opacity=".32"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
<g font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="13" letter-spacing="2">
{box(40,40,360,520,'LISICA · SNALAŽLJIVA',True)}{box(420,40,360,520,'VUK · VOĐA ČOPORA',True)}{box(800,40,360,520,'SOVA · STRPLJIVI LOVAC',True)}
{box(40,580,560,170,'ISTA LISICA, DRUGA ODEĆA')}{box(620,580,260,170,'NA LIMETI',False,L,'#3d4a12')}{box(900,580,260,170,'NA SVETLOM',False,'#f1f1ec','#6d6f6a')}
{box(40,770,600,370,'IZRAZI · STAV · SREĆA · NAMIG · ČUĐENJE · BORBA · TUGA')}{box(660,770,500,370,'POBEDA · MALE VELIČINE')}</g>
{fig('fox',220,215,1.22,'base','thumb',-5,'smirk',False,False,'jeans','white')}
{fig('wolf',600,215,1.22,'jkt','idle',4,'fire',False,False,'cargo','black',False)}
{fig('owl',980,215,1.22,'hood','wave',-3,'wink',True,False,'sweat','lime')}
{fig('fox',110,636,.38,'puf','idle',3,'joy','beanie',False,'cargo','black',False,False)}{fig('fox',230,636,.38,'tee','idle',-3,'smirk',True,False,'sweat','red',True,False)}{fig('fox',350,636,.38,'jkt','idle',2,'smirk',False,True,'jeans','lime',False,False)}{fig('fox',470,636,.38,'hood','thumb',-2,'wink',False,False,'cargo','white',True,False)}
{fig('wolf',705,636,.38,'base','idle',-3,'smirk',False,False,'jeans','white',False,False)}{fig('owl',805,636,.38,'tee','idle',3,'joy',False,False,'cargo','black',False,False)}
{fig('fox',985,636,.38,'jkt','idle',-3,'smirk',False,False,'cargo','black',False,False)}{fig('owl',1085,636,.38,'puf','idle',3,'wink',False,False,'jeans','white',False,False)}
{rows}
{fig('fox',760,880,.6,'base','cheer',0,'joy')}{fig('wolf',900,880,.6,'hood','cheer',0,'joy',True)}{fig('owl',1040,880,.6,'puf','cheer',0,'joy','beanie')}
<rect x="700" y="1040" width="64" height="64" fill="{L}"/>{hd('fox',732,1077,.31,'smirk')}<rect x="784" y="1040" width="64" height="64" fill="{L}"/>{hd('wolf',816,1077,.31,'smirk')}<rect x="868" y="1040" width="64" height="64" fill="{L}"/>{hd('owl',900,1075,.31,'smirk')}
<rect x="962" y="1056" width="36" height="36" fill="{L}"/>{hd('fox',980,1077,.175,'smirk')}<rect x="1010" y="1056" width="36" height="36" fill="{L}"/>{hd('wolf',1028,1077,.175,'smirk')}<rect x="1058" y="1056" width="36" height="36" fill="{L}"/>{hd('owl',1076,1076,.175,'smirk')}
</svg>'''
open('standard.svg','w').write(svg)
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1200,'height':1180}); pg.set_content('<body style="margin:0">'+svg); pg.screenshot(path='likovi-standard.png'); b.close()


DEFS='<defs><radialGradient id="hl" cx=".35" cy=".3" r=".65"><stop offset="0" stop-color="#fff" stop-opacity=".32"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>'
GL=f'<path d="M-48 2 H-8 Q-6 2 -6 6 V16 Q-6 28 -20 28 H-34 Q-48 28 -48 14 Z" fill="{K}"/><path d="M8 2 H48 V14 Q48 28 34 28 H20 Q6 28 6 16 V6 Q6 2 8 2 Z" fill="{K}"/><path d="M-8 8 H8" stroke="{K}" stroke-width="4"/><path d="M-42 8 L-30 8 L-40 20 Z" fill="#fff" opacity=".22"/><path d="M14 8 L26 8 L16 20 Z" fill="#fff" opacity=".22"/><path d="M-48 4 H48" stroke="{L}" stroke-width="2.400"/>'
OUT=[('base','jeans','white',False,None,False,'OSNOVNO'),('hood','sweat','lime',False,'cap',False,'DUKS + KAPA'),('jkt','cargo','black',False,None,True,'JAKNA + NAOČARE'),('puf','jeans','red',True,'beanie',False,'ZIMSKO')]
EXL=['STAV','SREĆA','NAMIG','ČUĐENJE','BORBA','TUGA']
def live(sp,name,pose,tilt,o0,e0):
    bodies=''.join(f'<g data-o="{i}" data-p="0">{body(sp,o[0],pose,o[1],o[2],o[3])}</g><g data-o="{i}" data-p="1">{body(sp,o[0],"cheer",o[1],o[2],o[3])}</g>' for i,o in enumerate(OUT))
    heads=''.join(f'<g data-e="{i}">{ears(sp,e)}{head(sp,e)}</g>' for i,e in enumerate(EX))
    chs=''.join(f'<g data-o="{i}" data-p="1">{cheer_hands(sp,o[0])}</g>' for i,o in enumerate(OUT))
    hats=''.join(f'<g data-h="{i}">{(GL if o[5] else "")}{(cap() if o[4]=="cap" else beanie() if o[4]=="beanie" else "")}{tips(sp) if o[4] else ""}</g>' for i,o in enumerate(OUT))
    svg=(f'<svg viewBox="-150 -172 300 377" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="{name}">{DEFS}<ellipse cx="0" cy="178" rx="92" ry="14" fill="{L}" opacity=".10"/><ellipse class="shd" cx="0" cy="178" rx="62" ry="9" fill="#000" opacity=".45"/>'
         f'<g class="jmp"><g class="bdg"><g transform="translate(0 64) scale(1.3)">{bodies}</g></g><g class="hdg"><g transform="rotate({tilt})">{heads}{hats}</g></g>{chs}</g></svg>')
    return f'<section class="c" data-o="{o0}" data-e="{e0}"><button class="st" aria-label="{name}: tapni za pobedu">{svg}<i></i><i></i><i></i><i></i><i></i><i></i></button><h2>{name}</h2><p class="lab"></p><div class="bt"><button data-a="e">IZRAZ</button><button data-a="o">ODEĆA</button></div></section>'
CSS="""<style>*{box-sizing:border-box}body{margin:0;background:#111412;font-family:Arial,Helvetica,sans-serif;color:#8a8f8c;-webkit-tap-highlight-color:transparent}
h1{font-size:13px;letter-spacing:2px;color:#e9ece6;margin:0 auto;max-width:984px;padding:16px 12px 0}h1 b{color:#c8ff2e}
.w{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;max-width:984px;margin:0 auto;padding:12px}
.c{background:#1d2020;border-top:6px solid #c8ff2e;padding:8px 12px 12px;text-align:center}
.st{display:block;position:relative;width:100%;padding:0;border:0;background:none;cursor:pointer;overflow:hidden}
.st svg{display:block;width:100%;height:auto;max-width:300px;margin:0 auto}
h2{margin:4px 0 2px;font-size:14px;letter-spacing:3px;color:#e9ece6}.lab{margin:0 0 10px;font-size:10px;font-weight:700;letter-spacing:1.500px;height:12px;white-space:nowrap}
.bt{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.bt button{height:44px;border:1px solid #484a4e;background:#111412;color:#e9ece6;font:700 12px Arial,Helvetica,sans-serif;letter-spacing:2px;cursor:pointer}
.bt button:active{background:#c8ff2e;color:#111412;border-color:#c8ff2e}
@media (max-width:640px){.w{grid-template-columns:minmax(0,1fr)}.st svg{max-width:250px}}
[data-o] [data-o],[data-e] [data-e],[data-h]{display:none}
.c[data-o="0"] [data-o="0"][data-p="0"],.c[data-o="1"] [data-o="1"][data-p="0"],.c[data-o="2"] [data-o="2"][data-p="0"],.c[data-o="3"] [data-o="3"][data-p="0"]{display:inline}
.c.jump[data-o="0"] [data-o="0"][data-p="0"],.c.jump[data-o="1"] [data-o="1"][data-p="0"],.c.jump[data-o="2"] [data-o="2"][data-p="0"],.c.jump[data-o="3"] [data-o="3"][data-p="0"]{display:none}
.c.jump[data-o="0"] [data-o="0"][data-p="1"],.c.jump[data-o="1"] [data-o="1"][data-p="1"],.c.jump[data-o="2"] [data-o="2"][data-p="1"],.c.jump[data-o="3"] [data-o="3"][data-p="1"]{display:inline}
.c[data-o="0"] [data-h="0"],.c[data-o="1"] [data-h="1"],.c[data-o="2"] [data-h="2"],.c[data-o="3"] [data-h="3"]{display:inline}
.c[data-e="0"] [data-e="0"],.c[data-e="1"] [data-e="1"],.c[data-e="2"] [data-e="2"],.c[data-e="3"] [data-e="3"],.c[data-e="4"] [data-e="4"],.c[data-e="5"] [data-e="5"]{display:inline}
.c.jump [data-e]{display:none!important}.c.jump [data-e="1"]{display:inline!important}
.hdg,.bdg,.tl,.ey,.earL,.earR,.jmp,.shd{transform-box:fill-box}
.hdg{animation:bob 3.2s ease-in-out infinite;transform-origin:50% 100%}
.bdg{animation:br 3.2s ease-in-out infinite;transform-origin:50% 100%}
.tl{animation:wag 1.6s ease-in-out infinite;transform-origin:100% 100%}
.ey{animation:bl 4.4s infinite;transform-origin:50% 60%}
.earL{animation:tw 5.5s infinite;transform-origin:70% 100%}.earR{animation:tw 5.5s 2.1s infinite;transform-origin:30% 100%}
.aL{animation:sw 3.2s ease-in-out infinite}.aR{animation:sw 3.2s ease-in-out infinite reverse}.aR.wave{animation:wv .7s ease-in-out infinite}.aR.thumb{animation:wv 1.4s ease-in-out infinite}.chL{animation:wv .3s ease-in-out infinite}.chR{animation:wv .3s ease-in-out infinite reverse}
.look{transition:transform .18s ease-out}
.c:nth-child(2) .hdg,.c:nth-child(2) .bdg{animation-delay:-1.1s}.c:nth-child(3) .hdg,.c:nth-child(3) .bdg{animation-delay:-2s}.c:nth-child(2) .ey{animation-delay:-1.7s}.c:nth-child(3) .ey{animation-delay:-3s}
.c.jump .jmp{animation:hop .85s cubic-bezier(.3,.7,.4,1);transform-origin:50% 100%}.c.jump .shd{animation:shd .85s;transform-origin:50% 50%}
.st i{position:absolute;left:50%;top:55%;width:9px;height:9px;background:#c8ff2e;opacity:0;pointer-events:none}
.st i:nth-child(odd){background:#fff6ea}.st i:nth-of-type(3){background:#ff7a2e}
.c.jump .st i{animation:cf .85s ease-out}
.st i:nth-of-type(1){--x:-110px;--y:-120px}.st i:nth-of-type(2){--x:105px;--y:-130px}.st i:nth-of-type(3){--x:-70px;--y:-170px}.st i:nth-of-type(4){--x:75px;--y:-165px}.st i:nth-of-type(5){--x:-130px;--y:-60px}.st i:nth-of-type(6){--x:128px;--y:-70px}
@keyframes bob{0%,100%{transform:translateY(0) rotate(0)}50%{transform:translateY(3px) rotate(1.500deg)}}
@keyframes br{0%,100%{transform:scale(1,1)}50%{transform:scale(1.015,.985)}}
@keyframes wag{0%,100%{transform:rotate(-5deg)}50%{transform:rotate(7deg)}}
@keyframes bl{0%,93%,100%{transform:scaleY(1)}96%{transform:scaleY(.08)}}
@keyframes tw{0%,90%,100%{transform:rotate(0)}94%{transform:rotate(-9deg)}}
@keyframes sw{0%,100%{transform:rotate(-2deg)}50%{transform:rotate(3deg)}}
@keyframes wv{0%,100%{transform:rotate(-9deg)}50%{transform:rotate(9deg)}}
@keyframes hop{0%{transform:translateY(0) scale(1,1)}15%{transform:translateY(0) scale(1.06,.9)}45%{transform:translateY(-34px) scale(.97,1.05)}75%{transform:translateY(0) scale(1.05,.93)}100%{transform:translateY(0) scale(1,1)}}
@keyframes shd{0%,100%{transform:scale(1)}45%{transform:scale(.7)}}
@keyframes cf{0%{opacity:1;transform:translate(0,0) rotate(0)}100%{opacity:0;transform:translate(var(--x),var(--y)) rotate(200deg)}}
@media (prefers-reduced-motion:reduce){svg *,.st i{animation:none!important}}</style>"""
JS="""<script>(function(){var EX=%s,OU=%s;
document.querySelectorAll('.c').forEach(function(c){var lab=c.querySelector('.lab'),t;
function show(){lab.textContent=EX[+c.dataset.e]+' · '+OU[+c.dataset.o];}
c.querySelector('.st').addEventListener('click',function(){clearTimeout(t);c.classList.remove('jump');void c.offsetWidth;c.classList.add('jump');t=setTimeout(function(){c.classList.remove('jump');},870);});
c.querySelectorAll('.bt button').forEach(function(b){b.addEventListener('click',function(){var k=b.dataset.a,n=k==='e'?EX.length:OU.length;c.dataset[k]=(+c.dataset[k]+1)%%n;show();});});show();});
function look(x,y){document.querySelectorAll('.c').forEach(function(c){var r=c.querySelector('svg').getBoundingClientRect(),dx=(x-(r.left+r.width/2))/r.width,dy=(y-(r.top+r.height*.35))/r.height;dx=Math.max(-1,Math.min(1,dx));dy=Math.max(-1,Math.min(1,dy));c.querySelectorAll('.look').forEach(function(g){g.style.transform='translate('+(dx*3).toFixed(1)+'px,'+(dy*2.5).toFixed(1)+'px)';});});}
addEventListener('pointermove',function(e){look(e.clientX,e.clientY);},{passive:true});addEventListener('pointerdown',function(e){look(e.clientX,e.clientY);},{passive:true});})();</script>""" % (str(EXL).replace("'",'"'), str([o[6] for o in OUT]).replace("'",'"'))
html='<!doctype html><html lang="sr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>ULOV likovi</title>'+CSS+'<h1><b>ULOV</b> · LIKOVI · tapni lika za pobedu</h1><div class="w">'+live('fox','LISICA','thumb',-5,0,0)+live('wolf','VUK','idle',4,2,4)+live('owl','SOVA','wave',-3,1,2)+'</div>'+JS+'</html>'
open('likovi-uzivo.html','w').write(html)
import os; print('kb',os.path.getsize('likovi-uzivo.html')//1024)
with sync_playwright() as p:
    b=p.chromium.launch()
    for w,h in ((390,844),(1440,900)):
        pg=b.new_page(viewport={'width':w,'height':h}); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); pg.set_content(html); pg.wait_for_timeout(500)
        print(w,'ov',pg.evaluate("document.documentElement.scrollWidth>innerWidth"),'cut',pg.evaluate("[...document.querySelectorAll('.lab,h2,.bt button')].filter(e=>e.scrollWidth>e.clientWidth+1).length"),
              'cards',pg.evaluate("[...document.querySelectorAll('.c')].map(e=>{const r=e.getBoundingClientRect();return Math.round(r.left)+'-'+Math.round(r.right)+'x'+Math.round(r.height)})"),
              'btn',pg.evaluate("[...document.querySelectorAll('.bt button')].map(e=>Math.round(e.getBoundingClientRect().width))"))
        pg.click('.c:nth-child(1) [data-a=o]'); pg.click('.c:nth-child(1) [data-a=o]'); pg.click('.c:nth-child(2) [data-a=e]'); pg.click('.c:nth-child(3) [data-a=o]'); pg.click('.c:nth-child(3) [data-a=o]')
        pg.click('.c:nth-child(2) .st'); pg.wait_for_timeout(380); pg.screenshot(path=f'uzivo-{w}.png'); print(' labels',pg.evaluate("[...document.querySelectorAll('.lab')].map(e=>e.textContent)"),errs); pg.close()
    b.close()
