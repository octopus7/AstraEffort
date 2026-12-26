import * as THREE from 'three';

// 종유석 덩굴 — the pendant garden. The mineral core is cut flush with the
// cave ceiling at y = 0. Both the calcite and the climbing roots are fixed.
export const view=[.285,-.115,1];

const {sin,cos,PI,pow,sqrt,max,min,abs}=Math;
const tau=2*PI, Y=new THREE.Vector3(0,1,0);
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const col=(c,f=1)=>new THREE.Color(c).multiplyScalar(f);
const lerp=(a,b,t)=>a+(b-a)*t;
const clamp=t=>max(0,min(1,t));
function palette(stops,t) {
  for(let j=1;j<stops.length;j++){
    const [a,ca]=stops[j-1],[b,cb]=stops[j];
    if(t<=b)return col(ca).lerp(col(cb),clamp((t-a)/(b-a)));
  }
  return col(stops[stops.length-1][1]);
}

export function createProp(){
  const root=new THREE.Group();root.name='Stalactite vine';
  const batches=[];
  let seed=566378;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  function surface(name,roughness,emissive=0,emissiveIntensity=0) {
    const b={p:[],c:[],w:[],uv:[],i:[],material:new THREE.MeshStandardMaterial({
      name,roughness,vertexColors:true,side:THREE.DoubleSide,emissive,emissiveIntensity
    })};
    batches.push(b);return b;
  }
  const core=surface('Flowstone • violet limestone and blue calcite',.47);
  const bark=surface('Climbing roots • russet cork and pale ridges',.69);
  const blades=surface('Cavern foliage • malachite and lime',.52);
  const bracts=surface('Pendant flowers • wine and coral sepals',.49);
  const amber=surface('Luminous amber nectar • crystallised drips',.27,0xff5309,.29);
  const aqua=surface('Dripstone • glowing turquoise tips',.3,0x0bcdd9,.18);
  const add=(b,point,c,weight,u,v)=>{
    b.p.push(point.x,point.y,point.z);
    b.c.push(c.r,c.g,c.b);b.w.push(clamp(weight));b.uv.push(u,v);
    return b.w.length-1;
  };
  // Shared vertices around cylindrical sections, with an optional closed U edge.
  function strip(b,n,m,closed,fn,reverse=false){
    const width=n+(closed?0:1),start=b.w.length;
    for(let j=0;j<=m;j++)for(let i=0;i<width;i++){
      const u=i/n,t=j/m;
      const [p,c,w]=fn(u,t,i,j);
      const k=add(b,p,c,w,u,t);
      if(j>0&&(closed||i<n)){
        const e=i+1===width?k+1-width:k+1;
        if(reverse)b.i.push(k-width,e,e-width,k-width,k,e);
        else b.i.push(k-width,e-width,e,k-width,e,k);
      }
    }
    return start;
  }
  function close(b,first,n,center,c,w,flip=false) {
    const k=add(b,center,c,w,.5,.5);
    for(let j=0;j<n;j++) {
      const a=first+j,d=first+(j+1)%n;
      if(flip)b.i.push(k,d,a);
      else b.i.push(k,a,d);
    }
  }

  // Fluted, stepped speleothems. The mineral bands undulate across ridges.
  const stoneColors=[[0,'#4b4566'],[.17,'#5f597c'],[.37,'#645986'],[.59,'#6b83a4'],[.8,'#428ba7'],[1,'#90eced']];
  const iceColors=[[0,'#3883a7'],[.42,'#51d0d8'],[.82,'#95fff3'],[1,'#dafff1']];
  const stoneProfile=[
    [0,1,.81],[.07,.97,.95],[.15,.904,1.16],[.179,.88,.68],[.236,.808,.88],
    [.311,.777,1.18],[.331,.69,.73],[.45,.604,.89],[.502,.55,1.1],[.527,.495,.81],
    [.635,.405,1.02],[.73,.333,1.17],[.754,.262,.93],[.865,.176,1.02],[.956,.069,1],[1,.013,1]
  ];
  function stone(x,z,rx,rz,length,sway,count,start=0) {
    const phase=tau*random();
    const axis=(t)=>V(x+sway*t+rx*.043*sin(t*7+phase),start-length*t,z+.058*rz*sin(t*5+phase));
    const shape=(a,t,size)=>{
      const ridge=.077*sin(6*a+.9*t+phase)+.052*cos(3*a+2*t)+.038*cos(11*a+.75*t);
      const f=size*(1+ridge),p=axis(t);
      p.x+=rx*cos(a)*f;p.z+=rz*sin(a)*f;
      p.y-=length*min(.012,t*.14,(1-t)*.22)*(.9*sin(3*a+phase)+.72*cos(5*a+phase+t));
      return p;
    };
    const seam=12;
    function cut(b,first,last){
      const offset=strip(b,count,last-first,true,(u,v,i,j)=>{
        const [t,size,value]=stoneProfile[first+j];
        const a=tau*u;
        const c=b===core?palette(stoneColors,t):palette(iceColors,(t-stoneProfile[seam][0])/(1-stoneProfile[seam][0]));
        c.multiplyScalar(value*(.913+.206*cos(6*a+phase)+.149*sin(a*3+t)));
        return [shape(a,t,size),c,0];
      });
      if(first===0)close(b,offset,count,axis(0),col('#494258'),0,true);
      if(last===stoneProfile.length-1)close(b,offset+count*(last-first),count,axis(1),col('#cdfffb'),0);
    }
    cut(core,0,seam);
    cut(aqua,seam,stoneProfile.length-1);
  }
  stone(-.008,0,.246,.199,.958,-.041,28);
  stone(-.188,.025,.107,.133,.509,-.018,16);
  stone(.192,-.022,.137,.122,.628,.037,18);
  stone(-.062,.149,.109,.081,.396,-.014,14);
  stone(.055,-.154,.112,.094,.525,.025,12);
  stone(.204,.069,.068,.077,.323,.03,9);
  stone(-.16,-.122,.085,.071,.297,-.035,9);

  // Parallel-transported sections keep the warm cork ridges continuous as
  // the vine changes direction. Each branch inherits the parent's flexibility.
  function branch(pts,r0,r1,w0,w1,samples,n=7,young=false) {
    const line=new THREE.CatmullRomCurve3(pts.map(q=>Array.isArray(q)?V(...q):q),false,'centripetal');
    const path=line.getSpacedPoints(samples);
    const frames=line.computeFrenetFrames(samples,false);
    const weight=t=>lerp(w0,w1,t*(.61+.39*t));
    const radius=t=>lerp(r0,r1,t)*(.985+.047*cos(t*14+1));
    const phase=tau*random();
    const base=strip(bark,n,samples,true,(u,t,i,k)=>{
      const a=u*tau+t*2.41;
      const r=radius(t)*(1+.108*cos(3*a+t+phase));
      const p=path[k].clone().addScaledVector(frames.normals[k],cos(a)*r).addScaledVector(frames.binormals[k],sin(a)*r);
      p.y=min(p.y,0);
      const c=col(young?'#567747':'#783936').lerp(col(young?'#afc74a':'#c3763b'),.25+.37*t+.28*sin(t*14+a));
      c.multiplyScalar(.79+.31*cos(u*tau*3+phase)+.13*sin(7*t+phase));
      if(i===0||i===4)c.lerp(col(young?'#e2d665':'#efa454'),.26);
      return [p,c,weight(t)];
    });
    close(bark,base,n,path[0],col('#774438'),w0,true);
    close(bark,base+n*samples,n,path[samples],col('#b97b42'),w1);
    return {
      at:t=>line.getPointAt(t),
      w:weight,
      end:path[samples],weight:w1,
      controls:pts,
      around(t,theta,dist) {
        const k=Math.round(t*samples);
        return line.getPointAt(t).addScaledVector(frames.normals[k],cos(theta)*radius(t)*dist)
          .addScaledVector(frames.binormals[k],sin(theta)*radius(t)*dist);
      }
    };
  }

  const climb=branch([
    [-.145,0,.142],[-.204,-.079,.17],[-.093,-.129,.235],[.092,-.188,.218],[.24,-.265,.116],
    [.26,-.338,-.004],[.161,-.399,-.128],[.021,-.444,-.162],[-.094,-.501,-.123],
    [-.159,-.555,.016],[-.108,-.609,.116],[.042,-.65,.121],[.119,-.688,.053]
  ],.033,.018,0,.008,42,9);
  const tail=branch([climb.end,[.162,-.762,.011],[.169,-.846,-.042],[.118,-.939,-.026],
    [.084,-1.011,.041],[.103,-1.095,.082],[.143,-1.156,.074],[.148,-1.182,.061]
  ],.018,.009,.008,.706,22,8);
  const left=branch([climb.at(.172),[-.251,-.202,.233],[-.381,-.305,.175],[-.426,-.423,.091],
    [-.381,-.53,-.014],[-.31,-.609,-.012],[-.307,-.687,.045],[-.338,-.749,.087],[-.357,-.811,.095]
  ],.019,.009,climb.w(.172),.665,27);
  const right=branch([climb.at(.403),[.321,-.312,.136],[.419,-.367,.141],[.451,-.451,.118],
    [.424,-.515,.098],[.382,-.587,.135],[.379,-.616,.15]
  ],.016,.008,climb.w(.403),.585,19);
  const rear=branch([climb.at(.676),[-.18,-.46,-.181],[-.241,-.517,-.225],[-.268,-.603,-.211]],
    .012,.007,climb.w(.676),.42,12,6);
  const cord=Array.from({length:39},(_,j)=>climb.around(.016+j*.025,1.3+j*.59,1.029));
  branch(cord,.0094,.0053,0,.008,47,5,true);
  const upper=branch([[.19,0,-.097],[.235,-.05,.054],[.18,-.123,.157],[.083,-.185,.217]],.025,.013,0,.001,14,7);
  const crown=branch([[.161,0,-.107],[.098,-.071,-.233],[-.043,-.126,-.243],
    [-.209,-.198,-.154],[-.244,-.245,.033],[-.195,-.283,.121]
  ],.022,.009,0,.005,17,6);
  function curl(source,t,dx,dy,dz,size,sign) {
    const from=source.at(t), to=from.clone().add(V(dx,dy,dz));
    const pts=[from,from.clone().lerp(to,.47).add(V(sign*.03,.021,.01))];
    for(let j=0;j<=13;j++){
      const a=-1.14+j*.564;
      const r=size*(1-j*.066);
      pts.push(to.clone().add(V(sign*r*cos(a),-r*sin(a),.025*sin(a)*r/size)));
    }
    branch(pts,.0066,.0016,source.w(t),min(.95,source.w(t)+.465),24,5,true);
  }
  curl(left,.495,-.069,-.191,.046,.073,-1);
  curl(right,.495,.058,-.111,.025,.064,1);
  curl(tail,.33,.075,-.197,.053,.075,1);

  // A cordate leaf narrows into a hooked drip tip. The midrib sits proud of
  // two fluted laminae and the folded margins pick up warm reflected light.
  const vein=[-1,-.885,-.059,0,.059,.885,1];
  const spans=[.001,.13,.276,.386,.553,.696,.837,.941,1];
  const breadth=[.028,.115,.846,1,.847,.558,.274,.117,.012];
  const foliage=[
    [[0,'#155254'],[.34,'#16605f'],[.69,'#279868'],[1,'#96d34c']],
    [[0,'#183551'],[.34,'#124762'],[.67,'#188177'],[1,'#72cda3']],
    [[0,'#295535'],[.34,'#396d36'],[.65,'#669f3b'],[1,'#cfd553']],
    [[0,'#2c3658'],[.32,'#2b526d'],[.73,'#226b8b'],[1,'#59c7ad']]
  ];
  function leaf(source,t,x,y,z,width,style,roll=0) {
    const base=source.at(t),w=source.w(t),delta=V(x,y,z),d=delta.clone().normalize();
    const L=delta.length(),phase=random()*tau;
    const face=V(.05,.58,z<-.055?-1:1);
    const side=face.clone().cross(d).normalize().applyAxisAngle(d,roll);
    const normal=d.clone().cross(side).normalize();
    const midTone=col(style===1||style===3?'#7abfab':'#bed658');
    const id=strip(blades,6,8,false,(a,b,i,j)=>{
      const u=vein[i],v=spans[j],edge=abs(u);
      const wave=sin(PI*v),broad=breadth[j];
      const sag=.137*L*wave+.18*L*v*v*(1-v);
      const tip=base.clone().addScaledVector(delta,v);
      tip.y+=sag;
      tip.addScaledVector(side,L*(.066*sin(v*PI+phase)*wave-.042*pow(v,3)));
      tip.addScaledVector(normal,L*(wave*.069-.057*pow(v,4)));
      const curl=(.93+.085*sin(8*v+u*2+phase));
      tip.addScaledVector(side,u*width*broad*curl);
      tip.addScaledVector(normal,width*broad*(-.32*edge+.11*pow(edge,5)+.119*u*sin(phase+4*v)+.04*(i===3?1:0)));
      if(j===2)tip.addScaledVector(d,-(style===0?.153:.104)*L*edge);
      if(j===3)tip.addScaledVector(d,-.044*L*edge);
      if(j===5)tip.addScaledVector(d,.029*L*edge);
      if(j===4 && (style===0||style===2))tip.addScaledVector(side,-.168*width*pow(u,5));
      tip.y=min(tip.y,-.0002);
      const tone=palette(foliage[style],v);
      tone.multiplyScalar(.86+.078*sin(phase+8*v)+.15*u+.052*cos(j*2));
      if(i===3)tone.lerp(midTone,.45+.26*wave);
      if(edge===1)tone.lerp(midTone,.29+.23*v);
      if(j===1)tone.lerp(midTone,.37);
      return [tip,tone,w+(1-w)*pow(v,1.24)*.82];
    },true);
    // The thin side veins lie on individual leaf facets and inherit their motion.
    if(width>.047) for(const s of [-1,1]) for(const row of [2,3,4]) {
      const k=id+row*7+3+s, edge=k+7+s;
      const read=i=>V(...blades.p.slice(i*3,i*3+3));
      const start=read(k),end=read(edge);
      const hue=palette(foliage[style],spans[row]).lerp(midTone,.35);
      const t=add(blades,start.clone().addScaledVector(normal,.00051),hue,blades.w[k],.5,spans[row]);
      add(blades,start.clone().lerp(read(k+7),.104).addScaledVector(normal,.00051),hue,
        lerp(blades.w[k],blades.w[k+7],.104),.51,spans[row]);
      add(blades,end.clone().lerp(start,.23).addScaledVector(normal,.00048),hue.clone().multiplyScalar(1.16),
        lerp(blades.w[k],blades.w[edge],.77),.5+.38*s,spans[row+1]);
      blades.i.push(t,t+1,t+2);
    }
  }
  for(const [source,list] of [
    [climb,[
      [.066,-.237,-.097,.061,.069,1,-.43],[.089,-.135,-.179,.083,.064,0,.34],
      [.145,-.05,-.236,.156,.072,1,-.23],[.213,.116,-.198,.109,.07,0,.04],
      [.292,.184,-.096,.072,.052,2,-.35],[.362,.167,-.133,.104,.062,0,.34],
      [.469,.139,-.189,-.051,.064,1,-.42],[.521,.198,-.092,-.039,.061,0,-.32],
      [.589,.065,-.121,-.143,.069,1,.52],[.671,-.117,-.172,-.111,.06,0,-.19],
      [.747,-.183,-.113,-.06,.055,3,.45],[.802,-.147,-.14,.07,.056,0,.097],
      [.882,-.064,-.154,.096,.046,1,-.36],[.942,.107,-.115,.079,.049,2,.29]
    ]],
    [upper,[
      [.155,.206,-.095,.028,.073,1,-.28],[.31,.187,-.099,.143,.063,2,.32],
      [.429,.076,-.186,.15,.064,0,.167],[.593,-.067,-.147,.16,.061,1,-.18],
      [.693,-.208,-.054,.115,.058,1,-.33]
    ]],
    [crown,[
      [.055,.143,-.087,-.157,.072,0,.09],[.204,.063,-.215,-.091,.076,1,-.31],
      [.315,-.062,-.152,-.103,.067,2,.37],[.447,-.21,-.117,-.095,.071,0,.25],
      [.581,-.166,-.209,-.014,.072,1,-.29],[.824,-.161,-.105,.038,.045,2,.31],
      [.943,.123,-.162,.092,.053,1,-.14]
    ]],
    [left,[
      [.146,-.185,-.083,.071,.061,2,.225],[.281,-.181,-.158,.043,.065,0,-.35],
      [.421,-.032,-.173,.131,.055,1,.296],[.549,.125,-.096,.084,.047,2,.028],
      [.647,-.091,-.116,-.044,.041,1,-.38],[.778,.108,-.113,.131,.05,0,.4],
      [.896,-.097,-.092,.018,.036,2,.095]
    ]],
    [right,[
      [.19,.108,-.153,.121,.048,1,.25],[.316,.161,-.038,-.022,.043,2,-.49],
      [.492,.107,-.129,.081,.043,0,.31],[.698,-.101,-.122,.087,.044,0,-.38],
      [.835,.082,-.103,.035,.031,2,.03]
    ]],
    [tail,[
      [.01,.026,-.148,.063,.049,1,-.35],[.144,.137,-.082,.076,.044,0,.26],[.321,.092,-.133,-.068,.048,1,-.57],
      [.493,.045,-.136,.08,.048,0,.029],[.673,-.103,-.092,.048,.042,1,-.48],
      [.788,.121,-.065,.034,.039,2,.34],[.862,-.051,-.094,-.045,.029,0,-.315]
    ]],
    [rear,[[.362,-.093,-.137,-.063,.043,2],[.658,.073,-.118,-.024,.04,1]]]
  ])for(const params of list)leaf(source,...params);

  // Each bell cradles three sugary, icicle-shaped nectaries. The core retains
  // the mineral's longitudinal fluting, in contrast to the soft, curled sepals.
  const honey=[[0,'#ad3c21'],[.26,'#f97716'],[.54,'#ffb32c'],[.78,'#ffe272'],[1,'#fff9c8']];
  const petalColors=[[0,'#622053'],[.33,'#a72c63'],[.634,'#da365e'],[.83,'#ff664a'],[1,'#ffad55']];
  const bellShape=[[.0,.095],[.146,.46],[.33,.879],[.47,1],[.65,.767],[.84,.354],[1,.018]];
  function bell(source,size,rotation) {
    const pivot=source.end,w=source.weight;
    function tipWeight(t) {return lerp(w,1,clamp(t));}
    function nectar(dx,dz,l,r,n) {
      const id=strip(amber,n,6,true,(u,v,i,j)=>{
        const [t,s]=bellShape[j],a=u*tau+rotation;
        const k=r*size*s*(1+.117*cos(4*a+3*t));
        const pt=pivot.clone().add(V(k*cos(a)+dx*size*(.39+t),-l*t*size-.012*size,k*sin(a)+dz*size*(.39+t)));
        return [pt,palette(honey,t).multiplyScalar(.865+.135*sin(5*a)),tipWeight((l*t+.012)/.272)];
      });
      close(amber,id,n,pivot.clone().add(V(0,-.012*size,0)),col('#d64e14'),w,true);
      close(amber,id+6*n,n,pivot.clone().add(V(1.39*dx*size,-(l+.0125)*size,1.39*dz*size)),col('#fff9cb'),tipWeight((l+.0125)/.272));
    }
    nectar(0,0,.269,.046,12);
    nectar(-.041,.015,.179,.021,7);
    nectar(.033,.017,.201,.023,7);
    for(let layer=0;layer<2;layer++){
      const inner=layer===0;
      const count=inner?5:4;
      for(let j=0;j<count;j++){
        const baseAngle=rotation+j*tau/count+layer*1.052;
        const l=(inner?.156:.085)*(.91+.199*random())*size;
        strip(inner?bracts:blades,4,6,false,(u,t,i,k)=>{
          const s=2*u-1;
          const width=[.36,.855,1,.92,.627,.298,.013][k];
          const angle=baseAngle+s*(inner?.614:.744)*width+.219*t;
          const r0=inner?[.008,.036,.053,.062,.058,.061,.085]:[.009,.025,.044,.055,.058,.069,.078];
          const r=size*(r0[k]-.007*width*s*s+.004*width*(i===2?1:0));
          const y=-t*l+size*.013*abs(s)*sin(t*PI);
          const pt=pivot.clone().add(V(cos(angle)*r,y,sin(angle)*r));
          const c=palette(inner?petalColors:foliage[1],t);
          c.multiplyScalar((.895+.129*sin(baseAngle))*(i===2?1.12:1));
          if(inner && abs(s)===1)c.lerp(col('#ffb450'),.19+.19*t);
          if(!inner&&i===2)c.lerp(col('#b6d959'),.39);
          return [pt,c,tipWeight(-y/(.272*size))];
        });
      }
    }
  }
  bell(tail,1,.28);
  bell(left,.853,-.59);
  bell(right,.739,.41);
  bell(rear,.535,.742);

  for(const b of batches){
    if(!b.w.length)continue;
    const g=new THREE.BufferGeometry();
    for(const [name,data,n] of [['position',b.p,3],['color',b.c,3],['uv',b.uv,2],['windWeight',b.w,1]]){
      g.setAttribute(name,new THREE.Float32BufferAttribute(data,n));
    }
    g.setIndex(b.i);g.computeVertexNormals();
    const m=new THREE.Mesh(g,b.material);m.name=b.material.name;m.castShadow=m.receiveShadow=true;root.add(m);
  }
  return root;
}
