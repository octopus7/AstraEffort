import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// 목책 여닫이문. Place on a 2.00 m fence grid with the posts at x = ±.90 m.
// Floor y = 0, post crowns y = 1.20, fence centreline z = 0.
// The gate leaf has its own origin on the pintle and opens towards +Z at negative Y rotation.
export const view=[.38,.36,1];
const {PI,sin,cos,pow}=Math;
const vec=(...p)=>new THREE.Vector3(...p);

// Nine individual vertical wood cuts. A knot deflects the longitudinal grain
// around its core, giving the boards broad, painted bands rather than noise.
function plankMap(random) {
  const canvas=document.createElement('canvas');
  canvas.width=1152; canvas.height=1024;
  const g=canvas.getContext('2d');
  g.lineCap='round';
  const lerp=(a,b)=>a+(b-a)*random();
  const path=(pts,color,width)=>{
    g.strokeStyle=color; g.lineWidth=width;
    g.beginPath(); g.moveTo(...pts[0]);
    for(let i=1;i<pts.length;i++) g.lineTo(...pts[i]);
    g.stroke();
  };
  for(let board=0;board<9;board++) {
    g.save();
    g.translate(128*board,0);
    g.beginPath(); g.rect(0,0,128,1024); g.clip();
    const gr=g.createLinearGradient(0,0,128,0);
    for(const [u,c] of [[0,'#b38154'],[.05,'#e3ac73'],[.32,'#f0bb80'],[.61,'#e1ac70'],[.95,'#d59e62'],[1,'#ad7749']]) gr.addColorStop(u,c);
    g.fillStyle=gr; g.fillRect(0,0,128,1024);
    const knots=[];
    for(let i=0;i<(board%3===1?2:1);i++) {
      knots.push([lerp(23,105),i===0?lerp(194,503):lerp(678,875),lerp(7,13),lerp(15,32)]);
    }
    function warp(x,y) {
      let dx=3*sin(y*.013+x*.039+board)+3.7*cos(y*.024+board+x*.024)+1.3*sin(y*.053+board*5+x*.03);
      for(const [cx,cy,rx,ry] of knots) {
        const a=(x-cx)/rx,b=(y-cy)/(ry*1.8);
        dx+=Math.sign(a)*rx*1.58*Math.exp(-a*a*.1-b*b*.61);
      }
      return dx;
    }
    for(let i=0;i<65;i++) {
      const pts=[];
      const x=lerp(-6,134),y0=i<20?-4:lerp(-25,964),length=i<20?1040:lerp(40,448);
      const weight=i<20?lerp(3,11):lerp(.85,3.3);
      for(let t=0;t<=1;t+=.026) {
        const y=y0+t*length;
        pts.push([x+warp(x,y)+lerp(-.31,.31),y]);
      }
      const shade=i<20?'#8143211a':'#77361c46';
      path(pts,i%3?shade:'#fff3c138',weight);
    }
    for(const [cx,cy,rx,ry] of knots) {
      g.save();g.translate(cx,cy);g.rotate(lerp(-.16,.16));
      for(const [size,c,w] of [[1.7,'#8a421737',2],[1.25,'#8a431a85',3],[.92,'#ffe4a07a',3],[.78,'#8c452072',2],[.5,'#793a1cac',3]]) {
        const pts=[];
        for(let j=0;j<=42;j++) {
          const a=j*PI/21;
          pts.push([size*rx*(1+.17*sin(a))*cos(a),size*ry*sin(a)]);
        }
        path(pts,c,w);
      }
      g.fillStyle='#743c20c7';
      g.beginPath();g.ellipse(0,2,rx*.43,ry*.46,0,0,2*PI);g.fill();
      g.restore();
    }
    for(let i=0;i<8;i++) {
      const x=lerp(5,123),y=i%2?0:1024,dy=(i%2?1:-1)*lerp(37,168);
      const pts=[[x-lerp(1.3,4.8),y],[x+1.8,y+dy*.38],[x-.6,y+dy*.44],[x+2.8,y+dy],[x+2,y+dy*.46],[x+4,y+dy*.37],[x+1.3,y]];
      g.beginPath(); for(const p of pts)g.lineTo(...p);g.fillStyle='#5c2b1775';g.fill();
    }
    g.restore();
  }
  const map=new THREE.CanvasTexture(canvas);
  map.name='Riven oak • nine grain cuts';
  map.colorSpace=THREE.SRGBColorSpace;
  map.anisotropy=4;
  return map;
}

