import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.39, .52, 1];

// Transfer-printed ironstone. A trailing stem and a spray of cornflowers
// repeat at different spacings on the ewer and the shallow washing bowl.
function transfer(jug) {
  if (typeof document==='undefined') return null;
  const c=document.createElement('canvas');
  c.width=jug?1024:1536; c.height=jug?512:256;
  const ctx=c.getContext('2d'),w=c.width,h=c.height;
  const navy='#1a4278', blue='#3264a2', faded='#80a8c5', ochre='#cc994d';
  ctx.fillStyle='#fffefa'; ctx.fillRect(0,0,w,h);
  const bands=jug?[[.045,.014,navy],[.102,.009,blue],[.185,.008,ochre],[.204,.013,navy],
      [.706,.008,navy],[.727,.029,blue],[.761,.006,ochre],[.895,.012,navy],[.926,.008,ochre]]:
    [[.06,.024,navy],[.123,.009,ochre],[.21,.022,blue],[.78,.019,navy],[.824,.058,blue],[.904,.012,ochre]];
  for(const [y,d,color] of bands){
    ctx.fillStyle=color; ctx.fillRect(0,h*(1-y-d),w,h*d);
  }
  const repeat=jug?5:12;
  for(let k=0;k<repeat;k++){
    ctx.save();
    ctx.translate(w*(k+.5)/repeat,h*(jug?.56:.50));
    ctx.scale(w/repeat/150,h/(jug?380:265));
    function petal(x,y,angle,len,width,color) {
      ctx.save(); ctx.translate(x,y);ctx.rotate(angle);
      ctx.beginPath();ctx.moveTo(0,0);
      ctx.bezierCurveTo(-width,-len*.32,-width*.52,-len*.88,0,-len);
      ctx.bezierCurveTo(width*.78,-len*.73,width*.7,-len*.18,0,0);
      ctx.fillStyle=color;ctx.fill();ctx.restore();
    }
    ctx.lineCap='round'; ctx.lineWidth=3.3;
    for(const sign of [-1,1]){
      ctx.save();ctx.scale(sign,1);
      ctx.strokeStyle=blue;
      ctx.beginPath();ctx.moveTo(0,52);ctx.bezierCurveTo(29,21,38,35,54,-8);ctx.stroke();
      petal(22,34,.17,31,11,navy);
      petal(20,35,1.89,37,12,blue);
      petal(40,18,.12,29,9,faded);
      petal(40,18,1.46,26,8,navy);
      petal(51,-6,.69,22,9,blue);
      petal(53,-7,-.17,21,8,navy);
      ctx.restore();
    }
    ctx.strokeStyle=navy;ctx.beginPath();ctx.moveTo(0,55);ctx.lineTo(0,-11);ctx.stroke();
    for(let p=0;p<8;p++)petal(0,-19,p*Math.PI*.25,31,13,p%2?blue:navy);
    for(let p=0;p<6;p++)petal(0,-19,p*Math.PI/3+.2,14,6,faded);
    ctx.beginPath();ctx.arc(0,-19,5,0,2*Math.PI);ctx.fillStyle=ochre;ctx.fill();
    ctx.restore();
  }
  const tex=new THREE.CanvasTexture(c);
  tex.colorSpace=THREE.SRGBColorSpace;
  tex.wrapS=THREE.RepeatWrapping;
  tex.anisotropy=4;
  return tex;
}

function sawnOak() {
  if(typeof document==='undefined')return null;
  const c=document.createElement('canvas');
  c.width=512;c.height=256;
  const ctx=c.getContext('2d');
  ctx.fillStyle='#f7ead7';ctx.fillRect(0,0,c.width,c.height);
  for(let i=0;i<155;i++){
    const f=i*17.125;
    ctx.lineWidth=.45+1.4*(1+Math.sin(f));
    ctx.strokeStyle=i%4===1?'rgba(255,255,229,.38)':'rgba(88,33,15,.085)';
    ctx.beginPath();
    for(let x=0;x<=512;x+=8){
      const u=x*Math.PI/256;
      const y=-8+1.77*i+1.3*Math.cos(f)+4*Math.sin(u+i*.17)+2*Math.sin(2*u+i*.12)
        +Math.sin(5*u+f)*.7+3*Math.cos(3*u+i*.31);
      ctx.lineTo(x,y);
    }
    ctx.stroke();
  }
  const t=new THREE.CanvasTexture(c);
  t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;
  t.anisotropy=4;
  return t;
}

