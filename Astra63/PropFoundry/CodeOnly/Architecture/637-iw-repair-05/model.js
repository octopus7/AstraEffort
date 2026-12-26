import * as THREE from 'three';

// 4 m factory bay along X, 4 m tall, .35 m thick, datum y=0.
// Place end-to-end on a 1 m grid. Street plaster faces +Z. Flush cut ends.
export const view=[.38,.205,1];

function seeded(seed) {
  return (lo=0,hi=1)=>{
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return lo+(hi-lo)*seed/4294967296;
  };
}

const C=hex=>new THREE.Color(hex);
const tint=(color,k)=>color.clone().multiplyScalar(k);
const P=(x,y,z)=>new THREE.Vector3(x,y,z);

// Continuous damage field shared by the scratch coat and the finer lime finish.
// Metric ellipses follow the old courses, with small islands around the tears.
function damage(x,y,rear) {
  const holes=rear?backLoss:streetLoss;
  let d=2;
  for(const [u,v,w,h] of holes) {
    const q=(Math.hypot((x-u)/w,(y-v)/h)-1)*Math.min(w,h);
    if(q<d)d=q;
  }
  const warp=.040*Math.sin(14*x+2*Math.sin(6*y))*Math.sin(18*y+1.7*x)
    +.026*Math.sin(x*34+y*25)+.016*Math.sin(59*x-47*y)+.013*Math.cos(73*x+89*y)
    +.018*Math.cos(y*16*Math.PI);
  return Math.max(d+warp,.099-Math.min(2-Math.abs(x),y,4-y));
}
const streetLoss=[
  [-.09,1.98,.67,.64],[.42,2.24,.73,.68],[.77,2.61,.54,.65],
  [1.14,2.85,.45,.33],[1.29,3.19,.148,.278],[.89,2.017,.665,.314],
  [.968,1.78,.31,.38],[.37,1.51,.55,.38],[.185,1.07,.32,.34],
  [-.55,1.78,.44,.27],[-.86,1.69,.32,.115],[-.297,2.48,.326,.30],
  [-.49,2.804,.176,.208],[-.689,2.98,.081,.122],[-.384,1.389,.192,.193],
  [-1.361,.617,.376,.289],[-1.074,.794,.272,.176],[-1.51,.341,.227,.192],
  [-1.646,.912,.115,.182],[-.916,1.014,.089,.085],
  [-1.49,3.02,.137,.18],[-1.3,3.12,.088,.119],
  [1.51,.502,.163,.095],[1.272,.45,.098,.093],[.319,3.22,.067,.093],
  [-.363,.787,.038,.057],[.707,.638,.051,.059],[1.693,1.68,.052,.121]
];
const backLoss=[
  [-1.14,1.19,.44,.478],[-1.4,1.69,.284,.32],[-.78,1.05,.34,.239],
  [-.57,.853,.14,.24],[-1.11,.592,.133,.204],[-1.28,2.16,.091,.12],
  [.566,2.83,.345,.181],[.29,2.7,.18,.18],[.85,3.05,.157,.17],
  [1.279,.54,.267,.28],[1.478,.79,.172,.176],[.985,.41,.118,.061]
];

