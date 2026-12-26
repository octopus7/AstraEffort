import * as THREE from 'three';

// 전투용 사다리 • A two-man scaling ladder for a 4 m wall.
// Set the shoes on y=0. The hooks pass over the coping towards -Z. Rungs are 290 mm apart.
export const view=[.64,.22,1];

export function createProp() {
  const ladder=new THREE.Group();
  ladder.name='전투용 사다리';
  const {cos,sin,PI,min,max,abs}=Math, tau=PI*2;
  const v=(x,y,z)=>new THREE.Vector3(x,y,z);
  const tint=(a,b,t,k=1)=>new THREE.Color(a).lerp(new THREE.Color(b),Math.max(0,Math.min(1,t))).multiplyScalar(k);
  const ring=(n,f)=>Array.from({length:n},(_,i)=>f(i,tau*i/n));
  const pools=[];
  function material(name,roughness,metalness=0) {
    const xyz=[],rgb=[],st=[],faces=[];
    function pt(p,c,u=.5,w=.5) {
      xyz.push(p.x,p.y,p.z);rgb.push(c.r,c.g,c.b);st.push(u,w);
      return xyz.length/3-1;
    }
    function bridge(a,b,loop=true) {
      for(let i=0;i<a.length-(loop?0:1);++i) {
        const j=(i+1)%a.length;
        faces.push(a[i],b[i],b[j],a[i],b[j],a[j]);
      }
    }
    function close(row,p,c,end) {
      const h=pt(p,c);
      row.forEach((q,i)=>{
        const r=row[(i+1)%row.length];
        if(end)faces.push(h,r,q);else faces.push(h,q,r);
      });
    }
    pools.push(()=>{
      const geo=new THREE.BufferGeometry();
      geo.setIndex(faces);
      geo.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
      geo.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
      geo.setAttribute('uv',new THREE.Float32BufferAttribute(st,2));
      geo.computeVertexNormals();
      const m=new THREE.MeshStandardMaterial({name,roughness,metalness,vertexColors:true,side:THREE.DoubleSide});
      const obj=new THREE.Mesh(geo,m);obj.name=name;ladder.add(obj);
    });
    return {pt,bridge,close};
  }
  const oak=material('Split oak rails and ash treads',.7);
  const iron=material('Blue black wrought iron',.45,.56);
  const rivets=material('Weathered brass pins',.49,.57);
  const rope=material('Twisted flax and waxed rope',.83);
  const cloth=material('Madder red field binding',.9);

  const X=v(1,0,0),Y=v(0,1,0),Z=v(0,0,1),down=v(0,-1,0);
  const beam=[[1,.64,.39],[.98,.83,.64],[.89,.964,.98],[.75,1,.72],[.19,1,.43],
    [-.3,1,.53],[-.75,1,.66],[-.89,.964,.93],[-.98,.83,.57],[-1,.64,.35],
    [-1,-.64,.44],[-.98,-.83,.58],[-.89,-.964,.9],[-.75,-1,.57],
    [.75,-1,.42],[.89,-.964,.96],[.98,-.83,.54],[1,-.64,.38]];
  const stepSection=[[1,.64,.27],[.89,.91,.52],[.66,1,.68],[-.66,1,.59],[-.92,.88,.94],
    [-1,.59,.83],[-1,-.6,.82],[-.90,-.9,.94],[-.65,-1,.6],[.65,-1,.48],[.89,-.9,.59],[1,-.64,.32]];
  function sweep(pool,profile,path,paint,endColor) {
    let last;
    path.forEach(({p,a,b,w,h},i)=>{
      const row=profile.map(([u,q,k],j)=>{
        const r=p.clone().addScaledVector(a,w*u).addScaledVector(b,h*q);
        return pool.pt(r,paint(i,u,q,k,j,r),j/profile.length,i/(path.length-1));
      });
      if(last)pool.bridge(last,row);
      else pool.close(row,p,new THREE.Color(endColor),false);
      if(i===path.length-1)pool.close(row,p,new THREE.Color(endColor),true);
      last=row;
    });
  }
  const halfGap=y=>.391-.039*y/4.4;
  function rail(s,y) {
    return v(s*halfGap(y)+.004*sin(2.6*y+.75*s),y,.006*sin(3*y+s)+.003*cos(4*y));
  }
  const plankWidth=(s,y)=>.07+.003*sin(y*5+s)+.002*cos(12*y);
  const plankDepth=(s,y)=>.065+.002*sin(y*9+s);
  const rung=i=>.335+.29*i;
  const steps=Array.from({length:14},(_,i)=>rung(i));
  function timber(s,y,u,k) {
    const grain=.16*sin(u*6+y*2+s)+.065*cos(u*17+s*6-y*3);
    const weather=.31+.22*cos(3.33*y+2.11*s);
    const distance=min(...steps.map(h=>abs(y-h)));
    return tint(0x64321e,0xcd8341,.48+grain+.69*(k-.53),
      (.82+.38*weather)*(.74+.26*min(1,distance/.073)));
  }
  for(const s of [-1,1]) {
    const path=[.127,.21,...steps.flatMap(y=>[y-.062,y+.019,y+.07]),4.26,4.398]
      .map(y=>({p:rail(s,y),a:X,b:Z,w:plankWidth(s,y),h:plankDepth(s,y)}));
    sweep(oak,beam,path,(i,u,q,k,j,p)=>timber(s,p.y,u,k),0x794022);
  }
  // Hand drawn grain follows the hewn face, with a few knots bent into the long grain.
  function line(pool,n,position,swatch) {
    let old;
    for(let i=0;i<=n;++i) {
      const t=i/n,c=swatch(t);
      const row=[-1,1].map(s=>pool.pt(position(t,s),c,.5+s*.5,t));
      if(old)pool.bridge(old,row,false);old=row;
    }
  }
  for(const s of [-1,1])for(const side of [-1,1,0]) {
    for(let j=0;j<14;++j) {
      const y=.245+3.27*(.5+.5*sin(j*14.51+s*5.02+side*.3));
      const len=.24+.39*(.5+.5*cos(7*j+s)),u=.5*sin(7*j+s*3);
      line(oak,9,(t,k)=>{
        const h=y+t*len, p=rail(s,h);
        const f=u+.13*cos(5*t+j)+.05*sin(7*t+s)+k*(.02+.015*cos(5*j))*sin(PI*t);
        return side?p.add(v(f*plankWidth(s,h),0,side*(plankDepth(s,h)+.001))):
          p.add(v(s*(plankWidth(s,h)+.001),0,f*.052));
      },t=>timber(s,y+len*t,u,.45).lerp(new THREE.Color(j%3?0x562716:0xeaa754),.49));
    }
    if(side)for(const y of [1.027,2.268,3.092]) {
      const center=y+.027*sin(s*y*5);
      for(let j=0;j<3;++j)for(const sign of [-1,1]) {
        line(oak,8,(t,k)=>{
          const h=center+(j+1)*.033*(2*t-1);
          const f=.003*sin(PI*2*t)+sign*.0054*(j+1)*sin(PI*t)**1.2;
          return rail(s,h).add(v(f+.0016*k*sin(t*PI),0,side*(plankDepth(s,h)+.0012)));
        },()=>new THREE.Color(j===1?0xb87839:0x6e341b));
      }
    }
  }
  // Slightly dished foot-worn steps with shoulders and through-tenons.
  steps.forEach((y,i)=>{
    const center=halfGap(y), span=center-.07, end=center+.093;
    const samples=[[0,1],[span*.458,1],[span-.017,1],[span,.97],[span+.014,.78],
      [end-.022,.78],[end-.004,.78],[end,.71]];
    const path=[...samples.slice(1).reverse().map(([x,r])=>[-x,r]),...samples].map(([x,r])=>{
      const t=(x/end+1)/2;
      const p=rail(-1,y).lerp(rail(1,y),t);
      p.x=x; p.y+=.009*(x/end)**2+.004*sin(i*23)*x;
      return {p,a:down,b:Z,w:.047*r,h:.055*r};
    });
    const shade=.86+.1*cos(4.31*i);
    sweep(oak,stepSection,path,(j,u,q,k,l,p)=>{
      const foot=1-min(1,abs(p.x/span));
      return tint(0x713620,0xe0ab63,.4+.14*sin(j*3+i)+.5*(k-.52),
        shade*(.69+.44*foot+.11*(-u)));
    },0x814624);
    for(const side of [1,-1])for(let l=0;l<2;++l) {
      line(oak,6,(t,k)=>{
        const x=span*(1.81*t-.91);
        return v(x,y+.009*(x/end)**2+.004*sin(i*23)*x+.013*sin(i*17+l*4+.9*t)+.002*k*sin(PI*t),
          path[7].p.z+.056*side+.005*x);
      },t=>tint(0x7c4325,0xc68b4d,.37+.16*sin(i*21+t*5)));
    }
    // Small driven wedges in the end-grain.
    for(const s of [-1,1]) {
      const p=path[s<0?0:path.length-1].p;
      line(oak,2,(t,k)=>p.clone().add(v((.0007+.0005*sin(t*PI))*s,.049*(t-.5),.006*k+.008*(t-.5))),
        ()=>new THREE.Color(0x542d1c));
    }
  });

  function pin(center,d,r) {
    const x=abs(d.y)<.8?v(d.z,0,-d.x).normalize():X;
    const z=x.clone().cross(d);
    let old;
    for(const [t,w,k] of [[0,1,.1],[.27,1,.33],[.49,.79,.85],[.59,.34,.94]]) {
      const row=ring(8,(i,a)=>{
        const p=center.clone().addScaledVector(d,r*t).addScaledVector(x,cos(a)*r*w).addScaledVector(z,sin(a)*r*w);
        return rivets.pt(p,tint(0x56331f,0xeab562,k+.1*cos(a*3)),i/8,t);
      });
      if(old)rivets.bridge(old,row);old=row;
    }
    rivets.close(old,center.clone().addScaledVector(d,.63*r),new THREE.Color(0xd79d4c),true);
  }
  function cuff(s,levels) {
    const path=levels.map(([y,w,d])=>({p:rail(s,y),a:X,b:Z,w,h:d}));
    sweep(iron,beam,path,(j,u,q,k,l,p)=>{
      const c=tint(0x29303b,0x99a7b2,.61*k+.41*levels[j][3]+.052*cos(4*u+6*q));
      return c.lerp(new THREE.Color(0x935938),max(0,.28*cos(53*p.y+13*u)));
    },0x4d5257);
  }
  for(const s of [-1,1]) {
    cuff(s,[[0,.041,.019,.94],[.009,.044,.027,.97],[.08,.065,.06,.37],[.123,.074,.069,.08],
      [.137,.077,.073,.28],[.201,.077,.074,.37],[.215,.081,.078,.9],[.247,.081,.078,.44],[.258,.075,.072,.87]]);
    cuff(s,[[4.193,.077,.072,.66],[4.202,.081,.076,.89],[4.23,.081,.076,.36],[4.237,.077,.07,.04],
      [4.299,.076,.071,.26],[4.36,.076,.071,.22],[4.38,.08,.074,.73],[4.406,.08,.074,.43],[4.42,.068,.059,.94]]);
    for(const y of [1.36,2.83]) {
      cuff(s,[[y-.054,.074,.07,.63],[y-.042,.078,.073,.88],[y+.04,.078,.073,.31],[y+.052,.073,.069,.65]]);
      pin(rail(s,y).add(v(s*.077,0,0)),v(s,0,0),.025);
      for(const d of [-1,1])pin(rail(s,y).add(v(0,0,.072*d)),v(0,0,d),.0185);
    }
    for(const y of [.166,4.308]) {
      pin(rail(s,y).add(v(s*.076,0,0)),v(s,0,0),.028);
      for(const d of [-1,1])pin(rail(s,y).add(v(0,0,.072*d)),v(0,0,d),.022);
    }
    // A continuous forged hook rides over the wall. The inside edge is ground bright.
    const path=[];
    function hookPoint(y,z,w,d) {
      const p=rail(s,4.38);p.y=y;p.z+=z;
      path.push({p,w,h:d,a:X});
    }
    hookPoint(4.343,0,.055,.055);
    hookPoint(4.422,0,.058,.062);
    hookPoint(4.465,0,.054,.057);
    for(let i=1;i<=18;++i) {
      const t=i/18,a=t*PI;
      hookPoint(4.465+.215*sin(a),-.226*(1-cos(a)),.054-.015*t,.057-.011*t);
    }
    hookPoint(4.395,-.445,.038,.042);
    hookPoint(4.318,-.424,.032,.04);
    hookPoint(4.262,-.4,.024,.029);
    hookPoint(4.196,-.355,.004,.004);
    path.forEach((m,j)=>{
      const tangent=path[min(j+1,path.length-1)].p.clone().sub(path[max(0,j-1)].p).normalize();
      m.b=X.clone().cross(tangent);
    });
    sweep(iron,beam,path,(j,u,q,k,l,p)=>{
      const bright=(j>19?.18:0)+.06*sin(j*2.98+u);
      const c=tint(0x182334,0xa1b1bb,k+bright);
      c.lerp(new THREE.Color(0xcbd8dc),min(1,max(0,(j-21)/4)+max(0,-q-.79)*.59));
      if(cos(u*13+p.y*18+p.z*17)>.67)c.lerp(new THREE.Color(0x8b492d),.14);
      return c;
    },0xc1cccb);
  }

  function cord(points,r,segments=24,shade=1,closed=false) {
    const curve=new THREE.CatmullRomCurve3(points,closed);
    const pts=curve.getPoints(segments);
    let old,axis;
    pts.forEach((p,j)=>{
      const t=curve.getTangent(j/segments);
      if(!axis)axis=abs(t.y)<.8?Y.clone():Z.clone();
      axis.addScaledVector(t,-axis.dot(t)).normalize();
      const b=axis.clone().cross(t);
      const row=ring(6,(k,a)=>{
        const radius=r*(1+.078*sin(a*3+j*2.58));
        const q=p.clone().addScaledVector(axis,radius*cos(a)).addScaledVector(b,radius*sin(a));
        const c=tint(0x84532a,0xf3bf6b,.47+.13*sin(a*3+j*2.58)+.23*cos(a+j*.27),shade);
        return rope.pt(q,c,k/6,j/segments);
      });
      if(old)rope.bridge(old,row);
      else rope.close(row,p,new THREE.Color(0x895831),false);
      if(j===segments)rope.close(row,p,new THREE.Color(0xbe8a49),true);
      old=row;
    });
  }
  // Diagonal lashings at the rungs which take the greatest leverage.
  for (const s of [-1,1])for(const y of [rung(1),rung(11)]) {
    const center=rail(s,y);
    for(const turn of [1,-1])for(const offset of [-.014,.014]) {
      const z=turn===1?.082:.106;
      const pts=[[-.092,-.034],[-.09,.06],[-.077,.077],[0,z],[.077,.077],
        [.09,.06],[.092,-.033],[.074,-.076],[0,-z],[-.076,-.075]];
      cord(pts.map(([x,d])=>center.clone().add(v(x,x*turn+offset,d))),.0125,23,turn>0?.87:1,true);
    }
  }

  // Belay line coiled on the outboard side of the rail, clear of the footway.
  const loopAt=rail(1,1.714);
  for(let j=0;j<5;++j) {
    const pts=ring(14,(i,a)=>{
      const u=.164+.058*(1-cos(a))+(.119+.009*j)*sin(a)*(.88-.3*cos(a));
      const y=-.314+(.304+.009*j)*cos(a);
      return loopAt.clone().add(v(u,y,.026*j-.037+.026*sin(a*2+j*.3)));
    });
    cord(pts,.0144,28,.94+.1*sin(j),true);
  }
  cord([[-.085,.005,.061],[-.052,.065,.086],[.048,.058,.091],[.133,.014,.11],[.188,.014,.073],
    [.203,.009,.025],[.14,-.005,-.058],[.037,0,-.086],[-.084,-.005,-.069]].map(p=>loopAt.clone().add(v(...p))),.017,28,.87,true);
  for(const y of [-.062,-.093,-.124]) {
    const pts=ring(10,(i,a)=>loopAt.clone().add(v(.18+.11*cos(a),y+.008*sin(a),.015+.082*sin(a))));
    cord(pts,.015,17,.87,true);
  }
  cord([[.09,-.115,.094],[.1,-.054,.12],[.152,-.073,.116],[.147,-.115,.114],[.114,-.147,.125],
    [.154,-.219,.106],[.174,-.278,.094]].map(p=>loopAt.clone().add(v(...p))),.014,19);

  // Regimental field tape. A short, frayed tie marks the upper handhold.
  for(const s of [-1,1]) {
    const y=3.956;
    for(let turn=0;turn<3;++turn) {
      let prev;
      for(const [h,off,k] of [[-.046,0,.08],[-.034,.003,.63],[.008,.004,.81],[.027,.006,.53],[.034,.004,.23]]) {
        const row=beam.map(([u,w],i)=>{
          const d=h+.056*(turn-1)+.011*cos(u*1.6+turn+s)+.01*u*s;
          const c=tint(0x651e1d,0xc83c24,k+.13*sin(i*1.4+turn));
          return cloth.pt(rail(s,y+d).add(v((.073+off)*u,0,(.068+off)*w)),c,i/beam.length,h+.05);
        });
        if(prev)cloth.bridge(prev,row);prev=row;
      }
    }
  }
  const knot=rail(-1,3.946);
  for(let j=0;j<2;++j) {
    let prev;
    for(let i=0;i<=13;++i) {
      const t=i/13;
      const row=ring(9,(k)=>{
        const u=k/4-1, l=t*(j?.74:1);
        const x=-.06-.117*sin(l*1.71)-.036*sin(l*5+j)-.084*l;
        const y=-.027-.38*l*l+.043*sin(l*6+.5*j);
        const z=.053+.059*sin(4*l+j*2.2)-.1*j*l;
        const tip=i===13?.019*cos(k*9)-.045*abs(u):0;
        const p=knot.clone().add(v(x+u*.052*sin(l*1.5),y+.049*u*cos(1.45*l)+tip,
          z+.014*cos(u*4+5*l)+.018*u));
        return cloth.pt(p,tint(0x801e1b,0xdf4c28,.53+.27*cos(u*4+3*l)+.09*cos(k*9),j?.82:1),t,k/8);
      });
      if(prev)cloth.bridge(prev,row,false);prev=row;
    }
  }
  const hank=ring(9,(i,a)=>({p:knot.clone().add(v(-.076,-.05+.1*i/8,.051)),
    a:X,b:Z,w:.033+.022*sin(PI*i/8),h:.025+.021*sin(PI*i/8)}));
  sweep(cloth,stepSection,hank,(i,u,q,k)=>tint(0x6a1c1a,0xd64323,k+.11*sin(i*2)),0x7b201c);
  pools.forEach(f=>f());
  return ladder;
}
