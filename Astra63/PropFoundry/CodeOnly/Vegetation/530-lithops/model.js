import * as THREE from 'three';

// 리톱스 다육식물 군락 · nine living stones. Dimensions below are in millimetres.
export const view = [.32,1.21,1];

const v=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const Y=v(0,1), TAU=Math.PI*2;
const {sin,cos}=Math;
const C=n=>new THREE.Color(n);
const offset=(p,a,t,b=Y,u=0,c=Y,w=0)=>p.clone().addScaledVector(a,t).addScaledVector(b,u).addScaledVector(c,w);
const spin=(a,b,t)=>a.clone().multiplyScalar(cos(t)).addScaledVector(b,sin(t));

class Skin {
  p=[]; c=[]; uv=[]; flex=[]; index=[];
  add(p,colour,u,w,wind) {
    this.p.push(...p.toArray());
    this.c.push(...colour.toArray());
    this.uv.push(u,w);
    this.flex.push(wind);
    return this.flex.length-1;
  }
  tri(a,b,c,flip=false) {
    this.index.push(a,flip?c:b,flip?b:c);
  }
  link(a,b,wrap=true,flip=false) {
    for(let i=0;i<a.length-(wrap?0:1);i++){
      const j=(i+1)%a.length;
      this.tri(a[i],b[i],b[j],flip);
      this.tri(a[i],b[j],a[j],flip);
    }
  }
  deliver(group,name,roughness,map=null){
    const geo=new THREE.BufferGeometry();
    for(const [key,data,size] of [['position',this.p,3],['color',this.c,3],['uv',this.uv,2],
      ['windWeight',this.flex,1]])geo.setAttribute(key,new THREE.Float32BufferAttribute(data,size));
    geo.setIndex(this.index);geo.computeVertexNormals();
    const mat=new THREE.MeshStandardMaterial({map,vertexColors:true,roughness,side:THREE.DoubleSide});
    const mesh=new THREE.Mesh(geo,mat);
    mesh.name=mat.name=name;
    group.add(mesh);
  }
}

// Perimeter of one lobe. The straight inner edge meets the other leaf below the cleft.
const rim=[[1,0],[.971,.27],[.87,.526],[.697,.718],[.51,.799],[.329,.815],
  [.185,.77],[.071,.666],[.019,.483],[.002,.243],[0,0],[.004,-.26],
  [.019,-.49],[.085,-.68],[.202,-.77],[.37,-.818],[.533,-.807],[.712,-.707],
  [.881,-.49],[.968,-.254]];

