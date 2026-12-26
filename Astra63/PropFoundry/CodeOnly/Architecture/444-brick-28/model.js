import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.485,.225,1];

// 4 × 4 m warehouse bay, centered at X=Z=0 with a 350 mm wall core.
// Set adjacent courses at x=±2 m. Roller hood and operating chain project
// toward +Z. Clear opening 2.44 m wide beneath the winding drum.
export function createProp() {
  const root = new THREE.Group();
  const buckets = new Map();
  const pi = Math.PI, zAxis = [pi/2,0,0];
  const V = (x,y,z) => new THREE.Vector3(x,y,z);
  const mat = (name,color,roughness=.72,metalness=0,map=null) =>
    new THREE.MeshStandardMaterial({name,color,roughness,metalness,map});
  function part(g,m,x=0,y=0,z=0,rot,offset=0) {
    if (rot?.isQuaternion) g.applyQuaternion(rot);
    else if(rot) g.rotateX(rot[0]).rotateY(rot[1]).rotateZ(rot[2]);
    if (offset) {
      const uv = g.attributes.uv;
      for (let i=0; i<uv.count; i++) uv.setX(i,uv.getX(i)+offset);
    }
    g.translate(x,y,z);
    if (!buckets.has(m)) buckets.set(m,[]);
    buckets.get(m).push(g.index ? g.toNonIndexed() : g);
  }
  function finish() {
    for (const [m, geometries] of buckets) {
      const mesh = new THREE.Mesh(mergeGeometries(geometries),m);
      mesh.name = m.name;
      root.add(mesh);
    }
    return root;
  }
  function box(m,x,y,z,w,h,d,r=0,rot,offset=0) {
    const g=r>0 ? bevel(w,h,d,r) : new THREE.BoxGeometry(w,h,d);
    part(g,m,x,y,z,rot,offset);
  }
  // Cut a plane across each edge. Keep broad faces flat and soften the bevel normals.
  function bevel(w,h,d,r) {
    const P=[], N=[], UV=[], half=[w/2,h/2,d/2];
    r=Math.min(r,.9*Math.min(...half));
    function corner(s,i) {
      const p=s.map((q,k)=>q*(half[k]-(k===i?0:r)));
      const n=s.map((q,k)=>q*(k===i?1:.19));
      return [V(...p),V(...n).normalize()];
    }
    function facet(a,b,c,d) {
      const [p,n]=a;
      if (b[0].clone().sub(p).cross(c[0].clone().sub(p)).dot(n)<0) {
        if (d) [b,d]=[d,b]; else [b,c]=[c,b];
      }
      for (const [v,t] of d?[a,b,c,c,d,a]:[a,b,c]) {
        P.push(v.x,v.y,v.z); N.push(t.x,t.y,t.z);
        UV.push((Math.abs(t.x)>.9?v.z/dims[2]:v.x/w)+.5,
                (Math.abs(t.y)>.9?v.z/dims[2]:v.y/h)+.5);
      }
    }
    const dims=[w,h,d];
    for(let i=0;i<3;i++) {
      const j=(i+1)%3,k=(i+2)%3;
      for(const a of [-1,1]) {
        const C=(b,c,u=i)=>{const s=[];s[i]=a;s[j]=b;s[k]=c;return corner(s,u)};
        facet(C(1,1),C(-1,1),C(-1,-1),C(1,-1));
        for(const b of [-1,1]) facet(C(b,1),C(b,-1),C(b,-1,j),C(b,1,j));
      }
    }
    for(const a of [-1,1]) for(const b of [-1,1]) for(const c of [-1,1]) {
      const s=[a,b,c];facet(corner(s,0),corner(s,1),corner(s,2));
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));
    g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));
    return g;
  }
  function disc(m,x,y,z,r,d,n=12,rot=zAxis) {
    part(new THREE.CylinderGeometry(r,r,d,n),m,x,y,z,rot);
  }
  function tube(m,r,points,steps=12,sides=8) {
    const curve=new THREE.CatmullRomCurve3(points.map(p=>V(...p)));
    part(new THREE.TubeGeometry(curve,steps,r,sides,false),m);
  }
  // One shared tone map per surface type.
  function surface(style,seed) {
    if (typeof document==='undefined') return null;
    const canvas=document.createElement('canvas');
    const W=canvas.width=256,H=canvas.height=512,c=canvas.getContext('2d');
    const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    if (style==='glass') {
      const l=c.createLinearGradient(0,0,30,H);
      l.addColorStop(0,'#8395a6');l.addColorStop(.56,'#d6eff0');l.addColorStop(1,'#91b3b5');
      c.fillStyle=l; c.fillRect(0,0,W,H);
      c.fillStyle='rgba(255,255,248,.23)';
      for(const x of [0,28,148]) {
        c.beginPath();c.moveTo(x,0);c.lineTo(x+16,0);c.lineTo(x-48,H);c.lineTo(x-64,H);c.fill();
      }
    } else {
      c.fillStyle='#efebe6';c.fillRect(0,0,W,H);
    }
    if(style==='zinc') {
      // Rain leaves long streaks on the closed curtain and more rust at the sill.
      const l=c.createLinearGradient(0,0,0,H);
      l.addColorStop(0,'#a09e98');l.addColorStop(.125,'#e4e5e2');
      l.addColorStop(.68,'#f3f4ee'); l.addColorStop(.92,'#dbd6cc'); l.addColorStop(1,'#ae846a');
      c.fillStyle=l;c.fillRect(0,0,W,H);
      for(let i=0;i<400;i++) {
        const x=rng()*W;
        c.fillStyle=i%3?'rgba(69,54,39,.055)':'rgba(252,244,230,.125)';
        c.fillRect(x,rng()*H,1+rng()*3,rng()*116);
      }
      for(const side of [0,W]) {
        const edge=c.createLinearGradient(side,0,side+(side?-28:28),0);
        edge.addColorStop(0,'rgba(97,53,30,.46)');edge.addColorStop(1,'rgba(85,43,21,0)');
        c.fillStyle=edge;c.fillRect(0,0,W,H);
      }
    }
    if(style==='stone') {
      c.fillStyle='#f3f2ee'; c.fillRect(0,0,W,H);
      for(let i=0;i<520;i++) {
        c.fillStyle=i%3?'rgba(95,60,36,.10)':'rgba(255,242,224,.32)';
        c.beginPath();
        c.ellipse(rng()*W,rng()*H,1+rng()*13,2+rng()*31,rng(),0,Math.PI*2);
        c.fill();
      }
    }
    for(let i=0;i<4800;i++) {
      c.fillStyle=(i%3)?'rgba(86,55,35,.095)':'rgba(255,250,218,.2)';
      c.fillRect(rng()*W,rng()*H,rng()*2,rng()*3);
    }
    const t=new THREE.CanvasTexture(canvas);
    t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;
    return t;
  }

  const wall=surface('stone',618), wash=surface('zinc',156), paint=surface('paint',987);
  const lights=surface('glass',301);
  const bricks=['#a7543c','#b2593c','#a0563e','#b26347','#a54b36','#984733','#ba654a']
    .map((c,i)=>mat('Pressed red brick '+(i+1),c,.85,0,wall));
  const mortar=mat('Warm grey lime joints','#a99a8c',.93);
  const plinth=mat('Split granite plinth','#897e71',.86,0,wall);
  const stone=mat('Pale sandstone lintels','#d6bf9d',.84,0,wall);
  const frame=mat('Dark teal factory enamel','#255052',.53,.23,paint);
  const lip=mat('Green raised seams','#41716b',.5,.32,paint);
  const iron=mat('Blackened cast iron','#303a42',.47,.61);
  const steel=mat('Worn carbon steel','#65767e',.44,.55,paint);
  const bronze=mat('Oxidized bronze','#a9703f',.45,.61,paint);
  const brass=mat('Machined brass','#e0aa5e',.33,.62);
  const dark=mat('Shutter rebate','#1f2a31',.57,.4);
  const zinc=['#91a49d','#879b9a','#94a5a2'].map((c,i)=>mat('Galvanized curtain '+(i+1),c,.58,.32,wash));
  const pane=['#b7d9d6','#a7c8c8','#9ebbca'].map((c,i)=>mat('Factory glazing '+(i+1),c,.27,.28,lights));
  const axis=[0,0,pi/2];
  function rivet(x,y,z,m=steel,r=.016) {disc(m,x,y,z,r,.016,6)}
  // Lay the inner and outer faces in a continuous running bond. Half units
  // terminate each course at the two modular seams.
  let seed=3148;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  function course(left,right,y,height,width,shift=0) {
    for(let x=left-shift;x<right-.002;x+=width) {
      const a=Math.max(x,left),b=Math.min(x+width,right);
      if(b-a<.02) continue;
      const x0=a< -1.999?-2:a+.0045, x1=b>1.999?2:b-.0045;
      box(bricks[Math.floor(random()*7)],(x0+x1)/2,y,0,x1-x0,height-.009,.35,.0048,null,random());
    }
  }
  for(const s of [-1,1]) {
    const x=1.66*s;
    box(plinth,x,.105,0,.68,.21,.395,.008);
    box(stone,x,.239,0,.68,.058,.414,.006);
    box(mortar,x,1.867,0,.662,3.2,.332);
    const left=s>0?1.32:-2, right=left+.68,pitch=3.2/34;
    for(let j=0;j<34;j++) course(left,right,.268+(j+.5)*pitch,pitch,.272,j%2===0?.136:0);
  }
  box(mortar,0,3.732,0,3.982,.536,.33);
  course(-2,2,3.581,.226,.125);
  for(let i=0;i<3;i++) course(-2,2,3.745+i*.102,.102,.25,i%2?.125:0);
  // The red brick flat arch bears on a dressed stone lintel above borrowed lights.
  box(stone,0,3.501,0,3.013,.10,.394,.009);
  box(frame,0,3.266,0,2.664,.41,.232,.007);
  for(const s of [-1,1]) {
    box(lip,0,3.111,s*.143,2.666,.066,.092,.006);
    box(lip,0,3.419,s*.125,2.651,.051,.055,.005);
    for(let j=0;j<8;j++) {
      const x=(j-3.5)*.321;
      box(pane[(j+Math.floor(j/3))%3],x,3.269,.127*s,.296,.263,.028,.002,null,j*.173);
    }
    for(let i=-4;i<=4;i++) box(frame,i*.321,3.271,.14*s,.038,.284,.053,.004);
  }
  box(frame,0,2.88,0,2.664,.427,.304,.007);
  for(const y of [2.722,3.045]) box(lip,0,y,-.164,2.712,.052,.062,.005);
  for(const x of [-1.186,-.8,-.4,0,.4,.8,1.186]) for(const y of [2.804,2.962]) rivet(x,y,-.158,steel,.019);
  // Closed interlocking slats. Sweep the hooked edge profile horizontally
  // and use continuous UVs so each rain streak crosses several slats.
  function slat(j) {
    const profile=[[.039,0],[.082,0],[.094,.007],[.095,.016],[.092,.022],[.081,.023],
      [.073,.036],[.073,.076],[.079,.086],[.087,.09],[.08,.096],[.041,.096],
      [.035,.089],[.034,.081],[.044,.073],[.044,.022],[.036,.013]];
    const shape=new THREE.Shape(profile.map(([z,y])=>new THREE.Vector2(-z,y)));
    const g=new THREE.ExtrudeGeometry(shape,{depth:2.526,bevelEnabled:false});
    g.rotateY(pi/2).translate(-1.263,.136+j*.096,0);
    const p=g.attributes.position,uv=g.attributes.uv;
    for(let i=0;i<p.count;i++) uv.setXY(i,p.getX(i)/2.526+.5,(p.getY(i)-.136)/2.592);
    part(g,zinc[(j%11===0||j%9===4)?1:j%6===2?2:0]);
  }
  for(let i=0;i<27;i++) slat(i);
  box(plinth,0,.017,0,2.653,.034,.366,.005);
  box(frame,0,.102,.066,2.551,.149,.121,.009);
  box(iron,0,.047,.076,2.554,.039,.158,.005);
  for(const z of [-.001,.137]) {
    box(lip,0,.166,z,2.46,.029,.03,.005);
    for(let j=-5;j<=5;j++) rivet(j*.221,.101,z,steel,.014);
  }
  // Cast side guides with replaceable runner strips, anchor feet and stops.
  for(const s of [-1,1]) {
    const x=s*1.274;
    box(dark,x,1.371,.016,.108,2.683,.077,.005);
    box(frame,x,1.375,.141,.116,2.69,.086,.008);
    box(frame,1.30*s,1.359,-.087,.072,2.689,.154,.005);
    box(lip,s*1.231,1.382,.177,.032,2.704,.047,.005);
    box(lip,s*1.269,1.37,-.153,.026,2.68,.048,.004);
    for(const y of [.29,.84,1.388,1.938,2.506]) {
      box(iron,1.349*s,y,.185,.155,.108,.034,.006);
      rivet(1.386*s,y,.208,brass,.019);
      rivet(1.308*s,y,.208,steel,.017);
    }
    box(iron,1.306*s,.171,.174,.188,.307,.093,.009);
    box(steel,1.306*s,.313,.174,.196,.035,.104,.005);
    for(const h of [-1,1]) rivet(1.306*s+h*.052,.123,.225,bronze,.023);
  }
  // Forged two-hand lifting grips and a keyed hasp on the locking rail.
  for(const s of [-1,1]) {
    const x=.776*s;
    box(iron,x,.273,.108,.339,.218,.039,.011);
    box(steel,x,.278,.132,.284,.147,.026,.007);
    for(const h of [-1,1]) {
      disc(bronze,x+h*.097,.277,.153,.035,.025,12);
      for(const y of [.198,.348]) rivet(x+h*.14,y,.131,brass,.011);
    }
    tube(brass,.018,[[x-.096,.277,.159],[x-.099,.277,.208],[x-.076,.277,.223],
      [x+.076,.277,.223],[x+.099,.277,.208],[x+.096,.277,.159]],14);
  }
  box(iron,0,.158,.139,.158,.246,.044,.009);
  disc(bronze,0,.211,.169,.05,.023,16);
  disc(brass,0,.211,.184,.036,.016,16);
  disc(dark,0,.219,.195,.01,.006,8);
  box(dark,0,.206,.195,.012,.026,.004,.001);
  for(const x of [-.05,.05]) rivet(x,.087,.162,brass);
  // Cylindrical hood, folded drip lip and cast hanger ears. The fluted
  // chain wheel sits outside the right bearing.
  const cy=2.881,cz=.304;
  disc(frame,0,cy,cz,.214,2.849,32,axis);
  box(lip,0,2.75,.469,2.808,.051,.049,.007);
  box(bronze,0,2.735,.493,2.828,.018,.021,.003);
  for(const x of [-1.328,-.712,.712,1.328]) {
    disc(lip,x,cy,cz,.223,.059,32,axis);
    for(const a of [-.358,.42]) rivet(x,cy+.218*Math.sin(a),cz+.218*Math.cos(a),brass);
  }
  for(const s of [-1,1]) {
    const x=s*1.406;
    box(iron,x,2.851,.22,.111,.379,.15,.009);
    disc(iron,x,cy,cz,.232,.097,32,axis);
    disc(steel,x+.047*s,cy,cz,.19,.019,24,axis);
    disc(bronze,x+.064*s,cy,cz,.113,.029,16,axis);
    disc(iron,x+.085*s,cy,cz,.061,.051,10,axis);
    for(let j=0;j<8;j++) {
      const a=j*pi/4;
      disc(brass,x+.061*s,cy+.152*Math.sin(a),cz+.152*Math.cos(a),.014,.021,6,axis);
    }
  }
  const sx=1.563;
  disc(iron,1.536,cy,cz,.036,.166,12,axis);
  disc(bronze,sx,cy,cz,.096,.047,18,axis);
  for(const x of [sx-.029,sx+.029])disc(iron,x,cy,cz,.114,.017,20,axis);
  disc(brass,1.611,cy,cz,.051,.032,8,axis);
  // Closed oval chain loop with alternating planes through both turns.
  const drop=1.824,r=.096,total=drop*2+pi*2*r;
  for(let j=0;j<68;j++) {
    const t=j*total/68;
    let y,z,a;
    if(t<drop) {
      y=cy-t;z=cz+r;a=0;
    } else if(t<drop+pi*r) {
      a=(t-drop)/r;y=cy-drop-r*Math.sin(a);z=cz+r*Math.cos(a);
    } else if(t<2*drop+pi*r) {
      a=pi;y=cy-drop+(t-drop-pi*r);z=cz-r;
    } else {
      a=pi+(t-2*drop-pi*r)/r;y=cy-r*Math.sin(a);z=cz+r*Math.cos(a);
    }
    const g=new THREE.TorusGeometry(.018,.0058,4,8);
    g.scale(1,2.014,1).rotateY(j%2===0?.32:1.89).rotateX(a);
    part(g,j%2?iron:bronze,sx,y,z);
  }
  box(iron,sx,1.068,.189,.209,.281,.046,.01);
  for(const x of [sx-.074,sx+.074])for(const y of [.978,1.16]) rivet(x,y,.218,brass,.014);
  tube(steel,.016,[[sx-.052,1.069,.19],[sx-.052,1.069,.266],[sx,1.069,.279],[sx+.052,1.069,.266],[sx+.052,1.069,.19]],10);
  return finish();
}
