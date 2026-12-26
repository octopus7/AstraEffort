import * as THREE from 'three';
import { mergeGeometries, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.53, .415, 1];

// Single-start lifting screw with a loose tommy bar and self-aligning saddle.
export function createProp(){
  const jack=new THREE.Group(), parts=new Map(), pi=Math.PI, V=THREE.Vector3;
  const finish=(name,color,metalness=.55,roughness=.42)=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  const paint=finish('Red lead enamel',0xaa3928,.23,.46);
  const bright=finish('Worn vermilion enamel',0xc44c2d,.2,.45);
  const oxblood=finish('Shaded red primer',0x732f27,.27,.53);
  const iron=finish('Cold rolled iron',0x374956,.63,.42);
  const steel=finish('Machined carbon steel',0x8999a4,.77,.32);
  const crest=finish('Polished thread crests',0xbdc9ce,.78,.29);
  const root=finish('Greased thread roots',0x354351,.62,.35);
  const oil=finish('Blackened cast iron',0x242e36,.5,.45);
  const bronze=finish('Patinated phosphor bronze',0x9b5d30,.64,.43);
  const brass=finish('Turned yellow brass',0xe0a350,.73,.31);
  const wood=finish('Burnished walnut',0x874122,.04,.35);
  const dark=finish('Carved walnut bead',0x532a1d,.02,.41);

  function add(g,m,pos=[0,0,0],rot=null){
    if(rot)g.applyQuaternion(rot.isQuaternion?rot:new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)));
    g.translate(...pos);
    if(g.index)g=g.toNonIndexed();
    g.deleteAttribute('uv');
    if(!parts.has(m))parts.set(m,[]);
    parts.get(m).push(g);
  }
  const side=[0,0,-pi/2],face=[pi/2,0,0];
  function turned(profile,m,p,rot,n=36){
    add(new THREE.LatheGeometry(profile.map(([r,y])=>new THREE.Vector2(r,y)),n),m,p,rot);
  }
  function ring(r1,r2,y,h,m,n=40,p=[0,0,0],rot=null){
    const b=Math.min((r2-r1)*.25,1.25,h*.27);
    turned([[r1,y],[r2-b,y],[r2,y+b],[r2,y+h-b],[r2-b,y+h],
      [r1+b,y+h],[r1,y+h-b],[r1,y]],m,p,rot,n);
  }
  function cyl(r,h,m,p,rot,n=20){
    add(new THREE.CylinderGeometry(r,r,h,n),m,p,rot);
  }
  function plate(shape,h,r,m,p,rot,scale=1){
    const g=new THREE.ExtrudeGeometry(shape,{depth:h-2*r,bevelEnabled:true,
      bevelSize:r,bevelThickness:r,bevelSegments:2,curveSegments:8});
    g.translate(0,0,r-h/2).scale(scale,1,1);
    add(toCreasedNormals(g,.65),m,p,rot);
  }
  function chamfer(w,c){
    return new THREE.Shape([[-w,-w+c],[-w+c,-w],[w-c,-w],[w,-w+c],
      [w,w-c],[w-c,w],[-w+c,w],[-w,w-c]].map(pt=>new THREE.Vector2(...pt)));
  }
  function bore(shape,x,y,r){
    const arc=new THREE.Path();
    arc.absarc(x,y,r,0,2*pi,true);shape.holes.push(arc);
  }
  // Cast foot, through-drilled for permanent use in a boatyard or press.
  for(const [y,h,r,m] of [[4,8,1.6,iron],[13.5,13,2.2,paint]]){
    const shape=chamfer(108,24);
    for(const x of [-79,79])for(const z of [-79,79])bore(shape,x,z,12);
    plate(shape,h,r,m,[0,y,0],face);
  }
  for(const x of [-79,79])for(const z of [-79,79]){
    ring(10.5,16.5,19.7,2.6,iron,16,[x,0,z]);
  }
  // The skirt carries a shallow cast bead and radial webs under the collar.
  turned([[0,18],[89,18],[94,21],[94,25],[92,28],[85,30],[82,34],[79,41],
    [73,48],[68,59],[58,89],[48,135],[48,146],[53,150],[53,158],[0,158]],paint);
  ring(73,84,30,5,oxblood);
  ring(76,83,34,3,bright);
  const web=new THREE.Shape();
  web.moveTo(43,147);web.lineTo(53,147);
  web.bezierCurveTo(58,114,64,89,76,65);
  web.quadraticCurveTo(84,51,96,45);web.quadraticCurveTo(101,43,101,34);
  web.lineTo(101,22);web.lineTo(74,22);web.lineTo(43,123);web.closePath();
  for(let i=0;i<8;i++)plate(web,14,2.5,i%2?paint:bright,[0,0,0],[0,i*pi/4,0],i%2?.895:1);
  ring(44,57,144,9,oxblood);
  ring(44,58,149,16,paint);
  ring(46,58.5,161,5,bright);
  ring(27,55,165,6,oil);
  // Octagonal replaceable bronze nut. Flat faces continue through its bevel.
  const nutPoints=Array.from({length:8},(_,i)=>{
    const a=pi*(2*i+1)/8;
    return new THREE.Vector2(Math.sin(a)*49,Math.cos(a)*49);
  });
  const nut=new THREE.Shape(nutPoints);
  bore(nut,0,0,27);
  plate(nut,17,1.45,bronze,[0,178,0],face);
  ring(26,42,185,5,brass);
  ring(22,34,189,3,oil);
  for(let j=0;j<8;j++){
    const angle=j*pi/4,x=Math.sin(angle),z=Math.cos(angle);
    const rot=new THREE.Quaternion().setFromUnitVectors(new V(0,1,0),new V(x,0,z));
    cyl(5.4,3,iron,[x*58,155,z*58],rot,16);
    cyl(4.1,5,steel,[x*58.5,155,z*58.5],rot,6);
  }
  // Small oiler on the collar, with an offset neck and a lift-off lid.
  cyl(7,23,bronze,[17,157,57],[1.28,0,-.22]);
  turned([[4,153],[4,168],[9,174],[9,183],[4,186],[0,186]],brass,[19,0,68],null,16);
  cyl(10,4,bronze,[19,183,68],null,16);
  cyl(3.5,5,brass,[19,188,68],null,12);
  // Lifting handle on the casting, formed from one bent bar.
  const loop=[[-46,135,0],[-86,135,0],[-104,130,0],[-111,117,0],[-111,78,0],
    [-108,63,0],[-96,58,0],[-72,58,0]];
  add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(loop.map(p=>new V(...p))),30,6.4,10),paint);
  for(const [x,y] of [[-58,135],[-76,58]]){
    cyl(11,20,oxblood,[x,y,0],side);
    cyl(10,5,bright,[x-10,y,0],side);
  }
  ring(6,8.4,78,39,iron,12,[-111,0,0]);

  // An actual trapezoidal helical thread. Band normals are analytical so the
  // flank stays flat in section while the cylindrical crest catches the light.
  const pitch=10, steps=36, start=178;
  const section=[[21,0],[21,1.2],[22,1.9],[26,3.1],[27,3.9],[27,7.15],
    [26,7.85],[22,9.1],[21,9.7],[21,10]];
  for(let j=1;j<section.length;j++){
    const [r0,t0]=section[j-1],[r1,t1]=section[j];
    const dr=r1-r0,dy=t1-t0;
    const pos=[],norm=[],indices=[];
    for(let i=0;i<=steps*11;i++){
      const a=i/steps*2*pi,c=Math.cos(a),s=Math.sin(a),h=pitch/(2*pi);
      for(const [r,t] of [section[j-1],section[j]]){
        pos.push(r*c,start+t+a*h,r*s);
        const n=new V(dy*r*c-dr*h*s,-dr*r,dy*r*s+dr*h*c).normalize();
        norm.push(n.x,n.y,n.z);
      }
      if(i>0){const b=2*i-2;indices.push(b,b+1,b+2,b+1,b+3,b+2);}
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('normal',new THREE.Float32BufferAttribute(norm,3));
    g.setIndex(indices);
    add(g,j<3||j>7?root:j===5||j===4?crest:steel);
  }
  cyl(20.8,100,root,[0,235,0]);
  // Square cross head, bored through both ways for the sliding steel lever.
  ring(19,35,279,7,iron);
  ring(19,36,283,5,steel);
  const head=new THREE.Shape();
  head.moveTo(-28,-18);head.lineTo(28,-18);head.quadraticCurveTo(33,-18,33,-13);
  head.lineTo(33,13);head.quadraticCurveTo(33,18,28,18);
  head.lineTo(-28,18);head.quadraticCurveTo(-33,18,-33,13);
  head.lineTo(-33,-13);head.quadraticCurveTo(-33,-18,-28,-18);
  head.closePath();bore(head,0,0,12);
  plate(head,70,3,iron,[0,306,0]);
  for(const s of [-1,1]){
    ring(9.8,15,34,3.5,steel,24,[0,306,0],[s*pi/2,0,0]);
    ring(8.6,13.5,34,5,bronze,20,[0,306,0],[0,0,-s*pi/2]);
  }
  cyl(8.8,309,steel,[24.5,306,0],side,24);
  turned([[0,-137],[8,-137],[12,-134],[12,-127],[9,-124],[9,-114]],iron,[0,306,0],side,24);
  ring(8,11.2,-125,4,brass,24,[0,306,0],side);
  turned([[9,122],[14,131],[12,142],[12,152],[16,199],[17,212],
    [16,225],[13,232],[8,236],[0,236]],wood,[0,306,0],side,20);
  for(const [x,r] of [[146,12.8],[151,12.6],[210,17.5],[216,17.4]]){
    ring(r-2.3,r,x,2.8,dark,20,[0,306,0],side);
  }
  ring(8,14.5,122,12,brass,20,[0,306,0],side);
  ring(8,14.9,132,3,bronze,20,[0,306,0],side);
  cyl(8,5,brass,[235,306,0],side);
  // Swivelling pressure shoe, with individual cross-filed gripping teeth.
  cyl(29,8,oil,[0,330,0],null,32);
  ring(15,32,327,5,steel);
  turned([[0,330],[21,330],[26,334],[28,340],[36,345],[48,349],[50,353],
    [50,360],[48,363],[0,363]],iron);
  ring(46,50.5,354,5,steel);
  for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++){
    if(Math.hypot(i,j)>5.38)continue;
    const g=new THREE.CylinderGeometry(3,5.45,3.5,4).rotateY(pi/4);
    add(g,steel,[i*8,364.5,j*8]);
  }
  for(const [m,array] of parts){
    const geo=mergeGeometries(array);
    // Scuff the outer mouldings of the painted castings and exposed edges.
    if(m===paint||m===bright||m===oxblood||m===wood){
      const p=geo.attributes.position,colors=[];
      for(let i=0;i<p.count;i++){
        const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
        const grain=m===wood ? .07*Math.sin(y*3+x*.06+Math.sin(z*1.6)) :
          .04*Math.sin(z*2+x*.28+y*1.23)*Math.sin(y*.1+z*.57)+.03*Math.cos(x*.1+z*.15);
        const v=1+grain;
        colors.push(v,v,v);
      }
      geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));m.vertexColors=true;
    }
    const mesh=new THREE.Mesh(geo.scale(.001,.001,.001),m);
    mesh.name=m.name;jack.add(mesh);
  }
  return jack;
}
