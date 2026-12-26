import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Tandem front drums, geared rear axle. The smokebox faces +X.
export const view = [.82,.48,1];
export function createProp(){
  const root=new THREE.Group(), batches=new Map(), V=THREE.Vector3, pi=Math.PI;
  const finish=(name,c,m=.27,r=.46)=>new THREE.MeshStandardMaterial({name,color:c,metalness:m,roughness:r});
  const green=finish('Brunswick green vitreous enamel',0x166053),
        edge=finish('Raised green cast mouldings',0x328171),
        deep=finish('Deep green running gear',0x123e3b),
        red=finish('Vermilion lacquered wheel centres',0xb33725),
        darkred=finish('Oxide red gear webs',0x772a22),
        brass=finish('Burnished yellow brass',0xe4ad51,.61,.33),
        line=finish('Old straw coach lining',0xf2cd7d,.29,.4),
        copper=finish('Annealed copper steam pipe',0xc16a37,.58,.36),
        iron=finish('Graphite black iron',0x333d42,.45,.57),
        steel=finish('Satin steel shafts',0x97a4a6,.68,.34),
        cast=finish('Blue grey cast steel',0x495a61,.53,.55),
        tread=finish('Road polished rolling surfaces',0x829299,.54,.49),
        wear=finish('Drum edge wear',0xa7ada8,.57,.48),
        well=finish('Oiled recesses',0x202d2e,.3,.63),
        wood=finish('Oiled ash footboards',0x95512b,.08,.62),
        roof=finish('Painted green canopy cloth',0x326c5f,.1,.68),
        lining=finish('Varnished canopy soffit',0xce974d,.13,.57);
  function put(g,m,x,y,z,rx=0,ry=0,rz=0){
    if(rx)g.rotateX(rx); if(ry)g.rotateY(ry); if(rz)g.rotateZ(rz);
    g.translate(x,y,z);
    if(!batches.has(m))batches.set(m,[]);
    batches.get(m).push(g.index?g.toNonIndexed():g);
  }
  const box=(m,x,y,z,w,h,d,b=0,a=0)=>put(b?new RoundedBoxGeometry(w,h,d,1,b):new THREE.BoxGeometry(w,h,d),m,x,y,z,0,0,a);
  function cyl(m,x,y,z,r,l,axis='y',n=28,r2=r){
    put(new THREE.CylinderGeometry(r2,r,l,n),m,x,y,z,axis==='z'?pi/2:0,0,axis==='x'?-pi/2:0);
  }
  function ring(m,x,y,z,r,t,d,axis='z',n=36,b=.006){
    b=Math.min(b,t*.44,d*.44);
    const a=r-t,h=d/2;
    const profile=[[a,-h],[r-b,-h],[r,-h+b],[r,h-b],[r-b,h],[a,h],[a,-h]];
    put(new THREE.LatheGeometry(profile.map(q=>new THREE.Vector2(...q)),n),m,x,y,z,axis==='z'?pi/2:0,0,axis==='x'?-pi/2:0);
  }
  function pipe(m,r,...p){
    let pts=p.map(q=>new V(...q));
    if(pts.length===2){
      const v=pts[1].clone().sub(pts[0]),c=pts[0].clone().lerp(pts[1],.5);
      const g=new THREE.CylinderGeometry(r,r,v.length(),10);
      g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V(0,1,0),v.normalize()));
      put(g,m,...c.toArray());
    }else put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),pts.length*3,r,8,false),m,0,0,0);
  }
  function radial(n,fn,shift=0){for(let i=0;i<n;i++){let a=shift+i*2*pi/n;fn(Math.cos(a),Math.sin(a),a);}}
  function studs(x,y,z,r,n,size,m=brass){
    radial(n,(c,s)=>cyl(m,x+r*c,y+r*s,z,size,size*.9,'z',6));
  }
  const sides=[-1,1], rear=-1.32,front=1.545;
  // Coal bunker, ladder, flanged frame rails and floor of the driving stand.
  box(iron,-1.135,.965,0,2.19,.205,1.12,.041);
  for(let i=0;i<8;i++)box(wood,-2.128+i*.174,1.089,0,.167,.076,1.13,.009);
  box(green,-2.036,1.356,0,.392,.614,1.147,.049);
  box(deep,-2.035,1.659,0,.443,.072,1.19,.023);
  box(well,-2.035,1.692,0,.34,.022,1.08);
  for(let i=0;i<12;i++){
    const a=i*2.4;
    put(new THREE.DodecahedronGeometry(.087+.016*Math.sin(i)),iron,-2.04+.075*Math.cos(a),1.698+.02*Math.sin(a),-.45+i*.08,a,0,a);
  }
  box(brass,-2.239,1.359,0,.015,.45,1.01);
  box(green,-2.252,1.359,0,.017,.425,.978);
  box(darkred,-2.238,.968,0,.124,.20,1.34,.022);
  for(const z of [-.54,-.38,.38,.54])cyl(steel,-2.311,.971,z,.027,.028,'x',6);
  for(const y of [.916,1.027])box(iron,-2.35,y,0,.198,.041,.182,.016);
  cyl(steel,-2.395,.976,0,.038,.215,'y',12);
  for(const s of sides){
    for(let i=0;i<2;i++)box(cast,-2.187,.53+i*.197,s*.453,.32,.034,.228,.012);
    pipe(iron,.025,[-2.061,.51,s*.466],[-2.061,.961,s*.466]);
    box(deep,-.683,1.158,s*.498,2.523,.182,.101,.018);
    box(red,-.689,1.164,s*.557,2.50,.112,.028);
    for(let i=0;i<10;i++)cyl(steel,-1.82+i*.244,1.165,s*.578,.017,.022,'z',6);
  }
  // Backhead, horizontal lagged boiler and raised riveted smoke door.
  box(deep,-1.05,1.515,0,.49,.96,1.063,.106);
  box(green,-1.301,1.529,0,.085,.805,.922,.041);
  cyl(green,-.233,1.553,0,.482,1.335,'x',48);
  for(const x of [-.834,-.4,.055,.411]){
    ring(deep,x,1.553,0,.499,.027,.082,'x');
    ring(brass,x,1.553,0,.51,.016,.041,'x');
  }
  cyl(iron,.789,1.553,0,.485,.684,'x',44);
  for(const x of [.481,1.096])ring(cast,x,1.553,0,.505,.03,.062,'x');
  cyl(cast,1.134,1.553,0,.426,.069,'x',40);
  cyl(iron,1.184,1.553,0,.394,.044,'x',40,.349);
  ring(brass,1.2,1.553,0,.346,.014,.014,'x');
  cyl(brass,1.229,1.553,0,.079,.075,'x',16);
  radial(12,(c,s)=>cyl(steel,1.177,1.553+.394*c,.394*s,.019,.029,'x',6));
  for(const s of sides){
    pipe(steel,.02,[1.26,1.553,0],[1.26,1.553+s*.15,s*.074]);
    for(let i=0;i<7;i++)cyl(cast,.533+i*.084,1.612,s*.483,.015,.019,'z',8);
  }
  // Flared chimney, brass lip and open dark throat.
  cyl(cast,.833,2.031,0,.282,.17,'y',32,.213);
  cyl(iron,.833,2.621,0,.186,1.081,'y',32,.148);
  cyl(brass,.833,2.153,0,.196,.057);
  cyl(cast,.833,3.147,0,.157,.142,'y',28,.217);
  ring(iron,.833,3.24,0,.232,.067,.105,'y');
  ring(brass,.833,3.297,0,.245,.067,.049,'y');
  cyl(well,.833,3.231,0,.17,.014);
  // Steam dome, top valve and copper feed line.
  cyl(deep,-.288,2.03,0,.234,.106);
  cyl(brass,-.288,2.17,0,.177,.246);
  put(new THREE.SphereGeometry(.177,22,10,0,2*pi,0,pi/2),brass,-.288,2.285,0);
  cyl(copper,-.288,2.1,0,.199,.035);
  cyl(iron,-.288,2.454,0,.064,.088);
  cyl(brass,-.288,2.526,0,.043,.093);
  cyl(brass,-.288,2.579,0,.073,.031);
  pipe(copper,.031,[-.268,2.259,.122],[-.023,2.277,.151],[.144,2.253,.22],[.166,2.09,.396],[.18,2.038,.501]);
  cyl(brass,-.805,2.228,-.22,.039,.45,'y',14);
  cyl(brass,-.805,2.49,-.22,.067,.162,'y',16);
  cyl(iron,-.805,2.434,-.22,.071,.022);
  // Front castings hang from a vertical kingpin and arched transverse yoke.
  box(deep,1.346,1.558,0,.435,.225,.324,.04);
  cyl(cast,front,1.633,0,.142,.349);
  cyl(brass,front,1.834,0,.115,.086,'y',12);
  cyl(deep,front,1.525,0,.215,.117);
  box(green,front,1.461,0,.212,.141,2.023,.031);
  box(edge,front,1.543,0,.241,.039,2.023,.017);
  cyl(iron,front,.667,0,.122,2.165,'z');
  for(const s of sides){
    const z=s*.468;
    cyl(cast,front,.667,z,.648,.851,'z',48);
    ring(tread,front,.667,z,.667,.07,.861,'z',48,.013);
    for(const offset of [-.395,.395])ring(wear,front,.667,z+offset,.668,.007,.019,'z',48);
    cyl(iron,front,.667,s*.907,.586,.028,'z',44);
    cyl(green,front,.667,s*.926,.519,.048,'z',40);
    ring(edge,front,.667,s*.944,.503,.052,.038);
    ring(line,front,.667,s*.955,.446,.019,.018);
    studs(front,.667,s*.963,.391,10,.023,steel);
    radial(8,(c,t,a)=>box(deep,front+.257*c,.667+.257*t,s*.961,.24,.041,.024,0,a));
    cyl(cast,front,.667,s*.967,.213,.106,'z');
    box(deep,front,1.09,s*1.013,.217,.878,.098,.045);
    box(green,front,1.117,s*1.071,.157,.776,.041,.018);
    box(line,front,1.115,s*1.098,.028,.562,.008);
    cyl(green,front,.667,s*1.044,.178,.154,'z');
    cyl(brass,front,.667,s*1.139,.106,.062,'z',12);
    cyl(cast,front,.667,s*1.18,.058,.028,'z',8);
    cyl(steel,front,1.421,s*1.097,.041,.027,'z',6);
    // Front mud scraper and its trussed brackets.
    pipe(cast,.029,[front,.698,s*1.033],[2.21,.965,s*.983],[2.21,.965,s*.855]);
    pipe(cast,.025,[front,1.241,s*1.025],[2.21,.965,s*.983]);
  }
  box(cast,2.189,.968,0,.062,.13,1.954,.018,-.32);
  box(steel,2.195,.911,0,.058,.035,1.954);
  // Two open cast drive wheels with double steel tyres and bolted hubs.
  cyl(iron,rear,.905,0,.16,2.17,'z');
  for(const s of sides){
    let z=s*.857;
    ring(tread,rear,.905,z,.905,.092,.531,'z',52,.013);
    ring(iron,rear,.905,z,.833,.056,.487,'z',48);
    for(let dz of [-.239,.239])ring(wear,rear,.905,z+dz,.906,.014,.024,'z',52);
    ring(darkred,rear,.905,z,.786,.049,.255,'z',44);
    ring(red,rear,.905,z+s*.145,.798,.074,.063,'z',48);
    ring(line,rear,.905,z+s*.182,.771,.016,.016,'z',48);
    radial(12,(c,t,a)=>{
      box(red,rear+.451*c,.905+.451*t,z,.634,.092,.152,.014,a);
      box(darkred,rear+.472*c,.905+.472*t,z+s*.08,.541,.033,.018,0,a);
      cyl(steel,rear+.847*c,.905+.847*t,z+s*.275,.022,.022,'z',6);
    },.07);
    cyl(red,rear,.905,z,.245,.421,'z');
    cyl(darkred,rear,.905,s*1.088,.216,.063,'z');
    studs(rear,.905,s*1.131,.172,8,.024);
    cyl(red,rear,.905,s*1.153,.134,.093,'z');
    cyl(brass,rear,.905,s*1.226,.109,.065,'z',12);
    cyl(copper,rear,.905,s*1.264,.075,.028,'z');
    // Compact steam chest, polished connecting rod and outboard flywheel.
    box(deep,.028,1.897,s*.488,.745,.136,.259,.029);
    cyl(green,.225,2.037,s*.544,.146,.462,'x');
    for(const x of [.012,.429])cyl(brass,x,2.037,s*.544,.159,.05,'x');
    box(red,.225,2.204,s*.544,.3,.077,.207,.026);
    cyl(steel,-.18,2.037,s*.544,.034,.432,'x',14);
    const fy=2.183;
    box(deep,-.775,1.998,s*.364,.201,.376,.174,.035);
    cyl(brass,-.775,fy,s*.423,.112,.174,'z',16);
    cyl(iron,-.775,fy,s*.516,.075,.675,'z');
    ring(iron,-.775,fy,s*.604,.363,.081,.085,'z',36);
    const zf=s*.761;
    ring(red,-.775,fy,zf,.444,.066,.112,'z');
    ring(steel,-.775,fy,zf,.451,.016,.092,'z');
    ring(brass,-.775,fy,zf+s*.059,.423,.012,.011,'z');
    radial(6,(c,t,a)=>box(red,-.775+.226*c,fy+.226*t,zf,.34,.053,.079,.008,a),.39);
    cyl(red,-.775,fy,zf,.098,.168,'z');
    cyl(brass,-.775,fy,s*.861,.073,.048,'z',10);
    box(cast,-.093,2.037,s*.714,.244,.105,.404,.018);
    pipe(steel,.037,[-.584,fy+.081,s*.879],[-.13,2.037,s*.879]);
    for(const [x,y] of [[-.584,fy+.081],[-.13,2.037]]){
      cyl(brass,x,y,s*.868,.064,.089,'z',12);
      cyl(iron,x,y,s*.928,.031,.03,'z',6);
    }
    pipe(copper,.024,[-.775,1.363,s*.511],[.147,1.363,s*.511],[.591,1.363,s*.511],[.634,1.551,s*.496]);
    for(const x of [-.428,.18,.488])cyl(brass,x,1.363,s*.513,.039,.055,'x',10);
    pipe(iron,.022,[-.645,1.078,s*.401],[.153,.926,s*.57],[.911,.876,s*.819],[1.48,.99,s*.997]);
  }
  // Driver's station. Raised gauge, valve handles, circular steering wheel.
  cyl(iron,-1.368,1.543,0,.217,.066,'x');
  cyl(cast,-1.412,1.543,0,.151,.041,'x');
  for(const s of sides){
    cyl(brass,-1.38,1.869,s*.258,.094,.076,'x');
    cyl(line,-1.422,1.869,s*.258,.074,.014,'x');
    pipe(iron,.009,[-1.432,1.869,s*.258],[-1.432,1.912,s*.224]);
    pipe(copper,.016,[-1.369,1.359,s*.34],[-1.372,1.638,s*.343],[-1.372,1.814,s*.258]);
  }
  pipe(iron,.034,[-1.543,1.116,.355],[-1.543,2.018,.355]);
  ring(wood,-1.543,2.039,.355,.204,.03,.039,'y',24);
  radial(4,(c,t)=>pipe(brass,.014,[-1.543,2.04,.355],[-1.543+c*.19,2.04,.355+t*.19]));
  cyl(brass,-1.543,2.046,.355,.05,.075);
  // Cambered wooden canopy with cloth top, rolled edges and curved fascia.
  for(const s of sides)for(const x of [-2.139,-.553]){
    const z=s*(x< -1?.534:.443);
    cyl(deep,x,2.289,z,.031,1.318,'y',12);
    for(const y of [1.738,2.811])cyl(brass,x,y,z,.049,.128,'y',12);
    pipe(brass,.018,[x,2.672,z],[x+(x< -1?.245:-.245),2.934,z]);
  }
  function hood(m,y,w,d,h){
    const p=new THREE.Shape();
    p.moveTo(-d,y); p.quadraticCurveTo(0,y+.275,d,y);
    p.lineTo(d,y-h);p.quadraticCurveTo(0,y+.275-h,-d,y-h);p.closePath();
    const g=new THREE.ExtrudeGeometry(p,{depth:w,bevelSize:.007,bevelThickness:.007,bevelSegments:1,curveSegments:10});
    put(g,m,-1.34-w/2,0,0,0,pi/2);
  }
  hood(lining,2.931,2.09,.846,.059);
  hood(roof,3.012,2.175,.89,.081);
  for(const x of [-2.368,-1.34,-.312]) {
    pipe(deep,.013,...Array.from({length:9},(_,i)=>[x,3.1565-.1375*((i-4)/4)**2,.89*(i-4)/4]));
  }
  for(const s of sides){
    box(deep,-1.34,2.909,s*.853,2.184,.137,.066,.014);
    box(line,-1.34,2.883,s*.891,2.147,.019,.009);
    for(const x of [-2.302,-.379])cyl(brass,x,2.929,s*.897,.024,.018,'z',8);
  }
  for(const [material,geos] of batches){
    const mesh=new THREE.Mesh(mergeGeometries(geos).translate(.099933,.001,0),material);
    mesh.name=material.name; root.add(mesh);
  }
  return root;
}
