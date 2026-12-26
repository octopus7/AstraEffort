import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.49,.455,1];

// Dockside single block. Layout dimensions in millimetres. One fall is made
// off with a served eye, the other lies in a loose coil under the sheave.
export function createProp(){
  const block=new THREE.Group(),parts=new Map();
  const V=THREE.Vector3,pi=Math.PI,face=[pi/2,0,0];
  const make=(name,color,metalness=0,roughness=.57)=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness});
  const iron=make('Oiled iron',0x394953,.62,.42);
  const hook=make('Hammered hook steel',0x607381,.66,.39);
  const steel=make('Steel burnish',0xa2b1b9,.71,.34);
  const blue=make('Bottle teal enamel',0x246062,.28,.41);
  const deep=make('Deep sea green enamel',0x183d43,.24,.46);
  const gold=make('Warm brass',0xdca14e,.7,.32);
  const brass=make('Antique brass',0xa06832,.61,.41);
  const oak=make('Honey oak cheeks',0xc97e3f,.03,.54);
  const end=make('Salt worn oak edge',0x844223,.07,.52);
  const red=make('Red tarred marline',0x983525,.03,.64);
  const binding=make('Faded whipping yarn',0xd16a3b,.04,.63);
  const hemp=[make('Natural hemp',0xdca864,.02,.79),make('Dark hemp lay',0xca9052,0,.8),
    make('Sun bleached hemp',0xe0b275,0,.78)];
  const x0=-91,y0=209;
  function add(g,m,p=[0,0,0],rot=null){
    if(rot)g.applyQuaternion(rot.isQuaternion?rot:new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)));
    g.translate(...p);
    if(g.index)g=g.toNonIndexed();
    g.deleteAttribute('uv');
    if(!parts.has(m))parts.set(m,[]);
    parts.get(m).push(g);
  }
  function cyl(r,d,p,m,rot=face,n=18){
    add(new THREE.CylinderGeometry(r,r,d,n),m,p,rot);
  }
  const box=(w,h,d,r,p,m,rot=null)=>add(new RoundedBoxGeometry(w,h,d,1,r),m,p,rot);
  function poly(shape,d,r,p,m,rot=null){
    const g=new THREE.ExtrudeGeometry(shape,{depth:d-2*r,bevelSize:r,bevelThickness:r,
      bevelSegments:1,curveSegments:6});
    add(toCreasedNormals(g.translate(0,0,r-d/2),.7),m,p,rot);
  }
  function turn(profile,p,m,rot=face,n=36){
    add(new THREE.LatheGeometry(profile.map(pt=>new THREE.Vector2(...pt)),n),m,p,rot);
  }
  function bead(radius,section,p,m,n=36){
    add(new THREE.TorusGeometry(radius,section,5,n),m,p);
  }
  function bore(shape,x,y,r){
    const hole=new THREE.Path();
    hole.absarc(x,y,r,0,2*pi,true);shape.holes.push(hole);
  }

  // Deep U section and flared cast spokes, visible past the two narrow cheeks.
  turn([[92,-15],[96,-21],[119,-21],[123,-17],[123,-14],[113,-12],
    [106,-7],[104,0],[106,7],[113,12],[123,14],[123,17],[119,21],[96,21],
    [92,15],[92,-15]],[x0,y0,0],iron,face,48);
  for(const s of [-1,1]){
    bead(116,3.3,[x0,y0,20*s],brass,48);
    bead(98,2.6,[x0,y0,20*s],steel,40);
  }
  const spoke=new THREE.Shape();
  spoke.moveTo(-13,26);spoke.quadraticCurveTo(-5,69,-14,95);
  spoke.lineTo(14,95);spoke.quadraticCurveTo(5,69,13,26);spoke.closePath();
  for(let i=0;i<8;i++)poly(spoke,25,2,[x0,y0,0],blue,[0,0,pi*(i+.5)/4]);
  cyl(38,61,[x0,y0,0],brass);
  cyl(28,145,[x0,y0,0],iron);

  // Bookmatched oak cheeks with a shackle eye at the lower end.
  const cheeks=new THREE.Shape();
  cheeks.moveTo(0,35);cheeks.quadraticCurveTo(26,35,29,58);
  cheeks.bezierCurveTo(32,111,59,153,59,209);cheeks.bezierCurveTo(59,255,33,293,33,349);
  cheeks.lineTo(-33,349);cheeks.bezierCurveTo(-33,293,-59,255,-59,209);
  cheeks.bezierCurveTo(-59,153,-32,111,-29,58);cheeks.quadraticCurveTo(-26,35,0,35);
  bore(cheeks,0,63,15.5);
  const strap=new THREE.Shape();
  strap.moveTo(0,91);strap.quadraticCurveTo(15,92,17,112);
  strap.lineTo(20,153);strap.bezierCurveTo(22,177,47,179,47,209);
  strap.bezierCurveTo(47,239,22,241,20,265);strap.lineTo(17,349);
  strap.lineTo(-17,349);strap.lineTo(-20,265);
  strap.bezierCurveTo(-22,241,-47,239,-47,209);
  strap.bezierCurveTo(-47,179,-22,177,-20,153);strap.lineTo(-17,112);
  strap.quadraticCurveTo(-15,92,0,91);
  for(const s of [-1,1]){
    poly(cheeks,25,3.8,[x0,0,s*43],oak);
    poly(cheeks,6,1.6,[x0,0,s*31],end);
    poly(strap,9,2,[x0,0,s*59],blue);
    bead(17,4.2,[x0,63,s*55],brass,22);
    // A set of raised beads protects the paint around the axle boss.
    bead(41,2.4,[x0,y0,s*63.5],deep,28);
    cyl(33,9,[x0,y0,s*66],brass);
    bead(30,3,[x0,y0,s*70],gold,24);
    cyl(24,9,[x0,y0,s*71],iron,face,8);
    cyl(17,12,[x0,y0,s*77],steel,face,6);
    cyl(9,4,[x0,y0,s*84],brass);
    box(11,2,1,0.4,[x0,y0,s*86],iron,[0,0,.6]);
    for(const [y,r] of [[113,7],[151,6],[265,6],[312,7]]){
      cyl(r+2,3,[x0,y,s*64.5],deep,face,14);
      cyl(r,6,[x0,y,s*67],gold,face,8);
    }
    for(const t of [-1,1]){
      cyl(5.1,4,[x0+t*30,157,s*56],brass,face,12);
      cyl(5.1,4,[x0+t*27,260,s*56],brass,face,12);
    }
  }
  // Cap bridge is above both the running rope and the groove lips.
  box(80,24,129,6,[x0,354,0],deep);
  box(81,6,130,2.4,[x0,362,0],blue);
  for(const s of [-1,1])for(const x of [-25,25])
    cyl(5.7,4,[x0+x,352,s*65],gold,face,8);
  turn([[0,363],[30,363],[32,367],[31,374],[23,378],[23,387],[0,387]],
    [x0,0,0],brass,null,24);
  cyl(32.5,5,[x0,370,0],gold,null,24);
  cyl(26.5,8,[x0,389,0],iron,null,24);
  cyl(23,5,[x0,395,0],steel,null,24);

  // A forged, variable-section hook. Two principal section radii taper separately.
  const hookPoints=[[0,389,17],[0,409,16],[-13,426,19],[-35,448,22],
    [-42,476,21],[-31,504,19],[0,518,15],[28,510,12],[44,491,9],[46,471,7],[44,458,3.8],[42,455,.7]];
  const curve=new THREE.CatmullRomCurve3(hookPoints.map(([x,y])=>new V(x+x0,y,0)));
  const hookPos=[],hookFaces=[];
  const count=(hookPoints.length-1)*4, sides=12;
  for(let i=0;i<=count;i++){
    const f=i/count,t=curve.getTangent(f),p=curve.getPoint(f),j=Math.min(i>>2,hookPoints.length-2);
    const r=THREE.MathUtils.lerp(hookPoints[j][2],hookPoints[j+1][2],i/4-j);
    for(let k=0;k<sides;k++){
      const a=2*pi*k/sides,u=r*Math.cos(a);
      hookPos.push(p.x+t.y*u,p.y-t.x*u,r*.81*Math.sin(a));
      if(i>0){
        const v=(i-1)*sides+k,b=(i-1)*sides+(k+1)%sides;
        hookFaces.push(v,v+sides,b,b,v+sides,b+sides);
      }
    }
  }
  const forging=new THREE.BufferGeometry();
  forging.setAttribute('position',new THREE.Float32BufferAttribute(hookPos,3));
  forging.setIndex(hookFaces);forging.computeVertexNormals();add(forging,hook);
  add(new THREE.SphereGeometry(1.1,6,4),hook,[x0+42,455,0]);

  // One continuous, three-stranded rope, including the eye splice and coil.
  // Parallel-transported cross sections retain the lay through all the bends.
  const l=x0-118,r=x0+118,mid=l-14;
  const route=[[l-29,150,0],[l-29,121,0],[l-38,88,0],[mid-33,53,0],
    [mid-23,25,0],[mid,15,0],[mid+24,25,0],[mid+34,53,0],
    [l+8,92,0],[l,122,0],[l,166,0]];
  for(let i=0;i<=20;i++){
    const a=pi*(1-i/20);route.push([x0+118*Math.cos(a),y0+118*Math.sin(a),0]);
  }
  route.push([r,159,0],[r-3,111,-5],[r-4,91,0],[r-2,77,15]);
  const turns=2.31;
  for(let i=1;i<=68;i++){
    const f=i/68,angle=pi-2*pi*f*turns,rad=103+9*f+3*Math.cos(3*angle+f);
    // Put most of each wrap flat; the step down is at the back of the coil.
    const laps=turns*(1-f),t=THREE.MathUtils.smoothstep(laps%1,.57,.96);
    const y=15+26.8*(Math.floor(laps)+t)+7*Math.pow(Math.max(0,laps-2)/.31,2);
    route.push([r+103+rad*Math.cos(angle),y,15+rad*.94*Math.sin(angle)]);
  }
  route.push([216,15,121],[241,15,126],[271,15,119]);
  const path=new THREE.CatmullRomCurve3(route.map(p=>new V(...p)));
  path.arcLengthDivisions=1800;
  const length=path.getLength(),samples=Math.ceil(length/7.7);
  const frame=path.computeFrenetFrames(samples,false),centres=path.getSpacedPoints(samples);
  for(let strand=0;strand<3;strand++){
    const guide=centres.map((p,i)=>{
      const a=2*pi*(strand/3+i*length/(samples*93));
      return p.clone().addScaledVector(frame.normals[i],Math.cos(a)*6.8)
        .addScaledVector(frame.binormals[i],Math.sin(a)*6.8);
    });
    const strandPath=new THREE.CatmullRomCurve3(guide);
    strandPath.arcLengthDivisions=1400;
    add(new THREE.TubeGeometry(strandPath,samples,7.5,6),hemp[strand]);
  }
  // Steel thimble sits just inside the eye, with a red marline serving.
  const thimble=[[mid-4,101,0],[mid-16,72,0],[mid-19,49,0],[mid-13,37,0],
    [mid,32,0],[mid+13,37,0],[mid+19,49,0],[mid+16,72,0],[mid+4,101,0]];
  add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(thimble.map(p=>new V(...p))),
    24,4.6,7),iron);
  const wrap=new THREE.Shape();
  wrap.absarc(15,0,16,-pi/2,pi/2,false);
  wrap.lineTo(-15,16);wrap.absarc(-15,0,16,pi/2,3*pi/2,false);
  wrap.closePath();
  for(let i=0;i<8;i++)poly(wrap,5,.5,[mid,116+i*5,0],i===1||i===6?binding:red,face);
  const dir=path.getTangentAt(1),tip=centres[samples];
  const orient=new THREE.Quaternion().setFromUnitVectors(new V(0,1,0),dir);
  for(let i=0;i<6;i++){
    const p=tip.clone().addScaledVector(dir,-2.3-4.6*i);
    cyl(15,4.75,p.toArray(),i===1||i===4?binding:red,orient,14);
  }
  cyl(12.5,2,tip.toArray(),hemp[1],orient,16);

  let min=Infinity;
  for(const [m,array] of parts){
    const geo=mergeGeometries(array),position=geo.attributes.position;
    if(m===oak||m===hook){
      const colors=[];
      for(let i=0;i<position.count;i++){
        const x=position.getX(i),y=position.getY(i),z=position.getZ(i);
        const wave=x+.07*z+1.6*Math.sin(.035*y+.17*x)+.02*y;
        const v=m===oak? .95+.09*Math.sin(wave*.73)+.07*Math.cos(wave*.31) :
          .98+.05*Math.sin(x*.85+y*.32+z*.8);
        colors.push(v,v,v);
      }
      m.vertexColors=true;geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    }
    geo.scale(.001,.001,.001);geo.computeBoundingBox();
    min=Math.min(min,geo.boundingBox.min.y);
    const mesh=new THREE.Mesh(geo,m);mesh.name=m.name;block.add(mesh);
  }
  for(const child of block.children)child.position.y=-min;
  return block;
}
