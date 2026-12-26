import * as THREE from 'three';

// 몬스테라 | Monstera deliciosa. Soil line and adventitious roots at y = 0.
export const view = [.134, .266, 1];

export function createProp(){
  const plant=new THREE.Group();
  plant.name='몬스테라';
  const {PI,sin,cos,abs,min,max,pow}=Math, tau=2*PI;
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const up=V(0,1,0), ray=a=>V(sin(a),0,cos(a));
  const color=(c,k=1)=>(c.isColor?c.clone():new THREE.Color(c)).multiplyScalar(k);
  const clamp=x=>max(0,min(1,x));
  const mix=(a,b,t)=>color(a).lerp(color(b),clamp(t));
  let seed=30719;
  const rnd=(a,b)=>a+(b-a)*(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
  function batch(name,roughness,two=false){
    const p=[],c=[],weights=[],uv=[],indices=[];
    function push(q,col,w,u,t) {
      p.push(q.x,q.y,q.z);c.push(col.r,col.g,col.b);
      weights.push(clamp(w));uv.push(u,t);return weights.length-1;
    }
    function tri(a,b,d) {
      if(a!==b&&b!==d&&d!==a)indices.push(a,b,d);
    }
    function quad(a,b,d,e,reverse=false){
      if(reverse) {tri(a,e,b);tri(b,e,d);}
      else {tri(a,b,e);tri(b,d,e);}
    }
    function finish(){
      const geo=new THREE.BufferGeometry();
      for(const [key,arr,n]of [['position',p,3],['color',c,3],['uv',uv,2],['windWeight',weights,1]])
        geo.setAttribute(key,new THREE.Float32BufferAttribute(arr,n));
      geo.setIndex(indices);geo.computeVertexNormals();
      const mat=new THREE.MeshStandardMaterial({name,roughness,vertexColors:true,
        side:two?THREE.DoubleSide:THREE.FrontSide});
      const mesh=new THREE.Mesh(geo,mat);mesh.name=name;plant.add(mesh);
    }
    return {push,tri,quad,finish};
  }
  const lamina=batch('Monstera | waxy emerald blades and lime veins',.462,true);
  const stalk=batch('Monstera | petioles, jointed vine and aerial roots',.678);
  const bud=batch('Monstera | unfurling leaf and sheathing cataphylls',.538,true);
  const nodes=[
    V(0,0,0),V(-.023,.073,.002),V(-.007,.136,-.024),V(.027,.206,-.041),
    V(.038,.282,-.074),V(.028,.353,-.09),V(.004,.424,-.102),V(-.021,.505,-.113),
    V(-.036,.583,-.118),V(-.022,.67,-.143),V(.012,.736,-.17)
  ];
  const vineWind=q=>.125*clamp(q.y/.736)**1.4;
  function tube(path,radii,colors,wind,n=7){
    let previous,axis;
    const m=path.length-1;
    for(let i=0;i<=m;i++){
      const T=path[min(m,i+1)].clone().sub(path[max(0,i-1)]).normalize();
      if(!axis)axis=abs(T.x)>.84?V(0,0,1):V(1,0,0);
      axis=axis.clone().addScaledVector(T,-T.dot(axis)).normalize();
      const N=axis.clone().cross(T),ring=[];
      for(let k=0;k<n;k++){
        const a=tau*k/n,dir=N.clone().multiplyScalar(cos(a)).addScaledVector(axis,sin(a));
        const r=radii[i]*(1+.033*sin(a*3+i*.18));
        const q=path[i].clone().addScaledVector(dir,r);
        q.y=max(0,q.y);
        const value=.944+.088*sin(a*3+.058*i)+.126*cos(a-.85)+dir.y*.117;
        ring.push(stalk.push(q,color(colors[i],value),wind[i],k/n,i/m));
      }
      if(previous)for(let k=0;k<n;k++){
        const j=(k+1)%n;
        stalk.quad(previous[k],previous[j],ring[j],ring[k]);
      }
      if(i===0||i===m){
        const center=stalk.push(path[i],color(colors[i]),wind[i],.5,.5);
        for(let k=0;k<n;k++) {
          const j=(k+1)%n;
          if(i===0)stalk.tri(ring[j],ring[k],center);else stalk.tri(ring[k],ring[j],center);
        }
      }
      previous=ring;
    }
  }
  const vine=[],thick=[],bark=[];
  for(let i=1;i<nodes.length;i++){
    const a=nodes[i-1],b=nodes[i],R=.039-.00195*i;
    for(const [f,k,c] of [[0,1.096,0x65542c],[.177,1.025,0x9e813a],[.781,.953,0x456129],
      [.864,1.124,0x839533]]){
      vine.push(a.clone().lerp(b,f));thick.push(R*k);
      bark.push(mix(c,0x7bae3f,i*.041));
    }
  }
  vine.push(nodes[10]);thick.push(.017);bark.push(0x86a732);
  tube(vine,thick,bark,vine.map(vineWind),9);
  // Eroded tan root sheaths become green at new growth on the climbing stem.
  for(const [i,a,reach,h] of [[1,.38,.192,.032],[1,-1.19,.179,.039],[2,1.86,.158,.076],
    [3,2.93,.169,.107],[4,-.79,.176,.155],[5,.96,.139,.201],[7,-2.54,.188,.318]]){
    const path=[nodes[i]];
    const point=(f,y,twist)=>ray(a+twist).multiplyScalar(reach*f).add(V(0,y,0));
    path.push(point(.258,nodes[i].y-.016,.058),point(.454,h,.16),
      point(.565,h*.526,.27),point(.742,.023,.211),point(1,.002,.013));
    tube(path,[.014,.012,.011,.011,.0083,.0039],
      [0x566b2d,0x867037,0x8a582e,0x734028,0x673e2b,0x422421],
      path.map((p,j)=>vineWind(nodes[i])*(1-j/5)),6);
  }

  // Each secondary vein runs from a point on the midrib to a point on the
  // cordate margin. Neighboring sectors part along closed windows or open
  // slits. The openings are boundaries of the actual mesh.
  const rails=[[0,0,0],[.018,.091,-.167],[.052,.223,-.181],
    [.099,.377,-.061],[.155,.443,.151],[.24,.425,.369],
    [.365,.341,.562],[.52,.246,.719],[.695,.149,.84],[.864,.061,.923],[1,0,1]];
  function cubic(arr,f){
    const k=min(9,Math.floor(f)),a=arr[max(0,k-1)],b=arr[k],c=arr[k+1],d=arr[min(10,k+2)],u=f-k;
    return b.map((x,i)=>x+.5*u*((c[i]-a[i])+u*(2*a[i]-5*x+4*c[i]-d[i]
      +u*(3*(x-c[i])+d[i]-a[i]))));
  }
  function leaf(node,base,length,yaw,pitch,droop,roll,width,age,low,high,arch) {
    const root=nodes[node],R=ray(yaw+PI/2),F=ray(yaw);
    const start=vineWind(root),baseW=.283+.176*base.y;
    const petiole=new THREE.CubicBezierCurve3(root,
      root.clone().add(V(.12*base.x,.194*(base.y-root.y),.047)),
      base.clone().add(V(-.22*base.x,-arch,-.16*base.z)),base);
    const path=petiole.getPoints(10),radii=[],colors=[],wind=[];
    const thickness=.0089+.008*length;
    for(let i=0;i<=10;i++){
      const t=i/10;
      radii.push(thickness*(1.135-.47*t+.235*max(0,(t-.825)/.175)));
      colors.push(mix(0x37622a,0x86ae39,t*.941));
      wind.push(start+(baseW-start)*t**1.28);
    }
    tube(path,radii,colors,wind,8);
    // Clasping papery wing on the lower petiole.
    const dir=base.clone().sub(root);dir.y=0;dir.normalize();
    const side=dir.clone().cross(up);
    let last;
    for(let i=0;i<5;i++){
      const t=i/4,p=path[i],ids=[];
      for(let j=-2;j<=2;j++){
        const a=j*.84;
        const q=p.clone().addScaledVector(side,sin(a)*thickness*(1.69-.53*t))
          .addScaledVector(dir,cos(a)*thickness*(1.69-.36*t));
        q.y+=t**3*(.06-.034*abs(j));
        const col=node<5?mix(0x7a5029,0xd1a461,t):mix(0x63802b,0xb4c74e,t);
        ids.push(bud.push(q,color(col,1-.067*abs(j)),wind[i],.5+j/4,t));
      }
      if(last)for(let j=1;j<5;j++)bud.quad(last[j-1],last[j],ids[j],ids[j-1]);
      last=ids;
    }

    const twist=rnd(-.284,.286),sway=rnd(-.038,.038);
    const frame=(x,y,h)=>{
      const a=pitch+droop*y, b=roll+twist*y;
      const lat=x*cos(b)-h*sin(b),rise=h*cos(b)+x*sin(b);
      return base.clone()
        .addScaledVector(F,length*((sin(a)-sin(pitch))/droop+rise*sin(a)))
        .addScaledVector(up,length*((cos(a)-cos(pitch))/droop+rise*cos(a)))
        .addScaledVector(R,length*(lat+sway*sin(PI*y)));
    };
    for(const sign of [-1,1]){
      const scale=width*rnd(.956,1.042);
      const skeleton=rails.map(([u,x,y],i)=>[
        u,x*scale*(1+.024*sin(i*2+node)),i===0||i===10?y:y+rnd(-.023,.02)
      ]);
      const phase=rnd(-PI,PI);
      const radials=age>0?[0,.026,.102,.163,.241,.317,.379,.486,.623,.79,.937,1]:[0,.027,.236,.565,.902,1];
      const cache=new Map();
      function point(s,k,vein=false,edge=false){
        const r=radials[k];
        if(s===0||s===10)k=0;
        const key=s*100+k;
        if(cache.has(key))return cache.get(key);
        const [u,lateral,terminal]=cubic(skeleton,s);
        const t=u+(terminal-u)*r+.035*lateral*sin(PI*r);
        const rim=r**9;
        const x=lateral*r*(1+rim*(.037*cos(tau*s)+.027*sin(2.94*s+phase)));
        const flute=(cos(s*tau)+.35*sin(s*PI*3.75+phase));
        const fold=x*(.178-.41*r+.136*sin(s*1.79+phase)*r**2)
          +lateral*.052*flute*sin(r*PI*.837)+.01*(1-r)**5*(1-t)
          +.046*lateral*rim*sin(4.79*s+phase);
        const q=frame(sign*x,t,fold);
        let col=mix(low,high,.131+(.53*r+.241*t)+.167*sin(s*2.16+node+r));
        col=color(col,.668+.115*flute+.076*r+.087*cos(s*PI*.7+phase)+.046*sin(s*5.9+r*14));
        if(k===0)col=mix(0x97b747,0x54963b,t);
        else if(k===1)col=mix(col,0x4f863e,.13);
        else if(vein&&s>=3&&s<=7)col=mix(col,0x89af4d,(1-r)*.343+.032);
        if(edge)col=mix(col,0x76a546,.031);
        if(r===1)col=mix(col,0x75ad45,.061);
        const w=baseW+(1-baseW)*clamp(.339*r+1.003*abs(t));
        const idx=lamina.push(q,col,w,.5+sign*x,.22+.758*t);
        cache.set(key,idx);return idx;
      }
      for(let j=0;j<10;j++) {
        const center=j+rnd(.426,.568);
        const split=age===2?(j>=3&&j<=7||j===2&&rnd(0,1)>.648||j===8&&rnd(0,1)>.784)
          :age===1?j===4||j===6:false;
        const hole=age===2&&j>=2&&j<=6&&rnd(0,1)>(j===2?.5:.079);
        const end=hole?7:split?min(7,Math.floor(rnd(3,7))):11;
        const holeWidth=rnd(.105,.194);
        const open=rnd(.054,.094),skew=rnd(-.056,.054);
        let prev;
        for(let k=0;k<radials.length;k++){
          const r=radials[k];
          const gap=hole&&k>=2&&k<=5?[0,.834,1,.689][k-2]*holeWidth:
            split&&k>end?open*(k===11?2.47:k===10?1.41:.69+.36*r):0;
          const mid=k===0?j+.5:center+skew*r+.044*sin(4.14*r+phase);
          const a=point(j,k,true),b=point(mid-gap,k,false,gap>0);
          const c=gap===0?b:point(mid+gap,k,false,true),d=point(j+1,k,true);
          const veinWidth=.014+.027*(1-r);
          const u=(j>=3&&j<=7&&age>0)?point(j+veinWidth,k):a;
          const v=(j>=2&&j<=6&&age>0)?point(j+1-veinWidth,k):d;
          const row=[a,u,b,c,v,d];
          if(prev){
            if(u!==a)lamina.quad(prev[0],prev[1],u,a,sign<0);
            if(k===radials.length-1) {
              const l=point((j+mid-gap)*.5,k),h=point((j+1+mid+gap)*.5,k);
              const tri=(a,b,c)=>sign<0?lamina.tri(a,c,b):lamina.tri(a,b,c);
              tri(prev[1],prev[2],l);tri(prev[2],b,l);tri(prev[1],l,u);
              tri(prev[3],prev[4],h);tri(prev[4],v,h);tri(prev[3],h,c);
            } else {
              lamina.quad(prev[1],prev[2],b,u,sign<0);
              lamina.quad(prev[3],prev[4],v,c,sign<0);
            }
            if(v!==d)lamina.quad(prev[4],prev[5],d,v,sign<0);
          }
          prev=row;
        }
      }
    }
  }
  // Front and back leaves are offset in age, elevation and angle. Leaves
  // close to the ground are juvenile and have fewer or no fenestrations.
  leaf(1,V(-.086,.353,.332),.261,-.63,.361,1.25,.094,.874,0,0x246642,0x75a438,.083);
  leaf(2,V(.248,.501,.213),.366,.628,.419,1.082,.054,.959,1,0x124935,0x539c46,.074);
  leaf(3,V(-.329,.599,.156),.461,-.748,.684,1.035,-.31,.988,2,0x0f432e,0x2c8052,.139);
  leaf(4,V(-.441,.829,-.158),.427,-1.648,.218,1.054,.339,.958,1,0x214831,0x49914a,.109);
  leaf(5,V(.416,.674,-.256),.48,2.184,.38,.913,-.272,1.017,2,0x154d33,0x438844,.117);
  leaf(6,V(.302,.925,.076),.538,.713,.431,.963,.318,1.053,2,0x10473d,0x41904f,.192);
  leaf(7,V(-.024,.839,.369),.552,-.031,.773,.879,-.238,.986,2,0x0d5137,0x40a55a,.112);
  leaf(8,V(-.23,1.084,.012),.545,-.738,.507,.97,-.236,1.024,2,0x10533f,0x519846,.203);
  leaf(9,V(.046,1.218,-.133),.536,.357,.523,.893,.16,.991,2,0x226a39,0x81b741,.151);

  // A younger blade is still rolled around its midrib.
  const spear=new THREE.CubicBezierCurve3(nodes[10],V(.115,.862,-.204),
    V(.208,.903,-.132),V(.275,1.037,-.137));
  const spine=spear.getPoints(8);
  tube(spine,spine.map((_,i)=>.0125-i*.00061),
    spine.map((_,i)=>mix(0x528627,0xb3cb57,i/8)),
    spine.map((_,i)=>.125+.389*i/8),7);
  let last;
  for(let i=0;i<=13;i++) {
    const t=i/13,ring=[];
    const mid=spine[8].clone().add(V(.159*t+.018*sin(PI*t),.331*t,.101*t*t));
    const rr=.041*pow(sin(PI*t),.71)+.0016+.008*(1-t);
    for(let j=0;j<=12;j++) {
      const f=j/12,a=(f-1)*PI*2.47+1.3*t-.52;
      const q=mid.clone().addScaledVector(ray(a),rr*(.262+.872*f));
      q.y-=rr*(.817*sin(a)+.61*f);
      const col=mix(0x42882f,0xc6db55,.105+.527*t+.216*f);
      ring.push(bud.push(q,color(j===12?0xd5df6b:col,.59+.36*f+.085*cos(8*a)),.514+.486*t,f,t));
    }
    if(last)for(let j=1;j<ring.length;j++)bud.quad(last[j-1],last[j],ring[j],ring[j-1]);
    last=ring;
  }
  lamina.finish();stalk.finish();bud.finish();
  return plant;
}
