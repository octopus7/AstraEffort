import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.5,.24,1];

export function createProp(){
  const root=new THREE.Group(), batches=new Map(), tau=Math.PI*2;
  root.name='Mine ventilation | belt-driven axial fan';
  const V=(x,y,z)=>new THREE.Vector3(x,y,z), up=V(0,1,0);
  function finish(name,color,metalness=.42,roughness=.45){
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness,vertexColors:true});
  }
  function place(g,m,p,axis){
    if(axis)g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up,axis));
    if(p)g.translate(p.x,p.y,p.z);
    if(!batches.has(m))batches.set(m,[]);
    batches.get(m).push(g);
  }
  function box(x,y,z,w,h,d,r,m){
    place(new RoundedBoxGeometry(w,h,d,1,r),m,V(x,y,z));
  }
  function rod(a,b,r,m,n=12,r2=r){
    const v=b.clone().sub(a);
    place(new THREE.CylinderGeometry(r2,r,v.length(),n),m,a.clone().lerp(b,.5),v.normalize());
  }
  function tube(pts,r,m,steps=16,n=8,closed=false){
    place(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,closed),steps,r,n,closed),m);
  }

  const paint=finish('Deep petrol enamel',0x27605f,.44,.36),
    edge=finish('Worn teal casting',0x477b75,.46,.39),
    dark=finish('Oiled iron',0x354449,.58,.47),
    metal=finish('Machine steel',0x93a19c,.71,.38),
    shadow=finish('Blackened barrel',0x26333a,.48,.71),
    copper=finish('Oxide red blade paint',0xb44b34,.39,.38),
    oxide=finish('Shadowed red lead',0x8d3727,.39,.45),
    brass=finish('Lubricator brass',0xd59b50,.72,.35),
    bronze=finish('Tarnished brass',0xae7742,.65,.44);
  const Y=1.13;
  const at=(r,a,z)=>V(r*Math.cos(a),Y+r*Math.sin(a),z);
  const disk=(z0,z1,r,m,n=48,r2=r)=>rod(at(0,0,z0),at(0,0,z1),r,m,n,r2);
  function ring(r,z,w,m,n=64){
    place(new THREE.TorusGeometry(r,w,7,n),m,V(0,Y,z));
  }
  function spin(profile,m,n=64){
    const g=new THREE.LatheGeometry(profile.map(([r,z])=>new THREE.Vector2(r,z)),n);
    place(g.rotateX(Math.PI/2),m,V(0,Y,0));
  }
  function bolt(r,a,z,s=1,m=metal,b=.025){
    rod(at(r,a,z),at(r,a,z+.011*s),b*1.24,dark,10);
    rod(at(r,a,z+.008*s),at(r,a,z+.032*s),b,m,6);
  }
  // Cast drum with a rounded bell mouth, rolled stiffeners and split seams.
  spin([[.902,-.367],[.94,-.367],[.954,-.337],[.954,.311],
    [.967,.337],[.946,.372],[.909,.367],[.902,.331],[.902,-.367]],paint);
  spin([[.905,.326],[.901,.303],[.901,-.35],[.906,-.36]],shadow);
  for(const s of [-1,1]){
    const z=s*.34;
    spin([[.937,z-.043],[.998,z-.043],[1.013,z-.027],[1.013,z+.028],
      [1,z+.043],[.937,z+.043],[.937,z-.043]],edge);
    ring(.933,z+s*.04,.013,bronze);
    for(let j=0;j<20;j++)bolt(.974,tau*(j+.5)/20,z+s*.043,s,metal,.020);
    ring(.953,s*.217,.018,edge);
    box(s*.965,Y,0,.072,.105,.61,.015,edge);
    box(s*.969,Y,0,.073,.011,.6,.004,dark);
    for(const depth of [-.16,0,.16]){
      rod(V(s*.976,Y+.053,depth),V(s*.976,Y+.077,depth),.021,metal,6);
      rod(V(s*.976,Y-.053,depth),V(s*.976,Y-.074,depth),.021,dark,6);
    }
  }
  spin([[.901,.258],[.914,.256],[.93,.374],[.923,.391],[.891,.39],[.883,.378],[.887,.298],[.901,.258]],dark);
  ring(.899,.381,.013,metal);

  // Six pressed, pitched vanes with camber, swept tips and a folded leading lip.
  for(let j=0;j<6;j++){
    function vane(t,u,back=0) {
      const a=tau*j/6+.085+.36*t*t+u*(.865-.203*t);
      const radius=.176+.703*t-.064*Math.pow(t,6)*Math.pow(u*2,6);
      const z=.043+u*(.146+.183*t)+(.25-u*u)*.171-.022*back;
      return at(radius,a,z);
    }
    for(let k=0;k<2;k++){
      const v=[],faces=[];
      for(let a=0;a<=9;a++)for(let b=0;b<=10;b++){
        v.push(...vane(a/9,b/10-.5,k).toArray());
        if(!a||!b)continue;
        const i=a*11+b;
        faces.push(i-12,i-1,i,i,i-11,i-12);
      }
      const g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));
      g.setIndex(k?faces.reverse():faces);
      g.computeVertexNormals();place(g,k?oxide:copper);
    }
    const profile=[];
    for(let i=0;i<9;i++)profile.push([i/9,-.5]);
    for(let i=0;i<10;i++)profile.push([1,i/10-.5]);
    for(let i=9;i>0;i--)profile.push([i/9,.5]);
    for(let i=10;i>=0;i--)profile.push([0,i/10-.5]);
    const wall=[];
    for(let j=1;j<profile.length;j++){
      const q=profile[j-1],t=profile[j];
      for(const v of [vane(...q),vane(...q,1),vane(...t,1),vane(...t,1),vane(...t),vane(...q)])wall.push(...v.toArray());
    }
    const shell=new THREE.BufferGeometry();
    shell.setAttribute('position',new THREE.Float32BufferAttribute(wall,3));shell.computeVertexNormals();place(shell,oxide);
    tube(Array.from({length:10},(_,i)=>vane(i/9,.493,.43)),.0115,bronze,10,6);
    const spar=Array.from({length:5},(_,i)=>vane(i*.095,0));
    tube(spar,.027,oxide,5,7);
    for(const t of [.159,.27]){
      const p=vane(t,0);
      rod(p,p.clone().add(V(0,0,.035)),.0155,brass,6);
    }
  }
  // Spindle housing, removable nose plate and machined locknut.
  disk(-.469,.187,.117,dark,32);
  disk(-.078,.173,.231,paint,48,.214);
  disk(.166,.193,.235,edge,48,.226);
  disk(.191,.231,.179,dark,40,.141);
  ring(.174,.195,.012,bronze,36);
  for(let i=0;i<8;i++)bolt(.198,tau*i/8,.192,1,brass,.015);
  disk(.226,.256,.118,brass,32,.103);
  disk(.253,.283,.086,bronze,6);
  disk(.281,.292,.058,brass,24,.05);

  // A dished wire guard bows away from the impeller.
  for(let i=0;i<8;i++){
    const a=tau*i/8;
    tube([[.251,.458],[.516,.447],[.803,.423],[.91,.397]].map(([r,z])=>at(r,a,z)),.0115,dark,6,7);
    rod(at(.901,a,.36),at(.901,a,.419),.022,bronze,8);
  }
  for(const [r,z] of [[.257,.458],[.513,.447],[.746,.43]])ring(r,z,.012,dark);

  // Back spider holds the bearing; a crowned flat-belt pulley sits outside.
  for(let j=0;j<4;j++){
    const a=tau*(j+.5)/4;
    place(new RoundedBoxGeometry(.858,.11,.096,1,.013).rotateZ(a),edge,at(.496,a,-.315));
    bolt(.84,a,-.363,-1,metal,.024);
  }
  disk(-.41,-.25,.181,paint,32);
  ring(.16,-.405,.016,metal,28);
  disk(-.61,-.396,.077,metal,24);
  disk(-.657,-.46,.114,oxide,24);
  spin([[.294,-.642],[.343,-.642],[.352,-.626],[.361,-.559],[.352,-.487],[.343,-.47],
    [.294,-.47],[.294,-.642]],dark,40);
  ring(.332,-.643,.014,oxide,38);
  for(let i=0;i<6;i++){
    const a=tau*i/6;
    place(new RoundedBoxGeometry(.236,.049,.071,1,.009).rotateZ(a),oxide,at(.206,a,-.562));
  }
  disk(-.682,-.646,.069,brass,6);
  // Sight-feed oiler on top of the rear bearing.
  rod(V(0,Y+.15,-.371),V(0,Y+.258,-.371),.03,bronze);
  rod(V(0,Y+.247,-.371),V(0,Y+.34,-.371),.042,brass,12,.05);
  rod(V(0,Y+.336,-.371),V(0,Y+.352,-.371),.056,bronze);

  // Four cast webs with cored openings and integral floor shoes.
  const web=new THREE.Shape();
  web.moveTo(.46,.101);web.lineTo(.72,.56);web.lineTo(.9,.798);web.lineTo(.974,.798);
  web.quadraticCurveTo(.91,.401,1.03,.101);web.closePath();
  const opening=new THREE.Path();
  opening.moveTo(.675,.224);opening.lineTo(.84,.488);opening.quadraticCurveTo(.866,.513,.866,.449);
  opening.lineTo(.893,.232);opening.quadraticCurveTo(.9,.192,.847,.19);
  opening.lineTo(.699,.19);opening.quadraticCurveTo(.656,.196,.675,.224);
  web.holes.push(opening);
  for(const s of [-1,1]){
    box(s*.752,.055,0,.725,.11,1.064,.021,dark);
    box(s*.75,.107,0,.648,.045,.843,.013,paint);
    box(s*.781,.286,0,.071,.357,.626,.013,paint);
    for(const sign of [-1,1]){
      const g=new THREE.ExtrudeGeometry(web,{depth:.067,bevelSegments:2,bevelThickness:.011,bevelSize:.011,curveSegments:4});
      if(s===-1)g.rotateY(Math.PI);
      place(g,paint,V(0,0,.282*sign-s*.0335));
      for(const x of [.503,1.013]){
        rod(V(s*x,.106,sign*.451),V(s*x,.121,sign*.451),.048,metal,10);
        rod(V(s*x,.119,sign*.451),V(s*x,.156,sign*.451),.036,bronze,6);
      }
    }
    // Forged lifting lugs tied into the casing at the crown.
    const a=Math.PI/2+s*.387;
    const p=at(.997,a,0);
    place(new THREE.TorusGeometry(.071,.023,8,18),dark,p);
    place(new RoundedBoxGeometry(.17,.083,.152,1,.018).rotateZ(s*.387),edge,at(.971,a,0));
  }

  // Batch like finishes. The tint is continuous across adjoining triangles.
  for(const [m,list] of batches){
    const g=mergeGeometries(list.map(piece=>{
      const part=piece.index?piece.toNonIndexed():piece;
      part.deleteAttribute('uv');return part;
    }));
    const p=g.attributes.position,col=[];
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      const a=.047*Math.cos(x*12+y*7-z*14)+.036*Math.sin(30*y-23*x+z*14);
      const b=.024*Math.sin(85*x-64*y+57*z);
      const shade=.96+a+b;
      col.push(shade+b,shade,shade-b);
    }
    g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
    const mesh=new THREE.Mesh(g,m);mesh.name=m.name;root.add(mesh);
  }
  return root;
}
