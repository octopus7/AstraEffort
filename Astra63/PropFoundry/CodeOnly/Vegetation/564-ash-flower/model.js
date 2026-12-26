import * as THREE from 'three';

// 재를 품은 꽃 — perennating fire lily with a flaking, ash-filled receptacle.
// Ground at the crown of the rootstock. The younger bloom and the bud share
// the parent stalk's wind displacement at their respective forks.
export const view=[.29,.354,1];

export function createProp() {
  const plant=new THREE.Group();
  plant.name='재를 품은 꽃';
  const {sin,cos,PI,pow,abs,max,min,exp,floor}=Math;
  const TAU=2*PI;
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const up=V(0,1,0);
  const C=hex=>new THREE.Color(hex);
  const mix=(a,b,t)=>a+(b-a)*t;
  const sat=t=>min(1,max(0,t));
  const sq=t=>t*t;
  const fall=t=>exp(-t*t);
  let seed=72094;
  function rng(){ return (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296; }
  const span=(a,b)=>mix(a,b,rng());
  const layers=[];
  function tissue(name,roughness,emissive=0,double=false) {
    const m=new THREE.MeshStandardMaterial({name,roughness,metalness:.035,emissive,
      vertexColors:true,side:double?THREE.DoubleSide:THREE.FrontSide});
    const b={m,p:[],c:[],uv:[],w:[],idx:[]};
    layers.push(b);
    return b;
  }
  const stalk=tissue('Ribbed oxblood stems',.58);
  const leaf=tissue('Silver sage leaves and charcoal bracts',.54);
  const petal=tissue('Silky scorched corolla',.56,0x110102);
  const vein=tissue('Copper veins and curling stipules',.59,0x160400,true);
  const ash=tissue('Powdered volcanic ash and clinker',.91);
  ash.m.flatShading=true;
  const heat=tissue('Incandescent pollen and live embers',.41,0xba2502);

  function gradient(stops) {
    const y=stops.map(([t,h])=>[t,C(h)]);
    return t=>{
      let i=1;
      while(i<y.length-1&&t>y[i][0])i++;
      const [a,c]=y[i-1],[b,d]=y[i];
      return c.clone().lerp(d,sat((t-a)/(b-a)));
    };
  }
  function point(b,P,c,w,u,v) {
    b.p.push(P.x,P.y,P.z);
    b.c.push(c.r,c.g,c.b);
    b.uv.push(u,v);
    b.w.push(sat(w));
    return b.p.length/3-1;
  }
  // Reversed membranes have their own cooler pigment and lighting normals.
  function surface(b,n,m,fn,reverse=false) {
    const first=b.w.length;
    for(let j=0;j<=m;j++) for(let i=0;i<=n;i++) {
      const u=i/n,v=j/m,[P,c,w]=fn(u,v,i,j);
      point(b,P,c,w,u,v);
      if(i>=n||j>=m)continue;
      const l=first+j*(n+1)+i,r=l+1,h=l+n+1;
      if(!reverse)b.idx.push(l,r,h,h,r,h+1);
      else b.idx.push(l,h,r,h,h+1,r);
    }
  }
  function basis(O,N) {
    N=N.clone().normalize();
    const X=V(1,0,0).addScaledVector(N,-N.x).normalize(),Z=X.clone().cross(N).normalize();
    const around=a=>X.clone().multiplyScalar(sin(a)).addScaledVector(Z,cos(a));
    const pos=(r,a,h)=>O.clone().addScaledVector(N,h).addScaledVector(around(a),r);
    return {N,X,Z,around,pos};
  }
  function tube(b,fn,rad,n,m,col,weight) {
    const ground=fn(0).y===0;
    const frames=Array.from({length:m+1},(_,i)=>{
      const t=i/m;
      return basis(fn(t),ground&&i===0?up:fn(min(1,t+.001)).sub(fn(max(t-.001,0))));
    });
    surface(b,n,m,(u,v,i,j)=>{
      const a=u*TAU;
      return [frames[j].pos(rad(v,a),a,0),col(v,a),weight(v)];
    });
    if(ground) surface(b,n,1,(u,v)=>{
      const a=u*TAU;
      return [frames[0].pos(rad(0,a)*(1-v),a,0),C(0x3d2324),0];
    },true);
  }
  function oval(b,O,N,r,h,n,m,pigment,w) {
    const B=basis(O,N);
    surface(b,n,m,(u,v)=>{
      const a=u*TAU+v*.23;
      return [B.pos(r*max(.002,sin(PI*v)),a,-h*cos(v*PI)),pigment(v,a),w];
    });
  }
  const stemColor=gradient([[0,0x311e28],[.22,0x483039],[.53,0x534348],[.9,0x82362a],[1,0xa94224]]);
  function branch(P0,P1,P2,P3,r,R,w0,w1) {
    const curve=new THREE.CubicBezierCurve3(P0,P1,P2,P3);
    const path=t=>curve.getPoint(t);
    const weight=t=>mix(w0,w1,pow(t,1.62));
    tube(stalk,path,(t,a)=>mix(r,R,t)*(1+.052*sin(4*a+t*4)+.27*fall((t-.963)/.073)+.23*fall(t/.093)),
      r>.015?10:8,12,(t,a)=>stemColor(t).multiplyScalar(.84+.37*cos(4*a+3*t)+.15*sin(a+.43))
        .lerp(C(0xd87532),.33*pow(max(0,cos(3*a-t*3)),5)),weight);
    return {path,weight,tip:P3};
  }
  const central=branch(V(0,0,0),V(.064,.19,-.02),V(-.114,.389,-.081),V(-.058,.543,.007),.019,.0093,0,.62);
  const side=branch(central.path(.145),V(.084,.101,.007),V(.143,.218,.014),V(.191,.317,.069),
    .012,.0072,central.weight(.145),.48);
  const young=branch(central.path(.267),V(-.11,.146,.047),V(-.177,.202,.064),V(-.207,.29,.041),
    .0095,.0059,central.weight(.267),.43);

  // Long folded leaf blades. The two halves roll independently and the
  // cuticle becomes warmer and thinner along the ribs and minute edge teeth.
  const jade=gradient([[0,0x532b32],[.13,0x275141],[.39,0x1c6659],[.69,0x388068],[.87,0x658660],[1,0xbe652c]]);
  const rib=gradient([[0,0x8a472e],[.33,0xc99149],[.78,0xd5be70],[1,0xe68133]]);
  const blue=gradient([[0,0x392934],[.5,0x214952],[.88,0x315458],[1,0x8e4f39]]);
  function blade(start,w0,a,len,rise,arch,width,curl,twist,dusk=1) {
    const F=V(sin(a),0,cos(a)),T=V(cos(a),0,-sin(a));
    const peak=span(.75,.976),phase=span(0,TAU);
    const steps=len>.18?10:8;
    const at=(x,t)=>{
      const belly=pow(max(0,sin(PI*t)),.99);
      const k=.045*(1-t)+.006+belly*(.72+.58*t);
      const roll=twist*t+.17*sin(7*t+phase);
      const edge=x*k*width*(1+.09*sin(7*t+phase+x)+.036*cos(33*t+3*x));
      const reach=len*(t+.13*sin(PI*t))-.15*width*abs(x)*belly;
      const Y=t*rise+arch*sin(PI*t)+.24*arch*t*sq(t)*(t-.56);
      const ridge=width*k*(.32*abs(x)-.07*sq(x)+.13*x*sin(7*t+phase));
      return start.clone().addScaledVector(F,reach)
        .addScaledVector(T,curl*sin(t*PI*.89)+edge*cos(roll)-ridge*sin(roll))
        .addScaledVector(up,Y+edge*sin(roll)+ridge*cos(roll));
    };
    const weight=t=>mix(w0,peak,pow(t,1.42));
    const cuts=[-1,-.62,-.054,0,.054,.62,1];
    for(const back of [false,true]) surface(leaf,6,steps,(u,t,i,j)=>{
      const x=cuts[i];
      const c=(back?blue:jade)(t).multiplyScalar((.94+.16*x+.075*sin(10*t+phase+2*x))*dusk);
      if(i===3)c.lerp(rib(t),back?.34:.86);
      if(i===2||i===4)c.multiplyScalar(.7);
      if(abs(x)>.96)c.lerp(C(j%3===1?0xd18a48:0xaeb379),.25+.18*t);
      return [at(x,t),c,weight(t)];
    },!back);
    // Paired first order veins traced from the midrib.
    for(const s of [-1,1]) for(let n=0;n<3;n++) {
      const t0=.16+.179*n+span(-.04,.03);
      surface(vein,1,3,(u,v)=>{
        const x=s*(.025+.78*v),t=t0+v*.142+.06*sq(v)+(.5-u)*.011*(1-.87*v);
        const p=at(x,t);
        p.y+=.00092;
        return [p,jade(t).lerp(rib(t),(.54-.29*v)*dusk),weight(t)];
      });
    }
  }
  // Ground rosette, alternating long and short leaves, no stand or earth.
  [
    [-1.36,.267,.027,.082,.051,.04,-.57,.91],
    [-.61,.249,.048,.098,.049,-.042,.63,1.06],
    [.094,.223,.031,.071,.043,-.041,.32,.91],
    [.94,.268,.05,.093,.054,-.039,-.58,.9],
    [1.58,.299,.061,.103,.053,-.056,-.79,1],
    [2.34,.239,.118,.158,.058,.052,.28,.8],
    [3.12,.226,.202,.118,.064,-.042,-.49,.72],
    [4.03,.258,.097,.152,.062,.043,.73,.86]
  ].forEach((row,i)=>blade(central.path(.015+.012*(i%4)),0,...row));
  blade(central.path(.117),central.weight(.117),-.29,.137,.169,.051,.036,-.031,.71,.97);
  blade(central.path(.281),central.weight(.281),2.05,.186,.207,.068,.042,.026,-.7,.79);
  blade(central.path(.523),central.weight(.523),-1.86,.138,.077,.055,.043,.026,.76,.84);
  blade(side.path(.439),side.weight(.439),1.26,.173,.056,.085,.035,.052,-.67,.91);
  blade(young.path(.475),young.weight(.475),-1.03,.137,.044,.046,.028,.022,.74,.92);

  // The outer whorl has a progression from the live, translucent throat
  // through oxidised red, deep charcoal and a frilled band of pale ash.
  const outer=gradient([[0,0x77151b],[.23,0xb33015],[.42,0xe34713],[.56,0xc32819],
    [.64,0x991c2e],[.743,0x572033],[.82,0x302338],[.899,0x524659],[.969,0xab9494],[1,0xe8d5bc]]);
  const inner=gradient([[0,0x931b0b],[.23,0xcd2a0b],[.41,0xfb7314],[.61,0xd4380c],
    [.77,0x9e2121],[.91,0xdf4b16],[.968,0xffab36],[1,0xffd66a]]);
  const reverse=gradient([[0,0x3b2231],[.32,0x673040],[.68,0x982331],[.83,0x4e2b40],[1,0x9b8490]]);
  const soot=gradient([[0,0x743d2f],[.21,0x424340],[.66,0x283743],[.86,0x5a5360],[1,0xc3a998]]);
  const hot=gradient([[0,0x991a10],[.53,0xfd4711],[.92,0xff9d1e],[1,0xffcb49]]);
  function bracts(B,R,w,count,offset) {
    for(let i=0;i<count;i++) {
      const a=TAU*i/count+offset+span(-.09,.09),l=span(.76,1.10);
      const F=B.around(a),T=B.around(a+PI*.5);
      surface(vein,4,6,(u,t)=>{
        const x=u*2-1,s=sin(PI*t);
        const p=B.pos(R*(.085+l*.86*t),a,R*(-.07+.09*t+.119*s+.041*abs(x)*s));
        p.addScaledVector(T,R*(.211*(s+.04)*x+.085*t*t));
        p.addScaledVector(F,-.056*R*abs(x)*s);
        const c=soot(t).multiplyScalar(.92+.16*x);
        if(u===.5)c.lerp(C(0xcb7336),.38);
        return [p,c,mix(w,.935,t*t)];
      },true);
    }
  }
  function corolla(B,R,w,count,offset,small,inside) {
    const nu=small?6:8,nt=small?7:inside?8:11;
    for(let i=0;i<count;i++) {
      const a=offset+TAU*i/count+span(-.061,.061);
      const phase=span(.3,6),length=span(.92,1.065),width=span(.92,1.12);
      const roll=span(.026,.09),notch=span(-.46,.46);
      const T=B.around(a+PI*.5);
      const lift=span(-.039,.089);
      function sample(x,t) {
        const belly=sin(PI*t),tip=sq(sq(t));
        const tooth=sin(8*x+phase)*.022+.018*sin(4*x-phase);
        const nick=fall((x-notch)/.173)*(.039+.041*sq(sin(phase)));
        const w0=inside?.24:.346;
        const half=width*w0*(.208*(1-t)+max(0,belly)**.86*(.64+.43*t)+(inside?.128:.593)*t*t);
        const rad=inside ?
          .102+(.568*t+.045*belly-.035*x*x*belly)*length-.094*tip*x*x :
          .119+length*(.864*t+.091*belly)-.123*tip*x*x+tip*(tooth-nick);
        const sweep=inside?-.102:.107;
        const side=half*x+sweep*t*t+.041*sin(t*PI*1.6+phase)*t;
        const h=(inside?.05+.564*t+.09*belly-.17*tip:.041+.427*t+.139*belly-.258*tip)
          +lift*t*t+roll*x*belly+(.041*x*x+.046*x)*belly+.073*x*t
          +tip*(.046*sin(5*x+phase)+.024*cos(9*x+phase))-.021*fall(5*x)*belly;
        return B.pos(R*rad,a,R*h).addScaledVector(T,side*R);
      }
      const weight=t=>mix(w,inside?.898:1,pow(t,1.45));
      for(const back of [false,true]) {
        surface(petal,nu,nt,(u,t)=>{
          const x=2*u-1;
          const scorch=t+.055*sin(x*8+phase)*sin(t*2.84)+.035*cos(3*x+phase)*t;
          let c=(back?reverse:inside?inner:outer)(scorch);
          c.multiplyScalar(.81+.13*x+.16*sin(13*x+phase+4*t)+.12*abs(x)+.07*cos(7*t+phase));
          if(abs(x)>.96)c.lerp(C(inside?0xffb132:0xd1774c),.125+.11*t);
          if(!back&&t===1)c.lerp(C(inside?0xffd062:0xe3d4c2),.37+.18*sin(6*x+phase));
          if(x===0&&!back)c.lerp(hot(t),inside?.14:.086);
          return [sample(x,t),c,weight(t)];
        },!back);
      }
      if(!inside) for(const s of [-1,1]) {
        const end=span(.719,.941);
        surface(vein,1,7,(u,v)=>{
          const t=.167+v*(end-.167);
          const x=s*(.085+.26*v+.082*sq(v))+.025*sin(19*v+phase)+(u-.5)*(.025-.016*v);
          const p=sample(x,t).addScaledVector(B.N,.008*R);
          return [p,outer(t).lerp(C(0xffbc46),.34+.39*v),weight(t)];
        });
      }
    }
  }
  function cinders(B,R,w,small) {
    // A fine red fissure remains between the irregular plates of ash.
    const slate=gradient([[0,0x411729],[.31,0x281c2b],[.67,0x554c5a],[.844,0x9c9090],[1,0xd7cabb]]);
    const cap=(a,r)=>.358+.186*Math.sqrt(max(.01,1-sq(r/.31)))+.019*sin(3*a+r*11)+.012*sin(7*a+3*r);
    surface(heat,16,6,(u,t)=>{
      const a=u*TAU,r=.304*(1-t*t);
      return [B.pos(r*R,a,(cap(a,r)+.022-(t===0?.087:0))*R),hot(.36+.39*t+.14*cos(6*a)),w];
    });
    for(let j=0;j<2;j++) {
      const count=j===0?(small?7:9):(small?4:6);
      const angles=Array.from({length:count},(_,i)=>(i+span(-.15,.15))*TAU/count+.34*j);
      for(let i=0;i<count;i++) {
        const a0=angles[i]+.047,a1=(i+1===count?angles[0]+TAU:angles[i+1])-.055;
        const shade=span(.68,1.23),lift=span(.029,.068);
        const outline=[[0,1],[.49,1],[1,1],[1,.55],[1,0],[.48,0],[0,0],[0,.49]];
        const corner=outline.map(([x,y])=>{
          const a=mix(a0,a1,x)+.17*(1-y);
          const r=mix(j?.037:.19,j?.161:.305,y)+.008*cos(4*a)+span(-.008,.006);
          return [a,r,cap(a,r)+lift+span(-.018,.02)];
        });
        const center=(a0+a1)*.5+.083,rad=j?.096:.243;
        surface(ash,8,3,(u,v,I,J)=>{
          const [a,r,y]=corner[I%8];
          const k=[.932,1,.899,.008][J];
          const h=[.313,y-.025,y,cap(center,rad)+lift+.023][J];
          const c=slate([0,.29,.61,.898][J]+.052*sin(a*5+.5)).multiplyScalar(shade);
          return [B.pos(mix(rad,r,k)*R,mix(center,a,k),h*R),c,w];
        });
      }
    }
    oval(ash,B.pos(0,0,.571*R),B.N,.053*R,.058*R,7,4,(t,a)=>slate(.86*t).multiplyScalar(.81+.16*cos(4*a)),w);
  }
  function stamens(B,R,w,small) {
    const n=small?7:10;
    for(let i=0;i<n;i++) {
      const a=i*TAU/n+.26+span(-.076,.076);
      const H=span(.506,.728),end=span(.301,.432),drift=span(-.24,.197);
      const path=t=>B.pos(R*(.178+(.263-.178)*sin(PI*t)+(end-.178)*t),a+drift*t,R*(.196+(H-.196)*t));
      const wt=t=>mix(w,.861,t*t);
      tube(stalk,path,t=>R*(.014-.0062*t),5,3,
        (t,b)=>C(0x75312d).lerp(C(0xf58828),t*.91).multiplyScalar(.94+.21*cos(b)),wt);
      const tip=path(1);
      const N=B.around(a+1.1).multiplyScalar(.9).addScaledVector(B.N,.5).normalize();
      oval(heat,tip,N,R*.023,R*.042,6,3,(t,b)=>C(0xf25c0e).lerp(C(0xffe688),sat(.69*t+.21*cos(b))),wt(1));
    }
  }
  function blossom(branch,axis,R,small) {
    const B=basis(branch.tip,axis),w=branch.weight(1);
    oval(stalk,branch.tip,B.N,R*.228,R*.187,9,5,(t,a)=>soot(.11+.32*t+.099*cos(5*a)),w);
    bracts(B,R,w,small?6:7,.641);
    corolla(B,R,w,small?6:7,.208,small,false);
    corolla(B,R,w,small?5:6,.691,small,true);
    cinders(B,R,w,small);
    stamens(B,R,w,small);
  }
  blossom(central,V(.114,.756,.733),.197,false);
  blossom(side,V(.59,.64,.682),.126,true);

  // Tight bud, still held in five split purple sepals over the hot core.
  const bud=basis(young.tip,V(-.518,.875,.075)),bw=young.weight(1);
  oval(heat,bud.pos(0,0,.054),bud.N,.033,.061,12,8,(t,a)=>hot(.33*t+.39+.091*cos(a*5)),bw);
  for(let i=0;i<5;i++) {
    const theta=TAU*i/5;
    const extend=span(.107,.127);
    surface(vein,6,9,(u,t)=>{
      const x=2*u-1,m=sin(PI*t);
      const a=theta+.46*t+x*(.57+.167*cos(PI*t))*(1-.42*sq(sq(t)));
      const r=.007+.034*max(0,m)**.78-.001*t;
      const p=bud.pos(r,a,t*extend-.005+.006*x*m-.004*abs(x)*sq(t));
      const c=soot(t*.76).lerp(C(0xda3b0c),.81*sq(x)*t);
      if(u===.5)c.lerp(C(0xda7843),.5);
      return [p,c,mix(bw,.717,t)];
    });
  }
  blade(central.path(.47),central.weight(.47),1.29,.129,.113,.043,.026,-.025,-.81,.83);
  for(const b of layers) {
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
    geo.setAttribute('windWeight',new THREE.Float32BufferAttribute(b.w,1));
    geo.setIndex(b.idx);
    geo.computeVertexNormals();
    const mesh=new THREE.Mesh(geo,b.m);
    mesh.name=b.m.name;
    plant.add(mesh);
  }
  return plant;
}
