import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const V = (x,y,z) => new THREE.Vector3(x,y,z);
const tau = Math.PI*2;
const metal = (name,color,roughness=.52,metalness=.58,options={}) =>
  new THREE.MeshStandardMaterial({name,color,roughness,metalness,...options});
function group(name){
  const p=new THREE.Group();
  p.name=name;
  return p;
}
function put(parent,mat,geo,x,y,z){
  const o=new THREE.Mesh(geo,mat);
  o.position.set(x,y,z);
  parent.add(o);
  return o;
}
function block(p,m,x,y,z,w,h,d,r=0){
  const geo=r?new RoundedBoxGeometry(w,h,d,1,Math.min(w*.485,h*.485,d*.485,r)):new THREE.BoxGeometry(w,h,d);
  return put(p,m,geo,x,y,z);
}
function drum(p,m,x,y,z,r,h,axis='y',n=12,tip=1){
  const o=put(p,m,new THREE.CylinderGeometry(r*tip,r,h,n),x,y,z);
  if(axis==='z')o.rotation.x=Math.PI/2;
  if(axis==='x')o.rotation.z=-Math.PI/2;
  return o;
}
function combine(parts,name,transform){
  const models=group(name),bins=new Map();
  parts.updateMatrixWorld(true);
  parts.traverse(item=>{
    if(!item.isMesh)return;
    const g=item.geometry.index?item.geometry.toNonIndexed():item.geometry.clone();
    g.applyMatrix4(item.matrixWorld);
    if(transform)g.applyMatrix4(transform);
    if(!bins.has(item.material))bins.set(item.material,[]);
    bins.get(item.material).push(g);
  });
  for(const [mat,geos] of bins){
    const mesh=new THREE.Mesh(mergeGeometries(geos),mat);
    mesh.name=mat.name;
    models.add(mesh);
  }
  return models;
}

// Weather rolled sheet by following the fall of the roof. Slivers of exposed bronze
// collect below the horizontal locks. The remainder is an even blue-green carbonate.
function surfaceMap(wood=false) {
  if(typeof document==='undefined')return null;
  let seed=wood?131224:920617;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const wave=a=>a*(2*rand()-1);
  const c=document.createElement('canvas');
  c.width=wood?1024:1536;
  c.height=wood?192:1536;
  const ctx=c.getContext('2d');
  function patch(fill,points){
    ctx.fillStyle=fill;ctx.beginPath();
    for(const [u,v] of points)ctx.lineTo(u,v);
    ctx.closePath();ctx.fill();
  }
  if(wood){
    ctx.fillStyle='#e6d6bf';ctx.fillRect(0,0,1024,192);
    for(let i=0;i<160;i++){
      const y=rand()*192,x=rand()*1124-150,len=64+rand()*768,w=rand()**2*4+.3;
      const pts=[];
      for(let k=0;k<=80;k++){
        const t=1-Math.abs(k-40)/40,u=x+t*len;
        const v=y+Math.sin(u*.019+y*.054)*4+Math.sin(u*.058+y*.132)*1.4;
        const bow=22*Math.sign(y-78)*Math.exp(-((u-323)**2/5600+(y-78)**2/842));
        pts.push([u,v+bow+w*Math.sin(Math.PI*t)*(k>40?-1:1)]);
      }
      patch(i%4===0?'#fffad896':i%3===0?'#7f51294d':'#88563034',pts);
    }
    for(let n=5;n>0;n--){
      ctx.beginPath();ctx.ellipse(323,78,8*n,3*n,-.108,0,tau);
      ctx.strokeStyle='#85492295';ctx.lineWidth=1.8;ctx.stroke();
      ctx.fillStyle=n===1?'#77421eb0':'#8c552f1c';ctx.fill();
    }
  } else {
    for(let i=0;i<8;i++){
      const x=192*i;
      const grad=ctx.createLinearGradient(x,0,x+192,0);
      grad.addColorStop(0,'#274846');grad.addColorStop(.066,'#3d6964');
      grad.addColorStop(.185,'#528479');grad.addColorStop(.485,'#53857b');
      grad.addColorStop(.827,'#568577');grad.addColorStop(.948,'#41746a');
      grad.addColorStop(1,'#203f3c');
      ctx.fillStyle=grad;ctx.fillRect(x,0,192,1536);
      for(let j=0;j<132;j++){
        const u=x+14+164*rand(),v=rand()*1624-144,w=2+rand()**3*17,h=110+rand()*325;
        patch(j%2?'#163f440a':'#adccac0a',[[u,v],[u+w*.5,v+h*.17],[u+.42*w,v+h],[u-w*.23,v+.61*h],[u-w,v+28]]);
      }
      for(let j=0;j<38;j++){
        const u=x+(j%2===0?12:180)+wave(10),v=rand()*1560;
        const b=1+rand()**2*13,l=42+rand()**3*224;
        patch(j%4?'#a3bf9234':'#814e3151',[[u,v],[u+b*.6,v+l*.22],[u+b,v+l*.4],[u+b*.12,v+l],[u-1,v+l*.69],[u-b*.4,v+l*.54]]);
      }
    }
    for(let i=0;i<2260;i++){
      const x=rand()*1536,y=rand()*1536,r=3+rand()**2*28;
      let p=[];
      for(let j=0;j<8;j++){
        const a=j*tau/8,b=r*(.67+.6*rand());
        p.push([x+Math.cos(a)*b,y+Math.sin(a)*b*1.51]);
      }
      patch(i%2?'#bdd0a313':'#28434512',p);
    }
    for(let i=0;i<4300;i++){
      const x=rand()*1536,y=rand()*1536,l=1+rand()**3*10;
      patch(i%5?'#a9ceb532':'#c7936263',[[x-.9,y],[x+1,y-.7],[x+.7,y+l*.41],[x-.15,y+l]]);
    }
    for(let i=0;i<9;i++){
      for(let j=0;j<12;j++){
        const x=i*192+wave(22),y=1536-rand()*62,r=2+rand()*7;
        patch(j%2?'#9c5c3464':'#c1814f72',[[x,y],[x+r*.58,y+5],[x+r,1536],[x-1,1536],[x-1,y+6]]);
      }
    }
  }
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
  t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;
  t.name=wood?'Oak grain along the boards':'Rolled copper, rain streaks and verdigris';
  return t;
}

