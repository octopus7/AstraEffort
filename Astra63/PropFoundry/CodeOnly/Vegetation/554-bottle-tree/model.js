import * as THREE from 'three';

// 병나무 | Queensland bottle tree, Brachychiton rupestris.
// Old pasture specimen with a thick water-storing barrel and green young limbs.
// Trunk center at ground level, Y up. Coordinates and bark scale are in meters.
export const view=[.32,.175,1];

const {PI,sin,cos,abs,min,max,sqrt,exp,floor,pow}=Math, TAU=PI*2;
const V=(...p)=>new THREE.Vector3(...p), C=c=>new THREE.Color(c);
const mix=(a,b,t)=>a+(b-a)*t, clamp=x=>min(1,max(0,x));
const bell=x=>exp(-x*x), smooth=x=>clamp(x)**2*(3-2*clamp(x));
const rng=s=>()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296);

// Painted, continuous washes of bark and a scattering of horizontal lenticels.
function barkTint(){
  const n=384, h=512, pixels=new Uint8ClampedArray(n*h*4), rand=rng(544);
  const field=Float32Array.from({length:65536},()=>rand()-.5);
  function noise(x,y,w,h){
    const i=floor(x*w),j=floor(y*h);
    const a=i&(w-1),b=(i+1)&(w-1),d=(j&(h-1))*256,e=((j+1)&(h-1))*256;
    const u=smooth(x*w-i),v=smooth(y*h-j);
    return mix(mix(field[a+d],field[b+d],u),mix(field[a+e],field[b+e],u),v);
  }
  for(let j=0;j<h;j++)for(let i=0;i<n;i++){
    const x=i/n,y=j/h,k=4*(i+j*n);
    const u=x+.019*noise(x,y,8,4)+.006*noise(x,y,16,16);
    const v=y+.021*noise(x,y,4,8)+.015*noise(x,y,16,16);
    const pool=noise(u,v,16,8)+.42*noise(u,v,32,16)+.21*noise(x,v,64,64);
    const grain=noise(u,v,64,16)+noise(u,v,128,32)*.63;
    const scuff=noise(u,v,8,128);
    const cloud=23*noise(u,v,4,4)+18*pool+18*grain+15*scuff+
      9*smooth((pool-.07)*11)+12*noise(u,v,64,64)+7*rand();
    const tone=218+cloud+10*bell((pool+.29)*22);
    pixels.set([tone+6+pool*8,tone+4+pool*4,tone+1-pool*9,255],k);
  }
  for(let i=0;i<270;i++){
    const x=floor(rand()*n), y=floor(rand()*h);
    const rx=1.5+pow(rand(),2)*9,ry=.6+rand()*1.26,skew=rand()*.49-.24;
    for(let a=-floor(rx);a<=rx;a++) for(let b=-4;b<=5;b++){
      const r=b-a*skew-.6*sin(a*.42);
      const amount=(1-pow(a/rx,2))*(26*bell((r+.92)/ry)-44*bell((r-.65)/ry));
      const k=4*((x+a+n)%n+((y+b+h)%h)*n);
      pixels[k]+=amount;pixels[k+1]+=amount;pixels[k+2]+=amount;
    }
  }
  const tex=new THREE.DataTexture(new Uint8Array(pixels.buffer),n,h);
  tex.name='Bottle tree • cork washes and lenticels';
  tex.colorSpace=THREE.SRGBColorSpace;tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
  tex.minFilter=THREE.LinearMipmapLinearFilter;tex.magFilter=THREE.LinearFilter;
  tex.generateMipmaps=true;tex.needsUpdate=true;
  return tex;
}

