import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Pressed tin ceiling under a 4 x 4 m deck. Snap on the XZ grid at y=0
// (walking face). Fascia ends flush at +/-2 m. Stamped sheet faces down.
export const view=[.37,-1.02,.72];
const tau=2*Math.PI;

function seeded(n){
  return ()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296);
}
function finish(name,grain){
  if(typeof document==='undefined')return null;
  const rnd=seeded(grain?773:148);
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=768;
  const c=canvas.getContext('2d');
  c.fillStyle=grain?'#f1dcc2':'#faf7ed';
  c.fillRect(0,0,768,768);
  if(grain){
    for(let i=0;i<1300;i++){
      const y=rnd()*768,x=rnd()*968-200;
      c.strokeStyle=i%3?'rgba(125,70,41,.24)':'rgba(255,245,214,.58)';
      c.lineWidth=rnd()**2*2.5+.5;
      c.beginPath(); c.moveTo(x,y);
      c.bezierCurveTo(x+43,y+rnd()*10,x+124,y-4,x+130+rnd()*130,y+1);
      c.stroke();
    }
  }else{
    for(let i=0;i<94;i++){
      const x=rnd()*768,y=rnd()*768,r=3+rnd()*43;
      const d=c.createRadialGradient(x,y,0,x,y,r);
      d.addColorStop(0,'rgba(105,74,47,.14)');d.addColorStop(1,'rgba(110,95,68,0)');
      c.fillStyle=d;c.fillRect(x-r,y-r,2*r,2*r);
    }
    for(let i=0;i<6800;i++){
      const x=rnd()*768,y=rnd()*768;
      c.fillStyle=i%4?'rgba(87,74,51,.13)':'rgba(255,255,237,.7)';
      c.fillRect(x,y,1+rnd()**4*6,rnd()*2);
    }
  }
  const t=new THREE.CanvasTexture(canvas);
  t.name=name;
  t.wrapS=t.wrapT=THREE.RepeatWrapping;
  t.anisotropy=4;
  t.colorSpace=THREE.SRGBColorSpace;
  return t;
}

