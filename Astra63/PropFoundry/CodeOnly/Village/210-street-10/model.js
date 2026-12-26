import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view=[.46,.235,1];

export function createProp() {
  const out=new THREE.Group();
  out.name='Quayside public telephone kiosk';
  const pi=Math.PI, V=THREE.Vector3;
  function finish(name,color,metalness=.22,roughness=.47) {
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  }
  const green=finish('Deep harbour green painted joinery',0x1c5754);
  const deep=finish('Recessed green panels',0x133f41);
  const light=finish('Light caught on green moulding',0x367567);
  const iron=finish('Cast iron shoe',0x2e3840,.55);
  const edge=finish('Rubbed steel',0x616662,.66,.39);
  const brass=finish('Yellow brass fittings',0xe3a247,.69,.3);
  const old=finish('Antique bronze',0xa45c2f,.57);
  const copper=finish('Red copper sheet',0xad5837,.54,.48);
  const patina=finish('Weathered copper seams',0x723c2c,.5);
  const glint=finish('Sunlit copper folds',0xda7d4d,.53);
  const cream=finish('Ivory glass enamel',0xffe9ba,.11,.34);
  const wood=finish('Varnished honey oak',0xbe7640,.08,.45);
  const oak=finish('Quarter sawn oak',0xab5a2d,.08);
  const walnut=finish('Walnut instrument case',0x713622,.12);
  const honey=finish('Waxed writing shelf',0xdc9952,.13);
  const black=finish('Black vulcanised rubber',0x211f24,.15,.32);
  const cord=finish('Braided cotton covered cord',0x45302b,.08,.75);
  const glass=finish('Hand drawn pale blue window glass',0xaadeda,.25,.13);
  glass.transparent=true;
  glass.opacity=.19;
  glass.depthWrite=false;
  function group(parent,x=0,y=0,z=0,yaw=0) {
    const g=new THREE.Group();
    parent.add(g);
    g.position.set(x,y,z); g.rotation.y=yaw;
    return g;
  }
  function shape(g,geo,m,x,y,z) {
    const part=new THREE.Mesh(geo,m);
    part.position.set(x,y,z);
    g.add(part);
    return part;
  }
  function box(g,m,x,y,z,w,h,d,b=.005) {
    const geo=b>0 ? new RoundedBoxGeometry(w,h,d,1,Math.min(b,w*.45,h*.45,d*.45)) : new THREE.BoxGeometry(w,h,d);
    return shape(g,geo,m,x,y,z);
  }
  function rod(g,m,start,end,r,top=r,n=12) {
    const p=new V(...start),q=new V(...end),middle=p.clone().lerp(q,.5);
    const o=shape(g,new THREE.CylinderGeometry(top,r,p.distanceTo(q),n),m,...middle.toArray());
    o.quaternion.setFromUnitVectors(new V(0,1,0),q.sub(p).normalize());
    return o;
  }
  function lathe(g,m,x,y,z,profile,n=18,rot=0) {
    const p=shape(g,new THREE.LatheGeometry(profile.map(q=>new THREE.Vector2(...q)),n),m,x,y,z);
    p.rotation.x=rot;
    return p;
  }
  function tube(g,m,path,r,n=16) {
    const curve=new THREE.CatmullRomCurve3(path.map(p=>new V(...p)));
    return shape(g,new THREE.TubeGeometry(curve,n,r,7,false),m,0,0,0);
  }
  function pin(g,x,y,z,r=.009,m=brass) {
    shape(g,new THREE.SphereGeometry(r,8,5),m,x,y,z).scale.z=.58;
  }
  // A cast threshold, rebated strip and individual floor boards belong to the booth.
  box(out,iron,0,.047,0,1.075,.094,1.075,.018);
  box(out,edge,0,.098,0,1.04,.026,1.04,.01);
  for(let i=-3;i<=3;i++) box(out,i%2?wood:oak,i*.125,.12,0,.123,.042,.88,.003);
  box(out,old,0,.125,.472,.849,.039,.086);
  for(let j=0;j<3;j++) box(out,brass,0,.144,.45+j*.023,.823,.006,.006,.001);
  for(const x of [-.46,.46]) for(const z of [-.46,.46]) {
    const pillar=group(out,x,0,z);
    box(pillar,green,0,1.138,0,.104,2.079,.104,.009);
    box(pillar,deep,0,.217,0,.131,.222,.131,.01);
    box(pillar,light,0,.331,0,.14,.028,.14);
    box(pillar,green,0,1.974,0,.124,.12,.124);
    box(pillar,light,0,1.922,0,.14,.032,.14);
    box(pillar,old,0,.342,0,.116,.012,.116,.003);
    box(pillar,light,Math.sign(x)*.038,1.127,Math.sign(z)*.038,.038,1.552,.038,.011);
    for(const y of [.166,.274,1.98]) pin(pillar,0,y,Math.sign(z)*.066,.009);
  }
  // Embossed enamel transoms identify the service by the outline of a receiver.
  function transom(g) {
    box(g,deep,0,2.075,.466,.89,.237,.093,.01);
    box(g,old,0,2.071,.514,.768,.17,.025,.009);
    box(g,cream,0,2.071,.528,.744,.152,.014,.006);
    const receiver=new THREE.Shape();
    receiver.moveTo(-.146,-.048);
    receiver.lineTo(-.146,-.01);
    receiver.bezierCurveTo(-.133,.066,.133,.066,.146,-.01);
    receiver.lineTo(.146,-.048);
    receiver.lineTo(.079,-.035);
    receiver.lineTo(.073,-.004);
    receiver.quadraticCurveTo(0,.017,-.073,-.004);
    receiver.lineTo(-.079,-.035);
    receiver.closePath();
    shape(g,new THREE.ExtrudeGeometry(receiver,{depth:.005,curveSegments:8,bevelSegments:1,bevelSize:.003,bevelThickness:.002}),deep,0,2.073,.536);
    for(const k of [-1,1]) {
      box(g,old,k*.24,2.07,.536,.126,.008,.007,.002);
      box(g,old,k*.188,2.048,.536,.055,.004,.005,0);
      pin(g,k*.345,2.07,.536,.01,old);
    }
  }
  for(let i=0;i<4;i++) transom(group(out,0,0,0,i*pi/2));
  // The same mortise-and-tenon frame is used for the two windows and the open door.
  function glazedFrame(g,isDoor) {
    box(g,deep,0,.457,0,.817,.58,.053,.004);
    box(g,green,0,.448,.027,.638,.392,.024,.01);
    box(g,green,0,.448,-.027,.637,.39,.024,.009);
    for(const side of [-1,1]) {
      box(g,green,side*.371,1.045,0,.071,1.799,.078);
      box(g,light,side*.334,1.331,.024,.015,1.178,.024,.004);
      for(const j of [-1,1]) {
        box(g,light,side*.301,.449,j*.039,.012,.348,.012,.003);
        box(g,light,0,.449+side*.174,j*.039,.608,.014,.012,.002);
      }
    }
    box(g,green,0,.19,0,.812,.085,.085);
    box(g,green,0,1.904,0,.812,.079,.074);
    box(g,light,0,.706,0,.819,.06,.088);
    box(g,green,0,.746,0,.814,.033,.098);
    box(g,glass,0,1.307,0,.679,1.118,.009,0);
    for(const k of [-1,1]) {
      box(g,green,k*.183,1.305,0,.027,1.112,.044,.004);
      box(g,light,k*.183,1.305,.022,.014,1.112,.006,0);
    }
    for(const y of [.993,1.636]) box(g,green,0,y,0,.679,.025,.049,.003);
    if(!isDoor) return;
    for(const k of [-1,1]) {
      box(g,old,.369,1.08,k*.044,.056,.318,.013,.005);
      box(g,brass,.369,1.08,k*.052,.044,.301,.008,.003);
      tube(g,brass,[[.369,.985,k*.052],[.369,.991,k*.101],[.369,1.03,k*.118],[.369,1.13,k*.118],[.369,1.17,k*.101],[.369,1.175,k*.052]],.014);
      for(const y of [.953,1.208]) pin(g,.369,y,k*.056,.006,old);
    }
    box(g,old,0,.213,.047,.633,.092,.009,.003);
    for(const x of [-.294,.294]) pin(g,x,.218,.053,.007);
  }
  for(const k of [-1,1]) glazedFrame(group(out,k*.464,0,0,k*pi/2),false);
  const hinge=group(out,-.402,0,.493,-1.474);
  glazedFrame(group(hinge,.406,0,0),true);
  for(const y of [.328,1.087,1.802]) {
    rod(out,old,[-.403,y-.082,.495],[-.403,y+.082,.495],.021);
    for(const s of [-1,1]) rod(out,brass,[-.403,y+s*.057,.495],[-.403,y+s*.077,.495],.024);
    box(out,green,-.429,y,.486,.068,.111,.059);
  }
  // Rear wall, tongue and groove lining, framed exterior and ventilator.
  box(out,deep,0,1.043,-.474,.841,1.861,.051);
  for(let i=0;i<9;i++) box(out,i%3?wood:oak,(i-4)*.091,1.042,-.432,.09,1.832,.039,.004);
  for(const y of [.172,.892,1.9]) box(out,walnut,0,y,-.408,.832,.058,.026,.004);
  for(const y of [.529,1.287]) {
    box(out,green,0,y,-.502,.701,.602,.039,.012);
    for(const k of [-1,1]) {
      box(out,light,.317*k,y,-.523,.016,.54,.012,.002);
      box(out,light,0,y+.27*k,-.523,.644,.016,.012,.002);
    }
  }
  box(out,iron,0,1.762,-.508,.614,.211,.026);
  for(let i=0;i<5;i++) box(out,green,0,1.676+i*.041,-.536,.618,.038,.033).rotation.x=-.65;

  // Wall magneto telephone with paired gongs, flared speaking horn and hanging earpiece.
  const phone=group(out,-.108,1.455,-.403);
  box(phone,walnut,0,0,.035,.407,.672,.07,.019);
  box(phone,honey,0,0,.073,.376,.631,.028,.01);
  box(phone,oak,0,0,.126,.349,.604,.125,.012);
  box(phone,walnut,0,.187,.191,.315,.187,.025);
  for(const side of [-1,1]) {
    const x=.075*side;
    lathe(phone,brass,x,.194,.202,[[.053,0],[.063,.005],[.065,.014],[.06,.033],[.048,.047],[.026,.055],[0,.056]],20,pi/2);
    pin(phone,x,.194,.26,.01,black);
    for(const h of [-.274,.275]) pin(phone,side*.15,h,.189);
  }
  rod(phone,old,[0,.111,.202],[0,.178,.249],.007);
  pin(phone,0,.178,.249,.018,black);
  box(phone,walnut,0,-.085,.19,.307,.324,.021);
  box(phone,old,0,-.086,.202,.285,.297,.011);
  box(phone,oak,0,-.085,.21,.268,.281,.009);
  lathe(phone,brass,0,-.014,.205,[[0,0],[.083,0],[.086,.018],[.079,.034],[.06,.04],[.037,.05],[.035,.09]],20,pi/2);
  lathe(phone,black,0,-.014,.28,[[.036,0],[.041,.02],[.054,.034],[.086,.052],[.092,.062],[.09,.074],[.08,.078],[.065,.067],[.043,.051],[.022,.026],[0,.024]],24,pi/2);
  lathe(phone,brass,0,-.014,.28,[[.088,.054],[.094,.06],[.094,.069],[.09,.072]],24,pi/2);
  box(phone,cream,0,-.176,.22,.174,.083,.013,.003);
  for(let i=0;i<3;i++) box(phone,old,0,-.16-i*.016,.228,.134-i*.014,.004,.002,0);
  // Receiver hook, black bell receiver and the slack in its woven lead.
  rod(phone,brass,[-.134,.088,.136],[-.234,.088,.136],.012);
  rod(phone,brass,[-.232,.088,.136],[-.232,.122,.136],.01);
  lathe(phone,black,-.219,-.1,.151,[[0,0],[.065,0],[.064,.018],[.045,.042],[.033,.107],[.026,.185],[.033,.214],[.033,.231],[0,.231]]);
  rod(phone,brass,[-.219,-.091,.151],[-.219,-.077,.151],.065);
  tube(phone,cord,[[-.219,.126,.151],[-.292,.159,.15],[-.317,-.047,.15],[-.292,-.294,.145],[-.24,-.358,.137],[-.151,-.344,.137],[-.12,-.289,.137]],.009,24);
  const coin=group(phone,.267,-.125,.018);
  box(coin,iron,0,0,.082,.149,.333,.164,.013);
  box(coin,old,0,.056,.165,.123,.162,.015);
  box(coin,brass,0,.079,.18,.097,.061,.024);
  box(coin,black,0,.079,.195,.067,.016,.009,.003);
  pin(coin,0,-.072,.164,.022);
  box(out,walnut,0,1.021,-.264,.791,.057,.305,.01);
  box(out,honey,0,1.055,-.259,.819,.021,.337,.007);
  for(const side of [-1,1]) rod(out,old,[side*.294,.774,-.411],[side*.294,.999,-.147],.022);

  // Hipped copper shelter. The pitches ease into a flared drip edge.
  box(out,green,0,2.204,0,1.101,.073,1.101,.012);
  box(out,light,0,2.235,0,1.157,.035,1.157,.009);
  box(out,patina,0,2.261,0,1.188,.041,1.188,.008);
  const roof=[[.6,2.269],[.601,2.289],[.574,2.307],[.478,2.346],[.362,2.418],[.28,2.481],[.211,2.529]];
  for(let i=0;i<4;i++) {
    const g=group(out,0,0,0,i*pi/2);
    const pos=[],idx=[],uv=[];
    for(let j=0;j<roof.length;j++) {
      const [r,y]=roof[j];
      pos.push(-r,y,r,r,y,r);
      uv.push(0,j/6,1,j/6);
      if(j) idx.push(j*2-2,j*2-1,j*2,j*2,j*2-1,j*2+1);
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    geo.setIndex(idx);geo.computeVertexNormals();
    shape(g,geo,copper,0,0,0);
    for(const ratio of [-1,-.34,.34]) {
      const path=roof.map(([r,y])=>[r*ratio,y+.005,r]);
      tube(g,ratio===-1?glint:patina,path,ratio===-1?.014:.007,12);
    }
    box(g,glint,0,2.288,.6,1.209,.016,.015,.004);
  }
  box(out,patina,0,2.531,0,.465,.046,.465,.011);
  box(out,copper,0,2.56,0,.411,.034,.411,.012);
  lathe(out,old,0,2.575,0,[[.084,0],[.092,.008],[.086,.019],[.047,.032],[.04,.054],[0,.054]]);
  lathe(out,brass,0,2.61,0,[[.03,0],[.05,.018],[.051,.044],[.035,.062],[0,.071]]);
  return out;
}