export function createProp(){
  const model=new THREE.Group();
  model.name='Cornflower ewer and basin on an oak washstand';
  const V=(x,y,z)=>new THREE.Vector3(x,y,z), tau=Math.PI*2;
  const batches=new Map();
  const material=(name,color,roughness,metalness=0,map=null)=>new THREE.MeshStandardMaterial({name,color,roughness,metalness,map});
  const grain=sawnOak();
  const oak=material('Oiled quarter-sawn oak',0x925732,.46,0,grain);
  const light=material('Amber oak raised panels',0xc47e46,.4,0,grain);
  const dark=material('Smoked oak mouldings',0x673925,.48,0,grain);
  const brass=material('Aged brass drop handles',0xd89841,.28,.74);
  const gilt=material('Bright brass wear',0xf2be62,.31,.64);
  const joint=material('Dark drawer recess',0x492e22,.61);
  const glaze=material('Pale glazed ironstone',0xddd9c7,.24);
  const blue=material('Cobalt slip edging',0x1c497a,.23);
  const inside=material('Cool white basin glaze',0x9cb3ba,.29);
  const print=material('Cornflower wash bowl transfer',0xdcdad0,.26,0,transfer(false));
  const pitcher=material('Cornflower water jug transfer',0xeae4d9,.24,0,transfer(true));
  const linen=material('Pressed natural linen',0xe6d9b6,.88);
  const cloth=material('Folded sea green towelling',0x4b8881,.9);
  const stripe=material('Twilled indigo selvedge',0x254f61,.86);
  function add(g,m,at){
    if(at)g.translate(at.x,at.y,at.z);
    if(!m.map)g.deleteAttribute('uv');
    if(!batches.has(m))batches.set(m,[]);
    batches.get(m).push(g.index?g.toNonIndexed():g);
  }
  // Planar timber coordinates keep the grain at the same scale across boards.
  function woodUV(g,along='x'){
    const a=g.attributes.position,n=g.attributes.normal,uv=[];
    for(let i=0;i<a.count;i++){
      const x=a.getX(i),y=a.getY(i),z=a.getZ(i);
      const top=Math.abs(n.getY(i))>.6;
      uv.push((along==='y'?y:along==='z'?z:x)*1.4+.29,
        (top?(along==='z'?x:z):along==='y'?x+z:y)*3.4+.48);
    }
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    return g;
  }
  function board(m,x,y,z,w,h,d,r=.004,dir='x'){
    const g=new RoundedBoxGeometry(w,h,d,1,r);
    if(m.map===grain&&grain)woodUV(g,dir);
    add(g,m,V(x,y,z));
  }
  function turn(m,x,y,z,profile,segments=18,axis){
    const g=new THREE.LatheGeometry(profile.map(([h,r])=>new THREE.Vector2(r,h)),segments);
    if(m.map===grain&&grain)woodUV(g,'y');
    if(axis)g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),axis));
    add(g,m,V(x,y,z));
  }
  function arc(m,pts,r,steps=16,sides=8){
    const g=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),steps,r,sides);
    if(m.map===grain&&grain)woodUV(g);
    add(g,m);
  }
  function bead(m,x,y,z,a,b=a,d=a){
    add(new THREE.SphereGeometry(1,12,8).scale(a,b,d),m,V(x,y,z));
  }
  function crest(s,z,depth,m){
    const g=new THREE.ExtrudeGeometry(s,{depth,curveSegments:10,bevelSegments:2,bevelThickness:.003,bevelSize:.003});
    add(woodUV(g),m,V(0,0,z));
  }

  // Pairs of turned baluster legs with square blocks at the shelf joints.
  for(const x of [-.343,.343])for(const z of [-.181,.181]){
    turn(dark,x,0,z,[[0,0],[0,.026],[.006,.029],[.016,.029],[.021,.025],[.024,.023]]);
    turn(oak,x,0,z,[[.019,.023],[.025,.029],[.038,.034],[.053,.031],[.067,.022],[.084,.021],
      [.091,.025],[.1,.027],[.103,.029],[.108,.031]]);
    board(oak,x,.139,z,.062,.072,.062,.006,'y');
    turn(oak,x,0,z,[[.168,.028],[.18,.029],[.184,.023],[.19,.021],[.209,.019],
      [.32,.024],[.403,.031],[.426,.037],[.441,.039],[.454,.037],[.473,.027],
      [.495,.021],[.524,.024],[.536,.031],[.544,.031],[.55,.027],[.556,.028]]);
    for(const [y,r] of [[.18,.03],[.401,.034],[.49,.025],[.545,.034]]){
      turn(light,x,y,z,[[-.004,r-.006],[-.002,r],[.002,r],[.005,r-.006]]);
    }
    board(oak,x,.623,z,.069,.15,.069,.005,'y');
    board(light,x,.56,z,.077,.017,.077);
    board(dark,x,.692,z,.078,.018,.078);
  }
  board(oak,0,.14,0,.642,.028,.419,.007);
  board(dark,0,.129,0,.638,.018,.421,.005);
  for (const x of [-.342,.342]){
    board(oak,x,.139,0,.059,.03,.302,.006,'z');
    board(oak,x,.627,0,.04,.126,.318,.007,'z');
    board(dark,x,.565,0,.054,.015,.312,.004,'z');
    board(light,x*1.056,.63,0,.012,.086,.274,.005,'z');
  }
  board(oak,0,.625,-.178,.63,.137,.044);
  board(joint,0,.623,.177,.63,.132,.052);
  board(oak,0,.62,.203,.61,.118,.026,.007);
  board(dark,0,.621,.216,.578,.092,.01);
  board(light,0,.621,.222,.569,.084,.014,.006);
  board(oak,0,.621,.228,.532,.065,.009,.004);
  const cut=new THREE.Shape();
  cut.moveTo(-.317,.568);cut.lineTo(-.317,.502);
  cut.bezierCurveTo(-.287,.493,-.272,.543,-.229,.537);
  cut.bezierCurveTo(-.105,.521,-.103,.563,0,.533);
  cut.bezierCurveTo(.103,.563,.105,.521,.229,.537);
  cut.bezierCurveTo(.272,.543,.287,.493,.317,.502);cut.lineTo(.317,.568);cut.closePath();
  crest(cut,.17,.027,oak);
  board(dark,0,.561,.19,.634,.015,.04);
  const front=V(0,0,1);
  for(const x of [-.168,.168]){
    for(const sign of [-1,1]){
      const a=x+.044*sign;
      turn(brass,a,.632,.232,[[0,0],[0,.016],[.004,.017],[.007,.013],[.008,.007],[.018,.006]],16,front);
      bead(gilt,a,.632,.25,.009);
    }
    arc(brass,[V(x-.044,.632,.25),V(x-.042,.615,.257),V(x-.026,.605,.263),V(x,.602,.267),
      V(x+.026,.605,.263),V(x+.042,.615,.257),V(x+.044,.632,.25)],.005,16);
  }
  turn(brass,0,.622,.232,[[0,.012],[.002,.013],[.005,.011],[.005,0]],16,front);
  bead(joint,0,.623,.237,.0035,.005,.001);

  // The washstand has a solid board top with a double bullnose and a shaped splash rail.
  board(dark,0,.707,0,.785,.024,.468,.009);
  board(light,0,.721,0,.819,.021,.491,.009);
  board(oak,0,.739,0,.826,.031,.498,.011);
  const back=new THREE.Shape();
  back.moveTo(-.389,.75);back.lineTo(-.389,.806);
  back.bezierCurveTo(-.305,.793,-.329,.864,-.203,.858);
  back.bezierCurveTo(-.122,.857,-.129,.919,0,.919);
  back.bezierCurveTo(.129,.919,.122,.857,.203,.858);
  back.bezierCurveTo(.329,.864,.305,.793,.389,.806);
  back.lineTo(.389,.75);back.closePath();
  crest(back,-.239,.026,oak);
  arc(light,back.getPoints(10).slice(1,-2).map(p=>V(p.x,p.y,-.225)),.009,44);
  board(dark,0,.767,-.202,.781,.024,.029,.008);
  for(const x of [-.386,.386]){
    turn(light,x,.752,-.226,[[0,.019],[.014,.019],[.018,.014],[.055,.014],[.065,.019],[.07,.014],[.074,.01]]);
    bead(oak,x,.837,-.226,.018,.021,.018);
  }
  // Folded hand towels on the lower shelf.
  for(let i=0;i<3;i++){
    const m=i===1?linen:cloth, x=-.094+i*.008,y=.176+.043*i,z=.031-i*.007;
    const w=.329-i*.012, d=.245-i*.009;
    board(m,x,y-.009,z,w,.028,d,.012);
    board(m,x,y+.01,z-.002,w-.005,.024,d-.004,.012);
    for(const u of [-1,1]){
      for(const t of [.036,.05]){
        board(i===1?stripe:linen,x+u*(w/2-t),y+.001,z-.001,t<.04?.008:.004,.044,d+.001,.002);
      }
    }
  }

  // Closed ceramic sections. Station rows carry height, radius, flute depth,
  // and lip deformation. The pour lip of the water jug faces the bowl.
  const top=.7545;
  function vessel(m,jug,profile){
    const n=64, pos=[],uv=[],f=[];
    for(let j=0;j<profile.length;j++){
      const [y,r,grooves=0,lip=0]=profile[j];
      for(let i=0;i<=n;i++){
        const t=tau*i/n,cs=Math.cos(t),sn=Math.sin(t);
        const spout=Math.pow(Math.max(0,-cs),10)*lip;
        const radius=r*(1+grooves*Math.cos(16*t))+spout*.042;
        const h=y+spout*.034+lip*.007*cs;
        pos.push((jug?.189:-.141)+cs*radius,top+h,(jug?.002:.017)+sn*radius);
        uv.push(i/n,y/(jug?.303:.134));
        if(i<n&&j){
          const a=(j-1)*(n+1)+i,b=a+n+1;
          f.push(a,b,a+1,a+1,b,b+1);
        }
      }
    }
    const g=new THREE.BufferGeometry();
    g.setIndex(f);
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.computeVertexNormals();
    const normals=g.attributes.normal;
    for(let j=0;j<profile.length;j++){
      const a=j*(n+1),b=a+n;
      const v=V().fromBufferAttribute(normals,a).add(V().fromBufferAttribute(normals,b)).normalize();
      for(const i of [a,b]) normals.setXYZ(i,v.x,v.y,v.z);
    }
    add(g,m);
  }
  vessel(blue,false,[[0,.0001],[0,.093],[.004,.099]]);
  vessel(print,false,[[.004,.099],[.012,.102],[.016,.1],[.021,.11],
    [.028,.13,.005],[.04,.151,.008],[.058,.167,.009],[.088,.183,.006],[.108,.193],
    [.121,.201],[.124,.207],[.127,.21]]);
  vessel(blue,false,[[.127,.21],[.131,.211],[.135,.209],[.136,.202],[.134,.197]]);
  vessel(glaze,false,[[.134,.197],[.131,.192],[.124,.188],[.118,.185]]);
  vessel(blue,false,[[.118,.185],[.115,.183]]);
  vessel(inside,false,[[.115,.183],[.079,.165],[.062,.152],[.045,.131],[.035,.103],[.032,.082],[.032,.0001]]);
  vessel(blue,true,[[0,.0001],[0,.067],[.006,.073]]);
  vessel(pitcher,true,[[.006,.073],[.012,.074],[.019,.068],[.025,.064],
    [.037,.074,.006],[.059,.095,.009],[.082,.106,.014],[.119,.113,.016],[.152,.109,.013],
    [.175,.099,.01],[.199,.08,.006],[.216,.064],[.233,.057],[.251,.056,0,.14],
    [.27,.062,0,.42],[.287,.076,0,.78],[.295,.081,0,1]]);
  vessel(blue,true,[[.295,.081,0,1],[.3,.082,0,1],[.304,.078,0,1],[.302,.073,0,1]]);
  vessel(inside,true,[[.302,.073,0,1],[.29,.068,0,.8],[.265,.052,0,.37],[.249,.048,0,.13],
    [.229,.05],[.211,.06],[.18,.085],[.145,.099],[.113,.104],[.077,.095],[.04,.067],[.034,.0001]]);
  const handle=[[.243,.244],[.282,.27],[.322,.274],[.347,.248],[.343,.208],
    [.316,.173],[.3,.146],[.302,.13],[.311,.123]].map(([x,y])=>V(x,top+y,.002));
  arc(glaze,handle,.0155,28,12);
  arc(blue,handle.map(v=>v.clone().add(V(0,0,.0145))),.0034,28,6);
  arc(blue,handle.map(v=>v.clone().add(V(0,0,-.0145))),.0034,28,6);
  bead(glaze,.249,top+.245,.002,.016,.022,.021);
  bead(blue,.308,top+.126,.002,.015,.018,.016);
  for(const [m,gs] of batches){
    const mesh=new THREE.Mesh(mergeGeometries(gs),m);mesh.name=m.name;model.add(mesh);
  }
  return model;
}
