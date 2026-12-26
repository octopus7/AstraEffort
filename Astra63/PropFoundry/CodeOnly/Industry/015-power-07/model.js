import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// Open crank, horizontal town-gas engine. The two flywheels straddle the bed.
export const view = [.59, .42, 1];

export function createProp() {
  const group = new THREE.Group(), V = THREE.Vector3, tau = 2*Math.PI;
  function finish(name,color,metalness,roughness){
    const m = new THREE.MeshStandardMaterial({color,metalness,roughness,vertexColors:true});
    m.name=name; return m;
  }
  const green=finish('Brunswick green enamel',0x236059,.36,.35);
  const light=finish('Worn verdigris enamel edges',0x418379,.36,.36);
  const inset=finish('Oil darkened green recess',0x123e3d,.28,.5);
  const iron=finish('Blackened cast iron',0x303c43,.54,.54);
  const steel=finish('Machine turned steel',0xb8b9b1,.8,.31);
  const gun=finish('Gunmetal castings',0x667579,.63,.39);
  const red=finish('Red lead wheel paint',0xad4231,.32,.37);
  const clay=finish('Wheel rim exposed edges',0xcf6342,.38,.39);
  const brass=finish('Aged polished brass',0xe7ab51,.71,.29);
  const bronze=finish('Dark bronze bearings',0xa56833,.67,.36);
  const copper=finish('Annealed copper tubing',0xd17c4a,.72,.32);
  const cream=finish('Porcelain and ivory lining',0xf5db97,.15,.34);
  const oil=finish('Amber oil in sight glass',0xe78b27,.34,.18);
  const voidMat=finish('Soot and deep shadow',0x17252b,.15,.8);
  const axes={x:new V(1,0,0),y:new V(0,1,0),z:new V(0,0,1)},up=axes.y;
  function mesh(geo,material,x,y,z){
    const p=geo.attributes.position, colors=[];
    // Subtle cast mottling. The same position gets the same tint on both sides of a seam.
    for(let i=0;i<p.count;i++){
      const a=p.getX(i)+x, b=p.getY(i)+y, c=p.getZ(i)+z;
      const k=.956+.027*Math.cos(15*a+21*b+5*c)+.017*Math.sin(87*c+43*a-67*b);
      colors.push(k,k,k*.99);
    }
    geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    const o=new THREE.Mesh(geo,material);o.position.set(x,y,z);group.add(o);return o;
  }
  function box(m,x,y,z,w,h,d,b=.009){
    return mesh(b?new RoundedBoxGeometry(w,h,d,1,b):new THREE.BoxGeometry(w,h,d),m,x,y,z);
  }
  function cyl(m,x,y,z,r,h,axis='y',n=24,rt=r){
    const o=mesh(new THREE.CylinderGeometry(rt,r,h,n),m,x,y,z);
    o.quaternion.setFromUnitVectors(up,axes[axis]);return o;
  }
  function turn(m,x,y,z,axis,profile,n=32){
    const geo=new THREE.LatheGeometry(profile.map(([h,r])=>new THREE.Vector2(r,h)),n);
    const o=mesh(geo,m,x,y,z);o.quaternion.setFromUnitVectors(up,axes[axis]);return o;
  }
  function link(m,a,b,r,n=12,end=r){
    const A=new V(...a),B=new V(...b),p=A.clone().lerp(B,.5),v=B.sub(A);
    const o=cyl(m,...p.toArray(),r,v.length(),'y',n,end);
    o.quaternion.setFromUnitVectors(up,v.normalize());return o;
  }
  function pipe(m,r,points,steps=20,n=10){
    const c=new THREE.CatmullRomCurve3(points.map(p=>new V(...p)));
    return mesh(new THREE.TubeGeometry(c,steps,r,n,false),m,0,0,0);
  }
  function casting(m,z,d,points,b=.012){
    const s=new THREE.Shape(points.map(p=>new THREE.Vector2(...p)));s.closePath();
    return mesh(new THREE.ExtrudeGeometry(s,{depth:d-2*b,bevelSegments:2,bevelThickness:b,bevelSize:b,curveSegments:3}),m,0,0,z-d/2+b);
  }
  function bolt(m,x,y,z,r=.025,axis='y'){
    return cyl(m,x,y,z,r,r*.74,axis,6);
  }
  // Hollow relieved bed with swept cheeks, continuous foot flange and mounting lugs.
  box(iron,.015,.038,0,2.74,.076,.77,.022);
  box(green,.015,.113,0,2.69,.118,.727,.035);
  box(light,.015,.162,0,2.65,.028,.697);
  box(inset,.015,.213,0,2.55,.15,.595,.018);
  for(const s of [-1,1]){
    for(const x of [-1.22,.065,1.22]){
      cyl(green,x,.064,.351*s,.094,.115,'y',16);
      cyl(bronze,x,.129,.351*s,.049,.018,'y',16);bolt(steel,x,.153,.351*s,.037);
    }
    casting(green,s*.27,.104,[
      [-1.255,.17],[-1.228,.39],[-1.157,.586],[-1.012,.757],[-.942,.864],
      [-.574,.864],[-.488,.667],[-.349,.546],[-.19,.51],[-.043,.54],[.098,.65],
      [.193,.788],[1.188,.788],[1.247,.402],[1.269,.17]
    ],.022);
    casting(inset,s*.328,.016,[[-1.128,.258],[-1.098,.45],[-.989,.603],[-.868,.695],
      [-.66,.695],[-.527,.522],[-.36,.427],[-.134,.405],[.041,.45],[.183,.598],
      [.231,.68],[1.11,.68],[1.154,.258]],.007);
    for(const x of [-.78,.202,1.057]){
      casting(green,s*.332,.072,[[x-.086,.184],[x-.05,.373],[x-.033,.646],
        [x+.032,.646],[x+.045,.373],[x+.087,.184]],.011);
    }
    box(green,.625,.463,s*.349,.665,.258,.04,.02);
    box(light,.625,.463,s*.37,.589,.218,.012,.005);
    box(inset,.625,.463,s*.38,.558,.188,.014,.006);
    // Hand-hole covers with a transverse clamp bar.
    box(green,.625,.463,s*.393,.513,.152,.025,.012);
    for(const x of [.416,.834])bolt(brass,x,.464,s*.414,.026,'z');
    box(green,-.752,.831,s*.271,.47,.099,.256,.022);
    box(light,-.752,.873,s*.271,.464,.026,.24,.01);
    cyl(bronze,-.755,.947,s*.295,.123,.236,'z');
    box(green,-.755,.994,s*.284,.389,.113,.216,.024);
    cyl(green,-.755,.975,s*.284,.115,.21,'z');
    for(const x of [-.913,-.597]){
      cyl(iron,x,1.05,s*.278,.036,.021,'y',12);bolt(brass,x,1.077,s*.278,.032);
    }
    turn(brass,-.755,1.085,s*.284,'y',[[0,.023],[.044,.023],[.048,.042],
      [.098,.044],[.104,.024],[.113,.02],[.113,0]],16);
  }
  box(iron,-.37,.316,0,1.499,.05,.435);
  box(green,.704,.629,0,1.1,.263,.55,.044);
  // Forged crank webs and offset big end, with a polished piston rod.
  const X=-.755, Y=.947;
  for(const s of [-1,1]){
    cyl(steel,X,Y,s*.41,.076,.585,'z');
    casting(gun,s*.115,.072,[[-.888,.773],[-.732,.723],[-.646,.775],[-.619,1.112],
      [-.65,1.171],[-.755,1.18],[-.823,1.055]],.014);
  }
  cyl(steel,-.696,1.103,0,.074,.3,'z');
  cyl(bronze,-.696,1.103,0,.114,.148,'z');
  link(gun,[-.676,1.099,0],[.064,.947,0],.067,16,.047);
  link(steel,[-.545,1.07,0],[-.035,.966,0],.056,16,.039);
  cyl(bronze,.049,Y,0,.079,.16,'z');
  cyl(steel,.202,Y,0,.084,.322,'x');
  // Deep rim sections and six tapered, slightly swept spokes per wheel.
  for(const s of [-1,1]){
    const z=.551*s;
    turn(red,X,Y,z,'z',[[-.09,.683],[-.09,.772],[-.078,.788],[.078,.788],
      [.09,.772],[.09,.683],[.081,.664],[.061,.658],[-.061,.658],[-.081,.664],[-.09,.683]],56);
    turn(steel,X,Y,z,'z',[[-.089,.77],[-.089,.793],[-.077,.804],[.077,.804],[.089,.793],[.089,.77]],64);
    for(const f of [-1,1]){
      turn(clay,X,Y,z+f*.09,'z',[[-.003,.685],[-.004,.745],[.004,.745],[.004,.685]],48);
      turn(cream,X,Y,z+f*.095,'z',[[-.001,.723],[-.001,.735],[.001,.735],[.001,.723]],56);
    }
    for(let i=0;i<6;i++){
      const a=i*tau/6+.12;
      const pts=[[.106,-.09],[.188,-.062],[.32,-.029],[.524,-.017],[.615,-.036],
        [.68,-.084],[.68,.061],[.588,.065],[.402,.067],[.28,.058],[.116,.087]];
      casting(red,z,.089,pts.map(([u,v])=>[X+u*Math.cos(a)-v*Math.sin(a),Y+v*Math.cos(a)+u*Math.sin(a)]),.015);
    }
    turn(red,X,Y,z,'z',[[-.123,0],[-.123,.126],[-.112,.146],[-.074,.15],[-.04,.174],
      [.04,.174],[.074,.15],[.112,.146],[.123,.126],[.123,0]]);
    cyl(bronze,X,Y,z+s*.128,.127,.023,'z');
    cyl(brass,X,Y,z+s*.145,.102,.025,'z');
    cyl(iron,X,Y,z+s*.168,.075,.03,'z',8);
    cyl(steel,X,Y,z+s*.185,.046,.019,'z',20);
  }
  // Rear belt pulley, isolated from the running gear.
  turn(gun,X,Y,-.819,'z',[[-.082,0],[-.082,.285],[-.074,.302],[.073,.302],
    [.082,.286],[.082,.219],[.031,.207],[.031,0]],36);
  cyl(iron,X,Y,-.901,.234,.016,'z');
  cyl(bronze,X,Y,-.921,.096,.056,'z');
  bolt(steel,X,Y,-.96,.057,'z');
  // Water jacket, barrel end plates, studs and two gold coach lines.
  turn(green,0,Y,0,'x',[[.116,0],[.116,.215],[.152,.257],[.195,.317],[.236,.341],
    [.32,.349],[1.04,.349],[1.15,.335],[1.216,.31],[1.216,0]],40);
  for(const x of [.195,1.125]){
    turn(green,x,Y,0,'x',[[-.055,.26],[-.055,.351],[-.038,.375],[.038,.375],[.055,.351],[.055,.26]]);
    cyl(iron,x-.009,Y,0,.378,.017,'x',36);
    cyl(light,x+.025,Y,0,.376,.014,'x',36);
    for(let i=0;i<10;i++){
      const a=(i+.5)*tau/10;
      bolt(steel,x+(x<.5?-.062:.062),Y+.319*Math.cos(a),.319*Math.sin(a),.031,'x');
    }
  }
  for(const x of [.324,1.002]){
    cyl(brass,x,Y,0,.352,.019,'x',40);
    cyl(bronze,x+.018,Y,0,.351,.009,'x',40);
  }
  cyl(gun,1.222,Y,0,.296,.113,'x',32,.27);
  cyl(green,1.293,Y,0,.228,.061,'x');
  cyl(iron,1.329,Y,0,.161,.026,'x');
  cyl(bronze,1.351,Y,0,.129,.045,'x');
  // Cylinder oil cup and wick adjuster.
  turn(brass,.54,1.28,0,'y',[[0,.064],[.047,.065],[.06,.032],[.122,.032],[.135,.082],[.159,.082],[.159,0]],20);
  cyl(oil,.54,1.502,0,.069,.126,'y');
  cyl(brass,.54,1.578,0,.084,.035,'y');
  cyl(bronze,.54,1.621,0,.022,.067,'y',8);
  box(brass,.54,1.655,0,.114,.022,.026);
  for(const f of [-1,1])cyl(brass,.54+f*.071,1.5,0,.009,.13,'y',8);
  // Rocker mechanism on the near side and the hot tube igniter.
  for(const x of [.206,1.134]){
    box(green,x,.873,.381,.107,.169,.128,.024);
    cyl(brass,x,.891,.453,.055,.086,'x',12);
  }
  cyl(steel,.581,.891,.435,.021,1.447,'x',12);
  cyl(bronze,-.103,.891,.421,.04,.145,'x',12);
  cyl(gun,-.174,.891,.406,.079,.052,'z');
  bolt(brass,-.174,.891,.44,.029,'z');
  cyl(gun,-.729,.937,.415,.124,.053,'z');
  link(gun,[-.727,.939,.42],[-.174,.891,.404],.028);
  link(red,[1.275,.847,.454],[1.345,1.104,.454],.033,12);
  cyl(bronze,1.302,.96,.372,.061,.218,'z');
  bolt(steel,1.302,.96,.49,.038,'z');
  cyl(bronze,.938,1.245,.188,.057,.116,'y',8);
  cyl(cream,.938,1.337,.188,.036,.106,'y',14);
  for(const y of [1.308,1.338,1.368])cyl(cream,.938,y,.188,.048,.014,'y',14);
  cyl(bronze,.938,1.41,.188,.019,.065,'y',12);
  pipe(iron,.012,[[.938,1.44,.188],[1.024,1.499,.252],[1.24,1.393,.31],[1.295,1.102,.35]]);
  // The gas mixer opens toward the operator. A dark inset gives the intake depth.
  cyl(bronze,1.429,.975,.056,.12,.22,'x');
  turn(brass,1.492,.975,0,'z',[[-.063,0],[-.063,.094],[.181,.094],[.208,.119],
    [.286,.176],[.302,.177],[.315,.169],[.311,.153],[.215,.088],[.192,.076]],32);
  cyl(voidMat,1.492,.975,.196,.079,.011,'z');
  cyl(bronze,1.493,.815,.086,.06,.224,'y',10);
  cyl(gun,1.493,.759,.086,.074,.05,'y',8);
  pipe(copper,.028,[[1.493,.73,.086],[1.493,.529,.086],[1.488,.38,.113],
    [1.467,.327,.194],[1.392,.311,.33],[1.319,.31,.375],[1.145,.31,.375]]);
  cyl(bronze,1.15,.31,.348,.051,.114,'z',8);
  cyl(brass,1.15,.31,.409,.041,.022,'z',6);
  cyl(brass,1.408,.554,.086,.038,.198,'x',10);
  cyl(red,1.305,.554,.086,.069,.021,'x',14);
  // Cast exhaust elbow, upright expansion silencer and rolled, sooted flue lip.
  pipe(gun,.073,[[1.187,1.073,-.108],[1.283,1.098,-.338],[1.282,1.13,-.527],
    [1.267,1.196,-.594],[1.264,1.423,-.594]],20,16);
  cyl(bronze,1.264,1.313,-.594,.092,.05,'y',10);
  turn(iron,1.264,1.347,-.594,'y',[[0,.068],[.02,.107],[.055,.154],[.077,.164],[.422,.164],
    [.457,.151],[.494,.087],[.605,.087],[.613,.105],[.64,.105],[.648,.071],[.504,.071]],28);
  for(const y of [1.431,1.751])cyl(gun,1.264,y,-.594,.173,.039,'y',28);
  cyl(voidMat,1.264,1.867,-.594,.072,.005,'y');
  cyl(bronze,.806,1.23,-.203,.055,.18,'z',8);
  pipe(copper,.026,[[.806,1.23,-.203],[.806,1.23,-.327],[.798,1.188,-.46],
    [.783,.886,-.474],[.755,.416,-.457],[.628,.333,-.409],[.298,.334,-.392]],26);
  cyl(brass,.278,.334,-.392,.053,.146,'x',8);
  cyl(bronze,.246,.334,-.352,.051,.113,'z',8);
  return group;
}