// One small hand-painted window per leaf. Pale opaque islands retain a network of
// branching translucent channels in between. The remainder is vertex-coloured.
function windows(rng,heads){
  const canvas=document.createElement('canvas');
  canvas.width=1000;canvas.height=1024;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#fff';ctx.fillRect(0,0,1000,1024);
  function closed(loop) {
    const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
    ctx.beginPath();
    ctx.moveTo(...mid(loop.at(-1),loop[0]));
    for(let i=0;i<loop.length;i++)
      ctx.quadraticCurveTo(...loop[i],...mid(loop[i],loop[(i+1)%loop.length]));
    ctx.closePath();
  }
  function clip(cell,pt,other) {
    const dx=other[0]-pt[0],dy=other[1]-pt[1];
    const d=(other[0]*other[0]+other[1]*other[1]-pt[0]*pt[0]-pt[1]*pt[1])*.5;
    const plane=p=>p[0]*dx+p[1]*dy-d;
    const out=[];
    for(let i=0;i<cell.length;i++){
      const a=cell[i],b=cell[(i+1)%cell.length],p=plane(a),q=plane(b);
      if(p<0)out.push(a);
      if(p*q<0)out.push([a[0]+(b[0]-a[0])*p/(p-q),a[1]+(b[1]-a[1])*p/(p-q)]);
    }
    return out;
  }
  for(let slot=0;slot<2*heads.length;slot++){
    const type=heads[slot>>1][5];
    const amber=type===1||type===3;
    ctx.save();
    ctx.translate((slot%5)*200,Math.floor(slot/5)*256);
    const edge=rim.map(([x,z])=>{
      const size=.742+rng()*.218;
      return [97+(x-.48)*184*size,128+z*142*size];
    });
    closed(edge);
    ctx.strokeStyle=amber?'#f9c598':'#dfe6a7';
    ctx.lineWidth=7;
    ctx.stroke();
    ctx.clip();
    const wash=ctx.createLinearGradient(26,0,171,42);
    wash.addColorStop(0,amber?'#ba7f69':'#729788');
    wash.addColorStop(.55,amber?'#a96858':'#68968a');
    wash.addColorStop(1,amber?'#db976b':'#9fb87c');
    ctx.fillStyle=wash;ctx.fillRect(0,0,200,256);
    const points=[];
    const pitch=[47,42,37,50,40][type];
    for(let j=0;j<=6;j++)for(let i=0;i<=5;i++)points.push([
      pitch*(i+(j%2?.36:0)+.86*rng()-.38),pitch*(j+.79*rng()-.41)]);
    for(const pt of points){
      if(rng()<(type===2?.28:.10))continue;
      let polygon=[[0,0],[200,0],[200,256],[0,256]];
      for(const other of points)if(other!==pt)polygon=clip(polygon,pt,other);
      if(polygon.length<3)continue;
      const island=[];
      const size=.53+.39*rng();
      for(let i=0;i<polygon.length;i++){
        const [x,y]=polygon[i],[u,w]=polygon[(i+1)%polygon.length];
        island.push([pt[0]+(x-pt[0])*size,pt[1]+(y-pt[1])*size]);
        const d=size*(.49+.74*rng());
        island.push([pt[0]+(.5*(x+u)-pt[0])*d,pt[1]+(.5*(y+w)-pt[1])*d]);
      }
      closed(island);
      ctx.fillStyle=amber?(rng()>.5?'#fbd38f':'#f6dbb2'):(rng()>.42?'#edf4da':'#d0e9b9');
      ctx.strokeStyle=amber?'#e2a371':'#b6cf9c';
      ctx.lineWidth=3.2;ctx.stroke();ctx.fill();
    }
    // Short iron-red veinlets and a few darker, grouped tannin marks.
    ctx.lineJoin='round';ctx.lineCap='round';
    for(let i=0;i<3;i++){
      const x=52+92*rng(),y=50+139*rng(),dx=x>97?-1:1;
      ctx.beginPath();ctx.moveTo(x,y);
      ctx.quadraticCurveTo(x+dx*17,y-18,x+dx*23,y-11);
      ctx.lineTo(x+dx*39,y-16);
      ctx.moveTo(x+dx*13,y-9);ctx.lineTo(x+dx*20,y-25);
      ctx.lineWidth=1.3+1.27*rng();
      ctx.strokeStyle=amber?'#a03c31d9':'#925146c0';ctx.stroke();
      for(let j=0;j<4;j++){
        ctx.beginPath();
        ctx.ellipse(x+22*rng()-8,y+18*rng()-3,1.2+2.8*rng(),1.1+2.5*rng(),rng()*3,0,TAU);
        ctx.fillStyle=amber?'#943530':'#5b5944';ctx.fill();
      }
    }
    ctx.restore();
  }
  const tex=new THREE.CanvasTexture(canvas);
  tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
  return tex;
}

// Cool base, mid-body, shoulder, glazed rim, leaf face, inner fissure.
const palette=[
  [0x433c4b,0x5f8c7b,0x86a563,0xbabc78,0xadbd75,0x635142],
  [0x583849,0x995846,0xbf7854,0xdca170,0xe5996b,0x77372e],
  [0x373447,0x4b787c,0x709a92,0x94b693,0x9abb9f,0x344b52],
  [0x553b46,0xa17e51,0xab9c5d,0xd5b574,0xe0b566,0x704239],
  [0x383948,0x5d8c64,0x86ac58,0xb3c571,0x9cc26b,0x396039]
];

const heads=[
  [-5,-2,23,26,-.41,0],
  [-44,-8,19,22,.81,1],
  [-29,-36,17,24,.17,1],
  [8,-41,20,25,-.55,4],
  [34,-18,18,23,1.24,0],
  [31,19,20,21,-.84,2],
  [-1,34,18,18,.52,3],
  [-30,22,14,16,1.12,1],
  [55,0,10,13,-.37,2]
];

