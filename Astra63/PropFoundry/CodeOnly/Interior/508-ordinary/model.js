import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// 밧줄 똬리. One continuous right-laid, three-strand hawser, approximately
// 34 mm across. A loose end crosses the two courses and falls to the floor.
export const view=[.46,1.04,1];
const tau=Math.PI*2;
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const up=V(0,1,0);
function smooth(a,b,x){
  const v=Math.max(0,Math.min(1,(x-a)/(b-a)));
  return v*v*(3-2*v);
}
function seed(n){
  return ()=>(n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296;
}
function hemp(){
  const canvas=document.createElement('canvas');
  const w=512,h=128;
  canvas.width=w;canvas.height=h;
  const ctx=canvas.getContext('2d');
  const rand=seed(1176);
  ctx.fillStyle='#dfd8c9';ctx.fillRect(0,0,w,h);
  for(let i=0;i<950;i++){
    const x=rand()*w,y=rand()*h;
    const length=8+rand()**2*188,slope=-length*(.28+.05*rand());
    const thick=.4+rand()**2*1.9;
    ctx.fillStyle=rand()<.5?'#ffffff86':'#6a43202c';
    for(const dx of x+length>=w?[0,-w]:[0])for(const dy of y+slope<0?[0,h]:[0]){
      const u=x+dx,v=y+dy;
      ctx.beginPath();ctx.moveTo(u,v);
      ctx.quadraticCurveTo(u+length*.54,v+slope*.53-thick,u+length,v+slope);
      ctx.quadraticCurveTo(u+length*.46,v+slope*.45+thick,u,v);
      ctx.closePath();ctx.fill();
    }
  }
  const texture=new THREE.CanvasTexture(canvas);
  texture.name='Combed golden hemp fibres';
  texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
  texture.colorSpace=THREE.SRGBColorSpace;
  texture.anisotropy=4;
  return texture;
}

function coil(){
  const points=[V(-.012,.017,.044),V(-.059,.017,.034),V(-.105,.017,.011),V(-.119,.017,-.023)];
  const turns=5.38,count=136;
  for(let i=0;i<=count;i++){
    const t=turns*i/count;
    const a=(t-turns)*tau-.30;
    const r=.117+.038*(Math.min(t,2.75)-Math.max(0,t-3.05));
    const x=r*(1.067*Math.cos(a)+.031*Math.sin(3*a)+.014*Math.cos(2*a+.4*t));
    const z=r*(.95*Math.sin(a)+.031*Math.cos(2*a-.45)+.013*Math.sin(4*a+.38*t));
    const y=.017+.0325*smooth(2.75,3.05,t)+.0023*Math.cos(a*3+t)*smooth(3,3.6,t);
    points.push(V(x,y,z));
  }
  points.push(V(.146,.064,-.006),V(.153,.082,.038),V(.177,.084,.078),
    V(.212,.080,.108),V(.242,.059,.141),V(.26,.025,.181),V(.253,.017,.222),
    V(.219,.017,.267),V(.169,.017,.29),V(.115,.017,.291),V(.049,.017,.271));
  const path=new THREE.CatmullRomCurve3(points,false,'centripetal');
  path.arcLengthDivisions=1750;
  return path;
}

export function createProp(){
  const root=new THREE.Group();root.name='밧줄 똬리';
  const path=coil(),length=path.getLength();
  const radius=.017,pitch=.153;
  const rings=Math.ceil(length/pitch*16);
  const rand=seed(518);
  // A horizontal binormal is stable as the coil passes over the other turns.
  function basis(s) {
    const t=Math.min(1,Math.max(0,s/length));
    const pos=path.getPointAt(t),tan=path.getTangentAt(t);
    const bin=tan.clone().cross(up).normalize(),normal=bin.clone().cross(tan);
    return {pos,tan,bin,normal};
  }
  function at(frame,a,r){
    return frame.pos.clone().addScaledVector(frame.normal,r*Math.cos(a)).addScaledVector(frame.bin,r*Math.sin(a));
  }
  const strand=new THREE.BufferGeometry();
  const P=[],I=[],UV=[],C=[];
  const bands=[new THREE.Color(0xc28a48),new THREE.Color(0xbd8140),new THREE.Color(0xd49d58)];
  const seg=6,stride=3*(seg+1);
  const turn=s=>tau*s/pitch+.13*Math.sin(s*11);
  const frames=Array.from({length:rings+1},(_,i)=>basis(i/rings*length));
  // Sweep three tangent arcs, preserving a crisp valley between adjacent lays.
  for(let i=0;i<=rings;i++){
    const s=i/rings*length;
    const frame=frames[i],end=Math.min(length-s,s);
    // Only mutual contact between rope turns, independent of the floor.
    const near=[];
    for(let m=0;m<=rings;m+=2){
      if(Math.abs(m-i)>5&&frames[m].pos.distanceToSquared(frame.pos)<.0044)near.push(frames[m].pos);
    }
    const bound=smooth(.004,.013,end)*(1-smooth(.038,.049,end));
    for(let k=0;k<3;k++){
      const col=bands[k];
      const sun=.94+.08*Math.sin(s*7.3+4*k)+.052*Math.cos(s*28+1.2*k);
      for(let j=0;j<=seg;j++){
        const a=(j/seg-.5)*tau/3;
        const c=.375-.142*bound;
        const radial=c*Math.cos(a)+Math.sqrt((1-c)**2-(c*Math.sin(a))**2);
        const r=radius*radial*(1-.08*bound);
        const p=at(frame,turn(s)+tau*k/3+a,r);
        P.push(...p);UV.push(s/.135+.177*k,j/seg);
        let distance=.004;
        for(const q of near)distance=Math.min(distance,p.distanceToSquared(q));
        const contact=.44+.56*smooth(.014,.04,Math.sqrt(distance));
        const light=sun*contact*(.45+.55*smooth(.699,.918,radial));
        C.push(col.r*light,col.g*light,col.b*light);
        if(i>0&&j>0){
          const n=i*stride+k*(seg+1)+j;
          I.push(n-stride-1,n-stride,n-1,n-1,n-stride,n);
        }
      }
    }
  }
  strand.setAttribute('position',new THREE.Float32BufferAttribute(P,3));
  strand.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));
  strand.setAttribute('color',new THREE.Float32BufferAttribute(C,3));
  strand.setIndex(I);strand.computeVertexNormals();
  const rope=new THREE.Mesh(strand,new THREE.MeshStandardMaterial({name:'Three-strand flaxen hemp',map:hemp(),vertexColors:true,roughness:1}));
  rope.name='Unbroken right-laid coil';root.add(rope);

  const whipping=[],tips=[];
  function put(list,g,col){
    const geo=g.index?g.toNonIndexed():g;
    const c=new THREE.Color(col),colors=[];
    for(let i=0;i<geo.attributes.position.count;i++)colors.push(c.r,c.g,c.b);
    geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    list.push(geo);
  }
  for(const outer of [false,true]){
    const dir=outer?-1:1,end=outer?length:0;
    const f=basis(end);
    const out=f.tan.clone().multiplyScalar(-dir);
    // Waxed cotton whipping drawn tight across all three strands.
    for(let j=0;j<8;j++){
      const s=end+dir*(.012+j*.0036),frame=basis(s);
      const q=new THREE.Quaternion().setFromUnitVectors(V(0,0,1),frame.tan);
      const ring=new THREE.TorusGeometry(.0165,.00218,5,15).applyQuaternion(q).translate(...frame.pos);
      put(whipping,ring,[0x743925,0xb84c30,0xcf5334,0xb74327,0xc4512c,0xb64a31,0x8c3926,0x602e1f][j]);
    }
    // Filled end grain, then three uneven clusters of short cut fibres.
    const center=f.pos.clone().addScaledVector(out,-.0018);
    const rot=new THREE.Quaternion().setFromUnitVectors(up,out);
    put(tips,new THREE.CylinderGeometry(.013,.012,.004,14).applyQuaternion(rot).translate(...center),0x966438);
    for(let k=0;k<3;k++){
      const a=turn(end)+k*tau/3;
      const start=at(f,a,.0071);
      const tuft=start.clone().addScaledVector(out,.00032);
      put(tips,new THREE.SphereGeometry(.0093,9,5).scale(1,.58,1).applyQuaternion(rot).translate(...tuft),bands[k]);
      for(let j=0;j<7;j++){
        const aa=rand()*tau;
        const root=start.clone().addScaledVector(f.normal,.005*Math.cos(aa)).addScaledVector(f.bin,.005*Math.sin(aa));
        const tip=root.clone().addScaledVector(out,.004+.006*rand())
          .addScaledVector(f.normal,.002*Math.cos(aa)).addScaledVector(f.bin,.002*Math.sin(aa));
        const center=tip.clone().lerp(root,.5);
        const q=new THREE.Quaternion().setFromUnitVectors(up,tip.clone().sub(root).normalize());
        const g=new THREE.CylinderGeometry(.0007,.0021,tip.distanceTo(root),5).applyQuaternion(q).translate(...center);
        put(tips,g,[0xd6a765,0xecc889,0xaf713d][j%3]);
      }
    }
  }
  // A handful of raised, broken filaments follow the lay of the long yarns.
  for(let i=0;i<14;i++){
    const s=.064+rand()*(length-.152),a=turn(s);
    const k=Math.round(-a/(tau/3));
    const n=(rand()-.5)*.83;
    const points=[];
    for(let j=0;j<5;j++){
      const t=j/4,d=s+t*.035-.0175;
      const p=at(basis(d),turn(d)+tau*k/3+n,radius*(.92+.133*Math.sin(Math.PI*t)));
      points.push(p);
    }
    const fiber=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),5,.00039,4,false);
    put(tips,fiber,i%3?0xc09659:0x916036);
  }
  for(const [list,name] of [[whipping,'Oxide red waxed whipping'],[tips,'Frayed hemp and exposed end grain']]){
    const mesh=new THREE.Mesh(mergeGeometries(list),new THREE.MeshStandardMaterial({name,vertexColors:true,roughness:.91}));
    mesh.name=name;root.add(mesh);
    for(const g of list)g.dispose();
  }
  const box=new THREE.Box3().setFromObject(root,true);
  const center=box.getCenter(V(0,0,0));
  for(const mesh of root.children)mesh.geometry.translate(-center.x,-box.min.y,-center.z);
  return root;
}
