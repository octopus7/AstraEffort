import * as THREE from 'three';

// 용암 양치식물. The expanded fronds cool from gold through garnet to basalt.
// Dimensions below are centimetres. The stipes all meet at the soil line.
export const view = [.245,.31,1];

export function createProp() {
  const root=new THREE.Group();
  root.name='용암 양치식물';
  const {PI,sin,cos,pow,min,max,abs}=Math;
  const tau=2*PI;
  const vec=(x,y,z)=>new THREE.Vector3(x,y,z);
  const Y=vec(0,1,0), Z=vec(0,0,1);
  const add=(a,b,k=1)=>a.clone().addScaledVector(b,k);
  const sub=(a,b)=>a.clone().sub(b);
  const seq=(n,f)=>Array.from({length:n},(_,j)=>f(j));
  const unit=(v)=>min(1,max(0,v));
  const smooth=(a,b,t)=>{const x=unit((t-a)/(b-a));return x*x*(3-2*x);};
  const tint=(a,b,t)=>new THREE.Color(a).lerp(new THREE.Color(b),unit(t));
  let seed=3751;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const phase=.19;
  const point=(x,y,z)=>vec(x*cos(phase)+z*sin(phase),y,z*cos(phase)-x*sin(phase));
  const batch=(name,roughness,metalness,emissive=0,side=THREE.FrontSide)=>({
    options:{name,roughness,metalness,emissive,side,vertexColors:true},p:[],c:[],uv:[],w:[],index:[]});
  const lamina=batch('Lava fern | violet basalt leaflets',.54,.085,0,THREE.DoubleSide);
  const stalk=batch('Lava fern | ridged cinnabar stems',.44,.12);
  const flow=batch('Lava fern | incandescent veins',.39,.035,0x9b2404,THREE.DoubleSide);
  const ember=batch('Lava fern | golden crozier buds',.34,.04,0xce4906);
  const violet=0x373553,slate=0x2f4869,plum=0x46243f,coal=0x191e31;
  const red=0xb32422,carmine=0x70142c,orange=0xff4a07,amber=0xff980d,gold=0xffdc53;
  function v(m,p,c,w,u=.5+p.x/150,t=p.y/110) {
    const col=new THREE.Color(c);
    m.p.push(.01*p.x,.01*max(0,p.y),.01*p.z);
    m.c.push(col.r,col.g,col.b);
    m.w.push(unit(w));
    m.uv.push(u,t);
    return m.p.length/3-1;
  }
  function quad(m,a,b,c,d) { m.index.push(a,b,c,a,c,d); }
  function join(m,a,b,loop=true) {
    for(let i=0;i<a.length-(loop?0:1);i++) {
      const k=(i+1)%a.length;
      quad(m,a[i],a[k],b[k],b[i]);
    }
  }
  function cap(m,row,reverse=false) {
    for(let j=2;j<row.length;j++) m.index.push(row[0],row[reverse?j:j-1],row[reverse?j-1:j]);
  }
  // A parallel-transported cross-section keeps the pale streak along the
  // inner face of each crozier as it turns through the spiral.
  function reed(m,path,axis,n,hot=false) {
    let up=axis,last;
    path.forEach(([p,r,c,w],i)=>{
      const d=sub(path[min(path.length-1,i+1)][0],path[max(0,i-1)][0]).normalize();
      const b=d.clone().cross(up).normalize();
      up=b.clone().cross(d);
      const row=seq(n,j=>{
        const a=tau*j/n, q=add(add(p,up,r*cos(a)),b,r*sin(a));
        const edge=j===0||j===n-1;
        const col=edge?tint(c,hot?gold:orange,hot ? .51 : .12+.43*w):tint(c,coal,.26*(1-cos(a)));
        return v(m,q,col,w,j/n,i/(path.length-1));
      });
      if(last) join(m,last,row);
      else cap(m,row,true);
      last=row;
    });
    cap(m,last);
  }
  // Alternating pinnae. The width changes on the two sides of a tooth at
  // different distances from its birth on the midrib. The last tooth folds up.
  // Each row is [rib station, left extent, right extent, left skew, right skew].
  const outline=[
    [0,.06,.069,0,0],[.129,.609,.394,.015,-.018],
    [.256,1,.786,.032,.002],[.346,.771,.97,-.048,.044],
    [.474,.962,.746,.059,-.04],[.579,.664,.837,-.026,.055],
    [.718,.61,.509,.047,-.014],[.825,.307,.392,-.026,.066],[.925,.145,.146,.002,.004]
  ];
  function leaflet(p,d,normal,length,width,heat,baseWind,tipWind,hand,young=false) {
    const side=normal.clone().cross(d).normalize();
    const n=d.clone().cross(side);
    const arc=.074+.129*rand(), lift=.048+.09*rand();
    const bend=.089+.087*rand();
    const twist=(rand()-.5)*.55;
    const center=s=>add(add(add(p,d,length*s),side,length*hand*arc*s*s),
      n,length*(lift*sin(PI*s)-bend*s*s+.164*s**6));
    const cool=tint(coal,violet,.28+rand()*.43);
    const broad=tint(slate,plum,.32+.54*rand());
    const tipStart=.807-.297*heat;
    const mid=tint(broad,red,heat**1.36*.34);
    const core=tint(carmine,orange,.23+heat*.77);
    const edge=tint(0x385474,carmine,heat*.54);
    const turn=.17*rand();
    const wind=s=>baseWind+(tipWind-baseWind)*pow(s,1.38);
    let last;
    const rows=young?[outline[0],outline[1],outline[2],outline[4],outline[6],outline[7]]:outline;
    for(const [s,wl,wr,ql,qr] of rows) {
      const powHeat=smooth(tipStart-.065,tipStart+.024,s);
      const lava=smooth(tipStart,.937,s);
      const skin=tint(cool,mid,.28+.72*sin(s*PI));
      const shade=tint(tint(skin,red,powHeat),tint(orange,amber,.21+.37*heat),lava);
      const back=tint(tint(edge,0x972d3c,powHeat),orange,lava);
      const cp=add(center(s),n,width*.123*sin(s*PI));
      const ridge=width*(.041+.07*sin(s*PI))*(1.13-s*.53);
      const c=tint(tint(orange,amber,.02+.23*heat+.28*s),gold,lava);
      const borders=[1,-1].map(sign=>{
        const u=sign===1?wl:wr;
        const t=s+(sign===1?ql:qr);
        const lateral=width*u*sign;
        const out=add(add(center(t),side,lateral),n,width*u*(-.21+.11*cos(s*11+turn)+twist*sign));
        const lit=sign===hand?tint(shade,back,.52):tint(shade,coal,.23*(1-lava));
        const outer=v(lamina,out,lit,wind(t),sign===1?0:1,t);
        const inner=add(cp,side,sign*ridge);
        const near=tint(shade,core,.033+.094*heat);
        const fold=v(lamina,inner,near,wind(s),.5-.026*sign,s);
        const thread=v(flow,inner,c,wind(s),.5-sign*.5,s);
        return [outer,fold,thread];
      });
      if(last) {
        quad(lamina,last[0][0],last[0][1],borders[0][1],borders[0][0]);
        quad(lamina,last[1][1],last[1][0],borders[1][0],borders[1][1]);
        quad(flow,last[0][2],last[1][2],borders[1][2],borders[0][2]);
      }
      last=borders;
    }
    const tip=center(1);
    const peak=v(lamina,tip,tint(orange,gold,.09+heat*.74),tipWind,.5,1);
    lamina.index.push(last[0][0],last[0][1],peak,last[1][1],last[1][0],peak);
    flow.index.push(last[0][2],last[1][2],v(flow,tip,gold,tipWind,.5,1));
  }
  // Bezier spines, from the communal crown out to a curled terminal pinna.
  function frond(end,high,bias,roll,pairs,span,heat) {
    const [x,y,z]=end;
    const bearing=Math.atan2(x,z), r=Math.hypot(x,z);
    const dir=point(sin(bearing),0,cos(bearing));
    const cross=point(cos(bearing),0,-sin(bearing));
    const c=(along,h,across)=>add(add(vec(0,h,0),dir,along),cross,across);
    const curve=new THREE.CubicBezierCurve3(c(1.58,0,0),c(r*.114,high*.82,bias*.3),c(r*.684,high,bias),point(x,y,z));
    const joint=t=>{
      const d=curve.getTangentAt(t), p=curve.getPointAt(t);
      const width=cross.clone().addScaledVector(d,-d.dot(cross)).normalize();
      width.applyAxisAngle(d,roll+.165*sin(t*5.2+bias*.22));
      const n=d.clone().cross(width).normalize();
      return {p,d,width,n};
    };
    const wind=t=>.79*pow(t,1.48);
    const path=seq(21,i=>{
      const t=i/20;
      const col=t<.25?tint(coal,plum,t*4):tint(carmine,orange,(t-.25)*(.72+.6*heat));
      return [curve.getPointAt(t),1.068-.891*pow(t,.718),col,wind(t)];
    });
    reed(stalk,path,cross,6);
    const start=.186+rand()*.057;
    for(let i=0;i<pairs;i++) for(const s of [-1,1]) {
      const f=(i+(s===1?.16:.53)+rand()*.076)/pairs;
      const t=start+(.97-start)*f;
      const {p,d,width,n}=joint(t);
      const spread=span*(.55+.61*sin(PI*(f*.97+.11))-.297*f*f)*(.91+.14*rand());
      const a=.345+.53*f+.093*rand();
      const outward=width.clone().multiplyScalar(s*cos(a)).addScaledVector(d,sin(a));
      outward.addScaledVector(n,.093+rand()*.116).normalize();
      const length=max(2.4,spread);
      const wide=min(length*.228,curve.getLength()*.289/pairs)*(1.1-.145*f);
      const warmth=unit(heat*.76+.65*f**3+.082*rand());
      leaflet(p,outward,n,length,wide,warmth,wind(t),.36+.62*t,-s);
    }
    const {p,d,n}=joint(.951);
    leaflet(p,d,n,span*.611,span*.098,heat*.53+.465,wind(.951),1,1,true);
  }
  // Unequal tiers keep the outlines readable from the high side as well.
  frond([-9,31,-61],57,13,-.29,8,15.2,.19);
  frond([-54,51,-31],78,-8,-.86,10,16.35,.52);
  frond([52,47,-28],71,11,.91,9,16.12,.64);
  frond([-64,29,3],56,9,-.73,9,17.64,.31);
  frond([66,19,8],55,-8,.89,9,17.67,.39);
  frond([-39,10,43],43,11,-.54,8,14.68,.17);
  frond([43,10,47],46,-6,.64,8,15.45,.18);
  frond([-8,6,53],32,7,-.097,7,13.96,.23);

  // A pair of still-unrolling croziers. Golden pinnae are packed like scales
  // against the outside of the coil, with open tips lower down the stalk.
  function crozier(x,h,z,R,hand) {
    const center=point(x,h,z);
    const u=point(cos(.19*hand),0,sin(.19*hand));
    const n=u.clone().cross(Y);
    const spiral=t=>{
      const a=t*8.33,r=R*(1-.885*t);
      return add(add(add(center,u,-hand*r*cos(a)),Y,r*sin(a)),n,1.87*t);
    };
    const at=spiral(0);
    const shaft=new THREE.CubicBezierCurve3(point(.59*hand,0,.46),point(-hand*8,h*.33,z*.46),
      add(add(at,Y,h*-.37),u,-hand*1.21),at);
    const motion=t=>.687*t**1.31;
    const mass=R/9.8;
    const stemRows=seq(20,j=>{
      const t=j/19;
      const c=t<.5?tint(coal,carmine,2*t):tint(carmine,red,(t-.5)*2);
      return [shaft.getPointAt(t),mass*(1.51-.39*sin(t*PI)),c,motion(t)];
    });
    const coil=seq(39,j=>{
      const t=(j+1)/39;
      return [spiral(t),mass*(1.53-.771*t),tint(red,amber,t),.687+.312*t];
    });
    const path=[...stemRows,...coil];
    reed(stalk,path,n,9);
    const streak=path.slice(6).map(([p,r,c,w])=>[add(p,n,r*.925),r*.257,tint(red,gold,w**1.55),w]);
    reed(flow,streak,n,5,true);
    for(let j=0;j<5;j++) for(const s of [-1,1]) {
      const t=.365+.122*j+(s===1?.057:0);
      const dir=shaft.getTangentAt(t).addScaledVector(u,s*(.43+.192*sin(t*PI))).addScaledVector(n,s*.29).normalize();
      const len=(14.73-7.41*t+rand()*2)*mass;
      leaflet(shaft.getPointAt(t),dir,n,len,len*.147,.47+.47*t,motion(t),motion(t)+.216,-s,true);
    }
    for(let j=0;j<15;j++) {
      const t=j*.042;
      const out=sub(spiral(t),center).normalize();
      const dir=sub(spiral(t+.015),spiral(t)).normalize().addScaledVector(out,.76-.26*t).normalize();
      const p=add(spiral(t),out,mass*.73);
      leaflet(p,dir,n,(5.15-4.33*t)*mass,(1.41-.93*t)*mass,.72+.396*t,.687+.312*t,.81+.24*t,hand,true);
    }
    const last=spiral(1),axis=sub(last,spiral(.972)).normalize();
    reed(ember,[[add(last,axis,-mass),mass*.77,orange,.982],[last,mass*1.14,amber,.995],
      [add(last,axis,.7*mass),mass*1.08,gold,1],[add(last,axis,1.52*mass),mass*.29,0xfff0b2,1]],n,8,true);
  }
  crozier(-13.6,94.37,3,11.58,-1);
  crozier(17.74,82.36,9.58,8.38,1);
  // New buds emerge between the bases of the radiating petioles.
  for(let j=0;j<13;j++) {
    const a=j*2.4;
    const n=vec(sin(a),0,cos(a)),p=n.clone().multiplyScalar(1.46);
    const d=n.clone().multiplyScalar(.21+.5*rand()).add(Y).normalize();
    leaflet(p,d,n,10.2+9.33*rand(),1.44+1.33*rand(),.34+.22*rand(),0,.19+.097*rand(),j%2?1:-1,true);
  }
  for(const m of [lamina,stalk,flow,ember]) {
    if(!m.p.length) continue;
    const g=new THREE.BufferGeometry();
    for(const [key,arr,size] of [['position',m.p,3],['color',m.c,3],['uv',m.uv,2],['windWeight',m.w,1]]) {
      g.setAttribute(key,new THREE.Float32BufferAttribute(arr,size));
    }
    g.setIndex(m.index);
    g.computeVertexNormals();
    const mesh=new THREE.Mesh(g,new THREE.MeshStandardMaterial(m.options));
    mesh.name=m.options.name;
    root.add(mesh);
  }
  return root;
}
