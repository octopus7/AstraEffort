import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Brass gas-welder's goggles. Working dimensions in millimetres.
export const view=[.49,.54,1];
export function createProp(){
  const root=new THREE.Group(),parts=new Map();
  root.name='Brass welding goggles with smoked glass';
  const V=(...xyz)=>new THREE.Vector3(...xyz),O=V(),X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1);
  const {cos,sin,PI}=Math,tau=PI*2;
  const mat=(name,color,metalness=.7,roughness=.35,extra={})=>new THREE.MeshStandardMaterial({name,color,metalness,roughness,...extra});
  const gold=mat('Rubbed brass edges',0xffce7f,.79,.28),aged=mat('Darkened brass shoulder',0x94602d,.69,.43);
  const brass=mat('Drawn honey brass',0xd49641,.74,.35);
  const copper=mat('Copper harness rivets',0xe98a48,.78,.35);
  const suede=mat('Russet leather cushion',0x713323,.045,.54);
  const seam=mat('Burnished leather welt',0x42231c,.075,.48);
  const shade=mat('Punched vent backing',0x201c1b,.25,.61);
  const lens=mat('Bottle green welding filter glass',0xffffff,.28,.105,{vertexColors:true,envMapIntensity:1.48});
  function strapTexture(){
    if(typeof document==='undefined')return null;
    const canvas=document.createElement('canvas');canvas.width=2048;canvas.height=128;
    const c=canvas.getContext('2d');
    const dye=c.createLinearGradient(0,0,0,128);
    for(const [y,col] of [[0,'#431c14'],[.05,'#af5934'],[.13,'#6c2d1d'],[.25,'#98452c'],[.65,'#883a23'],[.86,'#702716'],[.96,'#ad5634'],[1,'#431c14']])dye.addColorStop(y,col);
    c.fillStyle=dye;c.fillRect(0,0,2048,128);
    let seed=275;
    const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    for(let i=0;i<29000;i++){
      c.fillStyle=rand()>.5?'rgba(54,26,13,.17)':'rgba(240,161,96,.14)';
      c.fillRect(rand()*2048,rand()*128,rand()*6,.4+rand()*2);
    }
    c.lineCap='round';
    for(let i=0;i<128;i++)for(const y of [16,112]){
      const x=i*16+2;
      for(const [width,stroke] of [[6,'#522514'],[3,'#ddab6c']]){
        c.beginPath();c.moveTo(x,y+1);c.lineTo(x+11,y-1);c.lineWidth=width;c.strokeStyle=stroke;c.stroke();
      }
    }
    const t=new THREE.CanvasTexture(canvas);
    t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.wrapS=THREE.RepeatWrapping;
    return t;
  }
  const web=mat('Waxed saddle strap with linen stitching',0xffffff,.03,.52,{map:strapTexture()});
  let frame=new THREE.Matrix4();
  function add(m,g,p=O,d=Z){
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(Z,d.clone().normalize()));
    g.translate(...p.toArray());g.applyMatrix4(frame);
    if(!parts.has(m))parts.set(m,[]);
    parts.get(m).push(g.index?g.toNonIndexed():g);
  }
  function lathe(m,profile,n=44,p=O,axis=Z){
    const g=new THREE.LatheGeometry(profile.map(q=>new THREE.Vector2(...q)),n).rotateX(PI/2);
    if(m===lens){
      const a=g.attributes.position,colors=[],bottom=new THREE.Color(0x126560),top=new THREE.Color(0x05131d);
      for(let i=0;i<a.count;i++){
        const x=a.getX(i),y=a.getY(i),r=Math.hypot(x,y);
        const color=bottom.clone().lerp(top,Math.max(0,Math.min(1,.64+y/43)))
          .multiplyScalar((1-.76*(r/25)**8)*(a.getZ(i)<14?.4:1));
        colors.push(color.r,color.g,color.b);
      }
      g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    }
    add(m,g,p,axis);
  }
  function rivet(m,p,r,d=Z){
    lathe(m,[[0,-1.5],[r,-1.5],[r,.2],[r*.88,.85],[r*.5,1.2],[0,1.25]],12,p,d);
  }
  function rod(m,r,ps,n=18,closed=false){
    add(m,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ps.map(p=>V(...p)),closed),n,r,8,closed));
  }
  function surface(m,rows,n,point){
    const pos=[],uv=[],index=[];
    for(let i=0;i<rows.length;i++)for(let j=0;j<=n;j++){
      const [xyz,u,v]=point(rows[i],j/n),k=i*(n+1)+j;
      pos.push(...xyz);uv.push(u,v);
      if(i&&j)index.push(k-n-2,k-n-1,k,k-n-2,k,k-1);
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(index);g.computeVertexNormals();add(m,g);
  }
  // Roll a set of pierced panels into each eyecup. The cut edges have thickness.
  function vent(){
    const r=28.5,w=tau*r/24,shape=new THREE.Shape();
    shape.moveTo(0,-7);shape.lineTo(w,-7);shape.lineTo(w,6);shape.lineTo(0,6);shape.closePath();
    const hole=new THREE.Path();
    hole.absarc(w/2,-2.8,1.6,PI,2*PI,false);
    hole.absarc(w/2,1.8,1.6,0,PI,false);hole.closePath();shape.holes.push(hole);
    const g=new THREE.ExtrudeGeometry(shape,{depth:1.5,curveSegments:3,bevelEnabled:false});
    const a=g.attributes.position,b=g.attributes.normal;
    for(let i=0;i<a.count;i++){
      const t=(a.getX(i)-w/2)/r,R=r+a.getZ(i),u=b.getX(i),v=b.getY(i),q=b.getZ(i);
      a.setXYZ(i,R*cos(t),R*sin(t),a.getY(i));
      b.setXYZ(i,-u*sin(t)+q*cos(t),u*cos(t)+q*sin(t),v);
    }
    return g;
  }
  const pierced=vent();
  for(const s of [-1,1]){
    frame.makeRotationY(s*.122).setPosition(s*36,34.5,0);
    // The rear scallop clears the nose. At the temples the leather turns back.
    function cup(m,rows){
      surface(m,rows,48,([r,z,k],t)=>{
        const c=cos(t*tau),v=sin(t*tau),d=s*c;
        const run=-15-7*d-1.4*v;
        return [[(r-3*k)*c,r*v,z+run*k],t,(r-23)/12];
      });
    }
    cup(aged,[[28,-4,1],[30.5,-3,1],[31,-1,1],[30,-6,0],[28,-6,0],[27,-4,1]]);
    cup(shade,[[25.8,7,0],[25.7,-5,0],[24,-.5,1],[24,-4,1]]);
    cup(suede,[[24.5,1,1],[24,-3,1],[24.5,-7,1],[27,-9.5,1],[30,-10,1],[33,-9,1],[34.5,-6,1],[34.5,-3,1],[33,-.6,1],[31,0,1],[29,-1,1],[25,-2,1],[24.5,1,1]]);
    cup(seam,[[32.5,-1.2,1],[33,-1,1],[33,.1,1],[32.4,.8,1],[30,.85,1],[30,-1,1]]);
    lathe(shade,[[27,-10],[28,-9],[28,7],[27,8],[26,7],[26,-9],[27,-10]],36);
    for(let i=0;i<24;i++)add(brass,pierced.clone().rotateZ(tau*i/24));
    lathe(aged,[[28,-8],[30,-8],[30.5,-7],[30.5,-5.8],[29,-5.6],[28,-6]]);
    lathe(aged,[[28,4.5],[30,4.5],[30,7],[29,8],[29,10],[24,10],[24,8],[26,7],[26,4]]);
    lathe(gold,[[29.5,5],[30.6,5.3],[30.75,6.5],[30.1,7.1],[29,7.1]]);
    // Serrated screw ring surrounding a slightly convex filter.
    lathe(brass,[[28,7],[30,7.7],[30.6,8.6],[30.6,14.4],[30,15.3],[30,17.8],[29.5,18.7],[28.6,19.1],[25.5,19.1],[24.7,18.4],[24.7,16],[25.2,15],[27,14],[27,8],[28,7]],52);
    const knurl=new THREE.LatheGeometry([[30.45,9],[31.35,9.7],[31.35,13.5],[30.45,14.1]].map(x=>new THREE.Vector2(...x)),128);
    const a=knurl.attributes.position;
    for(let i=4;i<a.count;i+=8)for(let j=i+1;j<=i+2;j++)a.setXYZ(j,a.getX(j)*.972,a.getY(j),a.getZ(j)*.972);
    const flat=knurl.toNonIndexed().rotateX(PI/2);flat.computeVertexNormals();add(brass,flat);
    lathe(gold,[[29.8,15.5],[30.4,15.8],[30.4,17.5],[30,17.9]],56);
    lathe(gold,[[25,18.2],[25,18.9],[24.5,19.1],[24.1,18.9],[24,18]]);
    lathe(shade,[[23.3,15],[25,15],[25,17.2],[24.1,17.6],[23.5,17.4],[23.3,16]]);
    lathe(lens,[[0,11],[19,11.4],[24.5,12.4],[24.5,16.2],[23,17.1],[20,18.7],[16,20.3],[11,21.8],[6,22.7],[0,23.1]],56);
    for(const t of [PI*.3,PI*1.3]){
      const x=s*27*cos(t),y=27*sin(t);
      lathe(aged,[[0,19],[1.55,19],[1.45,19.35],[1.1,19.45],[.85,19.35],[0,19.25]],14,V(x,y,0));
      lathe(shade,[[0,19.25],[.93,19.25],[.88,19.39],[0,19.4]],12,V(x,y,0));
    }
    // Bridge lugs and side tabs for the leather harness.
    const tilt=V(-s*.91,.42,0).normalize();
    rivet(aged,tilt.clone().multiplyScalar(30),5.8,tilt);
    rivet(brass,tilt.clone().multiplyScalar(32.1),4.6,tilt);
    const clip=new THREE.BoxGeometry(4,16,14);
    add(aged,clip,V(s*29.5,0,-9));
    for(const y of [-5,5])rivet(gold,V(s*31.4,y,-9),2.1,X.clone().multiplyScalar(s));
    rod(brass,1.65,[[s*29,0,-12],[s*30,11,-12],[s*33,12,-17],[s*34,11,-22],[s*34,0,-22],[s*34,-11,-22],[s*33,-12,-17],[s*30,-11,-12]],28,true);
  }
  frame.identity();
  rod(suede,2.95,[[-9,46,2],[-5,48.8,4],[0,49.8,4.8],[5,48.8,4],[9,46,2]],16);
  rod(gold,1.9,[[-8,48,3.5],[-6,51,5],[0,53,6],[6,51,5],[8,48,3.5]],20);
  for(const s of [-1,1]){
    rivet(brass,V(s*7.1,48.3,5.2),3.05);
    rivet(copper,V(s*7.1,48.3,6.5),1.45);
  }
  // Loose headband folded on the bench. Local strap normal is tangent cross up.
  const belt=new THREE.CatmullRomCurve3([[65,34.5,-24],[76,33,-29],[83,28,-45],[85,22,-64],[83,14,-90],[73,11,-104],[45,11,-117],[8,11,-108],[-28,11,-118],[-65,11,-108],[-79,14,-90],[-81,23,-60],[-77,32,-35],[-65,34.5,-24]].map(p=>V(...p)));
  function axes(path,t){
    const f=path.getTangentAt(t),n=f.clone().cross(Y).normalize(),u=n.clone().cross(f).normalize(),p=path.getPointAt(t);
    p.y=Math.max(p.y,11);return {n,u,p,f};
  }
  function strap(path,off=0,count=80,m=web){
    const L=path.getLength();
    const section=[[1.45,-10],[1.6,-9.3],[1.6,9.3],[1.45,10],[.7,11],[-.7,11],[-1.45,10],[-1.6,9.3],[-1.6,-9.3],[-1.45,-10],[-.7,-11],[.7,-11],[1.45,-10]];
    surface(m,section,count,([q,h],t)=>{
      const {p,u,n}=axes(path,t);
      const a=p.addScaledVector(n,q+off).addScaledVector(u,h);
      return [a.toArray(),t*L/352,h/22+.5];
    });
    for(const t of [0,1]){
      const {p,u,n}=axes(path,t),vertices=[],tex=[];
      for(let i=0;i<section.length-1;i++){
        for(const [q,h] of [[0,0],section[i+t],section[i+1-t]]){
          vertices.push(...p.clone().addScaledVector(n,q).addScaledVector(u,h).toArray());
          tex.push(.5+q/4,.5+h/22);
        }
      }
      const g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
      g.setAttribute('uv',new THREE.Float32BufferAttribute(tex,2));
      g.computeVertexNormals();add(seam,g);
    }
  }
  strap(belt);
  for(const s of [-1,1]){
    const fold=new THREE.CatmullRomCurve3([[65,34.5,-28],[66,34.5,-25],[70,34,-24],[74,33.5,-25],[78,32,-29],[81+s,31,-34],[83.5+1.5*s,30,-40]].map(([x,y,z])=>V(s*x,y,z)));
    strap(fold,0,16);
    for(const t of [.73,.935]){
      const {n,p}=axes(fold,t);
      n.multiplyScalar(s);
      rivet(t<.8?copper:aged,p.addScaledVector(n,1.45),t<.8?3.25:1.8,n);
    }
  }
  // Buckle, tongue and keeper on the near temple.
  frame.makeRotationX(-.292).setPosition(85,22,-64);
  rod(gold,1.65,[[2,13,0],[2,13,8],[2,10,10],[2,0,10],[2,-10,10],[2,-13,8],[2,-13,0],[2,-13,-8],[2,-10,-10],[2,0,-10],[2,10,-10],[2,13,-8]],36,true);
  rod(aged,1.55,[[1,-13,6],[1,0,6],[1,13,6]],6);
  rod(brass,1.25,[[2,0,6],[4,0,5],[4.6,0,-4],[3,0,-10],[1,0,-12]],12);
  rod(aged,1.8,[[0,-12,16],[2,-11,16],[2.6,0,16],[2,11,16],[0,12,16],[-3,10,16],[-3,-10,16]],22,true);
  frame.identity();
  for(const z of [-82,-90,-98]){
    let lo=0,hi=.28;
    for(let k=0;k<14;k++){
      const mid=(lo+hi)/2;
      if(belt.getPointAt(mid).z>z)lo=mid;else hi=mid;
    }
    const {p,n}=axes(belt,lo);
    lathe(aged,[[2.15,.65],[2.25,1.7],[1.94,2.12],[1.38,2.12],[1.3,1.7]],12,p,n);
    lathe(shade,[[1.42,1.94],[0,1.91]],12,p,n);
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
  for(const [m,gs] of parts){
    const g=cleanCaps(mergeGeometries(gs));g.computeBoundingBox();bounds.union(g.boundingBox);
    const obj=new THREE.Mesh(g,m);obj.name=m.name;root.add(obj);
  }
  const centre=bounds.getCenter(V());
  for(const mesh of root.children)mesh.geometry.translate(-centre.x,-bounds.min.y,-centre.z).scale(.001,.001,.001);
  return root;
}
