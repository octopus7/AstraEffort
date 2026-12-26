import * as THREE from 'three';

// 잿더미와 탄 들보 • Local Y=0 is the natural lower rim of the ash drift.
// A hewn beam has fallen across the drift, leaving one fractured end exposed.
export const view=[-.43,.677,1];
export function createProp(){
  const prop=new THREE.Group();prop.name='잿더미와 탄 들보';
  let seed=129457;
  const rnd=()=>(seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296;
  const r=(a,b)=>a+(b-a)*rnd(),choose=a=>a[Math.floor(a.length*rnd())];
  const V=(x,y,z)=>new THREE.Vector3(x,y,z),C=h=>new THREE.Color(h);
  const {cos,sin,exp,pow,atan2}=Math, tau=Math.PI*2;
  const up=V(0,1,0),tint=(c,s)=>c.clone().multiplyScalar(s);
  const sat=x=>Math.max(0,Math.min(1,x));
  const batch=()=>({xyz:[],norm:[],rgb:[],uv:[]});
  const ash=batch(),wood=batch(),heat=batch(),iron=batch();
  function tri(g,a,b,c,ca,cb=ca,cc=ca,out=null,normals=null){
    const n=b.clone().sub(a).cross(c.clone().sub(a));
    if(n.lengthSq()<1e-20)return;
    n.normalize();
    const flip=out&&out.dot(n)<0;
    if(flip)n.negate();
    const v=[a,b,c],h=[ca,cb,cc];
    const x=Math.abs(n.x),y=Math.abs(n.y),z=Math.abs(n.z);
    for(const i of flip?[0,2,1]:[0,1,2]){
      const p=v[i],col=h[i],normal=normals?normals[i].clone().lerp(n,.24).normalize():n;
      g.xyz.push(p.x,p.y,p.z);g.norm.push(normal.x,normal.y,normal.z);
      g.rgb.push(col.r,col.g,col.b);g.uv.push((x>y&&x>z?p.z:p.x)*.4+.5,(y>=z&&y>=x?p.z:p.y)*.4+.5);
    }
  }
  function quad(g,a,b,c,d,ca,cb=ca,cc=ca,cd=ca,out=null){
    tri(g,a,b,c,ca,cb,cc,out);
    tri(g,a,c,d,ca,cc,cd,out);
  }
  function finish(g,name,params){
    const geo=new THREE.BufferGeometry();
    for(const [k,d,n] of [['position',g.xyz,3],['normal',g.norm,3],['uv',g.uv,2],['color',g.rgb,3]])
      geo.setAttribute(k,new THREE.Float32BufferAttribute(d,n));
    const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({name,vertexColors:true,...params}));
    m.name=name;prop.add(m);
  }

  // An uneven bank of fine ash, with several small secondary folds.
  const boundary=a=>1+.068*sin(3*a)+.097*cos(5*a+.4)+.076*cos(8*a+2)+.045*sin(15*a)+.018*sin(32*a);
  const cx=.042,cz=.035,rx=1.034,rz=.668;
  const radius=(x,z)=>{
    const u=(x-cx)/rx,v=(z-cz)/rz;
    return Math.hypot(u,v)/boundary(atan2(v,u));
  };
  const spot=(x,z,s,t)=>exp(-x*x/(s*s)-z*z/(t*t));
  function depth(x,z){
    const rho=radius(x,z);
    const h=.118+.216*spot(x-.32,z+.014,.47,.41)
      +.094*spot(x+.33,z-.21,.25,.18)+.062*spot(x+.15,z+.19,.35,.18)
      +.135*spot(x-.45,z-.25,.22,.13);
    const ripple=.017*sin(11*x+17*z+sin(16*x))+.009*cos(28*x-15*z)+.008*sin(32*z+23*x);
    return (h+ripple)*pow(sat(1-rho*rho),1.32);
  }
  const normal=(x,z)=>V(depth(x-.019,z)-depth(x+.019,z),.038,depth(x,z-.019)-depth(x,z+.019)).normalize();
  function powderColor(x,z){
    const t=radius(x,z),patch=.13*cos(21*x-7*z)+.07*sin(31*z+3*x)+.09*cos(11*x+19*z);
    const hue=C('#696361').lerp(C('#a9a7a1'),sat(depth(x,z)*3.54+patch));
    hue.lerp(C('#50484b'),sat(.94-3.26*Math.abs(z)));
    hue.lerp(C('#403638'),.86*spot(x+.51,z-.222,.32,.17)+.46*spot(x-.41,z-.34,.2,.16));
    hue.multiplyScalar(.98+patch-.14*t);
    return hue;
  }
  const rings=[],steps=17,sides=80;
  for(let j=0;j<=steps;j++){
    const loop=[];
    for(let i=0;i<sides;i++){
      const a=tau*(i+(j===0?0:r(-.21,.21)))/sides;
      const d=(j===0||j===steps?j:j+r(-.32,.32))/steps*boundary(a);
      const x=cx+rx*d*cos(a),z=cz+rz*d*sin(a);
      const p=V(x,j===steps?0:depth(x,z),z);
      loop.push({p,c:tint(powderColor(x,z),r(.905,1.05)),n:normal(x,z)});
    }
    rings.push(loop);
  }
  const bank=(a,b,c)=>tri(ash,a.p,b.p,c.p,a.c,b.c,c.c,up,[a.n,b.n,c.n]);
  for(let j=0;j<steps;j++)for(let i=0;i<sides;i++){
    const k=(i+1)%sides;
    bank(rings[j][i],rings[j+1][i],rings[j+1][k]);
    if(j)bank(rings[j][i],rings[j+1][k],rings[j][k]);
    if(j===steps-1)tri(ash,V(cx,0,cz),rings[j+1][i].p,rings[j+1][k].p,C('#665d5a'));
  }

  // Raking tilt and roll are from the support beneath the beam.
  const rotation=new THREE.Quaternion().setFromEuler(new THREE.Euler(-.098,.065,.169,'ZYX'));
  const direction=(x,y,z)=>V(x,y,z).applyQuaternion(rotation);
  const origin=V(-.046,.304,-.041);
  const B=(x,y,z)=>direction(x,y,z).add(origin);
  const faces=[[1,0],[0,1],[-1,0],[0,-1]];
  function surface(f,x,t,h=0){
    const skew=sat((x+.878)*15)*sat((.569-x)*16);
    x+=skew*(.018*sin(47*t+4*x+f)+.006*sin(97*t-13*x)+.004*cos(19*x));
    t+=(1-t*t/.01346)*(.012*sin(7*x+14*t)+.006*sin(19*x+11*t+f)+.003*cos(42*x-7*t));
    const [y,z]=faces[f],w=.116+h;
    return B(x,y*w+z*t,z*w-y*t);
  }
  const N=f=>direction(0,...faces[f]);
  const bodyColor=x=>C('#291e20').lerp(C('#613724'),sat((x-.182)*2.5));
  const ends=[[-.108,-.116],[.108,-.116],[.116,-.108],[.116,.108],[.108,.116],[-.108,.116],[-.116,.108],[-.116,-.108]];
  const lengths=[-.9,-.878,-.75,-.4,-.12,.21,.45,.572];
  const core=lengths.map((x,j)=>ends.map(([y,z])=>B(x,y*(j===0?.93:1),z*(j===0?.93:1))));
  for(let i=0;i<8;i++){
    const k=(i+1)%8;
    for(let j=0;j<lengths.length-1;j++){
      const a=core[j],b=core[j+1],c=bodyColor(lengths[j]),d=bodyColor(lengths[j+1]);
      quad(wood,a[i],a[k],b[k],b[i],c,c,d,d,direction(0,...ends[i]));
    }
    tri(wood,B(-.9,0,0),core[0][i],core[0][k],C('#302c30'),C('#494141'),C('#303034'),direction(-1,0,0));
    tri(wood,B(.572,0,0),core.at(-1)[i],core.at(-1)[k],C('#68432d'),C('#462419'),C('#523223'),direction(1,0,0));
  }
  // A matrix of scales lifts from the core. Courses break across the grain at
  // unequal lengths, while the long splits follow the fibres.
  const coals=['#28242a','#382f2f','#282629','#3b3637','#252225','#372d28','#211f24'];
  function plate(f,x0,x1,w0,w1) {
    const middle=(x0+x1)/2,wide=w1-w0;
    const brown=sat((middle-.15)/.48);
    const base=C(choose(coals)).lerp(C(choose(['#805237','#854828','#77432d'])),brown*.86);
    if(f===0)base.lerp(C('#7e7369'),sat(.075+.165*sin(10*middle+61*w0)+r(-.09,.14)));
    const inner=tint(base,.28),side=tint(base,.64),sun=tint(base,1.08);
    const cut=r(.003,.013),v=r(.003,.009),l=x0+v*.3,h=x1-v*.34;
    const edge=(u,w)=>w+.0021*sin(13*u+14*w);
    const plan=[[l+cut,w0],[h-cut,w0],[h,w0+cut*.52],[h-.002,w1-.005],
      [h-cut*.57,w1],[l+.009,w1],[l,w1-.006],[l-.002,w0+.006]];
    const rise=r(.0045,.0105);
    const low=[],flank=[],top=[];
    for(let i=0;i<8;i++){
      const [x,w]=plan[i],a=(x-middle)*.93+middle,b=(w-(w1+w0)*.5)*.82+(w1+w0)*.5;
      const height=rise*(.93+.14*sin(x*16+w*72));
      low.push(surface(f,x,edge(x,w),-.0016));
      flank.push(surface(f,x,edge(x,w),height*.68));
      top.push(surface(f,a,edge(a,b),height));
    }
    const mid=surface(f,middle,(w1+w0)*.5,rise*1.23);
    for(let i=0;i<8;i++){
      const k=(i+1)%8;
      const out=top[k].clone().lerp(top[i],.5).sub(mid);
      quad(wood,low[i],low[k],flank[k],flank[i],inner,inner,side,side,out);
      quad(wood,flank[i],flank[k],top[k],top[i],side,side,sun,base,N(f));
      tri(wood,top[i],top[k],mid,base,tint(base,.86),tint(base,1.13),N(f));
    }
    // Short fissure running part way into a plate.
    for(let j=0;j<3;j++){
      const t=(j+.56+r(-.2,.2))/3;
      const line=(s,w)=>top[7].clone().lerp(top[6],w).lerp(top[2].clone().lerp(top[3],w),s);
      const q=r(.08,.45),end=r(.53,.97),s=(q+end)*.5;
      const a=line(q,t),p=line(s,t+r(-.06,.06)),c=line(end,t),d=line(s,t+.098);
      for(const v of [a,p,c,d])v.addScaledVector(N(f),rise*.324);
      const color=j===1?tint(base,1.56):tint(base,.33);
      tri(wood,a,p,d,base,color,color,N(f));
      tri(wood,p,c,d,color,base,color,N(f));
    }
    if(middle<-.19 && middle>-.88 && rnd()<(f===1?.84:.54)){
      const a=surface(f,x0+.005,w1+.001,.004),b=surface(f,x1-.01,w1+.001,.004);
      const p=surface(f,middle,w1+.006,.008);
      tri(heat,a,p,b,C('#c42b0c'),C('#ff9d22'),C('#ad260a'),N(f));
      const c=surface(f,middle,w1-.003,.008);
      tri(heat,a,b,c,C('#b04217'),C('#a93716'),C('#ffba40'),N(f));
    }
  }
  for(let f=0;f<4;f++){
    const rows=f===2?5:7;
    const bounds=[-.115,-.094,-.052,-.026,.018,.043,.088,.115];
    for(let j=0;j<rows;j++){
      const w0=(f===2?-.115+.23*j/rows:bounds[j])+.001,w1=(f===2?-.115+.23*(j+1)/rows:bounds[j+1])-.001;
      let x=-.878;
      while(x<.56){
        let end=x+r(.059,.237)*(x<-.3?.77:1.64);
        if(end>.501)end=.569;
        plate(f,x,end,w0,w1);x=end;
      }
    }
  }

  // The outer burnt rind peels back from a fanned set of torn, unpainted fibres.
  const splitV=[-.115,-.074,-.015,.019,.076,.115],splitW=[-.115,-.066,-.002,.068,.115];
  const fracture=[[.723,.667,.798,.718],[.817,.705,.737,.854],[.689,.782,.873,.751],
    [.724,.914,.826,.745],[.793,.734,.695,.833]];
  for(let k=0;k<5;k++)for(let j=0;j<4;j++){
    const y0=splitV[k]+.001,y1=splitV[k+1]-.001,z0=splitW[j]+.001,z1=splitW[j+1]-.001;
    const ends=[[y0,z0],[y1,z0],[y1,z1],[y0,z1]];
    const tip=fracture[k][j],base=C(choose(['#784327','#8c4e2b','#70432b','#995831']));
    const raw=C(choose(['#a06537','#a26739','#b77d43','#8c592e']));
    const lean=r(-.024,.024),drift=r(-.021,.021);
    const a=ends.map(([y,z])=>B(.52,y,z));
    const b=ends.map(([y,z],i)=>B(.592+r(-.004,.02),y*1.023,z*1.02));
    const c=ends.map(([y,z],i)=>B(tip+r(-.072,.009),y*1.15+lean,z*1.10+drift));
    const p=B(tip+r(.012,.068),(y0+y1)*.552+lean,(z0+z1)*.55+drift);
    for(let i=0;i<4;i++){
      const l=(i+1)%4;
      const outer=(i===0&&j===0)||(i===1&&k===4)||(i===2&&j===3)||(i===3&&k===0);
      const side=direction(0,...[[0,-1],[1,0],[0,1],[-1,0]][i]);
      const shade=tint(base,outer?.65:.42),brink=outer?tint(base,.89):raw;
      quad(wood,a[i],a[l],b[l],b[i],shade,shade,base,shade,side);
      quad(wood,b[i],b[l],c[l],c[i],shade,base,brink,raw,side);
      tri(wood,c[i],c[l],p,brink,raw,tint(raw,.83),direction(1,0,0));
      if(outer) {
        // Thin patches of the charred exterior survive on the split faces.
        const flare=.29+.55*(.5+.5*sin(15*k+27*j+4.8*i));
        const char=C('#392420').lerp(C('#73422b'),.32+.26*cos(7*i+3*j+4*k));
        const rootA=a[i].clone().addScaledVector(side,.009);
        const rootB=a[l].clone().addScaledVector(side,.008);
        const jointA=b[i].clone().addScaledVector(side,.003);
        const jointB=b[l].clone().addScaledVector(side,.003);
        const pointA=jointA.clone().lerp(c[i],flare).addScaledVector(side,.001);
        const pointB=jointB.clone().lerp(c[l],flare*.32).addScaledVector(side,.001);
        const pointC=pointA.clone().lerp(pointB,.7).addScaledVector(side,.002);
        pointC.addScaledVector(direction(1,0,0),.024);
        quad(wood,rootA,rootB,jointB,jointA,shade,char,tint(char,.85),char,side);
        quad(wood,jointA,jointB,pointB,pointC,char,tint(char,.85),base,tint(brink,.89),side);
        tri(wood,jointA,pointC,pointA,char,brink,base,side);
        tri(wood,rootA,jointA,pointA,tint(char,.62),tint(char,.43),shade,side);
        const u=b[i].clone().lerp(b[l],.44).addScaledVector(side,.002);
        const v=c[i].clone().lerp(c[l],.53).addScaledVector(side,.002);
        const w=b[i].clone().lerp(b[l],.56).addScaledVector(side,.003);
        tri(wood,u,v,w,tint(shade,.6),base,shade,side);
      }
    }
  }
  // The blunt end retains dark, broken arcs of end grain.
  for(let k=1;k<6;k++) {
    const rad=.019*k;
    for(let i=0;i<18;i++){
      const p=(t,v)=>B(-.9008,(rad+v)*cos(t)+.003*sin(5*t),.91*(rad+v)*sin(t));
      if(rnd()<.21)continue;
      const a=tau*i/18,b=tau*(i+1)/18,c=C(k%2?'#52484a':'#211f24');
      quad(wood,p(a,0),p(b,0),p(b,.002),p(a,.004),c,c,c,c,direction(-1,0,0));
    }
  }

  // Hand-forged square nails remaining in the top face.
  for(const [x,z,high] of [[-.407,.015,.016],[.263,-.035,.044]]){
    const ring=(w,y,off)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>B(x+u*w+off,y,z+v*w));
    const rust=C('#73402c'),steel=C('#484041'),shine=C('#756664');
    const y=.13+high;
    const rings=[ring(.005,.119,0),ring(.004,y-.006,high*.32),ring(.015,y-.006,high*.32),
      ring(.016,y,high*.32),ring(.012,y+.004,high*.32)];
    const cols=[rust,steel,steel,rust,shine];
    for(let k=0;k<4;k++)for(let i=0;i<4;i++){
      const j=(i+1)%4,o=rings[k],p=rings[k+1];
      quad(iron,o[i],o[j],p[j],p[i],cols[k],cols[k],cols[k+1],cols[k+1],k===1?direction(0,-1,0):o[i].clone().sub(B(x,.13,z)));
    }
    quad(iron,...rings[4],steel,shine,steel,shine,up);
  }

  // Crumbled charcoal and chalky clinkers follow the surface of the drift.
  function clinker(x,z,size,squash,angle,white,lit=false) {
    const n=4+Math.floor(rnd()*3),base=[],mid=[],top=[];
    const c=white?C(choose(['#918c85','#887f78','#a39e94'])):C(choose(coals));
    const q=size*r(.31,.74),a=cos(angle),b=sin(angle),y=depth(x,z);
    for(let k=0;k<n;k++){
      const t=tau*k/n+r(-.16,.16),u=cos(t)*size*r(.85,1.2),v=sin(t)*size*squash*r(.87,1.2);
      const dx=a*u-b*v,dz=b*u+a*v;
      const pt=(s,h)=>V(x+dx*s,h,z+dz*s);
      base.push(pt(.94,Math.max(0,y-q*.65)));
      mid.push(pt(1,y+q*r(.24,.61)));
      top.push(pt(r(.55,.87),y+q*r(.7,1.23)));
    }
    for(let i=0;i<n;i++){
      const k=(i+1)%n;
      const out=mid[i].clone().sub(V(x,y,z));
      quad(wood,base[i],base[k],mid[k],mid[i],tint(c,.62),tint(c,.61),c,c,out);
      const glow=lit&&i===0;
      const color=glow?C('#eb5423'):tint(c,r(.84,1.15));
      quad(glow?heat:wood,mid[i],mid[k],top[k],top[i],color,color,c,c,out);
      tri(wood,top[k],top[i],V(x,y+q,z),tint(c,1.12),tint(c,1.28),c,up);
      tri(wood,base[i],base[k],V(x,Math.max(0,y-q*.65),z),tint(c,.65));
    }
  }
  for(let i=0;i<178;i++) {
    const a=tau*rnd(),rho=r(.33,1.17)*boundary(a);
    const x=cx+rx*rho*cos(a),z=cz+rz*rho*sin(a);
    const size=r(.009,.042)*Math.min(1.15,1.4/rho-.4);
    clinker(x,z,size,r(.35,.85),r(0,tau),rnd()<.51);
  }
  for(const [x,z] of [[-.51,.28],[-.31,.36],[.45,.34],[.62,-.28],[-.67,-.21]]){
    for(let i=0;i<9;i++){
      const w=r(.026,.094);
      clinker(x+r(-.13,.12),z+r(-.091,.087),w,r(.29,.66),r(-1.1,1.1),i===0,x<0&&i%2===1);
    }
  }
  finish(ash,'Wind heaped wood ash',{roughness:.98});
  finish(wood,'Charcoal crust and split oak',{roughness:.86});
  finish(heat,'Last ember fissures',{roughness:.93,emissive:0xff3b08,emissiveIntensity:.85});
  finish(iron,'Fire scaled nail heads',{roughness:.68,metalness:.59});
  return prop;
}
