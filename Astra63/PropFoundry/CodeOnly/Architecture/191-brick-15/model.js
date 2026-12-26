import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const V = (x,y,z) => new THREE.Vector3(x,y,z);
const up = V(0,1,0);

function foundry(name) {
  const root = new THREE.Group();
  root.name = name;
  const stock = new Map();
  function metal(name,color,metalness=.52,roughness=.51) {
    const material = new THREE.MeshStandardMaterial({name,color,metalness,roughness,vertexColors:true});
    stock.set(material,[]);
    return material;
  }
  function cast(mat,geo,at=[0,0,0],orient=null,gain=1) {
    if (geo.index) geo = geo.toNonIndexed();
    geo.deleteAttribute('uv');
    if (!geo.attributes.normal) geo.computeVertexNormals();
    if (orient) geo.applyQuaternion(orient);
    geo.translate(...at);
    // Variation between castings, shading on undersides and a pale rub on upper edges.
    const p=geo.attributes.position, n=geo.attributes.normal, tint=[];
    const patina=.978+.032*Math.cos(at[0]*46.4+at[1]*71.9+at[2]*35.1);
    for (let i=0;i<p.count;i++) {
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      const wear=Math.sin(x*15+z*7+y*19)*Math.cos(y*5-x*8);
      const f=gain*patina*(.95+.047*wear+.12*n.getY(i));
      tint.push(f*(1+.03*wear),f,f*(1-.025*wear));
    }
    geo.setAttribute('color',new THREE.Float32BufferAttribute(tint,3));
    stock.get(mat).push(geo);
  }
  function finish() {
    for (const [mat,parts] of stock) if(parts.length) {
      const mesh = new THREE.Mesh(mergeGeometries(parts),mat);
      mesh.name=mat.name;
      root.add(mesh);
    }
    return root;
  }
  // Six flats, twelve planed edges and eight clipped corners. Hard face normals.
  function bevel(w,h,d,r) {
    if(!r) return new THREE.BoxGeometry(w,h,d);
    r=Math.min(r,.46*w,.46*h,.46*d);
    const dims=[w*.5,h*.5,d*.5], pts=[];
    const c=(i,j,k,a)=>V(...dims.map((e,b)=>[i,j,k][b]*(e-(b===a?0:r))));
    const tri=(a,b,c)=>{
      if(b.clone().sub(a).cross(c.clone().sub(a)).dot(a)<0) pts.push(...a,...c,...b);
      else pts.push(...a,...b,...c);
    };
    const quad=(a,b,c,d)=>{tri(a,b,c);tri(a,c,d)};
    const signs=[-1,1];
    for(let a=0;a<3;a++){
      const b=(a+1)%3, e=(a+2)%3;
      const corner=(i,j,k,f=a)=>{const s=[];s[a]=i;s[b]=j;s[e]=k;return c(...s,f)};
      for(const i of signs) {
        quad(corner(i,-1,-1),corner(i,1,-1),corner(i,1,1),corner(i,-1,1));
        for(const j of signs)
          quad(corner(i,j,-1),corner(i,j,1),corner(i,j,1,b),corner(i,j,-1,b));
      }
    }
    for(const i of signs)for(const j of signs)for(const k of signs)tri(c(i,j,k,0),c(i,j,k,1),c(i,j,k,2));
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));
    g.computeVertexNormals();
    return g;
  }
  function box(mat,x,y,z,w,h,d,r=0,q=null,gain=1) {
    cast(mat,bevel(w,h,d,r),[x,y,z],q,gain);
  }
  function bar(mat,a,b,h,d,r=0,gain=1) {
    const v=V(...b).sub(V(...a)),l=v.length(), mid=V(...a).addScaledVector(v,.5);
    const x=v.normalize(),z=x.clone().cross(Math.abs(x.y)>.999?V(0,0,1):up).normalize();
    const q=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,z.clone().cross(x),z));
    box(mat,...mid,l,h,d,r,q,gain);
  }
  function rod(mat,a,b,r,n=10,end=r,gain=1) {
    const v=V(...b).sub(V(...a)), mid=V(...a).addScaledVector(v,.5);
    cast(mat,new THREE.CylinderGeometry(end,r,v.length(),n),[...mid],new THREE.Quaternion().setFromUnitVectors(up,v.normalize()),gain);
  }
  return {cast,metal,box,bar,rod,finish};
}

