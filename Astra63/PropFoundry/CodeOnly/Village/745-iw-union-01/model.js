import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Cast street pedestal with a lockable patrol telephone and signal lever.
export const view = [.47,.245,1];
const hingeName='Hinged patrol cabinet door';
export function setState(root,active){
  const hinge=root.getObjectByName(hingeName);
  hinge.rotation.y=active?-Math.PI*.61:0;
}

function lettering(word,number=false) {
  const c=document.createElement('canvas');
  c.width=number?384:1024;c.height=number?384:256;
  const p=c.getContext('2d'),w=c.width,h=c.height;
  p.fillStyle='#113353';p.fillRect(0,0,w,h);
  p.strokeStyle='#e3ba68';p.lineWidth=5;
  if(number){
    p.beginPath();p.arc(w/2,h/2,179,0,Math.PI*2);p.stroke();
  }else{
    p.strokeRect(12,12,w-24,h-24);
    for(const x of [48,w-48])for(const y of [46,h-46]){
      p.fillStyle='#c6a563';p.beginPath();p.arc(x,y,8,0,Math.PI*2);p.fill();
    }
  }
  p.fillStyle='#fff0c1';p.font=number?'bold 238px Georgia, serif':'bold 207px Georgia, serif';
  p.textBaseline='alphabetic';p.textAlign='center';
  if(number)p.fillText(word,192,271,295);
  else{
    const spacing=10;
    const lengths=[...word].map(char=>p.measureText(char).width);
    let x=(w-lengths.reduce((s,n)=>s+n,0)-spacing*(word.length-1))/2;
    lengths.forEach((width,i)=>{p.fillText(word[i],x+width/2,201);x+=width+spacing;});
  }
  let seed=745;
  const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  for(let i=0;i<560;i++){
    const x=rnd()*w,y=rnd()*h;p.globalAlpha=.11+rnd()*.24;
    p.fillStyle=i%4?'#1c3549':'#d6be89';p.fillRect(x,y,rnd()*4,.5+rnd()*2.5);
  }
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
  t.name='Fired enamel '+word;t.anisotropy=4;return t;
}

