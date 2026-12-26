import * as THREE from 'three';

// Freestanding bank section, approximately 4 x 2 m. Sink the toe into the bed.
export const view = [.39,.365,1];

export function createProp(){
  const root = new THREE.Group();
  root.name = '침식된 흙둑';
  let seed = 728457;
  const rnd = ()=> (seed = Math.imul(1664525,seed) + 1013904223 >>> 0)/4294967296;
  const {cos,sin,PI,pow,abs,exp} = Math, TAU=PI*2;
  const V=THREE.Vector3, C=THREE.Color;
  function batch(name,roughness,double=false){
    const xyz=[],rgb=[],idx=[];
    return {
      pt(p,c){xyz.push(p.x,p.y,p.z); rgb.push(c.r,c.g,c.b); return xyz.length/3-1},
      tri(a,b,c){idx.push(a,b,c)},
      bridge(a,b){
        for(let i=0;i<a.length;i++){
          const n=(i+1)%a.length;
          idx.push(a[i],a[n],b[n],a[i],b[n],b[i]);
        }
      },
      finish(){
        const g=new THREE.BufferGeometry();
        g.setIndex(idx);
        g.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
        g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
        g.computeVertexNormals();
        const mesh = new THREE.Mesh(g,new THREE.MeshStandardMaterial({
          name,roughness,vertexColors:true,side:double?THREE.DoubleSide:THREE.FrontSide
        }));
        mesh.name=name;
        root.add(mesh);
      }
    }
  }
  const bank=batch('Turf, dark humus and exposed alluvial clay',.96),
        wood=batch('Weathered root bark and pale root tips',.88),
        gravel=batch('Water worn shale and ochre gravel',.8),
        sedge=batch('Fresh sedge and meadow leaves',.84,true);

  // The same contour function places the exposed roots, stones and plants.
  // Positive offsets push a stratum out along the local horizontal normal.
  const courses=[
    [0,-.13,0x553633],[0,.02,0x5e3c34],[.038,.111,0x714931],
    [.107,.125,0x926049],[.185,.055,0xa66e4b],[.244,-.004,0xad724e],
    [.26,-.038,0x704732],[.293,-.06,0x835135],[.334,-.067,0xb77b51],
    [.435,-.071,0xc78a5a],[.51,-.095,0xb47146],[.535,-.11,0x995c3c],
    [.55,-.147,0x734131],[.58,-.159,0x8e5134],[.63,-.148,0xb77750],
    [.719,-.139,0xbb7950],[.77,-.133,0x865238],[.806,-.12,0x503127],
    [.827,-.04,0x553327],[.851,.009,0x794834],[.894,.024,0x916140],
    [.904,.038,0x3a572a],[.939,.06,0x55782e],[.968,.056,0x799d36],
    [.997,.018,0x94b549],[1.008,-.055,0x83aa42]
  ];
  function contour(t,i,r=1){
    const a=sin(t),b=cos(t),d=pow(pow(a,4)+pow(b,4),-.25);
    const nx=a*a*a/(Math.hypot(a*a*a,b*b*b)||1),
          nz=b*b*b/(Math.hypot(a*a*a,b*b*b)||1);
    const [s,offset]=courses[i];
    const swale=exp(-pow((a+.11)*4.7,2))*Math.max(0,b);
    const edge=.063*sin(6*t+.3)+.036*sin(13*t+2)+.021*sin(21*t+.5);
    const grooves=(.041*sin(17*t+1.4*s)+.025*cos(26*t-2*s)+.014*sin(41*t+4*s));
    const carve=sin(PI*s);
    const shift=offset+edge+.013*sin(9*t+12*s)+
      (.24+.83*carve)*grooves-swale*(.11+.2*carve)+.048*cos(5*t-7*s);
    const x=r*(1.83*a*d+nx*shift+.07*cos(4*t+s)+.044*s);
    const z=r*(.791*b*d+nz*shift+.075*sin(3*a+.4)-.066*a);
    const h=1.21-.117*x+.089*sin(x*3+.55*z)+.032*cos(z*4.2+5*x)+.06*z-.065*swale*r;
    const fold=.047*sin(6*t+s*4)+.029*cos(9*t-6*s)+.017*sin(18*t+s*8);
    const fringe=(.48+.52*cos(15*t+sin(5*t)))*(.065+.032*sin(8*t));
    const y=s*h + r*(carve*fold + (i>=17&&i<=24 ? (.013*sin(25*t)-fringe)*(.97-.25*abs(21-i)):0));
    return new V(x,y,z);
  }
  function attach(t,level){
    const i=Math.floor(level);
    return contour(t,i).lerp(contour(t,i+1),level-i);
  }
  const N=112;
  let prev;
  const center=bank.pt(new V(0,0,0),new C(0x5a382e));
  function addCourse(i,r=1){
    const row=[];
    for(let k=0;k<N;k++){
      const t=TAU*k/N,p=contour(t,i,r);
      const col=new C(courses[i][2]);
      if(i===25){
        const light=.46+.2*sin(3*p.x+5*p.z)+.28*cos(6*p.x-2*p.z);
        col.lerp(new C(0x447b36),light).lerp(new C(0xabc050),.22+.21*sin(9*p.z-5*p.x));
      }
      col.multiplyScalar(.89+r*(.11*sin(5*t+3*p.y)+.078*sin(14*t+2*p.y)+.061*cos(22*t-3*p.y))+.08*rnd());
      row.push(bank.pt(p,col));
    }
    if(prev) bank.bridge(prev,row);
    else for(let j=0;j<N;j++)bank.tri(center,row[(j+1)%N],row[j]);
    prev=row;
  }
  courses.forEach((_,i)=>addCourse(i));
  for(const r of [.84,.64,.43,.23,.085])addCourse(25,r);
  const crown=bank.pt(contour(0,25,0),new C(0x95b547));
  for(let j=0;j<N;j++)bank.tri(crown,prev[j],prev[(j+1)%N]);

  function rootlet(path,radius,steps,sides,base,tip){
    const spline=new THREE.CatmullRomCurve3(path);
    let row,side=new V(1,0,0);
    if(abs(spline.getTangent(0).x)>.92)side.set(0,0,1);
    for(let k=0;k<=steps;k++){
      const u=k/steps,axis=spline.getTangent(u),p=spline.getPoint(u);
      side.addScaledVector(axis,-side.dot(axis)).normalize();
      const cross=side.clone().cross(axis);
      const thick=radius*pow(1-u*.984,.72)*(1+.095*sin(u*16));
      const next=[];
      for(let j=0;j<sides;j++){
        const a=TAU*j/sides;
        const col=new C(base).lerp(new C(tip),u*.84).multiplyScalar(.88+.23*cos(a*.99));
        next.push(wood.pt(p.clone().addScaledVector(side,cos(a)*thick)
          .addScaledVector(cross,sin(a)*thick),col));
      }
      if(row)wood.bridge(row,next);
      row=next;
    }
    for(let k=1;k+1<sides;k++)wood.tri(row[0],row[k+1],row[k]);
  }
  function taproot(t,size,drift){
    const z=cos(t)>0?1:-1;
    const start=contour(t,20),loc=(x,y,d)=>start.clone().add(new V(x*size,y*size,d*z*size));
    const path=[loc(-.06,.008,-.1),loc(-.015,-.085,.006),loc(.08*drift,-.145,.015),
      loc(.16*drift,-.285,-.008),loc(.13*drift,-.425,-.045),
      loc(.195*drift,-.52,-.071),loc(.23*drift,-.665,-.065)];
    rootlet(path,.039*size,17,7,0x65402b,0xd7954b);
    rootlet([path[2],loc(-.06*drift,-.206,.009),loc(-.105*drift,-.308,-.025),
      loc(-.194*drift,-.374,-.014),loc(-.20*drift,-.489,-.041)],.021*size,10,6,0x71462c,0xd09958);
    rootlet([path[4],loc(.073*drift,-.488,-.05),loc(.033*drift,-.61,-.039)],.011*size,7,5,0x895633,0xd0a161);
  }
  for(const [t,s,d] of [[-.99,.58,-1],[-.665,1.13,1],[-.604,.57,1],[-.3,.58,-1],[.074,.95,-1],[.37,.46,1],[.645,.84,-1],[.71,.42,1],[2.4,.8,-1],[2.95,.53,1],[3.54,1.12,-1],[3.94,.7,1]])taproot(t,s,d);

  const rock=new THREE.IcosahedronGeometry(1,1).attributes.position;
  const rockColors=[0x8c7765,0xa38a6f,0xb68d62,0x876350,0x72645c,0xbd916e,0xc2a488];
  function stone(p,size){
    const color=new C(rockColors[Math.floor(rnd()*rockColors.length)]);
    const shape=new V(size,(.37+.36*rnd())*size,(.59+.29*rnd())*size);
    const rot=new THREE.Euler(.2*rnd(),rnd()*PI,(rnd()-.5)*.89);
    const corners=new Map(),phase=6*rnd();
    let ids=[];
    for(let j=0;j<rock.count;j++){
      const q=new V().fromBufferAttribute(rock,j),key=[q.x,q.y,q.z].join(',');
      if(!corners.has(key)){
        q.multiplyScalar(1+.13*sin(q.x*3+q.y*6+q.z*4+phase));
        const c=color.clone().multiplyScalar(.84+.25*q.y+.06*sin(q.z*6+phase));
        q.multiply(shape).applyEuler(rot).add(p);
        q.y=Math.max(.004,q.y);
        corners.set(key,gravel.pt(q,c));
      }
      ids.push(corners.get(key));
      if(ids.length===3){gravel.tri(...ids);ids=[]}
    }
  }
  for(const [t,level,size] of [[-.84,4,.165],[-.49,8,.115],[-.43,9,.082],[-.185,3,.225],
    [.236,14,.117],[.565,4,.193],[.81,3,.155],[1.38,9,.145],[2.74,4,.18],[3.11,9,.17],[3.76,4,.225],[4.1,15,.14]]){
    stone(attach(t,level),size);
    for(let k=0;k<4;k++){
      const adj=t+(rnd()-.5)*.32;
      stone(attach(adj,Math.max(2.75,level+5*rnd()-2.7)),size*(.15+.34*rnd()));
    }
  }
  for(let j=0;j<45;j++){
    const t=rnd()*TAU;
    stone(attach(t,2.8+14*rnd()),.024+.033*rnd());
  }
  function tuft(p,size,n,wide){
    const start=rnd()*TAU;
    const low=new C(wide?0x32632b:0x517e2c),high=new C(wide?0x8fbd3f:0xd5d94b);
    for(let j=0;j<n;j++){
      const angle=start+j*2.4+.55*rnd(),az=new V(sin(angle),0,cos(angle));
      const left=new V(cos(angle),0,-sin(angle));
      const u=j/n,hh=size*(1-u*.52)*(.86+.31*rnd()),out=size*(.18+.71*u);
      const width=size*(wide?.148:.061)*(.65+rnd()*.63);
      const v=.66+.52*rnd();
      let last;
      for(let i=0;i<5;i++){
        const t=i/4,w=width*(wide?[.19,.86,1,.63,.018]:[.67,1,.81,.43,.016])[i];
        const mid=p.clone().addScaledVector(az,out*(.1+.9*t*t));
        mid.y+=hh*(t+(wide?.42:.26)*sin(PI*t))-.034;
        const c=low.clone().lerp(high,Math.pow(t,1.12)).multiplyScalar(v);
        const curr=[sedge.pt(mid.clone().addScaledVector(left,w),c),sedge.pt(mid.clone().addScaledVector(left,-w),c.clone().multiplyScalar(.91))];
        if(last){sedge.tri(last[0],last[1],curr[0]);sedge.tri(curr[0],last[1],curr[1])}
        last=curr;
      }
    }
  }
  for(const [t,r,s] of [[-.73,.85,.31],[-.64,.83,.23],[-1.12,.8,.26],[-1.54,.89,.17],
    [-.24,.76,.19],[.17,.86,.25],[.49,.77,.23],[.92,.69,.34],[1.14,.81,.22],
    [1.76,.9,.24],[2.48,.78,.295],[2.61,.67,.22],[3.17,.85,.24],[3.66,.77,.29],[4.1,.66,.34],
    [4.69,.35,.15],[2.51,.36,.175]]){
    tuft(contour(t,25,r),s,12,false);
    tuft(contour(t+.086,25,r+.053),s*.6,7,true);
  }
  for(let k=0;k<53;k++)tuft(contour(rnd()*TAU,25,.38+.6*rnd()),.065+.09*rnd(),4,false);
  // Little fans of folded blades follow the collapsing sod over the edge.
  for(const t of [-.91,-.69,-.59,-.24,.045,.36,.43,.59,.97,1.3,2.7,2.82,3.4,3.92,4.46,5.16]){
    const dir=contour(t,23).sub(contour(t,23,.95));dir.y=0;dir.normalize();
    const side=new V(dir.z,0,-dir.x);
    for(let k=-3;k<=3;k++){
      const p=contour(t+.015*k,24);
      const h=.088+rnd()*.118,d=.064+rnd()*.05,a=.022*rnd()+.013;
      let last;
      for(let l=0;l<=4;l++){
        const s=l*.25,q=p.clone().addScaledVector(dir,d*(1.23*sin(1.85*s)-.19)).addScaledVector(side,.018*s*k);
        q.y+=.047*sin(PI*s)-h*s*s-.022;
        const w=a*(.04+sin((s*.81+.19)*PI));
        const c=new C(0xa8bf42).lerp(new C(0x537e2a),s).multiplyScalar(.74+rnd()*.27);
        const pair=[sedge.pt(q.clone().addScaledVector(side,-w),c),sedge.pt(q.clone().addScaledVector(side,w),c)];
        if(last){sedge.tri(last[0],last[1],pair[0]);sedge.tri(pair[0],last[1],pair[1])}
        last=pair;
      }
    }
  }
  bank.finish(); wood.finish(); gravel.finish(); sedge.finish();
  return root;
}
