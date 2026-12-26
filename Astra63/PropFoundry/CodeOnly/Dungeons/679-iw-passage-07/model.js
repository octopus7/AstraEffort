import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.47,.31,1];

// Low brick-wall crawlway, 0.71 m clear at the spring line.
// Origin on the sill. Retract the bolt and swing the cover out towards +Z.
export function setState(root,active){
  const lid=root.getObjectByName('Swinging crawlway cover');
  const bolt=lid.getObjectByName('Sliding ring bolt');
  bolt.position.x=active?-.085:0;
  lid.rotation.y=active?-Math.PI*.555:0;
  root.updateMatrixWorld(true);
}

export function createProp(){
  const root=new THREE.Group();
  const pi=Math.PI, tau=2*pi;
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const mat=(name,color,roughness=.48,metalness=.07)=>
    new THREE.MeshStandardMaterial({name,color,roughness,metalness});
  const pile=new Map();
  function add(m,g,p=[0,0,0]) {
    g.translate(...p);
    if(!pile.has(m)) pile.set(m,[]);
    pile.get(m).push(g.index?g.toNonIndexed():g);
  }
  function box(m,p,w,h,d,r=0,a=0) {
    const g=r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d);
    if(m.map && w>h) {
      const uv=g.attributes.uv;
      for(let i=0;i<uv.count;i++) uv.setXY(i,uv.getY(i),1-uv.getX(i));
    }
    if(a)g.rotateZ(a);
    add(m,g,p);
  }
  function rod(m,p,q,r,t=r,n=12){
    const a=V(...p), b=V(...q), delta=b.clone().sub(a);
    const g=new THREE.CylinderGeometry(t,r,delta.length(),n);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),delta.normalize()));
    add(m,g,a.add(b).multiplyScalar(.5).toArray());
  }
  function disk(m,x,y,z,depth,r,t=r,n=20) {
    rod(m,[x,y,z],[x,y,z+depth],r,t,n);
  }
  function ring(m,p,r,t,n=24) {
    add(m,new THREE.TorusGeometry(r,t,6,n),p);
  }
  function ball(m,p,x,y=x,z=x){
    add(m,new THREE.SphereGeometry(1,16,10).scale(x,y,z),p);
  }
  function finish(group,pivot=[0,0,0]){
    for(const [m,gs] of pile){
      const g=mergeGeometries(gs,false);
      g.translate(-pivot[0],-pivot[1],-pivot[2]);
      const mesh=new THREE.Mesh(g,m);
      mesh.name=m.name;
      group.add(mesh);
    }
    pile.clear();
  }
  // Longitudinal rays, knots and reflected flecks in the timber.
  function grainMap(){
    if(typeof document==='undefined')return null;
    const c=document.createElement('canvas');
    c.width=512; c.height=768;
    const ctx=c.getContext('2d');
    let s=4381;
    const noise=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);
    ctx.fillStyle='#f0eeeb';ctx.fillRect(0,0,512,768);
    for(let k=0;k<460;k++){
      const x=noise()*532-10, y=noise()*1250-650;
      const width=.55+noise()*3.5, phase=noise()*pi;
      ctx.beginPath();
      for(let i=0;i<=24;i++){
        const Y=y+39*i;
        const X=x+3*Math.sin(Y*.014+x*.05)+6*Math.sin(phase+Y*.0045)
          +24*Math.exp(-Math.pow((Y-309)/114,2))*Math.sin((x-149)*.029);
        if(i===0)ctx.moveTo(X,Y);else ctx.lineTo(X,Y);
      }
      ctx.lineWidth=width;
      ctx.strokeStyle=noise()<.48?'rgba(255,255,252,.42)':'rgba(107,70,38,.11)';
      ctx.stroke();
    }
    for(let k=0;k<470;k++){
      ctx.fillStyle=noise()<.47?'rgba(255,248,220,.42)':'rgba(112,80,46,.15)';
      ctx.fillRect(noise()*512,noise()*768,noise()*2.9+.5,noise()*18+2);
    }
    const map=new THREE.CanvasTexture(c);
    map.name='Hand combed straight grain';
    map.colorSpace=THREE.SRGBColorSpace;
    map.anisotropy=4;
    return map;
  }

  root.name='Concealed wall passage';
  const mortar=mat('Weathered lime mortar',0xb5a088,.86);
  const brick=[
    mat('Flame red brick',0xa7543c,.8),
    mat('Rose clay brick',0xb76345,.81),
    mat('Overfired red brick',0x914735,.84),
    mat('Ochre brick',0xbc6947,.8)
  ];
  const stone=mat('Abraded granite sill blocks',0x998f80,.81);
  const darkstone=mat('Granite shadow',0x74695c,.86);
  const boards=[
    mat('Rain faded green paint',0x487467,.69),
    mat('Oil washed spruce green',0x39665d,.64),
    mat('Scoured sage green',0x558070,.68)
  ];
  const timber=mat('Oil stained brace wood',0xa66435,.64);
  const splinter=mat('Scuffed raw cedar',0xc4945d,.69);
  const shed=mat('Peeling green paint',0x77927a,.67);
  const rim=mat('Blued iron lining',0x384549,.55,.52);
  const iron=mat('Forged strap iron',0x2f4046,.5,.63);
  const black=mat('Bolt recess and nail holes',0x282b2b,.67,.37);
  const rust=mat('Bloomed rust deposits',0x86412b,.63,.32);
  const bronze=mat('Copper headed coach bolts',0xb26d38,.43,.56);
  const gold=mat('Worn brass ring pull',0xe0a24a,.33,.64);
  const metal=mat('Burnished steel bolt',0x88968e,.39,.64);
  const grain=grainMap();
  for(const m of [...boards,timber])m.map=grain;

  // Closed extrusions keep the back and the inner arch finished when open.
  function prism(m,points,z,d,bevel=.003) {
    const q=points.map(([x,y])=>new THREE.Vector2(x,y));
    const g=new THREE.ExtrudeGeometry(new THREE.Shape(q),{
      depth:d,bevelEnabled:!!bevel,bevelSize:bevel,bevelThickness:bevel,
      bevelSegments:1,steps:1,curveSegments:5});
    const uv=g.attributes.uv;
    const p=g.attributes.position;
    const minX=Math.min(...points.map(a=>a[0])),maxX=Math.max(...points.map(a=>a[0]));
    const minY=Math.min(...points.map(a=>a[1])),maxY=Math.max(...points.map(a=>a[1]));
    for(let i=0;i<p.count;i++){
      if(Math.abs(g.attributes.normal.getZ(i))>.68){
        uv.setXY(i,(p.getX(i)-minX)/(maxX-minX),(p.getY(i)-minY)/(maxY-minY));
      } else uv.setXY(i,(p.getX(i)+p.getY(i))*3.8,(p.getZ(i)+.14)*3.9);
    }
    add(m,g,[0,0,z]);
  }
  const spring=.401;
  const arc=(angle,w,h)=>[w*Math.sin(angle),spring+h*Math.cos(angle)];
  function voussoir(m,a,b,wi,hi,wo,ho,z,d,bevel,n=4){
    const p=[];
    for(let i=0;i<=n;i++)p.push(arc(a+(b-a)*i/n,wo,ho));
    for(let i=n;i>=0;i--)p.push(arc(a+(b-a)*i/n,wi,hi));
    prism(m,p,z,d,bevel);
  }
  // Low segmental ring and a slightly proud keystone, mortared in place.
  voussoir(mortar,-pi/2,pi/2,.361,.199,.467,.299,-.109,.214,.002,36);
  voussoir(rim,-pi/2,pi/2,.332,.167,.37,.207,.048,.061,.004,36);
  voussoir(iron,-pi/2,pi/2,.345,.186,.373,.213,-.126,.025,.003,36);
  for(let j=0;j<11;j++){
    const a=-pi/2+j*pi/11,b=a+pi/11;
    const isKey=j===5;
    const r=isKey?.494:.476+.003*Math.sin(j*3.43);
    const h=isKey?.331:.309+.004*Math.cos(j*2.76);
    const z=isKey?.143:.119+.004*Math.sin(j*4.56);
    voussoir(isKey?stone:brick[[1,0,2,0,3,1,0,1,2,0,1][j]],a+.021,b-.021,
      isKey?.353:.36,isKey?.189:.197,r,h,-.12,z+.12,.004,4);
  }
  for(const s of [-1,1]){
    const x=.421*s;
    box(mortar,[x,.202,0],.106,.399,.211,.006);
    box(rim,[s*.353,.204,.079],.039,.402,.069,.005);
    box(iron,[s*.355,.202,-.113],.034,.403,.028,.004);
    box(stone,[s*.424,.047,.002],.147,.094,.262,.009);
    box(darkstone,[s*.424,.093,.002],.135,.009,.248,.003);
    for(let j=0;j<3;j++){
      const m=brick[(j+(s>0?2:0))%4];
      box(m,[x,.15+j*.101,.002],.123+(j%2)*.005,.093,.242+.007*Math.cos(j*3+s),.006);
    }
  }
  box(darkstone,[0,.011,0],.721,.022,.237,.005);
  box(rim,[0,.019,.089],.709,.022,.041,.005);

  const px=-.356,pz=.198;
  const pivot=[px,0,pz];
  function stud(x,y,z,side=1,r=.012){
    disk(rust,x,y,z,side*.003,r*1.22,r*1.28,10);
    disk(bronze,x,y,z+side*.003,side*.007,r,r*.86,6);
    disk(metal,x,y,z+side*.009,side*.002,r*.42,r*.36,8);
  }
  // Wall dogs and pinned knuckles remain on the opening.
  for(const h of [.121,.399]){
    box(iron,[-.408,h,.144],.095,.127,.038,.008);
    box(rust,[-.407,h,.163],.074,.104,.006,.003);
    box(rim,[-.405,h,.168],.065,.094,.01,.004);
    for(const t of [-1,1]){
      stud(-.421,h+t*.036,.172,1,.01);
      const t0=h+t*.047;
      box(rim,[-.384,t0,.185],.057,.027,.033,.006);
      rod(iron,[px,t0-.016,pz],[px,t0+.016,pz],.023);
      rod(bronze,[px,t0-.007,pz],[px,t0+.007,pz],.024);
    }
    rod(metal,[px,h-.068,pz],[px,h+.068,pz],.011);
    ball(bronze,[px,h+.067,pz],.015,.009,.015);
  }
  const yLock=.256;
  box(iron,[.405,yLock,.143],.087,.127,.038,.009);
  box(rust,[.406,yLock,.164],.072,.109,.01,.004);
  box(rim,[.409,yLock,.174],.069,.103,.016,.006);
  for(const h of [.219,.293])stud(.408,h,.181,1,.01);
  box(iron,[.396,yLock,.201],.07,.057,.056,.007);
  box(black,[.358,yLock,.205],.007,.032,.035,.003);
  finish(root);
  const leaf=new THREE.Group();
  leaf.name='Swinging crawlway cover';
  leaf.position.set(...pivot);
  root.add(leaf);

  // Six uneven, cracked boards. The chipped lower edge exposes the sill.
  const crown=x=>spring+.18*Math.sqrt(Math.max(0,1-(x/.353)**2));
  for(let j=0;j<6;j++){
    const left=-.341+j*.114, right=left+.109, x0=left+.051;
    const low=[.042,.037,.054,.04,.035,.041][j];
    const points=[[left,low+.014],[left+.009,low],[left+.037,low+.002],
      [x0-.005,low+.008],[x0+.002,low+(j===2?.061:.022)],
      [x0+.008,low+.005],[right-.014,low],[right,low+.006]];
    for(let k=0;k<=6;k++){
      const x=right+(left-right)*k/6;
      points.push([x,crown(x)-.007+(k===4&&j%2?.002:-.001)]);
    }
    prism(boards[[0,1,2,0,1,0][j]],points,.122,.044,.0018);
    // Bare strips under worn paint and sparse flaked edges.
    for(let k=0;k<5;k++){
      const x=left+[.003,.015,.062,.082,.105][k];
      const u=(Math.sin(13*j+k*6.94)+1)*.5;
      const y=low+.015+u*(crown(x)-.153);
      const len=.026+.033*(1+Math.cos(4*j+k*3));
      const w=k===0?.002:.0015;
      const m=(j+2*k)%4===0?splinter:shed;
      prism(m,[[x-w,y],[x+w,y+len*.04],[x+w*.55,y+len*.43],
        [x+u*.0015,y+len],[x-w*.8,y+len*.64]],.168,.00065,0);
    }
    if(j===2||j===4){
      prism(splinter,[[x0+.014,low+.018],[x0+.006,low+.028],
        [x0+.012,low+.107],[x0+.013,low+.061],[x0+.021,low+.042]],.168,.00075,0);
    }
  }
  // The rear battens tie the boards together and take the hinge bolts.
  for(const h of [.123,.394]){
    box(timber,[0,h,.104],.651,.084,.039,.006);
    for(let k=0;k<6;k++)stud(-.281+k*.113,h,.084,-1,.009);
  }
  box(timber,[0,.263,.106],.477,.071,.031,.005,.403);
  box(timber,[-.082,.26,.184],.433,.081,.034,.006,.425);
  box(splinter,[-.098,.298,.196],.414,.006,.011,.002,.425);
  for(const t of [-1,0,1]){
    const x=-.082+.174*t*Math.cos(.425);
    const y=.26+.174*t*Math.sin(.425);
    disk(black,x,y,.201,.003,.012,.011,10);
    disk(metal,x,y,.204,.006,.008,.007,6);
  }
  // Forged, tapered strap hinges with copper rivets and forged teardrop ends.
  for(const h of [.121,.399]){
    const a=[[-.34,.032],[-.304,.032],[-.28,.044],[-.25,.032],
      [-.225,.025],[.174,.017],[.209,.023],[.241,.036],[.276,.018],[.297,0]];
    const outline=[...a,...a.slice(0,-1).reverse().map(([x,y])=>[x,-y])];
    prism(rust,outline.map(([x,d])=>[x,h+d]),.167,.012,.0037);
    prism(iron,outline.map(([x,d])=>[x,h+d*.9]),.179,.009,.002);
    rod(rim,[px,h-.03,pz],[px,h+.03,pz],.024);
    box(iron,[-.328,h,.186],.058,.055,.032,.005);
    for(const x of [-.284,-.161,-.051,.057,.165,.241])stud(x,h,.189,1,x===.241?.014:.01);
  }
  // Fixed guides; the bolt and the ring are a child of the hinged assembly.
  box(iron,[.219,yLock,.178],.239,.093,.025,.006);
  box(rust,[.22,yLock,.191],.227,.072,.006,.003);
  box(rim,[.22,yLock,.196],.216,.056,.009,.004);
  for(const x of [.119,.321]){
    for(const t of [-1,1])stud(x,yLock+t*.032,.191,1,.007);
  }
  for(const x of [.128,.311]){
    box(iron,[x,yLock,.222],.036,.063,.044,.005);
    box(bronze,[x,yLock,.243],.023,.062,.007,.003);
  }
  finish(leaf,pivot);
  const bolt=new THREE.Group();
  bolt.name='Sliding ring bolt';
  leaf.add(bolt);
  box(metal,[.247,yLock,.214],.318,.026,.027,.005);
  box(iron,[.089,yLock,.214],.028,.037,.036,.004);
  disk(bronze,.264,yLock,.226,.032,.026,.02,14);
  rod(gold,[.238,yLock,.26],[.29,yLock,.26],.011);
  ring(gold,[.264,.206,.266],.052,.009,26);
  finish(bolt,pivot);
  return root;
}