// Walk zero crossings of a triangulated height field. Each closed loop may
// become a cutout or a surviving island of stucco within the exposed brick.
function contour(rear,level) {
  const count=112,stride=count+1,values=[],links=new Map(),points=new Map();
  const x=i=>(i%stride)*4/count-2,y=i=>Math.floor(i/stride)*4/count;
  for(let i=0;i<stride*stride;i++)values.push(damage(x(i),y(i),rear)-level);
  function cut(i,j){
    const key=Math.min(i,j)*stride*stride+Math.max(i,j);
    if(!points.has(key)){
      const t=values[i]/(values[i]-values[j]);
      points.set(key,new THREE.Vector2(x(i)+(x(j)-x(i))*t,y(i)+(y(j)-y(i))*t));
    }
    return key;
  }
  function tri(i,j,k){
    const hits=[];
    if((values[i]<0)!==(values[j]<0))hits.push(cut(i,j));
    if((values[j]<0)!==(values[k]<0))hits.push(cut(j,k));
    if((values[k]<0)!==(values[i]<0))hits.push(cut(k,i));
    if(hits.length) {
      const [a,b]=hits;
      if(!links.has(a))links.set(a,[]);
      if(!links.has(b))links.set(b,[]);
      links.get(a).push(b);links.get(b).push(a);
    }
  }
  for(let j=0;j<count;j++)for(let i=0;i<count;i++) {
    const n=j*stride+i;
    tri(n,n+1,n+stride);tri(n+1,n+1+stride,n+stride);
  }
  const loops=[];
  for(const key of links.keys()){
    const loop=[];
    let prev=-1,now=key;
    do{
      const p=points.get(now);
      if(loop.length===0||p.distanceToSquared(loop[loop.length-1])>.000036)loop.push(p);
      const [a,b]=links.get(now);
      links.delete(now);
      const next=a===prev?b:a;
      prev=now;now=next;
    }while(now!==key);
    if(loop.length>=3&&Math.abs(THREE.ShapeUtils.area(loop))>.00015)loops.push(loop);
  }
  return loops;
}

function paint(rear) {
  if(typeof document==='undefined')return null;
  const canvas=document.createElement('canvas'),w=1024;
  canvas.width=canvas.height=w;
  const g=canvas.getContext('2d'),rand=seeded(rear?7721:408);
  const grad=g.createLinearGradient(0,0,0,w);
  grad.addColorStop(0,'#ae9a7d');grad.addColorStop(.112,'#c8b898');
  grad.addColorStop(.65,'#c1b091');grad.addColorStop(1,'#8a775d');
  g.fillStyle=grad;g.fillRect(0,0,w,w);
  const band=g.createLinearGradient(0,716,0,w);
  band.addColorStop(0,rear?'#737567':'#537e78');
  band.addColorStop(.68,rear?'#5d6456':'#3f6964');
  band.addColorStop(1,'#394841');
  g.fillStyle=band;g.fillRect(0,760,w,264);
  g.fillStyle=rear?'#4f5648':'#314f49';g.fillRect(0,743,w,9);g.fillRect(0,769,w,22);
  g.fillStyle='#b49054';g.fillRect(0,773,w,3);
  // Trowel impressions and the long varied runs of water under the coping.
  function stroke(x,y,len,rise,thickness,color) {
    g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+len*.5,y+rise*.43,x+len,y+rise);
    g.lineWidth=thickness;g.strokeStyle=color;g.stroke();
  }
  g.lineCap='round';
  for(let i=0;i<3200;i++){
    const x=rand(0,w),y=rand(0,w);
    g.globalAlpha=rand(.008,.049);
    stroke(x,y,rand(2,95),rand(-18,16),rand(.5,14),i%2?'#ffefbf':'#593418');
  }
  for(let i=0;i<150;i++){
    const x=rand(2,w-2),height=rand(48,345);
    const stain=g.createLinearGradient(x,0,x,height);
    stain.addColorStop(0,'#694525');stain.addColorStop(1,'rgba(64,49,34,0)');
    g.fillStyle=stain;g.globalAlpha=rand(.045,.18);
    g.fillRect(x,0,rand(1,19),height);
  }
  for(let i=0;i<3100;i++) {
    const x=rand(0,w),y=rand(717,1025);
    g.globalAlpha=rand(.14,.54);
    g.fillStyle=i%3?'#caaf7b':'#1a3733';
    g.fillRect(x,y,rand(.4,5),rand(.6,3));
  }
  // Thin splintering lime fissures with lit margins. Coordinates in metres.
  function fissure(coords,width) {
    const pts=[];
    for(let i=1;i<coords.length;i++) {
      const [a,b]=coords[i-1],[c,d]=coords[i],n=Math.ceil(Math.hypot(c-a,d-b)*30);
      for(let j=0;j<n;j++){
        const k=j/n;
        pts.push([(a+(c-a)*k+2)*256+rand(-2.2,2.2),(4-b-(d-b)*k)*256+rand(-1.6,1.6)]);
      }
    }
    for(const dir of [1,0]) {
      g.globalAlpha=dir?.57:.8;
      for(let i=1;i<pts.length;i++){
        const [x,y]=pts[i-1],[xx,yy]=pts[i];
        stroke(x+dir*1.8,y,xx-x,yy-y,Math.max(.42,width*(1-i/pts.length)),dir?'#e0d0a3':'#574539');
      }
    }
  }
  if(!rear) {
    fissure([[-.38,2.61],[-.66,3.02],[-.78,3.11],[-.75,3.19],[-.982,3.41],[-.908,3.53],[-1.12,3.83],[-1.08,4]],4.5);
    fissure([[-.99,3.41],[-1.25,3.36],[-1.46,3.17],[-1.81,3.28]],2.65);
    fissure([[-.85,1.69],[-1.18,1.75],[-1.33,1.65],[-1.39,1.52],[-1.63,1.49],[-1.72,1.31],[-1.91,1.22]],3.85);
    fissure([[-1.38,1.53],[-1.28,1.25],[-1.46,1.06],[-1.52,.57]],2.8);
    fissure([[.98,1.77],[1.155,1.334],[1.062,1.18],[1.245,.913],[1.2,.805],[1.423,.45],[1.38,.16]],4.6);
    fissure([[1.064,1.18],[.856,1.07],[.821,.94],[.674,.75]],2.45);
    fissure([[1.27,2.92],[1.531,3.14],[1.55,3.32],[1.747,3.48],[1.773,3.73]],3.25);
    fissure([[.239,.876],[-.052,.62],[-.023,.294],[-.157,0]],3.3);
  }else{
    fissure([[-1.22,1.64],[-1.24,2.16],[-1.02,2.45],[-1.11,2.69],[-.72,2.97],[-.77,3.31]],4);
    fissure([[.33,2.67],[.552,2.41],[.518,2.12],[.93,1.74],[.901,1.517]],4);
    fissure([[1.2,.58],[.851,.718],[.745,.647],[.311,.92]],3);
  }
  const image=g.getImageData(0,0,w,w),bytes=image.data;
  for(let n=0;n<bytes.length;n+=4) {
    const noise=rand(-7,7)+(rand()<.014?rand(-37,24):0);
    for(let j=0;j<3;j++)bytes[n+j]+=noise;
  }
  g.putImageData(image,0,0);
  const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;
  tex.name=rear?'Yard mineral wash':'Limewash with verdigris dado';
  tex.anisotropy=4;
  return tex;
}

