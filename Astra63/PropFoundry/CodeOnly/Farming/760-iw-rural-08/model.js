import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.53,.515,1];

// A 26 mm lead screw. Its nut turns with the wheel, while the
// guided shutter and spindle translate as a single piece inside the grooves.
// Limit travel to 269.75 mm to leave clearance under the bronze bearing.
const turns=10.375;
export function setState(root,active){
  root.getObjectByName('Sliding planked shutter').position.y=active ? .026*turns : 0;
  root.getObjectByName('Handwheel and lifting nut').rotation.y=active ? 2*Math.PI*turns : 0;
}

export function createProp(){
  const root=new THREE.Group();root.name='Irrigation sluice';
  const pi=Math.PI,Y=new THREE.Vector3(0,1,0),V=THREE.Vector3;
  let seed=14794;
  const rand=()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  function timber(){
    const cn=document.createElement('canvas');cn.width=1024;cn.height=512;
    const c=cn.getContext('2d');c.fillStyle='#deb888';c.fillRect(0,0,1024,512);
    const knots=[[221,151],[716,422],[903,264],[515,58]];
    for(let j=0;j<1460;j++){
      const y=rand()*512,phase=rand()*pi*2,w=rand()**4*5+.35;
      c.strokeStyle=['#996441','#633813','#e8aa5e','#f8e0b1','#fff9d7'][Math.floor(rand()*5)];
      c.globalAlpha=.05+rand()*.3;c.lineWidth=w;c.beginPath();
      for(let k=0;k<=128;k++){
        const x=k*8,a=k*pi/64;
        let h=y+3.1*Math.sin(a+phase)+2.7*Math.sin(a*4+y*.033)+1.1*Math.cos(a*9+y*.076);
        for(const [px,py] of knots)h+=Math.sign(y-py)*17*Math.exp(-((x-px)**2/4500+(y-py)**2/810));
        c.lineTo(x,h);
      }
      c.stroke();
    }
    c.globalAlpha=.63;
    for(const [x,y] of knots){
      for(let j=10;j>=1;j--){
        c.beginPath();c.ellipse(x,y,j*3,j*1.4,.018,0,pi*2);
        c.lineWidth=1;c.strokeStyle=j%2?'#6b4126':'#eaba79';c.stroke();
      }
      c.fillStyle='#673f2d';c.beginPath();c.ellipse(x,y,11,6,0,0,2*pi);c.fill();
    }
    for(let j=0;j<90;j++){
      const x=rand()*1024,y=rand()*512;
      c.fillStyle=rand()>.55?'#654525':'#e6bb84';
      c.globalAlpha=.2+rand()*.5;
      c.beginPath();c.moveTo(x,y);c.lineTo(x+rand()*143,y+rand()*3);c.lineTo(x+34,y+rand()*2.5);c.fill();
    }
    const map=new THREE.CanvasTexture(cn);map.colorSpace=THREE.SRGBColorSpace;
    map.wrapS=map.wrapT=THREE.RepeatWrapping;map.anisotropy=8;return map;
  }
  const grain=timber();
  const mat=(name,color,roughness=.56,metalness=.29,map=null)=>new THREE.MeshStandardMaterial({name,color,roughness,metalness,map});
  function wood(name,color){
    const m=mat(name,color,.75,.025,grain);m.bumpMap=grain;m.bumpScale=.0012;return m;
  }
  const oak=wood('Oak sluice posts',0xb06a39),cedar=wood('Golden shutter boards',0xe1a360),
    honey=wood('Sapwood boards',0xca8d52),batten=wood('Oiled red oak braces',0xb36a37),
    cap=wood('Freshly dressed lintel',0xd69554),grip=wood('Turned ash crank',0xc38a46),
    iron=mat('Tarred iron shoes',0x354548,.5,.45),green=mat('Verdigris cast iron',0x26605e,.53,.34),
    lip=mat('Polished guide lips',0x659085,.46,.39),red=mat('Vermilion handwheel',0xb9331f,.45,.32),
    redWear=mat('Red oxide primer',0x892c1b,.55,.27),brass=mat('Bronze axle bushes',0xd49a4e,.38,.66),
    pin=mat('Galvanised bolt heads',0xa4a8a1,.4,.66),steel=mat('Oily steel screw',0x59646a,.39,.65),
    thread=mat('Worn thread crests',0xa6aeac,.31,.67),rust=mat('Iron oxide washers',0x884d2c,.69,.33),
    recess=mat('Shaded grooves',0x292d2d,.7,.16);
  const bins=new Map();
  function part(name,y=0){
    const group=new THREE.Group();group.name=name;group.position.y=y;root.add(group);bins.set(group,new Map());return group;
  }
  const frame=part('Oak frame and slotted guides'),gate=part('Sliding planked shutter'),wheel=part('Handwheel and lifting nut',2.02);
  function put(p,g,m,x=0,y=0,z=0,q){
    if(q)g.applyQuaternion(q);g.translate(x,y,z);
    const a=g.attributes.position,colors=[];
    for(let i=0;i<a.count;i++){
      const X=a.getX(i),Z=a.getZ(i),Y=a.getY(i)+p.position.y,
        tide=Math.min(1,Math.max(0,(.62-Y+.035*Math.sin(13*X+Z)+.019*Math.sin(X*34))*2.55)),
        fleck=.957+.037*Math.sin(X*31+Y*8+Z*23)*Math.sin(Z*13-X*42+Y*7);
      if(m.map===grain)colors.push(fleck-.54*tide,fleck-.27*tide,fleck-.16*tide);
      else colors.push(fleck-.135*tide,fleck-.14*tide,fleck-.12*tide);
    }
    g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    if(!g.index)g.setIndex(Array.from({length:a.count},(_,i)=>i));
    const partBins=bins.get(p);if(!partBins.has(m))partBins.set(m,[]);partBins.get(m).push(g);
  }
  function box(p,x,y,z,w,h,d,m,r=0){
    const g=r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d);
    if(m.map===grain){
      const pos=g.attributes.position,uv=g.attributes.uv,off=rand(),bias=rand(),vertical=h>w;
      for(let i=0;i<pos.count;i++){
        const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
        const u=vertical?y+.34*z:x+.35*z,v=vertical?x+z:y+z;
        uv.setXY(i,off+u*.66,bias+v*1.36);
      }
    }
    put(p,g,m,x,y,z);
  }
  function cylinder(p,a,b,r,m,n=10,r2=r){
    const from=new V(...a),to=new V(...b),d=to.clone().sub(from),mid=from.lerp(to,.5);
    put(p,new THREE.CylinderGeometry(r2,r,d.length(),n),m,mid.x,mid.y,mid.z,
        new THREE.Quaternion().setFromUnitVectors(Y,d.normalize()));
  }
  function upright(p,x,y,z,r,h,m,n=14){
    cylinder(p,[x,y-h/2,z],[x,y+h/2,z],r,m,n);
  }
  function lathe(p,x,y,z,profile,m,n=16){
    put(p,new THREE.LatheGeometry(profile.map(v=>new THREE.Vector2(...v)),n),m,x,y,z);
  }
  function bolt(p,x,y,z,dir=1,size=.016){
    const axis=[x,y,z];
    cylinder(p,axis,[x,y,z+dir*.006],size*1.43,rust,10);
    cylinder(p,[x,y,z+dir*.005],[x,y,z+dir*.019],size,pin,6);
  }
  function brace(p,a,b,w,d,m){
    const from=new V(...a),to=new V(...b),v=to.clone().sub(from),mid=from.lerp(to,.5);
    put(p,new THREE.BoxGeometry(w,v.length(),d),m,mid.x,mid.y,mid.z,new THREE.Quaternion().setFromUnitVectors(Y,v.normalize()));
  }
  // Hardwood sill and submerged seat. The guide channel remains open on top.
  box(frame,0,.063,0,1.871,.126,.327,oak,.011);
  box(frame,0,.133,0,1.524,.014,.196,iron,.003);
  for(const s of [-1,1]){
    box(frame,0,.139,.071*s,1.49,.022,.021,lip,.004);
    const x=s*.862;
    box(frame,x,.974,0,.223,1.924,.27,oak,.012);
    box(frame,x,.034,0,.329,.068,.51,iron,.012);
    box(frame,x,.162,0,.24,.218,.305,green,.008);
    box(frame,x,.269,0,.26,.025,.329,lip,.004);
    box(frame,x,.079,0,.269,.025,.356,iron,.005);
    box(frame,x,1.879,0,.245,.051,.299,green,.006);
    box(frame,x,1.941,0,.25,.036,.308,iron,.008);
    box(frame,x,1.964,0,.204,.017,.256,pin,.004);
    // The inner liners take the gate wear. Slender bronze rub strips keep
    // the shutter out of contact with the timber.
    box(frame,.755*s,.893,0,.019,1.489,.131,recess,.003);
    for(const t of [-1,1]){
      const z=t*.075;
      box(frame,.739*s,.888,z,.103,1.501,.044,green,.004);
      box(frame,.693*s,.888,z,.015,1.501,.05,lip,.003);
      box(frame,.742*s,1.606,z,.105,.038,.049,brass,.004);
      box(frame,.815*s,.959,t*.141,.043,1.34,.018,iron,.003);
      for(const y of [.352,.774,1.222,1.556])bolt(frame,.814*s,y,t*.149,t,.012);
      for(const y of [.176,1.88])bolt(frame,x,y,t*.15,t,.021);
      upright(frame,x,.079,t*.218,.023,.026,pin,6);
      // Splayed pads anchor the sill to a channel, without any landscape.
      brace(frame,[x,.095,.222*t],[x,.359,.127*t],.056,.03,iron);
      box(frame,x,.338,.138*t,.098,.074,.016,green,.003);
      bolt(frame,x,.349,.149*t,t,.015);
    }
    for(const y of [.158,1.877])cylinder(frame,[x+s*.119,y,0],[x+s*.142,y,0],.024,pin,6);
  }
  // Lintel, fish plates and the travelling screw's fixed cast bearing.
  box(frame,0,1.747,0,1.574,.192,.211,cap,.012);
  for(const s of [-1,1]){
    box(frame,0,1.66,.105*s,1.526,.035,.03,iron,.004);
    for(const t of [-1,1]){
      box(frame,.778*t,1.752,s*.13,.324,.143,.027,green,.008);
      box(frame,.696*t,1.747,s*.109,.104,.121,.036,iron,.004);
      for(const x of [.661,.872])bolt(frame,x*t,1.754,.144*s,s,.021);
    }
    box(frame,0,1.752,.111*s,.296,.193,.023,green,.006);
    for(const t of [-1,1]){
      bolt(frame,.107*t,1.748,s*.122,s,.019);
      brace(frame,[.211*t,1.851,.079*s],[.111*t,1.932,.079*s],.024,.031,green);
    }
  }
  box(frame,0,1.846,0,.491,.032,.284,green,.006);
  box(frame,0,1.643,0,.277,.024,.252,iron,.005);
  for(const s of [-1,1])for(const t of [-1,1])upright(frame,.194*s,1.873,.101*t,.021,.025,pin,6);
  lathe(frame,0,0,0,[[.138,1.859],[.138,1.882],[.122,1.89],[.108,1.929],[.103,1.955],[.112,1.967],[.112,1.98],[.055,1.98]],green,24);
  upright(frame,0,1.981,0,.09,.025,brass,20);
  upright(frame,0,1.629,0,.084,.022,brass,18);

  // Six horizontal stop planks with haunched battens and sheet iron straps.
  for(let j=0;j<6;j++){
    const y=.225+j*.165;
    box(gate,0,y,0,1.482,.164,.096,[oak,honey,cedar,honey,cedar,cap][j],.006);
    if(j>0)box(gate,0,y-.082,0,1.461,.009,.082,oak);
  }
  for(const s of [-1,1]){
    box(gate,0,.165,s*.052,1.366,.04,.014,iron,.004);
    box(gate,0,1.108,s*.055,1.35,.068,.019,green,.004);
    for(const t of [-1,1]){
      const x=.464*t;
      box(gate,x,.642,s*.072,.133,.971,.052,batten,.006);
      box(gate,x,.645,s*.103,.065,.924,.015,iron,.003);
      for(const y of [.224,1.056]){
        box(gate,x,y,s*.111,.128,.082,.018,green,.006);
        bolt(gate,x,y,s*.121,s,.018);
      }
      for(let i=1;i<5;i++)bolt(gate,x,.225+i*.165,s*.111,s,.013);
      // Tapered fore and aft braces spread the pull from the lifting eye.
      brace(gate,[0,1.078,.068*s],[t*.455,.856,.068*s],.04,.022,green);
      bolt(gate,.327*t,.916,s*.08,s,.012);
    }
    for(const x of [-.244,.244])bolt(gate,x,1.106,s*.066,s);
    box(gate,0,1.081,.069*s,.177,.163,.029,green,.006);
    for(const x of [-.056,.056])bolt(gate,x,1.048,s*.084,s);
    box(gate,0,1.162,.063*s,.109,.173,.033,iron,.009);
    cylinder(gate,[0,1.226,s*.043],[0,1.226,s*.085],.059,green,16);
  }
  box(gate,0,1.145,0,.247,.027,.156,iron,.005);
  cylinder(gate,[0,1.226,-.041],[0,1.226,.041],.068,steel,18);
  cylinder(gate,[0,1.226,-.102],[0,1.226,.102],.03,brass,14);
  for(const s of [-1,1])cylinder(gate,[0,1.226,s*.099],[0,1.226,s*.112],.02,pin,6);
  upright(gate,0,1.298,0,.049,.069,steel);
  upright(gate,0,1.33,0,.051,.019,brass);
  upright(gate,0,1.787,0,.029,.94,steel,20);
  // Continuous square thread, cut from the same lead as the interactive lift.
  const verts=[],uv=[],idx=[],steps=35*15;
  for(let j=0;j<=steps;j++){
    const a=j/15*2*pi;
    for(const [k,r] of [.0286,.038,.038,.0286].entries()){
      verts.push(Math.cos(a)*r,1.34+j*.026/15+[0,.003,.011,.014][k],Math.sin(a)*r);
      uv.push(j/steps,k/3);
      const p=j*4+k;
      if(k<3&&j<steps)idx.push(p,p+1,p+4,p+1,p+5,p+4);
    }
  }
  const screw=new THREE.BufferGeometry();screw.setIndex(idx);
  screw.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));
  screw.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));screw.computeVertexNormals();put(gate,screw,thread);
  upright(gate,0,2.268,0,.045,.03,brass,8);
  upright(gate,0,2.288,0,.034,.014,steel,12);

  // Cranked cast handwheel on a bronze nut. The crank is integral to the rim.
  const ring=new THREE.TorusGeometry(.325,.026,10,48);ring.rotateX(pi/2);put(wheel,ring,red);
  for(let i=0;i<5;i++){
    const a=i*pi*2/5+.31;
    const points=[[.064,.009,0],[.124,.003,.025],[.225,-.007,.024],[.325,0,0]];
    const path=new THREE.CatmullRomCurve3(points.map(([x,y,z])=>new V(x*Math.cos(a)-z*Math.sin(a),y,x*Math.sin(a)+z*Math.cos(a))));
    put(wheel,new THREE.TubeGeometry(path,11,.016,8),red);
    upright(wheel,.313*Math.cos(a),0,.313*Math.sin(a),.026,.04,redWear);
  }
  upright(wheel,0,0,0,.081,.071,red,22);
  upright(wheel,0,.042,0,.067,.018,brass,18);
  upright(wheel,0,.064,0,.055,.028,iron,8);
  upright(wheel,.295,.011,.098,.039,.059,redWear);
  upright(wheel,.295,.046,.098,.026,.026,brass);
  lathe(wheel,.295,0,.098,[[.018,.053],[.023,.059],[.017,.091],[.018,.119],[.026,.147],[.026,.164],[.016,.173]],grip);
  upright(wheel,.295,.176,.098,.017,.009,pin,10);
  for(const [p,byMaterial] of bins)for(const [m,geometries] of byMaterial){
    const g=mergeGeometries(geometries,false);m.vertexColors=true;
    for(const a of Object.values(g.attributes))if(!a.array.every(Number.isFinite))throw Error('Non-finite '+m.name);
    const mesh=new THREE.Mesh(g,m);mesh.name=m.name;p.add(mesh);
  }
  setState(root,false);return root;
}
