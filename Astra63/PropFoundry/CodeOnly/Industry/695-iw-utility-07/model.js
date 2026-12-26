import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[1.044,.641,.88];

// Bolt the saddle to a timber telegraph pole of approximately 320 mm
// diameter. Origin is the bottom of the plate on the pole tangent.
// The step is deployed by default. Positive Z projects away from the pole.
export function setState(root,active){
  root.getObjectByName('Hinged footrest').rotation.x=active?-Math.PI/2:0;
}

export function createProp(){
  const root=new THREE.Group();
  root.name='Telegraph pole climbing step';
  const moving=new THREE.Group();
  moving.name='Hinged footrest';
  moving.position.set(0,.125,.096);
  root.add(moving);
  let group=root;
  const bins=new Map([[root,new Map()],[moving,new Map()]]);
  const mat=(name,color,roughness=.502,metalness=.427)=>new THREE.MeshStandardMaterial({name,color,roughness,metalness});
  const teal=mat('Weathered bottle enamel',0x245354),
    pale=mat('Exposed green iron',0x457270,.556,.38),
    black=mat('Oil stained cast iron',0x253339,.558,.542),
    iron=mat('Blued iron casting',0x404f56,.568,.506),
    bright=mat('Worn tread edges',0x9ba5a5,.379,.668),
    tin=mat('Galvanised steel',0x747d80,.466,.624),
    rust=mat('Red primer',0x8d3e28,.63,.33),
    red=mat('Oxide red lead paint',0xbc4d2a,.51,.35),
    gold=mat('Gunmetal bronze',0xd79b50,.351,.656),
    ochre=mat('Old copper washers',0xa96a3c,.449,.609),
    grease=mat('Bearing grease',0x252223,.63,.173);
  const sides=[-1,1],{sin,cos,PI}=Math;
  let seed=695;
  const patina=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const V=(...a)=>new THREE.Vector3(...a);
  function put(m,g,x=0,y=0,z=0){
    const batch=bins.get(group);
    if(!batch.has(m))batch.set(m,[]);
    g.translate(x,y,z);
    batch.get(m).push(g.index?g.toNonIndexed():g);
  }
  function box(m,x,y,z,w,h,d,bevel=.001,angle=0){
    const g=bevel?new RoundedBoxGeometry(w,h,d,1,bevel):new THREE.BoxGeometry(w,h,d);
    put(m,g.rotateY(angle),x,y,z);
  }
  function rod(m,a,b,r,n=16,top=r){
    const A=V(...a),B=V(...b);
    const delta=B.clone().sub(A);
    const g=new THREE.CylinderGeometry(top,r,delta.length(),n);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),delta.normalize()));
    const p=A.lerp(B,.5);put(m,g,p.x,p.y,p.z);
  }
  function shaft(m,y,z,x1,x2,r,n=20){
    rod(m,[x1,y,z],[x2,y,z],r,n);
  }
  function tube(m,pts,r,n=24){
    const path=new THREE.CatmullRomCurve3(pts.map(p=>V(...p)));
    put(m,new THREE.TubeGeometry(path,n,r,7,false));
  }
  function cast(shape,t,r=.0015,curveSegments=4){
    return new THREE.ExtrudeGeometry(shape,{depth:t-2*r,bevelEnabled:r>0,bevelThickness:r,bevelSize:r,bevelSegments:1,curveSegments}).translate(0,0,r);
  }
  // The cheek profiles are drawn in the fore-aft coordinate and height.
  function cheek(shape,m,x,t,r=.0015){
    put(m,cast(shape,t,r).rotateY(-PI/2),x+t/2,0,0);
  }
  function rounded(path,x,y,w,h,r){
    const l=x-w/2,b=y-h/2,R=x+w/2,T=y+h/2;
    path.moveTo(l+r,b);
    path.lineTo(R-r,b);path.quadraticCurveTo(R,b,R,b+r);
    path.lineTo(R,T-r);path.quadraticCurveTo(R,T,R-r,T);
    path.lineTo(l+r,T);path.quadraticCurveTo(l,T,l,T-r);
    path.lineTo(l,b+r);path.quadraticCurveTo(l,b,l+r,b);
    path.closePath();return path;
  }
  // Concave back, rolled outline and a raised rib around the saddle plate.
  const outline=new THREE.Shape();
  outline.moveTo(0,.002);
  outline.bezierCurveTo(.034,.002,.046,.018,.052,.041);
  outline.lineTo(.065,.077);outline.lineTo(.065,.155);
  outline.quadraticCurveTo(.064,.165,.055,.178);
  outline.bezierCurveTo(.034,.215,.033,.248,.048,.282);
  outline.bezierCurveTo(.067,.327,.046,.377,0,.377);
  outline.bezierCurveTo(-.046,.377,-.067,.327,-.048,.282);
  outline.bezierCurveTo(-.033,.248,-.034,.215,-.055,.178);
  outline.quadraticCurveTo(-.064,.165,-.065,.155);
  outline.lineTo(-.065,.077);outline.lineTo(-.052,.041);
  outline.bezierCurveTo(-.046,.018,-.034,.002,0,.002);
  outline.closePath();
  function wrap(g){
    const P=g.attributes.position,N=g.attributes.normal;
    for(let i=0;i<P.count;i++){
      const x=P.getX(i),q=Math.sqrt(.16**2-x*x);
      P.setY(i,Math.max(0,P.getY(i)));
      P.setZ(i,P.getZ(i)+q-.16);
      const v=V(N.getX(i)+x*N.getZ(i)/q,N.getY(i),N.getZ(i)).normalize();
      N.setXYZ(i,v.x,v.y,v.z);
    }
    return g;
  }
  function saddle(m,sx,sy,z,t,b){
    const g=cast(outline,t,b,7);
    g.translate(0,-.189,0).scale(sx,sy,1).translate(0,.189,z);
    put(m,wrap(g));
  }
  saddle(black,1,1,0,.013,.002);
  saddle(pale,.975,.989,.012,.006,.00145);
  saddle(teal,.864,.952,.016,.004,.0012);
  // A raised strengthening flute links the upper boss with both cheeks.
  const web=rounded(new THREE.Shape(),0,.227,.03,.136,.014);
  put(teal,cast(web,.011,.002),0,0,.018);
  put(pale,cast(rounded(new THREE.Shape(),0,.226,.009,.111,.0042),.004,.0009),0,0,.028);
  // Two coach screws with tapered tips and a continuous helical ridge.
  function thread(y){
    const p=[],u=[],idx=[],turns=12,steps=turns*14;
    for(let i=0;i<=steps;i++){
      const a=i*2*PI/14,z=-.099+.091*i/steps;
      for(let j=0;j<3;j++){
        const r=(j===1?.0107:.0072)*Math.min(1,.54+i*.032);
        p.push(cos(a)*r,y+sin(a)*r,z+.0019*(j-1));
        u.push(i/steps,j/2);
        const k=i*3+j;
        if(i<steps&&j<2)idx.push(k,k+3,k+1,k+1,k+3,k+4);
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));
    g.setIndex(idx);g.computeVertexNormals();
    put(tin,g);
  }
  for(const y of [.049,.321]){
    rod(iron,[0,y,-.091],[0,y,.012],.0076,16);
    rod(iron,[0,y,-.107],[0,y,-.091],.00068,16,.0077);
    thread(y);
    rod(black,[0,y,.012],[0,y,.024],.037,28,.033);
    rod(pale,[0,y,.023],[0,y,.027],.032,28,.03);
    rod(ochre,[0,y,.027],[0,y,.031],.026,24);
    rod(gold,[0,y,.031],[0,y,.033],.024,24,.023);
    const g=new RoundedBoxGeometry(.029,.029,.016,1,.0021);
    g.rotateZ(y>.12?.174:-.116);
    put(iron,g,0,y,.041);
    rod(tin,[0,y,.0487],[0,y,.0497],.00875,16,.0084);
    for(const s of sides){
      rod(black,[.009*s,y,-.002],[.009*s,y,-.006],.004,8,.0015);
    }
    for(const s of sides)rod(ochre,[.041*s,y,.012],[.041*s,y,.018],.0031,8);
  }
  const ear=new THREE.Shape();
  ear.moveTo(.008,.055);ear.lineTo(.042,.064);ear.lineTo(.096,.096);
  ear.bezierCurveTo(.133,.096,.135,.15,.097,.155);
  ear.lineTo(.067,.157);ear.quadraticCurveTo(.025,.177,.013,.216);
  ear.lineTo(.006,.216);ear.closePath();
  const hole=new THREE.Path();
  hole.moveTo(.022,.118);hole.lineTo(.022,.151);
  hole.quadraticCurveTo(.022,.158,.03,.153);
  hole.lineTo(.057,.138);hole.quadraticCurveTo(.065,.13,.054,.125);
  hole.lineTo(.029,.114);hole.quadraticCurveTo(.022,.111,.022,.118);hole.closePath();
  ear.holes.push(hole);
  for(const s of sides){
    cheek(ear,teal,.049*s,.019,.002);
    box(teal,s*.047,.123,.013,.032,.154,.018,.0034);
    shaft(black,.125,.096,s*.055,s*.062,.031,28);
    shaft(ochre,.125,.096,s*.062,s*.065,.025,24);
    shaft(gold,.125,.096,s*.065,s*.0665,.022,24);
    shaft(iron,.088,.063,s*.056,s*.062,.012,16);
    shaft(tin,.088,.063,s*.062,s*.065,.008,8);
    rod(pale,[.058*s,.101,.071],[.058*s,.076,.026],.0028,7);
  }
  shaft(iron,.088,.063,-.056,.056,.0105);
  shaft(grease,.125,.096,-.065,.065,.014);
  shaft(tin,.125,.096,-.068,.081,.013);
  shaft(iron,.125,.096,-.066,-.077,.019,8);
  shaft(tin,.125,.096,-.077,-.079,.016,8);
  // Retaining split pin through the exposed end of the spindle.
  tube(gold,[[.074,.101,.087],[.074,.111,.095],[.074,.144,.096],[.074,.15,.099],[.074,.154,.095],[.074,.149,.089],[.074,.143,.093],[.074,.105,.092],[.074,.096,.094]],.00172,28);
  group=moving;
  shaft(red,0,0,-.037,.037,.025,28);
  for(const s of sides){
    shaft(bright,0,0,.035*s,.039*s,.0255,24);
    shaft(grease,0,0,.039*s,.0398*s,.021,24);
  }
  // A forged heel on the folding part bears on the lower fixed crosspin.
  box(iron,0,-.031,-.013,.069,.036,.018,.003);
  const bracket=new THREE.Shape();
  bracket.moveTo(-.02,.006);
  bracket.lineTo(.219,.006);bracket.lineTo(.211,-.003);
  bracket.bezierCurveTo(.113,-.006,.056,-.029,.009,-.051);
  bracket.quadraticCurveTo(-.019,-.058,-.02,-.039);
  bracket.closePath();
  const relief=new THREE.Path();
  relief.moveTo(.015,-.009);relief.lineTo(.015,-.028);
  relief.quadraticCurveTo(.015,-.039,.029,-.032);
  relief.lineTo(.089,-.012);relief.quadraticCurveTo(.099,-.007,.085,-.006);
  relief.lineTo(.021,-.006);relief.quadraticCurveTo(.015,-.006,.015,-.009);
  bracket.holes.push(relief);
  for(const s of sides)cheek(bracket,red,s*.0295,.011,.0015);

  // Cast open tread with mud and drainage slots between the raised cleats.
  const plate=new THREE.Shape();
  plate.moveTo(-.031,0);plate.lineTo(.031,0);
  plate.lineTo(.031,.021);plate.quadraticCurveTo(.031,.034,.052,.04);
  plate.quadraticCurveTo(.067,.043,.067,.058);plate.lineTo(.067,.23);
  plate.quadraticCurveTo(.067,.252,.048,.252);
  plate.lineTo(-.048,.252);plate.quadraticCurveTo(-.067,.252,-.067,.23);
  plate.lineTo(-.067,.058);plate.quadraticCurveTo(-.067,.043,-.052,.04);
  plate.quadraticCurveTo(-.031,.034,-.031,.021);plate.closePath();
  for(let j=0;j<5;j++){
    const slot=rounded(new THREE.Path(),0,.069+j*.034,.092,.017,.008);
    plate.holes.push(slot);
  }
  put(iron,cast(plate,.019,.0021,4).rotateX(PI/2),0,.0215,0);
  for(const s of sides){
    box(red,.065*s,.007,.148,.009,.022,.188,.0027);
    box(tin,.065*s,.018,.148,.0098,.004,.18,.0013);
    box(black,s*.053,-.002,.152,.008,.012,.166,.002);
    for(let i=0;i<13;i++){
      const z=.063+.165*patina(),w=.002+.007*patina();
      const y=i%3===0?-.0018:.014;
      box(i%4===1?tin:rust,s*.06946,y,.0002+z,.0005,.0006+.0017*patina(),w,0);
    }
    for(let i=0;i<5;i++){
      const z=.067+i*.035;
      rod(bright,[.068*s,.006,z],[.0705*s,.006,z],.0035,7);
    }
  }
  for(let i=0;i<6;i++){
    const z=.052+i*.034;
    box(tin,0,.0224,z,.111,.0044,.012,.0014);
    for(let j=-4;j<=4;j++){
      const m=(j*i+7)%3===0?tin:bright;
      box(m,.0117*j,.0258,z,.0069,.0051,.0106,.001,j<0?-.335:j>0?.335:0);
    }
  }
  // The raised, gently rounded toe is a stop against a slipping boot.
  const toe=new THREE.Shape();
  toe.moveTo(-.064,.012);toe.lineTo(-.064,.035);
  toe.quadraticCurveTo(-.064,.055,-.045,.059);
  toe.quadraticCurveTo(0,.064,.045,.059);
  toe.quadraticCurveTo(.064,.055,.064,.035);
  toe.lineTo(.064,.012);toe.closePath();
  put(red,cast(toe,.013,.00194,6),0,0,.238);
  put(rust,cast(rounded(new THREE.Shape(),0,.035,.096,.028,.013),.004,.001),0,0,.25);
  put(iron,cast(rounded(new THREE.Shape(),0,.035,.085,.016,.007),.003,.0008),0,0,.253);
  for(let j=0;j<7;j++){
    const x=(patina()-.5)*.078;
    box(j===0?tin:rust,x,.055+patina()*.002,.25096,.003+patina()*.007,.0011,.0004,0);
  }
  for(const s of sides){
    rod(ochre,[.047*s,.035,.25],[.047*s,.035,.256],.007,14);
    rod(gold,[.047*s,.035,.256],[.047*s,.035,.258],.0048,6);
  }
  tube(bright,[[-.064,.031,.245],[-.061,.049,.245],[-.048,.058,.245],[0,.062,.245],[.048,.058,.245],[.061,.049,.245],[.064,.031,.245]],.0033,28);
  for(const [assembly,dict] of bins)for(const [m,geos] of dict){
    const mesh=new THREE.Mesh(mergeGeometries(geos),m);
    mesh.name=m.name;assembly.add(mesh);
  }
  return root;
}
