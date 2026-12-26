import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// 야전 식량 상자 · open supply box 800 x 492 mm, 300 mm to the rim.
// +Z is the stencilled front. Leave 60 mm each side for the rope handles.
export const view=[.60,.525,1];
const C=THREE.Color,V=THREE.Vector3;
const {sin,cos,PI}=Math,tau=2*PI;
const clamp=x=>Math.min(1,Math.max(0,x));

export function createProp(){
  const root=new THREE.Group();
  root.name='야전 식량 상자';
  const bins=new Map();
  function paint(name,roughness,metalness=0) {
    const mat=new THREE.MeshStandardMaterial({name,roughness,metalness,
      vertexColors:true,side:THREE.DoubleSide});
    bins.set(mat,[]);
    return mat;
  }
  const pine=paint('Faded field green over pine',.84);
  const steel=paint('Hammered iron crate straps',.46,.65);
  const metal=paint('Old brass tacks and eyelets',.41,.69);
  const linen=paint('Flour sacking, twine and folded wrapping',.9);
  const crust=paint('Scored hearth bread',.88);
  const crock=paint('Glazed preserve pot and beeswax seal',.39);
  let seed=665865;
  const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const range=(a,b)=>a+(b-a)*rng();
  const Y=new V(0,1,0);
  function add(mat,g,color,p=[0,0,0],rot=[0,0,0]){
    const pos=g.attributes.position;
    if(color!==null){
      const rgb=[];
      for(let i=0;i<pos.count;i++){
        const v=new V().fromBufferAttribute(pos,i);
        const c=typeof color==='function'?color(v):new C(color);
        rgb.push(c.r,c.g,c.b);
      }
      g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
    }
    g.applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot,'YXZ')));
    g.translate(...p);
    if(!g.attributes.normal)g.computeVertexNormals();
    if(!g.attributes.uv){
      const uv=[];
      for(let i=0;i<pos.count;i++)uv.push(pos.getX(i),pos.getY(i));
      g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    }
    bins.get(mat).push(g.index?g.toNonIndexed():g);
  }
  function box(m,p,d,b,c,rot){
    add(m,new RoundedBoxGeometry(...d,1,b),c,p,rot);
  }
  function tube(m,pts,r,col,N=14,S=6,closed=false,rot,p) {
    const curve=new THREE.CatmullRomCurve3(pts.map(a=>new V(...a)),closed);
    add(m,new THREE.TubeGeometry(curve,N,r,S,closed),col,p,rot);
  }
  function dial(m,x,y,z,r,h,c,rot=0,n=14) {
    add(m,new THREE.CylinderGeometry(r*.91,r,h,n),c,[x,y,z],[0,rot,-PI*.5]);
  }
  function ribbon(m,coords,color,origin,rot) {
    const p=[],idx=[];
    for(let i=0;i<coords.length;i++){
      p.push(...coords[i]);
      if(i>1) idx.push(0,i-1,i);
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    g.setIndex(idx);
    add(m,g,color,origin,rot);
  }
  // Unbroken circumferential strips for sewn or turned sections.
  function sweep(m,n,rows,vertex,origin,rot,reverse=false) {
    const p=[],rgb=[],uv=[],idx=[];
    for(let j=0;j<rows;j++)for(let i=0;i<n;i++) {
      const [v,c]=vertex(tau*i/n,j,i);
      p.push(...v); rgb.push(...c.toArray()); uv.push(i/n,j/(rows-1));
      if(j){
        const a=(j-1)*n+i,b=(j-1)*n+(i+1)%n;
        if(reverse)idx.push(a,a+n,b,b,a+n,b+n);
        else idx.push(a,b,a+n,b,b+n,a+n);
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);
    add(m,g,null,origin,rot);
  }
  // Tongue and groove slats. The exposed worn lips show warm, bare pine.
  function board(p,w,h,d,angle,tint) {
    const rot=[0,angle,0];
    box(pine,p,[w,h,d],.006,v=>{
      const end=Math.abs(v.x)>.5*w-.002;
      const lip=v.y>h*.5-.001;
      const col=new C(tint);
      if(lip)col.lerp(new C(0xbb9759),.49);
      if(end)col.lerp(new C(0x99653a),.3);
      return col.multiplyScalar(.94+v.y*1.49+v.z*2+.064*sin(11*v.x+8*v.y));
    },rot);
    for(let k=0;k<15;k++){
      const len=range(.034,.245),x=range(-w*.46,w*.46-len);
      const y=range(-.46*h,.46*h),r=range(.00045,.0025);
      const c=new C(tint).multiplyScalar(k%3?.70:1.24);
      if(k%5===0)c.lerp(new C(0xd4a161),.7);
      const z=d*.5+.00045;
      ribbon(pine,[[x,y,z],[x+len*.63,y-r,z],[x+len,y+.001,z],[x+len*.36,y+r,z]],c,p,rot);
    }
  }
  box(pine,[0,.027,0],[.751,.045,.44],.006,0x6b5433);
  for(let i=0;i<4;i++){
    const rot=i*PI*.5,front=i%2===0;
    const w=front?.713:.407, d=.035, dist=(front?.246:.400)-d*.5;
    const x=sin(rot)*dist,z=cos(rot)*dist;
    for(const [y,h,tint] of [[.078,.144,0x526646],[.226,.146,0x657a50]])
      board([x,y,z],w,h,d,rot,tint);
  }
  for(const x of [-.377,.377])for(const z of [-.223,.223]){
    box(pine,[x,.15,z],[.046,.299,.046],.006,v=>
      new C(0x758456).lerp(new C(0xd6ae68),Math.max(0,v.y*3)));
  }
  // Corner irons wrap over the end grain. Nails face outwards on both sides.
  const black=0x35414a;
  for(const s of [-1,1])for(const t of [-1,1]) {
    for(const [y,h] of [[.034,.068],[.267,.072]]){
      box(steel,[s*.342,y,t*.246],[.126,h,.016],.004,black);
      box(steel,[s*.399,y,t*.197],[.016,h,.105],.004,0x424e54);
      for(const x of [.302,.377]){
        add(metal,new THREE.SphereGeometry(.009,10,5).scale(1,1,.61),
          0xc89050,[x*s,y,.255*t]);
      }
      for(const z of [.167,.224]){
        add(metal,new THREE.SphereGeometry(.008,10,5).scale(.68,1,1),
          0xc59150,[s*.408,y,z*t]);
      }
    }
    // Top wraps are distinct folded pieces that extend inside the lip.
    box(steel,[.343*s,.3,.226*t],[.126,.012,.049],.003,0x495962);
    box(steel,[.384*s,.3,.175*t],[.044,.012,.058],.003,0x495962);
    // Rope eye and washer.
    dial(steel,.401*s,.207,.099*t,.034,.012,0x3a4143,s>0?0:PI);
    add(metal,new THREE.TorusGeometry(.018,.005,6,14),0xc8904c,
      [.409*s,.207,.099*t],[0,PI*.5,0]);
  }
  for(const s of [-1,1]){
    const path=new THREE.CatmullRomCurve3([new V(s*.392,.207,-.099),
      new V(s*.422,.204,-.099),new V(s*.436,.145,-.077),new V(s*.44,.127,0),
      new V(s*.436,.145,.077),new V(s*.422,.204,.099),new V(s*.392,.207,.099)]);
    for(let k=0;k<3;k++){
      const pts=[];
      for(let i=0;i<=40;i++){
        const u=i/40,a=4*tau*u+k*tau/3, tangent=path.getTangent(u);
        const ax=Y.clone().cross(tangent).normalize();
        const b=ax.clone().cross(tangent).normalize();
        pts.push(path.getPoint(u).addScaledVector(ax,.006*cos(a))
          .addScaledVector(b,.006*sin(a)).toArray());
      }
      tube(linen,pts,.007,[0xb88044,0xe0b269,0x995a31][k],40,5);
    }
  }
  // One stencilled ear of grain, painted through a cutout onto the front boards.
  const cream=0xf5d995;
  function stencil(points,c=cream) {
    // The stencil breaks where the top and bottom boards meet.
    for(const [cut,sign] of [[.146,-1],[.157,1]]){
      const path=[];
      for(let k=0;k<points.length;k++) {
        const [x,y]=points[k],[x2,y2]=points[(k+1)%points.length];
        if((y-cut)*sign>=0)path.push([x,y,.2467]);
        if((y-cut)*(y2-cut)<0)path.push([x+(x2-x)*(cut-y)/(y2-y),cut,.2467]);
      }
      if(path.length>2)ribbon(pine,path,c);
    }
  }
  stencil([[-.005,.039],[.005,.039],[.004,.242],[-.004,.242]]);
  for(const s of [-1,1]){
    for(let j=0;j<4;j++) {
      const y=.084+.037*j,r=.052-.004*j;
      stencil([[s*.008,y],[s*r*.65,y+.009],[s*r,y+.043],
        [s*.018,y+.033],[s*.008,y+.021]]);
    }
    stencil([[s*.008,.06],[s*.048,.08],[s*.071,.12],[s*.039,.103],[s*.008,.071]]);
    stencil([[s*.085,.118],[s*.175,.121],[s*.157,.129],[s*.083,.129]],0xe4c480);
    stencil([[s*.089,.176],[s*.138,.178],[s*.126,.186],[s*.087,.186]],0xe4c480);
  }
  stencil([[0,.219],[.014,.248],[0,.274],[-.014,.248]]);
  // Rations are packed in layers, with a folded cloth between them.
  box(linen,[0,.130,0],[.725,.167,.412],.018,0x47392b);
  box(linen,[.013,.236,.086],[.233,.098,.209],.015,0x865436,[0,.042,0]);

  // Radius and baked colour follow a succession of slanted cuts in the crust.
  function bread(p,rot,H,w,grade){
    const data=[[-1,.02,0,0],[-.96,.55,0,0],[-.79,.87,0,0],[-.55,1,0,0]];
    for(const h of [-.26,.095,.45,.776]){
      const r=1-.16*h*h;
      for(const [dy,dr,t] of [[-.145,.995,0],[-.067,1.03,.08],[-.035,.934,.45],
        [.015,.927,1],[.073,1.05,.74],[.116,1,0]]){
        data.push([h+dy,r,dr,t]);
      }
    }
    data.push([.943,.69,0,0],[.992,.34,0,0],[1,.008,0,0]);
    const base=new C(0x9b4014).lerp(new C(0xd67426),grade);
    sweep(crust,22,data.length,(a,j)=>{
      const [h,r,dr,score]=data[j];
      const cut=clamp((cos(a)-.26)*2.3);
      const taper=1-.22*clamp((h-.75)*7);
      const f=r*(dr?1+(dr-1)*cut:1)*taper*(1+.028*cos(3*a+3*h));
      const bias=dr?sin(a)*.137*clamp(cos(a)*1.8)*clamp((.96-h)*6):0;
      const c=base.clone().lerp(new C(0xf1af54),.11+.13*cos(a));
      c.lerp(new C(0xfbd686),score*cut);
      if(dr===.934)c.lerp(new C(0x9e4314),.44*cut);
      c.multiplyScalar((.71+.32*clamp(h+.9))*(1+.064*sin(a*5+h*3)));
      return [[w*f*sin(a),(h+bias)*H*.5,w*f*.85*cos(a)],c];
    },p,rot);
  }
  bread([-.297,.357,-.106],[-.19,.15,.22],.427,.076,.16);
  bread([-.109,.336,-.126],[-.11,.31,-.17],.366,.082,.72);
  bread([-.224,.307,.076],[.21,.47,.20],.334,.092,.44);

  // Flour sack with a drawn-in neck, two woven red stripes and a folded cuff.
  const bag=[
    [.12,.014],[.16,.127],[.24,.143],[.32,.144],[.348,.141],[.36,.14],
    [.37,.136],[.38,.133],[.39,.131],[.40,.128],[.41,.125],[.447,.108],
    [.475,.071],[.49,.044],[.509,.045],[.523,.057],[.549,.066],
    [.554,.06],[.548,.052],[.516,.035],[.51,.002]];
  const sackPos=[.167,0,-.09];
  sweep(linen,32,bag.length,(a,j)=>{
    const [h,r]=bag[j],u=clamp((h-.36)/.15);
    const wave=.09*sin(8*a+2*h)+.038*sin(11*a);
    const R=r*(1+wave*(.24+.92*u));
    const color=[5,8,9].includes(j)?new C(0x9e3220):new C(0xc8ad7c);
    color.multiplyScalar((.62+.38*clamp((h-.22)/.16))*(1+wave*.81-(j>17?.44:0)));
    const top=clamp((j-14)*.45);
    return [[R*sin(a)+u*.024,h+top*(.008*sin(4*a)+.006*cos(a)+.003*cos(7*a))
      +.003*cos(a*2),R*cos(a)*.8],color];
  },sackPos);
  for(let k=0;k<3;k++) add(linen,new THREE.TorusGeometry(.046,.005,5,24)
    .scale(1,.84,1),k%2?0x98612a:0xac7737,[.19,.493+k*.008,-.09],[PI*.5,0,0]);
  tube(linen,[[.174,.499,-.057],[.134,.483,-.047],[.15,.452,-.037]],.005,0x935629,9);
  tube(linen,[[.19,.5,-.05],[.165,.473,-.044],[.194,.441,-.021]],.0048,0xc28849,9);
  // Glazed stoneware covered with a gathered, tied red cloth.
  const jar=[.248,0,.103];
  const jarProfile=[[.13,.065],[.16,.083],[.254,.092],[.32,.09],[.345,.08],
    [.357,.063],[.391,.061],[.394,.003]];
  sweep(crock,24,jarProfile.length,(a,j)=>{
    const [h,r]=jarProfile[j];
    return [[r*sin(a),h,r*cos(a)],new C(j===3?0x653229:0x492628)];
  },jar);
  const cap=[[.33,.096],[.342,.095],[.35,.09],[.368,.074],[.379,.069],[.391,.075],
    [.403,.072],[.409,.065],[.411,.051],[.412,.041],[.413,.024],[.413,.002]];
  sweep(linen,40,cap.length,(a,j,i)=>{
    const [h,r]=cap[j],k=1-clamp(j/4);
    const R=r*(1+(.112*k+.022)*cos(10*a+.17*j));
    const c=new C(i%5===1||j===1||j===8?0xf8ad75:0xbb3322);
    c.multiplyScalar(.92+.09*cos(10*a+j*.15));
    return [[R*sin(a),h+k*.011*sin(5*a),R*cos(a)],c];
  },jar);
  for(let k=0;k<2;k++)add(linen,new THREE.TorusGeometry(.071,.0045,6,24),
    0xe0af65,[jar[0],.371+k*.008,jar[2]],[PI*.5,0,0]);

  // Tied packet of travel biscuits. The wrapper folds up on each short end.
  const parcel=[.011,.337,.097], twist=[0,-.09,.012];
  box(linen,parcel,[.226,.128,.174],.013,v=>
    new C(0xcc9153).multiplyScalar(.91+v.y*1.61+v.z*.54),twist);
  for(const s of [-1,1]){
    for(const t of [-1,1]){
      ribbon(linen,[[s*.1131,-.053,t*.072],[s*.1134,.053,t*.072],
        [s*.115,0,t*.014]],0xa6673c,parcel,twist);
    }
    ribbon(linen,[[s*.1134,.055,-.071],[s*.1134,.055,.071],
      [s*.1155,-.006,.027],[s*.1155,-.006,-.027]],0xd59b5c,parcel,twist);
  }
  for(const vertical of [true,false]){
    const w=vertical?.09:.116;
    const points=[];
    for(const [u,v] of [[-w+.012,.067],[-w+.025,.067],[0,.067],[w-.025,.067],
      [w-.012,.067],[w,.054],[w,.04],[w,0],[w,-.04],[w,-.052],
      [w-.012,-.067],[0,-.067],[-w+.012,-.067],[-w,-.052],[-w,-.04],
      [-w,0],[-w,.04],[-w,.054]]){
      points.push(vertical?[0,v,u]:[u,v,0]);
    }
    tube(linen,points,.0048,0xe0ca8c,44,6,true,twist,parcel);
  }
  add(crock,new THREE.CylinderGeometry(.024,.028,.009,12),0x983523,[.011,.409,.097]);
  add(crock,new THREE.TorusGeometry(.017,.0035,6,14),0xb83d28,[.011,.414,.097],[PI*.5,0,0]);
  for(const [mat,geos] of bins){
    const g=mergeGeometries(geos);
    const mesh=new THREE.Mesh(g,mat);
    mesh.name=mat.name;
    root.add(mesh);
  }
  return root;
}
