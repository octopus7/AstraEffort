import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const view = [.405,.303,1];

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

  const coat=patina(338,1.09,1/1.66);
  if (coat) {
    const ctx=coat.image.getContext('2d');
    ctx.globalAlpha=1;
    const shade=ctx.createLinearGradient(0,0,0,256);
    shade.addColorStop(0,'rgba(55,35,14,.43)');
    shade.addColorStop(.09,'rgba(90,52,37,.05)');
    shade.addColorStop(.52,'rgba(90,80,38,0)');
    shade.addColorStop(.87,'rgba(90,52,28,.07)');
    shade.addColorStop(1,'rgba(61,40,20,.54)');
    ctx.fillStyle=shade;
    ctx.fillRect(0,0,512,256);
    for(let i=0;i<12;i++){
      const x=(i+.5)*512/12;
      ctx.fillStyle='rgba(66,46,32,.31)';
      ctx.fillRect(x-.4,0,.8,256);
      ctx.fillStyle='rgba(255,254,226,.64)';
      ctx.fillRect(x+.4,0,1.18,256);
    }
  }
  const scale=patina(558,1.22,1.6);
  const verdigris=patina(483,.91,.77);
  const jacket=mat('Aged cream enamel jacket',0xe5cb95,.24,.51,{map:coat});
  const ivory=mat('White ceramic thermometer scale',0xfde9b4,.09,.37);
  const teal=mat('Malachite enamel on iron',0x245952,.42,.41,{map:verdigris});
  const shell=mat('Sea green cast ribs',0x356b61,.47,.37,{map:verdigris});
  const dark=mat('Carbon black inside fittings',0x202627,.19,.68);
  const iron=mat('Black iron foot pads',0x353f46,.57,.48,{map:scale});
  const steel=mat('Polished iron fittings',0x788182,.64,.36);
  const copper=mat('Spun copper tank ends',0xbc6335,.64,.37,{map:scale});
  const tube=mat('Polished copper standpipe',0xcd7544,.72,.31,{map:verdigris});
  const bronze=mat('Old bronze valve unions',0x8c572c,.65,.45,{map:scale});
  const brass=mat('Cast brass spigot',0xd59842,.72,.33,{map:verdigris});
  const gold=mat('Worn brass trim',0xe9af54,.71,.29);
  const red=mat('Hot water valve enamel',0xb43723,.38,.37);
  const spirit=mat('Red thermometer column',0xd93618,.19,.23);
  const back=[0,0,-1];

  // Tapered iron legs, flared pads and the rolled saddle of the copper cylinder.
  const radial=(angle,r,h)=>[r*sin(angle),h,r*cos(angle)];
  for(let i=0;i<4;i++){
    const a=tau*(i+.5)/4, p=radial(a,.543,0);
    turn(iron,p,Y,[[0,0],[.092,0],[.102,.009],[.102,.032],[.095,.039],[0,.039]],20);
    turn(teal,p,Y,[[.094,.03],[.094,.045],[.085,.054],[.068,.072],[0,.072]],20);
    const leg=new THREE.Shape();
    leg.moveTo(.382,.426); leg.lineTo(.559,.426); leg.lineTo(.566,.353);
    leg.bezierCurveTo(.547,.251,.548,.172,.598,.056);
    leg.lineTo(.491,.056); leg.lineTo(.452,.213);
    leg.quadraticCurveTo(.439,.301,.382,.316);
    leg.closePath();
    cast(teal,leg,[0,0,0],.096,.009,[0,a-Math.PI/2,0]);
    block(shell,radial(a,.543,.389),.144,.131,.072,.013,[0,a,0]);
    disc(brass,radial(a,.584,.389),radial(a,1,0),.031,.029,.005,6);
    rod(shell,radial(a,.555,.352),radial(a,.583,.072),.017,.003,10);
  }
  turn(copper,[0,0,0],Y,[[0,.205],[.176,.211],[.298,.241],[.419,.279],
    [.486,.331],[.526,.38],[.535,.432],[.535,.499]],48);
  turn(teal,[0,0,0],Y,[[.495,.359],[.548,.359],[.563,.377],[.57,.4],
    [.57,.493],[.562,.505],[.535,.505]],48);
  disc(bronze,[0,.212,0],Y,.109,.045,.008,20);
  disc(brass,[0,.18,0],Y,.071,.03,.004,6);

  // Dished copper crown and twelve folded sections of enamel-covered lagging.
  turn(copper,[0,0,0],Y,[[.541,2.079],[.541,2.144],[.529,2.196],[.485,2.257],
    [.415,2.314],[.317,2.356],[.201,2.382],[.091,2.394],[0,2.397]],48);
  turn(jacket,[0,.474,0],Y,[[.53,0],[.55,.022],[.55,1.645],[.532,1.66]],60);
  turn(teal,[0,0,0],Y,[[.531,2.079],[.563,2.079],[.573,2.097],[.573,2.158],
    [.56,2.176],[.53,2.176]],48);
  for(const y of [.493,2.098]) {
    ring(gold,[0,y,0],Y,.571,.009,48,8);
    const direction=y<1 ? 1:-1;
    for(const t of [.069,.092]) disc(teal,[0,y+direction*t,0],Y,.553,t<.08?.013:.006,0,60);
    for(let i=0;i<16;i++){
      const a=tau*i/16;
      disc(brass,radial(a,.573,y-direction*.044),radial(a,1,0),.019,.022,.004,6);
    }
  }
  for(const y of [1.024,1.948]) {
    turn(shell,[0,y,0],Y,[[.543,-.036],[.561,-.036],[.569,-.028],
      [.569,.028],[.561,.036],[.542,.036]],48);
    ring(teal,[0,y,0],Y,.568,.007,48,5);
    for(const side of [-1,1]){
      const a=side*1.021;
      block(iron,radial(a,.571,y),.111,.087,.023,.006,[0,a,0]);
      for(const t of [-.059,.059]){
        disc(brass,radial(a+t,.585,y),radial(a+t,1,0),.019,.022,.003,6);
      }
    }
    block(teal,[.669,y,0],.247,.047,.056,.009);
    disc(bronze,[.796,y,0],Y,.063,.071,.008,18);
  }
  block(teal,[0,1.293,-.551],.079,1.608,.014,.004);
  for(let i=0;i<8;i++){
    disc(brass,[0,.629+i*.192,-.564],back,.014,.016,.003,6);
  }

  // Hot water take-off at the crown. A clamped swan-neck runs down to the union.
  turn(brass,[0,0,0],Y,[[.127,2.372],[.128,2.403],[.111,2.425],[.071,2.431],
    [.061,2.458],[.045,2.458]],28);
  disc(bronze,[0,2.458,0],Y,.072,.05,.006,6);
  pipe(tube,[[0,2.421,0],[0,2.643,0],[.796,2.643,0],[.796,.575,0],[.994,.575,0]],
    .045,.168,14,74);
  for(const x of [.242,.567]){
    disc(copper,[x,2.643,0],X,.055,.084,.007,16);
    disc(brass,[x,2.643,0],X,.058,.022,.004,18);
  }
  const outlet=[.956,.575,0];
  disc(bronze,outlet,X,.076,.064,.005,6);
  turn(brass,outlet,X,[[.047,.029],[.059,.037],[.059,.072],[.055,.079],
    [.036,.079],[.032,.072],[.032,.032]],20);
  disc(dark,offset(outlet,X,.044),X,.035,.011,0,20);
  const valve=[.796,1.508,0];
  turn(brass,valve,Y,[[.045,-.137],[.064,-.129],[.061,-.086],[.079,-.049],
    [.083,.009],[.071,.055],[.054,.084],[.056,.142],[.043,.142]],20);
  for(const t of [-.121,.121]) disc(bronze,offset(valve,Y,t),Y,.069,.051,.006,6);
  disc(brass,offset(valve,Z,.065),Z,.063,.11,.012,16);
  disc(bronze,offset(valve,Z,.128),Z,.052,.047,.006,6);
  disc(steel,offset(valve,Z,.179),Z,.018,.092,.003,12);
  wheel(offset(valve,Z,.216),Z,.121,red,gold,5);
  // Small pressure relief valve on the far shoulder.
  turn(brass,[-.347,2.327,-.057],Y,[[.078,-.038],[.078,.024],[.047,.05],
    [.045,.095],[.056,.109],[.056,.127],[.039,.146],[0,.146]],20);
  disc(bronze,[-.347,2.405,-.057],Y,.056,.039,.006,6);
  disc(steel,[-.347,2.481,-.057],Y,.019,.037,.003,12);
  block(iron,[-.395,2.5,-.057],.183,.02,.037,.006,[0,0,.15]);

  // Long-range spirit thermometer in a rounded brass bezel.
  const dialY=1.486;
  function plate(m,z,w,h,d) {
    const s=new THREE.Shape();
    const r=w/2, t=h/2-r;
    s.moveTo(r,-t); s.lineTo(r,t);
    s.absarc(0,t,r,0,Math.PI,false); s.lineTo(-r,-t);
    s.absarc(0,-t,r,Math.PI,tau,false);
    cast(m,s,[0,dialY,z],d,.005);
  }
  plate(teal,.558,.21,.778,.06);
  plate(brass,.592,.181,.744,.028);
  plate(ivory,.609,.147,.646,.014);
  for(const dy of [-.344,.344]) disc(bronze,[0,dialY+dy,.611],Z,.015,.017,.003,6);
  for(let i=0;i<21;i++){
    const y=dialY-.221+i*.0235, major=i%5===0;
    for(const s of [-1,1]){
      const g=new THREE.BoxGeometry(major?.039:.021,major?.008:.004,.003);
      add(g,i>17?red:iron,[s*(major?.045:.054),y,.617]);
    }
  }
  disc(iron,[0,dialY,.621],Y,.016,.537,.002,14);
  disc(spirit,[0,dialY-.053,.632],Y,.011,.411,.003,12);
  disc(bronze,[0,dialY-.253,.624],Z,.039,.027,.005,18);
  disc(spirit,[0,dialY-.253,.641],Z,.029,.027,.009,18);

  // Draw-off bib, packed spindle, flared mouth and a service return low at the rear.
  const tap=[0,.763,0];
  turn(teal,tap,Z,[[.126,.513],[.142,.536],[.142,.572],[.133,.586],[.086,.589]],28);
  disc(bronze,offset(tap,Z,.589),Z,.102,.046,.008,22);
  disc(brass,offset(tap,Z,.621),Z,.081,.061,.007,6);
  turn(brass,tap,Z,[[.049,.638],[.045,.692],[.066,.708],[.073,.745],
    [.067,.783],[.048,.798],[.04,.829]],24);
  pipe(brass,[[0,.763,.806],[0,.763,.925],[0,.631,.925]],.041,.088,12,16);
  turn(gold,[0,.626,.925],Y,[[.028,.038],[.028,-.02],[.031,-.026],[.05,-.026],
    [.054,-.019],[.053,-.009],[.044,.015],[.043,.048],[.036,.048]],18);
  disc(dark,[0,.62,.925],Y,.028,.013,0,16);
  disc(brass,[0,.818,.744],Y,.05,.098,.008,18);
  disc(bronze,[0,.861,.744],Y,.057,.049,.006,6);
  disc(steel,[0,.905,.744],Y,.019,.063,.003,12);
  wheel([0,.937,.744],Y,.106,red,gold,5);

  const inlet=[0,.732,-.549];
  disc(teal,inlet,back,.119,.071,.011,24);
  disc(bronze,offset(inlet,back,.05),back,.082,.067,.009,6);
  disc(copper,offset(inlet,back,.118),back,.063,.126,.004,18);
  disc(brass,offset(inlet,back,.173),back,.102,.041,.006,22);
  disc(dark,offset(inlet,back,.194),back,.041,.004,0,18);
  for(let i=0;i<6;i++){
    const a=tau*i/6;
    disc(steel,[.079*sin(a),.732+.079*cos(a),-.748],back,.013,.019,.003,6);
  }

  return finish();
}
