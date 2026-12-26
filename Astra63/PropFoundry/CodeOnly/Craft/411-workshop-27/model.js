import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Rolled tinplate funnel, 160 mm mouth. The spout has a vent flute and an oblique cut.
export const view=[.46,.535,1];
export function createProp(){
  const root=new THREE.Group(),groups=new Map();
  root.name='Hand seamed tin funnel';
  const V=(...xyz)=>new THREE.Vector3(...xyz),Y=V(0,1,0);
  const {sin,cos,PI,exp}=Math,tau=2*PI,seamAngle=-.45;
  const mat=(name,color,metalness=.74,roughness=.36,extra={})=>new THREE.MeshStandardMaterial({name,color,metalness,roughness,...extra});

  // Dull patches of tin, planishing marks, oil stains and rust freckles at the folds.
  function tinMap(){
    if(typeof document==='undefined')return null;
    let seed=411;
    const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    const c=document.createElement('canvas');c.width=1024;c.height=512;
    const ctx=c.getContext('2d'),base=ctx.createLinearGradient(0,0,0,512);
    for(const [stop,color] of [[0,'#cdd2cf'],[.12,'#9aabb4'],[.21,'#818d94'],[.27,'#c6cac5'],[.38,'#b2bdc3'],[.51,'#82949b'],[.57,'#777b7e'],[.61,'#98a5a7'],[.9,'#adb6b6'],[1,'#847e6d']])base.addColorStop(stop,color);
    ctx.fillStyle=base;ctx.fillRect(0,0,1024,512);
    for(let i=0;i<2900;i++){
      const x=random()*1024,y=random()*512,r=3+random()**2*23;
      const g=ctx.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,random()<.5?'rgba(44,60,69,.15)':'rgba(255,246,228,.21)');
      g.addColorStop(1,'rgba(162,167,171,0)');
      ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);
    }
    for(let i=0;i<3500;i++){
      ctx.fillStyle=random()<.5?'rgba(246,240,229,.29)':'rgba(67,79,88,.23)';
      ctx.fillRect(random()*1024,random()*512,random()*140,random()*.65);
    }
    for(let i=0;i<1200;i++){
      const x=random()*1024,y=random()*512;
      ctx.fillStyle=random()<.5?'rgba(252,244,225,.12)':'rgba(53,56,59,.08)';
      ctx.beginPath();ctx.moveTo(x-3,y-2);ctx.lineTo(x+7,y-random()*6);
      ctx.lineTo(x+5,y+2);ctx.lineTo(x-4,y+random()*5);ctx.fill();
    }
    for(let i=0;i<240;i++){
      const x=random()*1024,y=i<210?[18,107,115,264,301][i%5]+random()*7:random()*512;
      for(let j=0;j<8;j++){
        const w=random()*2.8+.25;
        ctx.fillStyle=random()<.4?'rgba(82,54,38,.48)':'rgba(173,92,45,.41)';
        ctx.fillRect(x+random()*12,y+random()*5,w,w*.74);
      }
    }
    for(let i=0;i<95;i++){
      const x=random()*1024,y=random()*512;
      ctx.strokeStyle=random()<.55?'rgba(47,50,51,.28)':'rgba(241,231,197,.45)';
      ctx.lineWidth=.35+random();ctx.beginPath();ctx.moveTo(x,y);
      ctx.lineTo(x+3+random()*32,y+random()*14-7);ctx.stroke();
    }
    const texture=new THREE.CanvasTexture(c);
    texture.colorSpace=THREE.SRGBColorSpace;texture.wrapS=THREE.RepeatWrapping;texture.anisotropy=6;
    return texture;
  }
  const skin=tinMap();
  const tin=mat('Worn tinplate',0xf5faff,.72,.38,{map:skin});
  const inside=mat('Brushed interior tin',0xd6e2e5,.66,.44,{map:skin});
  const bright=mat('Polished tinned edge',0xd4d8d4,.8,.29);
  const solder=mat('Dull solder bead',0x727d81,.72,.48);
  const patina=mat('Oxidised sheet seam',0x586267,.65,.49);
  const teal=mat('Petrol green baked enamel',0x195355,.34,.31);
  const lining=mat('Wheat enamel lining',0xe6c897,.25,.36);
  const copper=mat('Aged copper rivet',0xcb7840,.72,.36);
  const bronze=mat('Dark brass washer',0x84562c,.65,.43);
  function add(m,g){
    if(!groups.has(m))groups.set(m,[]);
    groups.get(m).push(g.index?g.toNonIndexed():g);
  }
  // Small shared deviations from the true circle carry through every folded edge.
  function form(r,y,a){
    const rim=Math.min(1,Math.max(0,(y-103)/68));
    const press=exp(-((y-151)**2)/800);
    const dent=exp(-((1-cos(a-.92))*89));
    const flute=Math.min(1,Math.max(0,Math.min((y-5)/12,(66-y)/11)));
    r+=rim*(.55*sin(a*3)+.29*sin(a*5-.3)+.2*cos(a*8)) - 1.9*press*dent;
    r-=flute*1.4*exp(-56*(1-cos(a-.74)));
    y+=rim*(.49*sin(3*a)+.31*cos(7*a))-.7*press*dent;
    y+=Math.max(0,1-y/12)*2.1*(1+sin(a));
    return [r*sin(a),y,r*cos(a)];
  }
  function spin(m,profile,n=72){
    const geom=new THREE.LatheGeometry(profile.map(q=>new THREE.Vector2(...q)),n);
    const p=geom.attributes.position,uv=geom.attributes.uv,h=profile.length;
    for(let j=0;j<=n;j++)for(let i=0;i<h;i++){
      const [r,y]=profile[i],angle=seamAngle+j*tau/n,k=j*h+i;
      p.setXYZ(k,...form(r,y,angle));
      uv.setXY(k,j/n,y/185);
    }
    geom.computeVertexNormals();
    const normal=geom.attributes.normal;
    for(let i=0;i<h;i++){
      const v=V().fromBufferAttribute(normal,i).add(V().fromBufferAttribute(normal,i+n*h)).normalize();
      for(const k of [i,i+n*h])normal.setXYZ(k,...v.toArray());
    }
    add(m,geom);
  }

  // The inner and outer sweeps meet at the rolled edge and return into the outlet.
  spin(tin,[[7.25,0],[8.15,0],[8.42,.5],[8.5,2],[8.75,6],[9.45,14],[10.1,21],[11.7,40],[13,54],[13.8,63],[14.55,72],[15.3,80],[16,84],[18,86],[29,97],[43,111],[53,121],[65,133],[72,140],[74.5,142.5],[76.1,144.6],[76.8,147],[77,152],[77.25,172],[77.5,180]]);
  spin(inside,[[77,181],[76.2,180],[76,176],[75.9,160],[75.8,152],[75,147],[73.9,144.5],[72,142],[62,132],[51,121],[40,110],[29,99],[17,87],[14.8,84.8],[14.1,80],[13.4,72],[12.6,63],[11.8,54],[10.5,40],[8.9,21],[8.25,14],[7.55,6],[7.09,1],[7.25,0]]);
  // Folded wire top rim, swaged bead below the painted upper cuff.
  spin(solder,[[76.8,175],[77.9,175.5],[78.5,177],[78,181],[76.1,181],[75.8,179],[76.1,177]]);
  spin(bright,[[76.5,176.8],[78.55,176.9],[80,177.5],[81.2,179.3],[81.45,181],[80.7,182.6],[79.4,183.6],[77.5,183.9],[75.9,183.3],[74.7,182],[74.4,180.5],[74.8,179],[76.3,177.8],[76.5,176.8]],80);
  spin(patina,[[75,144],[77.2,144.75],[78.8,146.2],[78.55,148.7],[77,149.7],[76,149.7]]);
  spin(bright,[[75.7,144.6],[78,145.3],[79.25,146.5],[79.4,147.7],[78.6,149.2],[77,150],[76.6,150]]);
  spin(teal,[[76.7,151.2],[77.3,151.5],[77.82,152.4],[78,172.8],[77.85,173.4],[77.1,173.7]]);
  for(const y of [154.5,169.6]){
    const r=77.95+(y-152)*.009;
    spin(lining,[[r,y],[r+.01,y+1.15]]);
  }
  spin(solder,[[13.5,71.7],[14.8,71.9],[15.8,73.2],[16.7,81],[17,83.2],[19,85.7],[19,87],[17.8,87]],56);
  spin(bright,[[15.4,73.8],[16.1,74],[16.8,75.2],[16.7,76.8],[15.8,77.4]],56);
  spin(patina,[[15.7,78.8],[16.65,79.1],[16.7,80.4],[16.2,81]],56);
  spin(bright,[[16.2,80.3],[17.2,81],[17.7,82.5],[17.4,83.9],[17,84.4]],56);
  spin(bright,[[7.5,1.6],[8.82,1.4],[8.82,.4],[8.5,0],[7.45,0],[7.1,.4],[7,1.4],[7.5,1.6]].reverse());

  // Raised lap seam on the cone with a narrow return inside the funnel.
  function fold(m,rows,halfWidth,thickness){
    const xyz=[],uv=[],indices=[];
    const steps=[[-1,-.65],[-.93,.6],[-.7,1],[.75,1],[.95,.7],[1,-.65]];
    for(let i=0;i<rows.length;i++){
      const [r,y]=rows[i];
      for(let j=0;j<steps.length;j++){
        const [x,z]=steps[j],a=seamAngle+x*halfWidth/r,k=i*steps.length+j;
        xyz.push(...form(r+z*thickness,y,a));uv.push(j/5,y/185);
        if(i&&j)indices.push(k-7,k-6,k,k-7,k,k-1);
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(indices);g.computeVertexNormals();add(m,g);
  }
  const join=[[16.5,84.5],[19,87],[28,96],[43,111],[53,121],[65,133],[72,140],[74.5,142.5],[76.8,145]];
  fold(patina,join,2.9,.72);fold(solder,join,2.25,1.15);
  fold(solder,[[75.9,178],[75.9,162],[75.7,151],[74,145],[72,142],[62,132],[51,121],[40,110],[29,99],[17,87]],1.8,-.65);
  fold(solder,[[77,148],[77.45,151],[77.9,154],[78,173],[77.8,176],[77.8,178]],1.8,.96);

  // Curved sheet handle with both cut edges rolled over wire.
  const grip=new THREE.CatmullRomCurve3([[77,164],[95,166],[111,162],[118,150],[116,134],[106,113],[91,100],[71,99],[55,106],[46,114]].map(([x,y])=>V(x,y,0)));
  const section=[[1.5,0],[1.3,-3],[.8,-4.5],[1,-6],[.3,-7],[-.8,-7],[-1.2,-5.8],[-1.35,0],[-1.2,5.8],[-.8,7],[.3,7],[1,6],[.8,4.5],[1.3,3],[1.5,0]];
  const verts=[],indices=[],uv=[];
  for(let i=0;i<=52;i++){
    const f=i/52,p=grip.getPointAt(f),t=grip.getTangentAt(f);
    for(let j=0;j<section.length;j++){
      const [q,z]=section[j],w=section.length,k=i*w+j;
      verts.push(p.x-q*t.y,p.y+q*t.x,z);uv.push(f,j/(w-1));
      if(i&&j)indices.push(k-w-1,k-1,k,k-w-1,k,k-w);
    }
  }
  const ribbon=new THREE.BufferGeometry();
  ribbon.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));
  ribbon.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  ribbon.setIndex(indices);ribbon.computeVertexNormals();add(teal,ribbon);
  for(const z of [-6.6,6.6]){
    const wire=grip.clone();wire.points.forEach(p=>p.z=z);
    add(bright,new THREE.TubeGeometry(wire,48,1.33,8));
  }
  for(const [p,a] of [[V(77.85,163.5,0),0],[V(46.15,113.9,0),-PI/4]]){
    const d=V(cos(a),sin(a),0);
    add(solder,new RoundedBoxGeometry(3.1,15,25,2,1.45).rotateZ(a).translate(...p.toArray()));
    for(const z of [-9.15,9.15]){
      const mount=p.clone().add(V(0,0,z));
      function head(m,profile){
        const g=new THREE.LatheGeometry(profile.map(pt=>new THREE.Vector2(...pt)),16);
        g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(Y,d));
        add(m,g.translate(...mount.toArray()));
      }
      head(bronze,[[0,1.4],[3.15,1.4],[3.17,1.98],[2.8,2.26],[0,2.26]]);
      head(copper,[[0,1.8],[2.45,1.8],[2.57,2.37],[2.2,3],[1.35,3.46],[0,3.65]]);
      head(copper,[[0,-4.05],[1.6,-3.92],[2.45,-3.3],[2.65,-2.6],[2.65,-1],[0,-1]]);
    }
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
  const bounds=new THREE.Box3();
  for(const [m,gs] of groups){
    const g=cleanCaps(mergeGeometries(gs));g.computeBoundingBox();bounds.union(g.boundingBox);
    const mesh=new THREE.Mesh(g,m);mesh.name=m.name;root.add(mesh);
  }
  const center=bounds.getCenter(V());
  for(const mesh of root.children)mesh.geometry.translate(-center.x,-bounds.min.y,-center.z).scale(.001,.001,.001);
  return root;
}
