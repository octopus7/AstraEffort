import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Entrance return, 4 m wide x 2 m deep. Street to +Z. The 4 x .60 m foundation
// runs X at Z=-.70 and mates to straight footings with its top at Y=0.
// A 1.20 m door is centred on X=0. Four .15 m rises start at grade Y=-.60.
export const view=[.435,.58,1];

function quarriedFinish() {
  if(typeof document==='undefined') return null;
  const tile=document.createElement('canvas');
  tile.width=tile.height=256;
  const ctx=tile.getContext('2d'), pixels=ctx.createImageData(256,256);
  let seed=719;
  const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let i=0;i<pixels.data.length;i+=4) {
    let v=233+noise()*21;
    if(noise()<.038) v-=noise()*64;
    pixels.data[i]=v;pixels.data[i+1]=v;pixels.data[i+2]=v;pixels.data[i+3]=255;
  }
  ctx.putImageData(pixels,0,0);
  for(let i=0;i<3000;i++) {
    const x=noise()*256,y=noise()*256,r=.37+noise()**3*3;
    ctx.fillStyle=i%4===0?'rgba(106,80,66,.17)':'rgba(255,254,249,.27)';
    ctx.beginPath();ctx.ellipse(x,y,r,r*.54,noise()*3,0,Math.PI*2);ctx.fill();
  }
  const tex=new THREE.CanvasTexture(tile);
  tex.name='Granite feldspar and quartz flecks';
  tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
  tex.colorSpace=THREE.SRGBColorSpace;
  return tex;
}
export function createProp() {
  const root=new THREE.Group(), parts=new Map(),grain=quarriedFinish(),pi=Math.PI;
  root.name='Fan stair entrance footing';
  const stone=(name,color)=>{
    const m=new THREE.MeshStandardMaterial({color,roughness:.88,map:grain,vertexColors:true});
    m.name=name; return m;
  };
  const metal=(name,color,metalness=.47)=>{
    const m=new THREE.MeshStandardMaterial({color,metalness,roughness:.47});
    m.name=name; return m;
  };
  const granite=stone('Warm dressed granite',0x998f80),
    sill=stone('Weathered pale nosing',0xb7a690),
    pale=stone('Dry limestone coping',0xc9b697),
    buff=stone('Sandstone fall',0xb2987e),
    wet=stone('Damp basal stone',0x706b65),
    joint=stone('Dark mortar joints',0x605b58),
    ash=[0xa8937d,0xae9c8d,0xb5a18a,0x968b7f,0x9d9083].map((c,i)=>stone('Quarry ashlar '+(i+1),c)),
    iron=metal('Bottle green boot grid',0x255052),
    patina=metal('Oxidised iron casting',0x436760),
    slot=metal('Shadow under drain',0x243334,.16),
    brass=metal('Brass bolt heads',0xc38842,.58);
  function add(m,g) {
    if(g.index) g=g.toNonIndexed();
    if(m.vertexColors) {
      g.computeBoundingBox();
      const p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv;
      const lo=g.boundingBox.min.y,hi=g.boundingBox.max.y;
      const col=new Float32Array(p.count*3);
      for(let i=0;i<p.count;i++) {
        const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
        const ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i)),az=Math.abs(n.getZ(i));
        if(ay>=ax&&ay>=az)uv.setXY(i,x*1.43,z*1.43);
        else uv.setXY(i,(ax>az?z:x)*1.43,y*1.43);
        const t=(y-lo)/(hi-lo),b=.84+.13*t+.055*Math.sin(4*x+3*z+12*y)*Math.cos(3*x-2*z);
        col[i*3]=b+.017;col[i*3+1]=b;col[i*3+2]=b-.022*t;
      }
      g.setAttribute('color',new THREE.BufferAttribute(col,3));
    }
    if(!parts.has(m))parts.set(m,[]);
    parts.get(m).push(g);
  }
  function block(m,x,y,z,w,h,d,r=0,rot=0) {
    const g=r?new RoundedBoxGeometry(w,h,d,1,Math.min(r,h*.45,w*.45,d*.45)):new THREE.BoxGeometry(w,h,d);
    add(m,g.rotateY(rot).translate(x,y,z));
  }
  function peg(m,x,y,z,r,h,sides=10) {
    add(m,new THREE.CylinderGeometry(r,r,h,sides).translate(x,y,z));
  }
  // Straights terminate flush. Recessed bed joints and staggered quoin lengths.
  block(joint,0,-.289,-.7,3.97,.554,.547);
  for(let j=0;j<3;j++) {
    const edges=j===0?[-2,-1.38,-.46,.46,1.38,2]:j===1?[-2,-1.19,-.78,0,.78,1.19,2]:[-2,-1.43,-.693,.693,1.43,2];
    const y=[-.502,-.301,-.141][j],h=[.196,.192,.119][j];
    for(let i=0;i<edges.length-1;i++){
      const a=edges[i],b=edges[i+1],w=b-a-(i===0||i===edges.length-2?.004:.008);
      block(j===0?wet:ash[(j+3*i)%5],(a+b)/2+(i===0?-.002:i===edges.length-2?.002:0),y,-.7,w,h,j===0?.6:.579,.012);
    }
  }
  for(const s of [-1,1]) {
    block(sill,1.698*s,-.047,-.7,.604,.094,.6,.011);
    block(granite,1.185*s,-.047,-.7,.404,.094,.6,.009);
    block(pale,.742*s,-.047,-.7,.456,.094,.6,.008);
  }
  block(sill,0,-.047,-.941,1.021,.094,.118,.008);
  block(sill,0,-.047,-.449,1.021,.094,.098,.008);
  // A shallow bow in each riser keeps the middle generous without sharp corners.
  // Individual stone voussoirs are laid out radially on a common centre.
  const center=-3.35,angle=.29;
  function bow(m,a,b,r,R,top,bottom,bevel,n=4,flatBack=null) {
    const v=[];
    const sample=(r,t)=>[r*Math.sin(t),-center-r*Math.cos(t)];
    for(let j=0;j<=n;j++)v.push(sample(R,a+(b-a)*j/n));
    if(flatBack!==null) {
      v.push([R*Math.sin(b),-flatBack],[R*Math.sin(a),-flatBack]);
    } else {
      for(let j=n;j>=0;j--) v.push(sample(r,a+(b-a)*j/n));
    }
    const shape=new THREE.Shape(v.map(([x,y])=>new THREE.Vector2(x,y)));
    const g=new THREE.ExtrudeGeometry(shape,{depth:top-bottom-2*bevel,bevelEnabled:bevel>0,bevelSize:bevel,bevelThickness:bevel,bevelSegments:1});
    add(m,g.rotateX(-pi/2).translate(0,bottom+bevel,0));
  }
  for(let j=0;j<=3;j++) {
    const y=-.15*j,R=3.378+j*.321,r=R-.321;
    const count=j===0?5:7;
    const base=j===0?-.407:null;
    const a=j===0?.286:angle;
    for(let i=0;i<count;i++) {
      const l=-a+2*a*i/count,h=l+2*a/count;
      const shade=ash[(3*i+2*j)%ash.length];
      // Coursed ashlar below the overhanging lip. Ends expose the bond.
      if(j<3) bow(joint,l+.001,h-.001,r-.016,R-.038,y-.143,-.6,0,3,base);
      bow(shade,l+.003,h-.003,r-.009,R-.041,y-.065,Math.max(-.6,y-.152),.006,3,base);
      bow(i===Math.floor(count/2)?pale:(i+j)%3===2?buff:sill,l+.0047,h-.0047,r+.012,R,y,y-.075,.009,4,base);
      if(j<3) {
        bow(wet,l+.002,h-.002,r-.006,R-.025,y-.072,y-.095,.003,3,base);
      }
    }
    // The two masonry strings continue down to the splayed outer corners.
    for(const s of [-1,1]) {
      const start=s===1?.294:-.393,stop=s===1?.393:-.294;
      const rise=j===0?.002:0;
      bow(wet,start+.002,stop-.002,r+.009,R-.017,y-.087,-.6,.008,3,base);
      if(j<3) {
        bow(granite,start+.001,stop-.001,r+.007,R-.008,y-.089,y-.216,.006,3,base);
        if(j<2) bow(ash[j+1],start+.001,stop-.001,r+.009,R-.006,y-.225,y-.375,.005,3,base);
      }
      bow(j%2?ash[2]:granite,start+.003,stop-.003,r+.01,R-.005,y-rise,y-.109,.009,3,base);
    }
  }
  // Light-incised threshold and inset iron mud grate sit flush with the flags.
  block(slot,0,-.025,-.69,1.022,.03,.383);
  for(const s of [-1,1]){
    block(iron,0,-.007,-.69+s*.163,1.024,.014,.052,.003);
    block(iron,s*.485,-.007,-.69,.055,.014,.276,.003);
    for(const f of [-1,1])peg(brass,s*.485,-.001,-.69+.16*f,.014,.002,8);
  }
  for(let i=-10;i<=10;i++) block(i%3?patina:iron,i*.043,-.005,-.69,.021,.009,.28);
  block(iron,0,-.005,-.69,.981,.009,.019);
  // Paired cast boot scrapers are let into the second step. Both stay below
  // the sill, outside the walking line, and turn with the flaring cheeks.
  for(const s of [-1,1]){
    const angle=.343*s,x=3.86*Math.sin(angle),z=center+3.86*Math.cos(angle);
    const at=(u,w)=>[x+u*Math.cos(angle)+w*Math.sin(angle),z-u*Math.sin(angle)+w*Math.cos(angle)];
    for (const f of [-1,1]) {
      const [X,Z]=at(f*.126,0);
      block(iron,X,-.287,Z,.094,.026,.149,.005,angle);
      for(const e of [-1,1]) {
        const [u,v]=at(f*.126,e*.05);
        peg(brass,u,-.272,v,.012,.012,8);
      }
      add(iron,new THREE.CylinderGeometry(.021,.031,.159,10).translate(X,-.199,Z));
      peg(patina,X,-.147,Z,.027,.024);
      add(brass,new THREE.SphereGeometry(.021,10,7).translate(X,-.119,Z));
      const curl=new THREE.TorusGeometry(.038,.009,6,15);
      const [a,b]=at(f*.071,0);
      add(iron,curl.rotateY(angle).translate(a,-.211,b));
    }
    block(iron,x,-.157,z,.253,.045,.021,.006,angle);
    block(patina,x,-.133,z,.249,.009,.018,.003,angle);
  }
  for(const [m,gs] of parts) {
    const mesh=new THREE.Mesh(mergeGeometries(gs,false),m);
    mesh.name=m.name;
    root.add(mesh);
  }
  return root;
}
