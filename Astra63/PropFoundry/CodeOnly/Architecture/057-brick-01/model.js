import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Three north-light spans. The 13.5 x 9 m shed has its loading doors on +Z.
export const view=[.76,.51,1];
export function createProp(){
  const root=new THREE.Group(), batches=new Map(), pi=Math.PI;
  root.name='North-light weaving shed';
  let s=1906;
  const rnd=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296);
  const mat=(name,color,roughness=.78,metalness=.04,extra={})=>new THREE.MeshStandardMaterial({name,color,roughness,metalness,...extra});
  function paint(n,draw){
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=n;
    draw(canvas.getContext('2d'),n);
    const tex=new THREE.CanvasTexture(canvas);
    tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
    tex.colorSpace=THREE.SRGBColorSpace;
    tex.anisotropy=4; return tex;
  }
  // A 4 m repeat at sixteen stretchers by forty courses.
  const bond=paint(1024,(c,n)=>{
    c.fillStyle='#937e6b'; c.fillRect(0,0,n,n);
    const w=n/16,h=n/40;
    for(let j=0;j<40;j++)for(let i=-1;i<16;i++){
      const x=i*w+(j%2)*w/2,y=j*h,t=Math.round(25*rnd()-12);
      c.fillStyle='rgb('+(167+t)+','+(84+t)+','+(60+t*.7)+')';
      c.fillRect(x+1,y+1,w-2,h-2);
      c.fillStyle='#ffbe8244'; c.fillRect(x+2,y+1,w-4,1.6);
      c.fillStyle='#572f285e'; c.fillRect(x+1,y+h-3,w-2,2);
      c.fillRect(x+w-2,y,1,h);
    }
    for(let i=0;i<26000;i++){
      c.fillStyle=i%2?'#54291b14':'#ffce9d17'; c.fillRect(rnd()*n,rnd()*n,1+rnd()*8,1+rnd()*3);
    }
  });
  const glazing=paint(512,(c,n)=>{
    let g=c.createLinearGradient(0,0,0,n);
    for(const [k,col] of [[0,'#a5c3bc'],[.2,'#86abad'],[.52,'#588895'],[.75,'#436d79'],[1,'#304d5a']])g.addColorStop(k,col);
    c.fillStyle=g;c.fillRect(0,0,n,n);
    for(let i=0;i<6;i++)for(let j=0;j<6;j++){
      c.fillStyle=rnd()<.5?'#f3edcb17':'#193d4b22'; c.fillRect(i*n/6,j*n/6,n/6,n/6);
    }
    for(const x of [40,112,405,426,708]){
      c.fillStyle='#ecfff418';c.beginPath();c.moveTo(x,0);c.lineTo(x+rnd()*70,0);
      c.lineTo(x-354,n);c.lineTo(x-390,n);c.fill();
    }
    c.fillStyle='#eee6c30c';
    for(let i=0;i<280;i++)c.fillRect(n*rnd(),n*rnd(),1,rnd()*90);
  });
  const brick=mat('Red-orange kiln brick',0xffffff,.93,0,{map:bond}),
    header=mat('Deep fired brick',0x903f2d),warm=mat('Pressed terracotta',0xb56042),
    red=mat('Vermilion arch brick',0xa54b33),stone=mat('Buff dressed sandstone',0xe0c599),
    cap=mat('Honed coping stone',0xb8a284), granite=mat('Rough foundation',0x817362),
    iron=mat('Blackened iron',0x304246,.47,.46),teal=mat('Bottle-green sash enamel',0x255052,.38,.33),
    shade=mat('Deep window recess',0x25363a), glass=mat('Rolled daylight glass',0xffffff,.29,.22,{map:glazing}),
    oil=mat('Weathered zinc gutter',0x516667,.48,.54), zinc=mat('Battens in folded zinc',0x718887,.46,.56),
    roof=mat('Blue slate zinc roof',0x48636b,.54,.52), roof2=mat('Repaired roof sheet',0x516b74,.56,.47),
    oak=mat('Teal-painted oak',0x2c6864), oak2=mat('Faded oak boards',0x36716c),
    ochre=mat('Aged bronze latches',0xb78345,.38,.65), soot=mat('Soot-stained brick',0x653f34), dark=mat('Flue interior',0x242729);
  let frame=new THREE.Matrix4();
  function face(x,z,a=0){
    frame.makeRotationY(a);frame.setPosition(x,0,z);
  }
  function emit(g,m,x=0,y=0,z=0,ax=0,ay=0,az=0){
    if(g.index)g=g.toNonIndexed();
    g.clearGroups();
    const M=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(ax,ay,az));
    M.setPosition(x,y,z);g.applyMatrix4(M);
    if(m===brick && g.userData.keepUV!==true){
      const {normal,position,uv}=g.attributes;
      for(let i=0;i<uv.count;i++){
        const u=Math.abs(normal.getX(i))>.8?position.getZ(i):position.getX(i);
        uv.setXY(i,u/4,position.getY(i)/4);
      }
    }
    g.applyMatrix4(frame);
    if(!batches.has(m))batches.set(m,[]);
    batches.get(m).push(g);
  }
  function box(x,y,z,w,h,d,m,r=0,rz=0,rx=0){
    emit(r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d),m,x,y,z,rx,0,rz);
  }
  function cyl(x,y,z,r,h,m,n=12,rx=0,lower=r){
    emit(new THREE.CylinderGeometry(r,lower,h,n),m,x,y,z,rx);
  }
  function slab(points,z,d,m,uvFrame){
    const shape=new THREE.Shape(points.map(([x,y])=>new THREE.Vector2(x,y)));
    const g=new THREE.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false});
    if(uvFrame){
      const [x,y,w,h]=uvFrame,{uv,position:p}=g.attributes;
      for(let i=0;i<uv.count;i++)uv.setXY(i,(p.getX(i)-x)/w,(p.getY(i)-y)/h);
    }
    emit(g,m,0,0,z);
  }
  function arch(x,w,door=false){
    const a=w/2, bottom=door?.12:.88,spring=3.45,rise=.62,R=(a*a+rise*rise)/(2*rise);
    const cy=spring+rise-R,angle=Math.asin(a/R);
    const pt=(t,r=R)=>[x+Math.sin(t)*r,cy+Math.cos(t)*r];
    const ring=(d,b)=>[[x-a-d,b],[x+a+d,b],...Array.from({length:21},(_,i)=>pt(angle-angle*i/10,R+d))];
    slab(ring(.10,bottom-.06),.012,.086,shade);
    slab(ring(.035,bottom),.09,.04,teal);
    slab(ring(0,bottom+.04),.123,.03,glass,[x-a,bottom,w,spring+rise-bottom]);
    for(let i=-7;i<=7;i++){
      let t0=(i-.47)*angle/7.5,t1=(i+.47)*angle/7.5;
      let rr=R+(i===0?.46:.33);
      slab([pt(t0,R+.067),pt(t1,R+.067),pt(t1,rr),pt(t0,rr)],.004,i===0?.29:.216,
        i===0?stone:i%3===0?warm:red);
    }
    for(const sign of [-1,1]){
      const X=x+sign*(a+.16);
      box(X,(spring+bottom)/2,.096,.23,spring-bottom,.199,header,.013);
      box(X,spring-.03,.132,.37,.164,.296,stone,.019);
      box(x+sign*a,(spring+bottom)/2,.185,.081,spring-bottom,.105,teal);
    }
    const panel=door?3.02:bottom;
    for(let i=1;i<6;i++){
      const u=w*i/6-a,up=cy+Math.sqrt(R*R-u*u);
      box(x+u,(panel+up)/2,.182,i===3?.074:.043,up-panel,.062,teal);
    }
    box(x,spring,.183,w,.086,.084,teal);
    box(x,panel,.18,w,.086,.078,teal);
    if(!door){
      for(let j=1;j<=4;j++)box(x,bottom+(spring-bottom)*j/5,.177,w,.044,.069,teal);
      box(x,.8,.127,w+.58,.173,.32,stone,.023);
      box(x,.682,.085,w+.36,.084,.215,header);
      return;
    }
    box(x,1.54,.157,w,2.97,.065,shade);
    for(let i=0;i<20;i++)box(x-a+w*(i+.5)/20,1.52,.19,w/20-.009,2.93,.062,i%4===0?oak2:oak);
    for(const k of [-1,1]){
      const X=x+k*w/4,L=w/2-.15;
      for(const t of [-1,1])box(X+t*L/2,1.52,.244,.125,2.93,.10,teal,.014);
      for(const h of [.153,1.55,2.91])box(X,h,.25,L,.145,.11,teal,.012);
      for(const t of [-1,1]){
        box(X,1.54+t*.69,.235,Math.hypot(L-.1,1.24),.105,.08,oak2,0,-t*k*Math.atan2(1.24,L-.1));
        for(const h of [.32,2.72]){
          box(X+k*.38,h,.28,.65,.085,.07,iron);
          cyl(X+k*(.36+t*.225),h,.334,.029,.04,ochre,8,pi/2);
        }
      }
      box(x+k*.15,1.4,.282,.112,.35,.052,iron,.02);
      cyl(x+k*.15,1.405,.37,.027,.27,ochre);
      for(const h of [1.29,1.53])cyl(x+k*.15,h,.32,.024,.105,ochre,10,pi/2);
    }
    box(x,.045,.235,w+.24,.09,.52,granite,.01);
    box(x,3.105,.266,w+.45,.2,.27,iron,.018);
    const slope=.21;
    box(x,3.14,.65,w+.6,.092,1.12,roof,.02,0,slope);
    for(let i=-4;i<=4;i++)box(x+i*(w+.52)/8,3.191,.65,.035,.053,1.13,zinc,0,0,slope);
    box(x,3.016,1.19,w+.66,.14,.1,oil,.018);
    for(const k of [-1,1]){
      box(x+k*(a+.15),2.705,.54,.08,.086,1.05,iron,0,0,-.65);
      cyl(x+k*(a+.15),2.454,.255,.055,.123,ochre,8,pi/2);
    }
  }
  function pipe(x){
    cyl(x,2.242,.376,.065,4.065,oil,10);
    cyl(x,4.396,.376,.168,.28,oil,8,0,.073);
    cyl(x,4.538,.376,.179,.075,iron,8);
    for(const h of [.42,1.69,3.28,4.18]){
      cyl(x,h,.376,.086,.083,iron,10);
      box(x,h,.262,.124,.062,.18,oil);
    }
    cyl(x,.186,.432,.076,.209,oil,10,-.78);
    cyl(x,.104,.525,.083,.091,iron,10,pi/2);
  }
  function elevation(x,z,rot,n,w,loading,back=false){
    face(x,z,rot);
    const W=n*w;
    box(0,.167,.035,W+.08,.334,.23,granite,.021);
    box(0,.362,.062,W+.16,.12,.291,cap,.02);
    box(0,4.641,.044,W+.14,.222,.235,header);
    box(0,4.804,.085,W+.29,.148,.286,stone,.021);
    box(0,4.498,.06,W+.12,.073,.156,warm);
    for(let i=0;i<n;i++)arch(-W/2+w*(i+.5),w===3?2.044:3.035,loading===i);
    for(let i=0;i<=n;i++){
      const X=-W/2+w*i;
      box(X,2.47,.042,.428,4.38,.346,brick);
      box(X,.34,.064,.539,.67,.406,granite,.022);
      box(X,.685,.073,.55,.14,.421,cap,.018);
      box(X,4.458,.077,.555,.163,.427,warm,.019);
      box(X,4.613,.084,.626,.155,.46,cap,.016);
      if(i&&i<n&&(w===4.5||back))pipe(X);
      else{
        box(X,3.93,.23,.22,.22,.039,iron,0,pi/4);
        cyl(X,3.93,.266,.055,.055,ochre,8,pi/2);
      }
    }
  }
  box(0,2.4,0,13.5,4.8,9,brick);
  elevation(0,4.5,0,3,4.5,1);
  elevation(0,-4.5,pi,3,4.5,-1);
  elevation(6.75,0,pi/2,3,3,-1);
  elevation(-6.75,0,-pi/2,3,3,2,true);
  const run=4.5,rise=2.32,incline=Math.atan2(rise,run),len=Math.hypot(run,rise);
  for(let i=0;i<3;i++){
    let low=-6.75+i*run,high=low+run,mid=(low+high)/2;
    for(const end of [-1,1]){
      face(end===1?low:high,4.5*end,end===1?0:pi);
      const X=u=>end===1?u:run-u;
      slab([[X(0),4.83],[X(run),4.83],[X(run),7.15]],-.22,.22,brick);
      box(X(2.26),5.941,.064,len-.215,.098,.171,header,0,end*incline);
      box(X(4.374),5.921,.031,.263,2.126,.25,header,.018);
      // Louvered cast-iron oculus in the high corner of each toothed gable.
      const u=X(3.224);
      cyl(u,5.642,.038,.49,.11,warm,24,pi/2);
      cyl(u,5.642,.109,.405,.097,stone,24,pi/2);
      cyl(u,5.642,.163,.323,.051,shade,24,pi/2);
      for(let j=-2;j<=2;j++)box(u,5.642+.11*j,.203,2*Math.sqrt(.312**2-(.11*j)**2),.054,.067,oil,0,0,.38);
      cyl(u,5.642,.047,.48,.082,red,24,pi/2);
    }
    face(high,0,pi/2);
    box(0,5.964,-.112,8.76,2.238,.125,iron);
    for(let p=-1;p<=1;p++){
      box(p*2.9,5.99,-.026,2.893,2.065,.085,glass);
      for(let j=-1;j<=1;j++)box(p*2.9+j*.725,6,.058,.055,2.116,.082,teal);
    }
    for(let j=-1.5;j<=1.5;j++)box(j*2.9,5.997,.03,.128,2.185,.194,teal,.012);
    for(const h of [4.986,5.665,6.348,7.027])box(0,h,.088,8.801,.08,.135,oil);
    box(0,4.922,.05,9.183,.11,.318,oil,.011);
    face(0,0);
    const highY=7.197;
    for(let j=-7;j<=7;j++){
      box(mid,6.037,j*.63,len+.179,.125,.63,(j+2*i)%5===1?roof2:roof,0,incline);
      box(mid-.034,6.105,j*.63+.314,len+.165,.07,.047,zinc,0,incline);
    }
    box(high,highY,.001,.217,.17,9.556,zinc,.032);
    for(const z of [-4.745,4.745]){
      box(mid,6.014,z,len+.21,.166,.122,teal,.019,incline);
      box(mid-.044,6.106,z,len+.19,.063,.151,zinc,0,incline);
    }
  }
  box(-6.836,4.84,0,.237,.141,9.475,oil,.032);
  // One small tapered boiler flue, keyed into the west bay.
  const cx=-5.682,cz=-3.32;
  box(cx,5.62,cz,1.59,.28,1.59,oil,.037,incline);
  const shaft=new THREE.CylinderGeometry(.453,.716,4.51,24).toNonIndexed();
  const uv=shaft.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i),1.13*uv.getY(i));
  shaft.userData.keepUV=true;
  emit(shaft,brick,cx,7.305,cz);
  for(let j=0;j<4;j++){
    const y=6.4+j*.762; cyl(cx,y,cz,.74-(y-5)*.058,.065,iron,24);
  }
  cyl(cx,9.19,cz,.531,.142,header,24,0,.483);
  cyl(cx,9.31,cz,.568,.135,cap,24);
  cyl(cx,9.505,cz,.53,.3,soot,24);
  cyl(cx,9.681,cz,.612,.163,header,24);
  cyl(cx,9.768,cz,.481,.023,dark,24);
  for(const [m,gs] of batches){
    const result=new THREE.Mesh(mergeGeometries(gs),m);
    result.name=m.name;root.add(result);
  }
  return root;
}
