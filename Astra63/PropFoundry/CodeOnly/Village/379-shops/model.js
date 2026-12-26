import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

// 여관 간판. Both sides of the hanging board face the street (+Z and -Z).
// Place the flat end of the bracket (-X) against a wall, above head height.
export const view = [0.31,0.18,1];

export function createProp() {
  const out = new THREE.Group();
  out.name = '여관 간판';
  const {PI,cos,sin}=Math;
  const vec=(x,y,z=0)=>new THREE.Vector3(x,y,z);
  const rgb=(hex)=>new THREE.Color(hex);
  let seed=379;
  const rnd=()=>(seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296;
  // Grain is shared by the painted board and the carved oak edging.
  const N=256, bytes=new Uint8Array(N*N*4);
  for(let y=0;y<N;y++) for(let x=0;x<N;x++) {
    const u=x/N*2*PI,v=y/N*2*PI;
    const line=v*38+sin(u+v)*1.6+sin(u*3-v*2)*0.7+sin(u*2+v*7)*0.45;
    const curl=sin(line)+0.35*sin(line*2)+0.23*cos(line*3+v*9);
    const w=220+curl*12+9*sin(v*8+cos(2*u))+14*(rnd()-0.5)-Math.max(0,cos(line)-0.88)*159;
    const i=(x+y*N)*4;
    bytes[i]=w;bytes[i+1]=w;bytes[i+2]=w;bytes[i+3]=255;
  }
  const map=new THREE.DataTexture(bytes,N,N);
  map.wrapS=map.wrapT=THREE.RepeatWrapping;
  map.minFilter=THREE.LinearMipmapLinearFilter;
  map.magFilter=THREE.LinearFilter;map.generateMipmaps=true;map.needsUpdate=true;

  function layer(name,roughness,metalness,texture=null) {
    const pos=[],normal=[],col=[],uv=[];
    function add(geom,hex,both=false) {
      const src = geom.index?geom.toNonIndexed():geom;
      const {position:p,normal:n}=src.attributes;
      for(let side=0;side<=(both?1:0);side++) {
        const sign=side===0?1:-1;
        for(let i=0;i<p.count;i++) {
          const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
          pos.push(sign*x,y,sign*z);
          normal.push(sign*n.getX(i),n.getY(i),sign*n.getZ(i));
          const c=rgb(hex);
          const k=0.91+0.10*sin(8*x+5*y+10*z)+0.16*n.getY(i)+0.06*sin(x*22-y*12);
          c.multiplyScalar(k);
          col.push(c.r,c.g,c.b);
          uv.push(0.73*x+0.13*z,1.04*y+0.28*z);
        }
      }
      if(src!==geom) src.dispose();
      geom.dispose();
    }
    function finish() {
      const g=new THREE.BufferGeometry();
      for(const [key,ar,size] of [['position',pos,3],['normal',normal,3],['color',col,3],['uv',uv,2]])
        g.setAttribute(key,new THREE.Float32BufferAttribute(ar,size));
      const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness,metalness,map:texture});
      mat.name=name;
      const mesh=new THREE.Mesh(g,mat);mesh.name=name;
      out.add(mesh);
    }
    return {add,finish};
  }
  const wood=layer('Quartersawn oak and blue-green milk paint',0.79,0,map);
  const iron=layer('Hammered blue-black wrought iron',0.55,0.58);
  const gold=layer('Aged brass fittings and beading',0.44,0.57);
  const paint=layer('Carved and gilded inn pictogram',0.64,0.06);
  const dark=0x394455, edge=0x525d69, brass=0xce9544, light=0xffce68;
  function box(dst,c,x,y,z,w,h,d,r=0.006,both=false) {
    dst.add(new RoundedBoxGeometry(w,h,d,1,r).translate(x,y,z),c,both);
  }
  function sphere(dst,c,x,y,z,w,h,d,both=false) {
    dst.add(new THREE.SphereGeometry(1,10,6).scale(w,h,d).translate(x,y,z),c,both);
  }
  function bolt(dst,c,x,y,z,r,side=false,both=false) {
    const g=new THREE.CylinderGeometry(r*0.76,r,r*0.62,8);
    if(side) g.rotateZ(-PI/2);
    else g.rotateX(PI/2);
    dst.add(g.translate(x,y,z),c,both);
  }
  const prism=(shape,z,depth,bevel)=>{
    const geom=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelThickness:bevel,
      bevelSize:bevel,bevelSegments:2,curveSegments:7});
    return geom.translate(0,0,z);
  };
  function tube(points,r,c,steps=22) {
    const path=new THREE.CatmullRomCurve3(points.map(([x,y,z=0])=>vec(x,y,z)));
    iron.add(new THREE.TubeGeometry(path,steps,r,8,false),c);
  }

  // The mounting plate, bearing arm and the two forged braces.
  box(iron,dark,-0.737,1.247,0,0.046,0.574,0.163,0.017);
  box(iron,edge,-0.707,1.247,0,0.023,0.489,0.122,0.011);
  for(const y of [0.996,1.50]) for(const z of [-0.049,0.049])
    bolt(gold,brass,-0.710,y,z,0.021,true);
  box(iron,dark,-0.036,1.277,0,1.343,0.064,0.067,0.01);
  tube([[-0.703,1.074],[-0.633,1.094],[-0.553,1.161],[-0.508,1.256]],0.023,edge);
  tube([[-0.7,1.441],[-0.594,1.405],[-0.396,1.469],[-0.191,1.47],
        [0.039,1.372],[0.216,1.293]],0.022,dark,30);
  tube([[-0.379,1.467],[-0.476,1.429],[-0.481,1.34],[-0.408,1.31],
        [-0.36,1.353],[-0.393,1.393],[-0.417,1.367]],0.014,edge);
  sphere(gold,brass,-0.417,1.367,0,0.017,0.017,0.017);
  tube([[0.565,1.277],[0.667,1.282],[0.719,1.353],[0.683,1.427],
        [0.608,1.422],[0.59,1.368],[0.632,1.357]],0.021,dark,30);
  sphere(gold,brass,0.629,1.359,0,0.028,0.027,0.027);
  for(const x of [-0.654,-0.417,0.417,0.558]) {
    box(gold,brass,x,1.277,0,0.053,0.083,0.082,0.007);
    for(const dx of [-0.021,0.021]) box(gold,light,x+dx,1.277,0,0.008,0.086,0.084,0.003);
  }
  function link(x,y,rx,ry,thick,turn,c) {
    const ring=new THREE.TorusGeometry(rx,thick,7,20).scale(1,ry/rx,1);
    iron.add(ring.rotateY(turn).translate(x,y,0),c);
  }
  for(const side of [-1,1]) {
    const x=side*0.417;
    link(x,1.211,0.04,0.042,0.011,PI/2,edge);
    for(let i=0;i<3;i++) link(x,1.132-i*0.081,0.035,0.057,0.010,i%2 ? PI/2-0.32 : 0.15,dark);
    link(x,0.889,0.06,0.057,0.012,PI/2,edge);
    for(const z of [-0.058,0.058])
      box(iron,dark,x,0.825,z,0.050,0.145,0.024,0.011);
  }

  // A rounded crest, two stepped shoulders and a shallow curved drop below.
  const path=new THREE.Path();
  path.moveTo(0,0.501);
  path.bezierCurveTo(0.235,0.501,0.285,0.338,0.445,0.338);
  path.lineTo(0.517,0.338);
  path.quadraticCurveTo(0.524,0.263,0.582,0.259);
  path.lineTo(0.582,-0.21);
  path.quadraticCurveTo(0.516,-0.219,0.516,-0.305);
  path.lineTo(0.441,-0.305);
  path.bezierCurveTo(0.228,-0.305,0.201,-0.429,0,-0.469);
  const half=path.getPoints(6);
  const rim=half.concat(half.slice(1,-1).reverse().map(p=>new THREE.Vector2(-p.x,p.y)));
  const outline=k=>rim.map(p=>new THREE.Vector2(p.x*k,0.484+p.y*k));
  const solid=k=>new THREE.Shape(outline(k));
  function frame(k1,k2,z,thickness,b,dst,c) {
    const ring=solid(k1);
    ring.holes.push(new THREE.Path(outline(k2)));
    dst.add(prism(ring,z,thickness,b),c,true);
  }
  wood.add(prism(solid(0.987),-0.038,0.076,0.012),0x6f3822);
  frame(0.99,0.833,0.046,0.027,0.010,wood,0xa65a2c);
  frame(0.958,0.929,0.082,0.005,0.003,wood,0xd4873f);
  frame(0.853,0.825,0.081,0.007,0.003,gold,brass);
  // Clip the blue painted boards to the moulding. The dark timber is visible
  // in the narrow seams between boards on both faces.
  function clip(points,y,k) {
    const result=[];
    for(let i=0;i<points.length;i++) {
      const a=points[i],b=points[(i+1)%points.length];
      if(k*(a.y-y)>0) result.push(a);
      if((a.y-y)*(b.y-y)<0) result.push(a.clone().lerp(b,(y-a.y)/(b.y-a.y)));
    }
    return result;
  }
  const heights=[0.012,0.301,0.475,0.663,0.784,1.025];
  for(let i=0;i<5;i++) {
    const p=clip(clip(outline(0.845),heights[i]+0.005,1),heights[i+1]-0.005,-1);
    wood.add(prism(new THREE.Shape(p),0.049,0.012,0.003),
      [0x12626c,0x126976,0x146878,0x0b596b,0x11556b][i],true);
  }
  for(const [x,y] of [[0.524,0.47],[-0.524,0.47],[0,0.066],[0,0.931],
                     [-0.41,0.237],[0.41,0.237],[-0.416,0.80],[0.416,0.80]]) {
    bolt(iron,dark,x,y,0.085,0.023,false,true);
    sphere(gold,light,x,y,0.093,0.015,0.015,0.01,true);
  }

  // The sign can be read from either direction, without any lettering.
  // Warm, raised enamel against blue paint. The pillow and quilt are separate cuts.
  function relief(shape,c,z=0.077,d=0.012,b=0.005) {
    paint.add(prism(shape,z,d,b),c,true);
  }
  function strip(x,y,w,h,r,c,z=0.077,d=0.012) {
    const p=new THREE.Shape();
    const a=x-w/2,b=y-h/2,f=x+w/2,g=y+h/2;
    p.moveTo(a+r,b);p.lineTo(f-r,b);p.quadraticCurveTo(f,b,f,b+r);
    p.lineTo(f,g-r);p.quadraticCurveTo(f,g,f-r,g);p.lineTo(a+r,g);
    p.quadraticCurveTo(a,g,a,g-r);p.lineTo(a,b+r);p.quadraticCurveTo(a,b,a+r,b);
    relief(p,c,z,d,0.004);
  }
  const ochre=0xf3ac3c, butter=0xffde7e, ivory=0xffebbe;
  strip(0,0.38,0.676,0.063,0.013,ochre,0.067,0.017);
  strip(0,0.433,0.64,0.051,0.013,ivory,0.07,0.018);
  const pillow=new THREE.Shape();
  pillow.moveTo(-0.294,0.457);
  pillow.quadraticCurveTo(-0.326,0.546,-0.228,0.546);
  pillow.bezierCurveTo(-0.175,0.553,-0.087,0.523,-0.077,0.469);
  pillow.lineTo(-0.118,0.454);pillow.closePath();
  relief(pillow,ivory,0.068,0.022);
  const blanket=new THREE.Shape();
  blanket.moveTo(-0.111,0.404);
  blanket.bezierCurveTo(-0.113,0.459,-0.118,0.526,-0.055,0.535);
  blanket.bezierCurveTo(0.062,0.55,0.252,0.546,0.291,0.509);
  blanket.lineTo(0.307,0.398);
  blanket.quadraticCurveTo(0.21,0.36,0.122,0.378);
  blanket.bezierCurveTo(0.016,0.396,-0.078,0.365,-0.111,0.404);
  relief(blanket,0xdf5732,0.087,0.015,0.007);
  const fold=new THREE.Shape();
  fold.moveTo(-0.142,0.397);
  fold.quadraticCurveTo(-0.154,0.563,-0.045,0.55);
  fold.lineTo(-0.008,0.542);
  fold.quadraticCurveTo(-0.064,0.53,-0.055,0.383);
  fold.quadraticCurveTo(-0.125,0.364,-0.142,0.397);
  relief(fold,0xf48b48,0.102,0.012,0.004);
  strip(0.21,0.457,0.019,0.134,0.005,butter,0.102,0.006);
  for(const [x,h] of [[-0.333,0.606],[0.333,0.504]]) {
    strip(x,(h+0.294)/2,0.056,h-0.294,0.011,ochre,0.067,0.031);
    strip(x,0.301,0.068,0.025,0.008,butter,0.066,0.036);
    strip(x,h-0.012,0.067,0.028,0.009,butter,0.066,0.036);
    sphere(paint,butter,x,h+0.032,0.082,0.036,0.036,0.024,true);
  }
  const moon=new THREE.Shape();
  moon.moveTo(0.083,0.83);
  moon.bezierCurveTo(-0.055,0.853,-0.118,0.673,0.007,0.62);
  moon.bezierCurveTo(0.092,0.579,0.163,0.648,0.168,0.701);
  moon.bezierCurveTo(0.035,0.632,-0.004,0.775,0.083,0.83);
  relief(moon,0xffd66d,0.066,0.021,0.006);
  wood.finish();iron.finish();gold.finish();paint.finish();
  const bounds=new THREE.Box3().setFromObject(out);
  const center=bounds.getCenter(vec(0,0,0));
  for(const mesh of out.children) mesh.geometry.translate(-center.x,-bounds.min.y,-center.z);
  return out;
}
