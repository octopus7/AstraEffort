import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Farm hay wain. A pivoting forecarriage and a fixed, larger hind axle.
export const view=[1.61,.742,1];
export function createProp(){
  const root=new THREE.Group(), batches=new Map(),PI=Math.PI;
  const V=(...v)=>new THREE.Vector3(...v);
  root.name='Loaded harvest wain';
  let seed=1907;
  function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
  const wiggle=()=>2*random()-1;
  function surface(name,color,roughness=.68,metalness=.015,vertexColors=false){
    return new THREE.MeshStandardMaterial({name,color,roughness,metalness,vertexColors});
  }
  const fir=surface('Warm fir planking',0xb6753f),
        honey=surface('Planed oak edges',0xd39856),
        grain=surface('Split grain and knots',0x774225),
        dark=surface('Oiled undercarriage oak',0x69391e),
        teal=surface('Faded green wagon paint',0x386964,.55),
        tealEdge=surface('Worn celadon trim',0x76a594,.61),
        red=surface('Oxide red wheel lacquer',0xa33d2c,.43),
        russet=surface('Painted ash spokes',0xbb5031,.5),
        iron=surface('Oil blackened fittings',0x30393b,.48,.58),
        steel=surface('Scuffed steel tyre edges',0x69767a,.45,.59),
        cap=surface('Dull yellow bronze',0xc99151,.39,.64),
        hay=surface('Hay in sunlight',0xffffff,.96,0,true),
        hemp=surface('Hand laid hemp',0x936132,.88),
        twine=surface('Flax rope ridges',0xebc581,.85);
  function add(g,m,p=null,q=null){
    if(q)g.applyQuaternion(q);
    if(p)g.translate(...p);
    if(g.index)g=g.toNonIndexed();
    g.deleteAttribute('uv');
    if(!batches.has(m))batches.set(m,[]);
    batches.get(m).push(g);
  }
  function orient(dir){
    return new THREE.Quaternion().setFromUnitVectors(V(0,1,0),dir.normalize());
  }
  function rod(m,p,q,r,t=r,n=8){
    const a=V(...p),d=V(...q).sub(a);
    add(new THREE.CylinderGeometry(t,r,d.length(),n),m,a.addScaledVector(d,.5).toArray(),orient(d));
  }
  function tube(m,path,r,n=6,steps=path.length*2){
    add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path.map(v=>V(...v))),steps,r,n),m);
  }
  function ring(m,p,normal,r,t){
    add(new THREE.TorusGeometry(r,t,6,16),m,p,new THREE.Quaternion().setFromUnitVectors(V(0,0,1),V(...normal).normalize()));
  }
  function rail(m,p,q,width,depth,b=.008){
    const a=V(...p),d=V(...q).sub(a),L=d.length();
    const w=width*.5-b,l=depth*.5-b;
    const shape=new THREE.Shape([[-w,-l],[w,-l],[w,l],[-w,l]].map(v=>new THREE.Vector2(...v)));
    const g=new THREE.ExtrudeGeometry(shape,{depth:L-2*b,bevelThickness:b,bevelSize:b,bevelSegments:1}).translate(0,0,-L/2).rotateX(-PI/2);
    // Keep planks parallel to the bed on both transverse and longitudinal runs.
    const Y=d.clone().normalize();
    const X=(Math.abs(Y.x)>.9?V(0,0,1):V(1,0,0)).projectOnPlane(Y).normalize(),Z=X.clone().cross(Y);
    const qrot=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X,Y,Z));
    add(g,m,a.addScaledVector(d,.5).toArray(),qrot);
  }
  function wheel(xsign,z,R,N){
    const x=.936*xsign;
    function turn(m,path,n=32){
      add(new THREE.LatheGeometry(path.map(([u,r])=>new THREE.Vector2(r,u)),n),m,[x,R,z],new THREE.Quaternion().setFromAxisAngle(V(0,0,1),-xsign*PI/2));
    }
    turn(iron,[[-.042,R-.019],[-.042,R-.005],[-.035,R],[.035,R],[.042,R-.005],[.042,R-.019],[-.042,R-.019]]);
    turn(steel,[[.042,R-.004],[.043,R-.014]]);
    turn(red,[[-.038,R-.072],[-.038,R-.016],[.038,R-.016],[.038,R-.071],[.033,R-.079],[-.034,R-.079],[-.038,R-.072]]);
    turn(honey,[[.0385,R-.032],[.0385,R-.039]]);
    turn(russet,[[-.142,.017],[-.142,.071],[-.056,.098],[.042,.099],[.119,.073],[.119,.01]],14);
    for(const dir of [-1,1]){
      const u=dir*.066;
      turn(iron,[[u-.016,.077],[u-.016,.098],[u+.016,.098],[u+.016,.071]],14);
    }
    turn(cap,[[.088,.072],[.088,.087],[.122,.081],[.126,.049],[.126,.017]],16);
    rod(iron,[x+.12*xsign,R,z],[x+.143*xsign,R,z],.041,.039,6);
    rod(steel,[x+.143*xsign,R,z],[x+.147*xsign,R,z],.022);
    for(let i=0;i<N;i++){
      const a=(i+.21)*2*PI/N;
      const p=(r,u=0)=>[x+u*xsign,R+r*Math.sin(a),z+r*Math.cos(a)];
      rod(russet,p(.075,-.021),p(R-.056),.032,.018,7);
      rod(red,p(R-.113),p(R-.068),.021,.029,5);
      rod(honey,p(.122,.012),p(R-.131,.023),.005,.003,4);
      if(!(i%2))rod(iron,p(R-.053,.036),p(R-.053,.046),.011,.01,6);
    }
  }
  // Kingpin, transverse hounds, axle bolsters and the tongue.
  for(const [z,r,n] of [[-.917,.642,14],[.994,.448,12]]){
    rod(iron,[-1.005,r,z],[1.005,r,z],.047);
    rail(dark,[-.814,r,z],[.814,r,z],.165,.13,.014);
    rail(teal,[-.791,r+.094,z],[.791,r+.094,z],.224,.095);
    for(const s of [-1,1]){
      wheel(s,z,r,n);
      rail(iron,[s*.679,r,z],[s*.777,r,z],.178,.146);
      rod(iron,[s*.785,r,z],[s*.836,r,z],.083);
      rail(iron,[s*.541,r-.051,z],[s*.607,r+.15,z],.065,.232);
      rod(cap,[s*.592,r+.062,z+.114],[s*.592,r+.062,z+.126],.02);
    }
  }
  rod(iron,[0,.556,.994],[0,.72,.994],.306,.306,24);
  rod(steel,[0,.628,.994],[0,.657,.994],.319,.319,24);
  for(const s of [-1,1]){
    rail(dark,[s*.425,.805,-1.56],[s*.425,.805,1.536],.125,.145,.012);
    rail(teal,[s*.464,.811,-1.51],[s*.464,.811,1.507],.065,.096);
    rail(fir,[s*.554,.587,.91],[s*.034,.586,1.882],.084,.079);
    rail(iron,[s*.325,.58,1.324],[s*.188,.58,1.545],.093,.085);
    rod(cap,[s*.258,.541,1.426],[s*.258,.636,1.426],.02);
  }
  rail(fir,[0,.568,.775],[0,.67,3.519],.104,.104,.012);
  rail(teal,[0,.61,1.915],[0,.671,3.502],.106,.107);
  for(const z of [1.71,1.939,2.255,3.367,3.492]){
    let y=.568+.037*(z-.775);
    rail(iron,[0,y,z-.031],[0,y+.003,z+.031],.119,.122);
    rod(cap,[0,y+.058,z],[0,y+.068,z],.017);
  }
  ring(iron,[0,.671,3.605],[0,1,0],.09,.019);
  rail(dark,[-.678,.677,1.809],[.678,.677,1.809],.081,.082);
  for(const s of [-1,1]){
    rail(iron,[s*.578,.677,1.809],[s*.683,.677,1.809],.09,.093);
    ring(iron,[s*.67,.677,1.882],[1,0,0],.05,.012);
  }
  // Chassis boards, end gates and splayed ladders.
  for(let j=-4;j<=4;j++)rail(j%3?fir:honey,[j*.144,.909,-1.534],[j*.144,.909,1.534],.141,.072);
  for(const z of [-1.402,-.415,.471,1.408])rail(dark,[-.801,.862,z],[.801,.862,z],.133,.101);
  for(const s of [-1,1]){
    const point=(x,y,z)=>[x*s,y,z];
    rail(teal,point(.647,.989,-1.616),point(.647,.989,1.616),.081,.154,.012);
    rail(tealEdge,point(.687,1.026,-1.591),point(.687,1.026,1.591),.01,.016,.003);
    for(let j=0;j<3;j++){
      const y=1.196+j*.239, x=.663+(y-.92)*.304;
      rail(j===1?honey:fir,point(x,y,-1.688),point(x,y,1.688),.058,.121,.009);
      if(j===2)rail(honey,point(x,1.744,-1.718),point(x,1.744,1.718),.089,.041);
      // Split lengths of darker summer wood grain along the outside.
      for(let k=0;k<5;k++){
        const z=-1.33+.68*k+.092*wiggle(),u=y+.044*wiggle();
        tube(k%3===2?grain:dark,[point(x+.028,u,z-.145),point(x+.03,u+wiggle()*.006,z),point(x+.029,u+.003,z+.173)],.0027,3,4);
      }
      for(const z of [-1.612,1.612])rail(iron,point(x,y,z-.034),point(x,y,z+.034),.066,.129);
    }
    for(const z of [-1.412,-.471,.471,1.412]){
      rail(teal,point(.672,.805,z),point(.978,1.861,z),.078,.081,.011);
      rail(iron,point(.672,.821,z),point(.725,1.001,z),.087,.091);
      rail(iron,point(.956,1.78,z),point(.979,1.861,z),.091,.094);
      for(let j=0;j<3;j++){
        let y=1.196+j*.239, x=.672+(y-.805)*.29;
        rod(iron,point(x+.028,y,z),point(x+.054,y,z),.022,.019);
        rod(cap,point(x+.052,y,z),point(x+.059,y,z),.011,.01,6);
      }
      rod(steel,point(.744,.936,z),point(.763,.936,z),.019);
    }
    for(const x of [-.509,.509]){
      rail(teal,[x,.832,s*1.48],[x,1.915,s*1.784],.083,.081);
      rail(iron,[x,1.838,s*1.762],[x,1.917,s*1.785],.096,.091);
    }
    for(let i=0;i<4;i++){
      const y=1.018+.247*i,z=s*(1.461+.279*(y-.945)),w=.621+.291*(y-.945);
      rail(i===0?teal:i%2?honey:fir,[-w,y,z],[w,y,z],.07,.136,.009);
      for(const x of [-.509,.509])rod(iron,[x,y,z+s*.08],[x,y,z+s*.116],.02);
    }
  }
  // Sculpted cross sections of loose hay. The lashings indent the load.
  const section=new THREE.CatmullRomCurve3([
    V(0,2.472,0),V(.403,2.417,0),V(.68,2.27,0),V(.812,2.059,0),
    V(.856,1.84,0),V(.805,1.598,0),V(.73,1.337,0),V(.613,.94,0)
  ]);
  const knots=[-.526,.526];
  function sheaf(t,u){
    const ti=Math.abs(t),side=Math.sign(t);
    const p=section.getPoint(ti);
    const press=.088*Math.exp(-(((Math.abs(u)-.526)/.055)**2));
    const end=Math.pow(Math.abs(u),6);
    const wave=.034*Math.cos(9*u+t*4)+.026*Math.sin(22*u-t*7)+.018*Math.cos(17*t+u*9);
    const x=p.x*side*(1-.15*end-press+.022*Math.sin(t*29+4*u))+.025*Math.sin(u*10);
    const y=p.y+(1-ti)*(wave-.39*end-press)+.03*Math.sin(16*t+u*3)*Math.sin(PI*ti);
    const z=u*Math.min(1.637-.18*ti**3-.084*(1-ti)**2+.022*Math.sin(11*t+u*4),1.355+.279*(y-.945));
    return V(x,y,z);
  }
  const P=[],C=[];
  const low=new THREE.Color(0x9b581e),high=new THREE.Color(0xe8af52);
  function strawVertex(v,a){
    P.push(v.x,v.y,v.z);
    const c=low.clone().lerp(high,THREE.MathUtils.clamp((v.y-.929)*.62,0,1)).multiplyScalar(a);
    C.push(c.r,c.g,c.b);
  }
  function facet(a,b,c,value){
    strawVertex(a,value);strawVertex(b,value);strawVertex(c,value);
  }
  function quad(a,b,c,d,v){
    facet(a,b,c,v);facet(a,c,d,v);
  }
  for(let i=0;i<36;i++)for(let j=0;j<38;j++){
    const t=i/18-1, u=j/19-1, dt=1/18,du=1/19;
    quad(sheaf(t,u),sheaf(t,u+du),sheaf(t+dt,u+du),sheaf(t+dt,u),.98+.044*wiggle());
  }
  function endFace(s,t,f){
    const v=sheaf(t,s);
    const p=V(0,1.444,s*1.51).lerp(v,f);
    p.z=s*Math.min(s*p.z+.034*Math.sin(f*PI),1.354+.279*(p.y-.945));
    return p;
  }
  for(const s of [-1,1]){
    for(let i=0;i<36;i++)for(let k=0;k<5;k++){
      const t=s*(i/18-1),next=t+s/18,f=k/5;
      const a=endFace(s,t,f),b=endFace(s,next,f),c=endFace(s,next,f+.2),d=endFace(s,t,f+.2);
      if(k)quad(a,b,c,d,1+.063*wiggle());
      else facet(a,c,d,.99);
    }
    facet(endFace(s,-s,1),endFace(s,s,1),endFace(s,0,0),.8);
  }
  // Ribbon-like groups of straw follow the combed slope and break at the eaves.
  function tuft(p,down,along,out,len,wd,shade){
    const curve=along.clone().multiplyScalar(.056*wiggle());
    const A=p.clone().addScaledVector(down,-len*.48).addScaledVector(out,-.029);
    const B=p.clone().addScaledVector(out,.028).addScaledVector(along,-wd);
    const C=p.clone().addScaledVector(out,.057).addScaledVector(down,.012);
    const D=p.clone().addScaledVector(out,.017).addScaledVector(along,wd);
    const E=p.clone().addScaledVector(down,len*.52).addScaledVector(out,.03+.041*wiggle()).add(curve);
    facet(A,B,C,shade);facet(A,C,D,shade*.88);
    facet(B,E,C,shade*1.08);facet(C,E,D,shade*.96);
    if(random()<.58){
      facet(B,E.clone().addScaledVector(along,-wd).addScaledVector(down,.056),C,shade*.83);
      facet(C,E.clone().addScaledVector(along,wd*1.21).addScaledVector(down,.036),D,shade*1.18);
    }
  }
  for(const s of [-1,1]){
    for(let j=0;j<405;j++){
      const u=wiggle()*.99,t=s*(.032+.888*random());
      if(Math.abs(Math.abs(u)-.526)<.041)continue;
      const p=sheaf(t,u),d=sheaf(t+.01*s,u).sub(p).normalize(),w=V(0,0,s);
      const n=w.clone().cross(d).normalize();
      tuft(p,d,w,n,.146+.265*random(),.011+.055*random(),.94+wiggle()*.263);
    }
    for(let j=0;j<85;j++){
      const t=wiggle()*.86,f=.25+random()*.72;
      tuft(endFace(s,t,f),V(.225*wiggle(),-.99,0),V(s,0,0),V(0,0,s),.136+.163*random(),.013+.047*random(),.94+wiggle()*.259);
    }
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));
  g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.computeVertexNormals();
  hay.side=THREE.DoubleSide;add(g,hay);
  for(const u of knots){
    const rope=[];
    for(let i=-20;i<=20;i++){
      const t=i/20,v=sheaf(t,u);
      const d=Math.abs(t);
      v.x+=Math.sign(t)*(.196*THREE.MathUtils.smoothstep(d,.08,.635)-.042*THREE.MathUtils.smoothstep(d,.66,1));
      v.y+=.04*(1-d);
      rope.push(v.toArray());
    }
    tube(hemp,rope,.026,8,48);
    tube(twine,rope.map(([x,y,z])=>[x,y+.006,z+.019]),.009,5,44);
    for(const s of [-1,1]){
      const [x,y,z]=s<0?rope[0]:rope.at(-1);
      ring(iron,[s*.744,.876,z],[1,0,0],.057,.013);
      rod(iron,[s*.414,.839,z],[s*.754,.839,z],.025);
      tube(hemp,[[x,y+.013,z],[s*.752,.867,z],[s*.699,.913,z],[x,.992,z]],.025);
      for(let j=0;j<2;j++)ring(twine,[x,y+j*.029,z],[0,1,0],.032,.013);
    }
  }
  for(const [mat,parts] of batches){
    const geo=mergeGeometries(parts);geo.translate(0,0,-.944893);
    const mesh=new THREE.Mesh(geo,mat);mesh.name=mat.name;root.add(mesh);
  }
  return root;
}
