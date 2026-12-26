import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.57,.55,1];
const { Vector3: V, Color: C, MeshStandardMaterial: Material } = THREE;
const tau = Math.PI*2;
const radial = (a,r,y) => new V(Math.sin(a)*r,y,Math.cos(a)*r);

// Eight hand-grained oak strips on the same sheet. End grain and side grain
// share the same tint ramp, with growth rings following each carved stave.
function oak(random) {
  const canvas=document.createElement('canvas');
  canvas.width=1024;canvas.height=1024;
  const g=canvas.getContext('2d');
  g.fillStyle='#f2e3cd';g.fillRect(0,0,1024,1024);
  for(let n=0;n<8;n++){
    g.save();g.translate(n*128,0);g.beginPath();g.rect(0,0,128,1024);g.clip();
    const kx=27+random()*73,ky=180+random()*690, knots=n===0||n===3||n===5;
    const lines=(start,width,delta,color)=>{
      g.fillStyle=color;g.beginPath();
      for(let i=0;i<=180;i++){
        const t=i<=90?i/90:(180-i)/90;
        const y=t*1064-20;
        const dx=start-kx;
        const swell=knots?Math.sign(dx)*Math.exp(-Math.abs(dx)/31-((y-ky)**2)/8800)*28:0;
        const h=start + 9*Math.sin(y*.009+n)+ 5*Math.sin(y*.019+n) + 2*Math.cos(y*.04+start*.06)+swell;
        const x=h+delta*Math.cos(t*6+start)+ (i>90?width*(.7+.29*Math.sin(t*27+start)):0);
        g.lineTo(x,y);
      }g.closePath();g.fill();
    };
    for(let i=0;i<12;i++) lines(i*14-16,3+random()*14,3,'rgba(165,87,29,.105)');
    for(let i=0;i<25;i++) lines(i*7-20,1+random()*3,1.5, i%3?'rgba(149,69,19,.22)':'rgba(255,252,216,.78)');
    if(knots){
      for(let i=0;i<7;i++){
        const s=1-i*.143;
        g.beginPath();
        for(let k=0;k<40;k++){
          const a=tau*k/40;
          const x=kx+4*Math.sin(ky*.009+n)+s*(17*Math.cos(a)+Math.sin(a*2)*4)-i*.36;
          const y=ky+s*(54*Math.sin(a)+8*Math.cos(3*a+n)+6*Math.sin(2*a))-i*1.6;
          g.lineTo(x,y);
        }
        g.fillStyle=['#ddae74','#ecc18e','#c99661','#e4b580','#ac6432','#c88d56','#884021'][i];g.fill();
      }
    }
    for(let i=0;i<140;i++){
      const x=random()*128,y=random()*1024,l=4+random()*34;
      g.fillStyle=i%2?'#fffae94a':'#78320b30';
      g.beginPath();g.moveTo(x,y-l);g.lineTo(x+random()*2+1,y);g.lineTo(x+1,y+l);g.fill();
    }
    g.restore();
  }
  const t=new THREE.CanvasTexture(canvas);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;
  return t;
}

