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

export const view=[.72,.302,1];

// Wall-hung loading-door hood in one 4 m factory bay. Wall z=-1.08.
// Mount y=0 at the low ends of the two wall shoes. Eaves y=1.54, crown y=2.35,
// upstand flashing y=2.496.
export function createProp(){
  const {cast,box,bar,rod,metal,finish}=foundry('Goods entrance · barrel steel canopy');
  const iron=metal('Petrol enamel girders',0x24454c,.51,.53),
        trim=metal('Salt worn frame edges',0x507077,.48,.54),
        sheet=metal('Green rolled zinc sheets',0x387a78,.57,.5),
        edge=metal('Bright zinc seam edges',0x71a19b,.57,.45),
        rust=metal('Oxide red steel straps',0x993e29,.43,.54),
        copper=metal('Half weathered rain copper',0xb85b34,.61,.44),
        bronze=metal('Burnished bronze rivets',0xd19951,.67,.4),
        cream=metal('Parchment white fascia stripe',0xebcf95,.21,.59);
  const signs=[-1,1], turn=new THREE.Quaternion().setFromAxisAngle(up,Math.PI/2);
  const pin=(mat,x,y,z,sign=1,r=.021)=>rod(mat,[x,y,z],[x,y,z+sign*.017],r,8,r*.82);
  const stud=(mat,x,y,z,sign=1,r=.021)=>rod(mat,[x,y,z],[x+sign*.017,y,z],r,8,r*.82);

  // Roll flat bar around a path with supplied section normals. Edges stay
  // crisp between front and top while the sun travels smoothly along the sheet.
  function roll(mat,path,side,h,d,gain=1){
    const vertices=[],normals=[];
    const sections=path.map(([pt,n])=>{
      const corners=[[1,1],[-1,1],[-1,-1],[1,-1]].map(([a,b])=>pt.clone()
        .addScaledVector(n,h*.5*a).addScaledVector(side,d*.5*b));
      return {corners,face:[side,n.clone().negate(),side.clone().negate(),n]};
    });
    function quad(a,b,c,d,n,m){
      const f=b.clone().sub(a).cross(c.clone().sub(a)).dot(n)>0;
      if(f){vertices.push(...a,...b,...c,...a,...c,...d);normals.push(...n,...n,...m,...n,...m,...m)}
      else{vertices.push(...a,...c,...b,...a,...d,...c);normals.push(...n,...m,...n,...n,...m,...m)}
    }
    for(let i=1;i<sections.length;i++){
      const a=sections[i-1],b=sections[i];
      for(let j=0;j<4;j++){
        const k=(j+1)%4;
        quad(a.corners[j],a.corners[k],b.corners[k],b.corners[j],a.face[j],b.face[j]);
      }
    }
    for(const k of [0,path.length-1]){
      const dir=path[k][0].clone().sub(path[k? k-1 : 1][0]).normalize();
      quad(...sections[k].corners,dir,dir);
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
    geo.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));
    cast(mat,geo,[0,0,0],null,gain);
  }
  const halfAngle=.826;
  const at=(a,r,z)=>V(r*Math.sin(a),-.11+r*Math.cos(a),z);
  function arch(mat,r,z,h,d,gain=1,extent=halfAngle){
    const path=[];
    for(let i=0;i<=40;i++){
      const a=extent*(i/20-1);
      path.push([at(a,r,z),V(Math.sin(a),Math.cos(a),0)]);
    }
    roll(mat,path,V(0,0,1),h,d,gain);
  }
  // Individual roof pans, double standing seams and a higher wall flashing.
  for(let i=0;i<6;i++){
    const z=-1.03+.342*i;
    arch(sheet,2.448,z+.171,.029,.341,.94+.1*Math.cos(7.4*i));
    arch(iron,2.412,z,.087,.036);
    arch(sheet,2.475,z,.06,.039);
    arch(edge,2.506,z,.019,.046);
  }
  arch(trim,2.514,-1.053,.166,.054);
  arch(edge,2.596,-1.04,.019,.073);
  for(let i=-4;i<=4;i++){
    const a=i*.167;
    const p=at(a,2.399,-.001);
    box(iron,...p,.057,.085,2.046,.006,new THREE.Quaternion().setFromAxisAngle(V(0,0,1),-a));
  }
  // Front and rear arch irons carry the purlins. An open ring stiffens the crown.
  for(const s of signs){
    const z=s*.948;
    arch(iron,2.364,z,.155,.109);
    arch(trim,2.288,z,.025,.147);
    arch(trim,2.438,z,.025,.149);
    box(iron,0,1.479,z,3.474,.097,.097,.009);
    box(trim,0,1.433,z,3.477,.021,.124,.005);
    box(trim,0,1.524,z,3.477,.021,.124,.005);
    for(const k of signs){
      const roof=u=>Math.sqrt(2.318*2.318-u*u)-.11;
      const point=(u,v)=>[k*u,v,z];
      for(const x of [.345,1.327]){
        box(iron,k*x,(roof(x)+1.485)/2,z,.069,roof(x)-1.485,.072,.006);
      }
      bar(rust,point(.343,roof(.343)),point(.791,1.5),.073,.068,.006);
      bar(rust,point(.791,1.5),point(1.102,roof(1.102)),.073,.068,.006);
      bar(rust,point(1.102,roof(1.102)),point(1.342,1.5),.065,.061,.006);
      for(const x of [.345,.79,1.329]){
        box(rust,k*x,1.498,z+s*.055,.129,.138,.025,.008);
        pin(bronze,k*x,1.496,z+s*.067,s,.028);
      }
    }
    cast(iron,new THREE.TorusGeometry(.312,.034,8,32),[0,1.839,z]);
    cast(trim,new THREE.TorusGeometry(.303,.012,6,32),[0,1.839,z+.026*s]);
    for(const d of signs){
      box(rust,.336*d,1.839,z,.094,.13,.096,.01);
      pin(bronze,.336*d,1.839,z+.044*s,s,.027);
    }
  }
  // Copper lip folded over the forward edge, and the line of button rivets.
  arch(copper,2.456,1.01,.087,.103);
  arch(bronze,2.495,1.057,.022,.046);
  arch(cream,2.32,1.008,.028,.039);
  for(let i=-8;i<=8;i++){
    const p=at(.096*i,2.375,1.002);
    pin(bronze,...p,1,i%2?.017:.023);
  }
  for(const s of signs){
    const x=s*1.691;
    // The curved knee is a rolled iron flange around an open spandrel.
    box(iron,x,.761,-1.023,.218,1.522,.114,.017);
    box(trim,x,.773,-.953,.139,1.342,.061,.009);
    for(const y of [.163,.704,1.305]){
      box(rust,x,y,-.928,.208,.158,.076,.01);
      for(const t of signs)pin(bronze,x+t*.059,y,-.892,1,.026);
    }
    box(iron,x,1.388,-.003,.123,.167,2.059,.011);
    box(trim,x,1.305,-.01,.147,.026,2.034,.006);
    box(rust,x,1.471,-.014,.169,.041,2.052,.006);
    const knee=new THREE.CubicBezierCurve3(V(x,.164,-.902),V(x,.366,-.7),V(x,1.211,-.356),V(x,1.332,.935));
    const curve=[];
    for(let i=0;i<=20;i++){
      const t=i/20, tangent=knee.getTangent(t);
      curve.push([knee.getPoint(t),V(0,tangent.z,-tangent.y)]);
    }
    roll(iron,curve,V(1,0,0),.108,.072);
    roll(trim,curve.map(([v,n])=>[v.clone().addScaledVector(n,-.051),n]),V(1,0,0),.023,.116);
    bar(iron,[x,.454,-.926],[x,1.313,-.067],.063,.06,.006);
    cast(rust,new THREE.TorusGeometry(.201,.03,8,24),[x,1.077,-.691],turn);
    for(const [y,z] of [[1.077,-.9],[1.286,-.691]]){
      box(iron,x,y,z,.092,.087,.088,.006);
      for(const t of signs)stud(bronze,x+t*.043,y,z,t,.019);
    }
    for(const [y,z] of [[.229,-.847],[1.293,.765],[1.372,-.864]]){
      box(rust,x,y,z,.16,.172,.185,.012);
      for(const t of signs)stud(bronze,x+t*.076,y,z,t,.033);
    }
    box(iron,x,1.443,.974,.206,.24,.171,.016);
    box(rust,x,1.445,1.054,.152,.178,.032,.007);
    for(const t of signs)pin(bronze,x,1.445+t*.048,1.063,1,.022);

    // Rolled half-round rain channel and ferruled outlet at the wall.
    const gx=1.871*s;
    function channel(mat,r,z,h,d){
      const arc=[];
      for(let i=0;i<=16;i++){
        const a=Math.PI*(i/16-.5);
        arc.push([V(gx+r*Math.sin(a),1.518-r*Math.cos(a),z),V(Math.sin(a),-Math.cos(a),0)]);
      }
      roll(mat,arc,V(0,0,1),h,d);
    }
    channel(copper,.102,-.009,.015,2.06);
    for(const e of signs){
      rod(bronze,[gx+.104*e,1.518,-1.04],[gx+.104*e,1.518,1.024],.014,8);
      channel(copper,.055,e>0?1.018:-1.032,.108,.022);
    }
    for(const z of [-.97,-.52,-.05,.473,.94]){
      channel(iron,.115,z,.016,.044);
      box(iron,x+.063*s,1.399,z,.158,.056,.053,.005);
      stud(bronze,gx+.112*s,1.49,z,s,.017);
    }
    const outlet=(m,h1,h2,r0,r1=r0)=>rod(m,[gx,h1,-.863],[gx,h2,-.863],r0,12,r1);
    outlet(copper,1.035,1.33,.066);
    outlet(iron,1.283,1.333,.08);
    outlet(copper,1.326,1.449,.078,.106);
    outlet(bronze,1.074,1.097,.073);
    outlet(iron,1.031,1.043,.055);
  }
  return finish();
}
