import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Tinned sheet oil pitcher with a goose-neck spout and a captive vented plug.
// All measurements in millimetres, origin on the centre of the rolled foot.
export const view=[-.46,.44,1];
export function createProp(){
  const root=new THREE.Group(), batches=new Map();
  root.name='Spouted engine oil can';
  const V=(...xyz)=>new THREE.Vector3(...xyz), Y=V(0,1,0),O=V();
  const {PI,cos,sin}=Math;
  function paint(){
    if(typeof document==='undefined')return null;
    let state=141;
    const rand=()=>((state=(1664525*state+1013904223)>>>0)/4294967296);
    const c=document.createElement('canvas');c.width=1024;c.height=512;
    const ctx=c.getContext('2d');
    const grad=ctx.createLinearGradient(0,0,0,512);
    for(const [v,col] of [[0,'#8d3225'],[.2,'#ce4630'],[.42,'#bd2f1f'],[.52,'#a92620'],[.78,'#be3625'],[.94,'#8e1f16'],[1,'#77301d']])grad.addColorStop(v,col);
    ctx.fillStyle=grad;ctx.fillRect(0,0,c.width,c.height);
    for(let i=0;i<1700;i++){
      const x=rand()*1024,y=rand()*512,r=rand()*20+4;
      const stain=ctx.createRadialGradient(x,y,0,x,y,r);
      stain.addColorStop(0,rand()<.75?'rgba(70,24,12,.065)':'rgba(255,100,56,.16)');
      stain.addColorStop(1,'rgba(171,46,21,0)');
      ctx.fillStyle=stain;ctx.fillRect(x-r,y-r,2*r,2*r);
    }
    // Chips are clustered where the raised beads get handled.
    for(let i=0;i<315;i++){
      const x=rand()*1024,y=i<270?[35,217,257,433,478][i%5]+rand()*13:rand()*512;
      for(let k=0;k<rand()*14;k++){
        const px=x+rand()*8,py=y+rand()*5,r=.4+rand()*1.3;
        ctx.fillStyle='rgba(64,28,19,.65)';ctx.fillRect(px,py,2*r,r*1.45);
        ctx.fillStyle=rand()<.6?'rgba(243,192,125,.7)':'rgba(182,177,157,.65)';
        ctx.fillRect(px+.35,py,1.5*r,r);
      }
    }
    for(let i=0;i<100;i++){
      ctx.strokeStyle=rand()<.4?'#df986860':'#691f0955';ctx.lineWidth=.5+rand();
      const x=rand()*1024,y=rand()*512;
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+(rand()-.5)*22,y+rand()*10);ctx.stroke();
    }
    const tex=new THREE.CanvasTexture(c);
    tex.colorSpace=THREE.SRGBColorSpace;tex.wrapS=THREE.RepeatWrapping;tex.anisotropy=4;
    return tex;
  }
  const mat=(name,color,metalness=.65,roughness=.34,extras={})=>new THREE.MeshStandardMaterial({name,color,metalness,roughness,...extras});
  const body=mat('Worn vermilion stove enamel',0xffffff,.28,.32,{map:paint()});
  const red=mat('Oxide red enamel',0xb62e1e,.29,.32), wine=mat('Deep red folded edges',0x771e16,.38,.4);
  const stripe=mat('Painted golden straw lining',0xf5ca75,.25,.34), steel=mat('Burnished tinplate',0xadb4ae,.79,.31);
  const slate=mat('Weathered tin solder',0x576267,.68,.46), brass=mat('Spun brass fittings',0xdea049,.76,.32);
  const bright=mat('Rubbed brass edges',0xffd182,.76,.27), aged=mat('Tarnished bronze',0x906035,.7,.48);
  const dark=mat('Well of oil',0x2d211b,.16,.27);
  function add(m,g,p=O,axis=Y){
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(Y,axis.clone().normalize()));
    g.translate(...p.toArray());
    if(!batches.has(m))batches.set(m,[]);
    batches.get(m).push(g.index?g.toNonIndexed():g);
  }
  function spin(m,profile,n=48,p=O,axis=Y){
    const g=new THREE.LatheGeometry(profile.map(q=>new THREE.Vector2(...q)),n);
    if(m===body){
      const u=g.attributes.uv,a=g.attributes.position;
      g.rotateY(PI);
      for(let i=0;i<u.count;i++)u.setY(i,a.getY(i)/120);
    }
    add(m,g,p,axis);
  }
  function button(m,r,y,h,b=.6,n=32,p=O,axis=Y){
    spin(m,[[0,y],[r-b,y],[r,y+b],[r,y+h-b],[r-b,y+h],[0,y+h]],n,p,axis);
  }
  function tube(m,r,points,n=24){
    add(m,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(x=>V(...x))),n,r,8));
  }
  // Bottom dish and two rolled seams. The calf of the can tapers very slightly.
  spin(body,[[0,4],[49,4],[54,2],[59,4],[60,7],[59.8,11],[59.5,14],[60,15],[60.6,16],[60.6,17.5],[60,19],[59.4,20],[57.1,63],[57.4,65],[58.3,67],[58.3,69],[57.5,70.5],[56.5,71.5],[56.5,76],[55.7,80],[53.7,83.5],[50,87],[30,102],[25,104],[21,104.5],[20,110],[0,110]],72);
  spin(slate,[[49,4],[52,2],[53,0],[60,0],[61,1],[61.5,3],[61.5,6],[59,8]],64);
  spin(steel,[[60,1.4],[61.5,1.8],[62,3],[62,5.3],[61,6.5],[59.5,6.8]],64);
  spin(wine,[[59,6.8],[60.5,6.8],[60.5,8],[59.5,9]],64);
  spin(steel,[[56,75],[57.7,75],[58.4,76],[58.4,77.5],[57.5,78.5],[56,78.5]],64);
  spin(wine,[[56,73],[56.95,73.4],[57.2,75.5],[56.4,76]],64);
  for(const [y,h] of [[22,1],[25,2.6],[56.4,2.6],[61,1]]){
    const r=59.4-(y-20)*2.3/43;
    spin(stripe,[[r+.16,y],[r+.16-.05349*h,y+h]],72);
  }
  // A single stamped grip with rolled-over sides and a stiffening channel.
  const arch=new THREE.CatmullRomCurve3([[54,82],[68,90],[85,99],[101,101],[112,97],[118,88],[118,74],[110,56],[105,39],[99,28],[87,22],[70,22],[56,26]].map(([x,y])=>V(x,y,0)));
  function ribbon(path,section,n,m){
    const pos=[],index=[],uv=[],w=section.length;
    for(let i=0;i<=n;i++){
      const p=path.getPointAt(i/n),t=path.getTangentAt(i/n);
      for(let j=0;j<w;j++){
        const [q,z]=section[j],id=i*w+j;
        pos.push(p.x-t.y*q,p.y+t.x*q,z);
        uv.push(i/n,j/(w-1));
        if(i&&j)index.push(id-w-1,id-1,id,id-w-1,id,id-w);
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(index);g.computeVertexNormals();add(m,g);
  }
  ribbon(arch,[[1.6,0],[1.6,-4],[1.15,-6],[1.15,-10],[.6,-11],[-.8,-11],[-1.6,-10],[-1.6,-6],[-1.15,-4],[-1.15,4],[-1.6,6],[-1.6,10],[-.8,11],[.6,11],[1.15,10],[1.15,6],[1.6,4],[1.6,0]],52,red);
  for(const z of [-10.7,10.7]){
    const curve=arch.clone();curve.points.forEach(p=>p.z=z);
    add(wine,new THREE.TubeGeometry(curve,52,1.55,8));
  }
  ribbon(arch,[[1.72,1.15],[1.72,-1.15]],52,stripe);
  for(const [p,d] of [[V(47.5,87,0),V(.65,.76,0)],[V(57,25,0),V(1,.05,0)]]){
    button(wine,15,-4,6,1,36,p,d);
    button(red,13.7,1,3,1,32,p,d);
    for(const z of [-8,8])button(brass,3,3,2.8,1,16,p.clone().add(V(0,0,z)),d);
  }
  // Raised screw filler, gasket, ribbed lid and a bent, riveted bail.
  spin(red,[[19,101],[24,104],[24,106],[23,107],[21,108],[21,110],[0,110]]);
  button(slate,21.4,107,5);button(dark,20.5,110,4);
  spin(brass,[[0,112],[22,112],[23,113],[23,123],[22.5,124.6],[20,125],[16.5,125],[15,124],[0,124]],48);
  const knurl=new THREE.LatheGeometry([[22.8,114],[24,115],[24,121.8],[22.8,122.8]].map(a=>new THREE.Vector2(...a)),96);
  const k=knurl.attributes.position;
  for(let i=4;i<k.count;i+=8)for(let j=i+1;j<=i+2;j++) k.setXYZ(j,k.getX(j)*.954,k.getY(j),k.getZ(j)*.954);
  const f=knurl.toNonIndexed();f.computeVertexNormals();add(brass,f);
  spin(bright,[[22,112],[23.3,112.6],[23.3,113.7],[22.9,114.2]]);
  spin(bright,[[22.8,122.5],[23.3,123],[23,124],[22.5,124.6],[20,125]]);
  button(aged,5.9,124,2);button(brass,4.4,125,3);
  button(dark,1.7,127.9,.25,.1,16);
  for(const x of [-11,11])button(aged,4,123,4,.8,20,V(x,0,0));
  tube(bright,2.45,[[-11,125,0],[-11,134,0],[-8,137,0],[8,137,0],[11,134,0],[11,125,0]]);
  // Brass chain stitched through the bail and a soldered eye on the shoulder.
  button(aged,5,-2,3.8,.6,20,V(-19,94.6,35),V(-.3,.8,.6));
  tube(brass,1.05,[[-22,95,35],[-22,98,37],[-20,99,38],[-17,98,38],[-16,95,35]],12);
  const chain=new THREE.CatmullRomCurve3([[-11,130,1],[-11,125,19],[-12,112,24],[-15,105,30],[-18,101,35],[-19,97,37]].map(p=>V(...p)));
  const links=13;
  for(let i=0;i<links;i++){
    const t=i/(links-1),d=chain.getTangentAt(t);
    const ring=new THREE.TorusGeometry(2.18,.62,5,14);
    ring.scale(1,1.58,1);
    if(i%2)ring.rotateY(PI/2);
    add(i%2?brass:bright,ring,chain.getPointAt(t),d);
  }

  // The pressed side spout and its hollow brass extension share a centre line.
  const path=new THREE.CubicBezierCurve3(V(-42,42,0),V(-134,61,0),V(-105,170,0),V(-184,197,0));
  function spout(m,stations,n=36){
    const verts=[],uv=[],indices=[];
    for(let i=0;i<stations.length;i++){
      const [u,r]=stations[i],p=path.getPointAt(u),t=path.getTangentAt(u);
      for(let j=0;j<=n;j++){
        const a=2*PI*j/n,k=i*(n+1)+j;
        verts.push(p.x-r*t.y*cos(a),p.y+r*t.x*cos(a),r*sin(a));
        uv.push(j/n,u);
        if(i&&j)indices.push(k-n-2,k-n-1,k,k-n-2,k,k-1);
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(indices);g.computeVertexNormals();add(m,g);
  }
  const run=(a,b,n,r0,r1)=>Array.from({length:n+1},(_,i)=>[a+(b-a)*i/n,r0+(r1-r0)*i/n]);
  spout(wine,[[0,22],[.062,22],[.09,21],[.111,19],[.141,16],[.152,15]]);
  spout(red,[[.076,20],[.092,20],[.113,18],[.129,17.1],...run(.138,.42,14,16.8,10.5)]);
  spout(stripe,[[.31,13.22],[.325,12.88]]);
  spout(stripe,[[.334,12.68],[.339,12.6]]);
  spout(slate,[[.118,17],[.12,18.1],[.129,18],[.134,16.9]]);
  spout(brass,[[.399,10.7],[.404,12.2],[.413,12.5],[.442,12.3],[.451,11],[.455,9.6],...run(.465,.945,22,9.3,4.7)]);
  spout(bright,[[.406,12],[.408,12.7],[.417,12.7],[.419,12.3]]);
  spout(aged,[[.429,12.65],[.434,12.6]]);
  spout(aged,[[.925,4.9],[.93,5.4],[.947,5.4],[.95,4.5]]);
  spout(bright,[[.945,5],[.954,5.8],[.967,5.8],[.971,5.5],[.985,5.5],[.99,6],[.997,6],[1,5.45],[1,3.95],[.995,3.6],[.985,3.6]]);
  spout(dark,[[.99,3.64],[.96,3.56],[.95,2],[.95,0]]);
  for(const sign of [-1,1]){
    const x=-55.6, z=sign*20, d=V(-.91,.15,sign*.41);
    button(wine,6.2,-3,5,1,18,V(x,46,z),d);
    button(brass,3,1,2.8,1.12,16,V(x,46,z),d);
  }
  // Both vertices of a lathed quad meet on the spindle at a cap.
  // Drop the collapsed half before the finished mesh is exported.
  function cleanCaps(g){
    const p=g.attributes.position,a=V(),b=V(),c=V(),faces=[];
    for(let i=0;i<p.count;i+=3){
      a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1);c.fromBufferAttribute(p,i+2);
      if(b.sub(a).cross(c.sub(a)).lengthSq()>1e-14)faces.push(i,i+1,i+2);
    }
    g.setIndex(faces);return g.toNonIndexed();
  }
  for(const [m,gs] of batches){
    const geometry=cleanCaps(mergeGeometries(gs));
    geometry.scale(.001,.001,.001);
    const mesh=new THREE.Mesh(geometry,m);mesh.name=m.name;root.add(mesh);
  }
  return root;
}
