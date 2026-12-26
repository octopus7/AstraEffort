import * as THREE from 'three';

export const view = [.425, .14, 1];

// Fired enamel, with a transfer-printed minute track and subsidiary seconds.
function dialMap() {
  const c = document.createElement('canvas');
  c.width = c.height = 1536;
  const g = c.getContext('2d'), pi = Math.PI;
  g.translate(768, 768);
  const wash = g.createRadialGradient(-110,-145,20,0,0,778);
  for (const [at,col] of [[0,'#fffae9'],[.72,'#f7edce'],[.94,'#edddb4'],[1,'#b1926b']])
    wash.addColorStop(at,col);
  g.fillStyle=wash;
  g.fillRect(-768,-768,1536,1536);
  let seed = 8328;
  const random = () => (seed=seed*16807%2147483647)/2147483647;
  g.fillStyle = '#754b2920';
  for(let i=0; i<3100; ++i) {
    const x=random()*1536-768, y=random()*1536-768, s=random()**4*2.4+.35;
    g.fillRect(x,y,s,s);
  }
  const ink='#18282b', gold='#ae7936', vermilion='#9d3523';
  function ring(r,w,color){
    g.lineWidth=w; g.strokeStyle=color;
    g.beginPath(); g.arc(0,0,r,0,2*pi); g.stroke();
  }
  function indices(r,l,w,minorL,minorW) {
    for(let i=0;i<60;++i){
      const width=i%5===0?w:minorW;
      g.fillStyle=ink;
      g.fillRect(-width/2,-r,width,i%5===0?l:minorL);
      g.rotate(pi/30);
    }
  }
  ring(733,3,gold); ring(714,5,ink); ring(664,5,ink);
  indices(714,50,24,50,6);
  ring(651,2.5,gold);
  g.fillStyle=ink; g.textAlign='center'; g.textBaseline='middle';
  g.font='bold 203px Georgia, "Times New Roman", serif';
  for(let i=1; i<=12; ++i){
    const a=i*pi/6;
    g.fillText(String(i),Math.sin(a)*543,-Math.cos(a)*543+11,191);
  }
  ring(419,4,gold); ring(407,2,gold);
  // Small railway wheel transfer, below twelve.
  g.save(); g.translate(0,-260);
  for(const sign of [-1,1]){
    g.save(); g.scale(sign,1); g.fillStyle=gold;
    for(let i=0;i<3;i++){
      let y=-21+16*i;
      g.beginPath(); g.moveTo(50,y); g.lineTo(142-i*22,y-8);
      g.lineTo(126-i*22,y+4); g.lineTo(50,y+10); g.fill();
    }
    g.restore();
  }
  ring(38,8,gold);ring(9,9,gold);
  for(let i=0;i<8;i++){ g.fillStyle=gold; g.fillRect(-2,-36,4,24); g.rotate(pi/4); }
  g.restore();
  g.translate(0,253);
  ring(138,3,gold);ring(124,3,ink);
  indices(124,24,7,12,2.7);
  g.fillStyle=ink;
  g.font='bold 36px Georgia,serif';
  for(let j=0;j<4;j++) g.fillText(String(j*15||60),Math.sin(j*pi/2)*74,-Math.cos(j*pi/2)*74+2);
  g.rotate(37*pi/30);
  g.fillStyle=vermilion;
  g.beginPath();g.moveTo(0,-120);g.lineTo(6,36);g.lineTo(-6,36);g.fill();
  ring(9,10,vermilion);
  const map=new THREE.CanvasTexture(c);
  map.colorSpace=THREE.SRGBColorSpace; map.anisotropy=4;
  return map;
}

