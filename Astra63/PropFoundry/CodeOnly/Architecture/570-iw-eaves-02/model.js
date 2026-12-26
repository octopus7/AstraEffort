import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const {PI, sin, cos} = Math;
const V = (x,y,z)=>new THREE.Vector3(x,y,z);

function finish(name,color,roughness=.67,metalness=0){
  return new THREE.MeshStandardMaterial({name,color,roughness,metalness});
}

function subassembly(name){
  const parts=new Map();
  const group=new THREE.Group();
  group.name=name;
  function add(m,g,x=0,y=0,z=0){
    g.translate(x,y,z);
    if(!parts.has(m))parts.set(m,[]);
    parts.get(m).push(g.index?g.toNonIndexed():g);
  }
  function box(m,x,y,z,w,h,d,b=.005,rz=0,rx=0){
    const g=b?new RoundedBoxGeometry(w,h,d,1,b):new THREE.BoxGeometry(w,h,d);
    g.rotateX(rx);g.rotateZ(rz);add(m,g,x,y,z);
  }
  function rod(m,a,b,r,n=8){
    const dir=V(...b).sub(V(...a)),mid=V(...a).lerp(V(...b),.5);
    const g=new THREE.CylinderGeometry(r,r,dir.length(),n);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),dir.normalize()));
    add(m,g,mid.x,mid.y,mid.z);
  }
  function build(){
    for(const [m,batch] of parts){
      const mesh=new THREE.Mesh(mergeGeometries(batch),m);
      mesh.name=name+' / '+m.name;
      group.add(mesh);
    }
    return group;
  }
  return {add,box,rod,build};
}

// Paired 4 m roof runs. Street face +Z, verge ends x=±4 m, eaves y=0.
// The theoretical apex is y=4*tan(30°). Fascia hangs 0.19 m below the eave.
// For a ridge running along X, rotate the panel ±90° around Y at either end.
export const view=[.385,.29,1];

function brushTexture(){
  if(typeof document==='undefined')return null;
  let state=5312;
  const rnd=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
  const tex=document.createElement('canvas');
  tex.width=384;tex.height=1024;
  const c=tex.getContext('2d');
  const wash=c.createLinearGradient(0,0,0,1024);
  wash.addColorStop(0,'#9aada9');wash.addColorStop(.36,'#fbf7ec');
  wash.addColorStop(.91,'#f3efe9');wash.addColorStop(1,'#a5b0ad');
  c.fillStyle=wash;c.fillRect(0,0,384,1024);
  for(let j=0;j<840;j++){
    const x=rnd()*384,y=rnd()*1100-280,len=56+rnd()*620;
    c.beginPath();c.moveTo(x,y);
    c.bezierCurveTo(x+9*rnd()-5,y+len*.42,x-4*rnd(),y+len*.68,x+rnd()*3,y+len);
    c.lineWidth=.5+Math.pow(rnd(),4)*7;
    c.strokeStyle=rnd()>.5?'#82766420':'#fffff630';c.stroke();
  }
  for(let j=0;j<290;j++) {
    c.fillStyle=rnd()>.5?'#fff8df52':'#513e302b';
    c.fillRect(rnd()*384,rnd()*1024,.5+rnd()*2,1+rnd()*11);
  }
  const map=new THREE.CanvasTexture(tex);
  map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=8;map.wrapS=THREE.RepeatWrapping;
  return map;
}

