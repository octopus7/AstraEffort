import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const view=[.384,.92,1];

function timber(){
  if(typeof document==='undefined')return null;
  const canvas=document.createElement('canvas');
  canvas.width=512;canvas.height=256;
  const ctx=canvas.getContext('2d'),raw=ctx.createImageData(512,256);
  for(let j=0;j<256;j++)for(let i=0;i<512;i++){
    const a=i*Math.PI/256,b=j*Math.PI/128;
    const p=b+.044*Math.sin(a+b*4)+.021*Math.cos(2*a-b*3)+.012*Math.sin(5*a+7*b);
    const grain=Math.sin(28*p+1.6*Math.cos(3*a+12*p)+Math.sin(11*p));
    const streak=Math.pow(.5+.5*Math.sin(106*p+Math.sin(13*a+8*p)),12);
    const t=231+9*grain-16*streak-5*Math.cos(76*p)+6*Math.sin(14*p);
    const k=(j*512+i)*4;
    raw.data[k]=t+4;raw.data[k+1]=t;raw.data[k+2]=t-2;raw.data[k+3]=255;
  }
  ctx.putImageData(raw,0,0);
  const map=new THREE.CanvasTexture(canvas);
  map.name='Saw cut beech and rosewood grain';
  map.colorSpace=THREE.SRGBColorSpace;
  map.wrapS=map.wrapT=THREE.RepeatWrapping;map.anisotropy=4;
  return map;
}

