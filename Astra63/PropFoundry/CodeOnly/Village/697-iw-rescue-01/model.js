import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Wall installation. The back straps bear on z=0, lowest pail at y=0.
// Each carrier rotates about its hook. The bowl can swing on its own pins.
export const view=[.55,.34,1];
export function createProp(){
  const root=new THREE.Group(), buckets=new Map(), pi=Math.PI;
  root.name='Quayside fire bucket rack';
  let seed=69709;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function paint(w,h,draw){
    const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
    draw(canvas.getContext('2d'),w,h);
    const t=new THREE.CanvasTexture(canvas);
    t.anisotropy=4;t.colorSpace=THREE.SRGBColorSpace;return t;
  }
  const timber=paint(1024,128,(c,w,h)=>{
    c.fillStyle='#b57942';c.fillRect(0,0,w,h);
    for(let i=0;i<390;i++){
      const x=rand()*1250-270,y=rand()*h,len=rand()*550;
      c.strokeStyle=i%3?'#61301a23':'#ffcb8330';c.lineWidth=rand()*2.6;
      c.beginPath();c.moveTo(x,y);
      c.bezierCurveTo(x+len*.28,y+rand()*14,x+len*.44,y-rand()*9,x+len,y+rand()*4);c.stroke();
    }
    for(let i=0;i<4;i++){
      let x=rand()*w,y=rand()*h;
      for(let j=1;j<7;j++){
        c.strokeStyle='#70311655';c.beginPath();
        c.ellipse(x,y,j*7,j*1.55,.025,0,2*pi);c.stroke();
      }
    }
  });
  timber.wrapS=THREE.RepeatWrapping;
  const wash=paint(1024,320,(c,w,h)=>{
    c.fillStyle='#417873';c.fillRect(0,0,w,h);
    for(let i=0;i<500;i++){
      const x=w*rand(),y=h*rand();
      c.fillStyle=i%3?'#162f360d':'#d4d49a0e';
      c.fillRect(x,y,1+rand()*9,rand()*130);
    }
    for(let i=0;i<1200;i++){
      c.fillStyle=i%2?'#daca9848':'#56352b4c';
      c.fillRect(w*rand(),h*(1-rand()**4),rand()*3.5,rand()*2);
    }
  });
  const enamel=paint(1024,384,(c,w,h)=>{
    c.fillStyle='#bf3d2b';c.fillRect(0,0,w,h);
    const fade=c.createLinearGradient(0,0,0,h);
    fade.addColorStop(0,'#76190f55');fade.addColorStop(.25,'#ff6b3733');
    fade.addColorStop(.67,'#bf3b2500');fade.addColorStop(1,'#481507aa');
    c.fillStyle=fade;c.fillRect(0,0,w,h);
    for(let j=0;j<140;j++){
      const x=w*rand(),y=h*rand();
      c.fillStyle=j%3?'#f67c4919':'#6817041f';c.fillRect(x,y,1+rand()*6,rand()*76);
    }
    // Hand-cut cream stencil wrapped around the iron, with the seam at the back.
    const letters=[
      [[0,0],[49,0],[49,15],[17,15],[17,34],[42,34],[42,49],[17,49],[17,85],[0,85]],
      [[0,0],[32,0],[32,13],[24,13],[24,72],[32,72],[32,85],[0,85],[0,72],[8,72],[8,13],[0,13]],
      [[0,0],[37,0],[52,12],[52,41],[39,51],[55,85],[35,85],[22,54],[17,54],[17,85],[0,85]],
      [[0,0],[48,0],[48,15],[17,15],[17,33],[41,33],[41,49],[17,49],[17,70],[49,70],[49,85],[0,85]]
    ];
    for(const [u,v,color] of [[3,4,'#7d2219'],[0,0,'#fff1be']]){
      c.fillStyle=color;
      letters.forEach((outline,k)=>{
        const x=401+[0,61,106,173][k]+u,y=145+v;
        c.beginPath();for(const [a,b] of outline)c.lineTo(x+a,y+b);c.closePath();
        if(k===2)c.rect(x+17,y+15,18,24);c.fill('evenodd');
      });
    }
    for(const y of [69,276]){
      c.fillStyle='#ebba7e';c.fillRect(0,y,w,5);
      c.fillStyle='#741e10';c.fillRect(0,y+6,w,2);
    }
    for(let k=0;k<1250;k++){
      const x=w*rand(),y=k%2?h*rand():[10,51,298,339][k%4]+rand()*7;
      c.fillStyle=k%3?'#6a372794':'#ff99598e';c.fillRect(x,y,1+rand()*5,rand()*2.2);
    }
  });
  function mat(name,color,roughness=.65,metalness=.15,map=null){
    return new THREE.MeshStandardMaterial({name,color,roughness,metalness,map});
  }
  const oak=mat('Quartersawn warm oak',0xffffff,.73,0,timber),
        deepOak=mat('Oiled oak end grain',0xd0b595,.75,0,timber),
        grip=mat('Turned ash hand grips',0xcd9656,.57,.04),
        iron=mat('Blackened hook iron',0x343f43,.46,.58),
        teal=mat('Bottle-green enamel brackets',0x255052,.45,.45),
        hood=mat('Green folded sheet metal',0xffffff,.43,.49,wash),
        seam=mat('Polished green seam edges',0x5a8880,.42,.51),
        brass=mat('Aged brass hinges and rivets',0xc38b47,.43,.61),
        inside=mat('Shadowed galvanised iron',0x5e696b,.56,.63),
        rim=mat('Worn steel lip',0x93918a,.4,.64),
        red=mat('Vermilion pail hardware',0x923323,.46,.32),
        water=mat('Still water in the pails',0x507e82,.16,.39),
        glint=mat('Reflected light on water',0xa5c6bc,.16,.37);
  const paints=[0xfff5ed,0xffffff,0xf2ede1].map((v,i)=>mat('Stencilled fire red enamel '+(i+1),v,.41,.31,enamel));
  let parent=root;
  function group(name,x,y,z,holder=root){
    const g=new THREE.Group();g.name=name;g.position.set(x,y,z);holder.add(g);return g;
  }
  function add(g,m,x=0,y=0,z=0,ax=0,ay=0,az=0){
    if(g.index)g=g.toNonIndexed();
    g.clearGroups();g.rotateX(ax).rotateY(ay).rotateZ(az);g.translate(x,y,z);
    if(!buckets.has(parent))buckets.set(parent,new Map());
    const batch=buckets.get(parent);
    if(!batch.has(m))batch.set(m,[]);
    batch.get(m).push(g);
  }
  function box(x,y,z,w,h,d,m,r=0,ax=0,az=0){
    add(r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d),m,x,y,z,ax,0,az);
  }
  function cyl(x,y,z,r,h,m,n=12,ax=0,az=0){
    add(new THREE.CylinderGeometry(r,r,h,n),m,x,y,z,ax,0,az);
  }
  function pipe(points,r,m,count=12,sides=8){
    const path=new THREE.CatmullRomCurve3(points.map(v=>new THREE.Vector3(...v)));
    add(new THREE.TubeGeometry(path,count,r,sides,false),m);
  }
  function lathe(points,n=32){
    const g=new THREE.LatheGeometry(points.map(([r,y])=>new THREE.Vector2(r,y)),n,-pi);
    if(points[0][0]===0||points[points.length-1][0]===0){
      // Spun closed ends have a single triangle at each pole.
      const list=[],indices=g.index.array;
      for(let t=0;t<indices.length;t+=3){
        const a=indices[t],b=indices[t+1],d=indices[t+2];
        if([a,b,d].filter(v=>points[v%points.length][0]===0).length<2)list.push(a,b,d);
      }
      g.setIndex(list);
    }
    return g;
  }
  // The two rails bolt the joined wall boards to masonry. Open returns behind
  // the canopy support it without obstructing a bucket lifting off its hook.
  for(let j=0;j<5;j++){
    const board=new RoundedBoxGeometry(1.286,.109,.044,1,.005);
    const uv=board.attributes.uv;
    for(let k=0;k<uv.count;k++)uv.setX(k,uv.getX(k)+j*.283);
    add(board,j===0||j===3?deepOak:oak,0,.157+j*.112,.041);
  }
  for(const s of [-1,1]){
    const x=s*.606;
    box(x,.388,.012,.07,.635,.02,teal,.007);
    box(x,.38,.073,.055,.559,.023,teal,.005);
    for(const y of [.134,.256,.47,.623]){
      cyl(x,y,.09,.014,.012,brass,8,pi/2);
      cyl(x,y,.002,.018,.004,iron,10,pi/2);
    }
    box(x,.644,.243,.035,.032,.411,teal,.004,.182);
    pipe([[x,.39,.075],[x,.443,.094],[x,.535,.17],[x,.587,.264],[x,.606,.367]],.014,teal,12);
    pipe([[x,.498,.079],[x,.57,.092],[x,.617,.143],[x,.643,.188]],.009,iron,9);
    for(const Z of [.177,.347])cyl(x,.677-.18*Z,Z,.011,.048,brass,8,0,pi/2);
    box(x,.142,.087,.057,.067,.037,iron,.006);
  }
  box(0,.151,.094,1.251,.051,.037,deepOak,.007);
  box(0,.697,.021,1.347,.052,.042,teal,.006);
  const pitch=.182;
  box(0,.666,.233,1.355,.022,.455,hood,.006,pitch);
  box(0,.617,.454,1.373,.043,.023,teal,.005);
  box(0,.639,.456,1.374,.009,.027,seam,.003);
  for(let j=-3;j<=3;j++){
    box(j*.223,.682,.235,.015,.015,.459,seam,.003,pitch);
    cyl(j*.223,.614,.468,.006,.008,brass,7,pi/2);
  }
  box(0,.555,.066,1.206,.049,.018,teal,.004);
  for(let i=0;i<3;i++){
    parent=root;
    const X=(i-1)*.401,Z=.252,Y=.507;
    box(X,.499,.087,.092,.15,.033,iron,.011);
    for(const y of [.449,.551])for(const s of [-1,1])cyl(X+s*.027,y,.106,.009,.012,brass,8,pi/2);
    // Upturned hook and brace, sized around the turned hand grip.
    pipe([[X,.5,.091],[X,.5,.167],[X,.488,.221],[X,.478,Z],[X,.49,.279],[X,.521,.29]],.012,iron,15);
    pipe([[X,.443,.092],[X,.455,.14],[X,.48,.173],[X,.494,.207]],.008,iron,8);
    add(new THREE.SphereGeometry(.014,9,6),brass,X,.521,.29);
    const carrier=group('Hanging carrier '+(i+1),X,Y,Z);
    const body=group('Round-bottom pail '+(i+1),0,-.217,0,carrier);
    const handle=group('Swing bail '+(i+1),0,-.217,0,carrier);
    parent=body;
    const base=-.29;
    const outer=lathe([
      [0,0],[.026,.001],[.063,.011],[.089,.027],[.104,.047],[.111,.066],
      [.115,.071],[.116,.078],[.112,.085],[.114,.094],[.146,.255],
      [.151,.265],[.152,.272],[.15,.278],[.16,.323],[.163,.331],[.163,.338]
    ],40);
    const {position:p,uv}=outer.attributes;
    for(let k=0;k<uv.count;k++)uv.setY(k,p.getY(k)/.34);
    add(outer,paints[i],0,base);
    add(lathe([[.163,.334],[.156,.336],[.15,.318],[.104,.084],[.096,.062],[.071,.035],[0,.013]],40),inside,0,base);
    add(new THREE.TorusGeometry(.16,.008,7,40),rim,0,base+.336,0,pi/2);
    add(new THREE.TorusGeometry(.113,.0036,5,32),red,0,base+.074,0,pi/2);
    const fill=group('Water '+(i+1),0,base+.293,0,body);
    parent=fill;
    add(new THREE.CircleGeometry(.146,40),water,0,0,0,-pi/2);
    add(new THREE.TorusGeometry(.126,.0018,4,16,1.09),glint,0,.0003,0,-pi/2,1.89+.24*i);
    add(new THREE.TorusGeometry(.111,.0014,4,9,.53),glint,0,.0004,0,-pi/2,-.57+.19*i);
    parent=body;
    for(const s of [-1,1]){
      box(s*.154,.001,0,.012,.074,.044,red,.004,0,-s*.184);
      cyl(s*.161,0,0,.022,.022,iron,12,0,pi/2);
      cyl(s*.18,0,0,.013,.031,brass,12,0,pi/2);
      cyl(s*.152,-.024,0,.006,.024,rim,7,0,pi/2);
    }
    parent=handle;
    for(const s of [-1,1]){
      pipe([[s*.179,0,0],[s*.18,.064,0],[s*.159,.136,0],[s*.115,.184,0],
        [s*.069,.212,0],[s*.049,.217,0]],.0065,iron,17);
      add(new THREE.TorusGeometry(.013,.0046,6,14),iron,s*.179,0,0,0,pi/2);
      cyl(s*.058,.217,0,.014,.015,brass,12,0,pi/2);
    }
    add(lathe([[.008,-.058],[.016,-.055],[.016,-.046],[.012,-.041],[.014,-.032],[.016,0],
      [.014,.032],[.012,.041],[.016,.046],[.016,.055],[.008,.058]],14),grip,0,.217,0,0,0,pi/2);
  }
  for(const [holder,batch] of buckets)for(const [m,gs] of batch){
    const obj=new THREE.Mesh(mergeGeometries(gs),m);obj.name=m.name;holder.add(obj);
  }
  return root;
}

// Alternate service condition after the buckets have been emptied and rehung.
export function setState(root,active){
  for(let i=1;i<=3;i++)root.getObjectByName('Water '+i).visible=!active;
}
