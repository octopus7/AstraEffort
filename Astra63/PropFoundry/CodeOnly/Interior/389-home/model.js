import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// 마른 나무 선반 • freestanding seasoned pine shelves.
// 1.20 m across. Center the feet at y=0, with the open face toward +Z.
export const view=[.68,.46,1.09];

// Slow-grown pine with pale sapwood, oval knots and occasional drying checks.
// The texture is periodic across the board, and the grain follows the cut.
function seasonedWood(end){
  const {sin,cos,hypot,PI,exp}=Math;
  const n=256,m=end?256:512,bytes=new Uint8Array(4*n*m);
  const knots=[[.22,.28,.053,.034],[.69,.66,.073,.038],[.31,.89,.027,.026]];
  for(let j=0;j<m;j++) for(let i=0;i<n;i++){
    const x=i/n,y=j/m,a=2*PI*x,b=2*PI*y;
    let value;
    if(end){
      const radius=hypot(x-.36,y-.58);
      const ring=sin(132*radius+sin(a*3)*.38+.66*sin(b*1.4+a));
      value=.848-.167*Math.max(0,ring)**5+.043*sin(radius*43)+.032*cos(17*b+a);
    }else{
      let s=a+.097*sin(b+3*a)+.084*sin(2*b+a)+.022*sin(b*5-a*2);
      let dark=0,wear=0;
      for(const [u,v,h,w] of knots){
        const du=(x-u)/h,dv=(y-v)/w;
        if(Math.abs(du)>4||Math.abs(dv)>6) continue;
        const r=hypot(du+.13*sin(3*dv),dv);
        s-=du*1.7*h*exp(-.33*r*r);
        dark+=.32*exp(-3*r*r)+.17*exp(-((r-.87)**2)*54)+.081*exp(-((r-1.33)**2)*19);
        wear+=.087*exp(-((r-1.11)**2)*47);
        const trace=du+.067*sin(8*dv)+.12*sin(1.83*dv);
        dark+=.27*exp(-trace*trace*98)*Math.max(0,1-Math.abs(dv)*.19);
      }
      const phase=21*s+sin(3*s-b)+.71*sin(5*s+2*b)+.35*sin(7*s+b)+.14*cos(7*b+s);
      const grain=sin(phase);
      const fine=sin(63*s+sin(9*s-b)+.5*sin(6*b));
      const wave=.048*sin(4*s+sin(3*b))+.044*sin(2*s+cos(b))+.019*sin(9*s+sin(3*b));
      const line=.115*Math.max(0,grain)**6+.049*Math.max(0,fine)**4;
      const thread=.029*cos(89*s+cos(8*b))+.014*sin(121*s+sin(6*b));
      value=.857+wave-line+thread-dark+wear+.03*cos(phase);
    }
    const k=4*(i+n*j);
    bytes[k]=Math.max(0,Math.min(255,245*value+14));
    bytes[k+1]=Math.max(0,Math.min(255,260*value-4));
    bytes[k+2]=Math.max(0,Math.min(255,268*value-12));
    bytes[k+3]=255;
  }
  const t=new THREE.DataTexture(bytes,n,m,THREE.RGBAFormat);
  t.name=end?'Pine growth rings':'Seasoned dry pine grain';
  t.wrapS=t.wrapT=THREE.RepeatWrapping;
  t.colorSpace=THREE.SRGBColorSpace;
  t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;
  t.generateMipmaps=true;t.needsUpdate=true;
  return t;
}

