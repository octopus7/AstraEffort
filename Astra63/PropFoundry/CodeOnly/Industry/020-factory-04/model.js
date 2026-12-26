import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// Two-high steel rolling stand with a screw-down on each housing.
export const view=[0.675,0.39,1];
export function createProp(){
  const pi=Math.PI, tau=2*pi, V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const materials=new Map();
  function mat(name, color, metalness=.43, roughness=.46) {
    const surface=new THREE.MeshStandardMaterial({name,color,metalness,roughness,vertexColors:true});
    materials.set(surface,{p:[],n:[],c:[]});
    return surface;
  }
  // Bake each casting into the batch for its finish. Vary the patina in object space.
  function part(geometry,m,x,y,z,axis='z') {
    if(axis==='x') geometry.rotateY(pi/2);
    else if(axis==='y') geometry.rotateX(-pi/2);
    else if(axis.isQuaternion) geometry.applyQuaternion(axis);
    else if(Array.isArray(axis)) geometry.applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(...axis)));
    geometry.translate(x,y,z);
    const b=materials.get(m), {position:p,normal:n}=geometry.attributes, idx=geometry.index;
    for(let j=0;j<(idx?idx.count:p.count);j++){
      const i=idx?idx.getX(j):j, x=p.getX(i), y=p.getY(i), z=p.getZ(i);
      const nx=n.getX(i), ny=n.getY(i), nz=n.getZ(i);
      const wear= .946+.037*Math.cos(x*8+z*3)*Math.sin(y*9-z*7)+.05*ny-.19*Math.exp(-Math.abs(y)*5);
      b.p.push(x,y,z); b.n.push(nx,ny,nz); b.c.push(wear,wear*.998,wear*.988);
    }
    geometry.dispose();
  }
  function finish() {
    const group=new THREE.Group();
    for(const [surface,b] of materials){
      if(!b.p.length) continue;
      const meshData=new THREE.BufferGeometry();
      for(const [key,data] of [['position',b.p],['normal',b.n],['color',b.c]]) meshData.setAttribute(key,new THREE.Float32BufferAttribute(data,3));
      const mesh=new THREE.Mesh(meshData,surface);
      mesh.name=surface.name; group.add(mesh);
    }
    const center=new THREE.Box3().setFromObject(group,true).getCenter(V(0,0,0));
    for(const m of group.children) m.geometry.translate(-center.x,0,-center.z);
    return group;
  }
  function box(m,x,y,z,w,h,d,bevel=.012,orientation='z'){
    part(bevel?new RoundedBoxGeometry(w,h,d,1,Math.min(bevel,.46*Math.min(w,h,d))):new THREE.BoxGeometry(w,h,d),m,x,y,z,orientation);
  }
  function shape(points) {
    const s=new THREE.Shape();
    for(const [i,[x,y]] of points.entries()) i?s.lineTo(x,y):s.moveTo(x,y);
    s.closePath();
    return s;
  }
  function cast(m,x,y,z,points,depth,axis='z',edge=.01) {
    const s=Array.isArray(points)?shape(points):points;
    const g=new THREE.ExtrudeGeometry(s,{depth:depth-2*edge,bevelEnabled:!!edge,bevelSegments:1,bevelThickness:edge,bevelSize:edge,curveSegments:5});
    part(g.translate(0,0,-depth*.5+edge),m,x,y,z,axis);
  }
  // Turned profile [radius, station] with crisp shoulders and smooth circular faces.
  function turn(m,x,y,z,path,axis='y',count=24) {
    const p=[], n=[], idx=[];
    for(let j=1;j<path.length;j++){
      const [r0,h0]=path[j-1], [r1,h1]=path[j],dh=h1-h0,dr=r0-r1,l=Math.hypot(dh,dr);
      if(l===0)continue;
      for(let i=0;i<=count;i++){
        const a=tau*i/count, c=Math.cos(a), s=Math.sin(a), k=p.length/3;
        p.push(r0*c,r0*s,h0,r1*c,r1*s,h1);
        for(let v=0;v<2;v++)n.push(c*dh/l,s*dh/l,dr/l);
        if(i<count){ if(r0)idx.push(k,k+2,k+1); if(r1)idx.push(k+1,k+2,k+3); }
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setIndex(idx);
    part(g,m,x,y,z,axis);
  }
  function cyl(m,x,y,z,r,length,axis='y',count=24,chamfer=0) {
    const h=length/2, b=Math.min(h*.8,chamfer,r*.4);
    turn(m,x,y,z, b?[[0,-h],[r-b,-h],[r,-h+b],[r,h-b],[r-b,h],[0,h]]:[[0,-h],[r,-h],[r,h],[0,h]],axis,count);
  }
  function ring(m,x,y,z,inner,outer,width,axis='y',count=28) {
    const h=width/2;
    turn(m,x,y,z,[[inner,-h],[outer,-h],[outer,h],[inner,h],[inner,-h]],axis,count);
  }
  function rod(m,a,b,r,sides=10) {
    const start=V(...a),end=V(...b), mid=start.clone().lerp(end,.5);
    cyl(m,mid.x,mid.y,mid.z,r,start.distanceTo(end),new THREE.Quaternion().setFromUnitVectors(V(0,0,1),end.sub(start).normalize()),sides);
  }
  function pipe(m,points,r,resolution=20) {
    const curve=new THREE.CatmullRomCurve3(points.map(p=>V(...p)),false,'centripetal');
    part(new THREE.TubeGeometry(curve,resolution,r,8,false),m,0,0,0);
  }


  const green=mat('Sea green iron castings',0x34756c,.36,.43);
  const dark=mat('Deep enamel rebates',0x1e4845,.39,.48);
  const edge=mat('Worn cast ridges',0x548d7e,.42,.4);
  const red=mat('Oxide red drive wheels',0xa83d28,.37,.38);
  const steel=mat('Oiled wrought iron',0x445360,.7,.38);
  const hard=mat('Blued gear teeth',0x64737e,.69,.33);
  const shiny=mat('Polished steel rolls',0xaebfca,.79,.28);
  const brass=mat('Mellow bearing bronze',0xcf9147,.67,.34);
  const bright=mat('Yellow brass pins',0xf4bf64,.65,.29);
  const black=mat('Blackened gib recess',0x202e37,.54,.43);
  const copper=mat('Annealed copper tubes',0xb4623b,.58,.36);
  const billet=mat('Incandescent stock',0xea6b2d,.21,.61);
  billet.emissive.setHex(0xc4340d); billet.emissiveIntensity=.54;
  const scaling=mat('Cooling oxide scale',0x853928,.41,.58);

  // Twin sole plates and the bracing below the pass line.
  for(const s of [-1,1]){
    box(dark,0,.146,.51*s,2.88,.245,.17,.022);
    box(green,0,.287,.51*s,2.87,.079,.245,.015);
    box(steel,0,.057,.51*s,2.92,.091,.237,.012);
  }
  const housing=shape([[-.83,.205],[.83,.205],[.83,.41],[.739,.53],[.702,.73],[.702,2.28],[.773,2.35],[.773,2.51],[-.773,2.51],[-.773,2.35],[-.702,2.28],[-.702,.73],[-.739,.53],[-.83,.41]]);
  housing.holes.push(shape([[-.38,.432],[-.38,2.255],[.38,2.255],[.38,.432]]));
  const panel=[[-.132,.662],[-.115,.826],[-.115,2.168],[-.077,2.212],[.077,2.212],[.115,2.168],[.115,.826],[.132,.662],[.09,.612],[-.09,.612]];
  for(const side of [-1,1]){
    const x=1.447*side;
    box(steel,x,.057,0,.745,.114,1.99,.024);
    box(green,x,.187,0,.713,.16,1.976,.036);
    cast(green,x,0,0,housing,.452,'x',.027);
    box(dark,x,2.553,0,.558,.068,1.631,.011);
    box(green,x,2.663,0,.58,.175,1.63,.03);
    box(edge,x,2.752,0,.548,.042,1.59,.01);
    for(const dir of [-1,1]){
      const z=dir*.543;
      box(dark,x,1.35,dir*.36,.471,1.81,.07,.012);
      box(brass,x+side*.205,1.347,dir*.36,.043,1.735,.046,.005);
      cast(edge,x,0,dir*.731,panel,.067,'z',.008);
      cast(dark,x,0,dir*.766,panel.map(([u,v])=>[u*.705,(v-1.414)*.94+1.414]),.022,'z',.005);
      box(green,x,1.412,dir*.786,.065,1.236,.03,.01);
      box(dark,x,.484,dir*.778,.478,.103,.14,.013);
      box(edge,x,2.337,dir*.761,.494,.06,.1,.008);
      for(const offset of [-.241,.241]){
        cyl(black,x+offset,.274,dir*.852,.074,.025,'y',12);
        cyl(hard,x+offset,.31,dir*.852,.055,.061,'y',6);
      }
      cyl(steel,x,2.79,z,.111,.04,'y',20);
      cyl(brass,x,2.856,z,.085,.107,'y',6,.009);
      cyl(steel,x,2.918,z,.044,.027,'y',12);
      // Raised side mouldings around the chock slide, with contrasting seat bolts.
      for(const face of [-1,1]){
        box(dark,x+face*.23,1.388,z,.025,1.696,.177,.009);
        box(green,x+face*.247,1.391,z,.032,1.603,.118,.009);
        for(const y of [.675,2.101])cyl(brass,x+face*.278,y,z,.044,.038,'x',6);
      }
    }
    for(const y of [.92,1.8]){
      box(steel,x,y,0,.535,.717,.633,.041);
      cyl(black,x,y,0,.303,.605,'x',28,.018);
      cyl(brass,x,y,0,.259,.641,'x',28,.012);
      cyl(hard,x,y,0,.197,.677,'x',24,.015);
      cyl(steel,x,y,0,.155,.761,'x',24);
      if(side<0){
        cyl(brass,x-.39,y,0,.126,.055,'x',20,.014);
        cyl(steel,x-.428,y,0,.066,.046,'x',6);
        for(let j=0;j<6;j++){
          const a=tau*j/6;
          cyl(bright,x-.339,y+.23*Math.cos(a),.23*Math.sin(a),.024,.036,'x',6);
        }
      }
    }
    // Screw-down and wheel for the upper bearing.
    turn(green,x,2.758,0,[[.28,0],[.28,.082],[.216,.114],[.185,.202],[0,.202]],'y');
    cyl(brass,x,2.961,0,.212,.065,'y',12,.008);
    cyl(steel,x,3.085,0,.118,.279,'y');
    for(let j=0;j<5;j++)cyl(hard,x,3.017+.036*j,0,.134,.017,'y',16);
    const y=3.225;
    part(new THREE.TorusGeometry(.441,.039,8,36),red,x,y,0,'y');
    for(let i=0;i<5;i++){
      const a=tau*i/5;
      rod(red,[x,y-.023,0],[x+.445*Math.cos(a),y,.445*Math.sin(a)],.025);
    }
    cyl(red,x,y,0,.123,.093,'y',20,.014);
    cyl(brass,x,y+.063,0,.081,.044,'y',6);
    cyl(bright,x+.44,y+.089,0,.036,.171,'y',12,.009);
    // Paired coppertube lubrication feeds and drip cups.
    for(const k of [-1,1]){
      const z=k*.53;
      box(green,x+side*.276,2.38,z,.208,.067,.165,0);
      pipe(copper,[[x+side*.298,2.38,z],[x+side*.332,2.278,z],[x+side*.33,1.98,z],[x+side*.33,1.873,z*.78],[x+side*.32,1.89,z*.421]],.023,15);
      turn(brass,x+side*.325,2.302,z,[[0,0],[.033,0],[.033,.05],[.081,.08],[.074,.197],[0,.197]],'y',14);
      cyl(bright,x+side*.325,2.509,z,.085,.027,'y',16);
    }
  }

  // The two bright barrel rolls have relieved necks, thrust shoulders and edge lands.
  for(const y of [.92,1.8]){
    turn(shiny,0,y,0,[[.185,-1.24],[.185,-1.15],[.316,-1.104],[.378,-1.09],[.4,-1.065],[.4,1.065],[.378,1.09],[.316,1.104],[.185,1.15],[.185,1.24]],'x',48);
    for(const s of [-1,1]){
      cyl(steel,1.16*s,y,0,.271,.083,'x',24,.015);
      cyl(hard,1.004*s,y,0,.401,.071,'x',40);
      cyl(shiny,.952*s,y,0,.402,.014,'x',40);
    }
  }

  // Synchronising gears on the drive side. Half a pitch between the upper and lower wheel.
  for(let level=0;level<2;level++){
    const y=.92+.88*level;
    const x=1.943;
    cyl(steel,x,y,0,.138,.468,'x');
    const teeth=[];
    for(let j=0;j<24;j++)for(const [fraction,r] of [[-.33,.402],[-.173,.467],[.173,.467],[.33,.402]]){
      const a=tau*(j+fraction+level*.5)/24;
      teeth.push([Math.cos(a)*r,Math.sin(a)*r]);
    }
    const web=shape(teeth);
    web.holes.push(shape(Array.from({length:28},(_,i)=>[.358*Math.sin(tau*i/28),.358*Math.cos(tau*i/28)])));
    cast(hard,x,y,0,web,.176,'x',0);
    ring(red,x,y,0,.292,.373,.205,'x',32);
    for(let i=0;i<6;i++){
      const a=tau*i/6+.17;
      rod(red,[x,y,0],[x,y+.33*Math.cos(a),.33*Math.sin(a)],.061,8);
    }
    cyl(red,x,y,0,.189,.24,'x',20,.022);
    cyl(brass,x+.126,y,0,.141,.062,'x',22,.009);
    cyl(steel,x+.199,y,0,.101,.119,'x',8,.007);
  }
  // Outboard flywheel, heavy machined tyre with exposed scarlet spokes.
  const fx=2.347;
  cyl(steel,2.3,.92,0,.129,.52,'x');
  turn(hard,fx,.92,0,[[.695,-.115],[.792,-.115],[.811,-.097],[.811,.097],[.792,.115],[.695,.115],[.695,-.115]],'x',48);
  ring(red,fx,.92,0,.642,.769,.247,'x',48);
  ring(brass,fx,.92,0,.719,.734,.252,'x',48);
  for(let j=0;j<6;j++){
    const a=tau*j/6;
    const c=Math.cos(a),s=Math.sin(a);
    cast(red,fx,.92,0,[[.12,-.085],[.21,-.059],[.594,-.044],[.676,-.07],[.676,.07],[.594,.044],[.21,.059],[.12,.085]].map(([u,v])=>[u*c-v*s,u*s+v*c]),.101,'x',.01);
  }
  cyl(red,fx,.92,0,.207,.3,'x',24,.019);
  cyl(brass,fx+.149,.92,0,.155,.048,'x',24,.009);
  cyl(hard,fx+.188,.92,0,.102,.102,'x',6,.008);

  // Entry and discharge tables share the mill pedestals. The orange strip marks the pass.
  for(const side of [-1,1]){
    const x=side*.927;
    box(green,x,1.094,.314,.147,.296,3.136,.028);
    box(edge,x,1.24,.314,.178,.055,3.186,.008);
    box(dark,x,.942,.314,.182,.055,3.18,.008);
    rod(steel,[x,.281,.482],[x,.958,1.699],.066,8);
    rod(steel,[x,.282,-.5],[x,.953,-1.159],.061,8);
  }
  for(const z of [-1.081,-.729,.729,1.069,1.409,1.749]){
    cyl(hard,0,1.183,z,.137,1.762,'x',22,.008);
    for(const s of [-1,1]){
      cyl(steel,s*1.013,1.178,z,.09,.06,'x',14);
      cyl(brass,s*1.051,1.178,z,.049,.027,'x',6);
    }
  }
  box(billet,0,1.36,.315,1.045,.08,3.316,.016);
  // Heat falls off at the edges and the leading end; flecks of scale survive the rolls.
  const skin=mat('Orange heat under mill scale',0xff812d,.18,.66);
  skin.emissive.setHex(0x8a1604);skin.emissiveIntensity=.39;
  const grid=materials.get(skin);
  function spot(i,j){
    const u=i/12, v=j/23;
    const flake=Math.sin(i*318.89+j*141.77)*467.31;
    const t=(1-.69*Math.pow(Math.abs(u*2-1),5))*(1-.74*Math.pow(Math.abs(v*2-1),5))*(.78+.3*(flake-Math.floor(flake)));
    grid.p.push(u*1.014-.507,1.4002,v*3.284-1.327);
    grid.n.push(0,1,0);
    grid.c.push(t*1.32,t*t,t*t);
  }
  for(let i=0;i<12;i++)for(let j=0;j<23;j++){
    spot(i,j);spot(i,j+1);spot(i+1,j);
    spot(i+1,j);spot(i,j+1);spot(i+1,j+1);
  }
  for(const s of [-1,1])box(scaling,s*.524,1.351,.314,.009,.047,3.301,0);
  box(scaling,0,1.36,1.973,1.021,.052,.008,0);
  return finish();
}