export function createProp(){
  const group=new THREE.Group();group.name='리톱스 다육식물 군락';
  const leaves=new Skin(), petals=new Skin(), pollen=new Skin();
  let seed=530;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function pair([cx,cz,r,h,angle,type],id){
    const U=v(cos(angle),0,sin(angle)),W=v(-sin(angle),0,cos(angle));
    const base=v(cx,0,cz), tilt=rand()*.22-.11;
    const lean=rand()*.111-.053;
    const colours=palette[type].map(C);
    // The pair is fused in its lower third. The top of this neck is visible
    // as a dark crease under the inner lips, particularly on flowering heads.
    let collar;
    for(const [y,rx,rz,k] of [[.014,.43,.45,.12],[.29,.57,.565,.41],[.52,.58,.56,.5],
        [.65,.30,.42,.09],[.68,.115,.07,0]]){
      const ring=[];
      for(let j=0;j<14;j++) {
        const a=j*TAU/14;
        ring.push(leaves.add(offset(base,U,r*(rx*cos(a)+y*lean),W,r*rz*sin(a),Y,h*y),
          colours[0].clone().lerp(colours[1],k),.002,.997,.01*y));
      }
      if(collar)leaves.link(collar,ring);
      if(!collar || y===.68){
        const cap=leaves.add(offset(base,Y,h*y),colours[0],.002,.997,.01*y);
        ring.forEach((a,j)=>leaves.tri(cap,a,ring[(j+1)%14],!!collar));
      }
      collar=ring;
    }
    for(const side of [-1,1]){
      const slot=2*id+(side===1?1:0);
      const wider=.953+.088*rand(),rise=.963+.074*rand();
      const seam=id===0?.093:id===4?.075:.019+rand()*.021;
      const wall=[
        // height, taper, convergence towards the face, lip opening, swatch
        [0,.57,1,0,0],[.19,.723,1,0,0],[.51,.91,1,0,1],
        [.71,.992,1,.25,1],[.835,1,1,.55,2],[.922,.987,1,.92,2],
        [.973,.95,.94,1,3],[.997,.95,.74,1,4],[1.013,.95,.38,1,4]
      ];
      const add=(x,z,taper,t,size,split,pigment)=>{
        const outer=.47+(x-.47)*size;
        const q=side*taper*(outer*wider+seam*split*(1-x)**4*size);
        const l=z*taper*size;
        const wrinkle=.031*sin(7*x+11*z+id)+.017*cos(11*x-7*z);
        const lip=(1-x)**7*size;
        const dx=r*(q+t*lean+.052*l+.026*sin(4*l+id)*t);
        const dz=r*(l+.035*q+.026*sin(3*q)*t);
        const y=h*t*(rise+tilt*q+.024*l+wrinkle*t-.081*lip*split);
        const point=offset(base,U,dx,W,dz,Y,y);
        let tone=colours[pigment].clone();
        tone.lerp(colours[5],Math.min(1,lip*(1.23-.82*split)));
        tone.multiplyScalar((.92+.08*cos(x*19+z*17+id)+.069*sin(x*31-19*z))*
          (1-.51*lip*(1-.78*split)));
        return leaves.add(point,tone,(slot%5*200+9+outer*184)/1000,
          1-(Math.floor(slot/5)*256+128+142*z*size)/1024,.03*t*t);
      };
      let last;
      for(let j=0;j<wall.length;j++){
        const [t,taper,size,split,pigment]=wall[j];
        const row=rim.map(([x,z])=>add(x,z,taper,t,size,split,pigment));
        if(last)leaves.link(last,row,true,side<0);
        else {
          const center=add(.47,0,.57,0,0,0,0);
          row.forEach((a,i)=>leaves.tri(center,a,row[(i+1)%row.length],side<0));
        }
        last=row;
      }
      const cap=add(.47,0,.97,1.018,0,1,4);
      last.forEach((a,i)=>leaves.tri(cap,a,last[(i+1)%last.length],side>0));
    }
  }
  heads.forEach(pair);

  function daisy(center,normal,R,closed){
    const axis=normal.normalize();
    const a=axis.clone().cross(v(0,0,1)).normalize(),b=a.clone().cross(axis);
    function circle(p,r,n,tone,weight){
      return Array.from({length:n},(_,i)=>{
        const angle=i*TAU/n;
        return pollen.add(offset(p,spin(a,b,angle),r),C(tone),.5+.5*cos(angle),.5+.5*sin(angle),weight);
      });
    }
    let prev;
    for(const [y,r,c,w] of [[-12,1.9,0x55613a,0],[-5,2.48,0x7e9939,.06],[-1,3.53,0x92a442,.13],
      [.31,3.61,0xaf6412,.21],[1.11,2.8,0xbe6509,.23],[1.57,.17,0xef921a,.24]]){
      const row=circle(offset(center,axis,y),r,14,c,w);
      if(prev)pollen.link(prev,row);
      prev=row;
    }
    for(let layer=0;layer<(closed?1:2);layer++){
      const count=closed?13:layer?16:21;
      for(let i=0;i<count;i++){
        const angle=TAU*(i+.23*rand()+.5*layer)/count;
        const ray=spin(a,b,angle),tangent=spin(a,b,angle+Math.PI*.5);
        const length=(.827+.226*rand())*(1-.28*layer);
        const pitch=.035+rand()*.294+layer*.196;
        const curl=.18*rand()-.086;
        const width=.071+rand()*.033;
        let last;
        for(const [k,t,w,col] of [[0,0,.17,0xb44705],[1,.19,.54,0xe27709],[2,.55,.94,0xffae0b],
          [3,.854,1,0xffcd31],[4,1,.41,0xffea74]]){
          const row=[];
          for(let j=-1;j<=1;j++){
            const f=t*(1-.039*j*j);
            const q=length*f;
            const span=closed?.156+.154*Math.sin(f*Math.PI)-.086*q:.145+.88*q;
            const height=closed?q*.91:q*pitch+.094*f*f-.041*Math.sin(f*Math.PI);
            const point=offset(center,ray,R*span,tangent,R*(j*w*width+curl*f*f),
              axis,R*(height+w*j*j*.039));
            const shade=C(col).multiplyScalar(j===0?.83:j===-1?.51:1);
            row.push(petals.add(point,shade,(j+1)/2,t,closed?.1+.47*t:.14+.86*t));
          }
          if(last)petals.link(last,row,false,true);
          last=row;
        }
      }
    }
    if(closed){
      for(let i=0;i<7;i++){
        const phi=TAU*i/7;
        const ray=spin(a,b,phi),tangent=spin(a,b,phi+Math.PI*.5);
        let last;
        for(const [k,r,y,w,col] of [[0,1.9,-5,.92,0x39593c],[1,3.67,-.54,1.66,0x80983c],
          [2,3.33,2.6,1.04,0x96aa45],[3,2.97,4.57+sin(i*3),.06,0xa85424]]){
          const row=[];
          for(let j=-1;j<=1;j++){
            const pt=offset(center,ray,r+(1-j*j)*.38,tangent,j*w,axis,y);
            row.push(petals.add(pt,C(col).multiplyScalar(j===1?.68:1),(j+1)/2,k/3,.05+k*.061));
          }
          if(last)petals.link(last,row,false);
          last=row;
        }
      }
    } else {
      for(let i=0;i<52;i++){
        const f=spin(a,b,i*2.3999632);
        const dist=Math.sqrt(i/52);
        const base=offset(center,f,dist*3.5,axis,.62);
        const end=offset(base,axis,1.28+1.24*rand(),f,.96*dist);
        const stem=circle(base,.23,5,0xae500a,.16);
        const anther=circle(end,.444,5,i%3?0xde7006:0xffb21a,.36);
        pollen.link(stem,anther);
        const cap=pollen.add(offset(end,axis,.46),C(0xffeb78),.5,.5,.41);
        anther.forEach((a,j)=>pollen.tri(cap,anther[(j+1)%5],a));
      }
    }
  }
  daisy(v(-6,32,-2),v(-.22,1,.09),22,false);
  daisy(v(34,24,-18),v(.18,1,.21),10.5,true);
  leaves.deliver(group,'Living stone leaves and translucent areoles',.67,windows(rand,heads));
  petals.deliver(group,'Folded golden rays with lemon tips',.7);
  pollen.deliver(group,'Green calyces and saffron stamens',.8);
  group.scale.setScalar(.001);
  return group;
}
