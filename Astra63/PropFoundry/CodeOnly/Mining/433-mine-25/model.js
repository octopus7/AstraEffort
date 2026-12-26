import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Pithead alarm. Free-swinging bronze gong with a rawhide beater in an open fork.
export const view=[.53,.215,1];
export function createProp(){
  const root=new THREE.Group(), batches=new Map();
  root.name='Mine alarm gong';
  const both=[-1,1], P=(...a)=>new THREE.Vector3(...a), pi=Math.PI;
  function paint(name,color,metalness=.46,roughness=.48){
    const m=new THREE.MeshStandardMaterial({name,color,metalness,roughness,vertexColors:true});
    batches.set(m,[]);
    return m;
  }
  const bell=paint('Hammered bell bronze',0xffffff,.68,.41);
  const bronze=paint('Aged bronze fittings',0xb27e43,.64,.41);
  const gold=paint('Polished brass bands',0xe4b366,.74,.34);
  const red=paint('Alarm red enamel',0xb43b27,.34,.42);
  const worn=paint('Weathered vermilion edges',0xd45b37,.32,.46);
  const ox=paint('Red iron oxide primer',0x7d3024,.34,.58);
  const foot=paint('Dark teal cast iron',0x285157,.49,.49);
  const edge=paint('Faded green oil paint',0x3f7975,.36);
  const dark=paint('Blacksmith ironwork',0x303a44,.61);
  const steel=paint('Cold forged steel',0x7d898b,.66,.41);
  const oak=paint('Heart of oak',0x9b5f39,.03,.79);
  const ash=paint('Waxed ash handle',0xd09a5f,.025,.55);
  const grain=paint('Dark grain streaks',0x73412c,.02,.78);
  const hide=paint('Worn rawhide',0x5e392c,.02,.73);

  function add(g,m,x=0,y=0,z=0){
    // A lathe closes each pole with a fan. Omit the coincident half of each quad.
    if(g.type==='LatheGeometry'){
      const a=g.index.array,pts=g.parameters.points,keep=[];
      for(let i=0;i<a.length;i+=3){
        const ids=[a[i],a[i+1],a[i+2]];
        if(ids.filter(v=>pts[v%pts.length].x===0).length<2) keep.push(...ids);
      }
      g.setIndex(keep);
    }
    if(g.index)g=g.toNonIndexed();
    g.translate(x,y,z);
    if(!g.getAttribute('color')){
      const p=g.getAttribute('position'),tints=new Float32Array(p.count*3);
      for(let j=0;j<p.count;j++){
        const u=p.getX(j),v=p.getY(j),w=p.getZ(j);
        const t=(.78+.22*Math.min(v/.41,1))*(1+.052*Math.sin(13*u+7*v+4*w));
        tints.set([t,t,t],j*3);
      }
      g.setAttribute('color',new THREE.BufferAttribute(tints,3));
    }
    batches.get(m).push(g);
  }
  function box(m,x,y,z,w,h,d,b=0){
    add(b?new RoundedBoxGeometry(w,h,d,1,b):new THREE.BoxGeometry(w,h,d),m,x,y,z);
  }
  function rod(m,a,b,r,n=10){
    const v=P(...b).sub(P(...a)),len=v.length();
    const q=new THREE.Quaternion().setFromUnitVectors(P(0,1,0),v.normalize());
    add(new THREE.CylinderGeometry(r,r,len,n).applyQuaternion(q),m,...P(...a).lerp(P(...b),.5).toArray());
  }
  function pin(m,x,y,z,r,s=1){
    rod(m,[x,y,z],[x,y,z+.68*s*r],r,8);
  }
  function loop(m,points,r,closed=false,steps=20){
    add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p=>P(...p)),closed),steps,r,7,closed),m);
  }
  function bracket(m,points,x,y,z,d,side=false,b=.003){
    const shape=new THREE.Shape(points.map(([a,b])=>new THREE.Vector2(a,b)));
    const g=new THREE.ExtrudeGeometry(shape,{depth:d-2*b,bevelSize:b,bevelThickness:b,bevelEnabled:true,bevelSegments:1});
    g.translate(0,0,-d/2+b);
    if(side)g.rotateY(-pi/2);
    add(g,m,x,y,z);
  }
  function turning(m,profile,x,y,z,axis='Y',n=20){
    const g=new THREE.LatheGeometry(profile.map(([v,r])=>new THREE.Vector2(r,v)),n);
    if(axis==='X')g.rotateZ(-pi/2);
    add(g,m,x,y,z);
  }

  // The reverse is dished like the face, with a deep rolled rim. The radial
  // section runs from the back centre out over that rim and back to the boss.
  const centre=.958;
  const section=[
    [0,.116],[.03,.114],[.058,.103],[.08,.083],[.096,.056],[.111,.048],
    [.135,.047],[.19,.041],[.268,.031],[.36,.019],[.417,.004],
    [.434,-.018],[.442,-.053],[.444,-.074],[.45,-.08],[.461,-.078],
    [.465,-.068],[.464,-.03],[.461,.004],[.453,.028],[.444,.042],
    [.434,.048],[.425,.047],[.415,.038],[.41,.03],[.403,.028],
    [.396,.03],[.389,.034],[.384,.032],[.378,.031],[.362,.036],
    [.342,.04],[.32,.044],[.302,.047],[.284,.049],[.261,.052],
    [.248,.054],[.24,.055],[.234,.054],[.225,.056],[.205,.058],
    [.188,.061],[.171,.063],[.16,.063],[.155,.069],[.149,.07],
    [.145,.064],[.138,.065],[.132,.07],[.125,.069],[.119,.066],
    [.111,.068],[.105,.076],[.096,.094],[.082,.111],[.063,.125],
    [.04,.134],[.02,.137],[0,.138]
  ];
  const face=new THREE.LatheGeometry(section.map(([r,h])=>new THREE.Vector2(r,h)),84).rotateX(pi/2);
  const pos=face.getAttribute('position'),colors=new Float32Array(pos.count*3);
  const honey=new THREE.Color(0xdca453),patina=new THREE.Color(0x537863);
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),r=Math.hypot(x,y);
    const j=i%section.length,a=Math.atan2(y,x);
    const hammer=Math.sin(62*x+13*y)*Math.sin(81*y+10*x)+.57*Math.cos(114*x-47*y);
    const w=Math.sin(13*a+.85*Math.cos(26*r))+Math.sin(5*a-r*18)+.84*hammer;
    const tarnish=Math.max(0,Math.min(.93,(r-.308)*1.38+.128*w-.37*y));
    const t=honey.clone();
    if(j<15)t.set(0x976038);
    if(j>=15 && j<=18)t.set(0x9b6436);
    if(j>=19 && j<=22)t.set(0xeab960);
    if(j>=24 && j<28)t.set(0x975d2e);
    if(j===38||j===46||j===50)t.set(0xab6c33);
    if(j===44||j===45||j===48)t.set(0xffcc72);
    if(j>51)t.set(0xebaf5b);
    const scuffs=Math.min(r/.115,1);
    t.lerp(patina,tarnish*tarnish*1.35*scuffs)
      .multiplyScalar((.98+.057*w*scuffs)*(j===42?.94:1));
    colors.set(t.toArray(),3*i);
    const bump=.00092*hammer*Math.min(r/.08,1);
    pos.setZ(i,z+bump);
  }
  face.setAttribute('color',new THREE.BufferAttribute(colors,3));
  face.computeVertexNormals();
  const normal=face.getAttribute('normal');
  for(let j=0;j<section.length;j++){
    const end=84*section.length+j;
    const n=P().fromBufferAttribute(normal,j).add(P().fromBufferAttribute(normal,end)).normalize();
    for(const index of [j,end])normal.setXYZ(index,n.x,n.y,n.z);
  }
  for(let k=0;k<=84;k++){
    normal.setXYZ(k*section.length,0,0,-1);
    normal.setXYZ((k+1)*section.length-1,0,0,1);
  }
  add(face,bell,0,centre,0);

  const X=.585;
  // Two cast feet with slotted webs and red channel uprights.
  for(const s of both){
    const x=X*s;
    box(foot,x,.035,0,.205,.07,.774,.019);
    box(edge,x,.076,0,.18,.031,.663,.01);
    box(foot,x,.15,0,.162,.156,.211,.014);
    box(edge,x,.223,0,.182,.054,.218,.009);
    for(const t of both){
      const z=.302*t;
      for(const j of both){
        rod(dark,[x+.055*j,.09,z],[x+.055*j,.104,z],.024,10);
        rod(steel,[x+.055*j,.104,z],[x+.055*j,.129,z],.018,6);
      }
      const web=[[.067,.09],[.304,.09],[.278,.125],[.163,.164],[.086,.366],[.061,.36]];
      bracket(foot,web.map(([z,h])=>[z*t,h]),x,0,0,.058,true,.006);
      rod(edge,[x,.113,.282*t],[x,.351,.079*t],.019);
    }
    box(red,x,.942,0,.105,1.43,.125,.009);
    for(const t of both){
      box(ox,x,.944,.065*t,.085,1.415,.012);
      for(const j of both)box(worn,x+j*.049,.946,t*.071,.017,1.396,.031,.003);
      box(red,x,.942,.072*t,.054,1.378,.009);
      for(const y of [.344,1.46]){
        box(dark,x,y,.084*t,.148,.147,.026,.008);
        for(const j of both)pin(bronze,x,y+j*.039,.097*t,.018,t);
      }
    }
    // Thick corner knees below the oak head beam.
    bracket(foot,[[0,1.293],[-.012*s,1.358],[-.129*s,1.485],[-.194*s,1.515],[-.198*s,1.561],[.01*s,1.566],[.05*s,1.305]],
      x,0,0,.101,false,.007);
    bracket(foot,[[0,.556],[-.025*s,.456],[-.184*s,.344],[-.194*s,.286],[.025*s,.287],[.03*s,.548]],
      x,0,0,.083,false,.004);
    for(const t of both){
      pin(steel,x-.109*s,1.514,t*.051,.016,t);
      pin(steel,x-.101*s,.349,t*.041,.016,t);
    }
  }
  box(foot,0,.302,0,1.265,.121,.124,.009);
  for(const s of both)box(edge,0,.342,s*.064,1.12,.023,.016);
  box(oak,0,1.628,0,1.461,.158,.193,.013);
  box(dark,0,1.712,0,1.481,.036,.207,.008);
  for(const s of both){
    for(let i=0;i<11;i++) {
      const u=.383*Math.sin(7.495*i+2.11*s),l=.136+.216*(.5+.5*Math.sin(i*14.8));
      box(i%4===0?ash:grain,u,1.571+.0112*i,.0967*s,l,.0015+.001*(i%3),.0009);
    }
    box(red,X*s,1.635,0,.152,.192,.212,.01);
    box(worn,X*s,1.739,0,.186,.033,.222,.008);
    box(foot,X*s,1.762,0,.147,.028,.174,.006);
    for(const t of both){
      for(const j of both)pin(gold,X*s,1.636+.044*j,.106*t,.023,t);
      pin(steel,.695*s,1.625,.097*t,.018,t);
    }
    // Forged hangers. Links are oval and alternate planes.
    const x=.21*s;
    box(dark,x,1.623,0,.065,.168,.207,.004);
    box(bronze,x,1.538,0,.092,.041,.155,.006);
    for(const t of both)pin(gold,x,1.623,t*.103,.017,t);
    rod(dark,[x,1.505,0],[x,1.541,0],.014);
    for(let j=0;j<4;j++) {
      const y=1.499-.043*j;
      const theta=(j%2)*pi/2+.27*s;
      const pts=Array.from({length:10},(_,i)=>{
        const a=2*pi*i/10;
        return [x+.023*Math.cos(a)*Math.cos(theta),y+.034*Math.sin(a),.023*Math.cos(a)*Math.sin(theta)];
      });
      loop(j===0||j===3?dark:steel,pts,.0076,true);
    }
    // Edge clips grip the rolled lip without crossing the vibrating face.
    box(bronze,x,1.349,-.009,.047,.028,.166,.005);
    box(dark,x,1.337,.057,.049,.078,.021,.005);
    box(dark,x,1.337,-.078,.049,.078,.021,.005);
    pin(gold,x,1.326,.067,.014);
    pin(gold,x,1.326,-.088,.014,-1);
  }

  // A mallet supported at the head by a steel fork. The wrist loop falls free.
  const mx=.585,mz=.212;
  box(dark,mx,1.124,.118,.133,.12,.061,.008);
  for(const s of both){
    const x=mx+.047*s;
    loop(steel,[[x,1.137,.136],[x,1.149,.176],[x,1.15,.239],[x,1.155,.271],[x,1.183,.278]],.012,false,14);
    pin(bronze,x,1.095,.148,.013);
  }
  turning(ash,[[.474,0],[.48,.027],[.494,.035],[.512,.034],[.53,.024],
    [.768,.021],[1.052,.026],[1.133,.034],[1.173,.029],[1.316,.029],[1.321,0]],mx,0,mz);
  turning(hide,[[.53,.022],[.538,.029],[.554,.03],[.734,.027],[.752,.021]],mx,0,mz);
  for(let i=0;i<8;i++){
    const y=.552+.025*i,r=.031-.00042*i;
    rod(grain,[mx,y,mz],[mx,y+.005,mz],r,16);
  }
  for(const y of [.529,.748,1.118])rod(bronze,[mx,y-.011,mz],[mx,y+.011,mz],.034,16);
  const my=1.238;
  turning(oak,[[-.124,0],[-.124,.059],[-.106,.073],[-.051,.08],[.051,.08],[.106,.073],[.124,.059],[.124,0]],mx,my,mz,'X',28);
  for(const s of both){
    rod(bronze,[mx+.058*s,my,mz],[mx+.086*s,my,mz],.084,24);
    rod(gold,[mx+.072*s,my,mz],[mx+.078*s,my,mz],.085,24);
    const profile=[[.088,.06],[.09,.082],[.105,.09],[.132,.09],[.151,.075],[.155,.042],[.156,0]];
    turning(hide,profile.map(([x,r])=>[x*s,r]).sort((a,b)=>a[0]-b[0]),mx,my,mz,'X',24);
  }
  pin(bronze,mx,my,mz+.079,.015);
  loop(hide,[[mx-.012,.503,mz+.026],[mx-.03,.445,mz+.039],[mx-.071,.35,mz+.049],
    [mx-.07,.285,mz+.037],[mx-.026,.258,mz+.024],[mx+.002,.287,mz+.014],
    [mx+.012,.412,mz+.011],[mx+.011,.498,mz+.027]],.0065,true,32);
  pin(gold,mx,.499,mz+.029,.012);
  for(const [m,geoms]of batches){
    const mesh=new THREE.Mesh(mergeGeometries(geoms),m);
    mesh.name=m.name;
    root.add(mesh);
  }
  const pivot=new THREE.Box3().setFromObject(root,true).getCenter(P());
  for(const mesh of root.children)mesh.geometry.translate(-pivot.x,0,-pivot.z);
  return root;
}
