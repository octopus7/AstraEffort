import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.43,.36,1];

// Terminal hood at the last 4 m station bay. Pivot on the spring line, 5 m above the platform.
// Nominal circular span 12 m, rise 4 m (R 6.5 m). The hood is 1.20 m deep, with the apron facing +Z.
export function createProp() {
  const group=new THREE.Group();
  group.name='Station platform roof end';
  const batches=new Map(),pi=Math.PI, origin=.43;
  function material(name,color,metalness,roughness,params={}){
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness,...params});
  }
  const frame=material('Dark teal cast iron',0x255052,.47,.32);
  const edging=material('Softened green enamel edges',0x437476,.38,.33);
  const recess=material('Shadowed iron channels',0x1b363b,.51,.42);
  const roof=material('Patinated sheet copper',0x477e76,.5,.36);
  const seam=material('Standing seam verdigris',0x71a092,.51,.36);
  const copper=material('Red copper flashing',0xb46441,.56,.325);
  const bronze=material('Aged brass fittings',0xc69551,.68,.31);
  const bright=material('Burnished brass fasteners',0xe5b972,.68,.24);
  const ivory=material('Warm ivory carriage enamel',0xecd6a6,.16,.43);
  const glazing=material('Seeded pale aqua fanlight glass',0xffffff,.19,.24,
    {vertexColors:true,transparent:true,opacity:.84,side:THREE.DoubleSide,depthWrite:false});
  const add=(g,m)=>{
    if(!batches.has(m))batches.set(m,[]);
    batches.get(m).push(g.index?g.toNonIndexed():g);
  };
  function box(m,x,y,z,w,h,d,rot=0,b=0){
    const g=b?new RoundedBoxGeometry(w,h,d,1,b):new THREE.BoxGeometry(w,h,d);
    add(g.rotateZ(rot).translate(x,y,z),m);
  }
  function bolt(m,x,y,z,r=.035){
    add(new THREE.SphereGeometry(r,8,5).scale(1,1,.53).translate(x,y,z),m);
  }
  function cylinder(m,x,y,z,r,d,n=32){
    add(new THREE.CylinderGeometry(r,r,d,n,1).rotateX(pi/2).translate(x,y,z),m);
  }
  // One closed folded profile per band. Its two bearing cuts finish level at the spring line.
  function arch(m,r0,r1,cy,z0,z1,bevel=0,segments=56){
    const b=bevel;
    const section=b?[[r0,z1-b],[r0+b,z1],[r1-b,z1],[r1,z1-b],[r1,z0+b],[r1-b,z0],[r0+b,z0],[r0,z0+b]]:
      [[r0,z1],[r1,z1],[r1,z0],[r0,z0]];
    const pos=[],uv=[],idx=[];
    const angle=r=>cy<0?Math.acos(-cy/r):pi/2;
    function emit(j,f,u,v){
      const [r,z]=section[j],a=(2*f-1)*angle(r);
      pos.push(r*Math.sin(a),cy+r*Math.cos(a),z);uv.push(u,v);
    }
    for(let j=0;j<section.length;j++){
      const k=(j+1)%section.length;
      const depth=Math.hypot(section[j][0]-section[k][0],section[j][1]-section[k][1]);
      for(let i=0;i<=segments;i++){
        const t=i/segments,p=pos.length/3,u=t*2*r1*angle(r1);
        emit(j,t,u,0);emit(k,t,u,depth);
        if(i)idx.push(p-2,p,p-1,p-1,p,p+1);
      }
    }
    for(const side of [0,1]){
      const start=pos.length/3;
      section.forEach(([r,z],j)=>emit(j,side,r-r0,z-z0));
      for(let j=2;j<section.length;j++)idx.push(start,start+(side?j:j-1),start+(side?j-1:j));
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();add(geo,m);
  }
  // Rolled terminal flashing projects forward over both faces of a riveted box rib.
  arch(frame,6.045,6.442,-2.5,-.511,.485,.023);
  arch(roof,6.434,6.481,-2.5,-.600,.576,.009);
  arch(copper,6.373,6.500,-2.5,.522,.588,.012);
  arch(roof,6.363,6.488,-2.5,-.6,-.53);
  arch(ivory,6.225,6.335,-2.5,.484,.502);
  arch(edging,6.075,6.165,-2.5,.48,.546,.009);
  arch(bronze,6.09,6.119,-2.5,.546,.555);
  arch(edging,6.062,6.146,-2.5,-.562,-.504);
  arch(ivory,6.241,6.275,-2.5,-.524,-.509);
  arch(recess,6.030,6.060,-2.5,-.414,.392);
  arch(bronze,6.017,6.049,-2.5,-.133,.185);
  const point=(a,r,cy=-2.5)=>[r*Math.sin(a),cy+r*Math.cos(a)];
  for(let i=-10;i<=10;i++){
    const a=i*.108;
    box(seam,...point(a,6.483),-.008,.047,.034,1.126,-a,.006);
    box(frame,...point(a,6.264),.518,.085,.323,.037,-a);
    bolt(bright,...point(a,6.197),.542,.033);
    bolt(bronze,...point(a,6.338),-.52,.032);
  }
  // Radial glazing bars are cut against the circular intrados, not a stretched half ellipse.
  const offset=2.5+origin;
  const run=a=>Math.sqrt(6.071**2-(offset*Math.sin(a))**2)-offset*Math.cos(a);
  const div=18;
  for(let j=0;j<div;j++){
    const theta=-pi/2+j*pi/div;
    const pos=[],uv=[],idx=[],colors=[];
    for(let k=0;k<=5;k++){
      const a=theta+k*pi/(div*5);
      for(const [t,c] of [[.26,0x4b8d92],[1.06,0xa1d3c5],[2.17,0x6ea9a8],[run(a),0xb5d7cd]]){
        const [x,y]=point(a,t,origin);pos.push(x,y,-.063);
        uv.push(x/2,y/2);
        const shade=new THREE.Color(c).multiplyScalar(.85+.15*Math.sin(j*4.8+.4)+.06*Math.sin(k*1.2));
        colors.push(shade.r,shade.g,shade.b);
      }
      if(k)for(let q=0;q<3;q++){
        const p=(k-1)*4+q;idx.push(p,p+4,p+1,p+1,p+4,p+5);
      }
    }
    const pane=new THREE.BufferGeometry();
    pane.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    pane.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    pane.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    pane.setIndex(idx);pane.computeVertexNormals();add(pane,glazing);
  }
  for(let j=1;j<div;j++){
    const a=-pi/2+j*pi/div,r=run(a),major=j%3===0;
    const [x,y]=point(a,(r+.24)/2,origin);
    box(frame,x,y,-.03,major?.12:.064,r-.22,major?.30:.165,-a,.009);
    if(major)box(edging,x,y,.13,.074,r-.25,.029,-a);
    box(bronze,...point(a,r-.135,origin),major?.15:.06,major?.114:.078,.19,.018,-a);
    if(major)bolt(bright,...point(a,r-.14,origin),.164,.034);
  }
  arch(frame,.983,1.109,origin,-.212,.168,.014,32);
  arch(bronze,1.003,1.055,origin,.16,.186,0,32);
  arch(edging,1,1.065,origin,-.23,-.204,0,32);
  arch(frame,2.125,2.206,origin,-.162,.099,.009,44);
  for(let i=1;i<6;i++){
    const a=-pi/2+i*pi/6;
    bolt(bright,...point(a,1.035,origin),.186,.052);
    box(bronze,...point(a,2.165,origin),.155,.164,.164,.035,pi/4-a,.01);
    bolt(bright,...point(a,2.165,origin),.176,.037);
  }
  // Tie beam and pierced pendant valance under the hood.
  box(recess,0,.281,0,11.81,.266,.76,0,.021);
  box(frame,0,.37,0,11.76,.12,.973,0,.017);
  box(edging,0,.406,.423,11.7,.058,.152,0,.006);
  box(edging,0,.406,-.423,11.7,.058,.152,0,.006);
  box(copper,0,.121,-.352,11.78,.064,.095);
  const tab=new THREE.Shape();
  tab.moveTo(-.242,.319);tab.lineTo(.242,.319);tab.lineTo(.242,.185);
  tab.bezierCurveTo(.16,.179,.097,.117,.07,.073);
  tab.lineTo(0,.012);tab.lineTo(-.07,.073);
  tab.bezierCurveTo(-.097,.117,-.16,.179,-.242,.185);tab.closePath();
  const eye=new THREE.Path();
  eye.moveTo(0,.119);eye.lineTo(-.046,.196);eye.lineTo(0,.27);eye.lineTo(.046,.196);eye.closePath();
  tab.holes.push(eye);
  const pendant=new THREE.ExtrudeGeometry(tab,{depth:.053,bevelEnabled:true,bevelSize:.005,bevelThickness:.005,
    bevelSegments:1,curveSegments:3});
  for(let j=-10;j<=10;j++){
    add(pendant.clone().translate(j*.5,0,.414),ivory);
    bolt(bronze,j*.5,.38,.502,.029);
  }
  for(const d of [-1,1]){
    box(frame,5.623*d,.168,0,.674,.332,1.028,0,.018);
    box(copper,5.622*d,.048,0,.734,.096,1.09,0,.015);
    box(edging,5.62*d,.278,.534,.398,.316,.069,0,.018);
    box(bronze,5.62*d,.278,.573,.272,.222,.024,0,.011);
    for(const x of [-.076,.076])bolt(bright,5.62*d+x,.28,.58,.034);
  }
  // Central pivot cover, repeated on the train side.
  for(const d of [-1,1]){
    cylinder(frame,0,origin,d*.324,.37,.32);
    cylinder(bronze,0,origin,d*.50,.303,.062);
    cylinder(recess,0,origin,d*.537,.239,.039);
    cylinder(edging,0,origin,d*.565,.193,.034);
    cylinder(bright,0,origin,d*.581,.105,.036,8);
  }
  // Static parts with the same finish share one draw call.
  for(const [m,parts] of batches){
    const g=mergeGeometries(parts,false);
    for(const a of Object.values(g.attributes))if(!a.array.every(Number.isFinite))throw Error(m.name);
    const o=new THREE.Mesh(g,m);o.name=m.name;group.add(o);
  }
  return group;
}
