import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// 1.20 x 2.30 m clear cell opening. The keeper's face is +Z. Both the leaf
// and the projecting rim-lock bolt have their own mechanical origins.
export const view=[.405,.24,1];
const axleX=-.6,axleZ=.115;

export function setState(root,active){
  const leaf=root.getObjectByName('Pivoted grille');
  const bolt=leaf.getObjectByName('Sliding lock bolt');
  bolt.position.x=.579-axleX-(active?.114:0);
  leaf.rotation.y=active?-1.28:0;
}

export function createProp(){
  const root=new THREE.Group();
  root.name='Holding cell gate and jambs';
  const leaf=new THREE.Group(),bolt=new THREE.Group();
  leaf.name='Pivoted grille';leaf.position.set(axleX,0,axleZ);
  bolt.name='Sliding lock bolt';bolt.position.set(.579-axleX,1.15,.109-axleZ);
  root.add(leaf);leaf.add(bolt);
  let seed=746;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  function millScale(){
    if(typeof document==='undefined')return null;
    const canvas=document.createElement('canvas');
    const size=512;
    canvas.width=canvas.height=size;
    const c=canvas.getContext('2d');
    const texels=c.createImageData(size,size);
    for(let y=0;y<size;y++)for(let x=0;x<size;x++){
      const light=227+random()*21+4*Math.cos(6.28*x/64+y/80)+3*Math.sin(y*.15);
      texels.data.set([light,light,light,255],(y*size+x)*4);
    }
    c.putImageData(texels,0,0);
    for(let i=0;i<610;i++){
      const x=random()*size,y=random()*size;
      c.fillStyle=i%2?'rgba(132,65,28,.41)':'rgba(61,49,41,.18)';
      for(let j=0;j<10;j++)c.fillRect(x+random()*5,y+random()*7,.45+random()*1.6,random()*2.55);
    }
    for(let i=0;i<380;i++){
      c.lineWidth=random()*1.1+.3;
      c.strokeStyle=i%2?'rgba(249,236,205,.49)':'rgba(100,72,37,.23)';
      const x=random()*size,y=random()*size;
      c.beginPath();c.moveTo(x,y);c.lineTo(x+(random()-.5)*13,y+random()*22);c.stroke();
    }
    const map=new THREE.CanvasTexture(canvas);
    map.wrapS=map.wrapT=THREE.RepeatWrapping;
    map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
    return map;
  }
  const scale=millScale();
  function metal(name,color,roughness,metalness,map=scale){
    return new THREE.MeshStandardMaterial({name,color,roughness,metalness,map});
  }
  const frame=metal('Blue slate painted iron casing',0x4c6062,.57,.48);
  const reveal=metal('Blackened rebates and collars',0x2d383f,.57,.57);
  const iron=metal('Drawn steel prison bars',0x6a767d,.42,.67);
  const rail=metal('Forged cross ties',0x455765,.45,.6);
  const polish=metal('Worn iron arrises',0x899191,.398,.69);
  const brace=metal('Hardened blue steel straps',0x526575,.47,.55);
  const oxide=metal('Red brown iron scale',0x935533,.58,.38);
  const rim=metal('Dark green enamel rim lock',0x264e49,.39,.36);
  const brass=metal('Old gunmetal backplates',0x996333,.42,.69);
  const bright=metal('Burnished brass latchwork',0xda9d4a,.32,.72);
  const slot=metal('Inside of keyway',0x241c1a,.86,.16,null);
  const batch=new Map([[root,new Map()],[leaf,new Map()],[bolt,new Map()]]);
  function put(parent,g,m,x,y,z,rx=0,ry=0,rz=0){
    g.rotateX(rx);g.rotateY(ry);g.rotateZ(rz);
    if(parent===leaf)g.translate(x-axleX,y,z-axleZ);
    else g.translate(x,y,z);
    const bins=batch.get(parent);
    if(!bins.has(m))bins.set(m,[]);
    bins.get(m).push(g.index?g.toNonIndexed():g);
  }
  function box(parent,m,x,y,z,w,h,d,r=.004,angle=0){
    const g=new RoundedBoxGeometry(w,h,d,1,Math.min(w*.45,h*.45,d*.45,r));
    const {uv,position:p}=g.attributes;
    const a=random(),b=random();
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      uv.setXY(i,a+(x+.61*z)/.61,b+(y-.37*z)/.61);
    }
    put(parent,g,m,x,y,z,0,0,angle);
  }
  function shaft(parent,m,x,y,z,r,h,n=14,axis='y'){
    put(parent,new THREE.CylinderGeometry(r,r,h,n),m,x,y,z,axis==='z'?Math.PI/2:0,0,axis==='x'?Math.PI/2:0);
  }
  function rivet(parent,x,y,z,s=1,r=.012,m=polish){
    const g=new THREE.SphereGeometry(r,8,3,0,2*Math.PI,0,Math.PI/2);
    g.scale(1,.52,1);
    put(parent,g,m,x,y,z,s*Math.PI/2);
  }
  function anchor(parent,x,y,z,s=1,r=.021){
    shaft(parent,reveal,x,y,z+s*.001,r,.005,12,'z');
    shaft(parent,polish,x,y,z+s*.007,r*.683,.011,6,'z');
  }
  function plate(parent,m,outline,z,d,r=.003){
    const shape=new THREE.Shape(outline.map(([x,y])=>new THREE.Vector2(x,y)));
    shape.closePath();
    const g=new THREE.ExtrudeGeometry(shape,{depth:d,bevelThickness:r,bevelSize:r,bevelSegments:1,steps:1});
    put(parent,g,m,0,0,z);
  }
  const signs=[-1,1];
  // Broad angle jambs, inner stops and bolted header, with a clear sill.
  for(const s of signs){
    box(root,frame,s*.655,1.15,0,.11,2.3,.16,.008);
    box(root,reveal,s*.625,1.148,-.064,.066,2.296,.045);
    box(root,reveal,s*.667,1.146,.081,.093,2.292,.012);
    box(root,frame,s*.665,1.15,.09,.077,2.294,.018);
    box(root,polish,s*.699,1.15,.101,.006,2.274,.005,.002);
    box(root,reveal,s*.657,.05,0,.123,.1,.177,.006);
    box(root,frame,s*.658,.064,.088,.121,.122,.026);
    for(const h of [.063,.65,1.663,2.213]){
      anchor(root,.666*s,h,h<.1?.101:.099,1,.018);
      anchor(root,.666*s,h,h<.1?-.088:-.08,-1,.018);
    }
  }
  box(root,frame,0,2.348,0,1.42,.096,.16,.008);
  box(root,reveal,0,2.349,.08,1.428,.092,.015);
  box(root,frame,0,2.348,.091,1.399,.068,.017);
  box(root,polish,0,2.379,.099,1.387,.007,.004,.002);
  for(const x of [-.661,-.37,.37,.661])for(const s of signs)anchor(root,x,2.348,s===1?.1:-.08,s);

  // Nine solid rods pass through the transverse straps. The footplate wraps
  // over their ends to protect the grille from boots and cleaning water.
  const ys=[.31,1.15,1.99];
  for(const s of signs){
    box(leaf,rail,s*.536,1.15,0,.085,2.252,.077,.007);
    box(leaf,reveal,s*.506,1.15,-.018,.026,2.214,.054);
    box(leaf,brace,s*.542,1.144,.041,.056,2.203,.012);
  }
  box(leaf,rail,0,2.226,0,1.057,.099,.075,.005);
  box(leaf,rail,0,.113,0,1.057,.18,.073,.006);
  for(const s of signs){
    box(leaf,brace,0,.117,s*.039,1.015,.13,.012);
    box(leaf,reveal,0,.183,s*.042,1.024,.013,.009,.003);
    box(leaf,polish,0,.192,s*.04,1.029,.008,.006,.002);
    for(const x of [-.452,-.229,0,.229,.452]){
      rivet(leaf,x,.075,s*.045,s);
      rivet(leaf,x,.151,s*.045,s);
    }
    for(const x of [-.442,-.219,0,.219,.442])rivet(leaf,x,2.227,s*.0375,s);
  }
  for(let k=-4;k<=4;k++){
    const x=.109*k;
    const g=new THREE.CylinderGeometry(.0188,.0188,2.015,16,1,true);
    const a=g.attributes.uv,u=.55*random();
    for(let i=0;i<a.count;i++)a.setXY(i,u+a.getX(i)*.27,a.getY(i)*3.6+.09*k);
    put(leaf,g,iron,x,1.19,0);
    for(const y of [.207,2.161]){
      shaft(leaf,reveal,x,y,0,.024,.029,12);
      shaft(leaf,oxide,x,y+(y<1?.012:-.012),0,.023,.004,12);
    }
  }
  for(const y of ys)for(const s of signs){
    box(leaf,rail,0,y,s*.029,.997,.072,.027,.004);
    box(leaf,polish,0,y+.031,s*.042,.986,.005,.003,.001);
    box(leaf,reveal,0,y-.029,s*.042,.99,.009,.004,.001);
    for(let k=-4;k<=4;k++){
      if(y===1.15&&k>2)continue;
      rivet(leaf,.109*k,y,s*.042,s,.0127);
    }
    for(const sign of signs)rivet(leaf,.542*sign,y,s===1?.047:-.038,s,.016);
  }
  for(const s of signs){
    for(const t of signs){
      const y=t===1?2.268:.033;
      const corners=[[.568*s,y],[.398*s,y],[.398*s,y-.039*t],[.523*s,y-.151*t],[.568*s,y-.151*t]];
      plate(leaf,brace,corners,.047,.011);
      for(const [x,dy] of [[.542,.029],[.427,.024],[.543,.123]])rivet(leaf,x*s,y-dy*t,.06,1,.011);
    }
  }
  // Three offset pintles. The middle knuckle is riveted to the swinging leaf.
  for(const y of ys){
    box(root,reveal,-.657,y,.104,.106,.25,.023);
    for(const s of signs){
      box(root,brace,-.633,y+.077*s,.111,.104,.058,.035);
      shaft(root,frame,axleX,y+.079*s,axleZ,.034,.061,18);
      shaft(root,brass,axleX,y+.049*s,axleZ,.035,.006,18);
      shaft(root,polish,axleX,y+.115*s,axleZ,.028,.012,16);
      anchor(root,-.666,y+.079*s,.128,1,.016);
    }
    shaft(root,iron,axleX,y,axleZ,.018,.258,14);
    shaft(leaf,brace,axleX,y,axleZ,.035,.089,18);
    box(leaf,brace,-.549,y,.088,.097,.079,.066);
    plate(leaf,brace,[[-.552,y-.057],[-.456,y-.042],[-.345,y-.026],[-.318,y],
      [-.345,y+.026],[-.456,y+.042],[-.552,y+.057]],.051,.02);
    for(const x of [-.467,-.361])anchor(leaf,x,y,.073,1,.016);
  }
  // Riveted lock case, cast receiver and bolt. The inner face is blank.
  box(leaf,reveal,.411,1.15,.039,.343,.31,.046,.008);
  box(leaf,rim,.41,1.15,.091,.321,.284,.098,.013);
  box(leaf,brass,.41,1.15,.138,.305,.262,.009);
  box(leaf,rim,.41,1.15,.144,.295,.25,.013);
  box(leaf,rail,.411,1.15,-.044,.342,.305,.043,.007);
  box(leaf,brace,.411,1.15,-.068,.301,.258,.009,.004);
  // Hollow keeper. Guides above and below take the shear load of the bolt.
  box(root,reveal,.66,1.15,.078,.114,.229,.013);
  box(root,rail,.661,1.15,.153,.115,.121,.031);
  box(root,rail,.693,1.15,.112,.032,.12,.059);
  box(root,brass,.618,1.15,.15,.013,.118,.045);
  box(root,rim,.665,1.15,.17,.083,.088,.011);
  for(const s of signs){
    box(root,reveal,.66,1.15+s*.078,.105,.114,.072,.052);
    box(root,rail,.661,1.15+s*.051,.112,.115,.024,.062);
    anchor(root,.663,1.15+s*.086,.131,1,.014);
    for(const x of [.281,.539]){
      rivet(leaf,x,1.15+s*.107,.15,1,.0105,bright);
      rivet(leaf,x,1.15+s*.107,-.072,-1,.013);
    }
  }
  box(bolt,bright,0,0,0,.154,.061,.046,.005);
  box(bolt,brass,.004,.018,.024,.122,.004,.003,.001);
  // The escutcheon is pierced all the way through to the dark ward chamber.
  const cx=.463,cy=1.15;
  const outline=new THREE.Shape();
  outline.moveTo(-.047,.025);
  outline.bezierCurveTo(-.047,.096,.047,.096,.047,.025);
  outline.bezierCurveTo(.047,-.005,.028,-.012,.029,-.04);
  outline.lineTo(.036,-.063);outline.lineTo(-.036,-.063);outline.lineTo(-.029,-.04);
  outline.bezierCurveTo(-.028,-.012,-.047,-.005,-.047,.025);
  const key=new THREE.Path();
  key.absarc(0,.021,.017,-1.04,Math.PI+1.04,false);
  key.lineTo(-.012,-.032);key.lineTo(.012,-.032);key.closePath();
  outline.holes.push(key);
  box(leaf,slot,cx,cy,.152,.044,.087,.005);
  put(leaf,new THREE.ExtrudeGeometry(outline,{depth:.009,bevelEnabled:true,bevelSize:.002,
    bevelThickness:.002,bevelSegments:2,curveSegments:10}),bright,cx,cy,.156);
  for(const off of [.056,-.049]){
    shaft(leaf,brass,cx,cy+off,.168,.005,.003,12,'z');
    box(leaf,slot,cx,cy+off,.17,.008,.0015,.001,.0003,.64);
  }
  for(const s of signs){
    const y=1.15+s*.082;
    shaft(leaf,brass,.329,y,.154,.028,.015,20,'z');
    shaft(leaf,bright,.329,y,.165,.022,.008,18,'z');
    shaft(leaf,brass,.329,y,.177,.014,.021,18,'z');
  }
  const grip=new THREE.CatmullRomCurve3([
    V(.329,1.068,.174),V(.329,1.068,.207),V(.329,1.084,.224),
    V(.329,1.15,.228),V(.329,1.216,.224),V(.329,1.232,.207),V(.329,1.232,.174)
  ]);
  put(leaf,new THREE.TubeGeometry(grip,24,.012,12,false),bright,0,0,0);
  for(const [parent,bins] of batch)for(const [m,geoms] of bins){
    const obj=new THREE.Mesh(mergeGeometries(geoms),m);
    obj.name=m.name;
    parent.add(obj);
  }
  setState(root,false);
  return root;
}
