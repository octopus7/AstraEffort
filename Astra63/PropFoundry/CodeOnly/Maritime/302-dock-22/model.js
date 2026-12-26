import * as THREE from 'three';

const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const PI=Math.PI;
function stock(w,h,d,r) {
  if (!r) return new THREE.BoxGeometry(w,h,d);
  const pos=[],norm=[],uv=[],extent=[w/2,h/2,d/2];
  r=Math.min(r,...extent.map(x=>x*.85));
  function corner(sign,axis) {
    return V(...extent.map((v,i)=>(v-(axis===i?0:r))*sign[i]));
  }
  function face(points,normal) {
    normal.normalize();
    const [a,b,c]=points;
    if (b.clone().sub(a).cross(c.clone().sub(a)).dot(normal)<0) points.reverse();
    const t=normal.toArray().map(Math.abs), dominant=t.indexOf(Math.max(...t));
    for (const index of (points.length===3?[0,1,2]:[0,1,2,0,2,3])) {
      const p=points[index],n=normal.clone();
      for(let i=0;i<3;i++) if (Math.abs(Math.abs(p.getComponent(i))-extent[i])<1e-6) {
        n.setComponent(i,n.getComponent(i)+Math.sign(p.getComponent(i))*.56);
      }
      pos.push(...p.toArray());
      norm.push(...n.normalize().toArray());
      uv.push(dominant===0?p.z:p.x,dominant===1?p.z:p.y);
    }
  }
  for(let axis=0;axis<3;axis++) for(const s of [-1,1]){
    const first=(axis+1)%3, second=(axis+2)%3;
    const signs=[0,0,0];
    signs[axis]=s;
    const n=V(...signs);
    face([[-1,-1],[-1,1],[1,1],[1,-1]].map(([a,b])=>{
      signs[first]=a; signs[second]=b; return corner(signs,axis);
    }),n);
    for (const f of [-1,1]){
      signs[first]=f;signs[second]=-1;
      const p=corner(signs,axis),q=corner(signs,first);
      signs[second]=1;
      face([p,q,corner(signs,first),corner(signs,axis)],n.clone().setComponent(first,f));
    }
  }
  for(const x of [-1,1]) for(const y of [-1,1]) for(const z of [-1,1]){
    face([0,1,2].map(i=>corner([x,y,z],i)),V(x,y,z));
  }
  const g=new THREE.BufferGeometry();
  for(const [key,a,n] of [['position',pos,3],['normal',norm,3],['uv',uv,2]]) g.setAttribute(key,new THREE.Float32BufferAttribute(a,n));
  return g;
}

function workshop(seed) {
  const groups=new Map(),root=new THREE.Group();
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  let matrix=new THREE.Matrix4();
  const material=(name,color,roughness=.7,metalness=0,map=null)=>new THREE.MeshStandardMaterial({
    name,color,roughness,metalness,map,vertexColors:true
  });
  function frame(x,y,z,yaw,draw) {
    const parent=matrix;
    matrix=parent.clone().multiply(new THREE.Matrix4().makeRotationY(yaw).setPosition(x,y,z));
    draw();matrix=parent;
  }
  const quaternion=rot=>rot?.isQuaternion?rot:new THREE.Quaternion().setFromEuler(new THREE.Euler(...(rot||[0,0,0])));
  function add(geo,mat,x,y,z,rot,tint=1) {
    const local=new THREE.Matrix4().makeRotationFromQuaternion(quaternion(rot)).setPosition(x,y,z);
    geo.applyMatrix4(matrix.clone().multiply(local));
    const {position:p,normal:n,uv}=geo.attributes,indices=geo.index;
    if (!groups.has(mat)) groups.set(mat,{position:[],normal:[],uv:[],color:[],index:[]});
    const batch=groups.get(mat),start=batch.position.length/3;
    for (let i=0;i<p.count;i++) {
      batch.position.push(p.getX(i),p.getY(i),p.getZ(i));
      batch.normal.push(n.getX(i),n.getY(i),n.getZ(i));
      batch.uv.push(uv?.getX(i)||0,uv?.getY(i)||0);
      const t=typeof tint==='function'?tint(p.getX(i),p.getY(i),p.getZ(i)):tint;
      if (typeof t==='number') batch.color.push(t,t,t); else batch.color.push(...t);
    }
    for (let i=0;i<(indices?.count||p.count);i++) batch.index.push(start+(indices?indices.getX(i):i));
    geo.dispose();
  }
  function box(mat,x,y,z,w,h,d,r=0,rot=null,tint=1) {
    add(stock(w,h,d,r),mat,x,y,z,rot,tint);
  }
  function rod(mat,a,b,r,sides=12,rt=r,tint=1) {
    const u=V(...a),v=V(...b),dir=v.clone().sub(u);
    const q=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),dir.clone().normalize());
    const center=u.lerp(v,.5);
    add(new THREE.CylinderGeometry(rt,r,dir.length(),sides),mat,...center.toArray(),q,tint);
  }
  function strap(mat,a,b,w,d,r=.008,tint=1) {
    const u=V(...a),v=V(...b),dir=v.clone().sub(u);
    const q=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),dir.clone().normalize());
    box(mat,...u.lerp(v,.5).toArray(),w,dir.length(),d,r,q,tint);
  }
  function ring(mat,x,y,z,r,t,rot=null,sides=24,profile=7) {
    add(new THREE.TorusGeometry(r,t,profile,sides),mat,x,y,z,rot);
  }
  function finish() {
    for (const [mat,part] of groups) {
      const g=new THREE.BufferGeometry();
      for (const key of ['position','normal','uv','color']) g.setAttribute(key,new THREE.Float32BufferAttribute(part[key],key==='uv'?2:3));
      g.setIndex(part.index);
      const obj=new THREE.Mesh(g,mat);
      obj.name=mat.name;root.add(obj);
    }
    return root;
  }
  return {material,random,frame,add,box,rod,strap,ring,finish};
}

