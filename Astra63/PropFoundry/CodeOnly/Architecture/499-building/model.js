import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// 시골 옥외 변소. Closed rural privy, front step at +Z. Structural footprint
// 1.28 x 1.36 m, with overhanging shakes and a single projecting sill stone.
export const view=[.68,.34,1.32];
const pi=Math.PI, half=pi/2;

function handPlanedWood(rand,paint=false){
  const c=document.createElement('canvas');
  c.width=1024;c.height=512;
  const g=c.getContext('2d');
  g.fillStyle=paint?'#377e7c':'#f1dabb';
  g.fillRect(0,0,1024,512);
  const knots=[[744,124,24],[237,318,20],[411,227,17],[866,407,19],[174,72,14],[531,433,12]];
  function band(x,y,w,h,color){
    g.beginPath(); g.fillStyle=color;
    for(const d of [-1,1])for(let n=0;n<=60;n++){
      const k=d===1?n/60:1-n/60,u=x+w*k;
      let v=y+3*Math.sin(y*.04+u*.02)+2*Math.cos(y*.08+u*.008)+Math.sin(y*.2+u*.08)*.6;
      for(const [a,b,r] of knots){
        const dy=y-b;
        v+=r*.83*Math.tanh(dy*.4)*Math.exp(-(((u-a)/(2*r))**2+(dy/r)**2));
      }
      g.lineTo(u,v+d*h*.5*Math.sin(k*pi)*(.96+.17*Math.cos(u*.16+y)));
    }
    g.fill();
  }
  for(let i=0;i<98;i++)band(-300,rand()*512,1600,2+rand()*14,i%2?'#ffebb331':'#3718041c');
  for(let i=0;i<640;i++){
    const x=rand()*1200-190,y=rand()*512,w=26+rand()**2*490,h=.6+rand()**3*3;
    band(x,y+1.8,w,h,paint?'#fff5d82f':'#fff5d86b');
    band(x,y,w,h,h>3?'#43200a8d':'#321d123c');
  }
  for(const [x,y,r] of knots){
    for(let j=5;j>=1;j--){
      g.beginPath();g.ellipse(x+j*.35,y,r*j*.2,r*j*.084,.075,0,2*pi);
      g.fillStyle=['','#4f2c1888','#aa6020a8','#f6cc83bc','#83452096','#fbdf9ca6'][j];g.fill();
    }
  }
  if(paint){
    for(let i=0;i<68;i++){
      const x=rand()*1024,y=rand()*512,w=8+rand()*80;
      for(let k=0;k<5;k++)band(x+rand()*21,y+rand()*7,w*rand(),rand()*5,'#dd9956b7');
    }
  }
  const tex=new THREE.CanvasTexture(c);
  tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
  return tex;
}

