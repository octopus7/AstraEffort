import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.51,.36,1];

// A two-pedal, full-compass parlour upright with a folding lyre music desk.
export function createProp(){
  const prop=new THREE.Group();
  const Pi=Math.PI,vec=p=>new THREE.Vector3(...p);
  const X=vec([1,0,0]),Y=vec([0,1,0]),Z=vec([0,0,1]);
  const mat=(name,color,m=0,r=.47,extra={})=>
    new THREE.MeshStandardMaterial({name,color,metalness:m,roughness:r,...extra});
  const core=mat('French polished rosewood',0x5a2922,.06,.34);
  const dark=mat('Ebonised moulding',0x30201f,.04,.37);
  const bead=mat('Red mahogany beads',0x82402a,.07,.36);
  const gilt=mat('Fire gilt details',0xdeaa58,.57,.3);
  const brass=mat('Aged brass',0xb47433,.64,.34);
  const walnut=mat('Bookmatched flame walnut veneer',0x86442c,.035,.36);
  const sap=mat('Maple stringing',0xd09b62,.06,.47);
  const black=mat('Ebony sharps',0x1e191d,.07,.3);
  const white=mat('Warm ivory naturals',0xffedc7,.03,.33);
  const felt=mat('Woven damson felt',0x961d30,0,.87);
  const spruce=mat('Spruce soundboard',0xca9058,.02,.65);
  const ribs=mat('Beech frame',0x945325,.04,.53);
  const iron=mat('Oxidised iron',0x514335,.58,.43);

  if(typeof document!=='undefined'){
    const c=document.createElement('canvas'); c.width=768;c.height=384;
    const ctx=c.getContext('2d'),im=ctx.createImageData(c.width,c.height);
    let seed=4798;
    for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){
      const f=Math.abs(x-384)/384,g=(y-192)/192;
      const w=2.7*f+g+1.3*Math.cos(f*4.7+1.9*g);
      const q=g*26+3*f+2.4*Math.sin(w*2.8)+.9*Math.sin(f*13-.1*g)+3*Math.cos(f*15.9+g*.9);
      seed=seed*16807%2147483647;
      const t=11*Math.cos(w*4)+5*Math.cos(q*.48)+3*Math.sin(q*3)+4*Math.cos(q*10)+4*Math.sin(q+f)+9*(seed/2147483647-.5);
      im.data.set([121+t,57+t*.65,32+t*.39,255],4*(x+c.width*y));
    }
    ctx.putImageData(im,0,0);
    walnut.map=new THREE.CanvasTexture(c);walnut.map.colorSpace=THREE.SRGBColorSpace;walnut.color.set(0xffffff);
  }

  function make(g,m,p=[0,0,0]){
    const obj=new THREE.Mesh(g,m);obj.position.set(...p);prop.add(obj);return obj;
  }
  function block(m,x,y,z,w,h,d,b=0){
    return make(b?new RoundedBoxGeometry(w,h,d,1,b):new THREE.BoxGeometry(w,h,d),m,[x,y,z]);
  }
  function post(m,x,y,z,r,h,axis=Y,n=16){
    const q=make(new THREE.CylinderGeometry(r,r,h,n),m,[x,y,z]);q.quaternion.setFromUnitVectors(Y,axis);return q;
  }
  function rod(m,a,b,r,n=8){
    const p=vec(a),v=vec(b).sub(p);
    return post(m,...p.addScaledVector(v,.5).toArray(),r,v.length(),v.normalize(),n);
  }
  function turn(m,x,y,z,rh,n=18){
    return make(new THREE.LatheGeometry(rh.map(a=>new THREE.Vector2(...a)),n),m,[x,y,z]);
  }
  function line(m,ps,r=.002,n=16,s=6,loop=false){
    return make(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ps.map(vec),loop),n,r,s,loop),m);
  }
  // Extruded scrolls cut from the solid cheek boards; local drawing is z/y.
  function cheek(m,x,width,outline,bevel=.004){
    const s=new THREE.Shape();
    s.moveTo(-outline[0][0],outline[0][1]);
    for(const [z,y] of outline.slice(1))s.lineTo(-z,y);
    s.closePath();
    const geo=new THREE.ExtrudeGeometry(s,{depth:width,bevelThickness:bevel,bevelSize:bevel,bevelSegments:1});
    geo.rotateY(Pi/2);
    return make(geo,m,[x-width*.5,0,0]);
  }
  function panel(x,y,z,w,h){
    block(dark,x,y,z,w,h,.02,.007);
    block(bead,x,y,z+.006,w-.016,h-.016,.024,.008);
    block(core,x,y,z+.013,w-.036,h-.036,.02,.006);
    block(walnut,x,y,z+.019,w-.058,h-.058,.014,.005);
    for(const side of [-1,1]){
      block(sap,x,y+side*(h/2-.037),z+.026,w-.072,.0028,.001);
      block(sap,x+side*(w/2-.037),y,z+.026,.0028,h-.072,.001);
    }
  }

  // Back, corner stiles, bookmatched knee board, action enclosure.
  block(core,0,.679,-.119,1.36,1.188,.25,.009);
  block(dark,0,.119,-.125,1.385,.093,.302,.012);
  block(bead,0,.155,-.122,1.382,.025,.308,.006);
  block(brass,0,.165,.031,1.32,.004,.004);
  block(core,0,.394,.007,1.258,.44,.025,.005);
  panel(0,.397,.022,1.196,.405);
  block(core,0,1.044,.018,1.355,.442,.064,.01);
  panel(0,1.062,.051,.688,.328);
  for(const s of [-1,1]){
    panel(s*.49,1.062,.051,.268,.328);
    const x=s*.67;
    block(core,x,.679,-.108,.082,1.205,.341,.01);
    block(walnut,x+s*.041,.71,-.115,.012,1.06,.258,.006);
    for(const z of [-.252,.024])block(bead,x+s*.039,.709,z,.016,1.117,.02,.005);
    block(dark,x,.375,.049,.074,.445,.04,.006);
    block(bead,x,.375,.059,.05,.402,.034,.006);
    block(core,x,.375,.07,.038,.386,.024,.006);
    block(core,x,1.056,.064,.075,.374,.038,.006);
    for(const d of [-.018,0,.018])rod(bead,[x+d,.9,.082],[x+d,1.215,.082],.005,6);
    for(const y of [.888,1.223])block(bead,x,y,.068,.084,.023,.049,.005);
    post(gilt,x,1.057,.086,.019,.007,Z,20);
    post(brass,x,1.057,.091,.012,.005,Z,18);
  }
  block(bead,0,1.247,-.103,1.433,.044,.382,.008);
  block(dark,0,1.273,-.103,1.462,.022,.401,.007);
  block(brass,0,1.285,-.103,1.452,.006,.395,.002);
  block(core,0,1.3,-.104,1.492,.028,.419,.008);
  block(walnut,0,1.313,-.104,1.472,.009,.399,.004);
  for(const s of [-1,1]){
    post(brass,s*.474,1.287,-.311,.007,.136,X,12);
    for(const t of [-1,1])post(gilt,s*.474+t*.051,1.287,-.311,.008,.017,X,12);
  }
  // Open back showing a ribbed spruce board, with a heavy four-post bass frame.
  block(spruce,0,.704,-.248,1.289,1.068,.015);
  for(let i=-4;i<=4;i++){
    const x=i*.142;
    block(ribs,x,.701,-.256,.003,1.046,.002);
  }
  for(let i=-2;i<=2;i++){
    const y=.701+i*.168;
    block(ribs,0,y,-.261,1.21,.029,.018).rotation.z=.245;
  }
  for(let i=0;i<4;i++){
    const x=(i-1.5)*.35;
    block(ribs,x,.702,-.28,.082,1.077,.061);
    for(const y of [.209,.69,1.18]){
      post(iron,x,y,-.311,.013,.004,Z,8);
      post(brass,x,y,-.315,.008,.008,Z,6);
    }
  }
  for(const y of [.149,1.241])block(core,0,y,-.271,1.315,.075,.078,.006);

  // Feet, castors, turned front columns and shaped corner brackets.
  for(const s of [-1,1]){
    const x=s*.662;
    for(const z of [-.239,.232]){
      post(brass,x,.026,z,.026,.029,X,24);
      post(iron,x,.026,z,.009,.056,X,12);
      for(const t of [-1,1])block(brass,x+t*.02,.046,z,.009,.046,.031,.004);
    }
    block(dark,x,.073,.004,.122,.034,.587,.009);
    block(core,x,.103,.004,.118,.037,.583,.007);
    block(bead,x,.123,.004,.107,.012,.57,.004);
    block(core,x,.157,.23,.092,.066,.091,.006);
    block(bead,x,.198,.23,.103,.02,.106,.004);
    turn(core,x,0,.23,[[.046,.202],[.046,.214],[.033,.226],[.037,.235],[.032,.247],[.023,.263],[.022,.288],[.034,.407],[.038,.427],[.033,.452],[.044,.461],[.046,.468],[.036,.48],[.032,.493],[.042,.52],[.041,.537]],20);
    for(const [y,r,h,m] of [[.231,.039,.009,bead],[.25,.033,.006,gilt],[.435,.039,.009,bead],[.45,.038,.006,gilt],[.476,.045,.007,bead],[.529,.048,.013,bead]]){
      post(m,x,y,.23,r,h,Y,18);
    }
    for(let i=0;i<8;i++){
      const a=Pi*i/4;
      rod(bead,[x+.021*Math.cos(a),.301,.23+.021*Math.sin(a)],[x+.035*Math.cos(a),.414,.23+.035*Math.sin(a)],.003,5);
    }
    block(core,x,.568,.23,.102,.068,.1,.006);
    cheek(core,x,.065,[[.038,.47],[.059,.475],[.074,.52],[.1,.546],[.135,.559],[.181,.563],[.185,.596],[.038,.596]]);
    cheek(core,x,.088,[[.012,.654],[.302,.654],[.302,.753],[.28,.769],[.223,.772],[.179,.788],[.161,.819],[.149,.865],[.111,.886],[.012,.886]]);
    cheek(bead,x+s*.042,.012,[[.06,.693],[.27,.693],[.27,.742],[.215,.745],[.169,.762],[.135,.796],[.121,.84],[.06,.84]],.0025);
    post(brass,x+s*.051,.72,.235,.013,.004,X);
  }
  // Keybed, fallboard, key slip and 88-key action, starting on A0 and ending at C8.
  block(dark,0,.6,.159,1.418,.025,.299,.006);
  block(core,0,.641,.159,1.445,.065,.318,.009);
  block(bead,0,.665,.159,1.456,.022,.329,.005);
  block(core,0,.694,.158,1.422,.042,.313,.004);
  block(walnut,0,.687,.314,1.295,.033,.012,.003);
  block(brass,0,.669,.325,1.398,.003,.004);
  block(dark,0,.715,.228,1.236,.012,.171,.002);
  block(core,0,.777,.095,1.258,.129,.097,.008);
  block(walnut,0,.794,.143,1.238,.068,.013,.005);
  block(bead,0,.845,.101,1.272,.029,.104,.007);
  block(gilt,0,.832,.151,1.234,.004,.004);
  block(felt,0,.74,.149,1.232,.026,.012);
  block(dark,0,.716,.315,1.232,.016,.014,.002);
  for(const s of [-1,1]){
    post(brass,s*.418,.861,.136,.007,.091,X,10);
    post(gilt,s*.418,.842,.156,.011,.021,Z,14);
  }
  const naturals=[],sharps=[],pitch=.02355;
  for(let i=0;i<52;i++){
    let x=(i-25.5)*pitch;
    const w=new RoundedBoxGeometry(pitch-.00155,.022,.153,1,.0013);
    w.translate(x,.733,.231);naturals.push(w);
    if(i===51||[1,4].includes(i%7))continue;
    const b=new RoundedBoxGeometry(.0135,.018,.093,1,.0016);
    b.translate(x+pitch/2,.751,.199);sharps.push(b);
  }
  make(mergeGeometries(naturals),white);
  make(mergeGeometries(sharps),black);
  block(brass,0,.79,.151,.042,.017,.003,.002);
  post(black,0,.79,.154,.004,.004,Z,10);
  // Bent pedal shanks emerge through a baize-lined brass escutcheon.
  block(brass,0,.108,.033,.212,.066,.016,.008);
  block(dark,0,.108,.042,.191,.05,.013,.006);
  for(const s of [-1,1]){
    const x=s*.05;
    block(black,x,.094,.048,.034,.038,.015,.005);
    line(brass,[[x,.102,.045],[x,.092,.071],[x,.081,.119],[x,.078,.152]],.0105,9,9);
    const toe=make(new THREE.SphereGeometry(1,16,8),gilt,[x,.077,.169]);
    toe.scale.set(.024,.01,.054);
    post(gilt,s*.086,.108,.05,.006,.005,Z,12);
  }

  // Slotted lyre desk, with the lower ledge lying above the fallboard hinges.
  block(dark,0,.893,.113,.75,.041,.071,.006);
  block(bead,0,.906,.143,.786,.024,.068,.006);
  block(core,0,.919,.172,.783,.021,.016,.003);
  block(brass,0,.909,.182,.757,.004,.004);
  function lyreSide(s){
    const sh=new THREE.Shape();
    sh.moveTo(.028,.911);
    sh.bezierCurveTo(.16,.957,.081,1.059,.176,1.155);
    sh.bezierCurveTo(.221,1.19,.253,1.136,.213,1.119);
    sh.bezierCurveTo(.187,1.113,.193,1.14,.202,1.143);
    sh.bezierCurveTo(.168,1.145,.149,1.068,.183,1.026);
    sh.bezierCurveTo(.22,.986,.278,1.002,.275,1.051);
    sh.bezierCurveTo(.275,1.075,.248,1.073,.238,1.058);
    sh.bezierCurveTo(.235,1.101,.306,1.112,.31,1.054);
    sh.bezierCurveTo(.318,.973,.198,.949,.151,.995);
    sh.bezierCurveTo(.159,.944,.209,.944,.226,.91);
    sh.closePath();
    const g=new THREE.ExtrudeGeometry(sh,{depth:.014,bevelSegments:1,bevelSize:.0025,bevelThickness:.0025,curveSegments:7});
    const o=make(g,core,[0,0,.097]);
    if(s<0){o.rotation.y=Pi;o.position.z=.111}
    line(bead,[[s*.07,.918,.114],[s*.128,.969,.114],[s*.141,1.066,.114],[s*.17,1.134,.114],[s*.203,1.155,.114]],.0055,20,7);
    post(gilt,s*.198,1.142,.116,.009,.007,Z,14);
    post(brass,s*.266,1.06,.116,.009,.007,Z,14);
  }
  lyreSide(-1);lyreSide(1);
  line(core,[[-.181,1.122,.102],[-.132,1.124,.102],[0,1.155,.102],[.132,1.124,.102],[.181,1.122,.102]],.015,26,9);
  line(gilt,[[-.165,1.124,.116],[-.132,1.124,.116],[0,1.155,.116],[.132,1.124,.116],[.165,1.124,.116]],.002,24,6);
  for(let i=-3;i<=3;i++){
    rod(brass,[i*.017,.917,.106],[i*.031,1.151-.005*Math.abs(i),.106],.0042);
    post(gilt,i*.031,1.147-.006*Math.abs(i),.118,.005,.003,Z,10);
  }
  block(bead,0,.937,.111,.186,.032,.02,.007);
  block(gilt,0,.936,.123,.131,.003,.002);
  for(const s of [-1,1]){
    const x=.49*s;
    // Tulip intarsia, cut from maple, boxwood and pearwood.
    for(const t of [-1,1]){
      line(sap,[[x,1.006,.078],[x+.03*t,1.016,.078],[x+.057*t,1.065,.078],[x+.068*t,1.111,.078]],.0017,13,5);
      line(sap,[[x,.957,.078],[x+.033*t,.997,.078],[x+.056*t,1.007,.078],[x+.063*t,.989,.078],[x+.053*t,.983,.078]],.0016,12,5);
    }
    post(sap,x,1.046,.078,.0021,.17,Y,7);
    for(const [dx,angle,l,y,m] of [[0,0,.079,1.128,sap],[-.023,.69,.062,1.11,gilt],[.023,-.69,.062,1.11,gilt]]){
      const petal=make(new THREE.OctahedronGeometry(1),m,[x+dx,y,.079]);
      petal.scale.set(.012,l/2,.003);petal.rotation.z=angle;
    }
  }
  return prop;
}