export function createProp(){
  const group=new THREE.Group();
  group.name='Concourse clock • twin dials';
  const C=.658, P=Math.PI;
  function metal(name,color,metalness,roughness){
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  }
  const brass=metal('Turned yellow brass',0xc68838,.74,.29);
  const buff=metal('Burnished brass arrises',0xf1bf64,.73,.225);
  const umber=metal('Oxidised bronze in recesses',0x724321,.58,.45);
  const green=metal('Bottle green japanned shell',0x164944,.44,.335);
  const blue=metal('Blued steel hands',0x102531,.39,.28);
  const oxide=metal('Oxblood centre jewel',0x9e2c1b,.3,.23);
  const dial=metal('Ivory vitreous dial with ink transfers',0xe6e5df,.045,.4);
  dial.map=dialMap();
  function put(geo,mat,x=0,y=0,z=0) {
    const m=new THREE.Mesh(geo,mat);
    m.position.set(x,y,z); group.add(m); return m;
  }
  function turn(mat,profile,y=0,segments=32) {
    return put(new THREE.LatheGeometry(profile.map(p=>new THREE.Vector2(...p)),segments),mat,0,y);
  }
  function wheel(mat,profile,side=1,n=80) {
    const m=turn(mat,profile,C,n); m.rotation.x=side*P/2;
    return m;
  }
  function cap(mat,x,y,z,r,depth,dir=new THREE.Vector3(0,0,1),n=12) {
    const m=put(new THREE.CylinderGeometry(r,r*1.08,depth,n),mat,x,y,z);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir);
  }
  // Deep case between the dials. The circumferential band covers the seam.
  wheel(green,[[0,-.082],[.466,-.082],[.491,-.07],[.494,.07],[.466,.082],[0,.082]]);
  wheel(brass,[[.492,-.019],[.499,-.015],[.499,.015],[.492,.019]]);
  for(let i=0;i<18;i++){
    const a=i*P/9, x=Math.sin(a),y=Math.cos(a);
    cap(umber,.5*x,C+.5*y,0,.013,.006,new THREE.Vector3(x,y,0));
    cap(buff,.504*x,C+.504*y,0,.008,.006,new THREE.Vector3(x,y,0),6);
  }
  for(const s of [-1,1]){
    wheel(umber,[[.49,.053],[.501,.058],[.501,.071],[.46,.087],[.46,.107],[.41,.107]],s);
    wheel(brass,[[.488,.064],[.506,.072],[.51,.081],[.508,.093],[.499,.102],
      [.485,.106],[.477,.119],[.46,.126],[.445,.126],[.429,.119],[.416,.105],[.416,.087]],s);
    wheel(buff,[[.478,.117],[.477,.125],[.471,.13],[.465,.129],[.462,.125]],s);
    wheel(green,[[.46,.125],[.456,.127],[.441,.127],[.437,.122]],s);
    wheel(buff,[[.437,.121],[.434,.125],[.429,.126],[.421,.118],[.418,.105]],s);
    const face=put(new THREE.CircleGeometry(.42,80),dial,0,C,.108*s);
    face.rotation.y=s===1?0:P;
    for(let i=0;i<12;i++){
      const a=(i+.5)*P/6;
      cap(buff,Math.sin(a)*.449,C+Math.cos(a)*.449,.128*s,.006,.004,new THREE.Vector3(0,0,s));
    }
    function hand(mat,pts,angle,d,thick) {
      const outline=new THREE.Shape(pts.map(([x,y])=>new THREE.Vector2(x,y)));
      const m=put(new THREE.ExtrudeGeometry(outline,{depth:thick,bevelSegments:1,
        bevelSize:.0008,bevelThickness:.0008}),mat,0,C,d*s);
      m.rotation.order='YXZ'; m.rotation.set(0,s===1?0:P,-angle);
    }
    const ha=P*(10+8/60)/6, ma=P*8/30;
    hand(blue,[[0,.255],[.029,.166],[.016,.125],[.015,.025],[.01,-.048],[0,-.068],
      [-.01,-.048],[-.015,.025],[-.016,.125],[-.029,.166]],ha,.114,.005);
    hand(buff,[[0,.212],[.009,.166],[0,.142],[-.009,.166]],ha,.12,.001);
    hand(blue,[[0,.378],[.015,.27],[.009,.034],[.009,-.053],[.017,-.076],[0,-.107],
      [-.017,-.076],[-.009,-.053],[-.009,.034],[-.015,.27]],ma,.123,.005);
    hand(buff,[[0,.311],[.0027,.263],[0,.07],[-.0027,.263]],ma,.129,.001);
    wheel(blue,[[.035,.113],[.035,.13],[.032,.133],[0,.133]],s,32);
    wheel(buff,[[.025,.132],[.024,.139],[.019,.145],[0,.145]],s,32);
    wheel(oxide,[[.013,.144],[.013,.147],[.01,.153],[0,.155]],s,24);
  }
  // Spun brass drop, ferrules, socket and ceiling rose.
  turn(brass,[[0,0],[.012,.005],[.015,.018],[.038,.036],[.049,.056],[.049,.072],
    [.027,.094],[.027,.109],[.062,.114],[.062,.132],[.052,.138],[.052,.177],[0,.177]]);
  turn(buff,[[.048,.055],[.053,.06],[.053,.069],[.048,.074]]);
  turn(green,[[.057,.135],[.069,.14],[.069,.15],[.062,.17]]);
  turn(brass,[[.07,1.122],[.078,1.155],[.078,1.172],[.089,1.181],[.089,1.194],
     [.061,1.203],[.048,1.225],[.048,1.346],[.074,1.361],[.074,1.381],[.104,1.397],
     [.135,1.401],[.149,1.414],[.149,1.428],[0,1.428]]);
  turn(green,[[.05,1.216],[.061,1.226],[.061,1.326],[.05,1.35]]);
  turn(buff,[[.056,1.319],[.067,1.329],[.067,1.343],[.049,1.349]]);
  turn(green,[[.074,1.363],[.086,1.372],[.098,1.39],[.115,1.397],[.11,1.401]]);
  for(const s of [-1,1]){
    const pts=[[.052,1.328],[.178,1.279],[.257,1.219],[.285,1.159],
      [.273,1.092],[.235,1.081],[.202,1.114],[.219,1.151],[.242,1.15]];
    const curve=new THREE.CatmullRomCurve3(pts.map(([x,y])=>new THREE.Vector3(s*x,y,0)));
    put(new THREE.TubeGeometry(curve,36,.0175,8),green);
    put(new THREE.TubeGeometry(curve,36,.004,5),buff,0,0,.017);
    put(new THREE.TubeGeometry(curve,36,.004,5),buff,0,0,-.017);
    cap(brass,s*.245,1.092,0,.032,.084);
    cap(brass,s*.242,1.15,0,.021,.041);
    for(const d of [-1,1])cap(buff,s*.245,1.092,d*.047,.014,.011,new THREE.Vector3(0,0,d),6);
  }
  return group;
}
