import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// 쓰레기 나무통. 0.81 m coopered street bin, clear base, two swinging handles.
export const view=[.49,.395,1];
const pi=Math.PI,tau=2*pi;
const radius=y=>.273+.06*y+.032*Math.sin(y*3.36);

function weatheredOak(random){
  const c=document.createElement('canvas'); c.width=768;c.height=768;
  const b=c.getContext('2d');
  b.fillStyle='#e1c5a7';b.fillRect(0,0,768,768);
  function line(x,y,l,w,ink){
    b.fillStyle=ink;b.beginPath();
    for(const side of [-1,1])for(let i=0;i<=50;i++){
      const f=side<0?i/50:1-i/50,t=y+l*f;
      const dx=2*Math.sin(x*.052+t*.023)+5*Math.sin(x*.071+t*.009)+Math.cos(t*.095+x*.08);
      b.lineTo(x+dx+side*w*.5*Math.sin(f*pi),t);
    }
    b.fill();
  }
  for(let i=0;i<180;i++)line(random()*768,-300,1300,8+random()*23,i%2?'#fff5d948':'#723d1b32');
  for(let i=0;i<1050;i++){
    const x=random()*768,y=random()*1050-210,l=22+random()**2*320,w=.55+random()**3*4;
    line(x+1.8,y,l,w+.5,'#fff6df8c');line(x,y,l,w,w>4?'#371e0dc9':'#6c3e1b6d');
  }
  for(let i=0;i<19;i++){
    const x=random()*730+19,y=random()*670+49;
    for(let j=4;j>0;j--){
      b.beginPath();b.ellipse(x,y,2.1*j,4.4*j,-.084,0,tau);
      b.fillStyle=['','#593820','#a87349','#e2b89b','#965836'][j];b.fill();
    }
  }
  const tex=new THREE.CanvasTexture(c);
  tex.anisotropy=4;tex.colorSpace=THREE.SRGBColorSpace;tex.wrapT=THREE.MirroredRepeatWrapping;
  return tex;
}
export function createProp(){
  const root=new THREE.Group();root.name='쓰레기 나무통';
  let seed=371;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const parts=new Map();
  function material(name,metalness,roughness,map=null){
    const m=new THREE.MeshStandardMaterial({name,vertexColors:true,metalness,roughness,map});
    parts.set(m,[]);return m;
  }
  const oak=material('Weathered staves',0,.84,weatheredOak(random));
  const iron=material('Sea grey iron and brass',.54,.43);
  const waste=material('Crumpled paper, fish bones and apple',0,.79);
  const glass=material('Bottle green glaze',.22,.2);
  function add(g,m,col,pos=[0,0,0],rot=[0,0,0],grade){
    if(g.index)g=g.toNonIndexed();
    const p=g.attributes.position,cs=[],t=new THREE.Color(col);
    for(let i=0;i<p.count;i++){
      const f=grade?grade(p.getX(i),p.getY(i),p.getZ(i),i):1;
      cs.push(f*t.r,f*t.g,f*t.b);
    }
    g.setAttribute('color',new THREE.Float32BufferAttribute(cs,3));
    g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...rot)));
    g.translate(...pos);parts.get(m).push(g);
  }
  function spin(points,n=20) {
    return new THREE.LatheGeometry(points.map(([r,y])=>new THREE.Vector2(r,y)),n);
  }
  function tube(points,r,steps=8,n=7){
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p))),steps,r,n);
  }
  function blob(p,scale,col,m=waste,rot=[0,0,0]){
    add(new THREE.SphereGeometry(1,10,7).scale(...scale),m,col,p,rot);
  }
  const count=17, R=.33;
  const hoops=[[.084,.063],[.396,.032],[.724,.061]];
  for(let id=0;id<count;id++){
    const a=tau*id/count,h=.808+random()*.014-.007,b=.0035,s=new THREE.Shape();
    const edge=pi/count-.018;
    const coords=[[-edge,R-.031],[-edge,R],[-edge*.4,R+.002],[edge*.4,R+.002],[edge,R],[edge,R-.031]];
    coords.forEach(([an,r],j)=>s[j?'lineTo':'moveTo'](r*Math.sin(an),-r*Math.cos(an)));
    s.closePath();
    const g=new THREE.ExtrudeGeometry(s,{depth:h-2*b,steps:12,bevelThickness:b,bevelSize:b,bevelSegments:2});
    g.rotateX(-pi/2);g.translate(0,b,0);
    const p=g.attributes.position,uv=g.attributes.uv,u=.11+random()*.78,lean=(random()-.5)*.11;
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),z=p.getZ(i),y=p.getY(i)*(1+lean*x);
      uv.setXY(i,u+x*1.03,.04+(id*.618)%1+y*1.095+(z-.31)*.65);
      p.setXYZ(i,x*radius(y)/R,y,z*radius(y)/R);
    }
    g.computeVertexNormals();
    add(g,oak,[0xb78253,0xcd9867,0xb47946,0xc68958,0xaf734b,0xd59960][id%6],[0,0,0],[0,a,0],(x,y,z,i)=>{
      const inside=Math.hypot(x,z)<radius(y)-.014;
      const near=hoops.some(([a,w])=>Math.abs(a-y)<w*.5+.023);
      const side=Math.abs(g.attributes.normal.getX(i));
      return (inside?.46:.69+.51*y)*(near?.66:1)*(y>h-.007?1.28:1)*(side>.65?.41:side>.22?1.22:1);
    });
  }
  const radial=(a,r,y)=>[Math.sin(a)*r,y,Math.cos(a)*r];
  for(const [cy,h] of hoops){
    const y=cy-h*.5,z=cy+h*.5,r=radius(y),s=radius(z);
    const g=spin([[r-.004,y],[r+.010,y],[r+.014,y+.004],[s+.014,z-.004],[s+.01,z],[s-.004,z],[r-.004,y]],count*2);
    add(g,iron,0x4e6064,undefined,undefined,(x,Y)=>.81+.47*(Y-y)/h+.14*Math.sin(59*x));
    if(h>.05)for(let j=0;j<12;j++){
      const a=j*pi/6;
      blob(radial(a,radius(cy)+.0135,cy),[.011,.011,.006],0xbba276,iron,[0,a,0]);
    }
  }
  add(new THREE.CylinderGeometry(.26,.26,.025,34),waste,0x69402c,[0,.017,0]);
  add(new THREE.CylinderGeometry(.305,.292,.088,34),waste,0x382b27,[0,.662,0]);
  for(const e of [-1,1]){
    const a=e*pi/2;
    const ring=new THREE.TorusGeometry(.058,.009,8,22);
    ring.rotateX(-.18);ring.scale(1.14,1,1);
    add(ring,iron,0x778384,[.357*e,.523,0],[0,a,0]);
    const clasp=spin([[0,-.016],[.036,-.016],[.04,-.01],[.04,.008],[.034,.014],[0,.014]],12);
    add(clasp,iron,0x465458,[.331*e,.582,0],[0,0,pi/2]);
    add(new THREE.CylinderGeometry(.019,.019,.039,10),iron,0x9c8260,[.355*e,.58,0],[pi/2,0,0]);
    blob([.369*e,.581,0],[.01,.013,.013],0xc59d5b,iron);
  }
  // Vary the facets of the crumpled paper. Vertices sharing a position get
  // the same displacement so every scrap stays closed.
  function paper(p,scale,c){
    const g=new THREE.IcosahedronGeometry(1,1),v=g.attributes.position;
    const phase=random()*tau;
    for(let i=0;i<v.count;i++){
      const x=v.getX(i),y=v.getY(i),z=v.getZ(i);
      const d=.94+.2*Math.sin(x*21+z*4+y*14+phase);
      v.setXYZ(i,x*d,y*d,z*d);
    }
    g.computeVertexNormals();g.scale(...scale);
    add(g,waste,c,p,[random(),random(),random()],(x,y)=>.74+y*2.8);
  }
  for(let i=0;i<10;i++){
    const a=i*tau/10;
    paper(radial(a,.176,.719+random()*.043),[.11,.096,.109],[0x927852,0xc69260,0x797553,0xa88d68][i%4]);
  }
  paper([-.133,.812,-.098],[.127,.105,.121],0x8e765e);
  paper([-.148,.791,.137],[.091,.103,.101],0xca9661);
  paper([.07,.713,.168],[.11,.095,.09],0x716049);
  paper([.189,.771,-.008],[.075,.09,.078],0xddbd95);

  // Rolled glass lip and recessed mouth, half-buried on the back right.
  const bottle=[.072,.692,-.115],tilt=[-.14,.03,-.52];
  const glassProfile=[[0,0],[.078,0],[.082,.014],[.082,.179],[.076,.202],[.058,.217],[.038,.228],
    [.033,.246],[.031,.316],[.04,.318],[.04,.34],[.036,.345],[.023,.345],[.021,.331],[.021,.288],[0,.288]];
  add(spin(glassProfile),glass,0x1b9e89,bottle,tilt,(x,y,z)=>Math.hypot(x,z)<.0235?.064:.51+y*1.74);
  // An eaten apple, with just enough red skin to catch the eye.
  const fruit=[.109,.791,.159], slant=[-.48,-.25,-.71];
  add(spin([[0,0],[.049,.006],[.06,.015],[.065,.03],[.062,.041],[0,.039]]),waste,0xaa3527,fruit,slant);
  add(spin([[.061,.038],[.036,.055],[.023,.089],[.03,.113],[.05,.127],[.064,.133]]),waste,0xffe39c,fruit,slant);
  add(spin([[.062,.132],[.069,.147],[.066,.164],[.049,.174],[.023,.171],[0,.159]]),waste,0xdd4226,fruit,slant);
  add(tube([[0,.155,0],[.003,.181,0],[.017,.205,.004]],.005),waste,0x633719,fruit,slant);
  // Fish skeleton, sculpted as a single plane of bones with an open eye socket.
  const fish=[-.094,.986,.102], orient=[-.18,.42,-.91,'YXZ'];
  function bone(points,depth,color,eye=false){
    const s=new THREE.Shape();
    points.forEach(([x,y],i)=>s[i?'lineTo':'moveTo'](x,y));
    s.closePath();
    if(eye){
      const hole=new THREE.Path();hole.absarc(.155,.012,.017,0,tau,false);s.holes.push(hole);
    }
    const g=new THREE.ExtrudeGeometry(s,{depth,bevelSize:.003,bevelSegments:2,bevelThickness:.003,curveSegments:6});
    g.translate(0,0,-depth*.5);add(g,waste,color,fish,orient);
  }
  const ivory=0xf3e3b9;
  bone([[-.219,.052],[-.166,.033],[-.139,.009],[-.138,-.009],[-.176,-.044],[-.216,-.058],[-.201,-.002]],.009,0xd7c19f);
  bone([[-.156,-.007],[.137,-.01],[.139,.012],[-.153,.006]],.014,ivory);
  for(let i=0;i<6;i++){
    const x=-.121+.039*i,h=.031+i*.005;
    bone([[x-.013,h],[x-.005,h+.003],[x+.008,.009],[x+.008,-.01],[x-.004,-h],[x-.014,-h+.001],[x-.006,-.011],[x-.006,.012]],.008,ivory);
  }
  bone([[.105,-.056],[.116,-.009],[.104,.05],[.136,.059],[.174,.046],[.214,.012],[.223,-.004],[.187,-.013],[.211,-.026],[.174,-.046],[.142,-.057]],.036,0xffedc9,true);
  for(const [mat,geos] of parts){
    const mesh=new THREE.Mesh(mergeGeometries(geos),mat);mesh.name=mat.name;root.add(mesh);
  }
  return root;
}
