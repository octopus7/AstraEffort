import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// Vertical riveted compressed-air receiver on four cast knee brackets.
export const view=[.428,.268,1];
export function createProp(){
  const prop=new THREE.Group(), V=THREE.Vector3, tau=2*Math.PI;
  const up=new V(0,1,0), right=new V(1,0,0), front=new V(0,0,1);
  function paint(name,color,metalness,roughness){
    const m=new THREE.MeshStandardMaterial({color,metalness,roughness,vertexColors:true});m.name=name;return m;
  }
  const teal=paint('Aged petrol blue enamel',0x29666c,.32,.395);
  const patina=paint('Sun faded riveted straps',0x437b7c,.37,.425);
  const shadow=paint('Oiled blue iron',0x1d444b,.4,.515);
  const iron=paint('Cast gunmetal',0x455460,.59,.41);
  const steel=paint('Worn steel edges',0x87949a,.66,.34);
  const bolt=paint('Tinned fixing nuts',0xb4b7af,.7,.37);
  const brass=paint('Brushed valve brass',0xe1a451,.72,.288);
  const dull=paint('Patinated bronze',0x9c6134,.63,.385);
  const pipework=paint('Aged copper',0xbd6a41,.63,.368);
  const red=paint('Vermilion shutoff wheel',0xbe4733,.32,.325);
  const black=paint('Graphite gasket',0x222c32,.32,.57);
  const cream=paint('Glazed dial face',0xf7e6c0,.18,.355);
  const stripe=paint('Buff coach lining',0xe3bf79,.33,.4);
  const ink=paint('Carbon black graduations',0x172934,.15,.55);
  function mesh(g,m,p=new V(),axis=up){
    const a=g.attributes.position,c=[];
    for(let i=0;i<a.count;i++){
      const x=a.getX(i)+p.x,y=a.getY(i)+p.y,z=a.getZ(i)+p.z;
      const noise=.024*Math.cos(x*30+y*11+z*46)+.022*Math.sin(x*78-y*9-z*65);
      const age=m===teal||m===shadow?1-.15*Math.exp(-Math.abs(y-.49)*14)-.12*Math.exp(-Math.abs(y-2.032)*23):1;
      const tint=(.964+noise)*age;
      c.push(tint*1.006,tint,tint*.99);
    }
    g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
    const obj=new THREE.Mesh(g,m);
    obj.position.copy(p);obj.quaternion.setFromUnitVectors(up,axis);
    prop.add(obj);return obj;
  }
  function cyl(m,x,y,z,r,h,v=up,n=22,t=r){
    return mesh(new THREE.CylinderGeometry(t,r,h,n),m,new V(x,y,z),v);
  }
  function lathe(m,x,y,z,v,profile,n=36){
    const g=new THREE.LatheGeometry(profile.map(([h,r])=>new THREE.Vector2(r,h)),n);
    return mesh(g,m,new V(x,y,z),v);
  }
  function block(m,x,y,z,w,h,d,r=.009){
    return mesh(r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d),m,new V(x,y,z));
  }
  function tube(m,r,pts,steps=18,n=12){
    const path=new THREE.CatmullRomCurve3(pts.map(x=>new V(...x)));
    return mesh(new THREE.TubeGeometry(path,steps,r,n,false),m);
  }
  function ring(m,x,y,z,r,t,n=32){
    return mesh(new THREE.TorusGeometry(r,t,8,n),m,new V(x,y,z));
  }
  const radial=a=>new V(Math.sin(a),0,Math.cos(a));
  // The shell course and both pressed dished ends.
  lathe(teal,0,0,0,up,[[.234,0],[.243,.118],[.267,.235],[.302,.337],[.352,.417],
    [.403,.474],[.459,.504],[.519,.516],[.658,.516],[.83,.516],[1.015,.516],
    [1.25,.516],[1.442,.516],[1.686,.516],[1.921,.516],[2.062,.516],
    [2.13,.504],[2.183,.477],[2.23,.426],[2.271,.357],[2.305,.271],
    [2.329,.171],[2.344,.062],[2.345,0]],56);
  function rivet(a,y,r,size){
    const v=radial(a);
    lathe(patina,r*v.x,y,r*v.z,v,[[0,size],[size*.43,size],[size*.8,.773*size],[size,.415*size],[size,0]],8);
  }
  for(const y of [.538,2.032]){
    lathe(shadow,0,y,0,up,[[-.073,.505],[-.067,.527],[.067,.527],[.073,.505]],52);
    lathe(teal,0,y,0,up,[[-.052,.52],[-.047,.531],[.047,.531],[.052,.52]],52);
    for(let j=0;j<24;j++)rivet(tau*j/24,y,.529,.024);
    for(const side of [-1,1]){
      lathe(patina,0,y+side*.059,0,up,[[-.009,.526],[-.005,.532],[.005,.532],[.009,.526]],52);
    }
  }
  for(const [y,h] of [[.663,.013],[.698,.005],[1.886,.005],[1.924,.014]]){
    lathe(stripe,0,y,0,up,[[-h,.519],[h,.519]],56);
  }
  // A lapped vertical joint runs down the rear quarter.
  const seam=2.765, sv=radial(seam);
  block(shadow,sv.x*.515,1.285,sv.z*.515,.093,1.367,.023,.011).rotation.y=seam;
  for(let j=0;j<13;j++)rivet(seam,.689+j*.099,.525,.018);
  // Cast supports, foot plates and through-bolts. The heel hugs the dished lower shell.
  for(let j=0;j<4;j++){
    const a=Math.PI*.25+j*tau/4,v=radial(a);
    function localPlate(m,s,y,r,w,h,d,b){
      const x=r*v.x+s*v.z,z=r*v.z-s*v.x;
      const o=block(m,x,y,z,w,h,d,b);o.rotation.y=a;return o;
    }
    localPlate(iron,0,.031,.476,.269,.062,.24,.017);
    localPlate(steel,0,.066,.476,.241,.018,.201,.007);
    localPlate(iron,0,.134,.473,.151,.136,.148,.018);
    localPlate(shadow,0,.362,.463,.177,.239,.117,.018);
    localPlate(teal,0,.434,.458,.212,.079,.16,.018);
    const outline=[[.375,.081],[.396,.304],[.44,.417],[.511,.417],
      [.522,.343],[.509,.276],[.512,.185],[.557,.081]];
    const shape=new THREE.Shape(outline.map(([r,y])=>new THREE.Vector2(r,y)));shape.closePath();
    const g=new THREE.ExtrudeGeometry(shape,{depth:.077,bevelThickness:.011,bevelSize:.011,bevelSegments:2});
    g.translate(0,0,-.0385);g.rotateY(a-Math.PI*.5);
    mesh(g,iron);
    for(const s of [-1,1]){
      const x=.49*v.x+s*.095*v.z,z=.49*v.z-s*.095*v.x;
      cyl(brass,x,.086,z,.023,.023,up,6);
      cyl(steel,x,.102,z,.014,.015,up,10);
      cyl(bolt,.542*v.x+s*.065*v.z,.436,.542*v.z-s*.065*v.x,.021,.021,v,6);
    }
  }
  // Blowdown cock at the lowest point.
  cyl(dull,0,.221,0,.056,.068,up,8);
  cyl(brass,0,.169,0,.045,.091,up,14);
  cyl(dull,0,.158,.108,.039,.243,front,12);
  cyl(brass,0,.159,.245,.046,.039,front,6);
  cyl(black,0,.159,.266,.03,.005,front,14);
  block(red,.067,.199,.152,.169,.022,.031,.009).rotation.z=.08;
  cyl(brass,0,.198,.153,.019,.046,up,10);
  // Oval cleanout hatch with a pair of full-width dog bars bridging the opening.
  const hy=1.15;
  function oval(m,z,r,d){const obj=cyl(m,0,hy,z,r,d,front,36);obj.scale.z=1.266;}
  oval(shadow,.489,.226,.123);
  oval(steel,.552,.215,.025);
  oval(black,.565,.196,.019);
  oval(teal,.577,.179,.027);
  lathe(patina,0,hy,.577,front,[[0,.158],[.01,.155],[.018,.144],[.018,.121],
    [.011,.111],[.011,0]],32).scale.z=1.266;
  for(const s of [-1,1]){
    const y=hy+.106*s;
    for(const f of [-1,1]){
      block(iron,.189*f,y,.574,.054,.069,.094,.013);
    }
    block(iron,0,y,.621,.433,.068,.054,.015);
    block(steel,0,y,.65,.318,.024,.01,.004);
    cyl(dull,0,y,.633,.047,.084,front,14);
    cyl(brass,0,y,.685,.045,.037,front,6);
    cyl(steel,0,y,.707,.023,.02,front,12);
  }
  // Drain-side compressor inlet. The turned elbow is clamped into a blind flange at the rear.
  function flange(x,y,z,r,dir,side){
    cyl(iron,x,y,z,r,.057,dir,28);
    cyl(steel,x+dir.x*.026*side,y+dir.y*.026*side,z+dir.z*.026*side,r*.94,.015,dir,28);
    for(let j=0;j<6;j++){
      const a=tau*j/6,b=r*.738*Math.cos(a),c=r*.738*Math.sin(a);
      cyl(bolt,x+(dir===up?b:side*.042),y+(dir===up?side*.042:b),z+c,.017,.025,dir,6);
    }
  }
  cyl(shadow,-.486,.941,0,.123,.143,right);
  flange(-.572,.941,0,.13,right,-1);
  cyl(dull,-.639,.941,0,.077,.112,right,8);
  tube(pipework,.058,[[-.672,.941,0],[-.785,.941,0],[-.876,.971,0],[-.915,1.034,0],[-.918,1.16,0],[-.918,1.505,0]],24,16);
  cyl(brass,-.918,1.146,0,.07,.058,up,12);
  cyl(dull,-.918,1.483,0,.076,.075,up,8);
  flange(-.918,1.552,0,.125,up,1);
  cyl(black,-.918,1.581,0,.067,.014);
  cyl(iron,-.918,1.592,0,.062,.018);
  // Open handwheel on the high service cock, with a bronze body and short outlet.
  const vy=1.655,vx=.792;
  cyl(shadow,.489,vy,0,.139,.124,right);
  flange(.56,vy,0,.145,right,1);
  cyl(dull,.657,vy,0,.089,.164,right,8);
  lathe(brass,vx,vy,0,right,[[-.125,.075],[-.089,.078],[-.055,.104],[0,.116],
    [.056,.104],[.093,.078],[.144,.077]],24);
  cyl(dull,.967,vy,0,.092,.099,right,8);
  cyl(brass,1.041,vy,0,.073,.073,right,22);
  cyl(black,1.079,vy,0,.056,.012,right,20);
  lathe(brass,1.065,vy,0,right,[[0,.073],[.038,.073],[.044,.065],[.044,.054],[.012,.054]],24);
  cyl(dull,vx,vy,.137,.078,.157,front);
  cyl(brass,vx,vy,.226,.082,.067,front,8);
  cyl(steel,vx,vy,.306,.035,.148,front,16);
  ring(red,vx,vy,.396,.201,.025,40);
  for(let j=0;j<5;j++){
    const a=tau*j/5+.213,x=Math.cos(a),y=Math.sin(a);
    const obj=block(red,vx+.113*x,vy+.113*y,.396,.176,.029,.031,.012);
    obj.rotation.z=a;
  }
  cyl(red,vx,vy,.393,.057,.069,front,20);
  cyl(brass,vx,vy,.443,.038,.04,front,6);
  cyl(steel,vx,vy,.466,.021,.016,front,14);
  // Spring-loaded relief valve above the crown. Its spindle, lifting lever and return spring are visible.
  const px=.224,pz=-.048;
  cyl(shadow,px,2.32,pz,.112,.106,up,24);
  cyl(dull,px,2.39,pz,.079,.058,up,8);
  lathe(brass,px,2.412,pz,up,[[0,.064],[.092,.064],[.109,.092],[.128,.092],[.128,0]],22);
  cyl(dull,px+.105,2.465,pz,.047,.164,right,16);
  cyl(brass,px+.195,2.465,pz,.055,.061,right,8);
  cyl(black,px+.23,2.465,pz,.034,.012,right,16);
  cyl(steel,px,2.632,pz,.023,.233,up,16);
  const coil=[];
  for(let i=0;i<=82;i++){
    const a=tau*5*i/82;coil.push([px+.055*Math.cos(a),2.546+.166*i/82,pz+.055*Math.sin(a)]);
  }
  tube(iron,.011,coil,96,7);
  cyl(brass,px,2.72,pz,.081,.035,up,20);
  cyl(dull,px,2.757,pz,.052,.048,up,6);
  block(iron,px+.097,2.806,pz,.349,.033,.05,.012).rotation.z=.122;
  cyl(brass,px,2.797,pz,.029,.077,front,16);
  cyl(red,px+.271,2.84,pz,.039,.074,front,14);
  // Large Bourdon gauge, with a shutoff fitting, warning sector and fine graduations.
  const gx=-.18,gy=2.684,gz=.167;
  cyl(shadow,gx,2.313,gz,.103,.096,up);
  cyl(brass,gx,2.395,gz,.044,.106,up,16);
  cyl(dull,gx,2.418,gz,.062,.068,up,6);
  cyl(brass,gx,2.464,gz,.041,.075,up,14);
  cyl(iron,gx,gy,gz,.221,.149,front,40);
  cyl(black,gx,gy,gz-.077,.196,.027,front,36);
  lathe(brass,gx,gy,gz+.047,front,[[0,.207],[.015,.232],[.057,.232],
    [.074,.216],[.075,.196],[.066,.186],[.038,.186]],48);
  cyl(cream,gx,gy,gz+.092,.19,.012,front,40);
  mesh(new THREE.RingGeometry(.137,.169,12,1,-.57,.77),red,new V(gx,gy,gz+.099));
  for(let i=0;i<=28;i++){
    const a=-2.27+i*4.54/28,major=i%4===0;
    block(ink,gx+.151*Math.sin(a),gy+.151*Math.cos(a),gz+.102,
      major?.009:.004,major?.039:.022,.004,0).rotation.z=-a;
  }
  block(ink,gx+.021,gy+.046,gz+.108,.013,.2,.007,0).rotation.z=-.43;
  cyl(dull,gx,gy,gz+.117,.024,.014,front,16);
  cyl(brass,gx,gy,gz+.127,.012,.009,front,12);
  for(const s of [-1,1])cyl(iron,gx+.063*s,gy-.069,gz+.103,.009,.007,front,10);
  return prop;
}
