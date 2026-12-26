import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.84,.61,1];

// Fixed mill ladder, 4 m to the upper sill, 15 equal rises, 540 mm
// clear between the stiles. Mounting pads face -Z, access is from +Z.
// Top returns extend 1.1 m above the sill. The flared cage starts at 1.88.
export function createProp() {
  const prop=new THREE.Group();
  prop.name='Riveted steel ladder with flared back guard';
  const groups=new Map();
  function material(name,color,metalness,roughness) {
    const m=new THREE.MeshStandardMaterial({name,color,metalness,roughness});
    groups.set(m,[]);
    return m;
  }
  const teal=material('Slate teal iron channels',0x285759,.47,.47);
  const edge=material('Weathered blue green edges',0x45817b,.42,.45);
  const dark=material('Blackened malleable iron shoes',0x35464b,.62,.53);
  const steel=material('Galvanised steel rung',0x8599a1,.66,.39);
  const rubbed=material('Traffic polished steel',0xbac2bb,.68,.31);
  const oxide=material('Red oxide cage ribbons',0xb35437,.45,.52);
  const under=material('Brown iron rust at seams',0x7d4131,.4,.56);
  const lip=material('Rubbed red lead edges',0xd77a49,.42,.44);
  const bronze=material('Cast bronze ferrules',0xa76b3e,.66,.43);
  const pin=material('Oiled brass fasteners',0xd9a357,.7,.34);
  const ivory=material('Weathered cream enamel',0xe6c685,.27,.36);
  const p=(...a)=>new THREE.Vector3(...a), up=p(0,1,0);
  const pi=Math.PI, stile=.297,z0=-.17;
  function add(m,g,x=0,y=0,z=0) {
    g.translate(x,y,z);
    g.deleteAttribute('uv');
    groups.get(m).push(g.index ? g.toNonIndexed() : g);
  }
  function block(m,x,y,z,w,h,d,b=0) {
    add(m,b?new RoundedBoxGeometry(w,h,d,1,b):new THREE.BoxGeometry(w,h,d),x,y,z);
  }
  function rod(m,a,b,r,n=10,r2=r) {
    const dir=b.clone().sub(a);
    const g=new THREE.CylinderGeometry(r2,r,dir.length(),n);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up,dir.normalize()));
    const c=a.clone().lerp(b,.5);
    add(m,g,c.x,c.y,c.z);
  }
  // Riveted return brackets hold the channels away from the masonry.
  function wallBracket(x,y){
    block(teal,x,y,-.416,.156,.248,.028,.008);
    block(edge,x,y,-.396,.112,.105,.015,.005);
    block(dark,x,y,-.302,.043,.066,.198,.005);
    const web=new THREE.Shape();
    web.moveTo(-.397,y-.027);web.lineTo(-.397,y-.102);
    web.lineTo(-.34,y-.098);web.lineTo(-.238,y-.041);web.lineTo(-.229,y-.027);web.closePath();
    add(teal,new THREE.ExtrudeGeometry(web,{depth:.017,bevelEnabled:false}).rotateY(-pi/2),x+.0085);
    for(const u of [-1,1]){
      const h=y+u*.086;
      rod(bronze,p(x,h,-.403),p(x,h,-.392),.028,10);
      rod(pin,p(x,h,-.392),p(x,h,-.373),.019,6,.017);
    }
    block(edge,x,y,z0,.083,.085,.108,.008);
    rod(pin,p(x,y,z0+.053),p(x,y,z0+.065),.019,6,.017);
  }
  for(const s of [-1,1]){
    const x=s*stile;
    // Stile, stiffened by two smaller lips and a rolled foot shoe.
    block(teal,x,2.037,z0,.054,4.006,.085,.005);
    block(edge,x,2.018,z0+.039,.06,3.983,.014,.003);
    block(dark,x,2.019,z0-.039,.061,3.982,.014,.003);
    block(dark,x,.021,z0,.177,.042,.217,.009);
    block(teal,x,.097,z0,.092,.144,.118,.008);
    block(bronze,x,.163,z0,.1,.028,.125,.004);
    for(const u of [-1,1]) {
      rod(pin,p(x,.04,z0+u*.084),p(x,.061,z0+u*.084),.018,6,.017);
    }
    for(const y of [.417,1.731,3.088,3.865]) wallBracket(x,y);
    // Socketed grab irons loop back to a second pair of landing feet.
    block(teal,x,4.031,z0,.086,.118,.105,.012);
    block(steel,x,4.018,-.303,.112,.036,.253,.006);
    rod(teal,p(x,4.035,z0),p(x,4.96,z0),.031,12);
    rod(teal,p(x,4.036,-.384),p(x,4.96,-.384),.031,12);
    for(const z of [z0,-.384]) {
      rod(bronze,p(x,4.076,z),p(x,4.145,z),.04,12,.036);
      rod(ivory,p(x,4.707,z),p(x,4.96,z),.033,12);
      rod(pin,p(x,4.687,z),p(x,4.729,z),.038,12);
    }
    const bend=new THREE.TorusGeometry(.107,.033,12,16,pi).rotateY(pi/2);
    add(ivory,bend,x,4.96,-.277);
    rod(dark,p(x,4.034,-.384),p(x,4.081,-.384),.044,12,.04);
  }
  // Shallow anti-slip raised lands on the upper face of each steel rung,
  // with forged ends entering sockets either side.
  for(let k=1;k<=15;k++){
    const y=4*k/15-.022;
    rod(steel,p(-stile,y,z0),p(stile,y,z0),.021,12);
    for(const d of [-1,1])block(rubbed,0,y+.019,z0+d*.008,.406,.006,.007);
    for(const s of [-1,1]){
      const along=x=>p(x*s,y,z0);
      rod(dark,along(.22),along(.272),.022,10,.035);
      rod(bronze,along(.223),along(.241),.028,10);
      rod(dark,along(.323),along(.336),.027,10,.025);
      rod(steel,along(.336),along(.347),.017,6,.016);
    }
  }
  // Half-round hoops with tangent side straps. Offsetting the inner and
  // outer outlines by the strip thickness keeps them solid from either side.
  const hoopZ=.1;
  function ring(y,r,h,m,offset=0) {
    const strip = new THREE.Shape();
    const path=(radius,d)=>{
      let a=[[.332+d,-.188],[.332+d,-.087]];
      for(let i=0;i<=24;i++){
        const angle=i*pi/24;
        a.push([radius*Math.cos(angle),hoopZ+radius*Math.sin(angle)]);
      }
      a.push([-.332-d,-.087],[-.332-d,-.188]);
      return a;
    };
    const points=path(r+.012+offset,.012+offset)
      .concat(path(r-.012+offset,-.012+offset).reverse());
    for (let j=0;j<points.length;j++){
      const [x,z]=points[j];
      if(!j) strip.moveTo(x,-z);else strip.lineTo(x,-z);
    }
    strip.closePath();
    const g=new THREE.ExtrudeGeometry(strip,{depth:h,bevelEnabled:false}).rotateX(-pi/2);
    add(m,g,0,y-h/2);
  }
  const hoops=[
    [1.94,.512,.12],[2.575,.418,.076],[3.24,.418,.076],
    [3.895,.418,.076],[4.614,.418,.094]
  ];
  function polar(a,r,y){return p(r*Math.cos(a),y,hoopZ+r*Math.sin(a));}
  for(let i=0;i<hoops.length;i++){
    const [y,r,h]=hoops[i];
    const end=i===0||i===hoops.length-1;
    ring(y,r,h,oxide);
    ring(y-h/2+.008,r,.016,under,.003);
    ring(y+h/2-.006,r,.012,lip,.003);
    if(end)ring(y,r,.032,ivory,.004);
    for(const s of [-1,1]){
      block(under,s*.342,y,-.143,.029,h+.012,.114,.005);
      for(const q of [-1,1]){
        const hz=-.142+q*.026;
        rod(pin,p(s*.355,y,hz),p(s*.37,y,hz),.016,6,.014);
      }
    }
    // Seven back straps follow the flare of the entrance hoop. Separate
    // rivet heads and doublers allow the construction to read in silhouette.
    for(let j=0;j<=6;j++){
      const a=j*pi/6;
      const q=polar(a,r+.022,y);
      const band=(m,width,height,depth,theta,center)=>{
        const g=new THREE.BoxGeometry(depth,height,width).rotateZ(theta).rotateY(-a);
        add(m,g,center.x,center.y,center.z);
      };
      if(i+1<hoops.length){
        const [y2,r2]=hoops[i+1], b=polar(a,r2+.022,y2);
        const length=q.distanceTo(b), slope=Math.atan2(r-r2,y2-y);
        band(j%3===0?oxide:under,j%3===0?.051:.039,length,.018,slope,q.clone().lerp(b,.5));
      }
      band(oxide,.065,h+.018,.024,0,q);
      rod(pin,polar(a,r+.032,y),polar(a,r+.046,y),.017,8,.013);
    }
  }
  for(const [m,parts] of groups){
    const mesh=new THREE.Mesh(mergeGeometries(parts).translate(0,0,-.114),m);
    mesh.name=m.name;
    prop.add(mesh);
  }
  return prop;
}