// Single pitch, 4 m across X by 4 m plan run, street edge Z=+2 at the Y=0 skin datum.
// Rise = 4 tan(30°) toward -Z. Both rake cuts are flush for a 4 m module repeat.
export const view=[.84,.328,1];

export function createProp(){
  const p=group('Sheet-metal roof assembly');
  const grain=surfaceMap(true);
  const sky=metal('Aged sheet copper',0xffffff,.653,.29,{map:surfaceMap(),vertexColors:true});
  const standing=metal('Rolled standing seams',0x41766b,.46,.49);
  const worn=metal('Exposed copper on folded edges',0xb36a40,.41,.64);
  const bloom=metal('Edge bloom on green copper',0x75a192,.48,.43);
  const lock=metal('Transverse lock folds',0x3e6b65,.53,.44);
  const shade=metal('Seam shadow and roofing felt',0x263e40,.82,.122);
  const wood=[0xcf8b4a,0xbc7844,0xae6a39].map((color,i)=>metal(['Oiled honey oak','Quarter-sawn oak','Dark oak boarding'][i],color,.89,0,{map:grain}));
  const teal=metal('Bottle green structural steel',0x255052,.53,.48);
  const rivet=metal('Old brass coach screws',0xd4a258,.42,.61);
  const washer=metal('Blackened iron washers',0x383e42,.49,.63);
  const paint=metal('Red lead fascia paint',0x9b422b,.69,.22);
  const ivory=metal('Buttermilk enamel pinstripe',0xe6cc94,.54,.21);
  const shoe=metal('Cast rafter straps',0x40545a,.57,.56);

  // The roof plane is formed last so every timber has a plumb cut and every seam
  // meets the bay line. All dimensions in this construction frame use plan run.
  function woodwork(m,x,y,z,w,h,d,along='x',r=.012){
    const o=block(p,m,x,y,z,w,h,d,r),uv=o.geometry.attributes.uv;
    const n=o.geometry.attributes.normal,xyz=o.geometry.attributes.position;
    for(let i=0;i<uv.count;i++){
      const X=xyz.getX(i),Y=xyz.getY(i),Z=xyz.getZ(i);
      const t=along==='x'?X:Z;
      const u=along==='x'?Z:X;
      const side=Math.abs(n.getY(i))>.6;
      const end=along==='x'?Math.abs(n.getX(i))>.71:Math.abs(n.getZ(i))>.71;
      const v=(side?u:Y);
      uv.setXY(i,(end?u:t)*.733+z*.39+.5,v/(side?(along==='x'?d:w):h)+.5);
    }
    return o;
  }
  function nail(x,y,z,axis,sign=1,r=.021){
    const a=axis==='x'?sign:0,b=axis==='y'?sign:0,c=axis==='z'?sign:0;
    drum(p,washer,x,y,z,r*1.36,.01,axis,10);
    drum(p,rivet,x+.012*a,y+.012*b,z+.012*c,r,.022,axis,6);
  }

  // Tongued boards rest on eight shaped rafters, secured to transverse I purlins.
  for(let i=0;i<20;i++)
    woodwork(wood[(5*i+1)%3],0,-.061,1.9-i*.2,3.995,.085,.198,'x',.006);
  block(p,shade,0,-.018,0,4,.024,4,.002);
  const centers=[-1.884,-1.349,-.811,-.268,.268,.811,1.349,1.884];
  for(const [i,x] of centers.entries()){
    woodwork(wood[i%2],x,-.214,0,.179,.244,3.924,'z',.018);
    for(const s of [-1,1]){
      // Forged stirrups and square projecting end grain at the eaves.
      block(p,shoe,x,-.219,s*1.817,.198,.261,.098,.012);
      block(p,teal,x,-.324,s*1.831,.208,.062,.198,.009);
      block(p,paint,x,-.249,s*1.959,.136,.119,.017,.009);
      nail(x,-.249,s*1.972,'z',s,.02);
    }
  }
  for(const z of [-1.588,.045,1.588]){
    block(p,teal,0,-.344,z,4,.044,.204,.009);
    block(p,teal,0,-.441,z,4,.172,.042,.009);
    block(p,teal,0,-.534,z,4,.043,.182,.007);
    for(const x of centers){
      block(p,shoe,x,-.438,z,.04,.159,.171,.006);
      drum(p,washer,x,-.556,z,.033,.017,'y',10);
      drum(p,rivet,x,-.572,z,.022,.023,'y',6);
    }
    for(const sign of [-1,1]){
      const X=sign*1.943;
      block(p,teal,X,-.422,z,.078,.2,.185,.012);
      block(p,shoe,sign*1.977,-.296,z,.027,.32,.146,.012);
      nail(X+sign*.028,-.205,z,'x',sign,.017);
      nail(X+sign*.028,-.409,z,'x',sign,.017);
    }
  }

  // Each pan is slightly dished between seams. The hand-folded locks are staggered.
  const pos=[],color=[],uv=[];
  function panel(a,b,c,tint){
    for(const [x,y,z] of [a,b,c]){
      pos.push(x,y,z);uv.push(.5+x/4,.5-z/4);color.push(tint.r,tint.g,tint.b);
    }
  }
  const tone=[0xf8f1da,0xeefafb,0xe1f4e9,0xfafff8,0xf6efe1,0xdbecea,0xf0faf2,0xe9f3ea];
  for(let i=0;i<8;i++){
    const x=-2+i*.5;
    const cuts=i%2?[-2,-1.375,.012,1.393,2]:[-2,-.679,.676,2];
    for(let j=0;j<cuts.length-1;j++){
      const z0=cuts[j],z1=cuts[j+1];
      const tint=new THREE.Color(tone[(i*5+j*3)%8]).multiplyScalar(1+(j%2?.037:-.025));
      const point=(k,z)=>[x+k*.0625,.002+.006*Math.cos(k*Math.PI/4)+.002*Math.sin(i*.816+j*2+k),z];
      for(let k=0;k<8;k++){
        const a=point(k,z0),b=point(k,z1),c=point(k+1,z1),d=point(k+1,z0);
        panel(a,b,c,tint);panel(a,c,d,tint);
      }
      if(j){
        block(p,lock,x+.25,.012,z0,.486,.022,.05,.007);
        block(p,i===5&&j===1?worn:bloom,x+.25,.023,z0+.013,.479,.011,.013,.005);
      }
    }
  }
  const g=new THREE.BufferGeometry();
  for(const [key,data,n] of [['position',pos,3],['color',color,3],['uv',uv,2]])
    g.setAttribute(key,new THREE.Float32BufferAttribute(data,n));
  g.computeVertexNormals();put(p,sky,g,0,0,0);
  // Thin turned lock with a rounded fold. The last half-lock on each side
  // shoulders its counterpart on the neighbouring bay.
  for(let i=0;i<=8;i++){
    const edge=i===0||i===8,x=-2+i*.5+(edge?(i===0?.011:-.011):0);
    block(p,standing,x,.035,0,edge?.019:.031,.076,3.992,.007);
    block(p,bloom,x,.074,0,edge?.021:.044,.028,3.992,.009);
    for(const z of [-1.693,1.693]){
      block(p,worn,x,.049,z,edge?.021:.053,.082,.074,.006);
    }
  }
  // Drip hem and high edge cap. A traditional two-tone fascia hides the board ends.
  for(const s of [-1,1]){
    block(p,paint,0,-.108,s*1.975,4,.146,.043,.005);
    block(p,ivory,0,-.15,s*1.996,4,.017,.008,.002);
    block(p,standing,0,.019,s*1.939,4,.035,.12,.008);
    block(p,worn,0,-.017,s*1.985,4,.084,.03,.006);
    block(p,worn,0,.032,s*1.982,4,.027,.034,.007);
    for(let i=0;i<8;i++)drum(p,rivet,-1.75+i*.5,-.095,s*1.997,.018,.006,'z',8);
  }
  const rise=Math.tan(Math.PI/6);
  const shear=new THREE.Matrix4().set(1,0,0,0,0,1,-rise,2*rise,0,0,1,0,0,0,0,1);
  return combine(p,'Single-pitch copper shed roof · 4 m bay',shear);
}
