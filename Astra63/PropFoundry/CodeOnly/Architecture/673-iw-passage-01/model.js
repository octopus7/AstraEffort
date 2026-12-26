import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Wall mounting face z=0, foot of back straps y=0. Open tread y=0.468 m.
// Each fixed-length knee link drives a shoe up its vertical guide when stowed.
export const view=[.71,.49,1];
const hingeY=.431, hingeZ=.122, kneeY=-.041, kneeZ=.318;
const slotZ=.089, bottom=.129;
const linkLength=Math.hypot(hingeY+kneeY-bottom,hingeZ+kneeZ-slotZ);
const linkName=s=>s<0?'Left':'Right';

export function setState(root,active){
  const a=active?-Math.PI/2:0;
  const raised=hingeY+kneeY*Math.cos(a)-kneeZ*Math.sin(a);
  const reach=hingeZ+kneeY*Math.sin(a)+kneeZ*Math.cos(a)-slotZ;
  const height=Math.sqrt(linkLength*linkLength-reach*reach);
  root.getObjectByName('Hinged oak tread').rotation.x=a;
  for(const s of [-1,1]){
    const shoe=root.getObjectByName(linkName(s)+' sliding shoe');
    shoe.position.y=raised-height;
    root.getObjectByName(linkName(s)+' knee link').rotation.x=Math.atan2(reach,height);
  }
  root.updateMatrixWorld(true);
}

