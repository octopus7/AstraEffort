import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.91, .86, 1];

const sides = [-1, 1];
const rail = .305, railY = .366;
const open = Math.PI / 16, drop = .255;
// The lowest rib on a deployed skid sits at the bottom facet of the rotated hoop.
const pivotX = .643, pivotY = (drop + .032) * Math.cos(open);
const shin = .155, trackY = .301;
const stayLength = Math.hypot(pivotX + shin * Math.sin(open) - .427,
  trackY - pivotY + shin * Math.cos(open));

// A captive slider lets the stays follow the two hoops flat against the bed.
export function setState(root, active) {
  const angle = active ? -Math.PI / 2 : open;
  const pinX = pivotX + shin * Math.sin(angle);
  const pinY = pivotY - shin * Math.cos(angle);
  const slope = Math.asin((trackY - pinY) / stayLength);
  const slideX = pinX - Math.cos(slope) * stayLength;
  for (const s of sides) {
    root.getObjectByName('End hoop ' + s).rotation.z = s * angle;
    root.getObjectByName('Track shoes ' + s).position.x = s * slideX;
    const stays = root.getObjectByName('Locking stays ' + s);
    stays.position.set(s * pinX, pinY, 0);
    stays.rotation.z = -s * slope;
  }
  root.getObjectByName('Litter body').position.y = active ? .032 - pivotY : 0;
}

