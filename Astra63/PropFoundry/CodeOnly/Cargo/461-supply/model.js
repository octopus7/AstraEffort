// 천으로 덮은 짐 · a waxed cloth over a lashed travelling load.
// Long side along X, belt buckle toward +Z. Base on the two shipping cleats.
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view=[.53,.484,1];

export function createProp(){
  const root=new THREE.Group();
  root.name='Camp supplies | canvas-covered freight';
  const {sin,cos,exp,abs,PI}=Math;
  const TAU=2*PI, V=(...a)=>new THREE.Vector3(...a), C=c=>new THREE.Color(c);
  const clamp=x=>Math.min(1,Math.max(0,x));
  const mix=(a,b,t)=>a+(b-a)*t;
  const bell=(x,w)=>exp(-((x/w)**2));
  const offset=(p,n,d)=>p.clone().addScaledVector(n,d);
  const color=(c,m)=>C(c).multiplyScalar(m);
  let seed=467343;
  const rand=()=> (seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296;
  // Small tileable weave and laid hemp maps. All large creases are geometry.
  function fabric(hemp){
    const canvas=document.createElement('canvas');
    const n=canvas.width=canvas.height=256;
    const ctx=canvas.getContext('2d'),img=ctx.createImageData(n,n);
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){
      const j=4*(x+y*n), phase=TAU*(x+3*y)/n;
      const twist=.5+.5*cos(phase+.037*sin(phase*13));
      const l=hemp ? 126+118*twist**.24+9*sin(phase*8)+(rand()-.5)*14 :
        230+(rand()-.5)*22+6*cos(x*PI/2)+5*sin(y*PI/2)+4*sin((x-y)*PI/8);
      img.data.set([l,l,l,255],j);
    }
    ctx.putImageData(img,0,0);
    if(!hemp)for(let i=0;i<138;i++){
      ctx.fillStyle=rand()>.5?'rgba(80,72,66,.125)':'rgba(255,249,228,.28)';
      ctx.fillRect(rand()*256,rand()*256,1,4+rand()*22);
    }
    const t=new THREE.CanvasTexture(canvas);
    t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;
    return t;
  }
  const layers=[];
  function layer(name,metalness,roughness,map=null,side=THREE.FrontSide){
    const l={pos:[],uv:[],idx:[],col:[],mat:new THREE.MeshStandardMaterial({
      name,vertexColors:true,metalness,roughness,map,side})};
    layers.push(l);return l;
  }
  const cloth=layer('Waxed sea-green canvas | woven golden selvedge',0,.812,fabric(false),THREE.DoubleSide);
  const hemp=layer('Three-strand flax cordage',0,.78,fabric(true));
  const hide=layer('Cognac leather and waxed linen thread',.015,.595);
  const metal=layer('Dark corner irons and rubbed brass hardware',.68,.415);
  const wood=layer('Oiled chestnut battens and skids',0,.673);
  const steel='#455464',brass='#d48b39',rope='#d8a55d',leather='#783729';
  function vert(l,p,c,u,v){
    const i=l.pos.length/3;
    l.pos.push(...p);l.col.push(c.r,c.g,c.b);l.uv.push(u,v);return i;
  }
  function join(l,prev,next){
    for(let k=1;k<prev.length;k++)
      l.idx.push(prev[k-1],next[k-1],next[k],prev[k-1],next[k],prev[k]);
  }
  function add(l,g,c,scale=1){
    const start=l.pos.length/3;
    const {position:p,uv}=g.attributes;
    for(let j=0;j<p.count;j++){
      const pt=V().fromBufferAttribute(p,j);
      vert(l,pt,color(c,.945+.09*pt.y+.026*cos(pt.x*19+pt.z*7)),uv.getX(j)*scale,uv.getY(j));
    }
    if(g.index) for(const i of g.index.array)l.idx.push(start+i);
    else for(let i=0;i<p.count;i++)l.idx.push(start+i);
    g.dispose();
  }
  function block(l,c,x,y,z,w,h,d,r=.008){
    const g=new RoundedBoxGeometry(w,h,d,1,r);
    add(l,g.translate(x,y,z),c);
  }
  function rivet(x,y,z,r,c,turn=false){
    const g=new THREE.CylinderGeometry(r*.81,r,r*.39,8);
    if(turn)g.rotateZ(-PI/2);else g.rotateX(PI/2);
    add(metal,g.translate(x,y,z),c);
  }
  function line(l,c,raw,r,n,sides=7,closed=false){
    const curve=new THREE.CatmullRomCurve3(raw.map(v=>v.isVector3?v:V(...v)),closed);
    const g=new THREE.TubeGeometry(curve,n,r,sides,closed);
    add(l,g,c,l===hemp?Math.max(1,Math.round(curve.getLength()/.0245)):1);
    if(!closed && l===hemp){
      for(const p of [curve.points[0],curve.points.at(-1)]){
        const cap=new THREE.SphereGeometry(r*.99,7,4);
        add(l,cap.translate(...p),c);
      }
    }
  }
  // Only the lower section of the chest is visible beneath the drape.
  block(wood,'#553220',0,.201,0,1.255,.316,.744,.012);
  for(let i=0;i<3;i++){
    const y=.1005+.112*i;
    for(const s of [-1,1]){
      block(wood,['#844421','#a55e31','#854522'][i],0,y,s*.379,1.283,.111,.034,.007);
      block(wood,['#985129','#824623','#94502a'][i],s*.642,y,0,.034,.11,.765,.006);
    }
  }
  for(const s of [-1,1]){
    block(wood,'#68412b',s*.545,.029,0,.173,.058,.793,.01);
    for(const z of [-1,1]){
      block(metal,steel,.59*s,.203,z*.397,.145,.323,.017,.005);
      block(metal,steel,.658*s,.203,z*.342,.019,.323,.12,.005);
      rivet(.568*s,.088,.407*z,.018,'#ac844f');
      rivet(.667*s,.088,.31*z,.017,'#9ba0a1',true);
    }
  }
  // A rectangular top opens into rounded corners at the shoulder. The
  // skirt is sampled on the same contours as the binding and the two ropes.
  const W=.555,D=.29, tie=.37;
  const indent=x=>bell(abs(x)-tie,.027);
  function height(x,z){
    const step=1/(1+exp((x+.022+z*.145)*19));
    return .691+.152*step+.061*cos(4.96*z)+.011*sin(8*x-3*z)+.012*sin(13*z+4*x)
      -.026*indent(x)+.01*bell(abs(x)-tie-.047,.033)
      +.013*cos(34*z+10*x)*bell(x+.048,.103);
  }
  function roofColor(x,z){
    const c=C('#377579').lerp(C('#517f7a'),.48+.41*sin(11*x+3*z));
    return c.multiplyScalar(.966+.075*cos(x*13-z*12)-.31*indent(x));
  }
  const xs=Array.from({length:37},(_,i)=>W*(i/18-1));
  for(const s of [-1,1])for(const dx of [-.013,.013])xs.push(s*tie+dx);
  xs.sort((a,b)=>a-b);
  const zs=Array.from({length:17},(_,i)=>D*(i/8-1));
  const terrace=[];
  for(const z of zs){
    const row=xs.map(x=>vert(cloth,V(x,height(x,z),z),roofColor(x,z),x*2.1,z*2.1));
    if(terrace.length)join(cloth,terrace.at(-1),row);
    terrace.push(row);
  }
  const routes=[];
  function route(x,z,nx,nz){
    const a=Math.atan2(x+nx*.15,z+nz*.15);
    const corner=(2*nx*nz)**2;
    const hem=.181+.047*cos(2*a+.21)+.042*sin(3*a-.4)
      -.091*corner+.011*sin(12*a)+.016*cos(8*a+.8);
    return {x,z,nx,nz,n:V(nx,0,nz),corner,a,hem:Math.max(.05,Math.min(.267,hem)),top:height(x,z)};
  }
  for(let j=0;j<4;j++){
    const h=j*PI/2;
    const xc=j===0||j===1?W:-W, zc=j===0||j===3?D:-D;
    const lane=j%2?zs:xs;
    for(const u of lane)routes.push(route(j%2?xc:j===0?u:-u,j%2?j===1?-u:u:zc,Math.round(sin(h)),Math.round(cos(h))));
    for(let i=1;i<12;i++){
      const a=h+i*PI/24;
      routes.push(route(xc,zc,sin(a),cos(a)));
    }
  }
  routes.push(routes[0]);
  // Cross sections run from shoulder to hem; custom samples crease the cloth
  // under the girth, then turn its edge inwards to give the doubled hem weight.
  const cuts=[];
  const cut=(y,r,ny,color=null,amount=1)=>cuts.push({y,r,ny,color,amount});
  for(let j=0;j<=8;j++){
    const a=PI*j/16;
    cut(q=>q.top-.155*(1-cos(a)),.155*sin(a),cos(a));
  }
  for(let j=1;j<=3;j++)cut(q=>mix(q.top-.155,.488,j/3),.155,0);
  for(const [y,r] of [[.473,.151],[.459,.14],[.443,.137],[.404,.137],[.385,.139],[.371,.154],[.355,.159]])
    cut(()=>y,r,0);
  for(let j=1;j<=3;j++)cut(q=>mix(.355,q.hem+.066,j/3),.159+j*.001,0);
  for(const [dy,r,c,b] of [
    [.058,.162,null,1.02],[.052,.163,'#cab279',1],[.047,.164,'#cfb579',1],
    [.043,.164,null,.84],[.033,.165,null,.91],[.03,.166,'#d5a34e',1],
    [.014,.168,'#daa94f',1],[.01,.168,'#285253',1],[.003,.168,'#2d5d62',1],
    [0,.165,'#2b504e',1],[.002,.158,'#153b3c',1],[.017,.155,'#163633',1]
  ])cut(q=>q.hem+dy,r,0,c,b);
  function drape(q,k){
    const t=cuts[k],y=t.y(q),{a,corner,x,z,n,nx,nz}=q;
    const loosen=1-bell(y-.421,.059), apron=clamp((.445-y)/.255);
    const cord=indent(x);
    const ripple=.006*sin(16*a+y*7)+.005*cos(23*a-y*8.4)+.008*sin(9*a-y*4);
    const pleat=corner*(.026+.025*sin(4.8*(nx-nz)+y*7));
    const fold=loosen*(1-t.ny)*(.015*apron+(.65+apron)*ripple+pleat*(.63+1.02*apron))*(1-cord);
    let R=t.r+fold-.015*cord*(1-t.ny)*loosen;
    if(y<.391){
      // Clearance over the crate's angle irons without flattening pleats.
      const limit=(.113*abs(nx)+.117*abs(nz)+.007)*clamp((.391-y)/.022);
      R=.5*(R+limit+Math.sqrt((R-limit)**2+.000046));
    }
    const pos=V(x+nx*R,y,z+nz*R);
    const c=t.color?C(t.color):roofColor(x,z).lerp(C('#21535a'),.59*(1-t.ny));
    const shade=1-.19*bell(y-.423,.055)+(.098*sin(19*a+y*3)+fold*4.5-.08*cord)*(1-t.ny);
    return [pos,c.multiplyScalar(shade*t.amount)];
  }
  for(let j=0,last=null;j<cuts.length;j++){
    const row=routes.map((q,i)=>{
      const [p,c]=drape(q,j);
      if(j===0){
        if(q.nz===1)return terrace.at(-1)[xs.indexOf(q.x)];
        if(q.nz===-1)return terrace[0][xs.findIndex(u=>abs(u-q.x)<.00001)];
        const z=zs.findIndex(u=>abs(u-q.z)<.00001);
        return terrace[z][q.x>0?xs.length-1:0];
      }
      return vert(cloth,p,c,10*i/(routes.length-1),2.1*p.y);
    });
    if(last)for(let i=1;i<row.length;i++){
      cloth.idx.push(last[i-1],row[i-1],row[i]);
      if(last[i-1]!==last[i])cloth.idx.push(last[i-1],row[i],last[i]);
    }
    last=row;
  }

  // Full leather cinch. Slight raised welt on both sides of a recessed field.
  let prev;
  for(const [y,r,c] of [[.462,.139,'#4e2a1a'],[.46,.153,'#ac5e2f'],[.454,.157,'#c07942'],
    [.449,.156,leather],[.398,.156,leather],[.392,.157,'#a55e32'],[.386,.155,'#c67e46'],[.382,.14,'#52251c']]){
    const row=routes.map(q=>vert(hide,V(q.x+q.nx*r,y,q.z+q.nz*r),color(c,.94+.08*cos(q.a*4)),q.a,y));
    if(prev)join(hide,prev,row);prev=row;
  }
  // Rolled rectangular frame and tongue, a keeper and hand-punched holes.
  block(hide,'#8e4225',-.079,.423,.453,.341,.063,.014,.006);
  block(hide,'#b46134',-.196,.423,.462,.036,.093,.019,.006);
  const fz=.473;
  const frame=[[.035,.37],[.146,.37],[.16,.379],[.16,.466],[.146,.477],[.035,.477],[.022,.466],[.022,.38]];
  line(metal,brass,frame.map(([x,y])=>[x,y,fz]),.0105,40,8,true);
  block(metal,brass,.09,.424,.471,.013,.099,.015,.005);
  block(metal,'#deb067',.054,.423,.483,.08,.011,.012,.004);
  for(const x of [-.137,-.091,-.045,.001])rivet(x,.423,.46,.0085,'#301a11');
  for(const x of [.207,.256])rivet(x,.423,.446,.012,brass);

  // Twin lashings actually follow the depressed channels in the cloth.
  for(const s of [-1,1]){
    const x=tie*s;
    const around=[];
    function side(zSign){
      const q=route(x,zSign*D,0,zSign);
      const strip=[];
      for(let j=0;j<cuts.length-4;j++){
        if([2,5,10,13,14,16,17,20,23,24,25,26,27,28].includes(j))continue;
        const [p]=drape(q,j);
        const out=offset(p,q.n,.016*(1-cuts[j].ny));
        out.y+=cuts[j].ny*.016;
        if(p.y>.36 && p.y<.494)out.z=zSign*.4635;
        if(p.y<.36)out.z=zSign*(.463+.005*clamp((.36-p.y)/.15));
        strip.push(out);
      }
      strip.push(V(x,.069,.426*zSign),V(x,.042,.418*zSign),V(x,.027,.387*zSign));
      return strip;
    }
    around.push(...side(1).reverse());
    for(let j=2;j<zs.length-1;j+=2){
      const z=zs[zs.length-1-j];around.push(V(x,height(x,z)+.016,z));
    }
    around.push(...side(-1));
    for(let k=1;k<=5;k++)around.push(V(x,.023,mix(-.387,.387,k/6)));
    line(hemp,rope,around,.0178,152,10,true);
    // A compact hitch at the shoulder and one tucked, clipped end.
    const y=height(x,D)-.155;
    const hitch=[];
    for(let j=0;j<=26;j++){
      const t=j/26,angle=t*4.55*PI+.68;
      hitch.push([x+.027*cos(angle),y-.028+.065*t,.444+.026*sin(angle)]);
    }
    line(hemp,'#c69a54',hitch,.013,36,8);
    line(hemp,rope,[[x+.013,y+.021,.459],[x-.024,y+.032,.473],[x-.053,y+.006,.468],[x-.064,y-.049,.464],[x-.091,y-.078,.475]],
      .01,13,7);
  }

  // A mended corner of waxed cloth, hand overcast in buff thread.
  function patch(u,v,depth=.0027){
    const x=-.16+.159*u+.025*v, y=.588-.034*u+.106*v;
    const q=route(x,D,0,1);
    let lo=1;
    while(lo<cuts.length-1 && cuts[lo].y(q)>y)lo++;
    const a=drape(q,lo-1)[0],b=drape(q,lo)[0];
    const pt=a.clone().lerp(b,(a.y-y)/(a.y-b.y));
    pt.z+=depth+.0017*cos(11*u)*sin(8*v);return pt;
  }
  prev=null;
  for(let j=0;j<=6;j++){
    const row=[];
    for(let k=0;k<=8;k++){
      const u=k/8-.5,v=.5-j/6;
      row.push(vert(cloth,patch(u,v,.0063),C('#558778'),u*.53,v*.39));
    }
    if(prev)join(cloth,prev,row);prev=row;
  }
  for(let i=0;i<4;i++){
    const n=i%2?5:7;
    for(let j=0;j<n;j++){
      const u=(j+.5)/n-.5,t=(i<2?1:-1)*.5;
      const thread=[-.047,.015,.067].map((v,k)=>i%2?
        patch(t+v,u+v*.42,k===1?.0118:.004):patch(u-v*.48,t+v,k===1?.0118:.004));
      line(hide,'#d9b878',thread,.0017,3,5);
    }
  }
  for(const l of layers){
    const g=new THREE.BufferGeometry();
    for(const [name,arr,n] of [['position',l.pos,3],['uv',l.uv,2],['color',l.col,3]])
      g.setAttribute(name,new THREE.Float32BufferAttribute(arr,n));
    g.setIndex(l.idx);g.computeVertexNormals();
    const mesh=new THREE.Mesh(g,l.mat);mesh.name=l.mat.name;root.add(mesh);
  }
  return root;
}
