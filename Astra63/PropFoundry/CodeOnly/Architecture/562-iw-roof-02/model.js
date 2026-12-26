import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Single northlight factory bay. Snap at 4 m intervals on X and Z.
// The two roof pitches are 30° and 75°. In the YZ section the setting-out
// triangle runs from (0,+2) through (2,2-2√3) to (0,-2). Street is +Z.
export const view=[1.29,1.09,-1];

export function createProp(){
  const bay=new THREE.Group(), parts=new Map(),pi=Math.PI;
  bay.name='Northlight factory roof bay';
  const material=(name,color,metalness=.35,roughness=.55,map=null)=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness,map});
  let seed=562;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function finish(glass){
    if(typeof document==='undefined')return null;
    const c=document.createElement('canvas');c.width=768;c.height=1024;
    const g=c.getContext('2d'),f=g.createLinearGradient(0,0,0,c.height);
    const colors=glass?['#95aaa0','#f3f7f1','#dae9e2','#b8d5d1','#8aaca8']:
      ['#959c9a','#d6d6ce','#f4eddc','#e4e4df','#9b9690'];
    [0,.11,.45,.9,1].forEach((v,i)=>f.addColorStop(v,colors[i]));
    g.fillStyle=f;g.fillRect(0,0,768,1024);
    for(let j=0;j<870;j++){
      const x=random()*768,y=random()*1100-108,h=18+390*random()**3;
      const bright=random()<.41;
      g.fillStyle=bright?'rgba(255,251,225,.13)':'rgba(53,68,67,.068)';
      g.fillRect(x,y,.45+random()*1.9,h);
    }
    if(glass){
      // Diamond wire embedded in each sheet of lightly tinted rolled glass.
      g.lineWidth=1.15;g.strokeStyle='rgba(44,81,82,.33)';
      for(let i=-24;i<46;i++)for(const sign of [-1,1]){
        g.beginPath();g.moveTo(i*48,0);g.lineTo(i*48+sign*1024,1024);g.stroke();
      }
      for(const x of [104,219,525]){
        g.beginPath();g.moveTo(x,0);g.lineTo(x+70,0);
        g.lineTo(x-420,1024);g.lineTo(x-490,1024);
        g.fillStyle='rgba(255,253,228,.17)';g.fill();
      }
    }else{
      for(let i=0;i<160;i++){
        const x=random()*768,y=random()*1024,r=8+75*random();
        const a=g.createRadialGradient(x,y,0,x,y,r);
        a.addColorStop(0,i%2?'rgba(74,83,79,.17)':'rgba(211,255,241,.21)');
        a.addColorStop(1,'rgba(139,135,129,0)');
        g.fillStyle=a;g.fillRect(x-r,y-r,2*r,2*r);
      }
      for(let i=0;i<1180;i++){
        g.fillStyle=i%3?'rgba(64,51,30,.19)':'rgba(245,249,227,.58)';
        g.fillRect(random()*768,random()*1024,random()*3,random()*4);
      }
    }
    const t=new THREE.CanvasTexture(c);t.name=glass?'Rolled wire glass':'Rain aged zinc';
    t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;
  }
  const tin=finish(false),pane=finish(true);
  const green=material('Dark teal truss paint','#255052',.39),
    rib=material('Worn raised casting lips','#4e7977',.39),
    shadow=material('Oil dark steel','#343f42',.56),
    orange=material('Red lead primer','#a45636',.38),
    copper=material('Aged folded copper','#ab6a42',.6),
    nut=material('Oil rubbed yellow metal nuts','#c49050',.59,.42),
    grey=material('Galvanized seam edges','#96a9a9',.64,.45),
    ridge=material('Patinated ridge cowling','#487775',.55),
    oak=material('Oiled pitch pine purlins','#9c5e38',0,.85);
  const zinc=['#768e98','#83969a','#728a92'].map((c,i)=>material('Weathered zinc pan '+(i+1),c,.59,.53,tin));
  const boards=['#b97e4c','#d59863','#c68754'].map((c,i)=>material('Pine sarking '+(i+1),c,.03,.84));
  const glasses=['#97c4c5','#aaccc4','#97bfbe'].map((c,i)=>{
    const m=material('Pale blue wired northlight '+(i+1),c,.16,.24,pane);
    m.transparent=true;m.opacity=.79;m.depthWrite=false;return m;
  });
  function part(m,g){
    if(!parts.has(m))parts.set(m,[]);
    parts.get(m).push(g.index?g.toNonIndexed():g);
  }
  function block(m,x,y,z,w,h,d,b=0,a=0){
    const g=b?new RoundedBoxGeometry(w,h,d,1,b):new THREE.BoxGeometry(w,h,d);
    part(m,g.rotateX(a).translate(x,y,z));
  }
  // Beams in the transverse section. Local Y goes along the beam length.
  function beam(m,x,y,z,Y,Z,w,t,b=0){
    block(m,x,(Y+y)*.5,(Z+z)*.5,w,Math.hypot(Y-y,Z-z),t,b,Math.atan2(Z-z,Y-y));
  }
  function stud(s,x,y,z,r=.016,m=nut){
    part(m,new THREE.CylinderGeometry(r*.87,r,.014,8).rotateZ(-s*pi/2).translate(s*x,y,z));
  }
  function web(s,m,x,points,d){
    const shape=new THREE.Shape(points.map(([y,z])=>new THREE.Vector2(-z,y)));
    shape.closePath();
    part(m,new THREE.ExtrudeGeometry(shape,{depth:d,bevelSize:.003,bevelThickness:.002,bevelSegments:1})
      .rotateY(pi/2).translate(x*s-d*.5,0,0));
  }
  const sin=Math.sin(pi/12),cos=Math.cos(pi/12);
  // Map coordinates along the glass pitch or the long pitch, inset into
  // the section by p. Members wholly within the bay allow flush joins.
  function light(m,x,u,p,w,l,d,b=0){
    block(m,x,cos*u-sin*p,-2+sin*u+cos*p,w,l,d,b,pi/12);
  }
  function slope(m,x,u,p,w,l,d,b=0){
    block(m,x,u*.5-Math.sqrt(.75)*p,2-u*Math.sqrt(.75)-p*.5,w,l,d,b,-pi/3);
  }

  // Seamed roofing pans, ridge flashings, and eave closures.
  for(let j=0;j<8;j++){
    const x=(j-3.5)*.5;
    slope(zinc[j%3],x,2.04,.047,.499,3.81,.025,.004);
    for(const s of [-1,1])slope(shadow,x+s*.242,2.034,.035,.009,3.817,.009);
  }
  for(let i=0;i<=8;i++){
    const x=(i-4)*.496;
    slope(ridge,x,2.018,.024,.022,3.882,.043,.004);
    slope(grey,x,2.025,.006,.03,3.883,.011,.003);
    for(let j=1;j<4;j++)slope(copper,x,j+.038,.005,.032,.064,.01);
  }
  for(let j=0;j<22;j++)slope(boards[j%3],0,.247+j*.170,.075,3.973,.167,.033);
  for(let j=0;j<5;j++){
    const u=j*.805+.50;
    slope(oak,0,u,.14,3.97,.108,.101,.007);
    slope(green,0,u+.029,.198,3.935,.039,.021);
  }
  block(green,0,.054,1.842,4,.108,.122,.006);
  block(rib,0,.026,1.947,4,.052,.106,.006);
  slope(ridge,0,.151,.031,4,.097,.049,.006);
  block(green,0,.086,-1.864,4,.172,.162,.007);
  block(rib,0,.043,-1.969,4,.078,.062,.007);
  light(ridge,0,.126,.021,4,.188,.042,.005);

  // Eight independent lights with a high transom and putty fillets.
  for(let j=0;j<8;j++){
    const x=(j-3.5)*.49;
    for(const [v,h] of [[.803,1.132],[1.694,.532]]){
      light(glasses[(j+(h<1?2:0))%3],x,v,.062,.456,h,.009);
      for(const d of [-1,1])light(rib,x+d*.214,v,.052,.014,h,.018);
    }
    if(j%2===0){
      for(const t of [-.137,.137]){
        light(copper,x+t,1.904,.024,.068,.103,.021,.003);
        light(nut,x+t,1.908,.01,.082,.021,.022,.004);
      }
    }
  }
  for(let j=0;j<9;j++){
    const x=(j-4)*.49;
    light(green,x,1.093,.077,j%4===0?.078:.052,1.852,.114,.005);
    light(rib,x,1.095,.019,j%4===0?.059:.029,1.834,.02,.003);
    for(const u of [.242,1.393,1.923])light(copper,x,u,.015,.065,.039,.022,.003);
  }
  for(const [u,h] of [[.205,.086],[1.395,.057],[1.961,.091]]){
    light(green,0,u,.079,4,h,.136,.006);
    light(rib,0,u,.019,4,h*.35,.03);
  }
  slope(ridge,0,3.899,.032,4,.158,.059,.008);
  light(ridge,0,2.003,.033,4,.119,.064,.007);
  part(grey,new THREE.CylinderGeometry(.034,.034,4,16).rotateZ(pi/2).translate(0,1.966,-1.443));
  for(let j=-1;j<=1;j++){
    const x=1.535*j;
    slope(copper,x,3.893,.008,.051,.172,.014,.003);
    light(copper,x,1.992,.008,.051,.132,.013,.003);
  }

  // Riveted side trusses stay open so that several bays form a single hall.
  for(const s of [-1,1]){
    const x=1.908*s;
    block(green,x,.081,-.062,.132,.124,3.602,.008);
    block(rib,x,.015,-.075,.149,.03,3.635,.004);
    block(rib,x,.145,-.075,.145,.023,3.635,.004);
    beam(green,x,.084,-1.792,1.821,-1.324,.139,.135,.007);
    beam(green,x,.082,1.652,1.821,-1.362,.143,.142,.008);
    beam(rib,s*1.968,.12,1.676,1.865,-1.343,.034,.031,.004);
    beam(rib,s*1.969,.075,-1.858,1.83,-1.385,.033,.034,.004);
    const nodes=[[-1.333,1.767],[-.362,1.21],[.607,.656]];
    for(let k=0;k<nodes.length;k++){
      const [z,y]=nodes[k];
      beam(orange,x,.1,z,y,z,.073,.065,.006);
      beam(copper,x+s*.037,.12,z,y,z,.016,.025);
      if(k>0){
        const a=nodes[k-1][0];
        beam(green,x,.108,a,y,z,.075,.068,.005);
        beam(rib,x+s*.036,.108,a,y,z,.014,.024);
      }
      web(s,green,1.974,[[.032,z-.149],[.183,z-.096],[.223,z+.047],[.145,z+.171],[.032,z+.155]],.018);
      for(const dz of [-.093,.087])stud(s,1.99,.082,z+dz,.017);
      stud(s,1.99,.164,z,.016);
      if(k>0){
        web(s,green,1.974,[[y+.111,z-.125],[y-.047,z+.145],[y-.139,z+.031],[y-.131,z-.069],[y-.043,z-.126]],.018);
        for(const dz of [-.063,.068])stud(s,1.99,y-.575*dz,z+dz,.017);
        stud(s,1.99,y-.092,z);
      }
    }
    web(s,green,1.976,[[1.862,-1.423],[1.716,-1.102],[1.57,-1.284],[1.562,-1.433],[1.704,-1.465]],.016);
    for(const [y,z] of [[1.791,-1.369],[1.719,-1.25],[1.636,-1.351],[1.725,-1.408]])stud(s,1.991,y,z,.018);
    web(s,green,1.974,[[.019,-1.907],[.321,-1.826],[.287,-1.723],[.086,-1.604],[.018,-1.603]],.019);
    web(s,green,1.974,[[.017,1.353],[.204,1.31],[.109,1.696],[.017,1.719]],.019);
    for(const [y,z] of [[.079,-1.837],[.217,-1.778],[.082,-1.683],[.078,1.445],[.074,1.598],[.151,1.378]])
      stud(s,1.99,y,z,.018);
    for(let i=0;i<5;i++){
      const u=.5+i*.805;
      web(s,orange,1.985,[[u*.5-.088,1.924-u*.866],[u*.5-.166,1.885-u*.866],[u*.5-.184,1.931-u*.866],[u*.5-.112,1.973-u*.866]],.008);
      stud(s,1.992,u*.5-.138,1.929-u*.866,.013);
    }
    slope(grey,1.987*s,2.066,.07,.024,3.742,.075,.004);
  }
  for(const [m,geos] of parts){
    const mesh=new THREE.Mesh(mergeGeometries(geos),m);mesh.name=m.name;bay.add(mesh);
  }
  return bay;
}
