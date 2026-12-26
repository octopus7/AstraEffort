import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// 갱도 곡선 레일. 90° R3.2 m. Track center runs from (-2,1.2) along +X
// to (1.2,-2) along -Z. Arc center is (-2,-2). Placement grid 4 x 4 m.
// Rail centers 1 m, rail head 80 mm, foot 140 mm, running surface Y=.245 m.
// Each tie is 1.6 x .105 x .22 m. Last tie is half a spacing from each cut.
export const view=[-.09,1.23,1];
const radius=3.2, quarter=Math.PI*.5;

function oilStainedWood(random){
  const canvas=document.createElement('canvas');
  canvas.width=1024;canvas.height=512;
  const c=canvas.getContext('2d');
  c.fillStyle='#eccfb0'; c.fillRect(0,0,1024,512);
  function path(x,y,L,w,ink){
    c.fillStyle=ink;c.beginPath();
    for(let side of [-1,1])for(let i=0;i<=64;i++){
      const u=side===1?i/64:1-i/64, k=x+u*L;
      const wave=Math.sin(k*.023+y*.05)*2.1+3.2*Math.sin(k*.012+y*.08)+Math.cos(k*.15+y*.2)*.55;
      c.lineTo(k,y+wave+side*.5*w*Math.sin(u*Math.PI));
    }
    c.fill();
  }
  for(let i=0;i<90;i++)path(-100,random()*512,1300,1+random()*16,i%2?'#fffad85a':'#67371a42');
  for(let i=0;i<640;i++){
    const x=random()*1320-320,y=random()*512,L=35+random()**2*600,w=1+random()**2*3;
    path(x,y+2,L,w*1.1,'#fff3ce80'); path(x,y,L,w,w<3?'#80422888':'#68361bdd');
  }
  for(let i=0;i<15;i++){
    const x=random()*900+50,y=random()*460+25;
    c.save();c.translate(x,y);c.rotate(random()*.2-.1);
    for(let n=4;n>0;n--){
      c.beginPath();c.ellipse(0,0,n*7,n*2.2,0,0,Math.PI*2);
      c.fillStyle=['','#65331a','#8c4923','#f1c18c','#aa754a'][n];
      c.fill();
    }
    c.restore();
  }
  const tex=new THREE.CanvasTexture(canvas);
  tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
  return tex;
}

