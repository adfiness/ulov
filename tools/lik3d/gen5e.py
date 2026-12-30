import sys, json; sys.path.insert(0,'/home/claude/lik2')
src=open('/home/claude/lik2/standard.py').read(); src=src[:src.index("def box(")]
exec(src)

DEFS='<defs><radialGradient id="hl" cx=".35" cy=".3" r=".65"><stop offset="0" stop-color="#fff" stop-opacity=".25"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>'
def tex(vb,inner,bg=None):
    x,y,w,h=vb; k=6
    return dict(vb=vb, svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x} {y} {w} {h}" width="{w*k}" height="{h*k}">{DEFS}'+(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{bg}"/>' if bg else '')+inner+'</svg>')
HEADVB=(-92,-68,184,134)
LOOK={'fox':('base','jeans','white'),'wolf':('jkt','cargo','black'),'owl':('hood','sweat','lime')}
BOTC={'jeans':J,'cargo':'#3a3d36','sweat':'#c9ccd1'}
import re as _re2
def part(sp):
    s=SP[sp]; c=s['c']; top,bot,shoe=LOOK[sp]
    def headtex(e,blink=False):
        h=head(sp,e)
        h=_re2.sub(r'<g class="look"><g class="ey">.*?</g></g>','',h,flags=_re2.S)
        if False: h=_re2.sub(r'<g class="look"><g class="ey">.*?</g></g>', f'<path d="M-39 15 Q-28 22 -17 15 M17 15 Q28 22 39 15" fill="none" stroke="{K}" stroke-width="5" stroke-linecap="round"/>', h, flags=_re2.S)
        h=h; h=h[h.index('</clipPath>')+11:].replace('<g clip-path="url(#h%d)">'%N[0],'<g>')
        import re as _re; h=_re.sub(r'<path d="M30 -70 C70 -50 84 0 60 70 L110 70 L110 -70 Z"[^>]*/>','',h); h=_re.sub(r'<path d="M40 30 C60 30 76 26 92 30 L92 70 L20 70 C44 62 52 44 40 30Z"[^>]*/>','',h)
        return tex(HEADVB,h,c)
    if sp=='owl':
        eard='M-66 -24 C-78 -52 -70 -74 -58 -82 C-44 -72 -32 -62 -26 -50 Z'; evb=(-80,-86,58,66); ec=s['d']
        earin=f'<path d="M-60 -34 C-66 -52 -62 -64 -56 -70 C-48 -62 -40 -56 -36 -48Z" fill="{s["l"]}"/>'
        taild='M-30 30 L-50 54 L-34 50 L-36 62 L-20 50 Z'; tvb=(-52,28,34,36); tin=''; tbg=s['d']
    else:
        h=-104 if sp=='wolf' else -100
        eard=f'M-60 -28 C-74 -70 -62 {h+4} -50 {h} C-34 {h+8} -16 -72 -10 -50 Z'; evb=(-76,h-4,70,-24-(h-4)); ec=c
        earin=(f'<path d="M-53 -42 C-60 -68 -55 -83 -49 -86 C-39 -80 -29 -67 -25 -54 Z" fill="{s["inner"]}"/><path d="M-46 -50 C-48 -60 -44 -66 -40 -62 C-36 -58 -33 -54 -32 -50 Z" fill="{PK}" opacity=".85"/>')
        if sp=='fox':
            taild='M-20 46 C-56 58 -86 38 -82 6 C-80 -8 -68 -14 -62 -6 C-70 14 -54 30 -24 32 Z'; tvb=(-90,-20,76,84)
            tin=f'<path d="M-38 50 C-62 50 -82 32 -82 8 C-76 32 -56 42 -32 42Z" fill="{s["d"]}" opacity=".6"/><path d="M-96 2 L-96 -30 H-56 C-60 -8 -62 0 -64 8 C-74 12 -88 10 -96 2Z" fill="{s["m"]}"/>'
        else:
            taild='M-22 40 C-50 50 -72 40 -74 16 C-74 6 -66 2 -60 8 C-62 22 -48 30 -26 28 Z'; tvb=(-80,-4,64,60)
            tin=f'<path d="M-84 14 L-84 -6 H-56 C-60 8 -60 14 -58 20 C-66 24 -78 22 -84 14Z" fill="{s["d"]}"/>'
        tbg=c
    import re as _re
    bd=body(sp,top,'cheer',bot,shoe,False); bd=_re.sub(r'<path d="M14 -8 Q31 -8 31 14 V26 Q31 40 17 40 H9 Q22 33 22 16 Q22 2 14 -8Z"[^>]*/>','',bd); bd=bd[bd.index('<rect x="-25" y="28"'):]     # bez repa
    fits=[]
    for (ft,fb,fs,fh) in [(top,bot,shoe,None),('hood','sweat','lime','cap'),('jkt','cargo','black','gl'),('puf','jeans','red','beanie')]:
        b2=body(sp,ft,'cheer',fb,fs,False); b2=_re.sub(r'<path d="M14 -8 Q31 -8 31 14 V26 Q31 40 17 40 H9 Q22 33 22 16 Q22 2 14 -8Z"[^>]*/>','',b2); b2=b2[b2.index('<rect x="-25" y="28"'):]
        fits.append(dict(torsob=tex((-31,-8,62,48),f'<g transform="translate(7.500 9.500) scale(-.75 .75)"><rect width="20" height="20" rx="4" fill="{L}"/><path d="M6 6 l8 8 M14.500 7.500 V14.500 H7.500" fill="none" stroke="{K}" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/></g>',TOPS[ft][0]), shc={'white':W,'lime':L,'black':'#3a3e41','red':'#ff5a3c'}[fs], sol={'white':L,'lime':K,'black':L,'red':W}[fs], top=TOPS[ft][0], bot=BOTC[fb], hat=fh, torso=tex((-31,-8,62,48),b2,TOPS[ft][0]), shoe=tex((-38,66,37,21),b2,{'white':W,'lime':L,'black':'#3a3e41','red':'#ff5a3c'}[fs])))
    return dict(fits=fits, col=c, dark=s['d'], top=TOPS[top][0], bot=BOTC[bot], sp=sp,
        head=dict(d=HEADP[sp], tb=tex(HEADVB,f'<ellipse cx="-22" cy="-42" rx="34" ry="13" fill="{s["l"]}" opacity=".55" transform="rotate(-14 -22 -42)"/><ellipse cx="-26" cy="-30" rx="90" ry="70" fill="url(#hl)"/>'+(f'<path d="M-92 26 C-60 20 -40 24 0 24 C40 24 60 20 92 26 L92 70 L-92 70 Z" fill="{s["m"]}"/>' if sp!='owl' else f'<path d="M-92 44 Q0 30 92 44 L92 70 L-92 70Z" fill="{s["m"]}"/>'),c), t7=headtex('smirk',True), t=headtex('smirk'), t2=headtex('joy'), t3=headtex('wink'), t4=headtex('wow'), t5=headtex('fire'), t6=headtex('sad')),
        ear=dict(d=eard, t=tex(evb,earin,ec)), torso=dict(d='M-31 14 Q-31 -8 -12 -8 H12 Q31 -8 31 14 V26 Q31 40 17 40 H-17 Q-31 40 -31 26 Z', t=tex((-31,-8,62,48),bd,TOPS[top][0])),
        shoe=dict(d='M-38 82 Q-38 66 -20 66 H-7 Q-1 66 -1 73 V82 Q-1 87 -6 87 H-33 Q-38 87 -38 82 Z', t=tex((-38,66,37,21),bd,W)),
        pear=dict(d='M-22 -8 Q0 -13 22 -8 Q41 14 39 33 Q33 51 0 51 Q-33 51 -39 33 Q-41 14 -22 -8 Z',
            t=tex((-42,-14,84,68),f'<path d="M-9 -13 Q-7 -4 0 -2 Q7 -4 9 -13 Q0 -8 -9 -13Z" fill="{s["m"]}"/><path d="M-7 3 l12 12 M6.500 4.500 V16 H-5" fill="none" stroke="{K}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',W),
            tb=tex((-42,-14,84,68),f'<g transform="translate(8 2) scale(-.8 .8)"><rect width="20" height="20" rx="4" fill="{L}"/><path d="M6 6 l8 8 M14.500 7.500 V14.500 H7.500" fill="none" stroke="{K}" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/></g>',W)),
        tail=dict(d=taild, t=tex(tvb,tin,tbg)), tag=dict(d='', t=tex((0,0,20,20),f'<rect width="20" height="20" rx="4" fill="{L}"/><path d="M6 6 l8 8 M14.500 7.500 V14.500 H7.500" fill="none" stroke="{K}" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/>')))