export function createProp(){
  const root=new THREE.Group();
  root.name='Pressed tin ceiling | rosette pattern';
  const rand=seeded(884);
  function surface(name,color,roughness,metalness,extra={}){
    const m=new THREE.MeshStandardMaterial({color,roughness,metalness,...extra});
    m.name=name;return m;
  }
  const oak=surface('Joists and pine subfloor',0xffffff,.86,0,
    {map:finish('Saw cuts in pale pine',true),vertexColors:true});
  const sheet=surface('Celadon milk paint over pressed tin',0xffffff,.36,.39,
    {map:finish('Oxidised flecks and faded stipple',false),vertexColors:true});
  const metal=surface('Antiqued gold size on raised seams',0xffffff,.31,.52,{vertexColors:true});
  const deck=[];
  function timber(x,y,z,w,h,d,colour){
    const b=new THREE.BoxGeometry(w,h,d);
    const p=b.attributes.position,normal=b.attributes.normal,uv=b.attributes.uv;
    const tint=new THREE.Color(colour).multiplyScalar(.88+rand()*.19);
    const rgb=[],off=rand();
    for(let i=0;i<p.count;i++){
      const end=Math.abs(normal.getX(i))>.8,top=Math.abs(normal.getY(i))>.8;
      uv.setXY(i,(end?p.getZ(i):p.getX(i))*.41+off,(top?p.getZ(i):p.getY(i))*1.7+off);
      const t=end?.72:1;
      rgb.push(tint.r*t,tint.g*t,tint.b*t);
    }
    b.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
    b.translate(x,y,z);
    deck.push(b);
  }
  timber(0,-.032,0,4,.01,4,0x6b4a31);
  for(let i=0;i<16;i++)timber(0,-.014,-1.875+i*.25,4,.028,.247,0xc68954);
  for(let k=0;k<=8;k++){
    const z=k*.5-2;
    const half=k===0||k===8;
    timber(0,-.1015,half?z*.988:z,3.908,.129,half?.048:.096,0x97643f);
  }
  for(const x of [-1.977,1.977])timber(x,-.1015,0,.046,.129,4,0x815137);
  timber(0,-.17,0,4,.008,4,0x394d47);
  const framing=new THREE.Mesh(mergeGeometries(deck),oak);
  framing.name='Decking, joists and boarding';
  root.add(framing);

  function stock(){return {p:[],uv:[],col:[],idx:[]}}
  const tin=stock(),gold=stock();
  let ox,oz,shade;
  function vert(b,x,z,h,colour,light=1){
    const c=new THREE.Color(colour).multiplyScalar(light*shade);
    const X=x+ox,Z=z+oz;
    b.p.push(X,-.174-h,Z);
    b.uv.push(X*.64+.2,Z*.64-.17);
    b.col.push(c.r,c.g,c.b);
  }
  // Each stamp runs from the outer skirt toward the centre. The rolled edges
  // and the bottom of each groove are different colours of the same metal.
  function press(b,outline,steps,cap=false,x=0,z=0){
    const n=outline.length;
    let start=b.p.length/3;
    for(let j=0;j<steps.length;j++){
      const [r,h,colour]=steps[j];
      for(const [u,v] of outline)vert(b,x+u*r,z+v*r,h,colour);
      if(j){
        for(let k=0;k<n;k++){
          const i=start+(j-1)*n+k,l=start+(j-1)*n+(k+1)%n;
          b.idx.push(i,l,i+n,l,l+n,i+n);
        }
      }
    }
    if(cap){
      const [,h,c]=steps.at(-1);
      const center=b.p.length/3;
      vert(b,x,z,h,c);
      start+=n*(steps.length-1);
      for(let i=0;i<n;i++)b.idx.push(start+i,start+(i+1)%n,center);
    }
  }
  function regular(n,phase=0){
    return Array.from({length:n},(_,i)=>[Math.cos(i*tau/n+phase),Math.sin(i*tau/n+phase)]);
  }
  function clipped(b){
    return [[1,b],[b,1],[-b,1],[-1,b],[-1,-b],[-b,-1],[b,-1],[1,-b]];
  }
  function leaf(a,r,length,width,large,base){
    const cosine=Math.cos(a),sine=Math.sin(a);
    // A folded spine and two tapering side lobes, worked out of the sheet.
    const outline=[[1,0],[.51,.73],[-.08,1],[-.64,.66],[-1,0],
      [-.64,-.66],[-.08,-1],[.51,-.73]];
    const shape=outline.map(([x,z])=>[x*length*cosine-z*width*sine,
      x*length*sine+z*width*cosine]);
    const x=r*cosine,z=r*sine;
    press(tin,shape,[[1,base,0x304f49],[.85,base+.007,large?0xd5d3ab:0x93c2b2],
      [.37,base+.022,large?0xffefd0:0xebf1d6]],true,x,z);
    const spine=[[length*.69,0],[0,width*.13],[-length*.68,0],[0,-width*.13]]
      .map(([u,v])=>[u*cosine-v*sine,u*sine+v*cosine]);
    press(gold,spine,[[1,base+.016,0x9d7146],[.58,base+.028,0xffdc8d]],true,x,z);
  }
  const square=clipped(.955),octagon=clipped(Math.SQRT2-1);
  const petals=regular(16),stud=regular(8,Math.PI/8);
  for(let row=0;row<4;row++)for(let col=0;col<4;col++){
    ox=col-1.5; oz=row-1.5; shade=.946+rand()*.096;
    press(tin,square,[[.499,.0005,0x456559],[.493,.007,0xc3c9ac],[.48,.007,0x91ab9d],
      [.473,.016,0xf7edd3],[.46,.019,0xf1e5c7],[.45,.012,0x8a9f8b],
      [.442,.005,0x4b7168],[.429,.006,0x93b6a6]],true);
    press(gold,square,[[.49,.008,0x7b6245],[.483,.015,0xf6c272],[.477,.012,0xcea062]]);
    press(tin,octagon,[[.419,.006,0x5d7867],[.41,.017,0xa1baa7],[.394,.023,0xe9e0bc],
      [.38,.023,0xffeed1],[.372,.014,0x668a7d],[.36,.013,0x345f58],
      [.346,.01,0x477369],[.26,.01,0x61887e]],true);
    press(gold,octagon,[[.387,.024,0x93663c],[.379,.029,0xffd68b],[.371,.019,0xb9874e]]);
    for(let j=0;j<8;j++)leaf(j*tau/8,j%2?.18:.204,j%2?.118:.141,
      j%2?.058:.076,j%2===0,.0103);
    for(let q=0;q<4;q++){
      const a=tau*(q+.5)/4;
      const x=.65*Math.cos(a),z=.65*Math.sin(a);
      leaf(a,.493,.084,.051,false,.0063);
      press(gold,stud,[[.016,.016,0x6f5735],[.011,.022,0xe1bc76]],true,x,z);
    }
    press(tin,petals,[[.113,.011,0x365d57],[.102,.026,0xd4d6bb],
      [.093,.035,0xffe6ba],[.08,.034,0x799586],[.071,.03,0x4c6656]],true);
    press(gold,petals,[[.068,.0305,0x805937],[.057,.042,0xda9d53],[.03,.05,0xffe298]],true);
    for(let q=0;q<8;q++){
      const a=tau*q/8+tau/16;
      press(tin,stud,[[.018,.0104,0x30564e],[.012,.017,0xf1ebbd]],true,
        .315*Math.cos(a),.315*Math.sin(a));
    }
  }
  for(const [b,m] of [[tin,sheet],[gold,metal]]){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(b.col,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
    g.setIndex(b.idx);g.computeVertexNormals();
    const panels=new THREE.Mesh(g,m);
    panels.name=m===sheet?'Sixteen one metre stamped panels':'Beaded seams, leaf veins and bosses';
    root.add(panels);
  }
  return root;
}
