import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// Adjustable sight-feed lubricator. All shop dimensions below are in mm.
export const view = [.355,.286,1];
export function createProp(){
  const prop = new THREE.Group();
  prop.scale.setScalar(.001);
  const V=THREE.Vector3, tau=2*Math.PI;
  function surface(name,color,metalness,roughness,opacity=1){
    const m=new THREE.MeshStandardMaterial({color,metalness,roughness,vertexColors:true,
      transparent:opacity<1,opacity,depthWrite:opacity===1});
    m.name=name;return m;
  }
  const brass=surface('Aged naval brass',0xd29a52,.76,.315);
  const rim=surface('Bright turned edges',0xf8c875,.74,.245);
  const bronze=surface('Oil stained bronze',0x8c512c,.67,.405);
  const thread=surface('Cut metal thread',0xc98647,.74,.29);
  const iron=surface('Blued steel',0x32454c,.64,.36);
  const nickel=surface('Nickel plated needle',0xc7c4ae,.72,.235);
  const red=surface('Vermilion enamel lever',0xa73725,.34,.295);
  const packing=surface('Leather gasket',0x422d24,.19,.64);
  const glass=surface('Thick green flint glass',0x9bd4cc,.18,.112,.236);
  const glint=surface('Reflected window in glass',0xe3f7ed,.22,.14,.51);
  const syrup=surface('Heavy amber cylinder oil',0xfffbef,.185,.13,.855);
  const honey=surface('Amber oil meniscus',0xf79d24,.23,.188);
  const dark=surface('Deep port shadow',0x201e21,.065,.76);
  function mesh(g,m,x=0,y=0,z=0){
    const col=[],p=g.getAttribute('position');
    for(let i=0;i<p.count;i++){
      const a=p.getX(i)+x, b=p.getY(i)+y, c=p.getZ(i)+z;
      const k=.94+.033*Math.sin(a*.69+b*.89+c*.14)+.021*Math.cos(a*.32-b*.1+ .29*c);
      if(m===syrup){
        const oil=new THREE.Color(0x6f1e07).lerp(new THREE.Color(0xfa790a),Math.max(0,Math.min(1,(b-89)/47)));
        col.push(oil.r,oil.g,oil.b);
      }else col.push(k,k,k*.975);
    }
    g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
    const obj=new THREE.Mesh(g,m);prop.add(obj);obj.position.set(x,y,z);
    if(m.transparent)obj.renderOrder=m===glint?3:m===glass?2:1;
    return obj;
  }
  function turn(m,profile,n=40,x=0,z=0){
    return mesh(new THREE.LatheGeometry(profile.map(([y,r])=>new THREE.Vector2(r,y)),n),m,x,0,z);
  }
  function cylinder(m,x,y,z,r,h,n=28,axis='y'){
    const c=mesh(new THREE.CylinderGeometry(r,r,h,n),m,x,y,z);
    if(axis==='x')c.rotation.z=-Math.PI/2;
    if(axis==='z')c.rotation.x=Math.PI/2;
    return c;
  }
  function box(m,x,y,z,w,h,d,b=.6){
    return mesh(b?new RoundedBoxGeometry(w,h,d,1,b):new THREE.BoxGeometry(w,h,d),m,x,y,z);
  }
  function bead(m,y,r,b,n=40){
    const ring=mesh(new THREE.TorusGeometry(r,b,7,n),m,0,y,0);
    ring.rotation.x=Math.PI/2;
  }
  // One corrugated collar mesh instead of a separate part for every tooth.
  function grip(m,x,y,z,r,h,count,depth){
    const v=[],idx=[];
    for(let i=0;i<count*2;i++){
      const t=i*Math.PI/count,d=i%2===0?r:r-depth;
      v.push(Math.sin(t)*d,-h/2,Math.cos(t)*d,Math.sin(t)*d,h/2,Math.cos(t)*d);
      const j=i*2,k=(j+2)%(count*4);
      idx.push(j,k,j+1,k,k+1,j+1);
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));
    g.setIndex(idx);
    const flat=g.toNonIndexed();flat.computeVertexNormals();
    mesh(flat,m,x,y,z);
  }
  function screw(y0,y1,r,pitch,width){
    const points=[];
    const n=Math.round((y1-y0)/pitch*24);
    for(let i=0;i<=n;i++){
      const t=(y1-y0)*i/n;
      points.push(new V(r*Math.sin(t*tau/pitch),y0+t,r*Math.cos(t*tau/pitch)));
    }
    mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),n,width,5,false),thread);
  }
  // Threaded machine spigot with a clear oil passage, wrench flats and lock nut.
  turn(bronze,[[13,5],[0,5],[0,8],[1,9],[16,9],[16,0]],24);
  screw(1.5,14.5,9,2.05,.82);
  cylinder(packing,0,15.7,0,12.8,2);
  cylinder(brass,0,20.3,0,16.75,8,6);
  cylinder(rim,0,24.6,0,14.1,1.1);
  turn(brass,[[25,0],[25,12.3],[26,11.4],[27.8,11.4],[30.5,14.6],[31.5,17.9],
    [32.8,18.7],[35.7,18.7],[36.9,17],[36.9,0]],32);
  cylinder(packing,0,37.3,0,14.9,1.4);
  // Glass witness chamber, cut-off nozzle and a hanging drop over the catch funnel.
  turn(glass,[[37,13.7],[38,14.5],[62,14.5],[63,13.7]],32);
  turn(bronze,[[37,0],[37,7],[39,7],[43,9.5],[44,9.5],[44,7.9],[42,4.7],[39,4.2]],24);
  cylinder(dark,0,41,0,5,.8,20);
  turn(brass,[[55.7,0],[55.7,3],[59.2,3.2],[60.5,6],[64,6]],24);
  turn(honey,[[46.5,0],[46.9,1.5],[48.3,2.6],[50,2.8],[52,2.2],[54,1.1],[56,.6]],20);
  for(const x of [-16.5,16.5]){
    cylinder(bronze,x,49.5,0,2.3,30,12);
    cylinder(rim,x,50,0,2.55,19,12);
    for(const y of [38.5,61])cylinder(brass,x,y,0,3.9,4,6);
  }
  cylinder(packing,0,62,0,15.4,1.75);
  turn(brass,[[62.8,0],[62.8,18],[64.2,19],[66.7,19],[67.4,17.5],[69.5,17.5],
    [70.8,20.8],[72.5,29.4],[75.2,37.6],[76,43],[77.4,47],[78.7,48],
    [86.2,48],[87.5,46.6],[88.2,42.4],[88.2,0]],48);
  bead(rim,77.85,47.23,1.16,48);
  cylinder(bronze,0,82.5,0,48.14,4,48);
  grip(brass,0,82.5,0,48.95,3.8,104,1.02);
  bead(rim,86.8,47.32,1.2,48);
  cylinder(packing,0,89,0,41.5,2,48);
  // Thick glass reservoir with a raised oil meniscus and a central needle guide.
  turn(glass,[[89,39.8],[90,40.65],[92.5,41],[157.5,41],[160,40.65],[161,39.8]],64);
  turn(syrup,[[89,0],[89,38.5],[90,39.35],[94,39.5],[106,39.5],[118,39.5],
    [130,39.5],[134,39.5],[135.2,39.5],[134.4,38.8],[134,36.5],[134,0]],56);
  bead(honey,134.6,39.06,.65,56);
  cylinder(iron,0,124,0,4.3,68,20);
  cylinder(bronze,0,101,0,7.2,23,20);
  cylinder(rim,0,112,0,7.8,2,20);
  turn(brass,[[146,4.6],[147.4,7],[153,7],[154,11],[161,11]],24);
  cylinder(packing,0,160.8,0,42,2.6,48);
  // Four through-rods tie the pressure plates together.
  for(const angle of [-1.73,-.69,1.41,2.45]){
    const x=44.35*Math.sin(angle),z=44.35*Math.cos(angle);
    cylinder(iron,x,124,z,2.65,74,12);
    for(const y of [92,157]){
      cylinder(bronze,x,y,z,3.65,7,12);
      cylinder(rim,x,y, z,3.79,1.5,12);
    }
    cylinder(bronze,x,77,z,4,3.5,6);
    cylinder(brass,x,171.5,z,4.25,4.5,6);
    cylinder(rim,x,174.1,z,2.25,1.6,12);
  }
  // The dip scale is stamped into a brass strip captive in both ends.
  function scaleBox(m,u,y,dist,w,h,d){
    const a=-.255;
    const o=box(m,dist*Math.sin(a)+u*Math.cos(a),y,dist*Math.cos(a)-u*Math.sin(a),w,h,d,0);
    o.rotation.y=a;
  }
  scaleBox(brass,0,125,42.6,7.2,74.8,1.7);
  scaleBox(rim,-3.4,125,43.64,.77,74.8,.58);
  for(let i=0;i<=12;i++){
    const length=i%3===0?5.75:3.05;
    scaleBox(iron,3.65-length*.5,96+4.75*i,43.55,length,i%3===0?1.06:.7,.36);
  }
  for(const y of [91.8,158])scaleBox(bronze,0,y,43.82,7.92,3.77,1.04);
  // Glints on the drawn glass, placed as narrow tapering arcs.
  function reflection(a,r,y,h,w){
    const arc=new THREE.LatheGeometry([[y,r-.2],[y+2,r],[y+h-2,r],[y+h,r-.2]]
      .map(([v,d])=>new THREE.Vector2(d,v)),4,a,w);
    mesh(arc,glint);
  }
  reflection(.942,41.16,99,56,.065);reflection(1.04,41.16,126,29,.022);
  reflection(-.434,41.16,95,37,.032);reflection(-.32,14.62,39,21,.095);
  // Stepped cover. Hinged filler on the shoulder, with its own hinge pin and thumb tab.
  turn(brass,[[161,0],[161,46.4],[162.2,48.4],[168,48.4],[169.8,47.3],[170.2,40.8],
    [171.4,39.7],[172.3,34.3],[172.8,19.5],[175.6,15.6],[178,15.2],[179,13.8],[179,0]],48);
  bead(rim,162.4,47.9,1.3,48);bead(rim,169.3,47.3,1.04,48);
  grip(bronze,0,165.85,0,49.05,3.5,104,.83);
  bead(bronze,171.9,35.15,.79);
  const fx=-25.5,fz=7.2;
  cylinder(bronze,fx,176,fz,10,9.15,24);
  cylinder(iron,fx,180.75,fz,10.72,1.48,24);
  turn(rim,[[181.3,0],[181.3,11.7],[183,11.7],[184.3,10.3],[185.7,8],[186,0]],24,fx,fz);
  box(brass,fx,178,fz-10.25,10.9,8.5,4.4,1.6);
  cylinder(iron,fx,182.9,fz-10.85,2.61,15.37,12,'x');
  box(brass,fx,182.63,fz+11.8,7.1,3,9.25,1.3);
  // Knurled flow regulator and lock screw.
  cylinder(bronze,0,179.9,0,13.07,2.74);
  cylinder(iron,0,184.4,0,13.4,6.38,6);
  cylinder(rim,0,187.83,0,11.82,1.7);
  cylinder(brass,0,191.9,0,9,7.2);
  cylinder(nickel,0,199.4,0,4.26,10.2,16);
  screw(195.7,203,4.22,1.65,.54);
  cylinder(brass,0,192.24,0,16.3,5.55,36);
  grip(rim,0,192.24,0,17.15,4.5,44,1.35);
  // Cast shutoff lever, enamelled grip with turned end lips and a slotted pin.
  turn(bronze,[[203.5,0],[203.5,8],[204.5,8.9],[214.7,8.9],[215.7,8],[215.7,0]],20);
  bead(rim,204.8,8.8,.55,24);
  bead(rim,214.2,8.8,.55,24);
  cylinder(nickel,0,216.13,0,6.3,2.85,16);
  box(iron,0,217.6,0,9.6,.47,1.3,0).rotation.y=.38;
  cylinder(brass,22,209.75,0,3.55,38,18,'x');
  const gripShape=[[-19,0],[-19,6],[-17.5,7],[-14.5,7],[-12.7,5.6],[-7,5.6],
    [3,6.57],[12.45,8.26],[16.7,8.14],[19.6,6.32],[20.7,4.2],[20.77,0]];
  const handle=turn(red,gripShape,24);
  handle.rotation.z=-Math.PI/2;handle.position.set(48,209.75,0);
  for(const x of [28.7,30.4,66.3])cylinder(rim,x,209.75,0,x<40?7.16:6.7,1.5,24,'x');
  cylinder(brass,69,209.75,0,3.52,3,12,'x');
  return prop;
}
