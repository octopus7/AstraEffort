import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.41,.265,1];
// 소 외양간 칸막이 — 2.40 m stall divider, placed on the centreline between
// stalls. Tall end (-X) against the wall, short end (+X) faces the feed aisle.
// The iron tie eye on +Z belongs to the stall on that side. Posts stand at ±1.10.
const { Color:C, Vector3:V }=THREE;
const tau=Math.PI*2;

// Four high-grain sawn plank swatches with point knots and fine checks.
function chestnut(random){
  const cv=document.createElement('canvas');cv.width=1024;cv.height=1024;
  const g=cv.getContext('2d');
  g.fillStyle='#e6dac8';g.fillRect(0,0,1024,1024);
  for(let i=0;i<4;i++){
    g.save();g.translate(256*i,0);g.beginPath();g.rect(0,0,256,1024);g.clip();
    const knot=50+random()*150,y0=240+random()*644;
    function grain(x,y){
      const dx=x-knot,dy=y-y0;
      const push=i!==0?0:42*Math.sign(dx)*Math.exp(-Math.abs(dx)*.028-dy*dy/11000);
      return x+push+12*Math.sin(6.5*y/1024+i*2+x*.011)+3*Math.sin(y*.023+i)+.78*Math.sin(y*.09+x*.21);
    }
    for(let j=0;j<73;j++){
      const x=-22+random()*300,w=j<16?random()*26+2:1+random()*3;
      const c=j%3===0?'#ffffe757':j%3===1?'#b7753736':'#743d2141';
      const start=j<36?-14:random()*1040-400,len=j<36?1060:90+random()*710;
      g.fillStyle=c;g.beginPath();
      for(let k=0;k<=160;k++){
        const t=(k>80?160-k:k)/80,y=start+t*len;
        const span=w*(.44+.24*Math.cos(9*t+x)+.09*Math.sin(y*.03))*Math.sin(t*Math.PI)**.42;
        g.lineTo(grain(x,y)+(k>80?span:-span),y);
      }
      g.fill();
    }
    if(i===0){
      const c=['#f7d89c','#bd804d','#ffdc9d','#a76132','#cb8f56','#884620'];
      for(let j=0;j<c.length;j++){
        const r=1-j*.151;
        g.beginPath();g.fillStyle=c[j];
        for(let k=0;k<42;k++){
          const a=tau*k/42;
          g.lineTo(grain(knot,y0)+r*(27*Math.cos(a)+3*Math.sin(a*4))+j,y0+r*(67*Math.sin(a)-12*Math.cos(3*a)+6*Math.cos(5*a)));
        }g.fill();
      }
    }
    for(let j=0;j<78;j++){
      const x=random()*256,y=random()*1024,w=random()*2+1;
      g.beginPath();g.fillStyle=j%2?'#7c401f87':'#fffad1af';
      g.moveTo(x-w,y);g.lineTo(x+2,y-14-random()*62);g.lineTo(x+w,y);g.lineTo(x-3,y+10+random()*37);g.fill();
    }
    g.restore();
  }
  const t=new THREE.CanvasTexture(cv);
  t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;
}

