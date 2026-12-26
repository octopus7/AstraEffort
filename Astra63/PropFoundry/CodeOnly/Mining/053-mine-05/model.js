import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view = [.48,.27,1];

// A wet mine sinker's pneumatic hammer. Long side bolts tie together the three
// castings. The lower stirrup pivots up to change the hexagon drill steel.
export function createProp(){
  const root = new THREE.Group();
  const mat = (name,color,metalness,roughness)=>new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  const enamel = mat('Deep viridian stove enamel',0x24716c,.41,.37);
  const patina = mat('Shadowed green castings',0x23494a,.43,.45);
  const lip = mat('Worn nickel arrises',0x9aa6a0,.78,.37);
  const steel = mat('Oil blued drop forgings',0x465264,.66,.42);
  const iron = mat('Greased iron recesses',0x232d35,.61,.47);
  const brass = mat('Aged brass fittings',0xd69841,.73,.34);
  const bronze = mat('Oxidised bronze glands',0x995831,.62,.39);
  const pipe = mat('Drawn copper oiler line',0xc47345,.68,.34);
  const leather = mat('Waxed oxhide grips',0x78432a,.04,.61);
  const seams = mat('Dark hide grooves',0x402e26,.12,.74);
  const rubber = mat('Graphite rubber air hose',0x303944,.10,.68);
  const key = mat('Vermilion throttle',0xa93826,.34,.43);
  const V = (a)=>new THREE.Vector3(...a);
  const mk = (g,m,x=0,y=0,z=0)=>{
    const mesh = new THREE.Mesh(g,m);
    mesh.position.set(x,y,z);
    root.add(mesh);
    return mesh;
  };
  const cube = (s,p,r,m)=>mk(new RoundedBoxGeometry(...s,1,r),m,...p);
  const lathe = (profile,m,x=0,y=0,z=0,n=24)=>{
    const ring = profile.map(([h,r])=>new THREE.Vector2(r,h));
    const g=new THREE.LatheGeometry(ring,n);
    // A lathe cap collapses one side of each quad onto the axis.
    // Keep the triangular fan and discard the zero-area half.
    const indices=g.index.array,triangles=[],p=g.attributes.position;
    const onAxis=i=>p.getX(i)===0&&p.getZ(i)===0;
    for(let i=0;i<indices.length;i+=3){
      const a=indices[i],b=indices[i+1],c=indices[i+2];
      if(onAxis(a)+onAxis(b)+onAxis(c)<2)triangles.push(a,b,c);
    }
    g.setIndex(triangles);
    return mk(g,m,x,y,z);
  };
  const cyl = (x,y,z,r,h,m,n=16,b=.0016)=>{
    b = Math.min(b,r*.38,h*.28);
    return lathe([[-h/2,0],[-h/2,r-b],[-h/2+b,r],[h/2-b,r],[h/2,r-b],[h/2,0]],m,x,y,z,n);
  };
  const pin = (p,q,r,m,n=12,b=.0013)=>{
    const a=V(p), u=V(q).sub(a);
    const ob=cyl(...a.addScaledVector(u,.5).toArray(),r,u.length(),m,n,b);
    ob.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),u.normalize());
    return ob;
  };
  const hose = (pts,r,m,n=18,k=9)=>mk(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(V)),n,r,k,false),m);
  const band=(y,r,h,m,n=24)=>cyl(0,y,0,r,h,m,n);
  const arc=(x,y,z,r,t,m)=>mk(new THREE.TorusGeometry(r,t,5,20),m,x,y,z).rotation.x=Math.PI/2;

  // Forged cross-bit at the end of the drill steel.
  band(.167,.018,.243,steel,6).rotation.y=Math.PI/6;
  for(let i=0;i<6;i++){
    const t=Math.PI*(2*i+1)/6;
    const m=cube([.0017,.169,.0017],[.0176*Math.sin(t),.142,.0176*Math.cos(t)],.0006,lip);
    m.rotation.y=t;
  }
  lathe([[.003,.008],[.013,.023],[.026,.022],[.039,.018],[.052,.0155],[.056,.016]],steel,0,0,0,12);
  for(let i=0;i<2;i++){
    const chisel = new THREE.Shape();
    chisel.moveTo(-.024,0); chisel.lineTo(.024,0); chisel.lineTo(.024,.011);
    chisel.lineTo(.015,.036); chisel.lineTo(-.015,.036); chisel.lineTo(-.024,.011); chisel.closePath();
    const g = new THREE.ExtrudeGeometry(chisel,{depth:.008,bevelSegments:1,bevelThickness:.0012,bevelSize:.0008});
    g.translate(0,.0008,-.004); g.rotateY(i*Math.PI/2); mk(g,lip);
  }
  band(.228,.020,.012,lip,6);
  band(.242,.026,.018,steel,12);
  band(.253,.021,.006,bronze);
  lathe([[.268,.017],[.268,.032],[.272,.036],[.299,.036],[.301,.040],[.307,.04],[.312,.037],
    [.346,.04],[.364,.053],[.373,.053],[.378,.052],[.378,0]],steel);
  band(.275,.0368,.007,lip);
  band(.317,.042,.013,brass);
  for(const i of [-1,1]){
    cube([.022,.046,.044],[i*.04,.332,0],.006,steel);
    pin([i*.048,.331,0],[i*.062,.331,0],.016,iron);
    pin([i*.057,.331,0],[i*.064,.331,0],.010,lip,6);
  }
  hose([[-.055,.331,0],[-.054,.319,.027],[-.051,.269,.033],[-.036,.246,.028],[0,.243,.027],[.036,.246,.028],[.051,.269,.033],[.054,.319,.027],[.055,.331,0]],.007,steel,28);
  pin([-.021,.243,.027],[.021,.243,.027],.008,lip);

  // Stepped cylinder sleeve and the two collars carrying the tie-bolt bosses.
  lathe([[.371,0],[.371,.056],[.376,.062],[.396,.062],[.402,.057],[.419,.055],[.423,.062],
    [.43,.063],[.439,.061],[.444,.056],[.636,.056],[.649,.058],[.658,.065],[.673,.065],
    [.679,.059],[.709,.059],[.716,.066],[.727,.066],[.731,.062],[.731,0]],enamel);
  band(.378,.063,.006,lip);
  band(.427,.064,.007,patina);
  band(.448,.057,.005,brass);
  band(.635,.057,.004,brass);
  band(.666,.066,.009,patina);
  band(.702,.061,.009,bronze);
  band(.721,.067,.005,lip);
  for(const i of [-1,1]){
    const x=.075*i;
    for(const h of [.394,.704]){
      cube([.052,.042,.048],[i*.06,h,0],.008,enamel);
      cyl(x,h,0,.023,.044,patina);
      const side=h>.5?1:-1;
      cyl(x,h+side*.024,0,.021,.006,lip,12);
      cyl(x,h+side*.036,0,.018,.018,steel,6);
      cyl(x,h+side*.047,0,.010,.006,lip,10);
      cyl(x,h-side*.025,0,.016,.009,bronze);
    }
    cyl(x,.549,0,.0105,.274,steel,12);
    for(const h of [.434,.664]) cyl(x,h,0,.013,.023,lip,12);
  }
  // Paired cast exhaust covers with inset louvres and slotted screws.
  for(const s of [-1,1]){
    cube([.074,.109,.025],[0,.551,.052*s],.010,patina);
    cube([.068,.101,.013],[0,.551,.061*s],.005,enamel);
    for(let k=-2;k<=2;k++){
      cube([.045,.008,.004],[0,.551+k*.013,.067*s],.0017,iron);
      cube([.047,.004,.006],[0,.555+k*.013,.069*s],.0015,patina);
    }
    for(const y of [.511,.591]){
      pin([0,y,.066*s],[0,y,.071*s],.006,brass);
      cube([.008,.0015,.001],[0,y,.071*s],.0003,bronze).rotation.z=.45;
    }
  }
  lathe([[.73,0],[.73,.06],[.737,.061],[.749,.059],[.762,.053],[.786,.049],[.803,.051],[.813,.044],[.813,0]],patina);
  band(.743,.061,.018,brass); band(.748,.062,.003,bronze);
  band(.805,.052,.012,enamel);
  band(.816,.036,.013,steel);
  band(.826,.031,.013,brass,8);

  // Copper oil pipe from the side reservoir to the foot of the cylinder.
  hose([[-.031,.409,.03],[-.052,.421,.049],[-.056,.456,.06],[-.056,.64,.06],[-.046,.676,.071]],.0055,pipe,25);
  for(const h of [.46,.623]){
    cube([.027,.014,.017],[-.044,h,.050],.003,patina).rotation.y=.58;
    cyl(-.056,h,.06,.009,.014,brass,12);
  }
  pin([-.029,.694,.023],[-.029,.694,.075],.015,bronze);
  cyl(-.033,.692,.073,.023,.05,brass,18,.004);
  cyl(-.033,.692,.073,.024,.022,bronze,18);
  cyl(-.033,.724,.073,.017,.015,lip,8);
  cyl(-.033,.733,.073,.011,.006,brass);

  // Forged handle yoke, turned grips and a squeeze throttle.
  for(const i of [-1,1]){
    hose([[i*.019,.78,0],[i*.065,.804,0],[i*.089,.799,0],[i*.109,.792,0]],.023,enamel);
    pin([i*.099,.792,0],[i*.117,.792,0],.030,patina,18,.003);
    pin([i*.113,.792,0],[i*.126,.792,0],.030,brass,18);
    pin([i*.123,.792,0],[i*.251,.792,0],.022,seams);
    for(let k=0;k<10;k++){
      const x=.126+k*.012;
      const rad=.023+.0023*Math.sin(k*Math.PI/9);
      pin([i*x,.792,0],[i*(x+.0115),.792,0],rad,leather,14,.0015);
    }
    pin([i*.245,.792,0],[i*.252,.792,0],.026,brass,18);
    pin([i*.252,.792,0],[i*.263,.792,0],.026,steel,16,.004);
    pin([i*.262,.792,0],[i*.265,.792,0],.011,lip,8);
  }
  cube([.026,.048,.027],[.094,.823,0],.005,patina);
  pin([.094,.837,-.02],[.094,.837,.02],.008,brass);
  cube([.116,.011,.024],[.151,.835,0],.005,key).rotation.z=-.083;

  // Air cock, a cloth-reinforced return bend and the hose union.
  pin([.037,.757,-.018],[.107,.736,-.018],.018,steel);
  pin([.067,.748,-.018],[.087,.742,-.018],.024,brass,6);
  pin([.096,.739,-.018],[.117,.732,-.018],.020,bronze,12);
  const path=[[.107,.735,-.018],[.177,.692,-.018],[.202,.613,-.031],[.189,.50,-.052],
    [.154,.36,-.057],[.134,.191,-.048],[.138,.095,-.018],[.165,.045,.023],[.211,.025,.063],[.30,.025,.113]];
  hose(path,.016,rubber,48,12);
  for(const [a,b] of [[0,1],[9,8]]){
    const foot=V(path[a]), d=V(path[b]).sub(foot).normalize();
    const ferrule=(u,v,r,m,n=14)=>pin(foot.clone().addScaledVector(d,u).toArray(),foot.clone().addScaledVector(d,v).toArray(),r,m,n);
    ferrule(0,.04,.018,bronze);
    for (const s of [.007,.019,.031]) ferrule(s,s+.005,.020,brass);
    if(a){
      ferrule(-.025,.002,.024,brass,8);
      ferrule(-.046,-.023,.019,bronze);
      ferrule(-.047,-.042,.021,brass);
      ferrule(-.048,-.047,.013,iron);
    }
  }
  for(const h of [.36,.413,.759]) arc(0,h,0,h===.36?.051:h===.413?.055:.054,.0018,bronze);
  const c=new THREE.Box3().setFromObject(root,true).getCenter(new THREE.Vector3());
  for(const o of root.children){o.position.x-=c.x;o.position.z-=c.z;}
  return root;
}