function claySurface() {
  if(typeof document==='undefined')return null;
  const canvas=document.createElement('canvas'),w=1024;
  canvas.width=canvas.height=w;
  const g=canvas.getContext('2d'),rand=seeded(63735);
  g.fillStyle='#eee9e3';g.fillRect(0,0,w,w);
  for(let i=0;i<4200;i++){
    const x=rand(0,w),y=rand(0,w);
    g.fillStyle=i%3?'#6b5846':'#ffe8ce';g.globalAlpha=rand(.025,.165);
    g.fillRect(x,y,rand(1,24),rand(1,5));
  }
  for(let i=0;i<160;i++) {
    const x=rand(5,w-5),y=rand(0,w),k=rand(18,123);
    const line=g.createLinearGradient(x,y,x,y+k);
    line.addColorStop(0,'#614d48');line.addColorStop(1,'rgba(87,61,49,0)');
    g.globalAlpha=rand(.07,.31);g.fillStyle=line;
    g.fillRect(x,y,rand(2,16),k);
  }
  for(let row=0;row<32;row++)for(let j=0;j<17;j++) {
    const x=64*j-(row%2)*32,y=1024-(row+1)*32;
    g.globalAlpha=rand(.22,.43);g.fillStyle='#4f433c';
    g.fillRect(x,y,64,rand(3,5));
    g.fillRect(x+59,y,rand(3,6),32);
    for(let k=0;k<34;k++) {
      g.globalAlpha=rand(.14,.68);
      g.fillStyle=k%3?'#66554d':'#fffdeb';
      g.fillRect(x+rand(2,62),y+(k%3?rand(4,29):rand(1,6)),rand(.4,3),rand(.42,1.9));
    }
  }
  const tex=new THREE.CanvasTexture(canvas);
  tex.name='Uneven kiln firing and coal smoke';tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
  return tex;
}

