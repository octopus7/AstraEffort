import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.415,.241,1];
const pivot=[0,.454,.158], throwLength=.358, tail=.166;
const anchor=[-.159,.183,.159];

// Rotary cock. Positive rotation seats the valve. The chain is suspended
// independently so that gravity remains vertical in either position.
export function setState(root,active) {
  const open=!!active, a=open?-.367:.317;
  const lever=root.getObjectByName('Rotary valve lever');
  const chain=root.getObjectByName('Pull chain and handle');
  const spring=root.getObjectByName('Return spring');
  lever.rotation.z=a;
  chain.position.set(throwLength*Math.cos(a),pivot[1]+throwLength*Math.sin(a),pivot[2]);
  const span=new THREE.Vector3(-tail*Math.cos(a),pivot[1]-tail*Math.sin(a),pivot[2])
    .sub(new THREE.Vector3(...anchor));
  spring.scale.y=span.length()/.23;
  spring.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),span.normalize());
  root.getObjectByName('Steam escaping the mouth').visible=open;
  root.userData.active=open;
}

function patina() {
  if(typeof document==='undefined')return null;
  const canvas=document.createElement('canvas'), w=768,h=512;
  canvas.width=w;canvas.height=h;
  const ctx=canvas.getContext('2d'), pixels=ctx.createImageData(w,h);
  let seed=65891;
  const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const {sin,cos,PI}=Math;
  for(let j=0;j<h;j++) {
    const y=j/h, cut=(rnd()-.5)*6;
    for(let i=0;i<w;i++){
      const a=i/w*2*PI, p=4*(j*w+i);
      const traces=sin(7*a+4*y)+cos(13*a-9*y)+sin(9*a+12*y)+sin(26*a+15*y)*.52;
      const marks=sin(47*a+81*y)*cos(37*a-98*y);
      const tarnish=Math.max(0,traces*.58+marks*.35-.57);
      const val=238+cut+traces*3+marks*4+15*(rnd()-.5)-(rnd()<.004?40:0);
      pixels.data[p]=val-59*tarnish;
      pixels.data[p+1]=val-34*tarnish;
      pixels.data[p+2]=val-15*tarnish;
      pixels.data[p+3]=255;
    }
  }
  ctx.putImageData(pixels,0,0);
  for(let j=0;j<91;j++) {
    const x=rnd()*w, y=rnd()*h;
    ctx.strokeStyle='rgba(103,76,53,'+(.06+.22*rnd())+')';ctx.lineWidth=.4+rnd()*.8;
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+1+rnd()*19,y+(rnd()-.5)*7);ctx.stroke();
  }
  const map=new THREE.CanvasTexture(canvas);
  map.wrapS=map.wrapT=THREE.RepeatWrapping;
  map.colorSpace=THREE.SRGBColorSpace; map.anisotropy=4;
  return map;
}