export function createProp(){
  const root=new THREE.Group();root.name='나무 두레박';
  let state=829;
  const random=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296);
  const parts=new Map();
  function mat(name,roughness,metalness=0,map=null) {
    const m=new Material({name,roughness,metalness,map,vertexColors:true,side:THREE.DoubleSide});
    parts.set(m,[]);return m;
  }
  const wood=mat('Split honey oak · longitudinal grain',.76,0,oak(random));
  const end=mat('Burnished oak ends',.71);
  const iron=mat('Blued hand-forged iron',.45,.68);
  const brass=mat('Peened brass and bronze',.36,.69);
  const fibre=mat('Oiled flax rope',.91);
  function add(g,m,col){
    if(g.index)g=g.toNonIndexed();
    if(!g.getAttribute('normal'))g.computeVertexNormals();
    const N=g.getAttribute('position').count;
    if(!g.getAttribute('uv'))g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(N*2),2));
    const rgb=[];
    for(let i=0;i<N;i++){
      const c=typeof col==='function'?col(i):new C(col);
      rgb.push(c.r,c.g,c.b);
    }
    g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
    parts.get(m).push(g);
  }
  // Build ruled surfaces. Each vertex holds position, local tint and UV.
  function skin(rows,m,reverse=false){
    const p=[],c=[],t=[];
    function emit(pt){p.push(...pt[0].toArray());c.push(pt[1]);t.push(pt[2],pt[3]);}
    for(let j=1;j<rows.length;j++)for(let i=1;i<rows[j].length;i++){
      const a=rows[j-1][i-1],b=rows[j-1][i],d=rows[j][i-1],e=rows[j][i];
      (reverse?[a,e,b,a,d,e]:[a,b,e,a,e,d]).forEach(emit);
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(t,2));add(g,m,i=>c[i]);
  }
  function spun(profile,m,steps=64){
    skin(profile.map(([r,y,col],k)=>Array.from({length:steps+1},(_,i)=>{
      const a=tau*i/steps;
      return [radial(a,r,y),new C(col).multiplyScalar(.94+.06*Math.sin(a*7)+.035*Math.sin(a*17)),i/steps,k/(profile.length-1)];
    })),m);
  }
  function axial(m,col,from,to,r1,r2,steps=14){
    const axis=to.clone().sub(from);
    const g=new THREE.CylinderGeometry(r2,r1,axis.length(),steps);
    const q=new THREE.Quaternion().setFromUnitVectors(new V(0,1,0),axis.normalize());
    g.applyQuaternion(q);g.translate(...from.clone().lerp(to,.5).toArray());add(g,m,col);
  }
  function stud(pos,angle,size,depth,m=brass,col=0xd59a52){
    const g=new THREE.SphereGeometry(1,10,6);g.scale(size,size,depth);g.rotateY(angle);g.translate(...pos.toArray());add(g,m,col);
  }
  const n=14, step=tau/n;
  const radius=y=>.167+.146*y+.003*Math.sin(y/.355*Math.PI);
  const woods=['#d58a48','#c97332','#df9048','#e39b54','#cc7839','#d38139','#f6ad62'];
  for(let j=0;j<n;j++){
    const a=step*j,base=new C(woods[(j*3+Math.floor(random()*3))%woods.length]);
    const h=.354+random()*.009,dr=random()*.0014;
    const dent=j%3===0?3:j%4===0?6:-10;
    const offsets=[0,.027,.078,.198,.394,.558,.686,.867,.955,.98,1];
    const outline=offsets.map((u,i)=>{
      const edge=Math.min(i,offsets.length-1-i);
      const y=h+random()*.0018-(edge===0?.003:0)-(i===dent?.005:0);
      const theta=a+(u-.5)*step;
      return {u,theta,y,d:dr-(edge===0?.0027:edge===1?.0008:0),v:edge===0?.4:edge===1?.92:1};
    });
    // Slightly blue-green shadow in the well. The base and both lips
    // have independent bevel profiles; each loose stave has a sawn end.
    const sections=[
      [0,-.004,.61],[.004,0,.78],[.034,0,.82],[.046,0,.64],[.092,0,.79],
      [.108,0,.95],[.248,0,1.03],[.271,0,.77],[.309,0,.74],[.323,0,1.03],
      [-.005,0,1.07],[-.0001,-.004,1.34],[-.0001,-.016,1.27],
      [-.004,-.020,.94],[.309,-.020,.61],[.207,-.020,.45],[.036,-.020,.28],
      [.011,-.020,.32],[0,-.016,.42],[0,-.004,.61]
    ];
    const rows=sections.map(([y,rr,lum],k)=>outline.map(o=>{
      const height=y<0?o.y+y:y;
      const w=k<11?o.v:(.61+.39*o.v);
      const r=radius(height)+rr+(k<12?o.d:-o.d*.32);
      return [radial(o.theta,r,height),base.clone().multiplyScalar(lum*w),((j%8)+.035+o.u*.93)/8,(k>=11&&k<=12?.075-(k-11)*.047:.02+.948*height/h)];
    }));
    skin(rows,wood);
    for(const i of [0,outline.length-1]){
      const run=[0,1,2,6,9,10,11].map((id,k)=>[rows[id][i],rows[[18,17,16,15,14,13,12][k]][i]]);
      skin(run,end,i===0);
    }
  }
  axial(end,0x865027,new V(0,.009,0),new V(0,.033,0),.156,.156,42);
  spun([[.144,.0335,0x69381c],[.149,.035,0x452b1b],[.149,.042,0x5a2d18]],end);
  const yBands=[.065,.287];
  for(const y of yBands){
    const p=[[-.021,-.001,0x273035],[-.021,.003,0x47616b],[-.018,.007,0x82999a],[-.015,.007,0x426777],
      [.014,.007,0x304451],[.017,.007,0x819598],[.020,.004,0xbac1b1],[.020,-.001,0x48616a],[-.021,-.001,0x392a21]];
    spun(p.map(([dy,d,col])=>[radius(y+dy)+d,y+dy,col]),iron,56);
    for(let j=0;j<n;j++){
      if(y>.2&&(j===3||j===4||j===10||j===11))continue;
      const a=j*step;
      stud(radial(a,radius(y)+.007,y),a,.007,.0027,iron,0x1c2c37);
      stud(radial(a,radius(y)+.0087,y),a,.0055,.0038);
    }
  }
  // Folded strap bail with turned hub washers and peened axle ends.
  const hub=.286;
  for(const sign of [-1,1]){
    const pin=(r1,r2,x1,x2,m,col)=>axial(m,col,new V(x1*sign,hub,0),new V(x2*sign,hub,0),r1,r2,24);
    pin(.030,.030,.208,.224,iron,0x253f49);
    pin(.030,.026,.224,.228,iron,0x83a6a8);
    pin(.017,.017,.226,.255,brass,0xb97a3e);
    pin(.026,.026,.235,.247,iron,0x36515e);
    pin(.026,.023,.247,.250,iron,0x89a5a6);
    pin(.017,.017,.25,.255,brass,0x704020);
    stud(new V(sign*.255,hub,0),Math.PI*.5,.014,.007,brass,0xf4ac5e);
  }
  const halfPath=[new V(.241,hub+.012,0),new V(.241,.334,0)];
  for(let i=0;i<=19;i++){
    const a=Math.PI*.5*i/19;
    halfPath.push(new V(.065+.176*Math.cos(a),.381+.168*Math.sin(a),0));
  }
  const path=halfPath.concat(halfPath.map(v=>new V(-v.x,v.y,0)).reverse());
  const trim=[[.005,-.009,0x537581],[.005,.009,0x527882],[.003,.011,0xa9b8ac],[-.003,.011,0x557680],[-.005,.009,0x92b1ac],[-.005,-.009,0x314753],[-.003,-.011,0x526f7a],[.003,-.011,0xa6b4af],[.005,-.009,0x537581]];
  skin(path.map((p,i)=>{
    const d=path[Math.min(i+1,path.length-1)].clone().sub(path[Math.max(0,i-1)]).normalize();
    return trim.map(([r,z,col],k)=>[p.clone().add(new V(d.y*r,-d.x*r,z)),new C(col),k/8,i/(path.length-1)]);
  }),iron,true);
  const xAxis=(x,r,x2,r2,c,m=end)=>axial(m,c,new V(x,.549,0),new V(x2,.549,0),r,r2,20);
  xAxis(-.049,.0175,.049,.0175,0xb36a33);
  for(const s of [-1,1]){
    xAxis(.049*s,.0175,.053*s,.020,0xe79c50);
    xAxis(.053*s,.020,.059*s,.020,0x975324);
    xAxis(.059*s,.020,.062*s,.017,0xf4c372,brass);
    xAxis(.062*s,.017,.069*s,.017,0xb67231,brass);
    xAxis(.069*s,.017,.071*s,.014,0xffd48b,brass);
  }

  // A short spliced eye is left in place when the well line is unhooked.
  function rope(points,diameter,turns,cycles,closed=false){
    const line=new THREE.CatmullRomCurve3(points.map(p=>new V(...p)),closed,'catmullrom',.52);
    const frames=line.computeFrenetFrames(cycles,closed);
    const strands=[0xd4a260,0xffce88,0xeeaf5e];
    for(let l=0;l<3;l++){
      const track=[];
      for(let i=0;i<=(closed?cycles-1:cycles);i++){
        const angle=tau*(i*turns/cycles+l/3);
        track.push(line.getPointAt(i/cycles)
          .addScaledVector(frames.normals[i],diameter*.218*Math.cos(angle))
          .addScaledVector(frames.binormals[i],diameter*.218*Math.sin(angle)));
      }
      add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(track,closed),cycles,diameter*.282,6,closed),fibre,strands[l]);
    }
  }
  const sling=[[-.009,.573,-.002],[-.022,.609,.001],[-.028,.631,.004],[-.020,.652,.006],[-.002,.661,.007],[.018,.653,.006],[.027,.633,.004],[.021,.609,.001],[.008,.574,0],[0,.568,0]];
  rope(sling,.015,12,84,true);
  for(const x of [-.014,0,.014]){
    const points=Array.from({length:12},(_,i)=>[x,.549+.024*Math.cos(i*tau/12),.024*Math.sin(i*tau/12)]);
    rope(points,.015,6,42,true);
  }
  const cinch=[];
  for(let i=0;i<=24;i++){
    const a=i*tau/12;
    cinch.push([.020*Math.cos(a),.575+.00072*i,.013*Math.sin(a)]);
  }
  rope(cinch,.010,9,60);
  for(const [m,geo] of parts){
    const mesh=new THREE.Mesh(mergeGeometries(geo),m);mesh.name=m.name;root.add(mesh);
  }
  return root;
}
