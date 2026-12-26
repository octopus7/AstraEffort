import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// 마을 공동 빵가마 · wood-fired village oven. The firing deck is at 1.02 m.
export const view = [.51,.295,1];
const {sin,cos,PI,abs,sqrt,exp}=Math;
const TAU=2*PI, vec=(x,y,z)=>new T.Vector3(x,y,z), C=x=>new T.Color(x);
const clamp=x=>Math.min(1,Math.max(0,x)), bell=x=>exp(-x*x);
const ashlar=[0x8d8373,0x9d937d,0xa99c83,0x988a72,0x7e796b,0x8e8a7e,0xaf9e80];
const brick=[0xba5836,0xab442b,0x994126,0xc36038,0x94432a,0xc76e41];
const iron=0x414044,earth=0x68422c;

export function createProp() {
  const root=new T.Group();root.name='마을 공동 빵가마';
  const batches=new Map();
  function finish(name,roughness,metalness=0,extra={}) {
    const material=new T.MeshStandardMaterial({name,roughness,metalness,vertexColors:true,...extra});
    batches.set(material,[]);
    return material;
  }
  const stone=finish('Rough fieldstone and lime mortar',.91);
  const clay=finish('Kiln fired red brick and terracotta',.86);
  const lime=finish('Smoke stained lime render',.93);
  const glaze=finish('Verdigris green slip tiles',.34,.11);
  const metal=finish('Blue black ironwork',.52,.56);
  const wood=finish('Split hardwood and worn maple',.82);
  const bread=finish('Floured crust',.9,0,{emissive:0x391204});
  const soot=finish('Firebrick and charcoal',1,0,{emissive:0x140603});
  const glow=finish('Banked coals',.95,0,{emissive:0xff3707,emissiveIntensity:1.10});
  const firelight=finish('Bright flame cores',.9,0,{emissive:0xffa21c,emissiveIntensity:1.22});
  let serial=0;
  const pick=(a,i)=>a[i%a.length];
  function add(m,g,tint,at,rot) {
    if(tint!==null){
      const count=g.attributes.position.count,cols=[],p=g.attributes.position;
      const c=C(tint);
      for(let i=0;i<count;i++){
        const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
        let f=1+.066*sin(11*x+7*y+serial)+.058*cos(13*y+9*z-serial)+.043*sin(31*x-23*z+17*y);
        if(m===clay&&z>.41&&y>1.2) f*=.36+.64*clamp((z-.57)/.59);
        if(at && m===stone) {
          const level=y+at[1];
          f*=.67+.33*clamp(level/.289);
          f*=1-.18*bell((level-.815)/.057);
          if(Math.abs(level)<.011) p.setY(i,-at[1]);
        }
        cols.push(c.r*f,c.g*f,c.b*f);
      }
      g.setAttribute('color',new T.Float32BufferAttribute(cols,3));
    }
    if(rot)g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(rot));
    if(at)g.translate(...at);
    batches.get(m).push(g.index?g.toNonIndexed():g);
    serial++;
  }
  function block(m,c,size,at,r=.015,rot) {
    const g=r?new RoundedBoxGeometry(...size,1,r):new T.BoxGeometry(...size);
    if(m===stone||m===clay) {
      const a=g.attributes.position;
      for(let i=0;i<a.count;i++) {
        const x=a.getX(i),y=a.getY(i),z=a.getZ(i),k=serial*.56;
        const h=r*.19;
        a.setXYZ(i,x+h*sin(y*20-z*41+k),y+h*cos(z*18+x*14-k),z+h*sin(x*23+17*y+k));
      }
    }
    add(m,g,c,at,rot);
  }
  function skin(m,n,k,fn,reverse=false,close=false) {
    const p=[],c=[],uv=[],tri=[];
    for(let j=0;j<=k;j++)for(let i=0;i<=n;i++) {
      const [pt,col]=fn(i/n,j/k,i,j);
      p.push(...pt);c.push(...col);uv.push(i/n,j/k);
      const a=j*(n+1)+i;
      if(i&&j)tri.push(a-n-2,a-n-1,a,a-n-2,a,a-1);
    }
    const g=new T.BufferGeometry();
    for(const [name,data,size] of [['position',p,3],['color',c,3],['uv',uv,2]])
      g.setAttribute(name,new T.Float32BufferAttribute(data,size));
    g.setIndex(reverse?tri.reverse():tri);
    g.computeVertexNormals();
    if(close)for(let j=0;j<=k;j++) {
      const a=j*(n+1),b=a+n,N=g.attributes.normal;
      const normal=vec().fromBufferAttribute(N,a).add(vec().fromBufferAttribute(N,b)).normalize();
      N.setXYZ(a,...normal);N.setXYZ(b,...normal);
    }
    add(m,g,null);
  }
  function turned(m,rows,x,z,n=26) {
    skin(m,n,rows.length-1,(u,v,i,j)=>{
      const [h,r,c]=rows[j],a=u*TAU;
      return [vec(x+r*sin(a),h,z+r*cos(a)),C(c).multiplyScalar(1+.07*sin(5*a+4*h))];
    },false,true);
  }

  // Deep log bay, stone return walls, staggered rear courses and flags.
  block(soot,0x211715,[1.12,.82,.13],[0,.41,-.47],0);
  block(stone,0x665744,[2.27,.078,1.99],[0,.039,-.09],.017);
  for(const side of [-1,1]){
    block(stone,0x5d5449,[.67,.829,1.951],[side*.797,.416,-.097],0);
    for(let j=0;j<3;j++){
      const cuts=j%2?[ -1.124,-.735,-.052,.595,.906 ]:[-1.124,-.5,.17,.906];
      for(let i=0;i+1<cuts.length;i++) {
        const a=cuts[i],b=cuts[i+1],index=17+side+i*2+j;
        block(stone,pick(ashlar,index),[.51,.275,b-a-.007],
          [side*.91,.143+.28*j,(a+b)/2],.025+.009*sin(index));
      }
    }
  }
  block(stone,0x615949,[1.41,.83,.5],[0,.416,-.809],0);
  for(let j=0;j<3;j++){
    const splits=j===1?[-.655,-.244,.316,.655]:[-.655,.059,.655];
    for(let i=1;i<splits.length;i++) block(stone,pick(ashlar,i+2*j),
      [splits[i]-splits[i-1]-.009,.274,.22],[(splits[i-1]+splits[i])/2,.142+.28*j,-1.01],.03);
  }
  // Chamfered voussoirs, with radial joints continuing through the vault.
  function arch(fire) {
    const y=fire?1.316:.368,r=.466,rise=fire?.381:.329;
    const front=fire?1.142:.937,back=fire?.406:.569,amount=fire?13:11;
    const depth=front-back,thick=fire?.19:.174;
    const m=fire?clay:stone;
    if(!fire) {
      skin(stone,30,1,(u,v)=>{
        const x=(u-.5)*1.326;
        const h=y+rise*sqrt(Math.max(0,1-(x/r)**2));
        return [vec(x,h+(.865-h)*v,.86),C(0x786750)];
      });
    }
    // Mortar between the wedges, with a recessed dark firebrick reveal.
    skin(m,32,1,(u,v)=>[vec((r+thick*v)*cos(u*PI),y+(rise+thick*v)*sin(u*PI),front-.05),
      C(fire?0x5d2a1e:0x514536)],true);
    skin(soot,30,1,(u,v)=>[vec((r+.002)*cos(u*PI),y+(rise+.003)*sin(u*PI),
      back+(depth-.019)*v),C(fire?0x512016:0x312219).multiplyScalar(.2+.8*v)],true);
    for(let i=0;i<amount;i++){
      const key=i===(amount-1)/2;
      const g=new RoundedBoxGeometry(1,1,1,1,.087);
      const a=g.attributes.position,N=g.attributes.normal;
      for(let j=0;j<a.count;j++) {
        const x=a.getX(j),h=a.getY(j),z=a.getZ(j),p=(i+.5-x*.967)*PI/amount;
        const extrude=(h+.5)*(thick+(key?.052:.009*sin(i*17)));
        const nx=N.getX(j),ny=N.getY(j);
        a.setXYZ(j,(r+extrude)*cos(p),y+(rise+extrude)*sin(p),
          front+(z-.5)*depth+(key?.032:.008*sin(i*8)));
        N.setXYZ(j,nx*sin(p)+ny*cos(p),-nx*cos(p)+ny*sin(p),N.getZ(j));
      }
      add(m,g,key?(fire?0xe0a465:0xbdae91):pick(fire?brick:ashlar,5*i+1));
    }
    const foot=fire?1.018:.004,blocks=fire?3:2,h=(y-foot)/blocks;
    for(const sign of [-1,1]) {
      block(soot,fire?0x6b3123:0x47352b,[thick-.012,y-foot,depth-.062],
        [sign*(r+thick/2),(y+foot)/2,(front+back)/2-.016],0);
      for(let j=0;j<blocks;j++){
        block(m,pick(fire?brick:ashlar,4+j+sign),[thick+.004,h-.005,depth],
          [sign*(r+thick/2),foot+(j+.5)*h,(front+back)/2],.014);
      }
    }
  }
  arch(false);
  // Split rounds stack into the vault. Each end has a dark bark roll, two
  // concentric growth bands, a pith and a tapered drying split.
  const logs=[[-.355,.179,.098],[-.151,.183,.103],[.058,.182,.104],[.258,.174,.094],
    [.389,.154,.067],[-.271,.36,.095],[-.067,.363,.106],[.146,.351,.1],[.333,.329,.083],
    [-.174,.53,.1],[.024,.55,.094],[.213,.508,.087]];
  logs.forEach(([x,y,r],index)=>{
    const z=.885+.055*sin(index*7.41),p=index*5.71,n=10;
    const tone=pick([0xc68a4f,0xa76d3e,0xd89d61,0xba8043],index);
    const rows=[[-1.151,.89,0x443627],[-.36,1,0x513321],[-.012,1,0x613e25],
      [0,.93,0x4d2f1f],[0,.852,tone],[.001,.657,tone],[.001,.602,0x89552d],
      [.001,.556,tone],[.002,.254,tone],[.002,.11,0x8b4a26],[.002,.001,0x713e20]];
    skin(wood,n,rows.length-1,(u,v,i,j)=>{
      const a=u*TAU,[d,rad,c]=rows[j];
      const rr=r*rad*(1+.045*cos(4*a+p)+.027*sin(a*3+1.1*p));
      return [vec(x+rr*sin(a),y+rr*cos(a),z+d),C(c).multiplyScalar(1+(j<4?.4:.09)*sin(7*a+p))];
    },true,true);
    skin(wood,1,4,(u,v)=>{
      const a=p+.04*cos(v*10)+u*.108*(1-v);
      return [vec(x+r*(.90-.63*v)*sin(a),y+r*(.90-.63*v)*cos(a),z+.003),C(0x4a2718)];
    },true);
  });
  block(stone,0x77634e,[2.415,.116,2.121],[0,.879,-.077],.031);
  block(stone,0x9d8566,[2.536,.11,2.309],[0,.939,-.039],.034);
  const edges=[-1.282,-.794,-.193,.528,1.282];
  for(let i=0;i<4;i++){
    const a=edges[i],b=edges[i+1];
    block(stone,pick([0xaf9a79,0xc3aa81,0xb7a17d,0xbaa386],i),[b-a-.005,.104,2.439],
      [(a+b)*.5,.968,.021],.026);
  }
  arch(true);
  // Small pressed wheat ear in the keystone.
  block(clay,0x99502a,[.009,.121,.007],[0,1.812,1.176],.002);
  for(let i=0;i<4;i++)for(const sign of [-1,1]){
    const grain=new T.SphereGeometry(1,8,5).scale(.0125,.024,.0065);
    add(clay,grain,0xa65b2c,[sign*.019,1.796+.028*i,1.176],
      new T.Euler(0,0,-sign*.86));
  }

  // The opening is cut into both surfaces of the dome. The omitted arc
  // narrows as it follows the arch, then closes above the springing.
  const center=-.073,base=1.011;
  const profile=(a,h,H=1.16,R=1.139)=>R*sqrt(Math.max(0,1-((h-base)/H)**2))*
    (1+.006*sin(5*a+4*h)+.004*cos(11*a-3*h));
  const polar=(a,h,d=0)=>vec((profile(a,h)+d)*sin(a),h,center+(profile(a,h)+d)*cos(a));
  for(const inner of [false,true]){
    const H=inner?.98:1.16,R=inner?.984:1.139;
    const heights=[1.011,1.095,1.181,1.268,1.316];
    for(let i=1;i<=9;i++)heights.push(1.316+.381*sin(PI*i/18));
    const arc=Math.asin((1.697-base)/H);
    for(let i=1;i<=10;i++)heights.push(base+H*sin(arc+(PI/2-arc)*i/10));
    skin(inner?soot:lime,44,heights.length-1,(u,v,i,j)=>{
      const h=heights[j],s=clamp((h-1.316)/.381);
      const w=.469*sqrt(1-s*s);
      const skip=w>0?Math.asin(w/profile(0,h,H,R)):0;
      const a=skip+u*(TAU-2*skip),radius=profile(a,h,H,R);
      const sootFall=bell((h-1.866)/.186)*bell(sin(a*.5)*5);
      const stain=.067*sin(6*a+4*h)+.051*cos(9*a+11*h)+.032*cos(19*a-7*h);
      const c=inner?C(0x39170b).lerp(C(0x25110a),v):
        C(0xc6aa80).lerp(C(0x654634),.93*sootFall).multiplyScalar(.92+stain);
      return [vec(sin(a)*radius,h,center+cos(a)*radius),c];
    },inner);
  }
  const fascia=[[1.017,.001,0x72452d],[1.039,.045,0x714430],[1.063,.047,0xc06c40],
    [1.083,.029,0xb25f34],[1.095,.008,0x5e392b],[1.193,.008,0x854027],
    [1.2,.02,0xb04e2c],[1.224,.02,0xc8723b],[1.23,-.002,0xb95e32]];
  skin(clay,46,fascia.length-1,(u,v,i,j)=>{
    const a=.58+u*(TAU-1.16),[h,d,c]=fascia[j];
    return [polar(a,h,d),C(c)];
  });
  for(let j=0;j<25;j++) {
    const a=.58+(j+.5)*(TAU-1.16)/25;
    const tint=pick([0x427d74,0x36685f,0x388788,0x416e65,0x397673],j);
    skin(glaze,3,3,(u,v)=>{
      const angle=a+(u-.5)*.197, h=1.089+.106*v;
      const rim=u===0||v===0||u===1||v===1;
      return [polar(angle,h,rim?.008:.019),C(tint).multiplyScalar(rim?.83:1.14)];
    });
  }
  // Brickwork shows through chipped limewash on the weather side of the dome.
  for(const [a,h,w,k] of [[1.58,1.383,.352,.181],[3.46,1.41,.243,.119],[5.10,1.54,.122,.071]]) {
    skin(lime,18,3,(u,v)=>{
      const t=TAU*u, r=(1-.995*v)*(1+.12*sin(t*3+a*5)+.075*sin(t*7-a));
      const p=a+w*r*cos(t),y=h+k*r*sin(t);
      return [polar(p,y,.0055),C(v===0?0xaa8a60:0x87573b)];
    },false,true);
  }
  for(const [a,h,w] of [[1.48,1.412,.26],[1.78,1.412,.30],[1.627,1.513,.256],
    [1.34,1.306,.205],[1.595,1.307,.254],[3.561,1.37,.26],[3.328,1.37,.172],
    [3.442,1.472,.253],[5.10,1.54,.189]]) {
    skin(clay,7,3,(u,v)=>{
      const angle=a+(u-.5)*(w-.012*abs(2*v-1))+.003*sin(12*v+8*a);
      const y=h+(v-.5)*(.094+.005*cos(u*14+a));
      const bevel=u===0||v===0||u===1||v===1;
      return [polar(angle,y,bevel?.009:.015),C(bevel?0x995437:0xb75a35)];
    });
  }
  for(const [a,y,dx,dy] of [[1.523,1.537,-.1,.189],[1.336,1.422,-.19,.121],
    [1.302,1.441,-.009,.068],[3.431,1.49,-.107,.174],[5.102,1.546,.124,.047]]){
    skin(lime,1,8,(u,t,i,j)=>{
      const p=a+t*dx+.015*sin(j*3.6)+.009*cos(j*2.37)+.006*(u-.5)*(1-t*.93);
      return [polar(p,y+t*dy,.003),C(0x906243)];
    });
  }

  // Thrown terracotta flue and a folded iron rain hood on four stays.
  const flue=.112;
  turned(clay,[[2.012,.333,0x673322],[2.15,.324,0xa54727],[2.18,.31,0xe69450],
    [2.183,.277,0x893b22],[2.206,.275,0xbe5e2e],[2.222,.288,0xe08745],
    [2.252,.287,0xa84f2c],[2.266,.263,0x943820],[2.266,.239,0x943d24],
    [2.341,.21,0x984122],[2.555,.186,0xc15d32],[2.61,.203,0xb45428],
    [2.625,.234,0xcf743a],[2.687,.234,0xbd6234],[2.705,.22,0xa45135],
    [2.705,.146,0x533427],[2.55,.146,0x251d1e]],0,flue);
  turned(metal,[[2.388,.198,iron],[2.396,.216,0x746457],[2.442,.211,0x46454a],
    [2.451,.194,0x615149]],0,flue);
  for(let i=0;i<4;i++) {
    const a=TAU*i/4+.65;
    block(metal,iron,[.034,.233,.037],[.184*sin(a),2.779,flue+.184*cos(a)],.004);
  }
  turned(metal,[[2.918,.004,0x2b2826],[2.83,.295,0x2b2726],[2.84,.331,0x766456],
    [2.861,.331,0x443e3a],[2.869,.302,0x9a7850],[2.923,.167,0x554f4c],
    [2.985,.05,0x424047],[2.991,.001,0x936849]],0,flue);

  // Two scored country loaves are cooling at the lip. Coals remain far back.
  add(soot,new T.CylinderGeometry(1.011,1.015,.03,36),0x2c1b16,[0,1.013,center]);
  block(soot,0x311b17,[.937,.013,1.08],[0,1.023,.439],.005);
  for(let i=0;i<35;i++){
    const x=.626*cos(i*2.406),z=.211+.17*sin(i*2.406);
    add(i%3?glow:soot,new T.DodecahedronGeometry(.047+.029*sin(i*.5),0).scale(1.45,.75,1),
      i%3?0xc14b11:0x242020,[x,1.048,z]);
  }
  for(let i=0;i<10;i++) {
    const x=-.66+.107*i,h=.128+.182*(.5+.5*sin(5*i+1));
    for(const core of [false,true]){
      skin(core?firelight:glow,9,8,(u,v)=>{
        const s=core?.66:1;
        const radius=.087*s*(1-.996*v)*(.89+.6*sin(v*PI));
        return [vec(x+radius*sin(TAU*u)+v*.041*sin(6*v+i),1.049+h*v*s,
          .12+.07*sin(3*i)+(core?.067:0)+.55*radius*cos(TAU*u)),
          C(0xffb433).lerp(C(0xb33300),v)];
      },false,true);
    }
  }
  for(const [x,z,w,d,h,ang] of [[-.208,.936,.197,.211,.15,-.13],[.199,.82,.171,.256,.135,-.17]]){
    const pos=(u,v,k)=>{
      const sx=u*w,sz=v*d;
      return vec(x+sx*cos(ang)+sz*sin(ang),1.031+k+h*sqrt(Math.max(0,1-u*u-v*v)),
        z+sz*cos(ang)-sx*sin(ang));
    };
    skin(bread,26,8,(u,v)=>{
      const t=v*PI*.5,r=cos(t),a=TAU*u;
      const c=C(0x8c3e14).lerp(C(0xd5882f),Math.pow(v,.69));
      return [pos(sin(a)*r,cos(a)*r,0),c.multiplyScalar(1+.096*sin(8*a+v*5))];
    },false,true);
    for(let q=0;q<3;q++) {
      skin(bread,10,3,(u,v)=>{
        const length=q===1?.681:.518;
        const a=(u-.5)*2*length,b=(q-1)*.454+.33*a+(v-.5)*.201*sin(u*PI);
        return [pos(a,b,.004+.008*sin(v*PI)*sin(u*PI)),C(v===0?0xa45020:0xffcf79)];
      },true);
    }
  }
  // A working maple peel leans on the right edge of the hearth.
  const pivot=vec(1.447,.006,.785),rot=new T.Euler(-.092,.862,.132,'ZXY');
  const local=(x,y,z)=>{
    const p=vec(x,y,z).applyEuler(rot).add(pivot);
    if(y===.004)p.y=0;
    return p;
  };
  const rows=[[.004,.13,.009],[.017,.165,.013],[.051,.185,.016],[.345,.186,.019],
    [.432,.159,.021],[.509,.091,.022],[.544,.054,.023],[.62,.035,.023],
    [1.682,.027,.022],[1.719,.036,.022],[1.751,.036,.021],[1.766,.02,.019]];
  const outline=[[-.91,1],[.91,1],[1,.65],[1,-.65],[.91,-1],[-.91,-1],[-1,-.65],[-1,.65],[-.91,1]];
  skin(wood,8,rows.length-1,(u,v,i,j)=>{
    const [y,w,d]=rows[j],[x,z]=outline[i];
    const color=C(i===0||i===1||i===4||i===5?0xb06732:0xd19044);
    if(y<.06)color.lerp(C(0x57311f),.58-.52*y/.06);
    return [local(x*w,y,z*d),color];
  },false,true);
  for(const sign of [-1,1]) {
    skin(wood,1,1,(u,v)=>[local((u-.5)*(sign>0?.042:.26),sign>0?1.766:.004,(v-.5)*(sign>0?.038:.018)),
      C(0x8f5327)],sign>0);
  }
  for(const y of [.579,1.638]){
    const w=y<1?.09:.065;
    block(metal,iron,[w,.028,.052],local(0,y,0),.005,rot);
    add(metal,new T.SphereGeometry(1,8,5).scale(.008,.008,.005),0xc69457,local(0,y,.026),rot);
  }
  for(let i=0;i<9;i++){
    skin(wood,1,8,(u,v)=>{
      const y=.079+.277*v+.036*sin(i),x=(i-4)*.038+.008*sin(v*4+i)+.004*(u-.5)*sin(v*PI);
      return [local(x,y,.0167+.01*(y-.045)),C(i%2?0x87461b:0xd88b45)];
    });
  }
  for(const [material,parts] of batches) {
    const mesh=new T.Mesh(mergeGeometries(parts),material);
    mesh.name=material.name;root.add(mesh);
  }
  const bounds=new T.Box3().setFromObject(root,true),mid=bounds.getCenter(vec());
  for(const mesh of root.children) mesh.geometry.translate(-mid.x,-bounds.min.y,-mid.z);
  return root;
}
