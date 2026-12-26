import * as THREE from 'three';

// 선인장 군락. Ground is y = 0. The taller plant is about 2.5 m high.
export const view = [.305,.235,1];

export function createProp() {
  const group = new THREE.Group();
  group.name = '선인장 군락';
  const {sin,cos,PI,pow}=Math, tau=PI*2;
  const V=(...p)=>new THREE.Vector3(...p), C=x=>new THREE.Color(x);
  const offset=(p,v,s)=>p.clone().addScaledVector(v,s);
  const blend=(a,b,t)=>a.clone().lerp(b,t);
  const clamp=t=>Math.min(1,Math.max(0,t));
  let seed=84013;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const materials=[];
  function batch(name,roughness) {
    const m=new THREE.MeshStandardMaterial({name,roughness,vertexColors:true,side:THREE.DoubleSide});
    const b={m,points:[],colors:[],uv:[],index:[]};
    materials.push(b);
    return b;
  }
  const skin=batch('Ribbed waxy cactus skin',.59);
  const tuft=batch('Buff wool and straw spines',.86);
  const bloom=batch('Coral cactus petals',.48);
  const bud=batch('Amber pollen and pink new growth',.65);
  function pt(b,p,c,u,v) {
    b.points.push(p.x,p.y,p.z);
    b.colors.push(c.r,c.g,c.b);
    b.uv.push(u,v);
  }
  function strip(b,n,m,f) {
    const k=b.points.length/3;
    for(let j=0;j<=m;j++) for(let i=0;i<=n;i++) {
      const u=i/n,v=j/m;
      pt(b,...f(u,v,i,j),u,v);
      if(i*j) {
        const q=k+j*(n+1)+i;
        b.index.push(q-n-2,q-n-1,q,q-n-2,q,q-1);
      }
    }
  }
  function fan(b,n,base,c,f) {
    const k=b.points.length/3;
    pt(b,base,c,.5,.5);
    for(let i=0;i<=n;i++) {
      const a=tau*i/n;
      pt(b,...f(a),.5+.5*cos(a),.5+.5*sin(a));
      if(i) b.index.push(k,k+i,k+i+1);
    }
  }
  function frame(up) {
    const i=V(0,0,1).cross(up);
    if(i.lengthSq()<.001) i.set(1,0,0);
    i.normalize();
    const j=up.clone().cross(i);
    return a=>i.clone().multiplyScalar(cos(a)).addScaledVector(j,sin(a));
  }
  // The pads of wool sit on the rib crests. Vary their position, tone, and the
  // pitch of their spines so that repeated rows never become a regular dot grid.
  function areole(p,n,up,r,thorns) {
    const h=n.clone().cross(up).normalize(),v=h.clone().cross(n);
    const straw=blend(C(0xe1ad57),C(0xffefb3),rand());
    const center=offset(p,n,r*.57);
    fan(tuft,6,center,straw,a=>[
      p.clone().addScaledVector(h,r*cos(a)).addScaledVector(v,r*1.32*sin(a)),
      straw.clone().multiplyScalar(.47+.16*sin(a))
    ]);
    for(let i=0;i<thorns;i++) {
      const angle=i?1.85+rand()*.98:-.64+rand()*.47;
      const end=center.clone().addScaledVector(n,r*(1.09+rand()*.92))
        .addScaledVector(v,r*1.58*cos(angle)).addScaledVector(h,r*1.42*sin(angle));
      fan(tuft,3,end,C(0xffe098),a=>[
        center.clone().addScaledVector(h,r*.31*cos(a)).addScaledVector(v,r*.38*sin(a)),
        C(0xb3793a)
      ]);
    }
  }
  const lime=[0x286554,0x70ae63,0xc8da70], jade=[0x155969,0x49a58a,0xbadf87];
  const sage=[0x255957,0x549c6c,0xbad96f], pine=[0x194d58,0x43826a,0xa7c86e];
  // Each arm is a succession of fluted cross sections transported along its
  // growth curve. The flutes diminish as the flesh rounds over the growing tip.
  function stem(path,R,num,steps,rows,palette,barrel=false) {
    const curve=new THREE.CatmullRomCurve3(path.map(p=>V(...p)));
    const [bottom,mid,top]=palette.map(C),phase=rand()*tau;
    const planes=[];
    let local=V(0,0,1);
    for(let j=0;j<=steps;j++) {
      const t=j/steps;
      const axis=curve.getTangentAt(t);
      const i=axis.clone().cross(local).normalize(), k=i.clone().cross(axis);
      local=k;
      const scale=barrel ? .62+.38*sin(t*PI*.72) : .78+.19*sin(PI*.72*t)+.04*sin(t*5+phase);
      planes.push({p:curve.getPointAt(t),axis,i,k,r:R*scale,t,d:0});
    }
    const neck=planes[steps];
    for(let j=1;j<=5;j++) {
      const a=j*1.555/5;
      planes.push({...neck,p:offset(neck.p,neck.axis,neck.r*sin(a)),r:neck.r*cos(a),d:sin(a)});
    }
    function sample(j,a) {
      const {p,i,k,r,t,d}=planes[j];
      const theta=a+phase+.14*t+.033*sin(5*t+phase);
      const n=i.clone().multiplyScalar(sin(theta)).addScaledVector(k,cos(theta));
      const ridge=(.5+.5*cos(num*a));
      const rib=pow(clamp(ridge),.65);
      const rad=r*(.91+.17*rib+(barrel?.035:0)*rib+.022*sin(a*3+phase+t*3));
      const base=blend(bottom,mid,clamp(.14+t*1.22));
      const tint=blend(base,top,.07+pow(t,4)*.22+.38*d);
      const f=.425+rib*.561+.057*sin(7*a+phase)+.032*cos(t*9+a*2);
      return [offset(p,n,rad),tint.multiplyScalar(f*(.79+.155*t))];
    }
    strip(skin,num*6,planes.length-1,(u,v,i,j)=>sample(j,u*tau));
    for(const j of [0,planes.length-1]) fan(skin,num*6,planes[j].p,j?top:bottom,a=>sample(j,a));
    for(let i=0;i<num;i++) {
      for(let j=0;j<rows;j++) {
        const k=(j+.31+(i%2)*.38+rand()*.15)/rows*(steps+2.82);
        const idx=Math.floor(k), fraction=k-idx;
        const angle=tau*i/num;
        const pos=blend(sample(idx,angle)[0],sample(idx+1,angle)[0],fraction);
        const ring=planes[idx], next=planes[idx+1];
        const local=pos.clone().sub(blend(ring.p,next.p,fraction)).normalize();
        const n=blend(local,ring.axis,ring.d*.68).normalize();
        const r=R*(.046+.015*rand())*(barrel?.9:1);
        areole(offset(pos,n,-.15*r),n,ring.axis,r,barrel||rand()>.62?2:1);
      }
    }
    return planes.at(-1).p;
  }
  function berry(base,dir,r) {
    const frameAt=frame(dir);
    strip(bud,8,6,(u,v)=>{
      const p=offset(base,dir,r*(3.1*v-.35));
      const c=blend(C(0x688438),C(0xfa5242),clamp(v*1.4));
      return [offset(p,frameAt(tau*u),r*(.023+pow(sin(v*PI),.65))),blend(c,C(0xffb24b),v*v*.7)];
    });
  }
  function flower(base,dir,r) {
    const around=frame(dir);
    const phase=rand()*tau;
    for(let layer=0;layer<2;layer++) {
      const count=layer?7:10;
      for(let i=0;i<count;i++) {
        const theta=phase+(i+.5*layer)*tau/count;
        const out=around(theta),side=around(theta+PI*.5);
        const length=r*(layer?.64:.94)*(.92+.17*rand()),height=.35+.2*rand()+layer*.3;
        const tip=blend(C(0xff5d73),C(0xffb18a),.23+.49*rand());
        strip(bloom,3,5,(u,v)=>{
          const w=u*2-1;
          const reach=length*(.12+.89*v);
          const rise=r*(height*v+.16*sin(PI*v)+.1*w*w-.16);
          const p=base.clone().addScaledVector(out,reach).addScaledVector(dir,rise)
            .addScaledVector(side,w*r*(.023+.284*pow(sin(PI*v),.66)));
          const c=blend(C(0xbf2342),C(0xf74050),clamp(v*2+.24*layer));
          return [p,blend(c,tip,pow(v,1.43))];
        });
      }
    }
    strip(bud,12,5,(u,v)=>{
      const p=offset(base,dir,v*r*.48);
      return [offset(p,around(u*tau),(.39-.1*v)*r*cos(v*1.56)),blend(C(0xff8b0c),C(0xffea72),v)];
    });
    for(let i=0;i<7;i++) {
      const a=i*tau/7;
      const p=base.clone().addScaledVector(dir,.44*r).addScaledVector(around(a),.225*r);
      fan(bud,5,offset(p,dir,.15*r),C(0xffed8b),b=>[offset(p,around(b),r*.086),C(0xffb021)]);
    }
  }
  const top=stem([[0,0,0],[0,.37,0],[-.026,1.18,-.045],[-.01,1.84,-.035],[-.058,2.29,.021]],.231,11,15,15,sage);
  const left=stem([[-.098,.78,.01],[-.384,.88,.032],[-.61,.976,.02],[-.68,1.18,.02],[-.684,1.595,-.035]],.168,9,16,9,lime);
  const right=stem([[.1,1.119,-.043],[.391,1.174,-.08],[.584,1.255,-.111],[.653,1.49,-.074],[.68,1.93,-.048]],.158,9,16,9,sage);
  const young=stem([[.373,0,.286],[.373,.1,.286],[.425,.447,.316],[.474,.819,.333]],.157,9,7,6,jade);
  stem([[.464,.28,.332],[.68,.365,.382],[.777,.479,.377],[.79,.613,.344]],.109,8,7,5,jade);
  const globe=stem([[-.344,0,.211],[-.344,.099,.211],[-.369,.324,.251]],.282,12,6,5,jade,true);
  const pup=stem([[-.661,0,.231],[-.661,.102,.231],[-.68,.165,.248]],.161,10,4,3,lime,true);
  const back=stem([[.24,0,-.276],[.24,.217,-.276],[.276,.584,-.35]],.17,9,7,5,pine);
  flower(offset(top,V(.2,-.15,.5),.14),V(.24,.81,.54).normalize(),.153);
  berry(offset(top,V(-.85,-.47,.04),.124),V(-.65,.73,0).normalize(),.046);
  flower(offset(left,V(-.21,-.17,.38),.138),V(-.3,.59,.74).normalize(),.117);
  berry(offset(right,V(.34,-.22,0),.12),V(.25,.94,.12).normalize(),.042);
  flower(offset(globe,V(.11,-.3,.84),.14),V(.148,.669,.731).normalize(),.14);
  berry(offset(globe,V(-.872,-.425,.43),.137),V(-.38,.86,.39).normalize(),.044);
  berry(offset(pup,V(0,-.14,.23),.096),V(0,.8,.6),.038);
  flower(offset(young,V(.31,-.31,.44),.124),V(.32,.69,.652).normalize(),.105);
  berry(offset(back,V(.31,-.14,-.21),.124),V(.21,.72,-.65).normalize(),.047);
  for(const {m,points,colors,uv,index} of materials) {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(index);
    g.computeVertexNormals();
    const mesh=new THREE.Mesh(g,m);
    mesh.name=m.name;
    group.add(mesh);
  }
  return group;
}
