import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.46,.38,1];

// Straight grain with wandering growth bands and broken oak pores.
function timber(){
  if(typeof document==='undefined')return null;
  const c=document.createElement('canvas');c.width=768;c.height=256;
  const ctx=c.getContext('2d'), buf=ctx.createImageData(768,256);
  let seed=305;
  function random(){seed=(16807*seed)%2147483647;return seed/2147483647}
  for(let j=0;j<256;j++){
    let pore=0;
    for(let i=0;i<768;i++){
      const k=4*(j*768+i);
      const u=i/768,v=j+.8*Math.sin(j*.031+u*9)+3*Math.sin(j*.067+u*5)+.1*Math.sin(u*50+j);
      pore=random()<.1?random()**5*35:pore*.9;
      const l=229+9*Math.sin(v*.61)+5*Math.sin(v*2.11)-pore+8*random();
      buf.data.set([l,l*.996,l*.977,255],k);
    }
  }
  ctx.putImageData(buf,0,0);
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=4;
  return t;
}

export function createProp(){
  const PI=Math.PI, TAU=2*PI, {sin,cos}=Math;
  const prop=new THREE.Group(), batches=new Map();
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const mat=(name,color,metalness=.1,roughness=.52,options={})=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness,...options});
  function put(g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0){
    if(rx||ry||rz)g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz)));
    g.translate(x,y,z);
    if(!batches.has(m)) batches.set(m,[]);
    batches.get(m).push(g.index?g.toNonIndexed():g);
  }
  // Bake transforms and share draw calls across pieces with the same finish.
  function finish(){
    for(const [m,parts] of batches){
      const mesh=new THREE.Mesh(mergeGeometries(parts),m);
      mesh.name=m.name; prop.add(mesh);
    }
    return prop;
  }
  function box(m,x,y,z,w,h,d,r=0,rx=0,ry=0,rz=0){
    put(r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d),m,x,y,z,rx,ry,rz);
  }
  function cyl(m,x,y,z,r,l,ax='y',n=24,r2=r){
    put(new THREE.CylinderGeometry(r,r2,l,n),m,x,y,z,ax==='z'?PI/2:0,0,ax==='x'?-PI/2:0);
  }
  function ring(m,x,y,z,r,t,ax='z',n=36,k=6){
    put(new THREE.TorusGeometry(r,t,k,n),m,x,y,z,ax==='y'?PI/2:0,ax==='x'?PI/2:0);
  }
  function ball(m,x,y,z,r,sy=1,sz=1,n=12){
    put(new THREE.SphereGeometry(r,n,8).scale(1,sy,sz),m,x,y,z);
  }
  function rod(m,a,b,r,n=10,r2=r){
    const A=V(...a), B=V(...b), D=B.clone().sub(A), C=A.clone().lerp(B,.5);
    const q=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),D.clone().normalize());
    put(new THREE.CylinderGeometry(r2,r,D.length(),n).applyQuaternion(q),m,C.x,C.y,C.z);
  }
  function slab(m,outline,z,t,b=.01){
    const s=new THREE.Shape(outline.map(p=>new THREE.Vector2(...p)));
    put(new THREE.ExtrudeGeometry(s,{depth:t-2*b,bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelSegments:1}),m,0,0,z-t/2+b);
  }
  function lathe(m,x,y,z,profile,ax='y',n=36){
    const g=new THREE.LatheGeometry(profile.map(p=>new THREE.Vector2(...p)),n);
    put(g,m,x,y,z,ax==='z'?PI/2:0,0,ax==='x'?-PI/2:0);
  }

  const blue=mat('Prussian blue iron enamel',0x244f60,.36,.37);
  const glaze=mat('Painted cast iron bevels',0x427889,.37,.4);
  const shadow=mat('Blue black recessed japan',0x172f3b,.39,.46);
  const flint=mat('Blued screw iron',0x444c53,.66,.38);
  const nickel=mat('Nickel steel guide posts',0xb8c5c3,.81,.24);
  const brass=mat('Warm brass trim',0xe2a448,.65,.3);
  const gilt=mat('Gilded rules',0xf0c46e,.52,.32);
  const bronze=mat('Patinated bearing bronze',0x9b5c2f,.68,.39);
  const red=mat('Red oxide handwheel enamel',0xb33828,.3,.37);
  const rose=mat('Oxblood Morocco leather',0x883630,.05,.48);
  const pine=mat('Forest green book cloth',0x1b6153,.03,.63);
  const sienna=mat('Saddle tan embossed leather',0xa7522c,.05,.47);
  const pulp=mat('Hand folded cream signatures',0xf0dcae,.01,.73);
  const deckle=mat('Untrimmed page edges',0xc2a270,.02,.71);
  const oak=mat('Oiled oak pressing boards',0xb16a34,.04,.47,{map:timber()});
  const knob=mat('Varnished rosewood grip',0x81351e,.11,.31);

  // Four cast pads with fastening ears are integral to the lower bed.
  for(const v of [-1,1])for(const s of [-1,1]){
    const x=v*.253,z=s*.152;
    box(shadow,x,.012,z,.113,.024,.081,.009);
    box(blue,x,.024,z,.099,.017,.07,.006);
    cyl(bronze,x+v*.033,.035,z,.012,.007,'y',14);
    cyl(nickel,x+v*.033,.042,z,.008,.01,'y',6);
  }
  box(blue,0,.036,0,.544,.038,.402,.015);
  box(glaze,0,.03,0,.549,.009,.405,.004);
  box(brass,0,.038,0,.541,.0028,.403,.001);
  box(shadow,0,.052,0,.509,.022,.365,.007);
  box(blue,0,.062,0,.524,.017,.386,.006);
  box(nickel,0,.071,0,.502,.006,.369,.002);

  // Books are compressed between two separate binder's boards.
  for(const y of [.083,.201]){
    box(oak,0,y,0,.415,.018,.331,.003);
    for(const s of [-1,1])box(knob,0,y+.0025,.1655*s,.399,.0012,.0006);
  }
  function volume(y,h,w,d,cover,dx,dz){
    const z=dz+d/2, cy=y+h/2;
    box(pulp,dx,cy,dz,w-.008,h-.006,d-.01,.0025);
    for(const s of [-1,1]){
      box(cover,dx,cy+s*(h/2-.002),dz,w,.004,d,.0017);
      for(let j=-2;j<3;j++){
        const yy=cy+j*.0037;
        box(deckle,dx+s*(w/2-.0039),yy,dz,.0004,.00063,d-.014);
        if(s>0)box(deckle,dx,yy,z-d+.005,w-.009,.00072,.00055);
      }
    }
    // Rounded spine is inset into the boards, with raised cords and fine gold tooling.
    cyl(cover,dx,cy,z-.003,h*.503,w,'x',18);
    const bands=[-.445,-.268,.246,.445];
    for(const q of bands){
      cyl(cover,dx+q*w,cy,z-.003,h*.552,.009,'x',16);
      for(const dir of [-1,1])
        cyl(gilt,dx+q*w+.006*dir,cy,z-.003,h*.515,.00145,'x',16);
    }
    for(const q of [-.365,.35]){
      box(gilt,dx+q*w,cy,z-.002+h*.5,.006,.006,.001,0,0,0,PI/4);
    }
    for(const s of [-1,1])box(brass,dx,cy+s*.007,z-.003+h*.47,.129,.001,.0008);
  }
  volume(.092,.033,.369,.299,rose,.002,.002);
  volume(.125,.036,.364,.3,sienna,-.002,.001);
  volume(.161,.031,.37,.302,pine,.003,-.002);

  // Moving platen and bolted socket for the swivel end of the screw.
  box(nickel,0,.213,0,.476,.006,.37,.002);
  box(blue,0,.226,0,.484,.025,.38,.008);
  box(glaze,0,.237,0,.469,.009,.367,.004);
  box(blue,0,.244,0,.44,.012,.346,.005);
  for(const s of [-1,1]){
    box(brass,0,.225,.19*s,.454,.002,.0008);
    for(const q of [-1,1]){
      const x=q*.187,z=s*.138;
      rod(blue,[x,.248,z],[0,.253,0],.013,8,.023);
    }
  }
  lathe(blue,0,0,0,[[0,.247],[.103,.247],[.103,.255],[.099,.261],[.077,.263],[.062,.277],[.059,.285],[.057,.29],[0,.29]],'y',28);
  cyl(brass,0,.293,0,.054,.012,'y',28);
  cyl(flint,0,.303,0,.046,.014,'y',28);
  for(let i=0;i<6;i++){
    const a=i*PI/3;
    cyl(bronze,.085*cos(a),.265,.085*sin(a),.009,.01,'y',6);
  }
  for(const s of [-1,1]){
    const x=.253*s;
    lathe(blue,x,0,0,[[0,.02],[.061,.02],[.067,.028],[.067,.05],[.062,.059],[.048,.071],[.043,.089],[0,.089]],'y',24);
    cyl(brass,x,.09,0,.046,.01,'y',24);
    cyl(shadow,x,.1,0,.036,.01,'y',24);
    cyl(nickel,x,.251,0,.024,.311,'y',24);
    box(blue,x*.918,.231,0,.071,.044,.092,.013);
    cyl(blue,x,.232,0,.046,.053,'y',24);
    for(const y of [.205,.259])cyl(brass,x,y,0,.038,.008,'y',24);
    cyl(bronze,x,.231,.046,.011,.009,'z',12);
    cyl(nickel,x,.231,.053,.006,.01,'z',6);
    cyl(brass,x,.371,0,.037,.016,'y',22);
    cyl(blue,x,.405,0,.053,.059,'y',24);
    cyl(glaze,x,.435,0,.054,.009,'y',24);
    cyl(bronze,x,.444,0,.042,.012,'y',22);
    cyl(brass,x,.458,0,.031,.022,'y',6);
    ball(nickel,x,.47,0,.019,.53);
  }
  // The arched yoke carries the fixed threaded bronze nut.
  function arch(outer,inner){
    return [...outer,...outer.slice(0,-1).reverse().map(([x,y])=>[-x,y]),
      ...inner.map(([x,y])=>[-x,y]),...inner.slice(0,-1).reverse()];
  }
  slab(blue,arch([[-.277,.415],[-.211,.448],[-.14,.489],[-.089,.515],[-.051,.525],[0,.529]],
    [[-.274,.385],[-.208,.383],[-.171,.39],[-.081,.434],[-.053,.441],[0,.444]]),0,.091,.009);
  const raised=arch([[-.228,.421],[-.192,.438],[-.131,.475],[-.07,.502],[0,.51]],
    [[-.231,.397],[-.207,.395],[-.164,.408],[-.082,.45],[0,.462]]);
  for(const d of [-1,1]){
    slab(shadow,raised,.046*d,.007,.001);
    const edge=raised.map(([x,y])=>[x,y,.05*d]);
    for(let i=0;i<edge.length;i++)rod(brass,edge[i],edge[(i+1)%edge.length],.002,6);
    for(const s of [-1,1])cyl(gilt,.202*s,.416,.05*d,.007,.004,'z',10);
  }
  cyl(blue,0,.486,0,.077,.11,'y',32);
  for(const y of [.433,.538]){
    cyl(glaze,0,y,0,.083,.011,'y',32);
    cyl(brass,0,y+(y<.5?-.006:.006),0,.076,.006,'y',32);
  }
  for(const d of [-1,1]){
    cyl(bronze,0,.485,.075*d,.027,.014,'z',24);
    cyl(gilt,0,.485,.083*d,.021,.005,'z',18);
    cyl(flint,0,.485,.086*d,.014,.006,'z',6);
    box(nickel,0,.485,.089*d,.015,.002,.001,0,0,0,.5);
  }
  cyl(bronze,0,.552,0,.059,.026,'y',12);
  cyl(brass,0,.568,0,.051,.009,'y',24);

  // A single continuous, square-crested lead screw, including the portion inside the nut.
  cyl(flint,0,.454,0,.026,.314,'y',32);
  const points=[],tex=[],index=[],count=20*22;
  for(let j=0;j<=count;j++){
    const a=j*TAU/22,y=.304+.015*j/22;
    for(const [r,dy] of [[.025,-.005],[.034,-.0028],[.034,.0028],[.025,.005]]){
      points.push(r*cos(a),y+dy,-r*sin(a));tex.push(j/22,(dy+.005)*100);
    }
    if(j)for(let k=0;k<3;k++){
      const n=j*4+k;
      index.push(n-4,n,n+1,n-4,n+1,n-3);
    }
  }
  const thread=new THREE.BufferGeometry();
  thread.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
  thread.setAttribute('uv',new THREE.Float32BufferAttribute(tex,2));
  thread.setIndex(index);thread.computeVertexNormals();put(thread,nickel);
  cyl(bronze,0,.61,0,.047,.024,'y',24);
  cyl(red,0,.638,0,.057,.044,'y',28);
  cyl(brass,0,.663,0,.049,.011,'y',28);
  cyl(flint,0,.676,0,.032,.019,'y',8);
  cyl(nickel,0,.687,0,.021,.007,'y',18);

  // Broad handwheel with lenticular spokes and an offset free-turning rosewood grip.
  const wheelY=.639;
  lathe(red,0,wheelY,0,[[.201,-.01],[.209,-.018],[.227,-.018],[.236,-.008],[.236,.008],
    [.228,.017],[.21,.017],[.201,.01],[.201,-.01]],'y',52);
  ring(brass,0,wheelY+.017,0,.216,.002,'y',52,5);
  for(let j=0;j<5;j++){
    const a=.62+j*TAU/5;
    rod(red,[.032*cos(a),wheelY,.032*sin(a)],[.216*cos(a),wheelY,.216*sin(a)],.021,10,.013);
    cyl(bronze,.218*cos(a),wheelY+.018,.218*sin(a),.006,.005,'y',8);
  }
  const x=.216*cos(.62),z=.216*sin(.62);
  cyl(flint,x,.639,z,.019,.05,'y',16);
  cyl(brass,x,.668,z,.023,.012,'y',18);
  lathe(knob,x,0,z,[[0,.672],[.021,.672],[.024,.679],[.021,.69],[.016,.708],[.018,.721],[.024,.74],
    [.022,.748],[.017,.752],[0,.752]],'y',16);
  cyl(brass,x,.753,z,.013,.006,'y',16);
  ball(nickel,x,.756,z,.008,.46);
  return finish();
}
