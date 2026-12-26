import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view = [.47, .324, 1];

export function createProp() {
  const prop = new THREE.Group();
  const batches = new Map();
  const v = (x,y,z=0) => new THREE.Vector3(x,y,z);
  const pi = Math.PI, tau = 2*pi, {cos,sin} = Math;
  const mat = (name,color,metalness=.04,roughness=.46) =>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  function part(m,geo,p=v(),rot) {
    if(rot) geo.applyQuaternion(rot);
    geo.translate(...p.toArray());
    if (!batches.has(m)) batches.set(m,[]);
    batches.get(m).push(geo.index ? geo.toNonIndexed() : geo);
  }
  function finish() {
    for (const [m,geos] of batches) {
      const mesh = new THREE.Mesh(mergeGeometries(geos),m);
      mesh.name = m.name;
      prop.add(mesh);
    }
    const bounds = new THREE.Box3().setFromObject(prop,true);
    const centre = bounds.getCenter(v());
    for (const mesh of prop.children) mesh.geometry.translate(-centre.x,-bounds.min.y,-centre.z);
    return prop;
  }
  const axis = d => new THREE.Quaternion().setFromUnitVectors(v(0,1),d.clone().normalize());
  function rod(m,a,b,r,t=r,n=10,open=false) {
    part(m,new THREE.CylinderGeometry(t,r,a.distanceTo(b),n,1,open),a.clone().lerp(b,.5),axis(b.clone().sub(a)));
  }
  function band(m,a,b,start,end,r,t=r,n=10) {
    rod(m,a.clone().lerp(b,start),a.clone().lerp(b,end),r,t,n);
  }
  function tube(m,points,r,n=16,sides=8) {
    part(m,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),n,r,sides,false));
  }
  function bead(m,p,x,y=x,z=x,n=12) {
    part(m,new THREE.SphereGeometry(1,n,6).scale(x,y,z),p);
  }
  function block(m,p,x,y,z,r=.004,rz=0) {
    part(m,new RoundedBoxGeometry(x,y,z,1,r).rotateZ(rz),p);
  }
  function hoop(m,p,r,t,n=48,s=8,start=0,end=tau) {
    part(m,new THREE.TorusGeometry(r,t,s,n,end-start).rotateZ(start),p);
  }
  // Revolve a closed cross section around the axle. Positive angle goes up from +X.
  function rim(m,p,profile,n=64,a=0,b=tau) {
    const xyz=[],uv=[],idx=[],k=profile.length;
    for(let i=0;i<=n;i++) {
      const th=a+(b-a)*i/n;
      profile.forEach(([r,z],j)=>{
        xyz.push(r*cos(th),r*sin(th),z);
        uv.push(i/n,j/k);
        if(i<n) {
          const u=i*k+j,w=i*k+(j+1)%k;
          idx.push(u,u+k,w+k,u,w+k,w);
        }
      });
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(idx);
    g.computeVertexNormals();
    part(m,g,p);
  }
  function at(c,r,a,z=0) {return c.clone().add(v(r*cos(a),r*sin(a),z));}
  function axle(m,c,z1,z2,r,t=r,n=12) {
    rod(m,c.clone().add(v(0,0,z1)),c.clone().add(v(0,0,z2)),r,t,n);
  }
  // Leather top lofted across stations, narrower at the pommel.
  function leatherTop(m,rows) {
    const pos=[],uv=[],faces=[],n=16;
    rows.forEach(([x,y,w,h],i)=>{
      for(let j=0;j<n;j++) {
        const a=tau*j/n;
        pos.push(x,y+h*cos(a),w*sin(a));
        uv.push(i/(rows.length-1),j/n);
        if (i) {
          const a=i*n+j,b=i*n+(j+1)%n;
          faces.push(a-n,b-n,b,a-n,b,a);
        }
      }
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(faces);
    g.computeVertexNormals();
    part(m,g);
  }
  function coil(m,base,r,h,turns,t) {
    const pts=[];
    for(let i=0;i<=turns*9;i++) {
      const a=tau*i/9;
      pts.push(base.clone().add(v(r*cos(a),h*i/(turns*9),r*sin(a))));
    }
    tube(m,pts,t,turns*9,6);
  }

  const paint=mat('Bottle green stove enamel',0x11605b,.38,.28),
    joint=mat('Dark green lug enamel',0x163e40,.42,.32),
    nickel=mat('Satin nickel',0xc2c9c1,.79,.29),
    steel=mat('Tempered spring steel',0x435055,.66,.4),
    brass=mat('Burnished brass trim',0xdca65b,.73,.29),
    dark=mat('Graphite pedal rubber',0x302d29,.05,.71),
    cream=mat('Ivory gum tyres',0xeed4a4,.01,.68),
    tan=mat('Amber rim cement',0xa46937,.05,.64),
    hide=mat('Russet saddle hide',0x93401e,.02,.48),
    edge=mat('Waxed leather piping',0xcc7841,.04,.46),
    flap=mat('Oiled tool roll leather',0x622918,.03,.54),
    lens=mat('Fluted lamp glass',0xffe6b8,.27,.18),
    ruby=mat('Rear jewel reflector',0xa52615,.24,.22);
  const rear=v(-.565,.36), front=v(.565,.36);
  const bb=v(-.125,.299),seat=v(-.312,.878),head=v(.363,.878), crown=v(.416,.751);
  for(const c of [front,rear]) {
    hoop(cream,c,.336,.024,64,10);
    rim(nickel,c,[[.305,-.009],[.314,-.016],[.321,-.016],[.322,.016],[.313,.016],[.305,.009]],72);
    for(const s of [-1,1]) {
      hoop(tan,c.clone().add(v(0,0,s*.0205)),.325,.00265,56,4);
      hoop(brass,c.clone().add(v(0,0,s*.015)),.313,.0023,56,4);
      axle(nickel,c,s*.019,s*.035,.018,.027);
      axle(steel,c,s*.032,s*.037,.028);
      axle(brass,c,s*.036,s*.038,.022);
      axle(nickel,c,s*.034,s*.088,.009);
      axle(brass,c,s*.077,s*.088,.015,.014,6);
      axle(steel,c,s*.088,s*.092,.007,.006,8);
    }
    axle(nickel,c,-.024,.024,.016);
    for(let i=0;i<32;i++) {
      const a=tau*i/32,side=i%2===0?1:-1;
      const start=at(c,.023,a+.78*(i%4<2?1:-1),side*.035),end=at(c,.308,a,side*.004);
      rod(nickel,start,end,.00165,.00165,5,true);
      rod(steel,start.clone().lerp(end,.948),end,.0029,.0037,6,true);
    }
    rod(brass,at(c,.277,1.8),at(c,.307,1.8),.0035);
    const from=pi*(c===front?.295:.145),to=pi*1.165;
    rim(paint,c,[[.37,-.034],[.378,-.034],[.386,-.022],[.389,0],[.386,.022],[.378,.034],[.37,.034],[.375,.029],[.381,.017],[.384,0],[.381,-.017],[.375,-.029]],38,from,to);
    for(const s of [-1,1]){
      hoop(brass,c.clone().add(v(0,0,.027*s)),.383,.0025,38,5,from,to);
      for(const angle of c===front?[pi*1.125]:[pi*.79,pi*1.125]) {
        const end=at(c,.378,angle,s*.034);
        rod(nickel,c.clone().add(v(0,0,s*.066)),end,.0034);
        bead(brass,end,.007,.007,.005,8);
      }
    }
  }
  bead(steel,at(rear,.386,pi*1.03),.015,.026,.025);
  bead(ruby,at(rear,.397,pi*1.03),.014,.021,.021);
  function lugged(a,b,r) {
    rod(paint,a,b,r,r,16);
    for(const [p,q] of [[a,b],[b,a]]) {
      const k=1/a.distanceTo(b);
      band(joint,p,q,0,.043*k,r+.004,r+.002);
      band(brass,p,q,.042*k,.048*k,r+.002);
      band(brass,p,q,.055*k,.058*k,r+.001);
    }
  }
  lugged(seat,head,.0165);
  lugged(bb,seat,.019);
  lugged(bb,v(.408,.773),.019);
  const stemBase=v(.345,.921);
  lugged(crown,stemBase,.023);
  bead(brass,v(.396,.846),.009,.03,.014);
  bead(joint,seat,.023,.023,.023);
  rod(joint,crown,v(.432,.715),.018,.014);
  const post=v(-.338,.958);
  rod(nickel,seat,post,.013);
  band(brass,seat,post,0,.19,.022);
  axle(steel,bb,-.055,.055,.034);
  for(const s of [-1,1]){
    const drop=rear.clone().add(v(0,0,s*.066));
    const b=bb.clone().add(v(0,0,s*.043));
    tube(paint,[b,v(-.235,.31,s*.057),drop],.011,9);
    rod(paint,drop,seat.clone().add(v(0,0,s*.014)),.009,.012);
    band(brass,drop,seat.clone().add(v(0,0,s*.014)),.91,.926,.0125);
    const end=front.clone().add(v(0,0,s*.065));
    tube(paint,[crown,v(.415,.751,s*.048),v(.442,.676,s*.055),v(.502,.453,s*.059),end],.015,20,10);
    band(brass,v(.415,.751,s*.048),v(.442,.676,s*.055),.43,.519,.0165);
    for(const c of [front,rear])axle(joint,c,s*.056,s*.074,.021,.02);
    axle(nickel,bb,s*.045,s*.072,.02);
  }
  // Five curved arms and an open web, with tangent runs to the back sprocket.
  const ring=bb.clone().add(v(0,0,.066)),cog=rear.clone().add(v(0,0,.066));
  hoop(nickel,ring,.099,.009,52);
  hoop(brass,ring,.09,.003,48,6);
  axle(brass,cog,-.006,.006,.048);
  axle(steel,cog,.006,.010,.035);
  const beta=Math.atan2(ring.y-cog.y,ring.x-cog.x);
  const gamma=Math.acos((.048-.11)/Math.hypot(ring.x-cog.x,ring.y-cog.y));
  for(const a of [beta+gamma,beta-gamma])
    rod(steel,at(cog,.048,a),at(ring,.11,a),.0068);
  hoop(steel,ring,.11,.0065,28,7,beta-gamma,beta+gamma);
  hoop(steel,cog,.048,.0065,20,7,beta+gamma,beta-gamma+tau);
  for(let j=0;j<5;j++) {
    const a=tau*j/5;
    tube(nickel,[at(ring,.014,a),at(ring,.055,a+.24),at(ring,.097,a+.18)],.008,6);
    bead(brass,at(ring,.096,a+.18,.008),.005,.005,.003,8);
  }
  for(let i=0;i<36;i++){
    const a=tau*i/36;
    rod(brass,at(ring,.101,a),at(ring,.111,a),.004,.003,4,true);
  }
  for(const s of [-1,1]) {
    const a=-.8+(s<0?pi:0),r=at(bb,0,0,s*.084),pedal=at(bb,.176,a,s*.095);
    rod(nickel,r,pedal,.015,.01);
    axle(nickel,r,-.009,.009,.021);
    axle(brass,r,.009*s,.015*s,.012,.011,6);
    axle(nickel,pedal,-.007*s,.118*s,.009);
    for(const off of [-.025,.025]) {
      block(dark,pedal.clone().add(v(off,0,s*.072)),.023,.021,.091);
    }
    for(const dz of [.024,.119])
      block(brass,pedal.clone().add(v(0,0,s*dz)),.071,.016,.008,.003);
  }
  // Sprung saddle and a roll for tools, hung on two buckled straps.
  const top=[[-.493,1.022,.002,.001],[-.482,1.021,.067,.012],[-.444,1.017,.102,.023],[-.397,1.013,.094,.026],[-.326,1.007,.055,.021],[-.275,1.008,.036,.017],[-.212,1.007,.031,.016],[-.197,1.005,.002,.001]];
  leatherTop(hide,top);
  for(const s of [-1,1]){
    tube(edge,top.map(([x,y,w])=>v(x,y-.002,w*s)),.003,22,6);
    for(const i of [1,2,3,6]){
      const [x,y,w]=top[i];
      bead(brass,v(x,y+.005,s*w),.005,.005,.004,8);
    }
    tube(steel,[v(-.451,.939,s*.062),post,v(-.224,.997,s*.012)],.006);
    coil(nickel,v(-.444,.941,s*.058),.02,.056,3,.004);
    const p=v(-.516,.919,s*.052);
    tube(flap,[v(-.469,.999,s*.06),v(-.506,.98,s*.055),p],.009);
    block(edge,p,.1,.114,.015,.006);
    block(brass,v(-.571,.922,s*.052),.008,.022,.022);
  }
  block(flap,v(-.516,.914),.088,.098,.164,.022);
  block(hide,v(-.523,.944),.093,.05,.169,.018);
  // Raised, backswept bar with wooden grips, bell and spoon brake.
  const bar=v(.37,1.031);
  tube(nickel,[stemBase,v(.321,.986),v(.324,1.02),bar],.014,14,10);
  axle(brass,bar,-.032,.032,.02);
  for(const s of [-1,1]) {
    const a=v(.302,1.083,s*.234),b=v(.168,1.079,s*.245);
    tube(nickel,[bar,v(.388,1.036,s*.12),v(.38,1.078,s*.199),a,b],.011,22,10);
    rod(hide,a,b,.015,.021);
    for(const i of [0,.1,.87,.96])band(brass,a,b,i,i+.045,.016+.006*i);
    bead(edge,b,.007,.021,.021);
    tube(steel,[v(.33,1.075,s*.227),v(.314,1.037,s*.233),v(.217,1.026,s*.237)],.005);
  }
  rod(steel,v(.377,1.053,.131),v(.377,1.079,.131),.013);
  bead(brass,v(.377,1.086,.131),.033,.023,.033);
  rod(nickel,v(.383,1.023),v(.446,.731),.0045);
  // Carbide headlamp, chimney, brass bezel and convex glass.
  rod(joint,v(.375,.853),v(.485,.86),.01);
  rod(steel,v(.465,.874),v(.539,.874),.025,.054,20);
  rod(brass,v(.513,.874),v(.549,.874),.051,.057,20);
  rod(joint,v(.548,.874),v(.555,.874),.052,.051,20);
  bead(lens,v(.555,.874),.017,.045,.045,20);
  rod(brass,v(.502,.908),v(.502,.942),.02,.017);
  bead(steel,v(.502,.944),.026,.008,.026);
  return finish();
}