export function createProp(){
  const tree=new THREE.Group();tree.name='병나무';
  const rand=rng(958674),between=(a,b)=>mix(a,b,rand());
  const batches=[];
  function layer(name,roughness,map=null){
    const b={name,roughness,map,P:[],C:[],W:[],U:[],I:[]};
    batches.push(b);return b;
  }
  const wood=layer('Bottle tree • silvery olive cork',.82,barkTint());
  const foliage=layer('Bottle tree • folded lanceolate leaves',.66);
  const detail=layer('Bottle tree • split seed follicles and dry shoots',.78);
  function put(b,p,c,wind,u,v){
    b.P.push(p.x,p.y,p.z);b.C.push(c.r,c.g,c.b);
    b.W.push(clamp(wind));b.U.push(u,v);
    return b.W.length-1;
  }
  function patch(b,n,m,f,flip=false){
    const first=b.W.length;
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
      const [p,c,w,u=i/n,v=j/m]=f(i/n,j/m,i,j);
      put(b,p,c,w,u,v);
      if(i<n&&j<m){
        const a=first+j*(n+1)+i,d=a+n+1;
        if(flip)b.I.push(a,a+1,d,a+1,d+1,d);
        else b.I.push(a,d,a+1,a+1,d,d+1);
      }
    }
  }
  // The radial buttresses continue into the actual trunk, including their
  // flutes, rather than ending in a circle of separate root meshes.
  const levels=[
    [0,1.071,0,0],[.11,1.067,-.006,.005],[.28,1.053,-.012,.019],
    [.52,1.058,-.03,.042],[.79,1.104,-.054,.065],[1.13,1.221,-.083,.086],
    [1.55,1.357,-.105,.114],[2.07,1.433,-.12,.15],[2.62,1.455,-.116,.183],
    [3.12,1.407,-.078,.188],[3.58,1.307,-.017,.155],[3.98,1.16,.053,.106],
    [4.35,.971,.114,.055],[4.74,.763,.163,.013],[5.09,.619,.182,-.013],
    [5.39,.553,.173,-.029],[5.63,.51,.131,-.046],[5.88,.475,.082,-.056],
    [6.10,.418,.031,-.063],[6.31,.367,-.021,-.086],[6.46,.26,-.076,-.10],
    [6.57,.142,-.112,-.115],[6.61,.012,-.135,-.13]
  ];
  const roots=[[.18,1.03,.25],[1.02,.82,.29],[1.86,1.0,.26],[2.48,.59,.23],
    [3.21,1.13,.27],[3.79,.65,.18],[4.61,.95,.26],[5.38,.74,.24]];
  const trunkWind=y=>.092*pow(y/6.61,2.45);
  const S=48, rows=[];
  patch(wood,S,levels.length-1,(u,t,i,j)=>{
    const [y,r,x,z]=levels[j],a=u*TAU,phi=a+.083*sin(1.34*y+2*a);
    let root=0;
    for(const [d,length,breadth] of roots){
      const delta=2*sin((a-d+.17*sin(.91*y+d)-.13*sin(d))*.5)/breadth;
      root+=length*exp(-delta*delta);
    }
    const flow=.032*sin(3*phi+.75)+.018*cos(6*phi-.58*y)+.016*sin(9*phi+.23*y)+.006*sin(17*a+.81*y);
    const lift=root*(.56*exp(-y*2.08)+.44*exp(-y*1.35));
    const radius=r*(1+flow)+lift;
    const p=V(x+radius*cos(a),y,z+radius*.94*sin(a));
    const col=C(0x654b37).lerp(C(0xaa835e),smooth(y/1.96))
      .lerp(C(0xa5a076),smooth((y-1.64)/2.28))
      .lerp(C(0x89935e),smooth((y-3.78)/2.24));
    const strata=.065*sin(4*phi+.4*y)+.042*cos(10*phi+.26*y)+.031*sin(18*a+.4*y);
    col.multiplyScalar(.915+strata+.61*lift+1.01*flow);
    col.lerp(C(0x648347),.43*bell((y-.69)/.78)*(.48+.48*cos(3*a-.25)));
    if(!rows[j])rows[j]=[];
    rows[j].push(p);
    return [p,col,trunkWind(y),u,y/6.61];
  });
  const rootCenter=put(wood,V(),C(0x685140),0,.5,.5);
  for(let i=0;i<S;i++)wood.I.push(rootCenter,i,i+1);
  function onBark(a,y,out){
    let j=0;
    while(j+2<levels.length&&levels[j+1][0]<y)j++;
    const f=(y-levels[j][0])/(levels[j+1][0]-levels[j][0]);
    const x=(a/TAU+2)%1*S,i=floor(x),u=x-i;
    const p=rows[j][i].clone();
    if(u+f<1){
      p.addScaledVector(rows[j][i+1].clone().sub(rows[j][i]),u);
      p.addScaledVector(rows[j+1][i].clone().sub(rows[j][i]),f);
    }else{
      p.copy(rows[j+1][i+1]);
      p.addScaledVector(rows[j][i+1].clone().sub(rows[j+1][i+1]),1-f);
      p.addScaledVector(rows[j+1][i].clone().sub(rows[j+1][i+1]),1-u);
    }
    p.x+=cos(a)*out;p.z+=sin(a)*out;
    return p;
  }
  // The rolled lips around old side shoots are fitted to the barrel.
  function eye(a,y,rx,ry,twist,age){
    const lip=[[1,-.006,0x93875d],[.86,.044,0xb39e74],[.69,.062,0xb39865],
      [.59,.034,0x806140],[.48,.015,0x64432c],[.31,.024,0x98693e],[.008,.017,0x754628]];
    patch(wood,13,lip.length-1,(u,v,i,j)=>{
      const [r,off,hue]=lip[j], q=TAU*u;
      const x=cos(q)*r*(1+.36*sin(q+.3)+.12*cos(3*q)),dy=sin(q)*r;
      const angle=a+rx*(x+dy*twist),h=y+ry*dy;
      const p=onBark(angle,h,off*age*(.87+.21*sin(q)));
      return [p,C(hue).multiplyScalar(.91+.16*cos(q-.8)),trunkWind(h),.5+.09*x,.5+.12*dy];
    });
  }
  eye(1.78,3.94,.117,.208,.26,.85);
  eye(.45,4.95,.28,.13,-.16,1.14);
  eye(3.99,3.07,.116,.201,.27,.96);
  eye(2.84,5.11,.17,.135,-.23,.71);
  eye(5.54,1.24,.078,.121,.31,.52);
  // A few dark, interrupted V-shaped bark checks near the base and knots.
  for(const [a,y,len,w] of [[.59,.26,.76,.027],[1.52,.28,.82,.032],
    [3.51,.23,.86,.032],[5.03,.11,.85,.031],[1.78,3.61,.22,.021],
    [.44,4.60,.25,.025],[4,2.69,.28,.022]]){
    patch(wood,2,8,(u,t)=>{
      const h=y+len*t,q=a+.012*sin(6*t+a)+.018*sin(13*t)+w*(2*u-1)*(.05+sin(PI*t));
      const p=onBark(q,h,u===.5?.011:.008);
      return [p,C(u===0?0x968366:u===1?0x836849:0x69492e),trunkWind(h),u*.21,t*.45];
    });
  }
  // Crown scaffolding. Child stems and blades inherit the flex at the exact
  // point where they attach, which keeps the crown joined when wind is applied.
  const crotches=[];
  function shoot(points,r0,r1,w0,w1,n,steps,young=false){
    const path=new THREE.CatmullRomCurve3(points);
    const length=path.getLength(),frames=path.computeFrenetFrames(steps,false);
    const at=t=>path.getPointAt(t);
    const flex=t=>mix(w0,w1,t*(.63+.37*t));
    const reach=t=>r1+(r0-r1)*pow(1-t,1.16);
    const phase=rand()*TAU;
    patch(wood,n,steps,(u,t,i,j)=>{
      const a=TAU*u;
      const r=reach(t)*(1+.045*sin(3*a+phase+3*t)+.055*cos(5*a+phase));
      const axis=frames.normals[j].clone().multiplyScalar(cos(a)).addScaledVector(frames.binormals[j],sin(a));
      const p=at(t).addScaledVector(axis,r);
      const c=C(young?0x6c7335:0x8f915d).lerp(C(young?0x889635:0x82753a),t);
      c.multiplyScalar(.875+.15*axis.y+.07*cos(a*4+phase)+.11*t);
      // Roll the lighting across branch collars into the lower trunk.
      if(r0>.25&&p.y<6.98){
        const dx=p.x-.02+.21*(p.y-6),dz=p.z+.06;
        const d=Math.hypot(dx,dz);
        const fraction=smooth(1-(d-(.45-.225*(p.y-6)))/.58)*smooth((6.98-p.y)/.7);
        const bark=C(0x89935e).multiplyScalar(.94+.065*cos(4*Math.atan2(dz,dx)));
        c.lerp(bark,fraction);
        crotches.push([wood.W.length,V(dx,.27*d,dz).normalize(),fraction]);
      }
      return [p,c,flex(t),u*r0*1.55,t*length*.35];
    },true);
    return {at,flex,reach};
  }
  const tips=[];
  function limb(points,radius){
    const q=shoot(points.map(p=>V(...p)),radius,.031,trunkWind(points[0][1]),.397,9,11);
    tips.push(q);
    return q;
  }
  function fork(stem,t,points){
    const q=shoot([stem.at(t),...points.map(p=>V(...p))],stem.reach(t)*.81,.022,stem.flex(t),.419,6,7);
    tips.push(q);
    return q;
  }
  const west=limb([[.07,5.16,.01],[-.63,5.92,.10],[-1.12,6.34,.25],[-1.82,6.52,.37],
    [-2.14,6.93,.44],[-2.60,7.15,.49],[-2.82,7.55,.44]],.347);
  fork(west,.49,[[-1.55,6.89,.84],[-1.51,7.46,1.19],[-1.85,7.89,1.47]]);
  fork(west,.67,[[-2.35,6.86,-.03],[-2.68,7.06,-.42],[-2.96,7.44,-.65]]);
  const east=limb([[.17,5.33,.02],[.73,6.10,.19],[1.28,6.29,.24],[1.62,6.81,.26],
    [2.28,7.11,.26],[2.60,7.49,.18],[2.95,7.68,-.10]],.36);
  fork(east,.43,[[1.47,6.65,.88],[1.92,6.92,1.13],[2.24,7.17,1.58]]);
  fork(east,.68,[[2.15,7.61,.54],[2.25,7.86,.73],[2.25,8.28,.92]]);
  const rear=limb([[.04,5.99,-.15],[-.16,6.58,-.62],[-.57,6.92,-.99],
    [-.69,7.41,-1.57],[-1.18,7.93,-1.86],[-1.25,8.43,-2.19]],.319);
  fork(rear,.52,[[-1.14,7.52,-1.28],[-1.75,7.73,-1.16],[-2.05,8.18,-1.21]]);
  fork(rear,.62,[[-.31,7.58,-1.95],[.23,7.88,-2.42],[.44,8.18,-2.54]]);
  const side=limb([[.07,6.04,-.03],[.49,6.71,-.46],[1.12,7.17,-.71],[1.51,7.52,-1.22],
    [1.62,7.99,-1.49],[2.06,8.36,-1.34]],.306);
  fork(side,.52,[[1.05,7.64,-.53],[1.17,8.18,-.36],[1.44,8.69,-.38]]);
  fork(side,.70,[[2.08,7.49,-1.42],[2.47,7.68,-1.46],[2.67,7.86,-1.55]]);
  const front=limb([[0,5.81,.018],[-.08,6.55,.46],[.26,6.94,.82],[.41,7.29,1.36],
    [.36,7.72,1.72],[.78,8.02,2.05]],.289);
  fork(front,.47,[[-.25,7.14,1.17],[-.59,7.31,1.75],[-.72,7.49,2.22]]);
  fork(front,.69,[[.93,7.41,1.46],[1.41,7.53,1.69],[1.53,7.79,1.87]]);
  const crown=limb([[-.071,6.20,-.086],[-.44,6.86,-.09],[-.35,7.63,.09],[-.63,8.28,.17],
    [-.48,8.85,-.05],[-.62,9.28,-.29],[-.40,9.67,-.36]],.352);
  fork(crown,.38,[[-1.14,7.71,.03],[-1.46,8.12,-.07],[-1.97,8.49,.12],[-2.11,8.84,.048]]);
  fork(crown,.60,[[-.045,8.44,.28],[.49,8.66,.29],[.65,9.07,.52],[1.01,9.38,.68]]);
  fork(crown,.69,[[-.96,8.77,.44],[-.98,9.07,.87],[-1.11,9.32,1.08]]);

  function leaf(base,weight,heading,len,width,droop,lift,young,shade){
    const twist=between(-.74,.74),camber=between(.08,.20),bend=between(-.115,.115);
    const axis=V(cos(heading),0,sin(heading));
    const side=V(-sin(heading),0,cos(heading));
    const start=C(0x153e37).lerp(C(0x497228),young*.72);
    const end=C(0x28854d).lerp(C(0xa3bd36),young);
    const gold=young>.93&&rand()>.69;
    if(gold)end.lerp(C(0xe2ad46),.58);
    const ids=[],short=width<.253;
    for(let j=0;j<4;j++){
      if(short&&j===2)continue;
      const t=[0,short?.482:.36,.699,1][j],sag=droop*t*t-lift*t;
      const at=base.clone().addScaledVector(axis,len*(t-.16*droop*t*t)).addScaledVector(side,bend*len*t*t);
      at.y-=sag*len;
      const wind=mix(weight,min(1,.955+young*.045),t*.91+t*t*.09);
      const c=start.clone().lerp(end,.5*(sqrt(t)+t)).multiplyScalar(shade);
      if(j===0||j===3){
        ids.push(put(foliage,at,c.multiplyScalar(j===3?1.08:.87),wind,.5,t));
      }else {
        const w=(j===1?.5:.381)*width;
        for(const k of [-1,0,1]) {
          const p=at.clone().addScaledVector(side,w*k*cos(t*twist));
          p.y+=k*w*sin(t*twist)-(k*k)*w*camber*1.33;
          const tone=c.clone().multiplyScalar(k===0?1.17:k===1?.76:1.0);
          if(k===0)tone.lerp(C(0xc6cf5c),.057);
          ids.push(put(foliage,p,tone,wind,.5+.5*k,t));
        }
      }
    }
    const f=foliage.I,[a,b,c,d,e,g,h,k]=ids;
    if(short)f.push(a,b,c,a,c,d,b,e,c,c,e,d);
    else f.push(a,b,c,a,c,d,b,e,c,c,e,g,c,g,d,d,g,h,e,k,g,g,k,h);
  }
  for(const stem of tips) {
    const head=stem.at(1),az=between(0,TAU),light=clamp(.22+(head.y-7.1)*.17+between(-.13,.13));
    for(let j=0;j<4;j++){
      const a=az+j*2.39+between(-.4,.4), t0=.75+.080*j;
      const start=stem.at(t0),rise=j===3?between(.42,.57):between(-.087,.382);
      const r=j===3?.25:between(.44,.69);
      const mid=head.clone().add(V(r*.49*cos(a),rise*.34,r*.49*sin(a)));
      const tip=head.clone().add(V(r*cos(a+.16),rise,r*sin(a+.16)));
      const twig=shoot([start,mid,tip],.033,.007,stem.flex(t0),.665,4,3,true);
      const count=j===3?11:13;
      const dormancy=between(-.16,.16);
      for(let k=0;k<count;k++) {
        const t=.175+.813*(k+.16*rand())/count;
        const bearing=a+k*2.4+between(-.32,.32),elevation=between(.14,.45)+.36*t;
        const youth=clamp(light+dormancy+(.48*t-.24)+between(-.16,.22));
        const shade=.48+.32*t+.14*rand()+.09*light;
        leaf(twig.at(t),twig.flex(t),bearing,between(.55,.88)*(1.08-.16*t),
          between(.21,.352),between(.49,1.12)-.13*t,elevation,youth,shade);
      }
    }
  }
  // Short, younger epicormic sprays filling a few sunny forks.
  for(const [parent,t,dx,dz,up] of [[crown,.54,.29,.52,.55],[front,.64,-.28,.11,.47],
    [east,.53,.22,.39,.46],[rear,.72,.21,-.45,.39]]){
    const q=parent.at(t);
    const spur=shoot([q,q.clone().add(V(dx*.65,up*.35,dz*.7)),q.clone().add(V(dx,up,dz))],
      .026,.006,parent.flex(t),.602,4,3,true);
    for(let k=0;k<10;k++){
      const s=.23+.083*k;
      leaf(spur.at(s),spur.flex(s),k*2.39+dx,between(.32,.56),between(.138,.216),
        between(.56,.93),between(.39,.68),.36+.49*s,.58+.29*s);
    }
  }
  // The old seed follicles hang below the foliage like small dark canoes.
  function podSpray(parent,t,angle){
    const a=parent.at(t),b=a.clone().add(V(.12*cos(angle),-.21,.12*sin(angle)));
    const q=shoot([a,a.clone().lerp(b,.5).add(V(.05,0,-.03)),b],.024,.011,parent.flex(t),.68,5,3,true);
    for(let j=0;j<3;j++){
      const theta=angle+j*TAU/3, reach=between(.13,.205),drop=between(.19,.304);
      const x=V(cos(theta),0,sin(theta)),z=V(-sin(theta),0,cos(theta));
      patch(detail,7,5,(u,t)=>{
        const r=.005+.047*pow(sin(PI*t),.85),phi=u*TAU;
        const p=b.clone().addScaledVector(x,reach*t+r*cos(phi)+.054*sin(PI*t)).addScaledVector(z,r*sin(phi));
        p.y-=drop*t-.39*r*cos(phi);
        const c=C(0x543523).lerp(C(0x945029),t);
        if(abs(u-.5)<.14)c.lerp(C(0xe1a044),.88);
        return [p,c,mix(q.flex(1),.90,t)];
      });
    }
  }
  podSpray(west,.673,1.1);
  podSpray(east,.681,.94);
  podSpray(front,.639,1.89);
  podSpray(rear,.69,-1.16);
  for(const b of batches){
    const g=new THREE.BufferGeometry();
    for(const [k,v,n] of [['position',b.P,3],['color',b.C,3],['uv',b.U,2],['windWeight',b.W,1]])
      g.setAttribute(k,new THREE.Float32BufferAttribute(v,n));
    g.setIndex(b.I);g.computeVertexNormals();
    if(b===wood)for(const [id,target,weight] of crotches){
      const normal=V().fromBufferAttribute(g.attributes.normal,id).lerp(target,weight).normalize();
      g.attributes.normal.setXYZ(id,normal.x,normal.y,normal.z);
    }
    const m=new THREE.MeshStandardMaterial({name:b.name,roughness:b.roughness,vertexColors:true,map:b.map,side:THREE.DoubleSide});
    const mesh=new THREE.Mesh(g,m);mesh.name=b.name;tree.add(mesh);
  }
  return tree;
}
