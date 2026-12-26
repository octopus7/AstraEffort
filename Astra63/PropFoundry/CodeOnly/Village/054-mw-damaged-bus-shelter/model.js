import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.55,.37,1];

export function createProp() {
  const root = new T.Group();
  root.name = 'Out of service • Bent bus shelter';
  const V = (...p) => new T.Vector3(...p);
  const paint = (name,color,roughness=.64,metalness=.2) =>
    new T.MeshStandardMaterial({name,color,roughness,metalness,flatShading:true});
  const steel = paint('Blued post enamel',0x263c45,.48,.52);
  const iron = paint('Bare galvanised edges',0x869a99,.44,.64);
  const black = paint('Seals and shadow lines',0x18282d,.81,.16);
  const teal = paint('Petrol blue',0x185261,.54,.35);
  const top = [0x397786,0x346e78,0x46818a].map((c,i)=>paint('Oxidised canopy '+i,c,.57,.45));
  const gold = paint('Saffron enamel',0xe29032,.48);
  const red = paint('Red oxide marker',0xbe5033,.63);
  const cream = paint('Aged ivory',0xf2e4bc,.53,.08);
  const rust = paint('Exposed corrosion',0x8a4831,.89);
  const pane = [0x487683,0x568894,0x42707c,0x5d8f98].map((c,i)=>paint('Smoked glass '+i,c,.25,.28));
  const glint = paint('Sky reflected in glass',0x7ca8ae,.27,.19);
  const chip = paint('Fresh cut glass',0xbce3dc,.21,.13);
  const wood = [0xaa6034,0xbc7340,0x955433].map((c,i)=>paint('Weathered cedar '+i,c,.83,.02));
  const grain = paint('Split cedar',0xe0a665,.89,.02);

  // Batch static pieces by finish inside each named assembly.
  function part(name,at=[0,0,0],rot=[0,0,0]) {
    const g = new T.Group();
    g.name = name;
    g.position.set(...at);
    g.rotation.set(...rot);
    root.add(g);
    return g;
  }
  let section;
  function add(geometry,material,pos=[0,0,0],rot=[0,0,0]) {
    const m = new T.Mesh(geometry,material);
    m.position.set(...pos);
    if(rot.isQuaternion) m.quaternion.copy(rot);
    else m.rotation.set(...rot);
    section.add(m);
    return m;
  }
  function box(mat,x,y,z,w,h,d,r=0,rot) {
    return add(r ? new RoundedBoxGeometry(w,h,d,1,r) : new T.BoxGeometry(w,h,d),mat,[x,y,z],rot);
  }
  function bar(mat,a,b,w,d=w,r=0) {
    const v = V(...a), t = V(...b).sub(v);
    const q = new T.Quaternion().setFromUnitVectors(V(0,1,0),t.clone().normalize());
    return box(mat,...v.addScaledVector(t,.5).toArray(),w,t.length()+.002,d,r,q);
  }
  function disc(mat,x,y,z,r,h=.013,axis='z',sides=8) {
    add(new T.CylinderGeometry(r,r,h,sides),mat,[x,y,z],
      axis==='z' ? [Math.PI/2,0,0] : axis==='x' ? [0,0,Math.PI/2] : [0,0,0]);
  }
  function poly(mat,p,z,thick=.003,at=[0,0],rot) {
    const s = new T.Shape(p.map(a=>new T.Vector2(...a)));
    const g = new T.ExtrudeGeometry(s,{bevelEnabled:false,depth:thick});
    g.translate(0,0,-thick/2);
    return add(g,mat,[...at,z],rot);
  }
  function slab(mat,x,y,z,w,h,d,b=.025) {
    const l=w/2,k=h/2;
    poly(mat,[[-l+b,-k],[l-b,-k],[l,-k+b],[l,k-b],[l-b,k],[-l+b,k],[-l,k-b],[-l,-k+b]],z,d,[x,y]);
  }
  function base(x,z,w=.225,d=.20) {
    box(steel,x,.024,z,w,.048,d,.009);
    box(black,x,.059,z,w*.72,.027,d*.68,.005);
    for(const i of [-1,1]) for(const j of [-1,1])
      disc(iron,x+i*(w/2-.027),.056,z+j*(d/2-.024),.014,.021,'y',6);
  }
  const back = -.67;
  const columns = [-1.68,-.56,.56,1.68];
  section=part('Frame • enamel piers and anchors');
  for(const [x,z] of [...columns.map(x=>[x,back]),[-1.68,.58]]) {
    base(x,z);
    box(steel,x,1.175,z,.095,2.25,.096,.009);
    box(teal,x,.212,z,.127,.305,.119,.009);
    box(iron,x,.373,z,.134,.035,.125,.006);
    box(black,x,2.162,z,.137,.193,.14,.007);
    box(gold,x,2.09,z,.14,.038,.145,.004);
    for(const y of [.135,.286,2.18])
      for(const k of [-1,1]) disc(iron,x,y,z+k*(y>2 ? .071:.062),.014,.011,'z',6);
    for(const y of [1.015,1.135]) box(y<1.1 ? gold:cream,x,y,z,.1,.044,.102);
    poly(rust,[[0,0],[.02,.05],[.026,.049],[.023,.121],[-.012,.07]],z+.0488,.002,[x-.02,.395]);
  }
  for(const y of [.316,2.206]) {
    box(steel,0,y,back,3.38,.09,.078,.005);
    box(steel,-1.68,y,-.045,.078,.09,1.26,.005);
    box(teal,.0,y+.002,back-.044,3.22,.041,.017);
  }
  for(const x of columns) {
    const end = x>1 ? .52 : x>0 ? .20 : .61;
    const high = x>1 ? 2.28 : x>0 ? 2.31 : 2.296;
    bar(steel,[x,1.995,back],[x,high,end-.14],.058,.06,.005);
    bar(steel,[x,2.185,back],[x,high,end],.082,.071,.004);
    for(const i of [-1,1]) disc(iron,x+i*.049,2.015,back,.026,.011,'x',6);
  }

  // Each perimeter segment holds an irregular radial shard. Clip paint and
  // reflection shapes to the shard so all the holes pass through the pane.
  function clip(points,f) {
    const out=[];
    for(let j=0;j<points.length;j++) {
      const a=points[j], b=points[(j+1)%points.length];
      const u=f(...a), v=f(...b);
      if(u>=0) out.push(a);
      if((u>0 && v<0)||(u<0 && v>0))
        out.push(a.map((x,i)=>x+(b[i]-x)*u/(u-v)));
    }
    return out;
  }
  function glass(name,at,yaw,w,cx,cy,damage,seed) {
    section=part(name,at,[0,yaw,0]);
    const l=-w/2, r=w/2, b=.349, t=2.173;
    for(const x of [l,r]) box(black,x,1.26,0,.023,1.84,.052);
    for(const y of [b,t]) box(black,0,y,0,w,.033,.053);
    const boundary=[[l,b],[l+.32*w,b],[r-.19*w,b],[r,b],[r,.91],[r,1.33],[r,1.99],[r,t],[.18*w,t],[-.17*w,t],[l,t],[l,1.75],[l,1.38],[l,.74]];
    const m=boundary.length;
    const scale=[.84,.61,.77,.89,.49,.91,.67,.82,.55,.84,.68,.98,.42,.75];
    const point=(p,k)=>[cx+(p[0]-cx)*k,cy+(p[1]-cy)*k];
    const inner=boundary.map((p,i)=>point(p,scale[(i+seed)%m]*damage));
    for(let i=0;i<m;i++) {
      const next=(i+1)%m;
      const a=boundary[i], b2=boundary[next], c=inner[next], d=inner[i];
      const tooth=point([(c[0]+d[0])/2,(c[1]+d[1])/2],i%2 ? .72:1.19);
      const pts=[a,b2,c,tooth,d];
      const center=[0,1].map(j=>pts.reduce((s,p)=>s+p[j],0)/5);
      const shell=pts.map(p=>p.map((q,k)=>q*.988+center[k]*.012));
      poly(pane[(i*3+seed+(i>>2))%4],shell,0,.017);
      for(const [h,k] of [[shell[2],shell[3]],[shell[3],shell[4]]])
        bar(chip,[...h,0],[...k,0],.011,.021);
      if(i%3!==1) bar(glint,[...shell[0],0],[...shell[4],0],.007,.020);
      for(const [func,low,high,mat] of [
        [(x,y)=>y-.98*x,1.67,1.81,glint],
        [(x,y)=>y-.98*x,1.864,1.899,glint],
        [(x,y)=>y,1.042,1.088,cream],
        [(x,y)=>y,.997,1.018,gold]
      ]) {
        const p=clip(clip(shell,(x,y)=>func(x,y)-low),(x,y)=>high-func(x,y));
        if(p.length>=3) for(const side of [-1,1]) poly(mat,p,.0094*side,.0024);
      }
    }
  }
  glass('Broken glass • garden end',[-1.68,0,-.045],Math.PI/2,1.158,-.08,1.52,.23,2);
  glass('Broken glass • west',[-1.12,0,back],0,1.035,.09,1.44,.32,8);
  glass('Broken glass • centre',[0,0,back],0,1.035,-.09,1.33,.96,1);
  glass('Broken glass • east',[1.12,0,back],0,1.035,.025,1.30,1,5);

  // The rolled roof is lofted through a run of folded ribs. The deformation
  // increases from the sound rear beam to the torn front gutter.
  section=part('Canopy • ribbed zinc and torn gutter');
  const xs=[-1.89,-1.67,-1.11,-.56,0,.45,.67,.91,1.12,1.37,1.68,1.88];
  const zs=[-.865,-.69,-.36,.04,.39,.625,.885];
  const kink=[0,0,0,0,0,-.045,-.26,-.52,-.27,-.36,.015,.155];
  const fold=[0,0,0,0,0,-.008,-.06,-.23,-.13,-.39,-.21,-.175];
  function roof(i,j,h=0) {
    const z=zs[j], a=Math.max(0,(z+.63)/1.515);
    return [xs[i],2.48-.31*(z-.035)**2+kink[i]*a**1.35+h,z+fold[i]*a**2];
  }
  function tile(mat,corners,dy) {
    const bottom=corners.map(([x,y,z])=>[x,y-dy,z]);
    const pts=[...corners,...bottom];
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pts.flat(),3));
    g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,1,0,0,1,0,1,1,0,1],2));
    g.setIndex([0,2,1,0,3,2,4,5,6,4,6,7,0,1,5,0,5,4,1,2,6,1,6,5,2,3,7,2,7,6,3,0,4,3,4,7]);
    const faces=g.toNonIndexed();
    for(let j=12;j<36;j+=6) {
      const unit=[[0,1],[1,1],[1,0],[0,1],[1,0],[0,0]];
      unit.forEach(([u,v],k)=>faces.attributes.uv.setXY(j+k,u,v));
    }
    faces.computeVertexNormals();
    add(faces,mat);
  }
  const last=zs.length-1;
  for(let i=0;i<xs.length;i++) {
    for(let j=0;j<last;j++) {
      const a=roof(i,j), b=roof(i,j+1);
      if(i<xs.length-1 && !(i===8 && j===4)) {
        tile(top[(i+1)%3],[a,roof(i+1,j),roof(i+1,j+1),b],.066);
      }
      if([0,1,2,3,4,5,7,9,10,11].includes(i)) {
        const end=i===0 || i===11;
        bar(end ? steel:teal,roof(i,j,-.018),roof(i,j+1,-.018),end ? .066:.029,end ? .135:.075);
        if(end) bar(gold,roof(i,j,.043),roof(i,j+1,.043),.069,.019);
      }
    }
    if(i===xs.length-1) break;
    for(const j of [0,last]) {
      const broken=i===8 && j===last;
      const end=(dy)=>broken ? [1.27,1.72+dy,.88]:roof(i+1,j,dy);
      bar(teal,roof(i,j,-.067),end(-.067),.143,.104);
      bar(cream,roof(i,j,-.038),end(-.038),.037,.11);
      bar(gold,roof(i,j,-.117),end(-.117),.025,.111);
      if(!broken) disc(iron,...roof(i,j,-.077).map((x,k)=>k===2 ? x+(j ? .056:-.056):x),.014);
    }
    if(i<6) for(const j of [1,3,5])
      disc(iron,...roof(i,j,.024),.014,.015,'y',6);
  }
  for(const [x,j,u,w] of [[-1.53,3,.42,.18],[-1.40,3,.33,.08],[-.76,4,.66,.10],[-.794,4,.512,.056],[-.37,2,.52,.19],[.033,3,.38,.102],[.16,3,.28,.047],[.235,4,.45,.105]]) {
    const a=roof(0,j),b=roof(0,j+1);
    const y=a[1]+(b[1]-a[1])*u;
    const z=a[2]+(b[2]-a[2])*u;
    const angle=-Math.PI/2-Math.atan2(b[1]-a[1],b[2]-a[2]);
    poly(w>.09 ? rust:iron,[[0,0],[w*.47,-.012],[w,-.009],[w*.63,.009],[w*.26,.012]],z,.003,[x,y+.001],[angle,0,0]);
  }
  bar(rust,[1.37,1.867,.496],[1.37,1.71,.62],.041,.044);
  bar(iron,[1.37,1.71,.62],[1.50,1.59,.66],.041,.038);
  bar(black,[1.13,1.94,.74],[1.17,1.67,.81],.015,.016);
  bar(black,[1.17,1.67,.81],[1.125,1.54,.855],.015,.016);
  for(const x of [-1.44,-.925,-.875,-.21,.025,.274]) {
    const y=2.18+.012*Math.cos(x*10);
    poly(rust,[[0,0],[.043,-.034],[.063,-.019],[.11,-.022],[.062,.009]],.938,.003,[x,y]);
  }

  // Buckled steel legs carry a single tilted slatted seat.
  section=part('Bench • buckled support legs');
  for(const [x,y] of [[-1.065,.486],[.755,.217]]) {
    base(x,-.105,.175,.345);
    const dx=x>0 ? -.10 : .013;
    bar(steel,[x,.064,-.105],[x+dx,y*.62,-.105],.094,.147,.006);
    bar(steel,[x+dx,y*.62,-.105],[x,y,-.105],.094,.147,.006);
    box(iron,x,y,-.105,.105,.067,.544,.008,[0,0,-.147]);
    for(const z of [-.244,.065]) disc(black,x+.055,y,z,.019,.012,'x');
  }
  section=part('Bench • split cedar seat',[-.155,.352,-.105],[0,0,-.147]);
  box(steel,0,-.026,0,2.145,.088,.113,.012);
  for(const x of [-.92,.92]) {
    bar(teal,[x,-.031,-.22],[x,.585,-.34],.069,.079,.008);
    bar(iron,[x,.01,.23],[x,.287,.18],.043,.046,.005);
    bar(iron,[x,.287,.18],[x,.298,-.279],.046,.046,.005);
    box(teal,x,.311,-.048,.081,.054,.407,.012);
    disc(iron,x,.312,.159,.015,.01);
  }
  for(const [i,z] of [-.195,-.066,.066,.195].entries()) {
    const end=i===3 ? 1.023 : 1.168-i*.024;
    box(wood[i%3],(end-1.19)/2,.067,z,end+1.19,.066,.116,.01);
    for(const x of [-.92,.92]) disc(steel,x,.102,z,.015,.008,'y');
    box(grain,-.61+i*.14,.1004,z+.02,.46-i*.048,.0017,.004);
  }
  for(const [i,y] of [.288,.45,.61].entries()) {
    const z=-.204-y*.193;
    const end=i===2 ? .42 : 1.145;
    if(i===2) {
      poly(wood[1],[[-1.19,-.068],[end-.136,-.068],[end+.061,-.031],[end-.104,-.016],
        [end,.035],[end-.188,.014],[end-.092,.068],[-1.19,.068]],z,.063,[0,y],[-.19,0,0]);
      poly(wood[0],[[.708,-.068],[1.134,-.068],[1.134,.068],[.61,.068],[.765,.027],[.648,.018],[.812,-.026]],z,.063,[0,y],[-.19,0,0]);
    } else box(wood[i],0,y,z,end*2,.139,.065,.012,[-.19,0,0]);
    for(const x of [-.92,.92]) disc(iron,x,y,z+.035,.015,.011,'z',6);
    for(const [x,j] of [[-.76,1],[-.57,-1],[-.24,-1],[.78,1]])
      poly(i===1 ? rust:grain,[[0,0],[.067,.006],[.173,.002],[.052,-.006]],z+.033-.19*j*.028,.002,[x,y+j*.028],[-.19,0,0]);
  }

  // Double-sided enamel route flag, its pole kinked above the bollard.
  section=part('Route • kerbside socket and post');
  base(2.06,-.204,.246,.246);
  disc(black,2.06,.226,-.204,.092,.331,'y',10);
  disc(iron,2.06,.402,-.204,.095,.036,'y',10);
  for(const y of [.156,.274]) disc(gold,2.06,y,-.204,.095,.043,'y',10);
  section=part('Route • leaning post',[2.06,.398,-.204],[0,0,-.159]);
  disc(steel,0,1.196,0,.048,2.483,'y',10);
  for(const y of [.073,.961,1.037,1.582,2.22])
    disc(y===.961 ? gold:iron,0,y,0,.052,.041,'y',10);
  section=part('Route • bus pictogram and stop diagram',[2.389,2.445,-.204],[0,.15,-.159]);
  slab(steel,0,0,0,.660,1.026,.109,.061);
  for(const s of [-1,1]) {
    const z=d=>d*s;
    slab(cream,0,0,z(.056),.615,.98,.017,.052);
    slab(teal,0,.153,z(.067),.563,.607,.012,.042);
    slab(cream,0,.166,z(.078),.35,.37,.016,.046);
    slab(steel,0,.202,z(.09),.288,.157,.012,.015);
    box(gold,0,.318,z(.09),.133,.03,.009);
    for(const side of [-1,1]) {
      box(cream,.193*side,.173,z(.081),.035,.082,.013,.005);
      box(cream,.109*side,-.038,z(.08),.058,.077,.014,.006);
      disc(gold,.107*side,.053,z(.092),.026,.014);
      disc(steel,.107*side,.053,z(.100),.017,.006);
    }
    box(teal,0,.05,z(.087),.087,.021,.01);
    const stops=[[-.22,-.347],[-.071,-.347],[.054,-.231],[.219,-.231]];
    for(let i=0;i<3;i++) bar(teal,[...stops[i],z(.068)],[...stops[i+1],z(.068)],.028,.013);
    for(const [i,[x,y]] of stops.entries()) {
      disc(i===1 ? red:teal,x,y,z(.075),i===1 ? .049:.033,.016,'z',12);
      disc(cream,x,y,z(.085),.016,.009,'z',10);
    }
    box(gold,0,-.437,z(.068),.498,.027,.013);
  }
  section=part('Debris • fallen glass and splinters');
  const debris=[
    [-1.36,.11,.074],[-1.44,.245,.046],[-1.20,.256,.071],[-.64,-.33,.096],[-.351,.56,.062],
    [-.12,.37,.099],[-.257,.259,.064],[-.12,.178,.047],[.21,.15,.07],[.87,.37,.103],
    [.672,.462,.052],[.722,.733,.064],[1.03,.47,.111],[1.169,.508,.038],[1.033,.615,.043],
    [1.34,.27,.085],[1.524,.134,.121],[1.552,-.075,.044],[1.666,.081,.049],[1.562,.483,.06],
    [1.441,-.37,.072],[1.006,-.163,.074],[1.115,.015,.05],[1.181,-.283,.13],[.923,-.41,.061]
  ];
  for(const [i,[x,z,r]] of debris.entries()) {
    const edge=i%3===2 ? .07:.43;
    poly(i%3===1?glint:pane[i%4],[[-r,0],[.22*r,-.46*r],[.8*r,-.14*r],[r,.25*r],[-.42*r,edge*r]],z,.012,[x,.006],[-Math.PI/2,0,i*1.97]);
  }
  poly(wood[1],[[-.252,-.067],[.18,-.067],[.115,-.025],[.237,.018],[.136,.021],[.202,.063],[-.164,.057],[-.232,.022],[-.11,.006]],.47,.049,[.298,.0245],[-Math.PI/2,0,-.44]);
  for(const g of root.children) {
    const batches=new Map();
    for(const piece of g.children) {
      piece.updateMatrix();
      const geo=piece.geometry.index ? piece.geometry.toNonIndexed() : piece.geometry;
      geo.applyMatrix4(piece.matrix);
      if(!batches.has(piece.material)) batches.set(piece.material,[]);
      batches.get(piece.material).push(geo);
    }
    g.clear();
    for(const [mat,parts] of batches) {
      const mesh=new T.Mesh(mergeGeometries(parts),mat);
      mesh.name=g.name+' / '+mat.name;
      g.add(mesh);
    }
  }
  const bounds=new T.Box3().setFromObject(root,true);
  const center=bounds.getCenter(V());
  for(const g of root.children) {
    g.position.x-=center.x;
    g.position.z-=center.z;
    g.position.y-=bounds.min.y;
  }
  return root;
}
