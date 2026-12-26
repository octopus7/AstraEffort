import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// 접시 건조대 · folding oiled beech rack and matching slipware.
export const view = [1.18, .61, 1];
const { sin, cos, PI } = Math;
const V = (x,y,z) => new T.Vector3(x,y,z);
const C = s => new T.Color(s);

export function createProp() {
  const root = new T.Group();
  root.name = '접시 건조대';
  const parts = new Map();
  function finish(name, roughness, metalness = 0) {
    const mat = new T.MeshStandardMaterial({name, vertexColors:true, roughness, metalness});
    parts.set(mat, []);
    return mat;
  }
  const wood = finish('Oil rubbed beech', .59);
  const ware = finish('Honey white stoneware and coloured slip', .27);
  const brass = finish('Turned brass hinge pins', .34, .72);
  const biscuit = finish('Unglazed clay foot rings', .82);
  const paint = finish('Hand brushed myrtle sprigs', .31);
  const gold = 0xe5a746, tea = 0x1c817e, pearl = 0xffebc5, red = 0xbe5030;
  function part(g, mat, tint, at, rot = new T.Euler()) {
    if (tint !== null) {
      const a = g.attributes.position, rgb = [], c = C(tint);
      for (let i=0; i<a.count; i++) {
        const x=a.getX(i), y=a.getY(i), z=a.getZ(i);
        const s=1+.06*sin(x*17+y*25+z*38)+.04*sin(y*112-z*51);
        rgb.push(c.r*s,c.g*s,c.b*s);
      }
      g.setAttribute('color', new T.Float32BufferAttribute(rgb,3));
    }
    g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(rot)).translate(...at);
    parts.get(mat).push(g.index ? g.toNonIndexed() : g);
  }
  function plank(dims, at, color, rx=0, bevel=.0025, grain=false) {
    const rot = new T.Euler(rx,0,0);
    part(new RoundedBoxGeometry(...dims,1,bevel), wood,color,at,rot);
    if (!grain) return;
    const [w,h,d] = dims;
    for(let j=0; j<4; j++) {
      const trace = [], a = w*(.18+.27*sin(j*6.8+at[1]*512+j*j));
      const b = w*(.25+.15*cos(j+at[2]*93));
      const z = d*.501, shade = C(color).multiplyScalar(j%2 ? .66:1.36);
      for(let i=0; i<=9; i++) {
        const t=i/9, x=(t-.5)*b+a*.69;
        const y=h*((j-1.5)*.165+.046*sin(t*6+j*5)+.017*cos(t*12));
        for(const side of [-1,1]) trace.push(x,y+side*.00053*sin(t*PI),z);
      }
      const geo=new T.PlaneGeometry(1,1,1,9);
      geo.setAttribute('position',new T.Float32BufferAttribute(trace,3));
      part(geo,wood,shade,at,rot);
    }
  }
  function pin(x,y,z,side,size=1) {
    for(const [offset,r,depth,color] of [[0,.010,.0025,0x754323],[.0016,.008,.0029,0xca8436],[.0037,.0046,.0032,0xf8ce73]]) {
      part(new T.CylinderGeometry(.92*r*size, r*size, depth, 12),brass,color,
        [x+side*offset,y,z],new T.Euler(0,0,-side*PI/2));
    }
  }
  // Both sets of crossed legs fold around one continuous axle.
  const slope = .875, legH=.024, legZ=.272;
  const legY=legZ*slope, wide=Math.hypot(legY,legZ);
  const start=.5*(legZ*legH/wide+legY*.023/wide)-.001;
  const hub=start+slope*.148;
  for(const side of [-1,1]) {
    for(const s of [-1,1]) {
      const x=side*(s>0 ? .239:.218);
      plank([.02,legH,wide],[x,start+legY*.5,s*.012],s>0 ? 0xc27a3b:0xa75b2e,s*Math.atan(slope));
      // Long growth lines on the outside of each cheek.
      for(let k=0;k<3;k++){
        const points=[];
        for(let t=0;t<7;t++) points.push(V(side*.01003,.0045*(k-1)+.0007*sin(t+k),-.147+.04*t+.025*k));
        part(new T.TubeGeometry(new T.CatmullRomCurve3(points),9,.00040,3),wood,
          k===1 ? 0xe2934a:0x95502a,[x,start+legY*.5,s*.012],new T.Euler(s*Math.atan(slope),0,0));
      }
    }
    pin(side*.249,hub,0,side);
    pin(side*.249,hub-.875*.123,.123,side,.68);
    pin(side*.249,hub+.875*.108,-.108,side,.68);
    pin(side*.228,hub+.875*.108,.108,side,.68);
    // Short lower brackets and their tenons.
    plank([.023,.021,.140],[side*.218,.066,.129],0xaa5f30);
    pin(side*.228,.066,.176,side,.68);
  }
  part(new T.CylinderGeometry(.009,.009,.447,16),wood,0x824321,[0,hub,0],new T.Euler(0,0,PI/2));
  for (const s of [-1,1]) {
    for (const z of [.031,.076,.111]) {
      plank([s>0?.429:.469,.015,z===.076 ? .037:.02],[0,hub+slope*z,s*z],
        z===.111 ? 0xae5b28:0xc97934,-s*Math.atan(slope),.0026,true);
    }
    for(let i=0;i<=6;i++) {
      plank([.014,.013,.143],[-.198+i*.066,hub+.875*.064+.018,s*.064],
        i%2 ? 0xda8e48:0xcc7939,-s*Math.atan(slope),.0031);
    }
  }
  for(let i=0; i<4; i++) plank([.428,.012,.025],[0,.081,.082+.029*i],i%2?0xbd6d36:0xda8b44,0,.002,true);
  plank([.429,.026,.013],[0,.083,.192],0xab5a2a,0,.0025,true);
  for (const x of [-.19,.19]) {
    part(new T.CylinderGeometry(.004,.0045,.0025,12),wood,0x703419,[x,.083,.198],new T.Euler(PI/2,0,0));
  }
  plank([.429,.017,.011],[0,.082,.062],0x9a4e28);

  // A continuous lathed section. Ring colours place the glaze bands on the curved lip.
  function throwPot(rows,n,at,rot,m=ware) {
    const path=rows.map(([r,h])=>new T.Vector2(r,h));
    const g=new T.LatheGeometry(path,n),rgb=[];
    for(let j=0;j<=n;j++) {
      const a=j/n*2*PI;
      for(const [r,h,tint] of rows) {
        const c=C(tint).multiplyScalar(1+.025*sin(a*5+h*120)+.028*cos(a*2-r*51));
        rgb.push(c.r,c.g,c.b);
      }
    }
    g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    part(g,m,null,at,rot);
  }
  function sprig(at,rot,scale,accent) {
    const pos=(x,z)=>V(x*scale,-.006*scale+.0002,z*scale).applyEuler(rot).add(V(...at)).toArray();
    const path=t=>V(-.028+.056*t,0,-.022+.055*t-.016*sin(t*PI));
    const stem=new T.CatmullRomCurve3([0,.25,.5,.75,1].map(path));
    part(new T.TubeGeometry(stem,12,.0011,4).scale(scale,scale,scale),paint,0x205654,pos(0,0),rot);
    for(let i=0;i<6;i++) {
      const t=.19+i*.127,p=path(t),a= i%2 ? -.65-i*.083:1.6+i*.13;
      const len=(.025-.0012*i)*scale;
      const leaf=new T.SphereGeometry(1,9,5).scale(len/2,.00038,len*.164).rotateY(-a);
      part(leaf,paint,i%3?0x23766e:0x499484,
        pos(p.x+.46*len*cos(a)/scale,p.z+.46*len*sin(a)/scale),rot);
    }
    for(const [x,z] of [[.032,.031],[.023,.036],[.036,.021]]) {
      part(new T.SphereGeometry(1,10,5).scale(.0047*scale,.0006,.0047*scale),paint,accent,pos(x,z),rot);
    }
  }
  for(let i=0; i<6; i++) {
    const r=i<4 ? .118:.094, scale=r/.118, trim=i===1||i===4?red:tea;
    const at=[-.165+.066*i,hub+.010+1.33*r,0], rot=new T.Euler(0,0,-PI/2+.092);
    const off=0xe0b47d;
    const rows=[
      [0,-.012,pearl],[.047,-.012,pearl],[.050,-.013,off],[.051,-.017,off],[.056,-.017,off],
      [.058,-.012,pearl],[.075,-.009,pearl],[.097,-.001,pearl],[.11,.006,pearl],
      [.113,.007,pearl],[.1138,.0075,trim],[.117,.009,trim],[.118,.0118,trim],[.117,.014,trim],
      [.115,.015,trim],[.112,.0147,trim],[.1115,.0146,pearl],[.108,.014,pearl],
      [.1073,.0138,gold],[.105,.0132,gold],[.1044,.013,pearl],[.101,.012,pearl],
      [.094,.0088,pearl],[.086,.0035,pearl],[.081,.0007,pearl],
      [.0805,.00047,trim],[.079,-.0002,trim],[.0785,-.0004,pearl],
      [.071,-.0036,pearl],[.064,-.0055,pearl],[.055,-.006,pearl],[0,-.006,pearl]
    ];
    throwPot(rows.map(([x,y,c])=>[x*scale,y*scale,c]),44,at,rot);
    if(i===5) sprig(at,new T.Euler(0,PI,rot.z,'ZYX'),scale,red);
  }
  // Downturned cups. The exposed clay rings and the rolled, pale lips catch the light.
  for(let i=0;i<3;i++) {
    const at=[-.155+i*.134,.087,.128], rot=new T.Euler(0,.21+i*.08,0);
    const glaze=[tea,0xe7a13b,0x288a88][i],dark=[0x17564e,0xb74b28,0x165766][i];
    throwPot([
      [0,.068,pearl],[.024,.068,pearl],[.029,.064,pearl],[.034,.032,pearl],
      [.036,.002,pearl],[.038,0,pearl],[.040,.001,pearl],[.041,.004,pearl],
      [.041,.005,dark],[.041,.009,dark],[.041,.0096,glaze],[.040,.014,glaze],
      [.040,.015,pearl],[.040,.017,pearl],[.040,.018,glaze],
      [.038,.052,glaze],[.035,.067,glaze],[.032,.072,glaze],[.026,.074,glaze],
      [.023,.074,pearl],[0,.074,pearl]],30,at,rot);
    throwPot([[.021,.073,pearl],[.025,.074,pearl],[.024,.078,0xe9bf90],
      [.021,.078,0xe9bf90],[.020,.073,pearl]],24,at,rot,biscuit);
    const handle=new T.CatmullRomCurve3([[.036,.015],[.053,.014],[.063,.022],[.064,.036],[.054,.051],[.034,.059]].map(([x,y])=>V(x,y,0)));
    part(new T.TubeGeometry(handle,16,.0058,8),ware,glaze,at,rot);
  }
  for(const [mat,pieces] of parts) {
    const g=mergeGeometries(pieces).translate(0,0,-.022);
    const mesh=new T.Mesh(g,mat);
    mesh.name=mat.name;
    root.add(mesh);
  }
  return root;
}
