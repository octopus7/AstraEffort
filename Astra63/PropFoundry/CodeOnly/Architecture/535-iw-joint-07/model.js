import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// 1 m end module, factory datum to cornice 4 m. The -X cheek accepts a
// 350 mm wall at x=-0.50, z=0. Face +Z to the street, finished end to +X.
export const view=[.845,.385,1];
export function createProp(){
  const root=new THREE.Group();
  root.name='Factory wall terminal pier';
  const pi=Math.PI;
  let seed=323;
  function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
  function finish(name,color,metalness=0,roughness=.81,extra={}){
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness,...extra});
  }
  // A translucent mineral wash and a scattering of aggregate soften the ashlar.
  function aggregate(){
    if(typeof document==='undefined')return null;
    const cv=document.createElement('canvas');cv.width=cv.height=256;
    const ctx=cv.getContext('2d');ctx.fillStyle='#fcfaf8';ctx.fillRect(0,0,256,256);
    let n=88;
    const unit=()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);
    for(let i=0;i<8400;i++){
      const r=i<90?3+unit()*12:.35+unit()*1.36;
      ctx.fillStyle='rgba(93,64,53,'+(i<90?.032:unit()*.24)+')';
      ctx.beginPath();ctx.ellipse(unit()*256,unit()*256,r,r*.64,unit()*pi,0,2*pi);ctx.fill();
    }
    const t=new THREE.CanvasTexture(cv);
    t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;
    return t;
  }
  const grain=aggregate();
  const masonry=(n,c)=>finish(n,c,.025,.835,{map:grain});
  const brick=[0xa7543c,0xa15037,0xb15839,0x994630,0xb46043,0xa8533b,0xb56645]
    .map((c,i)=>masonry('Fired red brick '+(i+1),c));
  const header=masonry('Vitrified headers',0x773d32);
  const mortar=finish('Weathered lime mortar',0xbba389);
  const stone=masonry('Dressed warm granite',0x998f80);
  const highlight=masonry('Fresh chisel work',0xb8a997);
  const base=masonry('Iron stained granite',0x817a70);
  const water=masonry('Rain darkened joints',0x655f56);
  const glazed=finish('Glazed brick drip courses',0x543d39,.15,.48);
  const teal=finish('Painted tie iron',0x255052,.53,.44);
  const edge=finish('Verdigris on iron edges',0x577971,.51,.42);
  const dark=finish('Blacksmith iron',0x343431,.59,.48);
  const brass=finish('Oxidized bronze washers',0xb88848,.61,.39);
  const pieces=new Map();
  function put(m,g,p=[0,0,0],ry=0){
    g.rotateY(ry);g.translate(...p);
    if(!pieces.has(m))pieces.set(m,[]);
    pieces.get(m).push(g.index?g.toNonIndexed():g);
  }
  function block(m,x,y,z,w,h,d,r=0){
    put(m,r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d),[x,y,z]);
  }
  // Rectangular mouldings have eight arrises, a sloped weathering face and
  // bevels. The rear key projects to the wall without changing the sill.
  function mould(m,rings){
    const pos=[],tex=[];
    const vertices=rings.map(([y,w,d,b=.025,left=-w*.5])=>{
      const x=w*.5,z=d*.5;
      return [[b+left,y,z],[x-b,y,z],[x,y,z-b],[x,y,b-z],
        [x-b,y,-z],[b+left,y,-z],[left,y,b-z],[left,y,z-b]];
    });
    function tri(a,b,c,axis=0){
      for(const pt of [a,b,c]){
        pos.push(...pt);tex.push(pt[axis===2?2:0],pt[axis===1?2:1]);
      }
    }
    for(let j=0;j<8;j++){
      const k=(j+1)%8;
      for(let i=1;i<vertices.length;i++){
        const bot=vertices[i-1],top=vertices[i];
        const u=Math.abs(bot[j][2]-top[j][2])>Math.abs(bot[j][1]-top[j][1])&&
          (j===0||j===4)?1:j===2||j===6?2:0;
        tri(bot[j],bot[k],top[k],u);tri(bot[j],top[k],top[j],u);
      }
      const end=vertices[vertices.length-1];
      tri([0,vertices[0][0][1],0],vertices[0][k],vertices[0][j],1);
      tri([0,end[0][1],0],end[j],end[k],1);
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(tex,2));g.computeVertexNormals();put(m,g);
  }
  block(mortar,-.389,1.9,0,.210,3.8,.335);
  block(mortar,0,1.979,0,.728,3.182,.48);

  // Battered granite toe, two rusticated blocks and a deep water table.
  mould(base,[[0,.936,.734],[.139,.936,.734],[.16,.908,.706],[.18,.862,.675]]);
  mould(water,[[.178,.84,.642],[.2,.84,.642]]);
  mould(stone,[[.191,.822,.618],[.207,.867,.659],[.36,.867,.659],[.383,.818,.605]]);
  mould(base,[[.38,.8,.594],[.395,.8,.594]]);
  mould(stone,[[.392,.815,.608],[.408,.858,.647],[.526,.858,.647],[.541,.839,.633]]);
  mould(highlight,[[.54,.859,.65],[.552,.89,.682],[.59,.89,.682],[.624,.767,.527]]);
  // Staggered bond is wrapped around the four corners. The center is lime.
  function course(index){
    const y=index*.125+.0625,even=index%2===0;
    const darkCourse=index===5||index===24;
    const v=index===6||index===23;
    function brickAt(x,z,w,d,short=false){
      const surf=darkCourse?glazed:short&&v?header:brick[Math.floor(rand()*brick.length)];
      const proud=darkCourse?.004:rand()*.002;
      block(surf,x,y,z,w-.008+proud,.1155,d-.008+proud,.006);
    }
    for(const k of [-1,1]){
      if(even){
        for(const x of [-.25,0,.25])brickAt(x,k*.1875,.25,.125);
        brickAt(.3125*k,0,.125,.25);
      }else{
        for(const z of [-.125,.125])brickAt(.3125*k,z,.125,.25,true);
        for(const x of [-.125,.125])brickAt(x,k*.1875,.25,.125);
      }
    }
  }
  for(let i=5;i<25;i++)if(i!==8&&i!==21)course(i);
  for(let i=0;i<30;i++){
    const m=i<5||i>24||i===8||i===21?stone:brick[(i*3)%7];
    block(m,-.43,.125*i+.0625,0,.14,.116,.35);
  }
  for(const y of [1,2.625]){
    mould(stone,[[y,.76,.506],[y+.017,.786,.539],[y+.099,.786,.539],[y+.125,.751,.51]]);
  }

  // Recessed frieze, stone dentils, projecting cornice and hipped coping.
  mould(stone,[[3.125,.74,.50],[3.155,.809,.571],[3.19,.824,.578],[3.222,.765,.522]]);
  mould(base,[[3.221,.756,.516],[3.519,.756,.516]]);
  for(const sign of [-1,1]){
    for(const x of [-.3,-.15,0,.15,.3]){
      block(highlight,x,3.413,.278*sign,.099,.208,.118,.009);
      block(stone,x,3.301,.261*sign,.095,.052,.083,.008);
    }
    for(const z of [-.161,0,.161]){
      block(stone,.392*sign,3.413,z,.132,.208,.102,.008);
      block(base,.386*sign,3.301,z,.088,.053,.099,.008);
    }
  }
  mould(water,[[3.51,.865,.635],[3.54,.865,.635]]);
  mould(highlight,[[3.529,.867,.646],[3.57,.938,.712],[3.601,.946,.721],[3.618,.895,.657]]);
  mould(stone,[[3.615,.875,.646],[3.635,.898,.661],[3.756,.898,.661],[3.773,.872,.632]]);
  mould(water,[[3.772,.852,.63],[3.801,.852,.63]]);
  block(stone,-.43,3.775,0,.14,.045,.35);
  mould(highlight,[[3.797,.923,.709,.025,-.5],[3.816,1,.778],[3.879,1,.778],[3.894,.992,.766,.025,-.5]]);
  mould(stone,[[3.894,.989,.761,.025,-.5],[3.989,.615,.399,.019,-.5],[4,.566,.381,.014,-.5]]);

  // Cast tie-rod anchors sit against the brick on the three free faces.
  function anchor(y,angle,radius){
    function attach(m,g,x=0,dy=0,z=0){
      const d=radius+z;
      put(m,g,[Math.sin(angle)*d+Math.cos(angle)*x,y+dy,Math.cos(angle)*d-Math.sin(angle)*x],angle);
    }
    function disk(m,r,h,z,n=24){
      attach(m,new THREE.CylinderGeometry(r,r,h,n).rotateX(pi/2),0,0,z);
    }
    const star=new THREE.Shape();
    star.moveTo(0,.196);
    for(let i=0;i<4;i++){
      const a=pi*.5*i;
      function pt(x,y){return [x*Math.cos(a)+y*Math.sin(a),y*Math.cos(a)-x*Math.sin(a)]}
      star.lineTo(...pt(.034,.168));star.lineTo(...pt(.029,.134));
      star.bezierCurveTo(...pt(.033,.062),...pt(.068,.03),...pt(.134,.029));
      star.lineTo(...pt(.168,.034));star.lineTo(...pt(.196,0));
    }
    star.closePath();
    attach(teal,new THREE.ExtrudeGeometry(star,{depth:.028,bevelSegments:1,
      bevelSize:.005,bevelThickness:.006,curveSegments:5}),0,0,-.005);
    disk(dark,.083,.019,.028);
    attach(edge,new THREE.TorusGeometry(.085,.011,6,24),0,0,.033);
    disk(brass,.066,.016,.044);
    disk(dark,.048,.053,.072,6);
    disk(edge,.026,.017,.101,10);
    for(let i=0;i<4;i++){
      const a=i*pi/2;
      attach(brass,new THREE.CylinderGeometry(.013,.013,.018,6).rotateX(pi/2),
        .146*Math.sin(a),.146*Math.cos(a),.033);
    }
  }
  anchor(2.293,0,.25);anchor(2.293,pi,.25);anchor(1.479,pi*.5,.375);
  for(const [m,geo] of pieces){
    const o=new THREE.Mesh(mergeGeometries(geo),m);o.name=m.name;root.add(o);
  }
  return root;
}
