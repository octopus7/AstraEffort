import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.89, .505, 1];

export function createProp() {
  const root = new THREE.Group(), pieces = new Map();
  const mat = (name, color, metalness=.3, roughness=.63) =>
    new THREE.MeshStandardMaterial({name, color, roughness, metalness});
  function add(m,g) {
    if(!pieces.has(m)) pieces.set(m,[]);
    pieces.get(m).push(g.index ? g.toNonIndexed() : g);
  }
  function finish() {
    for (const [m,geos] of pieces) {
      const mesh = new THREE.Mesh(mergeGeometries(geos),m);
      mesh.name=m.name; root.add(mesh);
    }
    return root;
  }
  function block(m,x,y,z,w,h,d,r=0,rz=0) {
    const g=r ? new RoundedBoxGeometry(w,h,d,1,r) : new THREE.BoxGeometry(w,h,d);
    add(m,g.rotateZ(rz).translate(x,y,z));
  }
  function pin(m,x,y,z,r,depth,s=1,axis='z',sides=8) {
    const g = new THREE.CylinderGeometry(.75*r,r,depth,sides);
    if(axis==='z') g.rotateX(Math.PI*.5*s);
    if(axis==='x') g.rotateZ(-Math.PI*.5*s);
    if(axis==='y' && s===-1) g.rotateX(Math.PI);
    add(m,g.translate(x,y,z));
  }
  // Convex ashlar blocks. The four rings produce a dressed margin and a
  // chipped arris while keeping mortar beds flat across adjoining blocks.
  let seed=0x19bc1;
  const roll=()=> ((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  function grain(){
    if(typeof document==='undefined') return null;
    const c=document.createElement('canvas');
    c.width=c.height=512;
    const ctx=c.getContext('2d');
    ctx.fillStyle='#f5f3ed'; ctx.fillRect(0,0,512,512);
    for(let i=0;i<450;i++){
      const x=roll()*512,y=roll()*512,w=2+32*roll(),h=1+8*roll();
      ctx.fillStyle=i%2?'#90785815':'#ffffff8b';
      ctx.beginPath();
      for(let j=0;j<8;j++) {
        const a=j*Math.PI/4;
        ctx.lineTo(x+Math.cos(a)*w*(.6+roll()),y+Math.sin(a)*h*(.6+roll()));
      }
      ctx.closePath(); ctx.fill();
    }
    for(let i=0;i<9000;i++){
      ctx.fillStyle=i%3?'#ffffffac':'#614a3529';
      ctx.fillRect(512*roll(),512*roll(),.3+roll()*2,.5+roll());
    }
    const map=new THREE.CanvasTexture(c);
    map.wrapS=map.wrapT=THREE.RepeatWrapping;
    map.colorSpace=THREE.SRGBColorSpace;
    map.name='River grit and quarry tooling';
    return map;
  }
  const map=grain();
  function masonry(name,color){
    const m=mat(name,color,.015,.86);
    m.map=map;m.vertexColors=true;return m;
  }
  const mortar=masonry('Lime mortar in shadow',0x736c62);
  const base=[0x666762,0x706f67,0x797568,0x66655d]
    .map((c,i)=>masonry('Damp granite '+(1+i),c));
  const stone=[0xaa9580,0xa5927e,0xb6a38d,0xa49583,0xb09a85,0xb4a08a]
    .map((c,i)=>masonry('Dressed ashlar '+(1+i),c));
  const sand=[0xc3ad93,0xcdb99c,0xbfac98].map((c,i)=>masonry('Buff coping '+(i+1),c));
  const pick=p=>p[Math.floor(roll()*p.length)];

  function ashlar(m,polygon,lo,hi,bevel=.018,joint=.009) {
    const n=polygon.length;
    if (polygon.reduce((s,[x,z],i)=>s+x*polygon[(i+1)%n][1]-z*polygon[(i+1)%n][0],0)<0)
      polygon.reverse();
    const normals=polygon.map(([x,z],i)=>{
      const [u,v]=polygon[(i+1)%n],d=Math.hypot(x-u,z-v);
      return [(z-v)/d,(u-x)/d];
    });
    const corner=polygon.map(([x,z],i)=>{
      const [a,b]=normals[i],[c,d]=normals[(i+n-1)%n],q=1+a*c+b*d;
      return [(a+c)/q,(b+d)/q];
    });
    const points=[],uv=[],colors=[];
    function ring(y,d,shade,jitter){
      return polygon.map(([x,z],i)=>{
        const [a,b]=corner[i],offset=joint+d+jitter*roll();
        return [x+a*offset,y,z+b*offset,shade*(.963+.067*roll())];
      });
    }
    const rings=[ring(lo,joint*.12+bevel,.78,bevel*.35),
      ring(lo+bevel,0,.9,bevel*.32),ring(hi-bevel,0,1,bevel*.24),
      ring(hi,bevel,1.03,bevel*.38)];
    function tri(a,b,c,axis) {
      for(const [x,y,z,v] of [a,b,c]){
        points.push(x,y,z);
        colors.push(v,v,v);
        uv.push((axis===0 ? z:x)*.72,(axis===1 ? z:y)*.72);
      }
    }
    for(let i=0;i<n;i++){
      const j=(i+1)%n,axis=Math.abs(normals[i][0])>.6?0:2;
      for(let k=0;k<3;k++){
        const a=rings[k],b=rings[k+1];
        tri(a[i],b[i],b[j],axis);tri(a[i],b[j],a[j],axis);
      }
      if(i>0 && i<n-1) {
        tri(rings[0][0],rings[0][i],rings[0][j],1);
        tri(rings[3][0],rings[3][j],rings[3][i],1);
      }
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    geo.computeVertexNormals(); add(m,geo);
  }
  const rect=(a,b,c,d)=>[[a,c],[b,c],[b,d],[a,d]];
  root.name='Breakwater pier | cut stone and roller shoes';
  // Pier on x=0 across a pair of bridge supports. Seat spacing 3.36 m,
  // deck datum at y=4 m and rail line along X. Embed foot to local waterline.
  const slate=masonry('Slate plinth and string course',0x827c72);
  const moss=masonry('Moss at the high water line',0x74755b);
  function outline(w,L,n,t){
    return [[-w,-L],[-t,-L-n],[t,-L-n],[w,-L],[w,L],[t,L+n],[-t,L+n],[-w,L]];
  }
  function course(y,h,w,L,n,palette,count,split,b=.018){
    const t=.265*w, z1=y+.004, z2=y+h-.004;
    ashlar(mortar,outline(w-.036,L-.022,n-.009,t-.011),y,y+h,.002,0);
    let start=-L;
    for(let i=0;i<count;i++){
      const end=i===count-1?L:-L+(i+1)*2*L/count+(roll()-.5)*.15;
      const div=split ? [-w,0,w] : [-w,w];
      for(let j=0;j<div.length-1;j++)
        ashlar(pick(palette),rect(div[j],div[j+1],start,end),z1,z2,b);
      start=end;
    }
    for(const s of [-1,1]){
      const a=s*L,u=s*(L+n);
      if(!split) ashlar(pick(palette),[[-w,a],[w,a],[t,u],[-t,u]],z1,z2,b);
      else for(const k of [-1,1])
        ashlar(pick(palette),[[0,a],[k*w,a],[k*t,u],[0,u]],z1,z2,b);
    }
  }
  ashlar(slate,outline(1.165,2.165,.836,.31),0,.195,.032,0);
  course(.195,.288,1.11,2.14,.819,base,5,true,.024);
  ashlar(slate,outline(1.076,2.115,.8,.264),.483,.614,.03);
  course(.614,.243,1.003,2.11,.766,[base[2],base[3],moss,moss],6,false);
  for(let i=0;i<7;i++){
    const pool=i===0 ? [stone[0],stone[1],stone[3],slate] : stone;
    course(.857+i*.286,.286,.97-i*.032,2.065-.018*i,.755-.019*i,pool,
      i%2 ? 6:5,i%2===0,.016);
  }
  const y=2.859;
  ashlar(slate,outline(.81,2,.66,.216),y,2.952,.012);
  course(2.952,.197,.864,2.039,.685,stone,6,true,.015);
  ashlar(mortar,outline(.915,2.09,.701,.238),3.149,3.222,.013);
  course(3.222,.243,.993,2.148,.736,sand,5,false,.024);
  course(3.465,.05,.952,2.121,.72,[slate,stone[3]],4,true,.008);

  const iron=mat('Graphite iron fastenings',0x404948,.65,.56);
  const teal=mat('Green painted bearing shoes',0x316a62,.47,.52);
  const trim=mat('Worn saddle lips',0x639487,.51,.48);
  const bronze=mat('Bronze roller bushings',0xc58f48,.71,.46);
  const rust=mat('Oxide on service bars',0x995a39,.43,.66);
  const oak=mat('Tarred heart oak rubbing strips',0x714534,.02,.91);
  const steel=mat('Roller steel',0x919e9e,.71,.39);
  function round(m,x,y,z,r,h,axis='y'){
    const g=new THREE.CylinderGeometry(r,r,h,14);
    if(axis==='z')g.rotateX(Math.PI/2);
    if(axis==='x')g.rotateZ(-Math.PI/2);
    add(m,g.translate(x,y,z));
  }
  for(const side of [-1,1]){
    const z=side*1.68;
    // Packed rollers underneath the sole plate relieve expansion along the rails.
    ashlar(sand[1],rect(-.701,.701,z-.522,z+.522),3.515,3.62,.018);
    block(iron,0,3.644,z,1.18,.048,.901,.01);
    block(teal,0,3.694,z,1.113,.066,.862,.011);
    block(trim,0,3.744,z,.897,.038,.74,.005);
    for(const x of [-.455,.455])
      for(const dz of [-.343,.343]){
        round(iron,x,3.745,z+dz,.058,.036);
        pin(bronze,x,3.783,z+dz,.045,.056,1,'y',6);
      }
    for(const x of [-.287,-.096,.096,.287]){
      round(steel,x,3.838,z,.08,.718,'z');
      for(const k of [-1,1]){
        round(iron,x,3.838,z+k*.371,.077,.039,'z');
        round(bronze,x,3.838,z+k*.394,.043,.023,'z');
      }
    }
    block(teal,0,3.942,z,.921,.058,.816,.009);
    block(trim,0,3.984,z,.848,.032,.761,.006);
    for(const a of [-1,1]){
      block(teal,0,3.838,z+a*.373,.773,.064,.018,.006);
    }
    for (let i=-4;i<=4;i++){
      const zz=i*.443;
      ashlar(pick(sand),rect(side*.832,side*.958,zz-.115,zz+.115),2.982,3.153,.011);
    }
    // Replaceable oak rubbing post fitted to the battered nose.
    function onNose(m,g){
      add(m,g.rotateX(-.11*side).translate(0,1.849,side*2.766));
    }
    for(const x of [-.087,.087])
      onNose(oak,new RoundedBoxGeometry(.171,2.363,.194,1,.013).translate(x,0,0));
    for(const t of [-.959,-.005,.863,1.126]){
      onNose(iron,new RoundedBoxGeometry(.38,.116,.226,1,.008).translate(0,t,0));
      for(const x of [-.109,.109]){
        onNose(bronze,new THREE.CylinderGeometry(.022,.031,.025,8)
          .rotateX(side*Math.PI/2).translate(x,t,side*.121));
      }
    }
  }
  // Wrought-iron inspection stair and its wall dogs.
  for(const s of [-1,1]){
    const z=s*.226;
    round(iron,1.155,2.192,z,.025,2.934);
    for(const [yy,xx] of [[.963,.943],[1.805,.858],[2.637,.764],[3.318,.977]]){
      round(rust,(1.166+xx)/2,yy,z,.032,1.204-xx,'x');
      round(iron,xx,yy,z,.071,.062,'x');
      pin(bronze,1.197,yy,z,.035,.039,1,'x',6);
    }
    block(iron,1.047,3.658,z,.266,.052,.052,.018);
    round(iron,.926,3.588,z,.024,.167);
    round(bronze,.926,3.539,z,.047,.034);
    round(rust,1.155,.745,z,.033,.05);
  }
  for(let i=0;i<10;i++) round(i%3===1?rust:steel,1.155,.841+i*.277,0,.017,.464,'z');
  return finish();
}
