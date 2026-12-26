import * as THREE from 'three';

// Fractured 4 x 4 m footway, 800 mm flags. Outside joints are half width
// for tiling. All settlement, broken faces and loose fill sit below grade y=0.
export const view=[.27,1.54,1];

function weather(rand){
  if(typeof document==='undefined')return null;
  const c=document.createElement('canvas'), n=512;
  c.width=c.height=n;
  const ctx=c.getContext('2d'), data=ctx.createImageData(n,n);
  const f=Float32Array.from({length:256*256},()=>rand()-.5);
  function noise(x,z){
    const a=Math.floor(x),b=Math.floor(z),u=x-a,v=z-b;
    const h=(s,t)=>f[(s&255)+(t&255)*256];
    return (1-v)*((1-u)*h(a,b)+u*h(a+1,b))+v*((1-u)*h(a,b+1)+u*h(a+1,b+1));
  }
  for(let y=0,i=0;y<n;y++)for(let x=0;x<n;x++){
    const rough=noise(x/4,y/4), iron=noise(x/18+rough,y/18+rough);
    const wash=noise(x/79+iron,y/65+iron);
    const speck=rand(), pit=speck>.974?-71:speck<.05?43:0;
    const v=217+(speck-.5)*42+rough*35+iron*38+wash*36+pit;
    const rust=Math.max(0,iron+wash*.65-.12);
    data.data[i++]=v+rust*26;data.data[i++]=v;data.data[i++]=v-39*rust;data.data[i++]=255;
  }
  ctx.putImageData(data,0,0);
  const map=new THREE.CanvasTexture(c);
  map.wrapS=map.wrapT=THREE.RepeatWrapping;
  map.name='Weathered siliceous stone with iron staining';
  map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
  return map;
}

