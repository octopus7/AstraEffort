import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Turn the tally on its swivel when the worker clocks in. The green reverse
// shows the same identity on the timekeeper's side of the check.
export const view=[.33,.21,1];
export function setState(root,active){
  const check=root.getObjectByName('Worker check on swivel');
  check.rotation.y=active?Math.PI:0;
  root.userData.active=Boolean(active);
}

function rolledBrass(){
  if(typeof document==='undefined')return null;
  const canvas=document.createElement('canvas');
  const n=768;canvas.width=n;canvas.height=n;
  const g=canvas.getContext('2d'),pixels=g.createImageData(n,n);
  let state=173;
  const random=()=>((state=state*16807%2147483647)/2147483647);
  const marks=new Float32Array(96*96);
  for(let k=0;k<marks.length;k++)marks[k]=random()-.5;
  function field(x,y){
    const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j;
    const a=i+j*96;
    return (1-v)*(marks[a]*(1-u)+marks[a+1]*u)+v*(marks[a+96]*(1-u)+marks[a+97]*u);
  }
  for(let y=0;y<n;y++){
    const line=7*(random()-.5);
    for(let x=0;x<n;x++){
      const u=x/n,v=y/n,k=(x+y*n)*4;
      const p=field(6*u,6*v),q=field(69*u,69*v),f=field(16*u,16*v);
      const patina=Math.max(0,(p+f*.74+q*.44)-.27);
      const t=223+14*p+14*q+line+20*(random()-.5);
      pixels.data.set([t-patina*119,t-patina*60,t-patina*28,255],k);
    }
  }
  g.putImageData(pixels,0,0);
  for(let i=0;i<1350;i++){
    const x=n*random(),y=n*random(),r=1.3+random()**7*63;
    const a=.25*random()+.1+(i%4===0?2.3:.18);
    g.lineWidth=.32+random()*.8;
    g.strokeStyle=i%3===0?'#5b351954':'#fff9e55e';
    g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r);g.stroke();
  }
  for(let i=0;i<1700;i++){
    g.fillStyle=random()<.26?'#1641328e':'#60402651';
    const k=.29+random()**6*1.5;
    g.fillRect(n*random(),n*random(),k,k);
  }
  const tex=new THREE.CanvasTexture(canvas);
  tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;return tex;
}