export function createProp(){
  const root=new THREE.Group();
  root.name='Folding wall foothold';
  const PI=Math.PI;
  const mat=(name,color,metalness=.36,roughness=.44)=>new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  const teal=mat('Cast teal enamel',0x255052);
  const jade=mat('Raised enamel edges',0x397675);
  const pine=mat('Aged green iron',0x17383d,.49,.49);
  const oxide=mat('Red oxide knee links',0xb1472f,.37,.45);
  const rust=mat('Worn red pivot rims',0x873324,.38,.49);
  const steel=mat('Brushed steel rods',0x9daba8,.71,.32);
  const black=mat('Blackened steel pins',0x303c42,.56,.47);
  const iron=mat('Gunmetal wear strips',0x525d60,.6,.45);
  const brass=mat('Oiled brass bearings',0xe0a346,.72,.31);
  const bronze=mat('Patinated bronze trim',0xab6932,.61,.39);
  const oak=mat('Golden oak',0xb36b32,.05,.59);
  const honey=mat('Sanded oak',0xc68443,.05,.56);
  const grain=mat('Chestnut grain',0x915029,.07,.62);
  const gleam=mat('Pale oak grain',0xd89a53,.04,.58);

  const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],V=p=>new THREE.Vector3(...p);
  const layers=new Map();
  function group(parent,name,pos=[0,0,0]){
    const g=new THREE.Group();
    g.name=name;g.position.set(...pos);parent.add(g);
    layers.set(g,new Map());return g;
  }
  function put(g,m,geometry,p=[0,0,0],rotation){
    if(rotation){
      if(rotation.isQuaternion)geometry.applyQuaternion(rotation);
      else geometry.applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(...rotation)));
    }
    geometry.translate(...p);
    const batches=layers.get(g);
    if(!batches.has(m))batches.set(m,[]);
    batches.get(m).push(geometry.index?geometry.toNonIndexed():geometry);
  }
  const box=(g,m,p,size,b=0,rot)=>put(g,m,b?new RoundedBoxGeometry(...size,1,b):new THREE.BoxGeometry(...size),p,rot);
  function cyl(g,m,p,axis,r,h,n=14){
    const q=new THREE.Quaternion().setFromUnitVectors(V(Y),V(axis).normalize());
    put(g,m,new THREE.CylinderGeometry(r,r,h,n),p,q);
  }
  function rod(g,m,from,to,r,n=10){
    const v=V(to).sub(V(from));
    cyl(g,m,V(to).lerp(V(from),.5).toArray(),v.toArray(),r,v.length(),n);
  }
  function stamp(g,m,profile,thickness,p,r,bevel=.002,slots=[]){
    const sh=new THREE.Shape(profile.map(([x,y])=>new THREE.Vector2(x,y)));
    for(const [y0,y1,width] of slots){
      const slot=new THREE.Path();
      const w=width/2;
      slot.moveTo(-w,y0);slot.lineTo(-w,y1);
      slot.absarc(0,y1,w,PI,0,true);slot.lineTo(w,y0);
      slot.absarc(0,y0,w,0,-PI,true);
      sh.holes.push(slot);
    }
    const mesh=new THREE.ExtrudeGeometry(sh,{depth:thickness,bevelEnabled:bevel>0,bevelSize:bevel,bevelThickness:bevel,bevelSegments:1,curveSegments:5});
    put(g,m,mesh.translate(0,0,-thickness/2),p,r);
  }

  const fixed=group(root,'Wall brackets and guide rods');
  const deck=group(root,'Hinged oak tread',[0,hingeY,hingeZ]);
  // Matched wall straps with round-ended mounting pads and recessed slide channels.
  const strap=[[-.047,.004],[-.067,.025],[-.067,.113],[-.055,.141],[-.055,.314],
    [-.071,.347],[-.071,.466],[-.054,.498],[-.054,.553],[-.043,.579],[-.018,.598],[.018,.598],[.043,.579],[.054,.553],[.054,.498],[.071,.466],[.071,.347],[.055,.314],[.055,.141],[.067,.113],[.067,.025],[.047,.004]];
  for(const s of [-1,1]){
    const x=.338*s;
    stamp(fixed,teal,strap,.02,[x,0,.014],null,.004);
    box(fixed,pine,[x,.199,.028],[.081,.271,.014],.006);
    for(const edge of [-1,1])box(fixed,jade,[x+edge*.047,.196,.027],[.009,.239,.014],.003);
    for(const y of [.047,.544]){
      cyl(fixed,jade,[x,y,.032],Z,.042,.014,18);
      cyl(fixed,black,[x,y,.042],Z,.031,.011,16);
      cyl(fixed,steel,[x,y,.054],Z,.021,.021,6);
      cyl(fixed,black,[x,y,.066],Z,.009,.006,10);
    }
    cyl(fixed,steel,[x,.22,.062],Y,.014,.319,12);
    for(const y of [.072,.374]){
      box(fixed,teal,[x,y,.052],[.074,.035,.068],.009);
      cyl(fixed,brass,[x,y,.062],Y,.024,.039,12);
    }
    // Fixed cheek irons leave a slot for the rotating centre knuckle.
    for(const e of [-1,1]){
      const cheek=[[-.019,.351],[-.09,.361],[-.145,.404],[-.158,.432],[-.143,.458],[-.112,.473],[-.021,.49]];
      stamp(fixed,teal,cheek,.02,[x+e*.034,0,0],[0,PI/2,0],.003);
      cyl(fixed,jade,[x+e*.038,hingeY,hingeZ],X,.043,.024,18);
    }
    cyl(fixed,steel,[x,hingeY,hingeZ],X,.018,.109,12);
    cyl(fixed,brass,[x+s*.049,hingeY,hingeZ],X,.031,.012,16);
    cyl(fixed,black,[x+s*.058,hingeY,hingeZ],X,.016,.012,6);
    cyl(fixed,brass,[x,.493,.035],Z,.012,.022,8);

    // The front pin travels with the step, the lower one with its own slider.
    const shoe=group(root,linkName(s)+' sliding shoe',[x,bottom,slotZ]);
    box(shoe,black,[s*.009,0,-.019],[.083,.054,.071],.011);
    cyl(shoe,brass,[0,0,-.027],Y,.024,.07,16);
    box(shoe,teal,[s*.024,0,0],[.067,.063,.044],.012);
    cyl(shoe,brass,[s*.052,0,0],X,.032,.027,16);
    cyl(shoe,steel,[s*.064,0,0],X,.016,.083,12);
    const link=group(shoe,linkName(s)+' knee link',[s*.077,0,0]);
    const L=linkLength;
    const outline=[[-.037,.01],[-.029,-.019],[-.011,-.033],[.011,-.033],[.029,-.019],[.037,.01],
      [.026,.068],[.024,L-.067],[.037,L-.007],[.029,L+.019],[.011,L+.032],[-.011,L+.032],
      [-.029,L+.019],[-.037,L-.007],[-.024,L-.067],[-.026,.068]];
    stamp(link,oxide,outline,.018,[0,0,0],[0,PI/2,0],.003,[[.071,L*.47,.018],[L*.53,L-.071,.018]]);
    for(const y of [0,L]){
      cyl(link,rust,[0,y,0],X,.034,.028,16);
      cyl(link,brass,[s*.018,y,0],X,.026,.012,16);
      cyl(link,black,[s*.028,y,0],X,.018,.014,6);
      cyl(link,steel,[s*.036,y,0],X,.009,.005,10);
    }
    cyl(link,brass,[s*.013,L*.5,0],X,.008,.008,8);
    cyl(deck,black,[x,0,0],X,.031,.035,16);
    box(deck,teal,[x,-.004,.047],[.034,.049,.095],.007);
    box(deck,pine,[x,-.016,.208],[.034,.053,.282],.008);
    const lug=[[-.238,.003],[-.284,-.062],[-.307,-.075],[-.331,-.073],[-.352,-.056],[-.358,.003]];
    stamp(deck,teal,lug,.038,[s*.358,0,0],[0,PI/2,0],.004);
    cyl(deck,brass,[s*.379,kneeY,kneeZ],X,.027,.035,16);
    cyl(deck,steel,[s*.391,kneeY,kneeZ],X,.015,.092,12);
  }
  box(fixed,teal,[0,.379,.018],[.625,.044,.032],.006);
  box(fixed,jade,[0,.382,.034],[.591,.011,.007],.002);
  box(fixed,teal,[0,.086,.015],[.602,.042,.028],.005);
  for(const s of [-1,1])for(const y of [.086,.379])cyl(fixed,brass,[s*.283,y,.036],Z,.011,.014,6);

  // Cast perimeter, three oak boards and grooved anti-slip battens.
  for(const s of [-1,1]){
    box(deck,teal,[s*.357,.003,.228],[.04,.054,.329],.007);
    box(deck,jade,[s*.359,.026,.228],[.043,.014,.329],.004);
    for(const z of [.085,.187,.291])cyl(deck,brass,[s*.359,.034,z],Y,.01,.008,8);
  }
  for(const z of [.034,.368]){
    box(deck,teal,[0,.002,z],[z<.1?.566:.746,.057,.049],.009);
    box(deck,jade,[0,.029,z],[z<.1?.562:.733,.013,.046],.005);
  }
  for(const x of [-.171,.171]){
    box(deck,pine,[x,-.019,.199],[.03,.037,.334],.006);
    for(const z of [.09,.199,.306])cyl(deck,black,[x,-.04,z],Y,.011,.01,6);
  }
  for(let j=0;j<3;j++){
    const z=.105+j*.096;
    box(deck,j===1?honey:oak,[0,.015,z],[.693,.044,.091],.005);
    for(let i=0;i<5;i++){
      const x=-.253+i*.126+.041*Math.sin(j*5+i);
      const u=z+Math.sin(i*17+j)*.031;
      const span=.037+.029*Math.cos(i+j*4);
      // Tapered hairlines in the wood, breaking up the broad tread faces.
      stamp(deck,i%3===1?gleam:grain,[[-span,0],[-span*.36,.0017],[span,.001],[-span*.17,-.0007]],.0005,[x,.0371,u],[-PI/2,0,0],0);
    }
    for(const s of [-1,1]){
      cyl(deck,bronze,[s*.301,.037,z],Y,.011,.004,10);
      box(deck,black,[s*.301,.0392,z],[.014,.001,.0023],0,[0,s*(.4+j*.6),0]);
    }
  }
  for(const z of [.056,.153,.249,.345]){
    box(deck,iron,[0,.033,z],[z<.1?.562:.68,.012,.018],.004);
    const count=z<.1?6:7;
    for(let j=-count;j<=count;j++){
      box(deck,steel,[j*.044,.039,z],[.032,.003,.006],0,[0,(j%2?.14:-.14),0]);
    }
  }
  // Bullnose edge with corner rivets. A drop grip remains accessible in both states.
  box(deck,iron,[0,.001,.39],[.738,.048,.023],.006);
  box(deck,bronze,[0,.019,.402],[.704,.009,.006],.002);
  for(const x of [-.338,-.191,.191,.338]){
    cyl(deck,brass,[x,-.003,.404],Z,.01,.011,10);
    cyl(deck,black,[x,-.003,.411],Z,.005,.005,6);
  }
  for(const s of [-1,1]){
    box(deck,pine,[s*.089,-.012,.401],[.031,.054,.021],.005);
    cyl(deck,brass,[s*.089,-.003,.414],Z,.01,.008,8);
    rod(deck,bronze,[s*.089,-.022,.398],[s*.077,-.071,.403],.01,10);
  }
  cyl(deck,brass,[0,-.07,.403],X,.012,.167,14);
  cyl(deck,grain,[0,-.07,.403],X,.016,.124,12);
  for(const s of [-1,1])cyl(deck,brass,[s*.062,-.07,.403],X,.017,.009,12);
  for(const [g,batches] of layers)for(const [m,parts] of batches){
    const mesh=new THREE.Mesh(mergeGeometries(parts,false),m);
    mesh.name=g.name+' - '+m.name;
    g.add(mesh);
  }
  setState(root,false);
  return root;
}
