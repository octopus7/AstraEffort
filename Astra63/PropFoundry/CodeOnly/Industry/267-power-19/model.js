import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.36,.229,1];

export function createProp() {
  const group = new THREE.Group();
  const batches = new Map();
  const V = (xyz) => new THREE.Vector3(...xyz);
  const up = V([0,1,0]);
  const X = [1,0,0], Y = [0,1,0], Z = [0,0,1];
  const tau = 2 * Math.PI;
  const {sin, cos} = Math;
  const mat = (name, color, metalness, roughness, options={}) =>
    new THREE.MeshStandardMaterial({name, color, metalness, roughness, ...options});
  const orient = (axis) => new THREE.Quaternion().setFromUnitVectors(up,V(axis).normalize());
  const offset = (p,d,k) => p.map((v,i)=>v+d[i]*k);
  function add(g, m, p, q) {
    if (q) g.applyQuaternion(q);
    g.translate(...p);
    if (!batches.has(m)) batches.set(m,[]);
    batches.get(m).push(g.index ? g.toNonIndexed() : g);
  }
  function finish() {
    for (const [m, gs] of batches) {
      const mesh = new THREE.Mesh(mergeGeometries(gs),m);
      mesh.name = m.name;
      group.add(mesh);
    }
    const bounds=new THREE.Box3().setFromObject(group,true);
    const center=bounds.getCenter(new THREE.Vector3());
    for(const mesh of group.children) mesh.geometry.translate(-center.x,-bounds.min.y,-center.z);
    return group;
  }

  // Radial profiles run from the negative to the positive end of the axis.
  // Keep the sharp creases at shoulders while smoothing the turned mouldings.
  function turn(m,p,axis,profile,n=28) {
    const pos=[], norm=[], uv=[], idx=[];
    const slopes = profile.slice(1).map(([r,y],j) => {
      const dr = r-profile[j][0], dy = y-profile[j][1];
      const l = Math.hypot(dr,dy);
      return [dy/l,-dr/l];
    });
    function normal(i,j) {
      const a=slopes[i], b=slopes[j];
      if (!b || a[0]*b[0]+a[1]*b[1]<.56) return a;
      const x=a[0]+b[0], y=a[1]+b[1], l=Math.hypot(x,y);
      return [x/l,y/l];
    }
    for(let i=0;i<slopes.length;i++) {
      const left=normal(i,i-1), right=normal(i,i+1);
      const k=pos.length/3;
      for (let j=0;j<=n;j++) {
        const a=tau*j/n;
        const f=n<=8 ? tau*(j+.5)/n : a;
        for(let b=0;b<2;b++) {
          const [r,y]=profile[i+b], [nr,ny]=b?right:left;
          pos.push(r*sin(a),y,r*cos(a));
          norm.push(nr*sin(f),ny,nr*cos(f));
          uv.push(j/n, y);
        }
        if(j<n) {
          const t=k+j*2;
          if (profile[i][0]>0) idx.push(t,t+2,t+1);
          if (profile[i+1][0]>0) idx.push(t+2,t+3,t+1);
        }
      }
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    geo.setAttribute('normal',new THREE.Float32BufferAttribute(norm,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    geo.setIndex(idx);
    if(n<=8) {
      const flat=geo.toNonIndexed();
      flat.computeVertexNormals();
      add(flat,m,p,orient(axis));
    } else add(geo,m,p,orient(axis));
  }
  function disc(m,p,d,r,length,b=0,n=24) {
    const h=length/2;
    turn(m,p,d,b>0 ? [[0,-h],[r-b,-h],[r,b-h],[r,h-b],[r-b,h],[0,h]]
                   : [[0,-h],[r,-h],[r,h],[0,h]],n);
  }
  function rod(m,p,q,r,b=0,n=12) {
    const v=V(q).sub(V(p));
    disc(m,V(p).lerp(V(q),.5).toArray(),v.toArray(),r,v.length(),b,n);
  }
  function ring(m,p,d,r,t,n=32,s=8) {
    const g=new THREE.TorusGeometry(r,t,s,n);
    g.rotateX(-Math.PI/2);
    add(g,m,p,orient(d));
  }
  function block(m,p,w,h,l,b=.01,rot) {
    add(new RoundedBoxGeometry(w,h,l,1,b),m,p,rot && new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)));
  }

  function cast(m,shape,p,depth,bevel,rotate) {
    const g=new THREE.ExtrudeGeometry(shape,{depth:depth-2*bevel, bevelThickness:bevel,
      bevelSize:bevel,bevelSegments:2,curveSegments:12});
    g.translate(0,0,bevel-depth/2);
    add(g,m,p,rotate && new THREE.Quaternion().setFromEuler(new THREE.Euler(...rotate)));
  }

  // Rolled metal with uneven mill scale and very fine orphaned spots of oxide.
  function patina(seed, amount, stretch=1) {
    if (typeof document==='undefined') return null;
    let k=seed;
    const rand=()=>((k=Math.imul(k,1664525)+1013904223>>>0)/4294967296);
    const c=document.createElement('canvas');
    c.width=512; c.height=256;
    const ctx=c.getContext('2d');
    ctx.fillStyle='#f7f7f7'; ctx.fillRect(0,0,512,256);
    for (let i=0;i<21000;i++) {
      const x=rand()*512,y=rand()*256;
      const r=i<1200 ? 4+rand()*22 : .25+rand()*.94;
      ctx.fillStyle=i%5===0?'#996842':'#373835';
      ctx.globalAlpha=amount*rand()*(i<1200?.056:.22);
      for (const dx of x<r?[0,512]:x>512-r?[0,-512]:[0]) {
        for(const dy of y<r?[0,256]:y>256-r?[0,-256]:[0]){
          ctx.beginPath();
          ctx.ellipse(x+dx,y+dy,r,r*(.28+rand()*.65),0,0,tau);
          ctx.fill();
        }
      }
    }
    const tex=new THREE.CanvasTexture(c);
    tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
    tex.repeat.set(1,stretch);
    return tex;
  }

  function wheel(p,axis,r,rim,hub,count=5) {
    const q=orient(axis);
    ring(rim,p,axis,r*.904,r*.096,32,8);
    for(let i=0;i<count;i++){
      const a=tau*i/count;
      const radial = V([sin(a),0,cos(a)]).applyQuaternion(q).toArray();
      rod(rim,offset(p,axis,-.083*r),offset(p,radial,r*.905),r*.073,0,10);
    }
    disc(rim,p,axis,r*.25,r*.37,r*.042,18);
    disc(hub,offset(p,axis,r*.208),axis,r*.16,r*.105,r*.018,6);
  }

  // Individually graduated enamel scales, with numerals set upright.
  function scaleFace(maximum, step, warning) {
    if (typeof document==='undefined') return null;
    const c=document.createElement('canvas');
    c.width=c.height=512;
    const ctx=c.getContext('2d');
    ctx.translate(256,256);
    const background=ctx.createRadialGradient(-36,-68,48,0,0,261);
    background.addColorStop(0,'#fff7dd');
    background.addColorStop(.8,'#f6e9c5');
    background.addColorStop(1,'#b69366');
    ctx.fillStyle=background;
    ctx.fillRect(-256,-256,512,512);
    const startAngle=-2.29,endAngle=2.29;
    const pointer=value=>startAngle+(endAngle-startAngle)*value/maximum;
    const arc=(r,start,end,stroke,w)=>{
      ctx.strokeStyle=stroke; ctx.lineWidth=w;
      ctx.beginPath(); ctx.arc(0,0,r,pointer(start)-Math.PI/2,pointer(end)-Math.PI/2);
      ctx.stroke();
    };
    arc(227,0,maximum,'#272627',3);
    arc(233,warning,maximum,'#a63220',12);
    arc(124,0,maximum,'#756450',1.8);
    const ticks=maximum/step*5;
    ctx.textAlign='center'; ctx.textBaseline='middle';
    ctx.font='bold 38px Georgia, serif';
    for(let i=0;i<=ticks;i++){
      const value=maximum*i/ticks;
      const a=pointer(value);
      const major=i%5===0;
      const ink=value>=warning?'#a62c1d':'#202728';
      const r=major?187:207;
      ctx.strokeStyle=ink; ctx.lineWidth=major?6:3;
      ctx.beginPath(); ctx.moveTo(sin(a)*r,-cos(a)*r);
      ctx.lineTo(sin(a)*226,-cos(a)*226); ctx.stroke();
      if(major) {
        ctx.fillStyle=ink;
        ctx.fillText(String(value),sin(a)*156,-cos(a)*156,65);
      }
    }
    // A pair of calibration punch marks within the clear sector.
    for(const side of [-1,1]) {
      ctx.beginPath(); ctx.arc(side*59,141,6,0,tau);
      ctx.strokeStyle='#625246'; ctx.lineWidth=2.3; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(side*63,138); ctx.lineTo(side*55,144); ctx.stroke();
    }
    const tex=new THREE.CanvasTexture(c);
    tex.colorSpace=THREE.SRGBColorSpace;
    tex.anisotropy=4;
    return tex;
  }

  const paint=patina(320,1.22,2.15);
  const deep=mat('Marine green manifold casting',0x21514d,.42,.43,{map:paint});
  const teal=mat('Polished green enamel edges',0x336862,.43,.38,{map:paint});
  const casework=mat('Blackened gunmetal cases',0x2d3840,.57,.41,{map:paint});
  const steel=mat('Machined steel and screw heads',0x7a8388,.66,.34);
  const gold=mat('Burnished brass highlights',0xe6aa53,.72,.3);
  const brass=mat('Spun and cast brass',0xc58536,.65,.35,{map:paint});
  const brown=mat('Aged bronze shoulders',0x85502e,.64,.41,{map:paint});
  const copper=mat('Drawn copper tube',0xc66739,.67,.32);
  const black=mat('Recesses and bores',0x151d22,.21,.72);
  const red=mat('Scarlet isolation cocks',0xb63823,.42,.34,{map:paint});
  const ink=mat('Blued steel pointers',0x142128,.47,.31);
  const back=[0,0,-1];
  const headY=.137;

  // Bench feet, with anchor slots and a lug on either side of each saddle.
  for(const sign of [-1,1]){
    const x=.188*sign;
    block(deep,[x,.013,0],.119,.026,.264,.006);
    block(teal,[x,.03,0],.104,.011,.199,.004);
    const rib=new THREE.Shape();
    rib.moveTo(-.088,.026); rib.lineTo(.088,.026); rib.lineTo(.071,.095);
    rib.lineTo(.05,.139); rib.lineTo(-.05,.139); rib.lineTo(-.071,.095);
    rib.closePath();
    cast(deep,rib,[x,0,0],.067,.005,[0,Math.PI/2,0]);
    disc(teal,[x,headY,0],X,.077,.084,.007,24);
    for(const z of [-.105,.105]){
      disc(brown,[x,.028,z],Y,.018,.006,.001,12);
      disc(steel,[x,.036,z],Y,.014,.015,.002,6);
    }
  }
  // Hollow horizontal pressure header and the paired bolted flanges.
  disc(deep,[0,headY,0],X,.067,.827,.009,32);
  for(const s of [-1,1]) {
    const d=[s,0,0], base=[s*.401,headY,0];
    turn(teal,base,d,[[.063,-.017],[.076,-.009],[.091,-.005],[.096,.001],
      [.096,.026],[.091,.031],[.058,.031],[.052,.035]],28);
    disc(casework,offset(base,d,.031),d,.062,.007,0,24);
    turn(brass,base,d,[[.056,.032],[.056,.042],[.045,.049],[.045,.083],
      [.041,.086],[.033,.086],[.032,.081],[.032,.042]],24);
    for(let i=0;i<3;i++) disc(brown,offset(base,d,.054+i*.009),d,.046,.003,0,20);
    disc(black,offset(base,d,.042),d,.034,.003,0,18);
    for(let i=0;i<6;i++){
      const a=tau*i/6;
      disc(steel,[s*.437,headY+.078*cos(a),.078*sin(a)],d,.012,.016,.002,6);
    }
  }

  function gauge(x,y,r,max,step,danger,value) {
    const center=[x,y,0];
    const z=t=>[x,y,t*r];
    const section=(m,profile,n=40)=>turn(m,center,Z,profile.map(([k,h])=>[k*r,h*r]),n);
    const face=scaleFace(max,step,danger);
    const porcelain=mat('Porcelain scale to '+max,face?0xffffff:0xfce8b5,.07,.48,{map:face});
    section(casework,[[0,-.367],[.693,-.367],[.828,-.326],[.922,-.247],[.955,-.174],
      [.955,.132],[.971,.18],[.97,.219],[0,.219]]);
    section(brass,[[.926,.093],[.972,.093],[.998,.122],[1,.33],
      [.978,.379],[.925,.404],[.848,.404],[.819,.36],[.819,.203],[.926,.093]],48);
    ring(gold,z(.39),Z,r*.92,r*.026,44,6);
    section(black,[[.828,.316],[.836,.323],[.828,.347],[.784,.338],[.784,.305]],40);
    add(new THREE.CircleGeometry(.819*r,48),porcelain,z(.318));
    if(!face) {
      for(let i=0;i<=30;i++){
        const a=-2.29+4.58*i/30;
        const g=new THREE.BoxGeometry(.014*r,(i%5?.057:.12)*r,.005*r);
        g.rotateZ(-a);
        add(g,i>24?red:ink,[x+.676*r*sin(a),y+.676*r*cos(a),.321*r]);
      }
    }
    // Needle with spade point, counterpoise, pivot shank and adjusting screw.
    const a=-2.29+4.58*value/max;
    const tip=new THREE.Shape();
    const shape=[[-.021,-.268],[.021,-.268],[.039,.068],[.016,.518],[.035,.53],
      [0,.733],[-.035,.53],[-.016,.518],[-.039,.068]];
    shape.forEach(([dx,dy],i)=>tip[i?'lineTo':'moveTo'](dx*r,dy*r)); tip.closePath();
    cast(ink,tip,z(.347),.02*r,.001*r,[0,0,-a]);
    disc(ink,[x-.265*r*sin(a),y-.265*r*cos(a),.347*r],Z,.055*r,.023*r,0,16);
    disc(brown,z(.352),Z,.099*r,.07*r,.011*r,22);
    disc(gold,z(.389),Z,.069*r,.027*r,.006*r,18);
    const screw=new THREE.BoxGeometry(.093*r,.014*r,.007*r);
    screw.rotateZ(.5);
    add(screw,ink,z(.405));
    // Raised rear service cap, blow-out plug and bezel-retaining screws.
    disc(deep,z(-.365),back,.685*r,.068*r,.017*r,32);
    disc(casework,z(-.405),back,.327*r,.043*r,.009*r,24);
    disc(brown,z(-.438),back,.236*r,.047*r,.007*r,20);
    disc(steel,z(-.469),back,.127*r,.052*r,.009*r,6);
    for(let i=0;i<4;i++) {
      const theta=tau*(i+.5)/4;
      const dx=sin(theta),dy=cos(theta);
      disc(steel,[x+dx*r*.553,y+dy*r*.553,-.408*r],back,r*.053,.044*r,.01*r,10);
      disc(brown,[x+dx*r*.922,y+dy*r*.922,.413*r],Z,r*.028,.028*r,.006*r,10);
    }
  }

  // Three separate isolating valves with glands, square stems and red hand wheels.
  for(const x of [-.342,0,.342]){
    const center=x===0;
    turn(deep,[x,0,0],Y,[[.062,.153],[.062,.192],[.056,.208],[.036,.219],[0,.219]],24);
    disc(brass,[x,.214,0],Y,.051,.029,.004,6);
    disc(brown,[x,.235,0],Y,.037,.018,.002,16);
    turn(brass,[x,0,0],Y,[[.033,.222],[.036,.241],[.049,.256],[.049,.277],
      [.031,.295],[.03,.313],[0,.313]],20);
    disc(brass,[x,.265,.048],Z,.034,.079,.005,16);
    disc(brown,[x,.265,.084],Z,.036,.028,.003,6);
    disc(steel,[x,.265,.115],Z,.012,.064,0,12);
    wheel([x,.265,.143],Z,center?.081:.067,red,gold,4);
    disc(gold,[x,.315,0],Y,.032,.019,.003,6);
    if (!center){
      disc(copper,[x,.352,0],Y,.019,.085,0,14);
      disc(brown,[x,.374,0],Y,.034,.028,.004,6);
      disc(brass,[x,.397,0],Y,.031,.031,.004,14);
    }
  }

  // A real pitched siphon loop leaves the instrument clear of the live steam.
  const coil=[V([0,.316,0]),V([.003,.344,-.024]),V([0,.399,-.027])];
  for (let i=1;i<=20;i++){
    const a=tau*i/20;
    coil.push(V([.053*(cos(a)-1),.399+.053*sin(a),-.027+i*.0027]));
  }
  coil.push(V([0,.454,.023]),V([0,.481,0]));
  add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(coil),48,.013,10),copper,[0,0,0]);
  disc(brown,[0,.481,0],Y,.039,.032,.004,6);
  disc(gold,[0,.509,0],Y,.034,.035,.005,16);
  gauge(-.342,.517,.133,100,20,80,38);
  gauge(.342,.517,.133,60,10,50,44);
  gauge(0,.692,.191,160,20,130,94);

  return finish();
}