export function createProp(){
  const root=new THREE.Group();
  root.name='Ostler’s grooming pair';
  const pi=Math.PI,tau=pi*2,grain=timber();
  function mat(name,color,metalness=0,roughness=.5,map=null){
    const m=new THREE.MeshStandardMaterial({color,metalness,roughness,map});
    m.name=name;return m;
  }
  const beech=mat('Waxed beech brush block',0xea9f53,.045,.39,grain),
    maple=mat('Blonde wood cut edges',0xffc276,.045,.44,grain),
    heart=mat('Rosewood grip scales',0xb4522c,.05,.38,grain),
    binding=mat('Walnut laminations',0x673921,.055,.5,grain),
    hide=mat('Oxblood bridle leather',0x973f2c,.035,.48),
    underside=mat('Dark burnished leather edge',0x512623,.03,.62),
    thread=mat('Waxed flax stitches',0xf9d7a0,.035,.66),
    edge=mat('Saddle tan piping',0xcd7341,.055,.5),
    stamp=mat('Blind stamped leather',0x652820,.05,.55),
    brass=mat('Burnished brass fittings',0xe5a345,.66,.32),
    light=mat('Polished tack heads',0xffd078,.64,.287),
    aged=mat('Oxidised bronze washers',0x91542b,.54,.42),
    iron=mat('Nickel silver comb',0xb8c4c4,.62,.32),
    blue=mat('Blued steel spine',0x37565d,.52,.35),
    bed=mat('Tarred horsehair bed',0x3c2921,.02,.9);
  const fibres=[['Dark bay',0x573522],['Chestnut',0x84532f],['Golden sorrel',0x9e663b],['Flaxen',0xe9b063],
    ['Wheat',0xdb9954],['Buckskin',0xbc7f41]].map(([n,c])=>mat(n+' bristles',c,.021,.83));
  let state=7191;
  function random(){state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296;}
  // The brush and mane comb are independently graspable, each with its own
  // local origin on the lower contact plane. Workshop dimensions below are mm.
  function tool(name,x,z,angle){
    const obj=new THREE.Group(),parts=new Map();
    obj.name=name;obj.position.set(x,0,z);obj.rotation.y=angle;root.add(obj);
    function put(g,m,X=0,Y=0,Z=0,rx=0,ry=0,rz=0){
      if(g.index)g=g.toNonIndexed();
      g.rotateX(rx);g.rotateY(ry);g.rotateZ(rz);g.translate(X,Y,Z);
      if(m.map||!g.attributes.uv||g.attributes.uv.array.some(v=>Math.abs(v)>2)){
        const a=g.attributes.position,n=g.attributes.normal,uv=[];
        for(let i=0;i<a.count;i++){
          const x=a.getX(i),y=a.getY(i),z=a.getZ(i);
          const ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i)),az=Math.abs(n.getZ(i));
          uv.push((ax>az&&ax>ay?z:x)/226+.5,(ay>az&&ay>ax?z:y)/113+.5);
        }
        g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
      }
      g.scale(.001,.001,.001);
      if(!parts.has(m))parts.set(m,[]);
      parts.get(m).push(g);
    }
    function finish(){
      for(const [m,list] of parts){
        const mesh=new THREE.Mesh(mergeGeometries(list),m);mesh.name=m.name;obj.add(mesh);
      }
    }
    return {put,finish};
  }
  const brush=tool('Hand strapped dandy brush',-.012,-.045,.247);
  const comb=tool('Rosewood handled mane comb',.014,.073,.03);
  function raw(positions,indices,uv){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    if(uv)g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(indices);g.computeVertexNormals();return g;
  }
  const signPower=(v,f)=>Math.sign(v)*Math.pow(Math.abs(v),f);
  function oval(m,profile){
    const p=[],tri=[],uv=[],n=48;
    for(let j=0;j<profile.length;j++){
      const [y,u,v]=profile[j];
      for(let i=0;i<=n;i++){
        const a=tau*i/n,x=signPower(Math.sin(a),.768)*u,z=signPower(Math.cos(a),.768)*v;
        p.push(x,y,z);uv.push(i/n,j/(profile.length-1));
        if(i<n&&j){
          const k=j*(n+1)+i;
          tri.push(k-n-1,k-n,k,k,k-n,k+1);
        }
      }
    }
    const g=raw(p,tri,uv),norm=g.attributes.normal;
    for(let i=0;i<profile.length;i++){
      const a=i*(n+1),b=a+n;
      const t=new THREE.Vector3().fromBufferAttribute(norm,a).add(new THREE.Vector3().fromBufferAttribute(norm,b)).normalize();
      norm.setXYZ(a,t.x,t.y,t.z);norm.setXYZ(b,t.x,t.y,t.z);
    }
    brush.put(g,m);
  }
  function lid(m,y,u,v,flip){
    const pts=[];
    for(let i=0;i<48;i++){
      const a=tau*i/48;
      pts.push(new THREE.Vector2(signPower(Math.sin(a),.768)*u,signPower(Math.cos(a),.768)*v));
    }
    brush.put(new THREE.ShapeGeometry(new THREE.Shape(pts)),m,0,y,0,flip?pi/2:-pi/2);
  }
  // A layered wooden back, dark edge line and inset face of blonde beech.
  oval(binding,[[31,101,49],[32,106,52],[34,107,53.5],[36,107,53.5]]);
  oval(beech,[[35,107,53.6],[37.5,109,55],[46,109,55],[50.5,107,53.8],[53.5,103,50],[54,98,46]]);
  oval(maple,[[36,108,54.4],[37,108.9,55],[37.65,109.1,55.1]]);
  oval(binding,[[39,109.14,55.13],[40.5,109.14,55.13]]);
  oval(binding,[[53.1,104.2,50.8],[54.5,101,48],[54.6,98.5,45.5]]);
  oval(maple,[[54.5,98.5,45.5],[55.4,96.7,44.25],[55.6,95,43.5]]);
  lid(beech,55.6,95,43.5,false);lid(bed,31,101,49,true);
  // Slightly flared fibre bundles with broken, uneven tips, plus sparse
  // individual strands at the skirt. Pale hair is confined to the outside row.
  function bunch(x,z,row,outer){
    const p=[],uv=[],tri=[],sides=7;
    const a0=random()*tau,y0=row===0?0:random()*1.12;
    const dx=x*.063+1.65*(random()-.5),dz=z*.111+1.42*(random()-.5);
    const r=4.71+random()*.56;
    const rings=[[y0,1.057,1],[4+random()*2,1.064,.8],[31.6,.724,0]];
    for(let i=0;i<rings.length;i++){
      const [y,width,k]=rings[i];
      for(let a=0;a<sides;a++){
        const t=tau*a/sides+a0,rad=width*r*(.94+.114*random());
        p.push(x+k*dx+rad*Math.sin(t),y+(i||row===0?0:random()*.65),z+k*dz+rad*Math.cos(t));
        uv.push(a/sides,i*.5);
        if(i){
          const c=i*sides+a,d=i*sides+(a+1)%sides;
          tri.push(c-sides,d-sides,c,c,d-sides,d);
        }
      }
    }
    for(let a=1;a<sides-1;a++)tri.push(0,a+1,a);
    const shade=(outer?3:0)+Math.floor(random()*3);
    brush.put(raw(p,tri,uv),fibres[shade]);
    if(outer){
      for(let j=0;j<5;j++){
        const t=Math.atan2(x*.42,z)+(j-2)*.49;
        const u=x+r*Math.sin(t),v=z+r*Math.cos(t),w=.32+random()*.438;
        const h=29.5-random()*1.9;
        const g=new THREE.CylinderGeometry(w*.62,w,h,4,1,true);
        const a=g.attributes.position;
        for(let k=0;k<a.count;k++){
          const b=.5-a.getY(k)/h;
          a.setXYZ(k,a.getX(k)+b*(dx+1.2*Math.sin(t)),a.getY(k),a.getZ(k)+b*(dz+1.2*Math.cos(t)));
        }
        g.computeVertexNormals();
        brush.put(g,fibres[[4,1,3,5,3][j]],u,31.2-h*.5,v);
      }
    }
  }
  for(let j=-5;j<=5;j++){
    const z=j*8.66;
    for(let i=-10;i<=10;i++){
      const x=(i+.5*(j&1))*9.45;
      const f=(Math.abs(x)/99)**2.6+(Math.abs(z)/46.8)**2.6;
      if(f>.93)continue;
      bunch(x,z,j,f>.534||Math.abs(j)===5);
    }
  }
  // Thick arched leather strap, including the cut edges and the suede inside.
  const angle0=-.121,angle1=pi+.121;
  function ribbon(m,width,rise,radius,thick,offset=0,start=angle0,end=angle1){
    const shape=new THREE.Shape();
    const N=60;
    for(let i=0;i<=N;i++){
      const a=start+(end-start)*i/N;
      const q=[-radius*Math.cos(a),47+rise*Math.sin(a)];
      if(i)shape.lineTo(...q);else shape.moveTo(...q);
    }
    for(let i=N;i>=0;i--){
      const a=start+(end-start)*i/N;
      shape.lineTo(-(radius-thick)*Math.cos(a),47+(rise-thick)*Math.sin(a));
    }
    shape.closePath();
    const g=new THREE.ExtrudeGeometry(shape,{depth:width,bevelEnabled:false});
    brush.put(g,m,-width*.5+offset,0,0,0,pi/2);
  }
  ribbon(underside,56,50.4,59,5.7);
  ribbon(hide,54.9,51,59.8,1.1);
  for(const s of [-1,1]){
    ribbon(edge,1.1,51.45,60.15,.75,26.3*s);
    ribbon(stamp,.77,51.38,60.08,.65,20*s);
    for(let i=0;i<25;i++){
      const a=.076+(pi-.152)*i/24;
      const y=47+51.2*Math.sin(a),z=59.99*Math.cos(a);
      const angle=Math.atan2(-60*Math.sin(a),51*Math.cos(a));
      brush.put(new THREE.BoxGeometry(1.28,4.32,.73),thread,s*23,y,z,angle);
    }
    for(const t of [-1,1]){
      const x=t*15;
      brush.put(new THREE.CylinderGeometry(5.72,5.72,2.1,16),aged,x,47.9,s*60.1,pi/2);
      brush.put(new THREE.CylinderGeometry(4.8,4.8,1.65,16),brass,x,47.9,s*61.33,pi/2);
      brush.put(new THREE.SphereGeometry(1,12,6).scale(3.51,3.51,1.42),light,x,47.9,s*62);
    }
  }
  // A pressed horseshoe maker's mark between the stitch lines.
  function stampPoint(x,z,extra=0){
    return new THREE.Vector3(x,47+51*Math.sqrt(1-z*z/(59.8*59.8))+.13+extra,z);
  }
  function mark(m,w,p,depth){
    const curve=new THREE.CatmullRomCurve3(p.map(([x,z])=>stampPoint(x,z,depth)));
    brush.put(new THREE.TubeGeometry(curve,p.length*2,w,7,false),m);
    for(const [x,z] of [p[0],p[p.length-1]]){
      brush.put(new THREE.SphereGeometry(w,9,5),m,...stampPoint(x,z,depth).toArray());
    }
  }
  const shoe=[[-10,-12],[-12,-5],[-12,4],[-8.5,10],[0,13],[8.5,10],[12,4],[12,-5],[10,-12]];
  mark(stamp,2.8,shoe,-.29);
  mark(edge,1.74,shoe,1.12);
  for(const s of [-1,1]){
    for(const [x,z] of [[11,-8],[12,-1],[11,6],[6,11.6]]){
      const v=stampPoint(s*x,z,2.75);
      brush.put(new THREE.SphereGeometry(.83,7,4),stamp,...v.toArray());
    }
    mark(stamp,2.2,[[s*7,-12],[s*13,-12]],.4);
  }
  for(const x of [-76,76]){
    brush.put(new THREE.CylinderGeometry(4.46,4.46,1.3,14),aged,x,55.92,0);
    brush.put(new THREE.SphereGeometry(1,12,6).scale(3.5,1.22,3.5),brass,x,56.45,0);
    brush.put(new THREE.BoxGeometry(4.6,.41,.65),aged,x,57.57,0,0,.42);
  }
  brush.finish();

  // The comb has a single continuous toothed blade and full tang, with the
  // tooth plane raked down to meet the ground below the thicker wooden grip.
  function blank(m,pts,y,depth,b,taper=false,hole=0){
    const shape=new THREE.Shape(pts.map(([x,z])=>new THREE.Vector2(x,-z)));
    if(hole){
      const eye=new THREE.Path();eye.absarc(105,17,hole,0,tau,false);shape.holes.push(eye);
    }
    const geo=new THREE.ExtrudeGeometry(shape,{depth:depth-2*b,bevelEnabled:!!b,bevelThickness:b,
      bevelSize:b,bevelSegments:1,curveSegments:10});
    geo.rotateX(-pi/2);
    const p=geo.attributes.position;
    if(taper)for(let i=0;i<p.count;i++){
      const z=p.getZ(i),f=THREE.MathUtils.clamp((z+2)/39.4,0,1);
      p.setY(i,(p.getY(i)+b-depth/2)*(1-.36*f)-6.45*f+depth/2-b);
    }
    geo.computeVertexNormals();comb.put(geo,m,0,y-depth/2+b,0);
  }
  const top=[[-120,-7],[-120,-18],[-117,-23],[-111,-26],[-98,-27],[-14,-27],
    [0,-26],[11,-23],[20,-22],[27,-25],[101,-28],[112,-27],[119,-24],[123,-19],
    [123,-14],[120,-10],[114,-7],[103,-6],[26,-8],[18,-9],[14,-7],[12,-2]];
  const teeth=[];
  for(let i=0;i<18;i++){
    const x=8.5-i*7.32,y=i===0||i===17?34.7:37.14;
    teeth.push([x+2.76,-1.5],[x+2.27,14],[x+1.46,y-2],[x+.88,y-.41],[x,y],
        [x-.88,y-.41],[x-1.46,y-2],[x-2.27,14],[x-2.76,-1.5]);
  }
  blank(iron,[...top,...teeth,[-119,-3]],7.85,4.36,.32,true,4.2);
  const spine=[[-118,-15],[-116,-21],[-109,-24.6],[-100,-25.1],[-17,-25.1],[1,-23.8],[11,-21],[17,-20],[17,-11],[8,-9],[-107,-9],[-115,-10]];
  const flank=[[19,-21],[25,-24.4],[55,-25],[94,-28],[106,-28.4],[115,-26.6],[120,-23],
    [122,-18],[121,-12],[117,-9],[109,-5.5],[97,-5.7],[53,-8.4],[26,-8.8],[19,-11]];
  blank(aged,[[17.3,-24],[26,-25.5],[27.6,-24.5],[27.6,-8.2],[26,-7.4],[17.3,-8.2]],7.85,6,.5);
  for(const s of [-1,1]){
    blank(blue,spine,7.85+2.8*s,2.1,.62);
    blank(brass,[[-110,-20],[-14,-20],[2,-18.8],[1,-17.4],[-111,-18.1]],7.85+s*3.904,.65,.21);
    blank(binding,flank,7.85+s*2.77,1.43,.46,false,4.25);
    blank(heart,flank,7.85+s*(s>0?5.46:5.27),s>0?4.78:4.4,1.77,false,5.33);
    blank(brass,[[17,-24],[26,-26],[28,-25],[28,-8],[26,-7],[17,-8]],7.85+s*4.7,5.62,1.11);
    for(const x of [37,83]){
      comb.put(new THREE.CylinderGeometry(2.54,2.54,.72,12),aged,x,s>0?15.57:.53,-16);
      comb.put(new THREE.CylinderGeometry(1.86,1.86,.8,12),light,x,s>0?15.76:.4,-16);
    }
    for(const x of [-109,6]){
      comb.put(new THREE.CylinderGeometry(2.03,2.03,1.01,12),brass,x,7.85+s*4.064,-14);
    }
  }
  function eyelet(r,h,c){
    const p=[[3.75,-h/2],[r,-h/2],[r,h/2],[3.75,h/2],[3.75,-h/2]];
    comb.put(new THREE.LatheGeometry(p.map(a=>new THREE.Vector2(...a)),20),brass,105,c,-17);
  }
  eyelet(4.26,14.7,7.85);eyelet(6.39,.83,.43);eyelet(6.39,.83,15.24);
  comb.finish();
  return root;
}
