import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.68,.97,1];

// Four metre square bay centred on XZ. Finished deck is Y=0 and the street is +Z.
// Clear well 1.60 x 3.00 m for a 1.50 m stair rising towards the +Z landing.
// Half-metre landings at both ends. Framing underside -0.324 m, rail crown 1.105 m.
function oakTexture(){
  const canvas=document.createElement('canvas');
  const w=canvas.width=1024,h=canvas.height=512,c=canvas.getContext('2d');
  const image=c.createImageData(w,h);
  let seed=526013;
  const sample=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
  const knots=Array.from({length:8},()=>[.17+sample()*.66,.18+sample()*.64,sample()*.52+.43]);
  for(let j=0;j<h;j++){
    const [u,v,power]=knots[Math.floor(j/64)];
    const y=(j%64)/64, ring=sample()*4;
    for(let i=0;i<w;i++){
      const x=i/w;
      const a=(x-u)*32,b=(y-v)*3;
      const q=a*a+b*b, d=Math.sqrt(q);
      const shift=power*b*Math.exp(-q*1.8);
      const t=(y+shift*.63)*91+Math.sin(x*12+j*.008)*1.3+Math.sin(x*28+22*y)*.54;
      const knot=power*(31*Math.exp(-q*6)+44*Math.exp(-q*27)-14*Math.cos(d*32)*Math.exp(-q*2));
      const grain=Math.sin(t)*5+Math.sin(t*.37)*4+Math.sin(t*.09)*8+Math.sin(t*2.33)*3;
      const l=grain+ring-knot+sample()*11-7;
      image.data.set([174+l,110+l*.91,61+l*.61,255],(j*w+i)*4);
    }
  }
  c.putImageData(image,0,0);
  for(let i=0;i<1650;i++){
    const x=sample()*w,y=sample()*h;
    c.strokeStyle=sample()<.5?'rgba(65,31,12,.17)':'rgba(255,217,146,.17)';
    c.lineWidth=.3+sample()*.88;c.beginPath();c.moveTo(x,y);
    c.lineTo(x+5+sample()**3*95,y+sample()-.5);c.stroke();
  }
  const map=new THREE.CanvasTexture(canvas);
  map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=8;
  return map;
}

