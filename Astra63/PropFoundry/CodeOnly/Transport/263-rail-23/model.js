import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Right-hand turnout, main road x=-6 to +6, z=0. Mate the branch at
// (6,0,3.375) with yaw -atan(3/8). All three cuts normal to track direction.
// 1.435 m clear between 65 mm heads, sleeper soles y=0, running faces y=.20.
export const view=[1.39,1.58,1];
export function createProp() {
  const root = new THREE.Group();
  const parts = new Map();
  const V = (x,y,z) => new THREE.Vector3(x,y,z);
  function finish() {
    for (const [material, shapes] of parts) {
      const mesh = new THREE.Mesh(mergeGeometries(shapes), material);
      mesh.name = material.name;
      root.add(mesh);
    }
    return root;
  }
  function paint(name, color, roughness=.72, metalness=0) {
    const m = new THREE.MeshStandardMaterial({ color, metalness, roughness });
    m.name = name;
    return m;
  }
  function place(g, m, x=0, y=0, z=0, rotation=null) {
    if (rotation) g.applyQuaternion(rotation);
    g.translate(x,y,z);
    if (!parts.has(m)) parts.set(m,[]);
    parts.get(m).push(g.index ? g.toNonIndexed() : g);
  }
  function box(m,x,y,z,w,h,d,r=0,angle=0) {
    const g = r ? new RoundedBoxGeometry(w,h,d,1,r) : new THREE.BoxGeometry(w,h,d);
    if (angle) g.rotateY(angle);
    place(g,m,x,y,z);
  }
  function post(m,x,y,z,r,h,n=12) {
    place(new THREE.CylinderGeometry(r,r,h,n),m,x,y,z);
  }
  function rod(m,a,b,r,n=8) {
    const d=V(...b).sub(V(...a)), mid=V(...a).addScaledVector(d,.5);
    const g=new THREE.CylinderGeometry(r,r,d.length(),n);
    place(g,m,mid.x,mid.y,mid.z,new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()));
  }
  function beam(m,a,b,h,d,r=0) {
    const dir=V(...b).sub(V(...a)), mid=V(...a).addScaledVector(dir,.5);
    const g=r ? new RoundedBoxGeometry(dir.length(),h,d,1,r) : new THREE.BoxGeometry(dir.length(),h,d);
    place(g,m,mid.x,mid.y,mid.z,new THREE.Quaternion().setFromUnitVectors(V(1,0,0),dir.normalize()));
  }
  function facet(m,vertices) {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
    const uv=[];
    for(let i=0;i<vertices.length;i+=3) uv.push(vertices[i]+vertices[i+1]*.35,vertices[i+2]+vertices[i+1]*.5);
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.computeVertexNormals();
    place(g,m);
  }
  root.name='Right hand railway points';
  const wood=[0x855134,0x9c673e,0x825137,0x905b39,0x794831,0x99613b].map((v,i)=>paint('Oil cured oak '+(i+1),v,.85));
  const grain=[0x643e29,0x693e2a,0xaf7444,0x72442c,0xab6a40].map((v,i)=>paint('Oak grain '+(i+1),v,.92));
  const split=paint('Dry timber checks',0x4b3025,.92);
  let seed=61349;
  function random(){
    seed=(1664525*seed+1013904223)>>>0;
    return seed/4294967296;
  }
  // Individually hewn sleepers. A bevelled section and slight tool marks along both edges.
  function sleeper(i,x,a,b,width) {
    const w=width/2, m=wood[i%wood.length], L=b-a;
    const verts=[];
    const rim=(z,wa,wb,cl,cr)=>{
      const l=x-wa,r=x+wb;
      return [[l+.011,0,z],[r-.009,0,z],[r,.009,z],[r,.078-cr,z],
              [r-cr,.078,z],[l+cl,.078,z],[l,.078-cl,z],[l,.011,z]];
    };
    const sections=[rim(a,w-.009,w-.01,.022,.018)];
    for(let j=0;j<9;j++){
      const z=j===0?a+.014:j===8?b-.016:a+L*(j+random()*.5-.25)/8;
      sections.push(rim(z,w-.006*random(),w-.005*random(),.009+.014*random(),.008+.011*random()));
    }
    sections.push(rim(b,w-.01,w-.008,.018,.017));
    for(let k=1;k<sections.length;k++){
      const left=sections[k-1],right=sections[k];
      for(let j=0;j<8;j++){
        const n=(j+1)%8;
        verts.push(...left[j],...left[n],...right[n],...left[j],...right[n],...right[j]);
      }
    }
    for(let j=1;j<7;j++){
      const lo=sections[0],hi=sections.at(-1);
      verts.push(...lo[0],...lo[j+1],...lo[j],...hi[0],...hi[j],...hi[j+1]);
    }
    facet(m,verts);
    // Tapered strokes, checks at the ends and a pin knot.
    const stroke=(m,p,q,d,y=.0785)=>{
      const v=[];
      for(let j=0;j<p.length-1;j++){
        const point=(k,s)=>[p[k]+d[k]*s,y,q[k]];
        v.push(...point(j,-1),...point(j+1,-1),...point(j,1),...point(j,1),...point(j+1,-1),...point(j+1,1));
      }
      facet(m,v);
    };
    for(let j=0;j<13;j++){
      const t=x+(.5-random())*(width-.078),z=a+random()*(L-.45);
      const l=Math.min(.078+random()*1.26,b-z-.005),r=.0015+.004*random();
      stroke(grain[Math.floor(random()*5)],[t,t+.005,t+.002,t-.004],[z,z+l*.23,z+l*.69,z+l],[.0002,r,.75*r,.0002],.07822+j*.000013);
    }
    for(const end of [a,b]){
      const k=end===a?1:-1;
      for(let j=0;j<2;j++){
        const t=x+(.5-random())*(width-.09),l=.12+random()*.32;
        const P=[t,t+.005,t-.004,t-.006],Q=[end,end+l*.23*k,end+l*.34*k,end+l*k],R=[.006,.004,.003,.0002];
        if(k<0) [P,Q,R].forEach(arr=>arr.reverse());
        stroke(split,P,Q,R,.07863);
        const z=end-k*.0004;
        facet(split,[t-.005*k,.078,z,t+.005*k,.078,z,t-.009,.018+random()*.048,z]);
      }
    }
    const px=x+(.5-random())*.089, pz=(random()-.5)*.96;
    for(let j=0;j<3;j++){
      const g=new THREE.CylinderGeometry(1,1,.0003,9);
      g.scale([.025,.021,.012][j],1,[.051,.044,.024][j]);
      place(g,[grain[0],m,split][j],px,.0787+j*.00029,pz);
    }
  }
  const crown=paint('Wheel burnished rail crown',0xb7bbb8,.36,.64);
  const steel=paint('Cold rolled edge',0x8899a0,.37,.61);
  const railRust=paint('Old red oxide web',0x8a452b,.72,.32);
  const railBase=paint('Rolled foot scale',0x633d30,.68,.36);
  const chair=paint('Blacked cast steel chair',0x465559,.54,.55);
  const rim=paint('Worn bearing faces',0x778684,.44,.54);
  const oil=paint('Oiled threads',0x393936,.52,.52);
  const heads=paint('Hammered spike heads',0x8a7660,.49,.57);
  const plate=paint('Joint bar patina',0x80553e,.48,.44);
  // Rail section is defined in (transverse offset, height).
  // The face at each listed point continues to the following point.
  const profile=[
    [-.070,.094,railBase],[.070,.094,railBase],[.070,.103,railRust],
    [.019,.112,railRust],[.011,.118,railRust],[.011,.151,railBase],
    [.027,.158,railRust],[.0325,.163,steel],[.0325,.193,steel],
    [.026,.199,crown],[.016,.200,crown],[-.016,.200,crown],
    [-.026,.199,steel],[-.0325,.193,steel],[-.0325,.163,railRust],
    [-.027,.158,railBase],[-.011,.151,railRust],[-.011,.118,railRust],
    [-.019,.112,railRust],[-.070,.103,railBase]
  ];
  const triangles=THREE.ShapeUtils.triangulateShape(profile.map(p=>new THREE.Vector2(p[0],p[1])),[]);
  // Loft the Vignoles profile normal to each tangent, including the switch tongues.
  const station=(x,z,yaw=0,scale=1)=>({x,z,yaw,scale});
  function sweep(path){
    const pt=(s,i)=>{
      const {x,z,yaw,scale}=s,[w,h]=profile[i];
      return [x-Math.sin(yaw)*w*scale,h,z+Math.cos(yaw)*w*scale];
    };
    for(let i=0;i<profile.length;i++){
      const j=(i+1)%profile.length, f=[];
      for(let k=1;k<path.length;k++){
        const a=path[k-1],b=path[k];
        f.push(...pt(a,i),...pt(b,i),...pt(b,j),...pt(a,i),...pt(b,j),...pt(a,j));
      }
      facet(profile[i][2],f);
    }
    const caps=[], u=path[0],v=path.at(-1);
    for(const [a,b,c] of triangles) caps.push(...pt(u,a),...pt(u,b),...pt(u,c),...pt(v,a),...pt(v,c),...pt(v,b));
    facet(railBase,caps);
  }
  const slope=.375, angle=Math.atan(slope), sec=1/Math.cos(angle);
  const rise=x=>x< -5 ? 0 : x < -1 ? slope*(x+5)**2/8 : slope*(x+3);
  const bearing=x=>Math.atan(slope*Math.min(1,Math.max(0,(x+5)/4)));
  const branch=(t,offset,scale=1)=>{
    const a=bearing(t);
    return station(t-offset*Math.sin(a),rise(t)+offset*Math.cos(a),a,scale);
  };
  function atX(x,offset){
    let t=x;
    for(let j=0;j<6;j++) t=x+offset*Math.sin(bearing(t));
    return branch(t,offset);
  }
  const cross=.75*(1+sec)/slope-3;
  const tongue=[station(-6,.75)];
  for(let i=0;i<=16;i++) tongue.push(branch(-5+i*.25,.75));
  tongue.push(branch(6,.75));
  sweep(tongue);
  sweep([station(-6,-.75),station(6,-.75)]);

  // Wing rails turn out from the throat. Leave wheel flangeways each side of the nose.
  const upper=(x,s=1)=>station(x,.75+(x-cross)*slope,angle,s);
  sweep([
    station(-4.775,.713,0,.075),station(-4.42,.719,0,.32),
    station(-3.98,.732,0,.58),station(-3.45,.75),station(cross-.39,.75),
    station(cross-.33,.76,angle*.5),
    station(cross-.27,.75+.133-.27*slope,angle),
    station(cross+.62,.75+.133+.62*slope,angle),station(cross+.83,.75+.212+.83*slope,angle)
  ]);
  const inner=[station(-4.775,-.616,-.045,.1),station(-4.42,-.633,-.021,.44),station(-4.05,-.649,0,.71)];
  for(let i=0;i<=10;i++) inner.push(branch(-3.5+i*.25,-.75));
  inner.push(upper(cross-.41),station(cross-.33,.614,.13),station(cross-.27,.62),station(cross+.62,.62),station(cross+.86,.534));
  sweep(inner);
  sweep([station(cross+.069,.752,0,.199),station(cross+.37,.75),station(6,.75)]);
  sweep([upper(cross+.069,.199),upper(cross+.37),branch(6,-.75)]);
  sweep([station(cross-1.06,-.53),station(cross-.82,-.62),station(cross+.78,-.62),station(cross+1.02,-.53)]);
  sweep([atX(cross-1.04,.526),atX(cross-.83,.62),atX(cross+.81,.62),atX(cross+1.05,.526)]);

  // Chair blocks, broad slide plates at the toe, and long switch timbers.
  function seat(s,side=0){
    const {x,z,yaw}=s;
    const across=(m,d,y,h,w,l)=>box(m,x-d*Math.sin(yaw),y,z+d*Math.cos(yaw),w,h,l,0,-yaw);
    across(chair,side*.076,.086,.016,.214,side ? .447 : .302);
    for(const k of [-1,1]){
      if(side===k) continue;
      across(rim,k*.081,.103,.018,.163,.02);
      for(const u of [-.061,.061]){
        const v=k*.103;
        box(heads,x+u*Math.cos(yaw)-v*Math.sin(yaw),.116,z+u*Math.sin(yaw)+v*Math.cos(yaw),.045,.034,.071,0,-yaw);
      }
    }
  }
  for(let i=0;i<18;i++){
    const x=-6+(i+.5)*2/3, last=i>=16, rods=i===1||i===2;
    const end=rods ? 2.593 : last ? 1.262 : 1.295+rise(x);
    sleeper(i,x,-1.3+.027*random(),end+.028*random(),.264+.02*random());
    const branchX=i===16?5.084:x;
    if(last){
      const prior=new Map(Array.from(parts,([m,list])=>[m,list.length]));
      sleeper(i+3,0,-1.247,1.258,.269);
      for(const [m,list] of parts){
        const first=prior.get(m)||0;
        for(let j=first;j<list.length;j++) list[j].rotateY(-angle).translate(branchX,0,rise(branchX));
      }
    }
    const toe=x>=-5.11 && x< -2.99;
    seat(station(x,-.75),toe?1:0);
    seat(last?branch(branchX,.75):atX(x,.75),toe?-1:0);
    if(toe||x< -5.11) continue;
    if(Math.abs(x-cross)<.84){
      const center=(.75+atX(x,-.75).z)*.5;
      box(chair,x,.086,center,.214,.016,.881);
      for(const side of [-1,1]) post(heads,x,.105,center+side*.382,.026,.023,6);
      const adj=atX(x,.612);
      box(chair,x,.086,-.508,.202,.016,.195);
      box(chair,x,.086,adj.z-.112,.202,.016,.192);
    } else {
      seat(station(x,.75));
      seat(last?branch(branchX,-.75):atX(x,-.75));
    }
  }
  // Fishbolts clamp the nose and short check rails.
  for(const x of [cross-.57,cross-.275,cross+.112,cross+.478]){
    for(const z of [-.68,atX(x,.686).z]){
      rod(oil,[x,.133,z-.104],[x,.133,z+.105],.026,8);
      for(const s of [-1,1]) rod(rim,[x,.133,z+.103*s],[x,.133,z+.125*s],.026,6);
    }
  }
  for(const x of [-4.69,-3.974]){
    box(chair,x,.074,.034,.097,.039,1.52);
    box(steel,x,.095,.034,.061,.008,1.214);
    for(const s of [-1,1]){
      const z=s>0?.689:-.607;
      box(plate,x,.099,z,.119,.034,.112);
      post(heads,x,.124,z-s*.053,.023,.037,6);
    }
  }

  // Trackside switch stand on two extended sleepers, with linked crank and quadrant.
  const enamel=paint('Switch stand green',0x23635e,.47,.31);
  const green=paint('Aged green paint',0x42837b,.49,.29);
  const red=paint('Vermilion target',0xc13b23,.44,.2);
  const cream=paint('Ivory enamel',0xf4deb5,.49,.17);
  const bronze=paint('Brass collars',0xd0984e,.37,.61);
  const emerald=paint('Green lantern glass',0x238b72,.21,.41);
  const sx=-4.6667,sz=2.076;
  box(chair,sx,.121,sz,.974,.086,.769,.023);
  box(enamel,sx,.202,sz,.86,.121,.612,.028);
  for(const s of [-1,1]) for(const k of [-1,1]){
    post(oil,sx+s*.328,.273,sz+k*.216,.059,.028,8);
    post(bronze,sx+s*.328,.304,sz+k*.216,.036,.054,6);
  }
  rod(chair,[sx,.077,.721],[sx,.077,1.839],.035,10);
  rod(rim,[sx,.078,1.249],[sx,.078,1.636],.054);
  box(plate,sx,.183,1.714,.107,.222,.121,.013);
  post(chair,sx,.279,sz,.291,.104,12);
  place(new THREE.CylinderGeometry(.131,.246,.597,12),enamel,sx,.616,sz);
  for(const s of [-1,1]) for(const k of [-1,1])
    beam(green,[sx+s*.183,.322,sz+k*.18],[sx+s*.086,.866,sz+k*.09],.046,.043);
  post(green,sx,.904,sz,.192,.081);
  post(bronze,sx,.966,sz,.131,.048);
  rod(chair,[sx,.718,sz],[sx,.718,sz+.288],.106,12);
  rod(bronze,[sx,.718,sz+.284],[sx,.718,sz+.341],.084,12);
  rod(oil,[sx,.718,sz+.329],[sx+1.102,.451,sz+.329],.051,10);
  rod(cream,[sx+.598,.573,sz+.329],[sx+1.094,.452,sz+.329],.057,10);
  rod(red,[sx+.712,.549,sz+.214],[sx+.712,.549,sz+.437],.191,20);
  rod(cream,[sx+.712,.549,sz+.436],[sx+.712,.549,sz+.459],.115,16);
  rod(bronze,[sx+.712,.549,sz+.457],[sx+.712,.549,sz+.481],.045,8);
  post(chair,sx,1.482,sz,.047,1.081);
  for(const y of [1.112,1.827]) post(bronze,sx,y,sz,.072,.084,10);
  rod(cream,[sx-.052,1.475,sz],[sx+.052,1.475,sz],.303,32);
  for(const k of [-1,1]){
    rod(red,[sx+.046*k,1.475,sz],[sx+.068*k,1.475,sz],.267,32);
    box(cream,sx+.072*k,1.475,sz,.02,.091,.453,.009);
    rod(bronze,[sx+.077*k,1.475,sz],[sx+.103*k,1.475,sz],.054,8);
  }
  post(chair,sx,1.944,sz,.174,.085);
  box(enamel,sx,2.075,sz,.266,.253,.258,.027);
  for(const k of [-1,1]){
    rod(bronze,[sx+.109*k,2.069,sz],[sx+.161*k,2.069,sz],.096,12);
    rod(red,[sx+.161*k,2.069,sz],[sx+.173*k,2.069,sz],.075,16);
    rod(bronze,[sx,2.069,sz+.11*k],[sx,2.069,sz+.159*k],.096,12);
    rod(emerald,[sx,2.069,sz+.158*k],[sx,2.069,sz+.169*k],.075,16);
  }
  place(new THREE.CylinderGeometry(.091,.197,.084,12),chair,sx,2.239,sz);
  post(bronze,sx,2.292,sz,.079,.042);
  return finish();
}
