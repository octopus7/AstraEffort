import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// Floor-mounted two-stage compressor, with a flat belt wheel behind the sump.
export const view=[.49,.31,1];
export function createProp(){
  const prop=new THREE.Group(), V=THREE.Vector3, tau=2*Math.PI;
  const yAxis=new V(0,1,0),zAxis=new V(0,0,1),xAxis=new V(1,0,0);
  const hub=.455,tilt=.606;
  function enamel(name,color,metalness=.42,roughness=.38){
    const m=new THREE.MeshStandardMaterial({color,metalness,roughness,vertexColors:true});
    m.name=name;return m;
  }
  const ox=enamel('Red oxide enamel',0xa03d31);
  const edge=enamel('Worn vermilion edges',0xc0583f,.4,.35);
  const shade=enamel('Aged lacquer on recessed iron',0x702b26,.35,.47);
  const iron=enamel('Graphite grey cast iron',0x394751,.58,.505);
  const recess=enamel('Charcoal cooling passages',0x25313a,.38,.56);
  const steel=enamel('Blue grey rolled steel',0x667883,.63,.365);
  const nickel=enamel('Bright machined bearing steel',0xbac4bd,.76,.286);
  const copper=enamel('Polished copper tube',0xd97f48,.7,.28);
  const brass=enamel('Gunmetal and brass',0xe5aa51,.71,.3);
  const bronze=enamel('Tarnished bronze',0xa06331,.68,.34);
  const paper=enamel('Warm ivory enamel scale',0xf7e6b8,.18,.37);
  const black=enamel('Blued pointer',0x14212b,.32,.39);
  const amber=enamel('Amber sump glass',0xec8118,.32,.16);
  function mesh(g,m,pos,dir=yAxis){
    const a=g.attributes.position,c=[];
    for(let i=0;i<a.count;i++){
      const x=a.getX(i)+pos.x,y=a.getY(i)+pos.y,z=a.getZ(i)+pos.z;
      const f=.949+.037*Math.sin(x*48+y*81+z*14)+.017*Math.cos(x*155-y*89-z*125);
      c.push(f,f*.99,f*.998);
    }
    g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
    const q=new THREE.Mesh(g,m);
    q.quaternion.setFromUnitVectors(yAxis,dir);q.position.copy(pos);
    prop.add(q);return q;
  }
  function cylinder(m,p,r,h,dir=yAxis,n=20,top=r){
    return mesh(new THREE.CylinderGeometry(top,r,h,n),m,p,dir);
  }
  function face(m,x,y,z,r,d,n=32){
    return cylinder(m,new V(x,y,z),r,d,zAxis,n);
  }
  function lathe(m,p,v,contour,n=32){
    return mesh(new THREE.LatheGeometry(contour.map(([h,r])=>new THREE.Vector2(r,h)),n),m,p,v);
  }
  function box(m,x,y,z,w,h,d,b=.008){
    return mesh(b?new RoundedBoxGeometry(w,h,d,1,b):new THREE.BoxGeometry(w,h,d),m,new V(x,y,z));
  }
  function tube(m,r,pts,n=22,k=12){
    return mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(q=>new V(...q))),n,r,k,false),m,new V());
  }
  function cast(m,z,width,xy,b=.012){
    const shape=new THREE.Shape(xy.map(q=>new THREE.Vector2(...q)));shape.closePath();
    const geo=new THREE.ExtrudeGeometry(shape,{depth:width-2*b,bevelSegments:2,bevelThickness:b,bevelSize:b});
    return mesh(geo,m,new V(0,0,z-width/2+b));
  }
  // Flanged iron feet cast into the lower half of the crankcase.
  for(const side of [-1,1]){
    box(iron,.311*side,.032,0,.231,.064,.54,.017);
    box(ox,.311*side,.069,0,.207,.04,.51,.015);
    for(const f of [-1,1]){
      const x=.354*side,z=f*.188;
      cylinder(iron,new V(x,.089,z),.044,.013,yAxis,16);
      cylinder(nickel,new V(x,.107,z),.033,.027,yAxis,6);
      cylinder(steel,new V(x,.124,z),.018,.013,yAxis,12);
      const cheek=[[.221,.088],[.296,.088],[.304,.211],[.327,.414],[.229,.367]];
      cast(edge,f*.146,.062,cheek.map(([xx,yy])=>[xx*side,yy]),.012);
    }
  }
  cast(ox,0,.395,[[-.287,.067],[.287,.067],[.282,.18],[.308,.292],[.365,.486],
    [.367,.607],[.116,.781],[0,.748],[-.116,.781],[-.367,.607],[-.365,.486],[-.308,.292],[-.282,.18]],.026);
  box(shade,0,.098,0,.502,.077,.419,.025);
  box(edge,0,.14,0,.49,.03,.424);
  // Rear pulley with broad curved ventilation spokes. The recessed boss clears the main bearing.
  const rear=new V(0,hub,-.37);
  face(iron,0,hub,-.223,.201,.116);
  face(steel,0,hub,-.285,.157,.046);
  face(bronze,0,hub,-.382,.087,.217);
  lathe(iron,rear,zAxis,[[-.079,.359],[-.079,.406],[-.071,.422],[.071,.422],
    [.079,.406],[.079,.359],[.065,.351],[-.065,.351],[-.079,.359]],52);
  lathe(steel,rear,zAxis,[[-.07,.416],[-.064,.429],[0,.432],[.064,.429],[.07,.416]],56);
  for(const s of [-1,1]){
    lathe(nickel,rear,zAxis,[[s*.074-.003,.389],[s*.074-.003,.417],[s*.074+.003,.417],[s*.074+.003,.389]],48);
  }
  for(let i=0;i<6;i++){
    const a=i*tau/6+.28;
    const pts=[[.063,-.05],[.164,-.035],[.289,.016],[.369,.015],[.362,.081],
      [.27,.083],[.152,.032],[.065,.032]];
    cast(iron,-.37,.077,pts.map(([x,y])=>[x*Math.cos(a)-y*Math.sin(a),hub+y*Math.cos(a)+x*Math.sin(a)]),.009);
  }
  face(iron,0,hub,-.374,.113,.165,28);
  face(steel,0,hub,-.464,.095,.026,28);
  face(nickel,0,hub,-.49,.057,.048,18);
  box(iron,0,hub+.055,-.48,.034,.025,.053,.004);
  // Main split cover, radial webs and bolted bearing plate.
  face(iron,0,hub,.202,.328,.031,40);
  lathe(ox,new V(0,hub,0),zAxis,[[.209,0],[.209,.329],[.24,.329],[.248,.32],
    [.248,.274],[.244,.258],[.244,0]],44);
  face(shade,0,hub,.25,.245,.012,40);
  lathe(edge,new V(0,hub,0),zAxis,[[.244,.246],[.253,.247],[.262,.257],[.251,.267],[.244,.268]],44);
  lathe(brass,new V(0,hub,0),zAxis,[[.246,.315],[.251,.315],[.251,.309],[.246,.309]],48);
  for(let j=0;j<10;j++){
    const a=tau*j/10,x=.286*Math.cos(a),y=hub+.286*Math.sin(a);
    face(iron,x,y,.251,.026,.009,12);
    face(nickel,x,y,.264,.019,.021,6);
    if(j%2===0){
      const rib=box(ox,.177*Math.cos(a),hub+.177*Math.sin(a),.261,.145,.027,.03,.009);
      rib.rotation.z=a;
    }
  }
  lathe(ox,new V(0,hub,0),zAxis,[[.248,0],[.248,.146],[.264,.146],[.275,.129],
    [.295,.122],[.311,.104],[.311,0]],32);
  face(bronze,0,hub,.315,.095,.024,28);
  face(brass,0,hub,.332,.084,.025,28);
  face(iron,0,hub,.35,.064,.017,28);
  face(steel,0,hub,.362,.044,.018,6);
  face(nickel,0,hub,.375,.026,.012,16);
  // Oil filler, level window and drain in the sump.
  face(brass,.197,.199,.221,.056,.055,20);
  face(iron,.197,.199,.255,.044,.016,20);
  face(amber,.197,.199,.269,.034,.013,20);
  box(bronze,.197,.199,.276,.068,.006,.004,0);
  face(bronze,-.194,.19,.22,.037,.054,8);
  face(nickel,-.194,.19,.259,.028,.026,6);
  cylinder(iron,new V(0,.793,0),.061,.115);
  lathe(brass,new V(0,.818,0),yAxis,[[0,.05],[.009,.073],[.026,.081],[.042,.059],[.048,0]],20);
  // The LP barrel is deliberately larger. Both cylinder heads carry two valve covers.
  for(const s of [-1,1]){
    const v=new V(s*Math.sin(tilt),Math.cos(tilt),0);
    const u=new V(Math.cos(tilt),-s*Math.sin(tilt),0);
    const size=s<0?1:.825;
    const p=(h,w=0,z=0)=>new V(0,hub,0).addScaledVector(v,h).addScaledVector(u,w).addScaledVector(zAxis,z);
    const part=(m,h,r,d,n=26)=>cylinder(m,p(h),r*size,d,v,n);
    lathe(ox,p(0),v,[[.234,.16*size],[.301,.195*size],[.376,.215*size],
      [.401,.225*size],[.442,.225*size],[.462,.2*size]],28);
    part(shade,.449,.223,.014);
    part(edge,.43,.23,.021);
    part(iron,.482,.221,.046);
    part(recess,.667,.147,.352);
    // Separated cast cooling fins with a chamfered machined outer edge.
    for(let j=0;j<8;j++){
      const h=.525+.041*j,R=(j===0||j===7?.191:.202)*size;
      lathe(j%2?steel:iron,p(h),v,[[-.009,.143*size],[-.009,R-.008],
        [-.005,R],[.006,R],[.011,R-.008],[.011,.143*size]],28);
    }
    part(steel,.856,.219,.046);
    part(recess,.882,.224,.016);
    part(edge,.902,.225,.029);
    lathe(ox,p(0),v,[[.903,0],[.903,.219*size],[.967,.219*size],[.99,.196*size],
      [1.004,.156*size],[1.004,0]],32);
    for(let j=0;j<4;j++){
      const a=Math.PI*.25+j*Math.PI*.5,w=.204*size*Math.cos(a),z=.204*size*Math.sin(a);
      cylinder(nickel,p(.67,w,z),.012,.417,v,10);
      for(const h of [.49,.857])cylinder(steel,p(h,w,z),.029,.04,v,12);
      cylinder(brass,p(.983,w,z),.023,.037,v,6);
    }
    for(const f of [-1,1]){
      const w=.09*f*size;
      cylinder(iron,p(1.008,w),.073*size,.024,v,20);
      cylinder(bronze,p(1.034,w),.063*size,.033,v,20);
      cylinder(brass,p(1.058,w),.043*size,.024,v,6);
    }
    cylinder(bronze,p(.946,0,.21*size),.062,.113,zAxis,8);
    cylinder(brass,p(.946,0,.26*size),.05,.042,zAxis,16);
  }
  // Front crossover, with a finned intercooler between the two stages.
  tube(copper,.03,[[-.539,1.233,.24],[-.539,1.233,.312],[-.497,1.233,.358],[-.352,1.233,.366],
    [.352,1.233,.366],[.493,1.233,.358],[.539,1.233,.314],[.539,1.233,.199]],28);
  cylinder(bronze,new V(0,1.233,.366),.045,.509,xAxis,18);
  for(let j=-5;j<=5;j++)cylinder(copper,new V(j*.039,1.233,.366),.069,.013,xAxis,18);
  for(const s of [-1,1]){
    cylinder(brass,new V(s*.258,1.233,.366),.055,.052,xAxis,8);
    cylinder(bronze,new V(s*.293,1.233,.366),.043,.022,xAxis,16);
  }
  // Low pressure inlet strainer with a hood and slats.
  tube(iron,.065,[[-.565,1.197,0],[-.762,1.062,0],[-.844,1.051,.028],[-.863,1.053,.12]],14);
  face(iron,-.863,1.053,.158,.141,.123,28);
  face(steel,-.863,1.053,.229,.154,.047,32);
  face(recess,-.863,1.053,.255,.128,.016,28);
  lathe(nickel,new V(-.863,1.053,.251),zAxis,[[0,.151],[.015,.148],[.023,.143],[.023,.126],[0,.125]],32);
  for(let i=-3;i<=3;i++){
    box(steel,-.863,1.053+.031*i,.272,2*Math.sqrt(.129**2-(.031*i)**2),.014,.018,.005).rotation.x=.35;
  }
  box(iron,-.863,1.053,.282,.022,.265,.016,.005);
  for(const s of [-1,1])face(brass,-.863,1.053+.113*s,.293,.012,.012,6);
  // High pressure delivery tube, non-return valve and outlet pointing to the right.
  tube(copper,.032,[[.589,1.192,0],[.763,1.076,0],[.816,1.014,0],[.833,.854,0],
    [.83,.564,0],[.778,.442,.02],[.685,.409,.045],[.568,.409,.046]],26);
  const branch=new V(.745,1.089,0),u=new V(Math.cos(tilt),-Math.sin(tilt),0);
  cylinder(bronze,branch,.064,.077,u,8);
  cylinder(brass,new V(.83,.635,0),.046,.045,yAxis,8);
  cylinder(iron,new V(.425,.409,.042),.082,.285,xAxis,20);
  cylinder(bronze,new V(.549,.409,.045),.093,.138,xAxis,8);
  face(brass,.549,.409,.187,.074,.24,18);
  face(bronze,.549,.409,.292,.087,.093,8);
  face(black,.549,.409,.34,.052,.008,20);
  lathe(brass,new V(.549,.409,.338),zAxis,[[0,.073],[.022,.069],[.019,.052],[0,.051]],24);
  // Pressure gauge, with raised bezel, radial graduations and a stop sector.
  cylinder(brass,new V(.551,.538,.11),.034,.225,yAxis,12);
  cylinder(bronze,new V(.551,.52,.11),.049,.052,yAxis,6);
  const gx=.551,gy=.727;
  face(iron,gx,gy,.121,.133,.11,36);
  lathe(brass,new V(gx,gy,.15),zAxis,[[0,.121],[.01,.141],[.044,.141],
    [.05,.133],[.05,.117],[.03,.115]],40);
  face(paper,gx,gy,.185,.118,.011,36);
  mesh(new THREE.RingGeometry(.087,.104,9,1,-.2,.84),ox,new V(gx,gy,.191));
  for(let i=0;i<21;i++){
    const a=-2.25+.225*i,major=i%5===0;
    box(black,gx+Math.sin(a)*.092,gy+Math.cos(a)*.092,.193,major?.006:.003,major?.025:.014,.002,0).rotation.z=-a;
  }
  box(black,gx-.018,gy+.022,.195,.009,.125,.003,0).rotation.z=.68;
  face(bronze,gx,gy,.198,.013,.008,12);
  return prop;
}