// Irregular flecks in a split block, repeated in world metres.
function quarryTexture(random) {
  if (typeof document==='undefined') return null;
  const c=document.createElement('canvas');
  c.width=c.height=512;
  const ctx=c.getContext('2d');
  ctx.fillStyle='#f0eee8';ctx.fillRect(0,0,512,512);
  for(let i=0;i<6200;i++){
    const r=1+random()**8*12,x=random()*512,y=random()*512;
    ctx.fillStyle=i%3?'rgba(94,77,60,.084)':'rgba(255,254,245,.4)';
    ctx.beginPath();ctx.ellipse(x,y,r*.85,r*.36,random()*1.2-.6,0,PI*2);ctx.fill();
  }
  for(let i=0;i<90;i++){
    const x=random()*512,y=random()*512;
    ctx.strokeStyle='rgba(89,81,59,.18)';ctx.lineWidth=.5+random();
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+7,y+1);ctx.lineTo(x+random()*24+6,y+random()*5);ctx.stroke();
  }
  const map=new THREE.CanvasTexture(c);
  map.colorSpace=THREE.SRGBColorSpace;map.wrapS=map.wrapT=THREE.RepeatWrapping;
  map.anisotropy=4;map.repeat.set(1.15,1.15);
  return map;
}

export const view=[.51,.394,1];

