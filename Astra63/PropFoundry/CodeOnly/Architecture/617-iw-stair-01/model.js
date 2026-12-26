import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// 1.50 m wide, 2.00 m run on Z, 1.50 m rise. Lower approach +Z,
// landing at z = -1, y = 1.5. XZ centre is the grid placement pivot.
export const view = [.84,.62,1];

function oakFigure() {
  const c=document.createElement('canvas');c.width=1024;c.height=256;
  const p=c.getContext('2d');
  let seed=617;
  function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
  p.fillStyle='#f4ece2';p.fillRect(0,0,1024,256);
  function grain(x,y) {
    const a=Math.sin(x*.013+y*.053);
    const knot=Math.exp(-((x-673)**2/11900+(y-82)**2/560));
    return y+a*2.3+2.1*Math.cos(x*.028-y*.024)+14*knot*Math.tanh((y-82)/6);
  }
  for(let i=0;i<345;i++){
    const y=random()*272-8;
    p.beginPath();
    for(let x=-2;x<=1026;x+=4) p.lineTo(x,grain(x,y)+.3*random());
    p.strokeStyle=i%5?'#915128':'#fffbea';
    p.globalAlpha=.033+random()*.135;p.lineWidth=.32+random()*2.25;p.stroke();
  }
  for(let i=0;i<9;i++){
    p.globalAlpha=.18;p.strokeStyle='#82462d';p.lineWidth=.7+random()*2;
    p.beginPath();p.ellipse(673,80,9+4.9*i,1.5+1.35*i,.039,.12,5.93);p.stroke();
  }
  for(let i=0;i<470;i++) {
    p.globalAlpha=random()*.18;p.fillStyle='#fff8dc';
    p.fillRect(random()*1024,random()*256,2+13*random(),random()*1.4);
  }
  const t=new THREE.CanvasTexture(c);
  t.name='Quarter sawn oak figure';t.colorSpace=THREE.SRGBColorSpace;
  t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;
  return t;
}