export function createProp(){
  const {add,box,rod,build}=subassembly('Double pitch ventilated gable end');
  const oak=finish('Warm oak rafter',0xac663b);
  const lightOak=finish('Honey oak air blades',0xce8c52);
  const frame=finish('Deep teal framing',0x255052);
  const band=finish('Pale bottle green trim',0x57948c);
  const dark=finish('Shadowed timber rebate',0x1a3537,.84);
  const paint=finish('Warm ivory bargeboard enamel',0xf3ddae,.55);
  const sand=finish('Burnished ochre edge',0xc99762,.64);
  const steel=finish('Blued steel gussets',0x354749,.48,.48);
  const cap=finish('Folded zinc verge flashing',0x536d76,.54,.52);
  const roll=finish('Galvanized drip bead',0x899899,.4,.54);
  const brass=finish('Brass coach bolts',0xe8ae63,.37,.58);
  const copper=finish('Hammered copper straps',0xb4653c,.49,.55);
  const wood=[0x396660,0x356663,0x3e726f,0x417571,0x477a71].map((color,i)=>finish('Teal matchboard '+(i+1),color,.78));
  const grain=brushTexture();
  for(const m of wood)m.map=grain;
  const slope=Math.tan(PI/6),H=4*slope;
  const rise=x=>H-Math.abs(x)*slope;
  const ventY=.884;
  // Bevelled planar joinery, measured in the panel's local XY coordinates.
  function slab(mat,path,depth,z,b=.004,boardIndex=-1){
    const outline=new THREE.Shape(path.map(([x,y])=>new THREE.Vector2(x,y)));
    const g=new THREE.ExtrudeGeometry(outline,{depth:depth-2*b,bevelSize:b,bevelThickness:b,bevelSegments:1});
    const a=g.attributes.position,uv=g.attributes.uv;
    for(let i=0;i<a.count;i++){
      const x=a.getX(i),y=a.getY(i);
      if(boardIndex>=0)uv.setXY(i,x*.88+boardIndex*.38,(y+.18)/2.52);
      else uv.setXY(i,(x+4)/8,(y+.2)/2.625);
    }
    add(mat,g,0,0,z-depth/2+b);
  }
  // Cut each individual board around the daylight opening.
  for(let j=0;j<40;j++){
    const x0=j*.2-4+.005,x1=x0+.19;
    const top=[[x1,rise(x1)-.054],[x0,rise(x0)-.054]],bottom=[[x0,-.119],[x1,-.119]];
    const m=wood[(j*23+Math.floor(j*j/5))%wood.length];
    if(x0>-.601&&x1<.601){
      const upper=[],lower=[];
      for(let i=0;i<=8;i++){
        const x=x0+i*(x1-x0)/8;
        const h=Math.sqrt(.36-x*x);
        upper.push([x,ventY+h]);lower.unshift([x,ventY-h]);
      }
      slab(m,[...upper,...top],.094,0,.003,j);
      slab(m,[...bottom,...lower],.094,0,.003,j);
    }else slab(m,[...bottom,...top],.094,0,.003,j);
  }
  function verge(mat,side,u,v,low,high,depth,z,b=.005){
    slab(mat,[[side*u,rise(u)+low],[side*v,rise(v)+low],[side*v,rise(v)+high],[side*u,rise(u)+high]],depth,z,b);
  }
  function bolt(x,y,z,sign=1,r=.024){
    rod(steel,[x,y,z],[x,y,z+sign*.018],r*1.37,10);
    rod(brass,[x,y,z+sign*.015],[x,y,z+sign*.041],r,6);
  }
  function strap(side,x){
    const a=-side*PI/6,y=rise(x);
    box(copper,side*x,y+.058,0,.085,.023,.506,.006,a);
    box(copper,side*x,y-.012,.248,.085,.145,.027,.006,a);
    box(copper,side*x,y-.012,-.249,.085,.145,.027,.006,a);
    bolt(side*x,y-.033,.258,1,.018);
    bolt(side*x,y-.033,-.258,-1,.018);
  }
  // Main sill beam, front drip edge, back ties.
  box(dark,0,-.078,0,7.986,.223,.302,.012);
  box(paint,0,-.086,.165,7.978,.165,.089,.013);
  box(sand,0,-.159,.207,7.971,.034,.039,.008);
  box(band,0,.002,.176,7.968,.043,.115,.007);
  box(oak,0,-.075,-.166,7.966,.201,.108,.012);
  for(const s of [-1,1]){
    // Plain rafter and carved cream fascia beneath the folded metal.
    verge(frame,s,.006,3.985,-.181,-.024,.339,0);
    slab(paint,[[s*.006,H-.21],[s*3.592,.025],[s*3.844,.025],[s*.006,H-.065]],.073,.187);
    verge(sand,s,.006,3.561,-.23,-.206,.057,.197,.003);
    verge(frame,s,.005,3.502,-.283,-.224,.083,.121);
    const heel=[[3.595,.01],[3.922,.01],[3.922,-.154],[3.832,-.154]];
    slab(steel,heel.map(([x,y])=>[s*x,y]),.035,.226);
    bolt(s*3.837,-.046,.242,1,.029);
    verge(oak,s,.003,3.932,-.212,-.062,.085,-.172);
    verge(cap,s,.005,3.994,-.058,.048,.466,0,.006);
    verge(roll,s,.004,3.99,-.063,-.038,.485,0,.003);
    for(const x of [.476,1.473,2.47,3.469])strap(s,x);
    for(const x of [.872,2.195]){
      const h=rise(x)-.237;
      box(frame,s*x,h*.5,.087,.147,h,.091,.009);
      box(band,s*x,h*.5,.139,.058,h-.04,.027,.006);
      box(oak,s*x,h*.5,-.091,.127,h,.105,.008);
      for(const side of [-1,1]){
        const z=side>0?.148:-.156;
        box(steel,s*x,.117,z,.171,.211,.032,.008);
        bolt(s*x,.115,z+side*.014,side,.026);
        bolt(s*x,h-.089,z-side*.008,side,.021);
      }
    }
    // Diagonal braces with saw-cut bearing ends.
    const lower=[[.941,.039],[1.093,.039],[2.127,.731],[2.127,.846],[1.988,.846],[.941,.146]];
    slab(band,lower.map(([x,y])=>[s*x,y]),.072,.086);
    slab(oak,lower.map(([x,y])=>[s*x,y]),.087,-.095);
    for(const x of [.881,2.193,3.499]){
      box(copper,s*x,-.081,.223,.111,.188,.024,.007);
      bolt(s*x,-.08,.235,1,.025);
      box(steel,s*x,-.081,-.222,.132,.2,.028,.007);
      bolt(s*x,-.08,-.236,-1,.026);
    }
    for(const x of [1.199,1.825,2.821]){
      bolt(s*x,rise(x)-.137,.215,1,.014);
      bolt(s*x,rise(x)-.137,-.214,-1,.019);
    }
    box(steel,s*3.957,-.083,0,.083,.222,.45,.014);
  }
  // Cast ridge shoe and a small weather shield over the mitre.
  const crest=[[0,H+.102],[.263,H-.055],[.258,H-.189],[.098,H-.19],[0,H-.311],[-.098,H-.19],[-.258,H-.189],[-.263,H-.055]];
  for(const d of [-1,1]){
    slab(steel,crest,.041,d*.25,.009);
    rod(copper,[0,H-.093,d*.268],[0,H-.093,d*.299],.091,16);
    bolt(0,H-.093,d*.299,d,.041);
  }
  rod(cap,[0,H+.019,-.25],[0,H+.019,.25],.075,18);
  // Turned concentric rings frame the open round louvre, including its back face.
  function ring(mat,r1,r2,front,back,b=.009){
    const path=[[r1,back+b],[r1,front-b],[r1+b,front],[r2-b,front],[r2,front-b],[r2,back+b],[r2-b,back],[r1+b,back],[r1,back+b]];
    const g=new THREE.LatheGeometry(path.reverse().map(([r,z])=>new THREE.Vector2(r,z)),52);
    add(mat,g.rotateX(PI/2),0,ventY,0);
  }
  ring(dark,.516,.638,.137,-.139);
  ring(copper,.527,.625,-.136,-.171,.006);
  ring(steel,.592,.789,.103,.042);
  ring(paint,.565,.738,.174,.094,.018);
  ring(sand,.572,.607,.198,.161,.007);
  ring(steel,.514,.562,.166,.101);
  ring(brass,.535,.56,.188,.158,.006);
  for(let i=0;i<12;i++){
    const a=2*PI*i/12;
    bolt(.676*cos(a),ventY+.676*sin(a),.17,1,.021);
    bolt(.585*cos(a),ventY+.585*sin(a),-.17,-1,.016);
  }
  for(let i=-3;i<=3;i++){
    const y=i*.132;
    const len=2*Math.sqrt(.53*.53-y*y);
    box(i%3?lightOak:oak,0,ventY+y,0,len,.046,.198,.009,0,.473);
  }
  box(steel,0,ventY,-.114,.075,1.07,.042,.008);
  box(frame,0,ventY,.109,.052,1.061,.05,.007);
  return build();
}
