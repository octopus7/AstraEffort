import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Built-up H girder. 4 m along X, 860 mm deep to the flange tops, 708 mm wide.
// Cut planes at X +/- 2 m. The upper rivets stand proud, the bearing face is flush.
export const view = [1.45,.66,1];

function foundryMarks(){
  if(typeof document==='undefined')return null;
  const c=document.createElement('canvas');
  c.width=1024;c.height=512;
  const b=c.getContext('2d');
  let k=199101;
  const random=()=>((k=(Math.imul(k,1664525)+1013904223)>>>0)/4294967296);
  b.fillStyle='#faf8f6'; b.fillRect(0,0,1024,512);
  for(let i=0;i<9000;i++){
    const x=1024*random(),y=512*random(),l=random()**3;
    b.fillStyle=i%2?'rgba(36,21,10,.04)':'rgba(44,34,26,.055)';
    b.fillRect(x,y,2+45*l,.7+5*random());
    if(i%8===0)b.fillRect(x,y,random()*5,4+random()*55);
  }
  for(let i=0;i<4300;i++){
    const x=random()*1024,y=random()*512,l=1.1+random()**5*7;
    b.fillStyle='rgba(255,244,211,.75)';b.fillRect(x,y+.8,l,1.4);
    b.fillStyle='rgba(46,24,16,.54)';b.fillRect(x,y,l,1.2);
  }
  const map=new THREE.CanvasTexture(c);
  map.colorSpace=THREE.SRGBColorSpace;
  map.wrapS=map.wrapT=THREE.RepeatWrapping;
  map.anisotropy=4;
  return map;
}

