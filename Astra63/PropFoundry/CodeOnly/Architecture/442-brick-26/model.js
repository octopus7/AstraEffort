import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.59,.394,1];

// Rooftop louvre tower. Ridge runs along X through z=0, y=1.27 tan(30°).
// The lead saddle follows the 30° roof planes down to z=±1.27 at grade.
export function createProp() {
  const root = new THREE.Group();
  const parts = new Map();
  const { PI, sin, cos, atan2 } = Math, tau = PI * 2;
  const V = (x,y,z) => new THREE.Vector3(x,y,z);
  function paint(name,color,roughness=.68,metalness=0) {
    return new THREE.MeshStandardMaterial({name,color,roughness,metalness});
  }
  // Bake the transforms once, then batch per finish.
  function add(mat,geo,x=0,y=0,z=0,ry=0,rz=0) {
    if(rz) geo.rotateZ(rz);
    if(ry) geo.rotateY(ry);
    geo.translate(x,y,z);
    if(!parts.has(mat)) parts.set(mat,[]);
    parts.get(mat).push(geo.index ? geo.toNonIndexed() : geo);
  }
  function finish() {
    for(const [mat,list] of parts) {
      const mesh = new THREE.Mesh(mergeGeometries(list),mat);
      mesh.name=mat.name;
      root.add(mesh);
    }
    return root;
  }
  function block(mat,x,y,z,w,h,d,b=0,ry=0,rz=0) {
    add(mat,b ? new RoundedBoxGeometry(w,h,d,1,b) : new THREE.BoxGeometry(w,h,d),x,y,z,ry,rz);
  }
  function rod(mat,p,q,r,n=10) {
    const a=V(...p), b=V(...q), v=b.clone().sub(a);
    const g=new THREE.CylinderGeometry(r,r,v.length(),n);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),v.normalize()));
    add(mat,g,...a.lerp(b,.5).toArray());
  }
  function at(a,r,y,t=0) {
    return [r*sin(a)+t*cos(a),y,r*cos(a)-t*sin(a)];
  }
  let seed=27182;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  function masonry(name,cols,rows,design=()=>'red',soot=0) {
    const mat=paint(name,0xb45a3b,.9);
    if(typeof document==='undefined') return mat;
    const tex=document.createElement('canvas');
    const W=tex.width=cols*60, H=tex.height=rows*32;
    const ctx=tex.getContext('2d');
    ctx.fillStyle='#8b7366'; ctx.fillRect(0,0,W,H);
    const palette={
      red:['#b35036','#c36443','#af4f37','#ab4932','#bd5638','#c85f3c','#b9573e','#cb704e','#a74630','#a55742'],
      pale:['#d69a66','#eac18b','#e0b47c','#d59e6a','#e8b582'],
      blue:['#364648','#465355','#4e5452','#41494a'],
      ox:['#8d4436','#8b4030','#934438','#9c5039','#a54a35']
    };
    const select=a=>a[Math.floor(rand()*a.length)];
    const tone=ctx.createLinearGradient(0,0,0,32);
    tone.addColorStop(0,'#fff3be70');tone.addColorStop(.14,'#ffd19619');
    tone.addColorStop(.55,'#743c2c00');tone.addColorStop(.9,'#52191135');tone.addColorStop(1,'#3c191b68');
    function rounded(x,y,w,h,r) {
      ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();
    }
    for(let j=0;j<rows;j++) {
      for(let i=0;i<cols;i++) {
        const x=(i-.5*(j%2))*60,y=H-(j+1)*32;
        const col=select(palette[design(i,j)]),round=1.5+rand()*2;
        const dy=rand()*.9;
        for(let off=0;off<=(x<0?W:0);off+=W) {
          ctx.save();ctx.translate(x+off,y+dy);
          ctx.fillStyle='#632f24';rounded(.25,.3,59.5,30.7,round);
          ctx.fillStyle=col;rounded(.95,.85,57.8,28.6,round);
          ctx.fillStyle=tone;rounded(.95,.85,57.8,28.6,round);
          ctx.fillStyle='#ffe2b344';ctx.fillRect(3,1.4,53,.9);
          for(let f=0;f<14;f++) {
            ctx.fillStyle=rand()<.56?'#88311f39':'#ffdfac29';
            ctx.fillRect(4+rand()*47,4+rand()*22,1+rand()*5,.6+rand()*1.4);
          }
          ctx.restore();
        }
      }
    }
    const veil=ctx.createLinearGradient(0,0,0,H);
    veil.addColorStop(0,'rgba(29,30,31,'+soot+')');veil.addColorStop(.16,'#50251909');
    veil.addColorStop(.78,'#50251900');veil.addColorStop(1,'#321f2338');
    ctx.fillStyle=veil;ctx.fillRect(0,0,W,H);
    for(let i=0;i<cols*3;i++){
      const x=rand()*W, w=6+rand()*36,h=(rand()*.35+.09)*H;
      const drip=ctx.createLinearGradient(x,0,x,h);
      drip.addColorStop(0,'rgba(42,29,24,'+(.1+soot*.2)+')');drip.addColorStop(1,'#4a271500');
      ctx.fillStyle=drip;ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+w,0);
      ctx.lineTo(x+w*.45,h);ctx.fill();
    }
    const map=new THREE.CanvasTexture(tex);
    map.colorSpace=THREE.SRGBColorSpace;map.wrapS=THREE.RepeatWrapping;map.anisotropy=6;
    mat.color.set(0xffffff);mat.map=map;
    return mat;
  }

  const iron=paint('Bottle green foundry paint',0x214a4b,.46,.36);
  const enamel=paint('Teal enamel edge moulding',0x3a716c,.415,.31);
  const brace=paint('Oxidized beam ends',0x436665,.49,.4);
  const glass=paint('Blue grey clerestory glass',0x3e6572,.24,.39);
  const dark=paint('Unlit air duct',0x1e2a2b,.9);
  const lead=paint('Blue grey sheet lead',0x485761,.61,.48);
  const rolled=paint('Exposed lead rolls',0x718181,.4,.57);
  const bronze=paint('Unweathered copper seams',0xb76a39,.42,.58);
  const brass=paint('Burnished brass vane',0xe4a84d,.32,.62);
  const cream=paint('Cream painted architraves',0xf5ddb0,.59);
  const sand=paint('Weathered sandstone curb',0xd1a172,.84);
  const red=paint('Pressed red clay corners',0x914533,.84);
  const oak=[
    paint('Oak louvres in linseed oil',0xb6713d,.61),
    paint('Golden oak slats',0xcf8448,.65),
    paint('Sun darkened oak',0xa95c35,.59)
  ];
  const roof=[
    paint('Green patinated sheet copper',0x327a70,.54,.37),
    paint('Mottled copper rain pans',0x3c8176,.5,.36),
    paint('Deep weathered roof copper',0x2e706b,.52,.42)
  ];
  const fold=paint('Hand rolled standing seams',0x599686,.43,.49);
  if(typeof document!=='undefined'){
    const sheet=document.createElement('canvas');
    sheet.width=256;sheet.height=512;
    const ctx=sheet.getContext('2d');
    const patina=ctx.createLinearGradient(0,0,0,512);
    patina.addColorStop(0,'#879689');patina.addColorStop(.12,'#daeee2');
    patina.addColorStop(.62,'#ffffff');patina.addColorStop(1,'#cedcd4');
    ctx.fillStyle=patina;ctx.fillRect(0,0,256,512);
    for(let j=0;j<116;j++){
      const x=rand()*256,h=rand()*471,w=1+rand()*15;
      const streak=ctx.createLinearGradient(x,0,x,h);
      streak.addColorStop(0,'#4161521a');streak.addColorStop(.86,'#6f7e6505');
      streak.addColorStop(1,'#71716100');ctx.fillStyle=streak;
      ctx.fillRect(x,0,w,h);
    }
    for(let i=0;i<1200;i++){
      ctx.fillStyle=rand()<.54?'#4e5c4923':'#fffbd426';
      ctx.fillRect(rand()*255,rand()*511,1+rand()*2,1+rand()*4);
    }
    const map=new THREE.CanvasTexture(sheet);map.colorSpace=THREE.SRGBColorSpace;
    map.anisotropy=6;
    for(const panel of roof)panel.map=map;
  }
  for(const wood of oak)wood.vertexColors=true;
  function louvre(width){
    const outline=[[-.076,.008],[-.069,.016],[.074,.016],[.074,-.016],[-.069,-.016],[-.076,-.01]];
    const sh=new THREE.Shape(outline.map(p=>new THREE.Vector2(...p)));
    const g=new THREE.ExtrudeGeometry(sh,{depth:width,bevelEnabled:false});
    g.translate(0,0,-width*.5);g.rotateY(PI/2);
    const v=g.attributes.position,c=[];
    for(let j=0;j<v.count;j++){
      const shade=.59+v.getZ(j)*4.5;
      c.push(shade,shade*.988,shade*.935);
    }
    g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
    return g.rotateX(.443);
  }
  const bed=masonry('Pressed red brick upstand',9,6,(i,j)=>j===5||j===0?'ox':'red',.32);
  function quad(mat,p,q,r,s,uv=[0,0,1,0,1,1,0,1]) {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute([...p,...q,...r,...s],3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex([0,1,2,2,3,0]);g.computeVertexNormals();add(mat,g);
  }
  function profile(mat,vertices,depth,center,ry=0,b=.007) {
    const sh=new THREE.Shape(vertices.map(p=>new THREE.Vector2(...p)));
    const g=new THREE.ExtrudeGeometry(sh,{depth,bevelThickness:b,bevelSize:b,bevelSegments:1});
    g.translate(0,0,-depth/2);
    add(mat,g,...center,ry);
  }
  // Masonry on the ridge, with continuous flashing down both slopes.
  const pitch=Math.tan(PI/6);
  const grade=z=>(1.27-Math.abs(z))*pitch;
  const span=1.27,depth=1.037;
  for(const d of [-1,1]) {
    const a=d<0?PI:0;
    const low=grade(depth);
    const p=(x,y,z)=>at(a,z,y,x);
    quad(bed,p(-span,low,depth),p(span,low,depth),p(span,1.047,depth),p(-span,1.047,depth));
    for(const side of [-1,1]){
      const z=side*depth;
      const l=Math.min(0,z),r=Math.max(0,z);
      const v=z=>(grade(z)-low)/(1.047-low);
      const u=z=>.5+z/(2*depth);
      const end=(t,y)=>at(a+PI/2,span,y,t);
      quad(bed,end(l,grade(l)),end(r,grade(r)),end(r,1.047),end(l,1.047),[u(l),v(l),u(r),v(r),u(r),1,u(l),1]);
    }
    const apron=new THREE.BoxGeometry(2.852,.043,1.27/cos(PI/6));
    apron.rotateX(PI/6);
    add(lead,apron,...p(0,grade(0)/2+.0215*cos(PI/6),.635),a);
    rod(rolled,p(-1.43,.034,1.252),p(1.43,.034,1.252),.03,8);
    for(const t of [-1.405,1.405])
      rod(rolled,p(t,.031,1.255),p(t,grade(0)+.037,0),.023,8);
    block(iron,...p(0,.231,1.061),2.664,.133,.067,.011,a);
    for(let k=0;k<7;k++){
      const x=(k-3)*.394;
      rod(bronze,p(x,.23,1.084),p(x,.23,1.119),.019,6);
    }
    for(const t of [-1,1]){
      rod(iron,p(t*1.269,.204,1.081),p(t*1.269,grade(0)+.087,0),.055,8);
      for(let j=0;j<3;j++)
        block(red,...p(t*1.18,.424+j*.234,.946),.22,.217,.226,.015,a);
    }
  }
  block(iron,0,1.012,0,2.672,.081,2.204,.019);
  block(sand,0,1.098,0,2.725,.135,2.274,.024);
  block(cream,0,1.177,0,2.767,.067,2.316,.016);
  block(iron,0,1.234,0,2.692,.083,2.212,.014);
  block(dark,0,2.102,0,2.292,1.758,1.863,.012);

  // Four elevations, each with twin segmental fanlights and raked timber blades.
  function fan(a,t,y,f,r) {
    const center=at(a,f,y,t);
    const sh=new THREE.Shape();sh.moveTo(-r,0);sh.lineTo(r,0);sh.absarc(0,0,r,0,PI,false);sh.closePath();
    add(glass,new THREE.ExtrudeGeometry(sh,{depth:.016,bevelEnabled:false,curveSegments:12}),...center,a);
    const band=new THREE.Shape();band.moveTo(r+.052,0);
    band.absarc(0,0,r+.052,0,PI,false);band.lineTo(-r,0);
    band.absarc(0,0,r,PI,0,true);band.closePath();
    add(cream,new THREE.ExtrudeGeometry(band,{depth:.092,bevelThickness:.007,bevelSize:.006,bevelSegments:1,curveSegments:14}),...center,a);
    for(let k=1;k<=5;k++){
      const theta=PI*k/6;
      rod(enamel,at(a,f+.046,y,t),at(a,f+.046,y+r*sin(theta),t+r*cos(theta)),.014,7);
    }
    rod(bronze,at(a,f+.028,y,t),at(a,f+.093,y,t),.085,16);
    rod(brass,at(a,f+.089,y,t),at(a,f+.131,y,t),.047,12);
  }
  for(let face=0;face<4;face++){
    const a=face*PI/2, half=face%2?.994:1.224, f=face%2?1.22:.988;
    const r=half/2-.144;
    const post=(mat,x,y,z,w,h,d,b=.01)=>block(mat,...at(a,f+z,y,x),w,h,d,b,a);
    post(iron,0,2.633,-.052,2*half,.583,.202,.01);
    for(const side of [-1,1]){
      const t=side*(half*.5-.006);
      fan(a,t,2.358,f+.051,r);
      for(const dir of [-1,1]){
        post(cream,t+dir*(r+.028),1.852,.093,.065,1.046,.097,.009);
        post(sand,t+dir*(r+.027),2.325,.122,.108,.074,.126,.008);
      }
      post(cream,t,1.327,.107,r*2+.145,.093,.172,.013);
      post(cream,t,2.362,.118,r*2+.071,.06,.084,.009);
      // Individual louvre blades tilt out to shed rain.
      for(let j=0;j<7;j++) {
        const blade=louvre(r*2+.005);
        add(oak[[0,1,0,2,0,1,0][j]],blade,...at(a,f+.043,1.44+j*.136,t),a);
      }
      const x=side*half;
      if(!(face%2)){
        post(iron,x,2.084,0,.18,1.671,.18,.015);
        post(enamel,x,1.369,.008,.216,.18,.216,.014);
        post(enamel,x,2.798,.01,.213,.235,.211,.015);
      }
      for(const y of [1.372,2.717])rod(brass,at(a,f+.101,y,x),at(a,f+.141,y,x),.029,6);
    }
    post(iron,0,2.098,.033,.135,1.699,.172,.01);
    post(enamel,0,2.101,.114,.057,1.632,.043,.006);
    for(const t of [-half,0,half]){
      post(cream,t,2.857,.043,.21,.086,.202,.008);
      profile(enamel,[[0,0],[0,.475],[.39,.475],[.39,.393],[.288,.361],[.17,.277],[.11,.165],[.071,.04]],.093,at(a,f+.081,2.586,t),a-PI/2);
    }
  }
  // Eave rails and the bell-cast copper hip roof.
  block(cream,0,2.966,0,2.774,.094,2.3,.017);
  block(enamel,0,3.038,0,2.924,.109,2.448,.021);
  block(iron,0,3.128,0,3.31,.137,2.856,.024);
  block(bronze,0,3.188,0,3.361,.047,2.904,.014);
  const shape=[[1.724,3.208],[1.457,3.271],[1.181,3.389],[.873,3.564],[.591,3.797],[.317,4.056],[.225,4.164]];
  for(let face=0;face<4;face++){
    const a=face*PI/2;
    const corner=([r,y],t,up=0)=>at(a,r*(face%2?1:.864),y+up,r*(face%2?.864:1)*t);
    const n=face%2?4:5;
    for(let k=0;k<n;k++){
      const t=2*k/n-1,end=2*(k+1)/n-1;
      for(let j=1;j<shape.length;j++){
        const p=shape[j-1],q=shape[j];
        const v0=(p[1]-3.208)/.956,v1=(q[1]-3.208)/.956;
        quad(roof[[0,1,2,0,1][k]],corner(p,t),corner(p,end),corner(q,end),corner(q,t),[0,v0,1,v0,1,v1,0,v1]);
        rod(k===0?enamel:fold,corner(p,t,.007),corner(q,t,.007),k===0?.031:.016,7);
      }
    }
    rod(fold,corner(shape[0],-1),corner(shape[0],1),.029,9);
  }
  // The wind arrow pivots on the copper finial.
  block(iron,0,4.154,0,.482,.084,.421,.018);
  block(fold,0,4.213,0,.514,.053,.461,.017);
  rod(bronze,[0,4.222,0],[0,4.332,0],.157,20);
  rod(enamel,[0,4.33,0],[0,4.365,0],.178,20);
  rod(iron,[0,4.35,0],[0,4.846,0],.024,12);
  add(brass,new THREE.SphereGeometry(.105,16,10),0,4.414,0);
  add(brass,new THREE.SphereGeometry(.043,12,8),0,4.824,0);
  rod(brass,[0,4.58,0],[0,4.719,0],.045,14);
  const a=.316;
  block(bronze,0,4.65,0,1.036,.039,.038,.008,a);
  profile(brass,[[-.693,0],[-.405,.127],[-.455,0],[-.405,-.127]],.031,[0,4.65,0],a,.005);
  profile(brass,[[.309,.016],[.41,.104],[.639,.104],[.554,.004],[.639,-.104],[.41,-.104],[.309,-.016]],.03,[0,4.65,0],a,.005);
  return finish();
}