export function createProp(){
  const root=new THREE.Group();root.name='갱도 곡선 레일';
  let seed=243;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const batches=new Map();
  function material(name,metalness,roughness,map=null){
    const m=new THREE.MeshStandardMaterial({name,metalness,roughness,map,vertexColors:true});
    batches.set(m,[]);return m;
  }
  const wood=material('Split chestnut sleepers',0,.84,oilStainedWood(random));
  const iron=material('Hot rolled rail and rusted anchor plates',.31,.66);
  const steel=material('Wheel polished steel running edge',.64,.29);
  const bolts=material('Forged square shoulders and hex nuts',.52,.46);
  const at=(a,r,y=0,t=0)=>[r*Math.sin(a)-2+t*Math.cos(a),y,r*Math.cos(a)-2-t*Math.sin(a)];
  function part(g,m,color,point,a,grade){
    if(g.index)g=g.toNonIndexed();
    const p=g.attributes.position,cs=[],c=new THREE.Color(color);
    for(let i=0;i<p.count;i++){
      const k=grade?grade(p.getX(i),p.getY(i),p.getZ(i),i):1;
      cs.push(k*c.r,k*c.g,k*c.b);
    }
    g.setAttribute('color',new THREE.Float32BufferAttribute(cs,3));
    g.rotateY(a-quarter);g.translate(...point);batches.get(m).push(g);
  }
  function raised(shape,h,b) {
    const g=new THREE.ExtrudeGeometry(shape,{depth:h-b*2,bevelThickness:b,bevelSize:b,bevelSegments:1});
    g.rotateX(-quarter);g.translate(0,b,0); return g;
  }
  function sleeper(a,idx) {
    const b=.009,s=new THREE.Shape(),l=.8-b, w=.11-b;
    s.moveTo(-l+.03,-w);
    for(let e of [1,-1]) {
      const nick=random()*.65-.325;
      s.lineTo(e*(nick-.09),-e*(w-.003));
      s.lineTo(e*(nick-.033),-e*w);
      s.lineTo(e*nick,-e*(w-.003-random()**2*.022));
      s.lineTo(e*(nick+.054),-e*w);
      s.lineTo(e*(l-.018),-e*(w-.002));
      s.lineTo(e*l,-e*(w-.012-random()*.026));
      const z=(random()-.5)*.095;
      s.lineTo(e*(l-.004),z-.016*e);s.lineTo(e*(l-.004-random()**3*.055),z);
      s.lineTo(e*l,z+.021*e);s.lineTo(e*l,e*(w-.023));s.lineTo(e*(l-.03),e*w);
    }
    const g=raised(s,.105,b), uv=g.attributes.uv;
    const v=.25+random()*.5, u=random()>.5?1:-1;
    // Bias the cut ends and the lower rail-facing corners to deeper brown.
    part(g,wood,[0xb37b4e,0xc78452,0xb1754c,0xa36341,0xd18b56,0xb77444][idx%6],at(a,radius),a,(x,y,z,i)=>{
      uv.setXY(i,.5+x*.59*u,v+(z+y*.38)*1.21);
      return (.42+.34*y/.105+Math.sin(x*10+v)*.065)*
        (Math.abs(g.attributes.normal.getX(i))>.85?.65:1)*(y>.095&&y<.104?1.20:1);
    });
  }
  function seat(a,r){
    const s=new THREE.Shape(),x=.133,z=.082,k=.014;
    [[-x,-z+k],[-x+k,-z],[x-k,-z],[x,-z+k],[x,z-k],[x-k,z],[-x+k,z],[-x,z-k]]
      .forEach(([u,v],i)=>s[i?'lineTo':'moveTo'](u,v));
    const g=raised(s,.015,.003);
    part(g,iron,0x644840,at(a,r,.105),a,(_,y)=>.61+y*31);
    for(const e of [-1,1]){
      const rr=r+e*.099;
      part(new THREE.CylinderGeometry(.032,.036,.009,10),iron,0x392f2c,at(a,rr,.124),a);
      part(new THREE.CylinderGeometry(.022,.027,.022,6),bolts,random()>.35?0xa78055:0xa5a2a0,at(a,rr,.139),a+random(),
        (x,y)=>.76+y*28);
    }
  }
  for(let i=0;i<10;i++){
    const a=quarter*(i+.5)/10;
    sleeper(a,i);seat(a,radius+.5);seat(a,radius-.5);
  }

  // Sweep a real I-section, leaving a crisp edge where each new face begins.
  const profile=[
    [-.065,.120,0x452e28],[.065,.120,0x452e28],[.070,.124,0x704532],[.070,.132,0xbb7650],
    [.060,.137,0xa6633c],[.022,.145,0x77412b],[.014,.153,0x6a4132],[.014,.191,0x744732],
    [.021,.200,0x56342d],[.036,.204,0x573e36],[.040,.209,0x705644],[.040,.234,0xaf9279],
    [.036,.241,0xc4c2b7],[.026,.245,0xe0dcd0],[-.026,.245,0xe0dcd0],[-.036,.241,0xc4c2b7],
    [-.040,.234,0xaf9279],[-.040,.209,0x705644],[-.036,.204,0x573e36],[-.021,.200,0x56342d],
    [-.014,.191,0x744732],[-.014,.153,0x6a4132],[-.022,.145,0x77412b],[-.060,.137,0xa6633c],
    [-.070,.132,0xbb7650],[-.070,.124,0x704532]
  ];
  function strip(r,i){
    const segments=40,positions=[],uv=[],colors=[],index=[];
    const running=(i>=11&&i<=15);
    for(let j=0;j<=segments;j++){
      const t=j/segments,a=t*quarter;
      for(let edge=0;edge<=1;edge++){
        const [x,y,c]=profile[(i+edge)%profile.length];
        const shade=running?1+.06*Math.cos(a*18):.95+.14*Math.sin(a*53+y*62)+random()*.13;
        positions.push(...at(a,r+x,y));
        uv.push(t,edge);
        colors.push(...new THREE.Color(c).multiplyScalar(shade).toArray());
      }
      const k=2*j;
      if(j)index.push(k-2,k,k-1,k-1,k,k+1);
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    geo.setIndex(index);geo.computeVertexNormals();
    batches.get(running?steel:iron).push(geo.toNonIndexed());
  }
  for(const r of [radius-.5,radius+.5]){
    profile.forEach((_,i)=>strip(r,i));
    const contour=profile.map(p=>new THREE.Vector2(...p));
    const faces=THREE.ShapeUtils.triangulateShape(contour,[]);
    for(const a of [0,quarter]){
      const g=new THREE.BufferGeometry(),p=[],uv=[];
      for(const f of faces)for(const j of (a?[...f].reverse():f)){
        const [x,y]=profile[j];p.push(x,y,0);uv.push(x*5+.5,(y-.12)*8);
      }
      g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
      g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
      g.computeVertexNormals();
      part(g,iron,0x80665a,at(a,r),a,(_,y)=>.61+3*(y-.12));
    }
    // Pair of curved splice cheeks flanking the web at the middle of the bend.
    for(const side of [-1,1]){
      const cheek=new THREE.BoxGeometry(.011,.042,.39,1,1,8);
      const p=cheek.attributes.position;
      for(let i=0;i<p.count;i++){
        const x=p.getX(i),z=p.getZ(i);p.setX(i,x-z*z/(2*r));
      }
      cheek.computeVertexNormals();
      part(cheek,iron,0x99634a,at(quarter/2,r+.019*side,.171),quarter/2);
      for(const d of [-.145,-.056,.056,.145]){
        const a=quarter/2+d/r;
        const b=new THREE.CylinderGeometry(.014,.017,.013,6);b.rotateZ(quarter*side);
        part(b,bolts,0xac8866,at(a,r+.030*side,.171),a);
      }
    }
  }
  for(const [mat,geos] of batches){
    const mesh=new THREE.Mesh(mergeGeometries(geos),mat);mesh.name=mat.name;root.add(mesh);
  }
  return root;
}