export function createProp(){
  const PI=Math.PI;
  const root=new THREE.Group();root.name='Brass dockworker time check 247';
  // Dimensions below are millimetres. The lower edge stands at the ground datum.
  const check=new THREE.Group();check.name='Worker check on swivel';
  const bail=new THREE.Group();bail.name='Hanging bail and fixed swivel bearing';
  root.add(check,bail);
  const pivot=66;
  check.position.y=pivot*.001;
  const skin=rolledBrass();
  function mat(name,color,metalness,roughness,map=null){
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness,map});
  }
  const brass=mat('Rubbed brass with scattered verdigris',0xebb354,.65,.405,skin);
  const rim=mat('Burnished high spots',0xf5c572,.71,.29);
  const warm=mat('Aged ochre staking edges',0xae702b,.57,.41);
  const oxide=mat('Blackened bronze cuts',0x693c20,.54,.49);
  const black=mat('Lampblack in stamped numerals',0x302723,.21,.49);
  const red=mat('Oxblood vitreous enamel',0x942f27,.22,.34);
  const bottle=mat('Timekeeper green vitreous enamel',0x19564e,.24,.36);
  const steel=mat('Antiqued steel swivel',0x526064,.7,.34);
  const bright=mat('Worn nickel wire',0xb4b3a5,.81,.28);

  let group=check,batch=new Map(),rear=false;
  function put(g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0){
    if(rx||ry||rz)g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz)));
    g.translate(x,y,z);
    // Use a planar projection on both faces and along each thickness.
    if(g.index)g=g.toNonIndexed();
    const p=g.attributes.position,uv=g.attributes.uv;
    const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();
    for(let i=0;i<p.count;i+=3){
      a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1);c.fromBufferAttribute(p,i+2);
      const n=b.sub(a).cross(c.sub(a));
      const nx=Math.abs(n.x),ny=Math.abs(n.y),nz=Math.abs(n.z);
      for(let k=i;k<i+3;k++){
        const u=nx>nz&&nx>ny?p.getZ(k):p.getX(k);
        const v=ny>nz&&ny>=nx?.5+p.getZ(k)/66:.06+p.getY(k)/92;
        uv.setXY(k,.5+u/66,v);
      }
    }
    if(rear)g.rotateY(PI);
    if(group===check)g.translate(0,-pivot,0);
    g.scale(.001,.001,.001);
    if(!batch.has(m))batch.set(m,[]);
    batch.get(m).push(g);
  }
  function flush(){
    for(const [material,pieces] of batch){
      const mesh=new THREE.Mesh(mergeGeometries(pieces),material);
      mesh.name=material.name;group.add(mesh);
    }
    batch.clear();
  }
  const path=points=>new THREE.Shape(points.map(([x,y])=>new THREE.Vector2(x,y)));
  function cut(m,shape,z,d,b=.12){
    const g=new THREE.ExtrudeGeometry(shape,{depth:d-2*b,bevelEnabled:b>0,
      bevelSize:b,bevelThickness:b,bevelSegments:2,curveSegments:8});
    put(g,m,0,0,z+b);
  }
  function line(m,pts,z,r,curve=false){
    if(curve){
      const spline=new THREE.CatmullRomCurve3(pts.map(([x,y])=>new THREE.Vector3(x,y,z)));
      put(new THREE.TubeGeometry(spline,Math.max(9,3*pts.length),r,7,false),m);
    }else{
      for(let i=1;i<pts.length;i++){
        const [x,y]=pts[i-1],[u,v]=pts[i];
        put(new THREE.CylinderGeometry(r,r,Math.hypot(x-u,y-v),8),m,(x+u)/2,(y+v)/2,z,0,0,Math.atan2(x-u,v-y));
      }
    }
  }
  function disc(m,x,y,z,r,d,sides=24){
    put(new THREE.CylinderGeometry(r,r,d,sides),m,x,y,z,PI/2);
  }
  const ring=(m,x,y,z,r,t)=>put(new THREE.TorusGeometry(r,t,7,32),m,x,y,z);
  function bar(m,x,y,z,w,h,d,a=0){
    put(new THREE.BoxGeometry(w,h,d),m,x,y,z,0,0,a);
  }
  function collar(m,y,r,h,s=24){
    put(new THREE.CylinderGeometry(r,r,h,s),m,0,y,0);
  }
  const plate=path([[-20.6,.55],[-29.85,9.8],[-29.85,35.9],[-22.9,42.85],
    [-13.3,42.85],[-9.2,46.95],[-8.05,54.25],[-6.58,56.97],[-3.8,59.1],
    [0,59.91],[3.8,59.1],[6.58,56.97],[8.05,54.25],[9.2,46.95],[13.3,42.85],
    [22.9,42.85],[29.85,35.9],[29.85,9.8],[20.6,.55]]);
  const bore=new THREE.Path();bore.absarc(0,52.05,3.91,0,2*PI,false);plate.holes.push(bore);
  cut(brass,plate,-1.67,3.34,.55);

  // The die leaves a shallow double-step rim around the identification field.
  function outline(t){
    return [[-20.25+.45*t,2+t],[-28.32+t,10.07+.45*t],[-28.32+t,35.41-.45*t],
      [-22.43+.45*t,41.3-t],[22.43-.45*t,41.3-t],[28.32-t,35.41-.45*t],
      [28.32-t,10.07+.45*t],[20.25-.45*t,2+t]];
  }
  function border(m,a,b,z,d,r){
    const q=path(outline(a));q.holes.push(path(outline(b)));cut(m,q,z,d,r);
  }
  // Original die outlines; the counter of the four remains open to its field.
  function figures(){
    const two=new THREE.Shape();
    two.moveTo(-22.25,24.46);
    two.bezierCurveTo(-22.32,28.68,-19.82,31.14,-15.46,31.14);
    two.bezierCurveTo(-11.48,31.14,-8.82,29.22,-8.82,25.49);
    two.bezierCurveTo(-8.82,21.39,-12.92,18.73,-15.36,16.88);
    two.lineTo(-18.12,14.31);two.lineTo(-12.25,14.31);
    two.lineTo(-11.53,16.84);two.lineTo(-8.86,16.84);
    two.lineTo(-9.15,10.96);two.lineTo(-22.3,10.96);two.lineTo(-22.3,13.65);
    two.bezierCurveTo(-18.96,18.81,-13.12,21.31,-13.12,25.66);
    two.bezierCurveTo(-13.12,27.7,-14.16,28.52,-15.74,28.52);
    two.bezierCurveTo(-17.32,28.52,-18.44,27.95,-18.68,26.68);
    two.lineTo(-17.91,26.31);two.lineTo(-17.91,24.46);
    two.lineTo(-22.25,24.46);
    const four=path([[.96,31.12],[4.18,31.12],[4.18,18.5],[6.67,18.5],
      [6.67,15.42],[4.18,15.42],[4.18,13.56],[5.96,13.28],[5.96,10.96],
      [-2.72,10.96],[-2.72,13.28],[.08,13.56],[.08,15.42],[-6.91,15.42],[-6.91,18.37]]);
    four.holes.push(path([[-4.04,18.5],[.28,18.5],[.28,25.52]]));
    const seven=path([[8.85,30.82],[22.33,30.82],[22.33,28.25],[19.2,22.14],
      [17.62,17.6],[17.19,13.05],[17.19,10.96],[12.48,10.96],[12.82,14.25],
      [13.99,18.89],[16.14,23.31],[18.84,27.29],[12.31,27.29],[11.78,24.63],[8.62,24.63]]);
    return [two,four,seven];
  }
  function anchor(){
    ring(rim,0,38.81,2.075,.97,.285);
    line(rim,[[0,37.94],[0,33.44]],2.07,.33);
    line(rim,[[-2.13,36.99],[2.13,36.99]],2.07,.285);
    line(rim,[[-3.19,35.77],[-2.39,34.37],[0,33.46],[2.39,34.37],[3.19,35.77]],2.06,.33,true);
    for(const s of [-1,1]){
      cut(rim,path([[3.37*s,36.33],[3.46*s,34.77],[2.31*s,35.27]]),1.98,.26,.04);
    }
  }
  for(const back of [false,true]){
    rear=back;
    ring(oxide,0,52.05,1.679,5.71,.29);
    ring(rim,0,52.05,1.73,4.69,.69);
    for(const s of [-1,1]){
      line(warm,[[s*7.75,45.29],[s*5.75,43.84],[s*3.95,43.35]],1.694,.21,true);
      disc(oxide,s*25.52,21.2,1.69,.84,.105,12);
      disc(rim,s*25.52,21.2,1.72,.51,.149,12);
    }
    border(oxide,.06,.9,1.653,.147,.049);
    border(rim,.31,.76,1.718,.306,.112);
    border(warm,1.69,1.91,1.65,.116,.025);
    if(back)cut(bottle,path(outline(2.27)),1.659,.259,.077);
    const field=back?1.918:1.67;
    // Clocked-out tally bears the dock insignia. Its reverse bears the clock punch.
    const ribbon=path([[-15.45,36.45],[-13.3,38.47],[-4.21,38.47],[-2.83,40.24],
      [2.83,40.24],[4.21,38.47],[13.3,38.47],[15.45,36.45],[13.27,34.45],
      [4.2,34.45],[2.41,32.61],[-2.41,32.61],[-4.2,34.45],[-13.27,34.45]]);
    cut(back?warm:red,ribbon,field-.045,.248,.088);
    if(back){
      disc(rim,0,36.49,2.2,3.48,.319);
      ring(oxide,0,36.49,2.37,3.05,.19);
      line(black,[[0,38.8],[0,36.49],[1.82,35.45]],2.4,.232);
    }else anchor();
    for(const s of [-1,1]){
      line(rim,[[s*6,36.47],[s*11.85,36.47]],field+.231,.205);
      bar(rim,s*13.02,36.47,field+.241,.84,.84,.193,PI/4);
      line(back?rim:oxide,[[s*4.01,7.12],[s*18.71,7.12]],field+.034,.226);
      line(back?rim:warm,[[s*4.35,6.41],[s*15.13,6.41]],field+.028,.125);
    }
    bar(back?rim:red,0,7.09,field+.07,2.82,2.82,.19,PI/4);
    bar(back?bottle:rim,0,7.09,field+.175,1.385,1.385,.086,PI/4);
    for(const shape of figures()){
      cut(back?oxide:warm,shape,field-.02,.461,.205);
      cut(back?rim:black,shape,field+.4,.207,.093);
    }
  }
  rear=false;
  // Closed nickel shackle passes through the actual pierced eye. It and the
  // tally swivel together beneath the brass bearing at the base of the bail.
  const shackle=[[0,54.26,-2.88],[0,55.52,-4.53],[0,58.8,-4.41],[0,62.12,-2.98],
    [0,63.14,0],[0,62.12,2.98],[0,58.8,4.41],[0,55.52,4.53],[0,54.26,2.88],[0,54.07,0]];
  put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(shackle.map(p=>new THREE.Vector3(...p)),true),48,1.34,10,true),bright);
  collar(steel,63.47,3.24,2.44);
  collar(rim,64.95,3.98,.91);
  collar(steel,65.87,2.37,1.5);
  flush();
  group=bail;
  collar(brass,67.21,4.07,2.45);
  collar(warm,68.54,3.58,.68);
  collar(rim,68.97,3.52,.44);
  const eye=[[-2.49,69.08,0],[-6.01,70.03,0],[-8.74,72.45,0],[-9.17,76.81,0],
    [-7.08,79.02,0],[0,79.4,0],[7.08,79.02,0],[9.17,76.81,0],[8.74,72.45,0],[6.01,70.03,0],[2.49,69.08,0]];
  put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(eye.map(p=>new THREE.Vector3(...p))),52,1.72,12,false),steel);
  put(new THREE.CylinderGeometry(2.11,2.11,8.28,16),brass,0,69.21,0,0,0,PI/2);
  for(const s of [-1,1])put(new THREE.CylinderGeometry(2.23,2.23,.652,16),rim,3.7*s,69.21,0,0,0,PI/2);
  flush();
  setState(root,false);
  return root;
}
