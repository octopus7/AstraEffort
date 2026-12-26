import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// A portable carriage stop with a curved oak wheel bed and a lifting bail.
// The raised handle swings about the two trunnions, independently of the shoe.
export const view=[-.32,.54,1];
export function setState(root,active) {
  root.getObjectByName('Folding iron bail').rotation.z=active?1.64:0;
}
export function createProp() {
  const root=new THREE.Group(), parts=new Map();
  const pi=Math.PI;
  function finish(name,color,roughness=.6,metalness=.0) {
    return new THREE.MeshStandardMaterial({name,color,roughness,metalness});
  }
  function put(mat,g,x=0,y=0,z=0,roll=0) {
    if(roll) g.rotateZ(roll);
    g.translate(x,y,z);
    if(!parts.has(mat)) parts.set(mat,[]);
    parts.get(mat).push(g.index?g.toNonIndexed():g);
  }
  function box(m,x,y,z,l,h,d,b=0,roll=0) {
    const g=b?new RoundedBoxGeometry(l,h,d,1,b):new THREE.BoxGeometry(l,h,d);
    put(m,g,x,y,z,roll);
  }
  function pin(mat,x,y,z,r,t,n=12) {
    put(mat,new THREE.CylinderGeometry(r,r,t,n).rotateX(pi/2),x,y,z);
  }
  function outline(mat,pts,z,d,b=0) {
    const p=new THREE.Shape(pts.map(([x,y])=>new THREE.Vector2(x,y)));
    put(mat,new THREE.ExtrudeGeometry(p,{depth:d-b*2,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelSegments:1}),0,0,z-d/2+b);
  }
  function pack(name) {
    const group=new THREE.Group();
    group.name=name;
    for (const [m,geos] of parts) {
      const mesh=new THREE.Mesh(mergeGeometries(geos),m);
      mesh.name=m.name;
      group.add(mesh);
    }
    parts.clear();
    return group;
  }
  root.name='Carriage wheel chock';
  const oak=finish('Quarter sawn ochre oak','#c88948',.67),
    grain=finish('Scorched maker mark','#753920',.76),
    line=finish('Compressed oak fibres','#9c5b30',.7),
    dark=finish('Scale on iron shoe','#38454a',.61,.46),
    steel=finish('Steel worn bright','#899597',.39,.65),
    green=finish('Worn bottle green enamel','#28615c',.43,.36),
    edge=finish('Oxidised enamel edges','#56847a',.47,.28),
    shadow=finish('Oiled pin recess','#252f32',.53,.36),
    bronze=finish('Oxidised ferrule bronze','#92603a',.45,.62),
    brass=finish('Hammered brass','#daa04e',.37,.65),
    ivory=finish('Buffed brass','#eabe70',.30,.65),
    cherry=finish('Waxed red beech handle','#934327',.43,.08),
    stain=finish('Varnished handle collars','#632f22',.41,.07);

  // Low frequency oak figure with bands diverging around two small pin knots.
  // Front, heel and upper bevels all use projections in local timber space.
  if(typeof document!=='undefined') {
    const map=document.createElement('canvas');
    const w=map.width=1024,h=map.height=512;
    const ctx=map.getContext('2d'),image=ctx.createImageData(w,h),pixels=image.data;
    let seed=719;
    for(let j=0;j<h;j++) for(let i=0;i<w;i++) {
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      const x=i/w,y=j/h;
      const dx=x-.53,dy=y-.733,dx2=x-.801,dy2=y-.379;
      const t=Math.hypot(dx*7,dy*14),q=Math.hypot(dx2*8,dy2*14);
      const field=y+.017*Math.sin(x*7+y*8)+.004*Math.cos(18*x-8*y)+
        .044*Math.exp(-t*t*.84)-.058*Math.exp(-q*q*.91);
      const a=field*113+.8*Math.sin(field*79)+.1*Math.sin(42*x+14*y);
      const pore=Math.pow(.5+.5*Math.cos(a),12);
      const ray=Math.sin(a*4.12)*Math.sin(24*x+38*y)*3;
      const knot=(t<.57?Math.cos(t*28)*21-39:0)+(q<.46?Math.cos(q*33)*19-35:0);
      const d=223+11*Math.sin(a)+ray-17*pore+6*Math.cos(field*45)+knot+
        (seed/4294967296-.5)*12;
      const idx=(j*w+i)*4;
      pixels[idx]=d+14;pixels[idx+1]=d+5;pixels[idx+2]=d-3;pixels[idx+3]=255;
    }
    ctx.putImageData(image,0,0);
    oak.map=new THREE.CanvasTexture(map);
    oak.map.colorSpace=THREE.SRGBColorSpace;
    oak.map.name='Cathedral grain and pin knots';
  }

  // The concave wheel bearing line is cut into the body itself.
  const bed=x=>.03+.076*(x+.193)+1.39*(x+.193)**2;
  const contour=[[-.196,.017],[.182,.017],[.182,.168],[.158,.209],[.134,.209]];
  for(let i=22;i>=0;i--) {
    const x=-.193+.322*i/22;
    contour.push([x,bed(x)]);
  }
  const wood=new THREE.ExtrudeGeometry(new THREE.Shape(contour.map(p=>new THREE.Vector2(...p))),
    {bevelEnabled:true,depth:.164,bevelSize:.0065,bevelThickness:.008,bevelSegments:3});
  wood.translate(0,0,-.082);
  const pos=wood.attributes.position, uv=wood.attributes.uv, normal=wood.attributes.normal, colors=[];
  for(let i=0;i<pos.count;i++) {
    const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
    const top=Math.abs(normal.getY(i))>.5;
    const end=Math.abs(normal.getX(i))>.84;
    uv.setXY(i,end?(z+.1)*5:(x+.21)*2.45,top?.5+5.25*z:y*4.53);
    const a=1.025-.35*Math.exp(-y*25)+.054*Math.sin(y*48+x*17);
    colors.push(a,a*.998,a*.962);
  }
  wood.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  oak.vertexColors=true;
  put(oak,wood);

  // A steel striking toe and wrapped heel protect the split-prone end grain.
  box(dark,-.0075,.014,0,.398,.015,.189,.003);
  for(let j=0;j<8;j++){
    const x=-.18+j*.049;
    outline(steel,[[x-.009,.009],[x-.004,.001],[x+.004,.001],[x+.009,.009]],0,.178,.001);
  }
  outline(green,[[-.211,.011],[-.205,.032],[-.196,.038],[-.141,.045],[-.132,.023],[-.13,.011]],0,.193,.002);
  box(steel,-.208,.021,0,.009,.02,.198,.003);
  box(edge,-.174,.041,0,.065,.005,.192,.002,.127);
  const heel=[[.124,.014],[.194,.014],[.194,.166],[.166,.214],[.133,.214],
    [.123,.203],[.147,.179],[.15,.05],[.124,.031]];
  outline(dark,heel,0,.19,.002);
  outline(green,[[.158,.025],[.196,.025],[.196,.166],[.166,.216],[.134,.216],
    [.128,.208],[.158,.178]],0,.193,.002);
  box(edge,.15,.216,0,.04,.005,.194,.002);
  box(steel,.18,.193,0,.008,.053,.194,.002,.536);
  for(const z of [-.065,.065]) {
    put(brass,new THREE.CylinderGeometry(.006,.007,.004,10),-.173,.045,z,.124);
    put(steel,new THREE.CylinderGeometry(.006,.007,.003,10),.151,.22,z);
    for(const y of [.053,.143]){
      put(shadow,new THREE.CylinderGeometry(.011,.011,.004,16).rotateZ(pi/2),.199,y,z);
      put(steel,new THREE.CylinderGeometry(.007,.007,.006,6).rotateZ(pi/2),.203,y,z);
    }
  }
  box(dark,.198,.097,0,.005,.019,.192,.002);
  box(edge,.2,.098,0,.004,.01,.187,.001);
  function rivet(x,y,z,k,r=.010) {
    pin(shadow,x,y,z,r*1.36,.004,16);
    pin(bronze,x,y,z+k*.003,r*1.17,.003,16);
    pin(brass,x,y,z+k*.005,r,.004,10);
    put(ivory,new THREE.SphereGeometry(r*.85,10,5,0,2*pi,0,pi/2)
      .scale(1,.45,1).rotateX(k*pi/2),x,y,z+k*.006);
  }
  const px=.149,py=.116;
  for(const k of [-1,1]) {
    // Curved cheek iron, riveted into the heel and around the axle.
    const cheek=[[.076,.016],[.181,.016],[.183,.168],[.159,.208],[.128,.208],
      [.109,.186],[.126,.161],[.121,.144],[.105,.128],[.101,.106],[.112,.087],
      [.122,.078],[.119,.055],[.108,.042],[.079,.034]];
    outline(green,cheek,k*.098,.011,.0015);
    rivet(.145,.037,.104*k,k,.009);
    rivet(.143,.18,.104*k,k,.009);
    rivet(-.17,.026,.098*k,k,.007);
    pin(shadow,px,py,.105*k,.034,.006,24);
    pin(bronze,px,py,.11*k,.03,.007,24);
    pin(brass,px,py,.115*k,.026,.006,24);
    pin(steel,px,py,.122*k,.013,.019,16);

    // A burned-in, open horseshoe is the stable's workshop mark.
    const stamp=[];
    const sx=.048,sy=.068;
    const point=(r,a)=>[sx+r*Math.cos(a),sy+r*Math.sin(a)];
    for(let n=0;n<=28;n++) stamp.push(point(.0295,2.446+4.532*n/28));
    for(let n=28;n>=0;n--) stamp.push(point(.02,2.446+4.532*n/28));
    outline(grain,stamp,.0901*k,.0012);
    for(const u of [-1,1])box(grain,sx+u*.0195,sy+.0177,.0903*k,.014,.006,.001);
    for(let n=0;n<7;n++){
      const [x,y]=point(.0245,2.738+n*.658);
      pin(line,x,y,.091*k,.0021,.0016,8);
    }
    for(const u of [-1,1]) box(grain,sx+u*.042,sy-.005,k*.0904,.006,.006,.001,0,pi/4);
    // Splinters along the edge of the timber.
    for(const [x,y,w] of [[-.107,.027,.035],[-.052,.041,.029],[-.037,.037,.02],
                          [.073,.114,.018],[.095,.120,.025],[.04,.029,.04]])
      outline(line,[[x-w*.5,y],[x+w*.5,y+.0014],[x-w*.12,y+.0017]],k*.09,.00065);
  }
  const stock=pack('Oak wedge, forged shoe and pivot bearings');
  root.add(stock);

  // A round-ended iron yoke traps a turned hardwood grip between brass ferrules.
  // Its local origin is the shaft axis rather than the centre of the artwork.
  const hx=.15,hy=-.096;
  const run=Math.hypot(hx,hy),theta=Math.atan2(hy,hx);
  function roundEnd(x,y,z,r,d){
    pin(dark,x,y,z,r,d,24);
    pin(green,x,y,z+Math.sign(z)*d*.5,r*.9,.0035,24);
  }
  for(const k of [-1,1]) {
    const z=.125*k;
    box(dark,hx/2,hy/2,z,run,.025,.013,.003,theta);
    box(green,hx/2,hy/2,z+k*.006,run,.018,.004,.0014,theta);
    box(edge,hx/2,hy/2+.004,z+k*.008,run-.025,.002,.001,0,theta);
    roundEnd(0,0,z,.021,.014);
    roundEnd(hx,hy,z,.017,.015);
    pin(steel,0,0,k*.138,.015,.007,18);
    pin(brass,0,0,k*.144,.011,.008,6);
    pin(steel,hx,hy,k*.138,.011,.007,16);
    pin(brass,hx,hy,k*.144,.008,.008,6);
    pin(brass,hx,hy,k*.108,.016,.023,24);
    pin(ivory,hx,hy,k*.097,.018,.006,24);
    pin(stain,hx,hy,k*.091,.018,.008,24);
    pin(steel,hx,hy,k*.123,.009,.026,16);
  }
  const grip=[[-.089,.017],[-.083,.019],[-.079,.019],[-.074,.0165],[-.066,.015],
    [-.045,.016],[-.027,.017],[0,.0185],[.027,.017],[.045,.016],[.066,.015],
    [.074,.0165],[.079,.019],[.083,.019],[.089,.017]];
  put(cherry,new THREE.LatheGeometry(grip.map(([z,r])=>new THREE.Vector2(r,z)),28).rotateX(pi/2),hx,hy);
  for(const k of [-1,1]){
    pin(stain,hx,hy,k*.071,.0168,.0025,24);
    pin(stain,hx,hy,k*.065,.0159,.0025,24);
  }
  const bail=pack('Folding iron bail');
  bail.position.set(px,py,0);
  root.add(bail);
  // Balance the unraised silhouette around the placement origin.
  stock.position.x=-.054;
  bail.position.x-=.054;
  return root;
}
