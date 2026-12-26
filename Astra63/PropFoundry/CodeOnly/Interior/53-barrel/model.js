import * as THREE from 'three';

// The Merry Monarch
export const view = [0.84, 0.405, 1];
const TAU = Math.PI * 2;
const { sin, cos, sqrt } = Math;
const V = THREE.Vector3;

// Grain is drawn along the length of a board. Streams split and rejoin around knots.
function oakPainting() {
  let seed = 535735;
  const roll = () => ((seed = (Math.imul(seed,1664525) + 1013904223) >>> 0) / 4294967296);
  const atlas = (size, paint, height=size) => {
    const sheet = document.createElement('canvas');
    sheet.width = size; sheet.height = height;
    paint(sheet.getContext('2d'), size);
    const map = new THREE.CanvasTexture(sheet);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 8;
    return map;
  };

  function board(c,w,h,light) {
    c.save();
    c.beginPath(); c.rect(0,0,w,h); c.clip();
    const ochre = light ? ['#b96b37','#e99a4a','#ffc16c','#ed9c4f','#be6c36'] :
                          ['#883d22','#b8592c','#d87937','#c26730','#944223'];
    const stain = c.createLinearGradient(0,0,0,h);
    [0,.09,.42,.88,1].forEach((t,i)=>stain.addColorStop(t,ochre[i]));
    c.fillStyle = stain;
    c.fillRect(0,0,w,h);
    const kx = (.12+.76*roll())*w, ky=(.25+.5*roll())*h;
    const kw = (.22+.3*roll())*h;
    const knot = roll()>.33;
    const a = roll()*TAU, b = roll()*TAU, f=3+6*roll();
    function grain(x,y) {
      let bend = sin(f*x/w + a + y/h)*.043 + sin(15*x/w + b)*.018 + sin(29*x/w + a + y/h*2)*.008;
      if (knot) {
        const d=(y-ky)/h, dx=(x-kx)/kw;
        bend += (d < 0 ? -.174 : .174)*Math.exp(-d*d*12-dx*dx*.72);
      }
      return bend*h+y;
    }
    for (let i=0; i<38; ++i) {
      const y=roll()*h, x0=(roll()-.2)*w, len=w*(.05+.63*roll());
      let width = (i<9 ? (.025 + roll()*.046) : (.003+roll()*.011))*h;
      const n=42;
      c.fillStyle = i<9 ? (i%2 ? '#ffe69835' : '#7a29112a') : (i%3 ? '#67220b63' : '#fff0a075');
      c.beginPath();
      for(let j=0;j<=n;j++) {
        const x=x0+j*len/n;
        c.lineTo(x,grain(x,y));
      }
      for(let j=n;j>=0;j--) {
        const x=x0+j*len/n;
        c.lineTo(x,grain(x,y)+width*sin(j*Math.PI/n)*(1+.34*sin(j*.32)));
      }
      c.fill();
    }
    if(knot){
      c.save(); c.translate(kx,ky); c.rotate((roll()-.5)*.2);
      ['#8030145d','#ffce6e72','#76261584','#e07a2eaa','#793014be'].forEach((color,i)=>{
        const r=1-i*.187;
        c.fillStyle=color;
        c.beginPath(); c.moveTo(-kw*r,0);
        c.bezierCurveTo(-kw*r*.42,-h*r*.21,kw*r*.42,-h*r*.164,kw*r,0);
        c.bezierCurveTo(kw*r*.27,h*r*.153,-kw*r*.55,h*r*.168,-kw*r,0);
        c.fill();
      });
      c.restore();
    }
    for(let i=0;i<7;i++) {
      const y=h*roll(), x=(i%2)*w, length=(x?-1:1)*w*(.015+.133*roll());
      c.fillStyle='#64200879'; c.beginPath(); c.moveTo(x,y);
      c.lineTo(x+length*.46,y+h*.012); c.lineTo(x+length,y-h*.01);
      c.lineTo(x+length*.36,y+h*.029); c.lineTo(x,y+h*.044); c.fill();
    }
    c.restore();
  }

  // A cooper's hot stamp, laid out on the head before cutting the individual boards.
  function brand(c,rear) {
    const fill = (path) => c.fill(new Path2D(path),'evenodd');
    const mirror = paint => {
      paint(); c.save(); c.translate(1000,0); c.scale(-1,1); paint(); c.restore();
    };
    const crown = () => {
      fill('M292 58 Q348 86 402 149 L500 7 598 149 Q652 86 708 58 L666 212 Q500 173 334 212 Z M500 88 L468 135 500 166 532 135 Z M343 128 L355 181 385 169 Z M657 128 L645 181 615 169 Z');
      fill('M330 226 Q500 187 670 226 L661 261 Q500 223 339 261Z');
    };
    mirror(()=>{
      fill('M381 733 C70 655 46 384 117 229 C57 456 185 645 402 720 Z');
      for(let i=0;i<6;i++){
        const t=i/6;
        const x=98+185*t*t, y=278+403*t-22*t*t;
        c.save(); c.translate(x,y); c.rotate(-.007-i*.162); c.scale(1+t*.22,1+t*.22);
        fill('M-8 1 Q-62 -20 -62 -102 Q-3 -51 -8 1 Z M8 -23 Q4 -85 62 -111 Q54 -43 8 -23Z');
        c.restore();
      }
      fill('M113 214 Q96 142 164 85 Q169 155 113 214Z');
      fill('M224 139 Q229 200 270 207 Q229 216 224 267 Q214 215 177 207 Q216 197 224 139Z');
    });
    if(rear){
      c.save(); c.translate(-182,140); c.scale(1.364,1.364); crown(); c.restore();
      fill('M500 519 L541 581 500 650 459 581 Z');
      return;
    }
    crown();
    mirror(()=>{
      fill('M338 279 L404 266 Q336 335 346 383 L285 427 Q225 407 240 361 Q258 383 283 363 Q235 358 248 324 Q305 361 338 279Z');
      fill('M474 341 Q412 271 360 343 Q402 228 472 296Z');
      fill('M383 379 Q414 300 466 376 Q423 351 383 379Z');
    });
    fill('M268 534 Q336 570 417 537 Q500 580 583 537 Q664 570 732 534 Q717 612 638 677 L645 618 Q612 692 534 729 L558 665 L500 778 L442 665 466 729 Q388 692 355 618 L362 677 Q283 612 268 534 Z M424 562 Q500 686 576 562 Q500 601 424 562 Z');
    fill('M431 423 C438 371 562 371 569 423 Q500 482 431 423 Z');
    mirror(()=>{
      fill('M500 471 Q438 448 416 407 C353 396 309 522 241 485 C225 473 235 452 257 467 C255 421 192 428 199 476 C208 551 373 599 500 499 Z M302 513 Q361 517 430 454 Q387 528 302 513Z');
    });
  }

  const strips = atlas(1536,(c,n)=>{
    for(let i=0;i<10;i++){
      c.save(); c.translate(0,n*i/10); board(c,n,n/10+1,false); c.restore();
    }
  });
  const block = atlas(1024,(c,n)=>{
    for(let i=0;i<3;i++){
      c.save(); c.translate(0,n*i/3); board(c,n,n/3+1,false); c.restore();
    }
  });
  const faces = [false,true].map(rear => atlas(rear?768:1536,(c,n)=>{
    for(let i=0;i<9;i++){
      c.save(); c.translate((i+1)*n/9,0); c.rotate(Math.PI/2);
      board(c,n,n/9+1,true); c.restore();
    }
    const border=c.createRadialGradient(n*.47,n*.36,n*.16,n*.5,n*.5,n*.509);
    border.addColorStop(0,'#fff7a419'); border.addColorStop(.72,'#7c270e0a'); border.addColorStop(.93,'#60190361'); border.addColorStop(1,'#39130be5');
    c.fillStyle=border; c.fillRect(0,0,n,n);
    c.save(); c.scale(n/1000,n/1000);
    c.translate(rear?88:122,rear?164:95); c.scale(rear?.824:.756,rear?.824:.684);
    for(const [color,y,blur] of [['#5218059d',0,5],['#ffd588',5,0],['#5b352e',0,0]]){
      c.save(); c.translate(0,y); c.fillStyle=color; c.shadowColor=color; c.shadowBlur=blur;
      if(!blur&&!y)c.globalCompositeOperation='multiply';
      brand(c,rear); c.restore();
    }
    c.restore();
    if(!rear){
      const shadow=c.createRadialGradient(n*.505,n*.795,n*.119,n*.505,n*.795,n*.178);
      shadow.addColorStop(0,'#58220bbd'); shadow.addColorStop(.33,'#69250861'); shadow.addColorStop(1,'#56200900');
      c.fillStyle=shadow; c.fillRect(0,0,n,n);
    }
  }));
  const forged=atlas(1024,(c,n)=>{
    c.fillStyle='#e0e7ec'; c.fillRect(0,0,n,96);
    for(let i=0;i<80;i++){
      const x=roll()*n, y=roll()*96, w=8+67*roll();
      c.fillStyle=i%2?'#59617a16':'#ffffff40';
      c.beginPath(); c.moveTo(x,y); c.lineTo(x+w*.4,y+2+roll()*6); c.lineTo(x+w,y-3);
      c.closePath(); c.fill();
    }
    for(let i=0;i<18;i++){
      const x=roll()*n,s=i%2?-1:1,y=s<0?72:24,d=5+roll()*15;
      c.fillStyle='#788291a0'; c.beginPath();
      c.moveTo(x,y); c.lineTo(x+2,y); c.lineTo(x+d*.43,y+s*d); c.fill();
      c.fillStyle='#ffffff'; c.beginPath();
      c.moveTo(x+1.5,y); c.lineTo(x+3,y); c.lineTo(x+d*.43,y+s*d); c.fill();
    }
  },96);
  return {strips,faces,block,forged};
}

