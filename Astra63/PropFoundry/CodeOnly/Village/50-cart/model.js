import * as THREE from 'three';

// Sunwheel, the flower seller's handcart.  All lengths are in metres.
export const view = [0.55, 0.47, 1];

const TAU = Math.PI * 2;
const {sin, cos, PI} = Math;
const point = (x, y, z) => new THREE.Vector3(x, y, z);
const up = point(0, 1, 0), right = point(1, 0, 0), front = point(0, 0, 1);
const unit = v => v.clone().normalize();
const at = (p, v, s) => p.clone().addScaledVector(v, s);
const lerp = (a,b,t) => a.clone().lerp(b,t);
const color = (c, k=1) => new THREE.Color(c).multiplyScalar(k);
const blend = (a,b,t) => color(a).lerp(color(b),t);

function seeded(seed) {
  return function rnd(a=0, b=1) {
    seed = Math.imul(seed, 1664525) + 1013904223 | 0;
    return a + (b-a) * ((seed >>> 0) / 4294967296);
  };
}

// A small tile of long brush strokes with a pair of knots. The same grain
// follows the direction of the boards, wheel spokes and steam-bent shafts.
function pearwood() {
  const w = 512, h = 128, buf = new Uint8Array(w*h*4);
  const rnd = seeded(363), fibres = [];
  for (let i=0; i<24; i++)
    fibres.push([rnd(),rnd(), rnd(0.006,0.023),rnd(-0.36,0.20),rnd(.28,.86)]);
  for (let y=0; y<h; y++) for (let x=0; x<w; x++) {
    const u=x/w, v=y/h;
    let q = v + .026*sin(TAU*u+.8*sin(TAU*v)) + .007*sin(TAU*(u*3+v));
    let grain=.842+.082*sin(TAU*q*5) + .038*sin(TAU*(q*9+u));
    for (const [cx,cy] of [[.27,.38],[.80,.78]]) {
      const dx=(u-cx)*1.84, dy=q-cy;
      const r=dx*dx+dy*dy;
      q += .00072*dy/(.00042+r);
      if (r < .007) grain -= .19*(1-r/.007)*cos(108*Math.sqrt(r));
    }
    for (const f of fibres) {
      let d = Math.abs(q-f[0]+.009*sin(TAU*u+f[0]*23));
      d = Math.min(d,Math.abs(1-d));
      if (d > f[2]) continue;
      grain += f[3]*(1-d/f[2])*Math.max(0, .5+.5*cos(TAU*(u-f[1]))/f[4]);
    }
    const val = Math.min(255, Math.max(95,grain*255));
    const i=(x+w*y)*4;
    buf[i]=val; buf[i+1]=val; buf[i+2]=val; buf[i+3]=255;
  }
  const tex=new THREE.DataTexture(buf,w,h);
  tex.name='Pearwood brush grain';
  tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
  tex.magFilter=THREE.LinearFilter;
  tex.minFilter=THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps=true;
  tex.needsUpdate=true;
  return tex;
}

// Keep a single indexed buffer for each finish, preserving smooth curves
// inside patches and sharp edges between separately cut facets.
class Batch {
  constructor(name,roughness,metalness=0,map=null) {
    this.name = name;
    this.mat = new THREE.MeshStandardMaterial({
      name, vertexColors:true, roughness, metalness, map, side:THREE.DoubleSide
    });
    this.p=[]; this.c=[]; this.uv=[]; this.idx=[];
  }
  vertex(p,c,u=0,v=0) {
    const i=this.p.length/3;
    this.p.push(p.x,p.y,p.z);
    this.c.push(c.r,c.g,c.b);
    this.uv.push(u,v);
    return i;
  }
  patch(steps,rows,fn,closed=false) {
    const stride=steps+(closed ? 0 : 1);
    for (let j=0; j<=rows; j++) for (let i=0; i<stride; i++) {
      const a = this.p.length/3;
      const [p,c,u=i/steps,v=j/rows]=fn(i/steps,j/rows,i,j);
      this.vertex(p,c,u,v);
      if (j===rows || i===steps) continue;
      const b=a+(i+1===stride ? 1-stride : 1);
      this.idx.push(a,b,a+stride, b,b+stride,a+stride);
    }
  }
  cap(pts, c) {
    const mid=point(0,0,0);
    for (const p of pts) mid.add(p);
    const base=this.vertex(mid.divideScalar(pts.length),c,.5,.5);
    pts.forEach((p,i) => {
      const a=TAU*i/pts.length;
      this.vertex(p,c,.5+.5*cos(a),.5+.5*sin(a));
      this.idx.push(base,base+1+i,base+1+(i+1)%pts.length);
    });
  }
  finish(group) {
    if (!this.idx.length) return;
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(this.uv,2));
    g.setIndex(this.idx);
    g.computeVertexNormals();
    const mesh=new THREE.Mesh(g,this.mat);
    mesh.name=this.name;
    group.add(mesh);
  }
}

