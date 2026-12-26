import * as THREE from 'three';

// The back of the mounting plate sits on the wall at z = -0.574 m.
export const view = [1,.36,.52];

export function createProp(){
  const lamp = new THREE.Group();
  lamp.name = 'Inverted gas pendant on a scroll bracket';
  const pi=Math.PI, V=THREE.Vector3, up=new V(0,1,0), axis=.269;
  function finish(name,color,metalness,roughness,extra={}) {
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness,...extra});
  }
  const iron=finish('Prussian blue painted iron',0x2b4654,.39,.4);
  const raised=finish('Worn blue cast moulding',0x466778,.43,.4);
  const dark=finish('Shadowed gunmetal',0x1c2e34,.44,.53);
  const bronze=finish('Oil-rubbed brass',0x855537,.65,.39);
  const gold=finish('Bright brass fittings',0xe8ae5d,.7,.31);
  const copper=finish('Seasoned red copper pipe',0xbc653c,.61,.37);
  const teal=finish('Marine green vitreous enamel',0x20716c,.31,.24);
  const rim=finish('Pale turquoise enamel edge',0x539087,.43,.32);
  const white=finish('Warm porcelain reflector lining',0xf8e2b8,.14,.31,{emissive:0xffb142,emissiveIntensity:.19});
  const opal=finish('Ribbed amber satin glass',0xffffff,.05,.22,{vertexColors:true,emissive:0xffb54e,emissiveIntensity:.24});
  function piece(geom,m,x=0,y=0,z=0){
    const o=new THREE.Mesh(geom,m);
    o.position.set(x,y,z);
    lamp.add(o);
    return o;
  }
  function bar(m,p,q,r,n=12,R=r) {
    const a=new V(...p), b=new V(...q), d=b.clone().sub(a);
    const o=piece(new THREE.CylinderGeometry(R,r,d.length(),n),m,...a.lerp(b,.5).toArray());
    o.quaternion.setFromUnitVectors(up,d.normalize());
    return o;
  }
  function knob(m,p,r,h=r,d=r,n=12) {
    const o=piece(new THREE.SphereGeometry(1,n,8),m,...p);
    o.scale.set(r,h,d);
    return o;
  }
  function turn(m,rings,n=32) {
    return piece(new THREE.LatheGeometry(rings.map(([y,r])=>new THREE.Vector2(r,y)),n),m,0,0,axis);
  }
  function hoop(m,y,r,w,n=40) {
    const o=piece(new THREE.TorusGeometry(r,w,7,n),m,0,y,axis);
    o.rotation.x=pi/2;
    return o;
  }
  function tube(m,points,r,n=20,s=8){
    const curve=new THREE.CatmullRomCurve3(points.map(p=>new V(...p)));
    return piece(new THREE.TubeGeometry(curve,n,r,s,false),m);
  }
  function profile(shape,depth,b,segments=10){
    return new THREE.ExtrudeGeometry(shape,{depth,curveSegments:segments,bevelEnabled:true,
      bevelSegments:1,bevelSize:b,bevelThickness:b});
  }
  // Tiered cast escutcheon, broad through the middle for the mounting screws.
  function badge(m,scale,z,depth,b){
    const sh=new THREE.Shape();
    sh.moveTo(0,.494);
    sh.bezierCurveTo(.025,.44,.103,.462,.103,.38);
    sh.lineTo(.103,.204);
    sh.bezierCurveTo(.103,.123,.148,.107,.148,.059);
    sh.lineTo(.148,-.059);
    sh.bezierCurveTo(.148,-.107,.103,-.123,.103,-.204);
    sh.lineTo(.103,-.38);
    sh.bezierCurveTo(.103,-.462,.025,-.44,0,-.494);
    sh.bezierCurveTo(-.025,-.44,-.103,-.462,-.103,-.38);
    sh.lineTo(-.103,-.204);
    sh.bezierCurveTo(-.103,-.123,-.148,-.107,-.148,-.059);
    sh.lineTo(-.148,.059);
    sh.bezierCurveTo(-.148,.107,-.103,.123,-.103,.204);
    sh.lineTo(-.103,.38);
    sh.bezierCurveTo(-.103,.462,-.025,.44,0,.494);
    const o=piece(profile(sh,depth,b),m,0,.699,z);
    o.scale.set(scale,1-(1-scale)*.46,1);
  }
  badge(iron,1,-.567,.029,.007);
  badge(raised,.93,-.54,.011,.004);
  badge(bronze,.84,-.527,.006,.003);
  badge(iron,.78,-.52,.01,.003);
  const mount=(m,x,y,z,Z,r,R=r,n=16)=>bar(m,[x,y,z],[x,y,Z],r,n,R);
  for(const [x,y] of [[-.087,.699],[.087,.699],[0,.34],[0,1.057]]){
    mount(dark,x,y,-.513,-.495,.028);
    mount(gold,x,y,-.497,-.483,.02,.019,6);
    mount(bronze,x,y,-.483,-.479,.01,.009,12);
    piece(new THREE.BoxGeometry(.014,.0025,.001),dark,x,y,-.479).rotation.z=.71+y;
  }
  // Pipe fittings on the face of the plate.
  for (const [y,r] of [[.456,.063],[.891,.076]]){
    mount(dark,0,y,-.514,-.495,r*1.1);
    mount(raised,0,y,-.497,-.475,r,r*.86);
    mount(iron,0,y,-.476,-.438,r*.86,r*.65);
    mount(gold,0,y,-.445,-.431,r*.67);
  }
  mount(iron,0,.891,-.442,-.338,.043,.032);
  mount(copper,0,.891,-.36,.199,.024,.024,20);
  for(const z of [-.352,-.201,.109]){
    mount(bronze,0,.891,z-.021,z+.021,.036);
    mount(gold,0,.891,z+.011,z+.021,.038);
    mount(gold,0,.891,z-.021,z-.011,.038);
  }
  // Service cock projects from the gas line, with a small wing key.
  mount(gold,0,.891,-.319,-.259,.036,.036,8);
  bar(bronze,[-.041,.891,-.289],[.06,.891,-.289],.025);
  bar(gold,[.046,.891,-.289],[.084,.891,-.289],.013);
  bar(gold,[.065,.891,-.289],[.074,.891,-.289],.021,6);
  for(const s of [-1,1]) {
    knob(gold,[.084,.891+.012*s,-.289+.024*s],.007,.012,.028).rotation.x=-.51;
  }
  tube(copper,[[0,.891,.174],[0,.891,.216],[0,.884,.247],[0,.86,.27],[0,.827,axis],[0,.777,axis]],.026,18,14);
  mount(iron,0,.891,.148,.195,.036);
  mount(gold,0,.891,.18,.196,.039);
  // Forged flat-bar braces with a rolled edge follow the pipe and curl back
  // to the lower cleat. Coordinates in the bracket drawing are reach and rise.
  function strap(m,path,half,depth,n){
    const arc=new THREE.CatmullRomCurve3(path.map(([z,y])=>new V(-z,y,0)));
    const edge1=[], edge2=[];
    for(let i=0;i<=n;i++){
      const t=i/n, p=arc.getPoint(t), v=arc.getTangent(t);
      edge1.push(new THREE.Vector2(p.x-v.y*half,p.y+v.x*half));
      edge2.push(new THREE.Vector2(p.x+v.y*half,p.y-v.x*half));
    }
    const sh=new THREE.Shape([...edge1,...edge2.reverse()]);
    sh.closePath();
    const o=piece(profile(sh,depth,.0025),m,-depth/2);
    o.rotation.y=pi/2;
  }
  strap(iron,[[-.452,.456],[-.354,.47],[-.239,.545],[-.145,.68],[-.045,.788],
    [.062,.839],[.177,.863]],.016,.041,38);
  strap(raised,[[-.15,.67],[-.218,.739],[-.268,.803],[-.339,.817],[-.396,.786],
    [-.411,.73],[-.372,.684],[-.322,.69],[-.309,.728],[-.34,.747]],.012,.03,66);
  strap(iron,[[-.496,1.006],[-.405,.994],[-.258,.957],[-.041,.944],[.125,.921]],.012,.032,32);
  for(const [z,y,w] of [[-.34,.747,.024],[-.144,.684,.02],[.127,.917,.018],[-.399,.463,.017]]){
    bar(bronze,[-.029,y,z],[.029,y,z],w,12);
    for(const s of [-1,1])bar(gold,[s*.028,y,z],[s*.035,y,z],w*.69,8,w*.63);
  }
  mount(bronze,0,1.006,-.512,-.474,.033);
  mount(gold,0,1.006,-.48,-.464,.027);
  // Swivel union, louvered burner chamber, and flared enamel canopy.
  turn(iron,[[.703,0],[.713,.063],[.737,.045],[.753,.044],[.762,.037],
    [.782,.033],[.796,.041],[.813,.04],[.82,.027]],24);
  turn(gold,[[.753,.034],[.758,.048],[.778,.048],[.784,.033]],8);
  hoop(gold,.808,.038,.005,24);
  turn(copper,[[.566,0],[.594,.132],[.613,.127],[.621,.101],[.641,.098],
    [.697,.098],[.703,.107],[.714,.107],[.719,.085],[.742,.052],[.744,0]]);
  hoop(gold,.617,.11,.006);
  hoop(bronze,.703,.106,.005);
  for(let i=0;i<18;i++){
    const a=2*pi*i/18;
    knob(dark,[.098*Math.sin(a),.667,axis+.098*Math.cos(a)],.008,.024,.0035,8).rotation.y=a;
  }
  turn(white,[[.543,.119],[.546,.163],[.523,.219],[.492,.287],[.492,.296]],48);
  turn(teal,[[.492,.287],[.493,.299],[.502,.3],[.508,.28],[.529,.242],[.565,.193],
    [.595,.148],[.618,.131],[.629,.128],[.63,.098]],48);
  hoop(rim,.496,.297,.008,48);
  hoop(gold,.509,.279,.003,48);
  hoop(gold,.62,.13,.004);
  for(let i=0;i<6;i++){
    const a=pi*i/3;
    knob(bronze,[.144*Math.sin(a),.603,axis+.144*Math.cos(a)],.007,.007,.007,8);
  }
  turn(bronze,[[.479,.113],[.49,.129],[.51,.137],[.521,.141],[.541,.14],[.545,.104]]);
  hoop(gold,.507,.136,.005);
  // The pressed opaline envelope has shallow flutes and hotter light at
  // the centre. The six outer wires spring clear of the glass all around.
  const pear=[[.135,.048],[.146,.082],[.164,.112],[.193,.14],[.231,.161],
    [.278,.17],[.329,.168],[.375,.156],[.425,.136],[.47,.118],[.503,.113],[.527,.116]];
  const g=new THREE.LatheGeometry(pear.map(([y,r])=>new THREE.Vector2(r,y)),72);
  const attr=g.attributes.position, colours=[];
  for(let i=0;i<attr.count;i++){
    const y=attr.getY(i), x=attr.getX(i), z=attr.getZ(i), t=(y-.135)/.392, a=Math.atan2(x,z);
    const rib=Math.cos(18*a), bell=Math.sin(pi*t);
    const k=1+.012*rib*bell;
    attr.setXYZ(i,x*k,y,z*k);
    const c=new THREE.Color(0xd98539).lerp(new THREE.Color(0xfff6ce),
      .2+.71*bell+.1*rib+.033*Math.cos(a*2)+.025*Math.cos(a*5+t*3));
    colours.push(...c.toArray());
  }
  g.setAttribute('color',new THREE.Float32BufferAttribute(colours,3));
  g.computeVertexNormals();
  piece(g,opal,0,0,axis);
  for(let i=0;i<6;i++){
    const a=(i+.5)*pi/3;
    const point=(y,r)=>[r*Math.sin(a),y,axis+r*Math.cos(a)];
    tube(bronze,[[.132,.059],[.145,.097],[.186,.156],[.248,.183],[.314,.185],
      [.389,.171],[.471,.145],[.516,.141]].map(([y,r])=>point(y,r)),.0058,16,7);
    knob(gold,point(.494,.147),.01,.017,.01,8);
    knob(gold,point(.242,.183),.009,.009,.009,8);
  }
  hoop(bronze,.242,.183,.0055,48);
  turn(iron,[[.064,0],[.067,.031],[.077,.035],[.089,.042],[.105,.047],
    [.119,.072],[.126,.089],[.141,.09],[.145,.084],[.147,0]],28);
  hoop(gold,.138,.089,.005);
  hoop(raised,.088,.041,.005,24);
  turn(gold,[[.058,0],[.06,.022],[.073,.026],[.078,.032],[.081,0]],18);
  piece(new THREE.TorusGeometry(.03,.0065,8,24),bronze,0,.0365,axis).rotation.y=pi/2;
  return lamp;
}