function surface(root,name,map=null) {
  const pos=[],color=[],uv=[];
  function add(p,c,plane) {
    pos.push(p.x,p.y,p.z);color.push(c.r,c.g,c.b);
    if(plane===0)uv.push((p.x+2)/4,p.y/4);
    else if(plane===1)uv.push((p.x+2)/4,(p.z+.175)/.35);
    else uv.push((p.z+.175)/.35,p.y/4);
  }
  function tri(a,b,c,col,end=col,plane=0) {
    add(a,col,plane);add(b,col,plane);add(c,end,plane);
  }
  function quad(a,b,c,d,col,end=col,plane=0){
    tri(a,b,c,col,end,plane);add(a,col,plane);add(c,end,plane);add(d,end,plane);
  }
  function finish(){
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(color,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
    const mesh=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({
      name,roughness:.94,map,vertexColors:true,side:THREE.DoubleSide
    }));
    mesh.name=name;root.add(mesh);
  }
  return {tri,quad,finish};
}

function contains(loop,p){
  let inside=false;
  for(let i=0,j=loop.length-1;i<loop.length;j=i++) {
    const a=loop[i],b=loop[j];
    if((a.y>p.y)!==(b.y>p.y)&&p.x<(b.x-a.x)*(p.y-a.y)/(b.y-a.y)+a.x)inside=!inside;
  }
  return inside;
}