export function createProp() {
  const prop = new THREE.Group();
  prop.name='The Merry Monarch • tavern cask';
  const art=oakPainting();
  function metal(name,color,metalness=.55,roughness=.37,map=null){
    return new THREE.MeshStandardMaterial({name, color, metalness, roughness, vertexColors:true, map});
  }
  const oak=metal('Quarter-sawn oak • amber oil',0xfff6e5,.02,.63,art.strips);
  const walnut=metal('Trestle oak • red walnut stain',0xaf998a,.025,.62,art.strips);
  const yoke=metal('Quartered oak • laminated saddle',0xa89282,.03,.62,art.block);
  const head=art.faces.map((m,i)=>metal(i?'Firebrand • royal maker’s mark':'Firebrand • the merry king',0xfff7eb,.012,.66,m));
  const gap=metal('Dark pitch in the seams',0x371e20,.08,.76);
  const hoop=metal('Blued iron • ocean patina',0x365465,.57,.37);
  const forged=metal('Hammered steel • worn bluing',0x416074,.57,.36,art.forged);
  const highIron=metal('Burnished steel ridges',0x658291,.62,.35);
  const bronze=metal('Deep antique bronze',0x995827,.61,.41);
  const brass=metal('Chased golden brass',0xe5a447,.66,.31);
  const gilt=metal('Polished brass fillets',0xffd575,.66,.265);
  const red=metal('Oxblood lacquer',0xb82421,.16,.28);
  const enamel=metal('Glazed tankard • malachite',0x05868c,.32,.235);
  const cream=metal('Whipped ale foam',0xeee0bc,.0,.68);
  const ale=metal('Autumn honey ale',0xf79412,.2,.17);
  function group(parent,name,x=0,y=0,z=0){
    const g=new THREE.Group(); g.name=name; g.position.set(x,y,z); parent.add(g); return g;
  }
  function put(parent,name,geometry,mat){
    if(!geometry.hasAttribute('color')){
      const colors=new Float32Array(geometry.getAttribute('position').count*3).fill(1);
      geometry.setAttribute('color',new THREE.BufferAttribute(colors,3));
    }
    const m=new THREE.Mesh(geometry,mat); m.name=name;
    parent.add(m); return m;
  }
  // Profile loft. A point stores coordinates, grain coordinates and a linear light multiplier.
  function loft(parent,name,mat,rows,seam=true){
    const geom=new THREE.BufferGeometry(), points=[],uv=[],colors=[],ix=[];
    const cols=rows[0].length;
    rows.forEach((row,j)=>row.forEach(([x,y,z,u,v,s=1],i)=>{
      points.push(x,y,z); uv.push(u,v);
      if(Array.isArray(s)) colors.push(...s); else colors.push(s,s,s);
      if(i&&j){
        const a=j*cols+i-cols-1, b=a+1, c=b+cols, d=a+cols;
        if(i>0 && !(row[i-1][0]===x && row[i-1][1]===y && row[i-1][2]===z)) ix.push(b,c,d);
        const l=rows[j-1][i-1],r=rows[j-1][i];
        if(!(l[0]===r[0]&&l[1]===r[1]&&l[2]===r[2])) ix.push(a,b,d);
      }
    }));
    geom.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
    geom.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    geom.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    geom.setIndex(ix); geom.computeVertexNormals();
    if(seam){
      const n=geom.getAttribute('normal');
      for(let j=0;j<rows.length;j++){
        const k=j*cols,last=k+cols-1;
        const normal=new V().fromBufferAttribute(n,k).add(new V().fromBufferAttribute(n,last)).normalize();
        n.setXYZ(k,normal.x,normal.y,normal.z); n.setXYZ(last,normal.x,normal.y,normal.z);
      }
    }
    return put(parent,name,geom,mat);
  }
  function turn(parent,name,mat,center,axis,profile,n=32,phase=0){
    const [x,y,z]=center;
    return loft(parent,name,mat,profile.map(([d,r,s],j)=>Array.from({length:n+1},(_,i)=>{
      const a=i/n*TAU+phase, ca=r*cos(a),sa=r*sin(a);
      const p=axis==='z'?[x+ca,y+sa,z+d]:axis==='y'?[x+sa,y+d,z+ca]:[x+d,y+ca,z+sa];
      return [...p,i/n,j/(profile.length-1),s];
    })));
  }
  function jewel(parent,name,mat,x,y,z,rx,ry,rz,n=12,h=8){
    const geometry=new THREE.SphereGeometry(1,n,h);
    const p=geometry.attributes.position, color=[];
    for(let i=0;i<p.count;i++){
      const s=.94+.17*p.getY(i);
      color.push(s,s,s);
    }
    geometry.setAttribute('color',new THREE.Float32BufferAttribute(color,3));
    const m=put(parent,name,geometry,mat);
    m.scale.set(rx,ry,rz); m.position.set(x,y,z); return m;
  }
  function path(parent,name,mat,pts,radius,steps=24,n=10,closed=false){
    const curve=new THREE.CatmullRomCurve3(pts.map(p=>new V(...p)),closed);
    const geom=new THREE.TubeGeometry(curve,steps,radius,n,closed);
    return put(parent,name,geom,mat);
  }
  // Shape coordinates are in the local XY plane. Z is measured at the centre of the stock.
  function carved(parent,name,mat,pts,z,depth,bevel=.004,wood=-1){
    const shape=new THREE.Shape(pts.map(([x,y])=>new THREE.Vector2(x,y)));
    const geom=new THREE.ExtrudeGeometry(shape,{depth:depth-2*bevel,bevelEnabled:true,bevelSize:bevel,bevelThickness:bevel,bevelSegments:2});
    geom.translate(0,0,bevel-depth*.5);
    if(wood>=0){
      geom.computeBoundingBox();
      const {min,max}=geom.boundingBox;
      const pos=geom.attributes.position, uv=geom.attributes.uv, n=geom.attributes.normal;
      const shades=[];
      for(let i=0;i<pos.count;i++){
        const a=(pos.getX(i)-min.x)/(max.x-min.x),b=(pos.getY(i)-min.y)/(max.y-min.y);
        const t=(pos.getZ(i)-min.z)/depth;
        const v=Math.abs(n.getY(i))>.75?t:b;
        const along=Math.abs(n.getX(i))>.68?.28+.21*t:a;
        if(mat===yoke)uv.setXY(i,.005+.99*along,.01+.98*v);
        else uv.setXY(i,.008+.984*along,1-(wood+.015+.97*v)/10);
        let k=.69+.34*b+.11*n.getY(i);
        if(mat===yoke){
          const d=Math.max(0,Math.hypot(pos.getX(i),pos.getY(i)-Y)-.636);
          k*=1-.51*Math.exp(-d*15);
        }
        shades.push(k,k,k);
      }
      geom.setAttribute('color',new THREE.Float32BufferAttribute(shades,3));
    }
    const m=put(parent,name,geom,mat); m.position.z=z; return m;
  }
  const center=[0,0,0], Y=1.03;
  const cask=group(prop,'Cooperage',0,Y);
  const R=z=>.664-.106*(z/.76)**2;
  // Hollow core, visible only deep in the joints.
  const inside=Array.from({length:13},(_,i)=>{
    const z=(i-6)*.124; return [z,R(z)-.012,.7];
  });
  turn(cask,'Pitch caulking',gap,center,'z',[[-.69,0],[-.69,.48],...inside,[.69,.48],[.69,0]],48);
  const barrelProfile=[[-.737,.478,.65],[-.753,.49,.98],[-.759,.501,1.14],[-.759,.541,1.03],[-.752,.557,1.17]];
  const along=[...barrelProfile];
  const slices=[.045,.102,.142,.158,.179,.191,.23,.268,.278,.294,.33,.392,.44,.51,.562,.585,.598,.61,.662,.723,.73,.735];
  for(const z of [...slices.slice().reverse().map(t=>-t),0,...slices]){
    const d=Math.min(Math.abs(Math.abs(z)-.23)-.046,Math.abs(Math.abs(z)-.666)-.063);
    along.push([z,R(z),1-.39*Math.exp(-Math.max(0,d)*45)]);
  }
  along.push(...barrelProfile.slice().reverse().map(([z,r,k])=>[-z,r,k]));
  for(let j=0;j<20;j++){
    const shade=.875+.118*cos(j*2.241)+.06*sin(j*.72), idx=(j*7)%10;
    const rows=along.map(([z,r,k],l)=>{
      const fromEdge=Math.min(l,along.length-1-l);
      const u=.01+.98*(.79*z/.76*.5+.5+.1*Math.sign(z)*Math.max(0,1-fromEdge/5));
      return [[.006,-.014,.51],[.027,-.003,.91],[.065,0,1.15],[.32,.001,1.0],[.65,.001,1],[.943,0,1],[.979,-.003,.86],[.994,-.014,.53]].map(([t,d,s])=>{
        const a=(j+t-.5)*TAU/20;
        const rad=r+d+.0015*sin(j*17+1.2*z);
        const socket=(r*sin(a)-.12)*7.4;
        const occlusion=1-.59*Math.exp(-((z*8.2)**4+socket**4));
        const tone=(.829+.189*sin(a))*s*shade*k*occlusion;
        return [rad*cos(a),rad*sin(a),z,u,1-(idx+.015+.97*t)/10,tone];
      });
    });
    loft(cask,'Bent oak stave',oak,rows,false);
  }
  for(const rear of [false,true]){
    const panel=group(cask,rear?'Bung end':'Serving head');
    if(rear)panel.rotation.y=Math.PI;
    for(let j=0;j<9;j++){
      const pattern=[[.006,-.011,.45],[.023,-.002,.83],[.048,0,1.11],[.26,0,1],[.5,0,1],[.74,0,1],[.957,0,1],[.981,-.003,.86],[.994,-.011,.48]];
      loft(panel,'Branded head board',head[+rear],[-1,1].map(side=>pattern.map(([t,d,k])=>{
        const x=(j+t)/9-.5, y=side*sqrt(.25-x*x);
        return [x,y,.706+d+.001*sin(7*j),x+.5,y+.5,k*(.956+.052*sin(15*j))];
      })),false);
    }
    turn(panel,'Inset shadow',gap,center,'z',[[.691,.478],[.699,.466],[.711,.467],[.727,.48],[.727,.49]],64);
    turn(panel,'Beaded inner lip',bronze,center,'z',[[.705,.464],[.715,.465],[.725,.471],[.729,.478],[.718,.485],[.705,.478],[.705,.464]].reverse(),64);
    turn(panel,'Gilt reveal',brass,center,'z',[[.718,.466],[.726,.47,1.24],[.727,.474],[.725,.478,.75]].reverse(),64);
  }
  // Forged hoops follow the bilge. The larger hoops have a pair of raised gilt edges.
  for(const z of [-.666,-.23,.23,.666]){
    const outer=Math.abs(z)>.4, half=outer?.063:.046;
    const band=(name,mat,points)=>turn(cask,name,mat,center,'z',points.map(([d,r,s])=>[z+d,R(z+d)+r,s]),64);
    const steel=band('Hammered hoop',forged,[[-half,-.006,.55],[-half,.018,.64],[-half+.007,.028,1.1],[-half+.016,.029,1.36],[0,.028,.81],[half-.016,.029,1],[half-.007,.028,1.18],[half,.018,.65],[half,-.006,.42]]);
    steel.rotation.z=Math.round(19*z)*TAU/64;
    for(const side of [-1,1]){
      const k=half-.009;
      const edge=[[k-.006,.027,.6],[k-.005,.032,1.1],[k+.002,.034,1.17],[k+.008,.029],[k+.01,.016,.75]].map(([d,r,s])=>[d*side,r,s]);
      band('Raised hoop edge',outer?brass:highIron,side<0?edge.reverse():edge);
    }
    const n=outer?12:10;
    for(let j=0;j<n;j++){
      const a=(j+(outer?0:.5))*TAU/n;
      const r=R(z)+.027;
      const bolt=group(cask,'Hand-peened rivet',r*cos(a),r*sin(a),z);
      bolt.rotation.z=a;
      const size=outer?.024:.018;
      turn(bolt,'Rivet',brass,center,'x',[[-.004,size,.62],[.004,size,.66],[.011,size*.8,1.12],[.015,size*.52,1.2],[.016,0]],10);
    }
  }
  for(const sign of [-1,1]){
    const end=group(cask,'Head tacks');
    if(sign<0)end.rotation.y=Math.PI;
    for(let j=0;j<10;j++){
      const a=TAU*j/10,r=.521;
      turn(end,'Square nail',bronze,[r*cos(a),r*sin(a),.759],'z',[[-.004,.012],[.004,.013],[.009,.009,1.42],[.01,0]],6,a);
    }
  }
  turn(cask,'Bung collar',bronze,center,'y',[[.64,.072],[.661,.09],[.676,.086],[.685,.075],[.685,0]],24);
  turn(cask,'Bung seal',brass,center,'y',[[.673,.083],[.681,.085],[.687,.077],[.689,.064]],24);
  turn(cask,'Waxed stopper',red,center,'y',[[.678,.062],[.699,.068],[.713,.062],[.715,0]],12);
  turn(cask,'Bung stud',gilt,center,'y',[[.714,.026],[.719,.022],[.72,0]],4);
  for(const sign of [1,-1]){
    const lug=group(cask,'Lifting ring and escutcheon');
    lug.rotation.y=sign*Math.PI/2;
    const shield=[[-.107,.097],[-.097,.181],[-.054,.19],[0,.246],[.054,.19],[.097,.181],[.107,.097],[.071,.074],[0,.006],[-.071,.074]];
    carved(lug,'Iron mounting plate',hoop,shield,.639,.066,.011);
    carved(lug,'Brass mounting plate',brass,shield.map(([x,y])=>[x*.88,.134+(y-.134)*.89]),.675,.02,.008);
    carved(lug,'Patina lozenge',bronze,[[-.042,.164],[0,.21],[.042,.164],[0,.12]],.686,.016,.004);
    turn(lug,'Hammered boss',gilt,[0,.165,.692],'z',[[0,.024],[.01,.023],[.018,0]],6);
    for(let t of [-1,1]){
      turn(lug,'Shield stud',bronze,[t*.074,.144,.682],'z',[[0,.011],[.006,.012],[.014,0]],8);
    }
    const ring=[];
    for(let i=0;i<24;i++){
      const a=i*TAU/24;
      ring.push([.107*cos(a),-.011+.11*sin(a),.721+.009*sin(a)]);
    }
    path(lug,'Solid bronze carrying ring',brass,ring,.021,36,10,true);
    turn(lug,'Hinge sleeve',bronze,[0,.095,.704],'x',[[-.06,0],[-.06,.032],[-.052,.045],[.052,.045],[.06,.032],[.06,0]],16);
    turn(lug,'Polished hinge',brass,[0,.095,.704],'x',[[-.033,.043],[-.029,.048],[.029,.048],[.033,.043]],16);
  }

  // Twin saddles with arched aprons. Through-tenons are capped at either end.
  const trestle=group(prop,'Cooper’s cradle');
  const halfApron=[[.375,.048],[.698,.048],[.698,.147],[.636,.177],[.593,.27],[.619,.388],[.678,.474],[.705,.5],[.705,.703],[.676,.752],[.588,.752]];
  const notch=Array.from({length:25},(_,i)=>{
    const a=(12-i)*1.1/12;
    return [.636*sin(a),Y-.636*cos(a)];
  });
  const apron=[...halfApron,...notch,...halfApron.slice().reverse().map(([x,y])=>[-x,y]),[-.342,.124],[-.25,.197],[-.116,.223],[.116,.223],[.25,.197],[.342,.124]];
  const mirrorShape=(points,t)=>points.map(([x,y])=>[x*t,y]);
  for(const side of [1,-1]){
    const saddle=group(trestle,'Carved oak saddle',0,0,side*.442);
    if(side<0)saddle.rotation.y=Math.PI;
    carved(saddle,'Arched yoke',yoke,apron,0,.181,.016,0);
    for(const t of [1,-1]){
      const shoe=mirrorShape([[.355,.008],[.719,.008],[.719,.08],[.692,.101],[.38,.101],[.355,.075]],t);
      carved(saddle,'Iron foot',hoop,shoe,0,.215,.008);
      carved(saddle,'Shoe trim',bronze,mirrorShape([[.362,.059],[.71,.059],[.71,.079],[.362,.079]],t),0,.219,.004);
      const strap=mirrorShape([[.603,.709],[.677,.709],[.677,.499],[.607,.436],[.571,.384],[.495,.449],[.542,.542]],t);
      carved(saddle,'Braced shoulder',hoop,strap,.085,.033,.009);
      const x=.635*t;
      carved(saddle,'Shoulder diamond',brass,[[x,.699],[x+.033,.634],[x,.57],[x-.033,.634]],.104,.012,.003);
      turn(saddle,'Blackened nail',bronze,[x,.634,.111],'z',[[0,.014],[.006,.015],[.012,0]],6);
      turn(saddle,'Coach bolt',brass,[t*.561,.458,.101],'z',[[0,.02],[.01,.022],[.016,.017],[.019,0]],8);
    }
    carved(saddle,'Keystone badge',bronze,[[-.113,.313],[-.047,.34],[0,.374],[.047,.34],[.113,.313],[.047,.286],[0,.25],[-.047,.286]],.095,.021,.004);
    carved(saddle,'Keystone inlay',brass,[[0,.359],[.05,.313],[0,.266],[-.05,.313]],.107,.013,.004);
    turn(saddle,'Keystone pin',hoop,[0,.313,.114],'z',[[0,.02],[.01,.016],[.014,0]],4);
  }
  for(const side of [-1,1]){
    const rail=group(trestle,'Mortised tie rail',side*.475,.22,0);
    rail.rotation.y=Math.PI/2;
    carved(rail,'Stretcher',walnut,[[-.556,-.073],[.556,-.073],[.556,.073],[-.556,.073]],0,.155,.013,side<0?6:8);
    for(const s of [-1,1]){
      const cap=group(rail,'Tenon hardware',s*.565,0,0);
      cap.rotation.y=s*Math.PI/2;
      carved(cap,'Iron end cap',hoop,[[-.063,-.071],[.063,-.071],[.075,-.048],[.075,.048],[.063,.071],[-.063,.071],[-.075,.048],[-.075,-.048]],0,.032,.008);
      turn(cap,'Hex washer',bronze,[0,0,.015],'z',[[0,.048],[.009,.048],[.015,.043],[.015,0]],8);
      turn(cap,'Tie bolt',brass,[0,0,.03],'z',[[0,.027],[.017,.027],[.023,.021],[.023,0]],6);
    }
  }

  // Brass beer engine with a rolled-down swan neck, garnet T-handle and a last drop.
  const tap=group(prop,'Tap assembly',0,Y-.284,.705);
  turn(tap,'Sealing gasket',gap,center,'z',[[-.003,.128],[.012,.129],[.019,.118],[.02,0]],24);
  turn(tap,'Scalloped escutcheon',bronze,center,'z',[[.006,.132],[.015,.136],[.022,.133],[.03,.116],[.03,0]],12,Math.PI/12);
  turn(tap,'Brass escutcheon',brass,center,'z',[[.018,.122],[.024,.126],[.031,.121],[.035,.115],[.036,.083],[.045,.075]],36);
  turn(tap,'Enamel inset',hoop,center,'z',[[.033,.109],[.037,.108],[.04,.102],[.04,.074]],36);
  for(let i=0;i<6;i++){
    const a=i*TAU/6;
    turn(tap,'Flange screw',gilt,[.092*cos(a),.092*sin(a),.04],'z',[[0,.009],[.004,.009],[.009,0]],8);
  }
  turn(tap,'Hex union',brass,center,'z',[[.032,.069,.62],[.044,.078],[.072,.078],[.081,.066],[.081,0]],8,Math.PI/8);
  turn(tap,'Cast barrel',brass,center,'z',[[.064,.052,.56],[.088,.058],[.094,.056],[.115,.044],[.143,.045],[.17,.062],[.208,.064],[.236,.048],[.243,.041],[.243,0]],24);
  turn(tap,'Turned ridge',gilt,center,'z',[[.087,.054],[.092,.061],[.1,.061],[.105,.051]],24);
  const valve=[0,0,.191];
  turn(tap,'Stopcock',bronze,valve,'y',[[-.077,0],[-.076,.032],[-.064,.046],[.062,.05],[.075,.046],[.076,0]],16);
  turn(tap,'Valve cover',brass,valve,'y',[[.039,.042],[.066,.056],[.076,.055],[.084,.039],[.089,.026],[.14,.024],[.15,.033],[.16,0]],20);
  turn(tap,'Red enamel collar',red,valve,'y',[[.09,.026],[.096,.029],[.116,.029],[.12,.024]],18);
  const crosspiece=group(tap,'Rosewood turnbuckle',0,.157,.191);
  crosspiece.rotation.y=.33;
  turn(crosspiece,'Polished grip',red,center,'x',[[-.142,0],[-.141,.022],[-.124,.038],[-.104,.039],[-.07,.028],[-.032,.024],[.032,.024],[.07,.028],[.104,.039],[.124,.038],[.141,.022],[.142,0]],20);
  turn(crosspiece,'Grip ferrule',brass,center,'x',[[-.039,.023],[-.034,.034],[-.025,.032],[.025,.032],[.034,.034],[.039,.023]],20);
  for(let t of [-1,1]){
    const finial=group(crosspiece,'Grip end');
    if(t<0)finial.rotation.y=Math.PI;
    turn(finial,'Gold handle tip',brass,center,'x',[[.119,.036],[.122,.041],[.131,.039],[.142,.028],[.147,.016],[.149,0]],16);
  }
  turn(crosspiece,'Red cabochon',red,center,'y',[[.025,.021],[.037,.024],[.044,.017],[.046,0]],12);
  const gooseneck=[];
  for(let i=0;i<=12;i++){
    const a=TAU*i/48;
    gooseneck.push(Array.from({length:21},(_,j)=>{
      const b=TAU*j/20, r=.039+.004*cos(a*2);
      return [r*cos(b),-.099+(.099+r*sin(b))*cos(a),.224+(.099+r*sin(b))*sin(a),j/20,i/12,.94+.12*cos(a)];
    }));
  }
  loft(tap,'Cast elbow',brass,gooseneck);
  const spout=[0,-.099,.323];
  turn(tap,'Flared spout',brass,spout,'y',[[-.064,.023,.47],[-.07,.026],[-.07,.042],[-.066,.046],[-.057,.046],[-.042,.035],[-.022,.034],[-.014,.043],[-.006,.043],[0,.035]],22);
  turn(tap,'Lip fillet',gilt,spout,'y',[[-.067,.044],[-.064,.048],[-.058,.048],[-.055,.044]],24);
  turn(tap,'Bore',gap,spout,'y',[[-.059,0],[-.059,.027],[-.052,.027]],16);
  turn(tap,'Honey ale bead',ale,[0,-.19,.323],'y',[[-.027,0],[-.025,.01],[-.019,.016],[-.008,.019],[0,.017],[.014,.007],[.027,.006],[.035,.012]],16);

  const mug=group(prop,'Royal tankard',.292,0,1.075);
  mug.rotation.y=.55;
  turn(mug,'Foot of tankard',bronze,center,'y',[[.004,0],[.004,.11],[0,.127],[0,.156],[.01,.168],[.034,.17],[.05,.155],[.06,.13]],36);
  turn(mug,'Gold foot rim',brass,center,'y',[[.006,.159],[.014,.173],[.026,.174],[.033,.167],[.039,.157]],36);
  turn(mug,'Deep sea glaze',enamel,center,'y',[[.033,.14,.5],[.052,.15,.64],[.077,.153,.8],[.1,.155,1],[.18,.16,1.24],[.246,.158,1.08],[.304,.15,.9],[.347,.15,.78],[.37,.146,.58],[.37,0]],40);
  turn(mug,'Lower cuff',brass,center,'y',[[.037,.159],[.046,.163],[.064,.164],[.074,.158],[.076,.15]],36);
  turn(mug,'Gold lip',brass,center,'y',[[.313,.148,.7],[.322,.16],[.348,.163],[.357,.17],[.367,.172],[.375,.164],[.375,.14],[.368,.137]],36);
  for(const h of [.09,.305]){
    const r=h>.1?.15:.155;
    turn(mug,'Gilt keyline',gilt,center,'y',[[h-.005,r],[h-.001,r+.004],[h+.002,r+.004],[h+.004,r]],36);
  }
  for(let i=0;i<10;i++){
    const a=i*TAU/10;
    for(const h of [.057,.336]){
      const stud=group(mug,'Cuff stud',.162*sin(a),h,.162*cos(a));
      stud.rotation.y=a;
      turn(stud,'Copper nail',bronze,center,'z',[[-.003,.011],[.003,.012],[.008,.007],[.01,0]],8);
    }
  }
  const handle=[[.144,.29],[.178,.29],[.214,.314],[.265,.316],[.301,.293],[.32,.252],[.316,.196],[.3,.14],[.267,.098],[.227,.081],[.15,.081],[.148,.12],[.21,.119],[.239,.133],[.258,.159],[.274,.21],[.274,.25],[.258,.273],[.224,.275],[.18,.249],[.147,.249]];
  carved(mug,'Cast flagon handle',brass,handle,0,.063,.008);
  for(let h of [.105,.268]){
    turn(mug,'Handle mount',bronze,[.147,h,0],'x',[[0,.045],[.018,.046],[.032,.038],[.032,0]],12);
  }
  path(mug,'Handle engraving',bronze,[[.195,.274,.031],[.233,.295,.031],[.278,.284,.031],[.298,.24,.031],[.29,.18,.031],[.266,.13,.031],[.223,.104,.031]],.004,18,6);
  for(let i=0;i<2;i++){
    const mark=group(mug,'Gold guild mark');
    mark.rotation.y=i*Math.PI;
    carved(mark,'Raised crown',brass,[[-.074,.228],[-.034,.201],[0,.259],[.034,.201],[.074,.228],[.056,.162],[-.056,.162]],.154,.025,.004);
    carved(mark,'Crown base',gilt,[[-.056,.148],[.056,.148],[.052,.136],[-.052,.136]],.154,.021,.003);
    carved(mark,'Ruby',red,[[-.013,.203],[0,.224],[.013,.203],[0,.181]],.168,.011,.002);
    for(const t of [-1,0,1])jewel(mark,'Crown pearl',gilt,t*.074,t?.229:.262,.154,.01,.01,.011,8,5);
  }
  put(mug,'Billowing ale head',foamSurface(),cream);
  for(const [x,y,z,r] of [[-.109,.463,.07,.013],[.063,.485,.031,.016],[.091,.47,-.059,.011],[-.079,.275,.141,.011],[.083,.314,.143,.009]]){
    jewel(mug,'Cream bubble',cream,x,y,z,r,r*1.07,r);
  }
  return prop;
}