export function createProp() {
  const group = (parent, name, x=0, y=0, z=0) => {
    const node = new T.Group();
    node.name = name;
    node.position.set(x,y,z);
    if (parent) parent.add(node);
    return node;
  };
  const root = group(null, 'Field stretcher');
  const body = group(root, 'Litter body');
  const frame = group(body, 'Carry rails and hinge blocks');
  const deck = group(body, 'Tensioned ripstop bed');
  const belts = group(body, 'Restraint webbing');
  const cushion = group(body, 'Padded head support');

  const mat = (name, color, roughness=.84, metalness=0) =>
    new T.MeshStandardMaterial({name, color, roughness, metalness});
  const green = mat('Sage canvas', 0x798562);
  const hem = mat('Bound edges', 0x505d43);
  const panels = mat('Reinforced cloth', 0x65734f);
  const thread = mat('Waxed thread', 0xbab187);
  const khaki = mat('Desert webbing', 0xc3a06a);
  const tape = mat('Webbing selvedge', 0x957649);
  const white = mat('Ivory ink', 0xf4eac6);
  const enamel = mat('Field green enamel', 0x495747, .46, .36);
  const steel = mat('Parkerized steel', 0x324044, .41, .62);
  const alloy = mat('Brushed aluminum', 0xa1aaa0, .38, .71);
  const grip = mat('Charcoal rubber', 0x22292a, .81);
  const gripRidge = mat('Molded ribs', 0x3b4241, .65);
  const accent = mat('Rescue orange', 0xe8632e, .5, .14);
  const tab = mat('Strap tabs', 0x6b5136);

  // Batch rigid features locally so a rail or a moving hoop travels as one part.
  const batches = new Map();
  function add(node, material, geometry, x=0,y=0,z=0) {
    if (!batches.has(node)) batches.set(node, new Map());
    const byFinish = batches.get(node);
    if (!byFinish.has(material)) byFinish.set(material, []);
    const g = geometry.index ? geometry.toNonIndexed() : geometry;
    byFinish.get(material).push(g.translate(x,y,z));
  }
  function box(node, m, x,y,z, w,h,d, bevel=0, angle=0) {
    const g = bevel ? new RoundedBoxGeometry(w,h,d,1,bevel) : new T.BoxGeometry(w,h,d);
    if (angle) g.rotateZ(angle);
    add(node,m,g,x,y,z);
  }
  function tube(node,m,axis,x,y,z,r,length,n=12) {
    const g = new T.CylinderGeometry(r,r,length,n);
    if (axis==='x') g.rotateZ(Math.PI/2);
    if (axis==='z') g.rotateX(Math.PI/2);
    add(node,m,g,x,y,z);
  }
  // Independent flat panels retain the shallow creases at the bindings.
  function surface(node,m,draw) {
    const pos=[], uv=[];
    function triangle(a,b,c) {
      pos.push(...a,...b,...c);
      const u = new T.Vector3(...b).sub(new T.Vector3(...a));
      const v = new T.Vector3(...c).sub(new T.Vector3(...a));
      const n = u.cross(v);
      const major = [Math.abs(n.x),Math.abs(n.y),Math.abs(n.z)];
      const dropAxis = major.indexOf(Math.max(...major));
      for (const p of [a,b,c]) uv.push(p[(dropAxis+1)%3],p[(dropAxis+2)%3]);
    }
    draw((a,b,c,d) => { triangle(a,b,c); triangle(a,c,d); });
    const g = new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.computeVertexNormals();
    add(node,m,g);
  }
  const range = (a,b,n) => Array.from({length:n+1},(_,i) => a+(b-a)*i/n);
  function cloth(m,xs,zs,f,depth=0) {
    surface(deck,m,quad => {
      const p=(i,j,dy=0)=>[xs[i],f(xs[i],zs[j])+dy,zs[j]];
      for(let i=1;i<xs.length;i++) for(let j=1;j<zs.length;j++) {
        quad(p(i-1,j-1),p(i-1,j),p(i,j),p(i,j-1));
        if(!depth) continue;
        const a=p(i-1,j-1,-depth), b=p(i-1,j,-depth);
        const c=p(i,j,-depth), d=p(i,j-1,-depth);
        quad(a,d,c,b);
        if (i===1) quad(a,b,p(i-1,j),p(i-1,j-1));
        if (i===xs.length-1) quad(d,p(i,j-1),p(i,j),c);
        if (j===1) quad(a,p(i-1,j-1),p(i,j-1),d);
        if (j===zs.length-1) quad(b,c,p(i,j),p(i-1,j));
      }
    });
  }
  // Each section stores outer y,z and inner y,z along a wrapped piece of fabric.
  function wrap(node,m,x,width,path) {
    surface(node,m,quad=>{
      const at=(i,side,k)=>[x+side*width/2,path[i][k],path[i][k+1]];
      for(let i=1;i<path.length;i++) {
        const a=at(i-1,-1,0), b=at(i,-1,0), c=at(i,1,0), d=at(i-1,1,0);
        const e=at(i-1,-1,2), f=at(i,-1,2), g=at(i,1,2), h=at(i-1,1,2);
        quad(a,b,c,d); quad(e,h,g,f);
        quad(e,f,b,a); quad(h,d,c,g);
        if(i===1) quad(e,a,d,h);
        if(i===path.length-1) quad(f,g,c,b);
      }
    });
  }
  const canvas = (x,z) => {
    const u = z/rail;
    const wrinkles = .0022*Math.cos(13*x+2*u)+.0015*Math.sin(23*x-3*u);
    return railY+.023-(.041+wrinkles)*(1-u*u)
      +.002*Math.cos(x*36+u*5)*u*u*(1-Math.abs(u));
  };
  const xs=range(-.927,.927,36), zs=range(-rail,rail,16);
  cloth(green,xs,zs,canvas,.011);
  for(const s of sides) {
    cloth(hem,range(.88*s,.927*s,1).sort((a,b)=>a-b),zs,(x,z)=>canvas(x,z)+.0045,.006);
    cloth(panels,xs,range(s*rail,s*.227,4).sort((a,b)=>a-b),(x,z)=>canvas(x,z)+.002,.003);
    cloth(hem,xs,range(s*.253,s*.24,1).sort((a,b)=>a-b),(x,z)=>canvas(x,z)+.003,.002);
    for(let i=0;i<54;i++) {
      const x=-.91+i*.034;
      cloth(thread,[x,x+.021],[s*.233-.0012,s*.233+.0012],(a,b)=>canvas(a,b)+.0037);
    }
    for(const q of sides) {
      const x=s*.903, z=q*.197, slope=-Math.atan(.083*z/(rail*rail));
      const eye=group(deck,'Corner fastener '+s+' '+q,x,canvas(x,z)+.005,z);
      eye.rotation.x=slope;
      tube(eye,steel,'y',0,0,0,.013,.004);
      tube(eye,alloy,'y',0,.002,0,.008,.003,8);
    }
  }
  const curl = (s,r,thick,stop,n) => range(0,stop,n).map(t => [
    railY+r*Math.cos(t),s*(rail+r*Math.sin(t)),
    railY+(r-thick)*Math.cos(t),s*(rail+(r-thick)*Math.sin(t))
  ]);
  for(const s of sides) {
    for(const [left,right] of [[-.913,-.712],[-.581,-.554],[-.438,-.19],
      [-.17,.126],[.24,.58],[.71,.748],[.86,.914]]) {
      const path = [[.386,s*.278,.38,s*.278],...curl(s,.027,.006,Math.PI*1.42,11)];
      if(s<0) path.reverse();
      wrap(deck,hem,(left+right)/2,right-left,path);
      const welt=curl(s,.0285,.003,Math.PI*1.33,10);
      if(s<0) welt.reverse();
      for(const edge of [left+.008,right-.008]) wrap(deck,panels,edge,.011,welt);
    }
  }

  // Screen-printed medical motif conforms to the same sag as the bed.
  const stampX = -.153;
  const print = (x,z)=>canvas(x,z)+.0019;
  cloth(white,range(stampX-.103,stampX+.103,5),[-.033,0,.033],print);
  for(const s of sides) cloth(white,[stampX-.033,stampX+.033],
    range(.033*s,.103*s,3).sort((a,b)=>a-b),print);
  surface(deck, white, quad=>{
    const at = (r,t)=>{
      const x=stampX+r*Math.cos(t), z=r*Math.sin(t);
      return [x,print(x,z),z];
    };
    for(let j=0;j<4;j++) {
      const ts=range(j*Math.PI/2+.128,(j+1)*Math.PI/2-.128,10);
      for (let i=1;i<ts.length;i++) quad(at(.127,ts[i-1]),at(.127,ts[i]),at(.14,ts[i]),at(.14,ts[i-1]));
    }
  });

  // A soft loft for the head roll, including the recessed corded seam.
  const headX=-.759;
  for(const s of sides) {
    const tongue=range(.174,.273,6).map(t=>{
      const z=s*t, y=canvas(headX,z)+.008;
      return [y,z,y-.007,z];
    });
    wrap(cushion,hem,headX,.054,s>0?tongue:tongue.reverse());
    add(cushion,alloy,new T.CylinderGeometry(.008,.011,.005,10)
      .rotateX(-s*.218),headX,canvas(headX,s*.247)+.009,s*.247);
  }
  const rings = [
    [.098,.177,.03,-.005], [.119,.201,.034,.011], [.121,.203,.035,.023],
    [.117,.199,.037,.027], [.12,.202,.039,.032], [.111,.192,.041,.046],
    [.091,.167,.047,.059], [.061,.142,.046,.065], [.027,.084,.02,.069]
  ].map(([a,b,r,h],i)=>{
    const ring=[];
    for(let k=0;k<4;k++) for(const t of range(k*Math.PI/2,(k+1)*Math.PI/2,3)) {
      const x = headX+(k===0||k===3?1:-1)*(a-r)+r*Math.cos(t);
      const z = (k<=1?1:-1)*(b-r)+r*Math.sin(t);
      ring.push([x,.348+h+(canvas(x,z)-.348)*Math.max(0,1-i/6),z]);
    }
    return ring;
  });
  for(let k=1;k<rings.length;k++) {
    const prev=rings[k-1], next=rings[k];
    surface(cushion, k<3?hem:k<5?thread:panels,quad=>{
      for(let i=0;i<prev.length;i++){
        const j=(i+1)%prev.length;
        quad(prev[i],next[i],next[j],prev[j]);
      }
    });
  }
  surface(cushion,panels,quad=>{
    const top=rings.at(-1);
    for(let i=0;i<top.length;i+=2) quad([headX,.418,0],top[(i+2)%16],top[i+1],top[i]);
  });

  for(const [x,lock] of [[-.497,.092],[.184,-.094],[.804,.09]]) {
    const webTop = z=>canvas(x,z)+.009+.003*Math.abs(z/rail);
    const span=range(-.28,.28,16).map(z=>[webTop(z),z,webTop(z)-.01,z]);
    const strapPath = [...curl(-1,.035,.009,Math.PI*1.16,9).reverse(),
      ...span,...curl(1,.035,.009,Math.PI*1.16,9)];
    wrap(belts,khaki,x,.081,strapPath);
    const edge = strapPath.map(([y,z,u,v])=>[y+.16*(y-u),z+.16*(z-v),y-.11*(y-u),z-.11*(z-v)]);
    for(const s of sides) {
      wrap(belts,tape,x+s*.034,.0055,edge);
      const z=.218*s, a=Math.atan(.088*z/(rail*rail));
      add(belts,hem,new RoundedBoxGeometry(.092,.018,.026,1,.003).rotateX(-a),x,webTop(z)-.002,z);
    }
    const fitting=group(belts,'Quick release '+x,x,webTop(lock)+.006,lock);
    fitting.rotation.x=-Math.atan(.084*lock/(rail*rail));
    box(fitting,steel,0,.001,0,.098,.022,.098,.007);
    box(fitting,grip,0,.011,-.006,.089,.014,.061,.004);
    box(fitting,accent,0,.019,-.001,.053,.008,.033,.003);
    for(const s of sides){
      box(fitting,alloy,0,.012,s*.041,.069,.005,.008);
      box(fitting,tab,s*.033,.019,-.003,.006,.004,.03);
    }
    box(fitting,gripRidge,0,.005,.071,.087,.016,.017,.004);
  }

  // Profiled handles with a recessed waist, guard, shoulder and rubber tread.
  for(const zSign of sides) {
    const z=zSign*rail;
    tube(frame,enamel,'x',0,railY,z,.0215,2.014,14);
    for(const s of sides) {
      tube(frame,steel,'x',s*.951,railY,z,.028,.054);
      tube(frame,alloy,'x',s*.971,railY,z,.029,.012);
      tube(frame,accent,'x',s*.944,railY,z,.0288,.011);
      const handle=group(frame,'Grip '+s+' '+zSign,s*.983,railY,z);
      handle.rotation.y=s<0 ? Math.PI : 0;
      const profile = [[.019,0],[.034,.004],[.035,.015],[.029,.022],
        [.026,.047],[.028,.088],[.026,.135],[.031,.155],[.031,.166],[.024,.173],[.003,.173]];
      const shell = new T.LatheGeometry(profile.map(([r,x])=>new T.Vector2(r,x)),14);
      add(handle,grip,shell.rotateZ(-Math.PI/2));
      tube(handle,steel,'x',.173,0,0,.014,.004);
      for(let k=0;k<6;k++) {
        const t=.035+.0195*k;
        tube(handle,gripRidge,'x',t,0,0,.029+.0015*Math.sin(k*Math.PI/5),.008);
      }
      tube(handle,gripRidge,'x',.16,0,0,.032,.006);
    }
  }

  for(const s of sides) {
    const hoop=group(body,'End hoop '+s,s*pivotX,pivotY,0);
    const shoes=group(body,'Track shoes '+s,0,trackY,0);
    const stay=group(body,'Locking stays '+s);
    const elbow=.051, rung=rail-elbow;
    tube(hoop,enamel,'z',0,-drop,0,.018,2*rung);
    for(const q of sides) {
      const z=q*rail, p=s*pivotX;
      tube(frame,steel,'x',p,railY,z,.029,.102);
      box(frame,enamel,p,.332,z,.095,.059,.058,.009);
      box(frame,steel,p,.302,z,.055,.059,.049,.008);
      tube(frame,steel,'z',p,pivotY,z,.031,.073);
      tube(frame,alloy,'z',p,pivotY,q*.344,.022,.008);
      tube(frame,grip,'z',p,pivotY,q*.35,.012,.007,6);
      box(frame,accent,p,.336,q*.336,.047,.012,.008,.002);
      box(frame,enamel,s*.323,.318,z,.367,.03,.033,.005);
      box(frame,steel,s*.323,.303,q*.321,.358,.014,.012);
      for(const x of [.153,.493]) {
        box(frame,steel,s*x,.335,z,.027,.047,.047,.004);
        tube(frame,alloy,'z',s*x,.33,q*.33,.007,.009,8);
      }
      box(shoes,steel,0,0,q*.319,.043,.037,.036,.005);
      tube(shoes,alloy,'z',0,0,q*.342,.012,.022);
      tube(shoes,grip,'z',0,0,q*.354,.007,.006,6);
      box(stay,alloy,-s*stayLength/2,0,q*.342,stayLength,.021,.009,.003);
      box(stay,steel,-s*stayLength/2,0,q*.347,stayLength-.079,.006,.0018);
      tube(hoop,steel,'z',0,-shin,q*.322,.016,.057);
      tube(hoop,alloy,'z',0,-shin,q*.352,.009,.006,6);
      tube(hoop,enamel,'y',0,-(drop-elbow)/2,z,.018,drop-elbow);
      tube(hoop,steel,'y',0,-.049,z,.024,.052);
      tube(hoop,accent,'y',0,-.077,z,.022,.011);
      tube(hoop,alloy,'y',0,-.101,z,.019,.034);
      tube(hoop,steel,'y',0,-shin,z,.022,.036);
      const bend=new T.TorusGeometry(elbow,.018,12,6,Math.PI/2);
      bend.rotateX(Math.PI).rotateY(-q*Math.PI/2);
      add(hoop,enamel,bend,0,-drop+elbow,q*rung);
      tube(hoop,grip,'z',0,-drop,q*.188,.03,.117);
      for(const dz of [-.044,-.022,0,.022,.044]) {
        tube(hoop,gripRidge,'z',0,-drop,q*(.188+dz),.032,.012);
      }
      tube(hoop,alloy,'z',0,-drop,q*.123,.021,.015);
    }
  }
  for (const [node, byFinish] of batches) for(const [material,parts] of byFinish) {
    const mesh=new T.Mesh(mergeGeometries(parts),material);
    mesh.name=node.name+' | '+material.name;
    node.add(mesh);
  }
  setState(root,false);
  return root;
}