export function createProp(){
  const root=new THREE.Group();root.name='Civic patrol telephone No. 27';
  const fixed=new THREE.Group();fixed.name='Pedestal and telephone equipment';
  const door=new THREE.Group();door.name=hingeName;
  door.position.set(-.237,1.209,.188);
  root.add(fixed,door);
  const pi=Math.PI;
  function material(name,color,metalness=.48,roughness=.42) {
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  }
  const blue=material('Indigo enamel on cast iron',0x1d4263,.36,.38);
  const old=material('Dark Prussian blue undercoat',0x1b3045,.43,.48);
  const worn=material('Rubbed blue arrises',0x456981,.47,.39);
  const shoe=material('Blue black foot iron',0x26343e,.6,.55);
  const brass=material('Oxidized yellow brass',0xb17c3d,.73,.37);
  const bright=material('Burnished brass relief',0xe7b960,.72,.3);
  const nickel=material('Nickel plated fittings',0xadb2aa,.72,.35);
  const black=material('Ebonite receiver',0x202225,.19,.32);
  const shadow=material('Unlit recesses',0x12191f,.05,.92);
  const red=material('Signal red porcelain',0xb6422b,.25,.32);
  const oak=material('Sealed oak backboard',0x92512c,.04,.48);
  const cable=material('Umber silk telephone cord',0x573526,.13,.71);
  const porcelain=material('Fired ivory insulator',0xefe1be,.18,.35);
  const title=material('Glazed police identification',0xffffff,.12,.45);
  const number=material('District number enamel',0xffffff,.12,.46);
  if(typeof document!=='undefined'){
    title.map=lettering('POLICE');number.map=lettering('27',true);
  }
  // Keep separate material batches on each side of the door joint.
  const batches=new Map([[fixed,new Map()],[door,new Map()]]);
  let parent=fixed;
  function put(g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0){
    const matrix=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz));
    matrix.setPosition(x-parent.position.x,y-parent.position.y,z-parent.position.z);
    g.applyMatrix4(matrix);
    const parts=batches.get(parent);
    if(!parts.has(m))parts.set(m,[]);
    parts.get(m).push(g.index?g.toNonIndexed():g);
  }
  function box(x,y,z,w,h,d,m,r=.005,rz=0){
    put(r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d),m,x,y,z,0,0,rz);
  }
  function turn(profile,m,x=0,y=0,z=0,n=28,rx=0){
    put(new THREE.LatheGeometry(profile.map(v=>new THREE.Vector2(...v)),n),m,x,y,z,rx);
  }
  function cyl(x,y,z,r,h,m,dir='y',n=14,r2=r){
    put(new THREE.CylinderGeometry(r2,r,h,n),m,x,y,z,
      dir==='z'?pi/2:0,0,dir==='x'?pi/2:0);
  }
  function ring(x,y,z,r,t,m,dir='y',n=28){
    put(new THREE.TorusGeometry(r,t,6,n),m,x,y,z,dir==='y'?pi/2:0,dir==='x'?pi/2:0);
  }
  function button(x,y,z,r,m,sx=1,sy=1,sz=.6){
    put(new THREE.SphereGeometry(r,10,6).scale(sx,sy,sz),m,x,y,z);
  }
  function tube(points,r,m,n=20){
    const path=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
    put(new THREE.TubeGeometry(path,n,r,7),m);
  }
  function badge(points,z,d,b,m){
    const s=new THREE.Shape(points.map(p=>new THREE.Vector2(...p)));
    put(new THREE.ExtrudeGeometry(s,{depth:d,bevelSize:b,bevelThickness:b,bevelSegments:1}),m,0,0,z);
  }

  // Bolted shoe, fluted standard and bell-shaped supporting capital.
  turn([[0,0],[.181,0],[.19,.009],[.19,.029],[.184,.039],[.149,.044],
    [.146,.059],[.132,.07],[.112,.077],[0,.077]],shoe,0,0,0,40);
  ring(0,.031,0,.188,.0045,worn,'y',40);
  for(let i=0;i<6;i++){
    const a=i*pi/3+pi/6,x=.165*Math.sin(a),z=.165*Math.cos(a);
    cyl(x,.046,z,.014,.008,brass,'y',6);
    cyl(x,.049,z,.008,.011,shoe,'y',8);
  }
  turn([[.127,.057],[.133,.073],[.132,.093],[.113,.106],[.105,.128],[.101,.218],
    [.099,.259],[.106,.273],[.102,.289],[.083,.303],[.073,.324],[.067,.667],
    [.081,.687],[.084,.704],[.074,.719],[.075,.745],[.091,.768],[.123,.792],
    [.15,.806],[.156,.832],[0,.832]],blue,0,0,0,36);
  for(const [y,r,t,m] of [[.092,.128,.006,worn],[.27,.104,.004,brass],
    [.321,.075,.006,worn],[.684,.079,.006,worn],[.711,.076,.005,brass],[.819,.15,.007,brass]]){
    ring(0,y,0,r,t,m);
  }
  for(let i=0;i<12;i++){
    const a=i*pi/6,x=Math.sin(a),z=Math.cos(a);
    tube([[.072*x,.319,.072*z],[.072*x,.36,.072*z],[.067*x,.655,.067*z],[.074*x,.679,.074*z]],.006,worn,6);
    tube([[.113*x,.103,.113*z],[.104*x,.134,.104*z],[.1*x,.254,.1*z]],.006,old,5);
  }
  // Hollow cabinet. The whole front can swing away from the telephone.
  box(0,.845,0,.515,.053,.338,old,.015);
  box(0,.872,0,.558,.031,.376,worn,.01);
  box(0,.894,0,.534,.021,.356,brass,.006);
  box(0,.918,0,.522,.041,.343,blue,.009);
  box(0,1.214,-.151,.501,.588,.038,old,.009);
  box(0,1.212,-.128,.42,.544,.026,oak,.008);
  box(0,1.213,-.174,.441,.506,.015,blue,.007);
  box(0,1.213,-.185,.386,.451,.01,old,.005);
  for(let i=-1;i<=1;i++){
    box(i*.099,1.215,-.191,.021,.371,.014,blue,.005);
  }
  for(const s of [-1,1]){
    box(.235*s,1.211,0,.041,.585,.34,blue,.007);
    box(.256*s,1.215,0,.019,.497,.255,old,.009);
    box(.265*s,1.216,0,.011,.463,.223,worn,.004);
    box(.271*s,1.217,0,.009,.448,.208,blue,.004);
    for(const k of [-1,1]){
      box(.246*s,1.214,.143*k,.04,.593,.042,worn,.009);
      for(const y of [1.014,1.415]){
        cyl(.279*s,y,.083*k,.009,.011,brass,'x',8);
        button(.196*s,y,-.19,.009,brass);
      }
    }
    for(let i=0;i<5;i++){
      const y=1.07+i*.035;
      box(.277*s,y,0,.008,.014,.15,shadow,.003);
      box(.282*s,y+.009,0,.017,.011,.16,worn,.005);
    }
    // Wreath-like side grille with a diagonal flash in relief.
    cyl(.278*s,1.314,0,.073,.013,old,'x',24);
    ring(.285*s,1.314,0,.065,.005,brass,'x',24);
    const flash=new THREE.Shape([[.016,.048],[-.029,-.006],[-.006,-.006],
      [-.016,-.048],[.028,.009],[.004,.009]].map(v=>new THREE.Vector2(...v)));
    put(new THREE.ExtrudeGeometry(flash,{depth:.003,bevelSegments:1,bevelSize:.001,bevelThickness:.001}),
      bright,.285*s,1.314,0,0,s*pi/2);
  }
  // Hip roof, folded seam caps and a spun finial keep rain off the lock.
  box(0,1.508,0,.533,.047,.353,old,.009);
  box(0,1.533,0,.562,.021,.383,brass,.006);
  box(0,1.554,0,.597,.034,.417,blue,.012);
  box(0,1.572,0,.584,.014,.408,worn,.005);
  const roof=new THREE.CylinderGeometry(.101,.4,.086,4,1,false,pi/4);
  roof.scale(1,1,.688);roof.computeVertexNormals();
  put(roof,blue,0,1.618,0);
  for(const sx of [-1,1])for(const sz of [-1,1]){
    tube([[.281*sx,1.577,.193*sz],[.069*sx,1.661,.048*sz]],.007,worn,3);
  }
  box(0,1.665,0,.155,.024,.115,old,.008);
  turn([[.05,1.672],[.052,1.686],[.029,1.698],[.026,1.711],[.038,1.728],
    [.038,1.743],[.031,1.76],[.013,1.774],[0,1.776]],brass,0,0,0,20);
  ring(0,1.7,0,.027,.003,bright,'y',18);

  // Period local-battery speaking set behind the lock. Two gongs above
  // the transmitter, corded earpiece on a fork and a red signal pull.
  box(0,1.211,-.1,.367,.492,.038,old,.009);
  for(const s of [-1,1]){
    cyl(.079*s,1.377,-.062,.066,.042,black,'z',22);
    button(.079*s,1.377,-.036,.059,brass,1,1,.56);
    button(.079*s,1.377,-.001,.013,nickel);
    cyl(.164*s,1.431,-.075,.009,.014,brass,'z',8);
  }
  cyl(0,1.342,-.033,.007,.077,nickel);
  cyl(0,1.307,-.058,.016,.059,brass,'z');
  button(0,1.379,-.033,.012,nickel,1,1,1);
  cyl(.053,1.215,-.039,.073,.092,brass,'z',24);
  turn([[.049,0],[.055,.022],[.034,.042],[.031,.063],[.05,.086],[.072,.098],
    [.074,.106],[.066,.11],[.031,.08],[.019,.068],[0,.068]],black,.053,1.215,.004,24,pi/2);
  ring(.053,1.215,.109,.071,.004,brass,'z',24);
  box(-.12,1.266,-.008,.051,.024,.171,brass,.005);
  turn([[0,0],[.046,0],[.049,.015],[.042,.032],[.029,.045],[.021,.082],
    [.024,.153],[.039,.172],[.044,.183],[.038,.197],[0,.2]],black,-.12,1.091,.077,20);
  for(const y of [1.112,1.266])ring(-.12,y,.077,.042,.004,nickel,'y',18);
  tube([[-.12,1.09,.077],[-.159,1.036,.076],[-.097,.982,.064],
    [.006,.992,.022],[.136,1.005,.013],[.138,1.125,-.085]],.006,cable,28);
  cyl(.063,1.068,-.029,.032,.11,porcelain,'z');
  box(.063,1.068,.032,.145,.024,.018,brass);
  cyl(.063,1.067,.05,.018,.145,red,'x');
  for(const x of [-.013,.139])cyl(x,1.067,.05,.018,.009,bright,'x');
  for(const y of [1.012,1.407]){
    cyl(-.237,y,.188,.017,.115,worn);
    for(const k of [-1,1])cyl(-.237,y+.06*k,.188,.019,.012,brass);
  }
  // Everything below is part of the opening casting, including the latch.
  parent=door;
  box(0,1.208,.17,.449,.573,.023,old,.009);
  box(0,1.209,.184,.454,.572,.023,worn,.011);
  box(0,1.209,.196,.43,.55,.019,blue,.008);
  box(0,1.215,.152,.374,.499,.014,blue,.005);
  box(.146,1.183,.131,.089,.109,.029,old,.006);
  cyl(.144,1.204,.122,.008,.478,nickel);
  cyl(.144,1.183,.114,.027,.016,brass,'z',16);
  for(const y of [1.059,1.365]){
    box(.144,y,.124,.05,.022,.037,brass,.004);
    button(.16,y,.105,.005,nickel);
    button(.128,y,.105,.005,nickel);
  }
  for(const s of [-1,1]){
    box(.18*s,1.213,.138,.018,.473,.013,worn,.004);
    box(.192*s,1.181,.207,.01,.307,.008,worn,.003);
    for(const k of [-1,1]){
      button(.186*s,1.212+.245*k,.208,.009,brass);
      button(.177*s,1.212+.22*k,.13,.009,nickel);
    }
  }
  for(const y of [1.012,1.407]){
    box(-.2,y,.202,.084,.04,.019,old,.006);
    cyl(-.237,y,.188,.021,.056,brass);
    button(-.176,y,.215,.009,bright);
  }
  box(0,1.409,.214,.402,.119,.025,brass,.01);
  box(0,1.409,.226,.387,.105,.011,old,.005);
  put(new THREE.PlaneGeometry(.378,.0945),title,0,1.409,.232);
  const badgeY=1.204;
  cyl(0,badgeY,.21,.129,.018,old,'z',40);
  ring(0,badgeY,.224,.123,.006,worn,'z',36);
  const points=[];
  for(let i=0;i<12;i++){
    const a=i*pi/6,r=i%2?.067:.112;
    points.push([Math.sin(a)*r,badgeY+Math.cos(a)*r]);
  }
  badge(points,.221,.012,.003,brass);
  for(let i=0;i<6;i++){
    const a=i*pi/3;
    const x=Math.sin(a),y=Math.cos(a);
    button(x*.112,badgeY+y*.112,.231,.009,bright);
    tube([[x*.061,badgeY+y*.061,.237],[x*.099,badgeY+y*.099,.237]],.0024,bright,2);
  }
  cyl(0,badgeY,.236,.062,.01,bright,'z',32);
  ring(0,badgeY,.241,.061,.004,bright,'z',32);
  put(new THREE.CircleGeometry(.057,36),number,0,badgeY,.242);
  // Key escutcheon, pivot and pull on the right of the star.
  box(.164,1.182,.215,.046,.158,.018,brass,.008);
  cyl(.164,1.155,.229,.011,.01,shadow,'z',12);
  box(.164,1.142,.23,.011,.022,.007,shadow,.002);
  cyl(.164,1.223,.24,.019,.039,bright,'z');
  cyl(.164,1.224,.265,.012,.069,brass,'x');
  button(.129,1.224,.265,.015,bright,1,1,1);
  box(.001,1.009,.209,.268,.08,.017,old,.009);
  box(.001,1.009,.216,.248,.063,.014,shadow,.006);
  for(const s of [-1,1]){
    cyl(.097*s,1.009,.239,.017,.049,brass,'z');
    cyl(.097*s,1.009,.267,.019,.022,bright,'x');
  }
  cyl(0,1.009,.267,.016,.188,red,'x',18);
  for(const [part,parts] of batches)for(const [m,geos] of parts){
    const object=new THREE.Mesh(mergeGeometries(geos,false),m);
    object.name=m.name;part.add(object);
  }
  setState(root,false);
  return root;
}