// A continuous surface of softly joined bubbles and runnels, sampled with surface nets.
function foamSurface(){
  const cells=52, step=.0087, n=cells+1, stride=n*n;
  const field=new Float32Array(n*stride).fill(1),vertices=new Int32Array(n*stride).fill(-1);
  const origin=[-cells*step*.5,.142,-cells*step*.5];
  const bubble=(cx,cy,cz,r,squish=1,blend=.015)=>{
    const lo=[cx,cy,cz].map((c,i)=>Math.max(0,Math.floor((c-r-.036-origin[i])/step)));
    const hi=[cx,cy,cz].map((c,i)=>Math.min(cells,Math.ceil((c+r+.036-origin[i])/step)));
    for(let z=lo[2];z<=hi[2];z++)for(let y=lo[1];y<=hi[1];y++)for(let x=lo[0];x<=hi[0];x++){
      const idx=x+y*n+z*stride;
      const d=sqrt((origin[0]+x*step-cx)**2+((origin[1]+y*step-cy)/squish)**2+(origin[2]+z*step-cz)**2)-r;
      const k=Math.max(blend-Math.abs(field[idx]-d),0);
      field[idx]=Math.min(field[idx],d)-k*k/(4*blend);
    }
  };
  bubble(0,.383,0,.145,.31);
  for(let i=0;i<13;i++){
    const a=i*TAU/13;
    bubble(.119*sin(a),.391+.008*sin(i*2.6),.119*cos(a),.052+.009*cos(i*3+.34),.93);
  }
  bubble(-.039,.444,.008,.084,.91);
  bubble(.049,.426,-.034,.072,.97);
  bubble(.036,.418,.069,.064,.83);
  bubble(-.085,.436,-.061,.043);
  bubble(-.09,.424,.062,.051);
  bubble(-.017,.49,-.03,.037);
  for(const [a,len,r] of [[-.77,.124,.022],[.15,.059,.014],[.39,.032,.013],[-1.65,.056,.017],[2.25,.083,.019],[3.2,.04,.014]]){
    const m=Math.ceil(len/.012);
    for(let i=0;i<=m;i++){
      const t=i/m, d=.164+.004*sin(t*TAU);
      bubble(d*sin(a),.383-len*t,d*cos(a),r*(1.63-.86*sin(t*2.53)),1,.012);
    }
    bubble(.164*sin(a),.383-len,.164*cos(a),r*1.15);
  }
  const corners=[0,1,n,1+n,stride,stride+1,stride+n,stride+n+1];
  const edges=[];
  for(let a=0;a<8;a++)for(let b=1;b<8;b*=2)if(!(a&b))edges.push([a,a|b]);
  const positions=[],uvs=[],colors=[],indices=[];
  for(let z=0;z<cells;z++)for(let y=0;y<cells;y++)for(let x=0;x<cells;x++){
    const u=x+y*n+z*stride;
    let mask=0;
    for(let i=0;i<8;i++)if(field[u+corners[i]]<0)mask|=1<<i;
    if(!mask||mask===255)continue;
    let sx=0,sy=0,sz=0,hits=0;
    for(const [a,b] of edges){
      if(!(((mask>>a)^(mask>>b))&1))continue;
      const va=field[u+corners[a]],vb=field[u+corners[b]], t=va/(va-vb);
      sx+=(a&1)+((b&1)-(a&1))*t;
      sy+=((a>>1)&1)+(((b>>1)&1)-((a>>1)&1))*t;
      sz+=(a>>2)+((b>>2)-(a>>2))*t;
      hits++;
    }
    const px=(x+sx/hits)*step+origin[0],py=(y+sy/hits)*step+origin[1],pz=(z+sz/hits)*step+origin[2];
    const idx=positions.length/3;
    vertices[u]=idx; positions.push(px,py,pz);
    const shade=THREE.MathUtils.clamp((py-.293)/.21,0,1);
    colors.push(.82+.16*shade,.64+.34*shade,.44+.56*shade);
    uvs.push(.5+px*(2.55-shade),.5+pz*(2.55-shade));
    const quad=(a,b)=>{
      const j=vertices[u-a],k=vertices[u-a-b],l=vertices[u-b];
      if(j<0||k<0||l<0)return;
      if(mask&1)indices.push(idx,j,k,idx,k,l); else indices.push(idx,k,j,idx,l,k);
    };
    if((mask^(mask>>1))&1)quad(n,stride);
    if((mask^(mask>>2))&1)quad(stride,1);
    if((mask^(mask>>4))&1)quad(1,n);
  }
  const foam=new THREE.BufferGeometry();
  foam.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  foam.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  foam.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
  foam.setIndex(indices);
  foam.computeVertexNormals();
  const color=foam.getAttribute('color');
  for(let i=0;i<color.count;i++){
    const q=.84+.12*foam.getAttribute('normal').getY(i);
    color.setXYZ(i,color.getX(i)*q,color.getY(i)*q,color.getZ(i)*q);
  }
  return foam;
}