export function createProp(){
  const root=new THREE.Group();root.name='소 외양간 칸막이';
  let seed=831226;
  const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  const piles=new Map();
  function material(name,roughness,metalness=0,map=null){
    const mat=new THREE.MeshStandardMaterial({name,roughness,metalness,map,vertexColors:true});
    piles.set(mat,[]);return mat;
  }
  const oak=material('Chestnut · adze marks and pin knots',.76,0,chestnut(rand));
  const grain=material('Oiled end grain',.71);
  const iron=material('Wrought iron · deep petrol patina',.43,.68);
  const copper=material('Ticked brass hardware',.42,.64);
  function put(g,m,c){
    if(g.index)g=g.toNonIndexed();
    if(!g.getAttribute('normal'))g.computeVertexNormals();
    if(!g.getAttribute('color')){
      const color=new C(c),n=g.getAttribute('position').count;
      const cols=new Float32Array(n*3);
      for(let i=0;i<n;i++)color.toArray(cols,3*i);
      g.setAttribute('color',new THREE.BufferAttribute(cols,3));
    }
    piles.get(m).push(g);
  }
  function pack(vertices,m){
    const g=new THREE.BufferGeometry(),p=[],uv=[],col=[];
    for(const [point,x,y,color] of vertices){
      p.push(point.x,point.y,point.z);uv.push(x,y);col.push(color.r,color.g,color.b);
    }
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));put(g,m);
  }
  // Chamfered loft with shoulders and local face wear. UV follows the
  // long axis. The sheared top rail fits each vertical by position.
  function beam(a,b,w,d,bevel,tint,m=oak,bend=null){
    const len=b.distanceTo(a),along=b.clone().sub(a).normalize();
    const normal=new V(-along.y,along.x,0),wood=m===oak;
    const inset=Math.min(bevel*.68,len*.17);
    const phases=[0,inset/len];
    const segments=wood?(bend?23:8):1;
    for(let j=1;j<segments;j++)phases.push(j/segments);
    phases.push(1-inset/len,1);
    const rows=[],base=Math.floor(rand()*4),flip=rand()<.5;
    for(let j=0;j<phases.length;j++){
      const t=phases[j],cap=j===0||j===phases.length-1;
      const edge=cap?inset:0;
      const hw=w*.5-edge,hd=d*.5-edge;
      const nick=wood?rand()**5*bevel*.72:0;
      const r=Math.min(bevel+nick,hw*.68,hd*.68);
      const mid=a.clone().lerp(b,t);
      if(bend)mid.y+=bend(mid.x);
      const contour=[[hw-r,hd,1.09],[-hw+r,hd,.99],[-hw,hd-r,.77],[-hw,-hd+r,.77],
        [-hw+r,-hd,.98],[hw-r,-hd,1.08],[hw,-hd+r,1.25],[hw,hd-r,1.25]];
      const shade=wood?(.87+.13*Math.sin(t*Math.PI)+rand()*.04):1;
      rows.push(contour.map(([s,z,v],i)=>{
        const fluct=wood&&!cap?.003*(rand()-.5):0;
        const point=mid.clone().addScaledVector(normal,s+fluct);point.z+=z;
        const stain=wood?Math.max(0,(.416-point.y)*1.64):0;
        const color=new C(tint).lerp(new C(0x553827),stain).multiplyScalar(v*shade*(cap?.76:1));
        return [point,(.1+.8*(i%2))/4,flip?.985-.97*t:.015+.97*t,color];
      }));
    }
    const sides=[];
    for(let j=1;j<rows.length;j++){
      for(let i=0;i<8;i++){
        const h=(i+1)%8,src=[rows[j-1][i],rows[j-1][h],rows[j][h],rows[j][i]];
        for(const k of [0,1,2,0,2,3]){
          const q=src[k];
          const u=((base+Math.floor(i/2))%4)/4+q[1];
          const slope=i%2===1?(wood&&a.y!==b.y?(i===7||i===3?.56:1.12):1.15):1;
          sides.push([q[0],u,q[2],q[3].clone().multiplyScalar(slope)]);
        }
      }
    }
    pack(sides,m);
    const caps=[];
    for(let j=0;j<=1;j++){
      const row=rows[(rows.length-1)*j];
      for(let k=1;k<7;k++)caps.push(row[0],row[j?k:k+1],row[j?k+1:k]);
    }
    pack(caps,wood?grain:m);
  }
  function post(x,z,low,high,w,d,r,col,m=oak){
    beam(new V(x,low,z),new V(x,high,z),w,d,r,col,m);
  }
  function rail(a,b,y,z,w,d,r,col,m=oak){
    beam(new V(a,y,z),new V(b,y,z),w,d,r,col,m);
  }
  function axis(a,b,r1,r2,m,c,n=12){
    const delta=b.clone().sub(a);
    const g=new THREE.CylinderGeometry(r2,r1,delta.length(),n);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V(0,1,0),delta.normalize()));
    g.translate(...a.clone().lerp(b,.5).toArray());put(g,m,c);
  }
  function rivet(x,y,z,s,r=.017){
    const p=d=>new V(x,y,z+s*d);
    axis(p(-.003),p(.004),r*1.34,r*1.34,iron,0x1f3439,10);
    axis(p(.004),p(.009),r,r,copper,0xb77839,6);
    axis(p(.009),p(.013),r,r*.74,copper,0xe7ba74,6);
  }
  const top=x=>{
    const t=Math.min(1,Math.max(0,(x+1)/2));
    return 1.573-.333*t*t*(3-2*t);
  };
  // Tightly fitted kickboards, sealed lower edge, lowest 60 mm open.
  const colors=[0xb06840,0xca884f,0xb16838,0xc18042,0xcc8b50,0xba7040];
  for(let i=0;i<13;i++){
    const pitch=2/13;
    const x=-1+(i+.5)*pitch;
    post(x,.003*(2*rand()-1),.176,.871,pitch-.0009,.086,.007,colors[(i*5+Math.floor(rand()*2))%6]);
  }
  rail(-1.026,1.026,.138,0,.154,.156,.014,0xa65b34);
  rail(-1.026,1.026,.875,0,.138,.156,.013,0xc37c42);
  beam(new V(-1.033,0,0),new V(1.033,0,0),.137,.154,.017,0xd58d4a,oak,top);
  // Every grille tenon extends into a metal ferrule at both rail ends.
  for(let j=1;j<13;j++){
    const x=-1+j/6;
    const bottom=.933,high=top(x)-.052;
    const up=(h1,h2,r1,r2,c)=>axis(new V(x,h1,0),new V(x,h2,0),r1,r2,iron,c,12);
    up(bottom,high,.018,.018,0x435959);
    for(const s of [-1,1]){
      const h=s===1?bottom:high;
      up(h,h+s*.029,.032,.03,0x2e4649);
      up(h+s*.029,h+s*.037,.03,.023,0x779795);
    }
  }
  const dark=0x355257,rubbed=0x648184;
  for(const dir of [-1,1]){
    const x=1.10*dir,h=top(x)+.149;
    post(x,0,0,h,.2,.212,.019,dir===-1?0x9d5229:0xaf612e);
    // Protective shoe and a bound, rounded tenon at the top.
    post(x,0,.014,.085,.211,.226,.015,dark,iron);
    post(x,0,.071,.091,.214,.229,.006,rubbed,iron);
    post(x,0,h-.094,h-.037,.213,.226,.015,dark,iron);
    post(x,0,h-.049,h-.036,.215,.227,.006,rubbed,iron);
    post(x,0,h-.037,h+.009,.184,.194,.021,0xd78a48);
    post(x,0,h+.004,h+.024,.156,.167,.016,0xe4a154,grain);
    for(const s of [-1,1]){
      for(const y of [.141,.875,top(x)]){
        const middle=y===.875;
        const width=middle?.079:.069;
        // Two overlapping straps seat on the offset post and beam faces.
        rail(x-.094,x+.094,y,s*.111,width,.017,.006,dark,iron);
        const a=(middle?.754:.827)*dir,b=1.014*dir;
        rail(Math.min(a,b),Math.max(a,b),y,.084*s,width*.88,.017,.005,dark,iron);
        const xtip=dir*(middle?.782:.855);
        rivet(xtip,y,s*.092,s,.0135);
        rivet(dir*.948,y,s*.092,s,.0135);
        rivet(x,y,.12*s,s,.018);
        post(dir*1.006,s*.096,y-width*.433,y+width*.433,.023,.047,.005,rubbed,iron);
      }
      rivet(x,h-.069,.113*s,s,.012);
    }
  }
  // A freely turning tie ring on the face of the aisle post.
  const x=1.1,y=1.08;
  post(x,.111,y-.074,y+.074,.088,.022,.009,0x344548,iron);
  for(const dh of [-.053,.053])rivet(x,y+dh,.122,1,.011);
  const staple=new THREE.TorusGeometry(.027,.010,8,22);
  staple.rotateY(Math.PI*.5);staple.translate(x,y,.141);put(staple,copper,0xae6d36);
  const ring=new THREE.TorusGeometry(.071,.011,10,32);
  ring.rotateX(-.116);ring.translate(x,y-.077,.151);put(ring,copper,0xe8ac63);
  for(const [m,list] of piles){
    const piece=new THREE.Mesh(mergeGeometries(list),m);piece.name=m.name;root.add(piece);
  }
  return root;
}
