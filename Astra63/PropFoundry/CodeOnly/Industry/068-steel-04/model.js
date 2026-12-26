import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

const V=(...a)=>new THREE.Vector3(...a), pi=Math.PI, tau=2*pi;
const X=V(1,0,0), Y=V(0,1,0), Z=V(0,0,1);
function workshop(){
  const bins=new Map();
  const metal=(name,color,metalness=.55,roughness=.43)=>new THREE.MeshStandardMaterial({name,color,metalness,roughness,vertexColors:true});
  // Subtle irregular bloom on exposed metal, locked to the casting.
  function fit(g,m,at=[0,0,0],axis=X,roll=0,shade=1){
    if(roll)g.rotateX(roll);
    if(axis!==X)g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(X,axis));
    g.translate(...at);
    const a=g.attributes.position, c=new Float32Array(a.count*3);
    for(let i=0;i<a.count;++i){
      const x=a.getX(i),y=a.getY(i),z=a.getZ(i);
      const v=Math.sin(7*x-3*z+8*y)*Math.cos(16*z+2*y+1.8*x)*.043+
        .026*Math.cos(28*x+53*z+17*y)*Math.sin(49*y-17*x)+.018*Math.sin(6*z-2*x+y);
      c[3*i]=shade*(1+v);c[3*i+1]=shade*(1+v*1.25);c[3*i+2]=shade*(1+v*1.38);
    }
    g.setAttribute('color',new THREE.BufferAttribute(c,3));
    if(!bins.has(m))bins.set(m,[]);
    bins.get(m).push(g.index?g.toNonIndexed():g);
  }
  function finish(name){
    const root=new THREE.Group();root.name=name;
    for(const [m,parts] of bins){
      const mesh=new THREE.Mesh(mergeGeometries(parts),m);mesh.name=m.name;root.add(mesh);
    }
    return root;
  }
  // Axial profiles in metres. The input runs from left to right on outside faces.
  function turn(m,path,at,axis=X,n=32,shade=1){
    const g=new THREE.LatheGeometry(path.map(([s,r])=>new THREE.Vector2(r,s)),n);
    fit(g.rotateZ(-pi/2),m,at,axis,0,shade);
  }
  function band(m,at,w,r,inside,axis=X,b=.004,n=32){
    const h=w/2;
    turn(m,[[-h,inside],[-h,r-b],[-h+b,r],[h-b,r],[h,r-b],[h,inside]],at,axis,n);
  }
  function pin(m,at,h,r,axis=X,n=8,rTop=r,roll=0){
    fit(new THREE.CylinderGeometry(rTop,r,h,n).rotateZ(-pi/2),m,at,axis,roll);
  }
  function strut(m,a,b,r,n=8){
    const d=V(...b).sub(V(...a));
    pin(m,V(...a).lerp(V(...b),.5).toArray(),d.length(),r,d.normalize(),n);
  }
  return {metal,fit,turn,band,pin,strut,finish};
}

// Bolt circle is bored through the flange. The gasket mating plane is at 'at'.
function joint(fit,turn,band,at,dir,body,edge,seal,div=32){
  const face=new THREE.Shape();
  function ring(path,y,z,r,n){
    for(let j=0;j<n;++j){
      const a=tau*j/n;
      path[j?'lineTo':'moveTo'](y+r*Math.cos(a),z+r*Math.sin(a));
    }
    path.closePath();
  }
  ring(face,0,0,.306,div);
  function bore(y,z,r,n=8){
    const h=new THREE.Path();ring(h,y,z,r,n);face.holes.push(h);
  }
  bore(0,0,.181,div);
  for(let i=0;i<8;++i){
    const a=tau*(i+.5)/8;
    bore(.258*Math.cos(a),.258*Math.sin(a),.0205);
  }
  const g=new THREE.ExtrudeGeometry(face,{depth:.057,steps:1,bevelEnabled:true,bevelSegments:1,bevelSize:.004,bevelThickness:.004,curveSegments:6});
  g.rotateY(pi/2).translate(.012,0,0);
  fit(g,body,at,dir);
  turn(edge,[[0,.18],[0,.217],[.003,.22],[.009,.22],[.009,.18]],at,dir,div);
  turn(seal,[[.009,.306],[.013,.31],[.016,.306]],at,dir,div);
  turn(body,[[.071,.238],[.09,.233],[.11,.222],[.135,.206],[.184,.20]],at,dir,div);
  turn(edge,[[.13,.207],[.132,.211],[.145,.211],[.149,.204]],at,dir,div);
}