export function createProp() {
  const shelf=new THREE.Group();
  shelf.name='마른 나무 선반';
  const V=(x,y,z)=>new THREE.Vector3(x,y,z),C=c=>new THREE.Color(c);
  const X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1);
  const q=(axis,angle)=>new THREE.Quaternion().setFromAxisAngle(axis,angle);
  const batches=[];
  function finish(name,m,r,t=null){
    const mat=new THREE.MeshStandardMaterial({name,metalness:m,roughness:r,map:t,vertexColors:true});
    const b={mat,pos:[],norm:[],uv:[],col:[]};
    batches.push(b);
    return b;
  }
  const grain=finish('Sun-bleached pine boards',.02,.76,seasonedWood(false));
  const ends=finish('Sawn end grain and dry oak wedges',.02,.81,seasonedWood(true));
  const iron=finish('Dark blued iron straps',.64,.51);
  const pins=finish('Old forged nail heads',.68,.36);
  let seed=38922;
  const rand=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;};
  // The local grain direction is supplied independently for each board and each diagonal.
  function piece(geometry,material,color,c,rotation=null,along=X) {
    let g=geometry.index?geometry.toNonIndexed():geometry;
    const p=g.attributes.position,n=g.attributes.normal;
    const uo=rand(),vo=rand();
    const A=along.clone();
    const B=Math.abs(A.dot(Y))>.9?X:Y;
    const D=A.clone().cross(B).normalize();
    const base=C(color),N=new THREE.Vector3(),P=new THREE.Vector3();
    for(let i=0;i<p.count;i++){
      P.fromBufferAttribute(p,i);N.fromBufferAttribute(n,i);
      const end=material===grain&&Math.abs(N.dot(A))>.93;
      const m=end?ends:material;
      let u,v,f=1;
      if(end){
        u=.43+P.dot(B)/.42;
        v=.52+P.dot(D)/.43;
        f=.88;
      }else{
        const across=Math.abs(N.dot(B))>Math.abs(N.dot(D))?P.dot(D):P.dot(B);
        u=uo+across/.426;v=vo+P.dot(A)/1.33;
      }
      if(rotation){P.applyQuaternion(rotation);N.applyQuaternion(rotation);}
      P.add(c);
      if(material===grain){
        const bevel=1-Math.max(Math.abs(N.x),Math.abs(N.y),Math.abs(N.z));
        f*=.92+.075*N.y+Math.min(.12,bevel*.59);
        f*=.89+.11*Math.min(1,P.y*4.2);
        f*=.92+.08*(P.z+.24)/.47;
      }
      m.pos.push(P.x,P.y,P.z);m.norm.push(N.x,N.y,N.z);m.uv.push(u,v);
      m.col.push(base.r*f,base.g*f,base.b*f);
    }
  }
  function block(m,color,c,d,r,rotation,along=X) {
    piece(new RoundedBoxGeometry(...d,1,r),m,color,c,rotation,along);
  }
  function profile(path,m,color,c,depth,bevel,rotation,along=X) {
    const g=new THREE.ExtrudeGeometry(path,{depth:depth-2*bevel,bevelEnabled:true,bevelSize:bevel,
      bevelThickness:bevel,bevelSegments:2,curveSegments:5});
    g.translate(0,0,-depth/2+bevel);
    piece(g,m,color,c,rotation,along);
  }
  function polygon(points){
    const path=new THREE.Shape(points.map(([a,b])=>new THREE.Vector2(a,b)));
    path.closePath();return path;
  }
  function disc(m,color,c,axis,r,len,n=8,end=.83){
    piece(new THREE.CylinderGeometry(r*end,r,len,n),m,color,c,
      new THREE.Quaternion().setFromUnitVectors(Y,axis),Y);
  }
  function nail(c,axis,r=.012){
    disc(iron,0x43362e,c,axis,r*1.26,.003,8,.94);
    disc(pins,0x918977,c.clone().addScaledVector(axis,.004),axis,r,.007,7,.71);
  }
  function plug(c,axis,r=.015){
    disc(ends,0x64402b,c,axis,r*1.29,.004,12,.97);
    disc(ends,0xc2915e,c.clone().addScaledVector(axis,.004),axis,r,.01,10,.86);
  }
  const levels=[.157,.531,.889,1.238];
  const boardColors=[0xdeab6c,0xdca264,0xdaac70,0xe8bc81];
  // Paired boards on every tier, slightly varying waney edges on the long faces.
  for(let i=0;i<levels.length;i++){
    const h=levels[i];
    for(const front of [false,true]){
      const z=front?.091:-.094;
      const w=front?.092:.086;
      const left=rand()*.14-.4,right=rand()*.14+.13;
      const edge=[[-.524,-w+.011],[-.508,-w],[left,-w+.002],[.091,-w+.001],
        [right,-w],[.511,-w+.001],[.524,-w+.011],[.524,w-.008],[.511,w],
        [.277,w-.003],[.246,w-.006],[.233,w-.001],[.02,w],[left,w-.002],
        [-.505,w],[-.524,w-.013]];
      profile(polygon(edge),grain,front?boardColors[i]:0xd09a62,V(0,h,z),.049,.0055,q(X,Math.PI/2));
    }
    // Slim retaining lip along the back and two housed ledgers.
    if(i<3) block(grain,0xa46740,V(0,h+.049,-.17),[1.043,.061,.032],.0048);
    for(const sign of [-1,1]) {
      block(grain,0x99643c,V(.498*sign,h-.041,-.002),[.052,.042,.343],.006,null,Z);
    }
  }
  // Stiles cut from two wide boards. The lower arch leaves two solid feet.
  function sideBoard(){
    const p=new THREE.Shape();
    p.moveTo(-.199,.007);p.lineTo(-.114,.007);p.lineTo(-.105,.044);
    p.bezierCurveTo(-.088,.099,.082,.09,.106,.039);
    p.lineTo(.118,.007);p.lineTo(.198,.007);
    p.lineTo(.193,.107);p.lineTo(.191,.377);p.lineTo(.194,.58);p.lineTo(.19,.954);
    p.lineTo(.188,1.267);p.lineTo(.187,1.338);
    p.bezierCurveTo(.181,1.409,.158,1.437,.095,1.449);
    p.bezierCurveTo(.005,1.466,-.101,1.448,-.148,1.401);
    p.bezierCurveTo(-.198,1.359,-.19,1.327,-.191,1.244);
    p.lineTo(-.194,1.069);p.lineTo(-.193,.673);p.lineTo(-.195,.48);
    p.lineTo(-.193,.328);p.lineTo(-.196,.096);p.closePath();
    const hand=new THREE.Path();
    hand.moveTo(-.076,1.33);hand.lineTo(.075,1.33);
    hand.bezierCurveTo(.135,1.33,.135,1.416,.075,1.416);
    hand.lineTo(-.076,1.416);
    hand.bezierCurveTo(-.137,1.416,-.137,1.33,-.076,1.33);
    hand.closePath();p.holes.push(hand);return p;
  }
  for(const sign of [-1,1]){
    const N=V(sign,0,0);
    profile(sideBoard(),grain,sign>0?0xd9a267:0xd6a16c,V(sign*.544,0,0),
      .058,.007,q(Y,Math.PI/2),Y);
    for(const i of [0,1,2,3]){
      const y=levels[i];
      for(const z of [-.098,.094]){
        // Through tenons with split dark wedges driven into their ends.
        block(grain,0x72432c,V(sign*.572,y,z),[.01,.058,.09],.004);
        block(grain,0xe6b574,V(sign*.58,y,z),[.037,.044,.077],.004);
        block(grain,0x75422c,V(sign*.598,y,z),[.004,.035,.009],.001,q(X,.1),Y);
      }
      if(i===1||i===2){
        plug(V(sign*.573,y-.04,-.014),N,.0125);
      }
    }
    // Bent blacksmith's straps protect the high-wear corners. Keep the usable
    // surface free, with the straps and nails concentrated at the ends.
    for(const i of [0,3]){
      const y=levels[i]-.006;
      const z=i===0?.202:.1975;
      const turn=q(Y,Math.PI/2);
      const tab=polygon([[-.049,-.022],[.001,-.022],[.014,-.012],[.017,0],[.014,.016],
        [.001,.023],[-.049,.023]]);
      profile(tab,iron,0x545158,V(sign*.575,y,z-.049),.008,.002,turn);
      block(iron,0x59575a,V(sign*.544,y,z),[.066,.051,.008],.0027);
      nail(V(sign*.58,y,.165),N);
      nail(V(sign*.544,y,z+.004),Z);
    }
    for(const y of [.318,1.105]) {
      plug(V(sign*.544,y,.20),Z,.011);
    }
  }
  // A relieved lower apron casts a shallow overhang between the front feet.
  const apron=new THREE.Shape();
  apron.moveTo(-.514,.133);apron.lineTo(.514,.133);apron.lineTo(.514,.061);
  apron.lineTo(.457,.061);apron.quadraticCurveTo(.441,.094,.383,.095);
  apron.bezierCurveTo(.196,.1,-.196,.1,-.383,.095);
  apron.quadraticCurveTo(-.441,.094,-.457,.061);apron.lineTo(-.514,.061);apron.closePath();
  profile(apron,grain,0xae7145,V(0,0,.158),.036,.0045);
  for(const s of [-1,1]) plug(V(s*.467,.106,.177),Z,.009);

  // Crossed oak stays are housed at the center and pinned through to the back rails.
  const span=1.018, height=1.061;
  for(const sign of [-1,1]){
    const angle=sign*Math.atan2(height,span);
    const z=sign>0?-.213:-.234;
    const len=Math.hypot(span,height)+.05;
    block(grain,sign>0?0x9b6039:0xad7246,V(0,.698,z),[len,.066,.024],.004,q(Z,angle));
    for(const s of [-1,1]) {
      const pos=V(s*span/2,.698+s*sign*height/2,z-.012);
      nail(pos,V(0,0,-1),.014);
    }
  }
  block(grain,0x996238,V(0,.143,-.193),[1.104,.084,.031],.004);
  block(grain,0xb1794a,V(0,1.228,-.193),[1.104,.078,.031],.004);
  for(const x of [-.522,.522]){
    block(grain,0x855737,V(x,x>0?.159:1.238,-.217),[.081,.071,.023],.003);
  }
  nail(V(0,.698,-.247),V(0,0,-1),.019);
  nail(V(0,.698,-.201),Z,.016);
  // Raised crest of the rear lip keeps the upper tier useful as an open tray.
  const crest=new THREE.Shape();
  crest.moveTo(-.513,1.26);crest.lineTo(.513,1.26);crest.lineTo(.513,1.361);
  crest.bezierCurveTo(.34,1.342,.244,1.389,0,1.391);
  crest.bezierCurveTo(-.25,1.393,-.34,1.345,-.513,1.361);
  crest.closePath();
  profile(crest,grain,0xc18a50,V(0,0,-.17),.034,.004);
  for(const sx of [-1,1]) for(const x of [.468,.381]) plug(V(sx*x,1.325,-.1528),Z,.01);

  for(const {mat,pos,norm,uv,col} of batches){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('normal',new THREE.Float32BufferAttribute(norm,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
    const mesh=new THREE.Mesh(g,mat);mesh.name=mat.name;shelf.add(mesh);
  }
  return shelf;
}