export function createProp() {
  const group=new THREE.Group();
  group.name="Sunwheel flower cart";
  const rnd=seeded(1746);
  const wood=new Batch('Oiled pearwood · honey and chestnut',.57,0,pearwood());
  const enamel=new Batch('Peacock blue painted timber',.47,0,wood.mat.map);
  const iron=new Batch('Blued wrought iron',.39,.54);
  const brass=new Batch('Warm burnished brass',.34,.64);
  const ochre=new Batch('Gilded petal carving and scrollwork',.48,.13);
  const wrap=new Batch('Oxhide hand grips',.62);
  const silk=new Batch('Cherry silk ribbon',.48);
  const wicker=new Batch('Woven willow and split straw',.74);
  const leaves=new Batch('Wild greens · sage to jade',.74);
  const blooms=new Batch('Wildflower petals',.65);
  const pollen=new Batch('Velvet seed heads and pollen',.84);

  function frame(dir,guide) {
    const v=unit(dir);
    if (!guide || Math.abs(guide.dot(v))>.985) guide=Math.abs(v.y)>.88 ? right : up;
    const b=unit(v.clone().cross(guide));
    return [unit(b.clone().cross(v)),b];
  }
  // Profile is a succession of [axial coordinate, radius, tint] rings.
  function turned(batch,origin,axis,profile,n=16,cap=true) {
    const [a,b]=frame(axis);
    function surface(i,j) {
      const [s,r]=profile[j], t=i*TAU/n;
      return at(origin,axis,s).addScaledVector(a,r*cos(t)).addScaledVector(b,r*sin(t));
    }
    batch.patch(n,profile.length-1,(u,v,i,j)=>{
      const p=surface(i,j), k=1+.20*(p.y-origin.y-axis.y*profile[j][0])/profile[j][1];
      return [p,color(profile[j][2],k),u*3,v];
    },true);
    if(cap) for (const j of [0,profile.length-1]) {
      const pts=Array.from({length:n},(_,i)=>surface(i,j));
      batch.cap(pts,color(profile[j][2]));
    }
  }
  function stud(batch,p,axis,r,c,depth=.58,n=8) {
    turned(batch,p,axis,[[0,r*.90,color(c,.54)],[r*depth*.37,r,c],
      [r*depth*.91,r*.66,color(c,1.16)],[r*depth,r*.30,c]],n,false);
    const tip=at(p,axis,r*depth);
    const [a,b]=frame(axis);
    batch.cap(Array.from({length:n},(_,i)=>at(tip,a,.30*r*cos(TAU*i/n))
      .addScaledVector(b,.30*r*sin(TAU*i/n))),color(c,1.2));
  }
  function tube(batch,path,r,c,sides=6,guide=null,seal=false,aspect=1) {
    const rings=[];
    for (let j=0;j<path.length;j++) {
      const d=path[Math.min(j+1,path.length-1)].clone().sub(path[Math.max(j-1,0)]);
      const [a,b]=frame(d,guide);
      if (!guide) guide=a;
      const radius=typeof r==='number' ? r : r[j];
      const col=Array.isArray(c) ? c[j] : c;
      rings.push(Array.from({length:sides},(_,i)=>{
        const th=TAU*i/sides;
        const offset=a.clone().multiplyScalar(cos(th)).addScaledVector(b,sin(th)*aspect);
        return [at(path[j],offset,radius),color(col,.96+.19*offset.y)];
      }));
    }
    batch.patch(sides,path.length-1,(u,v,i,j)=>rings[j][i],true);
    if(seal) for (const row of [rings[0],rings[rings.length-1]]) batch.cap(row.map(o=>o[0]),row[0][1]);
  }
  function curve(a,b,c,steps) {
    return new THREE.QuadraticBezierCurve3(a,b,c).getPoints(steps);
  }
  function sweep(batch,path,h,w,c,guide=up,chamfer=.23) {
    const sections=[];
    let length=0;
    const off=rnd(.01,.98);
    for (let j=0;j<path.length;j++) {
      if (j>0) length+=path[j].distanceTo(path[j-1]);
      const [a,b]=frame(path[Math.min(j+1,path.length-1)].clone().sub(path[Math.max(j-1,0)]),guide);
      const H=(Array.isArray(h)?h[j]:h)*.5,W=(Array.isArray(w)?w[j]:w)*.5;
      const d=Math.min(W,H)*chamfer;
      const col=Array.isArray(c)?c[j]:c;
      sections.push([[H-d,W],[H,W-d],[H,d-W],[H-d,-W],[d-H,-W],[-H,d-W],[-H,W-d],[d-H,W]].map(([z,x])=>{
        const k=.92+.20*z/H+.055*x/W;
        return [at(path[j],a,z).addScaledVector(b,x), color(col,k),length/(.67+Math.max(H,W)*4)+off,z/H,x/W];
      }));
    }
    for(let i=0;i<8;i++) {
      batch.patch(1,path.length-1,(u,v,k,j)=>{
        const [p,tint,s,az,bz]=sections[j][(i+k)%8];
        const t=(i%4===1 ? bz : az)*.45+.5;
        return [p,tint,s,t];
      });
    }
    for (const k of [0,path.length-1]) {
      const row=sections[k];
      batch.cap(row.map(a=>a[0]),color(row[0][1],.81));
    }
  }
  const bar=(a,b,h,w,c,guide=up,batch=wood) => sweep(batch,[a,b],h,w,c,guide);

  const amber=0xea9540, oak=0xb8622b, brown=0x75361e;
  const gold=0xffc05b, darkGold=0xb66423, lightGold=0xffde89;
  const steel=0x354356, skySteel=0x66788a, teal=0x097c81, jade=0x11a09b;
  const cream=0xffe09a;

  // A softly folded leaf or petal in relief on a flat surface.
  function relief(batch,p,along,out,length,width,c0,c1,bulge=.01) {
    const cross=unit(along.clone().cross(out));
    batch.patch(2,4,(u,v)=>{
      const q=2*u-1, f=[.10,.77,1,.67,.055][v*4];
      const pos=at(p,along,length*v).addScaledVector(cross,width*q*f)
        .addScaledVector(out,bulge*f*(1-.8*Math.abs(q)));
      return [pos,blend(c0,c1,v).multiplyScalar(q===0 ? 1.13 : .87)];
    });
  }
  function flowerSeal(p,n,r,cols) {
    const [a,b]=frame(n);
    for(let i=0;i<8;i++) {
      const d=at(point(0,0,0),a,cos(i*PI/4)).addScaledVector(b,sin(i*PI/4));
      relief(ochre,at(p,d,r*.16),d,n,r*.86,r*.206,cols[0],cols[1],r*.17);
    }
    stud(brass,at(p,n,r*.04),n,r*.335,gold,.89,12);
  }

  // Sunwheel rims have iron tires, a split-felloe seam and a brass pin at
  // each spoke. The spokes flare at both joints and have a painted inset.
  const hubX=-.243, hubY=.543;
  turned(iron,point(hubX,hubY,0),front,[[-.73,.064,steel],[.73,.064,steel]],16);
  for(const side of [-1,1]) {
    const n=point(0,0,side), center=point(hubX,hubY,.717*side);
    const spin=(batch,profile,count=40,cap=false)=>turned(batch,center,n,profile,count,cap);
    spin(iron,[[-.082,.489,steel],[-.087,.524,skySteel],[-.072,.542,steel],
      [-.055,.543,skySteel],[-.05,.539,0x1d2736],[-.043,.542,steel],
      [.043,.542,steel],[.05,.539,0x1d2736],[.055,.543,skySteel],
      [.072,.542,steel],[.087,.524,skySteel],[.082,.489,steel]],48);
    spin(wood,[[-.088,.502,brown],[-.094,.49,amber],[-.094,.421,oak],
      [-.076,.400,brown],[.076,.400,oak],[.094,.420,0xffb558],
      [.094,.49,0xd27b32],[.088,.502,brown]],48);
    for(const s of [-1,1]) spin(brass,[[s*.091,.486,darkGold],
      [s*.098,.482,gold],[s*.098,.474,gold],[s*.092,.470,darkGold]],48);
    for(let i=0;i<8;i++) {
      const a=(i+.5)*PI/4, d=point(cos(a),sin(a),0);
      const t=point(-sin(a),cos(a),0);
      sweep(wood,[.11,.171,.24,.34,.415].map(s=>at(center,d,s)),
        [.103,.084,.061,.080,.111],[.116,.122,.087,.094,.118],
        [brown,amber,0xcf762d,0xe48b36,oak],t,.46);
      enamel.patch(2,4,(u,v,i,j)=>{
        const f=[.06,.9,1,.55,.03][j];
        const depth=[.060,.046,.0455,.048,.054][j]+.002;
        const p=at(center,d,[.18,.231,.275,.34,.373][j])
          .addScaledVector(t,.019*f*(2*u-1)).addScaledVector(n,depth+(i===1 ? .004 : 0));
        return [p,blend(0x04545c,0x1fb9a0,v).multiplyScalar(i===1?1.15:.88)];
      });
      const nail=at(center,d,.448).addScaledVector(n,.094);
      stud(brass,nail,n,.0185,gold,.6);
      const joint=point(cos(i*.25*PI),sin(i*.25*PI),0);
      const p=at(center,n,.0941);
      bar(at(p,joint,.417),at(p,joint,.469),.004,.004,brown,n);
    }
    spin(wood,[[-.157,.109,brown],[-.115,.147,oak],[-.085,.158,amber],
      [.079,.158,oak],[.124,.145,amber],[.149,.12,oak]],24,true);
    spin(iron,[[.087,.161,steel],[.112,.161,skySteel],[.131,.155,steel],[.153,.128,steel]],24);
    spin(brass,[[.139,.142,darkGold],[.149,.148,gold],[.164,.139,lightGold],
      [.166,.125,gold],[.161,.116,darkGold]],32);
    spin(enamel,[[.145,.123,0x043941],[.16,.123,0x0c777a]],24,true);
    flowerSeal(at(center,n,.161),n,.107,[amber,0xffefac]);
  }

  // Twin rising shafts continue underneath the entire bed. Both shoes and
  // the braces are part of the parked cart, leaving the handles level.
  for (const s of [-1,1]) {
    const z=.405*s, n=point(0,0,s);
    const path=[[-1.01,.613,z],[-.96,.615,z],[.66,.615,z],[.94,.64,z],
      [1.16,.708,z*1.03],[1.42,.832,z*1.08],[1.60,.872,z*1.13],[1.701,.873,z*1.14]];
    sweep(wood,path.map(a=>point(...a)),[.105,.139,.139,.13,.114,.106,.091,.069],
      [.109,.13,.13,.121,.109,.10,.091,.069],[brown,oak,0xab5925,amber,0xec9a42,amber,oak,brown],up,.35);
    const inset=path.slice(3,7).map(([x,y,z],i)=>point(x,y+.009,z+s*[.06,.054,.05,.045][i]));
    tube(brass,inset,[.003,.008,.008,.003],gold,5,n);
    const grip=point(1.625,.872,z*1.13), dir=unit(point(1,.003,.055*s));
    turned(brass,grip,dir,[[-.058,.068,darkGold],[-.043,.074,gold],
      [-.005,.072,gold],[.015,.057,darkGold]],12);
    turned(wrap,grip,dir,[[0,.056,0x66241b],[.057,.059,0xaa4323],
      [.247,.053,0xa73e22],[.298,.061,0x76291b]],12);
    for(let i=0;i<6;i++) {
      const f=i*.043+.021, r=.056+.003*cos(f*11);
      turned(wrap,grip,dir,[[f,r,0x6f2919],[f+.008,r+.002,0xcd6733],[f+.014,r,0xad4423]],12,false);
    }
    turned(brass,grip,dir,[[.282,.06,darkGold],[.292,.068,gold],
      [.322,.071,gold],[.335,.061,lightGold],[.341,.041,darkGold]],14);
    stud(iron,at(grip,dir,.341),dir,.032,skySteel,.67);
    const ankle=point(.725,.051,z*1.07), hinge=point(.621,.595,z);
    sweep(wood,[ankle,lerp(ankle,hinge,.24),hinge],[.13,.093,.141],
      [.115,.087,.127],[oak,0xc77333,brown],right,.32);
    bar(point(.695,.176,z*1.05),point(.401,.58,z),.067,.065,oak,right);
    bar(point(.627,.034,z*1.07),point(.813,.034,z*1.07),.067,.146,steel,up,iron);
    bar(point(.653,.083,z*1.07),point(.795,.083,z*1.07),.032,.128,gold,up,brass);
    for(const x of [hubX,.625]) {
      const p=point(x,.579,z+s*.068);
      bar(at(p,right,-.109),at(p,right,.109),.154,.026,steel,up,iron);
      for (const q of [-1,1]) stud(brass,at(p,right,q*.068).addScaledVector(n,.013),n,.018,gold);
    }
  }
  bar(point(.686,.196,-.432),point(.686,.196,.432),.073,.065,oak);

  // Plank bed, sloped painted box, corner staves and top lip.
  for (let j=0;j<7;j++) {
    const z=(j-3)*.151;
    bar(point(-.97,.706,z),point(.851,.706,z),.067,.147,j%2?0x99502a:0xb06330);
  }
  for (const s of [-1,1]) {
    const n=point(0,0,s), e=point(s,0,0);
    for (let j=0;j<3;j++) {
      const y=.801+.134*j, z=s*(.524+.019*j), x=-.06+s*(.859+.021*j);
      const ink=[0x066069,0x0e8889,0x1aa49c][j];
      bar(point(-.911-.02*j,y,z),point(.791+.02*j,y,z),.127,.063,ink,point(0,1,.13*s),enamel);
      bar(point(x,y,-.532-.02*j),point(x,y,.532+.02*j),.127,.06,ink,point(.14*s,1,0),enamel);
    }
    const x=-.06+s*.907;
    bar(point(-.966,.726,.53*s),point(.846,.726,.53*s),.081,.083,oak);
    bar(point(x,.725,-.548),point(x,.725,.548),.078,.072,0xb86528);
    bar(point(-1.044,1.162,.577*s),point(.924,1.162,.577*s),.082,.097,0xe19341);
    bar(point(x+s*.033,1.163,-.562),point(x+s*.033,1.163,.562),.082,.097,amber);
    bar(point(-.997,1.152,.626*s),point(.877,1.152,.626*s),.018,.007,gold,up,brass);
    for (const k of [-1,1]) {
      const b=point(-.06+k*.871,.666,s*.532), t=point(-.06+k*.935,1.20,s*.578);
      bar(b,t,.108,.107,oak,right);
      bar(lerp(b,t,.01),lerp(b,t,.202),.119,.117,steel,right,iron);
      bar(lerp(b,t,.84),lerp(b,t,1.043),.123,.128,skySteel,right,iron);
      bar(lerp(b,t,1.023),lerp(b,t,1.076),.123,.124,gold,right,brass);
      for(const f of [.123,.94]) {
        const c=lerp(b,t,f);
        stud(brass,at(c,n,.063),n,.021,gold);
        stud(brass,at(c,right,k*.061),point(k,0,0),.021,gold);
      }
    }
    // An engraved daisy on the tailgate and curling stems either side.
    const crest=point(x+s*.003,.934,0);
    turned(iron,crest,e,[[0,.139,steel],[.015,.16,steel],[.042,.15,skySteel]],24);
    turned(brass,crest,e,[[.042,.148,gold],[.054,.141,lightGold],[.054,.132,darkGold]],24,false);
    turned(enamel,crest,e,[[.043,.135,0x046065],[.054,.132,0x0b7472]],24);
    flowerSeal(at(crest,e,.056),e,.121,[amber,0xffefac]);
    for (const k of [-1,1]) {
      const end=(u,v)=>point(x+s*(.007+v*.145),.935+v,k*u);
      const vine=[end(.133,.005),end(.229,-.137),end(.386,.054)];
      tube(ochre,curve(...vine,8),.007,cream,5);
      for(const [u,v,dy] of [[.172,-.023,.62],[.25,-.048,.87],[.31,-.009,-.56]]) {
        relief(ochre,end(u,v),unit(point(dy*.14*s,dy,k)),e,.122,.029,amber,cream,.009);
      }
      stud(brass,end(.412,.077),e,.016,lightGold);
    }
    for(const k of [-1,1]) {
      const start=k<0 ? -.84 : .733, dx=-k;
      const sidePoint=(u,v)=>point(start+dx*u,.93+v,s*(.58+v*.14));
      tube(ochre,curve(sidePoint(0,-.03),sidePoint(.212,-.121),sidePoint(.394,.01),8),.0075,cream,5);
      for(const [u,v,dy] of [[.039,-.039,.58],[.132,-.049,.85],[.236,-.045,.57],[.284,-.039,-.5]]) {
        relief(ochre,sidePoint(u,v),unit(point(dx,dy,dy*.14*s)),n,.127,.027,amber,cream,.009);
      }
      stud(brass,sidePoint(.421,.029),n,.015,gold);
    }
  }

  // The market-day ribbon is tied through the right-hand corner of the rail.
  // A folded strip has two gold selvedges and an irregular fishtail cut.
  const bow=point(.785,1.151,.706);
  function ribbon(points,widths,loop) {
    const path=new THREE.CatmullRomCurve3(points.map(a=>bow.clone().add(point(...a))));
    const steps=loop ? 16 : 12;
    silk.patch(8,steps,(u,v,i,j)=>{
      const q=[-1,-.93,-.81,-.58,0,.58,.81,.93,1][i];
      const w=widths(v), t=path.getTangent(v);
      const p=path.getPoint(v);
      const across=loop ? point(.05,.92,-.38*cos(PI*v)) : unit(point(-t.y,t.x,.24*sin(TAU*v)));
      p.addScaledVector(across,w*q);
      if(!loop && j===steps) p.y+=.06*(1-Math.abs(q));
      p.z+=w*(.14*cos(q*PI*1.45)+.11*sin(v*3*PI+q));
      const goldEdge=i===1||i===7;
      const tint=goldEdge ? 0xffbc5a : [0x99112b,0,0xda2132,0xad122f,0xff4849,0xce1237,0xe62c3a,0,0x831122][i];
      return [p,color(tint,(loop ? .70+.38*sin(v*PI) : 1-.21*cos(v*3*PI)))];
    });
  }
  const binding=point(bow.x,1.163,.577);
  turned(silk,binding,right,[[-.032,.068,0x9c1026],[-.027,.07,0xff653d],
    [.027,.07,0xd61a2b],[.032,.068,0xaa0e24]],12,false);
  tube(silk,[at(binding,front,.041),bow],.041,0xdf2238,8);
  for(const s of [-1,1]) {
    ribbon([[0,0,.023],[.102*s,.060,.068],[.189*s,.092,.051],
      [.210*s,.092,.006],[.169*s,.069,-.042],[.107*s,.032,-.044],[0,-.009,-.027]],
      v=>.038+.047*sin(PI*v),true);
    ribbon([[0,0,-.024],[.049*s,-.081,-.013],[.092*s,-.168,.05],
      [.116*s,-.249,.056],[s*.176,s===1 ? -.355 : -.309,.103]],
      v=>.037+.024*v,false);
  }
  turned(silk,bow,up,[[-.068,.04,0xaa1026],[-.049,.062,0xd8213a],
    [-.007,.057,0xff4344],[.046,.065,0xe72331],[.067,.041,0xbe0e2e]],12);
  flowerSeal(at(bow,front,.061),front,.045,[0xf57e1c,0xffeab2]);

  // Four tapered hampers. Each willow band passes alternately in front of
  // and behind the stakes. The rim and the handle are separate bound canes.
  const baskets=[
    {x:-.497,z:-.27,y:1.557,base:0xb66b34,tip:0xf7bb61},
    {x:-.497,z:.27,y:1.458,base:0xae5323,tip:0xeaaa54},
    {x:.353,z:-.27,y:1.522,base:0xb56526,tip:0xf9b457},
    {x:.353,z:.27,y:1.446,base:0xb96d2c,tip:0xffc67b}
  ];
  for (const [id,bs] of baskets.entries()) {
    const {x,y,z,base,tip}=bs;
    const low=.773, rows=Math.round((y-1.054)/.053), step=(y-1.054)/rows;
    const loc=(t,h,d=0)=>{
      const f=(h-low)/(y-low);
      return point(x+cos(t)*(.303+.094*f+d),h+.018*cos(2*t)*f,
        z+sin(t)*(.167+.074*f+d));
    };
    wicker.patch(40,3,(u,v)=>{
      const h=[low,1.02,y-.022,y-.048][v*3];
      return [loc(TAU*u,h,[-.003,-.011,-.011,-.019][v*3]),
        color([0x65311a,base,0x773a1a,0x432813][v*3])];
    },true);
    wicker.cap(Array.from({length:40},(_,i)=>loc(i*TAU/40,y-.045,-.018)),color(0x29421b));
    for(let j=0; j<rows; j++) {
      const tint=blend(base,tip,rnd(.36,.79));
      wicker.patch(40,2,(u,v,i,k)=>{
        const h=1.054+step*(j+v);
        const offset=.010*cos(10*TAU*u+j*PI);
        const ao=.61+.39*sin(PI*(j+v)/rows);
        return [loc(TAU*u,h,offset+[0,.006,0][k]),
          color(tint,ao*[.51,1.1,.93][k]*(1+offset*17))];
      },true);
    }
    for(let i=0;i<20;i++) {
      const a=TAU*i/20;
      wicker.patch(2,rows,(u,v,k)=>{
        const h=1.054+step*rows*v;
        return [loc(a+(u-.5)*.089,h,.004-.004*cos(PI*(i+rows*v-.5))),
          color(tip,[.69,1,.8][k])];
      });
    }
    const ring=Array.from({length:41},(_,i)=>loc(TAU*i/40,y));
    tube(wicker,ring,.026,tip,8,up);
    wicker.patch(120,2,(u,v,i,k)=>{
      const t=TAU*(u+.009*v), twist=TAU*40*u;
      const p=loc(t,y,.026*cos(twist)).addScaledVector(up,.026*sin(twist));
      return [p,color(k===0 ? base : tip,k===1 ? 1.15 : .76)];
    },true);
    if (id===3) {
      const tall=.658;
      const handle=t=>point(x+.387*cos(t),y+.013+tall*sin(t),
        z+sin(t)*.017);
      const arc=Array.from({length:25},(_,i)=>handle(PI*i/24));
      tube(wicker,arc,.023,base,8,front);
      for(const off of [0,PI]) {
        const strands=Array.from({length:73},(_,i)=>{
          const t=PI*i/72, a=t*31+off;
          return handle(t).addScaledVector(front,cos(a)*.017)
            .addScaledVector(unit(point(tall*cos(t),.387*sin(t),0)),.017*sin(a));
        });
        tube(wicker,strands,.011,tip,4);
      }
      for(const side of [-1,1]) {
        const o=point(x+.389*side,y+.017,z);
        turned(wicker,o,up,[[-.057,.027,base],[-.022,.033,tip],
          [.027,.03,base],[.064,.029,tip]],8,false);
      }
    } else {
      for (const s of [-1,1]) {
        const handle=Array.from({length:13},(_,i)=>{
          const th=i*PI/12;
          return point(x+s*(.365+.109*sin(th)),y+.048*sin(th),z+.103*cos(th));
        });
        tube(wicker,handle,.019,tip,7,up);
      }
    }
  }

  // Foliage is folded along a pale midrib. The long outside blades turn
  // down past the willow lip while the short ones cup the flower heads.
  const greens=[
    [0x0a4937,0x3d9448,0xa4ca50],[0x064a41,0x1c8463,0x78c768],
    [0x164622,0x559333,0xbace47],[0x123f37,0x377245,0x78a443],
    [0x164631,0x418046,0x92bf3b]
  ];
  const blades=[],flowerHeads=[];
  function blade(p,dir,len,w,rise,droop,palette,twist=0) {
    const d=unit(dir), side=unit(point(-d.z,twist,d.x));
    const skew=rnd(-.45,.45);
    const surface=(u,v,i,j)=>{
      const f=[.055,.765,1,.615,.025][j], q=u*2-1;
      const h=rise*len*sin(v*2.11)-v*v*len*droop;
      const pos=at(p,d,len*v).addScaledVector(side,(q+skew*v)*w*f);
      pos.y+=h+f*w*(1-Math.abs(q))*.30;
      const tint=v<.5 ? blend(palette[0],palette[1],2*v) : blend(palette[1],palette[2],(v-.5)*2);
      return [pos,tint.multiplyScalar([.76,1.23,.90][i])];
    };
    // Trim stems back where a growing leaf would pierce a petal.
    blades.push(()=>{
      const near=flowerHeads.filter(f=>p.distanceTo(f.p)<f.r+len*1.7);
      for(let tries=0;tries<3;tries++) {
        let hit=false;
        for(let j=1;j<5&&!hit;j++) for(let i=0;i<3&&!hit;i++) {
          const [pos]=surface(i/2,j/4,i,j);
          hit=near.some(f=>{
            const q=pos.clone().sub(f.p);
            const depth=q.dot(f.n), r=f.r;
            return depth>-.16*r && depth<.48*r && q.lengthSq()-depth*depth<.86*r*r;
          });
        }
        if(!hit) { leaves.patch(2,4,surface); return; }
        len*=.69; w*=.81;
      }
    });
  }
  for(const b of baskets) {
    for (let j=0; j<33; j++) {
      const t=j*2.4+rnd(-.15,.15), outside=j<19;
      const f=outside ? rnd(.65,.9) : rnd(.28,.58);
      const o=point(b.x+.397*f*cos(t),b.y-.056,b.z+.244*f*sin(t));
      blade(o,point(cos(t),0,sin(t)),rnd(.186,.356),rnd(.045,.096),
        outside ? rnd(.38,.89) : rnd(.55,1.26),outside ? rnd(.36,1.06) : rnd(-.31,.37),
        greens[j%greens.length],rnd(-.65,.65));
    }
  }
  function stem(id,p,r,seedLeaves=2) {
    const b=baskets[id];
    const origin=point(b.x+(p.x-b.x)*.32,b.y-.091,b.z+(p.z-b.z)*.29);
    const ctl=lerp(origin,p,.51).add(point(rnd(-.04,.04),rnd(.065,.146),rnd(-.067,.067)));
    const path=curve(origin,ctl,p,4);
    tube(leaves,path,r,[0x15412d,0x36743a,0x609339,0x649330,0x5c7b2c],5);
    const base=rnd(0,TAU);
    for(let i=0;i<seedLeaves;i++) {
      const alpha=base+i*2.45;
      const v=path[i+1];
      blade(v,point(cos(alpha),0,sin(alpha)),rnd(.117,.226),rnd(.038,.07),
        rnd(.36,.77),rnd(-.32,.34),greens[Math.floor(rnd(0,greens.length))],rnd(-.88,.88));
    }
  }

  // The rays of a sunflower curl outward, poppies have ruffled, cupped
  // skirts, and cosmos petals have a notch on the rim.
  const varieties={
    sun:    {n:15,wide:.166,base:0xa72d09,body:0xfe9005,tip:0xffd934,disc:.374,core:0x5e2114},
    vermil: {n:6,wide:.561,base:0x77132e,body:0xe82529,tip:0xff7b42,disc:.257,core:0x4a2130},
    poppy:  {n:6,wide:.575,base:0x81133a,body:0xf63835,tip:0xff9b60,disc:.26,core:0x632333},
    pink:   {n:8,wide:.374,base:0x8a1041,body:0xf13982,tip:0xffaaa0,disc:.265,core:0xeb8514},
    daisy:  {n:10,wide:.222,base:0xcc8036,body:0xf9d6ad,tip:0xfffcf4,disc:.305,core:0xed9315},
    flax:   {n:5,wide:.52,base:0xdfd0e4,body:0x5752d4,tip:0x709ffa,disc:.179,core:0xffae29},
    butter: {n:5,wide:.49,base:0xd6600b,body:0xffbc18,tip:0xffea59,disc:.22,core:0xe38513}
  };
  function blossom(id,type,x,y,z,nx,ny,nz,r) {
    const p=point(x,y+[0,.088,.049,.095][id],z), n=unit(point(nx,ny,nz)), [a,b]=frame(n);
    flowerHeads.push({p,n,r});
    const spec=varieties[type], sun=type==='sun', pop=spec.n===6, pink=type==='pink';
    const small=r<.11;
    stem(id,at(p,n,-r*.09),r*.079,small ? 1 : 2);
    const calyx=at(p,n,-r*.17);
    turned(leaves,calyx,n,[[-.052*r,.084*r,0x325223],[.16*r,.366*r,0x648d2c],
      [.206*r,.326*r,0x849f2d]],7,false);
    const shift=rnd(0,TAU);
    const radial=theta=>a.clone().multiplyScalar(cos(theta)).addScaledVector(b,sin(theta));
    for (let layer=0; layer<(sun ? 2 : 1); layer++) for(let i=0;i<spec.n;i++) {
      const theta=shift+TAU*(i+.48*layer+rnd(-.042,.042))/spec.n;
      const d=radial(theta), across=radial(theta+PI*.5);
      const variation=rnd(.926,1.061)*(layer ? .863 : 1);
      const lift=(pop ? .38 : pink ? .205 : .113) + rnd(-.172,.115)
        + (sun ? .12*layer : 0) + (pop && i%2===1 ? .156 : 0);
      const turn=rnd(-.23,.23);
      const width=spec.wide*r*rnd(.94,1.1);
      const shadow=rnd(.84,1.1);
      const cols=pop||pink ? 8 : sun ? 4 : 2;
      blooms.patch(cols,4,(u,v,k,j)=>{
        const q=u*2-1;
        const shape=sun ? [.18,.8,1,.712,.055] : pop||pink ? [.12,.51,.87,1,.75] : [.102,.61,1,.94,.407];
        let radius=(spec.disc*.62+(variation-spec.disc*.62)*v);
        if(j===4) radius-=q*q*(pop ? .131 : pink ? .081 : .048);
        if(j===4 && k===4 && (pink||pop)) radius-=.068;
        const cupping=(pop ? .195 : .11)*shape[j]*q*q;
        const ridge=(pop||pink ? .027 : sun ? .017 : .009)*cos(k*PI)*shape[j];
        const h=-.044+.055*layer+lift*v*v+(pop ? -.018 : .112)*sin(v*PI)
          +cupping+q*turn*v+ridge+(j===4 && k%2 && pop ? .038 : 0);
        const pos=at(p,d,r*radius).addScaledVector(across,width*q*shape[j]).addScaledVector(n,h*r);
        const tint= v<=.5 ? blend(spec.base,spec.body,v*2) : blend(spec.body,spec.tip,(v-.5)*2);
        return [pos,tint.multiplyScalar(shadow*(.978-.19*q*q+ridge*4)*(j===1 ? .74 : 1))];
      });
    }
    const disc=r*spec.disc;
    stud(pollen,p,n,disc,spec.core,sun ? .44 : .69,small ? 6 : sun ? 16 : 10);
    if (sun||pop) {
      const beadCount=sun ? 16 : 10;
      for (let i=0;i<beadCount;i++) {
        const d=radial(TAU*i/beadCount);
        const o=at(p,d,disc*(sun ? .86 : .91+.16*sin(i*4.5))).addScaledVector(n,disc*.281);
        const pad=disc*(sun ? .148 : .16);
        const warm=sun ? (i%2===0 ? 0xce701a : 0xe48c1a) : 0xffca33;
        if (pop) tube(pollen,[at(p,d,disc*.33),o],.003,0x49192b,4);
        turned(pollen,o,n,[[0,pad,0xab5519],[pad*1.075,pad*.59,warm]],5,false);
        pollen.cap(Array.from({length:5},(_,k)=>at(o,radial(TAU*k/5),pad*.59)
          .addScaledVector(n,pad*1.075)),color(warm,1.25));
      }
    }
    if(!small) {
      const count=sun ? 24 : pop ? 5 : 9;
      for(let i=0;i<count;i++) {
        const s=.64*Math.sqrt((i+.5)/count), d=radial(i*2.39996);
        const pos=at(p,d,disc*s).addScaledVector(n,disc*((sun ? .416 : .652)-.171*s*s));
        const tint=sun ? [0x682716,0x87371a,0x9f481f][i%3] : pop ? 0x883541 : 0xffc81d;
        const radius=(sun ? .119 : pop ? .182 : .23)*disc;
        turned(pollen,pos,n,[[0,radius,tint],[radius*.89,radius*.49,color(tint,1.44)]],5,false);
        pollen.cap(Array.from({length:5},(_,k)=>at(pos,radial(TAU*k/5),radius*.49)
          .addScaledVector(n,radius*.89)),color(tint,1.58));
      }
    }
  }
  const bunch=(id,type,places)=>places.forEach(p=>blossom(id,type,...p));
  bunch(0,'sun',[
    [-.769,2.157,-.144,-.277,.41,.89,.256],
    [-.293,2.085,-.132,.521,.37,.84,.239],
    [-.557,1.904,.023,.075,.33,.96,.194],
    [-.946,1.921,-.332,-.923,.35,.055,.19],
    [-.731,2.075,-.555,-.24,.357,-.91,.219],
    [-.235,1.923,-.535,.67,.41,-.77,.191]
  ]);
  bunch(1,'vermil',[
    [-.895,1.679,.423,-.453,.37,.927,.194],
    [-.505,1.768,.406,.21,.632,.831,.193],
    [-.166,1.614,.431,.54,.32,.78,.163],
    [-.792,1.906,.189,-.48,.737,.54,.15],
    [-1.013,1.55,.103,-.978,.227,.063,.148]
  ]);
  bunch(1,'poppy',[
    [-.676,1.531,.605,-.14,.151,.991,.155],
    [-.36,1.482,.552,.294,.215,.95,.138],
    [-.241,1.828,.151,.597,.53,.575,.139],
    [-.99,1.82,.057,-.831,.441,-.248,.159]
  ]);
  bunch(2,'pink',[
    [.073,2.054,-.177,.37,.5,.84,.177],
    [.45,2.085,-.351,.739,.344,.61,.19],
    [.623,1.778,-.123,.721,.439,.621,.179],
    [.814,1.69,-.341,.956,.095,-.176,.154],
    [.028,1.816,-.459,-.227,.483,-.843,.166],
    [.625,1.91,-.49,.371,.34,-.942,.166],
    [.292,1.79,-.56,.14,.33,-.978,.144]
  ]);
  bunch(3,'daisy',[
    [.077,1.68,.376,-.156,.56,.883,.153],
    [.386,1.735,.456,.368,.54,.8,.171],
    [.749,1.67,.339,.821,.416,.359,.151],
    [.608,1.536,.467,.481,.344,.833,.141],
    [.201,1.459,.595,.056,.325,.93,.126],
    [.765,1.417,.084,.98,.142,.142,.108],
    [.158,1.828,.124,.35,.808,.50,.112],
    [.443,1.79,.021,.627,.66,.37,.118]
  ]);
  bunch(3,'flax',[
    [.028,1.484,.515,-.11,.44,.91,.096],
    [.4,1.548,.599,.414,.284,.91,.103],
    [.527,1.447,.556,.157,-.11,.883,.091],
    [.611,1.679,.401,.44,.627,.42,.104],
    [.762,1.522,.361,.87,.38,.48,.098],
    [.847,1.534,.207,.944,.33,.171,.11],
    [.285,1.631,.538,.442,.312,.83,.076]
  ]);
  bunch(1,'butter',[
    [-.93,1.478,.475,-.21,.456,.88,.078],
    [-.849,1.438,.526,-.521,.06,.813,.069],
    [-.434,1.643,.566,.382,.36,.86,.061],
    [-.568,1.643,.562,.101,.39,.91,.058]
  ]);
  bunch(2,'butter',[
    [.741,1.565,-.14,.914,.323,.4,.086],
    [.821,1.466,-.248,.932,.14,.121,.081],
    [.607,1.613,-.43,.34,.142,-.914,.086],
    [.472,1.537,-.563,.103,.298,-.937,.091],
    [.324,1.593,-.548,.123,.637,-.82,.08]
  ]);
  bunch(0,'daisy',[
    [-.95,1.706,-.177,-.848,.414,.328,.116],
    [-.871,1.729,-.42,-.818,.297,-.496,.091],
    [-.634,1.772,-.555,-.234,.36,-.937,.127],
    [-.383,1.756,-.501,.11,.429,-.818,.116]
  ]);

  // Lupine spires break up the round flowers with a tapered silhouette.
  function lupine(id,x,y,z,lean,leanZ,size) {
    const p=point(x,y+[0,.088,.049,.095][id],z);
    const d=unit(point(lean,1,leanZ));
    const foot=at(p,d,-size),[a,b]=frame(d,right);
    stem(id,foot,.008,2);
    tube(leaves,[foot,p],[.009,.003],0x698f34,5);
    const deep=[0x483b92,0x403d9f,0x542697][id%3];
    for(let i=0;i<22;i++) {
      const k=i/21, t=i*2.4+id;
      const q=at(foot,d,size*k);
      const outward=a.clone().multiplyScalar(cos(t)).addScaledVector(b,sin(t));
      const axis=unit(at(outward,d,.49+.91*k));
      const r=(.049-.031*k)*size/.4;
      const c=blend(0x5542c1,0xc2adff,k*.92);
      turned(blooms,q,axis,[[0,r*.42,deep],[r*1.02,r,c],[r*1.72,r*.65,color(c,1.11)],
        [r*1.95,r*.046,color(c,1.45)]],6,false);
    }
  }
  [
    [0,-.594,2.511,-.426,-.14,-.12,.418],
    [0,-.993,2.309,-.449,-.473,-.18,.404],
    [0,-.221,2.402,-.456,.191,-.225,.391],
    [1,-1.07,2.022,.289,-.57,.17,.314],
    [1,-.073,1.975,.122,.151,.073,.301],
    [2,.214,2.335,-.498,.16,-.21,.405],
    [2,.754,2.139,-.428,.466,-.219,.378],
    [2,.895,1.978,-.208,.556,-.093,.354],
    [3,.614,1.985,.086,.318,.211,.342],
    [3,.874,1.874,.119,.48,.116,.291]
  ].forEach(args=>lupine(...args));
  blades.forEach(draw=>draw());

  // A spray of trailing periwinkle is tucked into the outside basket.
  const trail=[
    [-.714,1.452,.382],[-.854,1.518,.474],[-.953,1.456,.562],
    [-.954,1.344,.663],[-1.008,1.211,.692],[-1.092,1.079,.708],
    [-1.108,.941,.699],[-1.043,.858,.721],[-1.034,.792,.728]
  ].map(v=>point(...v));
  function vineLeaf(base,dir,len,index) {
    const d=unit(dir), side=unit(d.clone().cross(front));
    const hue=[0x90c834,0x3ea45d,0x81b532][index%3];
    const half=len*.454;
    const origin=at(base,d,.038);
    const vein=[];
    leaves.patch(4,6,(u,v,i,j)=>{
      const q=2*u-1, span=half*[.034,.762,1,.864,.606,.339,.025][j];
      const p=at(origin,d,len*v).addScaledVector(side,q*span);
      if(j===1) p.addScaledVector(d,-Math.abs(q)*.21*len);
      p.z+=(1-q*q)*span*.26+.029*sin(PI*v);
      if(i===2) vein.push(p);
      return [p,blend(0x115437,hue,v*.8+.16).multiplyScalar([.99,.84,1.33,.9,.76][i])];
    });
    tube(leaves,[base,...vein.slice(0,6)],[.006,.005,.004,.0036,.003,.002,.001],0xa5c44a,4);
  }
  tube(leaves,new THREE.CatmullRomCurve3(trail).getPoints(23),.009,0x33632a,6);
  for(let i=2;i<9;i++) {
    const sign=i%2 ? -1 : 1;
    vineLeaf(trail[i],point(sign*(i===8 ? .39 : .894),-.57,.07),.209-.013*i,i);
    if(i===3||i===5) vineLeaf(at(trail[i],up,.028),point(.825,-.49,.35),.193-.007*i,i+1);
  }
  for (const [idx,x,y] of [[4,.006,.006],[6,-.031,.038],[7,.034,.028]]) {
    const p=trail[idx].clone().add(point(x,y,.047));
    const n=unit(point(-.12+.065*idx,.16,1));
    tube(leaves,[trail[idx],p],.005,0x5d972a,5);
    const [a,b]=frame(n);
    for(let i=0;i<5;i++) {
      const t=i*TAU/5;
      relief(blooms,p,a.clone().multiplyScalar(cos(t)).addScaledVector(b,sin(t)),
        n,.077-.004*idx,.023,0xffc37e,0xfffaeb,.017);
    }
    stud(pollen,at(p,n,.009),n,.014,0xff9b17,.73);
  }

  for(const batch of [wood,enamel,iron,brass,ochre,wrap,silk,wicker,leaves,blooms,pollen])
    batch.finish(group);
  return group;
}
