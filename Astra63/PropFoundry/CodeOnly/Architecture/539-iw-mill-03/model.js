import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Sawtooth end infill. 4 m from x=-2 to +2, 2 m rise at -X, 350 mm overall.
// Seat the centred y=0 bed on a factory wall head. Street face is +Z.
// A quarter turn about Y places this gable parallel to the sawtooth run.
export const view=[-.41,.31,1];
export function createProp(){
  const root=new THREE.Group(),bins=new Map();
  root.name='Sawtooth mill gable with cast louvred ventilator';
  const V=(...q)=>new THREE.Vector3(...q),{sin,cos,PI}=Math,tau=2*PI;
  const cx=-1.17,cy=.776;
  let seed=539;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  function clayTexture(){
    if(typeof document==='undefined')return null;
    const canvas=document.createElement('canvas');canvas.width=canvas.height=512;
    const c=canvas.getContext('2d');
    c.fillStyle='#f6f3f1';c.fillRect(0,0,512,512);
    for(let i=0;i<670;i++){
      const x=rand()*512,y=rand()*512,r=rand()*22+3;
      const wash=c.createRadialGradient(x,y,0,x,y,r);
      wash.addColorStop(0,rand()<.35?'rgba(255,254,249,.4)':'rgba(113,85,68,.15)');
      wash.addColorStop(1,'rgba(165,140,112,0)');
      c.fillStyle=wash;c.fillRect(x-r,y-r,r*2,r*2);
    }
    for(let i=0;i<14200;i++){
      c.fillStyle=rand()<.6?'rgba(96,71,48,.18)':'rgba(255,255,255,.48)';
      c.fillRect(rand()*512,rand()*512,.25+rand()**3*5,rand()*1.85);
    }
    const t=new THREE.CanvasTexture(canvas);t.colorSpace=THREE.SRGBColorSpace;
    t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t;
  }
  const dust=clayTexture();
  seed=539;
  const mat=(name,color,metalness,roughness,extra={})=>new THREE.MeshStandardMaterial({name,color,metalness,roughness,...extra});
  const brick=mat('Kiln red pressed brick',0xa7543c,.025,.81,{map:dust,vertexColors:true});
  const granite=mat('Warm grey dressed granite',0x998f80,.025,.76,{map:dust,vertexColors:true});
  const mortar=mat('Buff lime mortar',0xb7a58c,.02,.95,{map:dust});
  const lead=mat('Dark folded lead flashing',0x525e67,.64,.44);
  const green=mat('Mill green enamel',0x255052,.43,.37);
  const lip=mat('Rubbed green vane edges',0x558183,.55,.38);
  const iron=mat('Blackened cast iron',0x374449,.67,.48);
  const copper=mat('Bronze fixing bolts',0xc78c48,.72,.37);
  const gasket=mat('Oxidised sleeve interior',0x202f33,.38,.64);
  function put(m,g,tint=[1,1,1]){
    if(m.vertexColors){
      const color=new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count*3),3);
      for(let i=0;i<color.count;i++)color.setXYZ(i,...tint);
      g.setAttribute('color',color);
    }
    if(!bins.has(m))bins.set(m,[]);
    bins.get(m).push(g.index?g.toNonIndexed():g);
  }
  // Intersect a brick footprint with a straight edge in elevation.
  function clip(poly,A,B,C){
    const out=[];
    for(let i=0;i<poly.length;i++){
      const p=poly[i],q=poly[(i+1)%poly.length];
      const f=A*p[0]+B*p[1]+C,h=A*q[0]+B*q[1]+C;
      if(f>=0)out.push(p);
      if(f*h<0){
        const t=f/(f-h);
        out.push([p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])]);
      }
    }
    return out;
  }
  function rect(x,y,w,h){return [[x,y],[x+w,y],[x+w,y+h],[x,y+h]];}
  function face(poly,depth,b){
    const shape=new THREE.Shape(poly.map(([x,y])=>new THREE.Vector2(x,y)));
    return new THREE.ExtrudeGeometry(shape,{depth:depth-2*b,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelSegments:1})
      .translate(0,0,b-depth/2);
  }
  function block(m,poly,thick,b=.0035,tint){
    if(poly.length<3)return;
    let area=0;
    for(let i=0;i<poly.length;i++){
      const p=poly[i],q=poly[(i+1)%poly.length];
      area+=p[0]*q[1]-q[0]*p[1];
    }
    if(Math.abs(area)<.00065)return;
    put(m,face(poly,thick,b),tint);
  }
  function annulus(m,inner,outer,depth,z=0,n=64){
    const shape=new THREE.Shape(),hole=new THREE.Path();
    shape.absarc(0,0,outer,0,tau,false);
    hole.absarc(0,0,inner,0,tau,true);shape.holes.push(hole);
    put(m,new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:n/2}).translate(cx,cy,z-depth/2));
  }
  const wall=new THREE.Shape([[-1.992,.005],[1.954,.005],[-1.992,1.978]].map(p=>new THREE.Vector2(...p)));
  const opening=new THREE.Path();opening.absarc(cx,cy,.357,0,tau,true);wall.holes.push(opening);
  put(mortar,new THREE.ExtrudeGeometry(wall,{depth:.282,bevelEnabled:false,curveSegments:32}).translate(0,0,-.141));

  // Running bond. The reveal is rough-cut behind a separately laid radial brick course.
  for(let row=1;row<16;row++)for(let column=-1;column<16;column++){
    const x=-2+column*.25+(row%2)*.125,y=.125*row;
    const lo=Math.max(-1.9962,x< -1.99?-1.9962:x+.009),hi=Math.min(1.995,x+.241);
    if(hi-lo<.025)continue;
    let poly=clip(rect(lo,y+.009,hi-lo,.107),-.5,-1,.87);
    const dx=(lo+hi)/2-cx,dy=y+.0625-cy,r=Math.hypot(dx,dy);
    if(r<.64)poly=clip(poly,dx/r,dy/r,-(cx*dx+cy*dy)/r-.442);
    const v=.91+rand()*.43,hot=rand()-.5;
    block(brick,poly,.305+.006*rand(),.0038,[v+hot*.1,v+hot*.27,v+hot*.18]);
  }
  // The last stone of the sill dies into the rake. A zinc drip turns down below it.
  for(let i=0;i<8;i++){
    const x=-2+.5*i;
    const p=clip(rect(x+.006,.004,.488,.112),-.5,-1,.88);
    const v=1.06+rand()*.28;
    block(granite,p,.35,.0039,[v,v*.99,v*.94]);
    const cut=x=>1-x*.5;
    const a=x+.008,b=x+.492;
    const cap=clip([[a,cut(a)-.091],[b,cut(b)-.091],[b,cut(b)-.017],[a,cut(a)-.017]],0,1,-.005);
    block(granite,cap,.35,.0038,[v*1.21,v*1.19,v*1.14]);
    if(i>0){
      const rib=new THREE.BoxGeometry(.02,.012,.349).rotateZ(-Math.atan(.5)).translate(x-.004,cut(x)-.008,0);
      put(iron,rib);
    }
  }
  block(lead,[[-2,1.878],[1.756,0],[1.817,0],[-2,1.9085]],.328,0);
  block(lead,[[-2,1.978],[1.956,0],[2,0],[-2,2]],.346,0);
  // Soldier-brick ring, granite keys and a shadowed rebate for the vent sleeve.
  annulus(mortar,.351,.507,.315);
  const polar=(angle,r)=>[cx+r*cos(angle),cy+r*sin(angle)];
  for(let i=0;i<24;i++){
    const a=i*tau/24,b=tau/48-.019,key=i%6===0,R=key?.527:.499;
    const p=[polar(a-b,.37),polar(a-b,R),polar(a,R+.002),polar(a+b,R),polar(a+b,.37),polar(a,.37)];
    const v=.88+rand()*.37;
    block(key?granite:brick,p,key?.35:.333,.0035,key?[1.52,1.46,1.35]:[v*1.05,v*.79,v*.75]);
  }
  annulus(gasket,.317,.364,.296);
  function cylinder(m,r,h,x,y,z,n=16){
    put(m,new THREE.CylinderGeometry(r,r,h,n).rotateX(PI/2).translate(x,y,z));
  }
  function roundRing(m,r,t,z,n=48){
    put(m,new THREE.TorusGeometry(r,t,6,n).translate(cx,cy,z));
  }
  for(const side of [-1,1]){
    annulus(green,.315,.377,.028,side*.153);
    roundRing(lip,.371,.0064,side*.166);
    roundRing(green,.321,.009,side*.166);
    for(let i=0;i<12;i++){
      const [x,y]=polar(tau*i/12+PI/12,.348);
      cylinder(copper,.0085,.0058,x,y,.169*side,8);
    }
    // Formed louvres are pitched outwards on both faces. No blanking disc.
    for(let i=-4;i<=4;i++){
      const y=i*.068;
      const width=Math.sqrt(.322**2-y*y)*2;
      put(green,new THREE.BoxGeometry(width,.012,.115).rotateX(side*.669).translate(cx,cy+y,side*.074));
      const edge=Math.sqrt(.321**2-(y-.036)**2);
      put(lip,new THREE.CylinderGeometry(.0063,.0063,edge*2,8).rotateZ(PI/2).translate(cx,cy+y-.035,side*.119));
    }
    blockOnSide(side);
  }
  function blockOnSide(s){
    const bar=face(rect(cx-.014,cy-.309,.028,.618),.024,.0038);
    put(green,bar.translate(0,0,s*.136));
    for(const y of [-.276,0,.276])cylinder(copper,.0075,.005,cx,cy+y,s*.15,8);
    // Through-tie pattress plates keep the long gable leaf tied to the truss.
    for(const [x,y] of [[-1.728,1.52],[.386,.388]]){
      const plate=[[-.028,-.126],[.028,-.126],[.022,-.047],[.047,-.022],[.126,-.028],[.126,.028],[.047,.022],[.022,.047],[.028,.126],[-.028,.126],[-.022,.047],[-.047,.022],[-.126,.028],[-.126,-.028],[-.047,-.022],[-.022,-.047]];
      put(iron,face(plate,.013,.003).rotateZ(PI/4).translate(x,y,s*.159));
      cylinder(lead,.048,.005,x,y,s*.166,20);
      put(iron,new THREE.TorusGeometry(.041,.004,6,20).translate(x,y,s*.169));
      cylinder(copper,.029,.006,x,y,s*.171,6);
      cylinder(iron,.014,.003,x,y,s*.1735,12);
      for(const offX of [-.072,.072])for(const offY of [-.072,.072]){
        cylinder(lead,.012,.005,x+offX,y+offY,s*.167,12);
        cylinder(iron,.006,.005,x+offX,y+offY,s*.171,8);
      }
    }
  }
  for(const [material,batch] of bins){
    const g=mergeGeometries(batch),p=g.attributes.position,a=V(),b=V(),c=V(),index=[];
    for(let i=0;i<p.count;i+=3){
      a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1);c.fromBufferAttribute(p,i+2);
      if(b.sub(a).cross(c.sub(a)).lengthSq()>1e-21)index.push(i,i+1,i+2);
    }
    g.setIndex(index);
    const mesh=new THREE.Mesh(g.toNonIndexed(),material);mesh.name=material.name;root.add(mesh);
  }
  return root;
}