export const view=[.58,.49,1];

// 3.68 x 1.56 m, backing plane z=-.78, sill at y=1.24. The open back meets a factory door.
export function createProp(){
  const {metal,box,rod,bar,cast,finish}=foundry('Foundry office · cast iron balcony');
  const iron=metal('Coal blue cast iron',0x243e44,.57,.52),
        teal=metal('Aged bottle green enamel',0x306260,.48,.43),
        trim=metal('Verdigris at mouldings',0x528080,.54,.5),
        copper=metal('Oiled copper rail capping',0xaf5731,.58,.45),
        brass=metal('Hand polished brass collars',0xe0a754,.67,.39),
        stone=metal('Honey limestone',0xd8b881,.03,.9),
        shadow=metal('Weathered limestone undercuts',0xa47d55,.07,.83),
        stoneHi=metal('Tooled limestone edges',0xe2c79a,.06,.8),
        slate=metal('Smoked blue paving inlay',0x758389,.17,.81),
        terra=metal('Burnt sienna paving inlay',0xaa583c,.18,.75);
  const deck=1.24, signs=[-1,1];
  const side=new THREE.Quaternion().setFromAxisAngle(up,-Math.PI/2);
  const globe=(mat,x,y,z,r,height)=>{
    const geo=new THREE.SphereGeometry(r,10,6);
    geo.scale(1,height/r,1);
    cast(mat,geo,[x,y,z]);
  };
  // The moulded edge is built up as distinct bedding, drip and coping courses.
  box(iron,0,.951,-.049,3.47,.082,1.454,.016);
  box(shadow,0,1.021,-.048,3.54,.096,1.461,.021);
  box(stoneHi,0,1.061,-.037,3.585,.04,1.482,.009);
  box(stone,0,1.116,-.04,3.557,.086,1.471,.009);
  box(shadow,0,1.156,-.035,3.59,.021,1.49,.005);
  box(stoneHi,0,1.192,0,3.68,.065,1.56,.015);
  box(stone,0,1.228,-.006,3.624,.024,1.539,.006);
  for(let j=0;j<5;j++){
    const x=.8375*(j-2);
    box(shadow,x,1.112,.701,.144,.123,.026,.01);
    box(stoneHi,x,1.115,.718,.111,.093,.029,.009);
    rod(brass,[x,1.115,.727],[x,1.115,.749],.035,8,.024);
  }
  // Inset terracotta and stone flags, with a narrow dark border.
  box(iron,0,deck+.002,-.1,3.174,.006,1.318);
  for(let i=0;i<12;i++)for(let j=0;j<5;j++) {
    const border=i===0||i===11||j===0||j===4;
    box(border?slate:(i+j)%2?terra:stoneHi,(i-5.5)*.264,deck+.007,(j-2)*.263-.1,.26,.01,.259,.002);
  }

  // Pierced spandrel brackets. Local X runs outward from the wall.
  function bracket(x){
    box(iron,x,.49,-.74,.19,.98,.08,.016);
    box(teal,x,.483,-.68,.111,.802,.059,.011);
    box(iron,x,.866,-.038,.153,.136,1.422,.018);
    box(trim,x,.91,-.037,.189,.045,1.428,.008);
    const shape=new THREE.Shape();
    shape.moveTo(.092,.087);
    shape.bezierCurveTo(.25,.099,.312,.25,.477,.405);
    shape.bezierCurveTo(.682,.602,1.033,.712,1.32,.77);
    shape.lineTo(1.32,.838);shape.lineTo(.092,.838);shape.closePath();
    for(const [a,b,r] of [[.381,.583,.194],[.747,.717,.08],[.21,.283,.057]]){
      const hole=new THREE.Path();
      hole.absarc(a,b,r,0,Math.PI*2,true);
      shape.holes.push(hole);
    }
    const web=new THREE.ExtrudeGeometry(shape,{depth:.068,curveSegments:10,bevelEnabled:true,bevelSegments:1,bevelThickness:.008,bevelSize:.006});
    cast(teal,web,[x+.034,0,-.78],side);
    const arch=new THREE.CubicBezierCurve3(V(x,.129,-.663),V(x,.211,-.43),V(x,.731,-.12),V(x,.787,.537));
    cast(iron,new THREE.TubeGeometry(arch,16,.044,8,false));
    for(const t of signs){
      cast(trim,new THREE.TorusGeometry(.197,.017,6,24),[x+.04*t,.583,-.399],side);
      rod(iron,[x+.033*t,.762,.384],[x+.055*t,.762,.384],.043,8);
      rod(brass,[x+.05*t,.762,.384],[x+.066*t,.762,.384],.026,6);
    }
    for(const h of [.105,.755]){
      box(teal,x,h,-.69,.17,.102,.112,.011);
      rod(brass,[x,h,-.642],[x,h,-.61],.035,6,.03);
    }
    for(const z of [-.592,.506]){
      box(iron,x,.87,z,.195,.153,.16,.014);
      rod(brass,[x,.868,z+.075],[x,.868,z+.099],.034,8,.023);
    }
  }
  for(const x of [-1.546,0,1.546])bracket(x);

  function newel(x,z){
    const plinth=(m,y,w,h,r=.007)=>box(m,x,deck+y,z,w,h,w,r);
    plinth(iron,.028,.172,.055);
    plinth(teal,.089,.136,.093);
    plinth(trim,.149,.155,.033);
    rod(iron,[x,deck+.157,z],[x,deck+.243,z],.078,8,.051);
    box(teal,x,deck+.612,z,.082,.815,.082,.01);
    for(const h of [.258,.93]){
      plinth(iron,h,.113,.044);
      plinth(brass,h+.019,.115,.015,.003);
    }
    plinth(iron,1.01,.131,.106,.013);
    plinth(trim,1.065,.16,.035);
    plinth(copper,1.098,.149,.042);
    rod(iron,[x,deck+1.114,z],[x,deck+1.15,z],.06,10,.045);
    globe(brass,x,deck+1.175,z,.054,.057);
  }
  for(let i=-2;i<=2;i++)newel(i*.8375,.627);
  for(const s of signs)for(const z of [-.676,-.0245])newel(s*1.675,z);

  // Four identical sand-cast panels across the front and two narrower returns.
  // The double ogee and the rosette are part of the open iron tracery.
  function panel(x,z,width,turn=false) {
    const point=(u,y,n=0)=>turn?[x-n,deck+y,z+u*width]:[x+u*width,deck+y,z+n];
    const rail=(mat,y,h,d)=>box(mat,...point(0,y),width-.073,h,d,.007,turn?side:null);
    rail(iron,.137,.065,.063);rail(trim,.171,.016,.067);
    rail(iron,.891,.054,.057);rail(teal,1.029,.047,.068);
    rail(copper,1.072,.056,.095);
    for(const k of [-2,-1,0,1,2]){
      box(iron,...point(.153*k,.965),.026,.11,.032,0,turn?side:null);
    }
    for(const s of signs){
      box(iron,...point(s*.369,.526),.035,.708,.038,.004,turn?side:null);
      for(const h of [.244,.806])
        box(trim,...point(s*.369,h),.054,.051,.054);
    }
    // Upset ends turn back into the four scrolls around each boss.
    for(const sx of signs)for(const sy of signs){
      const shape=[[0,.045],[.205,.147],[.282,.25],[.228,.331],[.1,.317],[.073,.24],[.139,.209]];
      const path=new THREE.CatmullRomCurve3(shape.map(([u,t])=>V(...point(sx*u,.524+t*sy))));
      cast(teal,new THREE.TubeGeometry(path,17,.021,5,false));
      rod(trim,point(.139*sx,.524+.209*sy,-.026),point(.139*sx,.524+.209*sy,.026),.031,9);
    }
    box(iron,...point(0,.521),.039,.708,.037,0,turn?side:null);
    bar(iron,point(-.37,.524),point(.37,.524),.034,.039);
    const rad=.145*width;
    cast(trim,new THREE.TorusGeometry(rad,.018,6,16),point(0,.524),turn?side:null);
    rod(iron,point(0,.524,-.033),point(0,.524,.033),.07,8);
    for(const s of signs){
      rod(copper,point(0,.524,s*.031),point(0,.524,s*.047),.059,8,.047);
      rod(brass,point(0,.524,s*.045),point(0,.524,s*.063),.034,8,.023);
    }
  }
  for(let j=0;j<4;j++)panel((j-1.5)*.8375,.627,.8375);
  for(const s of signs)for(const z of [-.35025,.30125])panel(s*1.675,z,.6515,true);
  return finish();
}
