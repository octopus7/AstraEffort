import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// 4 m factory bay along X, from -2 to +2. Set on y=0 at the wall centreline.
// Full height 4 m. Both exposed faces fit within z=+/-0.175 m. Street is +Z.
export const view=[.49,.255,1];

export function createProp(){
  const root=new THREE.Group();root.name='Riveted mill wall with bonded brick infill';
  let seed=543;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const pi=Math.PI;
  const finish=(name,color,metalness,roughness)=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  const clay=finish('Weathered red kiln brick',0xa7543c,.015,.85);clay.vertexColors=true;
  const lime=finish('Warm sand and lime joints',0xbca891,0,.98);
  const granite=finish('Bush hammered warm granite',0x998f80,.02,.82);
  const granite2=finish('Worn granite edge',0xb1a28b,.03,.75);
  const teal=finish('Deep teal lead paint',0x255052,.46,.39);
  const raised=finish('Worn rolled steel flanges',0x386967,.45,.37);
  const dark=finish('Blued steel in the joints',0x233a3d,.52,.49);
  const plate=finish('Teal lap plates',0x32605e,.42,.42);
  const bolt=finish('Steel rivets with rubbed heads',0x83928a,.59,.38);
  const rust=finish('Weathered red oxide primer',0x894930,.34,.62);
  // Grime runs downwards over multiple courses. All masonry shares one projection.
  function patina(iron){
    const c=document.createElement('canvas');c.width=c.height=1024;
    const g=c.getContext('2d');
    g.fillStyle=iron?'#f5f6f5':'#ffffff';g.fillRect(0,0,1024,1024);
    for(let i=0;i<1100;i++){
      const x=random()*1024,y=random()*1024;
      g.fillStyle=iron?'rgba(40,29,19,.025)':'rgba(77,34,16,.045)';
      g.fillRect(x,y,random()*30,random()*42);
    }
    for(let i=0;i<33000;i++){
      const x=1024*random(),y=1024*random(),s=.4+random()*1.9;
      g.fillStyle=i%2?'rgba(49,32,22,.24)':'rgba(218,206,165,.32)';
      g.fillRect(x,y,s,s*.69);
    }
    const drip=(x,y,w,h,strength)=>{
      const grad=g.createLinearGradient(0,y,0,y+h);
      grad.addColorStop(0,'rgba(91,47,26,'+strength+')');
      grad.addColorStop(1,'rgba(93,46,17,0)');g.fillStyle=grad;g.fillRect(x,y,w,h);
    };
    for(let i=0;i<94;i++){
      const x=114+random()*796;
      drip(x,126,random()*15,random()*96,.15);
      drip(x,504+Math.abs(x-512),random()*10,random()*73,.17);
    }
    for(let i=0;i<150;i++)drip(1024*random(),1024*random(),1+random()*4,random()*62,.17);
    const falloff=g.createLinearGradient(0,0,0,1024);
    falloff.addColorStop(0,'rgba(53,45,27,.14)');
    falloff.addColorStop(.16,'rgba(53,45,27,0)');
    falloff.addColorStop(.76,'rgba(46,39,30,0)');
    falloff.addColorStop(1,'rgba(40,37,25,.35)');
    g.fillStyle=falloff;g.fillRect(0,0,1024,1024);
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
    t.anisotropy=8;return t;
  }
  clay.map=patina(false);
  const rolled=patina(true);for(const m of [teal,raised,plate])m.map=rolled;

  // Bake the fixed members by finish. UVs on the painted faces use the same
  // projection as the courses, including angled braces and shaped gussets.
  const batches=new Map();
  function part(m,g,x,y,z,a=0){
    g.rotateZ(a);g.translate(x,y,z);
    if(m.map){
      const v=g.attributes.position,normal=g.attributes.normal,uv=g.attributes.uv;
      for(let i=0;i<v.count;i++){
        const width=Math.abs(normal.getX(i))>.8?v.getZ(i):v.getX(i);
        const height=Math.abs(normal.getY(i))>.8?v.getZ(i)+2:v.getY(i);
        uv.setXY(i,.5+width*.25,height*.25);
      }
    }
    if(!batches.has(m))batches.set(m,[]);
    batches.get(m).push(g.index?g.toNonIndexed():g);
  }
  const box=(m,x,y,z,w,h,d,r=0,a=0)=>part(m,r?
    new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d),x,y,z,a);
  const faceGeometry=(m,g)=>{
    const o=new THREE.Mesh(g,m);o.name=m.name;root.add(o);
  };
  const pos=[],uv=[],colors=[];
  function brick(x0,x1,y0,y1,weather=1){
    const tone=new THREE.Color().setRGB(1+random()*.27,.91+random()*.22,.92+random()*.25)
      .multiplyScalar(weather*(.78+random()*.43));
    const edge=.003+random()*.0017;
    const inset=.002+random()*.002;
    const z=.124+random()*.003;
    const w0=x0===-2?x0:x0+edge,w1=x1===2?x1:x1-edge;
    const b=y0+edge,t=y1-edge;
    function triangle(a,b,c,rev,plane='z'){
      for(const p of (rev?[a,c,b]:[a,b,c])){
        pos.push(...p);uv.push(.5+(plane==='x'?p[2]:p[0])/4,plane==='y'?.5+p[2]/4:p[1]/4);
        colors.push(tone.r,tone.g,tone.b);
      }
    }
    if(x0===-2||x1===2){
      const x=x0===-2?-2:2;
      const p=[[x,b,-.117],[x,t,-.117],[x,t,.117],[x,b,.117]];
      triangle(p[0],p[1],p[2],x<0,'x');triangle(p[2],p[3],p[0],x<0,'x');
    }
    if(y1===4){
      const p=[[w0,4,-.117],[w0,4,.117],[w1,4,.117],[w1,4,-.117]];
      triangle(p[0],p[1],p[2],false,'y');triangle(p[2],p[3],p[0],false,'y');
    }
    for(const side of [-1,1]){
      const rect=(e,d)=>[[w0+e,b+e,d*side],[w1-e,b+e,d*side],[w1-e,t-e,d*side],[w0+e,t-e,d*side]];
      const base=rect(0,.1165),top=rect(inset,z);
      triangle(top[0],top[1],top[2],side<0);triangle(top[0],top[2],top[3],side<0);
      for(let i=0;i<4;i++){
        const j=(i+1)%4;
        triangle(base[i],base[j],top[j],side<0); triangle(top[j],top[i],base[i],side<0);
      }
    }
  }
  function panel(a,b,lo,hi){
    const end=hi===4?3.998:hi;
    box(lime,(a+b)/2,(lo+end)/2,0,b-a-.002,end-lo,.234);
    for(let row=0;row<Math.round((hi-lo)*8);row++){
      const y=lo+row*.125;
      for(let i=a-(row%2)*.125;i<b;i+=.25){
        brick(Math.max(i,a),Math.min(i+.25,b),y,y+.125,row===0?.83:1);
      }
    }
  }
  panel(-1.5,1.5,.5,3.5);
  for(const s of [-1,1])panel(1.875*s-.125,1.875*s+.125,.25,4);
  box(lime,0,3.874,0,3,.248,.234);
  for(let i=0;i<24;i++)brick(-1.5+i*.125,-1.5+(i+1)*.125,3.75,4);
  const bricks=new THREE.BufferGeometry();
  bricks.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  bricks.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  bricks.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  bricks.computeVertexNormals();faceGeometry(clay,bricks);

  // Stone sill course is cut flush at the boundaries of the repeat.
  box(lime,0,.125,0,4,.25,.287);
  for(let i=0;i<6;i++){
    const a=Math.max(-2,(i-3)*.75),b=Math.min(2,(i-2)*.75);
    box(granite,(a+b)/2,.114,0,b-a-.006,.226,.324,.013);
    box(granite2,(a+b)/2,.231,0,b-a-.006,.038,.344,.009);
  }
  // The rolled members have a continuous web, two flanges and a shadow reveal.
  for(const s of [-1,1]){
    box(dark,s*1.625,2.125,0,.052,3.75,.265);
    box(dark,0,2+s*1.625,0,3,.048,.265);
  }
  function rivet(x,y,s,base=.149,r=.021){
    const g=new THREE.CylinderGeometry(.67*r,r,.009,8,1,true);
    g.rotateX(s*pi/2);part(dark,g,x,y,(base+.0035)*s);
    const head=new THREE.CylinderGeometry(r*.53,r*.76,.008,8,1,true);
    head.rotateX(s*pi/2);part(bolt,head,x,y,(base+.009)*s);
    const cap=new THREE.CircleGeometry(.53*r,8);
    if(s<0)cap.rotateY(pi);part(bolt,cap,x,y,(base+.013)*s);
  }
  for(const s of [-1,1]){
    for(const u of [-1,1]){
      const x=u*1.625,y=2+u*1.625;
      box(teal,x,2.125,s*.134,.25,3.75,.03,.005);
      box(teal,0,y,s*.134,3,.25,.03,.005);
      for(const k of [-1,1]){
        box(raised,x+k*.108,2.125,s*.149,.019,3.747,.009,.003);
        box(raised,0,y+k*.108,s*.149,3,.019,.009,.003);
      }
      for(let j=-4;j<=4;j++){
        rivet(x,2+.28125*j,s,.149,.024);
        rivet(.28125*j,y,s,.149,.024);
      }
      box(plate,x,3.916,s*.152,.245,.121,.016,.005);
      for(const k of [-1,1])rivet(x+.065*k,3.919,s,.16,.019);
      box(dark,x,3.986,0,.245,.028,.263,.004);
    }
    // Paired diagonal flats meet under the central fishplate.
    for(const x of [-1,1])for(const y of [-1,1]){
      const a=Math.atan2(y,x);
      box(teal,x*.823,2+y*.823,s*.14,1.975,.155,.024,.005,a);
      box(raised,x*.823,2+y*.823,s*.151,1.964,.044,.009,.003,a);
      // Clipped corner plates bridge the posts, horizontal members and braces.
      const gusset=new THREE.Shape();
      const points=[[1.159,1.50],[1.159,1.694],[1.695,1.694],[1.695,1.159],[1.5,1.159]];
      for(const [i,p] of points.entries())gusset[i?'lineTo':'moveTo'](x*p[0],y*p[1]);
      gusset.closePath();
      part(plate,new THREE.ExtrudeGeometry(gusset,{depth:.006,bevelThickness:.002,
        bevelSize:.003,bevelSegments:1}),0,2,s*.156-.003);
      for(const [u,v] of [[1.612,1.612],[1.612,1.415],[1.612,1.232],
        [1.415,1.612],[1.232,1.612],[1.404,1.404]])rivet(x*u,2+y*v,s,.161,.025);
      // Worn bands at the seat of each brace.
      box(rust,1.27*x,2+1.27*y,s*.153,.026,.145,.006,.002,a);
    }
    box(plate,0,2,s*.156,.389,.389,.01,.004,pi/4);
    for(const x of [-1,1])for(const y of [-1,1])rivet(.096*x,2+.096*y,s,.161,.027);
    const washer=new THREE.CylinderGeometry(.065,.069,.009,16);washer.rotateX(s*pi/2);
    part(dark,washer,0,2,.164*s);
    const fastener=new THREE.CylinderGeometry(.045,.049,.009,6);fastener.rotateX(s*pi/2);
    part(bolt,fastener,0,2,.1705*s);
  }
  for(const [m,parts] of batches)faceGeometry(m,mergeGeometries(parts));
  return root;
}
