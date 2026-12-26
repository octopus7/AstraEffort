import * as THREE from 'three';

// 벽에 붙는 담쟁이판 • Hang the back at the wall plane Z=0. Bottom of the
// longest runner at Y=0. Adjacent curtains can overlap at a pitch of 1.85 m.
export const view = [.24, .135, 1];
const V = (x,y,z) => new THREE.Vector3(x,y,z);
const {sin, cos, PI} = Math;

// Painted venation follows the five primary lobes. The cutout is all geometry.
function veins() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 512;
  const p = canvas.getContext('2d');
  p.scale(400, 400);
  p.translate(.64, .2);
  const wash = p.createRadialGradient(.015, .055, 0, 0, .16, .87);
  wash.addColorStop(0,'#eee8ae');
  wash.addColorStop(.26,'#bfd3c6');
  wash.addColorStop(.6,'#c0d5d4');
  wash.addColorStop(1,'#f7fac3');
  p.fillStyle = wash;
  p.fillRect(-.64, -.2, 1.28, 1.28);
  function line(x,y,u,v,w,color) {
    const dx = v-y, dy = x-u;
    p.beginPath();
    p.moveTo(x+dx*w,y+dy*w);
    p.quadraticCurveTo((x+u)*.5+dx*w,(y+v)*.5+dy*w,u,v);
    p.lineTo(x-dx*w,y-dy*w);
    p.fillStyle = color;
    p.fill();
  }
  for (const [x,y] of [[-.36,-.09],[-.588,.317],[0,1],[.588,.317],[.36,-.09]]) {
    const k = y === 1 ? .018 : .029;
    line(0,0,x,y,k*1.95,'#597f4c46');
    line(0,0,x,y,k,'#ffffce');
    for (const s of [-1,1]) for (let i = 0; i < 4; i++) {
      const t = .19 + i * .156, length = .22 - i * .028;
      line(x*t,y*t, x*t+(x+y*s)*length, y*t+(y-x*s)*length,.036,'#fffeca9f');
    }
  }
  for (let i = 1; i <= 400; i++) {
    const x = sin(i*4.13)*.57, y = cos(i*11.31)*.57 + .43;
    line(x,y,x+.032*sin(i),y+.07*cos(i*3),.08, i%3?'#5c86501a':'#f6ffca39');
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function createProp() {
  const root = new THREE.Group();
  root.name = '벽에 붙는 담쟁이판';
  let seed = 3725;
  const rand = () => ((seed = Math.imul(seed,1664525)+1013904223 >>> 0)/4294967296);
  const between = (a,b) => a + (b-a)*rand();
  const color = hex => new THREE.Color(hex);
  function batch(name,side,map=null) {
    const pos=[], rgb=[], uv=[], ids=[];
    function vertex(p,c,u,v) {
      pos.push(p.x,p.y,p.z); rgb.push(c.r,c.g,c.b); uv.push(u,v);
      return pos.length/3-1;
    }
    function finish() {
      const g = new THREE.BufferGeometry();
      for (const [k,vs,item] of [['position',pos,3],['color',rgb,3],['uv',uv,2]])
        g.setAttribute(k,new THREE.Float32BufferAttribute(vs,item));
      g.setIndex(ids);
      g.computeVertexNormals();
      const mat = new THREE.MeshStandardMaterial({name,vertexColors:true,map,side,roughness:map ? .75 : .83});
      const mesh = new THREE.Mesh(g,mat);
      mesh.name = name;
      root.add(mesh);
    }
    return {vertex,ids,finish};
  }
  const ivy = batch('English ivy • painted leaf veins', THREE.DoubleSide, veins());
  const vine = batch('Trailing stems • cinnamon bark and young shoots', THREE.FrontSide);
  // Tapered runners also act as standoffs between overlapping leaves.
  function stem(pts,r1,r2,c1,c2,count,sides) {
    const curve = new THREE.CatmullRomCurve3(pts);
    const frame = curve.computeFrenetFrames(count,false);
    for(let i=0;i<=count;i++) {
      const t = i/count, p = curve.getPointAt(t);
      const r = r1+(r2-r1)*t;
      for(let j=0;j<sides;j++) {
        const a=2*PI*j/sides;
        const q=p.clone().addScaledVector(frame.normals[i],r*cos(a)).addScaledVector(frame.binormals[i],r*sin(a));
        const k=vine.vertex(q,c1.clone().lerp(c2,t).multiplyScalar(.94+.1*sin(a)),j/sides,t);
        if(i) {
          const n = k+(j===0?sides:0)-1;
          vine.ids.push(n-sides,k-sides,n,n,k-sides,k);
        }
      }
    }
    return curve;
  }
  const blade = [
    [0,0,.01],[-.15,-.091,.12],[-.36,-.09,.17],[-.333,.142,.065],
    [-.588,.317,.144],[-.416,.426,.089],[-.244,.443,.022],
    [-.186,.71,.048],[0,1,.17],[.186,.71,.048],[.244,.443,.022],
    [.416,.426,.089],[.588,.317,.144],[.333,.142,.065],[.36,-.09,.17],[.15,-.091,.12]
  ];
  const twig = color('#91a646');
  function leaf(p,span,angle,paint,depth) {
    const bend=between(-.44,.44);
    const forward=between(-.22,.37);
    const right = V(cos(angle),sin(angle),0);
    const axis = V(sin(angle),-cos(angle),0);
    const width = between(.82,1.07);
    const q = p.clone().addScaledVector(axis,.24*span);
    q.z += depth;
    stem([p,p.clone().lerp(q,.46).addScaledVector(right,.013),q],.0025,.0016,twig,paint,2,3);
    const center = q.clone().addScaledVector(axis,.236*span);
    center.z += forward*span*.236;
    const mid = ivy.vertex(center,paint.clone().multiplyScalar(1.14),.5,1-.436/1.28);
    const flex = between(.57,1.22);
    const tip = between(-.6,.57);
    for(let j=0;j<blade.length;j++) {
      const [x,y,z] = blade[j];
      const point=q.clone().addScaledVector(right,x*span*width).addScaledVector(axis,y*span);
      point.z += span*(z*flex+x*bend+forward*y+tip*y*y*.32);
      const value=(1.04+x*.19+y*.19-.27*(j===0)+between(-.09,.06));
      const v=ivy.vertex(point,paint.clone().multiplyScalar(value),.5+x/1.28,1-(y+.2)/1.28);
      if(j) ivy.ids.push(mid,v-1,v);
    }
    ivy.ids.push(mid,mid+blade.length,mid+1);
  }
  const bark=color('#835126'), newBark=color('#8a9138');
  // Cross-running old growth, with a loose bundle of stems along the top.
  for (let i=0;i<3;i++) {
    const pts=[];
    for(let j=0;j<=10;j++) pts.push(V(-.97+.194*j,1.843+.08*sin(j*1.37+i*1.75)-i*.082,.021+.008*i));
    stem(pts,.012,.003,bark,newBark,24,5);
  }
  // Each line describes a principal shoot: attachment, end, droop, depth,
  // meander, color of mature growth. Varying lengths open windows in the fringe.
  const starts = [
    [-.92,-.96,.83,0,.044,'#4e8845'],[-.79,-.66,.46,1,.079,'#58933d'],
    [-.62,-.79,.73,0,.082,'#408445'],[-.47,-.32,.95,1,.079,'#46843d'],
    [-.34,-.51,1.06,0,.051,'#347746'],[-.17,-.1,.69,0,.087,'#36774b'],
    [.01,-.24,.34,1,.079,'#488a3f'],[.16,.22,.92,0,.107,'#34794e'],
    [.29,.46,.21,0,.084,'#39894a'],[.42,.28,.43,1,.091,'#52913e'],
    [.56,.72,.82,0,.057,'#398445'],[.71,.55,1.09,1,.069,'#5d9938'],
    [.84,.91,.54,0,.062,'#368449'],[.95,.96,1.13,1,.067,'#639538']
  ];
  function sprig(x,end,bottom,tier,wave,tint,index) {
    const top=1.91+between(-.05,.055);
    const phase=between(0,2*PI);
    const pts=[];
    for(let j=0;j<=10;j++) {
      const t=j/10;
      pts.push(V(x+(end-x)*t+wave*sin(phase+10*t),top-(top-bottom)*t,
        .041+tier*.054+.013*sin(phase+t*11)+.014*t));
    }
    const branch=stem(pts,.009,.0028,bark,newBark,22,5);
    const count=Math.round((top-bottom)*12.1)+2;
    const leafColor=color(tint);
    const lime=color(index%4===0?'#caca42':'#9fc442');
    const turn=rand()<.5?1:-1;
    const oldSeed=seed;
    for(let k=0;k<3;k++) {
      const p=branch.getPointAt(k*.052);
      leaf(p,between(.152,.202),between(.02,1.34)*(k===0?-turn:turn),
        leafColor.clone().lerp(lime,k===1?.23:.037).multiplyScalar(between(.65,1.19)),.04+rand()*.102);
    }
    seed=oldSeed;
    for(let j=0;j<=count;j++) {
      const t=j/count;
      const p=branch.getPointAt(t);
      const side=j%2===0?turn:-turn;
      let direction=j<2?between(1.4,2.73):between(.39,1.48);
      if(j===count) direction=between(.05,.32);
      const size=between(.17,.221)*(1-.48*Math.pow(t,3))*(j<2?.87:1);
      const shade=leafColor.clone().lerp(lime,Math.min(.97,.68*Math.pow(t,6)+.22*rand()**2+(j<3?.13:0)));
      shade.multiplyScalar(between(.77,1.24)*(tier?1.15:.72));
      leaf(p,size,side*direction,shade,between(.036,.083));
      if(j%6===2 && j<count-1) {
        const bud=p.clone().add(V(-side*between(.124,.183),-.07,between(.013,.046)));
        stem([p,p.clone().lerp(bud,.5).add(V(0,.038,.014)),bud],.004,.0019,bark,twig,5,4);
        leaf(bud,size*.71,-side*1.01,shade.clone().lerp(lime,.29),.05);
        leaf(bud,size*.52,side*.13,shade.clone().lerp(lime,.32),.052);
      }
    }
    // Bare young searching tendrils curl past the leaves.
    if(index%3!==0) {
      const p=branch.getPointAt(.75);
      const curl=[p,p.clone().add(V(.114*turn,-.057,.02))];
      for(let j=0;j<=10;j++) {
        const a=PI*.203*j, r=.069-j*.0053;
        curl.push(p.clone().add(V((.117+r*sin(a))*turn,-.17+r*cos(a),.036)));
      }
      stem(curl,.0035,.001,bark,twig,21,4);
    }
  }
  starts.forEach((args,i)=>sprig(...args,i));
  vine.finish();
  ivy.finish();
  const bounds=new THREE.Box3().setFromObject(root);
  for (const m of root.children) {
    m.geometry.translate(-(bounds.max.x+bounds.min.x)/2,-bounds.min.y,-bounds.min.z);
  }
  return root;
}