export function createProp() {
  const root=new THREE.Group(),rand=seeded(289);
  root.name='Flaking lime render on a bonded brick wall';
  const masonry=surface(root,'Hand-moulded red clay bricks',claySurface());
  const mortar=surface(root,'Warm recessed lime mortar');
  const scratch=surface(root,'Coarse sand and lime scratch coat');
  const chips=surface(root,'Torn plaster arrises');
  const slab=new THREE.Mesh(new THREE.BoxGeometry(3.996,3.996,.299),
    new THREE.MeshStandardMaterial({name:'Solid wall mortar bed',color:0x998f80,roughness:1}));
  slab.position.y=2;slab.name='Mortar bed';root.add(slab);
  const cap=C(0xaa9980);
  // End grain of masonry remains exposed at the flush module cuts.
  for(const side of [-1,1]){
    const xx=side*1.999,yy=side<0?.001:3.999;
    mortar.quad(P(xx,0,-.175),P(xx,4,-.175),P(xx,4,.175),P(xx,0,.175),cap,cap,2);
    mortar.quad(P(-2,yy,-.175),P(2,yy,-.175),P(2,yy,.175),P(-2,yy,.175),cap,cap,1);
    for(let i=0;i<16;i++){
      const u=-2+i*.25+.005,v=u+.24,h=side<0?0:4;
      const q=tint(C(0xa7543c),rand(.8,1.15));
      masonry.quad(P(u,h,-.151),P(v,h,-.151),P(v,h,.151),P(u,h,.151),q,tint(q,.76),1);
    }
    for(let i=0;i<32;i++){
      const a=i*.125+.006,b=a+.113,h=side*2;
      const q=tint(C(0xa7543c),.92+.17*Math.sin(93*i));
      masonry.quad(P(h,a,-.15),P(h,b,-.15),P(h,b,.15),P(h,a,.15),q,tint(q,.86),2);
    }
  }
  for(const rear of [false,true]) {
    const sign=rear?-1:1;
    for(let row=0;row<32;row++)for(let i=0;i<16+row%2;i++) {
      const x=-2+i*.25-(row%2)*.125,y=row*.125;
      if(damage(x+.125,y+.0625,rear)>.265)continue;
      const x0=Math.max(-2,x)+rand(.0048,.008),x1=Math.min(2,x+.25)-rand(.0048,.008);
      const b=y+rand(.004,.007),t=y+.125-rand(.004,.007),k=rand(.007,.018);
      const depth=rand(.155,.161);
      const corners=[[x0+k,b],[x1-k,b],[x1,b+k],[x1,t-k],[x1-k,t],[x0+k,t],[x0,t-k],[x0,b+k]];
      const ring=corners.map(([a,h])=>P(a+rand(-.002,.002),h+rand(-.002,.002),sign*.149));
      const top=ring.map(p=>P(p.x+(p.x>x+.125?-.004:.004),p.y+(p.y>b+.06?-.004:.004),sign*depth));
      const rgb=C(0xa7543c).lerp(C([0x754034,0xc47447,0xa13e2c,0xb98a68][Math.floor(rand(0,4))]),rand(.16,.57));
      const brick=tint(rgb,rand(.78,1.15));
      for(let j=0;j<8;j++) {
        const m=(j+1)%8;
        masonry.quad(ring[j],ring[m],top[m],top[j],tint(brick,.57),tint(brick,.9));
        if(j>0&&j<7)masonry.tri(top[0],top[j],top[m],brick,tint(brick,rand(.97,1.03)));
      }
    }
    for(const fine of [false,true]){
      const wall=fine?surface(root,rear?'Yard limewash':'Sea-green dado and ivory lime finish',paint(rear)):scratch;
      const h=fine?.175:.166,base=fine?.165:.148;
      const abs=(q,depth=h)=>P(q.x,q.y,sign*depth);
      const loops=contour(rear,fine?.049:-.027);
      loops.unshift([[-2,0],[2,0],[2,4],[-2,4]].map(([x,y])=>new THREE.Vector2(x,y)));
      loops.sort((a,b)=>Math.abs(THREE.ShapeUtils.area(b))-Math.abs(THREE.ShapeUtils.area(a)));
      const nodes=[];
      for(const loop of loops){
        const parent=nodes.findLast(q=>contains(q.loop,loop[0]));
        const node={loop,children:[],solid:!parent?.solid};
        if(parent)parent.children.push(loop);
        nodes.push(node);
      }
      for(const node of nodes) {
        if(node.solid) {
          const triangles=THREE.ShapeUtils.triangulateShape(node.loop,node.children);
          const points=[...node.loop,...node.children.flat()].map(q=>abs(q));
          for(const [a,b,c] of triangles) {
            const tint=fine?C(0xffffff):C(0x947d64);
            wall.tri(points[a],points[b],points[c],tint);
          }
        }
        if(node.loop===loops[0])continue;
        const arr=node.loop;
        const towardLoss=Math.sign(THREE.ShapeUtils.area(arr))*(node.solid?-1:1);
        const light=fine?C(0xdfc7a4):C(0x736047),dark=fine?C(0x8e7353):C(0x544338);
        for(let i=0;i<arr.length;i++) {
          const a=arr[i],b=arr[(i+1)%arr.length];
          const start=abs(a),end=abs(b);
          chips.quad(abs(a,base),abs(b,base),end,start,dark,tint(light,rand(.77,1.03)),Math.abs(b.y-a.y)<Math.abs(b.x-a.x)?1:2);
          if(fine&&rand()<.45) {
            const dir=b.clone().sub(a),mid=a.clone().lerp(b,.53);
            const tip=mid.add(new THREE.Vector2(-dir.y,dir.x).multiplyScalar(towardLoss*rand(.14,.7)));
            chips.tri(start,end,abs(tip,h-rand(.001,.006)),C(0xc9b797),light);
          }
        }
      }
      if(fine)wall.finish();
    }
  }
  for(const mat of [mortar,masonry,scratch,chips])mat.finish();
  return root;
}
