import * as THREE from 'three';

export const view=[.87,.49,1];

export function createProp(){
  const log=new THREE.Group();
  log.name='Fallen log';
  let seed=50742231;
  const rnd=(lo=0,hi=1)=>lo+(hi-lo)*((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const V=(x,y,z)=>new THREE.Vector3(x,y,z),C=h=>new THREE.Color(h);
  const X=V(1,0,0),Y=V(0,1,0),cos=Math.cos,sin=Math.sin,pi=Math.PI,tau=2*pi;
  const radial=a=>V(0,cos(a),sin(a));
  function batch(name,roughness=.93,double=false){
    const pos=[],clr=[],idx=[];
    function vert(p,c){
      pos.push(p.x,Math.max(0,p.y),p.z);
      clr.push(c.r,c.g,c.b);return pos.length/3-1;
    }
    function loft(a,b,loop=true){
      for(let i=0;i<a.length-(loop?0:1);i++){
        const j=(i+1)%a.length;
        idx.push(a[i],a[j],b[i],b[i],a[j],b[j]);
      }
    }
    function close(ids,p,flip=false){
      ids.forEach((a,i)=>{const b=ids[(i+1)%ids.length];idx.push(p,flip?b:a,flip?a:b)});
    }
    function build(){
      const g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
      g.setAttribute('color',new THREE.Float32BufferAttribute(clr,3));
      g.setIndex(idx);g.computeVertexNormals();
      const m=new THREE.MeshStandardMaterial({name,roughness,vertexColors:true,side:double?THREE.DoubleSide:THREE.FrontSide});
      const part=new THREE.Mesh(g,m);part.name=name;log.add(part);
    }
    return {idx,vert,loft,close,build};
  }
  const bark=batch('Oxide brown plates of bark'),wood=batch('Golden sapwood and old growth rings',.81),
    fissure=batch('Drying checks in the end grain',1,true), moss=batch('Cushions of feather moss'),
    frond=batch('Fern pinnae and moss shoots',.87,true), shelf=batch('Russet and cream bracket fungus',.71);

  const L=-1.467,R=1.54;
  const axis=x=>V(x,.408+.034*sin(x*2.2)+.017*x,.048*cos(x*2.54)-.033*x);
  const girth=(x,a)=>.394+x*.025+.021*cos(3*a+x*1.14)+.008*sin(a*6+.81*x)+.005*cos(13*a+x*.8);
  const end=(right,a)=>right?R+.008*sin(4*a)+.004*cos(11*a):
    L+.064*sin(5*a)+.031*sin(11*a+.51)+.038*cos(18*a);
  const skin=(x,a,r=0)=>axis(x).addScaledVector(radial(a),girth(x,a)+r);
  const n=64;
  const cuts=[[],[]];
  let last;
  for(let i=0;i<=14;i++){
    const row=[];
    for(let j=0;j<n;j++){
      const a=j*tau/n, f=i/14,x=end(false,a)*(1-f)+end(true,a)*f;
      const p=skin(x,a);
      if(i===0)cuts[0].push(p);
      if(i===14)cuts[1].push(p);
      const bare=(a>1.36&&a<2.08&&Math.abs(x-.06)<.59) || (a>4.31&&a<4.98&&Math.abs(x-.71)<.47);
      row.push(bark.vert(p,C(bare?0xb8703c:0x432a20).multiplyScalar(rnd(.82,1.14))));
    }
    if(last)bark.loft(last,row);last=row;
  }

  // Warped, bevelled strips peel away in patches to expose the cambium.
  const stripCount=17,dA=tau/stripCount;
  function line(x,j){return j*dA+.072*sin(2.45*x+j*dA*2)+.033*sin(5.42*x+j*dA*3)}
  function plate(index,lo,hi){
    const count=Math.max(3,Math.ceil((hi-lo)*4.3));
    const skew=rnd(-.063,.061),slant=rnd(-.047,.064), mid=rnd(.34,.67);
    const tint=C([0x804628,0x723c27,0x945533,0x73402c,0x83482d,0x683a25][index%6]).multiplyScalar(rnd(.86,1.18));
    const first=lo===L,final=hi===R;
    const profile=[[.005,-.016,.46],[.046,.021,.68],[.15,.046,1.15],[mid,.058,1.05],[.86,.04,.89],[.958,.026,.65],[.984,-.018,.48]];
    let prev;
    const ridge=[];
    for(let k=0;k<=count;k++){
      const row=[],points=[],f=k/count;
      const x=lo*(1-f)+hi*f;
      const bevel=k===0||k===count;
      const w=bevel?rnd(.62,.93):rnd(.93,1);
      const off=rnd(-.006,.008);
      for(const [q,r,brightness] of profile){
        const h=(q-.5)*w+.5,a=line(x,index)*(1-h)+line(x,index+1)*h;
        const u=first?end(false,a)+.018:lo+skew*(q-.5);
        const v=final?end(true,a)-.016:hi+slant*(q-.5);
        const p=skin(u*(1-f)+v*f,a,r>0?r*(bevel?.52:1)+off:r);
        if(jagged(index,k,count,q))p.x+=.012;
        points.push(p);
        const color=tint.clone().multiplyScalar(brightness*rnd(.86,1.14)*(bevel?.83:1));
        if(p.y<.17)color.multiplyScalar(.63);
        row.push(bark.vert(p,color));
      }
      if(prev)bark.loft(prev,row,false);
      if(!k||k===count){
        const center=points[0].clone().lerp(points.at(-1),.5);
        bark.close(row,bark.vert(center,tint.clone().multiplyScalar(.6)),!k);
      }
      ridge.push(points);prev=row;
    }
    function jagged(j,k,c,q){return (j+k)%3===0&&k>0&&k<c&&q>.13&&q<.8}
    if(count>=4){
      let prev;
      const a=index%2===0?2:3;
      for(let i=0;i<ridge.length;i++){
        const row=ridge[i],u=rnd(.26,.64),w=.14*sin(pi*i/count)+.004;
        const ids=[];
        for(const [s,c] of [[u-w,.92],[u,.57],[u+w,.61]]){
          const p=row[a].clone().lerp(row[a+1],s);
          p.lerp(axis(p.x),-.007);
          ids.push(bark.vert(p,tint.clone().multiplyScalar(c)));
        }
        if(prev)bark.loft(prev,ids,false);prev=ids;
      }
    }
  }
  for(let i=0;i<stripCount;i++){
    const y=rnd(-.94,.47),z=rnd(.6,1.04);
    if(i===4||i===5){
      plate(i,L,-.6+(i-4)*.26);plate(i,(i-4)*.37+.35,R);
    }else if(i===12){
      plate(i,L,.33);plate(i,1.09,R);
    }else if(i%4===2)plate(i,L,R);
    else {
      plate(i,L,y-.008);
      if(i%3===0){plate(i,y+.006,z);plate(i,z+.016,R)}
      else plate(i,y+.009,R);
    }
  }

  // Fibres left behind where the bark has come away.
  for(const [x0,x1,a] of [[-.53,.27,1.68],[-.43,.29,1.72],[-.19,.28,1.77],
      [-.16,.52,1.92],[-.19,.63,1.99],[.42,1.01,4.58],[.51,.93,4.67],[.64,1.02,4.7]]){
    let prev;
    for(let i=0;i<=10;i++){
      const t=i/10,x=x0*(1-t)+x1*t,b=a+.037*sin(x*4.8+a),d=.014*sin(pi*t)+.001;
      const row=[wood.vert(skin(x,b-d,.005),C(0xd39050)),wood.vert(skin(x,b,.007),C(0x9e572a)),
        wood.vert(skin(x,b+d,.005),C(0x955128))];
      if(prev)wood.loft(prev,row,false);
      prev=row;
    }
  }

  // Off-centre annual rings are actual shallow relief, including split outer sapwood.
  function endGrain(right){
    const s=right?1:-1;
    const origin=axis(right?R:L).add(V(.004*s,-.036,.042));
    const rim=cuts[+right];
    const point=(a,k,relief=0)=>{
      const q=end(right,a);
      const r=k+.015*k*(1-k)*sin(a*5)+.013*sin(28*k+2*a)*sin(pi*k);
      const p=origin.clone().lerp(skin(q,a),r);
      p.x=origin.x+(q-origin.x)*r*r+relief*s;
      return p;
    };
    let old;
    const bands=[[1,0,0x532d1a],[.964,.004,0x6d351b],[.942,.007,0xc58949],[.902,.011,0xf2c780],
      [.846,.011,0xe4aa66],[.819,.01,0xb16b34],[.8,.011,0xd89953],[.73,.011,0xe7b570],
      [.706,.01,0xb86e39],[.68,.011,0xe3a15d],[.574,.01,0xd68e4b],[.549,.009,0xa35a30],
      [.518,.01,0xc78043],[.432,.011,0xe0a262],[.402,.01,0xac5e32],[.377,.011,0xc87d3d],
      [.282,.011,0xd49050],[.25,.009,0x9d522b],[.223,.011,0xd28a49],[.141,.011,0xd09553],
      [.117,.009,0x964f28],[.091,.011,0xc87d46],[.055,.011,0xb26b37]];
    for(const [k,r,h] of bands){
      const row=rim.map((v,i)=>wood.vert(k===1?v:point(i*tau/n,k,r),C(h).multiplyScalar(rnd(.93,1.05)*(right?1:.9))));
      if(old)right?wood.loft(old,row):wood.loft(row,old);
      old=row;
    }
    wood.close(old,wood.vert(origin.clone().addScaledVector(X,.012*s),C(0x813c23)),!right);
    function check(angle,from,to,size,turn){
      let prev;
      for(let i=0;i<=8;i++){
        const f=i/8,k=from*(1-f)+to*f;
        const a=angle+turn*f+sin(f*11)*size*2;
        const row=[-1,0,1].map(h=>fissure.vert(point(a+h*size*(1.01-f)/k,k,right?.016:.033),
          C(h===1?0x844525:0x4b2718)));
        if(prev)fissure.loft(prev,row,false);prev=row;
      }
    }
    check(.48,.99,.64,.023,.12);
    check(2.13,.986,.28,.038,-.18);
    check(2.086,.72,.43,.019,.19);
    check(3.69,.975,.71,.028,-.07);
    check(5.22,.956,.37,.032,.25);
  }
  endGrain(false);endGrain(true);

  // Long broken fibres remain on the ragged end.
  for(let i=0;i<18;i++){
    const a=i*tau/18+rnd(-.093,.093),r=rnd(.48,.96),l=rnd(.035,.182);
    const origin=axis(L).addScaledVector(radial(a),r*girth(L,a)).addScaledVector(X,.076);
    const u=radial(a),w=radial(a+pi*.5),row=[];
    const shade=C(i%3?0x9b5d32:0x693c25);
    for(let j=0;j<5;j++){
      const p=origin.clone().addScaledVector(u,.062*cos(j*tau/5)).addScaledVector(w,.072*sin(j*tau/5));
      row.push(wood.vert(p,shade));
    }
    wood.close(row,wood.vert(origin.clone().addScaledVector(X,-l-.1).addScaledVector(w,rnd(-.023,.024)),C(0xe3a65f)),true);
  }

  // Old stubs still show the flare where the branch met the trunk.
  function stub(x,a,d,length,r,broken=false){
    const center=skin(x,a,-.068),u=X.clone().addScaledVector(d,-X.dot(d)).normalize(),w=d.clone().cross(u);
    let last;
    const n=18,crack=Array.from({length:n},()=>rnd(-.047,.037));
    const shape=[[0,1.61,0x4d2b1d],[.18,1.41,0x8b4d2b],[.38,1.09,0x743a20],[.69,1,0x84472c],
      [.96,.875,0x663924],[1,.81,0xa56334],[1.01,.768,0xe8bd7b],[1.016,.62,0xdba263],
      [1.014,.54,0xb47238],[1.019,.44,0xe3ab6a],[1.016,.32,0xb46b33],[1.021,.21,0xd18c48],[1.02,.13,0x965329]];
    for(const [z,k,color] of shape){
      const row=[];
      for(let j=0;j<n;j++){
        const b=j*tau/n+.07*z;
        const rr=r*k*(1+.084*sin(b*6+z*.4));
        const h=length*z+(broken?crack[j]:.006*cos(3*b))*Math.min(1,z**5)*k;
        const p=center.clone().addScaledVector(d,h).addScaledVector(u,rr*cos(b)).addScaledVector(w,rr*sin(b));
        row.push(bark.vert(p,C(color).multiplyScalar(z<1?.84+.38*sin(b*6):rnd(.92,1.09))));
      }
      if(last)bark.loft(last,row);
      last=row;
    }
    bark.close(last,bark.vert(center.clone().addScaledVector(d,1.02*length),C(0x86411e)));
  }
  stub(-.726,-.17,V(-.34,.9,-.25).normalize(),.546,.149,true);
  stub(.615,1.31,V(.57,.27,.78).normalize(),.337,.136);
  stub(.41,-1.15,V(-.25,.44,-.86).normalize(),.432,.118,true);
  stub(-.83,-1.85,V(-.36,-.27,-.86).normalize(),.244,.091);

  // Shaggy mats wrap around the relief of the bark. Each one ends in a rolled edge.
  function cushion(x,a,width,breadth,h,tone){
    const count=16,phase=rnd(0,tau);
    function point(b,k,dy){
      const f=1+.18*sin(b*3+phase)+.11*cos(b*6);
      return skin(x+cos(b)*width*k*f,a-sin(b)*breadth*k*f,dy);
    }
    let last;
    for(const [k,r,c] of [[1.04,-.023,0x263e20],[1,.05,0x304d23],[.88,.059+h*.42,0x536e28],[.6,.063+h*.86,0x708d2f],[.3,.066+h,0x649130]]){
      const row=[];
      for(let j=0;j<count;j++){
        const b=j*tau/count;
        const p=point(b,k,r+rnd(-.007,.007));
        row.push(moss.vert(p,C(c).multiplyScalar(tone*rnd(.77,1.13))));
      }
      if(last)moss.loft(last,row);last=row;
    }
    moss.close(last,moss.vert(skin(x,a,.069+h),C(0x769832).multiplyScalar(tone)));
    for(let i=0;i<6;i++){
      const b=rnd(0,tau),p=point(b,rnd(.1,.7),.06+h*.67);
      for(let j=0;j<4;j++){
        const t=tau*j/4+rnd(-.35,.35),d=V(cos(t),0,sin(t)),w=V(-sin(t),0,cos(t));
        const q=p.clone().addScaledVector(Y,rnd(.03,.065)).addScaledVector(d,.027);
        const c=C(j%2?0x90a738:0x52732f).multiplyScalar(tone);
        const ids=[frond.vert(p,c.clone().multiplyScalar(.64)),frond.vert(q.clone().addScaledVector(w,.018),c),
          frond.vert(q.clone().addScaledVector(d,.032).addScaledVector(Y,.016),c.clone().multiplyScalar(1.16)),
          frond.vert(q.clone().addScaledVector(w,-.018),c)];
        frond.idx.push(ids[0],ids[1],ids[2],ids[0],ids[2],ids[3]);
      }
    }
  }
  [
    [-1.18,.186,.227,.51,.038,.96],[-1.03,.55,.253,.46,.029,.89],[-.66,.43,.32,.67,.052,.94],
    [-.84,1.038,.164,.298,.026,.79],[-.45,.96,.216,.31,.029,.86],[-.41,-.47,.38,.56,.058,.92],
    [-.142,-.04,.424,.69,.081,1],[.196,.175,.267,.49,.047,1.04],[.086,.631,.207,.33,.031,.9],
    [-.071,-.804,.207,.395,.043,.84],[-.86,-.79,.284,.45,.037,.81],
    [.781,.138,.231,.53,.048,.92],[1.047,-.176,.263,.548,.037,.95],[1.146,.383,.221,.459,.04,1],
    [1.23,.85,.118,.257,.029,.86],[1.015,-.76,.173,.29,.022,.72],[.818,-.629,.143,.256,.023,.88]
  ].forEach(q=>cushion(...q));

  function fungus(x,a,s){
    const p=skin(x,a,.034),sign=Math.sign(a);
    const count=20;
    let last;
    for(const [r,h,c] of [[.25,-.21,0xb27747],[.82,-.144,0xdfbd7b],[.981,-.038,0xffdfa1],
      [1,.048,0xf8ce80],[.924,.092,0xd2782d],[.782,.153,0x9d4822],[.73,.185,0xe58a31],[.56,.232,0xc25e25],[.3,.32,0x8b371c]]){
      const row=[];
      for(let j=0;j<count;j++){
        const b=tau*j/count,f=r*s*(1+.048*cos(5*b)+.032*sin(7*b));
        const q=p.clone().add(V(cos(b)*f,(h+.042*sin(3*b)+.078*cos(b))*s,-.81*sin(b)*f+.157*sign*s));
        row.push(shelf.vert(q,C(c).multiplyScalar(rnd(.93,1.07))));
      }
      if(last)shelf.loft(last,row);else shelf.close(row,shelf.vert(p.clone().addScaledVector(Y,-.23*s),C(0xa96c40)),true);
      last=row;
    }
    shelf.close(last,shelf.vert(p.clone().addScaledVector(Y,.37*s),C(0x993a19)));
  }
  fungus(-1.184,1.55,.153); fungus(-.958,1.323,.211);fungus(-.77,1.61,.126);
  fungus(-1.051,1.819,.166);fungus(.89,-1.48,.185);fungus(1.122,-1.703,.133);

  // A single small fern rooted in the damp seam on top of the log.
  function fern(x,a,scale){
    const root=skin(x,a,.087);
    for(let i=0;i<7;i++){
      const angle=tau*i/7,dir=V(cos(angle),0,sin(angle)),side=dir.clone().cross(Y);
      const len=scale*rnd(.75,1.12),reach=rnd(.53,1.23);
      function at(f){
        return root.clone().addScaledVector(dir,len*reach*(.24*f+.73*f*f))
          .addScaledVector(Y,len*sin(f*1.97)*(1.5-reach*.48));
      }
      let last;
      for(let j=0;j<=9;j++){
        const t=j/9,p=at(t);
        const row=[-1,1].map(s=>frond.vert(p.clone().addScaledVector(side,s*.006),C(0x8c9d37)));
        if(last)frond.loft(last,row,false);last=row;
        if(j<2)continue;
        for(const s of [-1,1]){
          const d=at(t+.06).sub(at(t-.06)).normalize();
          const width=len*(.02+.21*sin(pi*(j-.6)/9));
          const tip=p.clone().addScaledVector(side,width*s).addScaledVector(d,width*.68);
          const m=p.clone().lerp(tip,.47).addScaledVector(Y,.012);
          const c=C(0x336b2e).lerp(C(0xa6bb42),t*.82);
          const ids=[frond.vert(p,c.clone().multiplyScalar(.66)),frond.vert(m.clone().addScaledVector(d,.31*width),c),
            frond.vert(tip,c.clone().multiplyScalar(1.17)),frond.vert(m.clone().addScaledVector(d,-.28*width),c.clone().multiplyScalar(.81))];
          frond.idx.push(ids[0],ids[1],ids[2],ids[0],ids[2],ids[3]);
        }
      }
    }
  }
  fern(.025,-.06,.347);
  bark.build();wood.build();fissure.build();moss.build();frond.build();shelf.build();
  return log;
}
