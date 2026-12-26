import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.21,1.29,1];

export function createProp(){
  const root=new THREE.Group(), PI=Math.PI, TAU=2*PI;
  root.name='Coil of forged dock chain';
  const vec=(x,y,z)=>new THREE.Vector3(x,y,z), up=vec(0,1,0), black=new THREE.Color('#26333c'),
    rubbed=new THREE.Color('#bac0b7'),scale=new THREE.Color('#75442c');
  const material=(name,color,metalness,roughness)=>new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  const chain=material('Wrought iron with burnished shoulders',0xffffff,.75,.35);
  chain.vertexColors=true;
  const lead=material('Red oxide shackle','#a43724',.32,.54), ferrule=material('Exposed iron','#687782',.71,.35),
    gold=material('Manganese bronze screw pin','#c48938',.69,.38), head=material('Polished bronze eye','#e5a54e',.65,.33),
    tar=material('Tarred hemp seizings','#9d6331',.05,.78), flax=material('Pale rope strands','#cc9554',.06,.72),
    dark=material('Blackened bolster','#263742',.54,.56);
  const position=[], normal=[], color=[], index=[],uv=[];
  // Each joint is shared by two rigid oval links. The flats include a slight swell at the forge weld.
  function link(a,b,id){
    const tilt=(id===-1?78:id===-2?-21:id===-3?57:id===-4?-38:
      (id%2===0?-45:45)+2.6*Math.sin(2.1*id))*PI/180;
    const x=b.clone().sub(a).normalize(), across=up.clone().cross(x).normalize(), y=across.clone().applyAxisAngle(x,-tilt);
    const z=x.clone().cross(y), center=a.clone().lerp(b,.5);
    const size=id===0||id===-1?1.044:1;
    const L=.0303, R=.036*size, rod=.0136*size;
    center.y+=Math.abs(y.y)*R+rod-.038+(id===-2?.018:0)+(id===-4?.003:0);
    const rings=[], radial=8;
    for(let s=0;s<2;s++){
      for(let j=0;j<=8;j++){
        const u=(s-.5)*PI+j*PI/8;
        rings.push([(s?-L:L)+R*Math.cos(u),R*Math.sin(u),u,1]);
      }
      if(s===0)rings.push([.011,R,PI/2,1],[.004,R,PI/2,1.135],[-.004,R,PI/2,1.12],[-.009,R,PI/2,1]);
    }
    const start=position.length/3;
    const c=new THREE.Color(id%3===1?'#516979':'#637888');
    c.multiplyScalar(1+.21*Math.cos(1.76*id));
    const ox=Math.sin(id*28.9)*3.8;
    for(let i=0;i<rings.length;i++){
      const [u,v,alpha,f]=rings[i];
      const pos=center.clone().addScaledVector(x,u).addScaledVector(y,v);
      const out=x.clone().multiplyScalar(Math.cos(alpha)).addScaledVector(y,Math.sin(alpha));
      for(let j=0;j<radial;j++){
        const phi=j*TAU/radial;
        const n=out.clone().multiplyScalar(Math.cos(phi)).addScaledVector(z,Math.sin(phi));
        const p=pos.clone().addScaledVector(n,rod*f);
        const wear=Math.max(0,Math.cos(2.8*phi+ox+.44*i));
        const oxide=Math.max(0,Math.sin(phi-.71*i+ox)-.46);
        const col=c.clone().lerp(scale,oxide*(id%7===0?1.58:.86))
          .lerp(rubbed,wear*(.098+.197*Math.abs(Math.cos(alpha)))+(f>1?.18:0))
          .lerp(black,.67*Math.max(0,-n.y)+.24*Math.max(0,-Math.cos(phi)))
          .multiplyScalar(.59+.44*Math.min(1,p.y/.061));
        position.push(...p.toArray());normal.push(...n.toArray());color.push(...col.toArray());uv.push(i/rings.length,j/radial);
        const next=(i+1)%rings.length,k=(j+1)%radial;
        const v0=start+i*radial+j,v1=start+next*radial+j,v2=start+next*radial+k,v3=start+i*radial+k;
        index.push(v0,v1,v2,v0,v2,v3);
      }
    }
  }
  const tieAngles=[2.8,-.08];
  const startAngle=.92,outer=.447,pitch=.0946,step=.093/TAU;
  const polar=(r,a,h)=>vec(r*Math.cos(a),h,r*Math.sin(a));
  function joint(t){
    const r=outer-t*step+.004*Math.sin(t*3), a=startAngle-t;
    const lift=Math.max(...tieAngles.map(theta=>Math.exp(-Math.pow(r*Math.sin(theta-a)/.102,2))*(Math.cos(theta-a)>0?1:0)));
    return polar(r,a,.038+.013*lift);
  }
  // Solve the spiral by chord length, keeping the link ends interleaved through the tighter inner turn.
  let p=joint(0),theta=0,id=0;
  while(theta<2.944*TAU){
    let lo=theta,hi=theta+.76;
    const chord=pitch-Math.max(0,theta-14)*.00052;
    for(let i=0;i<16;i++){
      const mid=(lo+hi)/2;
      if(joint(mid).distanceTo(p)>chord)hi=mid;else lo=mid;
    }
    theta=(lo+hi)/2;
    const q=joint(theta);
    link(p,q,id++);p=q;
  }
  const tail=[2.37,2.55,2.76,2.949,3.127,3.14];
  p=joint(0);
  let dir;
  for(let i=0;i<tail.length;i++){
    dir=polar(1,tail[i],0);
    const q=p.clone().addScaledVector(dir,pitch);
    link(p,q,i-tail.length);
    p=q;
  }
  const g=new THREE.BufferGeometry();
  for(const [key,array,size] of [['position',position,3],['normal',normal,3],['color',color,3],['uv',uv,2]]){
    g.setAttribute(key,new THREE.Float32BufferAttribute(array,size));
  }
  g.setIndex(index);
  root.add(new THREE.Mesh(g,chain));
  const parts=new Map();
  function add(g,m,at){
    if(at)g.translate(at.x,at.y,at.z);
    if(!parts.has(m))parts.set(m,[]);
    parts.get(m).push(g.index?g.toNonIndexed():g);
  }
  function rod(a,b,r,m,k=12,t=r){
    const d=b.clone().sub(a),l=d.length();
    add(new THREE.CylinderGeometry(t,r,l,k).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up,d.normalize())),m,a.clone().lerp(b,.5));
  }
  function tube(points,r,m,n=24,closed=false,k=8){
    add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points,closed),n,r,k,closed),m);
  }
  // Detachable D shackle on the paying end. The pin crosses through the last eye.
  const side=up.clone().cross(dir);
  function bow(u,v,h=.051-.032*Math.min(1,u/.123)){return p.clone().addScaledVector(side,v).addScaledVector(dir,u-.016).setY(h)}
  tube([bow(.002,-.05),bow(.061,-.056),bow(.106,-.07),bow(.161,-.046),
    bow(.178,0),bow(.161,.046),bow(.106,.07),bow(.061,.056),bow(.002,.05)],.019,lead,28,false,10);
  for(const s of [-1,1]){
    rod(bow(0,s*.029),bow(0,s*.072),.032,lead,20);
    rod(bow(0,s*.066),bow(0,s*.077),.029,ferrule,18);
    rod(bow(.042,s*.053),bow(.05,s*.055),.021,ferrule);
  }
  rod(bow(0,-.091),bow(0,.089),.017,gold,16);
  rod(bow(0,.077),bow(0,.096),.028,head,8);
  for(let i=0;i<3;i++)rod(bow(0,-.080-i*.006),bow(0,-.083-i*.006),.0192,dark);
  rod(bow(0,.095),bow(0,.113),.016,gold);
  const eye=new THREE.TorusGeometry(.021,.009,8,16).rotateX(Math.PI/2);
  add(eye,head,bow(0,.125));
  // Narrow rope bands keep the coil together. The chain rises slightly over each binding.
  for(const a of tieAngles){
    const delta=(startAngle-a+TAU)%TAU;
    const r=outer-delta*step+.004*Math.sin(3*delta);
    const near=r-.186-.049,far=r+.05,mid=(near+far)*.5;
    const pivot=(u,y,v)=>polar(u,a,y).addScaledVector(polar(1,a+PI/2,0),v);
    for(const i of [-1,0,1]){
      const v=i*.016;
      tube([[near,.027],[near+.014,.009],[mid,.008],[far-.014,.009],[far,.027],[far,.075],
        [far-.023,.098],[mid,.101],[near+.022,.098],[near,.075]].map(([u,y])=>pivot(u,y,v)),.008,i?flax:tar,30,true,7);
    }
    tube([pivot(mid-.063,.098,-.013),pivot(mid-.025,.111,0),pivot(mid+.006,.112,.018),
      pivot(mid+.029,.103,.001),pivot(mid+.011,.11,-.021),pivot(mid,.122,-.002),pivot(mid+.022,.121,.025),
      pivot(mid+.047,.098,.048),pivot(mid+.057,.078,.079)],.0081,tar,23);
    tube([pivot(mid-.03,.097,.017),pivot(mid-.008,.119,-.009),pivot(mid+.017,.112,-.031),
      pivot(mid+.024,.106,-.053),pivot(mid+.005,.077,-.058)],.008,flax,15);
  }
  for(const [m,list] of parts)root.add(new THREE.Mesh(mergeGeometries(list),m));
  const box=new THREE.Box3().setFromObject(root,true);
  for(const child of root.children)child.geometry.translate(0,-box.min.y,-.057);
  return root;
}
