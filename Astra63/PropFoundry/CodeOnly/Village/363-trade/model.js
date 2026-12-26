import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// 장터 저울 — tabletop beam balance. Base 39 x 23 cm, y = 0 under its four feet.
export const view = [.26,.39,1];

export function createProp() {
  const root = new THREE.Group(), result=new THREE.Group();
  result.name='장터 저울';
  const {PI,sin,cos}=Math;
  const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
  let seed=231046;
  const random=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  function walnut() {
    const canvas=document.createElement('canvas');canvas.width=512;canvas.height=256;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='#904622';ctx.fillRect(0,0,512,256);
    for(let i=0;i<530;i++){
      const y=random()*280-12,amp=random()*3,offset=random()*6.28;
      ctx.beginPath();
      ctx.lineWidth=.38+random()**2*3;
      ctx.strokeStyle=random()<.48?'rgba(68,31,17,.22)':'rgba(241,164,90,.23)';
      for(let x=-1;x<516;x+=4){
        const knot=18*Math.exp(-(((x-177)/73)**2+((y-135)/30)**2));
        const warp=sin(x/79+y/21)*4+sin(x/32+offset)*amp+knot;
        ctx.lineTo(x,y+warp+.3*random());
      }
      ctx.stroke();
    }
    const map=new THREE.CanvasTexture(canvas);
    map.colorSpace=THREE.SRGBColorSpace;
    return map;
  }
  function mat(name,color,metalness,roughness,map=null) {
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness,map});
  }
  const wood=mat('Oiled walnut • fitted drawer',0xe3b488,.01,.55,walnut());
  const dark=mat('Walnut • dark end mouldings',0x522b1a,.06,.61);
  const teal=mat('Cast iron • deep green enamel',0x205557,.43,.33);
  const black=mat('Blackened steel • graduations and hinges',0x293031,.61,.4);
  const brass=mat('Warm brass • turned collars and feet',0xdb9941,.72,.34);
  const bright=mat('Burnished brass • rolled edge and screws',0xffcf71,.77,.26);
  const old=mat('Antique brass • link chain',0xa96d2f,.68,.45);
  const pans=mat('Spun brass • weighing pans',0xeab252,.62,.4);
  const ivory=mat('Ivory enamel • dial',0xffe5ab,.08,.44);
  const red=mat('Oxide red lacquer • pointer',0xaa301d,.25,.34);
  function mesh(parent,material,geo,x=0,y=0,z=0,rx=0,ry=0,rz=0) {
    const m=new THREE.Mesh(geo,material);
    m.position.set(x,y,z);m.rotation.set(rx,ry,rz);parent.add(m);return m;
  }
  const box=(parent,m,x,y,z,w,h,d,b=.002)=>mesh(parent,m,new RoundedBoxGeometry(w,h,d,1,b),x,y,z);
  function lathe(parent,m,x,y,z,profile,sides=24,rx=0) {
    const pts=profile.map(([r,h])=>new THREE.Vector2(r,h));
    return mesh(parent,m,new THREE.LatheGeometry(pts,sides),x,y,z,rx);
  }
  function ring(parent,m,x,y,z,r,thick,rot=0,segments=24,tube=6) {
    return mesh(parent,m,new THREE.TorusGeometry(r,thick,tube,segments),x,y,z,rot);
  }
  function screw(parent,x,y,z,r=.004,dir=1) {
    lathe(parent,bright,x,y,z,[[r,0],[r,.001],[r*.7,.002],[0,.002]],10,dir*PI/2);
    const slot=mesh(parent,old,new THREE.BoxGeometry(r*1.23,.00065,.00055),x,y,z+.0021*dir);
    slot.rotation.z=random()*2.8;
  }
  function plate(parent,m,shape,z,depth,bevel=.0012) {
    const g=new THREE.ExtrudeGeometry(shape,{depth,steps:1,bevelEnabled:bevel>0,
      bevelSegments:1,bevelSize:bevel,bevelThickness:bevel,curveSegments:6});
    return mesh(parent,m,g,0,0,z-depth*.5);
  }
  function polygon(points) {
    const s=new THREE.Shape();
    points.forEach(([x,y],i)=>i===0?s.moveTo(x,y):s.lineTo(x,y));
    s.closePath();return s;
  }
  // Drawer case, its four levelled feet and the brass edging on the lid.
  for(const x of [-.153,.153])for(const z of [-.079,.079]){
    lathe(root,brass,x,0,z,[[0,0],[.017,0],[.0185,.003],[.0185,.006],[.014,.008],[.014,.013],[.019,.016],[.019,.018],[0,.018]],16);
  }
  box(root,dark,0,.023,0,.379,.018,.219,.005);
  box(root,brass,0,.032,0,.366,.005,.208,.002);
  box(root,wood,0,.054,0,.359,.041,.201,.004);
  box(root,dark,0,.075,0,.375,.008,.215,.0025);
  box(root,wood,0,.084,0,.39,.016,.23,.004);
  box(root,bright,0,.081,0,.391,.0024,.231,.0011);
  box(root,dark,0,.053,.101,.301,.039,.006,.002);
  box(root,wood,0,.053,.105,.294,.034,.006,.002);
  box(root,old,0,.053,.109,.059,.024,.003,.001);
  for(const x of [-.023,.023])screw(root,x,.053,.111,.0034);
  lathe(root,brass,0,.053,.109,[[.008,0],[.009,.003],[.004,.006],[.004,.011],[.009,.012],[.011,.015],[.01,.019],[.007,.021],[0,.021]],16,PI/2);
  for(const x of [-.166,.166]) {
    box(root,brass,x,.054,.101,.019,.041,.004,.0012);
    box(root,brass,x,.054,-.101,.019,.041,.004,.0012);
    for(const y of [.041,.066]) screw(root,x,y,.103);
  }
  // Turned central standard in its flared socket.
  lathe(root,teal,0,.092,0,[[0,0],[.082,0],[.083,.009],[.078,.015],[.065,.018],
    [.06,.025],[.051,.027],[.048,.031],[.048,.041],[.04,.05],[.036,.058],
    [.033,.083],[.03,.094],[.021,.102],[.019,.257],[.024,.269],[.025,.274],
    [.025,.282],[.033,.29],[.034,.305],[.027,.318],[0,.318]],32);
  for(const [y,r,t] of [[.1,.083,.0032],[.124,.049,.0028],[.144,.039,.0023],
    [.194,.025,.003],[.348,.021,.0027],[.368,.026,.0028],[.391,.033,.0025]])
    ring(root,bright,0,y,0,r,t,PI/2,r>.08?32:24,5);
  lathe(root,brass,0,.15,0,[[.034,0],[.037,.003],[.038,.01],[.029,.023],[.027,.033],[.03,.037],[.03,.042],[.024,.045]],28);
  lathe(root,brass,0,.346,0,[[.019,0],[.022,.003],[.024,.012],[.027,.016],[.027,.022],[.02,.024]],28);
  for(let i=0;i<12;i++){
    const a=PI*i/6;
    const r=.02065;
    const strip=box(root,brass,r*sin(a),.269,r*cos(a),.0024,.144,.0019,.0007);
    strip.rotation.order='YXZ';strip.rotation.set(-.013,a,0,'YXZ');
  }
  // Nested calibration masses on the counter, contained entirely on the base.
  for(const [x,z,r] of [[.111,.03,.021],[.15,.059,.015],[.16,.012,.012]]){
    lathe(root,old,x,.092,z,[[0,0],[r+.004,0],[r+.004,.003],[r+.002,.005],[0,.005]],16);
    lathe(root,brass,x,.096,z,[[0,0],[r,0],[r,r*1.2],[r*.85,r*1.34],[r*.28,r*1.34],[r*.28,r*1.55],
      [r*.5,r*1.64],[r*.48,r*1.88],[r*.3,r*1.96],[0,r*1.96]],18);
    ring(root,bright,x,.096+r*1.05,z,r,.0011,PI/2,18,5);
  }
  const py=.49,span=.304,angle=-.046;
  const fixed=new THREE.Group();fixed.position.y=py;root.add(fixed);
  const beam=new THREE.Group();beam.position.y=py;beam.rotation.z=angle;root.add(beam);
  const support=polygon([[-.028,-.088],[-.028,-.072],[-.014,-.053],[-.014,.061],
    [.014,.061],[.014,-.053],[.028,-.072],[.028,-.088]]);
  plate(fixed,teal,support,-.021,.022,.0024);
  plate(fixed,brass,polygon([[-.008,-.079],[-.006,.064],[.006,.064],[.008,-.079]]),-.008,.005);
  function sector(ri,ro,sweep) {
    const pts=[];
    for(const [r,d] of [[ro,1],[ri,-1]])for(let i=0;i<=22;i++){
      const a=(i/11-1)*sweep*d;pts.push([r*sin(a),r*cos(a)]);
    }
    return polygon(pts);
  }
  plate(fixed,brass,sector(.051,.117,.635),-.004,.012,.002);
  plate(fixed,ivory,sector(.069,.109,.579),.003,.002,.0005);
  plate(fixed,teal,sector(.058,.066,.555),.003,.002,.0004);
  for(let i=-8;i<=8;i++){
    const a=i*.065,len=i%4===0?.025:i%2===0?.016:.009;
    const r=.105-len/2;
    mesh(fixed,i===0?red:black,new THREE.BoxGeometry(i%4===0?.0033:.00165,len,.001),r*sin(a),r*cos(a),.005,0,0,-a);
  }
  for(const s of [-1,1])screw(fixed,s*.033,.057,.003,.0032);
  // A straight knife-edge line connects the fulcrum to both end bearings.
  for(const s of [-1,1]) {
    const arm=new THREE.Group();beam.add(arm);
    if(s<0)arm.rotation.y=PI;
    const contour=new THREE.Shape();
    contour.moveTo(.003,.026);
    contour.bezierCurveTo(.07,.003,.205,.008,.261,.007);
    contour.lineTo(.281,.014);contour.lineTo(.306,.014);
    contour.lineTo(.306,-.012);contour.lineTo(.273,-.012);
    contour.bezierCurveTo(.171,-.018,.073,-.025,.003,-.034);
    contour.closePath();
    plate(arm,teal,contour,0,.018,.0026);
    for(const side of [-1,1]){
      plate(arm,brass,polygon([[.022,-.004],[.052,.001],[.262,-.001],[.284,.004],[.27,-.005],[.046,-.013]]),side*.0105,.0015,.0007);
      for(const x of [.052,.254]) {
        lathe(arm,bright,x,-.004,side*.011,[[.004,0],[.0045,.002],[.0025,.004],[0,.004]],10,side*PI/2);
      }
    }
    box(arm,brass,.271,.001,0,.008,.028,.027,.002);
    lathe(arm,brass,span,0,-.014,[[0,0],[.014,0],[.018,.003],[.018,.025],[.014,.028],[0,.028]],20,PI/2);
    screw(arm,span,0,.014,.008);
    screw(arm,span,0,-.014,.008,-1);
    ring(arm,old,span,-.019,0,.012,.0027,0,16);
    lathe(arm,bright,.324,0,0,[[.004,-.007],[.007,-.003],[.007,.003],[.004,.007],[0,.008]],12).rotation.z=-PI/2;
  }
  plate(beam,red,polygon([[-.003,-.033],[-.004,.069],[0,.11],[.004,.069],[.003,-.033]]),.017,.003,.0005);
  lathe(fixed,brass,0,0,-.039,[[0,0],[.018,0],[.021,.004],[.021,.037],[.026,.048],[.028,.061],[.026,.066],[0,.066]],32,PI/2);
  ring(fixed,bright,0,0,.028,.023,.0022);
  lathe(fixed,teal,0,0,.026,[[.018,0],[.018,.005],[.015,.008],[0,.008]],24,PI/2);
  screw(fixed,0,0,.034,.009);
  screw(fixed,0,0,-.039,.009,-1);
  // Each link has its own plane. The three-point suspension stays vertical.
  const up=V(0,1,0);
  function chain(a,b) {
    const dir=b.clone().sub(a);
    const count=Math.ceil(dir.length()/.018);
    const orient=new THREE.Quaternion().setFromUnitVectors(up,dir.clone().normalize());
    const gap=dir.length()/count;
    for(let i=0;i<count;i++) {
      const p=a.clone().lerp(b,(i+.5)/count);
      const link=ring(root,i%3===0?brass:old,p.x,p.y,p.z,.0054,.0016,0,8,4);
      link.scale.y=(gap+.0045)/.0108;
      link.quaternion.copy(orient);
      link.rotateY((i%2)*PI/2+.29);
    }
  }
  for(const s of [-1,1]){
    const x=s*span*cos(angle),pivot=py+s*span*sin(angle),y=pivot-.314;
    const pan=new THREE.Group();pan.position.set(x,y,0);root.add(pan);
    lathe(pan,pans,0,0,0,[[0,-.049],[.04,-.049],[.056,-.047],[.076,-.041],[.093,-.034],[.108,-.023],
      [.12,-.01],[.124,-.003],[.124,.001],[.12,.001],[.117,-.007],[.108,-.017],
      [.09,-.029],[.073,-.036],[.053,-.042],[.04,-.043],[0,-.043]],40);
    ring(pan,bright,0,.001,0,.123,.004,PI/2,40,6);
    ring(pan,old,0,-.009,0,.121,.0018,PI/2,40,5);
    ring(pan,brass,0,-.048,0,.046,.0026,PI/2,32,5);
    ring(pan,brass,0,-.042,0,.046,.0012,PI/2,32,5);
    ring(root,brass,x,pivot-.035,0,.009,.0022,0,16).rotation.y=PI/2;
    for(let i=0;i<3;i++) {
      const a=i*2*PI/3+PI/6,xc=.124*cos(a),zc=.124*sin(a);
      ring(pan,old,xc,.007,zc,.007,.0022,0,14).rotation.y=-a;
      const eye=box(pan,brass,xc,-.004,zc,.01,.014,.014,.002);
      eye.rotation.y=-a;
      chain(V(x+xc,y+.013,zc),V(x+.006*cos(a),pivot-.042,.006*sin(a)));
    }
  }
  // Bake all local transforms into one draw call per finish.
  root.updateMatrixWorld(true);
  const batches=new Map();
  root.traverse(obj=>{
    if(!obj.isMesh)return;
    const geo=obj.geometry.index?obj.geometry.toNonIndexed():obj.geometry;
    geo.applyMatrix4(obj.matrixWorld);
    if(!batches.has(obj.material))batches.set(obj.material,[]);
    batches.get(obj.material).push(geo);
  });
  for(const [finish,items] of batches) {
    const m=new THREE.Mesh(mergeGeometries(items,false),finish);m.name=finish.name;result.add(m);
  }
  return result;
}
