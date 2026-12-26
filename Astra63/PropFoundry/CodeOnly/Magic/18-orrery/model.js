import * as THREE from 'three';

// The Navigator's Orrery. Coordinates inside the assembly are in meridian radii.
export const view = [0.46, 0.26, 1];

const TAU = 2 * Math.PI;
const rad = Math.PI / 180;
const {sin, cos} = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x,y,z);
const X = V(1), Y = V(0,1), Z = V(0,0,1);
const at = (a,r) => a.clone().multiplyScalar(r);
const along = (a, b, t) => at(a,cos(t)).addScaledVector(b,sin(t));

function painted(width,height,draw) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext('2d'),width,height);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.anisotropy = 8;
  return map;
}

function gradient(ctx, w, h, stops) {
  const grad = ctx.createLinearGradient(0,0,w,h);
  for (const [t,c] of stops) grad.addColorStop(t,c);
  return grad;
}

function path(ctx,points,fill,stroke,weight=1) {
  ctx.beginPath();
  points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
  if (fill) {
    ctx.closePath();
    ctx.fillStyle=fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle=stroke;
    ctx.lineWidth=weight;
    ctx.stroke();
  }
}

function disk(ctx,x,y,r,col) {
  ctx.beginPath();
  ctx.arc(x,y,r,0,TAU);
  ctx.fillStyle=col;
  ctx.fill();
}

function sparkle(ctx,x,y,r,col,points=4) {
  const poly=[];
  for (let i=0;i<points*2;i++) {
    const a=i*Math.PI/points, l=i%2?r*.31:i%4 && points===8?r*.67:r;
    poly.push([x+l*sin(a),y+l*cos(a)]);
  }
  path(ctx,poly,col);
}

// Plates are painted at their actual angular pitch. All divisions wrap on the seams.
function dialTrack(blue, divisions) {
  return painted(4096,96,(c,w,h)=>{
    const ink = blue?'#ffe093':'#713415';
    const shade = blue?'#143d4e':'#ad5e25';
    c.fillStyle=gradient(c,0,h,blue?
      [[0,'#062535'],[.12,'#0c455a'],[.43,'#177183'],[.74,'#0e5063'],[1,'#042337']]:
      [[0,'#a75d24'],[.1,'#f7cb73'],[.45,'#eeb858'],[.85,'#e6a44c'],[1,'#94491c']]);
    c.fillRect(0,0,w,h);
    for(let x=0;x<w;x+=4) {
      c.fillStyle='rgba(255,231,177,'+(.04+.04*cos(x*TAU/w*21))+')';
      c.fillRect(x,0,4,h);
    }
    for (const y of [7,h-9]) {
      c.fillStyle=ink;
      c.fillRect(0,y,w,2);
    }
    const d=w/divisions;
    c.lineCap='round';
    for(let i=0;i<=divisions;i++){
      const x=i*d;
      if(blue){
        // Lunar phases with four-point stars between the moons.
        const k=i%6;
        c.save();
        c.translate(x,48);
        if(k===0){
          sparkle(c,0,0,34,ink,8);
          disk(c,0,0,12,shade);
          disk(c,0,0,7,ink);
        } else if(k===3) {
          disk(c,0,0,23,ink);
          disk(c,0,0,18,shade);
          disk(c,0,0,13,'#f5bf5e');
        } else {
          c.beginPath();
          c.arc(0,0,22,.34*Math.PI,1.66*Math.PI);
          c.quadraticCurveTo(-26,0,22*cos(.34*Math.PI),22*sin(.34*Math.PI));
          c.fillStyle=ink;
          c.fill();
          sparkle(c,11,0,9,ink);
        }
        c.restore();
        path(c,[[x+34,48],[x+d*.5,36],[x+d-34,48],[x+d*.5,60]],null,'#edbc65',3);
        sparkle(c,x+d*.5,48,18,'#fff1ae');
        for (let j=1;j<=9;j++) {
          const b=x+j*d/10;
          c.fillStyle='#e0ad63';
          for(const y of [9,87]) c.fillRect(b-1.35,y,2.7,(y===9?1:-1)*(j===5?13:6));
        }
      } else {
        path(c,[[x,13],[x+17,48],[x,83],[x-17,48]],ink);
        path(c,[[x,29],[x+7,48],[x,67],[x-7,48]],'#ffe299');
        for(let j=1;j<10;j++){
          const u=x+d*j/10;
          c.fillStyle=ink;
          c.fillRect(u-1.8,9,3.6,j===5?45:j%2===0?24:16);
          c.fillRect(u-1.5,87,3,j===5?-18:-9);
          if(j===5)disk(c,u,62,4,ink);
        }
      }
    }
  });
}

