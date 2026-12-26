import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const V = (x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const C = c=>new THREE.Color(c);
const Y = V(0,1,0), TAU = Math.PI*2;
function workshop(seed) {
  const root=new THREE.Group(), parts=new Map();
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function finish(){
    parts.forEach((gs,mat)=>{
      const piece=new THREE.Mesh(mergeGeometries(gs),mat);
      piece.name=mat.name;
      root.add(piece);
    });
    return root;
  }
  function mat(name, roughness=.8, metalness=0, options={}){
    const m=new THREE.MeshStandardMaterial({name,roughness,metalness,vertexColors:true,...options});
    parts.set(m,[]);
    return m;
  }
  function add(g,m,c,p=V(),rot){
    if(rot instanceof THREE.Quaternion) g.applyQuaternion(rot);
    else if(rot) g.applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)));
    g.translate(p.x,p.y,p.z);
    if(!g.attributes.color) {
      const tint=C(c), rgb=new Float32Array(g.attributes.position.count*3);
      for(let i=0;i<rgb.length;i+=3) tint.toArray(rgb,i);
      g.setAttribute('color',new THREE.BufferAttribute(rgb,3));
    }
    parts.get(m).push(g.index?g.toNonIndexed():g);
  }
  function box(p,d,r,m,c,rot){add(new RoundedBoxGeometry(...d,1,r),m,c,p,rot)}
  function rod(a,b,r1,r2,m,c,n=10) {
    const d=b.clone().sub(a);
    add(new THREE.CylinderGeometry(r2,r1,d.length(),n),m,c,a.clone().lerp(b,.5),new THREE.Quaternion().setFromUnitVectors(Y,d.normalize()));
  }
  function tube(points,r,m,c,n=14,k=6) {
    add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),n,r,k,false),m,c);
  }
  function grid(cols,rows,point) {
    const g=new THREE.BufferGeometry(),v=[],uv=[],rgb=[],ids=[];
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
      const s=i/cols,t=j/rows,[p,c,u=s,w=t]=point(s,t,i,j);
      v.push(p.x,p.y,p.z);
      rgb.push(c.r,c.g,c.b);
      uv.push(u,w);
      let a=j*(cols+1)+i,b=a+cols+1;
      if(i<cols&&j<rows)ids.push(a,a+1,b,a+1,b+1,b);
    }
    g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(ids);
    g.computeVertexNormals();
    return g;
  }
  return {rand,finish,mat,add,box,rod,tube,grid};
}
// Wavy fibres run along the local X axis of each plank.
function grain(rand) {
  const canvas=document.createElement('canvas');
  canvas.width=512;canvas.height=128;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#e9e9e9';ctx.fillRect(0,0,512,128);
  for(let i=0;i<95;i++){
    let y=rand()*140-6;
    const phase=rand()*TAU, freq=rand()*.035+.01;
    const start=rand()*740-240, len=rand()*380+35;
    const width=rand()**2*2.4+.35;
    function line(t,d){
      const x=start+t*len;
      const bend=Math.sin(x*.02+1.8)*2.5+2*Math.sin(x*freq+phase);
      const swirl=Math.exp(-((x-308)**2/2150)-((y-48)**2/530));
      ctx.lineTo(x,y+bend+Math.sign(y-48)*swirl*13+Math.sin(t*Math.PI)*d*width);
    }
    ctx.fillStyle=rand()>.55?'rgba(255,255,255,.8)':'rgba(48,35,24,.18)';
    ctx.beginPath();
    for(let j=0;j<=32;j++)line(j/32,1);
    for(let j=32;j>=0;j--)line(j/32,0);
    ctx.fill();
  }
  for(let i=0;i<3;i++){
    ctx.fillStyle=['#c1b8ac','#f8f5f3','#ab9e95'][i];ctx.beginPath();
    ctx.ellipse(308-i*1.8,48,27-9*i,7-2*i,-.03,0,TAU);ctx.fill();
  }
  const map=new THREE.CanvasTexture(canvas);
  map.colorSpace=THREE.SRGBColorSpace;
  return map;
}

