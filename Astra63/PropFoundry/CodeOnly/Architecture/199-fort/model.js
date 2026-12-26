import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// 성벽 깃대 받침 · centre on a 1 m deep wall walk. Seating face y = 0.
// The 0.84 m ashlar leaves 80 mm to each edge. Bore accepts a 160 mm mast.
// Face the captive locking pin (+Z) toward the accessible side of the wall.
export const view = [.59, .65, 1];
const V=THREE.Vector3, C=THREE.Color, pi=Math.PI, tau=pi*2;

export function createProp() {
  const group=new THREE.Group();
  group.name='성벽 깃대 받침';
  const parts=new Map();
  function material(name,roughness,metalness=0) {
    const m=new THREE.MeshStandardMaterial({name,vertexColors:true,roughness,metalness});
    parts.set(m,[]); return m;
  }
  const stone=material('Dressed warm limestone',.91);
  const iron=material('Gunmetal blue forged iron',.49,.66);
  const brass=material('Weathered yellow brass',.39,.69);
  const dark=material('Oxide in seams and socket',.86,.24);

  function add(m,g,paint,x=0,y=0,z=0,rotY=0,rotX=0) {
    g.rotateX(rotX).rotateY(rotY).translate(x,y,z);
    const pos=g.attributes.position, col=[];
    for(let i=0;i<pos.count;i++){
      const v=new V().fromBufferAttribute(pos,i);
      const noise=.042*Math.cos(26*v.x+17*v.y+19*v.z)+.023*Math.sin(57*v.x-41*v.z);
      const color=typeof paint==='function'?paint(v):new C(paint);
      color.multiplyScalar(1+noise);
      col.push(color.r,color.g,color.b);
    }
    g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
    parts.get(m).push(g.index?g.toNonIndexed():g);
  }
  function turn(m,profile,paint,x=0,y=0,z=0,n=32,rotX=0,rotY=0) {
    const g=new THREE.LatheGeometry(profile.map(([r,h])=>new THREE.Vector2(r,h)),n);
    add(m,g,paint,x,y,z,rotY,rotX);
  }
  function bead(m,r1,r2,y0,y1,b,paint,x=0,z=0,n=32) {
    turn(m,[[r1,y0],[r2-b,y0],[r2,y0+b],[r2,y1-b],[r2-b,y1],[r1,y1],[r1,y0]],
      paint,x,0,z,n);
  }
  function slab(shape,depth,bevel) {
    const g=new THREE.ExtrudeGeometry(shape,{depth:depth-2*bevel,bevelEnabled:true,
      bevelOffset:-bevel,bevelSize:bevel,bevelThickness:bevel,bevelSegments:2,
      curveSegments:7,steps:1});
    return g.translate(0,0,-depth*.5+bevel);
  }
  function octagon(side,cut) {
    const s=new THREE.Shape();
    for(let k=0;k<4;k++) {
      const a=pi*k/2,cos=Math.round(Math.cos(a)),sin=Math.round(Math.sin(a));
      for(const x of [-side+cut,side-cut])
        s[k===0&&x<0?'moveTo':'lineTo'](x*cos+side*sin,x*sin-side*cos);
    }
    s.closePath();
    return s;
  }

  // Five rings through the ashlar cut. Each perimeter sample can chip
  // independently at the rim without varying the level top seating face.
  function ashlar(half,bottom,top,chamfer,corner,seed,tint) {
    const p=[],uv=[],colors=[],idx=[];
    const rows=[[chamfer*.62,bottom,.68],[0,bottom+chamfer*.62,.84],
      [0,top-chamfer,1],[chamfer*.24,top-chamfer*.47,1.07],[chamfer,top,1.12]];
    const rand=i=>.5+.5*Math.sin(i*53.17+seed)*Math.cos(i*16.3+seed*4);
    const points=[-1,-.84,-.77,-.71,-.48,-.18,-.106,.19,.35,.386,.47,.74,.92,1];
    const count=points.length*4;
    for(let j=0;j<rows.length;j++){
      for(let k=0;k<4;k++){
        const a=k*pi*.5,s=Math.sin(a),q=Math.cos(a);
        for(let i=0;i<points.length;i++) {
          const o=k*points.length+i;
          const cut=(i===2||i===9||i===0||i===13)?rand(o*3+1):0;
          const [inset,y,gain]=rows[j];
          const z=half-inset-cut*[0,0,.003,.015,.021][j]-(rand(o)-.5)*.0035;
          const x=points[i]*(half-corner-inset*.38);
          const h=y-cut*[0,0,.027,.010,0][j];
          p.push(x*q+z*s,h,z*q-x*s);
          uv.push(o/count,(y-bottom)/(top-bottom));
          const c=new C(tint).lerp(new C(0xb1a992),rand(o)*.72)
            .multiplyScalar(gain*(1-.12*cut+.12*(rand(o*8)-.5)));
          colors.push(...c.toArray());
          if(j){
            const u=(j-1)*count+o,v=(j-1)*count+(o+1)%count;
            idx.push(u,v,u+count, v,v+count,u+count);
          }
        }
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    g.setIndex(idx);
    g.computeVertexNormals();
    parts.get(stone).push(g.toNonIndexed());
    for(const [j,y,gain] of [[0,bottom,.64],[4,top,1.02]]) {
      const data=[],tex=[];
      for(let k=0;k<count;k++){
        const a=3*(j*count+k),b=3*(j*count+(k+1)%count);
        for(const i of j===0?[b,a]:[a,b]) {
          data.push(p[i],y,p[i+2]); tex.push(.5+p[i],.5+p[i+2]);
        }
        data.push(0,y,0); tex.push(.5,.5);
      }
      const cap=new THREE.BufferGeometry();
      cap.setAttribute('position',new THREE.Float32BufferAttribute(data,3));
      cap.setAttribute('uv',new THREE.Float32BufferAttribute(tex,2));
      cap.computeVertexNormals();
      add(stone,cap,v=>new C(tint).multiplyScalar(gain*(.68+.56*Math.hypot(v.x,v.z))));
    }
  }
  ashlar(.419,0,.167,.035,.054,9,0x928e82);
  add(dark,slab(octagon(.365,.065),.015,.003),0x443d34,0,.168,0,0,-pi/2);
  ashlar(.375,.174,.245,.021,.059,38,0xaaa594);
  add(iron,slab(octagon(.326,.094),.037,.008),v=>
    new C(v.y<.256?0x2d363d:0x53606a),0,.262,0,0,-pi/2);

  // Cast foot, tapered sleeve and a fully recessed socket.
  bead(dark,0,.245,.277,.294,.004,0x222b31);
  bead(iron,.11,.235,.287,.328,.009,0x4f606b);
  turn(iron,[[.085,.31],[.202,.31],[.202,.32],[.188,.329],[.182,.344],
    [.168,.353],[.158,.372],[.145,.435],[.141,.536],[.146,.583],
    [.157,.596],[.158,.7],[.148,.713],[.091,.713],[.085,.705],[.085,.31]],
    v=>new C(0x304353).lerp(new C(0x617486),Math.max(0,(v.y-.33)/.4)));
  turn(dark,[[0,.305],[.086,.305],[.086,.67],[.083,.676],[.083,.322],[0,.322]],v=>
    new C(0x141d22).lerp(new C(0x445460),Math.pow(Math.max(0,(v.y-.31)/.38),3)));
  bead(brass,.171,.192,.334,.351,.004,0xb77c39);
  bead(iron,.132,.163,.56,.59,.005,0x273543);
  bead(brass,.142,.172,.58,.597,.004,0xc1853c);
  bead(iron,.14,.173,.596,.68,.007,0x435365);
  bead(dark,.145,.174,.665,.68,.003,0x282d2d);
  bead(brass,.087,.186,.676,.723,.009,v=>
    new C(v.y>.712?0xe6ae5d:v.y<.689?0x95612d:0xc68840));
  bead(iron,.084,.121,.708,.729,.005,0x73818b);

  // Four buttresses are cast into the shoe. Leave a flat space between
  // them for the through-pin and its pull ring.
  const rib=new THREE.Shape();
  rib.moveTo(.121,.301);
  rib.lineTo(.25,.301);
  rib.lineTo(.25,.328);
  rib.bezierCurveTo(.219,.351,.189,.427,.177,.504);
  rib.lineTo(.17,.557); rib.lineTo(.159,.577); rib.lineTo(.121,.577);
  rib.closePath();
  for(let i=0;i<4;i++) {
    const a=i*pi/2+pi*.25;
    add(iron,slab(rib,.062,.008),v=>
      new C(0x425361).lerp(new C(0x778592),Math.max(0,(v.y-.34)*2.5)),0,0,0,a);
    const x=.312*Math.cos(a),z=-.312*Math.sin(a);
    bead(dark,0,.053,.278,.29,.002,0x343431,x,z,16);
    bead(brass,0,.047,.287,.301,.003,0xad7135,x,z,16);
    turn(iron,[[0,0],[.033,0],[.037,.004],[.037,.029],[.031,.034],[0,.034]],
      0x62717e,x,.3,z,6,0,a*.68);
    bead(dark,0,.014,.333,.337,.001,0x37424a,x,z,12);
    bead(iron,0,.012,.336,.343,.002,0x8393a1,x,z,12);
  }
  for(let i=0;i<12;i++){
    const a=i*tau/12;
    const g=new THREE.SphereGeometry(.014,10,6).scale(1,1,.62);
    add(brass,g,0xcf9049,.174*Math.sin(a),.63,.174*Math.cos(a),a);
  }

  // Bronze bushes on both sides and a captive iron shank.
  for(const dir of [0,pi]){
    const z=Math.cos(dir);
    turn(dark,[[0,0],[.059,0],[.059,.023],[.052,.028],[0,.028]],
      0x222a30,0,.481,.13*z,16,pi*.5,dir);
    turn(brass,[[0,0],[.049,0],[.054,.005],[.054,.024],[.045,.032],[0,.032]],
      0xc48a46,0,.481,.15*z,8,pi*.5,dir);
    turn(iron,[[0,0],[.035,0],[.035,.013],[.03,.017],[0,.017]],
      0x45535e,0,.481,.18*z,16,pi*.5,dir);
  }
  const eye=new THREE.TorusGeometry(.071,.011,9,32);
  eye.scale(.89,1,1);
  add(brass,eye,0xe0a054,0,.414,.224,.025,-.14);
  turn(iron,[[0,0],[.027,0],[.027,.036],[.032,.04],[.032,.055],[.022,.064],[0,.064]],
    0x677988,0,.482,.187,16,pi*.5);
  turn(brass,[[0,0],[.014,0],[.014,.004],[.009,.007],[0,.007]],0xe4a85b,
    0,.482,.25,10,pi*.5);

  for(const [mat,geos] of parts){
    const geo=mergeGeometries(geos);
    const mesh=new THREE.Mesh(geo,mat);
    mesh.name=mat.name;
    group.add(mesh);
  }
  return group;
}