export function createProp(){
  const root=new THREE.Group(),structure=new THREE.Group(),rail=new THREE.Group();
  root.name='Guarded timber stairwell floor bay';
  structure.name='Floorboards with doubled iron trimmers';
  rail.name='Return railing around stair opening';
  root.add(structure,rail);
  const bins=new Map([[structure,new Map()],[rail,new Map()]]);
  const make=(name,color,roughness,metalness=0)=>new THREE.MeshStandardMaterial({name,color,roughness,metalness});
  const oak=make('Oiled old oak, worn walking faces',0xffffff,.57);
  oak.map=oakTexture();oak.vertexColors=true;
  const timber=make('Chestnut joist heartwood',0x835031,.68);
  const sap=make('Saw cut oak ends',0xa06a42,.72);
  const handle=make('Polished walnut handrail',0x934722,.292,.07);
  const iron=make('Bottle green structural iron',0x255052,.385,.48);
  const patina=make('Exposed edges of the castings',0x4b7770,.395,.53);
  const recess=make('Darkened plate steel',0x273739,.48,.59);
  const tack=make('Sunken cut nail heads',0x523e2a,.53,.4);
  const brass=make('Rubbed brass collars',0xc59048,.312,.73);
  const aged=make('Oxidized landing nosing',0x9d6931,.43,.61);
  const V=THREE.Vector3;
  let group=structure;
  function add(m,g,x=0,y=0,z=0){
    const batch=bins.get(group);
    if(!batch.has(m))batch.set(m,[]);
    g.translate(x,y,z);
    batch.get(m).push(g.index?g.toNonIndexed():g);
  }
  function box(m,x,y,z,w,h,d,b=0){
    add(m,b?new RoundedBoxGeometry(w,h,d,1,b):new THREE.BoxGeometry(w,h,d),x,y,z);
  }
  function rod(m,a,b,r,n=12){
    const p=new V(...a),q=new V(...b), mid=p.clone().lerp(q,.5),delta=q.sub(p);
    const g=new THREE.CylinderGeometry(r,r,delta.length(),n);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V(0,1,0),delta.normalize()));
    add(m,g,mid.x,mid.y,mid.z);
  }
  function cap(m,x,y,z,r,height,n=12){
    add(m,new THREE.CylinderGeometry(r,r,height,n),x,y,z);
  }
  let seq=0;
  // Each board is cut from its own strip of the grain sheet. Vertical grain follows the length.
  function plank(x,z,w,d,tone=1){
    const g=new RoundedBoxGeometry(w,.066,d,1,.0038), pos=g.attributes.position;
    const tint=[.985,.91,1.036,1.071,.957,1.006,.936][seq%7]*tone;
    const colours=[];
    for(let i=0;i<pos.count;i++){
      const a=pos.getX(i)/w,b=pos.getZ(i)/d,py=pos.getY(i)/.066;
      const u=.5+(seq%2?1:-1)*(w>d?a:b);
      const v=.5+(w>d?b:a)*.79+py*.16;
      g.attributes.uv.setXY(i,.012+.976*u,((seq*5)%8+v)/8);
      const f=tint*(.79+.27*py)*(Math.abs(a)>.49995||Math.abs(b)>.49995?.38:1);
      colours.push(f,f*(.98+.017*(seq%3)),f);
    }
    g.setAttribute('color',new THREE.Float32BufferAttribute(colours,3));
    add(oak,g,x,-.033,z);seq++;
  }
  // Oak side runs are staggered over the actual transverse joists.
  for(const s of [-1,1]){
    for(let i=0;i<6;i++){
      const x=s*(1+(i+.5)/6);
      if(i===1||i===4){
        const join=s*(i===1?.4:-1.2);
        plank(x,(join-2)/2,1/6,2+join);
        plank(x,(join+2)/2,1/6,2-join);
      }else plank(x,0,1/6,4);
      for(const z of [-1.91,-1.2,-.4,.4,1.2,1.91]){
        const dx=.047*(z>0?1:-1)*s;
        cap(tack,x+dx,-.0017,z+.022,.008,.0036,7);
        if(Math.abs(z)>1.8)cap(tack,x-dx,-.0017,z-.022,.008,.0036,7);
      }
    }
    plank(s*.9,0,.2,3,.77);
    plank(0,s*1.6,2,.2,.79);
    for(let i=0;i<2;i++)plank(0,s*(1.775+.15*i),2,.15);
    for(const x of [-.922,-.45,.45,.922]){
      for(const z of [1.65,1.89,1.953])cap(tack,x,-.0015,s*z,.008,.0033,7);
    }
  }
  // The leading edge is protected by a flush brass return with three grip ribs.
  box(aged,0,-.033,1.499,1.59,.063,.008,.002);
  box(brass,0,-.002,1.532,1.59,.0046,.064,.0015);
  for(const z of [1.516,1.531,1.546])box(aged,0,.00046,z,1.49,.0005,.004);
  for(const x of [-.769,.769])cap(recess,x,.0003,1.532,.009,.0012,8);
  // Four outside rims and six cross joists each side. No hardware crosses a tile boundary.
  for(const s of [-1,1]){
    box(timber,s*1.948,-.177,0,.076,.222,4,.005);
    box(iron,s*1.975,-.175,0,.028,.161,4,.003);
    box(timber,0,-.177,s*1.937,3.82,.222,.094,.005);
    box(iron,0,-.175,s*1.975,3.82,.161,.028,.003);
    for(const x of [-1.79,-1.34,-.89,-.445,0,.445,.89,1.34,1.79]){
      rod(patina,[x,-.175,s*1.984],[x,-.175,s*2],.024,8);
    }
    for(const z of [-1.84,-1.2,-.4,.4,1.2,1.84]){
      box(timber,s*1.425,-.172,z,.977,.21,.114,.005);
      box(sap,s*1.43,-.265,z,.958,.025,.12,.004);
      box(iron,s*1.886,-.175,z,.056,.218,.15,.005);
      rod(patina,[s*1.9,-.172,z],[s*2,-.172,z],.024,8);
    }
    for(const x of [-.47,.47])box(timber,x,-.161,1.774*s,.09,.19,.243,.003);
    // Paired rolled flanges and a recessed web. Rivet lines face into the well.
    box(iron,s*.876,-.19,0,.055,.215,3.78);
    for(const y of [-.081,-.306])box(iron,s*.88,y,0,.16,.036,3.78,.004);
    box(patina,s*.805,-.302,0,.012,.026,3.78,.002);
    box(iron,0,-.19,s*1.58,1.65,.215,.057);
    for(const y of [-.081,-.306])box(iron,0,y,s*1.58,1.60,.036,.16,.004);
    box(patina,0,-.302,s*1.506,1.6,.026,.012,.002);
    for(const x of [-.688,-.354,0,.354,.688]){
      rod(patina,[x,-.186,s*1.529],[x,-.186,s*1.557],.022,10);
    }
    for(const z of [-1.35,-.897,-.445,0,.445,.897,1.35]){
      box(patina,s*.826,-.19,z,.05,.19,.024,.002);
      rod(recess,[s*.811,-.187,z+.047],[s*.86,-.187,z+.047],.02,8);
    }
    for(const t of [-1,1]){
      box(recess,s*.82,-.184,t*1.465,.047,.192,.18,.004);
      for(const y of [-.142,-.238])rod(patina,[s*.777,y,t*1.417],[s*.805,y,t*1.417],.024,6);
    }
  }
  group=rail;
  function post(x,z){
    box(recess,x,.012,z,.164,.024,.164,.009);
    box(iron,x,.032,z,.144,.03,.144,.008);
    for(const a of [-1,1])for(const b of [-1,1])cap(brass,x+a*.054,.051,z+b*.054,.012,.012,6);
    function profile(m,p){
      add(m,new THREE.LatheGeometry(p.map(([r,y])=>new THREE.Vector2(r,y)),16),x,0,z);
    }
    profile(iron,[[.068,.043],[.068,.072],[.058,.082],[.049,.112],[.044,.186],
      [.031,.216],[.026,.882],[.037,.914],[.041,.95],[.047,.974],[.047,1.043],[.04,1.062],[0,1.063]]);
    for(const y of [.17,.933])cap(brass,x,y,z,.046,.023,16);
    for(const y of [.35,.66])cap(patina,x,y,z,.037,.048,14);
    profile(brass,[[.043,1.037],[.055,1.047],[.055,1.061],[.044,1.069],[.045,1.08],[.035,1.095],[.019,1.102],[0,1.105]]);
  }
  function span(x,z,xx,zz){
    for(const h of [.35,.66])rod(iron,[x,h,z],[xx,h,zz],.021);
    rod(handle,[x,1.015,z],[xx,1.015,zz],.041,16);
    const dx=xx-x,dz=zz-z,l=Math.hypot(dx,dz);
    for(const sign of [0,1]){
      const a=sign?1-.036/l:.036/l,b=sign?1-.078/l:.078/l;
      rod(brass,[x+a*dx,1.015,z+a*dz],[x+b*dx,1.015,z+b*dz],.045,14);
    }
  }
  for(const s of [-1,1]){
    const x=s*.9;
    for(const z of [-1.6,-.1,1.4])post(x,z);
    span(x,-1.6,x,-.1);span(x,-.1,x,1.4);
  }
  post(0,-1.6);
  span(-.9,-1.6,0,-1.6);span(0,-1.6,.9,-1.6);
  for(const [owner,parts] of bins)for(const [m,gs] of parts){
    const mesh=new THREE.Mesh(mergeGeometries(gs),m);
    mesh.name=m.name;owner.add(mesh);
  }
  return root;
}
