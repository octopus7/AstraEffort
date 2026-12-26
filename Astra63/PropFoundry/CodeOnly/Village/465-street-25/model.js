import * as THREE from 'three';

export const view = [.32,.255,1];

export function createProp(){
  const lamp=new THREE.Group();
  lamp.name='Twin promenade gas standard';
  const pi=Math.PI, V=THREE.Vector3, Y=new V(0,1,0);
  const coat=(name,color,metalness,roughness,more={})=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness,...more});
  const oxblood=coat('Oxblood enamelled iron',0x803e36,.4,.37);
  const red=coat('Polished oxide mouldings',0xab5b44,.43,.39);
  const plum=coat('Aubergine japanned iron',0x4b3031,.39,.5);
  const bronze=coat('Aged bell bronze',0x905938,.58,.43);
  const gilt=coat('Gilt brass fittings',0xe0a75c,.63,.32);
  const green=coat('Bottle green painted trim',0x235251,.4,.37);
  const turquoise=coat('Weathered copper domes',0x43867c,.49,.42);
  const dark=coat('Hollow bronze recesses',0x233637,.51,.47);
  const opal=coat('Primrose opaline pressed glass',0xffffff,.05,.26,
    {vertexColors:true,emissive:0xffb447,emissiveIntensity:.16});
  function mesh(g,m,x=0,y=0,z=0){
    const o=new THREE.Mesh(g,m);
    o.position.set(x,y,z);
    lamp.add(o);
    return o;
  }
  function turn(m,x,rings,n=20) {
    return mesh(new THREE.LatheGeometry(rings.map(([y,r])=>new THREE.Vector2(r,y)),n,pi/n),m,x);
  }
  function bead(m,x,y,r,h=.024,n=20){
    const b=Math.min(.013,r*.19);
    turn(m,x,[[y-h/2,r-b],[y-h*.28,r],[y+h*.28,r],[y+h/2,r-b]],n);
  }
  function rod(m,a,b,r,R=r,n=8){
    const p=new V(...a),q=new V(...b),v=q.clone().sub(p);
    const o=mesh(new THREE.CylinderGeometry(R,r,v.length(),n),m,...p.lerp(q,.5).toArray());
    o.quaternion.setFromUnitVectors(Y,v.normalize());
    return o;
  }
  function curl(m,pts,r,steps,n=8){
    const path=new THREE.CatmullRomCurve3(pts.map(p=>new V(...p)));
    return mesh(new THREE.TubeGeometry(path,steps,r,n,false),m);
  }
  function dot(m,x,y,z,r,h=r,d=r,n=10) {
    const o=mesh(new THREE.SphereGeometry(1,n,6),m,x,y,z);
    o.scale.set(r,h,d);
    return o;
  }
  function roundel(x,y,z,r,m=green) {
    rod(m,[x,y,-z],[x,y,z],r,r,16);
    for(const s of [-1,1]){
      rod(gilt,[x,y,s*z],[x,y,s*(z+.011)],r*.77,r*.73,12);
      rod(bronze,[x,y,s*(z+.011)],[x,y,s*(z+.024)],r*.42,r*.38,6);
    }
  }
  // Turned socket, octagonal skirt and alternating cast ribs.
  turn(plum,0,[[0,0],[0,.284],[.018,.295],[.056,.295],[.069,.288],[.081,.26],[.092,.253],[.122,.235],[.126,.2]],8);
  bead(bronze,0,.057,.296,.016,8);
  turn(oxblood,0,[[.101,.219],[.122,.241],[.147,.24],[.165,.217],[.192,.209],[.212,.198],
    [.233,.182],[.286,.173],[.682,.152],[.711,.158],[.739,.183],[.754,.188],[.78,.183],[.818,.16],
    [.882,.122],[.925,.106],[.948,.112],[.968,.097],[.978,.079]],24);
  bead(gilt,0,.16,.237,.018);
  bead(plum,0,.213,.205,.03);
  bead(bronze,0,.699,.169,.025);
  bead(green,0,.756,.197,.044);
  bead(gilt,0,.785,.187,.015);
  for(let i=0;i<12;i++){
    const a=i*pi/6, pt=(y,r)=>[Math.sin(a)*r,y,Math.cos(a)*r];
    if(i>1&&i<11){
      rod(red,pt(.224,.182),pt(.274,.17),.005,.018);
      rod(red,pt(.274,.17),pt(.664,.15),.018,.011);
      rod(red,pt(.664,.15),pt(.708,.156),.011,.005);
    }
    rod(red,pt(.791,.169),pt(.912,.108),.023,.006);
  }
  for(let i=0;i<8;i++){
    const a=(i+.5)*pi/4;
    const q=[.258*Math.sin(a),.071,.258*Math.cos(a)];
    rod(bronze,q,[q[0],.096,q[2]],.016,.015,6);
  }
  // Oval inspection hatch with a leaf-shaped key escutcheon.
  function plate(m,r,h,z,d){
    const s=new THREE.Shape();
    s.moveTo(0,-h);
    for(let i=1;i<=24;i++){
      const t=pi*i/12;
      s.lineTo(Math.sin(t)*r*(1-.17*Math.cos(2*t)),-Math.cos(t)*h);
    }
    s.closePath();
    mesh(new THREE.ExtrudeGeometry(s,{depth:d,bevelSegments:1,bevelThickness:.003,bevelSize:.003}),m,0,.462,z);
  }
  plate(plum,.083,.22,.124,.045);
  plate(bronze,.074,.203,.168,.012);
  plate(green,.065,.187,.177,.011);
  dot(gilt,0,.463,.189,.033,.05,.011);
  rod(dark,[0,.473,.194],[0,.473,.202],.013,.013,6);
  rod(dark,[0,.47,.199],[0,.436,.199],.004,.008,6);
  for(const y of [.336,.584])dot(gilt,0,y,.188,.012);
  // Fluted stem and the two branch collars.
  turn(oxblood,0,[[.945,.1],[.971,.106],[.995,.097],[1.022,.103],[1.044,.103],[1.071,.085],
    [1.134,.079],[2.105,.061],[2.153,.068],[2.181,.083],[2.207,.083],[2.227,.068],[2.25,.085],
    [2.264,.122],[2.291,.126],[2.329,.099],[2.373,.091],[2.401,.105],[2.424,.099],
    [2.453,.065],[2.813,.057],[2.85,.078],[2.891,.084],[2.953,.087],[2.998,.073],
    [3.028,.079],[3.052,.064],[3.107,.051],[3.13,.045]],20);
  bead(gilt,0,.954,.118,.026);
  bead(green,0,1.028,.11,.039);
  for(let i=0;i<10;i++){
    const a=i*pi/5, p=(y,r)=>[Math.sin(a)*r,y,Math.cos(a)*r];
    rod(i%2?red:plum,p(1.064,.081),p(2.163,.062),.01,.007,7);
  }
  bead(gilt,0,2.18,.087);
  bead(green,0,2.279,.137,.041);
  bead(bronze,0,2.409,.115,.03);
  bead(gilt,0,2.44,.087,.014);
  bead(bronze,0,2.854,.091);
  bead(gilt,0,3.026,.091);
  // Brass spear and the central distribution boss.
  turn(green,0,[[3.067,.051],[3.101,.068],[3.126,.076],[3.137,.069],[3.17,.04],
    [3.207,.047],[3.239,.052],[3.252,.051],[3.27,0]],16);
  bead(gilt,0,3.136,.079,.021,16);
  turn(gilt,0,[[3.224,.046],[3.252,.061],[3.279,.059],[3.312,.047],[3.427,0]],10);
  roundel(0,2.935,.103,.102);
  for(const sign of [-1,1]){
    const X=sign*1.043, xy=(x,y)=>[x*sign,y,0];
    // The gas runs through the upper pipe, supported by a cast double scroll.
    rod(oxblood,xy(.058,2.935),xy(1.043,2.935),.048,.039,14);
    rod(gilt,xy(.119,2.935),xy(.967,2.935),.005,.005,6).position.z=.043;
    for(const x of [.137,.429,.92]){
      rod(bronze,xy(x-.029,2.935),xy(x+.029,2.935),.056,.056,12);
      rod(gilt,xy(x-.01,2.935),xy(x+.01,2.935),.059,.059,12);
    }
    const side=(m,pts,r,n,k)=>curl(m,pts.map(([x,y])=>xy(x,y)),r,n,k);
    side(oxblood,[[.054,2.318],[.16,2.392],[.362,2.604],[.565,2.698],[.79,2.747],[.94,2.824],[1.039,2.954]],.043,26,10);
    side(oxblood,[[.178,2.415],[.315,2.545],[.375,2.694],[.351,2.806],[.265,2.861],
      [.17,2.839],[.131,2.759],[.169,2.696],[.241,2.69],[.263,2.75]],.023,32,8);
    side(oxblood,[[.476,2.664],[.599,2.54],[.738,2.481],[.856,2.529],[.877,2.609],
      [.813,2.656],[.754,2.628],[.766,2.575]],.022,28,8);
    roundel(sign*.263,2.75,.033,.034,bronze);
    roundel(sign*.766,2.575,.033,.034,bronze);
    roundel(sign*.34,2.584,.051,.048,red);
    roundel(sign*.941,2.828,.049,.04,red);
    // Spun drip cup and burner seat.
    turn(oxblood,X,[[2.856,0],[2.865,.041],[2.885,.057],[2.91,.067],[2.966,.068],[2.998,.088],
      [3.015,.107],[3.036,.111],[3.061,.12],[3.09,.146],[3.115,.16],[3.134,.156],[3.147,0]]);
    bead(gilt,X,2.907,.074,.018);
    bead(bronze,X,2.988,.094,.026);
    bead(green,X,3.038,.124,.035);
    bead(gilt,X,3.124,.165,.025);
    // Pressed glass. Twelve lobes catch the light around the shoulders.
    const bulb=[[3.123,.134],[3.168,.154],[3.217,.164],[3.27,.179],[3.343,.208],[3.437,.259],
      [3.512,.291],[3.576,.312],[3.641,.318],[3.714,.314],[3.777,.299],[3.84,.273],[3.855,.263]];
    const glass=new THREE.LatheGeometry(bulb.map(([y,r])=>new THREE.Vector2(r,y)),48);
    const p=glass.attributes.position,col=[];
    for(let j=0;j<p.count;j++){
      const t=(p.getY(j)-3.123)/.732,a=Math.atan2(p.getX(j),p.getZ(j)),lobe=Math.cos(12*a);
      const v=Math.sin(pi*t);
      const r=1-.018*lobe*v;
      p.setXYZ(j,p.getX(j)*r,p.getY(j),p.getZ(j)*r);
      const c=new THREE.Color(0xd37b32).lerp(new THREE.Color(0xfff7cb),.18+.81*v-.088*lobe+.037*Math.sin(a*3));
      col.push(...c.toArray());
    }
    glass.computeVertexNormals();
    glass.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
    mesh(glass,opal,X);
    const dome=[[3.856,.361],[3.876,.359],[3.899,.325],[3.941,.301],[3.987,.263],
      [4.029,.207],[4.051,.15],[4.064,.099],[4.073,.086]];
    turn(green,X,[[3.81,.27],[3.82,.323],[3.835,.336],[3.846,.363],[3.866,.365],[3.872,.329]],28);
    bead(gilt,X,3.841,.356,.016,28);
    turn(turquoise,X,dome,30);
    for(let i=0;i<6;i++){
      const a=(i+.5)*pi/3;
      const at=(y,r)=>[X+Math.sin(a)*r,y,Math.cos(a)*r];
      curl(bronze,bulb.map(([y,r])=>at(y,r+.012)),.009,14,6);
      curl(green,dome.map(([y,r])=>at(y+.003,r+.003)),.009,17,6);
      dot(gilt,...at(3.822,.323),.016,.016,.016,7);
    }
    // Slotted flue and low rain cap with a gilded thumb nut.
    turn(green,X,[[4.048,.111],[4.063,.126],[4.083,.116],[4.094,.099],[4.169,.099],
      [4.182,.133],[4.196,.127],[4.219,.075],[4.23,.047],[4.23,0]],18);
    bead(bronze,X,4.071,.13,.019,18);
    bead(gilt,X,4.181,.136,.018,18);
    for(let i=0;i<9;i++){
      const a=pi*2*i/9;
      dot(dark,X+Math.sin(a)*.098,4.13,Math.cos(a)*.098,.018,.029,.006,6).rotation.y=a;
    }
    turn(gilt,X,[[4.211,.041],[4.225,.054],[4.239,.046],[4.243,.032],[4.26,.042],
      [4.282,.04],[4.302,.026],[4.328,0]],14);
  }
  return lamp;
}