export function createProp() {
  let state=291402;
  const random=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296);
  const between=(a,b)=>a+(b-a)*random();
  const gate=new THREE.Group(); gate.name='목책 여닫이문';
  const frame=new THREE.Group(),leaf=new THREE.Group();
  frame.name='Oak gateposts'; leaf.name='Swing leaf';
  const px=-.802, pz=.137;
  leaf.position.set(px,0,pz);
  gate.add(frame,leaf);
  const mat=(name,color,roughness,metalness=0,extra={})=>{
    const m=new THREE.MeshStandardMaterial({color,metalness,roughness,...extra});m.name=name;return m;
  };
  const oak=mat('Honeyed oak • quarter sawn',0xffffff,.84,0,{map:plankMap(random),vertexColors:true});
  const iron=mat('Scale-black forged iron',0x393f44,.54,.56);
  const steel=mat('Polished rivet heads',0x889097,.36,.69);
  const worn=mat('Oxidised iron • hinge collars',0x6c6558,.45,.6);
  const batches=new Map([[frame,new Map()],[leaf,new Map()]]);
  function add(group,geo,m,x=0,y=0,z=0,rotation=[0,0,0]) {
    geo.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...rotation)));
    geo.translate(x-group.position.x,y,z-group.position.z);
    const target=batches.get(group);
    if(!target.has(m)) target.set(m,[]);
    target.get(m).push(geo.index?geo.toNonIndexed():geo);
  }
  function box(group,m,x,y,z,w,h,d,r=.004,rot=0) {
    add(group,new RoundedBoxGeometry(w,h,d,1,r),m,x,y,z,[0,0,rot]);
  }
  function tube(group,m,x,y,z,rad,len,rot=0,sides=12) {
    add(group,new THREE.CylinderGeometry(rad,rad,len,sides),m,x,y,z,[rot,0,0]);
  }
  function fastener(group,x,y,z,sign=1,r=.013,washer=false) {
    if(washer) tube(group,iron,x,y,z,r*1.45,.006,PI/2,10);
    const cap=new THREE.SphereGeometry(r,7,4);
    cap.scale(1,1,.68);
    add(group,cap,steel,x,y,z+sign*(washer?.004:.001));
  }

  // Hand-hewn beams are formed from a run of slightly offset chamfered
  // rectangles. Section coordinates are in metres along a beam's local Y.
  function timber(group,x,y,z,w,d,h,rotation,board,tint,type='picket') {
    const post=type==='post', rail=type==='rail', brace=type==='brace';
    const c=post?.016:rail||brace?.009:.007;
    const crown=post?.112:between(.077,.116);
    const bodyH=rail||brace?h:h-crown;
    const dx=post?0:between(-.007,.007), wind=post?0:between(-.003,.003);
    const profile=[
      [0,w-.012,d-.013,post?.42:.56],
      [.008,w,d,post?.48:.76],
      [bodyH*.13,w,d,post?.66:.89],
      [bodyH*.38,w-(post?0:.003),d,.99],
      [bodyH*.67,w,d,1.03],
      [bodyH-.012,w,d,1.07]
    ];
    if(post) profile.splice(5,0,[.984,.197,d,1.04],[1.01,.189,d,.84],[1.06,.189,d,.88]);
    if(rail||brace) profile.push([h-.006,w,d,1.08],[h,w-.011,d-.011,.81]);
    else if(post) profile.push([bodyH,w,d,1.09],[h-.013,.087,.087,1.21],[h,.071,.071,1.16]);
    else profile.push([bodyH,w,d,1.03],[bodyH+.012,w*.90,d,1.28],[h-.006,.029,d*.81,1.22],[h,.017,d*.63,1.06]);
    const pos=[],colors=[],uv=[],idx=[];
    function section([l,width,depth,factor]) {
      const r=width/2, q=depth/2, b=Math.min(c,r*.61,q*.58);
      const u=l/h, ox=dx*(u-.5)+wind*sin(u*6.2), oz=wind*sin(u*PI);
      const pts=[[-r+b,q],[r-b,q],[r,q-b],[r,-q+b],[r-b,-q],[-r+b,-q],[-r,-q+b],[-r,q-b]];
      return pts.map(([a,b])=>[a+ox,l-h/2-(brace?(a+ox)*Math.tan(rotation):0),b+oz,factor]);
    }
    const rows=profile.map(section);
    function vertex([a,b,c,k],u,t,shade,cut) {
      pos.push(a,b,c);
      const value=new THREE.Color(tint).multiplyScalar(k*shade);
      if(cut) value.lerp(new THREE.Color(0xffeda6),.27);
      colors.push(value.r,value.g,value.b);
      uv.push((board+.042+.916*u)/9,.022+.956*t);
      return pos.length/3-1;
    }
    for(let face=0;face<8;face++) {
      const next=(face+1)%8;
      const f=face%2===1?1.16:face===0||face===4?1:.79;
      const isFront=face===0||face===4;
      for(let j=0;j<rows.length;j++) {
        const l=profile[j][0],size=profile[j][1]/w;
        const a=isFront?.5-size*.48:.16,b=isFront?.5+size*.48:.81;
        const uvT=(face===2||face===4)?1-l/h:l/h;
        const ia=vertex(rows[j][face],a,uvT,f,l>bodyH&&face!==0&&face!==4);
        const ib=vertex(rows[j][next],b,uvT,f,l>bodyH&&face!==0&&face!==4);
        if(j) idx.push(ia-2,ib-2,ib,ia-2,ib,ia);
      }
    }
    for(const [row,top] of [[rows[0],0],[rows.at(-1),1]]) {
      const ids=row.map(p=>vertex(p,.5+.88*p[0]/w,.5+.9*p[2]/d,1.1,true));
      for(let i=1;i<7;i++) {
        if(top) idx.push(ids[0],ids[i],ids[i+1]);
        else idx.push(ids[0],ids[i+1],ids[i]);
      }
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    geo.setIndex(idx);geo.computeVertexNormals();
    add(group,geo,oak,x,y,z,[0,0,rotation]);
  }

  for(const s of [-1,1]) {
    const x=s*.9;
    timber(frame,x,.6,0,.2,.2,1.2,0,s===1?3:5,0xa0816b,'post');
    // Post head bands are kept inside the two metre interface.
    for(const side of [-1,1]) {
      box(frame,iron,x,1.036,.1005*side,.174,.046,.011,.0038);
      for(const off of [-.054,.054]) fastener(frame,x+off,1.036,.106*side,side,.009);
      box(frame,iron,x+side*.0965,1.036,0,.007,.046,.174,.0025);
      for(const dz of [-1,1]) {
        const corner=new RoundedBoxGeometry(.008,.046,.023,1,.0018);
        add(frame,corner,iron,x+side*.0895,1.036,.094*dz,[0,-side*dz*PI/4,0]);
      }
    }
  }
  const plankColors=[0xc4a593,0xe7cfb2,0xd5b49f,0xe3c2af,0xd1b29b];
  for(let i=0;i<10;i++) {
    const x=(i-4.5)*.155;
    const h=.977+.176*(1-pow(x/.7,2))+between(-.013,.014);
    const foot=.062+between(-.006,.01);
    timber(leaf,x,(foot+h)/2,between(-.0023,.0023),between(.122,.13),.058,h-foot,
      between(-.006,.006),i%9,plankColors[(i*3)%5]);
    for(const y of [.243,.797]) {
      fastener(leaf,x+between(-.008,.008),y,-.031,-1,.011);
    }
  }
  const railZ=.062, railFace=.098;
  for(const [j,y] of [[0,.243],[1,.797]]) {
    timber(leaf,0,y,railZ,.134,.071,1.55,-PI/2,j===0?6:4,0xa98b76,'rail');
    for(let i=3;i<10;i++) fastener(leaf,(i-4.5)*.155,y+between(-.008,.008),railFace,1,.0108);
  }
  const dx=1.18,dy=.428;
  timber(leaf,-.018,.52,.054,.106,.055,Math.hypot(dx,dy),
    -Math.atan2(dx,dy),1,0xb39481,'brace');
  for(const t of [-.44,-.22,.22,.44]) fastener(leaf,-.018+t*dx,.52+t*dy,.082,1,.0096);

  function strap(x,y,z,outline,d,m,group) {
    const shape=new THREE.Shape(outline.map(p=>new THREE.Vector2(...p)));
    const geo=new THREE.ExtrudeGeometry(shape,{depth:d,bevelEnabled:true,bevelSize:.0022,bevelThickness:.0022,bevelSegments:2,steps:1});
    add(group,geo,m,x,y,z);
  }
  for(const y of [.243,.797]) {
    // Fixed hinge plate and loose pin. A three-part knuckle is wrapped around it.
    box(frame,iron,-.887,y,.107,.129,.133,.018,.009);
    for(const dy of [-.04,.04]) {
      fastener(frame,-.907,y+dy,.118,1,.014);
      box(frame,iron,-.839,y+dy,.123,.085,.032,.036,.006);
      tube(frame,worn,px,y+dy,pz,.028,.032);
    }
    tube(frame,steel,px,y,pz,.013,.145);
    for(const sy of [-1,1]) tube(frame,iron,px,y+sy*.063,pz,.021,.015);
    tube(leaf,iron,px,y,pz,.028,.046);
    box(leaf,iron,-.777,y,.122,.064,.044,.033,.005);
    strap(-.759,y,.098,[
      [0,.038],[.069,.038],[.122,.026],[.272,.019],[.325,.029],[.374,0],
      [.325,-.029],[.272,-.019],[.122,-.026],[.069,-.038],[0,-.038]
    ],.014,iron,leaf);
    for(const [x,r] of [[-.706,.014],[-.579,.012],[-.44,.0105]]) fastener(leaf,x,y,.114,1,r);
  }
  // Gravity latch, loop pull, and open-topped catch on the fixed post.
  box(leaf,iron,.643,.597,.044,.107,.162,.027,.01);
  for(const dx of [-.027,.027]) for(const dy of [-.055,.054]) fastener(leaf,.643+dx,.597+dy,.057,1,.0092);
  tube(leaf,worn,.643,.616,.091,.021,.084,PI/2);
  strap(.643,.616,.133,[
    [-.035,-.017],[-.04,.009],[-.016,.033],[.022,.029],[.056,.013],
    [.263,.009],[.279,.024],[.304,.021],[.311,-.019],[.296,-.025],[.037,-.013],[.009,-.03]
  ],.013,iron,leaf);
  fastener(leaf,.643,.616,.15,1,.019);
  tube(leaf,worn,.643,.565,.087,.013,.06,PI/2);
  add(leaf,new THREE.TorusGeometry(.066,.0105,7,22),iron,.643,.495,.118,[-.088,0,0]);
  box(leaf,worn,.643,.563,.114,.032,.033,.028,.005);
  box(frame,iron,.889,.598,.108,.084,.151,.017,.009);
  for(const dy of [-.05,.051]) fastener(frame,.889,.598+dy,.119,1,.012);
  box(frame,worn,.882,.59,.142,.041,.019,.078,.004);
  box(frame,iron,.882,.609,.175,.042,.051,.015,.004);
  for(const [parent,bin] of batches) for(const [material,geos] of bin) {
    const mesh=new THREE.Mesh(mergeGeometries(geos,false),material);
    mesh.name=material.name;
    parent.add(mesh);
  }
  return gate;
}
