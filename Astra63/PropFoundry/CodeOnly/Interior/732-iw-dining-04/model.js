import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.86,.36,1];

function varnish(){
  if(typeof document==='undefined')return null;
  const c=document.createElement('canvas');c.width=c.height=512;
  const g=c.getContext('2d'),f=g.createImageData(512,512);
  let s=732;
  const rnd=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296);
  const field=Array.from({length:512},()=>rnd()-.5);
  for(let y=0,i=0;y<512;y++)for(let x=0;x<512;x++){
    const bend=2.1*Math.sin(.016*y+x*.011)+1.9*Math.cos(.007*y-x*.026);
    const u=x+bend+.5*Math.sin(.052*y+x*.012);
    const ribbon=Math.cos(.114*u+1.53*Math.sin(.024*u))+.52*Math.sin(.052*u);
    const vein=12*field[Math.floor(u)&511]+9*field[Math.floor(u*.54)&511];
    const glow=11*ribbon+vein+5*Math.sin(.58*u)+12*(rnd()-.5);
    f.data[i++]=135+glow;f.data[i++]=66+glow*.76;f.data[i++]=32+glow*.41;f.data[i++]=255;
  }
  g.putImageData(f,0,0);
  const t=new THREE.CanvasTexture(c);
  t.name='Quartered walnut ribbons';t.colorSpace=THREE.SRGBColorSpace;
  t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t;
}

function hopGlaze(){
  if(typeof document==='undefined')return null;
  const c=document.createElement('canvas');c.width=c.height=768;
  const g=c.getContext('2d');
  const dark='#12413c',green='#246457',pale='#fff0ce',gold='#d9a250';
  g.fillStyle=pale;g.fillRect(0,0,768,768);
  const band=(v,h,tone)=>{g.fillStyle=tone;g.fillRect(0,v,768,h)};
  for(const [v,h,tone] of [[28,35,dark],[76,7,gold],[91,4,green],[583,5,gold],
    [600,11,dark],[618,4,dark],[634,54,green],[659,6,gold],[703,9,gold]])band(v,h,tone);
  function leaf(x,y,a,w,h,color){
    g.save();g.translate(x,y);g.rotate(a);g.fillStyle=color;
    g.beginPath();g.moveTo(0,0);g.bezierCurveTo(w,-.35*h,w,-.76*h,0,-h);
    g.bezierCurveTo(-w,-.76*h,-w,-.35*h,0,0);g.fill();g.restore();
  }
  for(let x=0;x<=768;x+=384){
    g.save();g.translate(x,0);
    const oval=(w,h,fill)=>{
      g.fillStyle=fill;g.beginPath();g.ellipse(0,301,w,h,0,0,Math.PI*2);g.fill();
    };
    oval(93,172,gold);oval(86,164,pale);oval(79,155,dark);oval(70,142,green);
    // Overlapping bracts of a hop, painted in two firings over ivory slip.
    g.strokeStyle=gold;g.lineWidth=9;g.beginPath();g.moveTo(0,244);g.quadraticCurveTo(-10,207,13,189);g.stroke();
    for(const side of [-1,1])leaf(side*3,221,side*1.27,17,46,pale);
    for(let k=3;k>=0;k--){
      const y=230+k*38;
      if(k<3){
        for(const side of [-1,1]){
          leaf(side*5,y,side*2.55,23,71,dark);
          leaf(side*5,y,side*2.55,18,59,gold);
        }
      }
      leaf(0,y-4,Math.PI,22,70,dark);
      leaf(0,y,Math.PI,16,55,pale);
    }
    for(const side of [-1,1]){
      g.lineWidth=5;g.strokeStyle=green;g.beginPath();g.moveTo(0,536);
      g.bezierCurveTo(side*95,503,side*155,376,side*120,205);g.stroke();
      for(let j=0;j<5;j++){
        const y=456-j*55,x=69+Math.sin(j*.54)*54;
        leaf(side*x,y,.98*side,13,61,j%2?green:dark);
        leaf(side*(x+3),y-.025,-.25*side,9,43,gold);
      }
    }
    leaf(0,562,0,15,55,green);g.restore();
  }
  const t=new THREE.CanvasTexture(c);
  t.name='Twin hop cartouches on glazed porcelain';t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;
  return t;
}

// A single counter-top beer engine. The serving side is +Z and y=0 is the
// underside of the cast mounting foot. The rocker pivots around its steel pin.
export function setState(root,active){
  root.getObjectByName('Pump rocker').rotation.x=active?.65:-.265;
}

