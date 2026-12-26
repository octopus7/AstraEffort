// 파손된 투석기 | Wrecked four-wheel torsion catapult.
// Dimensions in metres, wheel contact at y=0, heavy crosshead faces -X.
import * as THREE from 'three';

export const view = [.145,.51,1];

export function createProp() {
  const root=new THREE.Group();
  root.name='파손된 투석기';
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const X=V(1,0,0), Y=V(0,1,0), Z=V(0,0,1), TAU=2*Math.PI;
  const C=c=>new THREE.Color(c);
  const shade=(c,k)=>c.clone().multiplyScalar(k);
  const at=(p,d,s)=>p.clone().addScaledVector(d,s);
  const between=(a,b,t)=>a.clone().lerp(b,t);
  let seed=47642;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const r=(a,b)=>a+(b-a)*rand();
  const wood={p:[],c:[],uv:[]}, metal={p:[],c:[],uv:[]}, hemp={p:[],c:[],uv:[]};
  const oak=C(0x8f4926), oak2=C(0xab602e), darkoak=C(0x60321e), old=C(0x6f4129);
  const fiber=C(0xd5964c), iron=C(0x384450), worn=C(0x79818a), shadow=C(0x222530);
  const rust=C(0x8d5935), bronze=C(0xcb8941), ropeColor=C(0xc38e50);
  function triangle(m,a,b,c,A,B=A,D=A) {
    const n=V(0,0,0).crossVectors(b.clone().sub(a),c.clone().sub(a));
    if(n.lengthSq()<1e-16)return;
    const up=Math.abs(n.y)>Math.max(Math.abs(n.x),Math.abs(n.z));
    const end=Math.abs(n.x)>Math.abs(n.z);
    for(const p of [a,b,c]){
      m.p.push(p.x,p.y,p.z);
      m.uv.push(up?p.x:end?p.z:p.x,up?p.z:p.y);
    }
    for(const color of [A,B,D])m.c.push(color.r,color.g,color.b);
  }
  function quad(m,a,b,c,d,A,B=A,H=A,D=A){
    triangle(m,a,b,c,A,B,H); triangle(m,a,c,d,A,H,D);
  }
  function basis(axis) {
    const w=axis.clone().normalize();
    const ref=Math.abs(w.dot(Z))>.92?X:Z;
    const u=V(0,0,0).crossVectors(ref,w).normalize();
    return [w,u,V(0,0,0).crossVectors(w,u).normalize()];
  }
  function radial(u,v,a) {return u.clone().multiplyScalar(Math.cos(a)).addScaledVector(v,Math.sin(a));}
  // Turned parts use section points along their local axis. Colors can
  // change either along a profile or with the angle of an individual stave.
  function turn(m,p,d,profile,n=14,rot=0,factor) {
    const [w,u,v]=basis(d);
    let last;
    for(let i=0;i<=n;i++) {
      const axis=radial(u,v,rot+TAU*i/n);
      const row=profile.map(([x,rad])=>at(at(p,w,x),axis,rad));
      if(last)for(let j=1;j<row.length;j++){
        const t=factor?factor(i-1,j):1;
        const a=shade(profile[j-1][2],t), b=shade(profile[j][2],t);
        quad(m,last[j-1],row[j-1],row[j],last[j],a,a,b,b);
      }
      last=row;
    }
  }
  function shaft(m,a,b,rad,c,n=12){
    const d=b.clone().sub(a), len=d.length();
    const e=Math.min(rad*.19,len*.19);
    turn(m,a,d,[[0,0,shade(c,.68)],[0,rad-e,shade(c,.9)],[e,rad,c],
      [len-e,rad,c],[len,rad-e,shade(c,1.19)],[len,0,shade(c,.79)]],n);
  }
  function bolt(p,d,size=.041,c=worn){
    turn(metal,p,d,[[-size*.22,size*.91,shadow],[.005,size,iron],[size*.5,size*.93,c],
      [size*.77,size*.68,shade(c,1.2)],[size*.77,0,c]],6,.21);
  }
  // Hewn beams with a narrow irregular chamfer and distinct long grain.
  // Optional shattered ends continue past the break in triangular splinters.
  function beam(a,b,h,w,c=oak,style='wood',taper=1){
    const steel=style==='iron', snapped=style==='split', plain=style==='spoke';
    const m=steel?metal:wood;
    const [d,u,v]=basis(b.clone().sub(a)), len=a.distanceTo(b);
    const lip=Math.min(len*.12,h*.107,w*.107);
    const cross=[[1,.77],[.78,1],[-.78,1],[-1,.77],[-1,-.77],[-.78,-1],[.78,-1],[1,-.77]];
    function local(x,y,z){
      const k=1+(taper-1)*x/len;
      return at(a,d,x).addScaledVector(u,y*h*.5*k).addScaledVector(v,z*w*.5*k);
    }
    const spl=snapped?cross.map(()=>r(-.36,.17)*h):[];
    const rows=[[0,.83],[lip,1],[len-(snapped?Math.min(.43*h,.49*len):lip),1],[len,snapped?.93:.83]];
    const pts=rows.map(([x,f],k)=>cross.map(([y,z],j)=>local(x+(snapped&&k===3?spl[j]:0),y*f,z*f)));
    for(let i=0;i<8;i++){
      const j=(i+1)%8, g=steel?1:r(.89,1.12);
      const top=shade(c,g*(i%2?1:1.38));
      for(let k=1;k<4;k++){
        const t=(k===2?1:1.13);
        const A=shade(top,t*(k===1?.74:1)), B=snapped&&k===3?shade(fiber,r(.55,.89)):shade(top,t);
        if(k===2&&!steel&&!plain&&i%2&&len>.29){
          const tint=[.84,.99,1.07,1.13,.91,.96,1.1,1.02,.84];
          for(let m0=0;m0<8;m0++){
            const a=between(pts[1][i],pts[1][j],m0/8), b=between(pts[1][i],pts[1][j],(m0+1)/8);
            const u=between(pts[2][i],pts[2][j],m0/8), v=between(pts[2][i],pts[2][j],(m0+1)/8);
            const a1=between(a,u,.45), b1=between(b,v,.45);
            const k0=tint[(m0+i)%9], k1=tint[(m0+1+i)%9];
            quad(m,a,b,b1,a1,shade(A,.64*k0),shade(A,.64*k1),shade(B,1.13*k1),shade(B,1.13*k0));
            quad(m,a1,b1,v,u,shade(B,1.13*k0),shade(B,1.13*k1),shade(A,.82*k1),shade(A,.82*k0));
          }
        }else quad(m,pts[k-1][i],pts[k-1][j],pts[k][j],pts[k][i],A,A,B,B);
      }
      triangle(m,a,pts[0][j],pts[0][i],shade(c,.76));
      triangle(m,snapped?at(b,d,-h*.27):b,pts[3][i],pts[3][j],
        snapped?shade(fiber,.59):shade(c,.83),snapped?shade(fiber,r(.75,1.04)):c,snapped?fiber:c);
      if(snapped&&i%2) {
        for(let s=0;s<3;s++){
          const r0=between(pts[3][i],pts[3][j],s/3), r1=between(pts[3][i],pts[3][j],(s+1)/3);
          const peak=at(between(r0,r1,r(.18,.87)),d,h*r(.09,.88)).addScaledVector(u,r(-.028,.028));
          const inner=between(at(b,d,-h*.37),between(r0,r1,.5),.47);
          triangle(wood,r0,r1,peak,shade(oak2,.93),fiber,shade(fiber,1.05));
          triangle(wood,inner,r0,peak,shade(fiber,.4),shade(fiber,.91),fiber);
          triangle(wood,r1,inner,peak,shade(fiber,.9),shade(fiber,.4),fiber);
        }
      }
    }
    if(!steel&&!plain&&len>h*1.53) {
      for(let side=0;side<4;side++){
        const sign=side%2?1:-1;
        const outside=(x,y)=>side<2?local(x*len,sign*1.014,y):local(x*len,y,sign*1.014);
        const count=Math.min(13,Math.ceil(4*len));
        for(let k=0;k<count;k++){
          const start=r(.066,.66), end=Math.min(start+r(.13,.53),snapped?.83:.934);
          if(end<=start)continue;
          const mid=start+(end-start)*r(.31,.72), v0=r(-.69,.62);
          const y=v0+r(-.084,.083), gap=r(.029,.076);
          const stain=shade(c,r(.51,.83)), shine=shade(c,r(1.10,1.59));
          const color=k%3?stain:shine;
          const p=outside(start,v0), q=outside(mid,y-gap), t=outside(end,v0+r(-.05,.04)), s=outside(mid,y+gap);
          quad(wood,p,q,t,s,c,color,c,color);
        }
        // Triangular stress checks travel down the grain from damaged ends.
        if(snapped){
          const fissure=[.97,.86,.67,.63,.32];
          let prev;
          for(let i=0;i<fissure.length;i++){
            const x=fissure[i], y=[.15,.04,-.025,-.128,-.177][i];
            const p=outside(x,y), q=outside(x,y+.127*(1-i*.23));
            if(prev)quad(wood,prev[0],prev[1],q,p,shade(c,.24),shade(c,.47),shade(c,.67),shade(c,.25));
            prev=[p,q];
          }
        }
        if(len>1.3&&side>1){
          const x=side===3?.756:.267, y=side===3?.255:-.37;
          const dark=shade(c,.41), light=shade(c,1.25);
          let prev;
          for(let i=0;i<=10;i++){
            const a=i*TAU/10, dx=Math.cos(a)*.017, dy=Math.sin(a)*.107;
            const f=outside(x+dx,y+dy), s=outside(x+dx*1.94,y+dy*1.33);
            if(prev)quad(wood,prev[0],prev[1],s,f,dark,light,light,dark);
            prev=[f,s];
          }
        }
      }
    }
  }
  // A cuff follows the same local frame as its beam.
  function strap(center,d,h,w,len,c=iron) {
    beam(at(center,d,-len/2),at(center,d,len/2),h,w,c,'iron');
  }
  function cord(points,radius,color,n=6,ref=Z){
    let last,normal;
    for(let i=0;i<points.length;i++){
      const p=points[i], tangent=points[Math.min(points.length-1,i+1)].clone().sub(points[Math.max(0,i-1)]).normalize();
      let u=normal||ref;
      if(Math.abs(u.dot(tangent))>.997)u=Math.abs(tangent.y)<.9?Y:X;
      u=u.clone().addScaledVector(tangent,-u.dot(tangent)).normalize(); normal=u;
      const v=tangent.clone().cross(u);
      const row=[];
      for(let j=0;j<n;j++)row.push(at(p,radial(u,v,j*TAU/n),radius));
      if(last)for(let j=0;j<n;j++){
        const k=(j+1)%n;
        const a=shade(color,.86+.13*Math.sin(1.4*i));
        quad(hemp,last[j],last[k],row[k],row[j],a,a,color,color);
      }
      last=row;
    }
  }
  function wrap(p,d,len,rad,count,thickness,box=false) {
    const [axis,u,v]=basis(d), pts=[];
    const n=count*(box?16:12);
    for(let i=0;i<=n;i++){
      const t=i/n, a=t*count*TAU;
      const f=val=>box?Math.sign(val)*Math.abs(val)**.47:val;
      pts.push(at(p,axis,len*(t-.5)).addScaledVector(u,rad*f(Math.cos(a))).addScaledVector(v,rad*f(Math.sin(a))));
    }
    cord(pts,thickness,ropeColor,6,d);
  }
  const sideRail=.616;
  for(const s of [-1,1]) {
    const z=s*sideRail;
    beam(V(-1.802,.717,z),V(1.80,.717,z),.253,.254,s>0?oak:old);
    for(const x of [-1.645,-.87,.447,1.616]){
      strap(V(x,.717,z),X,.285,.284,.145);
      bolt(V(x,.717,z+s*.142),Z.clone().multiplyScalar(s),.043);
      bolt(V(x,.86,z),Y,.036);
    }
    // A jagged stub is all that remains above the near shoulder.
    beam(V(-.91,.76,z),V(-.91,s===1?2.292:2.408,z),.242,.23,oak2,s===1?'split':'wood');
    strap(V(-.91,1.018,z),Y,.267,.253,.177);
    bolt(V(-.91,1.014,z+s*.128),Z.clone().multiplyScalar(s),.051,bronze);
    if(s===-1)strap(V(-.91,2.298,z),Y,.27,.25,.121);
    const braceA=V(-1.683,.804,z), braceB=V(-.943,1.887,z);
    beam(braceA,braceB,.181,.188,old);
    const foot=V(.49,.811,z), shoulder=V(-.907,1.975,z);
    if(s===1){
      beam(foot,between(foot,shoulder,.33),.193,.183,oak,'split');
      beam(shoulder,between(foot,shoulder,.75),.193,.183,oak2,'split');
    }else beam(foot,shoulder,.193,.183,oak);
    for(const [a,b] of [[braceA,braceB],[foot,shoulder]]){
      const vec=b.clone().sub(a).normalize(),pt=at(a,vec,.224);
      strap(pt,vec,.216,.21,.104);
      bolt(at(pt,Z,s*.103),Z.clone().multiplyScalar(s),.035);
    }
    strap(V(-.91,1.902,z),Y,.274,.269,.123);
    bolt(V(-.91,1.902,z+.134*s),Z.clone().multiplyScalar(s),.041);
  }
  for(const x of [-1.569,.381,1.554]){
    beam(V(x,.698,-.554),V(x,.698,.554),.21,.206,old);
  }
  // Crosshead and the worn rope fender that receives the throwing arm.
  beam(V(-.861,2.113,-.875),V(-.861,2.113,.873),.262,.255,oak);
  for(const z of [-.762,.752]){
    strap(V(-.861,2.113,z),Z,.294,.286,.12);
    bolt(V(-1.005,2.113,z),X.clone().negate(),.039);
  }
  for(const s of [-1,1]){
    bolt(V(-.86,2.115,.875*s),Z.clone().multiplyScalar(s),.065,bronze);
  }
  wrap(V(-.861,2.113,-.012),Z,.463,.153,9,.029,true);

  // Wheels. The near winch wheel has lost a section of its felloe and tyre.
  const axleY=.515;
  function wheel(x,s,broken) {
    const z=s*.905, ctr=V(x,axleY,z);
    const axis=Z.clone().multiplyScalar(s);
    const point=(a,r,d)=>V(x+Math.cos(a)*r,axleY+Math.sin(a)*r,z+d*s);
    const start=broken?Math.PI*.64:0, sweep=broken?TAU*.596:TAU;
    const sections=broken?18:24;
    const rim=[[-.075,.35,old],[-.088,.367,oak2],[-.088,.464,oak],
      [-.073,.482,oak2],[.072,.482,oak],[.086,.463,oak2],
      [.086,.37,oak2],[.069,.35,old],[-.075,.35,old]];
    const tyre=[[-.094,.459,iron],[-.099,.495,iron],[-.08,.515,worn],
      [.08,.515,iron],[.099,.495,worn],[.094,.459,iron],[-.094,.459,shadow]];
    function hoop(profile,m){
      let prev;
      for(let i=0;i<=sections;i++){
        const a=start+sweep*i/sections;
        const row=profile.map(([d,h])=>point(a,h,d));
        if(prev){
          const variation=m===wood?r(.78,1.1):r(.84,1.08);
          for(let j=1;j<row.length;j++){
            const l=shade(profile[j-1][2],variation),k=shade(profile[j][2],variation);
            quad(m,prev[j-1],prev[j],row[j],row[j-1],l,k,k,l);
          }
        }
        if(broken&&(i===0||i===sections)){
          const end=point(a,m===wood?.42:.486,0);
          for(let j=1;j<row.length;j++)triangle(m,end,row[j-1],row[j],m===wood?fiber:rust);
        }
        prev=row;
      }
    }
    hoop(rim,wood);hoop(tyre,metal);
    if(broken){
      const angle=start+sweep;
      beam(point(angle,.417,0),point(angle+.089,.417,0),.103,.124,oak2,'split');
      beam(point(start,.42,0),point(start-.076,.413,0),.102,.124,oak,'split');
      const outer=point(angle,.491,0), bent=point(angle+.25,.539,.078);
      beam(outer,bent,.041,.18,iron,'iron',.84);
      beam(bent,point(angle+.31,.596,.114),.037,.153,worn,'iron',.74);
    }
    for(let k=0;k<8;k++) {
      const angle=Math.PI*.125+k*Math.PI/4;
      const missing=broken&&(k===0||k===1||k===2||k===7);
      const end=missing?r(.187,.285):.389;
      beam(point(angle,.094,0),point(angle,end,0),.095,.094,k%2?oak2:oak,
        missing?'split':'spoke',missing?.63:.74);
      if(!missing&&k%2===0)bolt(point(angle,.41,.085),axis,.034,iron);
    }
    shaft(wood,at(ctr,axis,-.13),at(ctr,axis,.147),.158,old,12);
    turn(metal,ctr,axis,[[.076,.143,iron],[.09,.174,worn],[.142,.17,iron],[.165,.149,worn],
      [.165,.116,iron],[.143,.117,shadow]],12);
    shaft(metal,at(ctr,axis,.137),at(ctr,axis,.201),.089,iron,8);
    bolt(at(ctr,axis,.193),axis,.063,bronze);
  }
  for(const x of [-1.259,1.21]){
    shaft(wood,V(x,axleY,-.95),V(x,axleY,.95),.114,darkoak);
    for(const s of [-1,1])wheel(x,s,s===1&&x>0);
  }

  // Twisted torsion skein and its metal cheeks.
  const pivot=V(-.442,1.016,0);
  shaft(wood,at(pivot,Z,-.89),at(pivot,Z,.89),.151,darkoak);
  for(let j=0;j<10;j++){
    const points=[];
    for(let i=0;i<=9;i++){
      const a=TAU*j/10+i*.158;
      points.push(at(pivot,Z,-.569+i*1.138/9).addScaledVector(radial(X,Y,a),.141));
    }
    cord(points,.044,shade(ropeColor,r(.77,1.04)),5);
  }
  for(const s of [-1,1]){
    const side=Z.clone().multiplyScalar(s);
    beam(V(pivot.x,.753,.62*s),V(pivot.x,1.156,.62*s),.345,.234,old);
    turn(metal,pivot,side,[[.476,.14,iron],[.501,.221,iron],[.712,.222,iron],
      [.752,.213,worn],[.762,.15,iron],[.754,.118,rust]],16);
    shaft(metal,at(pivot,side,.722),at(pivot,side,.89),.126,iron,10);
    bolt(at(pivot,side,.885),side,.106,bronze);
    beam(at(pivot,side,.856).add(V(-.095,-.17,0)),at(pivot,side,.856).add(V(.103,.19,0)),.047,.055,worn,'iron');
  }

  // Long lever tapering towards the scoop, backed by iron cheeks.
  const d=V(.655,.756,0).normalize(), up=V(-d.y,d.x,0);
  const arm=t=>at(pivot,d,t);
  beam(arm(-.175),arm(2.516),.275,.252,oak2,'wood',.735);
  for(const t of [.316,1.286,1.872,2.233]){
    const f=1-.10*t;
    strap(arm(t),d,.306*f,.283*f,t===1.286?.117:.151);
    for(const s of [-1,1])bolt(at(arm(t),Z,s*.14*f),Z.clone().multiplyScalar(s),.044);
  }
  wrap(arm(.524),d,.21,.14,5,.023,true);
  wrap(arm(1.465),d,.148,.124,4,.021,true);

  // Carved wooden spoon. An old oxblood finish remains between the rims.
  const scoop=arm(2.35);
  const red=C(0x9f3a24), inside=C(0x744328);
  const bowl=[
    [.046,0,old],[.046,.205,oak],[.12,.333,oak2],[.22,.43,red],
    [.321,.474,red],[.404,.486,red],[.439,.47,oak2],
    [.44,.401,fiber],[.42,.381,oak2],[.323,.358,inside],
    [.236,.293,inside],[.177,.166,darkoak],[.166,0,darkoak]];
  const stains=Array.from({length:24},()=>r(.73,1.11));
  turn(wood,scoop,up,bowl,24,0,(k,j)=>j===5&&k%7===1?1.3:stains[k]);
  turn(metal,scoop,up,[[.277,.45,shadow],[.295,.483,iron],[.361,.496,iron],
    [.379,.485,worn],[.38,.471,shadow]],24);
  const [,bu,bv]=basis(up);
  for(let i=0;i<12;i++){
    const outward=radial(bu,bv,TAU*i/12+.139);
    bolt(at(at(scoop,up,.339),outward,.489),outward,.027,bronze);
  }
  strap(arm(2.34),d,.242,.274,.312,iron);

  // A hand-wound winch with a toothed ratchet and the remnant of its rope.
  const drum=V(1.199,1.05,0);
  for(const s of [-1,1]){
    beam(V(1.199,.778,.619*s),V(1.199,1.18,.619*s),.243,.204,old);
    strap(V(1.199,1.113,.619*s),Y,.272,.227,.11);
  }
  shaft(wood,at(drum,Z,-.84),at(drum,Z,.896),.126,oak2);
  for(const s of [-1,1])shaft(metal,at(drum,Z,s*.33),at(drum,Z,s*.402),.2,iron);
  wrap(drum,Z,.47,.141,10,.026);
  const cog=at(drum,Z,.805);
  shaft(metal,at(cog,Z,-.051),at(cog,Z,.048),.178,iron,16);
  for(let j=0;j<12;j++){
    const spoke=radial(X,Y,TAU*j/12);
    beam(at(cog,spoke,.136),at(cog,spoke,.212),.076,.085,iron,'iron',.73);
  }
  shaft(metal,at(cog,Z,.026),at(cog,Z,.091),.1,rust,10);
  const crank=at(cog,Z,.122), end=crank.clone().add(V(.215,.226,0));
  beam(crank,end,.076,.072,worn,'iron');
  bolt(at(crank,Z,.031),Z,.061,bronze);
  shaft(wood,at(end,Z,-.031),at(end,Z,.251),.052,oak2);
  bolt(at(end,Z,.25),Z,.041);

  // Snapped draw rope: the two tails no longer meet, with unravelled fibres.
  function frayed(points) {
    const line=new THREE.CatmullRomCurve3(points).getPoints(14);
    cord(line,.031,ropeColor,7);
    const start=line[line.length-1];
    for(let i=0;i<5;i++){
      const v=radial(X,Z,TAU*i/5);
      const tip=at(at(start,Y,-r(.06,.18)),v,r(.039,.083));
      cord([at(line[line.length-2],v,.016),at(start,v,.021),at(between(start,tip,.59),v,.013),tip],
        r(.006,.011),shade(ropeColor,r(.72,1.22)),4);
    }
  }
  const tie=at(arm(2.007),up,-.111);
  const loop=[];
  for(let i=0;i<=16;i++)loop.push(at(at(tie,Y,-.048),radial(X,Y,i*TAU/16),.076));
  cord(loop,.022,C(0x494343),6);
  frayed([at(loop[12],Z,-.01),at(loop[12],Z,.048),V(.98,2.11,.103),V(.96,1.862,.139)]);
  frayed([V(1.3,1.15,.12),V(1.429,1.23,.235),V(1.571,1.012,.371),
    V(1.656,.907,.716),V(1.678,.759,.886)]);

  for(const [m,name,roughness,metalness] of [
    [wood,'Seasoned oak, oxblood paint and exposed heartwood',.79,.025],
    [metal,'Weathered iron tyres, straps and bronze fasteners',.47,.62],
    [hemp,'Tarred hemp and torn rope ends',.92,0]
  ]){
    const geometry=new THREE.BufferGeometry();
    for(const [key,a,n] of [['position',m.p,3],['color',m.c,3],['uv',m.uv,2]])
      geometry.setAttribute(key,new THREE.Float32BufferAttribute(a,n));
    geometry.computeVertexNormals();
    const material=new THREE.MeshStandardMaterial({name,vertexColors:true,roughness,metalness,side:THREE.DoubleSide});
    const mesh=new THREE.Mesh(geometry,material);mesh.name=name;
    root.add(mesh);
  }
  return root;
}
