import * as THREE from 'three';

// 냇가 돌빨래터. The front (+Z) lip of the stone meets the stream.
// Place with 6–8 cm of the base submerged, or directly on a bank.
export const view = [.54, .77, 1];

export function createProp() {
  const root = new THREE.Group();
  root.name = '냇가 돌빨래터';
  const V = THREE.Vector3, C = THREE.Color, {sin, cos, PI} = Math, turn = PI * 2;
  let seed = 83076;
  const rand = () => ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296);
  const tint = (c,s=1) => new C(c).multiplyScalar(s);
  const materials = [];
  function surface(name, roughness, metalness=0, double=false) {
    const p = {p:[], c:[], uv:[], i:[], m:new THREE.MeshStandardMaterial({
      name, roughness, metalness, vertexColors:true, side:double ? THREE.DoubleSide : THREE.FrontSide
    })};
    materials.push(p);
    return p;
  }
  const rock = surface('Hewn blue granite',.81);
  const wet = surface('River polished granite',.38);
  const wood = surface('Split cedar staves',.61);
  const iron = surface('Forged hoop iron',.37,.62);
  const metal = surface('Hammered brass',.35,.65);
  const linen = surface('Striped kingfisher linen',.91,0,true);
  const glaze = surface('Water and lather',.20,.08);
  const wax = surface('Rice soap',.65);
  rock.m.color.set(0xc9d3dc);
  wet.m.color.set(0xb7cbd2);
  glaze.m.color.set(0xc3dedf);
  wood.m.color.set(0xf0e1d1);
  wax.m.color.set(0xefdcad);
  const grass = surface('River lichens',.89);
  function vtx(b,q,c,u=0,v=0) {
    b.p.push(q.x,q.y,q.z); b.c.push(c.r,c.g,c.b); b.uv.push(u,v);
    return b.p.length / 3 - 1;
  }
  function grid(b,n,m,fn,reverse=false) {
    const k=b.p.length/3;
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
      const u=i/n,v=j/m, [p,c]=fn(u,v,i,j);
      vtx(b,p,c,u,v);
      if(i && j) {
        const d=k+j*(n+1)+i, a=d-n-2;
        if(reverse)b.i.push(a,d,a+1,a,d-1,d);
        else b.i.push(a,a+1,d,a,d,d-1);
      }
    }
  }
  function round(b,p,s,color,detail=7) {
    const geo = new THREE.SphereGeometry(1,detail,Math.max(4,Math.floor(detail*.69)));
    const {position,uv}=geo.attributes, base=b.p.length/3;
    for(let i=0;i<position.count;i++) {
      const a = new V().fromBufferAttribute(position,i);
      vtx(b,a.clone().multiply(new V(...s)).add(new V(...p)),tint(color,.89+.13*a.y),uv.getX(i),uv.getY(i));
    }
    for (const i of geo.index.array)b.i.push(i+base);
  }
  function cord(b,path,r,color,n=8,steps=path.length*2) {
    const curve=new THREE.CatmullRomCurve3(path.map(p=>new V(...p)));
    const {normals,binormals}=curve.computeFrenetFrames(steps,false);
    grid(b,n,steps,(u,v,i,j)=>{
      const w=turn*u, a=typeof r==='function'?r(v):r;
      return [curve.getPointAt(v).addScaledVector(normals[j],cos(w)*a).addScaledVector(binormals[j],sin(w)*a),tint(color)];
    });
  }
  function cap(b,pts,c,top) {
    const center=pts.reduce((a,p)=>a.add(p),new V()).multiplyScalar(1/pts.length);
    const k=vtx(b,center,tint(c),.5,.5);
    for(const p of pts) vtx(b,p,tint(c,.97),.5+(p.x-center.x)*.5,.5+(p.z-center.z)*.5);
    for(let i=0;i<pts.length;i++){
      let a=k+i+1,d=k+1+(i+1)%pts.length;
      if(top)b.i.push(k,d,a);else b.i.push(k,a,d);
    }
  }
  // Irregular broad facets. Extra loop at the wet line keeps a hard break in the polish.
  const outline = [[-.84,-.31],[-.77,-.48],[-.60,-.55],[-.28,-.545],[-.05,-.566],
       [.35,-.544],[.61,-.526],[.775,-.424],[.826,-.299],[.84,.035],[.817,.263],
       [.781,.355],[.69,.491],[.57,.514],[.256,.528],[.154,.516],[-.075,.546],
       [-.29,.532],[-.448,.552],[-.702,.506],[-.83,.398],[-.856,.119]];
  const h=.265, count=outline.length;
  const baseRings = [[.91,0],[.97,.027],[.996,.075],[.988,.083],[1,.156],[.988,.221],[.958,.252],[.923,h]];
  const loops=baseRings.map(([s,y],j)=>outline.map(([x,z])=>{
    const r=s+(rand()-.5)*(j===7?.018:.028);
    return new V(x*r, y+(j>0&&j<7?(rand()-.5)*[0,.014,.008,.007,.042,.037,.012][j]:0), z*r);
  }));
  const vals=['#475355','#536467','#5b6d71','#69787c','#848888','#909795','#aab0aa','#acb4ae'];
  for(let i=0;i<count;i++){
    let light=.91+rand()*.16;
    for(const [a,d] of [[0,2],[2,4],[4,5],[5,7]]){
      grid(a===0?wet:rock,1,d-a,(u,v,k,j)=>[loops[j+a][(i+k)%count],tint(vals[a+j],light*(.94+.09*rand()))],true);
    }
  }
  cap(rock,loops[7],0xabb0a8,true);
  cap(rock,loops[0],0x535956,false);
  // Broad burnished wash flutes wear flat at the tips.
  for(let j=0;j<13;j++){
    const z=-.305+j*.056;
    const x=.318+sin(j*1.34)*.003;
    const len=.344+sin(j*.31)*.018;
    const profile=[[-.028,-.001],[-.022,.006],[-.012,.014],[0,.016],[.011,.015],[.019,.011],[.027,-.001]];
    grid(wet,10,profile.length-1,(u,v,i,t)=>{
      const s=([-1,-.98,-.94,-.83,-.52,0,.49,.82,.94,.98,1])[i];
      const w=[.43,.78,.98,1,1,1,1,1,.98,.82,.45][i];
      const d=i===0||i===10?-.002:profile[t][1]*w;
      return [new V(x+len*s,h+d,z+profile[t][0]*w+.003*cos(s*4+j*.6)),tint([0x73817f,0x889590,0xa9b4ac,0xb3bdb3,0xadb7ae,0x909e99,0x798987][t],.99+.035*sin(j))];
    },true);
  }
  // Natural cracks, pale feldspar inclusions and moss cling to the chipped edges.
  for(const pts of [
    [[-.62,.438],[-.594,.397],[-.61,.383],[-.557,.346],[-.552,.318]],
    [[.652,-.435],[.627,-.414],[.633,-.392],[.55,-.358]],
    [[.74,.046],[.708,.062],[.711,.085],[.676,.102]],
    [[.03,.481],[.02,.463],[.037,.454],[.026,.428],[.032,.409]]
  ]) {
    grid(rock,1,pts.length-1,(u,v,i,j)=>[new V(pts[j][0]+(.5-u)*(.006*(1-v)+.0003),h+.0007,pts[j][1]),tint(0x667574)],pts[1][1]<pts[0][1]);
  }
  for(let i=0;i<50;i++){
    const a=rand()*turn, x=.69*cos(a),z=.464*sin(a);
    const k=.004+rand()*.011;
    round(rock,[x,h-.0003,z],[k*1.7,.0018,k*.58],i%3?0x939f99:0xc0c4b7,5);
  }
  for(const [x,y,z,wide] of [[-.722,.227,.455,.095],[-.77,.165,.414,.065],[-.52,.249,.476,.041],
      [.755,.242,-.331,.065],[.72,.196,-.409,.049],[.656,.235,.438,.05],[.51,.051,.509,.04],[-.115,.232,-.505,.08]]){
    for(let i=0;i<9;i++){
      const t=rand()*turn, s=wide*(.16+.33*rand());
      round(grass,[x+cos(t)*wide*.63,y+rand()*.017,z+sin(t)*wide*.39],[s*1.27,s*.72,s],tint(i%3===0?0x96aa4e:0x678847,.74+.52*rand()));
    }
  }

  // Open wooden wash tub. Each tapered stave has a rounded inner and outer lip.
  const cx=-.393,cz=-.085, H=.399, R=.333;
  const polar=(r,y,a)=>new V(cx+r*sin(a), h+y, cz+r*cos(a));
  const staves=19;
  for(let i=0;i<staves;i++) {
    const a0=(i-.5)*turn/staves, inc=turn/staves, end=H+.012*(rand()-.5);
    const shade=.82+rand()*.33;
    const profile=[[.248,0,0x613c2b],[.266,.005,0x86502f],[.273,.017,0xa25d2e],[.286,.107,0xb0703b],
      [.314,.277,0xbf7a3c],[R,end-.013,0xc67e40],[R-.003,end-.004,0xe5a358],
      [R-.01,end,0xf0b872],[R-.026,end,0xe5a455],[R-.031,end-.007,0xbe7139],
      [R-.032,end-.02,0xb06531],[.279,.261,0x94502b],[.242,.036,0x593121]];
    grid(wood,4,profile.length-1,(u,v,k,j)=>{
      const [r,y,c]=profile[j];
      const edge=(k===0||k===4), outer=j<=6;
      return [polar(r+(edge?(outer?-.003:.002):0),y-(j>=6&&j<=9&&edge?.002:0),a0+u*inc),tint(c,shade*(edge?.68:1))];
    });
    for(let k=0;k<5;k++){
      const at=.12+rand()*.74, y0=.024+rand()*.28, span=.025+rand()*.095;
      const width=.001+rand()*.0022;
      grid(wood,1,5,(u,v)=>{
        const y=y0+span*v;
        const r=y<.107?.273+(y-.017)*.013/.09:y<.277?.286+(y-.107)*.028/.17:.314+(y-.277)*.019/(end-.29);
        const a=a0+(at+.015*sin(5*v+i*k)+.02*v)*inc+(u-.5)*width*sin(.02+v*3.1)/r;
        return [polar(r+.00067,y,a),tint(k%3?0x945426:0xde9750,shade)];
      });
    }
  }
  function lathe(b,profile,segments=48) {
    grid(b,segments,profile.length-1,(u,v,i,j)=>[polar(profile[j][0],profile[j][1],turn*u),tint(profile[j][2])]);
  }
  const disc=(r,y)=>Array.from({length:52},(_,i)=>polar(r,y,-turn*i/52));
  cap(wood,disc(.255,0),0x804430,false);
  cap(wood,disc(.25,.04),0x76462d,true);
  for(const [r,y] of [[.286,.059],[.326,.304]]){
    lathe(iron,[[r-.013,y-.022,0x3b342c],[r-.005,y-.022,0x504634],[r-.002,y-.019,0x776451],
      [r+.003,y+.016,0x544e44],[r+.002,y+.02,0x867459],[r-.001,y+.022,0xa59275],[r-.016,y+.022,0x473b2b]]);
    for(let i=0;i<staves;i+=2){
      const a=i*turn/staves;
      round(metal,polar(r+.001,y,a).toArray(),[.0087,.0087,.0087],0xd6a65a,8);
    }
  }
  for(const sign of [-1,1]){
    const x=cx+sign*.328,z=cz;
    for(const s of [-1,1]){
      round(iron,[x-sign*.012,h+.309,z+s*.062],[.017,.026,.023],0x554b3e,9);
      round(metal,[x,h+.309,z+s*.062],[.008,.013,.013],0xc5985e);
    }
    const line=[[x,h+.312,z-.062],[x+sign*.042,h+.298,z-.074],[x+sign*.063,h+.246,z-.052],
      [x+sign*.064,h+.243,z+.05],[x+sign*.042,h+.291,z+.075],[x,h+.312,z+.062]];
    cord(iron,line,.011,0x695e4e);
    cord(wood,[line[2], [x+sign*.063,h+.239,z], line[3]],.016,0xebac63);
  }
  const sy=.336;
  lathe(glaze,[[.294,sy-.01,0x3e9294],[.294,sy+.005,0x6bc3bb],[.273,sy,0x65c3be],[.19,sy,0x449da2],[.106,sy+.003,0x56b5b7],[.025,sy+.002,0x65bdba]]);
  cap(glaze,disc(.026,sy+.002),0x65bdba,true);
  for(let j=0;j<4;j++){
    const r=.085+j*.04,a=.72+1.7*j;
    grid(glaze,15,1,(u,v)=>[polar(r+.004*sin(5*u)+v*.008*sin(u*3.13),sy+.004,a+u*1.67),tint(0xa4ddd0)],true);
  }
  function suds(x,y,z,s,n){
    for(let i=0;i<n;i++){
      const a=rand()*turn, d=rand()**.56*s;
      const r=(.006+.021*rand())*(.69+.43*(1-d/s));
      round(glaze,[x+d*cos(a),y+.003,z+d*.56*sin(a)],[r,r*.93,r],i%3===1?0xe1fcf5:0xf5f8e9,8);
    }
  }
  for(const a of [1.35,1.55,3.55,3.96,5.36,5.67,6])suds(...polar(.237,sy+.003,a).toArray(),.064,11);
  // Linen lies low in the water, folds over the staves and pools on the stone.
  const clothPath=new THREE.CatmullRomCurve3([
    [0,.284,.145],[0,.35,.187],[0,.398,.246],[0,.425,.293],[0,.427,.342],
    [0,.388,.363],[0,.289,.371],[0,.164,.358],[0,.068,.359],
    [0,.026,.389],[0,.019,.459],[0,.016,.508]
  ].map(p=>new V(...p)));
  const clothPoint=(u,v)=>{
    const p=clothPath.getPoint(v);
    const t=clothPath.getTangent(v);
    const a=(u-.5)*(.98+.09*sin(6.3*v))+.095;
    const fold=.011*cos(5.8*PI*u+v*2)+.006*sin(12*PI*u-.7*v)+.01*sin(2*PI*u-.9)+.005*cos(12*v+5*u);
    const r=p.z-t.y*fold+Math.max(0,.32-p.z)*.68*(u-.5)**2;
    return new V(cx+r*sin(a)+.018*v,h+p.y+t.z*fold,cz+r*cos(a)+.01*cos(6*u)*v);
  };
  const stripes=[[0,.043,0x19596b],[.043,.053,0xf3ce80],[.053,.071,0x165669],
    [.071,.08,0x6ac6be],[.08,.804,0x218995],[.804,.815,0xf3da9c],[.815,.834,0x166579],
    [.834,.886,0xffcf72],[.886,.904,0x166174],[.904,.916,0xf9e2b4],[.916,.983,0x1b8390],[.983,1,0x13546a]];
  for(const [lo,hi,c] of stripes)grid(linen,26,Math.ceil((hi-lo)*33),(u,v)=>{
    const s=lo+(hi-lo)*v;
    const k=.92+.104*cos(u*17+s*1.9)+.038*sin(u*41-s)+.14*s;
    return [clothPoint(u,s),tint((u>.043&&u<.093||u>.907&&u<.957)&&s<.804?0x67bdb4:c,k*(u<.04||u>.96?.78:1))];
  },true);
  for(const u of [0,1]){
    cord(linen,Array.from({length:23},(_,i)=>clothPoint(u,i/22).toArray()),.0028,0x64b7ad,5,40);
  }
  for(let i=0;i<18;i++){
    const p=clothPoint((i+.5)/18,1);
    cord(linen,[p.toArray(),[p.x+.002,p.y-.003,p.z+.009],[p.x-.001,p.y-.008,p.z+.017+rand()*.007]],.0026,i%3?0xe2c997:0x368f8e,5,3);
  }
  suds(-.174,h,.361,.062,15);
  suds(-.577,h,.209,.05,9);

  // A fulling paddle, carved from one piece. The blade lies across the flutes.
  const paddle=(x,y,z)=>new V(.304+cos(.34)*x-sin(.34)*z,h+.043+y,.024+sin(.34)*x+cos(.34)*z);
  const shaft=[[-.385,.024,.017],[-.38,.033,.024],[-.364,.035,.025],[-.348,.025,.019],
    [-.31,.022,.016],[-.2,.021,.017],[-.152,.029,.021],[-.125,.048,.024],[-.098,.064,.025],
    [-.067,.069,.026],[.27,.081,.026],[.305,.08,.026],[.318,.075,.023],[.325,.063,.017]];
  const paddleRing=(w,d)=>[[-.84*w,d],[.84*w,d],[w,.63*d],[w,-.62*d],[.84*w,-d],[-.84*w,-d],[-w,-.64*d],[-w,.67*d]];
  const plankColors=[0xe5a557,0xffc276,0xcc813f,0xb06532,0x87502d,0x8f522f,0xb6713a,0xdb914b];
  for(let i=0;i<8;i++){
    grid(wood,1,shaft.length-1,(u,v,k,j)=>{
      const [z,w,d]=shaft[j], [x,y]=paddleRing(w,d)[(i+k)%8];
      return [paddle(x,y,z),tint(plankColors[i],.97+.08*sin(7*v)+.05*k)];
    },true);
  }
  for(const j of [0,shaft.length-1]){
    const [z,w,d]=shaft[j], ring=paddleRing(w,d);
    const base=vtx(wood,paddle(0,0,z),tint(0xcb7943),.5,.5);
    for(const [x,y] of ring)vtx(wood,paddle(x,y,z),tint(0xd88d48),.5+x*4,.5+y*13);
    for(let k=0;k<8;k++) {
      const i=base+k+1,o=base+1+(k+1)%8;
      if(j===0)wood.i.push(base,i,o);else wood.i.push(base,o,i);
    }
  }
  for(let i=0;i<7;i++){
    const x=(i-3)*.014;
    const a=-.044+.13*rand(), l=.19+.06*rand();
    grid(wood,1,10,(u,v)=>[paddle(x+.002*sin(8*v+i*3)+(u-.5)*.002*sin(v*3.13),.0262,a+l*v),tint(i%2?0xcf8746:0xf7bb69)],true);
  }
  for(const z of [-.341,-.33,-.181,-.17]){
    grid(metal,12,1,(u,v)=>[paddle(.029*cos(u*turn),.021*sin(u*turn),z+.007*v),tint(0xe1ac5c)]);
  }
  for(const z of [-.319,-.307,-.295,-.283,-.271,-.259,-.247,-.235,-.223,-.211,-.199]){
    grid(wood,12,2,(u,v)=>[paddle((.026+.002*sin(v*PI))*cos(u*turn),(.019+.002*sin(v*PI))*sin(u*turn),z+.013*v+.003*cos(u*turn)),tint(0x82442a,.85+sin(v*PI)*.26)]);
  }
  // A cake of soap with softened corners.
  const soapPoint=(a,r,y)=>{
    const f=x=>Math.sign(x)*Math.pow(Math.abs(x),.46);
    const x=.086*r*f(sin(a)),z=.058*r*f(cos(a));
    return new V(.548+.965*x-.26*z,h+.016+y,-.247+.26*x+.965*z);
  };
  const cake=[[.83,0],[.96,.005],[1,.013],[1,.041],[.95,.052],[.84,.058],[.63,.06],[.06,.061]];
  grid(wax,20,cake.length-1,(u,v,i,j)=>[soapPoint(u*turn,...cake[j]),tint(0xffe6a0,.72+.33*v)]);
  cap(wax,Array.from({length:20},(_,i)=>soapPoint(-turn*i/20,.07,.061)),0xffebb6,true);
  suds(.574,h+.017,-.174,.071,17);
  suds(.644,h+.014,-.234,.039,8);
  for(const b of materials){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
    g.setIndex(b.i); g.computeVertexNormals();
    const mesh=new THREE.Mesh(g,b.m); mesh.name=b.m.name; root.add(mesh);
  }
  return root;
}
