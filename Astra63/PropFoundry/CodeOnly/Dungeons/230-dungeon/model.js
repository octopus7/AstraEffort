import * as THREE from 'three';

// 배수구 벽. A double-faced dungeon section, 4 x 3 x .5 m. Ends at +/-2 on X.
// The through drain is centred on X, 1.20 m above the Y=0 floor. +Z is the front.
export const view = [.43,.26,1];

export function createProp() {
  const root=new THREE.Group();
  root.name='배수구 벽';
  let seed=416927;
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const pick=list=>list[Math.floor(random()*list.length)];
  const batches=[];
  function surface(name,roughness,metalness=0) {
    const b={name,roughness,metalness,v:[],c:[],uv:[]};
    batches.push(b);
    return b;
  }
  const stone=surface('Hewn dungeon slate',.89);
  const jamb=surface('Weathered blue-grey dressed stone',.85);
  const grout=surface('Recessed dark mineral mortar',1);
  const iron=surface('Water-worn forged iron',.39,.67);
  const brass=surface('Oxidised bronze flange and washers',.39,.66);
  const rust=surface('Pitted rust and mineral stains',.84,.14);
  const moss=surface('Damp seam moss',.93);
  const color=(hex,s=1)=>new THREE.Color(hex).multiplyScalar(s);
  const v=p=>new THREE.Vector3(...p);
  function tri(b,a,d,e,c1,c2=c1,c3=c1){
    const n=v(d).sub(v(a)).cross(v(e).sub(v(a)));
    if(n.lengthSq()<1e-15)return;
    const vertical=Math.abs(n.y)>Math.max(Math.abs(n.x),Math.abs(n.z)),side=Math.abs(n.x)>Math.abs(n.z);
    for(const [p,c] of [[a,c1],[d,c2],[e,c3]]){
      b.v.push(...p);b.c.push(c.r,c.g,c.b);
      b.uv.push(vertical||!side?p[0]:p[2],vertical?p[2]:p[1]);
    }
  }
  const quad=(b,a,d,e,f,c1,c2=c1,c3=c1,c4=c1)=>{
    tri(b,a,d,e,c1,c2,c3);tri(b,a,e,f,c1,c3,c4);
  };
  const mix=(a,b,u)=>a.map((x,i)=>x+u*(b[i]-x));
  const dist=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);
  const rect=(x0,y0,x1,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
  const plane=(p,z)=>[p[0],p[1],z];
  const pi=Math.PI,H=1.2,F=1.01;
  const radial=(a,r,z,x=0,y=H)=>[x+Math.cos(a)*r,y+Math.sin(a)*r,z];
  const stoneColors=['#626d70','#707978','#576567','#697273','#707b7c','#667576','#626f76','#656d70'];
  const pale=['#828584','#75807e','#757f82','#848888','#737879','#8c908b'];
  const cool=color('#204341');
  // A narrow chamfered rim makes every block catch the light. The four-sided
  // face is tinted independently at each corner to keep joint shadows local.
  function prism(points,z0,z1,hue,b,cut,chip=1,damp=false){
    let path=[];
    for(let i=0;i<points.length;i++){
      const a=points[(i+points.length-1)%points.length],p=points[i],d=points[(i+1)%points.length];
      if(!cut){path.push(p);continue;}
      const size=cut*chip*(.64+.88*random());
      path.push(mix(p,a,Math.min(.24,size/dist(p,a))),mix(p,d,Math.min(.24,size*(.69+.6*random())/dist(p,d))));
    }
    const L=path.length;
    const edge=path.map((a,i)=>{
      const d=path[(i+1)%L],s=dist(a,d);
      return [(a[1]-d[1])/s,(d[0]-a[0])/s];
    });
    const face=path.map(([x,y],i)=>{
      const [ax,ay]=edge[(i+L-1)%L],[bx,by]=edge[i],k=cut/Math.max(.5,1+ax*bx+ay*by);
      return [x+k*(ax+bx),y+k*(ay+by)];
    });
    const ymin=Math.min(...points.map(p=>p[1])),ymax=Math.max(...points.map(p=>p[1]));
    const cols=face.map(([x,y])=>{
      const d=damp?.55+.46*(y-ymin)/(ymax-ymin)+random()*.13:.91+.14*random();
      const c=color(hue,d);
      if(damp)c.lerp(cool,Math.max(0,.96-y*.78)*(.61+.32*random()));
      return c;
    });
    for(let i=0;i<L;i++){
      const j=(i+1)%L,a=path[i],d=path[j],p=face[i],q=face[j];
      const ca=cols[i],cd=cols[j],front=z1-cut,back=z0+cut;
      const dim=ca.clone().multiplyScalar(.67),end=cd.clone().multiplyScalar(.71);
      quad(b,plane(a,front),plane(a,back),plane(d,back),plane(d,front),dim,dim,end,end);
      if(cut>0){
        const glow=1.13+edge[i][1]*.1;
        const u=ca.clone().multiplyScalar(glow),w=cd.clone().multiplyScalar(glow);
        quad(b,plane(a,front),plane(d,front),plane(q,z1),plane(p,z1),dim,end,w,u);
        quad(b,plane(d,back),plane(a,back),plane(p,z0),plane(q,z0),end,dim,u,w);
      }
      if(i>0&&j!==0){
        tri(b,plane(face[0],z1),plane(p,z1),plane(q,z1),cols[0],ca,cd);
        tri(b,plane(face[0],z0),plane(q,z0),plane(p,z0),cols[0],cd,ca);
      }
    }
  }
  const depth=(z,hue,m,bevel,pts)=>prism(pts,-z,z,hue,m,bevel,1.07,true);
  // Splits start at a bed, tapering and branching into the face.
  function scar(x,y,z,u,h,s,shade) {
    const offset=(a,d)=>[x+u*(a+Math.sin(5*x+3*y)*d*.39),y+d*h,s*(z+.0007)];
    function streak(knots) {
      for(let i=0;i<knots.length-1;i++){
        const [a,b,w]=knots[i],[e,f,w1]=knots[i+1];
        const p=[offset(a-w,b),offset(a+w,b),offset(e+w1,f),offset(e-w1,f)];
        if(s*u*h<0)p.reverse();
        quad(grout,...p,color(shade,.37),color(shade,.55),color(shade,.53),color(shade,.36));
      }
    }
    streak([[0,0,.12],[.27,.15,.043],[.2,.26,.037],[.6,.62,.028],[.54,.72,.018],[1,1,0]]);
    streak([[.41,.46,.034],[-.03,.54,.023],[-.17,.72,0]]);
  }
  function brick(x,y,r,t,z,b=stone,bevel=.03){
    const gap=.005;
    const X=x===-2?x:x+gap,Y=y===0?0:y+gap,R=r===2?2:r-gap,T=t===3?3:t-gap;
    const hue=pick(b===stone?stoneColors:pale);
    depth(z,hue,b,bevel,rect(X,Y,R,T));
    if(t-y<.25)return;
    for(const side of [-1,1]){
      const start=X+bevel*2,run=R-X-4*bevel;
      if(random()<.29){
        const fromTop=random()<.65;
        const flip=random()<.52?1:-1;
        scar(start+run*(flip>0?.23:.78),fromTop?T-bevel-.002:Y+bevel+.002,z,flip*Math.min(run*.59,.075+.12*random()),
          (fromTop?-1:1)*(.13+.115*random()),side,hue);
      }
      // An occasional flaked-off lip or vertical limescale wash.
      for(let k=0;k<4;k++){
        const a=start+run*random(),w=.01+.06*random(),d=.007+random()*.025;
        const p=(i,j)=>[a+i*w,T-bevel-d*j,side*(z+.0005)];
        const chip=[p(-.41,0),p(-.27,.73),p(.13,1),p(.67,0)];
        if(side<0)chip.reverse();
        quad(grout,...chip,color(hue,.72),color(hue,.54),color(hue,.7),color(hue,.84));
      }
      if(y<1.76&&random()<.7){
        const a=start+run*random();
        const count=2+Math.floor(4*random());
        for(let k=0;k<count;k++){
          const w=.02+random()*.026,d=.047+random()*.23;
          const p=(v,j)=>[a+.027*k+v*w,T-bevel-d*j,side*(z+.00045)];
          const strip=[p(-.45,0),p(-.31,.66),p(-.1,1),p(.42,0)];
          if(side<0)strip.reverse();
          quad(rust,...strip,color('#364c4b'),color(hue,.58),color(hue,.64),color('#455d58'));
        }
      }
    }
  }
  const mortar=p=>prism(p,-.147,.147,'#273337',grout,0);
  mortar(rect(-1.956,.035,-.99,2.95));mortar(rect(.99,.035,1.956,2.95));
  mortar(rect(-1,.035,1,.19));mortar(rect(-1,H+F,1,2.95));
  function row(y,t,breaks,z,kind,bevel){
    for(let i=0;i<breaks.length-1;i++)brick(breaks[i],y,breaks[i+1],t,z,kind,bevel);
  }
  row(0,H-F,[-2,-1.23,-.55,.55,1.38,2],.25,jamb,.022);
  for(const s of [-1,1]){
    for(let j=0;j<4;j++){
      const start=H-F+j*F/2,end=start+F/2;
      const bounds=s===1?[F,2]:[-2,-F];
      if((j===1&&s===-1)||(j===2&&s===1))bounds.splice(1,0,s*1.58);
      row(start,end,bounds,.181+.019*random(),stone,.035);
    }
  }
  row(2.21,2.716,[-2,-1.43,-.48,.49,1.44,2],.188,stone,.034);
  row(2.716,2.801,[-2,-.79,.72,2],.221,jamb,.012);
  row(2.801,3,[-2,-1.27,-.32,.65,1.56,2],.25,jamb,.025);
  // Cut sixteen voussoirs between the square masonry and circular sleeve.
  for(let i=0;i<16;i++){
    const a=i*pi/8,d=(i+1)*pi/8;
    const edge=t=>F/Math.max(Math.abs(Math.sin(t)),Math.abs(Math.cos(t)));
    const at=(t,r)=>radial(t,r).slice(0,2);
    mortar([at(a,.832),at(a,edge(a)),at(d,edge(d)),at(d,.832)]);
    const u=a+.005,w=d-.005;
    const points=[at(u,.835),at(u,edge(u)-.005),at(w,edge(w)-.005),at(w,.835)];
    depth(.211+.008*random(),pick(pale),jamb,.022,points);
  }
  // Axial profiles in radius / depth. A hollow sleeve connects both grates.
  function turn(m,profile,N,x,y,hue,a0=0){
    for(let i=0;i<N;i++){
      const a=i*pi*2/N+a0,d=(i+1)*pi*2/N+a0;
      const k=.88+.19*random();
      for(let j=0;j<profile.length;j++){
        const [r,z,v=1]=profile[j],[r1,z1,w=1]=profile[(j+1)%profile.length];
        const at=(t,r,h)=>radial(t,r,h,x,y);
        const c=color(hue,k*v),c1=color(hue,k*w);
        const oxid=Math.max(0,-Math.sin(a)-.37)*random();
        if(m===brass){c.lerp(color('#399288'),oxid*.63);c1.lerp(color('#33766b'),oxid*.72)}
        quad(m,at(a,r,z),at(d,r,z),at(d,r1,z1),at(a,r1,z1),c,c,c1,c1);
      }
    }
  }
  turn(iron,[[.702,-.16,.7],[.831,-.16],[.831,.16],[.702,.16,.67]],48,0,H,'#394447');
  for(const s of [-1,1]){
    const spin=(m,p,n,x,y,hue,a=0)=>turn(m,s>0?p:p.map(([r,z,k])=>[r,-z,k]).reverse(),n,x,y,hue,a);
    spin(iron,[[.688,.127,.52],[.87,.127],[.87,.199],[.854,.22,1.26],
      [.71,.22],[.688,.193,.81]],48,0,H,'#413e39');
    spin(brass,[[.723,.217],[.837,.217],[.827,.232,1.38],[.735,.232,1.1]],48,0,H,'#996643');
    spin(iron,[[.686,.178,.66],[.731,.212],[.73,.226,1.4],[.701,.23,1.2],[.686,.209]],48,0,H,'#636c65');
    for(let i=0;i<16;i++){
      const a=(i+.5)*pi/8,[x,y]=radial(a,.779);
      spin(iron,[[0,.229],[.043,.229],[.043,.236],[.036,.239],[.03,.249,1.48],[0,.249,1.1]],6,x,y,'#464942',a);
    }
  }
  // Square bars with rolled edges, cross-straps and individually peened rivets.
  for(let i=-3;i<=3;i++){
    const x=i*.183,h=Math.sqrt(.734*.734-x*x),w=i===0?.041:.033;
    prism(rect(x-w,H-h,x+w,H+h),-.045,.045,pick(['#404a4c','#4a504e','#535650']),iron,.009);
    for(const s of [-1,1]){
      for(let j=0;j<4;j++){
        const y=H-h+.075+random()*h*1.75;
        const a=x+(random()-.5)*.022;
        const l=.01+.095*random(),w=.004+.008*random();
        const patina=[[a-w,y,s*.0459],[a+w,y+.19*l,s*.0459],[a+.14*w,y+l,s*.0459],[a-.47*w,y+.68*l,s*.0459]];
        if(s<0)patina.reverse();
        quad(rust,...patina,color('#6d3f24'),color('#8c502d'),color('#54534a'),color('#6c452c'));
      }
    }
  }
  for(const y of [H-.285,H+.285]){
    for(const s of [-1,1]){
      const lower=s===1?.041:-.079;
      prism(rect(-.672,y-.047,.672,y+.047),lower,lower+.038,'#57615c',iron,.008);
      for(let i=-3;i<=3;i++){
        const cap=[[0,.075],[.024,.075],[.024,.085],[.015,.093,1.19],[0,.094,1.12]];
        turn(brass,s>0?cap:cap.map(([r,z,k])=>[r,-z,k]).reverse(),8,i*.183,y,'#ab7951');
      }
    }
  }
  // Cushions of moss gather above the damp ledge, out of the water's path.
  function tuft(x,y,z,len,s){
    for(let i=0;i<12;i++){
      const t=i/11,q=x+(t-.5)*len,r=(.027+random()*.047)*(1.27-Math.abs(.5-t));
      const p=(u,h,w)=>[q+r*u,y+r*h,s*(z+w*r*.71)];
      const tips=Array.from({length:7},(_,k)=>p(Math.cos(k*pi*2/7),Math.sin(k*pi*2/7)*.63,.07));
      for(let j=0;j<7;j++){
        const a=tips[j],b=tips[(j+1)%7],c=color(pick(['#567342','#6b8847','#547c49','#669056']));
        tri(moss,...(s>0?[a,b]:[b,a]),p(0,.16,.52),c.clone().multiplyScalar(.76),c.clone().multiplyScalar(.85),c.clone().multiplyScalar(1.11));
      }
      if(i%4===1){
        for(let n=0;n<4;n++){
          const sign=n%2?1:-1,dx=sign*(.44+random()*.74),L=.91+1.47*random();
          const leaf=[p(0,.07,.2),p(dx*.55-.32,L*.51,.42),p(dx,L,.53),p(dx*.55+.35,L*.51,.39)];
          const c=p(dx*.54,L*.48,.69);
          for(let k=0;k<4;k++){
            const a=leaf[k],b=leaf[(k+1)%4];
            tri(moss,a,b,c,color('#5d8338'),color('#7c9c46'),color('#649042'));
            tri(moss,b,a,c,color('#90a943'),color('#65944b'),color('#9cb356'));
          }
        }
      }
    }
  }
  for(const side of [-1,1]){
    tuft(-1.3,.192,.19,.77,side);tuft(.69,.19,.194,.39,side);
    tuft(1.71,.182,.198,.24,side);tuft(-1.2,1.19,.179,.28,side);
    tuft(-.84,.191,.203,.16,side);
  }
  for(const b of batches){
    const geo=new THREE.BufferGeometry();
    for(const [name,data,n] of [['position',b.v,3],['color',b.c,3],['uv',b.uv,2]])geo.setAttribute(name,new THREE.Float32BufferAttribute(data,n));
    geo.computeVertexNormals();
    const mat=new THREE.MeshStandardMaterial({name:b.name,roughness:b.roughness,metalness:b.metalness,vertexColors:true});
    const mesh=new THREE.Mesh(geo,mat);mesh.name=b.name;root.add(mesh);
  }
  return root;
}
