import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[-.52,.535,1];

export function createProp(){
  const g=new THREE.Group(), V=THREE.Vector3, pi=Math.PI, tau=2*pi;
  let seed=1902;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const material=(name,color,metalness=.1,roughness=.63,extra={})=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness,...extra});
  const iron=material('Gunmetal fire table',0x38464c,.53,.5);
  const steel=material('Forged silver edges',0x839294,.59,.42);
  const brass=material('Tarnished yellow brass',0xc78339,.64,.37);
  const hood=material('Petrol blue flue enamel',0x27545a,.5,.45);
  const dark=material('Smoke blackened iron',0x212930,.36,.71);
  const timber=material('Waxed oak trestle',0x985731,.04,.65);
  const elm=material('Honey elm bellows boards',0xd18a45,.03,.61);
  const hide=material('Folded oxblood hide',0x853427,.01,.65,{vertexColors:true});
  const seam=material('Tanned leather binding',0xad4e2c,.04,.56);
  const brick=[0xb35637,0xa54c32,0xc57048,0xb76041,0x99472b].map((c,i)=>material('Kiln brick '+(i+1),c,.01,.92));
  const mortar=material('Ash grey mortar',0x81746b,.02,.91);
  const burnt=material('Refractory coping',0xd29362,.02,.9);
  const coal=material('Anthracite',0x34313a,.21,.84);
  const ember=material('Incandescent coal',0xea430a,.15,.83,{emissive:0xff3302,emissiveIntensity:.74});
  const flame=material('Yellow forge flame',0xffffff,0,.8,{vertexColors:true,emissive:0xff5200,emissiveIntensity:.57});
  function mesh(geo,m,x=0,y=0,z=0){
    const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);g.add(o);return o;
  }
  function box(m,x,y,z,w,h,d,r=.007){
    return mesh(r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d),m,x,y,z);
  }
  function rod(m,a,b,r,n=12,r2=r){
    const A=new V(...a),B=new V(...b),p=A.clone().lerp(B,.5);
    const o=mesh(new THREE.CylinderGeometry(r2,r,A.distanceTo(B),n),m,p.x,p.y,p.z);
    o.quaternion.setFromUnitVectors(new V(0,1,0),B.sub(A).normalize());return o;
  }
  function stud(x,y,z,r=.014,m=steel){
    return mesh(new THREE.DodecahedronGeometry(r),m,x,y,z);
  }
  // Each brick has six flats, twelve edge bevels and eight clipped corners.
  function block(m,x,y,z,w,h,d,b=.007){
    const extent=[w/2,h/2,d/2],pts=[];
    const pt=(s,k)=>new V(...s.map((v,i)=>v*(extent[i]-(i===k?0:b))));
    function face(...corners){
      const [a,c,e]=corners;
      if(c.clone().sub(a).cross(e.clone().sub(a)).dot(a)<0)corners.reverse();
      for(let i=1;i<corners.length-1;i++)pts.push(...corners[0],...corners[i],...corners[i+1]);
    }
    for(let k=0;k<3;k++){
      const i=(k+1)%3,j=(k+2)%3;
      for(const s of [-1,1]){
        face(...[[1,1],[1,-1],[-1,-1],[-1,1]].map(([u,v])=>{
          const t=[];t[k]=s;t[i]=u;t[j]=v;return pt(t,k);
        }));
        for(const u of [-1,1]){
          const t=[];t[i]=u;t[j]=s;t[k]=-1;
          const a=pt(t,i),c=pt(t,j);t[k]=1;
          face(a,c,pt(t,j),pt(t,i));
        }
      }
    }
    for(const a of [-1,1])for(const c of [-1,1])for(const e of [-1,1])face(...[0,1,2].map(k=>pt([a,c,e],k)));
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));
    geo.computeVertexNormals();return mesh(geo,m,x,y,z);
  }
  const X=.62;
  // Bonded brick courses on all four faces. Leave a framed draft door in front.
  box(mortar,X,.37,0,1.07,.736,.982,0);
  for(let j=0;j<7;j++){
    const y=.054+j*.106;
    for(const side of [-1,1]){
      const halves=j%2;
      let t=-.55;
      for(let i=0;i<4+halves;i++){
        const w=halves&&(i===0||i===4)?.1375:.275;
        block(brick[Math.floor(5*rand())],X+t+w/2,y,side*.446,w-.008,.099,.118);
        t+=w;
      }
      t=-.389;
      for(let i=0;i<4-halves;i++){
        const d=!halves&&(i===0||i===3)?.13:.259;
        block(brick[Math.floor(5*rand())],X+side*.491,y,t+d/2,.118,.099,d-.008);
        t+=d;
      }
    }
  }
  box(iron,X,.039,0,1.144,.078,1.053,.014);
  for(const s of [-1,1])for(const t of [-1,1]){
    box(iron,X+s*.53,.412,t*.485,.064,.706,.064,.008);
    for(const y of [.151,.643])stud(X+s*.53,y,t*.519);
  }
  box(iron,X,.338,.519,.566,.415,.074,.03);
  box(hood,X,.336,.565,.496,.354,.04,.015);
  box(dark,X,.311,.584,.368,.179,.021,.01);
  for(let i=-3;i<=3;i++)box(iron,X+i*.047,.31,.6,.022,.19,.021,.004);
  for(const s of [-1,1]){
    box(steel,X-.247,.337+s*.116,.59,.095,.046,.024,.006);
    rod(steel,[X-.256,.304+s*.116,.601],[X-.256,.37+s*.116,.601],.018);
  }
  stud(X+.19,.459,.599,.03,brass);
  rod(brass,[X+.19,.459,.601],[X+.29,.459,.61],.013);
  box(iron,X,.763,0,1.32,.096,1.175,.019);
  box(steel,X,.796,0,1.333,.024,1.184,.008);
  box(dark,X,.843,0,1.268,.076,1.118,.016);
  for(const s of [-1,1])for(let i=-3;i<=3;i++)stud(X+i*.186,.756,s*.588,.014);
  for(const s of [-1,1]){
    for(let i=-2;i<=2;i++)block(burnt,X+i*.251,.889,s*.5,.244,.081,.122);
    for(let i=-1;i<=1;i++)block(burnt,X+s*.565,.889,i*.29,.119,.081,.284);
  }
  // Canted sheet iron smoke hood with a folded lip and bolted hip seams.
  box(dark,X,1.265,-.49,1.16,.782,.052,.008);
  const lining=material('Firelit brick lining',0xffffff,.04,.92,{vertexColors:true});
  const panel=new THREE.PlaneGeometry(1.113,.708,18,10), reflections=[];
  for(let i=0;i<panel.attributes.position.count;i++){
    const x=panel.attributes.position.getX(i),y=panel.attributes.position.getY(i);
    const v=Math.exp(-13*x*x-6*(.35+y)**2);
    reflections.push(.035+.36*v,.033+.038*v,.032-.012*v);
  }
  panel.setAttribute('color',new THREE.Float32BufferAttribute(reflections,3));
  mesh(panel,lining,X,1.26,-.461);
  for(const s of [-1,1]){
    box(hood,X+s*.572,1.26,-.302,.052,.782,.447,.009);
    box(iron,X+s*.576,1.26,-.085,.076,.782,.051,.008);
    box(iron,X+s*.526,1.261,-.523,.055,.747,.03,.005);
    for(const y of [1.02,1.506])stud(X+s*.576,y,-.052,.017,brass);
    rod(iron,[X+s*.577,1.294,-.081],[X+s*.577,1.611,.234],.023,8);
  }
  const A=[[.652,.481,1.619,-.095],[.652,.481,1.663,-.095],[.212,.201,2.033,-.258],[.21,.2,2.067,-.258]];
  const corners=[[1,1],[1,-1],[-1,-1],[-1,1]];
  const corner=(row,i)=>[X+row[0]*corners[i][0],row[2],row[3]+row[1]*corners[i][1]];
  const verts=[];
  for(let j=1;j<A.length;j++)for(let i=0;i<4;i++){
    const k=(i+1)%4, a=corner(A[j-1],i), b=corner(A[j-1],k), c=corner(A[j],k), d=corner(A[j],i);
    verts.push(...a,...b,...c,...a,...c,...d);
    if(j===2)rod(iron,a,d,.014,8);
  }
  const chute=new THREE.BufferGeometry();
  chute.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));chute.computeVertexNormals();
  hood.side=THREE.DoubleSide;mesh(chute,hood);
  box(iron,X,1.627,-.095,1.342,.058,.991,.012);
  box(steel,X,1.653,-.095,1.341,.016,.988,.004);
  for(let i=-3;i<=3;i++)stud(X+i*.182,1.628,.404,.011,brass);
  box(iron,X,2.055,-.258,.455,.078,.431,.016);
  box(iron,X,2.115,-.258,.409,.044,.39,.006);
  box(dark,X,2.14,-.258,.361,.01,.342,.002);
  for(const t of [-1,1]){
    box(hood,X+t*.18,2.212,-.258,.025,.305,.363,.006);
    box(hood,X,2.212,-.258+t*.17,.361,.305,.023,.005);
    box(iron,X+t*.193,2.344,-.258,.023,.044,.39,.006);
    box(iron,X,2.344,-.258+t*.183,.392,.044,.024,.005);
    box(steel,X+t*.195,2.371,-.258,.029,.043,.392,.005);
    box(steel,X,2.371,-.258+t*.183,.39,.043,.029,.005);
  }
  // A bed of banking coke, bright central fire, curved tongues with vertex tints.
  rod(ember,[X,.875,.031],[X,.944,.031],.336,36,.274);
  for(let j=0;j<4;j++){
    const n=11+j*8;
    for(let i=0;i<n;i++){
      const a=i*tau/n, r=.111+j*.102+rand()*.041;
      const o=mesh(new THREE.DodecahedronGeometry(.045+rand()*.051),j===0||j===1&&rand()<.41?ember:coal,
        X+r*Math.cos(a),.967-j*.024+rand()*.037,.044+r*Math.sin(a)*.87);
      o.scale.set(1.12,.69+rand()*.44,.92);o.rotation.set(rand(),rand(),rand());
    }
  }
  function tongue(x,z,h,r,k){
    const points=[],color=[],indices=[];
    const rows=[[0,.84,0,.29],[.19,1,.23,.81],[.46,.65,.46,.68],[.69,.41,.29,.37],[.88,.19,.54,.14],[1,.015,.99,.032]];
    rows.forEach(([q,w,d,yellow],j)=>{
      for(let i=0;i<9;i++){
        const th=tau*i/9;
        points.push(x+r*(w*Math.sin(th)+k*d),.977+q*h,z+r*(w*.76*Math.cos(th)-.36*d));
        color.push(1,yellow,yellow*yellow*.16);
        const a=j*9+i,b=j*9+(i+1)%9;
        if(j)indices.push(a-9,b-9,a,b-9,b,a);
      }
    });
    const geo=new THREE.BufferGeometry();geo.setIndex(indices);
    geo.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(color,3));geo.computeVertexNormals();mesh(geo,flame);
  }
  tongue(X-.053,-.052,.435,.11,.86);tongue(X+.112,.036,.305,.093,1.1);
  tongue(X-.154,.069,.23,.082,-.68);tongue(X+.007,.153,.238,.087,-.53);
  // Double chamber bellows mounted by its fixed middle board.
  const Y=.985, Z=-.023;
  for(const [x,w] of [[-1.054,.436],[-.435,.257]]){
    for(const s of [-1,1]){
      box(timber,x,Y/2-.013,Z+s*w,.091,Y-.026,.089,.008);
      box(iron,x,.073,Z+s*w,.103,.091,.104,.005);
      box(iron,x,.898,Z+s*w,.106,.117,.11,.009);
      stud(x,.91,Z+s*(w+.055),.022,brass);
    }
    box(timber,x,.059,Z,.138,.118,2*w+.227,.012);
    box(elm,x,Y,Z,.122,.063,2*w+.12,.008);
    for(const s of [-1,1])stud(x,Y+.033,Z+s*w,.02,brass);
  }
  for(const t of [-1,1]){
    const beam=box(timber,-.744,.312,Z+t*.345,.664,.084,.067,.007);
    beam.rotation.y=t*.282;
    rod(iron,[-1.051,.32,Z+t*.438],[-.437,.878,Z+t*.254],.023,8);
  }
  // A pear-shaped perimeter, narrowed and lowered towards the nozzle.
  const at=(a,offset,spread=0,bias=0)=>{
    const u=(1-Math.cos(a))/2;
    return [-.17-1.251*u+Math.cos(a)*bias,Y+offset+spread*u,
      Z+(.185+.282*u+bias)*Math.sin(a)];
  };
  function loft(m,rows,closed){
    const p=[],idx=[],col=[],N=48;
    rows.forEach(([h,s,d,v=1],j)=>{
      for(let i=0;i<N;i++){
        p.push(...at(i*tau/N,h,s,d));col.push(v,v,v);
        const a=j*N+i,b=j*N+(i+1)%N;
        if(j)idx.push(a-N,a,b-N,b-N,a,b);
      }
    });
    if(closed){
      const top=(rows.length-1)*N;
      for(let i=1;i<N-1;i++)idx.push(0,i,i+1,top,top+i+1,top+i);
    }
    const geo=new THREE.BufferGeometry();geo.setIndex(idx);
    geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
    geo.computeVertexNormals();mesh(geo,m);
  }
  for(const s of [-1,0,1]){
    const off=.066*s, rise=.30*s;
    loft(elm,[[off-.029,rise,.007],[off-.024,rise,.014],[off+.024,rise,.014],[off+.029,rise,.007]],true);
    loft(seam,[[off-.017,rise,.016],[off+.017,rise,.016]],false);
    for(let i=0;i<24;i++)stud(...at(i*tau/24,off,rise,.018),.011,brass);
    if(!s)continue;
    const rows=[];
    for(let j=0;j<=12;j++){
      const q=j/12, fold=j%4;
      const d=fold===2?.028:fold===0?-.035:.008;
      rows.push([s*(.016+q*.036),s*.3*q,d,fold===0?.12:fold===2?1.17:.59]);
    }
    loft(hide,s===1?rows:rows.reverse(),false);
  }
  // Weighted top board, hinged neck and turned handle.
  const beam=box(timber,-1.124,1.319,Z,.964,.081,.118,.016);beam.rotation.z=-.236;
  rod(elm,[-1.587,1.43,Z],[-1.828,1.489,Z],.041,16,.05);
  rod(brass,[-1.611,1.437,Z],[-1.643,1.445,Z],.049,16);
  rod(iron,[-1.82,1.486,Z],[-1.843,1.492,Z],.05,16,.042);
  for(const s of [-1,1]){
    const strap=box(iron,-.99,1.284,Z+s*.18,.079,.024,.277,.006);
    strap.rotation.z=-.236;
    for(const z of [.081,.268])stud(-.99,1.299,Z+s*z,.015,brass);
  }
  box(timber,-.261,Y,Z,.275,.182,.268,.021);
  for(const x of [-.334,-.189]){
    box(iron,x,Y,Z,.037,.207,.291,.009);
    for(const s of [-1,1])stud(x,Y,Z+s*.147,.017,brass);
  }
  rod(brass,[-.136,Y,Z],[.239,Y,Z],.079,20,.043);
  rod(iron,[.166,Y,Z],[.323,Y,Z],.07,20,.059);
  for(const x of [-.054,.137])rod(iron,[x,Y,Z],[x+.037,Y,Z],x<0?.084:.064,20);
  // Hammer and long forged tongs on a tool rail.
  for(const s of [-1,1]){
    const x=X+s*.421;
    for(const t of [-1,1])rod(iron,[x+t*.034,.735,.566],[x+t*.034,.735,.684],.014);
  }
  const tx=X+.421, hx=X-.421;
  rod(elm,[hx,.301,.636],[hx,.803,.636],.025,10,.021);
  block(iron,hx,.776,.638,.181,.063,.072,.006);
  block(steel,hx+.089,.776,.638,.026,.06,.069,.003);
  for(const t of [-1,1]){
    rod(iron,[tx+t*.046,.229,.633],[tx,.714,.632],.012);
    rod(iron,[tx,.714,.632],[tx-t*.041,.779,.632],.014);
    rod(iron,[tx-t*.041,.779,.632],[tx-t*.02,.856,.632],.014);
    block(steel,tx-t*.018,.866,.632,.021,.058,.03,.003);
  }
  rod(brass,[tx,.714,.61],[tx,.714,.655],.021);
  // Consolidate the repeated masonry, coke and fittings by material.
  const batches=new Map();
  for(const o of [...g.children]){
    o.updateMatrix();
    const geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry;
    geo.applyMatrix4(o.matrix);geo.deleteAttribute('uv');
    if(!o.material.vertexColors)geo.deleteAttribute('color');
    if(!batches.has(o.material))batches.set(o.material,[]);
    batches.get(o.material).push(geo);g.remove(o);
  }
  for(const [mat,list] of batches)mesh(mergeGeometries(list),mat);
  const centre=new THREE.Box3().setFromObject(g,true).getCenter(new V());
  for(const o of g.children)o.geometry.translate(-centre.x,0,-centre.z);
  return g;
}
