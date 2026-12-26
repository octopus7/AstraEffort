import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// A 4 m storey. Centre of the sole at the origin, bearing face at Y=4.
// Four stud centres line up with the cap holes at X,Z = +/- 390 mm.
export const view = [.51,.30,1];

function rollingScale() {
  if (typeof document === 'undefined') return null;
  const image = document.createElement('canvas');
  image.width = image.height = 512;
  const c = image.getContext('2d');
  let seed = 4783;
  const rand = () => (seed = (Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  c.fillStyle = '#faf8f6';
  c.fillRect(0,0,512,512);
  for(let i=0;i<4200;i++){
    const x = rand()*512, y = rand()*512;
    c.fillStyle = i%2 ? 'rgba(52,29,13,.036)' : 'rgba(15,38,41,.038)';
    c.fillRect(x,y,1+rand()*7,4+rand()*42);
  }
  for(let i=0;i<3000;i++){
    const x=rand()*512, y=rand()*512, w=rand()*3, h=rand()*2;
    c.fillStyle = 'rgba(240,218,179,.35)';
    c.fillRect(x,y+1,w,h);
    c.fillStyle = 'rgba(54,24,11,.35)';
    c.fillRect(x,y,w,h);
  }
  const map = new THREE.CanvasTexture(image);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  return map;
}

export function createProp(){
  const group = new THREE.Group();
  group.name = 'Laced steel pier';
  const bins = new Map(), map = rollingScale();
  function finish(name,color,metalness=.42,roughness=.48){
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness,map});
  }
  const post = finish('Deep green carriage paint',0x2d6464);
  const web = finish('Faded teal lattice straps',0x488886);
  const trim = finish('Rubbed arrises',0x78a69d,.56,.37);
  const sole = finish('Oiled blue iron',0x405161,.59);
  const fillet = finish('Lead oxide primer',0xb65336,.27);
  const old = finish('Rolled steel shadows',0x303d45);
  const steel = finish('Peened button heads',0xb9b4a1,.67,.36);
  const bronze = finish('Tarnished bronze fittings',0xd49a51,.62,.35);
  const pi = Math.PI;
  let side = 0;
  function add(g,mat,x,y,z,rz=0,rx=0){
    if(g.index)g=g.toNonIndexed();
    g.rotateX(rx).rotateZ(rz).translate(x,y,z).rotateY(side);
    const {position:p,normal:n,uv} = g.attributes;
    for(let i=0;i<p.count;i+=3){
      const horiz = Math.abs(n.getY(i))>.74;
      const end = Math.abs(n.getZ(i))<Math.abs(n.getX(i));
      for(let j=i;j<i+3;j++){
        const u = horiz||!end ? p.getX(j) : p.getZ(j);
        uv.setXY(j,u*1.8,(horiz?p.getZ(j):p.getY(j))*1.8);
      }
    }
    if(!bins.has(mat))bins.set(mat,[]);
    bins.get(mat).push(g);
  }
  function box(mat,x,y,z,w,h,d,r=.005,angle=0){
    add(new RoundedBoxGeometry(w,h,d,1,r),mat,x,y,z,angle);
  }
  function turn(mat,profile,n,x,y,z,front=false,flat=false){
    let g = new THREE.LatheGeometry(profile.map(a=>new THREE.Vector2(...a)),n);
    if(flat){g=g.toNonIndexed();g.computeVertexNormals()}
    add(g,mat,x,y,z,0,front?pi/2:0);
  }
  function rivet(x,y,z,m=steel){
    turn(m,[[.026,-.002],[.025,.007],[.017,.017],[.001,.021],[0,.021]],10,x,y,z,true);
  }
  function extrusion(shape,h,b){
    return new THREE.ExtrudeGeometry(shape,{depth:h-2*b,bevelEnabled:true,bevelThickness:b,
      bevelSize:b,bevelSegments:1,curveSegments:12}).translate(0,0,-h/2+b);
  }
  function plate(mat,y,width,height,clip,holes=false){
    const a=width/2-.005, b=a-clip;
    const s=new THREE.Shape();
    s.moveTo(-b,-a);
    for(const p of [[b,-a],[a,-b],[a,b],[b,a],[-b,a],[-a,b],[-a,-b]])s.lineTo(...p);
    s.closePath();
    if(holes)for(const i of [-1,1])for(const j of [-1,1]){
      const hole=new THREE.Path();
      hole.absarc(.39*i,.39*j,.044,0,pi*2,true);
      s.holes.push(hole);
    }
    add(extrusion(s,height,.005),mat,0,y,0,0,-pi/2);
  }

  // The stepped sole, two cast sockets and the drilled cap.
  plate(sole,.045,1.04,.09,.086);
  plate(trim,.101,.96,.022,.073);
  plate(post,.138,.68,.052,.048);
  plate(sole,3.962,1.04,.076,.086,true);
  plate(trim,3.91,.74,.028,.045);
  plate(post,3.872,.66,.048,.04);
  for(const top of [false,true]){
    const yy=t=>top?4-t:t;
    box(post,0,yy(.36),0,.552,.426,.552,.014);
    plate(sole,yy(.574),.618,.064,.033);
    plate(fillet,yy(.622),.594,.040,.028);
    plate(bronze,yy(.649),.605,.016,.027);
  }
  for(const h of [.752,2,3.248]){
    plate(sole,h,.586,.19,.025);
    for(const sign of [-1,1])plate(web,h+sign*.091,.604,.023,.025);
  }

  // Each face has an angle on the right, with the return leg on the adjacent face.
  for(let f=0;f<4;f++){
    side=f*pi/2;
    box(post,.208,2,.251,.126,2.97,.038);
    box(post,.251,2,.187,.038,2.97,.089);
    box(trim,.254,2,.267,.019,2.96,.011,.003);
    for(let j=0;j<6;j++){
      const dy=2.496/6;
      const sign=(j+f)%2 ? -1 : 1;
      box(web,0,.752+dy*(j+.5),.216,.083,Math.hypot(.4,dy)+.016,.032,.005,-sign*Math.atan2(.40,dy));
    }
    for(let j=1;j<6;j++){
      if(j===3)continue;
      const x=(j+f)%2 ? .203 : -.203;
      rivet(x,.752+j*2.496/6,.27,bronze);
    }
    for(const h of [.752,2,3.248]){
      for(const x of [-.208,0,.208])for(const dy of [-.044,.044])rivet(x,h+dy,.293);
    }
    // Curved pierced knees transfer the load to the four edges of each shoe.
    for(const top of [false,true]){
      const yy=t=>top?4-t:t;
      const y0=top?.076:.112;
      const shape=new THREE.Shape();
      shape.moveTo(.273,yy(y0+.004));
      shape.lineTo(.477,yy(y0+.004));
      shape.lineTo(.477,yy(y0+.073));
      shape.bezierCurveTo(.384,yy(y0+.105),.344,yy(.307),.334,yy(.525));
      shape.lineTo(.273,yy(.536));shape.closePath();
      const hole=new THREE.Path();
      hole.absarc(.347,yy(y0+.1),.041,0,2*pi,true);
      shape.holes.push(hole);
      const knee=extrusion(shape,.064,.005).rotateY(-pi/2);
      add(knee,web,0,0,0);
      box(sole,0,yy(.348),.281,.215,.378,.023);
      for(const x of [-.072,.072])for(const h of [.224,.469])rivet(x,yy(h),.292,bronze);
    }
    // Anchor stud, washer, hex nut and exposed end.
    turn(old,[[.081,0],[.081,.019],[.076,.024],[0,.024]],16,.39,.112,.39);
    turn(bronze,[[.067,0],[.074,.008],[.074,.062],[.063,.072],[0,.072]],6,.39,.135,.39,false,true);
    turn(steel,[[.038,0],[.038,.027],[.033,.033],[0,.033]],12,.39,.207,.39);
  }
  for(const [surface,parts] of bins){
    const mesh=new THREE.Mesh(mergeGeometries(parts),surface);
    mesh.name=surface.name;
    group.add(mesh);
  }
  return group;
}
