/* ULOV · 3D likovi. Jedan WebGL crtac za ceo portal: zivi prikazi se crtaju u obicna platna, a male slike (glave, plocice) se prave jednom i pamte.
   Standard za nove zivotinje: LIKOVI-STANDARD.md u korenu repoa. Ovaj fajl sklapa /home/claude/lik3d/gen6.py (ne menjati rucno pomocne funkcije). */
(function (root) {
  'use strict';
  var doc = root.document, BASE = (function () { var s = doc.currentScript && doc.currentScript.src || ''; return s.slice(0, s.lastIndexOf('/') + 1); })();
  var T, D, R, S, CAM, TX = {}, state = 0, waiters = [], VIEWS = [], SNQ = [], MEM = {}, VER = 'v17', LSK = 'ulov.u3c';
  var SPMAP = { lisica: 'fox', vuk: 'wolf', sova: 'owl', zec: 'rabbit', ris: 'lynx', soko: 'falcon' }, SPX = {};   // SPX: za sada samo glave na tabli igre
  // koji komadi iz garderobe postoje u 3D i sta znace
  var TOP = { top_bela: 'base', top_crna: 'tee', top_duks: 'hood' }, JKT = { jkt_bomber_crni: 'jkt', jkt_bomber: 'puf' }, BOT = { bot_farmerke: 'jeans', bot_kargo: 'cargo', bot_trenerka: 'sweat' },
    SHOE = { shoe_bele: 'white', shoe_crne: 'black', shoe_visoke: 'lime', shoe_cizme: 'red' }, HAT = { hat_kacket: 'cap', hat_kapa: 'beanie', hat_sumarak: 'wreath', hat_brdo: 'helmet', hat_vrh: 'halo', hat_zima: 'ushanka', hat_jesen: 'fedora' }, EYE = { eye_crne: 'gl', eye_vizir: 'vz', eye_klisura: 'gog', eye_leto: 'sun' },
    NECK = { neck_potok: 'scarf', neck_greben: 'cape', neck_medalja: 'medal', neck_cvet: 'lei' }, BDG = { bdg_majstor: 'star' };
  var NAMES = { top_bela: 'Bela', top_crna: 'Crna', top_duks: 'Duks', jkt_bomber_crni: 'Jakna', jkt_bomber: 'Zimska', bot_farmerke: 'Farmerke', bot_kargo: 'Kargo', bot_trenerka: 'Trenerka', shoe_bele: 'Bele', shoe_crne: 'Crne', shoe_visoke: 'Limeta', shoe_cizme: 'Crvene', hat_kacket: 'Kačket', hat_kapa: 'Kapa', eye_crne: 'Crne', eye_vizir: 'Vizir' };
  var HAS = {}; [TOP, JKT, BOT, SHOE, HAT, EYE, NECK, BDG].forEach(function (m) { for (var k in m) HAS[k] = 1; });
  function lookOf(av, w) { w = w || {}; return { sp: SPMAP[av] || SPX[av] || 'fox', top: JKT[w.jkt] || TOP[w.top] || 'base', bot: BOT[w.bot] || 'jeans', shoe: SHOE[w.shoe] || 'white', hat: HAT[w.hat] || '', gl: EYE[w.eye] || '', nk: NECK[w.neck] || '', bd: BDG[w.bdg] || '' }; }
  function keyOf(l) { return [l.sp, l.top, l.bot, l.shoe, l.hat, l.gl, l.nk || '', l.bd || ''].join('.'); }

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


  // ---------- ucitavanje
  function addScript(src, cb) { var s = doc.createElement('script'); s.src = src; s.onload = cb; s.onerror = function () { state = -1; }; doc.head.appendChild(s); }
  function load(cb) { if (state === 2) return cb(); if (state < 0) return; waiters.push(cb); if (state) return; state = 1;
    addScript(BASE + 'lik3d/three.min.js', function () { addScript(BASE + 'lik3d-data.js', function () { try { init(); } catch (e) { state = -1; return; } state = 2; waiters.splice(0).forEach(function (f) { f(); }); }); }); }
  function init() {
    T = root.THREE; D = root.ULOV_3D_DATA; T.ColorManagement.legacyMode = false;
    var cv = doc.createElement('canvas'); cv.width = 512; cv.height = 768;
    R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: true }); R.setPixelRatio(1); R.setSize(512, 768, false); R.outputEncoding = T.sRGBEncoding; R.setClearColor(0x000000, 0); R.setScissorTest(true);
    S = new T.Scene(); CAM = new T.PerspectiveCamera(24, 1, 1, 4000);
    S.add(new T.AmbientLight(0xffffff, .42)); var key = new T.DirectionalLight(0xffffff, .5); key.position.set(-220, 320, 420); S.add(key); var rim = new T.DirectionalLight(0xc8ff2e, .3); rim.position.set(300, 120, -260); S.add(rim);
  }
  function texs(list, cb) { var left = list.length; if (!left) return cb(); list.forEach(function (e) { if (TX[e[0]]) { if (--left === 0) cb(); return; } var im = new Image();
    im.onload = function () { var c = doc.createElement('canvas'); c.width = im.width; c.height = im.height; c.getContext('2d').drawImage(im, 0, 0); var t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; TX[e[0]] = t; if (--left === 0) cb(); };
    im.onerror = function () { if (--left === 0) cb(); }; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(e[1]); }); }
  function need(l) { var P = D.sp[l.sp], a = [[l.sp + 'hb', P.head.tb], [l.sp + 'ear', P.ear.t], [l.sp + 'to' + l.top, P.torso[l.top]], ['tob' + l.top, D.torsob[l.top]], ['sh' + l.shoe, D.shoe.t[l.shoe]]]; P.head.t.forEach(function (s, i) { a.push([l.sp + 'h' + i, s]); }); return a; }
  function tm(k) { return new T.MeshStandardMaterial({ map: TX[k], emissive: 0xffffff, emissiveMap: TX[k], emissiveIntensity: .8, color: 0x8a8a8a, roughness: 1 }); }

  // ---------- gradnja lika (isti kostur za sve zivotinje; razlikuju se glava, usi, rep, oci i boje)
  function build(l) {
    var P = D.sp[l.sp], owl = !!P.bird, M = { l: l, EY: [], LG: [], ears: [] }, W = new T.Group(), fox = new T.Group(), rig = new T.Group(); W.add(fox); fox.add(rig); M.W = W; M.fox = fox; M.rig = rig;
    var OR = mat(P.col), WH = mat(D.topc[l.top]), JN = mat(D.botc[l.bot]), CR = mat(P.cream), LM = mat(0xc8ff2e), BK = mat(0x1b1d1c);
    function sp(m, rx, ry, rz, x, y, z, par) { var g = new T.Mesh(new T.SphereGeometry(1, 24, 18), m); g.scale.set(rx, ry, rz); g.position.set(x, y, z); par.add(g); return g; }
    var V = function (x, y, z) { return new T.Vector3(x, y, z); };
    var bodyG = new T.Group(); bodyG.position.set(0, -64, 0); bodyG.scale.setScalar(1.24); rig.add(bodyG); M.body = bodyG;
    var tail = new T.Group(); tail.position.set(0, -36, -24); bodyG.add(tail); M.tail = tail;
    if (owl) { [-.5, 0, .5].forEach(function (a) { var f = sp(mat(P.dark), 7, 16, 3.5, Math.sin(a) * 9, -12, -10, tail); f.rotation.set(-.9, 0, -a); }); }
    else if (P.tail === 'bob') { sp(mat(0xfffaf4), 11, 11, 11, 0, -8, -14, tail); }
    else if (P.tail === 'stub') { sp(OR, 8, 8, 13, 0, -6, -16, tail).rotation.x = .5; sp(BK, 6.5, 6.5, 6, 0, -1, -27, tail); }
    else { var big = l.sp === 'fox', tl = tube([V(0, -2, -6), V(-8, -11, -30), V(-36, -15, -50), V(-62, -4, -57), V(-77, 20, -50), V(-73, 44, -38)], function (t) { return (5 + Math.sin(Math.pow(t, .75) * Math.PI) * (big ? 13 : 9)) * Math.min(1, t * 10 + .02) * Math.min(1, (1 - t) * 9 + .02); }, P.col, big ? 0xfff6ea : new T.Color(P.dark).getHex(), .72);
      tl.material.onBeforeCompile = function (sh) { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance = vColor.rgb*.8;'); }; tail.add(tl); }
    var LL = 6;
    [-1, 1].forEach(function (sd) { var hip = new T.Group(); hip.position.set(sd * 19, -45, 2); bodyG.add(hip);
      var th = new T.Mesh(new T.CapsuleGeometry(13.2, 1, 8, 20), JN); th.position.y = -LL / 2 + 2; hip.add(th);
      var kn = new T.Group(); kn.position.y = -LL; hip.add(kn); var shn = new T.Mesh(new T.CapsuleGeometry(13.2, 1, 8, 20), JN); shn.position.y = -LL / 2 + 2; kn.add(shn);
      var ank = new T.Group(); ank.position.y = -LL; kn.add(ank); var g2 = new T.Group(); g2.scale.x = -sd; g2.position.set(-sd * 14, 66, 7); g2.add(star(D.shoe.d, -19, -77, 17, tm('sh' + l.shoe), D.shoe.vb)); var g3 = new T.Group(); g3.scale.setScalar(1.22); g3.position.set(sd * 2, 5, 0); g3.rotation.y = sd * .22; g3.add(g2); ank.add(g3);
      M.LG.push({ hip: hip, kn: kn, ank: ank }); });
  function belly(g){var p=g.attributes.position; for(var i=0;i<p.count;i++){var y=p.getY(i),z=p.getZ(i),t=Math.max(0,Math.min(1,(8-y)/59)),bu=Math.pow(Math.sin(t*Math.PI),.8); p.setZ(i,z*(1+(z>0?.2:.13)*bu)+(z>0?0:-1.5*bu));} p.needsUpdate=true; g.computeVertexNormals();}
  function cut(g,lo,hi){var p=g.attributes.position; for(var i=0;i<p.count;i++){var y=p.getY(i),z=p.getZ(i),w=-31-(z>0?5.5:-3.5)*Math.min(1,Math.abs(z)/30); if(y>w-lo){var k=Math.max(.55,1-(y-(w-lo))*.06); p.setX(i,p.getX(i)*k); p.setZ(i,z*k); p.setY(i,w-lo);} else if(y<w-hi){p.setX(i,p.getX(i)*.8); p.setZ(i,z*.8); p.setY(i,w-hi);}} p.needsUpdate=true; g.clearGroups(); g.computeVertexNormals();}
  var to=star(D.torso.d, 0, -20, 31, tm(l.sp + 'to' + l.top), D.torso.vb, tm('tob' + l.top)); belly(to.geometry); bodyG.add(to);
  var pn=star(D.torso.d, 0, -20, 31, JN, D.torso.vb, JN); belly(pn.geometry); cut(pn.geometry,0,99); pn.material=JN; pn.scale.setScalar(1.04); pn.position.set(0,-20*-.04,0); bodyG.add(pn);
  to.updateMatrixWorld(true); var rc=new T.Raycaster(), ring=[], wy=function(z){return -31-(z>0?5.5:-3.5)*Math.min(1,Math.abs(z)/30);};
  for(var qi=0;qi<48;qi++){var th=qi/48*Math.PI*2, dx=Math.sin(th), dz=Math.cos(th), y=-31, hp=null; for(var it=0;it<3;it++){rc.set(new T.Vector3(dx*90,y,dz*90),new T.Vector3(-dx,0,-dz)); var hh=rc.intersectObject(to,false); if(!hh.length)break; hp=hh[0].point; y=wy(hp.z);} if(hp) ring.push(new T.Vector3(hp.x*1.045,y+.6,hp.z*1.045));}
  if(ring.length>20){var bnd=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(ring,true),160,2.5,10,true),mat(new T.Color(D.botc[l.bot]).lerp(new T.Color(0xffffff),.28).getHex())); bodyG.add(bnd);}
    var WS = mat(new T.Color(D.topc[l.top]).multiplyScalar(.9).getHex());
    function arm(sd) { var a = new T.Group(); a.position.set(sd * 27.5, -3, 5); bodyG.add(a); var sh = new T.Group(); a.add(sh);
      var up = new T.Mesh(new T.CapsuleGeometry(10.4, 3, 8, 18), WS); up.position.y = -6; sh.add(up);
      var el = new T.Group(); el.position.y = -11; sh.add(el); var fa = new T.Mesh(new T.CapsuleGeometry(10.2, 2, 8, 18), WS); fa.position.y = -4.5; el.add(fa);
      var h = new T.Group(); h.position.set(0, -14, 1); el.add(h); sp(OR, 12.2, 12.6, 11.4, 0, 0, 0, h); sp(OR, 5.2, 5.2, 5.2, -sd * 8, 4, 4, h); return { sh: sh, el: el }; }
    M.aL = arm(-1); M.aR = arm(1);
    var head = new T.Group(); rig.add(head); M.head = head;
    for (var q = 0; q < 11; q++) { var an = (q / 10 - .5) * Math.PI * 1.5, f = sp(CR, 8.5, 6.5, 8, Math.sin(an) * 26, -55.5 + Math.abs(Math.sin(an)) * 3, Math.cos(an) * 20 + 2, rig); f.rotation.set(.5, an, 0); }
    sp(OR, 17, 9, 17, 0, -55, -2, rig);
    if (l.sp === 'falcon') { [[-9, 62, -4, -.45, .8], [0, 67, -2, 0, 1], [9, 62, -4, .45, .8]].forEach(function (c) { var t = sp(mat(P.dark), 5.5 * c[4], 13 * c[4], 5 * c[4], c[0], c[1], c[2], head); t.rotation.z = -c[3]; t.rotation.x = -.35; }); }
    else [-1, 1].forEach(function (sg) { var eb = new T.Box3().setFromPoints(shape(P.ear.d).getPoints(20).map(function (p) { return new T.Vector3(p.x, p.y, 0); })), ec = eb.getCenter(new T.Vector3());
      var e = star(P.ear.d, ec.x, ec.y - 6, owl ? 12 : 19, tm(l.sp + 'ear'), P.ear.vb, owl ? mat(P.dark) : OR, .28), eg = new T.Group(); eg.add(e); eg.scale.x = sg; eg.position.z = -10; eg.rotation.x = -.12; head.add(eg); M.ears.push(eg); });
    M.hm = tm(l.sp + 'h0'); var hv = P.head.vb, hm0 = star(P.head.d, 0, -6, 62, M.hm, hv, tm(l.sp + 'hb')); head.add(hm0); hm0.updateMatrixWorld(true);
    var rc = new T.Raycaster(); function zAt(x, y) { rc.set(new T.Vector3(x, -y, 400), new T.Vector3(0, 0, -1)); var h = rc.intersectObject(hm0); return h.length ? h[0].point.z : 40; }
    var EYB = new T.MeshStandardMaterial({ color: 0x101110, roughness: .18, metalness: 0, emissive: 0x0a0a0a }), WB = new T.MeshBasicMaterial({ color: 0xffffff }), KB = new T.MeshBasicMaterial({ color: 0x1b1d1c }), IRM = mat(P.iris);
    var ex = owl ? 30 : 28, ey = owl ? 10 : 14, k = owl ? 1.22 : 1;
    [-1, 1].forEach(function (sd) { var G = new T.Group(), z0 = zAt(sd * ex, ey), nx = -(zAt(sd * ex + 4, ey) - zAt(sd * ex - 4, ey)) / 8, ny = -(zAt(sd * ex, ey - 4) - zAt(sd * ex, ey + 4)) / 8, nn = new T.Vector3(nx, ny, 1).normalize();
      G.position.set(sd * ex, -ey, z0 - 3); G.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), nn); head.add(G);
      var O = new T.Group(); G.add(O); sp(EYB, 12.8 * k, 15.4 * k, 5.6, 0, 0, 0, O); var pu = new T.Group(); O.add(pu);
      sp(IRM, (owl ? 10.6 : 8.4) * k, (owl ? 12 : 10.4) * k, 2.2, 0, owl ? 0 : -2.2, 3.9, pu); if (owl) sp(KB, 6.4, 7.4, 1.4, 0, 0, 5.2, pu);
      else { var lim = new T.Mesh(new T.TorusGeometry(6.6, .75, 8, 22, Math.PI * .62), new T.MeshBasicMaterial({ color: 0xb4e628, transparent: true, opacity: .85 })); lim.rotation.z = Math.PI * 1.19; lim.position.set(0, -2.8, 5.7); pu.add(lim); }
      sp(WB, 4.8, 4.8, 1.2, 4.2, 6.2, owl ? 6.2 : 5, pu); sp(WB, 2, 2, .7, -5.2, -5.2, owl ? 6.4 : 5.2, pu);
      var dn = new T.Mesh(new T.TorusGeometry(10 * k, 2.3, 8, 26, Math.PI * .8), KB); dn.rotation.z = Math.PI * 1.1; dn.position.set(0, 5, 6.5); dn.visible = false; G.add(dn);
      var up = new T.Mesh(new T.TorusGeometry(10 * k, 2.3, 8, 26, Math.PI * .8), KB); up.rotation.z = Math.PI * .1; up.position.set(0, -6, 6.5); up.visible = false; G.add(up);
      var tear = sp(new T.MeshBasicMaterial({ color: 0x8fd3ff }), 3, 4.6, 2.4, -6, -19 * k, 4, G); tear.visible = false; M.EY.push({ O: O, pu: pu, dn: dn, up: up, tear: tear, sd: sd }); });
    if (owl) { var bk = new T.Mesh(new T.ConeGeometry(8, 18, 20), mat(0xffb020)); bk.position.set(0, -29, zAt(0, 29) + 3); bk.rotation.x = Math.PI / 2 + .8; head.add(bk); }
    else { var mz = ell(22, 15.5, 24, 0, 35, M.hm, hv, 0); mz.position.z = zAt(0, 35) - 12; head.add(mz); var nz = zAt(0, 35) + 11.2; sp(P.nose ? mat(P.nose) : BK, 7.6, 5.4, 5, 0, -26.5, nz, head);
      var nh = new T.Mesh(new T.SphereGeometry(1.6, 10, 8), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .6 })); nh.position.set(-2.2, -24.8, nz + 4.3); head.add(nh);
      [[-7, 60, 8, -.35, .8], [0, 64, 10, 0, 1], [7, 60, 8, .35, .8]].forEach(function (c) { var t = sp(OR, 5.2 * c[4], 12 * c[4], 5.2 * c[4], c[0], c[1] - 3, c[2], head); t.rotation.z = -c[3]; t.rotation.x = .25; }); }
    // kape i naocare
    function dome(rx, ry, rz, y, m) { var d = new T.Mesh(new T.SphereGeometry(1, 48, 20, 0, Math.PI * 2, 0, Math.PI / 2), m); d.scale.set(rx, ry, rz); d.position.set(0, y, 0); head.add(d); }
    if (l.hat === 'cap') { dome(74, 43, 67, 20, BK); var br = sp(LM, 46, 4, 36, 6, 25, 66, head); br.rotation.x = .2; sp(LM, 6, 6, 6, 0, 63, 0, head); }
    if (l.hat === 'beanie') { dome(76, 50, 69, 16, mat(0xff5a3c)); var cf = new T.Mesh(new T.TorusGeometry(1, .11, 12, 56), mat(0xd8401f)); cf.scale.set(73, 66, 72); cf.rotation.x = Math.PI / 2; cf.position.y = 20; head.add(cf); sp(mat(0xfff6ea), 13, 13, 13, 0, 73, 0, head); }
    var tor = function (R, r, m, par, y, sx, sz) { var t = new T.Mesh(new T.TorusGeometry(R, r, 12, 48), m); t.rotation.x = Math.PI / 2; t.position.y = y; t.scale.set(sx || 1, sz || 1, 1); par.add(t); return t; };
    if (l.hat === 'wreath') { tor(66, 5, mat(0x2f8a2f), head, 30, 1, .93); for (var wi = 0; wi < 14; wi++) { var wa = wi / 14 * Math.PI * 2, lf = sp(mat(wi % 3 ? 0x4fc04a : 0xc8ff2e), 11, 5, 6, Math.sin(wa) * 68, 32 + (wi % 2) * 5, Math.cos(wa) * 63, head); lf.rotation.set(0, wa + .6, .5); } [-.5, .2, .9].forEach(function (a) { sp(mat(0xff5a7a), 5, 5, 5, Math.sin(a) * 70, 36, Math.cos(a) * 66, head); }); }
    if (l.hat === 'helmet') { dome(75, 46, 68, 20, mat(0x9aa3ad)); tor(73, 5, mat(0x6d7680), head, 20, 1, .92); sp(mat(0x6d7680), 5, 26, 6, 0, 44, 60, head).rotation.x = -.75;
      [-1, 1].forEach(function (sg) { var hn = new T.Mesh(new T.ConeGeometry(11, 40, 18), mat(0xfff6ea)); hn.position.set(sg * 70, 48, 0); hn.rotation.z = -sg * .75; head.add(hn); sp(mat(0x6d7680), 12, 7, 12, sg * 62, 34, 0, head).rotation.z = -sg * .75; }); }
    if (l.hat === 'halo') { var hl = tor(40, 5, new T.MeshBasicMaterial({ color: 0xffe36a }), head, 98, 1, 1); hl.rotation.x = Math.PI / 2 - .22; var gl2 = tor(40, 9, new T.MeshBasicMaterial({ color: 0xffe36a, transparent: true, opacity: .22 }), head, 98, 1, 1); gl2.rotation.x = Math.PI / 2 - .22; }
    if (l.hat === 'ushanka') { dome(77, 50, 70, 16, mat(0xb3202e)); tor(74, 8, mat(0xfff6ea), head, 20, 1, .92); [-1, 1].forEach(function (sg) { sp(mat(0xb3202e), 13, 30, 24, sg * 76, 0, 0, head); sp(mat(0xfff6ea), 9, 9, 9, sg * 78, -28, 2, head); }); sp(mat(0xfff6ea), 12, 12, 12, 0, 70, 0, head); }
    if (l.hat === 'fedora') { dome(60, 50, 56, 24, mat(0x8a5a2b)); var brm = new T.Mesh(new T.CylinderGeometry(98, 100, 5, 48), mat(0x8a5a2b)); brm.position.y = 24; brm.scale.z = .9; head.add(brm); tor(60.5, 5, mat(0xff8a2a), head, 30, 1, .93); }
    var neck = function (m, R, r) { return tor(R || 36, r || 8, m, rig, -72, 1, .86); };
    if (l.nk === 'scarf') { var scm = mat(0x39d0ff); neck(scm, 37, 10); var se = puff(rr(-10, -38, 20, 38, 7), 6, 2.5, null, scm); se.position.set(-18, -76, 33); se.rotation.z = .2; se.rotation.x = .12; rig.add(se); sp(mat(0x1f9ccc), 10, 3.5, 4.5, -24, -112, 41, rig); }
    if (l.nk === 'cape') { var cpm = mat(0xff7ab8); neck(cpm, 37, 8); var cp = puff(rr(-44, -84, 88, 86, 22), 4, 2.5, null, cpm); cp.position.set(0, -70, -40); cp.rotation.x = -.22; rig.add(cp); sp(mat(0xffd23f), 8, 8, 5, 0, -76, 34, rig); }
    if (l.nk === 'medal') { neck(mat(0x39d0ff), 36, 5); var md = new T.Mesh(new T.CylinderGeometry(14, 14, 5, 28), mat(0xffd23f)); md.rotation.x = Math.PI / 2 - .15; md.position.set(0, -104, 45); rig.add(md); sp(mat(0xfff0a0), 7, 7, 2, 0, -104, 48.5, rig); sp(mat(0x39d0ff), 4, 12, 3.5, 0, -88, 40, rig); }
    if (l.bd === 'star') { var bdm = new T.Mesh(new T.CylinderGeometry(10, 10, 4, 5), mat(0xffd23f)); bdm.rotation.x = Math.PI / 2 - .2; bdm.rotation.z = .3; bdm.position.set(-22, -96, 42); rig.add(bdm); sp(mat(0xfff6c0), 4, 4, 2, -22, -96, 45, rig); }
    if (l.nk === 'lei') { for (var li = 0; li < 16; li++) { var la = li / 16 * Math.PI * 2; sp(mat([0xff5a7a, 0xffd23f, 0xfff6ea, 0xc8ff2e][li % 4]), 8, 8, 8, Math.sin(la) * 38, -70 - Math.max(0, Math.cos(la)) * 12, Math.cos(la) * 33, rig); } }
    if (l.gl === 'gog' || l.gl === 'sun') { var gsun = l.gl === 'sun', LN = new T.MeshStandardMaterial({ color: gsun ? 0x2a2014 : 0xff8a2a, roughness: .2, emissive: gsun ? 0x1a1208 : 0xc45a10, emissiveIntensity: .7 }), FRM = mat(gsun ? 0xffd23f : 0x3a3e41);
      [-1, 1].forEach(function (sg) { var z = zAt(sg * ex, ey) + 8, rim = new T.Mesh(new T.CylinderGeometry(gsun ? 16 : 18, gsun ? 16 : 18, 7, 30), FRM); rim.rotation.x = Math.PI / 2; rim.position.set(sg * ex, -ey, z); rim.rotation.z = 0; head.add(rim); var ls = new T.Mesh(new T.CylinderGeometry(gsun ? 13 : 14.5, gsun ? 13 : 14.5, 8, 30), LN); ls.rotation.x = Math.PI / 2; ls.position.set(sg * ex, -ey, z + 1); head.add(ls); sp(new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .55 }), 3.5, 5, 1, sg * ex - 5, -ey + 5, z + 5.5, head); });
      var bg2 = puff(rr(-10, -3, 20, 6, 3), 4, 1.5, null, FRM); bg2.position.set(0, -ey, zAt(0, ey) + 8); head.add(bg2); if (!gsun) tor(71, 4.5, mat(0x3a3e41), head, -ey + 4, 1, .92); }
    else if (l.gl) { var GM = l.gl === 'vz' ? mat(0xc8ff2e) : BK, BAR = l.gl === 'vz' ? BK : LM; [-1, 1].forEach(function (sg) { var ln = puff(rr(-21, -13, 42, 27, 10), 5, 2.5, null, GM); ln.position.set(sg * (ex - 1), -ey, zAt(sg * ex, ey) + 9); ln.rotation.y = sg * .16; head.add(ln); });
      var bar = puff(rr(-50, -1.5, 100, 4, 2), 3, 1.5, null, BAR); bar.position.set(0, -ey + 13, zAt(0, ey - 12) + 10); head.add(bar); }
    var gr = new T.Mesh(new T.CircleGeometry(80, 40), new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .4 })); gr.rotation.x = -Math.PI / 2; gr.position.y = -64 - 77.5 * 1.24 + 1; gr.scale.y = .32; W.add(gr); M.gr = gr;
    W.visible = false; S.add(W); return M;
  }
  function kill(M) { S.remove(M.W); M.W.traverse(function (o) { if (o.geometry) o.geometry.dispose(); if (o.material && !o.material.map) { (Array.isArray(o.material) ? o.material : [o.material]).forEach(function (m) { if (!m.map) m.dispose(); }); } }); }

  // ---------- poza: st = {yaw,pitch,lx,ly,ex,jump,wave}
  function pose(M, t, st) {
    var b = Math.sin(t * 2), fr = Math.max(0, Math.cos(st.yaw)), ex = st.ex || 0, jumping = st.jump > 0, drop = 0, jy = 0;
    M.fox.rotation.y = st.yaw; M.fox.rotation.x = st.pitch || 0;
    M.head.position.y = b * -1.5; M.head.rotation.z = .087 + Math.sin(t) * .03; M.head.rotation.y = (st.lx || 0) * .35 * fr + (st.idle ? Math.sin(t * .55) * .16 : 0); M.head.rotation.x = (st.ly || 0) * .22 * fr;
    M.body.scale.set(1.24 * (1 + b * .014), 1.24 * (1 - b * .014), 1.24 * (1 + b * .014)); M.tail.rotation.z = Math.sin(t * 4) * .12; M.tail.rotation.y = Math.sin(t * 4) * .25;
    var aL = M.aL, aR = M.aR;
    if (jumping) { var p = 1 - st.jump; jy = p < .14 ? 0 : Math.sin(Math.min(1, (p - .14) / .72) * Math.PI) * 50; drop = p < .14 ? Math.sin(p / .14 * Math.PI / 2) * 13 : (p > .86 ? Math.sin((1 - p) / .14 * Math.PI / 2) * 11 : Math.sin((p - .14) / .72 * Math.PI) * 5); ex = 1;
      aL.sh.rotation.set(-1.05, 0, -1.75); aR.sh.rotation.set(-1.05, 0, 1.75); aL.el.rotation.set(-.3, 0, -.9 + Math.sin(t * 26) * .2); aR.el.rotation.set(-.3, 0, .9 - Math.sin(t * 26) * .2); }
    else { aL.sh.rotation.set(-.25, 0, -.8 + Math.sin(t * 2) * .06); aL.el.rotation.set(0, 0, 0); aR.el.rotation.set(0, 0, st.wave ? .08 + Math.sin(t * 7) * .1 : 0); aR.sh.rotation.set(0, 0, st.wave ? 1.7 + Math.sin(t * 3.5) * .12 : .14 - Math.sin(t * 2) * .05); }
    if (ex === 5) { drop = 2; M.head.rotation.x += .12; }
    var a = Math.acos(Math.max(-1, Math.min(1, 1 - drop / 12))); M.LG.forEach(function (g) { g.hip.rotation.x = -a; g.kn.rotation.x = 2 * a; g.ank.rotation.x = -a; }); M.rig.position.y = -drop * 1.24;
    var tx = TX[M.l.sp + 'h' + ex]; if (tx && M.hm.map !== tx) { M.hm.map = tx; M.hm.emissiveMap = tx; }
    var bl = (t % 4.2) > 4.06 && !st.still, pl = Math.max(-1, Math.min(1, st.lx || 0)) * fr, pv = Math.max(-1, Math.min(1, st.ly || 0)) * fr;
    M.EY.forEach(function (e) { var m = ex === 1 ? 'n' : (ex === 2 && e.sd > 0 ? 'u' : ((bl && !jumping) ? 'u' : 'o')); e.O.visible = m === 'o'; e.dn.visible = m === 'u'; e.up.visible = m === 'n'; e.tear.visible = ex === 5 && e.sd < 0;
      var k = ex === 3 ? 1.13 : (ex === 4 ? .94 : 1); e.O.scale.set(k, ex === 4 ? .86 : k, 1); e.pu.position.set(pl * 2.4, -pv * 2, 0); });
    var dr = ex === 5 ? .42 : 0; M.ears.forEach(function (e, i) { var side = i ? -1 : 1; e.rotation.z += (side * -dr - e.rotation.z) * (st.still ? 1 : .15); });
    M.fox.position.y = jy; M.gr.scale.x = 1 - jy / 140; M.gr.material.opacity = .4 - jy / 260;
  }
  // kadrovi: sredina po visini i potrebna sirina/visina u jedinicama modela
  var FR = { live: [-30, 264, 300], full: [-28, 262, 300], head: [14, 236, 236], torso: [-102, 152, 152], legs: [-134, 134, 134], feet: [-146, 124, 124] };
  function shot(M, kind, w, h, hideFloor) { var f = FR[kind] || FR.full, asp = w / h, tan = Math.tan(12 * Math.PI / 180), d = Math.max(f[2] / (2 * tan), f[1] / (2 * tan * asp));
    CAM.aspect = asp; CAM.position.set(0, f[0], d); CAM.lookAt(0, f[0], 0); CAM.updateProjectionMatrix(); var part = kind === 'torso' || kind === 'legs' || kind === 'feet'; M.gr.visible = !hideFloor && !part; M.head.visible = !part; M.W.visible = true; R.setViewport(0, 0, w, h); R.setScissor(0, 0, w, h); R.clear(); R.render(S, CAM); M.W.visible = false; M.head.visible = true; }
  function blit(ctx, w, h, dw, dh) { ctx.clearRect(0, 0, dw, dh); ctx.drawImage(R.domElement, 0, 768 - h, w, h, 0, 0, dw, dh); }

  // ---------- male slike (pamte se)
  var LS = (function () { try { var o = JSON.parse(root.localStorage.getItem(LSK) || '{}'); return o.v === VER ? o : { v: VER, k: {}, n: [] }; } catch (e) { return { v: VER, k: {}, n: [] }; } })();
  function remember(key, url) { MEM[key] = url; if (url.length > 60000) return; LS.k[key] = url; LS.n.push(key); while (LS.n.length > 48) delete LS.k[LS.n.shift()]; try { root.localStorage.setItem(LSK, JSON.stringify(LS)); } catch (e) { LS.k = {}; LS.n = []; } }
  function cached(key) { return MEM[key] || LS.k[key] || ''; }
  function snap(l, kind, px, ex, cb) { var key = keyOf(l) + '|' + kind + '|' + px + '|' + (ex || 0), c = cached(key); if (c) return cb(c); SNQ.push({ l: l, kind: kind, px: px, ex: ex || 0, key: key, cb: cb }); load(tick0); }
  var snapBusy = false, sc2 = null;
  function nextSnap() { if (snapBusy || !SNQ.length) return; snapBusy = true; var j = SNQ.shift(), c = cached(j.key); if (c) { snapBusy = false; j.cb(c); return nextSnap(); }
    texs(need(j.l), function () { var M = build(j.l), w = Math.min(512, j.px * 2), h = j.kind === 'full' ? Math.min(768, Math.round(w * 1.6)) : w; if (j.kind === 'full') w = Math.round(h / 1.6);
      pose(M, .6, { yaw: j.kind === 'full' ? -.28 : -.2, ex: j.ex, still: 1, wave: j.kind === 'full' }); shot(M, j.kind, w, h, j.kind !== 'full');
      sc2 = sc2 || doc.createElement('canvas'); sc2.width = w; sc2.height = h; blit(sc2.getContext('2d'), w, h, w, h); var url = sc2.toDataURL('image/png'); kill(M); remember(j.key, url); snapBusy = false; j.cb(url); }); }

  // ---------- zivi prikazi
  var running = false, t0 = 0;
  function tick0() { if (!running) { running = true; t0 = performance.now(); root.requestAnimationFrame(tick); } }
  function tick(now) { var t = (now - t0) / 1000, alive = 0;
    for (var i = VIEWS.length - 1; i >= 0; i--) { var v = VIEWS[i]; if (!v.el.isConnected) { if (v.M) kill(v.M); VIEWS.splice(i, 1); continue; } alive++; if (!v.M || !v.vis) continue;
      var st = v.st; if (st.jump > 0) st.jump -= .022; if (!v.drag && !st.user) st.tyaw = Math.sin(t * .7 + v.ph) * .5; st.yaw += (st.tyaw - st.yaw) * .12; st.lx += ((v.drag ? 0 : v.px) - st.lx) * .1; st.ly += ((v.drag ? 0 : v.py) - st.ly) * .1; st.idle = !st.user;
      pose(v.M, t + v.ph, st); var w = v.bw, h = v.bh; shot(v.M, 'live', w, h, false); blit(v.ctx, w, h, v.cv.width, v.cv.height); }
    nextSnap(); if (alive || SNQ.length || snapBusy) root.requestAnimationFrame(tick); else running = false; }
  var IO = root.IntersectionObserver ? new IntersectionObserver(function (es) { es.forEach(function (e) { VIEWS.forEach(function (v) { if (v.el === e.target) v.vis = e.isIntersecting; }); }); }) : null;
  function mount(el, l, o) { o = o || {}; var cv = doc.createElement('canvas'), dpr = Math.min(root.devicePixelRatio || 1, 2), cw = el.clientWidth || o.w || 160, ch = Math.round(cw * 1.6);
    cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr); cv.style.cssText = 'display:block;width:100%;height:auto;touch-action:pan-y'; el.textContent = ''; el.appendChild(cv);
    var bw = Math.min(480, cv.width), bh = Math.round(bw * 1.6), v = { el: el, cv: cv, ctx: cv.getContext('2d'), M: null, vis: true, ph: VIEWS.length * 1.7, px: 0, py: 0, bw: bw, bh: bh, st: { yaw: -.25, tyaw: -.25, lx: 0, ly: 0, ex: o.ex || 0, jump: o.jump ? 1 : 0, wave: o.wave !== false } };
    VIEWS.push(v); if (IO) IO.observe(el);
    if (o.interactive) { var lx = 0, mv = 0; cv.style.cursor = 'grab';
      cv.addEventListener('pointerdown', function (e) { v.drag = true; lx = e.clientX; mv = 0; v.st.user = true; });
      root.addEventListener('pointermove', function (e) { if (!el.isConnected) return; var r = cv.getBoundingClientRect(); v.px = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - .5) * 2)); v.py = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - .35) * 2)); if (!v.drag) return; var d = e.clientX - lx; lx = e.clientX; mv += Math.abs(d); v.st.tyaw = Math.max(-.55, Math.min(.3, v.st.tyaw + d * .012)); }, { passive: true });
      root.addEventListener('pointerup', function () { if (v.drag) { v.drag = false; if (mv < 6 && v.st.jump <= 0) v.st.jump = 1; } }, { passive: true });
      root.addEventListener('pointercancel', function () { v.drag = false; }, { passive: true }); }   // skrol prstom preko lika prekida prevlacenje bez pointerup
    load(function () { texs(need(l), function () { if (!el.isConnected) return; v.M = build(l); tick0(); }); }); return v; }

  // ---------- popunjavanje mesta u stranici: <img data-u3="head|full|tile"> i <span data-u3="live">
  var EXN = { joy: 1, cheer: 1, wink: 2, wow: 3, fire: 4, sad: 5 };
  function wearOf(el) { try { return JSON.parse(el.getAttribute('data-w') || '{}'); } catch (e) { return {}; } }
  function hydrate() { var els = doc.querySelectorAll('[data-u3]:not([data-u3d])'), live = VIEWS.length;
    for (var i = 0; i < els.length; i++) { (function (el) { el.setAttribute('data-u3d', '1'); var kind = el.getAttribute('data-u3'), l = lookOf(el.getAttribute('data-av'), wearOf(el)), cls = ' ' + (el.className || '') + ' ', ex = 0, k;
      for (k in EXN) if (cls.indexOf(' ' + k + ' ') >= 0) ex = EXN[k];
      if (kind === 'live' && live < 3) { live++; var c = cached(keyOf(l) + '|full|256|0'); if (c) { el.style.backgroundImage = 'url(' + c + ')'; }
        var v = mount(el, l, { ex: ex, jump: cls.indexOf(' jump ') >= 0 || cls.indexOf(' cheer ') >= 0, wave: cls.indexOf(' st ') < 0, interactive: el.hasAttribute('data-touch') }); snap(l, 'full', 256, 0, function () {}); return; }
      var px = parseInt(el.getAttribute('width') || el.getAttribute('data-px') || '96', 10), kk = kind === 'live' ? 'full' : kind;
      if (kind === 'live') { var im = doc.createElement('img'); im.alt = ''; im.style.cssText = 'display:block;width:100%;height:auto'; el.textContent = ''; el.appendChild(im); el = im; px = 160; }
      snap(l, kk, Math.max(48, Math.min(256, px)), ex, function (url) { if (el.tagName === 'IMG') el.src = url; else el.style.backgroundImage = 'url(' + url + ')'; }); })(els[i]); } }
  var hq = 0; function hydSoon() { if (hq) return; hq = 1; (root.requestAnimationFrame || setTimeout)(function () { hq = 0; hydrate(); }); }

  // ---------- zamena starih 2D funkcija u ULOV_WEAR (isti pozivi, novi izlaz)
  var BLANK = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var INGAME = /\/igra\//.test(root.location.pathname);
  function patch(WR) {
    var keep = function (arr, f) { for (var i = arr.length - 1; i >= 0; i--) if (!f(arr[i])) arr.splice(i, 1); };
    keep(WR.ITEMS, function (i) { return HAS[i[0]]; }); keep(WR.EARN, function (i) { return HAS[i[0]]; }); keep(WR.AV, function (a) { return SPMAP[a[0]]; }); keep(WR.AVP, function () { return false; });
    WR.ITEMS.forEach(function (i) { if (NAMES[i[0]]) i[2] = NAMES[i[0]]; });
    // komadi i kompleti bez 3D oblika ne postoje za aplikaciju: server moze da ih dodeli, ali se ne prikazuju ni kao nagrada
    var bk; for (bk in WR.BY) if (!HAS[bk]) delete WR.BY[bk]; if (WR.LINES) for (bk in WR.LINES) delete WR.LINES[bk];
    var kindOf = { hat: 'head', eye: 'head', neck: 'torso', bdg: 'torso', top: 'torso', jkt: 'torso', bot: 'legs', shoe: 'feet' };
    function attrs(av, wear) { return ' data-av="' + esc(av === 'gost' ? 'lisica' : av) + '" data-w="' + esc(JSON.stringify(WR.clean(wear))) + '"'; }
    WR.svg = function (id, size, wear, cls) { size = size || 64; var l = lookOf(id, WR.clean(wear)), c = cached(keyOf(l) + '|head|' + Math.max(48, Math.min(256, size)) + '|0');
      return '<img class="' + (cls || 'av') + ' u3' + (id === 'gost' ? ' u3g' : '') + '" data-u3="head"' + attrs(id, wear) + ' width="' + size + '" height="' + size + '" alt="" src="' + (c || BLANK) + '"' + (c ? ' data-u3d="1"' : '') + '>'; };
    WR.fig = function (av, g, wear, o) { o = o || {}; var w = o.w || 120, live = w >= 84 && !o.still && !INGAME;   // u igri lik je slika: tabla ne sme da deli kadrove sa 3D prikazom
      return '<span class="fig u3f ' + esc(o.cls || '') + '" data-u3="' + (live ? 'live' : 'full') + '"' + attrs(av, wear) + (w >= 150 ? ' data-touch="1"' : '') + ' data-px="' + w + '" style="display:inline-block;width:' + w + 'px;max-width:100%;aspect-ratio:5/8;background:center/contain no-repeat;vertical-align:bottom">' + (live ? '' : '') + '</span>'; };
    var fig0 = WR.fig; WR.fig = function (av, g, wear, o) { o = o || {}; if ((o.w || 120) >= 84 && !o.still) return fig0(av, g, wear, o); var l = lookOf(av === 'gost' ? 'lisica' : av, WR.clean(wear)), px = Math.max(48, Math.min(256, o.w || 120)), c = cached(keyOf(l) + '|full|' + px + '|0');
      return '<img class="fig u3 ' + esc(o.cls || '') + '" data-u3="full"' + attrs(av, wear) + ' width="' + (o.w || 120) + '" height="' + Math.round((o.w || 120) * 1.6) + '" alt="" src="' + (c || BLANK) + '"' + (c ? ' data-u3d="1"' : '') + ' style="max-width:100%;height:auto">'; };
    WR.tile = function (av, g, id) { var it = WR.BY[id], w = {}; if (!it) return ''; w[it[1]] = id; var kind = kindOf[it[1]] || 'head', l = lookOf(av, w), c = cached(keyOf(l) + '|' + kind + '|72|0');
      return '<img class="u3 u3t" data-u3="' + kind + '"' + attrs(av, w) + ' width="72" height="72" alt="" src="' + (c || BLANK) + '"' + (c ? ' data-u3d="1"' : '') + '>'; };
    WR.card = function (d) { d = d || {}; var l = lookOf(d.av, WR.clean(d.wear)), img = cached(keyOf(l) + '|full|256|0'), L = '#c8ff2e', W2 = '#fff6ea', K = '#111412', F = ' font-family="\'Arial Black\',\'Helvetica Neue\',Helvetica,Arial,sans-serif" font-weight="900"', F2 = ' font-family="\'Helvetica Neue\',Helvetica,Arial,sans-serif" font-weight="700"', w = d.w || 1080;
      function tx(s, x, y, size, fill, heavy, end) { s = String(s == null ? '' : s); var est = s.length * size * (heavy ? .78 : .64); if (est > 312) size = Math.floor(size * 312 / est * 10) / 10; return '<text x="' + x + '" y="' + y + '" font-size="' + size + '" fill="' + fill + '"' + (end ? ' text-anchor="end"' : '') + (heavy ? F : F2) + '>' + esc(s) + '</text>'; }
      return '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 360 640" width="' + w + '" height="' + Math.round(w * 640 / 360) + '"><rect width="360" height="640" fill="' + K + '"/><path d="M-40 250L400-20v40L-40 290z" fill="' + L + '" opacity=".9"/><path d="M-40 304L400 34v8L-40 312z" fill="' + L + '" opacity=".35"/>' +
        '<rect x="24" y="24" width="34" height="34" fill="' + L + '"/><path d="M33 33l15 15M49.500 35.500V49.500H35.500" fill="none" stroke="' + K + '" stroke-width="5"/><path d="M70 24v28h17V24M99 24v28h17M127 27h17v25h-17zM155 24l9.500 26 9.500-26" fill="none" stroke="' + W2 + '" stroke-width="6.500" stroke-miterlimit="2"/>' +
        '<text x="336" y="46" text-anchor="end" font-size="9.500" letter-spacing="2" fill="' + W2 + '" opacity=".8"' + F2 + '>LOVAC NA SNIŽENJA</text>' + (img ? '<image x="55" y="62" width="250" height="400" href="' + img + '" xlink:href="' + img + '"/>' : '') +
        '<rect x="24" y="480" width="44" height="5" fill="' + L + '"/>' + tx(String(d.nick || 'Lovac').slice(0, 20).toUpperCase(), 24, 520, 30, W2, 1) + tx(String(d.title || '').toUpperCase(), 24, 544, 12, L, 0) + tx(String(d.small || '').toUpperCase(), 24, 568, 10, W2, 0) + tx(d.big == null ? '' : d.big, 24, 600, 38, L, 1) +
        '<path d="M24 608H336" stroke="' + W2 + '" stroke-opacity=".25"/>' + tx(String(d.url || '').replace(/^https?:\/\//, ''), 24, 626, 10, W2, 0) + tx('NAĐI SVOJ ULOV ↘', 336, 626, 10, L, 0, 1) + '</svg>'; };
  }
  var api = { lookOf: lookOf, mount: mount, snap: snap, hydrate: hydrate, has: function (id) { return !!HAS[id]; }, cached: cached, keyOf: keyOf };
  // bez WebGL-a ostaje stari 2D lik (wear.js): portal i igra rade, samo bez 3D
  var GLOK = (function () { try { var c = doc.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } })();
  if (!GLOK) return;
  root.ULOV_3D = api;
  if (root.ULOV_WEAR) patch(root.ULOV_WEAR);
  if (doc && root.MutationObserver) { new MutationObserver(hydSoon).observe(doc.documentElement, { childList: true, subtree: true }); if (doc.readyState !== 'loading') hydSoon(); else doc.addEventListener('DOMContentLoaded', hydSoon); }
})(window);
