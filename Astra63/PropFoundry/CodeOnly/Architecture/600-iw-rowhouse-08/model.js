import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Rowhouse alley. 4 m X bay, 2 m deep, 3 m to next storey. Street is +Z.
// The 250 mm brick returns and arch are flush at the bay boundaries.
// Walk surface y=0, clear opening 2.10 m, springing at 1.50 m, crown at 2.55 m.
export const view=[.36,.205,1];
export function createProp(){
  const root=new THREE.Group(), V=THREE.Vector3, pi=Math.PI;
  function finish(name){
    // Bake the small hardware and trim into one triangle mesh per finish.
    root.updateMatrixWorld(true);
    const buckets=new Map(), prop=new THREE.Group();
    prop.name=name;
    root.traverse(o=>{
      if(!o.isMesh)return;
      let geo=o.geometry;
      if(geo.index) geo=geo.toNonIndexed();
      geo.applyMatrix4(o.matrixWorld);
      if(!buckets.has(o.material))buckets.set(o.material,[]);
      buckets.get(o.material).push(geo);
    });
    for(const [m,gs] of buckets){
      const mesh=new THREE.Mesh(mergeGeometries(gs),m);
      mesh.name=m.name;
      prop.add(mesh);
    }
    return prop;
  }
  function mat(name,color,roughness=.66,metalness=0){
    const m=new THREE.MeshStandardMaterial({color,roughness,metalness});m.name=name;return m;
  }
  function place(obj,p,x,y,z,rx=0,ry=0,rz=0){
    obj.position.set(x,y,z);obj.rotation.set(rx,ry,rz,'YXZ');p.add(obj);return obj;
  }
  const group=(p,...pose)=>place(new THREE.Group(),p,...pose);
  const add=(p,g,m,...pose)=>place(new THREE.Mesh(g,m),p,...pose);
  function box(p,m,w,h,d,x,y,z,r=0,...rot){
    const g=r?new RoundedBoxGeometry(w,h,d,1,Math.min(w*.48,h*.48,d*.48,r)):new THREE.BoxGeometry(w,h,d);
    return add(p,g,m,x,y,z,...rot);
  }
  function cyl(p,m,top,bottom,h,x,y,z,n=16,...rot){
    return add(p,new THREE.CylinderGeometry(top,bottom,h,n),m,x,y,z,...rot);
  }
  function dot(p,m,x,y,z,rx,ry=rx,rz=rx,n=10){
    const s=add(p,new THREE.SphereGeometry(1,n,6),m,x,y,z);
    s.scale.set(rx,ry,rz);return s;
  }
  function rod(p,m,a,b,r,R=r,n=10){
    const A=new V(...a), B=new V(...b),mid=A.clone().lerp(B,.5);
    const o=cyl(p,m,R,r,A.distanceTo(B),...mid.toArray(),n);
    o.quaternion.setFromUnitVectors(new V(0,1,0),B.sub(A).normalize());
    return o;
  }
  function sweep(p,m,pts,r,n=12,sides=7){
    const path=new THREE.CatmullRomCurve3(pts.map(pt=>new V(...pt)));
    return add(p,new THREE.TubeGeometry(path,n,r,sides,false),m,0,0,0);
  }

  const brick=[0xa7543c,0xb25e41,0xa35340,0x984637,0xbd6749,0x9f5039].map((c,i)=>mat('Fired clay tone '+(i+1),c,.9)),
    joint=mat('Warm lime pointing',0xb0987e,.96), darkMortar=mat('Recessed stone joints',0x665f56,.96),
    sandstone=mat('Honed sandstone',0xd2b187,.86), buff=mat('Buff limestone',0xe4c89d,.86),
    stone=mat('Warm granite',0x998f80,.86), sand=mat('Weathered stone',0xb6a38a,.91),
    paving=[0x958677,0x81776c,0x8b8274,0x746f68,0xa0917f].map((c,i)=>mat('Worn passage setts '+(i+1),c,.9)),
    iron=mat('Oil blackened iron',0x273637,.6,.44), teal=mat('Dark teal castings',0x255052,.49,.34),
    light=mat('Weathered green edge paint',0x44746c,.56,.21), bronze=mat('Old brass studs',0xb7824b,.5,.53),
    wood=mat('Oiled oak',0x985633,.73),door=mat('Painted plank shutter',0x30665d,.69),
    deep=mat('Cellar shadows',0x222728,.92);
  let seed=600;
  const roll=()=>((seed=seed*16807%2147483647)/2147483647);
  const clay=()=>brick[Math.floor(roll()*brick.length)];
  // Only the exposed faces and chamfers need geometry. UVs follow each cut stone.
  function tile(p,m,lo,hi,left,right,u,v,b=.005,t=.014){
    if(hi-lo<.004||right-left<.004||v-u<.004)return;
    b=Math.min(b,(right-left)*.17,(v-u)*.17,(hi-lo)*.17);
    const corners=[[left,lo],[right,lo],[v,hi],[u,hi]];
    const slope1=(u-left)/(hi-lo),slope2=(v-right)/(hi-lo);
    const top=[[left+b*(1+slope1),lo+b],[right-b*(1-slope2),lo+b],[v-b*(1+slope2),hi-b],[u+b*(1-slope1),hi-b]];
    const pos=[],uv=[];
    const x0=Math.min(left,u),w=Math.max(right,v)-x0;
    function vertex([x,y],z){pos.push(x,y,z);uv.push((x-x0)/w,(y-lo)/(hi-lo))}
    function tri(a,c,d){vertex(top[a],t);vertex(top[c],t);vertex(top[d],t)}
    tri(0,1,2);tri(0,2,3);
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      vertex(corners[i],0);vertex(corners[j],0);vertex(top[j],t);
      vertex(corners[i],0);vertex(top[j],t);vertex(top[i],t)
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.computeVertexNormals();
    add(p,g,m,0,0,0)
  }
  function course(p,l,r,y,h,step,stagger=false,stoneM=null,mortar=.01,t=.014){
    for(let k=l-(stagger?step*.5:0);k<r-.002;k+=step){
      const a=Math.max(l,k)+mortar*.5, b=Math.min(k+step,r)-mortar*.5;
      tile(p,stoneM?stoneM():clay(),y+mortar*.5,y+h-mortar*.5,a,b,a,b,.005,t)
    }
  }
  const shape=new THREE.Shape();
  shape.moveTo(-1.984,0);shape.lineTo(-1.984,2.94);shape.lineTo(1.984,2.94);
  shape.lineTo(1.984,0);shape.lineTo(1.058,0);
  shape.lineTo(1.058,1.5);shape.absarc(0,1.5,1.058,0,pi,false);
  shape.lineTo(-1.058,0);shape.closePath();
  add(root,new THREE.ExtrudeGeometry(shape,{depth:1.88,bevelEnabled:false,curveSegments:24}),joint,0,0,-.94);
  // Alternating stretchers terminate on the extrados, including sloped cuts.
  function wall(p){
    for(let j=2;j<23;j++){
      const low=j*.125+.005,high=low+.115;
      const minx=y=>y<1.5?1.27:Math.sqrt(Math.max(0,1.294**2-(y-1.5)**2));
      const xHi=minx(high),xLo=xHi===0?0:minx(low);
      for(const s of [-1,1]){
        for(let x=j%2?-.125:0;x<1.999;x+=.25){
          const outer=Math.min(1.995,x+.245);
          if(outer<xHi+.015)continue;
          const a=Math.min(outer-.005,Math.max(x+.005,xLo-.012,.005));
          const b=Math.min(outer-.005,Math.max(x+.005,xHi-.012,.005));
          const m=clay(),t=.012+roll()*.003;
          if(s>0)tile(p,m,low,high,a,outer,b,outer,.004,t);
          else tile(p,m,low,high,-outer,-a,-outer,-b,.004,t)
        }
      }
    }
  }
  // Masonry arch ring. The keystone projects farther than its neighbours.
  function wedge(p,index){
    const key=index===8,dl=pi/17,a=dl*index+.004,b=a+dl-.008;
    const outer=key?1.4:1.302,inner=key?.999:1.043;
    const point=(r,a)=>[r*Math.cos(a),1.5+r*Math.sin(a)];
    const sh=new THREE.Shape();
    sh.moveTo(...point(inner,a));sh.lineTo(...point(outer,a));
    sh.lineTo(...point(outer,b));sh.lineTo(...point(inner,b));sh.closePath();
    add(p,new THREE.ExtrudeGeometry(sh,{depth:key?.233:.215,bevelThickness:.006,bevelSize:.006,bevelSegments:1}),key?buff:index%3===0?sand:sandstone,0,0,-.188)
  }
  function vent(p,x,y,w,h){
    box(p,stone,w+.105,h+.101,.038,x,y,.014,.008);
    box(p,iron,w+.053,h+.048,.044,x,y,.024,.006);
    box(p,deep,w,h,.038,x,y,.037,.005);
    for(let i=-3;i<=3;i++){
      box(p,teal,.015,h,.021,x+i*(w/7.6),y,.062,.003)
    }
    for(let i of [-1,1])box(p,light,w,.012,.018,x,y+i*h*.23,.068,.003)
  }
  function tie(p,x,y){
    const g=group(p,x,y,.032);
    cyl(g,iron,.121,.134,.038,0,0,0,16,pi*.5);
    cyl(g,teal,.095,.097,.017,0,0,.024,18,pi*.5);
    for(let i=0;i<4;i++){
      const arm=group(g,0,0,0,0,0,i*pi*.5+.7854);
      box(arm,iron,.041,.131,.028,0,.12,.008,.008);
      cyl(arm,bronze,.012,.012,.012,0,.151,.028,8,pi*.5);
    }
    cyl(g,bronze,.044,.048,.031,0,0,.041,6,pi*.5)
  }
  for(const s of [-1,1]){
    const front=group(root,0,0,s*.94,0,s>0?0:pi);
    wall(front);
    for(let i=0;i<17;i++)wedge(front,i);
    // Fluted keystone with a carved fan.
    for(const n of [-1,0,1]){
      const trim=group(front,0,2.56,.044,0,0,-n*.26);
      box(trim,sandstone,.027,.253,.02,0,.146,0,.008)
    }
    cyl(front,sandstone,.062,.069,.02,0,2.566,.044,8,pi*.5);
    cyl(front,stone,.045,.045,.011,0,2.566,.053,8,pi*.5);
    for(const d of [-1,1]){
      const side=group(front,d*1.166,0,0);
      box(side,stone,.291,.215,.235,0,.108,-.081,.009);
      box(side,sand,.273,.066,.247,0,.236,-.079,.009);
      for(let j=0;j<5;j++){
        const width=j%2?.222:.268;
        box(side,j%2?sandstone:sand,width,.225,.206,d*(width*.5-.113),.391+j*.235,-.069,.007)
      }
      box(side,sandstone,.289,.064,.22,0,1.446,-.072,.008);
      box(side,buff,.326,.062,.237,0,1.504,-.069,.008);
      box(front,stone,.691,.191,.052,d*1.654,.095,.009,.008);
      box(front,sand,.714,.066,.06,d*1.643,.222,.015,.006)
    }
    box(front,sand,4,.057,.085,0,2.887,.002,.007);
    box(front,buff,4,.065,.093,0,2.949,.007,.007);
    tie(front,1.658,2.165);
    if(s>0)vent(front,1.651,.587,.388,.21);
    else vent(front,-1.655,.582,.392,.21);
    // Bond returns on the outside, then on the reveal.
    const outer=group(root,s*1.984,0,0,0,s*pi/2);
    for(let j=2;j<23;j++)course(outer,-.941,.941,j*.125,.125,.25,j%2);
    box(outer,stone,1.883,.248,.055,0,.124,-.012,.008);
    const inner=group(root,-s*1.058,0,0,0,s*pi/2);
    for(let j=2;j<12;j++)course(inner,-.769,.769,j*.125,.125,.25,j%2,null,.011,.012);
    for(let k=0;k<3;k++)box(inner,stone,.506,.219,.047,(k-1)*.512,.109,.013,.006);
    box(inner,sand,1.535,.051,.051,0,.23,.011,.005);
    box(inner,sand,1.537,.081,.058,0,1.459,.016,.007);
    if(s===1){
      // Paired basement shutters inset along the alley's left return.
      box(inner,wood,.869,.901,.032,0,.819,.029,.007);
      for(const x of [-.192,.192]){
        box(inner,deep,.363,.801,.034,x,.819,.044,.004);
        for(let j=-2;j<=2;j++)box(inner,door,.065,.769,.041,x+j*.068,.819,.05,.005);
        for(const h of [-.253,.253])box(inner,teal,.349,.046,.041,x,.819+h,.062,.003);
        cyl(inner,bronze,.022,.022,.039,x*.325,.819,.082,10,pi/2)
      }
      for(const y of [.344,1.291])box(inner,sandstone,.967,.074,.095,0,y,.04,.009)
    }else vent(inner,0,.739,.53,.418)
  }

  // Radial bond continues from the reveals around the barrel soffit.
  for(let i=0;i<27;i++){
    const a=pi*(i+.5)/27,s=Math.sin(a),c=Math.cos(a),h=2.116*Math.tan(pi/54);
    const band=group(root,1.058*c,1.5+1.058*s,0);
    band.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new V(0,0,1),new V(-s,c,0),new V(-c,-s,0)));
    course(band,-.759,.759,-h/2,h,.25,i%2,null,.01,.014)
  }
  // Upper floor bearing surface and the stone-paved passage, both on the grid.
  box(root,darkMortar,3.99,.052,1.986,0,2.961,0,.006);
  const cap=group(root,0,2.986,0,-pi/2);
  for(let j=0;j<4;j++)course(cap,-2,2,j*.5-1,.5,1,j%2,()=>j%2?stone:sand,.007,.014);
  box(root,darkMortar,2.124,.114,2,0,-.07,0,.004);
  const pavingBed=group(root,0,-.014,0,-pi/2);
  for(let j=0;j<12;j++)course(pavingBed,-.83,.83,j/6-1,1/6,1/3,j%2,()=>paving[Math.floor(roll()*5)],.01,.014);
  for(const s of [-1,1]){
    box(root,stone,.943,.132,1.985,s*1.528,-.061,0,.005);
    for(let i=0;i<4;i++)box(root,i%2?sand:stone,.197,.074,.498,s*.932,-.037,i*.5-.75,.005)
  }
  // Cast iron rainwater leader with turned sockets and a shoe clear of the masonry.
  const pipe=group(root,-1.654,0,1.043);
  cyl(pipe,teal,.06,.06,2.777,0,1.6085,0,16);
  for(const h of [.327,1.449,2.698]){
    box(pipe,iron,.213,.078,.041,0,h,-.074,.008);
    for(const x of [-.085,.085])cyl(pipe,bronze,.014,.014,.016,x,h,-.05,8,pi/2);
    cyl(pipe,iron,.076,.069,.09,0,h,0,16);
    cyl(pipe,light,.081,.081,.021,0,h+.046,0,16)
  }
  sweep(pipe,teal,[[0,.241,0],[0,.175,0],[0,.119,.039],[0,.085,.101]],.06,9,16);
  cyl(pipe,light,.072,.072,.034,0,.085,.103,16,pi*.64);
  cyl(pipe,deep,.054,.054,.003,0,.077,.121,16,pi*.64);
  return finish('Rowhouse barrel-vault alley');
}
