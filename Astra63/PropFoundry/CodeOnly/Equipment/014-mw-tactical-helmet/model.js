import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.79,.43,1];

// The optical bridge and both tubes travel together about the brow axle.
export function setState(root, active) {
  root.getObjectByName('Optics hinge').rotation.x = active ? -2.34 : 0;
}

export function createProp() {
  const root = new T.Group();
  root.name = 'High cut field helmet';
  const PI = Math.PI, V = (x,y,z)=>new T.Vector3(x,y,z);
  const mat = (name,color,roughness=.72,metalness=.06,emissive=0) =>
    new T.MeshStandardMaterial({name,color,roughness,metalness,emissive});
  const olive = mat('Moss green composite',0x75805b);
  const sage = mat('Faded weave',0x97966d,.93,0);
  const web = mat('Canvas drab',0x827b52,.94,0);
  const forest = mat('Dark olive moulding',0x444c39);
  const tan = mat('Khaki polymer',0xb29c72);
  const sand = mat('Tan piping',0xcfb78d);
  const steel = mat('Blued steel',0x35404a,.44,.58);
  const edge = mat('Parkerized hardware',0x667174,.37,.66);
  const black = mat('Carbon rubber',0x22282a,.86,0);
  const recess = mat('Deep recess',0x0e151b,.81,0);
  const liner = mat('Charcoal mesh',0x353836,.97,0);
  const ivory = mat('Reflective tape',0xf2e7bc,.48,.14);
  const amber = mat('Rescue orange',0xeb7736,.48,.12);
  const teal = mat('Optical coating',0x147381,.21,.28,0x032731);
  const glass = mat('Night glass',0x134451,.13,.35,0x05232e);
  const mint = mat('Lens reflection',0x66e9cf,.16,.32,0x226e68);
  const glint = mat('White reflection',0xd8fff6,.17,.1,0x77bcb1);

  function place(parent,obj,name,x=0,y=0,z=0,rx=0,ry=0,rz=0) {
    obj.name=name; obj.position.set(x,y,z); obj.rotation.set(rx,ry,rz);
    parent.add(obj); return obj;
  }
  const group=(parent,name,...pose)=>place(parent,new T.Group(),name,...pose);
  const mesh=(parent,name,m,g,...pose)=>place(parent,new T.Mesh(g,m),name,...pose);
  const box=(p,n,m,w,h,d,...pose)=>mesh(p,n,m,new T.BoxGeometry(w,h,d),...pose);
  const drum=(p,n,m,r,d,x,y,z,rx=-PI/2,ry=0,rz=0,k=16)=>
    mesh(p,n,m,new T.CylinderGeometry(r,r,d,k),x,y,z,rx,ry,rz);
  function slab(parent,name,m,points,d,b,...pose) {
    const path = new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)));
    const g = new T.ExtrudeGeometry(path,{depth:d-2*b,bevelEnabled:b>0,bevelThickness:b,
      bevelSize:b,bevelSegments:1,steps:1});
    g.translate(0,0,b-d/2);
    return mesh(parent,name,m,g,...pose);
  }
  function plate(p,n,m,w,h,d,c,b,...pose) {
    const a=w/2-b, t=h/2-b;
    return slab(p,n,m,[[-a+c,-t],[a-c,-t],[a,-t+c],[a,t-c],[a-c,t],[-a+c,t],[-a,t-c],[-a,-t+c]],d,b,...pose);
  }
  function tube(p,n,m,r,points,steps=12,sides=7) {
    const path=new T.CatmullRomCurve3(points.map(pt=>Array.isArray(pt)?V(...pt):pt));
    return mesh(p,n,m,new T.TubeGeometry(path,steps,r,sides,false));
  }
  function surface(p,n,m,nx,ny,at,reverse=false,pole=false) {
    const pos=[],uv=[],idx=[];
    for(let j=0;j<=ny;j++) for(let i=0;i<=nx;i++) {
      const u=i/nx,v=j/ny;
      pos.push(...at(u,v).toArray()); uv.push(u,v);
      if(i&&j) {
        const c=j*(nx+1)+i, a=c-nx-2, b=a+1, d=c-1;
        if(reverse)idx.push(a,d,b); else idx.push(a,b,d);
        if(!pole||j<ny) {
          if(reverse)idx.push(d,c,b); else idx.push(b,c,d);
        }
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.setIndex(idx); g.computeVertexNormals();
    if(pole) for(let i=0;i<=nx;i++)g.attributes.normal.setXYZ(ny*(nx+1)+i,0,reverse?-1:1,0);
    return mesh(p,n,m,g);
  }
  // Geometry below is specified in millimetres; the exported group is in metres.
  const body=group(root,'Helmet assembly');
  const shell=group(body,'Contoured composite shell');
  const lower=t=>{
    const f=Math.cos(t), u=T.MathUtils.clamp((Math.abs(f)-.18)/.43,0,1);
    const relief=(40-13*f)*(1-u*u*(3-2*u));
    return 90+22*f+relief+3*f**6;
  };
  function skin(t,a,offset=0) {
    const f=Math.cos(t),s=Math.sin(t),v=Math.sin(a),r=Math.cos(a);
    return V((111*(1-.048*f)+offset)*s*r,
      123+(106+offset)*v+(lower(t)-123)*(1-v)**2,
      -7+(137+offset)*f*r+11*Math.max(f,0)**7*(1-v)**5);
  }
  function rim(t,h=0,d=0) {
    const b=lower(t)-123, k=106-2*b;
    const a=Math.asin(2*h/(k+Math.sqrt(k*k+4*b*h)));
    const q=skin(t,a);
    return q.add(V(Math.sin(t)*d,0,Math.cos(t)*d));
  }
  for(const [depth,m,name] of [[0,olive,'Ballistic dome'],[-10,liner,'Suspension liner']]) {
    const dome=surface(shell,name,m,48,14,(u,v)=>skin(2*PI*u,PI*v/2,depth),depth<0,true);
    const normals=dome.geometry.attributes.normal;
    for(let i=0;i<14;i++) {
      const j=i*49;
      const normal=V(0,0,0).fromBufferAttribute(normals,j).add(V(0,0,0).fromBufferAttribute(normals,j+48)).normalize();
      normals.setXYZ(j,...normal.toArray());normals.setXYZ(j+48,...normal.toArray());
    }
  }
  function channel(parent,label,m,sign,t0,t1,profile,divs=22) {
    for(let i=1;i<profile.length;i++) {
      const [h0,d0]=profile[i-1],[h1,d1]=profile[i];
      surface(parent,label,m,divs,1,(u,v)=>
        rim(sign*(t0+u*(t1-t0)),h0+(h1-h0)*v,d0+(d1-d0)*v),sign<0);
    }
  }
  channel(shell,'Rubber edge guard',black,1,0,2*PI,
    [[4,-11.5],[-2,-11.5],[-4,-9],[-4,1],[-2,3],[3,3],[6,.8],[6,-1]],48);
  channel(shell,'Olive binding',forest,1,0,2*PI,[[.3,3.2],[2.6,3.2]],48);

  function patch(label,m,s,t0,t1,a0,a1,d,cut=.055,steps=9) {
    surface(shell,label,m,steps,6,(u,v)=>{
      const trim=cut*Math.max(0,1-Math.min(v,1-v)*6);
      const t=t0+trim+u*(t1-t0-2*trim);
      return skin(s*t,a0+v*(a1-a0),d);
    },s<0);
  }
  for(const s of [-1,1]) {
    patch('Side fastener backing',forest,s,.984,2.13,.377,.846,1.05);
    patch('Loop fabric',sage,s,1,2.11,.396,.824,1.6);
    patch('IR tab border',forest,s,1.26,1.76,.502,.726,2.4,.03,6);
    patch('IR tab',steel,s,1.28,1.74,.524,.702,3,.02,6);
    for(let j=0;j<2;j++)patch('Paired reflective marking',ivory,s,1.34+j*.12,1.416+j*.12,.55,.672,3.6,0,2);
    for(const a of [.425,.792])for(let i=0;i<9;i++)
      patch('Lock stitch',sand,s,1.076+.105*i,1.13+.105*i,a,a+.012,2.15,0,1);
    patch('Crown panel backing',forest,s,.44,.84,.375,1.212,1.05,.08,5);
    patch('Crown panel',web,s,.457,.823,.399,1.191,1.7,.064,5);
    patch('Rear strip backing',forest,s,2.30,2.72,.317,1.20,1.1,.085,5);
    patch('Rear strip',web,s,2.32,2.70,.339,1.18,1.75,.067,5);
    patch('Rear reflector',ivory,s,2.35,2.67,.62,.70,2.35,.025,4);
    const rail=group(body,s>0?'Right accessory rail':'Left accessory rail');
    channel(rail,'Recessed rail gasket',black,s,.783,2.562,[[7,0],[7,4],[33,4],[33,-1]]);
    channel(rail,'Moulded rail',tan,s,.803,2.547,[[9,3],[9,7],[11,9],[29,9],[31,7],[31,3]]);
    for(const i of [0,1]) {
      const flipEnd=(s===1)!==Boolean(i);
      surface(rail,'Gasket end',black,1,1,(u,v)=>rim(s*(i?2.562:.783),7+26*u,-1+5*v),flipEnd);
      surface(rail,'End bevel',tan,2,1,(u,v)=>{
        const b=Math.max(0,4*u-2);
        return rim(s*(i?2.547:.803),9+b+(22-2*b)*v,3+8*u-b);
      },!flipEnd);
    }
    channel(rail,'Track bed',forest,s,1.041,2.294,[[15,9.35],[25,9.35]],18);
    for(let j=0;j<11;j++) {
      const a=1.07+j*.112;
      channel(rail,'Index notch',black,s,a,a+.065,[[16,9.65],[24,9.65]],2);
    }
    for(const t of [.925,2.417]) {
      const bolt=group(rail,'Rail fastener',...rim(s*t,20,9).toArray(),0,s*t,0);
      drum(bolt,'Washer',forest,8,2,0,0,0);
      drum(bolt,'Captive screw',edge,5.4,2,0,0,1.5);
      drum(bolt,'Hex socket',recess,2.55,1,0,0,2.1,-PI/2,0,0,6);
    }
    // Upper and lower halves of the suspension cradle meet the ear cup pivot.
    const e=group(body,s>0?'Right comms cup':'Left comms cup',84*s,58,-6,0,s*PI/2);
    plate(e,'Soft over-ear seal',black,84,105,23,21,4,0,0,9);
    plate(e,'Seal seam',liner,86,100,6,23,1,0,0,18);
    plate(e,'Cup frame',steel,80,96,12,20,2,0,0,26);
    plate(e,'Cup housing',olive,74,88,19,18,4,0,0,39);
    plate(e,'Cup inset',forest,55,65,7,12,2,0,1,48);
    plate(e,'Pressure plate',sage,48,56,5,11,1,0,2,52);
    for(let i=-1;i<=1;i++)plate(e,'Microphone vent',black,25-Math.abs(i)*4,3.4,1.6,1,.3,0,3+i*7,55);
    box(e,'Status aperture',steel,16,4.5,2,0,-15,55);
    box(e,'Signal lamp',s>0?mint:amber,9,2.3,1.4,0,-15,56.5);
    plate(e,'Slider',steel,38,28,14,4,1.8,0,80,39);
    plate(e,'Slider face',forest,29,17,6,3,1,0,84,47);
    box(e,'Clamp indicator',amber,11,3,1,0,85,50.3);
    for(const k of [-1,1]) {
      tube(e,'Spring steel yoke',edge,3.2,[[k*11,75,42],[k*13,59,45],[k*29,32,50],[k*33,9,51],[k*33,0,51]],11,8);
      drum(e,'Headset pivot',black,8.6,22,k*33,0,43);
      drum(e,'Yoke bolt',edge,6,4,k*33,0,55);
      box(e,'Driver slot',recess,7,1.7,1,k*33,0,57,0,0,.7*k);
    }
    const cord=[rim(s*.868,20,8),rim(s*.76,19,4),rim(s*.62,17,3),
      rim(s*.45,17,3),rim(s*.313,18,3),V(s*28,133,139)];
    tube(shell,'Brow elastic',forest,2.5,cord,18,7);
    tube(shell,'Cord ferrule',edge,3.6,[cord[4].clone().lerp(cord[5],.37),cord[5]],2,8);
    tube(shell,'Rail ferrule',black,3.4,[cord[0],cord[0].clone().lerp(cord[1],.8)],2,8);
    for(let j=0;j<3;j++)surface(shell,'Shell scuff',sage,3,1,(u,v)=>
      skin(s*(.677+.031*j+u*(.072-.016*j)),.221+.007*j+u*.038+(.009-.003*j)*v,.6),s<0);
  }

  const rear=group(body,'Rear power pouch',0,121,-143,0,PI);
  plate(rear,'Pack saddle',forest,101,68,23,10,2,0,0,-8);
  plate(rear,'Case gasket',black,92,59,18,8,2,0,1,11);
  plate(rear,'Hard case',olive,87,55,12,7,2.5,0,1,22);
  plate(rear,'Switch bezel',steel,31,35,6,4,1,0,1,29);
  for(let j=-1;j<=1;j++)box(rear,'Charge bars',j===1?black:mint,4,7,1,j*7,9,32.4);
  plate(rear,'Rubber switch',black,19,10,4,2,1,0,-6,33);
  box(rear,'Orange tab',amber,8,4,1,0,-6,35);
  for(const s of [-1,1]) {
    plate(rear,'Webbing keeper',web,13,64,34,2,1.5,29*s,1,15);
    plate(rear,'Strap adjuster',black,18,18,5,3,1,29*s,-5,33);
    box(rear,'Retaining tape',tan,12,8,2,29*s,-5,36);
    drum(rear,'Cable boot',black,6,13,s*48,0,12,0,0,PI/2,12);
    tube(body,'Insulated cable',black,3.4,[[s*52,121,-155],[s*75,110,-150],[s*98,89,-118],
      [s*108,80,-84],[s*106,80,-49],[s*109,75,-41]],15,8);
    tube(body,'Cable sleeve',forest,5,[[s*108,80,-64],[s*106,80,-49],[s*109,75,-41]],6,8);
  }

  // Retention web follows a curve with a constant rectangular section.
  function strap(points,width,out) {
    const path=new T.CatmullRomCurve3(points.map(pt=>V(...pt)));
    const corners=[[-.5,-1],[.5,-1],[.5,1],[-.5,1],[-.5,-1]];
    for(let k=0;k<4;k++)surface(body,'Woven chinstrap',k%2?web:tan,9,1,(u,v)=>{
      const [w,d]=corners[k+v],t=path.getTangent(u);
      const a=out.clone().cross(t).normalize(),b=t.clone().cross(a).normalize();
      return path.getPoint(u).addScaledVector(a,w*width).addScaledVector(b,d*1.7);
    },true);
  }
  for(const s of [-1,1]) {
    strap([[s*65,122,80],[s*77,86,56],[s*82,49,42],[s*69,31,59],[s*28,10,89]],16,V(s,0,.45));
    strap([[s*62,84,-84],[s*73,52,-48],[s*77,44,-6],[s*81,47,44]],14,V(s,0,0));
    const clip=group(body,'Chinstrap buckle',s*78,47,46,0,s*.86,s*.37);
    plate(clip,'Clasp',steel,21,20,10,3,1.7,0,0,0);
    box(clip,'Pull tab',web,14,8,3,0,0,5);
    box(clip,'Release',amber,9,3,2,0,-5,6.4);
  }
  const chin=group(body,'Chin rest',0,9,90,-.37);
  plate(chin,'Foam chin cradle',black,72,23,22,6,3,0,0,0);
  plate(chin,'Chin guard cover',forest,63,18,8,5,1.8,0,0,11);
  for(const x of [-13,0,13])box(chin,'Grip rib',olive,6,9,2,x,1,15);

  const boom=group(body,'Boom microphone');
  drum(boom,'Boom pivot',black,12,21,119,42,28,0,0,PI/2);
  drum(boom,'Pivot cover',edge,8.7,6,130,42,28,0,0,PI/2);
  drum(boom,'Retainer',amber,4.2,4,133,42,28,0,0,PI/2,8);
  tube(boom,'Flex stalk',steel,3,[[125,42,32],[126,32,57],[109,25,98],[76,22,128],[41,22,141]],18,8);
  tube(boom,'Strain relief',black,5,[[125,42,32],[127,35,48],[125,31,61]],6,8);
  const mic=group(boom,'Speech capsule',39,22,141,0,.32,.04);
  drum(mic,'Jack',edge,5,12,18,0,0,0,0,PI/2);
  plate(mic,'Windscreen',black,33,19,18,4,3,0,0,0);
  for(const x of [-6,0,6])box(mic,'Microphone slot',recess,2,9,1,x,0,9);

  const mount=group(body,'Brow mount',0,149,126,-.35);
  const base=[[-36,-22],[-13,25],[-9,29],[9,29],[13,25],[36,-22],[34,-29],[-34,-29]];
  slab(mount,'Mount gasket',forest,base,15,2,0,0,-6);
  slab(mount,'Brow shroud',tan,base,8,1.2,0,0,4);
  for(const [x,y] of [[0,20],[-27,-21],[27,-21]]) {
    drum(mount,'Shroud screw',steel,4.3,2,x,y,8);
    drum(mount,'Driver recess',recess,2.2,1,x,y,9,-PI/2,0,0,6);
  }
  plate(mount,'Mount socket',black,35,37,11,6,2,0,-7,13);
  for(const s of [-1,1]) {
    plate(mount,'Hinge fork',steel,10,23,24,2,1.6,s*15,-10,25);
    drum(body,'Hinge cover',steel,12,11,s*16,145,160,0,0,PI/2);
    drum(body,'Hinge pin',edge,8.8,5,s*23,145,160,0,0,PI/2,12);
    drum(body,'Hinge socket',black,4.5,2,s*26,145,160,0,0,PI/2,6);
  }
  const flip=group(body,'Optics hinge',0,145,160);
  drum(flip,'Hinge axle',forest,10.4,21,0,0,0,0,0,PI/2);
  slab(flip,'Flip arm',olive,[[-8,0],[8,0],[7,-21],[-2,-44],[-14,-44],[-16,-36],[-9,-18]],16,1.4,0,0,0,0,PI/2);
  plate(flip,'Height adjustment slide',steel,23,24,23,3,1.8,0,-36,11);
  plate(flip,'Quick release',amber,15,9,4,1.5,.8,0,-35,23);
  plate(flip,'Interpupillary bridge',steel,86,16,26,4,2,0,-49,12);
  plate(flip,'Bridge cover',olive,45,13,5,3,1,0,-49,25);
  drum(flip,'Focus wheel',black,11.5,29,0,-61,18);
  drum(flip,'Focus dial',edge,9.4,7,0,-61,34,-PI/2,0,0,12);
  drum(flip,'Dial center',steel,6.4,2,0,-61,38);
  box(flip,'Dial index',ivory,1.8,5,1,0,-57,39.1);
  function turned(p,name,m,profile,n=20) {
    const path=profile.map(([z,r])=>new T.Vector2(r,z));
    return mesh(p,name,m,new T.LatheGeometry(path,n),0,0,0,PI/2);
  }
  for(const s of [-1,1]) {
    const o=group(flip,s>0?'Right optical tube':'Left optical tube',34*s,-72,7);
    turned(o,'Rubber eyecup',black,[[-26,14],[-52,17],[-54,20],[-54,22],[-52,24],[-48,24],[-38,19],[-28,19]]);
    drum(o,'Eyepiece',glass,18,3,0,0,-35);
    drum(o,'Ocular barrel',steel,18,22,0,0,-27);
    turned(o,'Tube body',forest,[[-30,17],[-30,20],[-27,22],[15,22],[18,20],[18,17]]);
    turned(o,'Barrel jacket',olive,[[-22,21],[-20,23],[6,23],[9,22]]);
    drum(o,'Lens mount',steel,22,24,0,0,22);
    turned(o,'Selector ring',edge,[[17,21],[18,23],[22,23],[23,21]]);
    turned(o,'Focus grip',black,[[24,21],[26,24],[36,24],[37,21]]);
    for(let j=0;j<12;j++) {
      const a=j*PI/6;
      box(o,'Grip knurl',steel,4,2.4,9,23.8*Math.sin(a),23.8*Math.cos(a),31,0,0,-a);
    }
    turned(o,'Objective collar',forest,[[31,20],[35,23],[38,25],[51,25],[53,23],[53,18],[50,17],[44,17]],24);
    turned(o,'Hood lip',steel,[[44,24.8],[45,26],[52,26],[55,23],[55,19],[54,18],[52,18]],24);
    turned(o,'Cut edge',edge,[[54,23.9],[55.15,23],[55.15,21.8]],24);
    turned(o,'Coated glass',teal,[[48,19],[50,18.5],[51.5,15],[51.6,13.8]],24);
    drum(o,'Optical core',glass,14.2,3.8,0,0,49.6,-PI/2,0,0,24);
    surface(o,'Lens crescent',mint,10,1,(u,v)=>{
      const a=-1.17+u*1.69,r=12.7+v*(.6+2*Math.sin(PI*u));
      return V(r*Math.sin(a),r*Math.cos(a),52);
    });
    drum(o,'Lens glint',glint,2.4,.5,-5.6,7,52,-PI/2,0,0,10);
    drum(o,'Secondary glint',mint,1.4,.5,7.4,-7,52,-PI/2,0,0,8);
    box(o,'Alignment mark',sand,4,1.7,9,0,23.5,11);
    drum(o,'Gain dial',black,9,9,23*s,0,-6,0,0,PI/2,12);
    drum(o,'Gain cap',steel,7,3,28*s,0,-6,0,0,PI/2,12);
    box(o,'Dial mark',amber,1,2.6,6,29.7*s,0,-4);
  }
  // Repeated trim, stitching and ribs share a draw call inside their own assembly.
  function batchDetails(parent) {
    const batches=new Map();
    for(const child of parent.children) {
      if(child.isGroup) {batchDetails(child); continue;}
      const id=child.name+'/'+child.material.name;
      if(!batches.has(id)) batches.set(id,[]);
      batches.get(id).push(child);
    }
    for(const parts of batches.values()) {
      if(parts.length<4) continue;
      const detail=mergeGeometries(parts.map(p=>{
        p.updateMatrix();
        return p.geometry.applyMatrix4(p.matrix);
      }));
      parent.remove(...parts);
      mesh(parent,parts[0].name,parts[0].material,detail);
    }
  }
  batchDetails(body);
  const bounds = new T.Box3().setFromObject(body,true);
  const centre=bounds.getCenter(V(0,0,0));
  body.scale.setScalar(.001);
  body.position.set(-centre.x,-bounds.min.y,-centre.z).multiplyScalar(.001);
  return root;
}
