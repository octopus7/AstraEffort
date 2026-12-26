import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.54,.83,1];

export function createProp(){
  const root=new THREE.Group(), batches=new Map(), tau=Math.PI*2;
  root.name='Colliery wash trough | two stations';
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

  const iron=finish('Graphite cast legs',0x354950,.46,.53),
    jade=finish('Bottle green enamel',0x32625c,.25,.34),
    lip=finish('Cobalt rolled rim',0x344f60,.31,.31),
    cream=finish('Bone white vitreous enamel',0xd8d1b9,.11,.36),
    stain=finish('Coal washed porcelain',0xb7af98,.1,.58),
    steel=finish('Scoured nickel',0x99a39c,.72,.4),
    lead=finish('Dull waste pipe',0x657379,.54,.57),
    copper=finish('Oxidized copper pipe',0xae6946,.68,.42),
    brass=finish('Polished tap brass',0xd39a51,.72,.35),
    bronze=finish('Aged gunmetal',0x90603c,.64,.45),
    soot=finish('Drain perforations',0x273439,.2,.72),
    red=finish('Oxide red cotton',0xa64231,.03,.95),
    yarn=finish('Ivory towel stripe',0xe4bb81,.02,.92),
    darkYarn=finish('Woven border',0x722e27,.03,.97),
    soap=finish('Yellow carbolic soap',0xe9ab55,.03,.49),
    wood=finish('Wet beech',0xa76637,.02,.59),
    grain=finish('Pale oak',0xc38a4f,.04,.7),
    hair=finish('Scrub brush fibre',0xa87d4c,.04,.93);
  function collar(x,y,z,h,r,m,n=16,r2=r){
    rod(V(x,y-h*.5,z),V(x,y+h*.5,z),r,m,n,r2);
  }
  function bead(p,r,m){
    place(new THREE.SphereGeometry(r,10,7),m,p);
  }
  function washer(x,y,z,r,t,m,n=28){
    place(new THREE.TorusGeometry(r,t,6,n).rotateX(Math.PI/2),m,V(x,y,z));
  }
  // A single cast trough. The inner and outer walls share the same rolled return.
  function outline(w,d,r,y){
    const pts=[];
    for(let j=0;j<4;j++){
      const x=j===0||j===3?1:-1,z=j<2?1:-1;
      for(let k=0;k<=5;k++){
        const a=(j+k/5)*tau/4;
        pts.push(V((w-r)*x+r*Math.cos(a),y,(d-r)*z+r*Math.sin(a)));
      }
      const from=pts[pts.length-1],to=from.clone();
      if(j%2===0)to.x*=-1;else to.z*=-1;
      const n=j%2===0?15:4;
      for(let k=1;k<n;k++)pts.push(from.clone().lerp(to,k/n));
    }
    return pts;
  }
  const profile=[
    [.677,.164,.083,.593],[.732,.199,.093,.601],[.758,.225,.105,.633],
    [.802,.273,.121,.803],[.804,.275,.122,.813],[.811,.283,.127,.84],
    [.837,.302,.14,.842],[.845,.31,.147,.849],[.845,.31,.148,.866],
    [.834,.301,.14,.875],[.797,.265,.121,.875],[.784,.254,.116,.865],
    [.781,.25,.116,.844],[.741,.211,.094,.688],[.725,.193,.091,.655],
    [.693,.16,.077,.638],[.622,.125,.068,.631],[.467,.109,.063,.629],
    [.274,.09,.055,.625],[.112,.071,.041,.622],[.06,.06,.056,.621]
  ];
  const waste=-.068;
  const loops=profile.map(p=>{
    const shift=waste*THREE.MathUtils.clamp((.16-p[1])/.1,0,1);
    return outline(...p).map(v=>v.add(V(0,0,shift)));
  });
  function loft(first,last,m){
    const coords=[],faces=[],n=loops[first].length;
    for(let j=first;j<=last;j++){
      for(let i=0;i<n;i++){
        coords.push(...loops[j][i].toArray());
        if(j===last)continue;
        const a=(j-first)*n+i,b=(j-first)*n+(i+1)%n;
        faces.push(a,a+n,b+n,b+n,b,a);
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(coords,3));
    g.setIndex(faces);g.computeVertexNormals();place(g,m);
  }
  loft(0,3,jade);loft(3,4,cream);loft(4,5,jade);
  loft(5,9,lip);loft(9,15,cream);loft(15,20,stain);
  box(0,.604,0,1.369,.026,.344,.013,jade);

  // Fitted drain basket, gasket and holes.
  collar(0,.622,waste,.009,.069,bronze,32);
  washer(0,.628,waste,.056,.008,steel);
  collar(0,.627,waste,.005,.05,lead,28);
  for(let j=0;j<9;j++)collar(.035*Math.sin(tau*j/9),.631,waste+.035*Math.cos(tau*j/9),.004,.008,soot,8);
  collar(0,.633,waste,.005,.013,steel,6);

  // Matching cast end frames with a high arch over the drainpipe.
  const frame=new THREE.Shape();
  frame.moveTo(-.271,.044);frame.lineTo(-.17,.044);
  frame.bezierCurveTo(-.196,.191,-.147,.388,0,.398);
  frame.bezierCurveTo(.147,.388,.196,.191,.17,.044);
  frame.lineTo(.271,.044);frame.bezierCurveTo(.209,.26,.199,.434,.261,.571);
  frame.lineTo(-.261,.571);frame.bezierCurveTo(-.199,.434,-.209,.26,-.271,.044);
  for(const d of [-.147,0,.147]){
    const hole=new THREE.Path();
    hole.absellipse(d,.485,d===0?.051:.035,d===0?.048:.038,0,tau,true);
    frame.holes.push(hole);
  }
  for(const side of [-1,1]){
    const x=side*.61;
    const g=new THREE.ExtrudeGeometry(frame,{depth:.054,curveSegments:12,bevelThickness:.009,bevelSize:.008,bevelSegments:2});
    g.translate(0,0,-.027);g.rotateY(-Math.PI/2);
    place(g,iron,V(x,0,0));
    box(x,.57,0,.141,.061,.534,.016,iron);
    box(x,.603,0,.117,.02,.443,.007,bronze);
    for(const sign of [-1,1]){
      box(x,.027,.223*sign,.154,.054,.157,.012,iron);
      box(x,.058,.221*sign,.104,.035,.126,.008,jade);
      for(const dx of [-.058,.058])collar(x+dx,.059,.221*sign,.02,.014,steel,6);
      const p=V(x+.036*side,0,0);
      tube([[.219,.061],[.196,.177],[.178,.296],[.151,.384],[.083,.43]].map(([z,y])=>
         V(p.x,y,sign*z)),.011,jade,10,6);
      collar(x,.572,.23*sign,.072,.022,bronze,6);
    }
    place(new THREE.TorusGeometry(.06,.009,6,24).rotateY(Math.PI/2),jade,V(x+.036*side,.485,0));
    rod(V(x,.275,-.186),V(x+.058*side,.275,-.186),.028,bronze,6);
  }
  rod(V(-.646,.275,-.186),V(.646,.275,-.186),.019,iron);
  for(const side of [-1,1]){
    const x=side*.61;
    rod(V(x-.049,.275,-.186),V(x+.049,.275,-.186),.032,iron);
  }
  // Lead trap and the floor socket.
  collar(0,.574,waste,.058,.081,iron,24,.106);
  tube([[.567,waste],[.415,waste],[.34,-.074],[.313,-.119],[.332,-.166],[.404,-.199],
    [.417,-.252],[.382,-.304],[.282,-.314],[.042,-.314]].map(([y,z])=>V(0,y,z)),.041,lead,27,12);
  for(const [y,z] of [[.53,waste],[.393,waste],[.265,-.314],[.069,-.314]]){
    collar(0,y,z,.047,.053,bronze,10);
    washer(0,y+.022,z,.05,.005,steel,16);
  }
  collar(0,.023,-.314,.046,.093,iron);
  // Common feed pipe and clipped branch manifold.
  const back=-.33;
  collar(-.431,.02,back,.04,.065,iron);
  collar(-.431,.498,back,.941,.024,copper);
  for(const y of [.077,.516,.846])collar(-.431,y,back,.06,.034,bronze,10);
  rod(V(-.45,.947,back),V(.45,.947,back),.024,copper,16);
  for(const side of [-1,1]){
    const x=side*.431;
    box(x,.81,-.313,.095,.074,.094,.015,iron);
    collar(x,.921,back,.213,.027,copper);
    collar(x,.948,back,.087,.041,bronze,12);
    rod(V(x-.041,.948,back),V(x+.041,.948,back),.032,brass,12);
    collar(x,.85,back,.026,.046,brass);
    // Pillar taps with cranked spouts, cross handles and ceramic indices.
    collar(x,1.046,back,.097,.048,brass,16,.052);
    collar(x,1.102,back,.032,.054,bronze,8);
    collar(x,1.138,back,.055,.021,brass);
    collar(x,1.167,back,.036,.031,bronze);
    collar(x,1.191,back,.017,.027,cream);
    for(let i=0;i<4;i++){
      const a=i*tau/4+.26*side;
      const p=V(x+.076*Math.cos(a),1.168,back+.076*Math.sin(a));
      rod(V(x,1.168,back),p,.011,brass,8,.014);
      bead(p,.019,brass);
    }
    const pts=[[-.326,1.045],[-.235,1.063],[-.139,1.079],[-.074,1.071],[-.038,1.043],[-.028,1.003]];
    tube(pts.map(([z,y])=>V(x,y,z)),.024,brass,15,12);
    rod(V(x,1.045,-.3),V(x,1.054,-.252),.032,bronze);
    collar(x,1.003,-.028,.031,.028,bronze);
    collar(x,.983,-.028,.016,.033,brass);
    collar(x,.974,-.028,.003,.022,soot);
  }

  // Wooden soap rest spans the rim and lifts out as one piece.
  for(const z of [-.253,.253])box(.678,.887,z,.183,.028,.047,.007,bronze);
  for(let i=0;i<4;i++){
    const x=.61+.046*i;
    box(x,.907,0,.04,.028,.596,.008,i%2?grain:wood);
    for(const z of [-.26,.26])collar(x,.922,z,.004,.006,bronze,8);
  }
  box(.675,.95,-.132,.129,.059,.156,.027,soap);
  box(.675,.977,-.132,.099,.011,.123,.005,soap);
  box(.676,.978,.124,.121,.044,.188,.019,wood);
  box(.676,.997,.124,.103,.023,.17,.011,grain);
  for(let i=0;i<4;i++){
    box(.634+.028*i,.939,.124,.027,.039,.171,.007,hair);
  }

  // A rolled towel rail and a striped work towel, folded over both sides.
  for(const x of [-.622,.622]){
    rod(V(x,.753,.241),V(x,.753,.356),.021,bronze);
    rod(V(x,.753,.247),V(x,.753,.281),.044,brass,16);
    bead(V(x,.753,.351),.031,brass);
  }
  rod(V(-.623,.753,.35),V(.623,.753,.35),.015,brass,16);
  const cloth=new THREE.CatmullRomCurve3([[.526,.314],[.665,.324],[.741,.322],[.768,.327],[.779,.353],
    [.769,.376],[.74,.381],[.597,.389],[.412,.399]].map(([y,z])=>V(0,y,z)));
  const pt=(u,t)=>{
    const a=cloth.getPointAt(t),fall=THREE.MathUtils.smoothstep(t,.46,1);
    const fold=Math.sin(17*u+2*t)+.47*Math.sin(u*28-t*6);
    return V(-.37+(u-.5)*.318+.014*Math.sin(t*7+u*2),a.y+fall*(.013*Math.cos(u*7)+.024*u)+.004*fold,
      a.z+(.005+fall*.012)*fold);
  };
  const lines=[0,.04,.068,.084,.105,.119,.18,.257,.297,.324,.339,.355,.373,.391,.405,.424,.438,.46,.49,.518,.57,.652,.741,.796,.81,.834,.891,.908,.926,.953,.978,1];
  for(const m of [red,darkYarn,yarn]){
    const p=[],idx=[];
    for(let j=0;j<lines.length;j++)for(let i=0;i<=24;i++){
      p.push(...pt(i/24,lines[j]).toArray());
      if(!j||!i)continue;
      const mat=([3,5,24,26,28].includes(j)||i===2||i===23)?yarn:([25,27,30].includes(j)?darkYarn:red);
      if(mat!==m)continue;
      const a=j*25+i;
      idx.push(a-26,a-25,a,a,a-1,a-26);
    }
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    g.setIndex(idx);g.computeVertexNormals();m.side=THREE.DoubleSide;place(g,m);
  }
  for(const u of [0,1])tube(lines.map(t=>pt(u,t)),.0025,darkYarn,24,6);
  tube(Array.from({length:17},(_,i)=>pt(i/16,1)),.0035,yarn,20,6);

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
      const dirt=m===stain?.38*Math.exp(-7*Math.abs(x))+.17*Math.abs(Math.sin(20*x+43*z)):
        m===cream?Math.max(0,.798-y)*2.07*(.77+.25*Math.sin(x*47+z*23)):0;
      const shade=.96+a+b-dirt;
      col.push(shade+b,shade,shade-b);
    }
    g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
    const mesh=new THREE.Mesh(g,m);mesh.name=m.name;root.add(mesh);
  }
  return root;
}
