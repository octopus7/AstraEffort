import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.39,.42,1];

export function createProp(){
  const root=new THREE.Group(), batches=new Map(), tau=Math.PI*2;
  root.name='Pithead baths | suspended clothes basket';
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const radial=(a,r,y,offset=0)=>V(Math.sin(a)*r+Math.cos(a)*offset,y,Math.cos(a)*r-Math.sin(a)*offset);
  function surface(name,color,metalness,roughness) {
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness,vertexColors:true});
  }
  const paint=surface('Green stove enamel',0x2e6865,.44,.39),
    iron=surface('Blued forged steel',0x44555b,.68,.48),
    wire=surface('Galvanized wire',0x859795,.64,.45),
    wire2=surface('Dulled zinc',0x70807f,.61,.52),
    brass=surface('Rubbed brass',0xc98c43,.72,.37),
    bronze=surface('Darkened brass',0x916038,.63,.42),
    shirt=surface('Brick red wool',0x9e4d36,0,.96),
    blue=surface('Indigo twill',0x344b5b,0,.95),
    linen=surface('Oatmeal linen',0xe3c796,0,.92),
    trim=surface('Madder dyed selvedge',0x9b382b,0,.91),
    seam=surface('Unbleached yarn',0xf6e3bc,0,.92);
  function put(g,mat,pos,axis){
    if(axis) g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),axis));
    if(pos) g.translate(pos.x,pos.y,pos.z);
    if(!batches.has(mat)) batches.set(mat,[]);
    batches.get(mat).push(g);
  }
  function bar(p,q,r,m,r2=r,n=10){
    const d=q.clone().sub(p);
    put(new THREE.CylinderGeometry(r2,r,d.length(),n),m,p.clone().lerp(q,.5),d.normalize());
  }
  function bead(p,r,m){
    put(new THREE.SphereGeometry(r,10,7),m,p);
  }
  function hoop(y,r,t,m,n=48){
    put(new THREE.TorusGeometry(r,t,7,n).rotateX(Math.PI/2),m,V(0,y,0));
  }
  function path(points,r,m,steps=16,n=7,closed=false){
    put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points,closed),steps,r,n,closed),m);
  }
  function turned(profile,m){
    put(new THREE.LatheGeometry(profile.map(([x,y])=>new THREE.Vector2(x,y)),48),m);
  }
  // Spun pan, wired lip and edge bindings.
  bar(V(0,.11,0),V(0,.122,0),.172,paint,.177,48);
  turned([[.172,.109],[.179,.112],[.185,.138],[.177,.138],[.172,.117],[.172,.109]],paint);
  hoop(.112,.176,.004,iron);
  hoop(.138,.181,.0041,wire);
  hoop(.108,.133,.0042,wire2);
  turned([[.222,.289],[.23,.312],[.222,.312],[.216,.289],[.222,.289]],paint);
  hoop(.312,.226,.009,paint);
  hoop(.29,.22,.0032,bronze);
  hoop(.213,.207,.0038,iron);
  const radius=t=>.179+.046*t+.0045*Math.sin(t*Math.PI);
  // Two handed sets of continuous diagonal wires, captured by the bands.
  for(let i=0;i<24;i++) for(const hand of [-1,1]){
    const pts=[];
    for(let j=0;j<=8;j++){
      const t=j/8;
      pts.push(radial(i*tau/24+hand*t*.94,radius(t)+hand*.002*Math.sin(t*Math.PI),.13+t*.172));
    }
    path(pts,.0026,hand>0?wire:wire2,8,5);
  }
  for(let i=0;i<4;i++){
    const a=i*tau/4;
    const p=(r,y)=>radial(a,r,y);
    const strap=new RoundedBoxGeometry(.027,.199,.009,1,.003).rotateX(.253)
      .translate(0,.212,.206).rotateY(a);
    put(strap,paint);
    for(const [r,y] of [[.188,.131],[.232,.301]]){
      bar(p(r-.015,y),p(r+.002,y),.0082,bronze,.0082,10);
      bead(p(r+.001,y),.0061,brass);
    }
    // Integral coat and boot hooks below the clothes pan.
    path([[.108,.108],[.16,.098],[.163,.049],[.172,.022],[.195,.009],
      [.222,.011],[.245,.031],[.248,.056]].map(v=>p(...v)),.009,iron,19,8);
    bar(p(.248,.046),p(.248,.06),.0108,bronze);
    bead(p(.248,.063),.014,brass);
    bar(p(.158,.089),p(.16,.109),.015,paint);
  }
  // Three bail wires leave the front open for stowing the clothes.
  for(const a of [tau*.25,tau*.5,tau*.75]){
    const p=(r,y)=>radial(a,r,y);
    bar(p(.226,.304),p(.226,.34),.012,bronze,.01);
    path([[.226,.322],[.222,.361],[.199,.394],[.12,.457],[.04,.505],[0,.516]].map(v=>p(...v)),.0068,wire,14,8);
    bar(p(.226,.336),p(.225,.343),.0118,brass);
  }
  bar(V(0,.498,0),V(0,.539,0),.026,paint,.016,12);
  for(const [y,r] of [[.499,.025],[.528,.019]])hoop(y,r,.0036,brass,16);
  function link(y,a,width,height,thickness,mat){
    const pts=[];
    for(let j=0;j<12;j++){
      const t=tau*j/12;
      pts.push(radial(a,width*Math.sin(t),y+height*Math.cos(t)));
    }
    path(pts,thickness,mat,18,7,true);
  }
  link(.552,1.28,.021,.023,.006,brass);
  for(let i=0;i<3;i++)link(.593+i*.045,1.28+(i+1)*tau/4,.014,.028,.0056,iron);

  // Gently compressed folded clothing. Each fold has a different silhouette.
  function fold(w,h,d,y,x,z,a,m){
    const g=new RoundedBoxGeometry(w,h,d,3,h*.41);
    const p=g.attributes.position;
    for(let j=0;j<p.count;j++){
      const u=p.getX(j),v=p.getY(j),s=p.getZ(j);
      p.setXYZ(j,u+.004*Math.sin(s*39+v*20),v+.005*Math.sin(24*u+13*s+2*a)+.002*Math.sin(51*s-45*u),
        s+.003*Math.cos(53*u+27*v));
    }
    g.rotateY(a);g.translate(x,y,z);put(g,m);
  }
  fold(.268,.064,.199,.155,-.003,.008,.12,blue);
  fold(.279,.047,.205,.202,.005,.008,-.12,blue);
  fold(.281,.068,.214,.244,-.008,-.002,.06,shirt);
  fold(.267,.053,.204,.287,-.012,-.015,.16,shirt);
  fold(.218,.055,.166,.325,-.039,-.058,-.07,blue);
  fold(.041,.013,.149,.351,-.081,-.056,-.07,blue);
  for(let i=0;i<3;i++){
    const z=-.106+.046*i, x=-.081-.07*(z+.056);
    bar(V(x,.352,z),V(x,.364,z),.006,bronze,.006,12);
    bar(V(x,.364,z),V(x,.365,z),.0037,brass);
  }

  // Soft towel follows the circular rim, with a woven double stripe and stitched hem.
  const drape=new THREE.CatmullRomCurve3([[-.043,.364],[.033,.365],[.124,.335],[.193,.339],[.239,.326],
    [.248,.3],[.247,.254],[.243,.197],[.251,.156]].map(([r,y])=>V(r,y,0)));
  const point=(s,t)=>{
    const c=drape.getPointAt(t), f=Math.max(0,t-.37)/.63;
    const a=.53+(s-.5)*.565*(1.05+.25*(1-t))+.066*Math.cos(t*3.6);
    const roll=.004*Math.sin(s*17+t*2)+.0024*Math.sin(s*29-t);
    const p=radial(a,c.x+f*roll*1.6,c.y+(1-f)*roll+f*f*(.009*Math.cos(s*5)+.007*s));
    return p.lerp(radial(.55,c.x,p.y,.144*(s-.5)+.023),1-THREE.MathUtils.smoothstep(t,.08,.54));
  };
  const cuts=[0,.051,.105,.156,.21,.27,.33,.395,.445,.487,.523,.56,.61,.675,.754,.812,.83,.854,.909,.933,.95,.978,1];
  for(const m of [linen,trim,seam]){
    const g=new THREE.BufferGeometry(),coords=[],indices=[];
    for(let j=0;j<cuts.length;j++){
      for(let i=0;i<=22;i++){
        coords.push(...point(i/22,cuts[j]).toArray());
        if(!j||!i)continue;
        const stripe=j===16||j===18||j===20;
        const mat=stripe?trim:(i===2||i===21||j===22)?seam:linen;
        if(m===mat){
          const k=j*23+i;
          indices.push(k-24,k-23,k,k,k-1,k-24);
        }
      }
    }
    g.setAttribute('position',new THREE.Float32BufferAttribute(coords,3));
    g.setIndex(indices);g.computeVertexNormals();
    m.side=THREE.DoubleSide;put(g,m);
  }
  for(const s of [0,1])path(cuts.map(t=>point(s,t)),.0017,linen,20,5);
  path(Array.from({length:19},(_,i)=>point(i/18,1)),.002,seam,22,6);
  for(const [m,geos] of batches){
    const g=mergeGeometries(geos.map(h=>{
      const piece=h.index?h.toNonIndexed():h;
      piece.deleteAttribute('uv');
      return piece;
    })),p=g.attributes.position,col=[];
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      const tint=.95+.048*Math.cos(x*49+z*37-y*52)+.032*Math.sin(z*91-y*107+x*117);
      col.push(tint,tint,tint*.985);
    }
    g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
    const mesh=new THREE.Mesh(g,m);mesh.name=m.name;root.add(mesh);
  }
  // The lowest point lies on the spline between the bent hook's control points.
  const ground=new THREE.Box3().setFromObject(root,true).min.y;
  for(const child of root.children)child.geometry.translate(0,-ground,0);
  return root;
}
