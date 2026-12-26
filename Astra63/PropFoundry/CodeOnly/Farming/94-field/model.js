import * as THREE from 'three';

// 건초 더미. A loose rick pitched around a single split chestnut stake.
export const view = [.51, .32, 1];

export function createProp() {
  const group = new THREE.Group();
  group.name = '건초 더미';
  const V = (x,y,z) => new THREE.Vector3(x,y,z);
  const C = c => new THREE.Color(c);
  const {sin,cos,PI} = Math, TAU = PI*2;
  let state = 41702;
  const random = (a=0,b=1) => {
    state = (Math.imul(state,1664525) + 1013904223) >>> 0;
    return a + (b-a)*(state/4294967296);
  };
  const pick = a => a[Math.floor(random(0,a.length))];
  const batch = (name,roughness) => ({
    material:new THREE.MeshStandardMaterial({name,roughness,side:THREE.DoubleSide,vertexColors:true}),
    p:[], c:[], uv:[], index:[]
  });
  const hay = batch('Sun-dried hay | honey and ochre', .94);
  const straw = batch('Bent stems | golden cut ends', .79);
  const stake = batch('Chestnut | bark and heartwood', .84);
  function grid(m,nu,nv,fn) {
    const start = m.p.length/3;
    for(let j=0;j<=nv;j++) for(let i=0;i<=nu;i++) {
      const u=i/nu,v=j/nv,[p,col]=fn(u,v,i,j);
      m.p.push(...p.toArray());
      m.c.push(...col.toArray());
      m.uv.push(u,v);
      const k=start+j*(nu+1)+i;
      if(i<nu && j<nv) m.index.push(k,k+1,k+nu+1,k+1,k+nu+2,k+nu+1);
    }
  }
  function tube(m,pts,widths,n,col,seedNormal=V(1,0,0)) {
    let a=seedNormal;
    const frames=pts.map((p,i)=>{
      const t=pts[Math.min(i+1,pts.length-1)].clone().sub(pts[Math.max(0,i-1)]).normalize();
      if(Math.abs(t.dot(a))>.97) a=V(0,0,1);
      const b=t.clone().cross(a).normalize();
      a=b.clone().cross(t).normalize();
      return [a,b];
    });
    grid(m,n,pts.length-1,(u,v,i,j)=>{
      const r=widths[j], [x,z]=frames[j], p=pts[j].clone();
      p.addScaledVector(x,r*cos(u*TAU)).addScaledVector(z,r*sin(u*TAU));
      return [p,col.clone().multiplyScalar((.81+.21*v)*(.94+.09*cos(TAU*u)))];
    });
  }

  // Hand-laid profile. The stem lines follow the same asymmetric surface
  // as their underlying swath so that a light stalk can catch a crest.
  const profile=[[0,1.154],[.042,1.23],[.17,1.255],[.52,1.225],[.91,1.17],
     [1.29,1.065],[1.53,.94],[1.78,.77],[1.98,.558],[2.13,.383],[2.26,.183],[2.288,.04]];
  const radius = y => {
    for(let i=1;i<profile.length;i++) {
      const [h,r]=profile[i], [h0,r0]=profile[i-1];
      if(y<=h) return r0+(y-h0)/(h-h0)*(r-r0);
    }
    return .04;
  };
  function surf(a,y,out=0) {
    const r=radius(y)*(1+.041*sin(3*a+1.4*y)+.019*sin(7*a-1.8*y)+.011*cos(12*a+y)) + out;
    return V(r*sin(a)*1.075-.04*y, y, r*cos(a)*.93+.052*sin(2*y));
  }
  const core = C('#a65419');
  grid(hay,52,profile.length-1,(u,v,i,j)=>{
    const a=u*TAU,h=profile[j][0];
    return [surf(a,h),core.clone().multiplyScalar(.62+.38*v+.05*sin(11*a))];
  });
  const center = hay.p.length/3;
  hay.p.push(0,0,0);
  hay.c.push(...C('#743a19').toArray());
  hay.uv.push(.5,.5);
  for(let i=0;i<52;i++) hay.index.push(center,i+1,i);
  const golds=['#ebae42','#e3a032','#ebb14a','#f4bd54','#e9a039','#e19a30','#e8ad39'];
  const tips=['#fdd573','#f7c15b','#fbd47c','#ffc863','#efaa37','#f9cd6b'];
  const shades=['#b55a17','#ba6c1c','#cf7d20'];
  const layers = [
    // swath count, shoulder, fringe level, fringe variation, phase
    [32,1.02,.047,.026,.19], [29,1.56,.495,.175,1.83],
    [26,2.034,1.002,.225,4.68], [20,2.301,1.53,.171,2.68]
  ];
  layers.forEach(([count,top,bottom,rag,phase],tier)=>{
    const step=TAU/count;
    for(let k=0;k<count;k++) {
      const a=step*(k+random(-.11,.11))+phase;
      const shoulder=tier===3? top+random(-.009,0) : top+random(-.12,.095);
      const fringe=bottom+rag*(.5*sin(3*a+phase)+.49*sin(7*a+.8)+random(-.55,.55));
      const bend=random(-.17,.17), turn=random(-.27,.25), shift=random(-.21,.19);
      const amp=random(.105,.196), span=step*random(1.36,1.73);
      const bias=random(-.068,.068), flick=random(.01,.085);
      const light = C(pick(golds)).multiplyScalar(.78+tier*.044);
      // A convex folded ribbon with a rolled-under end and a frayed silhouette.
      function swath(t,s,lift=0,extra=0) {
        const x=s*2-1;
        const w=.96+.06*sin(t*PI)-.105*t**7;
        const angle=a+turn*(1-t)+bend*sin(PI*t)+span*(x*w*.5+shift*t*t*t);
        const cut=(tier===0?.016:.048)*x*x+bias*x*(tier===0?.23:1)
          +(tier===0?.021:.068)*t**6*cos(PI*6*s+k*.49);
        let y=shoulder*(1-t)+(fringe+cut)*t +.018*sin(8*t+phase)*sin(PI*t);
        const roll=t>.97 ? (t-.97)/.03 : 0;
        const flare=(.72+.28*t)*amp*(1-.43*x*x)+.014*cos(8*x+t*4);
        let out=flare+flick*t**5+lift+extra-.18*(1-t)**3-.026*roll;
        if(tier===3 && t<.31) out=Math.max(.052+t*.21+lift*.55,out);
        return surf(angle,Math.max(.006,y),out);
      }
      const ts=[0,.2,.39,.57,.73,.88,.97,1];
      const grad=[.37,.54,.77,.955,1.03,.98,.83,.49];
      grid(hay,6,ts.length-1,(u,v,i,j)=>{
        const t=ts[j], edge=Math.abs(2*u-1);
        const col=light.clone().lerp(C('#9f4918'),.26*edge**3+.24*(1-t)**2);
        return [swath(t,u), col.multiplyScalar(grad[j]*(1-.26*edge**3)*(tier===0?1-.38*t**5:1))];
      });
      // Narrow secondary fibres laid into the folds. They fan out near the cut.
      for(let l=0;l<6;l++) {
        const s=(l+random(.075,.925))/6;
        const lean=random(-.15,.15), end=random(.9,1.151), start=random(.02,.45);
        const breadth=random(.016,.071), raised=random(.004,.022);
        const col=C(l===1 || l===4 ? pick(shades) : pick(tips));
        const tail=random(-.013,.116), slip=random(-.094,.098);
        grid(straw,1,6,(u,v)=>{
          const t=start+v*(end-start);
          const x=s+lean*(1-v)+slip*v*v+(u-.5)*breadth*(.15+.9*Math.pow(Math.max(0,sin(v*PI)),.36));
          const p=swath(Math.min(.978,t),x,raised,.003+tail*v**6);
          p.y=Math.max(.006,p.y-Math.max(0,t-.978)*.89);
          return [p,col.clone().multiplyScalar((.44+.48*Math.sin(2.2*v))*(tier===0?1-.38*v**3:1))];
        });
        const tip = C(l%2?golds[(k+l)%golds.length] : tips[l]).multiplyScalar(.84);
        grid(straw,1,2,(u,v)=>{
          const t=.77+v*(.28+.12*cos(l+k));
          const x=s+lean*v+(.131-.118*v)*(u-.5);
          const p=swath(Math.min(.974,t),x,.016+.083*v**2+tail*v*.55);
          p.y=Math.max(.006,p.y-Math.max(0,t-.974)*1.1);
          return [p,tip.clone().multiplyScalar(.72+.27*v)];
        });
      }
      // Few individual, broader bent straws, breaking the outline between swaths.
      for(let j=0;j<2;j++){
        const s=random(.12,.88), start=random(.43,.75), x=random(-.27,.28);
        const fly=random(.06,.18), droop=random(-.05,.12);
        const p=[0,.36,.68,1].map(v=>{
          const q=swath(start+(.972-start)*v,s+x*v*v,.02,fly*v**3-.045*(1-v)**2);
          q.y=Math.max(.012,q.y+v**3*droop);
          return q;
        });
        const d=random(.004,.0095);
        tube(straw,p,[d*.55,d,d*.92,.0015],3,C(pick(tips)));
      }
    }
  });

  // A few unthreshed ears caught along the outside, and scattered bent stems at the foot.
  function ear(p,q,col) {
    const axis=q.clone().sub(p).normalize(), side=axis.clone().cross(V(0,0,1)).normalize();
    for(let j=0;j<7;j++) {
      const t=j/8, pos=p.clone().lerp(q,t), dir=axis.clone().multiplyScalar(.049)
        .addScaledVector(side,(j%2?1:-1)*(.026-.011*t));
      tube(straw,[pos,pos.clone().addScaledVector(dir,.47),pos.clone().add(dir),
          pos.clone().addScaledVector(dir,1.56)],[.004,.014-.005*t,.004,.0009],4,col);
    }
  }
  for(let j=0;j<37;j++) {
    const a=random(0,TAU), y=random(.25,1.57), drift=random(-.38,.45);
    const stem=[0,.35,.69,1].map(v=>surf(a+v*drift,y+.14*sin(v*PI)-.18*v,
       .079+.127*v+.035*sin(PI*v)));
    const col=C(pick(tips));
    tube(straw,stem,[.007,.008,.006,.002],3,col);
    if(j%3===0) ear(stem[2],stem[3],col);
  }
  for(let j=0;j<81;j++) {
    const a=random(0,TAU), da=random(-.26,.26), reach=random(.14,.49);
    const p=[surf(a,.17,.046),surf(a+.38*da,.058,reach*.55),surf(a+da,.011,reach)];
    tube(straw,p,[.008,.011,.002],3,C(pick([...golds,...tips])));
  }

  // Sawn stake with a bevel and irregular end rings.
  const ring=(a,r,h)=> V(-.082 + (h-2.31)*.089 + r*sin(a), h+.021*sin(a)*r/.08,-.041+r*cos(a));
  const contours=[[.084,2.19],[.082,2.44],[.079,2.54],[.068,2.558],[.056,2.558],
    [.053,2.558],[.031,2.558],[.028,2.558],[.007,2.558],[0,2.558]];
  const wood=['#5f2a17','#885028','#a76a37','#e6a95e','#e8ae69','#be7940',
    '#df9a53','#b97037','#d48a47','#a36435'];
  grid(stake,12,contours.length-1,(u,v,i,j)=>{
    const [r,h]=contours[j], a=TAU*u;
    return [ring(a,r*(1+.052*sin(5*a)),h), C(wood[j]).multiplyScalar(1+.16*sin(5*a))];
  });
  for(let j=0;j<7;j++){
    const a=j*TAU/7, height=random(.07,.21);
    grid(stake,1,2,(u,v)=>[ring(a+.076*u+.045*sin(4*v+a),.084,2.52-v*height),
         C('#62311c')]);
  }
  for(const m of [hay,straw,stake]) {
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(m.p,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(m.c,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(m.uv,2));
    geo.setIndex(m.index);
    geo.computeVertexNormals();
    group.add(new THREE.Mesh(geo,m.material));
  }
  return group;
}
