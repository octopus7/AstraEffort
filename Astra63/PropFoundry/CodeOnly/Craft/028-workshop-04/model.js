import * as THREE from 'three';

export const view = [-0.57, 0.48, 1];

// A two-pinion hand drill. Dimensions in millimetres until the final mounting.
export function createProp() {
  const root = new THREE.Group(), drill = new THREE.Group();
  root.add(drill);
  const pi = Math.PI, tau = pi*2;
  function finish(name, color, metalness, roughness, vertexColors=false) {
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness,vertexColors});
  }
  const enamel = finish('Oxblood stove enamel',0xb23424,.31,.34);
  const trim = finish('Vermilion rim paint',0xdd5133,.33,.34);
  const iron = finish('Deep petrol japanned cast iron',0x215052,.38,.32);
  const machined = finish('Machined steel bevels',0xb3bbbc,.83,.29);
  const steel = finish('Oiled pinion steel',0x65747c,.76,.36);
  const blue = finish('Blued tool steel',0x303f49,.7,.34);
  const gold = finish('Turned antique brass',0xd19448,.78,.28);
  const rubbed = finish('Pale rubbed brass',0xeab769,.72,.26);
  const burn = finish('Blackened recesses',0x291f1a,.18,.5);
  const wood = finish('Shellac over turned fruitwood',0xc56c39,.06,.33,true);
  const axle = [0,0,0];
  function add(geometry,mat,p=axle,axis='y',group=drill) {
    const m=new THREE.Mesh(geometry,mat);
    if(axis==='z') m.rotation.x=pi/2;
    if(axis==='-x') m.rotation.z=pi/2;
    m.position.set(...p); group.add(m); return m;
  }
  function turn(profile,mat,p=axle,axis='y',steps=32,group=drill) {
    const lines=[];
    for(let i=0;i<profile.length;i++){
      const [y,r] = profile[i];
      if(i&&mat===wood){
        const [a,b]=profile[i-1], n=Math.ceil((y-a)/5);
        for(let j=1;j<n;j++) lines.push(new THREE.Vector2(b+(r-b)*j/n,a+(y-a)*j/n));
      }
      lines.push(new THREE.Vector2(r,y));
    }
    const g=new THREE.LatheGeometry(lines,steps);
    if(mat===wood){
      const c=[];
      for(let k=0;k<=steps;k++) for(const h of lines){
        const a=tau*k/steps+.054*Math.cos(h.y*.06+Math.cos(tau*k/steps*3));
        const v=.77+.12*Math.sin(5*a+h.y*.025)+.11*Math.cos(13*a+.48*Math.cos(a*2))+.07*Math.cos(17*a+h.y*.05);
        c.push(v,v*v,.76*v*v);
      }
      g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
    }
    return add(g,mat,p,axis,group);
  }
  function band(y,r,h,mat,p=axle,axis='y',group=drill) {
    const b=Math.min(.62,h*.3);
    return turn([[y,0],[y,r-b],[y+b,r],[y+h-b,r],[y+h,r-b],[y+h,0]],mat,p,axis,mat===burn?36:r<9?18:24,group);
  }
  function plate(path,z,h,bevel,mat,group=drill){
    const g = new THREE.ExtrudeGeometry(path,{depth:h-2*bevel,bevelSize:bevel,bevelThickness:bevel,bevelSegments:2,curveSegments:6});
    return add(g,mat,[0,0,z+bevel],'y',group);
  }
  function screw(x,y,z,r,angle,group=drill){
    band(z,r,2.1,machined,[x,y,0],'z',group);
    const m=add(new THREE.BoxGeometry(r*1.62,r*.27,.32),burn,[x,y,z+2.08],'y',group);
    m.rotation.z=angle;
  }
  // The gently bowed forged spine and its oil bosses are behind the gear.
  const frame = new THREE.Shape();
  frame.moveTo(-9,-64); frame.bezierCurveTo(-6,-28,-15,-20,-15,0);
  frame.bezierCurveTo(-15,25,-7,37,-9,64); frame.lineTo(9,64);
  frame.bezierCurveTo(7,27,15,22,15,0);frame.bezierCurveTo(15,-20,7,-26,9,-64);
  frame.closePath();
  plate(frame,-14,17,2.1,iron);
  const rib = new THREE.Shape();
  rib.moveTo(-3,-61);rib.quadraticCurveTo(-1,-32,-8,0);
  rib.quadraticCurveTo(-1,30,-3,61);rib.lineTo(3,61);rib.quadraticCurveTo(1,30,8,0);
  rib.quadraticCurveTo(1,-32,3,-61);rib.closePath();
  plate(rib,-16,6,1.2,iron);
  band(-18,16,23,iron,axle,'z');band(-19.6,11,2,gold,axle,'z');
  band(-22,7,3,steel,axle,'z');band(-23.5,5,2,machined,axle,'z');
  add(new THREE.BoxGeometry(7.8,1.35,.3),burn,[0,0,-23.5]).rotation.z=.34;
  for(const sign of [-1,1]){
    const y=sign*66;
    turn([[-10,0],[-10,12],[-9,14],[-6,14],[-4,13],[4,13],[7,14],[9,14],[10,12],[10,0]],iron,[0,y,0]);
    band(y-1,13.4,2,gold);
    band(y-11,11,22.3,steel);
    screw(0,y,12,3.3,.76*sign);
  }
  // Ferrule, incised coves, swell and palm cap.
  band(75,13,10,gold); band(76.4,13.5,1.5,rubbed);band(82,14.2,3,rubbed);
  turn([[84,0],[84,13],[85,14],[88,15],[90,15],[91,14],[93,12.8],
    [96,12.6],[102,13.4],[116,17.9],[128,20.1],[142,20.8],[152,20.3],
    [160,19],[165,17.5],[168,17.5],[170,18.8],[173,19.2],[176,18.2],
    [179,15],[181,10],[182,0]],wood,axle,'y',48);
  band(88.8,15.3,1.3,burn);band(94,12.94,1.35,burn);band(164,18.15,1.2,burn);
  band(167,17.93,1.7,gold);band(181,8,1.9,gold);band(182.3,5,1.1,steel);
  // Removable steadying handle, threaded into the casting.
  const side=[0,0,-5];
  band(8,11,16,iron,side,'-x');band(19,11.9,4,gold,side,'-x');
  turn([[22,0],[22,10.8],[24,11.4],[26,11.4],[28,10],[32,9.5],[40,10.8],
    [56,14.5],[65,15],[73,14.6],[79,12],[83,7.3],[84,0]],wood,side,'-x',40);
  band(25,11.57,1,burn,side,'-x');band(31,9.8,1,burn,side,'-x');
  band(74,14.52,1,burn,side,'-x'); band(83,6,2,gold,side,'-x');
  // Straight-cut bevel teeth. Each tooth narrows toward its pinion.
  function teeth(count,z1,z2,r1,r2,w1,w2,base,mat,axis='z'){
    const positions=[],indices=[];
    for(let j=0;j<count;j++){
      const a=tau*j/count;
      const first=positions.length/3;
      for(const [z,r,w] of [[z1,r1,w1],[z2,r2,w2]]){
        for(const [x,y] of [[-w,r-3],[w,r-3],[.61*w,r],[-.61*w,r]]){
          positions.push(x*Math.cos(a)-y*Math.sin(a),y*Math.cos(a)+x*Math.sin(a),z);
        }
      }
      for(const i of [0,2,1,0,3,2,4,5,6,4,6,7,0,1,5,0,5,4,1,2,6,1,6,5,2,3,7,2,7,6,3,0,4,3,4,7])indices.push(first+i);
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    g.setIndex(indices);
    const flat=g.toNonIndexed();flat.computeVertexNormals();
    const m=add(flat,mat,base);
    if(axis==='y')m.rotation.x=-pi/2;
  }
  for(const dy of [-1,1]){
    band(dy*50-6,9.6,12,steel);
    band(dy*41-4,7.4,8,blue);
    teeth(12,-5.8,5.8,12.45+dy,12.45-dy,1.92,1.92,[0,dy*50,0],machined,'y');
  }
  // Concave six-spoke enamelled drive wheel with a machined inner rim.
  teeth(48,9,15,53,53.6,2.6,2.5,axle,steel);
  turn([[10,44],[10,50.2],[11,51.3],[15,51.5],[16,52.2],[18.6,52.2],
    [20,51.1],[20,43],[19,41.7],[16,41.7],[14,43],[10,44]],enamel,axle,'z',64);
  turn([[15,51.5],[15.5,53],[17,53],[17.6,52],[15,51.5]],machined,axle,'z',64);
  turn([[19.8,50.5],[20.3,50.5],[20.3,49],[19.8,49],[19.8,50.5]],rubbed,axle,'z',64);
  turn([[19.7,44],[20.1,44],[20.1,42.4],[19.7,42.4],[19.7,44]],trim,axle,'z',64);
  const spoke = new THREE.Shape();
  spoke.moveTo(-7,8);spoke.bezierCurveTo(-4,17,1,31,-2,44);
  spoke.lineTo(11,43);spoke.bezierCurveTo(5,31,9,20,6,9);spoke.closePath();
  const spokeRib=new THREE.Shape();
  spokeRib.moveTo(-2,10);spokeRib.quadraticCurveTo(4,28,3.4,42);
  spokeRib.lineTo(5.8,42);spokeRib.quadraticCurveTo(6,23,2,10);spokeRib.closePath();
  for(let i=0;i<6;i++){
    const a=i*tau/6+.14;
    plate(spoke,11.6,7.9,1.1,enamel).rotation.z=a;
    plate(spokeRib,18.6,1.9,.47,trim).rotation.z=a;
  }
  band(2,8.5,11,steel,axle,'z');
  band(9,13.5,13,enamel,axle,'z');
  band(20,14,3.5,trim,axle,'z');band(23.3,11,2,gold,axle,'z');
  // Drop-forged crank, extended past the rim to clear the gear teeth.
  const crank=new THREE.Group();crank.rotation.z=.4;drill.add(crank);
  const lever=new THREE.Shape();
  lever.moveTo(4,9.5);lever.quadraticCurveTo(22,4.1,53,6.1);
  lever.bezierCurveTo(62,7,62,-7,53,-6.1);lever.quadraticCurveTo(21,-4.1,4,-9.5);
  lever.bezierCurveTo(-14,-13,-14,13,4,9.5);lever.closePath();
  plate(lever,24.3,6.6,1.15,machined,crank);
  const inset=new THREE.Shape();inset.moveTo(13,3.6);inset.lineTo(43,1.9);
  inset.bezierCurveTo(46,1.4,46,-1.4,43,-1.9);inset.lineTo(13,-3.6);
  inset.bezierCurveTo(10,-3.6,10,3.6,13,3.6);inset.closePath();
  plate(inset,30.7,.57,.15,steel,crank);
  band(30.5,8.4,2.3,blue,axle,'z',crank);
  turn([[32.5,0],[32.5,7.1],[35.5,7.1],[36,6.1],[36,0]],gold,axle,'z',6,crank);
  screw(0,0,35.8,4.8,.9,crank);
  const cp=[53,0,0];
  band(22,5.1,14,steel,cp,'z',crank);band(32,7.1,4.2,gold,cp,'z',crank);
  turn([[36,0],[36,7],[38,8],[41,8],[44,7.3],[48,7.4],[62,10.5],
    [71,11],[77,9.9],[80,7.1],[81,0]],wood,cp,'z',40,crank);
  band(39.3,8.2,1,burn,cp,'z',crank);band(75,10.7,1,burn,cp,'z',crank);
  band(80,6.5,1.95,gold,cp,'z',crank);screw(53,0,81.7,4.4,-.34,crank);
  // Stepped knurled chuck and three separate jaws.
  band(-83,9.5,8,gold);
  turn([[-113,0],[-113,8],[-111,10],[-101,14],[-99,14],[-97,13],
    [-88,13],[-86,14],[-83,14],[-81,11],[-81,0]],blue);
  band(-87,14.32,2,machined);band(-101.4,14.15,2,steel);
  band(-99.5,13.91,12.3,steel);
  for(let i=0;i<36;i++){
    const t=i*tau/36;
    const m=add(new THREE.BoxGeometry(1.18,10.9,1),blue,[14*Math.sin(t),-93.4,14*Math.cos(t)]);
    m.rotation.y=t;
  }
  band(-112.9,9.5,2.3,machined);
  for(let j=0;j<3;j++){
    const t=j*tau/3;
    const m=add(new THREE.BoxGeometry(5.8,6.8,3.6),steel,[5*Math.sin(t),-113.6,5*Math.cos(t)]);
    m.rotation.order='YXZ';m.rotation.y=t;m.rotation.x=.21;
  }
  // Twist bit with two ground helical flutes and bright cutting lands.
  band(-127,3.7,17,steel);
  const flute=[3.7,3.7,2.8,1.97,1.55,1.61,2,2.9,3.7,3.7,3.7,3.7];
  const verts=[],colors=[],index=[];
  for(let i=0;i<=72;i++)for(let j=0;j<24;j++){
    const t=j*tau/24+i*.18, r=(i<3?3.7+(flute[j%12]-3.7)*i/3:flute[j%12])*(i===72?.025:i===71?.65:1);
    verts.push(Math.sin(t)*r,-124-.68*i,Math.cos(t)*r);
    const c=j%12===0?1:j%12>=8?.57:.21;
    colors.push(c,c,c);
    if(i<72){
      const a=i*24+j,b=i*24+(j+1)%24;
      index.push(a,a+24,b,b,a+24,b+24);
    }
  }
  const bit=new THREE.BufferGeometry();bit.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));
  bit.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));bit.setIndex(index);bit.computeVertexNormals();
  add(bit,finish('Polished cutting lips and gunmetal flutes',0xb5c6d2,.75,.27,true));
  drill.rotation.z=-.72;drill.scale.setScalar(.001);
  const bounds=new THREE.Box3().setFromObject(drill,true),center=bounds.getCenter(new THREE.Vector3());
  drill.position.set(-center.x,-bounds.min.y,-center.z);
  return root;
}
