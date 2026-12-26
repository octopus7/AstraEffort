import * as THREE from 'three';
export const view=[.415,.345,1];

// Hand-drawn geographic gores for a small wooden study globe.
// Longitudes are east-positive. The canvas retains the full polar caps.
function chart() {
  const c=document.createElement('canvas');
  c.width=2048;c.height=1024;
  const ctx=c.getContext('2d'),k=c.width/360;
  ctx.setTransform(k,0,0,-k,180*k,90*k);
  const sea=ctx.createLinearGradient(0,-90,0,90);
  for(const [t,v] of [[0,'#63978c'],[.21,'#367571'],[.5,'#367d7a'],[.77,'#27595e'],[1,'#638986']])sea.addColorStop(t,v);
  ctx.fillStyle=sea;ctx.fillRect(-180,-90,360,180);
  ctx.lineJoin='round';ctx.lineCap='round';
  const coast=[];
  function land(p,tint='#e8bd7a'){
    // Short, irregular engraving cuts to break up the long intervening shores.
    const cuts=[];
    p.forEach(([x,y],i)=>{
      const [xx,yy]=p[(i+1)%p.length],dx=xx-x,dy=yy-y,l=Math.hypot(dx,dy);
      cuts.push([x,y]);
      if(l<1.5||l>24)return;
      const n=Math.ceil(l/.7);
      for(let j=1;j<n;j++){
        const u=j/n,shift=(.33*Math.sin(i*7.27+j*2.4)+.22*Math.sin(j*11.3+i*5.13))*
          Math.sin(u*Math.PI)/l;
        cuts.push([x+u*dx-dy*shift,y+u*dy+dx*shift]);
      }
    });
    coast.push({p:cuts,tint});
  }
  land([[-17,15],[-16,22],[-13,27],[-10,29],[-6,36],[0,35],[8,37],[12,33],[20,32],[25,31],[32,31],
    [35,24],[39,16],[43,12],[50,12],[48,7],[42,1],[40,-5],[40,-12],[36,-18],[35,-23],[32,-26],[28,-33],
    [19,-35],[16,-30],[12,-21],[13,-13],[10,-6],[9,2],[6,5],[1,5],[-6,4],[-11,6]],'#ebb76b');
  land([[43,-13],[49,-12],[48,-20],[45,-25],[43,-23],[44,-19]],'#d2965c');
  // Atlantic and Mediterranean coast, Asia to the Pacific and Arctic shore.
  land([[-10,36],[-9,43],[-2,44],[-5,48],[2,51],[8,54],[12,55],[13,53],[19,54],[26,59],[23,60],
    [25,65],[20,63],[17,57],[13,56],[11,60],[7,58],[4,62],[15,68],[24,71],[34,69],[40,66],[37,64],
    [43,65],[45,68],[57,69],[62,68],[68,72],[71,68],[75,73],[85,74],[98,78],[106,75],[114,73],
    [122,74],[132,72],[145,72],[154,71],[162,69],[172,70],[180,67],[180,64],[173,63],[179,60],[167,59],
    [163,55],[158,51],[156,57],[162,61],[151,59],[143,59],[137,53],[140,47],[135,43],[130,42],[129,36],
    [126,35],[125,39],[121,40],[119,37],[122,36],[120,32],[121,29],[118,24],[110,21],[107,21],
    [109,16],[106,10],[102,11],[100,14],[100,8],[104,2],[102,2],[98,8],[97,16],[94,16],[91,22],
    [86,21],[81,16],[79,8],[76,9],[72,19],[69,22],[66,24],[60,25],[56,27],[51,28],[48,30],
    [50,25],[55,24],[57,26],[60,22],[56,18],[51,16],[46,13],[43,13],[40,20],[36,27],[34,29],
    [35,33],[36,36],[30,36],[26,38],[29,41],[26,40],[24,37],[22,38],[23,36],[20,38],[18,42],[13,45],
    [12,43],[16,41],[18,40],[16,38],[13,42],[9,44],[6,43],[3,42],[0,39],[-3,37]],'#dec084');
  land([[-9,50],[-5,52],[-4,55],[-6,58],[-3,59],[-2,56],[0,54],[2,52],[-1,51]],'#d59058');
  land([[-10,51],[-10,54],[-7,55],[-6,52]],'#dfc57e');
  land([[-24,64],[-22,66],[-15,66],[-13,64],[-18,63]],'#ecd79d');
  land([[8,55],[9,58],[11,57],[10,55]]);
  land([[8,39],[8,43],[10,42],[10,39]]);
  land([[12,38],[16,38],[15,36]]);
  land([[32,34],[34,35],[32,35]]);
  land([[137,34],[132,33],[130,31],[129,34],[134,35],[138,37],[140,41],[142,40],[140,35]],'#d99257');
  land([[140,42],[141,46],[145,44],[144,42]]);
  land([[142,47],[141,51],[143,54],[144,48]]);
  land([[79,9],[81,9],[82,6],[80,6]]);
  land([[120,22],[121,25],[122,24],[121,22]]);
  land([[95,6],[100,4],[106,-4],[105,-6],[100,-3]]);
  land([[105,-6],[114,-7],[115,-9],[107,-8]]);
  land([[109,1],[114,4],[117,7],[119,3],[116,-4],[111,-3]],'#d8a164');
  land([[121,18],[124,18],[124,13],[121,14]]);
  land([[124,10],[127,9],[126,5],[123,7]]);
  land([[121,1],[125,2],[123,-1],[125,-4],[122,-3],[120,-5],[119,-1]]);
  land([[131,-2],[138,-3],[141,-2],[150,-6],[151,-10],[146,-8],[142,-9],[137,-5],[132,-5]]);
  land([[113,-22],[118,-19],[122,-17],[126,-14],[131,-13],[135,-12],[138,-17],[141,-17],[143,-11],[146,-17],
    [152,-24],[153,-29],[150,-34],[147,-38],[141,-38],[138,-35],[135,-34],[132,-31],[126,-32],[122,-34],[116,-35],[114,-29]],
    '#df9f62');
  land([[144,-40],[148,-41],[147,-44],[145,-43]]);
  land([[166,-46],[171,-42],[174,-41],[172,-44],[168,-47]]);
  land([[174,-41],[176,-38],[174,-35],[178,-38],[176,-41]]);
  // The Americas and their Arctic islands.
  land([[-168,65],[-164,69],[-156,71],[-149,70],[-140,70],[-132,69],[-127,70],[-116,68],[-109,69],
    [-101,67],[-95,68],[-89,65],[-94,59],[-87,56],[-82,53],[-79,55],[-78,59],[-78,62],[-68,60],[-64,56],
    [-59,53],[-56,50],[-63,50],[-66,48],[-60,46],[-65,44],[-70,43],[-74,40],[-75,35],[-80,32],[-80,26],[-82,25],
    [-84,29],[-90,29],[-96,28],[-98,23],[-96,19],[-91,19],[-89,21],[-87,21],[-88,17],[-84,15],[-83,11],[-79,9],
    [-77,9],[-78,7],[-84,9],[-89,13],[-94,16],[-102,18],[-106,22],[-110,28],[-114,31],[-111,25],[-110,23],
    [-114,26],[-117,32],[-122,37],[-124,43],[-124,49],[-128,51],[-131,55],[-136,58],[-142,60],[-150,61],
    [-155,58],[-163,55],[-165,56],[-158,59],[-165,62],[-161,64]],'#e0b16e');
  land([[-74,60],[-78,63],[-86,66],[-89,71],[-79,73],[-70,71],[-65,67],[-62,64],[-66,63]],'#ead9a0');
  land([[-123,71],[-119,75],[-110,76],[-104,73],[-107,70],[-116,71]]);
  land([[-100,72],[-100,77],[-92,77],[-94,73]]);
  land([[-88,75],[-89,80],[-81,83],[-67,82],[-75,78],[-78,75]],'#ebd3a4');
  land([[-72,78],[-62,81],[-47,84],[-29,83],[-18,81],[-13,76],[-22,71],[-20,67],[-36,65],
    [-44,60],[-48,61],[-52,66],[-57,73],[-64,76]],'#eddeb4');
  land([[-59,47],[-56,51],[-53,47],[-55,46]]);
  land([[-85,22],[-81,23],[-75,21],[-74,20],[-79,21]]);
  land([[-74,20],[-70,20],[-68,18],[-73,18]]);
  land([[-80,9],[-75,11],[-71,12],[-66,10],[-60,8],[-55,5],[-51,3],[-49,-1],[-42,-3],[-35,-6],
    [-35,-10],[-39,-16],[-41,-22],[-47,-25],[-49,-28],[-53,-33],[-58,-35],[-57,-38],[-62,-40],[-65,-45],
    [-69,-50],[-65,-55],[-70,-55],[-75,-52],[-74,-45],[-73,-41],[-72,-36],[-70,-29],[-70,-20],
    [-74,-16],[-79,-10],[-81,-4],[-79,0],[-77,5]],'#e8ba76');
  land([[-180,-78],[-150,-76],[-125,-73],[-102,-74],[-80,-71],[-64,-63],[-60,-65],[-72,-76],[-56,-79],
    [-30,-75],[-17,-70],[3,-70],[25,-69],[47,-66],[62,-68],[84,-66],[110,-66],[133,-67],[158,-70],[168,-78],
    [180,-78],[180,-91],[-180,-91]],'#eddfb5');
  function path(p) {
    ctx.beginPath();
    p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();
  }
  for(const {p} of coast){
    path(p);ctx.strokeStyle='rgba(167,210,171,.28)';ctx.lineWidth=2.35;ctx.stroke();
  }
  for(const {p,tint} of coast){
    path(p);ctx.strokeStyle='#785037';ctx.lineWidth=.65;ctx.stroke();ctx.fillStyle=tint;ctx.fill();
    ctx.save();ctx.clip();
    ctx.strokeStyle='#f2d695';ctx.lineWidth=1.35;ctx.stroke();ctx.restore();
  }
  const lakes=[
    [[28,41],[32,44],[36,45],[41,42],[39,41],[34,42]],
    [[48,47],[51,47],[54,42],[53,38],[49,37],[50,42]],
    [[31,0],[34,0],[33,-3],[31,-2]],
    [[-92,48],[-87,49],[-84,46],[-83,43],[-82,42],[-84,42],[-86,46],[-87,42],[-88,45],[-87,47]],
    [[-80,44],[-77,44],[-79,43]],[[105,53],[109,56],[108,53],[105,52]]
  ];
  for(const p of lakes){path(p);ctx.fillStyle='#4e857d';ctx.fill();}
  // Brown etched relief and the larger rivers are part of the print.
  const ridges=[
    [[-8,31],[1,34],[7,35]],[[6,45],[10,47],[15,47]],[[20,49],[25,47],[26,45]],
    [[70,35],[77,32],[85,29],[92,28],[97,29]],[[43,42],[48,42]],
    [[-73,10],[-77,1],[-75,-10],[-69,-19],[-70,-35],[-73,-46]],
    [[-125,54],[-116,45],[-109,38],[-106,29]],[[29,4],[29,-4],[34,-12]]
  ];
  for(const p of ridges)for(let i=1;i<p.length;i++){
    const [x,y]=p[i-1],[xx,yy]=p[i],n=Math.ceil(Math.hypot(xx-x,yy-y)/1.35);
    for(let j=0;j<n;j++){
      const a=x+(xx-x)*j/n,b=y+(yy-y)*j/n+.31*Math.sin(j*5.4);
      path([[a-.95,b-.6],[a,b+1],[a+.82,b-.45]]);
      ctx.fillStyle='rgba(131,71,37,.48)';ctx.fill();
    }
  }
  const rivers=[
    [[32,0],[31,4],[30,7],[31,11],[33,16],[34,19],[31,22],[33,24],[31,28],[31,31]],
    [[33,15],[36,13],[37,12]],[[10,-6],[14,-5],[18,-1],[20,2],[24,2],[26,-2],[26,-7]],
    [[-10,10],[-6,14],[-3,17],[0,16],[3,12],[5,9],[7,7],[5,5]],
    [[-74,-9],[-73,-5],[-68,-3],[-64,-4],[-59,-2],[-54,-2],[-49,-1]],
    [[-91,29],[-92,34],[-90,38],[-91,41],[-94,45]],
    [[78,30],[80,27],[84,26],[87,25],[90,22]],[[98,32],[102,30],[107,29],[112,31],[116,30],[121,32]],
    [[9,48],[14,48],[18,47],[20,45],[23,44],[27,44],[29,45]]
  ];
  for(const p of rivers){
    ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
    ctx.strokeStyle='#4e8075';ctx.lineWidth=.32;ctx.stroke();
  }
  // Fine engraved graticule and the two tropics.
  for(let a=-180;a<=180;a+=15){
    ctx.beginPath();ctx.moveTo(a,-90);ctx.lineTo(a,90);
    if(Math.abs(a)<90){ctx.moveTo(-180,a);ctx.lineTo(180,a);}
    ctx.lineWidth=a%45?.22:.32;ctx.strokeStyle='rgba(53,54,32,.45)';ctx.stroke();
  }
  ctx.setLineDash([1,.7]);
  for(const y of [-66.56,-23.44,23.44,66.56]){
    ctx.beginPath();ctx.moveTo(-180,y);ctx.lineTo(180,y);ctx.strokeStyle='#f6d397';ctx.lineWidth=.24;ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.fillStyle='#af5b37';ctx.fillRect(-180,-.22,360,.44);
  for(const [x,y] of [[-36,13],[81,-28],[-138,-15]]) {
    ctx.save();ctx.translate(x,y);
    for(let i=0;i<8;i++){
      const l=i%2?4:8;
      path([[0,l],[-1.1,1.2],[0,0]]);ctx.fillStyle='#ffdfa0';ctx.fill();
      path([[0,l],[1.1,1.2],[0,0]]);ctx.fillStyle='#8c482d';ctx.fill();
      ctx.rotate(Math.PI/4);
    }
    ctx.beginPath();ctx.arc(0,0,4.85,0,Math.PI*2);ctx.lineWidth=.34;ctx.strokeStyle='#ffd992';ctx.stroke();
    ctx.restore();
  }
  // Restrained paper fleck and uneven colour between the paper gores.
  let seed=1693;
  function random(){seed=(seed*16807)%2147483647;return seed/2147483647;}
  for(let i=0;i<9500;i++){
    ctx.fillStyle=i%2?'rgba(255,222,135,.075)':'rgba(68,30,21,.065)';
    ctx.fillRect(random()*360-180,random()*180-90,.18+random()*1.1,.28+random()*.28);
  }
  for(let u=-180;u<180;u+=30){
    const g=ctx.createLinearGradient(u,0,u+30,0);
    g.addColorStop(0,'#2f1c1225');g.addColorStop(.055,'#3a160d09');g.addColorStop(1,'#fff4be08');
    ctx.fillStyle=g;ctx.fillRect(u,-90,30,180);
  }
  const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;
  map.wrapS=THREE.RepeatWrapping;map.anisotropy=4;return map;
}

function walnut() {
  const c=document.createElement('canvas');c.width=512;c.height=512;
  const ctx=c.getContext('2d');ctx.fillStyle='#a95731';ctx.fillRect(0,0,512,512);
  for(let i=0;i<330;i++){
    const x=i*1.73-22,a=.7+.3*Math.sin(i*1.8);
    ctx.lineWidth=.65+3*a;
    ctx.strokeStyle=i%3?'rgba(66,21,12,.19)':'rgba(252,166,92,.20)';
    ctx.beginPath();
    for(let t=0;t<=64;t++){
      const u=x+Math.sin(t*.21+x*.025)*7+Math.sin(t*.38+i*.13)*a*2;
      if(t)ctx.lineTo(u,t*8);else ctx.moveTo(u,0);
    }
    ctx.stroke();
  }
  const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;
  map.wrapS=map.wrapT=THREE.RepeatWrapping;return map;
}

export function createProp() {
  const group=new THREE.Group();group.scale.setScalar(.001);
  const pi=Math.PI,tau=pi*2,h=315,R=128;
  function finish(name,color,metalness,roughness,extra={}){
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness,...extra});
  }
  const grain=walnut();
  const wood=finish('Shellac over turned walnut',0xffe4d3,.08,.295,{map:grain});
  const umber=finish('Dark end grain walnut',0x994d34,.1,.355,{map:grain});
  const gold=finish('Satin brass meridian',0xc58942,.7,.315);
  const trim=finish('Burnished brass edging',0xf2c577,.73,.265);
  const dark=finish('Oxidised bronze engraving',0x59341b,.44,.44);
  const vellum=finish('Varnished terrestrial chart',0xf1e5d3,.025,.49,{map:chart()});
  const maple=finish('Pale boxwood inlay',0xd6a367,.03,.4);
  function put(g,m,x=0,y=0,z=0,host=group) {
    const o=new THREE.Mesh(g,m);o.position.set(x,y,z);host.add(o);return o;
  }
  function lathe(m,pts,n=44,x=0,y=0,z=0,host=group) {
    const geo=new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(...p)),n);
    return put(geo,m,x,y,z,host);
  }
  function bead(m,r,t,y,n=48) {
    const o=put(new THREE.TorusGeometry(r,t,7,n),m,0,y);o.rotation.x=pi/2;return o;
  }
  const globe=new THREE.Group();globe.position.y=h;group.add(globe);
  globe.rotation.z=-23.44*pi/180;
  const ball=put(new THREE.SphereGeometry(R,76,48),vellum,0,0,0,globe);
  ball.rotation.y=-pi/2+.08;
  // Full graduated meridian, two pole pins and altitude clamp.
  const band=lathe(gold,[[133,-3],[134,-4],[144,-4],[145,-3],[145,3],[144,4],[134,4],[133,3],[133,-3]],80,0,h);
  band.rotation.x=pi/2;
  for(const d of [-1,1]){
    const p=[[0,126],[9,126],[10,128],[9,130],[5,131],[5,145],[7,146],[7,149],[5,150],[5,154],[3,156],[0,156]];
    lathe(trim,d>0?p:p.map(([r,y])=>[r,-y]).reverse(),20,0,0,0,globe);
  }
  // Engraved lines are batched into a single set of narrow, inset strips.
  function graduation(n,r,len,major,at,y,vertical,m){
    const pos=[],idx=[];
    for(let i=0;i<n;i++){
      const a=i*tau/n,c=Math.cos(a),s=Math.sin(a);
      const l=i%major===0?len:i%2?len*.39:len*.6,w=i%major===0?1.06:.45,j=pos.length/3;
      for(const [rr,v] of [[r,-w],[r+l,-w],[r+l,w],[r,w]]){
        const x=rr*s+v*c,t=rr*c-v*s;
        pos.push(...(vertical?[x,y+t,at]:[x,y,t]));
      }
      if(vertical&&at>0)idx.push(j,j+2,j+1,j,j+3,j+2);
      else idx.push(j,j+1,j+2,j,j+2,j+3);
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
    put(g,m);
  }
  // At zero angle the first strip runs up the Y axis, then right along +X.
  for(const z of [-4.15,4.15])graduation(120,134.5,8.6,5,z,h,true,dark);
  // A solid walnut horizon with pale graduated inlay and brass fillets.
  lathe(wood,[[146,h-8],[150,h-10],[163,h-10],[167,h-9],[169,h-6],[169,h+5],[167,h+8],
    [164,h+9],[149,h+9],[146,h+7],[146,h-8]],80);
  bead(trim,167.7,1.15,h+6.4,72);bead(gold,167.7,1.25,h-7.4,72);
  lathe(maple,[[165,h+8.6],[164,h+9.6],[149,h+9.6],[148,h+8.5]],72);
  graduation(144,150,12,6,0,h+9.75,false,dark);
  // The two brass seats receive the meridian at the horizon.
  for(const d of [-1,1]){
    put(new THREE.BoxGeometry(14,13,12),gold,d*145,h,0);
    lathe(trim,[[0,0],[5,0],[5,3],[4,4],[0,4]],16,156*d,h+9,0);
    put(new THREE.BoxGeometry(6,.35,1),dark,156*d,h+13,0);
  }
  // Weighted turned foot with a separate collar and centre post below the south arc.
  lathe(umber,[[0,0],[90,0],[93,1],[94,6],[93,9],[86,11],[0,11]],56);
  lathe(wood,[[0,8],[88,8],[91,10],[92,13],[90,16],[87,17],[79,18],[77,21],[71,23],
    [61,30],[48,35],[36,38],[31,41],[28,45],[28,49],[25,51],[0,51]],56);
  bead(trim,90,1,16);bead(gold,77,1.4,21);
  lathe(wood,[[0,48],[25,48],[26,52],[22,57],[21,64],[24,71],[31,78],[35,87],[35,95],
    [32,101],[25,106],[25,112],[30,116],[31,123],[28,127],[19,130],[14,135],[12,146],[14,155],[17,159],[0,159]]);
  bead(umber,25,2,52);bead(trim,22,1.25,64);bead(gold,34,1.85,91);
  bead(umber,26,2,113);bead(trim,29,1.6,125);
  lathe(gold,[[0,157],[17,157],[18,160],[16,164],[10,167],[9,174],[0,174]],28);
  for(let i=0;i<3;i++){
    const a=i*tau/3-pi/5,s=Math.sin(a),c=Math.cos(a);
    const curve=[[21,111,10],[46,123,13],[81,137,12],[114,155,11],[140,180,10],[154,213,8],[158,249,7],[158,287,10],[158,301,10]];
    // Steam-bent staves use a varying section, with the grain running along their length.
    const axis=new THREE.CatmullRomCurve3(curve.map(([r,y,t])=>new THREE.Vector3(r,y,t)));
    const verts=[],uv=[],idx=[],n=26,sides=12;
    for(let j=0;j<=n;j++){
      const p=axis.getPoint(j/n),t=axis.getTangent(j/n);
      const den=Math.hypot(t.x,t.y);
      for(let k=0;k<=sides;k++){
        const b=k*tau/sides,f=p.z*Math.cos(b)/den,rr=p.x+t.y*f,w=Math.sin(b)*p.z*.85;
        verts.push(rr*s+w*c,p.y-t.x*f,rr*c-w*s);
        uv.push(k/sides,j/n);
        const u=j*(sides+1)+k;
        if(k&&j)idx.push(u-sides-2,u-sides-1,u,u-sides-2,u,u-1);
      }
    }
    const g=new THREE.BufferGeometry();g.setIndex(idx);
    g.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals();
    put(g,wood);
    lathe(gold,[[7,273],[10,275],[10,283],[12,287],[12,291],[14,293],[14,299],[16,301],[16,305],[0,307]],
      22,158*s,0,158*c);
    lathe(umber,[[10,282],[11,283],[11,286],[10,287]],22,158*s,0,158*c);
  }
  return group;
}