export function createProp(){
  const group=new THREE.Group(); group.name='Subsided paving flags';
  const stream=s=>()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296);
  const rand=stream(1394444213);
  const pick=a=>a[Math.floor(rand()*a.length)];
  const map=weather(stream(34741));
  const pos=[], color=[], uv=[];
  let offset=[0,0];
  function vert(p,y,c,shade=1){return [p[0],y,p[1],c.r*shade,c.g*shade,c.b*shade]}
  function tri(a,b,c){
    for(const [x,y,z,r,g,k] of [a,b,c]){
      pos.push(x,y,z);color.push(r,g,k);uv.push((x+y)*.68+offset[0],(z-y)*.68+offset[1]);
    }
  }
  const quad=(a,b,c,d)=>{tri(a,b,c);tri(a,c,d)};
  function mix(a,b,t){return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]}
  function dist(a,b){return Math.hypot(a[0]-b[0],a[1]-b[1])}
  // Bearings 0..4 walk the slab perimeter, clockwise from its back-left corner.
  // Adjacent fracture tips coincide. The major diagonal crosses seven flags.
  const faults={
    '-2,1':[[.62,.71],[1.6,2.7],.21],
    '-1,1':[[.37,.46],[.58,2.3,3.4],.78],
    '0,1':[[.69,.39],[.68,1.53],.65],
    '1,1':[[.55,.41],[2.29,3.47],.27],
    '-1,0':[[.43,.56],[1.55,2.42,3.65],.86],
    '0,0':[[.5,.52],[.28,.85,1.37,1.86,2.32,3.45],1.25],
    '1,0':[[.45,.26],[.4,3.63],.81],
    '-1,-1':[[.69,.49],[.42,1.76],.28],
    '0,-1':[[.17,.75],[2.72,3.24],.72],
    '1,-1':[[.57,.6],[.61,1.54,2.6],.64],
    '2,-1':[[.39,.43],[.65,3.46],.24]
  };
  const loop=[[0,0],[1,0],[1,1],[0,1]];
  function perimeter(b){
    const i=Math.floor(b);
    return mix(loop[i%4],loop[(i+1)%4],b-i);
  }
  // Once split, the pieces settle by different amounts into a local washout.
  function shard(corners,C,damage){
    const n=corners.length;
    const rim=[];
    // At a sheared face the lips have lost more material than at a sound joint.
    const interior=p=>Math.min(1,Math.max(0,(.383-Math.max(
      Math.abs(p[0]-.8*Math.round(p[0]/.8)),Math.abs(p[1]-.8*Math.round(p[1]/.8))))/.11));
    const O=[0,0];
    for(const p of corners){O[0]+=p[0]/n;O[1]+=p[1]/n}
    for(let i=0;i<n;i++){
      const a=corners[(i+n-1)%n], b=corners[i], c=corners[(i+1)%n];
      const span=Math.min(.29*dist(a,b),.27*dist(b,c));
      const r=Math.min(span,.008+rand()**2*.039);
      const before=mix(b,a,r/dist(a,b)),after=mix(b,c,r/dist(b,c));
      const move=p=>mix(p,O,(.006+.033*interior(p))*damage**.76/Math.max(.17,dist(O,p)));
      rim.push(move(before),move(after));
      if(dist(b,c)>.4&&rand()<.52){
        const t=.25+rand()*.43;
        rim.push(move(mix(b,c,t-.048)),mix(mix(b,c,t),O,.04+rand()*.047),move(mix(b,c,t+.061)));
      }
    }
    const m=rim.length;
    const pitch=(rand()-.5)*.085*damage, roll=(rand()-.5)*.08*damage;
    const height=p=>pitch*(p[0]-O[0])+roll*(p[1]-O[1]);
    const y0=-Math.max(...rim.map(height))-(.002+rand()*.004)*(damage?1:0)-damage*(.002+rand()*.024);
    const foot=[],wall=[],lip=[],top=[];
    for(let i=0;i<m;i++){
      const p=rim[i],d=dist(p,O);
      const bevel=Math.min(.22,(.009+rand()*.006)/Math.max(d,.06));
      const b=mix(p,O,bevel*.45),t=mix(p,O,bevel);
      const dark=(1-.31*Math.max(0,1-Math.hypot(...p)/.97))*(1-.27*interior(p)*Math.min(1,damage*1.45));
      const y=y0+height(p);
      foot.push(vert(p,-.137,C,.32));
      wall.push(vert(p,y-.014-rand()*.01,C,(.64+rand()*.24)*dark));
      lip.push(vert(b,y0+height(b)-.004,C,(.98+rand()*.2)*dark));
      top.push(vert(t,y0+height(t),C,(.91+rand()*.17)*dark));
    }
    const layers=[foot,wall,lip,top];
    for(let i=0;i<m;i++){
      const j=(i+1)%m;
      for(let k=0;k<3;k++){
        const A=layers[k],B=layers[k+1];
        quad(A[i],B[i],B[j],A[j]);
      }
    }
    const triangulate=vertices=>THREE.ShapeUtils.triangulateShape(vertices.map(p=>new THREE.Vector2(p[0],p[2])),[]);
    for(const [a,b,c] of triangulate(top))tri(top[a],top[c],top[b]);
    for(const [a,b,c] of triangulate(foot))tri(foot[a],foot[b],foot[c]);
  }
  function flag(x,z){
    const C=new THREE.Color(pick(['#acaeaa','#a7adb0','#bec0b5','#a2aaa9','#b5b4ac','#a6b1af','#b7b7ad','#a1abad']));
    offset=[rand(),rand()];
    const point=([u,v])=>[.8*x+(u-.5)*.786,.8*z+(v-.5)*.786];
    const fault=faults[[x,z].join(',')];
    if(!fault){shard(loop.map(point),C,0);return}
    const [origin,bearings,damage]=fault;
    const broken=(x===0&&z===0)||(x===-1&&z===1)||(x===1&&z===-1);
    const branches=bearings.map(t=>{
      const target=perimeter(t),d=dist(origin,target);
      const start=broken?(x===0?.44+rand()*.25:.18+rand()*.22):0;
      const count=Math.max(2,Math.ceil(d*(1-start)*9)),points=[];
      for(let j=0;j<=count;j++){
        const p=mix(origin,target,start+(1-start)*j/count);
        const e=j===0||j===count?0:(rand()-.5)*.134;
        p[0]+=e*(target[1]-origin[1])/d;
        p[1]-=e*(target[0]-origin[0])/d;
        points.push(p);
      }
      return points;
    });
    for(let i=0;i<bearings.length;i++){
      const next=(i+1)%bearings.length;
      const edges=[...branches[i]];
      for(let t=Math.ceil(bearings[i]);t<bearings[next]+(next?0:4);t++)edges.push(perimeter(t));
      const rev=[...branches[next]].reverse();
      if(!broken)rev.pop();
      edges.push(...rev);
      shard(edges.map(point),C.clone().multiplyScalar(.86+rand()*.18),damage);
    }
  }
  for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)flag(i,j);

  // Small spalls and fragments of burnt clay in the open central joint.
  function gravel(x,z,r,y,h,stone){
    const n=4+Math.floor(rand()*3), c=new THREE.Color(stone);
    const a=rand()*Math.PI;
    const upper=[],lower=[];
    for(let j=0;j<n;j++){
      const w=2*Math.PI*(j+rand()*.33)/n+a, d=r*(.78+rand()*.31);
      const dx=d*Math.cos(w),dz=d*Math.sin(w)*.86;
      upper.push(vert([x+dx*.68,z+dz*.68],y+h*(.48+rand()*.4),c,.78+rand()*.24));
      lower.push(vert([x+dx,z+dz],y,c,.46));
    }
    const tip=vert([x+r*.32,z],y+h,c,1.12);
    for(let i=0;i<n;i++){
      const j=(i+1)%n;
      quad(lower[i],upper[i],upper[j],lower[j]);tri(upper[i],tip,upper[j]);
    }
    for(let k=1;k<n-1;k++)tri(lower[0],lower[k],lower[k+1]);
  }
  const ballast=['#b69872','#978469','#605544','#877661','#9e7258','#b49471','#8b9187'];
  for(let i=0;i<125;i++){
    const t=rand()*6.2832,r=.278*Math.sqrt(rand());
    gravel(.01+r*Math.cos(t),.003+r*Math.sin(t),.012+rand()**2*.043,-.127,.019+rand()*.043,pick(ballast));
  }
  gravel(.061,-.051,.105,-.091,.071,'#969c97');
  gravel(-.067,.021,.073,-.089,.062,'#a2a6a1');
  gravel(.033,.082,.057,-.09,.049,'#b6b1a4');
  for(const [x,z] of [[-.9,.77],[.856,-.72]]){
    for(let i=0;i<33;i++){
      const t=rand()*6.2832,r=.11*Math.sqrt(rand());
      gravel(x+r*Math.cos(t),z+r*Math.sin(t),.008+rand()*.03,-.127,.016+rand()*.047,pick(ballast));
    }
    gravel(x,z,.061,-.095,.046,'#92988f');
  }
  const paving=new THREE.BufferGeometry();
  paving.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  paving.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  paving.setAttribute('color',new THREE.Float32BufferAttribute(color,3));
  paving.computeVertexNormals();
  group.add(new THREE.Mesh(paving,new THREE.MeshStandardMaterial({name:'Broken grey flags and exposed aggregate',map,bumpMap:map,bumpScale:.0024,vertexColors:true,roughness:.9})));
  const bed=new THREE.Mesh(new THREE.BoxGeometry(4,.089,4),new THREE.MeshStandardMaterial({name:'Packed earth and damp grit',map,color:'#574735',roughness:.98}));
  bed.position.y=-.1635; group.add(bed);

  // Short folded leaves root in the pockets left by lost chips.
  const F=[],G=[];
  function rosette(x,z,y,r,count){
    for(let i=0;i<count;i++){
      const t=i*2.4+rand()*.23,dx=Math.cos(t),dz=Math.sin(t), l=r*(.35+rand()*.75);
      const w=l*(.13+rand()*.15);
      const C=new THREE.Color(pick(['#657a3f','#a3a34d','#788b38','#89a358','#657540']));
      const p=(a,h,b)=>[x+l*dx*a-w*dz*b,y+h,z+l*dz*a+w*dx*b];
      const root=p(0,0,0), peak=Math.min(-y-.0006,l*.77), tip=p(1,peak*.92,0), ridge=p(.48,peak,0);
      const a=p(.56,peak*.81,-1),b=p(.56,peak*.82,1);
      for(const [q,v] of [[root,.5],[a,1],[ridge,1.14],[ridge,1.14],[a,1],[tip,1.3],
        [root,.42],[ridge,.95],[b,.81],[b,.87],[ridge,1.03],[tip,1.3]]){
        F.push(...q); G.push(C.r*v,C.g*v,C.b*v);
      }
    }
  }
  rosette(-.08,-.091,-.068,.122,11);rosette(.113,.068,-.055,.082,8);
  rosette(-.47,.03,-.056,.1,7);rosette(-.761,.436,-.062,.113,8);
  rosette(.407,-.112,-.061,.121,8);rosette(1.21,-.78,-.054,.085,6);
  rosette(-.86,.79,-.061,.094,7);rosette(.826,-.68,-.072,.117,8);
  const sprout=new THREE.BufferGeometry();
  sprout.setAttribute('position',new THREE.Float32BufferAttribute(F,3));
  sprout.setAttribute('color',new THREE.Float32BufferAttribute(G,3));sprout.computeVertexNormals();
  group.add(new THREE.Mesh(sprout,new THREE.MeshStandardMaterial({name:'Plantain shoots in damp joints',side:THREE.DoubleSide,roughness:.83,vertexColors:true})));
  return group;
}