export function createProp(){
  const group=new THREE.Group(), batches=new Map();
  group.name='Riveted H girder';
  const map=foundryMarks(), pi=Math.PI;
  function paint(name,color,metalness=.35,roughness=.54){
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness,map,vertexColors:true});
  }
  const web=paint('Oil bound red lead',0xa44232);
  const flanges=paint('Burnished vermilion flanges',0xbf5638,.41);
  const angle=paint('Iron oxide on rolled angles',0x83382c);
  const rib=paint('Blue lead stiffeners',0x506775);
  const plate=paint('Blued splice steel',0x435765,.54);
  const rivet=paint('Scoured wrought heads',0xb3b3a5,.61,.39);
  const face=paint('Red enamel rivets',0xd57b53,.51,.41);
  const button=paint('Ochre rivet paint',0xe6a454,.48,.4);
  const shadow=paint('Forge scale collars',0x68352e,.43);
  function add(g,m,x,y,z,ry=0,rx=0,rz=0){
    if(g.index)g=g.toNonIndexed();
    g.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z);
    const {position:p,normal:n,uv}=g.attributes;
    const colors=[];
    for(let i=0;i<p.count;i+=3){
      const useZ=Math.abs(n.getY(i))>.7;
      const end=Math.abs(n.getX(i))>.7;
      for(let j=i;j<i+3;j++){
        const X=p.getX(j),Y=p.getY(j),Z=p.getZ(j);
        uv.setXY(j,(end?Z:X)*.63+.328,(useZ?Z:Y)*1.26+.06);
        // The protected corners retain soot. A narrow lip of rubbed paint catches the light.
        let a=1;
        if(m===web)a=.72+.28*Math.min(1,(.235-Math.abs(Y-.43))/.13);
        if(m===angle||m===rib)a=.79+Math.min(.26,Math.abs(Z)*1.2);
        const nx=Math.abs(n.getX(j)),ny=Math.abs(n.getY(j)),nz=Math.abs(n.getZ(j));
        if(m===flanges&&(nx+ny+nz>1.15||Math.abs(X)>1.999))a=1.33;
        if(m===flanges&&Math.abs(Z)>.353&&ny<.05)a=1.08;
        colors.push(a,a,a);
      }
    }
    g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    if(!batches.has(m))batches.set(m,[]);
    batches.get(m).push(g);
  }
  function blank(points,depth,b,holes=[]){
    const s=new THREE.Shape(points.map(p=>new THREE.Vector2(...p)));
    for(const [x,y,r] of holes){
      const cut=new THREE.Path();
      cut.absarc(x,y,r,0,2*pi,true); s.holes.push(cut);
    }
    return new THREE.ExtrudeGeometry(s,{depth:depth-2*b,bevelSize:b,bevelThickness:b,
      bevelEnabled:b>0,bevelSegments:1,curveSegments:8}).translate(0,0,b-depth/2);
  }
  const sides=[-1,1];
  const rectangle=(a,b)=>[[-a,-b],[a,-b],[a,b],[-a,b]];
  const flangeHoles=[],webHoles=[];
  for(const sign of sides)for(const k of sides){
    flangeHoles.push([1.893*sign,.249*k,.04]);
    webHoles.push([1.896*sign,.093*k,.04]);
  }
  add(blank(rectangle(1.996,.371),.042,.004,webHoles),web,0,.43,0);
  const flange=blank(rectangle(1.993,.347),.064,.007,flangeHoles);
  add(flange.clone(),flanges,0,.032,0,0,pi/2);
  add(flange,flanges,0,.828,0,0,pi/2);

  // Domed hot rivets with a darker compression ring.
  function cap(m,x,y,z,dir,flat=false){
    const t=dir===0?0:dir*pi/2;
    const dome=flat?[[.031,0],[.029,.001],[0,.001]]:[[.031,0],[.028,.010],[.019,.018],[0,.022]];
    const collar=[[.037,-.001],[.035,.002],[.029,.002]];
    for(const [p,mat] of [[collar,shadow],[dome,m]]){
      if(flat&&mat===shadow)continue;
      const g=new THREE.LatheGeometry(p.map(a=>new THREE.Vector2(...a)),10);
      add(g,mat,x,y,z,0,flat?pi:t);
    }
  }
  for(const sign of sides){
    // Rolled angles bind the web to both flange plates. The small fillet is in the section.
    for(const h of sides){
      const section=[[.021,.064],[.19,.064],[.19,.086],[.185,.091],[.069,.091],
        [.058,.094],[.051,.101],[.048,.113],[.048,.211],[.043,.216],[.021,.216]];
      const points=section.map(([z,y])=>[-sign*z,h<0?y:.86-y]);
      add(blank(points,4,0),angle,0,0,0,pi/2);
    }
    for(let j=-9;j<=9;j++){
      const x=j*.198;
      cap(rivet,x,.86,sign*.124,0);
      cap(rivet,x,.001,sign*.124,0,true);
      for(const y of [.155,.705])cap(face,x,y,sign*.048,sign);
    }
    for(const x of [-1.58,-.588,.588,1.58]){
      // Four pairs of saddle stiffeners. The heel clears the flange angles.
      add(new RoundedBoxGeometry(.182,.42,.035,1,.006),rib,x,.43,sign*.0385);
      const profile=[[.054,.222],[.061,.099],[.185,.099],[.198,.070],[.284,.070],
        [.284,.104],[.217,.248],[.217,.612],[.284,.756],[.284,.790],
        [.198,.79],[.185,.761],[.061,.761],[.054,.638]];
      add(blank(profile.map(([z,y])=>[-sign*z,y]),.043,.004),rib,x,0,0,pi/2);
      for(const i of sides)for(const y of [.316,.544]){
        cap(rivet,x+i*.057,y,sign*.056,sign);
      }
    }
    const splice=[[-.188,-.165],[-.143,-.205],[.143,-.205],[.188,-.165],
      [.188,.165],[.143,.205],[-.143,.205],[-.188,.165]];
    add(blank(splice,.036,.006),plate,0,.43,.039*sign);
    for(const x of [-.103,.103])for(const y of [.306,.43,.554])cap(button,x,y,.057*sign,sign);
  }
  for(const [surface,parts] of batches){
    const obj=new THREE.Mesh(mergeGeometries(parts),surface);
    obj.name=surface.name; group.add(obj);
  }
  return group;
}
