import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// The orchard warden's dispensary. Measurements below are in centimetres.
export const view = [0.194, 0.415, 1];

const tau = Math.PI * 2;
const {sin, cos, sqrt, abs, pow} = Math;
const c = hex => new THREE.Color(hex);
const vec = p => new THREE.Vector3(...p);
const mix = (a,b,f) => a + (b-a)*f;
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i));

function group(parent, name, position = [0,0,0]) {
  const g = new THREE.Group();
  g.name = name;
  g.position.set(...position);
  parent.add(g);
  return g;
}

function finish(parent, material, geometry) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = material.name;
  parent.add(mesh);
  return mesh;
}

// Keep the UV split at the back of the object, but share its vertex normals.
function sheet(parent, mat, nx, ny, sample, seamU = false, seamV = false) {
  const p = [], uv = [], rgb = [], ix = [];
  for (let j=0; j<=ny; ++j) {
    for (let i=0; i<=nx; ++i) {
      const u=i/nx, v=j/ny;
      const [x,y,z,tint] = sample(u,v,j,i);
      p.push(x,y,z);
      uv.push(u,v);
      if (mat.vertexColors) rgb.push(tint.r,tint.g,tint.b);
      if (i<nx && j<ny) {
        const a=j*(nx+1)+i, b=a+nx+1;
        ix.push(a,a+1,b,b,a+1,b+1);
      }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setIndex(ix);
  geo.setAttribute('position', new THREE.Float32BufferAttribute(p,3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv,2));
  if (rgb.length) geo.setAttribute('color', new THREE.Float32BufferAttribute(rgb,3));
  geo.computeVertexNormals();
  const n=geo.getAttribute('normal');
  const join = (i,j) => {
    const avg = new THREE.Vector3().fromBufferAttribute(n,i)
      .add(new THREE.Vector3().fromBufferAttribute(n,j)).normalize();
    n.setXYZ(i,avg.x,avg.y,avg.z);
    n.setXYZ(j,avg.x,avg.y,avg.z);
  };
  if (seamU) for (let j=0; j<=ny; ++j) join(j*(nx+1),j*(nx+1)+nx);
  if (seamV) for (let i=0; i<=nx; ++i) join(i,i+ny*(nx+1));
  return finish(parent,mat,geo);
}

function turned(parent, mat, profile, depth = 1, sides = 28, paint) {
  return sheet(parent,mat,sides,profile.length-1,(u,v,j) => {
    const a = tau*(u-.5);
    const [y,r,tint] = profile[j];
    return [r*sin(a),y,r*cos(a)*depth,paint ? paint(tint,a,j) : tint];
  }, true);
}

function closeEnd(parent,mat,loop,faceNormal) {
  const ring=loop.map(vec);
  const center=ring.reduce((a,b)=>a.add(b),new THREE.Vector3()).multiplyScalar(1/ring.length);
  const positions=[],uvs=[];
  for(let i=0;i<ring.length;i++) {
    let a=ring[i],b=ring[(i+1)%ring.length];
    if(a.clone().sub(center).cross(b.clone().sub(center)).dot(faceNormal)<0) [a,b]=[b,a];
    positions.push(...center.toArray(),...a.toArray(),...b.toArray());
    for (const v of [center,a,b]) uvs.push(.5+.075*(v.y-center.y),.5+.25*(v.z-center.z));
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
  geo.setIndex(range(positions.length/3,i=>i));
  geo.computeVertexNormals();
  return finish(parent,mat,geo);
}

function dot(parent, mat, p, radius, sides=12, rings=7) {
  const m=finish(parent,mat,new THREE.SphereGeometry(1,sides,rings));
  m.position.set(...p);
  m.scale.set(...radius);
  return m;
}

function cord(parent,mat,points,radius,n,detail=6,closed=false) {
  const path = new THREE.CatmullRomCurve3(points.map(vec),closed);
  return finish(parent,mat,new THREE.TubeGeometry(path,n,radius,detail,closed));
}

function rim(parent,mat,y,r,d,thickness,sides=28) {
  return sheet(parent,mat,sides,6,(u,v)=>{
    const a=tau*u, b=tau*v;
    return [(r+thickness*cos(b))*sin(a), y+thickness*sin(b), (r*d+thickness*cos(b))*cos(a)];
  },true,true);
}

// Low-contrast wavy grain on dyed hides, and short ragged pores in the cork.
function grain(cork) {
  if(typeof document==='undefined') return null;
  const canvas=document.createElement('canvas');
  canvas.width=512;
  canvas.height=256;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle=cork?'#ffe2af':'#f6ecdb';
  ctx.fillRect(0,0,512,256);
  let state=1798;
  const rnd=()=> (state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296;
  for(let i=0;i<(cork?850:3200);i++){
    const x=rnd()*512, y=rnd()*256;
    ctx.beginPath();
    if(cork){
      ctx.fillStyle=rnd()>.6?'rgba(255,255,232,.55)':'rgba(91,44,19,.51)';
      const w=1+pow(rnd(),2)*6,h=.8+rnd()*3.5;
      ctx.moveTo(x-w,y+h*.6);
      ctx.lineTo(x,y-h);
      ctx.lineTo(x+w*.91,y-h*.65);
      ctx.lineTo(x+w,y+h*.7);
      ctx.lineTo(x-w*.54,y+h);
      ctx.fill();
    } else {
      ctx.strokeStyle = rnd()>.45?'rgba(255,255,255,.26)':'rgba(94,52,40,.043)';
      ctx.lineWidth=.8+1.5*rnd();
      ctx.moveTo(x,y);
      ctx.bezierCurveTo(x+7,y+2,x+11,y-3,x+18*rnd()+12,y+1);
      ctx.stroke();
    }
  }
  const texture=new THREE.CanvasTexture(canvas);
  texture.name=cork?'Cork oak cells':'Vegetable tanned hide grain';
  texture.colorSpace=THREE.SRGBColorSpace;
  texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
  texture.repeat.set(cork?1:5,1);
  return texture;
}

function materials() {
  const mat=(name,color,roughness=.6,metalness=0,extra={})=>new THREE.MeshStandardMaterial({
    name,color,roughness,metalness,...extra
  });
  const leather = grain(false);
  return {
    hide: mat('Chestnut saddle hide with burnished edging',0xffffff,.67,0,{vertexColors:true,map:leather}),
    cuff: mat('Redwood bottle retainers',0xffffff,.55,0,{vertexColors:true,map:leather}),
    tooled: mat('Pressed bay leaf tooling',0xffffff,.64,.08,{vertexColors:true,side:THREE.DoubleSide}),
    stamp: mat('Sunken ornament',0x572323,.62),
    edge: mat('Cut saddle leather',0xbc6331,.62),
    welt: mat('Cordovan raised welts',0x58201c,.52),
    recess: mat('Embossed umber',0x341017,.76),
    flax: mat('Honey waxed saddle thread',0xfbd387,.75),
    gold: mat('Warm polished brass',0xe69a3b,.3,.59),
    darkGold: mat('Antique brass in recesses',0x99501a,.4,.55),
    glint: mat('Bright chamfered brass',0xffd16c,.23,.54),
    foil: mat('Straw gold enamel',0xffdf82,.42,.28),
    leaf: mat('Parchment leaf tags',0xfff1ba,.66),
    vein: mat('Laurel green ink',0x256250,.56),
    ribbon: mat('Blue green silk',0xffffff,.55,0,{vertexColors:true,side:THREE.DoubleSide}),
    jade: mat('Polished malachite',0x13b095,.19,.17),
    cork: mat('Toasted cork with open pores',0xffffff,.8,0,{vertexColors:true,map:grain(true)}),
    glass: mat('Tinted potions with painted meniscus',0xffffff,.2,.12,{vertexColors:true}),
    shine: mat('Reflected skylight on glass',0xfff9dc,.19,.06,{emissive:0xfff4cd,emissiveIntensity:.32}),
    cool: mat('Refracted sun along rims',0xadffff,.23,.14,{emissive:0x71dfea,emissiveIntensity:.18}),
    ink: mat('Toasted markings on cork',0x733a24,.8)
  };
}

// All three pieces of each press fastener share an axis along local Z.
function snap(parent,m,p,s=1,stone=false) {
  const pin=group(parent,'Riveted button',p);
  pin.rotation.x=Math.PI/2;
  pin.scale.setScalar(s);
  turned(pin,m.darkGold,[[-.13,.69],[-.04,.76],[.09,.75],[.17,.59],[.18,.05]],1,16);
  rim(pin,m.glint,.14,.6,1,.09,16);
  turned(pin,stone?m.jade:m.gold,[[.14,.53],[.27,.45],[.345,.28],[.37,.01]],1,16);
  if(stone) dot(pin,m.cool,[-.15,.342,.14],[.1,.038,.07],8,4);
  return pin;
}

const beltHeight = a => 3.96*(1-cos(a))-.48*cos(2*a)+.53*sin(2*a);
const half = a => 4.55+.62*cos(a)+.21*cos(4*a);
const bearing = a => Math.atan2(13*sin(a),23*cos(a));
function beltPt(a,h,d) {
  const b=bearing(a);
  return [23*sin(a)+d*sin(b), beltHeight(a)+h, 13*cos(a)+d*cos(b)];
}
function seat(root,label,a,h,d) {
  const holder=group(root,label,beltPt(a,h,d));
  holder.rotation.y=bearing(a);
  return holder;
}

function makeStrap(root,m) {
  // The dark, rolled underside is part of the same continuous cross section.
  const skin=[
    [-1,.24,-.43,0x492128],[-1,.075,-.36,0x773326],[-1,0,-.21,0xab5029],
    [-1,0,.23,0xd97836],[-1,.09,.38,0xb04e23],[-1,.18,.45,0x592026],
    [-1,.43,.45,0x753125],[-1,.75,.435,0xad5328],[0,-1.7,.445,0xb45a2e],
    [0,1.1,.445,0x9d4524],[1,-.76,.435,0xc86a32],[1,-.43,.45,0x793321],
    [1,-.18,.45,0x592026],[1,-.08,.36,0xd87836],[1,0,.2,0xe58b42],
    [1,0,-.21,0xb4582a],[1,-.07,-.37,0x803526],[1,-.24,-.43,0x482028],
    [1,-.68,-.435,0x632c29],[0,0,-.44,0x843f2b],[-1,.65,-.435,0x5e2825],
    [-1,.24,-.43,0x492128]
  ];
  sheet(root,m.hide,112,skin.length-1,(u,v,j)=>{
    const a=(u-.5)*tau;
    const [side,dy,d,color]=skin[j];
    return [...beltPt(a,side*half(a)+dy,d), c(color).multiplyScalar(1+.08*cos(8*a+v*3)+.04*cos(13*a))];
  },true,true);
  for(const side of [-1,1]) {
    const hem=(a,h,d)=>beltPt(a,side*(half(a)-h),d);
    cord(root,m.edge,range(88,i=>hem(tau*i/88,.32,.434)),.105,112,6,true);
    cord(root,m.welt,range(88,i=>hem(tau*i/88,.92,.437)),.07,112,5,true);
    // Individual saddle stitches on the two visible sides of the strap.
    for(const back of [true,false]) for(let i=0; i<102; ++i){
      const angle = i*tau/102;
      const d=back?-.451:.454;
      const p1=hem(angle,.59,d),p2=hem(angle+.039,.69,d);
      const end=vec(p2),start=vec(p1);
      const thread=dot(root,m.flax,start.clone().lerp(end,.5).toArray(),[start.distanceTo(end)*.65,.076,.069],5,3);
      thread.quaternion.setFromUnitVectors(new THREE.Vector3(1,0,0),end.sub(start).normalize());
    }
  }

  function keeper(a,w,out,ornate) {
    const b=w/Math.hypot(23*cos(a),13*sin(a))*.5;
    const rows=[
      [-1,.16,-.71,0x6c2c20],[-1,-.14,-.58,0xbc622d],[-1,-.23,.04,0xe19445],
      [-1,-.19,out-.17,0x9d3c19],[-1,.09,out,0x602122],[0,0,out+.05,0x943b1f],
      [1,.12,out,0xbc5426],[1,-.19,out-.17,0xec9343],[1,-.23,.04,0xb25726],
      [1,-.14,-.58,0x96391c],[1,.16,-.71,0x6c2c20],[0,0,-.72,0x652723],[-1,.16,-.71,0x6c2c20]
    ];
    sheet(root,m.cuff,6,rows.length-1,(u,v,j)=>{
      const t=a+(2*u-1)*b;
      const [side,dy,d,col]=rows[j];
      return [...beltPt(t,side*(half(t)-dy),d),c(col).multiplyScalar(u<.1||u>.9?.61:1)];
    },false,true);
    for(const s of [-1,1]) {
      const t=a+s*b*.77;
      const end=a+s*b;
      const normal = new THREE.Vector3(s*cos(bearing(end)),0,-s*sin(bearing(end)));
      closeEnd(root,m.welt,rows.slice(0,-1).map(([side,dy,d])=>beltPt(end,side*(half(end)-dy),d)),normal);
      cord(root,m.edge,range(9,i=>beltPt(t,(i/4-1)*(half(t)-.15),out+.04)),.1,8);
      cord(root,m.edge,range(9,i=>beltPt(t,(i/4-1)*(half(t)-.15),-.705)),.09,8);
      const rivet=seat(root,'Keeper stud',a,s*half(a)*.67,out+.04);
      snap(rivet,m,[0,0,0],ornate?.92:.68);
      const reverse=seat(root,'Back of keeper',a,s*half(a)*.67,-.71);
      dot(reverse,m.darkGold,[0,0,0],[.44,.44,.11],10,5);
    }
  }
  keeper(-2.19,3.6,.77,false);
  keeper(2.1,3.7,.77,false);
  keeper(-1.11,4.9,1.02,true);
  keeper(1.67,2.9,1.05,false);
}

function tooling(root,m) {
  // A shallow leather relief, with a different die colour on the lining.
  for (const inner of [true,false]) {
    const side=inner?-1:1;
    const point=(x,h,d)=>beltPt(Math.PI+x/22,h,d*side);
    const boss=seat(root,'Back of the belt',Math.PI,0,side*.52);
    if(inner) boss.rotation.y+=Math.PI;
    for(const [size,mat,d] of [[2.21,m.welt,.47],[1.97,m.edge,.51],[1.75,m.welt,.54]]){
      const path=range(4,i=>point(size*1.28*cos(i*Math.PI*.5),size*sin(i*Math.PI*.5),d));
      closeEnd(root,mat,path,new THREE.Vector3(0,0,-side));
      cord(root,mat,path,.094,16,5,true);
    }
    snap(boss,m,[0,0,.087],inner?1:1.32,!inner);
    for(const dir of [-1,1]) {
      const stem=x=>.38*sin((x-3)*.38);
      cord(root,m.stamp,range(20,i=>{
        const x=2.12+i*.846;
        return point(dir*x,stem(x),.472);
      }),.099,23,5);
      for (let k=0; k<4; ++k) for (const vdir of [-1,1]) {
        const start=2.46+k*3.64+(vdir>0?.26:1.31);
        const span=4.21-.26*k;
        const profile=inner?[0x502023,0xa35830,0x743424,0x592623,0x512024]:
          [0x632921,0xe68e45,0xb85421,0x84301e,0x61211c];
        sheet(root,m.tooled,4,8,(u,v,j,i)=>{
          const width=pow(.002+sin(Math.PI*v),.84)*(2*u-1);
          const x=start+span*v-.27*width;
          const y=stem(start)+vdir*(v*2.07+width*.64+.32*sin(Math.PI*v));
          return [...point(dir*x,y,.48+.09*sin(Math.PI*v)*(1-abs(width))),c(profile[i])];
        });
      }
    }
  }
}

function foldedTabs(root,m,angles) {
  for(const a of angles) {
    // Folded tabs reach from the lining, over the top welt, onto the bottle yokes.
    const section=[
      [3.44,.35,0x4d1f20],[3.33,1.32,0x69251c],[2.92,1.53,0x9a4326],
      [.12,1.36,0xb05129],[-.23,1.06,0xd87435],[-.36,.64,0xe69650],
      [-.37,-.31,0xca6b34],[-.23,-.62,0x873717],[.1,-.74,0x672222],
      [2.27,-.72,0x8c3c23],[2.39,-.57,0xa14626],[2.32,-.31,0x843522],
      [.11,-.34,0x4c1c1a],[.08,.34,0x492219],[3.44,.35,0x4d1f20]
    ];
    const p=(u,j)=>{
      const angle=a+.067*(u*2-1),[dy,d]=section[j];
      return beltPt(angle,half(angle)-dy,d);
    };
    sheet(root,m.cuff,6,section.length-1,(u,v,j)=>{
      return [...p(u,j),c(section[j][2]).multiplyScalar(u===0||u===1?.68:1)];
    },false,true);
    for(const s of [-1,1]) {
      const a1=a+.067*s;
      const normal=new THREE.Vector3(s*cos(bearing(a1)),0,-s*sin(bearing(a1)));
      // Split at the fold so both side caps remain convex.
      for(const indexes of [[0,1,2,3,13],[3,4,5,6,7,8,12,13],[8,9,10,11,12]]) {
        closeEnd(root,m.welt,indexes.map(j=>p((s+1)*.5,j)),normal);
      }
      cord(root,m.edge,range(9,i=>p(.5+s*.39,i+2)),.062,14,5);
    }
    const back=seat(root,'Riveted yoke tab',a,half(a)-1.29,-.72);
    back.rotation.y+=Math.PI;
    snap(back,m,[0,0,.025],.81);
  }
  for(const a of [-.401,0,.401]){
    const tab=seat(root,'Lining rivet',a,2.12,.445);
    snap(tab,m,[0,0,0],.7);
  }
}

function fasteningStrap(root,m) {
  const strip=[
    [-1,.37,0x502323],[-1,.56,0xbb6534],[-.95,.72,0xd37536],[-.86,.745,0x70271b],
    [-.71,.75,0x953d1f],[0,.762,0x86311d],[.74,.75,0x994526],[.86,.745,0x64201a],
    [.95,.72,0xc67132],[1,.56,0xe29753],[1,.37,0x53271c]
  ];
  function pos(u,w,d) {
    const a=.868+u*1.115;
    const tip=Math.max(0,(u-.824)/.176);
    const h=w*(half(a)-1.16)*(1-.95*pow(tip,1.48));
    return beltPt(a,h,d);
  }
  sheet(root,m.cuff,34,strip.length-1,(u,v,j)=>{
    const [w,d,color]=strip[j];
    return [...pos(u,w,d),c(color)];
  });
  for(const end of [0,1]){
    const angle=bearing(.868+1.115*end);
    const side=end?1:-1;
    closeEnd(root,m.welt,strip.map(([w,d])=>pos(end,w,d)),vec([side*cos(angle),0,-side*sin(angle)]));
  }
  for(const a of [1.455,1.847]){
    const eye=seat(root,'Adjustment eyelet',a,0,.77);
    eye.rotation.order='YXZ';
    eye.rotation.x=Math.PI*.5;
    rim(eye,m.darkGold,0,.49,1,.113,16);
    rim(eye,m.gold,.04,.42,1,.062,16);
    dot(eye,m.recess,[0,.026,0],[.39,.06,.39],16,5);
  }
}

function fittings(root,m) {
  fasteningStrap(root,m);
  const buckle=seat(root,'Forged brass buckle',1.115,0,.69);
  buckle.rotation.order='YXZ';
  buckle.rotation.z=.21;
  const loop=(i,inset,z)=>{
    const quadrant=Math.floor((i%28)/7);
    const a=Math.PI*.5*(quadrant+(i%7)/6);
    return [Math.sign(cos(quadrant*Math.PI*.5+.5))*2.75+(2.15-inset)*cos(a),
      Math.sign(sin(quadrant*Math.PI*.5+.5))*4.09+(2.15-inset)*sin(a),z];
  };
  const profile=[[1.2,-.4],[.23,-.4],[.05,-.3],[0,.04],[.09,.41],[.29,.55],
    [.96,.55],[1.18,.44],[1.32,.22],[1.32,-.22],[1.2,-.4]];
  sheet(buckle,m.gold,28,profile.length-1,(u,v,j,i)=>loop(i,...profile[j]),true,true);
  for(const [mat,size,d,z] of [[m.glint,.079,.31,.565],[m.darkGold,.068,.96,.556]]) {
    sheet(buckle,mat,28,6,(u,v,j,i)=>loop(i,d-size*cos(tau*v),z+size*sin(tau*v)),true,true);
  }
  for(const s of [-1,1]) {
    snap(buckle,m,[s*4.21,0,.46],.93,true);
    for(const t of [-1,1]){
      const tab=group(buckle,'Folded corner',[s*2.85,t*5.54,.51]);
      tab.rotation.z=.785;
      dot(tab,m.glint,[0,0,.02],[.31,.31,.12],4,4);
    }
    const hole=group(buckle,'Belt eyelet',[s*1.5,0,.065]);
    hole.rotation.x=Math.PI/2;
    rim(hole,m.darkGold,0,.56,1,.135,16);
    rim(hole,m.glint,.035,.45,1,.068,16);
    dot(hole,m.recess,[0,0,0],[.413,.074,.413],16,5);
  }
  cord(buckle,m.glint,[[-4.25,0,.68],[-3.2,0,.73],[-1.86,0,.5],[-1.49,0,-.27]],.255,12,8);
  // A hinge at the far side and matching decorative loops at the belt seam.
  for(const s of [-1,1]){
    const hinge=group(buckle,'Hinge band',[-4.26,s*2.55,.05]);
    turned(hinge,m.welt,[[-.69,.68],[-.62,.8],[.62,.8],[.69,.68]],.88,16);
    for (const sign of [-1,1]) rim(hinge,m.gold,sign*.53,.805,.88,.087,16);
  }
  const left=seat(root,'Keeper and charm',-1.1,0,1.07);
  snap(left,m,[0,0,0],1.65,true);
  for(const side of [-1,1]){
    const bar=group(left,'Keeper motif',[0,side*1.88,.04]);
    bar.rotation.z=side*Math.PI*.5;
    dot(bar,m.gold,[0,0,0],[.6,.29,.16],8,4);
  }
  cord(left,m.gold,[[-1.34,-4.07,-.33],[-1.4,-5.44,.04],[0,-6.45,.07],
    [1.4,-5.44,.04],[1.34,-4.07,-.33],[0,-4,-.36]],.27,24,8,true);

  const tie=group(left,'Botanist’s silk token',[0,-6.38,.14]);
  tie.rotation.order='YXZ';
  tie.rotation.y=.64;
  tie.rotation.z=.05;
  for(const [s,length,spread,depth] of [[-1,8.55,-3.2,.62],[1,6.5,1.56,.14]]) {
    const ribbon=(u,v)=>{
      const w=(u*2-1)*(.76+v*.74);
      const front=depth+.63*sin(5.2*v+.1*s)+.42*w*cos(3.4*v);
      return [v*spread+.42*sin(v*6)*s+w,
        -v*length+1.41*pow(v,7)*(1-abs(2*u-1)),
        front+.18*cos(5*u+v)];
    };
    sheet(tie,m.ribbon,8,17,(u,v)=>{
      return [...ribbon(u,1-v), c(s<0?0x199781:0x0f665d)
        .multiplyScalar(.88+.24*sin(u*6-v*4)+.23*sin(v*8))];
    });
    for(const e of [.095,.905]) {
      cord(tie,m.foil,range(13,i=>ribbon(e,i/12)),.056,15,5);
    }
    cord(tie,m.glint,range(9,i=>ribbon(i/8,.91)),.065,9,5);
  }
  const knot=group(tie,'Toggle knot',[0,-.54,.42]);
  knot.rotation.z=-.27;
  dot(knot,m.jade,[0,0,0],[1.18,1,.77]);
  rim(knot,m.glint,.1,1.14,.67,.14,16);
}

const recipes = [
  ['Juniper tonic',0x085554,0x08713f,0x22cd5a,0x8cff61,0xe6ffaf],
  ['Saffron bitters',0x873019,0xd04b14,0xff9016,0xffd333,0xfff6ad],
  ['Foxglove remedy',0x461672,0x711ab3,0xb346ef,0xf28bff,0xffd5ff],
  ['Glacier mint',0x003877,0x006cba,0x09cdea,0x56fff0,0xcdfffa]
];
const depth=.835;
const glassProfile=[
  [-7.51,.01,'low'],[-7.51,2.32,'dark'],[-7.41,2.77,'medium'],[-7.23,3.12,'spark'],
  [-6.99,3.38,'lit'],[-6.8,3.53,'medium'],[-6.34,3.79,'lit'],[-5.7,3.98,'medium'],
  [-4.7,4.11,'medium'],[-4.2,4.12,'low'],[-2.7,4.14,'lit'],[-1.9,4.14,'medium'],
  [0,4.12,'medium'],[1.2,4.08,'low'],[2.17,3.97,'low'],[2.42,3.9,'dark'],
  [2.52,3.87,'medium'],[2.60,3.84,'spark'],[2.72,3.79,'lit'],[2.8,3.76,'brew'],
  [3.32,3.49,'shade'],[3.68,3.16,'air'],[4.04,2.66,'air'],
  [4.37,2.15,'shade'],[4.62,1.99,'dark'],[4.9,1.94,'shade'],
  [5.57,1.94,'brew'],[5.98,1.96,'air'],[6.11,2.18,'shade'],[6.24,2.52,'air'],
  [6.42,2.64,'rim'],[6.92,2.64,'shade'],[7.23,2.61,'air'],[7.36,2.53,'rim'],
  [7.44,2.32,'rim'],[7.42,1.92,'air'],[7.32,1.68,'shade'],[7.2,.01,'dark']
];
function radius(y) {
  let i=2;
  while(i<glassProfile.length-1 && glassProfile[i][0]<y) i++;
  const [y0,r0]=glassProfile[i-1],[y1,r1]=glassProfile[i];
  return mix(r0,r1,(y-y0)/(y1-y0));
}
function bulge(a,y,d=0) {
  const r=radius(y)+d;
  return [r*sin(a),y,r*cos(a)*depth];
}
function face(x,y,d=0) {
  const r=radius(y);
  return [x,y,depth*sqrt(Math.max(.01,r*r-x*x))+d];
}

function bottle(g,m,k) {
  const [,dark,low,medium,lit,spark]=recipes[k];
  const colors={
    dark:c(dark),low:c(low),medium:c(medium),lit:c(lit),spark:c(spark),
    shade:c(dark).lerp(c(0x558896),.48),
    air:c(medium).lerp(c(0x84ccc5),.68),
    brew:c(low).lerp(c(0x42778c),.25),
    rim:c(spark).lerp(c(0xc0fff9),.68)
  };
  // Caustic-like stripes and a deeper, inkier band just below the fill line.
  const material=m.glass.clone();
  material.name=recipes[k][0]+' • enamelled glass and liquid';
  material.emissive=colors.low.clone();
  material.emissiveIntensity=.125;
  sheet(g,material,36,glassProfile.length-1,(u,v,j)=>{
    const [y,r,tone]=glassProfile[j];
    const a=(u-.5)*tau;
    const scatter=sin(6*a+1.6*v+.7*k)*.072+cos(3*a-2*v)*.078;
    const band=.86+scatter+.39*pow(Math.max(cos(2*a+2.42),0),8)
      -.23*pow(Math.max(cos(2*a-2.64),0),8);
    const tint=colors[tone].clone().multiplyScalar(band);
    if(j>=8 && j<=22) {
      tint.lerp(colors.spark,.26*pow(Math.max(0,cos(a-1.12)),36));
    }
    const wave = j>13 && j<20 ? .13*sin(2*a+k*1.45)+.1*sin(a*3+.8) : 0;
    return [r*sin(a),y+wave,r*cos(a)*depth,tint];
  },true);

  function streak(mat,a0,y0,y1,width,curve,tilt=0) {
    sheet(g,mat,3,10,(u,v)=>{
      const a=a0+curve*sin(v*Math.PI)+tilt*(v-.5)+
        (u*2-1)*width*pow(.002+sin(Math.PI*v),.58)*(.59+v*.71);
      return bulge(a,mix(y0,y1,v),.045);
    });
  }
  streak(m.shine,-.84,.02,2.23,.064,-.049,.02);
  streak(m.shine,-.88,2.83,3.88,.099,.028,.095);
  streak(m.cool,-.988,1.11,2.22,.023,-.052);
  streak(m.shine,-.82,6.37,7.21,.127,.028,.034);
  streak(m.cool,1.07,-2.1,1.62,.029,.052);
  streak(m.shine,.8,-6.85,-5.42,.045,.09,.27);
  streak(m.cool,2.76,.89,3.58,.041,-.16);
  // A small group of trapped bubbles near the two edges of the flask.
  for(const [x,y,s] of [[2.63,-1.95,.245],[2.91,-1.29,.125],[-2.81,-1.11,.146],[-2.73,-.65,.083]]) {
    const p = face(x,y+.12*sin(k*2+x),.016);
    const bubble=dot(g,m.cool,p,[s,s,.045],9,5);
    bubble.rotation.y=Math.asin(x/4.14);
  }
}

function stopper(g,m,k) {
  const lid=group(g,'Carved and toasted cork');
  lid.rotation.y=k*.84;
  const wood=[
    [7.11,1.67,0x742d12],[7.48,1.71,0x99431a],[7.64,1.75,0xe18a4c],
    [8.95,1.885,0xf6b973],[9.37,1.915,0xf9bf88],[9.53,1.82,0xffdf9d],
    [9.61,1.66,0xffd49e],[9.61,.01,0xfac291]
  ].map(([h,r,col])=>[h,r,c(col)]);
  turned(lid,m.cork,wood,.92,20,(col,a)=>col.clone().multiplyScalar(.94+.07*sin(a*9)+.05*sin(5*a)));
  rim(lid,m.ink,9.6,1.29,.92,.05,22);
  for(let i=0;i<4;i++) {
    const p=group(lid,'Branded petal');
    p.rotation.y=i*Math.PI*.5;
    dot(p,m.ink,[0,9.606,.56],[.206,.034,.44],8,4);
  }
  // Rolled neck binding with an inset line of silk between the two wires.
  turned(g,m.darkGold,[[4.62,1.95],[4.73,2.17],[4.94,2.23],
    [5.64,2.2],[5.83,2.09],[5.86,1.91]],depth,24);
  turned(g,m.gold,[[4.86,2.21],[5.02,2.31],[5.49,2.31],[5.63,2.17]],depth,24);
  for(const h of [4.82,5.68]) rim(g,m.glint,h,2.23,depth,.124,24);
  rim(g,m.welt,5.23,2.29,depth,.075,24);
  snap(g,m,[0,5.22,1.93],.78,true);
}

function harness(g,m) {
  // Each retainer passes under the glass heel, then up to a doubled hanging tab.
  const strap=[
    [-4.84,.02,0x361318],[-4.81,.21,0xa84623],[-4.70,.31,0xe89b4e],
    [-4.59,.38,0x9c3c1d],[-4.46,.4,0x7f2e1a],[-3.79,.40,0x73301f],
    [-3.07,.39,0x9a4227],[-2.89,.32,0xd87a36],[-2.8,.22,0x81321d],[-2.78,.02,0x341217]
  ];
  const flare=(a,v)=>(v-.53)*pow(Math.max(0,cos(a)),23)*1.12;
  sheet(g,m.cuff,36,strap.length-1,(u,v,j)=>{
    const a=(u-.5)*tau;
    const [h,d,col]=strap[j];
    return [...bulge(a,h+flare(a,v),d),c(col)];
  },true);
  for(const s of [0,1]){
    const y=s?-3.035:-4.56;
    const path=range(36,i=>bulge(tau*i/36,y+flare(tau*i/36,s?.71:.29),.39));
    cord(g,m.gold,path,.075,36,5,true);
  }
  for(const sign of [-1,1]){
    const t=sign*1.03;
    const boss=group(g,'Side rivet',bulge(t,-3.83,.38));
    boss.rotation.y=t;
    snap(boss,m,[0,0,0],.54);
  }
  const support=[
    [-4.06,-3.56,1.81,0x542323],[-3.19,-3.65,1.94,0x993f21],
    [2.5,-3.67,1.96,0x994c26],[3.43,-3.69,1.88,0xdb7b3f],
    [3.8,-3.75,1.55,0xc56c2d],[3.85,-4.4,1.47,0x72261c],
    [-4,-4.32,1.72,0x562023],[-4.06,-3.56,1.81,0x542323]
  ];
  sheet(g,m.cuff,6,support.length-1,(u,v,j)=>{
    const [h,z,b,col]=support[j];
    return [(u*2-1)*b,h,z,c(col).multiplyScalar(u===0||u===1?.63:1)];
  },false,true);
  for(const sign of [-1,1]){
    closeEnd(g,m.welt,support.slice(0,-1).map(([y,z,b])=>[b*sign,y,z]),new THREE.Vector3(sign,0,0));
    const heel=glassProfile.slice(1,10).map(([y,r])=>[y,r]);
    const path=heel.slice().reverse().map(([y,r])=>[y,r,-1]).concat(heel.map(([y,r])=>[y,r,1]));
    const section=[[-1,-.06,0x56211a],[-1,.086,0x98341a],[-.84,.15,0xeb9947],
      [-.63,.173,0x993515],[.62,.173,0x72261c],[.84,.15,0xe08034],
      [1,.086,0xa54122],[1,-.06,0x51251c],[-1,-.06,0x56211a]];
    sheet(g,m.cuff,section.length-1,path.length-1,(u,v,j,i)=>{
      const [y,r,s]=path[j], [w,d,col]=section[i];
      const x=sign*1.26+w*.45;
      const a=Math.max(0,Math.min(Math.PI*.5,(y+7.5)*-.68+1.55));
      const z=s*depth*sqrt(r*r-x*x);
      return [x,y-sin(a)*d,z+s*d*cos(a),c(col)];
    },true);
  }
  snap(g,m,[0,-3.76,3.78],1.17);
}

function tag(g,m) {
  // Inset the drawing along the shaped leaf, bending all layers onto the flask.
  const leafPoint=(u,v,size,d)=>{
    const w=(2*u-1)*pow(.001+sin(Math.PI*v),.805);
    const x=-.32+size*((v-.5)*2.19-.24*sin(v*tau)+1.81*w);
    const h=-.37+size*((v-.5)*4.77-.67*w-.14*sin(v*Math.PI));
    return face(x,h,d+.15*sin(Math.PI*v)*(1-abs(w)));
  };
  for(const [mat,size,d] of [[m.welt,1.07,.08],[m.glint,1.01,.144],[m.leaf,.924,.207]]){
    sheet(g,mat,8,16,(u,v)=>leafPoint(u,v,size,d));
  }
  const vein=(x1,x2,v1,v2,r)=>{
    const ps=range(11,i=>leafPoint(mix(x1,x2,i/10),mix(v1,v2,i/10)+.036*sin(Math.PI*i/10),.9,.241));
    cord(g,m.vein,ps,r,10,5);
  };
  vein(.5,.5,.01,.94,.09);
  for(const s of [-1,1]) {
    for(let i=0;i<3;i++) {
      const a=.195+.178*i+(s>0?.028:0);
      vein(.5,.5+s*.37,a,a+.166,.056);
    }
  }
  cord(g,m.gold,[[-.14,-3.24,3.93],[-.84,-3.11,3.69],[-1.21,-2.62,3.57],[-1.27,-2.36,3.53]],.105,9);
}

function combine(g) {
  // Consolidate ornament of the same finish. Retain separate named assemblies.
  g.updateWorldMatrix(true,true);
  const inverse=g.matrixWorld.clone().invert();
  const batches=new Map();
  g.traverse(item=>{
    if(!item.isMesh) return;
    const geo=item.geometry.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inverse,item.matrixWorld));
    if(!batches.has(item.material)) batches.set(item.material,[]);
    batches.get(item.material).push(geo);
  });
  g.clear();
  for(const [material,parts] of batches){
    if(parts.length===1) finish(g,material,parts[0]);
    else {
      const merged=mergeGeometries(parts,false);
      finish(g,material,merged);
      for(const geo of parts) geo.dispose();
    }
  }
}

export function createProp(){
  const root=new THREE.Group();
  root.name="Orchard warden's antidote belt";
  const m=materials();
  const strap=group(root,'Double lined baldric');
  const angles=[-.613,-.195,.195,.613];
  makeStrap(strap,m);
  tooling(strap,m);
  foldedTabs(strap,m,angles);
  fittings(strap,m);
  combine(strap);
  for(let i=0;i<4;i++){
    const a=angles[i];
    const vial=seat(root,recipes[i][0],a,-.55,4.47);
    vial.rotation.order='YZX';
    vial.rotation.y=bearing(a)*.83+.066;
    vial.rotation.z=-.164*sin(a);
    vial.rotation.x=.042;
    bottle(vial,m,i);
    stopper(vial,m,i);
    harness(vial,m);
    tag(vial,m);
    combine(vial);
  }
  root.scale.setScalar(.01);
  root.rotation.z=-.323;
  return root;
}
