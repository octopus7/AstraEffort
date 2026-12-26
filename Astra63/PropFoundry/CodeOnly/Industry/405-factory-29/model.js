import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.69,.66,1];

export function createProp(){
  const g=new THREE.Group(), V=THREE.Vector3, pi=Math.PI;
  const mat=(name,color,metalness=.55,roughness=.49,option={})=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness,...option});
  const teal=mat('Bottle green iron cradle',0x235754,.46,.5);
  const grey=mat('Cast iron skids',0x38464b,.58,.56);
  const lip=mat('Worn rail edges',0x849398,.68,.36);
  const shackle=mat('Ochre lead paint',0xcf812c,.46,.48);
  const bronze=mat('Oiled bearing bronze',0xba763d,.66,.33);
  const steel=mat('Oiled load chain',0x576468,.7,.37);
  const mill=mat('Blackened tie rods',0x212e31,.47,.59);
  const ingot=mat('Rough cast copper',0xe58b58,.69,.46,{vertexColors:true});
  let seed=435;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  function mesh(geo,m,x=0,y=0,z=0){
    const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);g.add(o);return o;
  }
  function box(m,x,y,z,a,b,c,r=.005){
    return mesh(new RoundedBoxGeometry(a,b,c,1,r),m,x,y,z);
  }
  function pin(m,x,y,z,r,l,axis='z',n=12){
    const o=mesh(new THREE.CylinderGeometry(r,r,l,n),m,x,y,z);
    if(axis==='z')o.rotation.x=pi/2;
    if(axis==='x')o.rotation.z=-pi/2;
    return o;
  }
  // Two deep channel skids support the through rails and transverse deck planks.
  for(const s of [-1,1]){
    const x=s*.457;
    box(grey,x,.041,0,.137,.082,.808,.009);
    box(lip,x,.013,0,.159,.026,.834);
    box(teal,x,.082,0,.161,.036,.847);
    for(const z of [-.349,.349])pin(mill,x,.042,z,.021,.139,'x');
    const z=s*.365;
    box(teal,0,.149,z,1.425,.125,.075,.008);
    box(grey,0,.104,z,1.433,.028,.088);
    box(lip,0,.207,z,1.436,.017,.089);
    box(teal,s*.661,.15,0,.085,.128,.674,.006);
    box(lip,s*.661,.205,0,.094,.02,.681);
    for(let j=-2;j<=2;j++){
      const x=j*.222;
      pin(mill,x,.154,s*.403,.024,.01);
      pin(lip,x,.154,s*.414,.014,.016,'z',6);
    }
    for(const z of [-.21,0,.21])pin(lip,s*.707,.156,z,.016,.018,'x',6);
  }
  for(let j=-3;j<=3;j++)box(grey,j*.173,.186,0,.156,.061,.672,.005);

  // Chamfered mould draft, rounded lower fillets and a slight shrinkage hollow.
  // The three interlocked lifts prevent the individual pigs from rolling loose.
  function copper(x,y,z,angle){
    const positions=[],colors=[],idx=[];
    const l=.289+rand()*.007,w=.074+rand()*.002;
    const tone=.77+.29*rand(), warmth=.87+rand()*.25;
    const outline=[
      [0,.012,.011,.012,.42],[.008,.006,.003,.011,.65],
      [.018,.004,0,.012,.92],[.103,.015,.01,.012,.88],
      [.115,.024,.016,.011,1.18],[.118,.03,.021,.014,1.11],
      [.118,.054,.031,.019,.77],[.112,.067,.041,.017,.69]
    ];
    for(const [i,[h,a,b,c,f]] of outline.entries()){
      const X=l-a,Z=w-b;
      const rim=[[X,Z-c],[X,-Z+c],[X-c,-Z],[-X+c,-Z],[-X,-Z+c],[-X,Z-c],[-X+c,Z],[X-c,Z]];
      for(let j=0;j<8;j++){
        const v=f*tone*(.91+rand()*.18);
        positions.push(rim[j][0],h+(i>5?(rand()-.5)*.002:0),rim[j][1]);
        colors.push(v,v*warmth,v*warmth);
        if(i){
          const p=8*(i-1)+j,q=8*(i-1)+(j+1)%8;
          idx.push(p,q,p+8,q,q+8,p+8);
        }
      }
    }
    const T=8*(outline.length-1);
    for(let i=1;i<7;i++)idx.push(0,i+1,i,T,T+i,T+i+1);
    const geo=new THREE.BufferGeometry();geo.setIndex(idx);
    geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
    mesh(geo,ingot,x,y,z).rotation.y=angle+(rand()-.5)*.014;
  }
  for(let j=0;j<3;j++){
    const y=.217+.118*j;
    if(j===1){
      for(let i=-3;i<=3;i++)copper(i*.166,y,(rand()-.5)*.018,pi/2);
    }else for(const side of [-1,1])for(let k=0;k<4;k++){
      copper(side*.299+(rand()-.5)*.006,y,(k-1.5)*.158,0);
    }
  }
  // Open ends, corner stanchions and pinned keeper bars on the long faces.
  for(const sx of [-1,1]){
    const x=sx*.655;
    for(const sz of [-1,1]){
      const z=sz*.37;
      box(teal,x,.363,z,.113,.467,.099,.011);
      box(grey,x,.173,z,.137,.152,.121,.009);
      box(shackle,x,.553,z,.136,.086,.127,.009);
      for(const y of [.148,.545]){
        pin(lip,x,y,sz*.436,.021,.025,'z',6);
        pin(lip,sx*.725,y,z,.021,.025,'x',6);
      }
    }
    box(teal,x,.391,0,.074,.086,.693,.009);
    box(lip,x,.431,0,.078,.019,.673);
    box(grey,x,.365,0,.082,.31,.075);
    pin(shackle,sx*.703,.387,0,.031,.025,'x',8);
    box(teal,0,.401,sx*.361,1.34,.056,.058,.006);
    box(lip,0,.427,sx*.362,1.242,.011,.06,.003);
    for(const s of [-1,1]){
      const stanchion=box(grey,s*.39,.296,sx*.379,.05,.301,.047,.006);
      stanchion.rotation.z=-s*.87;
      const x=s*.492;
      box(teal,x,.402,sx*.387,.089,.086,.046,.006);
      pin(shackle,x,.401,sx*.416,.022,.022,'z',8);
    }
  }
  // Forge-welded oval links. Straight sides and two semicircular bends.
  // Alternate link planes, allowing a bar thickness of clearance at the bends.
  function oval(position,yAxis,zAxis,r,leg,tube,m,n=6,sides=8){
    const X=yAxis.clone().cross(zAxis).normalize();
    const points=[],normals=[],idx=[];
    const N=2*(n+1);
    for(let j=0;j<N;j++){
      const a=j<=n?pi*j/n:pi+pi*(j-n-1)/n, sign=j<=n?1:-1;
      const radial=X.clone().multiplyScalar(Math.cos(a)).addScaledVector(yAxis,Math.sin(a));
      const centre=position.clone().addScaledVector(yAxis,leg*sign).addScaledVector(radial,r);
      for(let i=0;i<sides;i++){
        const b=2*pi*i/sides;
        const normal=radial.clone().multiplyScalar(Math.cos(b)).addScaledVector(zAxis,Math.sin(b));
        points.push(...centre.clone().addScaledVector(normal,tube));normals.push(...normal);
        const p=j*sides+i,q=j*sides+(i+1)%sides,u=((j+1)%N)*sides+i,v=((j+1)%N)*sides+(i+1)%sides;
        idx.push(p,u,q,q,u,v);
      }
    }
    const geo=new THREE.BufferGeometry();geo.setIndex(idx);
    geo.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
    geo.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));
    mesh(geo,m);
  }
  const up=new V(0,1,0);
  // A pair of cheek plates holds a removable cross-pin at each end of each sling.
  function fork(p,normal,s){
    const rot=Math.atan2(normal.x,normal.z);
    for(const t of [-1,1]){
      const c=p.clone().addScaledVector(normal,t*.033);
      box(shackle,c.x,c.y-s*.021,c.z,.067,.115,.023,.01).rotation.y=rot;
    }
    pin(steel,p.x,p.y,p.z,.018,.101).rotation.y=rot;
    const head=p.clone().addScaledVector(normal,.054);
    pin(lip,head.x,head.y,head.z,.023,.013,'z',8).rotation.y=rot;
  }
  for(const sx of [-1,1])for(const sz of [-1,1]){
    const a=new V(sx*.655,.643,sz*.37),b=new V(sx*.098,1.414,sz*.062);
    const d=b.clone().sub(a).normalize(),normal=d.clone().cross(up).normalize();
    const cross=d.clone().cross(normal).normalize();
    fork(a,normal,1);fork(b,normal,-1);
    const count=9,pitch=a.distanceTo(b)/count,r=.034;
    for(let i=0;i<count;i++){
      const centre=a.clone().lerp(b,(i+.5)/count);
      oval(centre,d,i%2?cross:normal,r,pitch/2+.0125-r,.0125,steel);
    }
  }
  box(grey,0,1.487,0,.304,.067,.207,.016);
  box(shackle,0,1.525,0,.235,.058,.163,.015);
  oval(new V(0,1.633,0),up,new V(0,0,1),.084,.052,.026,lip,14,12);
  for(const x of [-.088,.088])pin(bronze,x,1.519,0,.019,.182,'z',8);
  // Batch the load and all repeated rigging parts into ordinary single-material meshes.
  const batches=new Map();
  for(const o of [...g.children]){
    o.updateMatrix();
    const geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry;
    geo.applyMatrix4(o.matrix);geo.deleteAttribute('uv');
    if(!batches.has(o.material))batches.set(o.material,[]);
    batches.get(o.material).push(geo);g.remove(o);
  }
  for(const [m,list] of batches)mesh(mergeGeometries(list),m);
  return g;
}
