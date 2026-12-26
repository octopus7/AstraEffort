import * as THREE from 'three';

export const view = [.99, .47, .82];

export function createProp() {
  const root = new THREE.Group();
  root.name = 'Steam-bent beech rocking chair';
  const V = (x,y,z) => new THREE.Vector3(x,y,z);
  const tau = 2*Math.PI;
  let seed = 1783;
  const rand = () => ((seed = Math.imul(seed,1664525)+1013904223 >>> 0)/4294967296);
  function tile(w,h,paint) {
    if (typeof document === 'undefined') return null;
    const c = document.createElement('canvas');
    c.width=w; c.height=h;
    paint(c.getContext('2d'));
    const map=new THREE.CanvasTexture(c);
    map.wrapS=map.wrapT=THREE.RepeatWrapping;
    map.colorSpace=THREE.SRGBColorSpace;
    map.anisotropy=4;
    return map;
  }
  const grain=tile(512,128,c=>{
    c.fillStyle='#f6ece1'; c.fillRect(0,0,512,128);
    for(let i=0;i<240;i++) {
      c.beginPath();
      const y=rand()*128, p=rand()*tau;
      for(let x=0;x<=512;x+=4)
        c.lineTo(x,y+2*Math.sin(x*tau/512)+Math.sin(x*tau/256+p)*.7);
      c.strokeStyle=i%4 ? 'rgba(83,41,18,.075)' : 'rgba(255,254,221,.19)';
      c.lineWidth=rand()*1.4+.22; c.stroke();
    }
    for(let i=0;i<1250;i++) {
      c.fillStyle='rgba(78,30,10,.14)';
      c.fillRect(rand()*512,rand()*128,rand()*5,.7);
    }
  });
  // Paired reeds and diagonal binders leave an octagonal openwork pattern.
  const weave=tile(384,384,c=>{
    c.scale(96,96);
    function reed(x,y,u,v,w,shade) {
      const dx=v-y,dy=x-u,k=1/Math.hypot(dx,dy);
      for(const [scale,col,offset] of [[1,'#875433',0],[.86,shade,0],[.26,'#ffe6a1',.18]]) {
        c.lineWidth=w*scale; c.strokeStyle=col;
        c.beginPath();
        const a=w*offset*k;
        c.moveTo(x+dx*a,y+dy*a); c.lineTo(u+dx*a,v+dy*a); c.stroke();
      }
    }
    for(let i=-1;i<=5;i++) for(const d of [-.12,.12]) {
      reed(i+d,-1,i+d,5,.165,'#deb276');
      reed(-1,i+d,5,i+d,.165,'#efc78c');
    }
    for(let i=-6;i<=10;i++){
      reed(-1,i-1,5,i+5,.145,'#cf9958');
      reed(-1,i+1,5,i-5,.14,'#edc689');
    }
    for(let i=-1;i<=4;i++) for(let j=-1;j<=4;j++){
      reed(i+.12,j-.01,i+.12,j+.225,.15,'#efbd78');
      reed(i-.12,j-.225,i-.12,j+.01,.15,'#e5b779');
    }
  });
  const mat=(name,color,roughness,metalness=0,map=null)=>new THREE.MeshStandardMaterial({name,color,roughness,metalness,map});
  const wood=mat('French polished chestnut stained beech',0x994821,.34,0,grain);
  const dark=mat('Oxide stained beech underframe',0x783823,.37,0,grain);
  const edge=mat('Worn golden edges of beech',0xd78240,.35,0,grain);
  const spline=mat('Waxed rush spline',0xc28b51,.56);
  const brass=mat('Aged brass escutcheons',0xd8943d,.31,.72);
  const slot=mat('Recessed screw kerf',0x58341f,.59,.42);
  const cane=mat('Honey rattan Vienna open cane',0xeddbba,.67,0,weave);
  cane.alphaTest=.47; cane.side=THREE.DoubleSide;
  function add(g,m) {
    const mesh=new THREE.Mesh(g,m); root.add(mesh); return mesh;
  }
  function surface(rows,cols,sample,m,closeI=false,closeJ=false) {
    const p=[],uv=[],idx=[],span=cols+1;
    for(let i=0;i<=rows;i++) for(let j=0;j<=cols;j++) {
      const [pt,u,v]=sample(i,j);
      p.push(...pt.toArray()); uv.push(u,v);
      const k=i*span+j;
      if(i&&j){
        idx.push(k-span-1,k-1,k);
        if(i>1||m!==cane) idx.push(k-span-1,k,k-span);
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(idx); g.computeVertexNormals();
    const n=g.getAttribute('normal');
    function fuse(a,b){
      const v=new THREE.Vector3().fromBufferAttribute(n,a).add(new THREE.Vector3().fromBufferAttribute(n,b)).normalize();
      n.setXYZ(a,v.x,v.y,v.z); n.setXYZ(b,v.x,v.y,v.z);
    }
    if(closeJ) for(let i=0;i<=rows;i++) fuse(i*span,i*span+cols);
    if(closeI) for(let j=0;j<=cols;j++) fuse(j,j+rows*span);
    return add(g,m);
  }
  // Elliptical stock swept with its width held normal to the plane of the bend.
  function bend(points,axis,r,width,m,steps,closed=false,sides=12) {
    const path=new THREE.CatmullRomCurve3(points,closed);
    const frames=[],len=path.getLength();
    for(let i=0;i<=steps;i++) {
      const t=i/steps, tangent=path.getTangent(t);
      const b=new THREE.Vector3().crossVectors(tangent,axis).normalize();
      const a=new THREE.Vector3().crossVectors(b,tangent).normalize();
      const pt=path.getPoint(t),w=typeof width==='function'?width(pt):width;
      frames.push({pt,a:a.multiplyScalar(w),b:b.multiplyScalar(r)});
    }
    surface(steps,sides,(i,j)=>{
      const {pt,a,b}=frames[i],angle=j*tau/sides;
      return [pt.clone().addScaledVector(a,Math.cos(angle)).addScaledVector(b,-Math.sin(angle)),
        i/steps*(closed?Math.round(len/.42):len/.42),j/sides];
    },m,closed,true);
    if(!closed) for(const i of [0,steps]){
      const {pt,a,b}=frames[i];
      const cap=add(new THREE.SphereGeometry(1,8,4),m);
      cap.position.copy(pt); cap.scale.set(a.length(),b.length(),r*.83);
      cap.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(a.clone().normalize(),b.clone().normalize(),a.clone().cross(b).normalize()));
    }
  }
  const ax=V(1,0,0),ay=V(0,1,0);
  const seat=(x,z)=>V(.231*x,.418+.023*z-.014*(1-x*x-z*z),.024+.251*z);
  const back=(x,v)=>V((.209+.013*v)*x,.702+.294*v,-.319-.108*v+.043*x*x+.014*(1-v*v));
  const signPow=(x,p)=>Math.sign(x)*Math.pow(Math.abs(x),p);
  function panel(map,p,axis){
    const circle=t=>[signPow(Math.cos(t),p),signPow(Math.sin(t),p)];
    function rim(scale,depth,r,w,m,sides=12) {
      const pts=Array.from({length:48},(_,i)=>{
        const [x,y]=circle(i*tau/48);
        return map(scale*x,scale*y).addScaledVector(axis,depth);
      });
      bend(pts,axis,r,w,m,sides===8?60:80,true,sides);
    }
    rim(1,0,.019,.0215,wood);
    rim(.967,.019,.0035,.0034,edge,8);
    rim(.911,.005,.005,.005,spline,8);
    rim(.928,-.012,.006,.005,dark,8);
    surface(9,64,(i,j)=>{
      const h=.932*i/9, [a,b]=circle(j*tau/64);
      const x=h*a,y=h*b;
      const pt=map(x,y).addScaledVector(axis,.003);
      return [pt,pt.x/.064,(map===seat?pt.z:pt.y*1.06)/.064];
    },cane,false,true);
  }
  panel(seat,.93,ay);
  panel(back,.78,V(0,.344,.939));
  function pin(x,y,z,s,r=.011){
    const cuff=add(new THREE.CylinderGeometry(r,r*1.09,.003,16),brass);
    cuff.rotation.z=-s*Math.PI/2; cuff.position.set(s*x,y,z);
    const crown=add(new THREE.SphereGeometry(1,12,6),brass);
    crown.scale.set(.0038,r*.78,r*.78); crown.position.set(s*(x+.0011),y,z);
    const cut=add(new THREE.BoxGeometry(.0008,r, .0014),slot);
    cut.rotation.x=.6+y*7; cut.position.set(s*(x+.005),y,z);
  }
  for(const s of [-1,1]) {
    const side=(x,pts,r,w,m,steps,closed=false)=>bend(pts.map(([z,y])=>V(s*x,y,z)),ax,r,w,m,steps,closed);
    // One continuous hoop carries the seat and rolls on a shallow arc.
    side(.255,[[-.19,.381],[-.351,.355],[-.529,.27],[-.59,.193],[-.547,.122],
      [-.347,.049],[-.166,.020],[-.06,.015],[.074,.022],[.228,.055],[.374,.112],
      [.459,.181],[.47,.25],[.423,.329],[.304,.391],[.156,.41],[-.006,.4]],
      .015,.0175,dark,98,true);
    // Slender counter-scroll behind the post, cradling the rear joints.
    side(.234,[[-.285,.654],[-.238,.548],[-.173,.386],[-.102,.238],[-.127,.127],
      [-.225,.056],[-.319,.056],[-.392,.11],[-.388,.195],[-.327,.226],
      [-.275,.19],[-.292,.145],[-.325,.153]],.0136,.0143,wood,69);
    // The wide hand rail narrows gradually as it turns into the front volute.
    side(.239,[[-.288,.65],[-.201,.664],[-.039,.658],[.136,.65],[.262,.633],
      [.329,.58],[.313,.510],[.203,.436],[.128,.365],[.086,.244],[.128,.125],
      [.206,.077],[.281,.088],[.325,.145],[.302,.212],[.246,.217],[.223,.176],[.252,.148]],
      .016,pt=>.016+.012*THREE.MathUtils.smoothstep(pt.y,.52,.655),wood,94);
    for(const [x,y,z,r] of [[.272,.387,-.14,.012],[.272,.409,.167,.012],
      [.257,.650,-.285,.011],[.249,.154,-.324,.009],[.255,.149,.252,.009]]) pin(x,y,z,s,r);
  }
  // Ties are fitted between the two loops, leaving the bow unobstructed.
  for(const [z,y,x,r] of [[-.14,.388,.255,.016],[.167,.408,.255,.016],[-.104,.223,.235,.012],[.086,.242,.239,.012],[-.285,.65,.239,.014]]){
    bend([V(-x,y,z),V(0,y-(y>.35&&y<.51?.015:0),z+(y>.55?-.052:0)),V(x,y,z)],ay,r,r,dark,10);
    for(const s of [-1,1]){
      const band=add(new THREE.CylinderGeometry(r+.0015,r+.0015,.008,16),brass);
      band.position.set(s*(x-.024),y,z); band.rotation.z=Math.PI/2;
    }
  }
  const bounds=new THREE.Box3().setFromObject(root,true);
  for(const piece of root.children) {
    piece.position.y-=bounds.min.y;
    piece.position.z-=(bounds.max.z+bounds.min.z)/2;
  }
  return root;
}
