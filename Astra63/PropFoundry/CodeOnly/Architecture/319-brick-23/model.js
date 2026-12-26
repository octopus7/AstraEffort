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

export const view=[-.582,.796,1];

// Factory half-landing, 3.20 m across the joists. Deck y=2, both flights face +Z.
// Three integral nosings per flight. Continue a 260 mm going, 200 mm rise
// at z=1.20, y=1.40 on the left and 2.60 on the right. Stringers 1.5 m wide.
export function createProp(){
  const {metal,box,bar,rod,cast,finish}=foundry('Rolling mill · return landing');
  const iron=metal('Blue black wrought frame',0x2e4049,.55,.58),
        slate=metal('Weathered grey flange edges',0x57707b,.52,.57),
        red=metal('Oxide painted cast iron',0x9a432d,.41,.58),
        sienna=metal('Worn vermilion edges',0xc2633c,.42,.53),
        ivory=metal('Oatmeal oil paint',0xe5cc99,.26,.59),
        brass=metal('Straw bronze grip plates',0xcf9447,.65,.43),
        bolt=metal('Grey steel pins',0xa8b0aa,.68,.48),
        oak=metal('Waxed quarter sawn oak',0xb77642,.055,.76),
        amber=metal('Worn honey oak treads',0xd5995c,.035,.72),
        grain=metal('Dark oak growth lines',0x925331,.04,.82),
        cap=metal('Polished chestnut handrail',0x84432a,.09,.43);
  const signs=[-1,1], turn=new THREE.Quaternion().setFromAxisAngle(up,-Math.PI/2);
  const fasten=(m,x,y,z,r=.017)=>rod(m,[x,y,z],[x,y+.009,z],r,6,r*.82);
  const pin=(m,x,y,z,n,s=1,r=.025)=>{
    const a=[x,y,z],b=[x,y,z];b[n]+=s*.018;
    rod(m,a,b,r,6,r*.83);
  };
  // Columns have socketed capitals and pairs of swept cast knees.
  function column(x,z){
    const drum=(m,a,b,r,u=r,n=12)=>rod(m,[x,a,z],[x,b,z],r,n,u);
    box(iron,x,.034,z,.348,.068,.337,.012);
    for(const i of signs)for(const j of signs)fasten(bolt,x+i*.126,.067,z+j*.119,.024);
    drum(slate,.066,.12,.156,.135,8);
    drum(red,.117,.344,.123,.119,8);
    drum(iron,.325,.378,.139,.139,8);
    drum(brass,.378,.399,.13,.121,8);
    drum(red,.397,.494,.115,.089);
    drum(red,.488,1.364,.088,.076);
    for(let j=0;j<8;j++){
      const sn=Math.sin(j*Math.PI/4),cs=Math.cos(j*Math.PI/4);
      rod(sienna,[x+sn*.085,.499,z+cs*.085],[x+sn*.074,1.276,z+cs*.074],.01,6);
    }
    drum(iron,1.265,1.324,.109);
    drum(sienna,1.32,1.367,.103,.091);
    drum(red,1.362,1.564,.088);
    drum(slate,1.559,1.649,.105,.143,8);
    box(iron,x,1.667,z,.296,.065,.295,.012);
    for(const plane of [0,2]){
      const s=plane===0?-Math.sign(x):z<0?1:-1;
      const pt=(dist,h)=>plane===0?[x+s*dist,h,z]:[x,h,z+s*dist];
      const l=plane===0?.583:.479;
      bar(red,pt(.05,1.32),pt(l,1.674),.095,.079,.009);
      bar(sienna,pt(.107,1.312),pt(l+.06,1.666),.021,.105,.003);
      const mount=pt(l,1.647);
      box(iron,...mount,.145,.092,.153,.011);
      for(const sign of signs) {
        const p=[...mount];
        p[2-plane]+=.071*sign;
        pin(brass,...p,2-plane,sign,.024);
      }
    }
  }
  for(const x of [-1.403,1.403])for(const z of [-1.067,.228])column(x,z);
  // Paired rolled girders and four transverse joists under the boards.
  for(const z of [-1.067,.228]){
    box(iron,0,1.81,z,3.18,.218,.096,.009);
    for(const y of [1.705,1.911])box(slate,0,y,z,3.19,.035,.185,.007);
    for(const x of [-1.403,-.5,.5,1.403]){
      box(red,x,1.808,z,.13,.185,.136,.006);
      for(const y of [1.766,1.851])for(const s of signs)pin(bolt,x,y,z+s*.068,2,s,.019);
    }
  }
  for(const x of [-1.5,-.5,.5,1.5]){
    box(iron,x,1.836,-.41,.09,.154,1.65,.009);
    box(slate,x,1.911,-.41,.137,.037,1.65,.005);
    for(const s of signs)for(let i=0;i<7;i++)
      pin(bolt,x+s*.044,1.837,i*.217-1.06,0,s,.017);
  }
  // Draw sparse grain as tapered scratches following the grain, never across the joints.
  function plank(x,y,z,w,d,j,tread=false){
    box(tread?amber:oak,x,y-.039,z,w,.078,d,.007,null,.93+.108*Math.sin(87.61*j));
    for(let i=0;i<6;i++){
      const start=Math.cos(i*16.71+j*4.486)*w*.267;
      const width=w*(.08+.294*(.5+.5*Math.sin(j*4.917+i*5.632)));
      const line=z+(.32-.127*i)*d;
      const x0=x+start-width*.5, x1=x+start+width*.5;
      const points=[x0,y+.0005,line,x+start,y+.0005,line+.005,x1,y+.0005,line-.002];
      const g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
      cast(i===1||i===5?amber:grain,g,[0,0,0],null,i===1||i===5?.97:1.06);
    }
  }
  for(let i=0;i<10;i++){
    const z=-1.157+i*.166;
    plank(0,2,z,3.2,.161,i);
    for(const x of [-1.45,-.5,.5,1.45])fasten(iron,x,1.998,z,.013);
  }
  for(const x of [-1.555,1.555]){
    box(red,x,2.069,-.404,.055,.169,1.616,.005);
    box(sienna,x,2.15,-.404,.066,.017,1.616,.004);
  }
  box(red,0,2.065,-1.184,3.167,.161,.056,.005);
  // Headed posts and riveted X panels. All dimensions refer to the top of the tread.
  function newel(x,y,z,narrow=false){
    const w=narrow?.124:.151;
    box(iron,x,y+.085,z,w,.185,w,.011);
    box(slate,x,y+.174,z,w+.011,.045,w+.011,.008);
    box(iron,x,y+.586,z,.084,.839,.084,.012);
    box(brass,x,y+.24,z,.106,.046,.106,.006);
    box(slate,x,y+.974,z,.116,.078,.116,.008);
    box(cap,x,y+1.05,z,w,.122,w,.017);
    box(brass,x,y+1.113,z,w*.73,.022,w*.73,.006);
  }
  function guard(a,b){
    const va=V(...a),vb=V(...b), side=a[0]===b[0];
    const at=(t,h)=>[...va.clone().lerp(vb,t).add(V(0,h,0))];
    bar(slate,at(0,.185),at(1,.185),.048,.048,.004);
    bar(iron,at(0,.968),at(1,.968),.064,.067,.006);
    bar(cap,at(0,1.054),at(1,1.054),.091,.113,.015);
    for(const dir of signs){
      const lo=at(.025,dir===1?.202:.952),hi=at(.975,dir===1?.952:.202);
      const n=side?0:2;
      lo[n]+=dir*.012;hi[n]+=dir*.012;
      bar(ivory,lo,hi,.047,.024,.004);
      const mid=at(.5,.577);
      mid[n]+=dir*.018;
      box(red,...mid,side?.032:.123,.126,side?.123:.032,.008);
      mid[n]+=dir*.014;
      pin(brass,...mid,n,dir,.032);
    }
  }
  for(const x of [-1.5,0,1.5])newel(x,2,-1.146);
  for(const s of signs){
    guard([0,2,-1.146],[1.5*s,2,-1.146]);
    guard([1.5*s,2,-1.146],[1.5*s,2,.395]);
  }

  // Landing includes a short start and finish for the two adjoining stair runs.
  box(grain,-.785,1.872,.4,1.347,.156,.044,.005);
  box(brass,-.785,2.002,.374,1.331,.014,.052,.003);
  for(const s of signs)fasten(iron,-.785+s*.57,2.007,.374,.013);
  for(const s of signs){
    const x=.785*s, dy=.2*s;
    for(const k of [.07*s,1.5*s]){
      const profile=new THREE.Shape(), h=2.023+dy/2;
      profile.moveTo(.293,h-.127*dy/.26);
      profile.lineTo(1.2,h+dy*3);
      profile.lineTo(1.2,h+dy*3-.229);
      profile.lineTo(.293,h-.127*dy/.26-.229);
      profile.closePath();
      cast(iron,new THREE.ExtrudeGeometry(profile,{depth:.082,bevelSize:.004,bevelThickness:.004,bevelSegments:1}),[k+.041,0,0],turn);
      for(const u of [0,-.227]){
        bar(slate,[k,h+u-.127*dy/.26,.293],[k,h+u+3*dy,1.2],.03,.117,.005);
      }
      for(let i=0;i<3;i++)for(const d of signs)
        pin(bolt,k+.046*d,h+dy*(i+.5)-.103,.55+i*.26,0,d,.021);
      const bottom=h+3*dy-.113;
      box(red,k,bottom,1.201,.131,.281,.039,.007);
      for(const d of signs)pin(brass,k,bottom+d*.081,1.22,2,1,.026);
      box(iron,k,2+dy*3-.035,1.137,.115,.134,.119,.007);
      newel(k,2,.395,true);
      newel(k,2+dy*3,1.137,true);
      guard([k,2,.395],[k,2+dy*3,1.137]);
      box(red,k,1.855,.337,.124,.216,.177,.01);
      for(const d of signs)pin(brass,k+.059*d,1.865,.397,0,d,.028);
    }
    for(let i=0;i<3;i++){
      const z=.55+i*.26,y=2+dy*(i+1);
      plank(x,y,z,1.361,.254,8+s*3+i,true);
      box(grain,x,y-.126,z-.116*s,1.347,.166,.03,.005);
      box(brass,x,y+.002,z+s*.092,1.331,.014,.052,.003);
      for(const d of signs)fasten(iron,x+.57*d,y+.007,z+s*.092,.013);
      box(iron,x,y-.089,z,1.395,.046,.147,.007);
    }
  }
  return finish();
}