export function createProp(){
  const root=new THREE.Group();
  root.name='Factory shift steam whistle';
  const batches=new Map();
  let parent=root;
  const X=[1,0,0],Y=[0,1,0],Z=[0,0,1], {PI,cos,sin}=Math;
  const v=a=>new THREE.Vector3(...a);
  function group(name,p){
    parent=new THREE.Group();
    parent.name=name;parent.position.set(...p);root.add(parent);
    return parent;
  }
  function material(name,color,metalness,roughness,map=null){
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness,map});
  }
  const map=patina();
  const brass=material('Turned yellow brass',0xe39a3b,.69,.314,map),
        shine=material('Polished brass edges',0xf3bc60,.7,.252),
        bell=material('Mellow drawn brass',0xe5a84a,.716,.304,map),
        bronze=material('Aged valve bronze',0xaa602c,.61,.39,map),
        dark=material('Blackened steel',0x303c45,.57,.375),
        iron=material('Cast iron recesses',0x19282d,.48,.526),
        steel=material('Worn steel',0x93a5a9,.72,.31,map),
        teal=material('Gloss bottle green enamel',0x206063,.39,.34,map),
        edge=material('Celadon enamel edge',0x438e87,.38,.33),
        red=material('Oxide red hand lever',0xc33a27,.33,.324,map),
        highlight=material('Red enamel fillet',0xdf5732,.3,.36),
        oak=material('Hand rubbed oak grip',0xa45123,.075,.439,map),
        bore=material('Unlit steam passage',0x181b20,.03,.79);
  const align=dir=>new THREE.Quaternion().setFromUnitVectors(v(Y),v(dir).normalize());
  function put(m,g,p=[0,0,0],rot) {
    if(rot) g.applyQuaternion(rot.isQuaternion?rot:new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)));
    g.translate(...p);
    if(!batches.has(parent)) batches.set(parent,new Map());
    const meshes=batches.get(parent);
    if(!meshes.has(m)) meshes.set(m,[]);
    meshes.get(m).push(g.index?g.toNonIndexed():g);
  }
  function box(m,p,d,r,rot){
    put(m,r?new RoundedBoxGeometry(...d,1,Math.min(.42*Math.min(...d),r)):new THREE.BoxGeometry(...d),p,rot);
  }
  function cyl(m,p,r,h,dir=Y,n=20,top=r){
    put(m,new THREE.CylinderGeometry(top,r,h,n),p,align(dir));
  }
  function rod(m,a,b,r,n=10){
    const vec=v(b).sub(v(a));
    cyl(m,v(a).lerp(v(b),.5).toArray(),r,vec.length(),vec.toArray(),n);
  }
  function turn(m,p,profile,axis=Y,n=40){
    const g=new THREE.LatheGeometry(profile.map(q=>new THREE.Vector2(...q)),n);
    put(m,toCreasedNormals(g,.87),p,align(axis));
  }
  function bead(m,p,r,t,dir=Y,n=32){
    put(m,new THREE.TorusGeometry(r,t,7,n),p,new THREE.Quaternion().setFromUnitVectors(v(Z),v(dir).normalize()));
  }
  function tube(m,path,r,segments=14,n=7){
    put(m,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path.map(v)),segments,r,n,false));
  }
  const at=y=>[0,y,0];
  // Bolted steam inlet with a real recessed bore and four cast stiffeners.
  turn(teal,at(0),[[.166,0],[.176,.006],[.178,.013],[.178,.037],[.171,.044],
    [.101,.044],[.094,.051],[.082,.071],[.073,.16],[.074,.183],[.081,.191],
    [.082,.208],[.055,.208],[.055,.002],[.166,0]]);
  cyl(bore,at(.095),.0549,.009,Y,24);
  bead(edge,at(.037),.173,.0046);
  bead(dark,at(.013),.177,.0031);
  for(let j=0;j<8;j++){
    const a=j*PI/4+PI/8, x=.14*sin(a),z=.14*cos(a);
    cyl(iron,[x,.047,z],.022,.009,Y,12);
    cyl(steel,[x,.058,z],.017,.018,Y,6,.016);
    cyl(dark,[x,.068,z],.01,.006,Y,9);
  }
  const rib=new THREE.Shape();
  rib.moveTo(.069,.05).lineTo(.134,.05).lineTo(.134,.061)
    .quadraticCurveTo(.088,.092,.077,.152).lineTo(.067,.152).closePath();
  for(let j=0;j<4;j++){
    const g=new THREE.ExtrudeGeometry(rib,{depth:.016,bevelSize:.003,bevelThickness:.003,
      bevelSegments:1,curveSegments:5});
    put(teal,g.translate(0,0,-.008),at(0),[0,j*PI/2,0]);
  }
  cyl(dark,at(.227),.071,.071,Y,32);
  cyl(steel,at(.211),.084,.018,Y,12);
  cyl(bronze,at(.251),.088,.04,Y,8);
  bead(shine,at(.274),.077,.0045);
  turn(teal,at(0),[[.068,.266],[.077,.28],[.078,.293],[.071,.306],
    [.071,.345],[.076,.365],[.104,.39],[.119,.417],[.124,.457],
    [.12,.482],[.109,.505],[.079,.538],[.074,.566],[.088,.58],[.081,.594]]);
  bead(edge,at(.294),.076,.0036);
  cyl(bronze,at(.568),.091,.034,Y,12);
  cyl(dark,at(.588),.091,.008,Y,32);
  // Bell mouth, annular jet, tuned center spindle and resonator.
  turn(brass,at(0),[[.075,.592],[.091,.592],[.098,.6],[.098,.614],
    [.123,.627],[.142,.634],[.148,.642],[.148,.656],[.143,.661],
    [.119,.661],[.114,.649],[.078,.628],[.023,.626]],Y,48);
  turn(bronze,at(0),[[.024,.627],[.079,.63],[.11,.651],[.129,.66],[.13,.665],[.12,.666],[.03,.645]],Y,40);
  cyl(iron,at(.646),.081,.009,Y,32);
  cyl(brass,at(.69),.022,.144,Y,20);
  cyl(shine,at(.671),.033,.024,Y,8,.026);
  bead(shine,at(.652),.147,.0036,Y,44);
  bead(bronze,at(.617),.098,.0032);
  turn(bronze,at(0),[[.128,.978],[.128,.748],[.132,.722],[.137,.714]],Y,48);
  cyl(bore,at(.945),.129,.009,Y,40);
  turn(bell,at(0),[[.136,.714],[.14,.722],[.14,.734],[.138,.74],
    [.138,1.061],[.14,1.066],[.14,1.079],[.136,1.087]],Y,52);
  bead(shine,at(.738),.139,.0035,Y,48);
  bead(bronze,at(.756),.138,.0017,Y,48);
  bead(bronze,at(1.046),.138,.0017,Y,48);
  bead(shine,at(1.062),.139,.0035,Y,48);
  turn(brass,at(0),[[.127,1.077],[.144,1.08],[.148,1.085],[.148,1.094],
    [.144,1.101],[.127,1.104],[.111,1.121],[.085,1.133],[.05,1.141],[.023,1.144]],Y,48);
  bead(shine,at(1.102),.127,.003,Y,40);
  cyl(shine,at(1.146),.052,.014,Y,24,.041);
  cyl(bronze,at(1.167),.034,.033,Y,6,.033);
  cyl(shine,at(1.188),.018,.019,Y,18,.016);
  // Rotary cock: bronze front quadrant and smaller inspection cover at back.
  for(const s of [-1,1]){
    cyl(teal,[0,.454,s*.081],.093,.063,Z,32);
    cyl(dark,[0,.454,s*.112],.09,.012,Z,28);
    cyl(bronze,[0,.454,s*.122],.087,.018,Z,30);
    cyl(s===1?iron:teal,[0,.454,s*.132],.062,.011,Z,28);
    for(let j=0;j<6;j++){
      const a=j*PI/3+.49;
      cyl(brass,[.073*cos(a),.454+.073*sin(a),.137*s],.009,.014,Z,6);
    }
  }
  cyl(brass,[0,.454,-.142],.033,.018,Z,8);
  cyl(dark,[0,.454,-.156],.019,.018,Z,8);
  cyl(steel,[0,.454,.138],.026,.048,Z,16);
  // Pipe-union drain with a square-headed drain screw on the right.
  cyl(teal,[.109,.438,0],.045,.064,X,20);
  cyl(brass,[.149,.438,0],.039,.027,X,8);
  cyl(bronze,[.177,.438,0],.024,.038,X,14);
  cyl(brass,[.196,.438,0],.022,.022,X,4);
  cyl(brass,[.176,.405,0],.016,.053,Y,14);
  cyl(bore,[.176,.378,0],.009,.004,Y,12);
  // Cast tab for the fixed end of the return spring.
  rod(teal,[-.029,.174,.025],anchor,.022,10);
  rod(teal,[-.074,.052,.067],anchor,.013,8);
  cyl(edge,anchor,.027,.038,Z);
  cyl(steel,[anchor[0],anchor[1],.184],.014,.018,Z,8);

  group('Rotary valve lever',pivot);
  const bar=new THREE.Shape();
  bar.moveTo(-tail,-.028).quadraticCurveTo(-tail-.033,-.025,-tail-.033,0)
     .quadraticCurveTo(-tail-.033,.025,-tail,.028)
     .lineTo(-.068,.029).quadraticCurveTo(-.021,.067,.041,.047)
     .bezierCurveTo(.138,.011,.26,.029,.35,.03)
     .quadraticCurveTo(.39,.033,.39,0)
     .quadraticCurveTo(.39,-.033,.35,-.03)
     .bezierCurveTo(.265,-.027,.138,-.012,.041,-.047)
     .quadraticCurveTo(-.025,-.068,-.068,-.029).closePath();
  const casting=new THREE.ExtrudeGeometry(bar,{depth:.019,bevelSize:.004,bevelThickness:.004,
    bevelSegments:2,curveSegments:6});
  put(red,toCreasedNormals(casting.translate(0,0,-.0095),.53));
  for(const side of [-1,1]){
    box(highlight,[.194,0,side*.014],[.26,.016,.006],.002);
    box(highlight,[-.097,0,side*.014],[.071,.019,.006],.002);
  }
  for(const x of [-tail,throwLength]){
    cyl(dark,[x,0,0],.022,.036,Z,14);
    cyl(brass,[x,0,0],.016,.047,Z,12);
    cyl(steel,[x,0,.025],.009,.01,Z,8);
  }
  cyl(bronze,[0,0,.016],.043,.016,Z,20);
  cyl(shine,[0,0,.025],.033,.012,Z,16);
  cyl(steel,[0,0,.038],.023,.022,Z,6);
  cyl(dark,[0,0,.051],.011,.009,Z,10);
  box(steel,[0,0,.056],[.018,.003,.002]);
  // The spring stretches between two fixed-size eye pins.
  group('Return spring',anchor);
  const springEnds=[[0,0,0],[0,.02,0],[.014,.033,0]];
  for(let i=0;i<=81;i++){
    const a=i/9*PI*2;
    springEnds.push([.017*cos(a),.04+i/81*.15,.017*sin(a)]);
  }
  springEnds.push([.014,.197,0],[0,.21,0],[0,.23,0]);
  tube(steel,springEnds,.0038,100,6);
  group('Pull chain and handle',[0,0,0]);
  cyl(bronze,[0,-.025,0],.01,.035,Y,10);
  for(let i=0;i<6;i++){
    const g=new THREE.TorusGeometry(.012,.0037,6,12);
    g.scale(1,1.57,1);
    put(i%2?dark:steel,g,[0,-.046-.033*i,0],[0,i%2?PI/2:0,0]);
  }
  cyl(brass,[0,-.238,0],.012,.039,Y,12,.009);
  turn(oak,[0,-.267,0],[[.012,-.093],[.022,-.087],[.025,-.077],
    [.019,-.038],[.018,0],[.019,.038],[.025,.077],[.022,.087],[.012,.093]],X,18);
  cyl(shine,[0,-.267,0],.023,.02,X,18);
  for(const s of [-1,1]){
    cyl(bronze,[.083*s,-.267,0],.025,.01,X,16);
    cyl(shine,[.092*s,-.267,0],.015,.014,X,12);
  }
  // Static condensate only appears with the steam cock open.
  group('Steam escaping the mouth',[0,.688,0]);
  const steam=material('Pale condensed steam',0xe2f2f1,0,.88);
  steam.transparent=true;steam.opacity=.32;steam.depthWrite=false;
  function vapor(a,extent,twist) {
    const centers=[[.119,0,0],[.17,.003,.015],[.2,.021,.031],
      [.24,.075,.049],[.239,.115,.056],[.214,.17,.051],
      [.252,.229,.036],[.248,.302,.015],[.22,.35,.003]];
    const curve=new THREE.CatmullRomCurve3(centers.map(([r,y])=>v([r,extent*y,twist*y])));
    const g=new THREE.TubeGeometry(curve,16,1,8,false), p=g.attributes.position;
    for(let j=0;j<17;j++) {
      const [,,radius]=centers[Math.floor(j*.5)];
      const size=j%2?(radius+centers[Math.floor(j*.5)+1][2])*.5:radius;
      for(let k=0;k<=8;k++){
        const i=j*9+k,center=curve.getPointAt(j/16);
        const pt=new THREE.Vector3().fromBufferAttribute(p,i).sub(center)
          .multiplyScalar(size+.005).add(center);
        p.setXYZ(i,pt.x,pt.y,pt.z);
      }
    }
    g.computeVertexNormals();
    put(steam,g,[0,0,0],[0,a,0]);
  }
  vapor(PI+.52,1,-.2);vapor(.04,.66,.33);vapor(-1,.38,-.14);
  for(const [node,mats] of batches) {
    for(const [surface,parts] of mats){
      const mesh=new THREE.Mesh(mergeGeometries(parts),surface);
      mesh.name=surface.name;
      node.add(mesh);
    }
  }
  setState(root,false);
  return root;
}

