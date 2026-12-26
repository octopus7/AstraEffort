import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// 산란 닭장 · Raised 2 m x 1.4 m henhouse. Allow another 1.1 m in front for the ladder.
export const view = [0.59, 0.39, 1.0];

export function createProp() {
  const coop = new THREE.Group();
  coop.name = '산란 닭장';
  let state = 9632;
  const rand = () => ((state = (Math.imul(state,1664525)+1013904223)>>>0) / 4294967296);
  const pick = a => a[Math.floor(rand()*a.length)];
  const V = (x,y,z)=>new THREE.Vector3(x,y,z);
  const queues = [[], [], [], []];
  const euler = (x=0,y=0,z=0) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x,y,z,'YXZ'));
  const cinnamon=['#9f4131','#b95137','#c35e40','#b44a32','#a54736','#b2533b'];
  const honey=['#bf8047','#d39350','#d79a5a','#c78445','#cf8b4c'];
  const pine=['#356b66','#41786f','#518b79','#3d7a70','#40716c','#50907e'];
  function add(geo, color, pos, q, mat=0, grain=0) {
    if (geo.index) geo=geo.toNonIndexed();
    const p=geo.attributes.position;
    const colors=[], c=new THREE.Color(color);
    for (let i=0;i<p.count;i++){
      const f=1+grain*Math.cos(p.getY(i)*22+p.getX(i)*2.2)+.039*Math.sin(p.getX(i)*5.7+p.getZ(i)*4);
      colors.push(c.r*f,c.g*f,c.b*f);
    }
    geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    if(q)geo.applyQuaternion(q);
    geo.translate(...pos);
    queues[mat].push(geo);
  }
  function box(pos,dim,color,r=.012,q,mat=0) {
    const g=r ? new RoundedBoxGeometry(...dim,1,r) : new THREE.BoxGeometry(...dim);
    add(g,color,pos,q,mat,.047);
  }
  function beam(a,b,w,d,c,r=.006){
    const p=V(...a), v=V(...b).sub(p);
    const q=new THREE.Quaternion().setFromUnitVectors(V(1,0,0),v.clone().normalize());
    box(p.addScaledVector(v,.5).toArray(),[v.length(),w,d],c,r,q);
  }
  function cylinder(pos,r1,r2,h,c,q,mat=0,segments=9){
    add(new THREE.CylinderGeometry(r1,r2,h,segments),c,pos,q,mat);
  }
  const nail=(x,y,z,side=0,d=.019)=>cylinder([x,y,z],d*.85,d,.014,'#423833',euler(Math.PI*.5,side),1,8);
  // Low-relief tapered grain on boards. The long axis follows local X.
  function streak(pos,len,w,c,q){
    const g=new THREE.BufferGeometry();
    const points=[-len*.5,0,0, -len*.14,w,0, len*.5,w*.65,0, len*.06,-w*.13,0];
    g.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute([0,.3,.36,1,1,.8,.56,0],2));
    g.setIndex([0,3,1,1,3,2]);
    g.computeVertexNormals();
    add(g,c,pos,q);
  }
  function board(x,y,z,len,h,t,c,side=0,wood=false){
    const q=euler(0,side);
    box([x,y,z],[len,h,t],c,.008,q);
    const base=new THREE.Color(c);
    for(let k=0;k<Math.floor(len*1.6+1);k++){
      const local=V((rand()-.5)*len*.59,(rand()-.5)*h*.7,t*.5+.0011);
      const anchor=local.applyQuaternion(q).add(V(x,y,z));
      const tone=base.clone().multiplyScalar(rand()<.68?.71:1.24);
      streak(anchor.toArray(),Math.min(.43,len*(.14+rand()*.26)),.002+rand()*(wood?.007:.005),tone,q);
    }
  }
  const sideY=Math.PI/2;
  // Joists, stone feet and the underside
  for(const x of [-.95,.95])for(const z of [-.935,.34]){
    box([x,.062,z],[.226,.124,.235],pick(['#908479','#948777','#837767']),.031,euler(0,(rand()-.5)*.19),3);
    box([x,.835,z],[.133,1.48,.135],pick(honey),.014);
    box([x,.21,z],[.148,.073,.15],'#805337',.01);
    for(const y of [.37,1.495])nail(x,y,z+(z>0?.071:-.071),z>0?0:Math.PI);
    for(const y of [.38,.94,1.48])nail(x+Math.sign(x)*.069,y,z,Math.sign(x)*sideY);
  }
  for (let j=0;j<8;j++)box([-.837+j*.239,.413,-.3],[.237,.067,1.358],pick(['#795035','#855333','#905d3a']),.006);
  for (const s of [-1,1]){
    const z=s>0?.343:-.938, face=s>0?0:Math.PI;
    board(0,.36,z,1.8,.13,.116,'#996137',face,true);
    board(0,1.513,z,2.085,.121,.149,'#e0a867',face,true);
    for(let j=0;j<7;j++){
      const y=.506+j*.145;
      if(s>0 && j<5){
        board(-.848,y,z-.008,.126,.144,.075,pick(cinnamon));
        board(.332,y,z-.008,1.133,.144,.075,pick(cinnamon));
      }else board(0,y,z,1.82,.144,.076,pick(cinnamon),face);
    }
    for(let j=0;j<6;j++){
      const w=2.05-j*.32;
      board(0,1.614+.105*j,z,w,.107,.081,pick(cinnamon),face);
    }
    for(const k of [-1,1]){
      const a=[0,2.233,z+.067*s],b=[1.168*k,1.486,z+.067*s];
      beam(a,b,.094,.108,'#c68b4b');
      nail(k*1.004,1.59,z+.123*s,face);
    }
    // Circular gable vent, recess, slats and turned wooden rim
    cylinder([0,1.807,z+.054*s],.185,.185,.023,'#442929',euler(sideY),0,24);
    for(let j=-2;j<=2;j++)
      box([j*.056,1.807,z+.075*s],[.018,Math.sqrt(.17*.17-(j*.056)**2)*2,.018],'#875438',.003);
    add(new THREE.TorusGeometry(.18,.03,7,24),'#f2c582',[0,1.807,z+.093*s]);
    // Recessed wire panels under the eaves on both ends
    const x=s*.947;
    board(x,.353,-.3,1.207,.131,.115,'#9b6235',s*sideY,true);
    for(let j=0;j<4;j++)board(x-s*.009,.507+.143*j,-.30,1.196,.14,.078,pick(cinnamon),s*sideY);
    box([x-s*.038,1.207,-.3],[.028,.513,1.18],'#402625',.004);
    for(const dir of [-1,1])for(let j=-6;j<=6;j++){
      const k=j*.129;
      const lo=Math.max(-.565,k-.225),hi=Math.min(.565,k+.225);
      if(hi-lo<.012)continue;
      const z0=-.3+lo,z1=-.3+hi;
      const p=V(x+s*dir*.003,1.211+dir*(lo-k),z0);
      const v=V(x+s*dir*.003,1.211+dir*(hi-k),z1).sub(p);
      const q=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),v.clone().normalize());
      cylinder(p.addScaledVector(v,.5).toArray(),.006,.006,v.length(),'#918272',q,1,5);
    }
    for(const y of [.974,1.465])board(x+s*.025,y,-.3,1.226,.088,.123,'#c18649',s*sideY,true);
    for(const z2 of [-.84,-.32,.246])box([x+s*.021,1.223,z2],[.095,.457,.071],'#bc7a43',.009);
    for(const z2 of [-.792,.196]) {
      const dz=z2>0?-.28:.28;
      box([x+s*.052,.67,z2+dz/2],[.072,.56,.081],'#b67540',.009,euler(Math.atan2(dz,.479)));
      for(const f of [.05,.95])nail(x+s*.092,.43+.48*f,z2+dz*f,s*sideY,.014);
    }
  }
  // Back cleaning hatch with stout forged hinges and latch
  for(let i=0;i<7;i++)box([-.621+i*.207,.941,-1.002],[.204,.932,.077],pick(cinnamon),.011);
  for(const x of [-.705,.705])box([x,.944,-1.06],[.079,.966,.063],'#bd814a');
  for(const y of [.527,1.343]){
    board(0,y,-1.065,1.453,.105,.083,'#d79451',Math.PI,true);
    box([.676,y,-1.122],[.394,.057,.038],'#59453a',.009,undefined,1);
    for(const x of [.54,.739])nail(x,y,-1.146,Math.PI,.014);
  }
  beam([-.649,.582,-1.066],[.649,1.29,-1.066],.093,.067,'#c48e55');
  box([-.695,.939,-1.12],[.231,.053,.055],'#4b4239',.009,euler(0,0,.18),1);
  nail(-.745,.93,-1.15,Math.PI);
  // Front entrance and worn ramp
  box([-.511,.807,.175],[.677,.785,.066],'#301e20',.008);
  for(const x of [-.81,-.213]){
    box([x,.821,.405],[.097,.797,.141],'#dfaa67');
    box([x,.814,.284],[.052,.775,.169],'#75422d',.005);
    for(const y of [.509,1.118])nail(x,y,.477);
  }
  board(-.51,1.216,.419,.758,.11,.165,'#d99b52',0,true);
  box([-.51,1.286,.452],[.783,.047,.223],'#7b4b31',.011,euler(.107));
  box([-.51,.422,.407],[.784,.085,.205],'#b07643');
  const ramp=Math.atan2(.393,.991);
  for(let i=-1;i<=1;i++)box([-.51+.161*i,.229,.961],[.157, .06,1.071],pick(['#b87944','#c38b50','#ab6a3a']),.01,euler(ramp));
  for(let i=0;i<6;i++){
    const t=.068+i*.166;
    const y=.423-.393*t+.049,z=.465+.991*t+.021;
    box([-.51,y,z],[.507,.045,.068],'#e2ad64',.009,euler(ramp,(rand()-.5)*.032));
    for(const x of [-.691,-.329])cylinder([x,y+.022,z+.009],.012,.012,.006,'#513a2c',euler(ramp),1);
  }
  // Pair of covered laying cubbies with basket straw and clutches of eggs
  for(const x of [.024,.79])box([x,.381,.567],[.09,.093,.488],'#905c37',.008,euler(-.526));
  box([.423,.496,.644],[1.095,.081,.562],'#8b552b');
  for(const x of [-.088,.421,.93]){
    box([x,.759,.625],[.055,.47,.494],'#b9783f',.01);
    box([x,.778,.855],[.062,.505,.07],'#e1a965',.008);
  }
  for(let i=0;i<2;i++){
    const x=.17+i*.505;
    box([x,.765,.427],[.456,.494,.047],'#553325',.011);
    const straw=['#d38f32','#e8ae43','#efc65e','#e6a23c','#f5cc66'];
    add(new THREE.SphereGeometry(1,12,6).scale(.237,.086,.21),'#b77c30',[x,.59,.695]);
    for(let j=0;j<46;j++){
      const a=j*2.39996;
      const radius=.14+.065*rand(),t=.108+rand()*.097;
      const px=x+Math.cos(a)*radius;
      const py=.614+rand()*.041;
      const pz=.703+Math.sin(a)*radius;
      box([px,py,pz],[t,.014+rand()*.009,.018+rand()*.017],pick(straw),0,euler((rand()-.5)*.72,-a+1.571+rand()*.84,(rand()-.5)*.53));
    }
    for(let j=0;j<8;j++){
      const a=(rand()-.5)*.72,b=rand()*.39;
      box([x+(rand()-.5)*.34,.626,.917],[.014,.011,.118],pick(straw),0,euler(b,a));
    }
    for(const [dx,dz,dy] of [[-.107,.04,0],[.101,.056,.007],[.005,-.039,.051]]){
      const egg=new THREE.SphereGeometry(1,12,9);
      const p=egg.attributes.position;
      for(let k=0;k<p.count;k++){
        const y=p.getY(k),r=.066*(1-.158*y);
        p.setXYZ(k,r*p.getX(k),.09*y,r*p.getZ(k));
      }
      egg.computeVertexNormals();
      add(egg,pick(['#fff2d0','#f6d1a0','#fff2d4','#ffe7b9']),[x+dx,.69+dy,.724+dz],euler(rand()-.4,0,rand()-.5),2);
    }
  }
  board(.419,.556,.906,1.086,.132,.05,'#d98c44',0,true);
  for(const x of [-.079,.421,.924])nail(x,.565,.938,0,.016);
  for(let j=0;j<6;j++)box([-.06+.193*j,1.083,.674],[.189,.062,.688],pick(pine),.012,euler(.258));
  board(.424,.991,1.003,1.173,.058,.054,'#875032',0,true);

  // Split-green shakes with clipped corners and slight individual droop.
  // Local X runs down pitch, +Y is up, Z runs along ridge.
  function shingle(w,len,color,pos,q){
    const cut=.023+.031*rand();
    const outline=[[-len/2,-w/2],[len/2-cut,-w/2],[len/2,-w/2+cut],[len/2,w/2-.039],[len/2-.045,w/2],[-len/2,w/2]];
    const p=[],uv=[],cols=[];
    const c=new THREE.Color(color);
    function vertex(i,layer,shade){
      const [x,z]=outline[i%6];
      const t=layer===2?.943:1;
      p.push(x*t,[-.027,.006,.016][layer],z*t);
      uv.push(.5+x/len,.5+z/w);
      const k=shade*(1+.18*x/len-.081*z/w);
      cols.push(c.r*k,c.g*k,c.b*k);
    }
    for(let i=1;i<5;i++) {
      for(const j of [0,i+1,i])vertex(j,2,1);
      for(const j of [0,i,i+1])vertex(j,0,.62);
    }
    for(let j=0;j<2;j++)for(let i=0;i<6;i++){
      const c=j===0?.66:1.135;
      for(const [x,y] of [[0,0],[0,1],[1,0],[1,0],[0,1],[1,1]])vertex(i+x,j+y,c);
    }
    const g=new THREE.BufferGeometry();
    for(const [name,a,n] of [['position',p,3],['uv',uv,2],['color',cols,3]])g.setAttribute(name,new THREE.Float32BufferAttribute(a,n));
    g.computeVertexNormals(); g.applyQuaternion(q); g.translate(...pos); queues[0].push(g);
  }
  const angle=Math.atan(.64);
  for(const s of [-1,1]){
    const q=euler(0,s>0?0:Math.PI,-angle);
    box([s*.612,1.885,-.291],[1.476,.096,1.783],'#694531',.012,q);
    for(const z of [-1.174,.59]){
      box([s*.61,1.865,z],[1.495,.131,.091],'#a3673a',.011,q);
      nail(s*1.169,1.518,z+(z>0?.048:-.048),z>0?0:Math.PI);
    }
    box([s*1.19,1.49,-.289],[.087,.116,1.825],'#8a502c',.012);
    for(let row=0;row<6;row++) {
      const x=.103+row*.205;
      const y=2.376-x*.64;
      const widths=row%2?[.157,.306,.315,.309,.318,.318,.16]:[.325,.313,.321,.302,.31,.312];
      let z=-1.236;
      for(const w of widths) {
        shingle(w-.006,.361+rand()*.045,pick(pine),[s*x,y+rand()*.006,z+w/2],euler(0,(s>0?0:Math.PI)+(rand()-.5)*.026,-angle+.075+rand()*.022));
        z+=w;
      }
    }
  }
  box([0,2.406,-.29],[.228,.151,1.941],'#915932',.032);
  for(const z of [-1.247,.665]){
    box([0,2.39,z],[.23,.195,.059],'#d09559',.032);
    nail(0,2.397,z+(z>0?.035:-.035),z>0?0:Math.PI,.028);
  }
  for(const [index,name] of ['Painted pine, oiled oak and straw','Hammered iron and mesh','Warm eggshell','Weathered footstones'].entries()){
    const material=new THREE.MeshStandardMaterial({name, vertexColors:true, roughness:[.78,.56,.52,.92][index], metalness:index===1?.55:0});
    const mesh=new THREE.Mesh(mergeGeometries(queues[index]),material);
    mesh.geometry.translate(0,0,-.101);
    mesh.name=name;
    coop.add(mesh);
  }
  return coop;
}