export function createProp(){
  let seed=499;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const root=new THREE.Group();root.name='시골 옥외 변소';
  const batches=new Map();
  function surface(name,roughness,metalness=0,map=null){
    const m=new THREE.MeshStandardMaterial({name,roughness,metalness,map,vertexColors:true});
    batches.set(m,[]);return m;
  }
  const fir=surface('Honey fir siding and timber framing',.78,0,handPlanedWood(rand));
  const paint=surface('Worn blue green milk paint',.74,0,handPlanedWood(rand,true));
  const slate=surface('Hand split slate shingles',.76);
  const iron=surface('Blackened hinge iron and brass fasteners',.47,.52);
  const stone=surface('Sill and foundation granite',.9);

  function add(g,m,tint,pos,rot=[0,0,0],shade){
    if(g.index)g=g.toNonIndexed();
    const p=g.attributes.position,col=[],base=new THREE.Color(tint);
    for(let i=0;i<p.count;i++){
      const t=shade?shade(p.getX(i),p.getY(i),p.getZ(i),i,g.attributes.normal):1;
      col.push(t*base.r,t*base.g,t*base.b);
    }
    g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
    g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...rot)));
    g.translate(...pos);batches.get(m).push(g);
  }
  function extrude(points,d,b,holes=[]){
    const shape=new THREE.Shape(points.map(([x,y])=>new THREE.Vector2(x,y)));
    shape.closePath();shape.holes.push(...holes);
    return new THREE.ExtrudeGeometry(shape,{depth:d-2*b,bevelSize:b,bevelThickness:b,bevelSegments:1})
      .translate(0,0,b-d/2);
  }
  function panel(points,d,b,pos,rot,tint,m=fir,holes=[]){
    const g=extrude(points,d,b,holes),uv=g.attributes.uv;
    const u=.44+rand()*.12,v=.25+rand()*.5,flip=rand()<.5?1:-1;
    add(g,m,tint,pos,rot,(x,y,z,i,n)=>{
      const end=Math.abs(n.getX(i))>.92;
      uv.setXY(i,end?.44+z:u+flip*x*.418,v+.82*(y+z*.33));
      const bevel=Math.abs(n.getZ(i))>.08&&Math.abs(n.getZ(i))<.98;
      return (end?.67:1)*(bevel?1.24:.93)*(1+.09*Math.sin(x*4+v*11)+y*.39)*(z<0?.83:1);
    });
  }
  function board(l,w,d,pos,rot,tint,m=fir,holes=[]){
    const b=Math.min(.008,d/6,w/12),x=l/2-b,y=w/2-b,notch=(rand()-.5)*x*1.4;
    const k=Math.min(.014,y*.3);
    panel([[-x+k,-y],[notch-k*3,-y],[notch,-y+rand()*k],[notch+k,-y],[x-k,-y],
      [x,-y+k],[x,y-k],[x-k,y],[-x*.39,y-rand()*.005],[-x+k,y],[-x,y-k],[-x,-y+k]],
      d,b,pos,rot,tint,m,holes);
  }
  function pin(x,y,z,side=0,r=.016,c=0xb79260){
    const g=new THREE.CylinderGeometry(r*.72,r,.012,8);
    g.rotateX(half);add(g,iron,c,[x,y,z],[0,side,0]);
  }
  function granite(w,d,h,p,col){
    const x=w/2-.013,z=d/2-.013;
    const pts=[[-x+.04,-z],[x-.028,-z],[x,-z+.04],[x,z-.025],[x-.035,z],[-x+.024,z],[-x,z-.04],[-x,-z+.05]];
    const g=extrude(pts,h,.013);
    add(g,stone,col,p,[-half,0,0],(x,y,z)=>.72+z*3+.08*Math.cos(x*17-y*24));
  }
  const cedar=[0xc78d52,0xc28548,0xe3a765,0xd5975e,0xc98851,0xde9c5c,0xd69650];
  const dark=0x8f5737;
  // Raised post shoes, the floor and the single worn threshold.
  for(const e of [-1,1])for(const h of [-1,1]){
    granite(.247,.243,.126,[e*.548,.063,h*.59],0x958677);
    board(2.077,.139,.142,[.566*e,1.163,.603*h],[0,0,half],dark);
  }
  granite(1.03,.36,.128,[0,.064,.824],0xb19d83);
  for(let j=0;j<6;j++)board(1.185,.193,.074,[0,.161,(j-2.5)*.199],[-half,0,0],0x986439);
  for(const e of [-1,1]){
    const yaw=e>0?0:pi;
    board(1.278,.127,.107,[0,.191,.634*e],[0,yaw,0],0x8e5836);
    board(1.325,.119,.125,[0,2.133,.631*e],[0,yaw,0],0x905130);
    board(1.135,.145,.109,[.593*e,.194,0],[0,e*half,0],0x98603d);
    board(1.575,.143,.125,[.61*e,2.148,0],[0,e*half,0],dark);
    for(let j=0;j<7;j++){
      const z=(j-3)*.151;
      board(1.603,.148,.061,[.583*e,1.052,z],[0,e*half,half],cedar[(j+(e+1))%7]);
      for(const y of [.31,1.79])pin(.615*e,y,z,e*half,.012,0x59453a);
    }
    // Under-eave daylight slot with recessed angled louvers.
    board(1.126,.069,.091,[.602*e,1.86,0],[0,e*half,0],0x9c6036);
    add(new THREE.BoxGeometry(.03,.23,1.085),fir,0x302724,[.536*e,1.977,0]);
    for(let j=0;j<2;j++)board(1.027,.057,.025,[e*.586,1.931+.094*j,0],[-.55,e*half,0,'YXZ'],0xb97c48);
    for(const z of [-.496,0,.496])board(.209,.052,.083,[e*.6,1.98,z],[0,e*half,half],dark);
    for(const z of [-.603,.603])for(const y of [.34,2.139])pin(e*(y<1?.639:.675),y,z,e*half,.018,0x533d31);
  }
  for(let j=0;j<6;j++)board(1.844,.159,.059,[(j-2.5)*.163,1.159,-.617],[0,pi,half],cedar[j]);
  // The door has a through-cut crescent. Its deep reveal opens into a dark cabin.
  const moon=new THREE.Path(),r=.15,a=1.087;
  const moonX=.586,moonY=-.022;
  moon.absarc(moonX,moonY,r,a-half,3*half-a,false);
  moon.absarc(moonX,moonY-2*r*Math.cos(a),r,half+a,half-a,true);
  moon.closePath();
  board(1.814,.342,.065,[0,1.153,.658],[0,0,half],0xe1e8da,paint,[moon]);
  for(const e of [-1,1])for(let i=0;i<2;i++){
    board(1.814,.144,.065,[e*(.25+.15*i),1.153,.658],[0,0,half],i?0xc6ceb3:0xe2e1d0,paint);
  }
  // Thin shadow baffle limits the view through the door vent.
  add(new THREE.BoxGeometry(.63,.58,.025),stone,0x291f1c,[0,1.74,.41]);
  for(const y of [.422,1.423]){
    board(.928,.125,.054,[0,y,.711],[0,0,0],0xc08443);
    for(const x of [-.241,-.1,.101,.263,.398])pin(x,y,.743,0,.012,0x715034);
    const strap=[[-.14,-.043],[.092,-.024],[.125,-.034],[.161,0],[.125,.034],[.092,.024],[-.14,.043]];
    add(extrude(strap,.019,.005),iron,0x3e4343,[-.337,y,.747]);
    add(extrude([[-.057,-.044],[.045,-.044],[.045,.044],[-.057,.044]],.053,.004),iron,0x424849,[-.55,y,.706]);
    add(new THREE.CylinderGeometry(.024,.024,.155,12),iron,0x3c4446,[-.491,y,.74]);
    for(const s of [-1,1])add(new THREE.CylinderGeometry(.027,.027,.019,12),iron,0xb58b53,[-.491,y+.076*s,.74]);
    for(const x of [-.574,-.401,-.224])pin(x,y,x===-.574?.735:.76);
  }
  board(1.135,.094,.046,[0,.923,.711],[0,0,.865],0xae743e);
  for(const i of [-2,-1,0,1,2])pin(.151*i,.923+.1775*i,.738,0,.0125,0x644838);
  // Backplate, dogleg pull and pivoting timber turn-button.
  add(extrude([[-.03,-.104],[.03,-.104],[.046,-.08],[.035,.077],[.018,.105],[-.024,.105],[-.044,.073],[-.044,-.078]],.034,.005),iron,0x474445,[.363,1.033,.707]);
  const pull=new THREE.CatmullRomCurve3([[.364,.969,.714],[.364,.978,.785],[.364,1.037,.798],[.364,1.094,.785],[.364,1.1,.714]].map(p=>new THREE.Vector3(...p)));
  add(new THREE.TubeGeometry(pull,12,.013,8),iron,0xc29a5e,[0,0,0]);
  for(const y of [.945,1.121])pin(.361,y,.73,0,.01);
  add(new THREE.CylinderGeometry(.034,.034,.064,12),iron,0x51443b,[.542,1.258,.705],[half,0,0]);
  board(.22,.05,.035,[.508,1.25,.739],[0,0,.24],0xca9558);
  pin(.545,1.259,.764,0,.016);

  // Filled gables with exposed barge boards and mortise pegs.
  const slope=Math.atan(.49/.82),run=Math.hypot(.82,.49),peak=2.655;
  for(const e of [-1,1]){
    for(let j=0;j<4;j++){
      const w=.739-j*.171;
      panel([[-w,-.049],[w,-.049],[w-.154,.049],[-w+.154,.049]],.067,.004,
        [0,2.243+j*.102,.613*e],[0,e===1?0:pi,0],cedar[j]);
    }
    board(.399,.087,.076,[0,2.385,e*.68],[0,0,half],0xa26238);
    for(const s of [-1,1]){
      board(run+.025,.115,.109,[.409*s,2.397,e*.805],[0,0,-s*slope],0x9a5932);
      for(const x of [.128,.613,.765])pin(x*s,2.641-x*.598,.866*e,e===1?0:pi,.017,0x564236);
    }
    board(1.727,.114,.112,[.755*e,2.159,0],[0,e*half,0],0x754a33);
    board(1.689,run,.047,[.409*e,2.414,0],[slope-half,e*half,0,'YXZ'],0x79513b);
  }
  const shale=[0x485d70,0x607781,0x516c7d,0x667984,0x506574,0x516d79];
  for(const e of [-1,1])for(let j=0;j<4;j++){
    const count=j%2?7:6,spacing=1.76/6;
    for(let k=0;k<count;k++){
      const narrow=j%2&&(k===0||k===count-1),w=spacing*(narrow?.5:1);
      const z=j%2?(narrow?Math.sign(k-3)*(.88-w/2):(k-3)*spacing):(k-2.5)*spacing;
      const x=w/2-.008,y=.154+rand()*.013;
      const outline=[[-x,-y+.032],[-x+.025,-y+.006],[-x*.34,-y],[x*.09,-y+.01*rand()],
        [x*.27,-y+.019*rand()],[x*.42,-y+.003],[x-.022,-y+.013],[x,-y+.029],[x,y],[-x,y]];
      const g=extrude(outline,.032,.0045),u=.144+.236*j;
      const off=.057-.004*j;
      const pos=[e*(u*Math.cos(slope)+off*Math.sin(slope)),peak-u*Math.sin(slope)+off*Math.cos(slope),z];
      add(g,slate,shale[Math.floor(rand()*shale.length)],pos,[slope-half-.148,e*half,0,'YXZ'],
        (x,y,z,i,n)=>(.93-y*1.12)*(z<0?.64:1)*(Math.abs(n.getZ(i))<.98?1.09:1));
    }
  }
  for(let i=0;i<7;i++){
    const profile=[[-.122,-.036],[-.03,.025],[.03,.025],[.122,-.036],[.12,-.074],[.01,-.018],[-.013,-.018],[-.12,-.074]];
    add(extrude(profile,.246,.005),slate,shale[(i+2)%6],[0,peak+.098,(i-3)*.254]);
  }
  // A capped waste vent on the rear pitch.
  const ventX=.468,ventZ=-.49;
  function flue(rt,rb,h,y,c){
    add(new THREE.CylinderGeometry(rt,rb,h,14),iron,c,[ventX,y,ventZ]);
  }
  add(new THREE.CylinderGeometry(.153,.173,.054,14),iron,0x4b5156,[ventX,2.456,ventZ],[0,0,-slope]);
  flue(.081,.081,.522,2.564,0x52616a);
  for(const y of [2.54,2.743])flue(.091,.091,.038,y,0x937452);
  flue(.093,.093,.025,2.819,0x30373d);
  flue(.064,.064,.077,2.866,0x23272c);
  flue(.144,.149,.025,2.911,0x3c4851);
  flue(.032,.146,.078,2.961,0x56636a);
  flue(.022,.035,.022,3.01,0xb0996d);
  for(const [mat,parts] of batches){
    const mesh=new THREE.Mesh(mergeGeometries(parts),mat);mesh.name=mat.name;root.add(mesh);
  }
  return root;
}