// 모종 상자. Four by three nursery, 71 × 54 cm before the cord grips.
export const view=[.48,.76,1];
export function createProp() {
  const {rand,finish,mat,add,box,rod,tube,grid}=workshop(93741);
  const wood=mat('Oil rubbed cedar and worn teal paint',.78,0,{map:grain(rand)});
  const seal=mat('Blackened iron washers and brass nail heads',.43,.64);
  const cord=mat('Flax cord',.94), fired=mat('Pressed terracotta pots',.95);
  const earth=mat('Dark nursery compost',1);
  const green=mat('Tender leaves and stems',.72,0,{side:THREE.DoubleSide});
  const paint=mat('Painted birch tomato marker',.77);
  const cedar=['#c9793b','#d78c48','#dd9550','#c46f35'];
  for(let j=0;j<6;j++)box(V(0,.0115,(j-2.5)*.09),[.704,.023,.089],.004,wood,cedar[j%4]);
  for(const s of [-1,1]){
    // End caps with a hanging rope grip.
    for(let j=0;j<2;j++){
      const y=.057+j*.069;
      box(V(0,y,s*.258),[.702,.066,.024],.004,wood,j?'#389598':cedar[s+1]);
      box(V(s*.34,y,0),[.492,.066,.024],.004,wood,j?'#368787':cedar[2-s],[0,Math.PI/2,0]);
    }
    for(const h of [-1,1]){
      box(V(.314*h,.097,s*.231),[.149,.028,.029],.0035,wood,'#c67c40',[0,0,Math.PI/2]);
      for(let j=0;j<2;j++){
        const y=.056+j*.069;
        rod(V(h*.315,y,s*.269),V(h*.315,y,s*.273),.009,.008,seal,'#58473b');
        rod(V(h*.315,y,s*.273),V(h*.315,y,s*.276),.0058,.0048,seal,'#dab576',7);
        rod(V(.35*h,y,.23*s),V(.355*h,y,.23*s),.006,.005,seal,'#be9159');
      }
      rod(V(s*.350,.125,h*.092),V(s*.359,.125,h*.092),.018,.016,seal,'#80573b',12);
      rod(V(s*.358,.125,h*.092),V(s*.364,.125,h*.092),.012,.011,cord,'#c0864e',10);
    }
    const arc=new THREE.CatmullRomCurve3([
      V(s*.347,.125,-.092),V(.381*s,.123,-.091),V(.397*s,.084,-.07),
      V(.4*s,.063,0),V(.397*s,.084,.07),V(.381*s,.123,.091),V(.347*s,.125,.092)]);
    add(new THREE.TubeGeometry(arc,24,.011,8,false),cord,'#d8ad70');
    for(let i=1;i<23;i++){
      const t=i/24,q=new THREE.Quaternion().setFromUnitVectors(V(0,0,1),arc.getTangent(t));
      q.multiply(new THREE.Quaternion().setFromAxisAngle(V(1,0,0),.3));
      add(new THREE.TorusGeometry(.0101,.0017,4,8),cord,'#efc385',arc.getPoint(t),q);
    }
  }
  function pot(x,z) {
    const base=C(['#c66c44','#c47648','#d8804c','#c05f3d'][Math.floor(rand()*4)]);
    const rings=[[.055,.022,.78],[.056,.029,.90],[.068,.135,.97],[.072,.137,.76],
      [.074,.14,1],[.074,.158,1.1],[.071,.162,1.35],[.065,.162,1.2],[.063,.158,.76],[.063,.148,.55]];
    function rim(r,y,s) {
      const a=TAU*s;
      const k=r/(Math.cos(a)**6+Math.sin(a)**6)**(1/6);
      return V(x+k*Math.cos(a),y,z-k*Math.sin(a));
    }
    add(grid(16,rings.length-1,(s,t,i,j)=>{
      const [r,y,b]=rings[j];
      return [rim(r,y,s),base.clone().multiplyScalar(b*(1+.03*Math.sin(i*2.75)))];
    }),fired);
    add(grid(16,3,(s,t)=>{
      const p=rim(.064*(1-t),.153+.006*t,s);
      const b=t===1?1:rand()*.64+.65;
      p.y+=(b-1)*.009;
      return [p,C('#54352c').multiplyScalar(b)];
    }),earth);
    for(let i=0;i<14;i++) {
      const a=rand()*TAU,r=.055*Math.sqrt(rand()),w=.002+rand()*.006;
      add(new THREE.IcosahedronGeometry(w,0).scale(1.15,.67,.8),earth,
        ['#754936','#a57449','#432b29','#493126'][i%4],V(x+r*Math.cos(a),.157-r*.054,z+r*Math.sin(a)),[0,a,a*.3]);
    }
  }
  function grow(x,z,id) {
    const height=.045+rand()*.055+(id<4?.017:0);
    const size=.82+rand()*.31;
    const angle=rand()*TAU;
    const bend=V(.016*Math.sin(angle),0,.018*Math.cos(angle));
    const stem=t=>V(x,.152+height*t,z).addScaledVector(bend,t*(2-t));
    tube([stem(0),stem(.5),stem(1)],.0033,green,'#8cb439',6,6);
    for(let i=0;i<5;i++){
      const a=angle+i*2.49+rand()*.48, d=V(Math.cos(a),0,Math.sin(a));
      const w=V(-d.z,0,d.x), start=stem(.31+i*.17);
      const L=size*(.076-i*.008)*(.88+rand()*.27), W=L*(.4+rand()*.09);
      const lift=.24+i*.22+rand()*.19,twist=rand()-.5;
      const col=C(['#488636','#559a34','#79b33a','#94c83f','#acd044'][i]);
      col.lerp(C('#1f953c'),rand()*.27);
      function surface(v,t) {
        const width=W*(Math.sin(Math.PI*Math.pow(t,1.23))**.77+.018);
        const p=start.clone().addScaledVector(d,L*t).addScaledVector(w,(v+twist*t)*width);
        p.y+=L*(Math.sin(Math.PI*t)*.32+lift*t)+
            width*(Math.abs(v)*.24+v*twist*t+.06*v*v*Math.sin(12*t));
        return p;
      }
      add(grid(4,7,(u,t)=>{
        const v=u*2-1;
        const tint=col.clone().multiplyScalar(.58+.54*t+.14*v+.17*Math.abs(v));
        if(v===0)tint.lerp(C('#f0ed7d'),.26);
        return [surface(v,t),tint];
      }),green);
      if(i<4) {
        add(grid(2,6,(u,t,i,j)=>{
          const p=surface(0,j/7).addScaledVector(w,(u-.5)*.0027*(1-t*.88));
          p.y+=i===1?.0012*(1-t*.75):.00036;
          return [p,C('#c6dc63')];
        }),green);
      }
    }
  }
  for(let j=0;j<3;j++)for(let i=0;i<4;i++) {
    const x=(i-1.5)*.157,z=(j-1)*.154;
    pot(x,z);
    grow(x+(rand()-.5)*.017,z+(rand()-.5)*.017,i+j*4);
  }
  // Carved marker pokes out at the back, identified by a painted tomato.
  const post=V(-.24,.155,-.203), rot=new THREE.Quaternion().setFromEuler(new THREE.Euler(-.13,.21,.16));
  const P=(x,y,z)=>V(x,y,z).applyQuaternion(rot).add(post);
  box(P(0,.09,0),[.021,.19,.008],.002,wood,'#fcce7d',rot);
  box(P(0,.182,.006),[.087,.074,.009],.004,wood,'#ffe3a1',rot);
  for(let i=-1;i<=1;i++)add(new THREE.SphereGeometry(.0175,12,8).scale(.91,1,.2),paint,i===0?'#f34e24':'#dd4420',P(i*.009,.177,.0115),rot);
  for(let i=-1;i<=1;i++){
    const r=rot.clone().multiply(new THREE.Quaternion().setFromAxisAngle(V(0,0,1),-i*1.1));
    add(new THREE.SphereGeometry(.0047,8,6).scale(1,2.2,.4),paint,'#498333',P(.009*i,.193+(i===0?.005:0),.014),r);
  }
  rod(P(-.017,.181,.013),P(-.017,.181,.015),.0036,.0033,paint,'#ffd395',9);
  return finish();
}
