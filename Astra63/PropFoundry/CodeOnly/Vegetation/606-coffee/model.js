import * as THREE from 'three';

// 커피나무. A young, fruiting Arabica with pairs of lateral branches,
// ripening cherries at older nodes and jasmine-like flowers on fresh growth.
export const view=[.489,.442,1];

export function createProp(){
  const tree=new THREE.Group();
  tree.name='커피나무';
  let seed=60616;
  const rnd=(a=0,b=1)=>a+(b-a)*((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const pick=a=>a[Math.floor(rnd()*a.length)];
  const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),Y=V(0,1),X=V(1);
  const C=(c,s=1)=>new THREE.Color(c).multiplyScalar(s);
  const {sin,cos,PI}=Math,T=2*PI;
  const dir=a=>V(sin(a),0,cos(a));
  function surface(name,roughness){
    return {mat:new THREE.MeshStandardMaterial({name,roughness,vertexColors:true,side:THREE.DoubleSide}),
      p:[],c:[],uv:[],w:[],idx:[]};
  }
  const bark=surface('Cinnamon bark and supple olive shoots',.9);
  const leaf=surface('Arabica | glossy rippled evergreen blades',.45);
  const fruit=surface('Waxed coffee cherries | green, coral and garnet',.37);
  const flower=surface('Ivory blossom and saffron stamens',.67);
  function grid(m,nu,nv,fn){
    const start=m.p.length/3;
    for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
      const u=i/nu,v=j/nv,k=start+j*(nu+1)+i;
      const [p,c,w]=fn(u,v,i,j);
      m.p.push(p.x,p.y,p.z);m.c.push(c.r,c.g,c.b);m.uv.push(u,v);
      m.w.push(Math.max(0,Math.min(w,1)));
      if(i<nu&&j<nv)m.idx.push(k,k+1,k+nu+1,k+1,k+nu+2,k+nu+1);
    }
  }
  function tri(m,a,b,c,tint,wa,wb=wa,wc=wa,tip=tint){
    const k=m.p.length/3;
    for(const p of [a,b,c])m.p.push(p.x,p.y,p.z);
    m.c.push(...tint.toArray(),...tint.toArray(),...tip.toArray());
    m.uv.push(0,0,1,0,.5,1);m.w.push(wa,wb,wc);m.idx.push(k,k+1,k+2);
  }
  function tube(m,path,radii,tints,wind,n=5){
    let x=X;
    const bases=path.map((p,j)=>{
      const t=path[Math.min(j+1,path.length-1)].clone().sub(path[Math.max(0,j-1)]).normalize();
      if(Math.abs(t.dot(x))>.996)x=Y;
      const z=t.clone().cross(x).normalize();
      x=z.clone().cross(t).normalize();
      return [x,z];
    });
    grid(m,n,path.length-1,(u,v,i,j)=>{
      const [x,z]=bases[j],a=u*T;
      const radius=radii[j]*(1+.045*sin(3*a+3*v));
      const p=path[j].clone().addScaledVector(x,radius*cos(a)).addScaledVector(z,radius*sin(a));
      return [p,C(tints[j],.89+.15*sin(a)+.13*cos(3*a+1.8*v)),wind[j]];
    });
  }
  const stick=(a,b,r,s,c0,c1,w0,w1,n=3)=>tube(bark,[a,b],[r,s],[c0,c1],[w0,w1],n);
  const stem=(h)=>V(.056*sin(h*5.57)-.042*h,h,.047*sin(h*7.6)-.014*h);
  const mainWeight=h=>.34*(h/1.315)**1.6;
  const levels=[0,.042,.151,.302,.444,.578,.736,.884,1.029,1.15,1.25,1.316];
  const stemR=[.048,.042,.032,.027,.024,.021,.017,.014,.011,.008,.005,.0025];
  tube(bark,levels.map(stem),stemR,levels.map(h=>h<.03?'#56321f':h<.72?'#835337':h<1?'#756138':'#7d8b36'),
    levels.map(mainWeight),9);
  // Fluted root crown and narrow bark fissures. All points at ground stay fixed.
  for(let i=0;i<6;i++){
    const a=i*T/6+.17;
    const p=dir(a).multiplyScalar(rnd(.061,.097));
    tube(bark,[p,dir(a).multiplyScalar(.042).add(stem(.033)),stem(.125)],
      [.008,.022,.019],['#523021','#72442c','#885333'],[0,.002,.006],5);
  }
  for(let i=0;i<49;i++){
    const j=Math.floor(rnd(1,7)),a=rnd(0,T);
    const p=(t,b)=>stem(levels[j]).lerp(stem(levels[j+1]),t)
      .addScaledVector(dir(a+b),stemR[j]*(1-t)+stemR[j+1]*t);
    const w=mainWeight(levels[j]);
    tri(bark,p(.09,0),p(.51,.19),p(.86,-.041),C(pick(['#ab7542','#5a3325','#c6975f'])),w,w+.003,w+.012);
  }
  const leaves=['#1e673a','#0d5639','#387e2b','#176a39','#1c7d47','#368034','#1b5738'];
  const fresh=['#70a633','#74ad3d','#669836','#91ac3e'];
  function blade(node,angle,len,lift,drop,roll,wind,young=0){
    len*=1.263;
    const along=dir(angle), side=dir(angle+PI/2), petiole=len*.081;
    const base=node.clone().addScaledVector(along,petiole).addScaledVector(Y,petiole*(.4+lift));
    const w0=wind+.026;
    stick(node,base,.0029,.0021,'#607230','#859337',wind,w0);
    const half=len*rnd(.192,.249), bend=rnd(-.163,.17), phase=rnd(0,T), twist=rnd(-.843,.841);
    const hue=young===2?pick(['#bb7836','#b78e32','#a68b30']):pick(young?fresh:leaves);
    const shade=C(hue).lerp(C('#0e4338'),young?.19:.49);
    const bright=C(hue).lerp(C(young?'#bfcc4a':'#95b733'),young?.38:.19);
    const variation=rnd(.79,1.12);
    // A tapered blade with a folded midrib, a curled drip tip and a
    // sinuous margin. Each half catches the light at a different angle.
    const section=[.038,.639,.873,.99,1,.944,.778,.516,.171,.003];
    const pt=(v,u,offset=0)=>{
      const t=v*9,j=Math.min(8,Math.floor(t)),s=t-j;
      const width=half*(section[j]*(1-s)+section[j+1]*s);
      const p=base.clone().addScaledVector(along,len*(v-.055*v**5))
         .addScaledVector(side,bend*len*v*v);
      p.y+=len*(lift*v+.091*sin(v*PI)-drop*(.69*v*v+.31*v**5));
      const tilt=roll+twist*(v-.42), undulate=.124*sin(v*PI*7+phase+u*.78);
      p.addScaledVector(side,u*width*cos(tilt)*(1+.051*cos(v*PI*7+phase)));
      p.y+=width*(u*sin(tilt)+Math.abs(u)*(.139+undulate)) + offset;
      return p;
    };
    const weight=v=>w0+(1-w0)*(.36*v+.64*v*v);
    grid(leaf,2,9,(u,v,i,j)=>{
      const sideFactor=i===1?.06:i===0?.94:.72;
      const col=shade.clone().lerp(bright,.18+.59*sin(v*2.41)+sideFactor*.17);
      col.multiplyScalar(variation*(i===1?.72:1+.12*sin(j*3+phase)));
      return [pt(v,2*u-1),col,weight(v)];
    });
    const vein=C(young?'#bed455':'#88a645');
    grid(leaf,1,7,(u,v)=>{
      const t=v*7/9;
      const p=pt(t,0,.0009).addScaledVector(side,(u-.5)*len*.019*(1-.8*t));
      return [p,vein.clone().lerp(C(hue),v*.86),weight(t)];
    });
    for(const j of [2,4,6])for(const s of [-1,1]) {
      const t=j/9;
      const mid=pt(t,0,.0008),end=pt(t+1/9,s,.001);
      const a=mid.clone().lerp(pt(t+1/9,0,.001),.113);
      tri(leaf,mid,a,end,vein.clone().lerp(C(hue),.59),weight(t),weight(t),weight(t+1/9),C(hue));
    }
  }
  function cherry(node,side,axis,angle,shift,r,wind,ripe){
    const radial=side.clone().multiplyScalar(cos(angle)).addScaledVector(Y,sin(angle)).normalize();
    const out=radial.clone().multiplyScalar(r*rnd(1.31,1.64)).addScaledVector(axis,shift);
    const center=node.clone().add(out);
    const pole=out.normalize().addScaledVector(Y,-.426).normalize();
    const right=pole.clone().cross(axis).normalize(),front=pole.clone().cross(right);
    const contact=center.clone().addScaledVector(pole,-.85*r);
    const w=wind+.032;
    stick(node,contact,.0019,.0015,'#5c4a1f','#759037',wind,w);
    const [low,mid,tip]=ripe===2?pick([
      ['#84232b','#d6221d','#ff4730'],['#601827','#b50e20','#f72015'],
      ['#770e21','#c71727','#f63919'],['#7f1b1e','#db251a','#ff5325']
    ]):ripe===1?['#98361b','#e86d19','#ffad26']:['#42612c','#85a329','#bfd443'];
    const profile=[[-1.09,.10,low],[-.64,.834,mid],[.16,1,tip],[.838,.696,mid]];
    const spot=(u,j)=>{
      const [y,h]=profile[j],a=u*T;
      return center.clone().addScaledVector(pole,r*y)
        .addScaledVector(right,r*h*cos(a)).addScaledVector(front,r*h*sin(a));
    };
    grid(fruit,6,3,(u,v,i,j)=>[spot(u,j),C(profile[j][2],.91+.123*cos(T*u)),w]);
    const cap=center.clone().addScaledVector(pole,1.108*r);
    for(let i=0;i<6;i++)tri(fruit,spot(i/6,3),spot((i+1)/6,3),cap,C(mid),w,w,w,C(low,.42));
  }
  function bloom(node,angle,dist,wind) {
    const n=dir(angle).multiplyScalar(.8).addScaledVector(Y,rnd(.424,1.27)).normalize();
    const x=dir(angle+PI/2),y=x.clone().cross(n),r=rnd(.022,.029);
    const o=node.clone().addScaledVector(n,dist);
    const w=wind+.057;
    stick(node,o,.0023,.004,'#586f25','#d7e59f',wind,w);
    const a=rnd(0,T);
    for(let i=0;i<5;i++){
      const theta=a+T*i/5;
      const radial=x.clone().multiplyScalar(sin(theta)).addScaledVector(y,cos(theta));
      const side=x.clone().multiplyScalar(cos(theta)).addScaledVector(y,-sin(theta));
      grid(flower,1,3,(u,v,j,k)=>{
        const p=o.clone().addScaledVector(radial,v*r)
          .addScaledVector(side,r*((u-.5)*[.091,.315,.509,.24][k]+v*v*.18))
          .addScaledVector(n,r*(.213*sin(v*PI)-.14*v*v+.11*u*v));
        return [p,C(['#dcc46c','#fff2c1','#fffbee','#fcf8e9'][k]),w+.066*v];
      });
      const stamen=o.clone().addScaledVector(n,r*.41).addScaledVector(radial,r*.163);
      tri(flower,o,o.clone().addScaledVector(side,.003),stamen,C('#ffe795'),w,w,w+.05,C('#f3b130'));
    }
  }
  const branchLevels=[
    // height, azimuth, length, leaf nodes, incline
    [.302,-.847,.468,4,.085],[.444,.11,.527,5,.103],[.578,1.921,.538,5,.124],
    [.736,3.262,.469,4,.151],[.884,5.113,.424,4,.166],[1.029,1.251,.337,3,.196],
    [1.15,1.948,.24,2,.202]
  ];
  branchLevels.forEach(([h,angle,length,count,rise],tier)=>{
    for(let side=0;side<2;side++){
      const which=tier*2+side,a=angle+side*PI+rnd(-.183,.18);
      const forward=dir(a),across=dir(a+PI/2),extent=length*rnd(.91,1.044);
      const origin=stem(h),bend=rnd(-.172,.17),droop=rnd(.111,.178)*(1-tier*.101);
      const at=t=>{
        const p=origin.clone().addScaledVector(forward,t*extent).addScaledVector(across,extent*bend*sin(t*2.63));
        p.y+=rise*t+extent*.119*sin(PI*t)-droop*t*t;
        return p;
      };
      const weight=t=>mainWeight(h)+t*(.426+.017*tier);
      const times=[0];
      for(let j=1;j<=count;j++)times.push(j===count?1:(j+rnd(-.115,.15))/count);
      tube(bark,times.map(at),times.map(t=>.0035+.007*(1-t)*(1-tier*.064)),
        times.map(t=>t<.38?'#765132':t<.8?'#726335':'#7b8e38'),times.map(weight),5);
      for(let j=1;j<=count;j++){
        const t=times[j],node=at(t),w=weight(t);
        const nearTip=j===count;
        const theta=a+bend*2.63*cos(t*2.63);
        const spread=nearTip?rnd(.33,.83):rnd(.913,1.496);
        for(const sign of [-1,1]){
          const young=nearTip&&tier>=4?1:0;
          const len=rnd(.163,.213)*(nearTip?.94:1)*(1-.021*tier);
          blade(node,theta+sign*spread+rnd(-.1,.1),len,
            rnd(.026,.435)+.033*tier, rnd(.36,.745),rnd(-.77,.69),w,young);
        }
        if(nearTip)continue;
        const flowers=(which===4||which===7||which===9||which===10||which===2)&&j===count-1;
        if(flowers) {
          for(let b=0;b<3;b++)bloom(node,theta+.21+T*b/3,rnd(.029,.042),w);
        } else if(tier<5&&(j>1||tier===1||tier===2)){
          const amount=(j===1?3:4)+(which%3===0?1:0);
          const offset=rnd(-.21,.21);
          for(let b=0;b<amount;b++){
            const ripe=tier===4?pick([0,0,1,2]):j===count-1?pick([0,1,2,2]):pick([1,2,2,2,2]);
            cherry(node,dir(theta+PI/2),dir(theta),offset+T*b/amount,(b%2?.009:-.009),
              rnd(.0179,.0223)*(ripe?.99:.855),w,ripe);
          }
        }
      }
    }
  });
  for(let i=0;i<3;i++)for(let s=0;s<2;s++){
    const h=[1.151,1.25,1.316][i];
    blade(stem(h),.507+i*PI*.5+s*PI,[.171,.142,.112][i],.52+.197*i,.321-i*.067,rnd(-.374,.28),mainWeight(h),i===2?2:1);
  }
  for(const i of [1,2,3,4]){
    const [h,a]=branchLevels[i];
    for(const s of [-1,1]){
      blade(stem(h),a+s*PI/2+.23,.188,.44,.46,s*.383,mainWeight(h),0);
    }
  }
  // Young secondary shoots break up the older horizontal leaf fans.
  for(const [h,a,length] of [[.578,1.126,.245],[.736,-.815,.232],[.444,2.506,.285],[.884,2.715,.189]]){
    const o=stem(h),end=o.clone().addScaledVector(dir(a),length).addScaledVector(Y,.054);
    const base=o.clone().lerp(end,.555).addScaledVector(Y,.073);
    const w=mainWeight(h);
    tube(bark,[o,base,end],[.0065,.004,.0021],['#6f4c27','#7a7336','#99a637'],[w,w+.11,w+.22],4);
    for(const s of [-1,1]){
      blade(end,a+s*.59,.157,.28,.41,s*.263,w+.22,0);
      blade(base,a+s*1.224,.146,.316,.63,-s*.534,w+.11,0);
    }
  }
  for(const m of [bark,leaf,fruit,flower]){
    for(let k=1;k<m.p.length;k+=3)m.p[k]=Math.max(0,m.p[k]);
    const geometry=new THREE.BufferGeometry();
    for(const [key,data,size] of [['position',m.p,3],['uv',m.uv,2],['color',m.c,3],['windWeight',m.w,1]])
      geometry.setAttribute(key,new THREE.Float32BufferAttribute(data,size));
    geometry.setIndex(m.idx);
    geometry.computeVertexNormals();
    tree.add(new THREE.Mesh(geometry,m.mat));
  }
  return tree;
}
