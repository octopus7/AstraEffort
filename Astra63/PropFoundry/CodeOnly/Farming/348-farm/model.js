// 전정 가위 | Open bypass secateurs, blade and tang dimensions in millimeters.
// The reference plane is the sliding joint of the two blades. The finished
// assembly lies flat on its back with its bounding footprint centered at y=0.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [-.65,1.93,1];

export function createProp() {
  const root=new THREE.Group();
  root.name='전정 가위';
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const C=c=>new THREE.Color(c);
  const tau=Math.PI*2;
  const materials=new Map();
  function mat(name,color,metalness,roughness) {
    const m=new THREE.MeshStandardMaterial({name,color,metalness,roughness,vertexColors:true,side:THREE.DoubleSide});
    materials.set(m,[]);
    return m;
  }
  const lacquer=mat('Vermilion lacquered beech',0xffffff,.03,.39);
  const steel=mat('Honed high carbon blade',0xffffff,.7,.32);
  const polished=mat('Freshly ground cutting edge',0xf5f8fa,.75,.19);
  const frame=mat('Blued steel tangs',0x445265,.62,.33);
  const dark=mat('Recessed fittings',0x24242b,.28,.52);
  const brass=mat('Turned honey brass',0xd89a45,.68,.33);
  const silver=mat('Nickel steel',0x9daeba,.7,.28);
  const aged=mat('Oxidized brass',0x77502d,.52,.46);
  function push(g,m) {
    if(g.index)g=g.toNonIndexed();
    if(!g.getAttribute('color'))g.setAttribute('color',new THREE.Float32BufferAttribute(
      new Float32Array(g.attributes.position.count*3).fill(1),3));
    materials.get(m).push(g);
  }
  function strip(rows,m,smooth=true) {
    const a=[],c=[],uv=[],idx=[];
    const n=rows[0].length;
    for(let i=0;i<rows.length;i++)for(let j=0;j<n;j++){
      const [p,h]=rows[i][j];
      a.push(p.x,p.y,p.z); c.push(h.r,h.g,h.b);
      uv.push(i/(rows.length-1),j/(n-1));
      if(i&&j){
        const k=i*n+j;
        idx.push(k-n-1,k-n,k,k-n-1,k,k-1);
      }
    }
    let g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(idx);
    if(!smooth)g=g.toNonIndexed();
    g.computeVertexNormals(); push(g,m);
  }
  function disc(m,x,y,z,r0,r1,h,n=32,tilt=0) {
    const g=new THREE.CylinderGeometry(r1,r0,h,n);
    g.rotateX(Math.PI/2); g.rotateZ(tilt); g.translate(x,y,z); push(g,m);
  }
  function washer(m,x,y,z,r,wire) {
    const g=new THREE.TorusGeometry(r,wire,7,32);
    g.translate(x,y,z);push(g,m);
  }
  function tube(m,points,r,n=7) {
    push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),Math.max(7,points.length-1),r,n,false),m);
  }
  function forged(m,outline,z0,z1,b=.7) {
    const shape=new THREE.Shape();
    shape.moveTo(outline[0][0],outline[0][1]);
    for(const v of outline.slice(1)){
      if(v.length===6)shape.bezierCurveTo(...v);
      else if(v.length===4)shape.quadraticCurveTo(...v);
      else shape.lineTo(...v);
    }
    shape.closePath();
    const g=new THREE.ExtrudeGeometry(shape,{depth:z1-z0-2*b,bevelEnabled:true,bevelThickness:b,
      bevelSize:b,bevelSegments:2,curveSegments:8});
    g.translate(0,0,z0+b); push(g,m);
  }

  // Two curved forgings pass one another at the flat, inner sliding surface.
  function jaw(upper) {
    const cubic=(a,b,c,d,t)=>a*(1-t)**3+3*b*t*(1-t)**2+3*c*t*t*(1-t)+d*t**3;
    const sign=upper?1:-1;
    const face=[], flank=[], back=[], rim=[], edge=[], grind=[];
    for(let i=0;i<=36;i++){
      const t=i/36;
      const x=upper?cubic(1,22,61,83,t):cubic(2,26,56,69,t);
      const spine=upper?cubic(13,32,48,30.5,t):cubic(-13,-25,-40,4,t);
      const cut=upper?cubic(2.2,11.4,8,30.25,t):cubic(.4,-4,-21,4.4,t);
      const height=(upper?4.45:5.9)*(1-.29*t-.57*t**9);
      const p=(u,k)=>V(x,THREE.MathUtils.lerp(spine,cut,u),sign*(.11+height*k));
      const stain=.79+.19*Math.sin(3.3*t)+.023*Math.cos(58*t);
      const bevel=upper?.745:.685;
      const color=(s)=>C(upper?0x96a6b0:0x677b89).multiplyScalar(stain*s);
      const width=.156+.032*Math.cos(t*11);
      face.push([[p(.068,.98),color(.74)],[p(width,1),color(.88)],
        [p(width+.072,1),color(1.18)],[p(.44,1),color(1.28)],
        [p(bevel-.045,1),color(1.14)],[p(bevel,.98),color(.98)]]);
      rim.push([[p(0,.05),color(.56)],[p(0,.78),color(.77)],[p(.068,.98),color(1.6)]]);
      flank.push([[p(bevel,.98),color(1.59)],[p(.936,.36),color(2.06)]]);
      edge.push([[p(.936,.36),C(0xe9edef)],[p(1,0),C(0xffffff)]]);
      back.push([[p(.832,0),color(1.26)],[p(.59,0),color(1.09)],
        [p(.15,0),color(.83)],[p(0,.05),color(.7)]]);
      grind.push([[p(1,0),color(2.4)],[p(.953,0),color(2.2)],[p(.832,0),color(1.63)]]);
    }
    for(const s of [face,flank,rim,back,grind])strip(s,steel);
    strip(edge,polished);
    for(const k of [0,36]){
      const loop=[...rim[k],...face[k].slice(1),flank[k][1],edge[k][1],...grind[k].slice(1),...back[k].slice(1)];
      const center=face[k][2][0].clone().lerp(back[k][1][0],.5);
      const geom=[],tex=[];
      for(let j=0;j<loop.length-1;j++){
        for(const p of [loop[j][0],loop[j+1][0],center]){
          geom.push(p.x,p.y,p.z); tex.push(p.y/18,p.z/5);
        }
      }
      const g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(geom,3));
      g.setAttribute('uv',new THREE.Float32BufferAttribute(tex,2));g.computeVertexNormals();push(g,silver);
    }
    // Uneven sharpening marks clustered close to the working edge.
    for(const [start,span,width] of [[.28,.05,.008],[.32,.19,.012],[.56,.11,.006],
      [.48,.075,.014],[.65,.19,.009],[.85,.034,.015],[.71,.042,.009]]){
      const rows=[];
      for(let i=0;i<=6;i++){
        const f=i/6,t=start+f*span;
        const x=upper?cubic(1,22,61,83,t):cubic(2,26,56,69,t);
        const spine=upper?cubic(13,32,48,30.5,t):cubic(-13,-25,-40,4,t);
        const cut=upper?cubic(2.2,11.4,8,30.25,t):cubic(.4,-4,-21,4.4,t);
        const h=4.45*(1-.29*t-.57*t**9);
        const u=.72-.17*f-.15*Math.sin(28*start)**2;
        const z=upper?.158+h:.172;
        const p=dir=>V(x,THREE.MathUtils.lerp(spine,cut,u+dir*width*(.03+Math.sin(Math.PI*f))),z);
        const c=C(width>.01?0xbdcbd0:0x758993);
        rows.push([[p(1),c],[p(-1),c]]);
      }
      strip(rows,steel);
    }
  }
  jaw(true); jaw(false);

  // The dark tangs fork away behind the pivot and bury their ends in the scales.
  forged(frame,[[-51,11],[-36,7,-27,5,-20,-1],[-12,-7,-7,-14,4,-13],
    [12,-9,14,-1,9,8],[6,16,-4,14.4,-12,15.5],[-28,17,-35,27,-46,28]],
    -5.83,-.25,1.04);
  forged(frame,[[-55,-32],[-34,-27,-21,-24,-12,-15],[-7,-12,6,-13,11,-7],
    [15,1,10,11,3,13],[-8,17,-14,7,-23,-2],[-29,-8,-38,-10,-52,-12]],
    .26,4.36,.93);
  // Pivot boss and rear adjusting nut.
  disc(frame,0,0,4.66,14.6,13.3,1.65,40);
  disc(dark,0,0,5.59,11.75,11.75,.37);
  disc(aged,0,0,5.98,11.27,11.27,.74);
  disc(brass,0,0,6.61,11.28,10.45,.73);
  washer(brass,0,0,6.89,9.96,.36);
  disc(dark,0,0,7.05,8.68,8.55,.45);
  disc(silver,0,0,8.0,8.26,8.26,1.6,6,.19);
  disc(silver,0,0,9.12,8.26,7.13,.65,6,.19);
  disc(frame,0,0,9.47,5.08,4.83,.35);
  disc(brass,0,0,9.76,4.04,3.74,.56);
  tube(dark,[V(-2.96,-1.54,9.92),V(2.96,1.54,9.92)],.48);
  disc(frame,0,0,-5.98,13.2,14.17,1.76,40);
  disc(brass,0,0,-7.2,10.5,11.49,1.25);
  disc(dark,0,0,-7.94,8.28,8.28,.52);
  disc(silver,0,0,-8.91,6.41,7.47,1.73);
  tube(dark,[V(5.72,-1.48,-9.62),V(-5.72,1.48,-9.62)],.69);
  washer(aged,0,0,-7.84,9.6,.27);
  // Thumb latch and its guide slot behind the main fastening.
  forged(dark,[[-31,10],[-18,5],[-15,8],[-25,16],[-31,15]],-.48,.58,.39);
  forged(brass,[[-30,9],[-19,6.5],[-14.7,9.3],[-26,16.5],[-30,15.6]],.6,2.65,.58);
  disc(aged,-27.8,12.4,3,4.97,4.97,1);
  disc(brass,-27.8,12.4,4,4.97,4.1,1.25);
  for(let j=-1;j<=1;j++)tube(aged,[V(-30.8,11.55+1.45*j,4.61),V(-25,13.1+1.45*j,4.61)],.236);
  disc(dark,-17.95,-6.3,4.6,3.47,3.47,.69);
  disc(brass,-17.95,-6.3,5.27,3.03,2.44,1.25);

  // Smooth elliptical scales. Sections follow the heel and finger scallops.
  // Their lacquer and fine longitudinal grain are varied in the vertex colors.
  const top=[
    [-30,16,8.1,6],[-35,18.6,10,7.1],[-41,21,10.6,8.3],[-54,25.6,10.44,8.7],
    [-67,30.2,10,8.56],[-86,34.85,10.4,8.77],[-104,36.7,10.33,8.87],
    [-119,36.3,9.9,8.35],[-132,33.6,8.9,7.15],[-139,30.1,7.25,6.36],
    [-142.2,29.6,5.3,4.94],[-143.8,29.66,2.9,2.7],[-144.22,29.66,.07,.06]];
  const bottom=[
    [-32,-16,7.87,6.4],[-37,-18.68,9.6,7.26],[-43,-21,10.15,8.13],
    [-51,-24.66,8.18,8.27],[-61,-27.53,8.55,8.62],[-74,-31.13,8.3,8.5],
    [-88,-34.42,8.91,8.65],[-104,-37.55,9.47,8.73],[-118,-41.2,9.98,8.76],
    [-128,-45.7,10.65,8.5],[-134.3,-49.1,9.47,7.84],[-138,-50.6,7.2,6.71],
    [-140,-50.9,4.36,4.27],[-140.8,-50.81,.07,.06]];
  function shapeGrip(set,sign) {
    const spline=new THREE.CatmullRomCurve3(set.map(([x,y,w])=>V(x,y,w)),false,'catmullrom',.43);
    const depth=new THREE.CatmullRomCurve3(set.map(([x,y,w,h])=>V(x,y,h)),false,'catmullrom',.43);
    const n=32;
    function row([x,y,w,h],t,wood=false) {
      const z=-sign*(1.25*(1-t)**3+.16);
      const section=[];
      for(let i=0;i<=n;i++){
        const a=tau*i/n;
        const arc=a+.14*Math.sin(t*5+a*3)+.065*Math.sin(t*17+sign);
        const f=k=>Math.sign(k)*Math.abs(k)**.84;
        const color=wood?C(sign>0?0xa32115:0x991e12).lerp(C(0xe94e1c),
          .36+.24*Math.sin(t*6+arc*2)+.195*Math.sin(13*arc+t*5)+.134*Math.cos(arc*7-3*t)):C(0xffffff);
        if(wood)color.multiplyScalar((.75+.31*Math.abs(Math.sin(a)))*(.75+.25*Math.min(1,t*6)));
        section.push([V(x,y+w*f(Math.cos(a)),z+h*f(Math.sin(a))),color]);
      }
      return section;
    }
    const rows=[];
    for(let i=0;i<=48;i++){
      const t=i/48, v=spline.getPoint(t), h=depth.getPoint(t).z;
      rows.push(row([v.x,v.y,v.z,h],t,true));
    }
    strip(rows,lacquer);
    // Ferrules have turned edges and a narrow, aged groove.
    const [x,y,w,h]=set[0];
    const band=(d,rad)=>row([x-d,y+d*.46*sign,w+rad,h+rad*.8],0);
    strip([band(-1.24,-3.27),band(-.32,.24),band(.23,.74),band(1.45,.97),
      band(4.3,2.18),band(5.9,2.65),band(6.8,2.29)],brass);
    strip([band(2.21,1.51),band(2.99,1.84)],aged);
    strip([band(6.3,2.6),band(7.67,2.67),band(8.1,1.42)],frame);

    function rivet(t,size,eye=false){
      const p=spline.getPoint(t);
      const z=-sign*(1.25*(1-t)**3+.16);
      const h=depth.getPoint(t).z;
      for(const s of [-1,1]) {
        disc(aged,p.x,p.y,z+s*(h-.75),size+.62,size+.62,2.34);
        disc(brass,p.x,p.y,z+s*(h+.29),size,size,.95);
        if(eye) {
          washer(brass,p.x,p.y,z+s*(h+.64),size-.35,.57);
          disc(dark,p.x,p.y,z+s*(h+.8),size-1.16,size-1.16,.28);
        }else{
          disc(silver,p.x,p.y,z+s*(h+.79),size*.47,size*.47,.35);
        }
      }
    }
    rivet(.235,2.89);rivet(sign>0?.638:.696,sign>0?2.9:3.46,sign<0);
  }
  shapeGrip(top,1);shapeGrip(bottom,-1);

  // Spring seats and a gradually barrelled return spring, nested inside the grip.
  function seat(y,a,b,h,m) {
    const g=new THREE.CylinderGeometry(a,b,h,22);
    g.translate(-54,y,0);push(g,m);
  }
  for(const s of [1,-1]){
    seat(15.55*s,6.5,6.5,6,frame);
    seat(12.86*s,6.87,6.87,1.87,brass);
    seat(11.74*s,4.26,4.26,3.51,dark);
  }
  const spring=[];
  for(let i=0;i<=112;i++){
    const t=i/112, a=t*tau*6.1, r=4.97+1.56*Math.sin(Math.PI*t);
    spring.push(V(-54+Math.cos(a)*r,-11.7+t*23.4,Math.sin(a)*r));
  }
  tube(silver,spring,1.16,9);

  for(const [m,parts] of materials) {
    if(!parts.length)continue;
    const g=mergeGeometries(parts,false);
    g.rotateX(-Math.PI*.5);g.scale(.001,.001,.001);
    const mesh=new THREE.Mesh(g,m);mesh.name=m.name;root.add(mesh);
  }
  const b=new THREE.Box3().setFromObject(root), center=b.getCenter(V(0,0,0));
  for(const m of root.children)m.geometry.translate(-center.x,-b.min.y,-center.z);
  return root;
}