// The globe is a hand-drawn, equirectangular sea chart. Coast coordinates are in degrees.
function chart() {
  return painted(2048,1024,(c,w,h)=>{
    c.fillStyle=gradient(c,0,h,[[0,'#132c82'],[.2,'#104ac0'],[.38,'#167cda'],
      [.57,'#075cc6'],[.82,'#173591'],[1,'#142966']]);
    c.fillRect(0,0,w,h);
    c.translate(w/2,h/2);
    c.scale(w/360,-h/180);
    c.lineCap='round';
    c.lineJoin='round';
    for (let i=0;i<32;i++){
      const x=156*sin(i*6.93), y=70*cos(i*4.244);
      const water=c.createRadialGradient(x,y,0,x,y,27);
      water.addColorStop(0,i%2?'#2adfff42':'#10198638');
      water.addColorStop(1,'#0a42be00');
      c.fillStyle=water;
      c.fillRect(x-27,y-27,54,54);
    }
    for(let i=0;i<156;i++) {
      const x=174*cos(i*2.137),y=78*sin(i*11.38);
      c.beginPath();
      c.ellipse(x,y,2.1+1.1*sin(i*3.5),.18,0,0,TAU);
      c.fillStyle=i%3?'#5be7f036':'#08288042';
      c.fill();
    }
    const grid='#93ddff80';
    for(let x=-180;x<180;x+=15) path(c,[[x,-87],[x,87]],null,grid,.25);
    for(let y=-75;y<=75;y+=15) path(c,[[-180,y],[180,y]],null,grid,y===0?.48:.24);

    function island(outline) {
      const points=[];
      // Small headlands, tidal shelves and a darker, painted drop below the gilt coast.
      for(let i=0;i<outline.length;i++){
        const [x,y]=outline[i], [u,v]=outline[(i+1)%outline.length];
        const length=Math.hypot(u-x,v-y);
        const n=Math.ceil(length/1.6);
        for(let j=0;j<n;j++){
          const t=j/n, d=j===0?0:(.55*sin(i*47+j*12.08)+.41*sin(i*22.1+j*2.7));
          points.push([x+(u-x)*t+(v-y)*d/length,y+(v-y)*t-(u-x)*d/length]);
        }
      }
      const pts=points.map(([x,y])=>[x,y-1]);
      path(c,pts,'#013781','#0a3989',4);
      path(c,points,'#4fa793','#279dcd',3.25);
      path(c,points,'#4fa793','#67eadc',2.14);
      path(c,points,'#518979','#a36938',1.04);
      const a=Math.min(...points.map(p=>p[1]));
      const b=Math.max(...points.map(p=>p[1]));
      const land=c.createLinearGradient(0,a,0,b);
      land.addColorStop(0,'#148588');
      land.addColorStop(.45,'#21b49f');
      land.addColorStop(.87,'#67cf9c');
      land.addColorStop(1,'#b4e0a1');
      path(c,points,land,'#ffda78',.59);
      c.save();
      c.clip();
      for(let k=0;k<32;k++){
        const x=151*sin(k*7.59), y=52*cos(k*1.37);
        const hills=c.createRadialGradient(x,y,0,x,y,11);
        hills.addColorStop(0,k%2?'#0667676e':'#b8e58d9a');
        hills.addColorStop(1,'#147a7a00');
        c.fillStyle=hills;
        c.fillRect(x-11,y-11,22,22);
      }
      path(c,points,null,'#00627560',6);
      path(c,points,null,'#fff3af70',2.65);
      path(c,points,null,'#ffdd82',.7);
      for(let y=Math.ceil(a/15)*15;y<b;y+=15) path(c,[[-180,y],[180,y]],null,'#01888577',.24);
      c.restore();
    }
    island([[-89,53],[-74,65],[-65,55],[-53,58],[-45,50],[-46,44],[-33,46],
      [-25,40],[-14,39],[-10,32],[-14,28],[-7,25],[-6,18],[-14,16],[-21,19],
      [-25,13],[-35,12],[-36,6],[-30,2],[-32,-4],[-24,-8],[-19,-17],[-20,-23],
      [-26,-24],[-28,-36],[-35,-45],[-39,-38],[-38,-30],[-45,-22],[-49,-14],
      [-48,-6],[-43,0],[-50,6],[-59,9],[-62,19],[-71,23],[-71,30],[-82,32]]);
    island([[22,55],[38,63],[58,55],[58,49],[81,46],[99,35],[91,26],[86,13],
      [76,17],[69,8],[64,11],[58,4],[50,8],[48,0],[39,-5],[40,-14],[33,-17],
      [27,-29],[18,-32],[15,-25],[17,-16],[11,-11],[11,-3],[17,1],[18,9],
      [29,14],[33,11],[38,17],[30,22],[26,20],[21,25],[11,24],[9,30],[17,36],
      [22,35],[29,41],[17,48]]);
    island([[48,-33],[56,-27],[64,-29],[67,-23],[77,-21],[83,-28],[90,-27],
      [94,-39],[83,-46],[76,-47],[69,-40],[53,-42]]);
    island([[-160,9],[-154,18],[-147,23],[-146,38],[-131,48],[-123,43],[-116,44],
      [-108,32],[-114,18],[-107,6],[-115,-2],[-111,-13],[-121,-21],[-121,-30],
      [-132,-43],[-143,-46],[-148,-36],[-142,-23],[-149,-19],[-148,-9],[-158,-3]]);
    island([[110,57],[133,65],[141,59],[139,50],[157,47],[170,33],[164,21],
      [151,17],[151,8],[141,13],[139,19],[125,18],[122,24],[111,32]]);
    island([[123,-10],[135,-14],[144,-8],[148,-12],[144,-19],[151,-24],[148,-40],
      [139,-49],[126,-42],[129,-31],[120,-22]]);
    island([[-94,-35],[-85,-22],[-80,-25],[-75,-22],[-71,-29],[-72,-36],[-67,-45],
      [-82,-52],[-92,-48]]);
    island([[-11,57],[-3,63],[8,61],[11,55],[4,50],[-5,51]]);
    for (const [x,y,r] of [[1,35,3],[-2,30,1],[5,23,1.8],[-20,6,2.1],[-12,7,1.3],
        [-12,-29,2.6],[44,-22,3],[49,-17,1.6],[31,-47,4],[105,-8,3],[102,0,2.4],
        [-164,-26,4],[-106,47,3],[-56,-45,2.5]]) {
      island([[x-r,y-r*.6],[x-r*.8,y+r*.6],[x+.3*r,y+r],[x+r,y],[x,y-r]]);
    }
    for(const [x,y,size] of [[-45,27,4],[-41,25,2.7],[-37,25,3.2],[-26,31,2.4],[-22,31,4],
        [40,34,3],[45,34,5],[50,34,3],[-130,26,4],[-125,26,3],[138,30,4],[142,30,3],
        [29,-9,2],[25,-10,3],[-37,-18,3],[25,28,2.6]]){
      path(c,[[x-size,y],[x,y+size*1.5],[x+size,y]],'#136b70');
      path(c,[[x,y],[x,y+size*1.5],[x+size,y]],'#208886');
      path(c,[[x,y+size*1.5],[x+size*.48,y+size*.78],[x,y+size*.94],
        [x-size*.48,y+size*.78]],'#dcffd3');
    }
    for(const [x,y,u,v,k] of [[-30,-6,24,15,-11],[31,40,-12,24,19],[-131,-6,-45,19,-28],
      [59,-32,136,-17,34],[142,19,119,33,-20]]){
      c.save();
      c.setLineDash([.86,1.5]);
      c.beginPath();
      c.moveTo(x,y);
      c.quadraticCurveTo((x+u)/2,(v+y)/2+k,u,v);
      c.strokeStyle='#fff3a0';
      c.lineWidth=.52;
      c.stroke();
      c.restore();
      for(const [a,b] of [[x,y],[u,v]]){
        disk(c,a,b,1.86,'#134965');
        disk(c,a,b,1.39,'#ffda64');
        disk(c,a,b,.77,'#cf5932');
      }
    }
    for (const [x,y] of [[0,0],[74,-9],[-75,0],[104,-43],[-5,-42],[164,-10],[-101,20]]) {
      for(const r of [4.5,5.5]){
        c.beginPath();
        c.arc(x,y,r,0,TAU);
        c.strokeStyle='#f5dd8f';
        c.lineWidth=.23;
        c.stroke();
      }
      sparkle(c,x,y,8,'#ffdf8d',8);
      disk(c,x,y,1.45,'#355686');
      disk(c,x,y,.85,'#fff3ac');
    }
  });
}

