import * as THREE from 'three';

// 빨랫줄. The two feet are 4.04 m apart. The front of the laundry faces +Z.
export const view = [.23, .19, 1];
const V = (x,y,z) => new THREE.Vector3(x,y,z);
const {sin,cos,PI,abs,pow} = Math, tau = 2*PI;
const tint = (c,k=1) => new THREE.Color(c).multiplyScalar(k);
const mix = (a,b,t) => a+(b-a)*t;

export function createProp() {
  const group = new THREE.Group();
  group.name = '빨랫줄';
  const batches = [];
  const batch = (name,roughness=.84,metalness=0) => {
    const b = {name,roughness,metalness,xyz:[],rgb:[],uv:[],idx:[]};
    batches.push(b);
    return b;
  };
  const cedar = batch('Split chestnut posts and maple clothespins',.73);
  const flax = batch('Twisted straw and flax clothesline');
  const cloth = batch('Sun washed linen and woven borders',.96);
  const iron = batch('Blackened iron fittings',.46,.48);

  function patch(b,n,m,fn,color) {
    const start=b.xyz.length/3;
    for(let j=0;j<=m;++j)for(let i=0;i<=n;++i) {
      const u=i/n, v=j/m, p=fn(u,v);
      const c=typeof color==='function' ? color(u,v) : tint(color);
      b.xyz.push(p.x,p.y,p.z); b.rgb.push(c.r,c.g,c.b); b.uv.push(u,1-v);
      if(i*j) {
        const h=start+j*(n+1)+i;
        b.idx.push(h-n-2,h-n-1,h,h-n-2,h,h-1);
      }
    }
  }
  // Parallel transport gives cord ends and lashings a continuous winding.
  function cord(b,fn,n,r,col,sides=6) {
    let last;
    const rings=[];
    for(let i=0;i<=n;i++){
      const t=i/n,p=fn(t),d=fn(Math.min(t+.001,1)).sub(fn(Math.max(0,t-.001))).normalize();
      if(!last)last=abs(d.z)>.92 ? V(1,0,0) : V(0,0,1);
      const a=last.clone().addScaledVector(d,-d.dot(last)).normalize(),h=d.clone().cross(a);
      rings.push([p,a,h,typeof r==='function'?r(t):r]); last=a;
    }
    patch(b,sides,n,(u,t)=>{
      const [p,a,h,R]=rings[Math.round(t*n)];
      return p.clone().addScaledVector(a,R*cos(tau*u)).addScaledVector(h,R*sin(tau*u));
    },col);
  }
  function block(b,center,w,h,d,spin,col) {
    const point=(x,y,z)=>V(x*w,y*h,z*d).applyAxisAngle(V(0,0,1),spin).add(center);
    const outline=[[-.5,-.28],[-.36,-.5],[.36,-.5],[.5,-.28],[.5,.28],[.36,.5],[-.36,.5],[-.5,.28]];
    outline.forEach(([x,z],i)=>{
      const [X,Z]=outline[(i+1)%8];
      patch(b,1,1,(u,v)=>point(mix(x,X,u),v-.5,mix(z,Z,u)),col);
    });
    for(const y of [-.5,.5])patch(b,1,1,(u,v)=>point((u-.5)*.86,y,(v-.5)*.9),col);
  }
  function pole(s) {
    const height=s===1?2.34:2.41;
    const axis=(y)=>V(s*(2.02+.026*y)+.024*sin(3*y)*s,y,.015*sin(y*5));
    const R=(y)=>.092+.039*Math.exp(-y*6)+.006*sin(6*y+s);
    const face=(a,y,extra=0)=>{
      const r=R(y)*(1+.055*sin(a*5+s)+.026*sin(3*a+4*y))+extra;
      return axis(y).add(V(r*cos(a),0,r*sin(a)));
    };
    const sections=[0,.085,.21,.38,.63,.97,1.28,1.49,1.82,2,height-.028,height];
    for(let i=0;i<10;++i) {
      const a0=tau*i/10, a1=tau*(i+1)/10;
      for(let j=0;j<sections.length-1;j++) {
        const point=(a,y)=>face(a,y,y===height?-.015:0).add(V(0,y>height-.04?.022*cos(a):0,0));
        patch(cedar,1,1,(u,v)=>point(u?a1:a0,sections[j+v]),
          (u,v)=>tint(j===10?'#e0a469':'#a36439',(.69+.26*Math.min(1,sections[j+v]*2)+.1*cos(5.1*i+s)+.08*sin(i*16+2.1*j))));
      }
      for(const [y,col] of [[height,'#dcad73'],[0,'#593922']]) {
        const end=(a)=>face(a,y,y===0?0:-.015).add(V(0,y===0?0:.022*cos(a),0));
        patch(cedar,1,1,(u,v)=>v?axis(y):end(u?a1:a0),col);
      }
      // Narrow tapered strokes follow the hand-hewn facets.
      for(let k=0;k<4;k++){
        const start=.035+(.22+.19*cos(k*71+i))*1.2+k*.446;
        const len=Math.min(.23+.14*sin(i*2+k),height-.07-start);
        if(len<=0)continue;
        patch(cedar,1,5,(u,v)=>{
          const y=start+len*v,f=.5+.23*sin(i+k*5)+.055*sin(7*v+i)+(.045+.065*cos(k*4)**2)*(u-.5)*sin(PI*v);
          return face(a0,y).lerp(face(a1,y),f).add(V(.002*cos((a0+a1)/2),0,.002*sin((a0+a1)/2)));
        },k%2?'#774127':'#c4894d');
      }
    }
    for(const y of [.135,.285]){
      patch(iron,12,3,(u,v)=>face(tau*u,y+(v-.5)*.062,.009+(v===0||v===1?-.006:0)),(u,v)=>tint('#495152',.77+.28*v));
      cord(iron,t=>face(PI*.5,y,.006+.018*t),2,t=>.018-.006*t,'#97918a');
    }
    const attach=line((s+1)/2).y;
    for(let l=0;l<4;l++)cord(flax,t=>face(tau*t+.3*l,attach-.045+l*.034+.007*sin(t*tau+s*l),.013),16,.018,l===2?'#af723c':'#d49b54');
    cord(flax,t=>face(PI*(.08+.83*t),attach+.06-.118*t,.046),10,.017,'#e0b26b');
    const tail=t=>face(s>0?.36:PI-.36,attach-.049-t*.33,.02+.05*sin(t*3.1)+.026*t);
    cord(flax,tail,9,.016,'#c99654');
    for(let i=-1;i<=1;i++)cord(flax,t=>tail(1).add(V(t*i*.018,-t*.046,.018*t*sin(4*i))),3,t=>.009-.006*t,'#e2b670',4);
  }
  const line=t=> V(4.14*(t-.5),1.75+1.46*(t-.5)**2-.106*(t-.5),.032*sin(PI*t));
  const at=x=>line(.5+x/4.14);
  cord(flax,line,52,.017,(u,v)=>tint('#d0a465',.91+.1*sin(tau*(u*2+v*17))),8);
  pole(-1);pole(1);
  const pin=(x,rot=0)=>{
    const p=at(x).add(V(0,.017,0));
    for(const s of [-1,1]) {
      block(cedar,p.clone().add(V(0,0,s*.04)),.043,.167,.034,rot,s>0?'#e4ae68':'#c78547');
      block(iron,p.clone().add(V(-.004,.012,.056*s)),.047,.018,.01,rot,'#464443');
    }
    cord(iron,t=>p.clone().add(V(.054*(t-.6),.013,0)),2,.018,'#68614e');
  };
  function towel(x0,x1,h,base,trim,edging,n) {
    const w=x1-x0;
    const shade=(u,v)=>.85+.12*cos(tau*(u*3.4+v*.22))+.16*v+.045*sin(13*u+1);
    const fabric=(u,v,side)=>{
      const x=x0+u*w,s=sin(PI*u);
      return at(x).add(V(
        v*v*(.103+.028*cos(7*u))-.023*v*sin(PI*2*u),
        -v*h*(side===1?1:.932)-.052*(1-v)*s+.017*sin(7*u+.3)*v-.017*sin(15*u)*v*v,
        side*(.032+.019*v)+(.013+.051*v)*sin(tau*(u*3.55+.24*v))+.107*v*v+.022*sin(5*v+4*u)
      ));
    };
    for(const side of [-1,1]){
      const bands=[[0,.77,base],[.77,.826,trim],[.826,.85,edging],[.85,.92,trim],[.92,.966,base],[.966,1,trim]];
      for(const [lo,hi,color] of bands) {
        const v=t=>mix(lo,hi,t);
        patch(cloth,30,Math.ceil((hi-lo)*12),(u,t)=>fabric(u,v(t),side),(u,t)=>tint(color,shade(u,v(t))));
      }
      for(const u of [0,1])cord(cloth,t=>fabric(u,t,side),10,.007,edging,5);
    }
    patch(cloth,24,4,(u,t)=>fabric(u,0,-1).lerp(fabric(u,0,1),.5-.5*cos(PI*t)).add(V(0,.033*sin(t*PI),0)),base);
    for(let i=0;i<n;i++)cord(cloth,t=>fabric((i+.5)/n,1,1).add(V(.015*t,-t*(.043+.011*sin(i*6)),.008*t*sin(i))),2,t=>.009-.005*t,trim,4);
    pin(x0+.061,-.17);pin(x1-.061,.13);
  }
  towel(-1.806,-1.025,1.08,'#247988','#f3dbab','#77c3bf',22);
  towel(1.216,1.808,.755,'#e89929','#ffdf8b','#b25228',15);
  const cx=-.264;
  const shirt='#f5e6c2',edge='#498990';
  function body(u,v,side){
    const x=u*2-1,w=.307+.052*v**3+.013*sin(7*v);
    const fall=.152*pow(Math.max(0,1-(x/.42)**2),.75)*(side===1?1:.5)+.043*(1-x*x);
    return at(cx+w*x).add(V(
      .072*v*v+.012*sin(6*v),-v*.935-(1-v)**3*fall+.023*v*v*sin(6*x),
      side*(.048+.063*sin(v*2.85)*(1-.56*x*x))+.055*v**2+.055*(.23+v)*sin(12*x+3*v)
    ));
  }
  const value=(u,v)=>.89+.065*sin(23*u+2.6*v)+.084*v+.04*cos(12*u);
  for(const s of [-1,1]){
    patch(cloth,32,15,(u,v)=>body(u,v,s),(u,v)=>tint(shirt,value(u,v)));
    cord(cloth,t=>body(t,1,s),32,.012,'#dbbb87');
    cord(cloth,t=>body(.29+t*.42,0,s),18,.021,edge);
    for(const sign of [-1,1]){
      const U=sign===1?1:0;
      patch(cloth,2,10,(u,v)=>body(U,.32+v*.68,-1).lerp(body(U,.32+v*.68,1),u),shirt);
      const sleeve=(u,v,side)=>{
        const p=body(U,v*.32,side);
        return p.add(V(sign*u*(.324-.102*v),-.208*u-.045*sin(u*PI)+.048*v*u, .024*sin(10*u+2*v)*u+.032*u*u));
      };
      patch(cloth,10,7,(u,v)=>sleeve(u,v,s),(u,v)=>tint(shirt,.93+.048*sin(9*u)-.08*v));
      patch(cloth,2,7,(u,v)=>sleeve(.84+.16*u,v,s).add(V(.002*sign,-.003,s*.006)),(u,v)=>tint(edge,.85+.18*u));
      for(const v of [0,1])patch(cloth,10,2,(u,w)=>sleeve(u,v,-1).lerp(sleeve(u,v,1),w),v?'#d6b882':shirt);
      cord(cloth,t=>sleeve(1,t,s),9,.012,'#d8bd88');
      if(s===1)patch(cloth,8,4,(u,v)=>body(.5+sign*(.21+.29*u),0,-1).lerp(body(.5+sign*(.21+.29*u),0,1),v).add(V(0,.026*sin(v*PI),0)),shirt);
    }
  }
  for(const s of [-1,1]){
    pin(cx+.234*s,.14*s);
    const collar=(u,v)=>body(.5+s*(.008+.202*u),0,1).add(V(.064*s*(1-u)*v,-.099*v*(1-.65*u),.03+.065*(1-u)*v));
    patch(cloth,9,3,collar,(u,v)=>tint('#fff6d6',1-.088*v));
    cord(cloth,t=>collar(t,1),9,.008,edge);
  }
  patch(cloth,3,8,(u,v)=>body(.451+u*.098,.03+.327*v,1).add(V(0,0,.009)), '#ddc291');
  for(const v of [.12,.212,.285])cord(cedar,t=>body(.5,v,1).add(V(0,0,.01+.021*t)),3,t=>.019-.015*t**3,'#95532c',8);
  for(const x of [.617,.938]){
    const sock=(u,v)=>{
      const a=tau*u,k=v<.71?0:(v-.71)/.29;
      const w=.078+.022*Math.exp(-7*v)-.054*k**4;
      return at(x).add(V(.047*v+.16*k**1.64+w*cos(a)*cos(k*1.55),
        -.445*v-.015*sin(v*3)+w*cos(a)*sin(k*1.55),.046*sin(PI*v)+.04*sin(a)+.01*sin(4*a+v)));
    };
    const levels=[0,.088,.132,.195,.25,.51,.64,.71,.754,.796,.84,.89,.93,.971,1];
    for(let i=1;i<levels.length;i++){
      patch(cloth,14,1,(u,v)=>sock(u,levels[i-1+v]),(u,v)=>tint(i===2||i===4?'#f8c27f':i>11?'#862f2d':'#bd4837',.88+.095*sin(14*u+v)));
    }
    for(const v of [0,1])patch(cloth,14,1,(u,t)=>sock(u,v).lerp(sock(1-u,v),t),'#a73a2f');
    pin(x-.028,.14);
  }
  for(const b of batches){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(b.xyz,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(b.rgb,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
    g.setIndex(b.idx);g.computeVertexNormals();
    const mat=new THREE.MeshStandardMaterial({name:b.name,vertexColors:true,roughness:b.roughness,metalness:b.metalness,side:THREE.DoubleSide});
    const mesh=new THREE.Mesh(g,mat);mesh.name=b.name;group.add(mesh);
  }
  return group;
}
