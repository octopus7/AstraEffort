import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Four 600 mm gauge approaches terminate flush at ±2 m on X and Z.
// Rest position passes traffic along X. Rail contact Y=.20, soles Y=0.
// The moving table clears a 1.35 m radius and revolves about the centre pin.
export const view=[.6,1.05,1];
export function createProp(){
  const table=new THREE.Group(),batches=new Map(),pi=Math.PI,vec=THREE.Vector3;
  table.name='Hand worked colliery turnplate';
  let seed=30618;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const M=(name,color,metalness=.45,roughness=.6,map=null)=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness,map});
  const base=M('Blackened iron base','#3c4446',.58),
    teal=M('Worn marine green castings','#2d5656',.39),
    light=M('Rubbing on raised enamel lips','#588380',.43),
    rail=M('Oxide under rail heads','#805038',.5),
    rust=M('Rust on rail feet','#9e5e39',.41),
    iron=M('Machine grey steel','#69747a',.64,.43),
    shine=M('Hardened running surface','#b6bcbc',.77,.32),
    brass=M('Bronze spindle fittings','#c28c48',.64,.37),
    red=M('Lead oxide perimeter paint','#a64c31',.33,.54),
    redLip=M('Red paint rubbed pale','#c87449',.41),
    oil=M('Oil filled joint','#2c3334',.5,.69),
    bone=M('Cream alignment paint','#f0d9a6',.07),
    handle=M('Waxed hickory handle','#cc8445',.05,.51);

  function place(m,g){
    if(!batches.has(m))batches.set(m,[]);
    batches.get(m).push(g.index?g.toNonIndexed():g);
  }
  function cube(m,x,y,z,w,h,d,angle=0,b=0){
    const g=b?new RoundedBoxGeometry(w,h,d,1,b):new THREE.BoxGeometry(w,h,d);
    place(m,g.rotateY(angle).translate(x,y,z));
  }
  function cyl(m,x,y,z,r,h,n=10,r2=r){
    place(m,new THREE.CylinderGeometry(r2,r,h,n).translate(x,y,z));
  }
  function rod(m,p,q,r,n=12,b=r){
    const v=new vec(...p),d=new vec(...q).sub(v);v.addScaledVector(d,.5);
    place(m,new THREE.CylinderGeometry(b,r,d.length(),n).applyQuaternion(
      new THREE.Quaternion().setFromUnitVectors(new vec(0,1,0),d.normalize())).translate(...v));
  }
  function ring(m,profile,n=80){
    const points=profile.map(([r,y])=>new THREE.Vector2(r,y));
    points.push(points[0].clone());
    const g=new THREE.LatheGeometry(points,n).toNonIndexed();
    g.computeVertexNormals();place(m,g);
  }
  function face(m,coords){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(coords.flat(),3));g.computeVertexNormals();
    g.setAttribute('uv',new THREE.Float32BufferAttribute(coords.flatMap(([x,y,z])=>[x+z,y]),2));
    place(m,g);
  }
  function radial(angle,r,y,offset=0){
    return [r*Math.cos(angle)+offset*Math.sin(angle),y,offset*Math.cos(angle)-r*Math.sin(angle)];
  }
  function radialBox(m,angle,r,y,offset,w,h,d,b=0){
    cube(m,...radial(angle,r,y,offset),w,h,d,angle,b);
  }
  function bolt(m,angle,r,y,size=.018){
    cyl(m,...radial(angle,r,y),size,.012,6,size*.88);
  }

  // Lathe the foundation casting, grease recess and concentric thrust surfaces.
  cyl(base,0,.018,0,1.564,.036,88);
  ring(red,[[1.562,.017],[1.574,.024],[1.574,.087],[1.562,.105],[1.379,.105],[1.368,.094],[1.368,.024]]);
  ring(redLip,[[1.576,.085],[1.576,.101],[1.566,.113],[1.526,.113],[1.526,.101]]);
  ring(iron,[[1.395,.101],[1.395,.111],[1.378,.111],[1.374,.104]]);
  ring(oil,[[1.372,.03],[1.372,.066],[1.31,.066],[1.31,.03]]);
  cyl(base,0,.048,0,1.347,.052,80);
  ring(teal,[[1.338,.054],[1.349,.065],[1.349,.105],[1.341,.112],[1.197,.112],[1.189,.104],[1.189,.064]]);
  ring(light,[[1.341,.106],[1.341,.114],[1.321,.114],[1.321,.11]]);
  ring(brass,[[1.211,.108],[1.211,.115],[1.199,.115],[1.199,.105]]);
  for(let i=0;i<32;i++){
    const a=i*pi/16;
    if(i%4===3||i%4===1)bolt(iron,a+(i%4===1?-.045:.045),1.47,.113,.021);
    if(i%8!==0&&Math.abs(Math.sin(a)*1.266-.324)>.093&&Math.abs(Math.sin(a)*1.266+.324)>.093)
      bolt(brass,a,1.264,.119);
    if(i%4===2){
      radialBox(base,a,1.463,.106,0,.123,.003,.01);
      for(const t of [-.041,.041])bolt(brass,a+t,1.458,.116,.018);
    }
    // Index marks in pairs, on the stationary skirt and moving rim.
    if(i%8===0){
      radialBox(bone,a,1.439,.107,0,.068,.004,.044);
      if(i%16===0)radialBox(bone,a,1.29,.114,0,.058,.004,.044);
    }
  }
  function oakTexture(){
    if(typeof document==='undefined')return null;
    const canvas=document.createElement('canvas');canvas.width=1536;canvas.height=1024;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='#dbc7ac';ctx.fillRect(0,0,1536,1024);
    for(let i=0;i<3300;i++){
      const a=rnd()*1680-210,y=rnd()*1024,l=40+620*rnd()**3,h=.33+3.7*rnd()**3;
      const path=x=>y+3*Math.sin(x*.019+y*.025)+1.5*Math.cos(x*.041+y*.028);
      ctx.beginPath();
      for(let x=a;x<a+l;x+=12)ctx.lineTo(x,path(x));
      for(let x=a+l;x>=a;x-=12)ctx.lineTo(x,path(x)+h*Math.sin(pi*(x-a)/l));
      ctx.fillStyle=rnd()>.39?'rgba(84,50,27,'+(.09+rnd()*.37)+')':'rgba(255,244,208,.56)';ctx.fill();
    }
    for(let i=0;i<3;i++){
      const x=241+rnd()*1060,y=85+i*334;
      for(let k=0;k<6;k++){
        ctx.beginPath();ctx.ellipse(x,y,4+9*k,2.2+2.3*k,.02,0,2*pi);
        ctx.strokeStyle='rgba(82,49,24,.5)';ctx.lineWidth=2.6;ctx.stroke();
        ctx.fillStyle='rgba(73,42,21,.12)';ctx.fill();
      }
    }
    const t=new THREE.CanvasTexture(canvas);
    t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;t.name='Wheel worn timber';
    return t;
  }
  const map=oakTexture();
  const woods=['#b0794e','#d49c64','#c58c5c','#b88053','#d39964'].map((v,i)=>M('Deck oak '+(i+1),v,.01,.84,map));
  const tie=M('Tarred approach sleepers','#965e3d',.01,.88,map);
  function plank(x,z,w,h,l,y,m,angle,row,trim){
    const g=new RoundedBoxGeometry(w,h,l,1,.007);
    const p=g.attributes.position,u=g.attributes.uv;
    const anchor=.5+(rnd()-.5)*(trim?.126:.48),rate=(row%4>1?-1:1)*(.308+.052*rnd());
    for(let i=0;i<p.count;i++){
      const tx=p.getX(i),tz=p.getZ(i);
      const a=trim?Math.sqrt(Math.max(0,1.203**2-(tx+x)**2)):l*.5;
      const Z=tz*a*2/l;
      p.setZ(i,Z);
      u.setXY(i,anchor+Z*rate,(row%6+.5+tx*.94/w)/6);
    }
    g.computeVertexNormals();
    place(m,g.rotateY(angle).translate(x,y,z));
  }
  for(let i=-7;i<=7;i++){
    const x=i*.159;
    plank(x,0,.155,.032,2.402,.08,woods[(i+7)*3%5],0,i+7,true);
    for(const s of [-1,1]){
      const z=s*Math.sqrt(1.14**2-x*x);
      if(Math.abs(Math.abs(z)-.324)>.112)cyl(base,x,.098,z,.012,.006,6);
    }
  }

  // A section has its ends cut to the actual circular running clearance;
  // the opposing rail ends follow the same arc across the expansion gap.
  const outline=[
    [-.046,.112,rust],[.046,.112,rust],[.046,.122,rust],[.013,.129,rail],
    [.006,.136,rail],[.006,.168,rail],[.024,.175,iron],[.024,.192,shine],
    [.018,.20,shine],[-.018,.20,shine],[-.024,.192,iron],[-.024,.175,rail],
    [-.006,.168,rail],[-.006,.136,rail],[-.013,.129,rust],[-.046,.122,rust]
  ];
  const ends=THREE.ShapeUtils.triangulateShape(outline.map(([z,y])=>new THREE.Vector2(z,y)),[]);
  function railRun(angle,s,span){
    function point(i,end){
      const [zz,y]=outline[i],z=zz+s*.324;
      const x=span?end*Math.sqrt(1.348**2-z*z):end===1?2:Math.sqrt(1.369**2-z*z);
      return radial(angle,x,y,z);
    }
    for(let i=0;i<outline.length;i++){
      const j=(i+1)%outline.length;
      face(outline[i][2],[point(i,-1),point(i,1),point(j,1),point(j,1),point(j,-1),point(i,-1)]);
    }
    for(const [i,j,k] of ends)
      face(iron,[point(i,-1),point(j,-1),point(k,-1),point(i,1),point(k,1),point(j,1)]);
  }
  function chair(angle,x,s){
    const z=s*.324;
    radialBox(teal,angle,x,.104,z,.128,.016,.209);
    for(const t of [-1,1]){
      radialBox(base,angle,x,.12,z+t*.068,.066,.026,.041);
      radialBox(iron,angle,x,.135,z+t*.056,.057,.014,.053);
      cyl(brass,...radial(angle,x,.146,z+t*.069),.0165,.014,6,.015);
    }
  }
  for(let q=0;q<4;q++){
    const a=q*pi*.5;
    for(const r of [1.67,1.903]){
      const [x,,z]=radial(a,r,0);
      plank(x,z,.173,.096,1.13,.048,tie,a,q+(r>1.8?2:0),false);
      for(const s of [-1,1])chair(a,r,s);
    }
    for(const s of [-1,1])railRun(a,s,false);
  }
  for(const s of [-1,1]){
    railRun(0,s,true);
    for(const x of [-1.045,-.721,-.398,-.08,.08,.398,.721,1.045])chair(0,x,s);
  }

  // Recessed, removable centre bearing cover and its low hexagonal oil plug.
  cyl(oil,0,.099,0,.207,.014,44);
  cyl(teal,0,.111,0,.194,.021,44,.185);
  cyl(light,0,.122,0,.14,.008,40,.132);
  cyl(base,0,.128,0,.115,.01,36);
  cyl(brass,0,.138,0,.084,.016,28,.078);
  cyl(iron,0,.151,0,.053,.022,6);
  for(let i=0;i<8;i++)bolt(brass,i*pi/4,.163,.127,.0125);

  // Foot plates and opposed barring sockets. One socket carries a removable
  // inclined lever. The free standing grip stays outside the travelling tub.
  for(const s of [-1,1]){
    const a=s>0?pi*.371:pi*1.371;
    radialBox(teal,a,.90,.101,0,.41,.024,.317,.011);
    radialBox(base,a,.90,.115,0,.331,.008,.203,.003);
    for(const u of [-1,1])for(const v of [-1,1])cyl(brass,...radial(a,.9+u*.173,.118,v*.123),.014,.012,6);
    for(let k=-3;k<=3;k++)radialBox(iron,a,.90+k*.047,.121,0,.012,.008,.17);
    const at=(t,h=0)=>radial(a,1.032+t*.33,.112+t*.94+h);
    cyl(teal,...at(0,.026),.101,.064,16,.076);
    rod(base,at(.036),at(.184),.061,16,.047);
    rod(brass,at(.16),at(.202),.054,16);
    rod(oil,at(.2),at(.203),.037);
    if(s===1){
      rod(red,at(.198),at(.85),.03,14,.025);
      rod(redLip,at(.28),at(.324),.032);
      rod(brass,at(.801),at(.853),.034);
      rod(handle,at(.85),at(1.09),.038,16,.033);
      rod(brass,at(1.08),at(1.108),.038,16,.033);
    }
  }
  // A pull loop lifts the sliding index dog out of the fixed ring.
  for(const a of [pi*.25,pi*.75,pi*1.25,pi*1.75]){
    radialBox(base,a,1.46,.111,0,.12,.012,.131,.005);
    radialBox(oil,a,1.46,.119,0,.063,.006,.078);
    if(a>pi*1.3){
      radialBox(iron,a,1.316,.137,0,.347,.037,.067,.007);
      for(const r of [1.205,1.313]){
        radialBox(teal,a,r,.145,0,.051,.067,.134,.008);
        for(const t of [-1,1])cyl(brass,...radial(a,r,.179,t*.044),.012,.012,6);
      }
      cyl(brass,...radial(a,1.406,.175),.023,.052,10);
      place(brass,new THREE.TorusGeometry(.048,.01,7,22).rotateY(a).translate(...radial(a,1.406,.236)));
    }
  }
  for(const [m,gs] of batches){
    const mesh=new THREE.Mesh(mergeGeometries(gs),m);mesh.name=m.name;table.add(mesh);
  }
  return table;
}
