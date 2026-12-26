import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [1.16,.52,1];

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

  function pipe(m,coords,r,bend=.1,sides=12,steps=36) {
    const pts=coords.map(V);
    const path=new THREE.CurvePath();
    let prev=pts[0];
    for (let i=1;i<pts.length-1;i++) {
      const a=pts[i-1], b=pts[i], c=pts[i+1];
      const fillet=Math.min(bend, a.distanceTo(b)*.48, b.distanceTo(c)*.48);
      const s=b.clone().lerp(a,fillet/a.distanceTo(b));
      const e=b.clone().lerp(c,fillet/b.distanceTo(c));
      path.add(new THREE.LineCurve3(prev,s));
      path.add(new THREE.QuadraticBezierCurve3(s,b,e));
      prev=e;
    }
    path.add(new THREE.LineCurve3(prev,pts.at(-1)));
    add(new THREE.TubeGeometry(path,steps,r,sides,false),m,[0,0,0]);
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

  const verdigris=patina(8193,.93,.5);
  const forge=patina(17,1.24,1.5);
  const paint=mat('Bottle green rolled shell',0x36706b,.46,.4,{map:verdigris});
  const paintB=mat('Marine green lap plate',0x306663,.44,.43,{map:verdigris});
  const edge=mat('Oxidised lap joints',0x234342,.55,.47,{map:forge});
  const iron=mat('Smoked blue cast iron',0x39434b,.58,.49,{map:forge});
  const lightIron=mat('Machined cast iron edges',0x5b686e,.66,.38);
  const rivets=mat('Hammered iron rivets',0x7a807a,.64,.39);
  const soot=mat('Carbon deposits and recesses',0x191d21,.13,.78);
  const brass=mat('Polished gunmetal bronze',0xd89a48,.71,.32);
  const gold=mat('Yellow brass highlights',0xedbc65,.67,.29);
  const bronze=mat('Aged brass shoulders',0x986334,.69,.42,{map:forge});
  const copper=mat('Annealed copper piping',0xb65e34,.7,.36,{map:verdigris});
  const red=mat('Vermilion valve enamel',0xb63822,.43,.39,{map:verdigris});
  const enamel=mat('Ivory vitreous dial',0xffe7b5,.08,.35);

  // A stationary return-tube boiler, carried in two pierced cast saddles.
  const H=1.126;
  for(const z of [-1.066,1.075]){
    block(iron,[0,.056,z],1.68,.112,.409,.024);
    block(lightIron,[0,.116,z],1.52,.042,.347,.012);
    const s=new THREE.Shape();
    s.moveTo(-.71,.131); s.lineTo(.71,.131); s.lineTo(.69,.256); s.lineTo(.755,.735);
    s.lineTo(.723,.798);
    s.absarc(0,H,.789,-.43,-Math.PI+.43,true);
    s.lineTo(-.755,.735); s.lineTo(-.69,.256); s.closePath();
    for(const side of [-1,1]){
      const hole=new THREE.Path();
      hole.moveTo(side*.296,.238); hole.lineTo(side*.568,.238);
      hole.quadraticCurveTo(side*.628,.238,side*.615,.3); hole.lineTo(side*.596,.47);
      hole.quadraticCurveTo(side*.592,.517,side*.548,.478);
      hole.lineTo(side*.281,.29); hole.quadraticCurveTo(side*.243,.244,side*.296,.238);
      s.holes.push(hole);
      block(iron,[side*.7,.41,z],.102,.563,.29,.014,[0,0,-.13*side]);
      for(const dx of [-1,1]) disc(rivets,[side*.795,.118,z+.116*dx],Y,.038,.043,.006,6);
    }
    cast(iron,s,[0,0,z],.236,.013);
  }

  // Butt straps and clinched domes follow the radius of each shell course.
  function rivet(p,d,r,m=rivets) {
    turn(m,p,d,[[r,-.004],[r,.19*r],[.78*r,.53*r],[0,.69*r]],10);
  }
  function row(z,r,n,w,m,stagger=0) {
    for(let i=0;i<n;i++) {
      const a=(i+stagger)*tau/n;
      rivet([r*sin(a),H+r*cos(a),z],[sin(a),cos(a),0],w,m);
    }
  }
  const seams=[-1.515,-.71,.095,.9];
  for(let i=0;i<3;i++) {
    const start=seams[i], stop=seams[i+1];
    disc(i===1 ? paintB:paint,[0,H,(start+stop)/2],Z,.798,stop-start+.003,.008,56);
  }
  for(const z of seams) {
    const outer=z===-.71 || z===.095 ? edge:iron;
    turn(outer,[0,H,z],Z,[[.785,-.077],[.812,-.077],[.826,-.066],
      [.826,.068],[.814,.077],[.784,.077]],48);
    row(z,.825,30,.032,rivets);
    for(const side of [-1,1]) disc(outer===iron ? brass:bronze,[0,H,z+side*.076],Z,.815,.017,.004,48);
  }
  for(const side of [-1,1]){
    const a=side*1.11;
    for(const z of [-1.115,-.31,.495]){
      block(paintB,[.8*sin(a),H+.8*cos(a),z],.116,.022,.651,.006,[0,0,-a]);
      for(let j=-1;j<=1;j++) rivet([.809*sin(a),H+.809*cos(a),z+j*.207],[sin(a),cos(a),0],.023,lightIron);
    }
  }
  disc(iron,[0,H,1.235],Z,.789,.667,.028,56);
  disc(lightIron,[0,H,1.548],Z,.818,.081,.013,56);
  disc(iron,[0,H,1.589],Z,.789,.055,.015,56);
  disc(bronze,[0,H,1.621],Z,.658,.054,.008,48);
  disc(soot,[0,H,1.646],Z,.623,.049,.009,48);
  turn(iron,[0,H,1.649],Z,[[.61,-.01],[.61,.039],[.596,.054],[.553,.064],
    [.543,.077],[.51,.093],[.36,.132],[.21,.147],[0,.151]],48);
  ring(brass,[0,H,1.706],Z,.564,.02,48,6);
  for(let i=0;i<18;i++){
    const a=tau*(i+.5)/18;
    disc(rivets,[.713*sin(a),H+.713*cos(a),1.636],Z,.046,.055,.007,6);
  }
  // Two dogged hinge straps and the centre screw clamp on the smokebox.
  for(const side of [-1,1]) {
    for(const y of [H-.239,H+.239]) {
      block(lightIron,[side*.565,y,1.722],.237,.087,.096,.019);
      block(iron,[side*.644,y,1.677],.109,.184,.125,.02);
      if(side===-1) {
        disc(lightIron,[side*.663,y,1.754],Y,.055,.198,.012,16);
        disc(brass,[side*.663,y,1.754],Y,.033,.231,.006,12);
      } else {
        disc(bronze,[side*.622,y,1.771],Z,.048,.106,.008,12);
        disc(gold,[side*.622,y,1.834],Z,.039,.036,.006,6);
      }
      rivet([side*.498,y,1.769],Z,.032,rivets);
    }
  }
  disc(lightIron,[0,H,1.799],Z,.184,.079,.019,32);
  disc(brass,[0,H,1.85],Z,.119,.09,.016,24);
  disc(bronze,[0,H,1.917],Z,.054,.12,.009,12);
  wheel([0,H,1.977],Z,.282,red,gold,6);

  // The rear tube plate, firing hatch, latch and ash slide.
  const back=[0,0,-1];
  disc(iron,[0,H,-1.573],back,.8,.133,.03,52);
  disc(lightIron,[0,H,-1.641],back,.739,.047,.013,48);
  disc(iron,[0,H,-1.658],back,.65,.068,.018,48);
  for(let i=0;i<20;i++){
    const a=tau*i/20;
    rivet([.694*sin(a),H+.694*cos(a),-1.663],back,.031);
  }
  block(soot,[0,H-.091,-1.697],.914,.653,.079,.033);
  block(iron,[0,H-.082,-1.738],.848,.581,.102,.044);
  block(edge,[0,H-.058,-1.784],.694,.437,.062,.028);
  for(let j=-2;j<=2;j++){
    block(soot,[j*.108,H-.063,-1.817],.055,.257,.02,.009);
    block(lightIron,[j*.108,H+.061,-1.832],.065,.021,.046,.008);
  }
  for(const side of [-1,1]){
    block(lightIron,[.399,H-.08+side*.192,-1.805],.183,.069,.064,.011);
    disc(iron,[.465,H-.08+side*.192,-1.828],Y,.045,.133,.009,14);
    disc(brass,[.465,H-.08+side*.192,-1.828],Y,.025,.155,0,12);
  }
  block(bronze,[-.458,H-.08,-1.838],.34,.058,.075,.013,[0,0,-.16]);
  disc(brass,[-.373,H-.093,-1.872],back,.052,.068,.009,6);
  block(soot,[0,H-.513,-1.704],.578,.116,.056,.016);
  block(lightIron,[0,H-.496,-1.748],.612,.031,.135,.011);

  // Splayed chimney socket, tapered stack and deep flared lip.
  const stack=[0,H+.739,1.224];
  turn(iron,stack,Y,[[.317,-.03],[.318,.049],[.295,.073],[.256,.086],
    [.198,.135],[.173,.209],[.187,.665],[.212,.751],[.257,.837],[.26,.901],
    [.249,.925],[.205,.925],[.197,.889],[.146,.751],[.136,.21],[0,.21]],36);
  disc(bronze,offset(stack,Y,.082),Y,.277,.045,.01,32);
  disc(lightIron,offset(stack,Y,.178),Y,.202,.049,.01,32);
  turn(brass,stack,Y,[[.175,.666],[.205,.666],[.218,.682],[.223,.744],[.214,.753],[.201,.753]],36);
  ring(lightIron,offset(stack,Y,.883),Y,.257,.025,36,6);
  disc(soot,offset(stack,Y,.37),Y,.142,.013,0,28);
  for(let i=0;i<10;i++){
    const a=i*tau/10;
    disc(rivets,[.274*sin(a),H+.815,1.224+.274*cos(a)],Y,.024,.042,.004,6);
  }

  // Steam dome, main stop valve and steam take-off with a flanged outlet.
  const dome=[0,H+.746,-.741];
  turn(paint,dome,Y,[[.409,-.057],[.41,.054],[.37,.102],[.323,.135],
    [.307,.169],[.305,.389],[.289,.442],[.235,.504],[.145,.539],[0,.553]],36);
  disc(iron,offset(dome,Y,.069),Y,.408,.065,.015,40);
  disc(brass,offset(dome,Y,.125),Y,.357,.041,.009,36);
  ring(brass,offset(dome,Y,.387),Y,.302,.021,36,6);
  for(let i=0;i<12;i++){
    const a=i*tau/12;
    disc(rivets,[.368*sin(a),dome[1]+.112,dome[2]+.368*cos(a)],Y,.027,.037,.005,6);
  }
  turn(brass,dome,Y,[[.128,.51],[.151,.543],[.146,.584],[.094,.592],[.091,.617],
    [.121,.643],[.126,.706],[.082,.756],[.072,.78],[0,.78]],24);
  disc(bronze,offset(dome,Y,.79),Y,.084,.064,.009,6);
  disc(lightIron,offset(dome,Y,.84),Y,.028,.12,0,12);
  wheel(offset(dome,Y,.902),Y,.211,red,gold);
  disc(copper,[0,dome[1]+.678,-.983],Z,.072,.337,.007,20);
  disc(bronze,[0,dome[1]+.678,-1.138],Z,.125,.067,.011,24);
  disc(soot,[0,dome[1]+.678,-1.171],Z,.05,.01,0,16);

  // Water feed, valve chest and pipe clips on the tending side.
  const feed=[[.64,.929,-1.267],[.936,.929,-1.267],[.936,.929,-.21],
    [.936,1.297,.182],[.936,1.297,.647],[.622,1.297,.647]];
  pipe(copper,feed,.051,.145,14,48);
  for(const [y,z] of [[.929,-1.267],[1.297,.647]]){
    disc(iron,[.783,y,z],X,.133,.119,.014,24);
    disc(brass,[.853,y,z],X,.088,.054,.009,8);
  }
  for(const z of [-.723,.339]){
    const y=z<0?.929:1.297;
    block(edge,[.856,y,z],.148,.064,.074,.01);
    disc(brass,[.936,y,z],Z,.065,.074,.01,16);
  }
  const valve=[.936,.929,-.948];
  turn(brass,valve,Z,[[.057,-.153],[.076,-.134],[.074,-.095],[.097,-.065],
    [.111,-.019],[.104,.056],[.066,.104],[.067,.148],[.051,.151]],20);
  disc(bronze,offset(valve,X,.074),X,.084,.117,.016,18);
  disc(gold,offset(valve,X,.14),X,.067,.059,.007,6);
  disc(lightIron,offset(valve,X,.208),X,.026,.128,0,12);
  wheel(offset(valve,X,.272),X,.167,red,brass);

  // Bourdon dial set above the steam chest.
  const dial=[.549,2.294,-.64];
  pipe(copper,[[.441,1.735,-.651],[.549,1.901,-.651],[.549,2.192,-.651]],.031,.081,12,18);
  disc(bronze,[.479,1.773,-.651],[.6,.8,0],.076,.101,.01,8);
  disc(brass,[.549,2.118,-.651],Y,.055,.079,.007,6);
  disc(iron,dial,Z,.172,.118,.019,32);
  disc(brass,offset(dial,Z,.056),Z,.17,.069,.009,32);
  disc(enamel,offset(dial,Z,.092),Z,.145,.01,0,32);
  ring(gold,offset(dial,Z,.097),Z,.148,.011,32,6);
  for(let i=-10;i<=10;i++) {
    const a=i*.223, major=i%2===0;
    const g=new THREE.BoxGeometry(major?.009:.005,major?.033:.021,.004);
    g.rotateZ(-a);
    add(g,i>6 ? red:soot,[dial[0]+.117*sin(a),dial[1]+.117*cos(a),dial[2]+.099]);
  }
  rod(soot,[.524,2.274,-.536],[.631,2.358,-.536],.008,0,8);
  disc(red,offset(dial,Z,.107),Z,.02,.015,.003,14);

  // Condensate return and blowdown tap, opposite flank.
  pipe(copper,[[-.237,2.19,-.737],[-.645,2.19,-.737],[-.883,1.696,-.737],
    [-.883,1.412,-.737],[-.883,1.412,1.248],[-.644,1.412,1.248]],.046,.128,12,48);
  for(const z of [-.43,.485,1.02]){
    block(iron,[-.794,1.412,z],.205,.085,.06,.009);
    disc(bronze,[-.883,1.412,z],Z,.068,.078,.011,16);
  }
  disc(brass,[-.787,1.412,1.248],X,.108,.114,.013,8);
  disc(brass,[-.355,2.19,-.737],X,.073,.085,.009,8);
  pipe(bronze,[[0,.405,-.16],[0,.181,-.16],[-.921,.181,-.16]],.046,.097,12,20);
  disc(brass,[-.883,.181,-.16],X,.081,.092,.012,8);
  disc(soot,[-.932,.181,-.16],X,.033,.011,0,12);
  return finish();
}