export const view=[1.28,.81,1];
// Four-metre, single-bay trestle. Straight pipe ports X=±2, Y=.8,
// on Z=-.8,0,.8. All three runs OD .4, loose flange outside diameter .62.
export function createProp(){
  const {metal,fit,turn,band,pin,strut,finish}=workshop();
  const frame=metal('Petrol blue riveted iron',0x29535b,.42,.46);
  const rim=metal('Steel flange edges',0x53757a,.52,.4);
  const dark=metal('Greased iron and bore',0x29383d,.48,.55);
  const clamp=metal('Saddle straps – forged bronze',0xb57b45,.65,.38);
  const trim=metal('Worn bronze edges',0xe8b870,.65,.32);
  const foot=metal('Oxidized foot castings',0x6b4740,.48,.52);
  const paint=[
    metal('Blue enamel return',0x397780,.36,.39),
    metal('Straw oil enamel',0xe6c593,.26,.44),
    metal('Red iron oxide primer',0xb54e33,.33,.47)];
  const ferrule=metal('Blued cast end rings',0x42606b,.5,.46);
  const cut=metal('Turned gasket faces',0x9ca5a2,.67,.36);
  function plate(m,x,y,z,w,h,d,angle=0){
    const g=w>.195&&h>.03?new RoundedBoxGeometry(w,h,d,1,.006):new THREE.BoxGeometry(w,h,d);
    if(angle)g.rotateZ(angle);
    fit(g,m,[x,y,z]);
  }
  for(const side of [-1,1]){
    const x=side*1.34,z=side*1.004;
    // I section crossheads with a full width bottom shoe.
    plate(frame,x,.448,0,.08,.20,2.42);
    plate(rim,x,.55,0,.231,.046,2.46);
    plate(frame,x,.352,0,.202,.043,2.445);
    plate(dark,x,.525,0,.124,.016,2.42);
    // Warren web of the two longitudinal girders.
    plate(frame,0,.126,z,2.68,.076,.10);
    plate(rim,0,.090,z,2.68,.022,.134);
    plate(frame,0,.408,z,2.68,.077,.10);
    plate(rim,0,.446,z,2.68,.018,.119);
    for(let i=0;i<6;i++){
      const w=2.68/6,s=i%2?-1:1;
      plate(frame,-1.34+(i+.5)*w,.267,z,Math.hypot(w,.282),.068,.078,s*Math.atan(.282/w));
    }
    for(let i=1;i<6;++i){
      const gx=-1.34+2.68*i/6, gy=i%2?.393:.142;
      plate(rim,gx,gy,z+side*.053,.137,.104,.018);
      pin(clamp,[gx,gy,z+side*.067],.018,.026,Z,10);
    }
    for(const sz of [-1,1]){
      const cz=sz*1.004;
      plate(dark,x,.017,cz,.437,.034,.412);
      plate(foot,x,.044,cz,.417,.038,.392);
      plate(frame,x,.077,cz,.223,.044,.236);
      plate(frame,x,.202,cz,.117,.233,.143);
      for(const s of [-1,1]){
        plate(rim,x,.213,cz+s*.079,.194,.241,.022);
        for(const t of [-1,1]){
          const a=x+s*.151,b=cz+t*.135;
          pin(dark,[a,.07,b],.014,.039,Y,8);
          pin(clamp,[a,.093,b],.033,.031,Y,6);
        }
      }
      plate(frame,x,.313,cz,.243,.063,.23);
      plate(frame,x,.232,cz+sz*.1,.148,.3,.026);
      for(let i=0;i<2;++i)
        pin(clamp,[x,.154+.162*i,cz+sz*.123],.021,.028,Z,10);
      for(const w of [-.14,0,.14])
        pin(cut,[x+side*.054,.452,cz+w],.034,.024,X,8);
    }
  }

  for(let i=0;i<3;i++){
    const z=(i-1)*.8,mat=paint[i],p=[0,.8,z];
    turn(mat,Array.from({length:15},(_,j)=>[-1.84+3.68*j/14,.2]),p,X,32);
    turn(dark,[[1.996,.18],[-1.996,.18]],p,X,32);
    for(const s of [-1,1]){
      joint(fit,turn,band,[s*2,.8,z],V(-s,0,0),ferrule,cut,clamp);
      const x=1.34*s;
      // Steel packing blocks isolate the line from the bronze strap.
      plate(dark,x,.595,z,.208,.048,.485);
      plate(rim,x,.616,z,.171,.046,.414);
      const saddle=new THREE.LatheGeometry([
        [.198,-.061],[.214,-.061],[.224,-.052],[.224,.052],[.214,.061],[.198,.061]
      ].map(q=>new THREE.Vector2(...q)),18,-pi,pi).rotateZ(-pi/2);
      fit(saddle,clamp,[x,.8,z]);
      for(const k of [-1,1]){
        const b=z+k*.214;
        plate(clamp,x,.705,b,.122,.199,.024);
        pin(trim,[x,.717,b+k*.013],.016,.022,Z,8);
        plate(clamp,x,.634,b+k*.053,.128,.038,.128);
        pin(dark,[x,.669,b+k*.065],.035,.042,Y,6);
        pin(trim,[x,.691,b+k*.065],.024,.022,Y,8);
      }
    }
    // A staggered run of rolled collars and polished binding edges.
    const u=(i-1)*.43;
    band(ferrule,[u,.8,z],.096,.222,.198,X,.009);
    for(const s of [-1,1])
      band(clamp,[u+s*.056,.8,z],.021,.209,.198,X,.003);
  }
  return finish('Three-line pipe rack | riveted trestle');
}
