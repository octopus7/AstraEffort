import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.46,.30,1];

// Cap for a corner turret centered in a 4 x 4 m bay. The octagonal seat is
// 3.40 m across flats at y=0, the eaves are 4.00 m across flats, +Z street.
export function createProp(){
  const roof=new THREE.Group();roof.name='Corner turret bell roof';
  const vane=new THREE.Group();vane.name='Wind arrow on spindle';
  vane.position.y=4.649;roof.add(vane);
  const pi=Math.PI,k=Math.tan(pi/8);
  let seed=14301;
  const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  function weathering(){
    if(typeof document==='undefined')return null;
    const c=document.createElement('canvas');c.width=512;c.height=768;
    const g=c.getContext('2d');g.fillStyle='#e8eee6';g.fillRect(0,0,512,768);
    for(let i=0;i<380;i++){
      const x=rand()*512,y=rand()*768,r=10+rand()*58;
      const grad=g.createRadialGradient(x,y,0,x,y,r);
      grad.addColorStop(0,rand()<.48?'rgba(45,64,45,.115)':'rgba(255,249,184,.28)');
      grad.addColorStop(1,'rgba(255,255,255,0)');
      g.fillStyle=grad;g.fillRect(x-r,y-r,r*2,r*2);
    }
    for(let j=0;j<950;j++){
      const x=rand()*512,y=rand()*768;
      g.fillStyle=rand()<.42?'rgba(18,47,19,.085)':'rgba(251,255,205,.132)';
      g.fillRect(x,y,rand()**3*5+.5,rand()**2*180+3);
    }
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
    t.anisotropy=4;t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;
  }
  const patina=weathering();
  function mat(name,color,metalness=.12,roughness=.62,map=null){
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness,map});
  }
  const panels=[0x417c73,0x538f7b,0x38817a,0x488379,0x47776d].map((c,i)=>
    mat(['Sea green copper','Bloomed copper','Turquoise copper','Jade copper','Shaded copper'][i],c,.44,.48,patina));
  const cap=mat('Verdigris hip roll',0x77a58d,.53,.45,patina);
  const seam=mat('Folded green copper',0x3b6962,.47,.51);
  const shade=mat('Dark folded metal drip',0x294c4a,.38,.53);
  const bronze=mat('Oiled antique bronze',0x935939,.54,.45);
  const gold=mat('Burnished gilt brass',0xe1ac55,.71,.34);
  const ochre=mat('Aged copper flashing',0xc78445,.59,.48);
  const trim=mat('Limestone mouldings',0xe3cda7,.04,.75);
  const stone=mat('Warm granite bearing course',0x998f80,.02,.85);
  const red=mat('Oxide painted oak frieze',0x954834,.07,.72);
  const paint=mat('Dark teal louvres',0x255052,.16,.57);
  const recess=mat('Recessed vent shadow',0x192f34,.05,.89);
  const bins=new Map(),arrowBins=new Map();
  let a=0,batch=bins;
  function put(g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0){
    if(rx||ry||rz)g.applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')));
    g.translate(x,y,z);
    if(a)g.rotateY(a);
    if(!batch.has(m))batch.set(m,[]);
    batch.get(m).push(g.index?g.toNonIndexed():g);
  }
  function box(x,y,z,w,h,d,m,r=.01,rx=0){
    put(new RoundedBoxGeometry(w,h,d,1,r),m,x,y,z,rx);
  }
  function corbel(x,y,z,w,h,d,m){
    const g=new THREE.BoxGeometry(w,h,d);
    const pos=g.getAttribute('position');
    for(let i=0;i<pos.count;i++){
      if(pos.getY(i)>0)continue;
      pos.setX(i,pos.getX(i)*.84);
      pos.setZ(i,pos.getZ(i)*.86);
    }
    g.computeVertexNormals();put(g,m,x,y,z);
  }
  function turn(y0,y1,r0,r1,m,n=24){
    put(new THREE.CylinderGeometry(r1,r0,y1-y0,n),m,0,(y0+y1)*.5);
  }
  function oct(y0,y1,r0,r1,m){
    const g=new THREE.CylinderGeometry(r1/Math.cos(pi/8),r0/Math.cos(pi/8),y1-y0,8,1,false,pi/8).toNonIndexed();
    g.computeVertexNormals();put(g,m,0,(y0+y1)/2);
  }
  function quad(p,q,r,s,m,u0=0,u1=1,v0=0,v1=1){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute([...p,...q,...r,...p,...r,...s],3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute([u0,v0,u1,v0,u1,v1,u0,v0,u1,v1,u0,v1],2));
    g.computeVertexNormals();put(g,m);
  }
  function extrude(shape,z0,z1,m,bevel=.007){
    put(new THREE.ExtrudeGeometry(shape,{depth:z1-z0,bevelEnabled:true,bevelThickness:bevel,
      bevelSize:bevel,bevelSegments:1,curveSegments:14}),m,0,0,z0);
  }
  // Full soffit, stone bed, recessed frieze, brackets and projecting drip.
  oct(0,.067,1.7,1.7,stone);oct(.067,.124,1.7,1.774,trim);
  oct(.124,.156,1.776,1.776,trim);oct(.156,.177,1.727,1.727,bronze);
  oct(.177,.352,1.71,1.71,red);oct(.352,.39,1.75,1.792,trim);
  oct(.39,.43,1.792,1.91,shade);oct(.43,.473,1.925,1.925,ochre);
  oct(.473,.506,1.935,1.978,shade);oct(.506,.536,2,2,seam);
  for(let i=0;i<8;i++){
    a=i*pi/4;
    for(let j=-3;j<=3;j++){
      const x=.204*j;
      box(x,.276,1.754,.117,.152,.152,trim,.009);
      corbel(x,.351,1.782,.147,.052,.185,stone);
    }
    // The reveal remains detailed when the turret is viewed from the street.
    for(const x of [-.571,-.285,0,.285,.571]){
      corbel(x,.395,1.793,.108,.048,.194,bronze);
    }
  }
  a=0;
  const profile=[
    [.536,1.958],[.594,1.908],[.673,1.747],[.79,1.571],[.96,1.42],
    [1.187,1.305],[1.462,1.218],[1.77,1.124],[2.072,1.007],
    [2.387,.862],[2.705,.682],[3.012,.515],[3.292,.373],[3.541,.277],
    [3.756,.228],[3.933,.215]
  ];
  // Each facet is covered by three individually toned copper pans.
  for(let sector=0;sector<8;sector++){
    a=sector*pi/4;
    for(let panel=0;panel<3;panel++){
      const l=2*panel/3-1,h=l+2/3;
      const start=rand()*.4;
      let c;
      for(let j=0;j<profile.length-1;j++){
        const [y,r]=profile[j],[Y,R]=profile[j+1];
        if(j===0||j===4||j===7||j===10||j===12)c=panels[Math.floor(rand()*panels.length)];
        quad([r*k*l,y,r],[r*k*h,y,r],[R*k*h,Y,R],[R*k*l,Y,R],c,start,start+.49,y/4,Y/4);
      }
    }
    for(const j of [4,7,10,12]){
      const [y,r]=profile[j],[Y,R]=profile[j+1],delta=.013*(R-r)/(Y-y);
      const b=r+.007,t=b+delta;
      quad([-b*k,y,b],[b*k,y,b],[t*k,y+.013,t],[-t*k,y+.013,t],seam);
    }
  }

  // Standing seams and broad rolled hips follow the bell's curved silhouette.
  function rib(theta,wide){
    a=theta;
    const cross=wide?[[-.58,-.12],[-.54,.41],[-.30,.9],[0,1],[.3,.9],[.54,.41],[.58,-.12]]:
      [[-.54,-.10],[-.42,.89],[.42,.89],[.54,-.10]];
    const slopeScale=Math.sqrt(1+(wide?k:k/3)**2);
    let prev;
    for(let j=0;j<profile.length;j++){
      const [y,r]=profile[j],before=profile[Math.max(0,j-1)],after=profile[Math.min(profile.length-1,j+1)];
      const dy=after[0]-before[0],dr=(after[1]-before[1])*slopeScale,len=Math.hypot(dy,dr);
      const w=wide?.042+r*.028:.012+r*.009,h=wide?.022+.012*r:.009+.004*r;
      const next=cross.map(([u,v])=>[u*w,y-dr/len*h*v,r*slopeScale+dy/len*h*v]);
      if(prev)for(let t=0;t<next.length-1;t++){
        quad(prev[t],prev[t+1],next[t+1],next[t],wide?(t===0||t===5?seam:cap):seam,0,.125,before[0]/4,y/4);
      }
      prev=next;
    }
  }
  for(let i=0;i<8;i++){
    const theta=i*pi/4;
    rib(theta+pi/8,true);
    for(const s of [-1,1])rib(theta+s*Math.atan(k/3),false);
  }
  a=0;

  // Four barrel-hood dormers. The deep circular vents have actual pitched blades.
  for(let i=0;i<4;i++){
    a=i*pi/2;
    const y=1.279;
    const cheek=new THREE.Shape();
    cheek.moveTo(-.402,.815);cheek.lineTo(.402,.815);cheek.lineTo(.402,y);
    cheek.absarc(0,y,.402,0,pi,false);cheek.closePath();
    extrude(cheek,.89,1.493,paint,.009);
    const hood=new THREE.Shape();
    hood.moveTo(.464,y-.042);hood.lineTo(.464,y);
    hood.absarc(0,y,.464,0,pi,false);hood.lineTo(-.464,y-.042);
    hood.lineTo(-.412,y-.042);hood.lineTo(-.412,y);
    hood.absarc(0,y,.412,pi,0,true);hood.lineTo(.412,y-.042);hood.closePath();
    extrude(hood,.86,1.59,panels[1],.007);
    put(new THREE.TorusGeometry(.438,.018,6,24,pi),ochre,0,y,1.598);
    put(new THREE.CylinderGeometry(.342,.342,.018,32),recess,0,y,1.512,pi/2);
    put(new THREE.TorusGeometry(.359,.044,8,32),trim,0,y,1.532);
    put(new THREE.TorusGeometry(.307,.016,6,32),gold,0,y,1.557);
    for(let blade=-3;blade<=3;blade++){
      const h=blade*.076;
      const w=2*Math.sqrt(.290**2-h*h);
      box(0,y+h,1.544,w,.025,.084,panels[2],.005,.43);
    }
    box(0,.845,1.485,.964,.066,.256,bronze);
    box(0,.894,1.486,.904,.05,.223,trim);
    for(const side of [-1,1]){
      box(side*.366,1.013,1.522,.077,.195,.082,stone);
      box(side*.413,1.236,1.528,.097,.058,.145,ochre);
      put(new THREE.CylinderGeometry(.024,.024,.026,8),gold,side*.366,.981,1.568,pi/2);
    }
    box(0,1.684,1.57,.087,.106,.065,gold,.012);
  }
  a=0;
  // Tapered collar, gilded spindle and balanced sheet-metal weathercock arrow.
  oct(3.862,3.913,.221,.251,bronze);oct(3.913,3.964,.251,.251,gold);
  oct(3.964,4.053,.251,.115,panels[1]);
  turn(4.052,4.112,.133,.133,bronze);turn(4.11,4.151,.145,.145,gold);
  turn(4.139,4.258,.096,.068,ochre);
  put(new THREE.SphereGeometry(.168,20,12),gold,0,4.279,0);
  put(new THREE.TorusGeometry(.166,.013,6,20),bronze,0,4.279,0,pi/2);
  turn(4.43,4.522,.078,.057,gold);turn(4.509,4.922,.027,.023,bronze);
  turn(4.55,4.583,.054,.054,gold);
  put(new THREE.SphereGeometry(.056,12,8),gold,0,4.79,0);
  turn(4.819,4.981,.035,.004,gold,12);
  batch=arrowBins;
  turn(-.067,.097,.05,.05,gold,16);
  put(new THREE.CylinderGeometry(.02,.02,1.264,10),gold,0,0,0,0,0,pi/2);
  const head=new THREE.Shape();
  head.moveTo(-.809,0);head.lineTo(-.515,.124);head.lineTo(-.568,0);head.lineTo(-.515,-.124);head.closePath();
  extrude(head,-.011,.011,gold,.008);
  const tail=new THREE.Shape();
  tail.moveTo(.323,0);tail.lineTo(.439,.136);tail.lineTo(.752,.136);
  tail.lineTo(.652,0);tail.lineTo(.752,-.136);tail.lineTo(.439,-.136);tail.closePath();
  extrude(tail,-.011,.011,ochre,.008);
  for(const side of [-1,1])box(.596,side*.127,0,.307,.019,.038,gold,.004);
  vane.rotation.y=-.24;

  for(const [collection,target] of [[bins,roof],[arrowBins,vane]]){
    for(const [material,geos] of collection){
      const geom=mergeGeometries(geos,false);
      for(const attribute of Object.values(geom.attributes)){
        if(!attribute.array.every(Number.isFinite))throw new Error('Invalid turret geometry');
      }
      const mesh=new THREE.Mesh(geom,material);
      mesh.name=material.name;target.add(mesh);
    }
  }
  return roof;
}
