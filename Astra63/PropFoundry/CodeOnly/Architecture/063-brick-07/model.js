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

export const view=[.42,.58,1];

// 4.00 m bay, wall face z=-1.17. Rise 4.00 m over twenty 200 mm risers.
// Upper door opens onto the left return. The ground exit points towards -X.
export function createProp(){
  const {metal,box,rod,bar,cast,finish}=foundry('Mill fire escape · return flights');
  const iron=metal('Deep blue green girder enamel',0x294b53),
        lip=metal('Worn folded steel edges',0x56757a),
        rail=metal('Oxide red safety handrails',0xb74d2c,.36,.43),
        red=metal('Burnished red lead primer',0x80331f,.43,.58),
        flat=metal('Galvanised grating',0x91a1a2,.62,.52),
        chalk=metal('Cream enamel step markers',0xeac787,.31,.53),
        foot=metal('Greened forged post shoes',0x263b42,.59,.6),
        gold=metal('Warm bronze pin heads',0xd39a53,.64,.38);
  const sides=[-1,1];
  function bolt(x,y,z,side=1,m=gold,r=.017){
    rod(m,[x,y,z],[x,y,z+side*.014],r,6,r*.9);
  }
  function plate(x,y,z,side=1){
    box(red,x,y,z,.127,.204,.016,.005);
    for(const t of sides)bolt(x,y+t*.057,z+side*.007,side);
  }

  // Steel angle stringers, individual open-bar treads and clasp plates.
  for(const s of sides){
    const h=s>0?0:2, z=.565*s, x=t=>s*(t*.22-1.1), y=t=>h+t*.2;
    for(const l of sides){
      const k=z+l*.51;
      bar(iron,[x(.14),y(.14)+.075,k],[x(10),y(10)+.075,k],.165,.052,.006);
      for(const d of sides) {
        bar(lip,[x(.14)-.054*s*d,y(.14)+.075+.061*d,k],
                [x(10)-.054*s*d,y(10)+.075+.061*d,k],.019,.082,.005);
      }
      for(let j=0;j<10;j++)bolt(x(j+.58),y(j+.58)+.076,k+l*.025,l,flat,.014);
      plate(x(9.8),y(10),k+l*.033,l);
      if(s>0){
        box(iron,x(.19),.024,k,.35,.048,.17,.011);
        for(const i of sides)rod(gold,[x(.19)+i*.135,.047,k],[x(.19)+i*.135,.069,k],.026,6);
        box(iron,x(.19),.092,k,.15,.123,.08,.009);
      }
    }
    for(let i=0;i<10;i++){
      const level=y(i+1);
      for (let j=0;j<4;j++) {
        const a=x(i+.12+j*.255);
        box(j===0&&(i===0||i===9)?chalk:flat,a,level-.018,z,.046,.036,.992,.005,null,1-.057*j);
      }
      for(const t of sides)box(foot,x(i+.5),level-.05,z+t*.31,.22,.035,.034);
      box(lip,x(i+.07),level-.052,z,.029,.052,.987,.004);
    }
  }
  // Two cantilevered landings, each carried by a pair of knee trusses.
  for(const s of sides){
    const h=s>0?2:4, x=s*1.55;
    for (let j=0;j<12;j++)box(flat,s*(1.138+j*.075),h-.021,0,.062,.042,2.234,.005);
    for(const k of [-1.07,0,1.07]){
      box(iron,x,h-.133,k,.9,.19,.079,.007);
      box(lip,x,h-.052,k,.9,.024,.11,.005);
      box(lip,x,h-.224,k,.9,.024,.11,.005);
      for(let j=-1;j<2;j++)bolt(x+.31*j,h-.135,k+(k<0?-.039:.039),k<0?-1:1);
    }
    for(const t of sides){
      const a=x+.358*t;
      box(foot,a,h-.741,-1.14,.18,1.476,.06,.011);
      box(iron,a,h-.149,0,.092,.211,2.25,.006);
      box(lip,a,h-.248,0,.121,.027,2.25,.007);
      bar(iron,[a,h-1.348,-1.106],[a,h-.27,.98],.111,.084,.01);
      bar(lip,[a,h-.76,.025],[a,h-.27,.025],.07,.069,.005);
      bar(lip,[a,h-.265,-.856],[a,h-.837,-.105],.056,.051,.004);
      for(const b of [-.1,-.346,-1.196,-1.414])bolt(a,h+b,-1.111,1,gold,.028);
      box(red,a,h-1.33,-1.026,.132,.19,.172,.012);
      box(iron,a,h-.281,.96,.14,.186,.203,.012);
      for(const d of sides) {
        rod(gold,[a+d*.069,h-.307,.968],[a+d*.082,h-.307,.968],.028,6);
        rod(gold,[a+d*.063,h-1.336,-1.004],[a+d*.075,h-1.336,-1.004],.025,6);
      }
      plate(a,h-.14,1.13);
    }
  }

  // Rail returns are bent continuously around the two landings.
  function pipe(points,radius,rad){
    let from=V(...points[0]);
    for(let i=1;i<points.length-1;i++){
      const m=V(...points[i]), to=V(...points[i+1]);
      const d=Math.min(radius,m.distanceTo(from)*.48,m.distanceTo(to)*.44);
      const a=m.clone().lerp(from,d/m.distanceTo(from)),b=m.clone().lerp(to,d/m.distanceTo(to));
      rod(rail,[...from],[...a],rad,10);
      cast(rail,new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a,m,b),5,rad,10,false));
      from=b;
    }
    rod(rail,[...from],points[points.length-1],rad,10);
  }
  function spindle(x,y,z,full){
    const bot=Math.max(0,y-.085);
    if(full) {
      rod(iron,[x,bot,z],[x,y+1.05,z],.031,9);
      rod(foot,[x,bot,z],[x,y+.113,z],.053,8,.046);
      rod(red,[x,y+.09,z],[x,y+.152,z],.043,8);
      rod(gold,[x,y+.967,z],[x,y+1.01,z],.042,8);
      rod(red,[x,y+1.01,z],[x,y+1.05,z],.048,8);
      rod(lip,[x,y+.507,z],[x,y+.582,z],.039,8);
    } else {
      box(iron,x,y+.514,z,.031,1.068,.031);
    }
  }
  function guard(a,b,count,stride,end=false){
    const va=V(...a),vb=V(...b);
    for(let j=0;j<count+(end?1:0);j++) {
      const p=va.clone().lerp(vb,j/count);
      spindle(...p,j%stride===0||j===count);
    }
    for(const h of [.17,.545]){
      const ha=va.clone().add(V(0,h,0)),hb=vb.clone().add(V(0,h,0));
      rod(h>.5?lip:iron,[...ha],[...hb],h>.5?.021:.015,8);
    }
  }
  for(const d of sides) {
    const k=d>0?1.075:.055;
    guard([-1.1,0,k],[1.1,2,k],10,5,d<0);
    guard([1.1,2,-k],[-1.1,4,-k],10,5,d>0);
    pipe([[-1.1,.926,k],[-1.1,1.062,k],[1.1,3.062,k],
          ...(d>0?[[1.947,3.062,k],[1.947,3.062,-k]]:[]),
          [1.1,3.062,-k],[-1.1,5.062,-k],
          ...(d<0?[[-1.1,5.062,1.075],[-1.947,5.062,1.075],[-1.947,5.062,-1.075],[-1.947,4.91,-1.075]]:[[-1.1,4.93,-k]])],.114,.038);
  }
  guard([1.1,2,1.075],[1.947,2,1.075],5,5);
  guard([1.947,2,1.075],[1.947,2,-1.075],12,6);
  guard([1.947,2,-1.075],[1.1,2,-1.075],5,5);
  guard([-1.1,4,-.055],[-1.1,4,1.075],6,6);
  guard([-1.1,4,1.075],[-1.947,4,1.075],5,5);
  guard([-1.947,4,1.075],[-1.947,4,-1.075],12,6,true);
  return finish();
}
