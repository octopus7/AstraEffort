import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.39,.44,1];

// The ladle lifts to clear the rim before moving towards the serving side.
export function setState(root,active){
  const hand=root.getObjectByName('Ladle grip pivot');
  hand.position.set(active?-345:-159,active?1703:1445,active?138:-47);
  hand.rotation.set(active?-.12:.12,0,active?-.1:-.575);
}

export function createProp(){
  // Millimetres. A demountable 1.86 m dockside trestle with the queue facing +Z.
  const root=new THREE.Group();root.name='Dockers’ strike kitchen';root.scale.setScalar(.001);
  const pi=Math.PI,V=THREE.Vector3;
  function group(name,x=0,y=0,z=0){
    const g=new THREE.Group();g.name=name;g.position.set(x,y,z);root.add(g);return g;
  }
  function material(name,color,roughness=.5,metalness=0){
    return new THREE.MeshStandardMaterial({name,color,roughness,metalness});
  }
  const walnut=material('Dark oiled end grain',0x7c3e25);
  const honey=material('Freshly exposed timber',0xe5a968);
  const iron=material('Hammered iron fittings',0x3e5159,.46,.64);
  const pewter=material('Brushed tin',0xb1b8af,.33,.76);
  const copper=material('Tinned copper handle lugs',0xc77946,.38,.6);
  const brass=material('Aged brass eyelets',0xdca34b,.36,.62);
  const enamel=material('Pine green pot enamel',0x165756,.27,.23);
  const seam=material('Cobalt blue enamel rims',0x214568,.28,.21);
  const china=material('Oatmeal glazed ware',0xffe9c2,.24);
  const wine=material('Madder enamel',0xa33121,.33,.12);
  const clothBack=material('Unprinted red cotton',0x842c25,.86);
  const soup=material('Thick vegetable broth',0xc47629,.29);
  const carrot=material('Carrot rounds',0xe76517,.54);
  const pea=material('Green peas',0x75923c,.59);
  const potato=material('Potato and parsnip',0xf1c371,.49);
  const loaf=material('Browned crust',0xc57030,.8);
  const score=material('Flour dusted scores',0xf7b460,.84);
  function seedNoise(seed){
    return ()=>{seed=seed*16807%2147483647;return seed/2147483647};
  }
  function paint(w,h,draw){
    const c=document.createElement('canvas');c.width=w;c.height=h;
    draw(c.getContext('2d'));
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
    t.wrapS=t.wrapT=THREE.MirroredRepeatWrapping;return t;
  }
  const oak=material('Weathered oak boards',0xc68147,.63);
  const pine=material('Pale bread crate pine',0xe2a260,.67);
  if(typeof document!=='undefined'){
    const grain=paint(768,256,ctx=>{
      const rand=seedNoise(80319);
      const image=ctx.createImageData(768,256);
      for(let j=0;j<256;j++)for(let i=0;i<768;i++){
        const d=Math.exp(-((i-282)**2/3500+(j-128)**2/600));
        const f=j+Math.sin(i*.009+j*.05)*4+2*Math.sin(.007*i-j*.13)+d*26;
        const value=223+11*Math.cos(.171*f)+7*Math.cos(f*.51)+5*Math.sin(f*2)-26*Math.sin(.321*f)**12+16*rand();
        const p=4*(j*768+i);
        image.data[p]=value+8;image.data[p+1]=value;image.data[p+2]=value-5;image.data[p+3]=255;
      }
      ctx.putImageData(image,0,0);
      for(let i=0;i<260;i++){
        const x=rand()*768,y=rand()*256;
        ctx.strokeStyle=i%2?'rgba(249,236,205,.32)':'rgba(68,32,21,.12)';
        ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+rand()*98,y+rand()*1.2);ctx.stroke();
      }
    });
    oak.map=pine.map=grain;
  }
  function add(p,m,g,x=0,y=0,z=0){
    const a=new THREE.Mesh(g,m);a.position.set(x,y,z);p.add(a);return a;
  }
  function board(p,m,x,y,z,w,h,d,r=4){
    const g=r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d);
    if(m.map){
      const uv=g.attributes.uv;
      for(let i=0;i<uv.count;i++){
        let u=uv.getX(i),v=uv.getY(i);
        if(h>w&&h>d||d>w&&d>h)[u,v]=[v,u];
        uv.setXY(i,u*Math.max(w,d,h)/960+.0021*(x+z),v+.0041*(z-y));
      }
    }
    return add(p,m,g,x,y,z);
  }
  function beam(p,m,a,b,w,d){
    const start=new V(...a),stop=new V(...b),middle=start.clone().lerp(stop,.5),axis=stop.clone().sub(start);
    const obj=board(p,m,...middle.toArray(),w,axis.length(),d,3.8);
    obj.quaternion.setFromUnitVectors(new V(0,1,0),axis.normalize());
    return obj;
  }
  function lathe(p,m,x,y,z,profile,n=28){
    return add(p,m,new THREE.LatheGeometry(profile.map(v=>new THREE.Vector2(...v)),n),x,y,z);
  }
  function ellipsoid(p,m,x,y,z,w,h,d,n=12,q=7){
    const a=add(p,m,new THREE.SphereGeometry(1,n,q),x,y,z);a.scale.set(w,h,d);return a;
  }
  function tube(p,m,pts,r,n=12,q=7){
    const c=new THREE.CatmullRomCurve3(pts.map(v=>new V(...v)));
    return add(p,m,new THREE.TubeGeometry(c,n,r,q));
  }
  function bolt(p,m,x,y,z,r=10,axis='z'){
    const a=add(p,m,new THREE.CylinderGeometry(r*.83,r,8,8),x,y,z);
    if(axis==='z')a.rotation.x=pi/2;
    if(axis==='x')a.rotation.z=pi/2;
    return a;
  }
  function finish(p){
    const bins=new Map();
    for(const a of p.children.slice()){
      if(!a.isMesh)continue;
      a.updateMatrix();
      if(!bins.has(a.material))bins.set(a.material,[]);
      const g=a.geometry.index?a.geometry.toNonIndexed():a.geometry.clone();
      bins.get(a.material).push(g.applyMatrix4(a.matrix));p.remove(a);
    }
    for(const [m,g] of bins){
      const el=add(p,m,mergeGeometries(g,false));el.name=m.name;
    }
  }
  // Splayed legs on iron shoes, pegged lower stretcher and bolted plank worktop.
  const table=group('Folding oak trestle counter');
  for(const s of [-1,1]){
    const x=720*s;
    for(const f of [-1,1]){
      beam(table,oak,[x,36,303*f],[x,803,205*f],85,82);
      board(table,iron,x,30,304*f,95,60,97,5);
      board(table,walnut,x,72,298*f,89,24,87,3).rotation.x=-f*.127;
      bolt(table,pewter,766*s,33,304*f,11,'x');
      bolt(table,pewter,764*s,245,271*f,13,'x');
      board(table,iron,x,736,257*f,97,132,16,3);
      for(const h of [694,779])bolt(table,pewter,x,h,266*f,12);
    }
    board(table,oak,x,249,0,61,93,590,4);
    board(table,oak,x,788,0,114,78,685,6);
    board(table,iron,x,246,0,96,68,100,4);
    board(table,walnut,x,241,0,118,47,76,3);
    beam(table,oak,[x,332,-243],[438*s,789,-246],54,60);
    bolt(table,iron,x,332,-284,13);
    board(table,oak,0,749,s*293,1660,117,47,5);
    for(const side of [-1,1]){
      board(table,iron,side*764,753,s*317,74,90,9,3);
      for(const y of [727,778])bolt(table,pewter,764*side,y,324*s,9);
    }
  }
  board(table,oak,0,253,0,1592,69,75,5);
  for(let k=0;k<5;k++){
    const z=(k-2)*149;
    board(table,oak,0,852,z,1860,54,147,5);
    for(const s of [-1,1])bolt(table,iron,725*s,878,z,7,'y');
  }
  for(const s of [-1,1]){
    board(table,walnut,913*s,840,0,39,25,744,3);
    for(const f of [-1,1]){
      board(table,iron,926*s,850,312*f,12,52,108,3);
      bolt(table,pewter,934*s,850,334*f,9,'x');
      bolt(table,pewter,934*s,850,282*f,9,'x');
    }
  }
  finish(table);
  // The relief committee's painted banner hangs from five grommets.
  const cloth=group('Hand sewn union banner');
  const flag=material('Madder dyed union banner',0xa33325,.83);
  if(typeof document!=='undefined'){
    flag.color.set(0xffffff);
    flag.map=paint(1536,512,ctx=>{
      const rand=seedNoise(1900);
      const cream='#ffe7b4',gold='#e3a141',red='#a62a23';
      ctx.fillStyle=red;ctx.fillRect(0,0,1536,512);
      ctx.strokeStyle=gold;ctx.lineWidth=6;ctx.strokeRect(28,31,1480,448);
      ctx.lineWidth=3;ctx.strokeRect(40,44,1456,422);
      ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.font='900 157px Georgia,serif';
      ctx.fillStyle='#67251b';ctx.fillText('STRIKE KITCHEN',771,217,1400);
      ctx.fillStyle=cream;ctx.fillText('STRIKE KITCHEN',768,209,1400);
      ctx.fillStyle=gold;ctx.fillRect(222,308,1092,7);
      ctx.font='bold 72px Georgia,serif';ctx.fillStyle=cream;
      ctx.fillText('D O C K E R S’   U N I O N',768,386,1064);
      function star(x,y,r){
        ctx.beginPath();
        for(let i=0;i<10;i++){
          const a=i*pi/5,rad=i%2?r*.42:r;
          ctx.lineTo(x+rad*Math.sin(a),y-rad*Math.cos(a));
        }
        ctx.closePath();ctx.fill();
      }
      ctx.fillStyle=gold;star(768,88,35);
      for(const s of [-1,1]){
        star(768+595*s,387,25);
        ctx.fillRect(768+52*s,86,s*407,5);
        for(let i=0;i<6;i++){
          const x=768+s*(465+i*22);
          ctx.beginPath();ctx.ellipse(x,83,14,5,.46*s,0,2*pi);ctx.fill();
        }
      }
      for(let i=0;i<28000;i++){
        ctx.fillStyle=i%2?'rgba(70,11,9,.19)':'rgba(255,218,149,.14)';
        ctx.fillRect(rand()*1536,rand()*512,rand()*4,rand()*2);
      }
    });
  }
  const fabric=new THREE.PlaneGeometry(1,1,54,10);
  const {position,uv}=fabric.attributes;
  function drape(u,v){
    const dip=Math.sin(4*pi*u)**2;
    return [(u-.5)*1500,307+v*492-(12+12*(1-v))*dip-26*(1-v)*Math.sin(pi*u),
      351+(13*Math.sin(8*pi*u)+7*Math.sin(17*pi*u)+8*Math.cos(6*pi*u-2*v))*(1.3-v)+5*dip];
  }
  for(let i=0;i<position.count;i++)position.setXYZ(i,...drape(uv.getX(i),uv.getY(i)));
  fabric.computeVertexNormals();
  add(cloth,flag,fabric);
  clothBack.side=THREE.BackSide;add(cloth,clothBack,fabric,0,0,-2);
  for(let j=0;j<5;j++){
    const [x,y,z]=drape(.021+j*.2395,.94);
    bolt(cloth,brass,x,y,z+3,19);bolt(cloth,walnut,x,y,z+8,11);
    tube(cloth,honey,[[x,y,z+8],[x+3,y+27,z+15],[x,809,348],[x,808,319],[x,789,311]],6,7,6);
  }
  finish(cloth);
  // Raised trivet, large double-walled enamel stockpot and riveted bail handles.
  const pot=group('Soup cauldron',-492,879,-15);
  const vessel=(m,p,n=40)=>lathe(pot,m,0,0,0,p,n);
  vessel(iron,[[.01,0],[202,0],[211,6],[211,19],[204,25],[.01,25]]);
  vessel(enamel,[[.01,24],[211,24],[225,29],[236,44],[240,64],[246,373],[251,388],[252,400],[245,407],[238,400],[234,358]]);
  vessel(pewter,[[239,47],[243,48],[245,58],[243,63],[240,66]]);
  vessel(brass,[[245,344],[248,345],[248,352],[245,353]]);
  vessel(enamel,[[244,317],[248,318],[249,321],[248,324],[244,325]]);
  vessel(pewter,[[250,389],[257,392],[260,399],[257,405],[249,409],[239,405],[237,399],[238,389]]);
  vessel(iron,[[238,389],[233,359],[225,320],[.01,319]]);
  vessel(soup,[[234,358],[229,354],[142,354],[.01,354]]);
  for(const s of [-1,1]){
    for(const f of [-1,1]){
      board(pot,copper,s*239,299,55*f,18,80,38,6);
      for(const y of [271,327])bolt(pot,pewter,250*s,y,55*f,8,'x');
    }
    tube(pot,iron,[[s*241,298,-55],[s*289,317,-72],[s*322,324,-56],[s*322,324,56],[s*289,317,72],[s*241,298,55]],13,16);
    board(pot,walnut,s*322,324,0,31,30,95,9);
  }
  const rand=seedNoise(3751);
  for(let i=0;i<36;i++){
    const a=i*2.39996,r=Math.sqrt(i+1)*32.5,x=r*Math.cos(a),z=r*Math.sin(a);
    const m=i%4===0?potato:i%4===1?carrot:pea;
    if(m===pea)ellipsoid(pot,m,x,353,z,8,6,8,7,4);
    else if(m===carrot)add(pot,m,new THREE.CylinderGeometry(12,14,10,9),x,355,z).rotation.z=.4*rand();
    else board(pot,m,x,356,z,24,12,17,0).rotation.y=pi*rand();
  }
  finish(pot);
  const ladle=group('Ladle grip pivot');
  lathe(ladle,walnut,0,0,0,[[.1,-86],[11,-86],[13,-75],[12,36],[16,50],[13,59],[.1,61]],16);
  lathe(ladle,brass,0,0,0,[[8,-89],[13,-87],[13,-73],[10,-70]],14);
  tube(ladle,pewter,[[0,-78,0],[0,-204,0],[-6,-267,0],[-22,-282,0]],7,8);
  lathe(ladle,pewter,-64,-278,0,[[.01,-36],[23,-34],[39,-27],[48,-11],[48,0],[44,1],[42,-9],[32,-23],[.01,-30]],20);
  lathe(ladle,soup,-64,-278,0,[[43,-7],[.01,-7]],20);
  finish(ladle);
  // Pine bread tray with three hand-scored loaves.
  const tray=group('Bread ration tray',138,879,-54);
  board(tray,pine,0,12,0,480,24,454,4);
  for(const s of [-1,1]){
    board(tray,pine,229*s,69,0,21,112,451,3);
    for(const z of [-200,200])for(const y of [44,97])bolt(tray,iron,239*s,y,z,6,'x');
    for(const j of [0,1])board(tray,pine,0,39+j*46,215*s,448,43,20,3);
    for(const t of [-1,1]){
      board(tray,walnut,222*s,58,207*t,34,106,24,4);
      for(const y of [41,90])bolt(tray,iron,221*s,y,219*t,6);
    }
  }
  for(let i=0;i<3;i++){
    const x=(i-1)*138,y=88+i*3;
    ellipsoid(tray,loaf,x,y,0,71,78,186,20,12);
    for(let k=-1;k<=1;k++){
      const points=[];
      for(let j=-4;j<=4;j++){
        const u=10*j,z=k*78-u*.65;
        const h=y+78*Math.sqrt(1-(z/186)**2-(u/71)**2)-4-6*(j/4)**4;
        points.push([x+u,h,z]);
      }
      tube(tray,score,points,10,9,7);
    }
  }
  finish(tray);
  // Nested mess bowls, a waiting ration and two rolled-rim tin mugs.
  function bowl(p,y,band,top){
    const spin=(m,path)=>lathe(p,m,0,y,0,path,24);
    spin(china,[[.01,0],[52,0],[56,12],[86,33],[108,68],[111,79]]);
    spin(band,[[111,79],[114,90],[111,94],[105,94]]);
    if(top)spin(china,[[105,94],[98,68],[79,39],[46,17],[.01,17]]);
  }
  const stack=group('Enamel bowl stack',628,879,-106);
  for(let i=0;i<7;i++)bowl(stack,i*31,i===3?wine:seam,i===6);
  finish(stack);
  const ration=group('Bowl of soup',625,879,165);
  bowl(ration,0,wine,true);
  lathe(ration,soup,0,0,0,[[102,80],[.01,80]],28);
  for(let i=0;i<8;i++){
    const t=i*2.4;
    ellipsoid(ration,[pea,potato,carrot][i%3],24*Math.sqrt(i)*Math.sin(t),80,24*Math.sqrt(i)*Math.cos(t),9,4,7,7,4);
  }
  finish(ration);
  for(let i=0;i<2;i++){
    const mug=group('Tin mug '+(i+1),80+174*i,879,258);
    lathe(mug,i===0?seam:wine,0,0,0,[[.01,0],[51,0],[56,5],[57,103],[55,107]],22);
    lathe(mug,china,0,0,0,[[55,107],[51,106],[51,9],[.01,8]],22);
    lathe(mug,pewter,0,0,0,[[57,100],[60,103],[58,109],[51,109],[50,103]],22);
    tube(mug,pewter,[[53,19,0],[86,26,0],[92,56,0],[83,82,0],[54,88,0]],7,10);
    finish(mug);
  }
  setState(root,false);
  return root;
}
