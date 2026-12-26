import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// 4 m foundation bay. The straight footing is centred on z=0, with its
// dressed top at grade, .60 m wide and .60 m deep at both flush ends.
// Excavate on the street side (+Z) to y=-2.24. Rough opening 1.6 x 1.6 m.
export const view=[.49,1.77,1];
export function createProp(){
  const root=new THREE.Group(), pieces=new Map();
  const vector=(...p)=>new THREE.Vector3(...p);
  const pi=Math.PI;
  function finish(){
    for(const [material,geometries] of pieces){
      const mesh=new THREE.Mesh(mergeGeometries(geometries),material);
      mesh.name=material.name;
      root.add(mesh);
    }
    return root;
  }
  function paint(name,color,roughness=.75,metalness=0){
    const m=new THREE.MeshStandardMaterial({color,roughness,metalness});
    m.name=name;
    return m;
  }
  function add(m,g,x=0,y=0,z=0){
    g.translate(x,y,z);
    if(!pieces.has(m)) pieces.set(m,[]);
    pieces.get(m).push(g.index?g.toNonIndexed():g);
  }
  function box(m,x,y,z,w,h,d,r=0,angle=0){
    const g=r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d);
    if(angle) g.rotateY(angle);
    add(m,g,x,y,z);
  }
  function rod(m,a,b,r,n=8){
    const p=vector(...a),q=vector(...b),dir=q.sub(p);
    p.addScaledVector(dir,.5);
    const g=new THREE.CylinderGeometry(r,r,dir.length(),n);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(vector(0,1,0),dir.normalize()));
    add(m,g,p.x,p.y,p.z);
  }
  function turned(m,x,y,z,profile,n=12){
    add(m,new THREE.LatheGeometry(profile.map(p=>new THREE.Vector2(...p)),n),x,y,z);
  }
  function panel(m,outline,z,d,b=.003){
    const shape=new THREE.Shape(outline.map(p=>new THREE.Vector2(...p)));
    const g=new THREE.ExtrudeGeometry(shape,{depth:d,bevelEnabled:b>0,bevelSegments:1,bevelSize:b,bevelThickness:b});
    add(m,g,0,0,z);
  }
  // Each planar face uses a metric projection on its dominant plane.
  function facets(m,positions){
    const uv=[];
    for(let i=0;i<positions.length;i+=9){
      const get=k=>new THREE.Vector3().fromArray(positions,i+k*3);
      const n=get(1).sub(get(0)).cross(get(2).sub(get(0)));
      const [x,y,z]=n.toArray().map(Math.abs);
      for(let j=0;j<3;j++){
        const p=get(j);
        if(y>=x&&y>=z) uv.push(p.x,p.z);
        else if(x>=z) uv.push(p.z,p.y);
        else uv.push(p.x,p.y);
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.computeVertexNormals();
    add(m,g);
  }
  root.name='Basement area with curved retaining wall';
  const granite=[0x998f80,0xa99c8a,0x938a7d,0xb0a18d,0x96897c,0x9f9283].map((c,i)=>paint('Warm granite '+(i+1),c,.87));
  const low=[0x746f66,0x756e63,0x75746c,0x837660].map((c,i)=>paint('Damp foundation stone '+(i+1),c,.9));
  const cap=[0xbda98d,0xc9b699,0xbfac93,0xb2a088].map((c,i)=>paint('Honed coping slab '+(i+1),c,.83));
  const mortar=paint('Recessed lime mortar',0xbcad95,.94);
  const dark=paint('Deep joints',0x534e47,.95);
  const brick=[0xa7543c,0xb66344,0x9d5037].map((c,i)=>paint('Arched brickwork '+(i+1),c,.84));
  const bar=paint('Bottle green ironwork',0x214843,.46,.34);
  const frame=paint('Dark teal sash paint',0x255052,.54,.18);
  const edge=paint('Faded verdigris edge paint',0x42786d,.5,.33);
  const bright=paint('Warm ivory glazing bead',0xeed5aa,.56);
  const brass=paint('Aged brass',0xc58d45,.39,.54);
  const bronze=paint('Worn handrail',0x9f6032,.42,.53);
  const iron=paint('Blacked drain iron',0x394346,.55,.55);
  const light=[0xd99b58,0xe3ad6b,0xeca860,0xd69350].map((c,i)=>paint('Amber basement glass '+(i+1),c,.25,.27));

  // Continuous foundation at grade. Below the adjacent bays it returns
  // around the reveal and follows the curve of the excavated area.
  box(mortar,0,-.149,-.044,3.994,.278,.478);
  for(let i=0;i<6;i++) box(granite[(i+3)%6],-2+(i+.5)*2/3,-.141,-.072,.665,.282,.456,.012);
  for(const sign of [-1,1]){
    const x=sign*1.134;
    box(mortar,x,-1.257,0,.627,1.913,.566);
    box(mortar,sign*1.719,-.44,0,.547,.27,.567);
    box(granite[sign+2],sign*1.745,-.448,0,.51,.304,.60,.017);
    panel(cap[sign+2],[[.809*sign,-.292],[1.461*sign,-.292],[1.461*sign,-.009],[.966*sign,-.009]],.142,.148,.007);
    box(cap[sign+1],sign*1.735,-.142,.222,.53,.284,.156,.012);
    for(let j=0;j<6;j++){
      const m=j<2 ? low[j+1]:granite[(j+sign+5)%6];
      box(m,sign*1.149,-2.066+j*.32,0,.698,.31,.60,.015);
    }
  }
  box(low[0],0,-2.064,.001,1.604,.316,.574,.008);
  box(cap[2],0,-1.957,.049,1.83,.111,.715,.016);
  box(granite[3],0,-2.019,.328,1.718,.045,.092,.009);
  for(let i=-5;i<=5;i++){
    const k=i===0;
    panel(k?cap[1]:brick[(i+6)%3],[
      [(i-.445)*.146,-.293],[(i+.445)*.146,-.293],
      [(i+.445)*.174,-.013],[(i-.445)*.174,-.013]
    ],.158,k?.163:.141,.004);
  }

  // Double casement with a recessed frame, twelve panes and a brass catch.
  for(const s of [-1,1]){
    box(frame,s*.744,-1.1,.106,.111,1.6,.179,.01);
    box(frame,0,-1.1+s*.747,.106,1.423,.106,.179,.01);
    box(edge,s*.759,-1.1,.201,.077,1.555,.037,.009);
    box(edge,0,-1.1+s*.756,.201,1.536,.065,.037,.008);
    box(bright,.684*s,-1.1,.178,.031,1.383,.047);
    box(bright,0,-1.1+.683*s,.178,1.376,.031,.047);
  }
  for(let i=0;i<4;i++) for(let j=0;j<3;j++){
    const x=(i-1.5)*.341,y=-1.1+(j-1)*.449;
    box(light[(i+3*j)%4],x,y,.119,.337,.446,.039);
    box(bright,x,y+.204,.144,.324,.016,.022);
  }
  for(let i=-1;i<2;i++) box(frame,i*.341,-1.1,.144,i===0?.079:.037,1.379,.099,.007);
  for(const s of [-1,1]){
    box(frame,0,-1.1+s*.225,.139,1.388,.046,.102,.005);
    for(const t of [-1,1]) rod(brass,[s*.722,-1.15+t*.488,.228],[s*.722,-1.046+t*.488,.228],.017);
  }
  for(const z of [.018,.213]){
    box(bronze,0,-1.112,z,.043,.145,.036,.006);
    rod(brass,[0,-1.107,z],[.124,-1.069,z+.02],.018);
  }

  // Arclength parameter on a U with two round corners and straight cheeks.
  const half=.67, radius=.638, start=.273, tangent=1.555;
  const side=tangent-start, bend=radius*pi/2, mid=side+bend+half, length=mid*2;
  function track(d){
    if(d>mid){
      const [x,z,nx,nz]=track(length-d);
      return [-x,z,-nx,nz];
    }
    if(d<side) return [-half-radius,start+d,-1,0];
    if(d<side+bend){
      const a=(d-side)/radius;
      return [-half-radius*Math.cos(a),tangent+radius*Math.sin(a),-Math.cos(a),Math.sin(a)];
    }
    return [d-mid,tangent+radius,0,1];
  }
  const bevel=(w,h,y,b)=>[[-w+b,y],[w-b,y],[w,y+b],[w,y+h-b],[w-b,y+h],[-w+b,y+h],[-w,y+h-b],[-w,y+b]];
  function sweep(m,from,to,section,step=.119){
    const slices=[from,to];
    for(const base of [side,length-side-bend]){
      const n=Math.ceil(bend/step);
      for(let i=0;i<=n;i++){
        const d=base+bend*i/n;
        if(d>from+.00001&&d<to-.00001) slices.push(d);
      }
    }
    slices.sort((a,b)=>a-b);
    const rings=slices.map(d=>{
      const [x,z,nx,nz]=track(d);
      return section.map(([w,h])=>[x+nx*w,h,z+nz*w]);
    });
    const f=[];
    for(let i=1;i<rings.length;i++){
      const a=rings[i-1],b=rings[i];
      for(let j=0;j<a.length;j++){
        const k=(j+1)%a.length;
        f.push(...a[j],...b[j],...b[k],...a[j],...b[k],...a[k]);
      }
    }
    const a=rings[0],b=rings.at(-1);
    for(let i=2;i<a.length;i++) f.push(...a[0],...a[i-1],...a[i],...b[0],...b[i],...b[i-1]);
    facets(m,f);
  }
  const channel=(w,y,h)=>[[-w,y],[w,y],[w,y+h],[-w,y+h]];
  sweep(mortar,0,length,channel(.131,-2.204,2.219));
  const course=length/12;
  for(let j=0;j<8;j++) for(let i=0;i<12+(j%2);i++){
    const left=(i-.5*(j%2))*course,right=left+course;
    const m=j<2 ? low[(i+j*3)%4] : granite[(i*5+j*7+Math.floor(i/2))%6];
    sweep(m,Math.max(0,left+.005),Math.min(length,right-.005),bevel(.145,.249,-2.226+j*.258,.009),.19);
  }
  for(let i=0;i<12;i++) sweep(cap[(i*3+Math.floor(i/4))%4],i*course+.003,(i+1)*course-.003,bevel(.185,.212,-.168,.017));
  sweep(low[1],0,length,bevel(.158,.114,-2.24,.009),.17);

  // Flagged invert, with an inset cast-iron rainwater drain.
  const outline=[];
  for(let i=0;i<=48;i++){
    const [x,z,nx,nz]=track(length*i/48);
    outline.push(new THREE.Vector2(x-nx*.09,-z-nz*.09));
  }
  const floor=new THREE.ExtrudeGeometry(new THREE.Shape(outline),{bevelEnabled:false,depth:.157});
  floor.rotateX(-pi/2);
  add(low[2],floor,0,-2.24,0);
  for(let i=-1;i<=1;i++) box(dark,i*.617,-2.082,1.144,.012,.007,1.714);
  for(let j=0;j<3;j++) box(dark,0,-2.082,.753+j*.444,2.332,.007,.012);
  box(iron,0,-2.071,.817,.643,.037,.358,.013);
  for(let j=-5;j<=5;j++) box(edge,j*.054,-2.046,.817,.021,.012,.328);
  for(const k of [-1,1]) box(bar,0,-2.05,.817+k*.149,.602,.032,.03);

  // Turned cast posts, slotted shoes, paired rails and a weathered brass grip.
  const first=.123,last=length-.123,span=(last-first)/6;
  sweep(bar,first,last,bevel(.027,.053,.182,.007));
  sweep(frame,first,last,bevel(.036,.064,.789,.008));
  sweep(bronze,first,last,bevel(.044,.033,.848,.009));
  for(let i=0;i<=24;i++){
    const distance=first+i*span/4;
    const [x,z,nx,nz]=track(distance);
    const angle=Math.atan2(nx,nz);
    if(i%4===0){
      box(bar,x,.069,z,.177,.052,.161,.011,angle);
      box(edge,x,.105,z,.134,.032,.121,.008,angle);
      for(const s of [-1,1]) rod(brass,[x+s*nx*.063,.095,z+s*nz*.063],[x+s*nx*.063,.111,z+s*nz*.063],.012,6);
      turned(bar,x,0,z,[[.066,.108],[.066,.151],[.044,.171],[.038,.309],[.034,.741],[.047,.761],[.046,.869]],10);
      turned(brass,x,0,z,[[.045,.873],[.05,.889],[.036,.906],[.051,.937],[.044,.967],[.012,.999]],10);
      rod(bronze,[x,.987,z],[x,1,z],.013,8);
      rod(edge,[x,.233,z],[x,.265,z],.051,10);
      rod(brass,[x,.743,z],[x,.771,z],.049,10);
    } else {
      rod(frame,[x,.227,z],[x,.813,z],.018);
      rod(edge,[x,.246,z],[x,.278,z],.025);
      rod(bronze,[x,.715,z],[x,.751,z],.024);
      if(i%4===2){
        const g=new THREE.TorusGeometry(.098,.015,6,18);
        g.rotateY(angle);
        add(edge,g,x,.497,z);
        rod(brass,[x,.477,z],[x,.517,z],.028);
      }
    }
  }
  return finish();
}