function metal(name,color,metalness,roughness,extra={}) {
  const mat=new THREE.MeshStandardMaterial({color,metalness,roughness,...extra});
  mat.name=name;
  return mat;
}

function add(parent,geo,mat,pos=V()) {
  const mesh=new THREE.Mesh(geo,mat);
  mesh.name=mat.name;
  mesh.position.copy(pos);
  parent.add(mesh);
  return mesh;
}

function basis(parent,pos,x,y,z) {
  const g=new THREE.Group();
  g.setRotationFromMatrix(new THREE.Matrix4().makeBasis(x,y,z));
  g.position.copy(pos);
  parent.add(g);
  return g;
}

// A swept metal section with hard boundaries, separate front and back UV charts,
// and a minute variation in the colour of the alloy around the circumference.
function turn(parent,mat,section,n=96,vertical=false) {
  const positions=[],normals=[],uv=[],colors=[],indices=[];
  const N=section.length;
  function put(arr,x,y,z){ if(vertical) arr.push(x,z,-y); else arr.push(x,y,z); }
  for(let k=0;k<N-1;k++){
    const [r0,z0,value=1]=section[k], [r1,z1]=section[k+1];
    const d=Math.hypot(z1-z0,r1-r0),nr=(z1-z0)/d,nz=(r0-r1)/d;
    for(let i=0;i<=n;i++){
      const u=i/n,a=TAU*u,c=cos(a),s=sin(a);
      const f=value*(.963+.032*sin(a*5+k*.08)+.016*cos(a*12));
      for(let j=0;j<2;j++) {
        const [r,z]=section[k+j];
        put(positions,r*c,r*s,z);
        put(normals,c*nr,s*nr,nz);
        uv.push(u,(k+j)/(N-1));
        colors.push(f,f,f*.984);
      }
      if(i>0){
        const a=positions.length/3-4;
        if(r0>0)indices.push(a,a+2,a+1);
        if(r1>0)indices.push(a+1,a+2,a+3);
      }
    }
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geo.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geo.setIndex(indices);
  return add(parent,geo,mat);
}

function hoop(parent,mat,r,width,depth,bevel,n=120) {
  const a=r-width*.5,b=r+width*.5,h=depth*.5,v=bevel;
  return turn(parent,mat,[[b-v,-h,.92],[b,v-h,.75],[b,h-v,1.14],[b-v,h],
    [a+v,h,1.03],[a,h-v,.79],[a,v-h],[a+v,-h],[b-v,-h]],n);
}

function wire(parent,mat,r,t,z=0,n=112) {
  return add(parent,new THREE.TorusGeometry(r,t,8,n),mat,V(0,0,z));
}

function turned(parent,mat,section,n=32) {
  return turn(parent,mat,section,n,true);
}

function collar(parent,mat,y,r,h,b,n=32){
  return turned(parent,mat,[[0,y-h],[r-b,y-h],[r,y-h+b],[r,y+h-b],
    [r-b,y+h],[0,y+h]],n);
}

function relief(parent,mat,shape,z,d,b) {
  const geo=new THREE.ExtrudeGeometry(shape,{depth:d,curveSegments:8,steps:1,
    bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:2});
  return add(parent,geo,mat,V(0,0,z));
}

function strand(parent,mat,points,r,n=18) {
  const curve=new THREE.CatmullRomCurve3(points.map(p=>V(...p)));
  add(parent,new THREE.TubeGeometry(curve,n,r,7,false),mat);
}

function compass(parent,m,r,stretch=1,finial=false) {
  // Double-folded rays, with alternating short and long tips.
  const verts=[],uv=[],colors=[];
  const triangle=(a,b,c,t)=>{
    for(const [x,y,z] of [a,b,c]){
      verts.push(x*r,y*r*stretch,z*r);
      uv.push(.5+x*.5,.5+y*.5);
      colors.push(t,t*.96,t*.92);
    }
  };
  function point(i,z){
    const a=i*TAU/16, l=i%2?.36:i%4?.64:1;
    return [l*cos(a),l*sin(a),z];
  }
  for(let i=0;i<16;i++){
    const a=point(i,finial?i%2?.15:0:.048), b=point(i+1,finial?i%2?0:.15:.048);
    const c=point(i,finial?-a[2]:-.02), d=point(i+1,finial?-b[2]:-.02);
    triangle(a,b,[0,0,finial?.45:.31],i%2?.61:1.23);
    if (!finial || i%2) triangle(a,c,d,.53);
    if (!finial || i%2===0) triangle(a,d,b,.61);
    triangle(d,c,[0,0,finial?-.45:-.045],finial&&i%2?1.18:.68);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geo.computeVertexNormals();
  add(parent,geo,m.light);
  if(finial) {
    for(const s of [1,-1]) jewel(basis(parent,V(0,0,s*.14*r),at(X,s),Y,at(Z,s)),m,r);
  } else jewel(parent,m,r);
}

function jewel(parent,m,r) {
  turn(parent,m.dark,[[.23*r,.07*r],[.355*r,.16*r],[.35*r,.22*r],[.31*r,.27*r],
    [.20*r,.27*r]],16);
  wire(parent,m.light,.302*r,.037*r,.266*r,20);
  const g=turn(parent,m.gem,[[.272*r,.23*r],[.266*r,.32*r],[.168*r,.449*r],
    [0,.482*r]],9);
  // Cut the stone into crisp facets instead of interpolating the crown normals.
  const raw=g.geometry;
  g.geometry=raw.toNonIndexed();
  g.geometry.computeVertexNormals();
  raw.dispose();
}

function globe(parent,m) {
  const earth=add(parent,new THREE.SphereGeometry(.463,96,56),m.chart);
  earth.rotation.y=-76*rad;
  for(const sign of [1,-1]){
    const pole=basis(parent,V(),X,at(Y,sign),at(Z,sign));
    turned(pole,m.gold,[[0,.435],[.158,.435],[.164,.439],[.159,.448],
      [.112,.463],[.094,.48],[.063,.484],[.05,.504],[0,.504]],40);
    collar(pole,m.blue,.48,.096,.014,.007,32);
    collar(pole,m.light,.495,.081,.01,.005,24);
    turned(pole,m.dark,[[0,.49],[.04,.49],[.035,.813],[0,.813]],24);
    turned(pole,m.gold,[[.033,.499],[.069,.52],[.072,.534],[.053,.552],
      [.035,.591],[.03,.672],[.054,.714],[.048,.748],[.033,.776]],24);
    collar(pole,m.blue,.633,.039,.045,.005,16);
    for(const y of [.588,.677])collar(pole,m.light,y,.044,.009,.004,16);
  }
}

function rings(root,m) {
  const tilt=25*rad;
  const p=V(sin(tilt),cos(tilt),0),q=V(cos(tilt),-sin(tilt),0);
  const polar=basis(root,V(),q,p,Z);
  globe(polar,m);

  // Fixed horizon frame and its engraved brass annulus.
  hoop(polar,m.gold,1,.105,.089,.012,144);
  for(const s of [1,-1]) {
    const face=basis(polar,V(),X,at(Y,s),at(Z,s));
    turn(face,m.dial,[[1.036,.045],[.964,.045]],144);
    wire(face,m.light,1.04,.0075,.045,144);
    wire(face,m.light,.959,.0075,.045,144);
  }
  turn(polar,m.dark,[[1.053,-.018],[1.053,.018]],144);
  wire(polar,m.light,1.053,.005,0,144);
  turn(polar,m.copper,[[.947,.021],[.947,-.021]],144);

  // The oblique meridian spins in bearings inside the gilded frame.
  const angle=56*rad;
  const rotating=basis(polar,V(),along(X,Z,-angle),Y,along(Z,X,angle));
  hoop(rotating,m.gold,.816,.059,.061,.011,120);
  for(const s of [1,-1]) {
    const face=basis(rotating,V(),X,at(Y,s),at(Z,s));
    turn(face,m.blue,[[.827,.0309],[.805,.0309]],120);
    wire(face,m.light,.798,.005,.03);
    wire(face,m.light,.835,.005,.03);
  }
  turn(rotating,m.dial,[[.846,-.021],[.846,.021]],120);
  for(const s of [1,-1]) {
    const pivot=basis(polar,V(),at(X,s),at(Y,s),Z);
    turned(pivot,m.dark,[[0,.754],[.048,.754],[.042,1.084],[0,1.084]],24);
    collar(pivot,m.gold,.771,.08,.023,.011,24);
    collar(pivot,m.light,.857,.073,.017,.007,24);
    turned(pivot,m.gold,[[.038,.871],[.062,.874],[.043,.9],[.078,.935],
      [.08,.954],[.065,.965]],24);
    collar(pivot,m.blue,.889,.059,.012,.005,24);
    collar(pivot,m.gold,1.053,.086,.026,.01,32);
    collar(pivot,m.light,1.086,.065,.01,.006,24);
    if(s>0) {
      const crest=basis(pivot,V(0,1.111,0),X,Y,Z);
      turn(crest,m.blue,[[0,-.02],[.111,-.02],[.127,-.011],
        [.127,.011],[.111,.02],[0,.02]],40);
      wire(crest,m.gold,.125,.014,0,48);
      for(const face of [1,-1])wire(crest,m.light,.11,.007,.019*face,40);
      compass(crest,m,.213,1.32,true);
    } else {
      turn(pivot,m.dark,[[0,-.058],[.064,-.058],[.073,-.042],[.073,.05],
        [.065,.063],[0,.063]],28).position.y=1;
      for(const f of [1,-1]){
        const cap=basis(pivot,V(0,1,f*.062),at(X,f),Y,at(Z,f));
        wire(cap,m.light,.063,.005,0,28);
        compass(cap,m,.097);
      }
    }
  }

  // Ecliptic gimbal. Its shadowed inner wall and raised outer lips frame the enamel.
  const belt=basis(polar,V(),X,at(Z,-1),Y);
  hoop(belt,m.gold,1.132,.057,.133,.011,160);
  turn(belt,m.moons,[[1.161,-.049],[1.161,.049]],160);
  turn(belt,m.blue,[[1.103,.039],[1.103,-.039]],160);
  for(const s of [-1,1]) {
    wire(belt,m.light,1.16,.008,s*.053,144);
    const face=basis(belt,V(),X,at(Y,s),at(Z,s));
    turn(face,m.copper,[[1.138,.067],[1.127,.067]],144);
    const axis=basis(polar,V(),at(Y,-s),at(X,s),Z);
    collar(axis,m.dark,1.077,.049,.055,.006,24);
    collar(axis,m.light,1.06,.071,.012,.005,24);
    collar(axis,m.gold,1.1,.068,.012,.005,24);
    collar(axis,m.dark,1.161,.078,.019,.008,28);
    collar(axis,m.light,1.185,.062,.012,.007,24);
    const end=basis(axis,V(0,1.198,0),X,at(Z,-1),Y);
    compass(end,m,.078);
    for(const face of [-1,1]){
      const screw=basis(polar,V(s,0,.044*face),at(X,face),Y,at(Z,face));
      turn(screw,m.dark,[[0,-.008],[.071,-.008],[.071,.009],[.059,.019],[0,.019]],24);
      wire(screw,m.light,.053,.007,.019,24);
      compass(basis(screw,V(0,0,.019),X,Y,Z),m,.058);
    }
  }
  for (const side of [-1,1]){
    const direction=along(Z,X,-6*rad);
    const medallion=basis(polar,at(direction,side*1.157),at(along(X,Z,6*rad),side),Y,at(direction,side));
    turn(medallion,m.gold,[[0,-.059],[.096,-.059],[.103,-.046],[.103,.009],[.094,.022],
      [.087,.022],[.076,.015],[0,.015]],32);
    turn(medallion,m.blue,[[.08,.016],[0,.016]],32);
    compass(basis(medallion,V(0,0,.02),X,Y,Z),m,.136,1.05);
    turn(medallion,m.blue,[[0,-.06],[.086,-.06]],24);
    wire(medallion,m.light,.085,.005,-.061,24);
    compass(basis(medallion,V(0,0,-.061),X,at(Y,-1),at(Z,-1)),m,.075);
  }
}

function foot(parent,m) {
  const leg = new THREE.Shape();
  leg.moveTo(.112,-1.286);
  leg.bezierCurveTo(.265,-1.276,.35,-1.279,.438,-1.367);
  leg.bezierCurveTo(.53,-1.459,.533,-1.563,.64,-1.547);
  leg.quadraticCurveTo(.708,-1.531,.721,-1.587);
  leg.quadraticCurveTo(.721,-1.632,.672,-1.64);
  leg.bezierCurveTo(.436,-1.679,.488,-1.453,.307,-1.448);
  leg.bezierCurveTo(.203,-1.445,.214,-1.503,.128,-1.524);
  leg.lineTo(.112,-1.286);
  relief(parent,m.gold,leg,-.053,.106,.018);
  const panel = new THREE.Shape();
  panel.moveTo(.166,-1.318);
  panel.bezierCurveTo(.318,-1.308,.39,-1.341,.437,-1.411);
  panel.bezierCurveTo(.51,-1.513,.515,-1.573,.574,-1.593);
  panel.bezierCurveTo(.464,-1.574,.444,-1.415,.323,-1.416);
  panel.quadraticCurveTo(.214,-1.409,.166,-1.467);
  panel.closePath();
  for(const side of [1,-1]){
    relief(parent,m.blue,panel,side*.0715-.002,.004,.003);
    const pin=basis(parent,V(.616,-1.602,.07*side),at(X,side),Y,at(Z,side));
    turn(pin,m.dark,[[0,-.004],[.035,-.004],[.035,.006],[.03,.012],[0,.012]],20);
    turn(pin,m.light,[[.03,.012],[.017,.021],[0,.023]],12);
    const ornament=basis(parent,V(.269,-1.364,.078*side),at(X,side),Y,at(Z,side));
    compass(ornament,m,.057,.92);
  }
  strand(parent,m.light,[[.15,-1.278,0],[.31,-1.275,0],[.432,-1.34,0],[.543,-1.492,0],
    [.595,-1.525,0],[.663,-1.525,0]],.014,18);
  const shoe=basis(parent,V(.639,0,0),X,Y,Z);
  collar(shoe,m.dark,-1.68,.111,.019,.009,28);
  collar(shoe,m.gold,-1.659,.119,.018,.009,28);
  collar(shoe,m.light,-1.637,.102,.009,.006,28);
}

function stand(root,m) {
  // Scalloped saddle and a turned lapis baluster on a low three-legged stand.
  const saddle=new THREE.Shape();
  saddle.moveTo(.02,-1.018);
  saddle.quadraticCurveTo(.25,-1.007,.354,-.958);
  saddle.quadraticCurveTo(.383,-.969,.365,-1.004);
  saddle.bezierCurveTo(.33,-1.057,.206,-1.022,.119,-1.133);
  saddle.lineTo(.02,-1.133);
  saddle.closePath();
  for(const s of [1,-1]){
    const mount=basis(root,V(),at(X,s),Y,at(Z,s));
    relief(mount,m.gold,saddle,-.055,.11,.012);
    for(const f of [1,-1]){
      const stud=basis(mount,V(.336,-.994,f*.065),at(X,f),Y,at(Z,f));
      turn(stud,m.blue,[[.029,-.003],[.027,.011],[.017,.018],[0,.02]],16);
      wire(stud,m.light,.026,.004,.01,20);
      strand(mount,m.copper,[[.136,-1.08,.069*f],[.189,-1.055,.069*f],
        [.257,-1.031,.069*f],[.309,-1.02,.069*f]],.006,12);
    }
  }
  turned(root,m.gold,[[0,-1.591],[.053,-1.566],[.121,-1.51],[.159,-1.478],
    [.163,-1.421],[.146,-1.37],[.146,-1.296],[.206,-1.274],[.198,-1.255],
    [.156,-1.244],[.125,-1.213],[.107,-1.178],[.119,-1.135],[.165,-1.093],
    [.161,-1.069],[.11,-1.044],[0,-1.044]],48);
  collar(root,m.dark,-1.062,.162,.023,.009,48);
  collar(root,m.light,-1.086,.172,.013,.007,48);
  turned(root,m.blue,[[.15,-1.243],[.14,-1.222],[.119,-1.188],[.122,-1.158],
    [.144,-1.118],[.155,-1.1]],48);
  collar(root,m.light,-1.174,.128,.01,.005,48);
  collar(root,m.light,-1.247,.179,.012,.006,48);
  collar(root,m.blue,-1.359,.174,.08,.013,48);
  collar(root,m.gold,-1.295,.177,.009,.004,48);
  collar(root,m.gold,-1.421,.177,.009,.004,48);
  collar(root,m.light,-1.445,.175,.01,.005,48);
  turned(root,m.blue,[[0,-1.614],[.083,-1.574],[.143,-1.509],[.165,-1.494],
    [.17,-1.46],[0,-1.46]],40);
  collar(root,m.light,-1.582,.085,.014,.009,32);
  for(let i=0;i<3;i++){
    const a=(34+120*i)*rad;
    const leg=basis(root,V(),V(cos(a),0,sin(a)),Y,V(-sin(a),0,cos(a)));
    foot(leg,m);
    const u=V(cos(a+TAU/6),0,sin(a+TAU/6));
    const plate=basis(root,at(u,.172).add(V(0,-1.355,0)),Y.clone().cross(u),Y,u);
    turn(plate,m.dark,[[0,-.016],[.083,-.016],[.083,.009],[.075,.016],[0,.016]],28);
    wire(plate,m.light,.071,.007,.016,28);
    compass(basis(plate,V(0,0,.018),X,Y,Z),m,.084);
  }
}

export function createProp() {
  const root=new THREE.Group();
  root.name='Orrery of the Star Roads';
  const paintedMetal={vertexColors:true};
  const m={
    gold:metal('Satin marigold brass',0xd88a39,.64,.32,paintedMetal),
    light:metal('Burnished lemon gold',0xffcf72,.64,.245,paintedMetal),
    copper:metal('Recessed red brass',0xa65626,.61,.37,paintedMetal),
    dark:metal('Antique bronze castings',0x713f26,.55,.37,paintedMetal),
    blue:metal('Petrol blue cloisonné',0x075361,.34,.275,paintedMetal),
    gem:metal('Star-cut fire opals',0xff3116,.25,.155,
      {vertexColors:true,emissive:0xff2406,emissiveIntensity:.23}),
    dial:metal('Engraved honey brass scales',0xffffff,.46,.37,{map:dialTrack(false,24)}),
    moons:metal('Lunar enamel with gold inlay',0xffffff,.34,.29,{map:dialTrack(true,30)}),
    chart:metal('Azure porcelain globe and gilt sea chart',0xffffff,.09,.368,
      {map:chart(),emissive:0x094ac8,emissiveIntensity:.10})
  };
  rings(root,m);
  stand(root,m);
  // Supply white pigment on auxiliary bevels that do not carry alloy shading.
  root.traverse(child=>{
    if (!child.isMesh) return;
    const g=child.geometry;
    if(child.material.vertexColors && !g.getAttribute('color')){
      g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(3*g.getAttribute('position').count).fill(1),3));
    }
  });
  root.scale.setScalar(.326);
  return root;
}

