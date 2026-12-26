import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Station barrel vault. Span 12 m along X, circular rise 4 m, pitch 4 m along Z.
// Seat y=0 on the heads of 5 m columns. Half-ribs meet at z=-2 and +2.
export const view = [.60,.63,1];

export function createProp() {
  const root=new THREE.Group();
  root.name='One bay of the station glass vault';
  const pi=Math.PI;
  const metal=(name,color,metalness,roughness)=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  const iron=metal('Bottle green structural enamel',0x255052,.49,.41);
  const edge=metal('Faded teal flange paint',0x407271,.42,.38);
  const dark=metal('Deep green tie plates',0x1c393f,.48,.48);
  const copper=metal('Weathered copper flashing',0xad6540,.64,.45);
  const brass=metal('Exposed bronze rivets',0xe0a561,.67,.37);
  const lead=metal('Oxidised lead cames',0x537175,.53,.37);
  const kerb=metal('Dark caulking',0x242f35,.23,.63);
  const glass=metal('Rolled aqua roof glass',0xffffff,.21,.24);
  glass.transparent=true;glass.opacity=.78;glass.side=THREE.DoubleSide;
  glass.depthWrite=false;glass.vertexColors=true;
  const batches=new Map();
  function add(geo,m,x=0,y=0,z=0,rz=0) {
    if(rz)geo.rotateZ(rz);
    geo.translate(x,y,z);
    if(!batches.has(m))batches.set(m,[]);
    batches.get(m).push(geo.index?geo.toNonIndexed():geo);
  }
  function box(m,x,y,z,w,h,d,b=0,a=0) {
    add(b?new RoundedBoxGeometry(w,h,d,1,b):new THREE.BoxGeometry(w,h,d),m,x,y,z,a);
  }
  function fastener(x,y,z,r,f=1,m=brass) {
    const g=new THREE.CylinderGeometry(r*.73,r,.021,8);
    g.rotateX(f*pi/2);
    add(g,m,x,y,z);
  }
  const point=(r,a,z)=>[r*Math.sin(a),r*Math.cos(a)-2.5,z];
  const angle=r=>Math.acos(2.60/r);
  const arc=(radius,u,z)=>point(radius,angle(radius)*u,z);
  // Each swept cross-section face receives its own UV strip and crease normals.
  function strip(m,cross,extent,n=40,closed=true) {
    const pos=[],uv=[],idx=[];
    for(let e=0;e<cross.length-(closed?0:1);e++){
      for(let i=0;i<=n;i++){
        const k=pos.length/3;
        for(let j=0;j<2;j++){
          const [r,z]=cross[(e+j)%cross.length];
          pos.push(...point(r,(2*i/n-1)*extent,z));uv.push(i/n,j);
        }
        if(i<n)idx.push(k,k+2,k+1,k+1,k+2,k+3);
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(idx);g.computeVertexNormals();add(g,m);
  }
  function arch(m,r,h,z,w,n=40,b=.012) {
    const a=r-h/2,c=r+h/2,u=z-w/2,v=z+w/2;
    strip(m,[[a,u+b],[a+b,u],[c-b,u],[c,u+b],[c,v-b],[c-b,v],[a+b,v],[a,v-b]].reverse(),angle(r),n);
  }
  function web(m,A,B,w,d,z) {
    const [x,y]=A,[u,v]=B;
    const len=Math.hypot(u-x,v-y),a=Math.atan2(v-y,u-x);
    box(m,(x+u)/2,(y+v)/2,z,len+.04,w,d,0,a);
  }

  // Diagonals, gussets and lap joints of the two fretted riveted bow ribs.
  for(const f of [-1,1]) {
    const z=f*1.922,skin=f*1.979;
    for(const r of [5.91,6.345]) {
      arch(iron,r,.136,z,.144);
      arch(edge,r+.052,.039,z,.155,40,.006);
      arch(dark,r-.06,.026,z,.155,40,.005);
    }
    arch(copper,6.448,.055,z,.15,40,.009);
    for(let i=0;i<=20;i++){
      const u=i/10-1;
      const a=arc(5.91,u,0),b=arc(6.345,u,0);
      web(i%2?edge:iron,a,b,i%2?.059:.095,.067,z);
      if(i<20)web(iron,arc(i%2?6.345:5.91,u,0),arc(i%2?5.91:6.345,u+.1,0),.064,.073,z);
      if(i>0&&i<20){
        const r=i%2?6.345:5.91;
        const [x,y]=arc(r,u,0);
        box(dark,x,y,skin,.231,.186,.017,0,-angle(r)*u);
        fastener(x,y,f*1.989,.041,f);
        const [X,Y]=arc(i%2?5.91:6.345,u,0);
        fastener(X,Y,f*1.988,.026,f,edge);
      }
    }
    // Cap shoes transfer thrust onto the column heads.
    for(const s of [-1,1]){
      box(dark,5.585*s,.052,f*1.865,.83,.104,.27,.018);
      box(edge,5.59*s,.117,f*1.864,.77,.052,.27,.01);
      box(iron,s*5.565,.196,z,.54,.144,.121,.014);
      for(const x of [5.375,5.65])fastener(x*s,.201,f*1.988,.045,f);
      for(const x of [5.275,5.865])add(new THREE.CylinderGeometry(.038,.042,.034,6),brass,x*s,.158,f*1.782);
    }
    box(iron,0,3.633,z,.152,.413,.113,.02);
    box(copper,0,3.65,f*1.98,.18,.297,.018,.008);
    for(const y of [3.559,3.741])fastener(0,y,f*1.989,.037,f);
  }

  // The three intermediate leading bars support four rows of curved panes.
  for(const z of [-.94,0,.94]){
    arch(iron,6.389,.081,z,.049,40,.008);
    arch(lead,6.449,.044,z,.085,40,.009);
  }
  const rad=6.44,lim=angle(rad);
  for(let i=0;i<=20;i++){
    const a=lim*(i/10-1);
    const [x,y]=point(6.41,a,0);
    const [X,Y]=point(6.469,a,0);
    box(iron,x,y,0,.069,.079,3.86,0,-a);
    box(i%5?edge:copper,X,Y,0,i%5?.078:.121,.041,3.99,.009,-a);
    if(i%5===0){
      const [u,v]=point(6.496,a,0);
      box(brass,u,v,0,.037,.008,4,0,-a);
    }
  }

  // Open copper half-round gutters, welded lips and returning brackets.
  for(const s of [-1,1]){
    box(iron,5.8*s,.15,0,.15,.172,4,.015);
    box(kerb,5.8*s,.246,0,.166,.023,4,0,-1.1*s);
    const x=5.91*s,y=.235;
    const gutter=new THREE.Shape();
    gutter.moveTo(-.09,0);gutter.absarc(0,0,.09,pi,pi*2,false);
    gutter.lineTo(.079,0);gutter.absarc(0,0,.079,0,-pi,true);gutter.closePath();
    const g=new THREE.ExtrudeGeometry(gutter,{depth:4,bevelEnabled:false,curveSegments:8});
    add(g,copper,x,y,-2);
    add(new THREE.CylinderGeometry(.016,.016,4,10).rotateX(pi/2),brass,5.984*s,y,0);
    for(const z of [-1.58,-.78,0,.78,1.58]){
      box(iron,5.868*s,.126,z,.23,.049,.07,.012);
      box(edge,5.982*s,.17,z,.031,.109,.072,.009);
    }
  }

  // Faint roller streaks, dust lodged at the margins and broken sky reflections.
  if(typeof document!=='undefined'){
    const c=document.createElement('canvas');c.width=1024;c.height=512;
    const ctx=c.getContext('2d');
    let seed=627;
    const rand=()=>(seed=Math.imul(48271,seed)>>>0)/4294967296;
    ctx.fillStyle='#e5eff0';ctx.fillRect(0,0,1024,512);
    for(let i=0;i<340;i++){
      const x=rand()*1024;
      ctx.fillStyle='rgba(94,144,149,'+(.02+rand()*.05)+')';
      ctx.fillRect(x,0,.4+rand()*3,512);
    }
    for(let i=-3;i<14;i++){
      const x=i*92+rand()*31;
      ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+21,0);
      ctx.lineTo(x+174,512);ctx.lineTo(x+148,512);ctx.closePath();
      ctx.fillStyle='rgba(255,255,255,.52)';ctx.fill();
    }
    for(let i=0;i<=20;i++){
      const x=i*51.2;
      const grd=ctx.createLinearGradient(x-6,0,x+6,0);
      grd.addColorStop(0,'#47615a00');grd.addColorStop(.5,'#47615a89');grd.addColorStop(1,'#47615a00');
      ctx.fillStyle=grd;ctx.fillRect(x-6,0,12,512);
    }
    const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;glass.map=tex;
  }
  const palette=[0x87b8bf,0x90c2c3,0x8cb3b6,0x99c5c6,0x83b6bd,0x9ecac9];
  const p=[],uv=[],colors=[],indices=[];
  for(let i=0;i<20;i++)for(let j=0;j<4;j++){
    const col=new THREE.Color(palette[(i*3+j*5+i*j*2)%6]);
    for(let n=0;n<=3;n++) {
      const k=p.length/3,t=(i+n/3)/20;
      for(let v=0;v<2;v++){
        const z=(j+v)*.94-1.88;
        p.push(...point(rad,(2*t-1)*lim,z));
        uv.push(t,(z+1.88)/3.76);
        const shade=(.77+.23*Math.sin(pi*t))*(v?.92:1);
        colors.push(col.r*shade,col.g*shade,col.b*shade);
      }
      if(n!==3)indices.push(k,k+1,k+2,k+1,k+3,k+2);
    }
  }
  const panes=new THREE.BufferGeometry();
  panes.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
  panes.setAttribute('normal',new THREE.Float32BufferAttribute(p.map((a,i)=>i%3===2?0:i%3===1?(a+2.5)/rad:a/rad),3));
  panes.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  panes.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  panes.setIndex(indices);add(panes,glass);
  for(const [m,geos] of batches){
    const mesh=new THREE.Mesh(mergeGeometries(geos,false),m);
    mesh.name=m.name;root.add(mesh);
  }
  return root;
}
