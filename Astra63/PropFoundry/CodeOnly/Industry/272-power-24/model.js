import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const view=[.47,.64,1];

export function createProp(){
  // Batch permanent parts by finish to keep draw calls low.
  const prop=new THREE.Group(), parts=new Map();
  const V=(...p)=>new THREE.Vector3(...p), tau=Math.PI*2;
  const mat=(name,color,metalness=.33,roughness=.48)=>{
    const m=new THREE.MeshStandardMaterial({name,color,roughness,metalness});
    parts.set(m,{p:[],n:[],uv:[]});
    return m;
  };
  function put(g,m,center=[0,0,0],q) {
    if(q)g.applyQuaternion(q);
    g.translate(...center);
    const {p,n,uv}=parts.get(m),a=g.attributes,index=g.index;
    for(let i=0;i<(index?.count??a.position.count);i++){
      const j=index?index.getX(i):i;
      p.push(a.position.getX(j),a.position.getY(j),a.position.getZ(j));
      n.push(a.normal.getX(j),a.normal.getY(j),a.normal.getZ(j));
      uv.push(a.uv?.getX(j)??0,a.uv?.getY(j)??0);
    }
    g.dispose();
  }
  function finish(){
    for (const [m,{p,n,uv}] of parts){
      if(!p.length)continue;
      const g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
      g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));
      g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
      const mesh=new THREE.Mesh(g,m);
      mesh.name=m.name;
      prop.add(mesh);
    }
    return prop;
  }
  const axis=(a,b)=>new THREE.Quaternion().setFromUnitVectors(V(0,1,0),V(...b).sub(V(...a)).normalize());
  const mid=(a,b)=>a.map((v,k)=>(v+b[k])*.5);
  const len=(a,b)=>V(...a).distanceTo(V(...b));
  const box=(c,s,m,r=0,q)=>put(r?new RoundedBoxGeometry(...s,1,r):new THREE.BoxGeometry(...s),m,c,q);
  const beam=(a,b,w,d,m,r=0)=>box(mid(a,b),[w,len(a,b),d],m,r,axis(a,b));
  const rod=(a,b,r,m,seg=12,end=r)=>put(new THREE.CylinderGeometry(end,r,len(a,b),seg),m,mid(a,b),axis(a,b));
  const rot=(x=0,y=0,z=0)=>new THREE.Quaternion().setFromEuler(new THREE.Euler(x,y,z));
  function face(m,a,b,c,d){
    const normal=V(...b).sub(V(...a)).cross(V(...c).sub(V(...a))).normalize();
    const {p,n,uv}=parts.get(m);
    p.push(...a,...b,...c); uv.push(0,0,1,0,1,1);
    for(let i=0;i<3;i++) n.push(...normal);
    if(d){p.push(...a,...c,...d); uv.push(0,0,1,1,0,1);
      for(let i=0;i<3;i++) n.push(...normal);}
  }
  const at=(t,r,y)=>[Math.sin(t)*r,y,Math.cos(t)*r];
  const cyl=(r,lo,hi,m,seg=72,r2=r)=>rod([0,lo,0],[0,hi,0],r,m,seg,r2);
  const block=(t,r,y,w,h,d,m,b=0)=>box(at(t,r,y),[w,h,d],m,b,rot(0,t));
  function section(profile,m,n=72,start=0,end=tau){
    for(let i=0;i<n;i++){
      const a=start+(end-start)*i/n,b=start+(end-start)*(i+1)/n;
      for(let j=0;j<profile.length;j++){
        const [r,h]=profile[j],[s,k]=profile[(j+1)%profile.length];
        face(m,at(a,r,h),at(b,r,h),at(b,s,k),at(a,s,k));
      }
    }
  }
  function ring(inside,outside,lo,hi,m,n=72,start=0,end=tau){
    section([[inside,lo],[outside,lo],[outside,hi],[inside,hi]],m,n,start,end);
  }
  const pipe=(pts,r,m,sides=10)=>put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>V(...p))),pts.length*3,r,sides),m);
  prop.name='Riverside two-lift town gas holder';
  const iron=mat('Graphite blue ironwork',0x344750,.56,.46);
  const spruce=mat('Brunswick green guide columns',0x275655,.48,.43);
  const trim=mat('Worn green edges',0x58827b,.43);
  const red=mat('Red lead primer',0x9f4732,.43,.5);
  const roof=mat('Red oxide crown',0xb55439,.37,.48);
  const wine=mat('Russet standing seams',0x84392a,.55,.48);
  const cream=mat('Buff enamel',0xf1d8a1,.22,.48);
  const dark=mat('Oiled roller iron',0x253338,.59,.49);
  const brass=mat('Brass fittings',0xca914c,.61,.37);
  const steel=mat('Cold rolled steel',0x809293,.65,.44);
  const base=mat('Soot stained stone',0x7e7870,.03,.88);
  const cornice=mat('Dressed sandstone',0xc0a581,.06,.75);
  const brick=mat('Old red stock brick',0xa2523b,.01,.86);
  const shell=mat('Sea green riveted plating',0x82aaa1,.36,.53);
  const lower=mat('Verdigris water seal',0x447773,.35,.59);
  const grate=mat('Iron service grating',0x5b6767,.51,.56);

  // Painted plate courses, rivet shadows and subtle vertical rain tracks.
  let seed=18983;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function surface(w,h,paint){
    const c=document.createElement('canvas');
    c.width=w;c.height=h;
    paint(c.getContext('2d'),w,h);
    const tex=new THREE.CanvasTexture(c);
    tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
    return tex;
  }
  if(typeof document!=='undefined'){
    shell.map=lower.map=surface(2048,256,(ctx,w,h)=>{
      ctx.fillStyle='#e9e8dc';ctx.fillRect(0,0,w,h);
      for(let j=0;j<3;j++)for(let k=-1;k<16;k++){
        const x=k*128+j%2*64,y=j*h/3;
        ctx.fillStyle='rgba(43,63,58,'+(random()*.14)+')';ctx.fillRect(x,y,128,86);
        ctx.fillStyle='rgba(255,253,218,.62)';ctx.fillRect(x,y+2,128,1.5);ctx.fillRect(x+2,y,1,86);
        ctx.fillStyle='rgba(23,48,50,.5)';ctx.fillRect(x,y,128,2);ctx.fillRect(x,y,2,86);
        for(let q=0;q<8;q++){
          ctx.fillStyle='rgba(43,64,62,.62)';ctx.fillRect(x+6+16*q,y+5,2,3);
          if(q<5)ctx.fillRect(x+5,y+6+16*q,2,3);
          const g=ctx.createLinearGradient(0,y+5,0,y+30+55*random());
          g.addColorStop(0,'rgba(126,78,45,'+(.18*random())+')');
          g.addColorStop(1,'rgba(122,96,64,0)');
          ctx.fillStyle=g;ctx.fillRect(x+4+16*q,y+5,random()*6+1,83);
        }
      }
      const wash=ctx.createLinearGradient(0,0,0,h);
      wash.addColorStop(0,'rgba(36,51,51,.45)');wash.addColorStop(.17,'rgba(42,62,60,0)');
      wash.addColorStop(.61,'rgba(37,63,58,0)');wash.addColorStop(1,'rgba(18,37,38,.54)');
      ctx.fillStyle=wash;ctx.fillRect(0,0,w,h);
    });
    brick.color.set(0xffffff);
    brick.map=surface(2048,128,(ctx,w,h)=>{
      ctx.fillStyle='#96786a';ctx.fillRect(0,0,w,h);
      for(let j=0;j<8;j++)for(let k=-1;k<64;k++){
        const x=k*32+16*(j%2),y=j*16;
        ctx.fillStyle=['#a65a3e','#a0563d','#9f533c','#b4694f','#924632','#ac5d40'][Math.floor(random()*6)];
        ctx.fillRect(x,y,30.6,14.6);
        ctx.fillStyle='rgba(229,168,116,.32)';ctx.fillRect(x,y,30,1.4);
      }
    });
  }

  // Masonry water tank and its continuous service gallery.
  cyl(9.465,0,.318,base,72,9.409);
  cyl(9.33,.29,.452,cornice);
  cyl(9.157,.421,2.146,brick);
  cyl(9.286,2.128,2.324,cornice,72,9.365);
  cyl(9.38,2.321,2.451,iron);
  ring(8.024,9.961,2.418,2.567,grate);
  ring(9.905,10.013,2.371,2.618,spruce);
  ring(8.103,8.392,2.441,2.747,iron);
  ring(8.3,8.405,2.715,2.796,trim);

  // Nested moving lifts with rolled curbs. The fixed cage projects above the crown.
  cyl(8.137,2.449,6.805,lower);
  cyl(8.186,2.905,3.023,spruce);
  cyl(8.166,4.581,4.626,trim);
  cyl(8.191,6.412,6.542,iron);
  cyl(8.299,6.535,6.772,spruce);
  cyl(8.328,6.744,6.825,trim);
  cyl(7.784,6.789,11.651,shell);
  cyl(7.879,6.838,7.021,iron);
  cyl(7.815,8.401,8.443,trim);
  cyl(7.815,9.994,10.034,trim);
  cyl(7.83,10.838,11.104,cream);
  cyl(7.973,11.26,11.473,spruce);
  cyl(8.088,11.469,11.64,iron);
  ring(7.614,8.113,11.63,11.71,red);
  const crown=[[7.774,11.621],[6.81,12.081],[5.102,12.565],[3.456,12.856],[1.211,13.051]];
  for(let j=1;j<crown.length;j++){
    const [r,y]=crown[j-1],[s,h]=crown[j];
    cyl(r,y,h,roof,72,s);
  }
  for(let i=0;i<18;i++){
    const t=tau*i/18;
    for(let j=1;j<crown.length;j++){
      const [r,y]=crown[j-1],[s,h]=crown[j];
      rod(at(t,r,y+.014),at(t,s,h+.014),.044,wine,6);
    }
  }
  cyl(1.286,13.033,13.167,wine,32);
  cyl(1.021,13.154,13.69,spruce,32,.934);
  cyl(1.119,13.649,13.738,cream,32);
  cyl(1.148,13.733,14.002,red,32,.35);
  cyl(.29,13.964,14.27,iron,16);
  cyl(.451,14.22,14.341,brass,16,.383);
  for(let i=0;i<6;i++){
    const t=tau*i/6;
    rod(at(t,1.038,13.438),at(t,1.038,13.561),.058,brass,6);
  }

  const count=12,inc=tau/count,offset=.294,guide=9.21;
  for(let k=0;k<count;k++){
    const t=k*inc+offset,b=t+inc;
    // Rollers in double-flanged guide columns. Flange strips are separate from the web.
    block(t,guide,9.983,.263,14.98,.354,spruce);
    block(t,guide+.206,9.983,.362,14.982,.095,trim);
    block(t,guide-.197,9.983,.349,14.978,.092,iron);
    block(t,guide,2.747,.816,.324,.794,iron,.054);
    block(t,guide,3.081,.595,.438,.564,spruce);
    block(t,guide,3.344,.636,.102,.637,brass);
    for (const [j,y] of [3.449,7.649,12.413,16.993].entries()){
      block(t,guide,y,.501,.359,.548,spruce);
      block(t,guide,y+.174,.561,.075,.612,j===3?brass:trim);
      const middle=t+inc/2,chord=2*guide*Math.sin(inc/2),d=guide*Math.cos(inc/2);
      block(middle,d,y,chord,.217,.199,spruce);
      block(middle,d,y+.124,chord,.058,.288,trim);
      if(j===3)block(middle,d,y-.196,chord,.104,.214,cream);
      if(!j)continue;
      const lo=[0,3.449,7.649,12.413][j];
      for(const s of [-1,1]){
        const l=guide+.049*s,a=s>0?t:b,c=s>0?b:t;
        beam(at(a,l,lo+.137),at(c,l,y-.126),.087,.08,iron);
      }
      block(middle,d,(lo+y)/2,.246,.229,.158,trim,0);
      rod(at(middle,d+.059,(lo+y)/2),at(middle,d+.14,(lo+y)/2),.068,brass,6);
    }
    block(t,guide,17.339,.576,.222,.591,spruce);
    block(t,guide,17.481,.654,.092,.65,trim);
    rod(at(t,guide,17.523),at(t,guide,17.743),.325,spruce,8,.151);
    rod(at(t,guide,17.741),at(t,guide,17.901),.126,brass,8,.095);
    for(const [y,start] of [[6.637,8.181],[11.472,7.825]]){
      block(t,(start+8.924)*.5,y,.324,.204,8.924-start,red);
      const c=at(t,8.805,y);
      const d=V(Math.cos(t)*.199,0,-Math.sin(t)*.199);
      rod(V(...c).sub(d).toArray(),V(...c).add(d).toArray(),.171,dark,10);
    }
    // Triangular corbels under the skirt of the access gallery.
    beam(at(t,9.118,1.691),at(t,9.86,2.417),.157,.145,iron);
  }
  // Rail has an opening at the top of the stair.
  for(let i=0;i<36;i++){
    const a=i*tau/36-.092,b=a+tau/36;
    block(a,9.864,3.066,.07,1.09,.07,iron);
    if(i===35)continue;
    for(const h of [3.026,3.584])beam(at(a,9.864,h),at(b,9.864,h),.063,.063,h>3.1?cream:iron);
  }
  const top=-.113,landingEnd=-.092-tau/36,stepCount=16,delta=-.031;
  const stair=(j,r,extra=0)=>at(top+(j-stepCount)*delta,r,.16*j+extra);
  ring(9.83,11.195,2.43,2.567,grate,4,landingEnd,top+.005);
  block(top-stepCount*delta,10.585,.064,.407,.128,1.236,base,.014);
  for(let i=1;i<=stepCount;i++){
    const a=top+(i-stepCount-.5)*delta;
    block(a,10.591,.16*i-.056,.351,.112,1.071,grate);
    block(a,10.591-.009,.16*i-.012,.057,.025,1.074,cream);
  }
  for(const r of [10.091,11.115]){
    for(let j=0;j<stepCount;j+=2){
      beam(stair(j,r,.073),stair(j+2,r,.073),.1,.112,spruce);
      beam(stair(j,r,1.046),stair(j+2,r,1.046),.077,.074,cream);
      beam(stair(j,r,.611),stair(j+2,r,.611),.066,.061,iron);
      if(j%4===0)rod(stair(j,r,.025),stair(j,r,1.067),.05,iron,8);
    }
    rod(stair(stepCount,r),stair(stepCount,r,1.067),.053,iron,8);
    if(r>11)beam(stair(stepCount,r,1.046),at(landingEnd,r,3.584),.077,.074,cream);
    else beam(stair(stepCount,r,1.046),at(-.092,9.864,3.584),.077,.074,cream);
  }
  beam(at(landingEnd,11.115,3.584),at(landingEnd,9.864,3.584),.077,.074,cream);
  rod(at(landingEnd,11.115,2.543),at(landingEnd,11.115,3.592),.052,iron,8);
  for(const a of [top,top+.221])beam(at(a,9.156,.448),at(a,10.934,a===top?2.484:1.432),.14,.136,iron);
  // Rung ladder at a service bay.
  for(const s of [-1,1]){
    const a=offset+inc*2+s*.032;
    block(a,9.718,10.033,.071,14.977,.094,red);
    for(const y of [3.452,7.663,12.42,17.021])
      beam(at(a,9.72,y),at(offset+inc*2,9.374,y),.085,.087,iron);
  }
  for(let i=0;i<40;i++)block(offset+inc*2,9.694,2.831+i*.366,.686,.057,.073,steel);
  // A pair of separate mains dive below grade. Their valve wheels face away from the tank.
  for (let j=0;j<2;j++){
    const a=.646+.137*j,rad=10.71;
    pipe([at(a,9.06,1.544),at(a,10.132,1.544),at(a,10.453,1.475),at(a,10.66,1.26),at(a,rad,.947),at(a,rad,.15)],.298,cream,14);
    rod(at(a,9.1,1.544),at(a,9.428,1.544),.472,red,14);
    rod(at(a,9.446,1.544),at(a,9.549,1.544),.425,brass,14);
    for(const [lo,hi,r,m] of [[0,.177,.496,iron],[.158,.279,.42,red],[.439,.576,.408,red],[.553,.84,.359,spruce],[.82,.943,.407,red]]){
      rod(at(a,rad,lo),at(a,rad,hi),r,m,14);
    }
    rod(at(a,rad+.167,.702),at(a,11.311,.702),.103,brass,10);
    put(new THREE.TorusGeometry(.322,.05,6,16),roof,at(a,11.319,.702),rot(0,a));
    const c=V(...at(a,11.32,.702));
    for(let k=0;k<3;k++){
      const t=k*tau/3;
      const p=V(Math.sin(t)*.321,Math.cos(t)*.321,0).applyQuaternion(rot(0,a));
      rod(c.toArray(),p.add(c).toArray(),.03,red,6);
    }
  }
  return finish();
}