export function createProp(){
  const root=new THREE.Group();root.name='Hand-pulled cask ale engine';
  const cabinet=new THREE.Group(),rocker=new THREE.Group();
  cabinet.name='Pump case and drip pan';rocker.name='Pump rocker';
  root.add(cabinet);cabinet.position.z=-.0725;
  cabinet.add(rocker);rocker.position.set(0,.367,-.002);
  const pi=Math.PI,q=pi/2,v=(x,y,z)=>new THREE.Vector3(x,y,z);
  const woodMap=varnish(),paint=hopGlaze();
  function mat(name,color,metalness,roughness,map=null){
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness,map});
  }
  const oak=mat('Ribbon walnut with amber shellac',woodMap?'#ffffff':'#874320',.04,.41,woodMap);
  const ebony=mat('Dark polished end grain',woodMap?'#a08877':'#4c2519',.03,.47,woodMap);
  const brass=mat('Hand-polished yellow brass','#d2a05a',.77,.29);
  const honey=mat('Bright brass arrises','#edbd74',.74,.25);
  const patina=mat('Tarnished brass in recesses','#865631',.63,.54);
  const green=mat('Bottle green baked enamel','#144842',.29,.29);
  const iron=mat('Oiled iron','#303b3c',.62,.5);
  const black=mat('Blackened inside of well','#161f1f',.21,.73);
  const ceramic=mat('Hand-painted ivory porcelain',paint?'#ffffff':'#f7e8c5',.04,.21,paint);
  const bins=new Map([[cabinet,new Map()],[rocker,new Map()]]);
  let parent=cabinet;
  function put(geo,m){
    const g=geo.index?geo.toNonIndexed():geo;
    if(m===oak||m===ebony){
      const {position:p,normal:n,uv:u}=g.attributes;
      for(let i=0;i<p.count;i++){
        const x=p.getX(i),z=p.getZ(i),y=p.getY(i);
        const side=Math.abs(n.getX(i))>.59,top=Math.abs(n.getY(i))>.7;
        u.setXY(i,(side?z:x)*3.7+.49,(top?z:y)*2.6+.23);
      }
    }
    const batch=bins.get(parent);
    if(!batch.has(m))batch.set(m,[]);
    batch.get(m).push(g);
  }
  function round(w,h,r,x=0,y=0,path=new THREE.Shape()){
    const a=x-w/2,b=x+w/2,c=y-h/2,d=y+h/2;
    path.moveTo(a+r,c);path.lineTo(b-r,c);path.quadraticCurveTo(b,c,b,c+r);
    path.lineTo(b,d-r);path.quadraticCurveTo(b,d,b-r,d);
    path.lineTo(a+r,d);path.quadraticCurveTo(a,d,a,d-r);
    path.lineTo(a,c+r);path.quadraticCurveTo(a,c,a+r,c);path.closePath();return path;
  }
  function extrusion(shape,d,b=.001){
    const g=new THREE.ExtrudeGeometry(shape,{depth:d-2*b,bevelEnabled:b>0,bevelThickness:b,
      bevelSize:b,bevelSegments:1,curveSegments:3});
    return g.translate(0,0,-d/2+b);
  }
  function face(x,y,z,w,h,d,r,m,b=.001,axis='z'){
    const g=extrusion(round(w-2*b,h-2*b,r),d,b);
    if(axis==='y')g.rotateX(-q);
    if(axis==='x')g.rotateY(q);
    put(g.translate(x,y,z),m);
  }
  const shelf=(x,y,z,w,d,h,r,m,b)=>face(x,y,z,w,d,h,r,m,b,'y');
  function pin(x,y,z,r,h,m,axis='y',n=20,r2=r){
    const g=new THREE.CylinderGeometry(r,r2,h,n);
    if(axis==='z')g.rotateX(q);if(axis==='x')g.rotateZ(-q);
    put(g.translate(x,y,z),m);
  }
  function ring(x,y,z,r,t,m,axis='y',steps=24){
    const g=new THREE.TorusGeometry(r,t,6,steps);
    if(axis==='y')g.rotateX(q);if(axis==='x')g.rotateY(q);
    put(g.translate(x,y,z),m);
  }
  function turned(profile,m,x=0,z=0,segments=24){
    const g=new THREE.LatheGeometry(profile.map(([r,y])=>new THREE.Vector2(r,y)),segments,-pi);
    if(m===ceramic){
      const {uv,position:p}=g.attributes;
      for(let i=0;i<p.count;i++)uv.setY(i,(p.getY(i)-.107)/.219);
    }
    put(g.translate(x,0,z),m);
  }
  function screw(x,y,z,axis='z',side=1){
    pin(x,y,z,.0042,.0025,honey,axis,12);
    if(axis==='z')face(x,y,z+side*.00121,.0054,.001,.0005,.0002,patina,.0001);
    if(axis==='y')shelf(x,y+.0012,z,.0054,.001,.0005,.0002,patina,.0001);
  }

  // Cast shoe, rebated joinery, figured side panels and a hinged rear service door.
  shelf(0,.0125,0,.226,.186,.023,.014,green,.0022);
  shelf(0,.024,0,.224,.183,.006,.012,brass,.0014);
  shelf(0,.031,0,.219,.178,.011,.011,ebony,.0021);
  shelf(0,.042,0,.215,.177,.013,.01,oak,.0025);
  shelf(0,.165,0,.195,.152,.24,.008,ebony,.0023);
  for(const side of [-1,1]){
    face(side*.098,.165,0,.126,.217,.006,.009,oak,.0014,'x');
    face(side*.101,.165,0,.106,.199,.005,.009,ebony,.0012,'x');
    face(side*.103,.165,0,.098,.191,.004,.006,oak,.0018,'x');
    for(const end of [-1,1]){
      const x=side*.089,z=end*.073;
      // Reeded corner uprights are let into the carcase at their two ends.
      turned([[.014,.046],[.014,.058],[.011,.061],[.012,.067],[.011,.071],
        [.009,.082],[.009,.247],[.011,.258],[.012,.262],[.011,.267],
        [.014,.272],[.014,.285]],oak,x,z,14);
      pin(x,.067,z,.012,.006,brass,'y',14);
      pin(x,.262,z,.012,.005,brass,'y',14);
      pin(x,.001,z,.009,.002,iron,'y',14);
      ring(x,.0011,z,.009,.001,patina,'y',14);
    }
  }
  face(0,.166,-.077,.148,.219,.009,.007,oak,.0015);
  face(0,.166,-.082,.128,.197,.006,.004,ebony,.001);
  face(0,.166,-.085,.119,.188,.006,.004,oak,.002);
  for(const y of [.095,.233]){
    face(-.061,y,-.089,.035,.021,.004,.003,brass,.0008);
    pin(-.078,y,-.089,.004,.028,patina,'y',12);
    screw(-.052,y,-.091,'z',-1);
  }
  face(.066,.168,-.092,.022,.036,.006,.005,brass,.001);
  pin(.066,.168,-.099,.006,.01,patina,'z',10);
  face(.066,.168,-.104,.007,.024,.005,.002,honey,.0009);
  // Threaded inlet and hose tail at the rear of the engine.
  pin(0,.116,-.092,.026,.012,patina,'z');
  pin(0,.116,-.102,.021,.016,brass,'z',6);
  pin(0,.116,-.119,.011,.031,brass,'z',16);
  for(let i=0;i<3;i++)ring(0,.116,-.116-i*.007,.011,.0018,honey,'z',16);
  pin(0,.116,-.135,.008,.002,black,'z',16);
  shelf(0,.287,0,.211,.172,.013,.009,oak,.002);
  shelf(0,.297,0,.224,.184,.009,.011,brass,.0017);
  shelf(0,.309,0,.233,.193,.018,.013,ebony,.003);
  shelf(0,.32,0,.225,.185,.009,.012,oak,.002);

  // Rolled brass beading frames the green enamel delivery plate.
  face(0,.165,.078,.149,.214,.012,.019,patina,.002);
  face(0,.165,.086,.143,.209,.009,.019,honey,.0018);
  face(0,.165,.09,.136,.202,.008,.017,green,.0017);
  for(const x of [-.052,.052])for(const y of [.081,.248])screw(x,y,.095);
  for(const y of [.108,.125,.142]){
    face(0,y,.094,.079,.006,.0025,.0017,iron,.0006);
    face(0,y+.003,.095,.08,.003,.003,.0008,brass,.0005);
  }
  // Swept swan-neck faucet, with hex union and a knurled detachable sparkler.
  pin(0,.218,.095,.042,.011,patina,'z',32);
  pin(0,.218,.102,.039,.009,brass,'z',32);
  ring(0,.218,.107,.033,.0035,honey,'z',32);
  pin(0,.218,.113,.026,.016,patina,'z',24);
  pin(0,.218,.126,.024,.015,brass,'z',6);
  pin(0,.218,.138,.018,.015,honey,'z',24);
  const neck=new THREE.CatmullRomCurve3([
    v(0,.218,.139),v(0,.219,.153),v(0,.234,.165),v(0,.259,.174),
    v(0,.271,.192),v(0,.272,.211),v(0,.26,.23),v(0,.242,.235),v(0,.218,.235)]);
  put(new THREE.TubeGeometry(neck,32,.0115,16,false),brass);
  pin(0,.216,.235,.015,.017,honey);
  ring(0,.223,.235,.015,.0018,patina);
  for(let i=0;i<16;i++){
    const t=i*pi/8;
    pin(.015*Math.sin(t),.215,.235+.015*Math.cos(t),.0009,.011,brass,'y',5);
  }
  pin(0,.196,.235,.014,.023,iron,'y',20,.01);
  ring(0,.188,.235,.0108,.0016,honey);
  pin(0,.184,.235,.008,.002,black);

  // Removable grate above a recessed cast pan. Slots are open all the way through.
  shelf(0,.0105,.183,.222,.196,.019,.026,green,.003);
  for(const side of [-1,1])pin(.078*side,.001,.254,.008,.002,iron,'y',14);
  shelf(0,.0205,.183,.209,.182,.005,.021,black,.001);
  const lip=round(.218,.192,.025);
  lip.holes.push(round(.201,.174,.019,0,0,new THREE.Path()));
  put(extrusion(lip,.015,.0015).rotateX(-q).translate(0,.021,.183),brass);
  const grate=round(.194,.167,.014);
  for(let j=-5;j<=5;j++)for(const side of [-1,1])
    grate.holes.push(round(.008,.061,.0035,j*.016,.038*side,new THREE.Path()));
  put(extrusion(grate,.004,.00065).rotateX(-q).translate(0,.0245,.183),honey);
  for(const side of [-1,1])screw(side*.087,.0275,.183,'y');
  // Slotted brass lid with two enamel bearing cheeks on a common through pin.
  const frame=round(.154,.135,.017);
  frame.holes.push(round(.039,.084,.009,0,.004,new THREE.Path()));
  put(extrusion(frame,.009,.0015).rotateX(-q).translate(0,.329,-.002),brass);
  shelf(0,.325,-.006,.044,.088,.001,.008,black,.00025);
  for(const side of [-1,1]){
    const x=side*.043;
    shelf(x,.337,-.002,.038,.112,.009,.008,green,.0015);
    for(const end of [-1,1])screw(x,.342,-.002+end*.045,'y');
    const cheek=new THREE.Shape();
    cheek.moveTo(-.037,0);cheek.lineTo(.037,0);cheek.lineTo(.022,.033);
    cheek.quadraticCurveTo(.019,.052,0,.052);cheek.quadraticCurveTo(-.019,.052,-.022,.033);
    cheek.closePath();
    put(extrusion(cheek,.022,.0018).rotateY(q).translate(x,.34,-.002),green);
    pin(x,.367,-.002,.017,.028,brass,'x',20);
    pin(side*.06,.367,-.002,.013,.01,honey,'x',6);
    pin(side*.066,.367,-.002,.0065,.003,iron,'x',12);
  }
  pin(0,.367,-.002,.011,.112,iron,'x');

  parent=rocker;
  pin(0,0,0,.026,.058,brass,'x',28);
  for(const side of [-1,1])ring(.024*side,0,0,.026,.0026,honey,'x');
  face(0,-.029,0,.021,.041,.014,.003,iron,.0018);
  turned([[.017,.016],[.019,.028],[.018,.038],[.014,.042],[.012,.052],
    [.012,.078],[.014,.086],[.02,.091],[.024,.103],[.023,.114]],brass);
  ring(0,.041,0,.016,.002,patina);
  ring(0,.088,0,.019,.0023,honey);
  ring(0,.109,0,.0238,.0024,honey);
  turned([[.022,.107],[.023,.114],[.022,.13],[.019,.147],[.019,.159],
    [.021,.175],[.025,.192],[.031,.211],[.034,.228],[.035,.244],
    [.035,.264],[.034,.278],[.031,.294],[.027,.308],[.021,.319],[.019,.326]],ceramic,0,0,48);
  ring(0,.126,0,.0227,.0014,brass);
  ring(0,.313,0,.024,.0018,brass);
  turned([[.019,.32],[.022,.325],[.023,.329],[.021,.333],
    [.014,.336],[.011,.34],[.009,.347]],brass);
  ring(0,.33,0,.022,.0018,honey);
  put(new THREE.SphereGeometry(.0125,18,10).translate(0,.351,0),honey);

  for(const [group,batch] of bins)for(const [material,geometries] of batch){
    const geo=mergeGeometries(geometries,false);geo.normalizeNormals();
    const mesh=new THREE.Mesh(geo,material);mesh.name=material.name;group.add(mesh);
  }
  setState(root,false);return root;
}