// Four metre repeat. End cuts at x=±2, towpath y=2.50, canal on +Z.
// Drain opening is clear through the masonry apart from its removable iron grate.
export function createProp(){
  const {material,random,add,box,rod,ring,finish}=workshop(30222);
  const pores=quarryTexture(random);
  const red=material('Hand pressed red clay',0xba6144,.89,0,pores);
  const fired=material('Overfired header brick',0x994737,.89,0,pores);
  const plum=material('Blue Staffordshire engineering brick',0x5e5c68,.83,0,pores);
  const coping=material('Warm fossil limestone',0xd2bda1,.82,0,pores);
  const voussoir=material('Chiselled arch stone',0xc7aa8c,.89,0,pores);
  const step=material('Salt stained foundation granite',0x82847b,.88,0,pores);
  const mortar=material('Hydraulic lime mortar',0x958776,.99,0,pores);
  const cast=material('Pitch blackened iron',0x304046,.54,.45);
  const green=material('Worn marine green paint',0x305b58,.48,.32);
  const bronze=material('Oxidised wrought iron',0x905332,.58,.49);
  const nut=material('Worn gunmetal',0xc5965c,.41,.59);
  const moss=material('Mossy water line',0x71744c,.95,0,pores);
  const foot=.39,rise=.126, spring=foot+3*rise, inside=.428, outside=.63, top=spring+outside;
  function slab(m,points,depth,b=.005,t=1,z=0){
    const shape=new THREE.Shape(points.map(([u,v])=>new THREE.Vector2(u,v)));
    const g=new THREE.ExtrudeGeometry(shape,{depth:depth-2*b,bevelSize:b,bevelThickness:b,bevelSegments:1,bevelEnabled:b>0,curveSegments:5});
    add(g,m,0,0,z-depth/2+b,null,t);
  }
  function curve(y,r){
    return Math.sqrt(Math.max(0,r*r-Math.max(0,y-spring)**2));
  }
  function damp(y){
    return .6+.4*Math.min(1,Math.max(0,(y-.25)/.66));
  }
  const arc=Array.from({length:29},(_,i)=>{
    const a=i/28*PI;return [inside*Math.cos(a),spring+inside*Math.sin(a)];
  });
  // Recessed mortar bed. The cutout is arched on both elevations.
  slab(mortar,[[-1.949,0],[-1.949,2.4],[1.949,2.4],[1.949,0],[inside,0],...arc,[-inside,0]],
    .617,0,(x,y)=>damp(y));
  function course(m,count,y,h,d,r,shift=0,variation=.1){
    const step=4/count;
    for(let i=shift?-1:0;i<count;i++) {
      const x0=Math.max(-2,-2+(i+shift)*step),x1=Math.min(2,-2+(i+1+shift)*step);
      const l=x0===-2?x0:x0+.003,rr=x1===2?x1:x1-.003;
      const t=1+variation*(random()*2-1);
      box(m,(l+rr)/2,y,0,rr-l,h,d,r,null,(x,y)=>t*damp(y));
    }
  }
  // Projecting base in two tied courses, with a separate offset stave at the tide.
  course(step,6,.104,.208,.91,.018);
  course(step,6,.27,.126,.824,.013,.5);
  course(voussoir,4,.361,.057,.796,.009);
  function brickTint(tone,offset){
    return (x,y,z)=>{
      const algae=Math.max(0,Math.min(1,(.84-y+.035*Math.sin(5*x))/.44));
      const stain=z>0?Math.max(0,1-Math.abs(Math.abs(x)-1.337)/.28)*Math.max(0,1-Math.abs(y-1.37)/.5):0;
      const f=tone*damp(y)*(1-.2*stain);
      return [f*(1+offset-.29*algae),f*(1-.18*stain+.105*algae),f*(1-offset*.8+.12*algae)];
    };
  }
  function sampleClay(y){
    const f=random();
    return y<.6&&f<.29?plum:f<.2?fired:red;
  }
  function clay(l,r,y,offset=.126,force=null){
    const depth=.656+.014*random();
    const tint=brickTint(.8+random()*.37,(random()-.5)*.11);
    const left=l< -1.999?-2:l+.0045,right=r>1.999?2:r-.0045;
    box(force||sampleClay(y),(left+right)/2,y+offset*.5,0,right-left,offset-.008,depth,.008,null,tint);
  }
  // The closers are cut to the extrados of the arch one course at a time.
  for(let i=0;i<14;i++){
    const y=foot+i*rise, arch=i<8;
    const a=curve(y,outside),header=i===3||i===11,w=header?1/6:1/3;
    if(i===7) {
      for (const s of [-1,1]){
        const outline=[[s*.492,y+.008],[s*.492,y+rise-.008]];
        for(let k=0;k<=10;k++){
          const yy=y+rise-.008-k*(rise-.016)/10;
          outline.push([s*(curve(yy,outside)+.009),yy]);
        }
        slab(fired,outline,.662,.004,brickTint(.95,.04));
      }
      // Fill the small crown between the last two springers.
      slab(fired,[[-.166,top-.005],[0,top-.03],[.166,top-.005]],.654,.002);
    }
    const edges=[];
    for(let j=0;j<4/w+1;j++){
      const offset=(i%2&&!header)?w/2:0;
      const x=-2+offset+j*w;
      if(x>-2.0001&&x<2.0001) edges.push(x);
    }
    if(edges[0]>-1.999) edges.unshift(-2);
    if(edges.at(-1)<1.999) edges.push(2);
    if(arch) {
      for(const s of [-1,1]){
        const cut=i===7?.5:edges.filter(v=>v>a+.09)[0];
        if(i!==7){
          const pts=[[s*(cut-.009),y+.009],[s*(cut-.009),y+rise-.009]];
          for(let k=0;k<=5;k++) {
            const yy=y+rise-.009-k*(rise-.018)/5;
            pts.push([s*(curve(yy,outside)+.011),yy]);
          }
          slab(sampleClay(y),pts,.661,.004,brickTint(.86+random()*.24,0));
        }
        const cuts=edges.filter(x=>x>=cut-.0001);
        for(let j=0;j<cuts.length-1;j++) {
          const x=s*cuts[j],xx=s*cuts[j+1];
          clay(Math.min(x,xx),Math.max(x,xx),y);
        }
      }
    } else {
      if(i>=8&&i<11) edges.push(-5/3,-1,1,5/3);
      edges.sort((a,b)=>a-b);
      for(let j=0;j<edges.length-1;j++){
        const l=edges[j],r=edges[j+1],x=Math.abs((l+r)*.5);
        if((i>=8&&i<11&&x>1&&x<5/3)||r-l<.02) continue;
        clay(l,r,y);
      }
    }
  }
  // Segmented arch ring, projecting keystone and ragged moss at splash height.
  for(let i=0;i<13;i++){
    const a=i/13*PI+.019,b=(i+1)/13*PI-.019,k=i===6;
    const lower=inside+.004-(k?.024:0),upper=outside-.005;
    const polar=(r,t)=>[r*Math.cos(t),spring+r*Math.sin(t)];
    slab(k?coping:voussoir,[polar(lower,a),polar(upper,a-.006),polar(upper,b+.006),polar(lower,b)],
      k?.806:.752,.007,.87+.19*random());
  }
  for(const s of [-1,1]){
    box(voussoir,s*.529,.546,0,.195,.302,.761,.012,null,.79);
    box(coping,s*.525,.735,0,.244,.069,.802,.007,null,.86);
    for(let k=0;k<6;k++){
      const x=s*(.74+k*.216+random()*.041),h=.035+random()**2*.065,w=.05+random()*.09;
      const m=[[x-w,.383],[x+w,.383]];
      for(let j=0;j<=14;j++) {
        const a=PI*j/14;
        m.push([x+w*Math.cos(a),.389+h*Math.sin(a)*(.21+.72*random())]);
      }
      slab(moss,m,.019,.001,.84+random()*.16,.329);
    }
  }
  const archBand=[];
  for (let k=0;k<=24;k++) archBand.push([.44*Math.cos(k/24*PI),spring+.44*Math.sin(k/24*PI)]);
  for (let k=24;k>=0;k--) archBand.push([.389*Math.cos(k/24*PI),spring+.389*Math.sin(k/24*PI)]);
  slab(cast,archBand,.064,.004,1,.197);
  for(const s of [-1,1]) box(cast,s*.412,.576,.197,.055,.383,.063,.006);
  for(let i=-3;i<=3;i++){
    const x=.107*i,y=spring+Math.sqrt(.409*.409-x*x);
    rod(cast,[x,.382,.198],[x,y,.198],.018,9);
    rod(bronze,[x,.39,.198],[x,.488,.198],.021,9);
  }
  for(const y of [.468,.757]){
    box(green,0,y,.234,.864,.067,.036,.006);
    for(const x of [-.367,0,.367]) rod(nut,[x,y,.248],[x,y,.267],.016,7);
  }
  // Pair of through-bolted tow rings carried on individual dressed ashlar pads.
  for(const s of [-1,1]){
    const x=s*4/3, y=1.587;
    box(voussoir,x,y,0,.656,.368,.743,.024,null,.94);
    box(cast,x,y,.386,.361,.247,.047,.021);
    box(green,x,y,.413,.315,.208,.034,.014);
    box(cast,x,y,-.383,.24,.21,.042,.019);
    for(const t of [-1,1]) for(const j of [-1,1]){
      rod(nut,[x+t*.109,y+j*.068,.425],[x+t*.109,y+j*.068,.454],.02,6);
    }
    rod(bronze,[x,y,-.438],[x,y,.501],.057,14);
    rod(cast,[x,y,-.448],[x,y,-.395],.073,6);
    ring(nut,x,y,.452,.057,.012,null,16,6);
    ring(cast,x,y-.015,.51,.061,.024,[0,PI/2,0],18,8);
    ring(cast,x,y-.213,.507,.173,.032,[-.11,0,0],30,9);
    const grip=new THREE.TorusGeometry(.173,.034,9,9,PI*.6);
    add(grip,bronze,x,y-.213,.507,[-.11,0,PI*1.2]);
  }
  // A dark soldier course tucks under two independent drip bands.
  for(let i=0;i<30;i++) clay(-2+i/7.5,-2+(i+1)/7.5,2.154,.161,i%5===0?plum:fired);
  course(step,5,2.345,.06,.756,.009,.5);
  course(coping,5,2.4375,.125,.858,.017);
  return finish();
}

