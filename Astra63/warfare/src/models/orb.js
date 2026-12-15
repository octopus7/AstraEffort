import * as T from 'three';
import { group } from '../kit.js';

const TAU = Math.PI * 2;
const polar = (r, a, y) => [Math.sin(a)*r, y, Math.cos(a)*r];
function step(p,a,b) {
  const v = Math.min(1, Math.max(0,(p-a)/(b-a)));
  return v*v*(3-2*v);
}

export default function create(m) {
  const root = new T.Group();
  root.name = 'Orb';
  const pivot = (parent,id,x,y,z) => group(parent,'Orb_'+id,x,y,z);
  const parts = new Map();
  function surface(g,mat,v) {
    if(!parts.has(g)) parts.set(g,new Map());
    const slots = parts.get(g);
    if(!slots.has(mat)) slots.set(mat,[]);
    const buffer = slots.get(mat);
    for(let j=2;j<v.length;++j) buffer.push(...v[0],...v[j-1],...v[j]);
  }
  function shell(g,mat,rows,cap=true) {
    if(cap) surface(g,mat,rows[0].slice().reverse());
    for(let k=1;k<rows.length;++k) {
      const a=rows[k-1], b=rows[k];
      for(let i=0;i<a.length;++i) {
        const j=(i+1)%a.length;
        surface(g,mat,[a[i],a[j],b[j],b[i]]);
      }
    }
    if(cap) surface(g,mat,rows[rows.length-1]);
  }
  function round(g,mat,profile,n=16,cap=true) {
    shell(g,mat,profile.map(([y,r]) =>
      Array.from({length:n},(_,i)=>polar(r,TAU*(i+.5)/n,y))),cap);
  }
  function rect(y,w,near,far,c,x=0) {
    return [[x-w+c,y,far],[x+w-c,y,far],[x+w,y,far-c],[x+w,y,near+c],
      [x+w-c,y,near],[x-w+c,y,near],[x-w,y,near+c],[x-w,y,far-c]];
  }
  function block(g,mat,x,y,z,w,h,d,c) {
    const profile = (dy,i) => rect(y+dy,w/2-i,z-d/2+i,z+d/2-i,c-i*.71,x);
    shell(g,mat,[profile(-h/2,c),profile(-h/2+c,0),profile(h/2-c,0),profile(h/2,c)]);
  }

  // Octagonal deployment pallet and the inner instrument carousel.
  round(root,m.dark,[[0,1.912],[.064,2.013],[.31,2.012],[.366,1.904]]);
  round(root,m.navy,[[.361,1.893],[.437,1.815]]);
  const table = pivot(root,'Table',0,.432);
  round(table,m.navy,[[0,1.812],[.127,1.792],[.174,1.732]]);
  round(table,m.steel,[[.167,1.47],[.204,1.419]]);
  round(table,m.dark,[[.199,1.204],[.278,1.181],[.36,1.086]]);
  round(table,m.ivory,[[.292,1.182],[.393,1.089],[.412,.991]]);
  for (let i=1;i<=3;i++) {
    const socket = pivot(table,'Auxiliary'+i);
    socket.rotation.y=i*TAU/4;
    shell(socket,m.navy,[rect(-.334,.612,1.475,2.053,.133),
      rect(.029,.557,1.480,2.01,.111),rect(.136,.497,1.471,1.969,.089)]);
    shell(socket,m.ivory,[rect(.098,.446,1.536,1.965,.067),
      rect(.276,.408,1.57,1.899,.059),rect(.353,.368,1.589,1.806,.053)]);
    block(socket,m.dark,0,.156,1.944,.618,.156,.065,.019);
    block(socket,m.glass,0,.159,1.978,.486,.071,.026,.009);
  }
  const emitter = pivot(root,'Emitter');
  round(emitter,m.navy,[[0,.939],[.273,.819],[.372,.808]]);
  for(let j=0;j<8;++j) {
    const a = TAU*j/8;
    for(const [material,span,bottom,top,offset] of [[m.dark,.308,.018,.254,.008],[m.glass,.253,.073,.202,.019]]) {
      const p=(angle,y)=>polar(.939-y*.439+offset,angle,y);
      for(let q=-1;q<1;q++){
        const l=a+span*q,r=l+span;
        surface(emitter,material,[p(l,bottom),p(r,bottom),p(r,top),p(l,top)]);
      }
    }
  }
  round(emitter,m.steel,[[.226,.841],[.252,.87],[.297,.87],[.311,.839]],20);
  round(emitter,m.ivory,[[.292,.878],[.324,.878],[.404,.78],[.404,.637],[.372,.625]],20,false);
  round(emitter,m.dark,[[.321,.657],[.384,.644],[.413,.565]],20);
  round(emitter,m.cyan,[[.405,.457],[.435,.419],[.444,.336]],24);
  const iris = pivot(emitter,'Iris',0,.443);
  round(iris,m.white,[[0,.222],[.01,.173]],16);

  // Four flared buttresses. Their upper claws fold on tangential pivots.
  const pylons = [];
  for(let i=0;i<4;++i) {
    const bearing=pivot(root,'Bearing'+i);
    bearing.rotation.y = [ .941, Math.PI-.941, Math.PI+.941, -.941 ][i];
    const sled=pivot(bearing,'Sled'+i);
    shell(sled,m.navy,[rect(.005,.711,1.149,2.507,.211),rect(.078,.731,1.152,2.569,.204),
      rect(.399,.695,1.184,2.482,.182),rect(.548,.593,1.273,2.346,.143)]);
    const column=pivot(sled,'Column'+i,0,.537);
    const casing=(g,mat,rows)=>shell(g,mat,rows.map(row=>rect(...row)));
    casing(column,m.ivory,[[0,.548,1.467,2.337,.089],[.984,.491,1.532,2.241,.078],
      [1.102,.486,1.534,2.23,.078]]);
    casing(column,m.team,[[.007,.365,1.44,2.375,.022],[1.095,.327,1.501,2.268,.026]]);
    casing(column,m.sand,[[.001,.557,1.353,1.524,.042],[.174,.507,1.411,1.613,.039]]);
    const hinge = pivot(sled,'ClawPivot'+i,0,0,1.883);
    const hook = pivot(hinge,'Finger'+i);
    casing(hook,m.ivory,[[-.042,.487,-.351,.346,.076],[.071,.484,-.363,.331,.076],
      [.677,.438,-.625,-.047,.072],[.817,.413,-.682,-.16,.062]]);
    casing(hook,m.team,[[-.018,.327,-.383,.385,.02],[.058,.322,-.397,.37,.022],
      [.682,.287,-.658,-.012,.025],[.736,.273,-.671,-.053,.024]]);
    // The paint marks follow the slope of the upper shield panels.
    for(const x of [-.097,.097]) {
      const label = (y,dx) => [x+dx,y,.370-(y-.058)*.382/.624+.007];
      surface(hook,m.white,[label(.151,-.123),label(.151,-.012),
        label(.523,.118),label(.523,.007)]);
    }
    block(hook,m.navy,0,.843,-.393,.484,.128,.269,.035);
    block(hook,m.gold,0,.893,-.387,.372,.092,.195,.023);
    block(hook,m.glass,0,.933,-.387,.305,.036,.138,.012);
    const height = i === 1 || i === 2 ? 1.484 : 1;
    pylons.push({sled,column,hinge,hook,height,delay:[.051,0,.016,.067][i]});
  }

  // Smaller radial locks carry the four long amber indicators.
  const locks=[];
  for(let i=0;i<4;++i) {
    const axis = pivot(root,'LockAxis'+i);
    axis.rotation.y = (i<2 ? 0 : Math.PI) + (i%2 ? -.561 : .561);
    const foot = pivot(axis,'LockFoot'+i);
    shell(foot,m.navy,[rect(.005,.456,1.759,2.676,.123),rect(.352,.419,1.751,2.593,.11),
      rect(.438,.354,1.763,2.527,.08)]);
    const strut = pivot(foot,'Lock'+i,0,.43);
    shell(strut,m.ivory,[rect(0,.302,1.798,2.451,.057),rect(.679,.25,1.901,2.323,.053),
      rect(.942,.182,1.943,2.197,.039)]);
    function indicator(material,width,y0,y1,d) {
      const pos=(x,y)=>[x,y,2.451-.1885*y+d];
      surface(strut,material,[pos(-width,y0),pos(width,y0),pos(width,y1),pos(-width,y1)]);
    }
    indicator(m.sand,.162,.008,.684,.004);
    indicator(m.dark,.139,.012,.659,.012);
    indicator(m.amber,.098,.044,.625,.021);
    indicator(m.glass,.076,.068,.606,.028);
    locks.push({foot,strut});
  }

  const lobby = pivot(root,'Entry');
  shell(lobby,m.navy,[rect(0,1.021,1.314,2.611,.232),rect(.329,.961,1.331,2.533,.194),
    rect(.411,.865,1.356,2.457,.164)]);
  const arch = pivot(lobby,'Portal',0,.37);
  shell(arch,m.ivory,[rect(0,.852,1.434,2.426,.155),rect(.413,.805,1.537,2.388,.143),
    rect(.658,.584,1.587,2.262,.103),rect(.752,.399,1.657,2.121,.077)]);
  block(arch,m.steel,0,.759,1.866,.611,.038,.342,.012);
  const profile = (r,h,c,d,z) => [[-r+d,0,z],[r-d,0,z],[r-d,h-c-d*.4,z],
    [r-c-d*.4,h-d,z],[-r+c+d*.4,h-d,z],[-r+d,h-c-d*.4,z]];
  shell(arch,m.navy,[profile(.498,.635,.163,0,2.216),profile(.498,.635,.163,0,2.445),
    profile(.498,.635,.163,.036,2.481)]);
  shell(arch,m.dark,[profile(.319,.487,.091,0,2.468),profile(.319,.487,.091,0,2.502)]);
  block(arch,m.amber,0,.212,2.51,.471,.426,.039,.012);
  block(arch,m.glass,0,.309,2.534,.426,.164,.016,.006);
  block(arch,m.glass,0,.098,2.534,.426,.188,.016,.006);
  const steps = pivot(lobby,'Stairs',0,0,2.318);
  block(steps,m.navy,0,.067,.348,1.068,.127,.752,.021);
  block(steps,m.steel,0,.185,.271,.972,.128,.578,.019);
  block(steps,m.sand,0,.307,.187,.798,.125,.46,.026);
  for(const s of [-1,1]) {
    const kerb=pivot(steps,'Kerb'+(s>0?'R':'L'),s*.439,.268,.364);
    kerb.rotation.x=.432;
    block(kerb,m.ivory,0,0,0,.203,.199,.827,.029);
  }

  // The gold equator and two intersecting meridians are separate gimbals.
  // The meridians hinge up from flat, nested launch positions.
  const field = pivot(root,'Suspension');
  const equator = pivot(field,'Equator');
  function hoop(g,radius,width,thickness) {
    const a=radius-width/2,b=radius+width/2,h=thickness/2,k=.012;
    round(g,m.gold,[[-h,b-k],[-h+k,b],[h-k,b],[h,b-k],[h,a+k],
      [h-k,a],[-h+k,a],[-h,a+k],[-h,b-k]],40,false);
  }
  hoop(equator,.969,.119,.129);
  for(let i=0;i<4;++i) {
    const stud=pivot(equator,'BearingBlock'+i);
    stud.rotation.y = (i+.5)*TAU/4;
    block(stud,m.gold,0,0,.952,.223,.254,.229,.031);
  }
  const axis = pivot(field,'SpinAxis');
  const meridians = [];
  for(let i=0;i<2;++i) {
    const bearing=pivot(axis,'MeridianAxis'+i);
    bearing.rotation.y = Math.PI/4+i*Math.PI/2;
    const band = pivot(bearing,'Meridian'+i);
    hoop(band,i===0?.833:.781,.081,.088);
    meridians.push(band);
  }
  const caps = [];
  for(const s of [-1,1]) {
    const cap=pivot(axis,s===1?'North':'South');
    block(cap,m.gold,0,0,0,.233,.199,.219,.033);
    block(cap,m.oreLight,0,s*.086,0,.156,.049,.152,.013);
    caps.push({cap,s});
  }
  const orb = pivot(field,'Energy');
  const sphere = new T.IcosahedronGeometry(.613,1);
  const points = sphere.getAttribute('position');
  for(let i=0;i<points.count;i+=3) {
    const f=[0,1,2].map(k=>new T.Vector3().fromBufferAttribute(points,i+k));
    surface(orb,m.cyan,f.map(p=>p.toArray()));
  }
  sphere.dispose();
  for(const [node,slots] of parts) for(const [material,verts] of slots) {
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(verts,3));
    geometry.computeVertexNormals();
    const mesh=new T.Mesh(geometry,material);
    mesh.name = node.name+'_'+material.name;
    node.add(mesh);
  }
  parts.clear();

  function update(t,build=1,motion=1) {
    const b=build,w=TAU*((t%6+6)%6)/6;
    const active=motion*step(b,.878,1);
    table.scale.y=.052+.948*step(b,.151,.419);
    emitter.position.y=.432+.408*table.scale.y;
    emitter.scale.y=.032+.968*step(b,.287,.511);
    iris.scale.x=iris.scale.z=.772+.212*active*Math.sin(3*w);
    for(const {sled,column,hinge,hook,height,delay} of pylons) {
      const out=step(b,delay,.193+delay);
      sled.position.z=.126-.799*(1-out);
      sled.scale.x=.704+.296*out;
      column.scale.y=.02+(height-.02)*step(b,.18+delay,.459+delay);
      hinge.position.y=.537+1.094*column.scale.y;
      hinge.rotation.x=.52*step(b,.304+delay,.437+delay)*(1-step(b,.44+delay,.603+delay));
      hook.scale.y=.103+.897*step(b,.216+delay,.498+delay);
    }
    for(const {foot,strut} of locks) {
      foot.position.z=-.732*(1-step(b,.101,.287));
      strut.scale.y=.028+1.132*step(b,.249,.495);
    }
    lobby.position.z=-.719*(1-step(b,.064,.237));
    arch.scale.y=.026+.974*step(b,.183,.445);
    steps.scale.z=.113+.887*step(b,.358,.553);
    const launch=step(b,.506,.826);
    field.position.y=emitter.position.y+.446*emitter.scale.y+.018+1.053*launch+.042*active*Math.sin(2*w);
    field.scale.setScalar(.024+.976*step(b,.436,.675));
    equator.rotation.set(.221*active*Math.sin(w),.382*active*Math.sin(w*2),.207*active*Math.sin(w*2));
    axis.rotation.set(.197*active*Math.sin(w*2),.684*active*Math.sin(w),.173*active*Math.sin(w));
    const deploy=step(b,.621,.882);
    for(let i=0;i<2;++i) {
      const band=meridians[i];
      band.rotation.x=TAU/4*deploy;
      band.position.y=(1-deploy)*(i===0?-.041:.059);
    }
    for(const {cap,s} of caps) {
      const pitch=meridians[0].rotation.x;
      cap.position.x=cap.position.z=-s*.818*Math.SQRT1_2*Math.cos(pitch);
      cap.position.y=meridians[0].position.y+s*.818*Math.sin(pitch);
      cap.scale.setScalar(.022+.978*step(b,.675,.902));
    }
    orb.rotation.y=active*1.064*Math.sin(w);
    orb.rotation.x=active*.415*Math.sin(w*2);
    orb.scale.setScalar(.008+.992*step(b,.718,.973)*(1+.029*active*Math.sin(3*w)));
  }
  update(0);
  return {root,update};
}