P={k:part(k) for k in ('fox',)}
JS=r'''
(function(){
THREE.ColorManagement.legacyMode=false;
var T=THREE, ALL=__P__, ORD=['fox'], NAMES={fox:'LISICA',wolf:'VUK',owl:'SOVA'}, cur=0, P=ALL.fox, cv=document.getElementById('cv'), R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,preserveDrawingBuffer:true});
R.setPixelRatio(Math.min(devicePixelRatio||1,2)); R.outputEncoding=T.sRGBEncoding; 
var S=new T.Scene(), C=new T.PerspectiveCamera(24,1,1,4000); 
S.add(new T.AmbientLight(0xffffff,.42));
var key=new T.DirectionalLight(0xffffff,.5); key.position.set(-220,320,420); S.add(key);
var rim=new T.DirectionalLight(0xc8ff2e,.3); rim.position.set(300,120,-260); S.add(rim);
function shape(d){var sh=new T.Shape(),tk=d.match(/[MCQHVLZ]|-?\d*\.?\d+/g),i=0,x=0,y=0,c; function n(){return parseFloat(tk[i++]);}
  while(i<tk.length){var t=tk[i]; if(/[MCQHVLZ]/.test(t)){c=t;i++;}
    if(c==='M'){x=n();y=n();sh.moveTo(x,-y);c='L';} else if(c==='L'){x=n();y=n();sh.lineTo(x,-y);} else if(c==='H'){x=n();sh.lineTo(x,-y);} else if(c==='V'){y=n();sh.lineTo(x,-y);}
    else if(c==='C'){var a=n(),b=n(),e=n(),f=n();x=n();y=n();sh.bezierCurveTo(a,-b,e,-f,x,-y);} else if(c==='Q'){var a2=n(),b2=n();x=n();y=n();sh.quadraticCurveTo(a2,-b2,x,-y);} else if(c==='Z'){sh.closePath();}}
  return sh;}
function puff(sh,depth,bev,vb,mat,bz){var bs=bz||bev; var g=new T.ExtrudeGeometry(sh,{depth:depth,bevelEnabled:true,bevelThickness:bev,bevelSize:bs,bevelOffset:-bs,bevelSegments:12,curveSegments:28});
  g.translate(0,0,-depth/2); if(vb){var p=g.attributes.position,uv=g.attributes.uv; for(var i=0;i<p.count;i++){uv.setXY(i,(p.getX(i)-vb[0])/vb[2],1-((-p.getY(i))-vb[1])/vb[3]);} uv.needsUpdate=true;}
  var m=new T.Mesh(g,mat); m.castShadow=true; return m;}
function mat(c){var k=new T.Color(c);return new T.MeshStandardMaterial({color:k.clone().multiplyScalar(.54),emissive:k,emissiveIntensity:.8,roughness:1});}
function rr(x,y,w,h,r){var s=new T.Shape(); s.moveTo(x+r,-y); s.lineTo(x+w-r,-y); s.quadraticCurveTo(x+w,-y,x+w,-y-r); s.lineTo(x+w,-y-h+r); s.quadraticCurveTo(x+w,-y-h,x+w-r,-y-h); s.lineTo(x+r,-y-h); s.quadraticCurveTo(x,-y-h,x,-y-h+r); s.lineTo(x,-y-r); s.quadraticCurveTo(x,-y,x+r,-y); return s;}
function ell(rx,ry,rz,cx,cy,mat,vb,cheek){var g=new T.SphereGeometry(1,72,56),p=g.attributes.position,uv=g.attributes.uv;
  for(var i=0;i<p.count;i++){var x=p.getX(i),y=p.getY(i),z=p.getZ(i); var k=cheek&&y<0?1+cheek*Math.sin(Math.min(1,-y*1.6)*Math.PI):1; var X=x*rx*k+cx,Y=y*ry-cy,Z=z*rz; p.setXYZ(i,X,Y,Z);
    if(z<-.35) uv.setXY(i,.5,.96); else uv.setXY(i,(X-vb[0])/vb[2],1-((-Y)-vb[1])/vb[3]);}
  g.computeVertexNormals(); var m=new T.Mesh(g,mat); return m;}
function star(d,cx,cy,rz,mat,vb,matB,zf){var pts=shape(d).getPoints(60),N=720,tab=new Float32Array(N),i; 
  for(i=0;i<pts.length;i++){var a=pts[i],b=pts[(i+1)%pts.length]; for(var k=0;k<24;k++){var x=a.x+(b.x-a.x)*k/24-cx,y=a.y+(b.y-a.y)*k/24-cy,an=Math.atan2(y,x),id=Math.round((an+Math.PI)/(2*Math.PI)*N)%N,r=Math.sqrt(x*x+y*y); if(r>tab[id])tab[id]=r;}}
  for(var pass=0;pass<3;pass++)for(i=0;i<N;i++){if(!tab[i]){var l=i,r2=i;while(!tab[(l+N)%N])l--;while(!tab[r2%N])r2++;tab[i]=(tab[(l+N)%N]+tab[r2%N])/2;}}
  var g=new T.SphereGeometry(1,128,72),p=g.attributes.position,uv=g.attributes.uv;
  for(i=0;i<p.count;i++){var X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),rho=Math.sqrt(X*X+Y*Y),th=Math.atan2(Y,X),f=(th+Math.PI)/(2*Math.PI)*N,i0=Math.floor(f)%N,i1=(i0+1)%N,fr=f-Math.floor(f),R0=tab[i0]*(1-fr)+tab[i1]*fr;
    // ivica siluete je ostra samo na obodu; ka prednjoj strani se stapa u glatku kupolu
    var sm=0,cnt=0; for(var q=-18;q<=18;q++){sm+=tab[(i0+q+N)%N];cnt++;} var Rs=sm/cnt, w=Math.pow(rho,9), RR=Rs+(R0-Rs)*w;
    var x2=Math.cos(th)*rho*RR+cx,y2=Math.sin(th)*rho*RR+cy; p.setXYZ(i,x2,y2,Z*rz*((zf&&Z>0)?zf:1));
    var uu=(x2-vb[0])/vb[2],vv=1-((-y2)-vb[1])/vb[3]; uv.setXY(i,uu,vv);}
  var ix=g.index.array,fa=[],ba=[]; for(i=0;i<ix.length;i+=3){var zz=p.getZ(ix[i])+p.getZ(ix[i+1])+p.getZ(ix[i+2]); (zz>=-.001?fa:ba).push(ix[i],ix[i+1],ix[i+2]);}
  g.setIndex(fa.concat(ba)); g.clearGroups(); g.addGroup(0,fa.length,0); g.addGroup(fa.length,ba.length,1); g.computeVertexNormals(); return new T.Mesh(g,[mat,matB||mat]);}
function tube(pts,rad,colA,colB,split){var cv3=new T.CatmullRomCurve3(pts),NS=48,NR=18,pos=[],col=[],idx=[],fr=cv3.computeFrenetFrames(NS,false),cA=new T.Color(colA),cB=new T.Color(colB);
  for(var i=0;i<=NS;i++){var t=i/NS,c=cv3.getPointAt(t),r=rad(t),n=fr.normals[i],bn=fr.binormals[i],k=t>split?cB:cA,m=Math.max(0,Math.min(1,(t-split)*30+.5)); var kk=cA.clone().lerp(cB,m);
    for(var j=0;j<NR;j++){var a=j/NR*Math.PI*2,cx=Math.cos(a)*r,sy=Math.sin(a)*r; pos.push(c.x+n.x*cx+bn.x*sy,c.y+n.y*cx+bn.y*sy,c.z+n.z*cx+bn.z*sy); col.push(kk.r,kk.g,kk.b);}}
  for(i=0;i<NS;i++)for(j=0;j<NR;j++){var a0=i*NR+j,a1=i*NR+(j+1)%NR,b0=a0+NR,b1=a1+NR; idx.push(a0,b0,a1,a1,b0,b1);}
  var g=new T.BufferGeometry(); g.setAttribute('position',new T.Float32BufferAttribute(pos,3)); g.setAttribute('color',new T.Float32BufferAttribute(col,3)); g.setIndex(idx); g.computeVertexNormals();
  return new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,color:0x8a8a8a,emissive:0xffffff,emissiveIntensity:.0,roughness:1}));}
function circ(r){var s=new T.Shape(); s.absarc(0,0,r,0,Math.PI*2,false); return s;}
var TX={}, todo=[]; ORD.forEach(function(sp){['head','ear','torso','shoe','tail','tag','pear'].forEach(function(k){['t','t2','t3','t4','t5','t6','t7','tb'].forEach(function(tt){ if(ALL[sp][k][tt]) todo.push([sp+k+tt,ALL[sp][k][tt]]); });}); ALL[sp].fits.forEach(function(f,i){todo.push([sp+'fit'+i+'torso',f.torso]);todo.push([sp+'fit'+i+'torsob',f.torsob]);todo.push([sp+'fit'+i+'shoe',f.shoe]);});});
var left=todo.length; todo.forEach(function(e){var im=new Image(); im.onload=function(){var c=document.createElement('canvas'); c.width=im.width; c.height=im.height; c.getContext('2d').drawImage(im,0,0); var t=new T.CanvasTexture(c); t.encoding=T.sRGBEncoding; t.anisotropy=8; TX[e[0]]=t; if(--left===0) build();}; im.onerror=function(){console.error('tekstura nije ucitana: '+e[0]); if(--left===0) build();}; im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(e[1].svg);});
function tm(k){k=P.sp+k;return new T.MeshStandardMaterial({map:TX[k],emissive:0xffffff,emissiveMap:TX[k],emissiveIntensity:.8,color:0x8a8a8a,roughness:1});}
var fox,head,headMat,tail,aR,aL,bodyG,gr,earM=[],ex=0,EXK=['headt','headt2','headt3','headt4','headt5','headt6'],EXN=['STAV','SREĆA','NAMIG','ČUĐENJE','BORBA','TUGA'];
function build(){
  if(fox){S.remove(fox); fox.traverse(function(o){if(o.geometry)o.geometry.dispose();});} P=ALL[ORD[cur]]; earM=[]; EY=[]; LG=[];
  fox=new T.Group(); S.add(fox); rig=new T.Group(); fox.add(rig);
  var F=P.fits[fi], OR=mat(P.col), ORD2=mat(P.dark), WH=mat(F.top), JN=mat(F.bot), CR=mat(0xfff6ea), PKM=mat(0xff9fb0), LM=mat(0xc8ff2e), BK=mat(0x1b1d1c);
  function sp(m,rx,ry,rz,x,y,z,par){var g=new T.Mesh(new T.SphereGeometry(1,24,18),m); g.scale.set(rx,ry,rz); g.position.set(x,y,z); par.add(g); return g;}
  var V=function(x,y,z){return new T.Vector3(x,y,z);};
  // ---- telo (1.3x, spusteno 64)
  bodyG=new T.Group(); bodyG.position.set(0,-64,0); bodyG.scale.setScalar(1.24); rig.add(bodyG);
  tail=new T.Group(); tail.position.set(0,-36,-24); bodyG.add(tail);
  var tl=tube([V(0,-2,-6),V(-8,-11,-30),V(-36,-15,-50),V(-62,-4,-57),V(-77,20,-50),V(-73,44,-38)],function(t){return (5+Math.sin(Math.pow(t,.75)*Math.PI)*13)*Math.min(1,t*10+.02)*Math.min(1,(1-t)*9+.02);},P.col,0xfff6ea,.72);
  tl.material.onBeforeCompile=function(sh){sh.fragmentShader=sh.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance = vColor.rgb*.8;');}; tail.add(tl);
  // noge iz dva dela: butina, koleno, potkolenica, clanak, patika
  var LL=6;
  [-1,1].forEach(function(sd){ var hip=new T.Group(); hip.position.set(sd*19,-45,2); bodyG.add(hip);
    var th=new T.Mesh(new T.CapsuleGeometry(13.2,1,8,20),JN); th.position.y=-LL/2+2; hip.add(th);
    var kn=new T.Group(); kn.position.y=-LL; hip.add(kn); var shn=new T.Mesh(new T.CapsuleGeometry(13.2,1,8,20),JN); shn.position.y=-LL/2+2; kn.add(shn);
    var ank=new T.Group(); ank.position.y=-LL; kn.add(ank); 
    var g2=new T.Group(); g2.scale.x=-sd; g2.position.set(-sd*14,66,7); g2.add(star(P.shoe.d,-19,-77,17,tm('fit'+fi+'shoe'),P.shoe.t.vb)); var g3=new T.Group(); g3.scale.setScalar(1.22); g3.position.set(sd*2,5,0); g3.rotation.y=sd*.22; g3.add(g2); ank.add(g3);
    LG.push({hip:hip,kn:kn,ank:ank}); });
  function belly(g){var p=g.attributes.position; for(var i=0;i<p.count;i++){var y=p.getY(i),z=p.getZ(i),t=Math.max(0,Math.min(1,(8-y)/59)),bu=Math.pow(Math.sin(t*Math.PI),.8); p.setZ(i,z*(1+(z>0?.2:.13)*bu)+(z>0?0:-1.5*bu));} p.needsUpdate=true; g.computeVertexNormals();}
  function cut(g,lo,hi){var p=g.attributes.position; for(var i=0;i<p.count;i++){var y=p.getY(i),z=p.getZ(i),w=-31-(z>0?5.5:-3.5)*Math.min(1,Math.abs(z)/30); if(y>w-lo){var k=Math.max(.55,1-(y-(w-lo))*.06); p.setX(i,p.getX(i)*k); p.setZ(i,z*k); p.setY(i,w-lo);} else if(y<w-hi){p.setX(i,p.getX(i)*.8); p.setZ(i,z*.8); p.setY(i,w-hi);}} p.needsUpdate=true; g.clearGroups(); g.computeVertexNormals();}
  var to=star(P.pear.d,0,-20,31,tm('peart'),P.pear.t.vb,tm('peartb')); belly(to.geometry); bodyG.add(to);
  var pn=star(P.pear.d,0,-20,31,JN,P.pear.t.vb,JN); belly(pn.geometry); cut(pn.geometry,0,99); pn.material=JN; pn.scale.setScalar(1.04); pn.position.set(0,-20*-.04,0); bodyG.add(pn);
  to.updateMatrixWorld(true); var rc=new T.Raycaster(), ring=[], wy=function(z){return -31-(z>0?5.5:-3.5)*Math.min(1,Math.abs(z)/30);};
  for(var qi=0;qi<48;qi++){var th=qi/48*Math.PI*2, dx=Math.sin(th), dz=Math.cos(th), y=-31, hp=null; for(var it=0;it<3;it++){rc.set(new T.Vector3(dx*90,y,dz*90),new T.Vector3(-dx,0,-dz)); var hh=rc.intersectObject(to,false); if(!hh.length)break; hp=hh[0].point; y=wy(hp.z);} if(hp) ring.push(new T.Vector3(hp.x*1.045,y+.6,hp.z*1.045));}
  if(ring.length>20){var bnd=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(ring,true),160,2.5,10,true),mat(new T.Color(F.bot).lerp(new T.Color(0xffffff),.28).getHex())); bodyG.add(bnd);}
  // ruke iz dva dela: nadlaktica, lakat, podlaktica, saka sa prstima, palcem i jastucicima
  var WS=mat(new T.Color(F.top).multiplyScalar(.9).getHex());
  function arm(sd){var a=new T.Group(); a.position.set(sd*27.5,-3,5); bodyG.add(a); var sh=new T.Group(); a.add(sh);
    var up=new T.Mesh(new T.CapsuleGeometry(10.4,3,8,18),WS); up.position.y=-6; sh.add(up);
    var el=new T.Group(); el.position.y=-11; sh.add(el); var fa=new T.Mesh(new T.CapsuleGeometry(10.2,2,8,18),WS); fa.position.y=-4.5; el.add(fa);
    var h=new T.Group(); h.position.set(0,-14,1); el.add(h); sp(OR,12.2,12.6,11.4,0,0,0,h); sp(OR,5.2,5.2,5.2,-sd*8,4,4,h);
    return {a:a,sh:sh,el:el,h:h};}
  aL=arm(-1); aR=arm(1);
  // ---- glava
  head=new T.Group(); rig.add(head);
  // krzno oko vrata: glava vise ne lebdi iznad majice
  for(var q=0;q<11;q++){var an=(q/10-.5)*Math.PI*1.5, fx=Math.sin(an)*26, fz=Math.cos(an)*20+2; var f=sp(CR,8.5,6.5,8,fx,-55.5+Math.abs(Math.sin(an))*3,fz,rig); f.rotation.set(.5,an,0);}
  sp(OR,17,9,17,0,-55,-2,rig);
  [-1,1].forEach(function(sg){var eb=new T.Box3().setFromPoints(shape(P.ear.d).getPoints(20).map(function(p){return new T.Vector3(p.x,p.y,0);})), ec=eb.getCenter(new T.Vector3()); var e=star(P.ear.d,ec.x,ec.y-6,19,tm('eart'),P.ear.t.vb,OR,.28); var eg=new T.Group(); eg.add(e); eg.scale.x=sg; eg.position.z=-10; eg.rotation.x=-.12; head.add(eg); earM.push(eg);});
  headMat=tm('headt'); var hv=P.head.t.vb;
  var hm0=star(P.head.d,0,-6,62,headMat,hv,tm('headtb')); head.add(hm0); hm0.updateMatrixWorld(true);
  var rc=new T.Raycaster(); function zAt(x,y){rc.set(new T.Vector3(x,-y,400),new T.Vector3(0,0,-1)); var h=rc.intersectObject(hm0); return h.length?h[0].point.z:40;}
  // slojevi krzna iza obraza
  [-1,1].forEach(function(sd){  });
  // prave 3D oci: jabucica sa sjajem, zenica koja prati prst, luk kad je oko zatvoreno
  var EYB=new T.MeshStandardMaterial({color:0x101110,roughness:.18,metalness:0,emissive:0x0a0a0a}), WB=new T.MeshBasicMaterial({color:0xffffff}), KB=new T.MeshBasicMaterial({color:0x1b1d1c}), LB=new T.MeshBasicMaterial({color:0xc8ff2e}), IRM=mat(0x5a3418);
  [-1,1].forEach(function(sd){ var G=new T.Group(), z0=zAt(sd*28,14), nx=-(zAt(sd*28+4,14)-zAt(sd*28-4,14))/8, ny=-(zAt(sd*28,14-4)-zAt(sd*28,14+4))/8, nn=new T.Vector3(nx,ny,1).normalize(); G.position.set(sd*28,-14,z0-3); G.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),nn); head.add(G);
    var O=new T.Group(); G.add(O); sp(EYB,12.8,15.4,5.6,0,0,0,O);
    var pu=new T.Group(); O.add(pu); sp(IRM,8.4,10.4,2.2,0,-2.2,3.9,pu);
    var lim=new T.Mesh(new T.TorusGeometry(6.6,.75,8,22,Math.PI*.62),new T.MeshBasicMaterial({color:0xb4e628,transparent:true,opacity:.85})); lim.rotation.z=Math.PI*1.19; lim.position.set(0,-2.8,5.7); pu.add(lim);
    sp(WB,4.8,4.8,1.2,4.2,6.2,5,pu); sp(WB,2,2,.7,-5.2,-5.2,5.2,pu);
    var dn=new T.Mesh(new T.TorusGeometry(10,2.3,8,26,Math.PI*.8),KB); dn.rotation.z=Math.PI*1.1; dn.position.set(0,5,6.5); dn.visible=false; G.add(dn);
    var upa=new T.Mesh(new T.TorusGeometry(10,2.3,8,26,Math.PI*.8),KB); upa.rotation.z=Math.PI*.1; upa.position.set(0,-6,6.5); upa.visible=false; G.add(upa);
    var tear=sp(new T.MeshBasicMaterial({color:0x8fd3ff}),3,4.6,2.4,-6,-19,4,G); tear.visible=false;
    EY.push({G:G,O:O,pu:pu,dn:dn,up:upa,tear:tear,sd:sd}); });
  // njuska: duza, sa nosom na vrhu
  var mz=ell(22,15.5,24,0,35,headMat,hv,0); mz.position.z=zAt(0,35)-12; head.add(mz);
  var nz=zAt(0,35)+11.2; sp(BK,7.6,5.4,5,0,-26.5,nz,head); var nh=new T.Mesh(new T.SphereGeometry(1.6,10,8),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.6})); nh.position.set(-2.2,-24.8,nz+4.3); head.add(nh);
  // cuperak od tri pramena
  [[-7,60,8,-.35,.8],[0,64,10,0,1],[7,60,8,.35,.8]].forEach(function(c){var k=sp(OR,5.2*c[4],12*c[4],5.2*c[4],c[0],c[1]-3,c[2],head); k.rotation.z=-c[3]; k.rotation.x=.25;});
  if(!gr){gr=new T.Mesh(new T.CircleGeometry(80,48),new T.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.45})); gr.rotation.x=-Math.PI/2; gr.position.y=-64-77.5*1.24+1; gr.scale.y=.32; S.add(gr);
  var gl=new T.Mesh(new T.CircleGeometry(120,48),new T.MeshBasicMaterial({color:0xc8ff2e,transparent:true,opacity:.09})); gl.rotation.x=-Math.PI/2; gl.position.y=-64-77.5*1.24+.5; gl.scale.z=.45; S.add(gl); size(); requestAnimationFrame(frame);}
  document.getElementById('nm').textContent=NAMES[P.sp];
}
var EY=[],LG=[],rig;
var CF=[],cfT=0,fi=0,FITN=['OSNOVNO','DUKS + KAPA','JAKNA + NAOČARE','ZIMSKO'];
var lookX=0,lookY=0,lkx=0,lky=0,yaw=0,pitch=0,ty=0,tp=0,drag=false,lx=0,ly=0,moved=0,jump=0,auto=true,t0=performance.now();
cv.addEventListener('pointerleave',function(){lookX=0;lookY=0;});
cv.addEventListener('pointerdown',function(e){drag=true;lx=e.clientX;ly=e.clientY;moved=0;auto=false;cv.setPointerCapture(e.pointerId);});
cv.addEventListener('pointermove',function(e){var r=cv.getBoundingClientRect(); lookX=((e.clientX-r.left)/r.width-.5)*2; lookY=((e.clientY-r.top)/r.height-.4)*2; if(!drag)return;var dx=e.clientX-lx,dy=e.clientY-ly;lx=e.clientX;ly=e.clientY;moved+=Math.abs(dx)+Math.abs(dy);ty=ty+dx*.01;tp=Math.max(-.3,Math.min(.3,tp+dy*.005));});
function doJump(){if(jump<=0){jump=1;confetti();}}
cv.addEventListener('pointerup',function(){drag=false;if(moved<6)doJump();});
var bx=document.getElementById('bx'),bj=document.getElementById('bj'); if(bx){bx.addEventListener('click',function(){ex=(ex+1)%EXK.length;auto=false;document.getElementById('lab').textContent=EXN[ex];}); bj.addEventListener('click',doJump); document.getElementById('bl').addEventListener('click',function(){fi=(fi+1)%P.fits.length;build();document.getElementById('lab').textContent=FITN[fi];});}
function confetti(){ if(!CF.length){var cols=[0xc8ff2e,0xfff6ea,0xff7a2e,0xc8ff2e]; for(var i=0;i<28;i++){var m=new T.Mesh(new T.PlaneGeometry(10,10),new T.MeshBasicMaterial({color:cols[i%4],side:T.DoubleSide,transparent:true})); m.visible=false; S.add(m); CF.push({m:m,v:new T.Vector3()});}}
  CF.forEach(function(c){c.m.visible=true;c.m.position.set((Math.random()-.5)*90,-60+Math.random()*60,40+(Math.random()-.5)*40);c.v.set((Math.random()-.5)*8,3+Math.random()*3.5,(Math.random()-.5)*5);c.m.material.opacity=1;c.r=Math.random()*.4;}); cfT=1; }
function face(k){var t=TX[P.sp+k]; if(headMat.map!==t){headMat.map=t; headMat.emissiveMap=t;}}
function size(){var w=cv.clientWidth,h=cv.clientHeight;R.setSize(w,h,false);C.aspect=w/h;var d=w/h<.8?1150:900;C.position.set(0,-40,d);C.lookAt(0,-45,0);C.updateProjectionMatrix();}
addEventListener('resize',size);
function frame(now){var t=(now-t0)/1000; if(auto){ty=Math.sin(t*.7)*.6;tp=Math.sin(t*.9)*.08;}
  yaw+=(ty-yaw)*.12; pitch+=(tp-pitch)*.12; fox.rotation.y=yaw; fox.rotation.x=pitch;
  var b=Math.sin(t*2), fr=Math.max(0,Math.cos(yaw)); lkx+=((drag?0:lookX)-lkx)*.1; lky+=((drag?0:lookY)-lky)*.1;
  head.position.y=b*-1.5; head.rotation.z=.087+Math.sin(t)*.03; head.rotation.y=lkx*.35*fr+(auto?Math.sin(t*.55)*.16:0); head.rotation.x=-pitch*.3+lky*.22*fr;
  bodyG.scale.set(1.24*(1+b*.014),1.24*(1-b*.014),1.24*(1+b*.014)); tail.rotation.z=Math.sin(t*4)*.12; tail.rotation.y=Math.sin(t*4)*.25;
  var bl=(t%4.2)>4.06, jy=0, drop=0, st=ex, jumping=jump>0;
  if(jumping){jump-=.022; var p=1-jump; jy=p<.14?0:Math.sin(Math.min(1,(p-.14)/.72)*Math.PI)*50; drop=p<.14?Math.sin(p/.14*Math.PI/2)*13:(p>.86?Math.sin((1-p)/.14*Math.PI/2)*11:0)+(p>.14&&p<.86?Math.sin((p-.14)/.72*Math.PI)*5:0); st=1;
    aL.sh.rotation.z=-1.75; aR.sh.rotation.z=1.75; aL.sh.rotation.x=aR.sh.rotation.x=-1.05; aL.el.rotation.z=-.9+Math.sin(t*26)*.2; aR.el.rotation.z=.9-Math.sin(t*26)*.2; aL.el.rotation.x=aR.el.rotation.x=-.3;}
  else { aR.el.rotation.x=0; aL.sh.rotation.z=-.8+Math.sin(t*2)*.06; aL.sh.rotation.x=-.25; aL.sh.rotation.x=0; aL.el.rotation.z=0; aL.el.rotation.x=0; aR.sh.rotation.z=1.7+Math.sin(t*3.5)*.12; aR.el.rotation.z=.08+Math.sin(t*7)*.1; aR.sh.rotation.x=0; }
  // kolena: telo se spusta, stopala ostaju na podu
  var a=Math.acos(Math.max(-1,Math.min(1,1-drop/12))); LG.forEach(function(l){l.hip.rotation.x=-a; l.kn.rotation.x=2*a; l.ank.rotation.x=-a;}); rig.position.y=-drop*1.3;
  face(EXK[st]);
  // oci
  var pl=Math.max(-1,Math.min(1,lkx))*fr, pv=Math.max(-1,Math.min(1,lky))*fr;
  EY.forEach(function(e){var m=st===1?'n':(st===2&&e.sd>0?'u':((bl&&!jumping)?'u':'o')); e.O.visible=m==='o'; e.dn.visible=m==='u'; e.up.visible=m==='n'; e.tear.visible=st===5&&e.sd<0;
    var k=st===3?1.13:(st===4?.94:1); e.O.scale.set(k,st===4?.86:k,1); e.pu.position.set(pl*2.4,-pv*2,0); });
  var dr=st===5?.5:0; earM.forEach(function(e,i){var side=i?-1:1, tg=side*-dr*.85; if(st===5||Math.abs(e.rotation.z)>.02) e.rotation.z+=(tg-e.rotation.z)*.15;});
  if(cfT>0){cfT-=.01; CF.forEach(function(c){c.v.y-=.17;c.m.position.add(c.v);c.m.rotation.x+=c.r;c.m.rotation.y+=c.r*.7;c.m.material.opacity=Math.max(0,cfT*1.4);if(cfT<=0)c.m.visible=false;});}
  var tw=(t%6.3)>6.05?Math.sin(t*45)*.09:0; if(earM[1]&&st!==5&&tw)earM[1].rotation.z=tw;
  fox.position.y=jy; gr.scale.x=1-jy/140; gr.material.opacity=.45-jy/260; R.render(S,C); requestAnimationFrame(frame);}
})();
'''.replace('__P__',json.dumps(P))
three=open('/home/claude/lik3d/node_modules/three/build/three.min.js').read()
html='''<!doctype html><html lang="sr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1">
<title>ULOV · likovi 3D</title><style>*{box-sizing:border-box}html,body{margin:0;height:100%;background:#111412;font-family:Arial,Helvetica,sans-serif}
.c{max-width:720px;margin:0 auto;padding:12px;height:100%;display:flex;flex-direction:column}
.p{flex:1;min-height:0;background:#1d2020;border-top:6px solid #c8ff2e;position:relative}
canvas{display:block;width:100%;height:100%;touch-action:none;cursor:grab}
p{margin:10px 0;color:#8a8f8c;font-size:11px;font-weight:700;letter-spacing:2px;text-align:center;white-space:nowrap}
.bt{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.bt button{height:46px;border:1px solid #484a4e;background:#1d2020;color:#e9ece6;font:700 12px Arial,Helvetica,sans-serif;letter-spacing:2px}.bt button:active{background:#c8ff2e;color:#111412;border-color:#c8ff2e}</style>
<div class="c"><div class="p"><canvas id="cv"></canvas></div><p><span id="nm">LISICA</span> 3D · <span id="lab">STAV</span> · PREVUCI ZA OKRETANJE</p><div class="bt"><button id="bx">IZRAZ</button><button id="bl" style="display:none">ODEĆA</button><button id="bj">SKOK</button></div></div>
<script>'''+three+'</script><script>'+JS+'</script></html>'
open('/home/claude/lik3d/lisica-beba.html','w').write(html)
import os; print('kb',os.path.getsize('/home/claude/lik3d/lisica-beba.html')//1024)
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport={'width':560,'height':720}); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///home/claude/lik3d/lisica-beba.html'); pg.wait_for_timeout(3500)
    def turn(dx):
        pg.mouse.move(280,300); pg.mouse.down(); pg.mouse.move(280+dx,300,steps=8); pg.mouse.up(); pg.wait_for_timeout(1000)
    turn(30); turn(-30); pg.screenshot(path='/home/claude/lik3d/n-0.png')
    for k,dx in enumerate((50,60,47,78,79),1): turn(dx); pg.screenshot(path=f'/home/claude/lik3d/n-{k}.png')
    print([e for e in errs][:4]); pg.close()
    pg=b.new_page(viewport={'width':390,'height':760}); pg.goto('file:///home/claude/lik3d/lisica-beba.html'); pg.wait_for_timeout(2500)
    print('ov',pg.evaluate("document.documentElement.scrollWidth>innerWidth"),'cut',pg.evaluate("[...document.querySelectorAll('p,button')].filter(e=>e.scrollWidth>e.clientWidth+1).length"),'btn',pg.evaluate("[...document.querySelectorAll('.bt button')].map(e=>Math.round(e.getBoundingClientRect().width))")); b.close()
from PIL import Image
ims=[Image.open(f'/home/claude/lik3d/n-{n}.png').crop((0,0,560,640)) for n in range(6)]
sh=Image.new('RGB',(560*3,640*2)); [sh.paste(im,((i%3)*560,(i//3)*640)) for i,im in enumerate(ims)]; sh.save('/home/claude/lik3d/beba-okret.png')
