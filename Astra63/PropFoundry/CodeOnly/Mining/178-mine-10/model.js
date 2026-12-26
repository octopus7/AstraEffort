import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Repeat at 4 m along X, cuts at X = ±2. 600 mm between inside head faces,
// Z = ±.324 rail centres, sleeper soles Y = 0 and wheel contact Y = .20 m.
export const view=[1.4,1.05,1];
export function createProp(){
  const out=new THREE.Group(), sets=new Map();
  out.name='600 mm colliery permanent way';
  function M(name,color,metalness=.48,roughness=.59,map=null){
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness,map});
  }
  function batch(m,g){
    if(!sets.has(m))sets.set(m,[]);
    sets.get(m).push(g.index?g.toNonIndexed():g);
  }
  function block(m,x,y,z,w,h,d,b=0,skew=0){
    const g=b?new RoundedBoxGeometry(w,h,d,1,b):new THREE.BoxGeometry(w,h,d);
    batch(m,g.rotateY(skew).translate(x,y,z));
  }
  function pin(m,x,y,z,r,h,n=10,horizontal=false){
    const g=new THREE.CylinderGeometry(r*.94,r,h,n);
    if(horizontal)g.rotateX(Math.PI*.5);
    batch(m,g.translate(x,y,z));
  }
  let seed=17818;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const iron=M('Hot rolled iron','#6b5142'),
    mill=M('Iron scale under the head','#56443b',.55),
    foot=M('Orange foot corrosion','#905035',.38,.69),
    cut=M('Cold cut steel ends','#606267',.61),
    top=M('Mirror worn running surface','#c6cece',.73,.28),
    shoulder=M('Polished steel shoulder','#8c9294',.65,.43),
    plate=M('Old blue cast chairs','#2f4c4f',.48,.62),
    clamp=M('Raised chair lugs','#517277',.52),
    fish=M('Rolled splice plates','#465253',.57),
    scale=M('Rust bloom around spike holes','#aa6436',.39),
    nuts=M('Hammered square dog spikes','#ab9170',.61,.49),
    dark=M('Soot darkened washers','#353738',.61);

  // Hand-hewn ties, cut across the grain at the ends. A different strip of
  // the plank atlas is used on each tie. The bottom band carries the end grain.
  function woodAtlas(){
    if(typeof document==='undefined')return null;
    const c=document.createElement('canvas');c.width=1536;c.height=2048;
    const ctx=c.getContext('2d');
    let k=90197;
    const r=()=>((k=Math.imul(1664525,k)+1013904223>>>0)/4294967296);
    const tones=['#8f5d3d','#815139','#9b613d','#75503b','#9e7049','#a0724d','#865f43','#8b583c','#86523a','#9d724d'];
    function fill(col){ctx.fillStyle=col;ctx.fillRect(0,0,1536,176)}
    for(let i=0;i<10;i++){
      ctx.save();ctx.translate(0,i*176);ctx.beginPath();ctx.rect(0,0,1536,176);ctx.clip();
      fill(tones[i]);
      const u=225+1050*r(),v=37+99*r();
      const bend=(x,y)=>{
        const f=Math.exp(-((x-u)**2/8400))*(y-v)*Math.exp(-((y-v)**2/740));
        return y+f*1.8+2*Math.sin(x*.012+y*.024)+1.2*Math.sin(x*.025+y*.01+i);
      };
      for(let j=0;j<470;j++){
        const a=r()*1660-182,b=a+15+780*r()**2,z=176*r(),th=.5+5*r()**3;
        ctx.beginPath();
        for(let x=a;x<=b;x+=9)ctx.lineTo(x,bend(x,z));
        for(let x=b;x>=a;x-=9)ctx.lineTo(x,bend(x,z)+Math.sin(3.14159*(x-a)/(b-a))*th);
        ctx.fillStyle=r()>.4?'rgba(53,27,19,'+(.1+r()*.33)+')':'rgba(255,23'+Math.floor(10*r())+',161,'+(.05+r()*.21)+')';
        ctx.fill();
      }
      for(let j=5;j>0;j--){
        ctx.beginPath();ctx.ellipse(u,v,6*j,2.4*j,.025,0,6.28319);
        ctx.fillStyle='rgba(51,27,18,.19)';ctx.fill();
        ctx.strokeStyle='rgba(62,34,26,.42)';ctx.stroke();
      }
      // Checks lead in from the saw cuts. Oil spreads beside each rail seat.
      for(let j=0;j<8;j++){
        const s=j%2===0?1:-1,a=s>0?-3:1539,z=r()*164+6,b=70+310*r();
        const pts=Array.from({length:7},(_,i)=>[a+s*i*b/6,z+3*Math.sin(i*1.7)+3*r()]);
        ctx.beginPath();
        for(const [x,y] of pts)ctx.lineTo(x,y);
        for(let n=6;n>=0;n--)ctx.lineTo(pts[n][0],pts[n][1]+(6-n)*1.31);
        ctx.fillStyle='rgba(44,24,15,.74)';ctx.fill();
      }
      for(const x of [0,339,1197,1536]){
        const f=ctx.createLinearGradient(x-195,0,x+195,0);
        f.addColorStop(0,'rgba(39,24,19,0)');f.addColorStop(.5,'rgba(37,21,17,.44)');f.addColorStop(1,'rgba(46,27,17,0)');fill(f);
      }
      for(let j=0;j<850;j++){
        ctx.fillStyle=r()>.5?'rgba(26,16,12,.23)':'rgba(230,204,135,.28)';
        ctx.fillRect(r()*1536,r()*176,1+r()*5,r()*2);
      }
      ctx.restore();
    }
    for(let i=0;i<3;i++){
      ctx.save();ctx.translate(i*512,1760);ctx.beginPath();ctx.rect(0,0,512,288);ctx.clip();
      ctx.fillStyle=['#75472a','#804f35','#89593a'][i];ctx.fillRect(0,0,512,288);
      const x=i*164+40,y=191+i*52;
      for(let j=0;j<68;j++){
        const a=9+j*11+r()*4;
        ctx.beginPath();ctx.ellipse(x,y,a*1.28,a,.132,0,Math.PI*2);
        ctx.strokeStyle=j%4?'rgba(57,28,18,.32)':'rgba(250,209,112,.21)';
        ctx.lineWidth=1+r()*4;ctx.stroke();
      }
      for(let j=0;j<4;j++){
        const x=30+r()*436,z=r()*207+49;
        ctx.beginPath();ctx.moveTo(x,-2);ctx.lineTo(x+5,40);
        ctx.lineTo(x-17,z*.58);ctx.lineTo(x-25,z);ctx.lineTo(x-12,z*.57);
        ctx.lineTo(x+14,36);ctx.lineTo(x+10,-2);ctx.fillStyle='#402718';ctx.fill();
      }
      ctx.restore();
    }
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;
    t.name='Heartwood, spike staining and end checks';return t;
  }
  const atlas=woodAtlas();
  const topOak=M('Creosote soaked sleepers',atlas?'#ffffff':'#99653f',0,.86,atlas),
    sideOak=M('Rough cut sleeper flanks',atlas?'#d9c6b7':'#825335',0,.91,atlas);
  function tie(x,w,d,yaw,i){
    const g=new RoundedBoxGeometry(w,.096,d,1,.012);
    const pos=g.attributes.position,uv=g.attributes.uv,n=g.attributes.normal;
    const a=rand()*.009,b=rand()*.014;
    for(let j=0;j<pos.count;j++){
      const X=pos.getX(j),Y=pos.getY(j),Z=pos.getZ(j),end=Math.abs(n.getZ(j))>.56;
      const t=X/w+.5,v=Y/.096+.5,u=Z/d+.5;
      if(end)uv.setXY(j,((i%3)+.03+.93*t)/3,.140625*(.025+.946*v));
      else uv.setXY(j,.008+u*.984,1-(i+.019+.962*(Math.abs(n.getY(j))>.51?t:v))*176/2048);
      if(end){
        const dent=Z>0?a*(1-v)*t:b*v*(1-t);
        pos.setZ(j,Z-Math.sign(Z)*dent);
      }
    }
    // Use the shaded timber tint for the darker, more recently tarred ties.
    batch(i===2||i===6?sideOak:topOak,g.rotateY(yaw).translate(x,.048,0));
  }

  // Section traced round a narrow flat-bottom rail. The table also selects
  // the finish on the segment leading from each vertex to its successor.
  const profile=[
    [-.043,.112,iron],[.043,.112,foot],[.047,.115,foot],[.047,.121,iron],
    [.041,.124,foot],[.014,.128,iron],[.006,.135,iron],[.006,.168,mill],
    [.018,.172,mill],[.024,.176,iron],[.024,.192,shoulder],[.021,.197,top],
    [.015,.20,top],[-.015,.20,top],[-.021,.197,shoulder],[-.024,.192,iron],
    [-.024,.176,mill],[-.018,.172,mill],[-.006,.168,iron],[-.006,.135,iron],
    [-.014,.128,foot],[-.041,.124,iron],[-.047,.121,foot],[-.047,.115,foot]
  ];
  function face(m,vertices){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(vertices.flat(),3));
    g.computeVertexNormals();batch(m,g);
  }
  const ends=THREE.ShapeUtils.triangulateShape(profile.map(([z,y])=>new THREE.Vector2(z,y)),[]);
  function track(a,b,z){
    function v(x,i){return [x,profile[i][1],z+profile[i][0]]}
    for(let i=0;i<profile.length;i++){
      const j=(i+1)%profile.length;
      face(profile[i][2],[v(a,i),v(b,i),v(b,j),v(a,i),v(b,j),v(a,j)]);
    }
    for(const [i,j,k] of ends)face(cut,[v(a,i),v(a,j),v(a,k),v(b,i),v(b,k),v(b,j)]);
  }
  for(const s of [-1,1]){
    const z=s*.324,x=s===1?0:-.4;
    track(-2,x-.002,z);track(x+.002,2,z);
    // Stagger the joints by one tie space. Fishplates clasp both web faces.
    for(const side of [-1,1]){
      block(fish,x,.15,z+side*.012,.312,.04,.014,.003);
      for(const dx of [-.117,-.043,.043,.117]){
        pin(scale,x+dx,.15,z+side*.02,.015,.005,10,true);
        pin(side===1?nuts:dark,x+dx,.15,z+side*.026,.011,.014,6,true);
      }
    }
  }
  for(let i=0;i<10;i++){
    const x=(i-4.5)*.4+(rand()-.5)*.017;
    const yaw=(rand()-.5)*.035;
    tie(x,.18+.021*rand(),1.103+.073*rand(),yaw,i);
    for(const s of [-1,1]){
      const z=s*.324,mid=x+z*Math.sin(yaw);
      block(plate,mid,.104,z,.152,.016,.228,.004);
      for(const side of [-1,1]){
        const Z=z+side*.074,X=mid+side*.016;
        block(clamp,mid,.119,z+side*.063,.126,.016,.033,.004);
        // Square-headed dog spike with a hooked toe bearing on the rail foot.
        pin(scale,X,.12,Z,.027,.008,8);
        block(dark,X,.127,Z,.036,.026,.033,.003);
        block(nuts,X,.143,Z-side*.014,.044,.019,.056,.004,(rand()-.5)*.18);
      }
    }
  }
  for(const [m,geos] of sets){
    const mesh=new THREE.Mesh(mergeGeometries(geos),m);mesh.name=m.name;out.add(mesh);
  }
  return out;
}