export function createProp(){
  const unit=new THREE.Group();
  unit.name='Straight oak stair flight';
  const grain=typeof document==='undefined'?null:oakFigure();
  function mat(name,color,wood=false,metalness=.05,roughness=.49) {
    return new THREE.MeshStandardMaterial({name,color,map:wood?grain:null,metalness,roughness});
  }
  const step=mat('Polished honey oak treads',0xd59353,true,.06,.41);
  const alternate=mat('Amber heartwood treads',0xcb8549,true,.06,.43);
  const riser=mat('Shadowed oak riser boards',0xa96236,true);
  const walnut=mat('Oiled walnut trim',0x783e25,true,.07,.37);
  const dark=mat('Dark waxed end grain',0x623620);
  const glint=mat('Rubbed oak nosings',0xd69750);
  const teal=mat('Deep teal painted strings',0x245253);
  const sea=mat('Worn green mouldings',0x3e7169);
  const cream=mat('Aged ivory balusters',0xe7d3a8);
  const gold=mat('Brass screw heads and ferrules',0xcb9852,false,.7,.34);
  const brassCut=mat('Antiqued brass insets',0x956435,false,.61,.46);
  const pi=Math.PI, count=9,run=2/count,rise=1.5/count,angle=Math.atan(.75);
  const sets=new Map();
  function put(g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0){
    const o=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz));
    o.setPosition(x,y,z);g.applyMatrix4(o);
    if(!sets.has(m))sets.set(m,[]);
    sets.get(m).push(g.index?g.toNonIndexed():g);
  }
  function block(x,y,z,w,h,d,material,r=.003,rx=0,ry=0,phase=0) {
    const g=r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d);
    if(material===step||material===alternate||material===riser||material===walnut) {
      const {position:p,normal:n,uv}=g.attributes;
      for(let i=0;i<p.count;i++){
        const px=p.getX(i),py=p.getY(i),pz=p.getZ(i);
        let u,v;
        const nx=Math.abs(n.getX(i)),ny=Math.abs(n.getY(i)),nz=Math.abs(n.getZ(i));
        if(w>=h && w>=d) {
          u=(nx>.7?pz:px)/1.62;v=(ny>.7?pz:py)/.31;
        } else if(h>d) {
          u=(ny>.7?pz:py)/1.62;v=(nx>.7?pz:px)/.31;
        } else {
          u=(nz>.7?px:pz)/1.82;v=(ny>.7?px:py)/.31;
        }
        uv.setXY(i,u+.5,v+phase+.5);
      }
    }
    put(g,material,x,y,z,rx,ry);
  }
  function cylinder(x,y,z,r,h,m,n=12,dir='y'){
    put(new THREE.CylinderGeometry(r,r,h,n),m,x,y,z,dir==='z'?pi/2:0,0,dir==='x'?pi/2:0);
  }
  function turned(x,y,z,profile,m,n=14){
    put(new THREE.LatheGeometry(profile.map(v=>new THREE.Vector2(...v)),n),m,x,y,z);
  }
  function sideBoard(x,width,perimeter,m,bevel){
    const shape=new THREE.Shape(perimeter.map(v=>new THREE.Vector2(...v)));
    const g=new THREE.ExtrudeGeometry(shape,{depth:width-2*bevel,bevelSize:bevel,
      bevelThickness:bevel,bevelSegments:1});
    const {position:p,normal:n,uv}=g.attributes;
    for(let i=0;i<p.count;i++) {
      const u=.8*p.getX(i)+.6*p.getY(i);
      const v=.8*p.getY(i)-.6*p.getX(i);
      if(Math.abs(n.getZ(i))<.45) {
        const along=Math.abs(n.getY(i))>.5?p.getX(i):p.getY(i);
        uv.setXY(i,along*.47,p.getZ(i)*2.2);
      } else uv.setXY(i,.38*u,2*v);
    }
    put(g,m,x-width*.5+bevel,0,0,0,pi/2);
  }
  // The stepped cheeks support the nosings individually. The raking
  // lower edge has a level bearing at each end, including the last riser.
  const cheek=[[-.972,.003],[-.659,.003],[.996,1.244],[.996,1.443]];
  for(let i=count-1;i>=0;i--){
    const u=-1+i*run+.028;
    cheek.push([u,rise*(i+1)-.057]);
    if(i>0)cheek.push([u,rise*i-.057]);
  }
  for(const x of [-.664,0,.664]) {
    const outline=x?cheek:cheek.map(([u,h],i)=>[u+(i===0||i>=4?.036:0),h]);
    sideBoard(x,.086,outline,x?teal:walnut,.003);
  }
  for(const s of [-1,1]){
    const x=.709*s;
    // Two narrow mouldings run with the grain, clear of the lower landing.
    block(x,.634,-.168,.018,.032,2.026,sea,.005,angle);
    block(x,.777,-.247,.025,.024,1.813,glint,.004,angle);
    block(x,.738,-.247,.015,.012,1.823,sea,.002,angle);
  }
  for(let i=0;i<count;i++){
    const top=(i+1)*rise;
    const front=1-i*run;
    const z=front-run/2;
    const pigment=i%3===1?alternate:step;
    // Solid treads, round front edges and a scotia beneath the overhang.
    const tenon=i===count-1?0:.054;
    block(0,top-.027,z-tenon*.5,1.5,.054,run+tenon,pigment,.009,0,0,.143*i);
    block(0,top-.056,front-.024,1.467,.017,.021,walnut,.007);
    block(0,top-.063,front-.035,1.443,.016,.018,glint,.006);
    block(0,top-(rise+.054)*.5,front-.046,1.402,rise-.054,.035,riser,.003,0,0,.127*i+.59);
    block(0,top-.079,front-.067,1.232,.021,.02,dark,.003);
    for(const s of [-1,1]){
      for(const dz of [-.071,.071]){
        cylinder(s*.588,top+.0002,z+dz,.0054,.0012,brassCut,10);
      }
      if(i>0) {
        const y=.83333-.75*z-.227;
        cylinder(s*.71,y,z,.018,.011,brassCut,12,'x');
        cylinder(s*.718,y,z,.012,.009,gold,6,'x');
      }
    }
  }
  // End trimmers under the upper step, including the joist-facing back.
  block(0,1.346,-.972,1.389,.196,.054,walnut,.003);
  block(0,1.276,-.996,1.342,.03,.008,glint,.003);
  for(const s of [-1,1]){
    const x=.667*s;
    for(let i=1;i<count-1;i++){
      const y=(i+1)*rise,z=1-(i+.5)*run;
      // Turned ivory uprights between square mortise blocks.
      block(x,y+.062,z,.063,.124,.063,cream,.004);
      block(x,y+.118,z,.072,.02,.072,cream,.004);
      turned(x,y,z,[[.027,.126],[.033,.146],[.033,.162],[.024,.176],
        [.022,.193],[.032,.224],[.034,.256],[.029,.287],[.019,.331],
        [.015,.391],[.017,.507],[.021,.563],[.031,.607],[.033,.635],
        [.027,.659],[.021,.684],[.024,.702],[.031,.715],[.031,.734],
        [.023,.745],[.023,.775]],cream,10);
      cylinder(x,y+.163,z,.033,.009,brassCut);
      cylinder(x,y+.731,z,.032,.008,brassCut);
      block(x,y+.82,z,.061,.11,.061,cream,.004);
    }
    for(const end of [0,1]){
      const z=(1-run/2)*(end? -1:1);
      const y=end?1.5:rise;
      // Oak newels, recessed painted fields and spun acorn finials.
      block(x,y+.45,z,.111,.903,.111,walnut,.008);
      block(x,y+.094,z,.134,.188,.134,walnut,.009);
      block(x,y+.181,z,.145,.034,.145,glint,.006);
      block(x,y+.214,z,.126,.033,.126,dark,.005);
      for(const k of [-1,1]){
        block(x+k*.055,y+.505,z,.01,.483,.068,dark,0);
        block(x+k*.06,y+.505,z,.009,.46,.051,teal,0);
        block(x,y+.505,z+k*.055,.068,.483,.01,dark,0);
        block(x,y+.505,z+k*.06,.051,.46,.009,teal,0);
        for(const h of [.313,.697]){
          cylinder(x+k*.066,y+h,z,.007,.004,gold,10,'x');
          cylinder(x,y+h,z+k*.066,.007,.004,gold,10,'z');
        }
      }
      block(x,y+.792,z,.128,.035,.128,glint,.006);
      block(x,y+.899,z,.134,.178,.134,walnut,.007);
      block(x,y+.981,z,.151,.031,.151,dark,.005);
      block(x,y+1.008,z,.16,.034,.16,walnut,.008);
      block(x,y+1.031,z,.124,.024,.124,glint,.006);
      turned(x,y,z,[[.043,1.04],[.045,1.057],[.03,1.073],[.035,1.087],
        [.05,1.108],[.055,1.135],[.051,1.157],[.038,1.175],[.013,1.19],[0,1.192]],
        walnut,18);
      cylinder(x,y+1.071,z,.037,.009,gold,16);
    }
    // Broad moulded handrail with an ivory shoe and a darker thumb groove.
    const railLength=(2-run)*1.25;
    block(x,1.681,0,.079,.033,railLength,cream,.005,angle);
    block(x,1.714,0,.102,.03,railLength,dark,.006,angle);
    block(x,1.742,0,.083,.029,railLength,walnut,.006,angle);
    block(x,1.78,0,.111,.056,railLength,walnut,.019,angle);
    for(const k of [-1,1])block(x+k*.044,1.724,0,.009,.013,railLength,glint,.004,angle);
  }
  for(const [m,parts] of sets){
    const g=mergeGeometries(parts,false);
    const object=new THREE.Mesh(g,m);
    object.name=m.name;unit.add(object);
  }
  return unit;
}
